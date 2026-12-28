import { NextResponse } from 'next/server';
import { priceCart, validateCustomer } from '@/lib/pricing';
import { supabaseAdmin } from '@/lib/supabase-server';
import { dbConfigured } from '@/lib/queries';
import { createRazorpayOrder, razorpayReady } from '@/lib/razorpay';
import { claimCoupon, releaseCoupon } from '@/lib/coupons';
import { releaseStaleOrders } from '@/lib/stale';
import { sendOrderWhatsApp } from '@/lib/whatsapp';
import { sendOrderConfirmation, sendOrderAlert } from '@/lib/email';

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'We could not read that request.' }, { status: 400 });
  }

  const who = validateCustomer(body);
  if (!who.ok) return NextResponse.json({ error: who.error }, { status: 400 });

  const priced = await priceCart((body.lines ?? []) as never, body.coupon);
  if (!priced.ok) return NextResponse.json({ error: priced.error }, { status: 400 });

  // A code that went bad between the checkout preview and this moment stops
  // the order rather than silently charging the undiscounted total.
  if (priced.couponError) {
    return NextResponse.json({ error: priced.couponError }, { status: 400 });
  }

  const method = body.payment_method === 'cod' ? 'cod' : 'razorpay';
  if (method === 'cod') {
    if (!priced.settings.cod_enabled) {
      return NextResponse.json({ error: 'Cash on delivery is switched off right now.' }, { status: 400 });
    }
    if (priced.total > priced.settings.cod_max) {
      return NextResponse.json(
        { error: `Cash on delivery is available up to ₹${priced.settings.cod_max}. Please pay online instead.` },
        { status: 400 }
      );
    }
  }
  if (method === 'razorpay' && !razorpayReady()) {
    return NextResponse.json(
      { error: 'Online payment is not set up yet. Please choose cash on delivery or WhatsApp.' },
      { status: 503 }
    );
  }

  const mailPayload = {
    customerName: who.customer.customer_name,
    email: who.customer.email,
    phone: who.customer.phone,
    address: who.customer.address,
    city: who.customer.city,
    state: who.customer.state,
    pincode: who.customer.pincode,
    items: priced.items,
    subtotal: priced.subtotal,
    shipping: priced.shipping,
    discount: priced.discount,
    coupon: priced.coupon,
    total: priced.total,
    paymentMethod: method,
  };

  // ---- without a database, hand the order back for the WhatsApp route ----
  if (!dbConfigured()) {
    return NextResponse.json({
      ok: true,
      demo: true,
      order_no: 'ZB-DEMO-' + Date.now().toString().slice(-4),
      total: priced.total,
      message: 'Demo mode — connect Supabase and the order will be saved.',
    });
  }

  const sb = supabaseAdmin();

  // Free anything abandoned before we look at stock. The daily cron is the
  // floor Vercel's Hobby plan allows, and a day is far too long to leave the
  // last piece of a size locked to an order nobody paid for. Doing it here
  // means the next person to actually want it frees it themselves.
  await releaseStaleOrders(20).catch(() => 0);

  // Claim the stock before anything else. Either the whole basket is reserved
  // or nothing is, so two people cannot both take the last piece.
  const { data: stockErr, error: rpcErr } = await sb.rpc('reserve_stock', {
    lines: priced.reserveLines,
  });
  if (rpcErr) {
    return NextResponse.json({ error: 'We could not check stock. Please try again.' }, { status: 500 });
  }
  if (stockErr) {
    return NextResponse.json({ error: stockErr as string }, { status: 409 });
  }

  const releaseStock = () =>
    sb.rpc('release_stock', { lines: priced.reserveLines }).then(
      () => undefined,
      () => undefined
    );

  // Take the redemption now, atomically. A limited code can run out between
  // the customer seeing the discount and paying for it; claiming it here is
  // the only point where that can be decided for one order and not another.
  if (priced.coupon) {
    const claimed = await claimCoupon(priced.coupon);
    if (!claimed) {
      await releaseStock();
      return NextResponse.json(
        { error: 'That code has just been fully used. Please remove it and try again.' },
        { status: 409 }
      );
    }
  }

  // Anything that fails from here has to give back both the stock and the code.
  const undo = async () => {
    await releaseStock();
    if (priced.coupon) await releaseCoupon(priced.coupon);
  };

  const { data: noRow, error: noErr } = await sb.rpc('next_order_no');
  if (noErr || !noRow) {
    await undo();
    return NextResponse.json({ error: 'We could not start that order. Please try again.' }, { status: 500 });
  }
  const orderNo = noRow as unknown as string;

  let rzpOrderId: string | null = null;
  if (method === 'razorpay') {
    const created = await createRazorpayOrder({
      amount: priced.total,
      receipt: orderNo,
      notes: { order_no: orderNo, customer: who.customer.customer_name },
    });
    if (!created) {
      await undo();
      return NextResponse.json({ error: 'Payment could not be started. Please try again.' }, { status: 502 });
    }
    rzpOrderId = created.id;
  }

  const { data: order, error: orderErr } = await sb
    .from('orders')
    .insert({
      order_no: orderNo,
      ...who.customer,
      subtotal: priced.subtotal,
      shipping: priced.shipping,
      discount: priced.discount,
      coupon_code: priced.coupon,
      total: priced.total,
      wa_optin: body.wa === true,
      payment_method: method,
      payment_status: 'unpaid',
      razorpay_order_id: rzpOrderId,
      status: 'pending',
    })
    .select('id, order_no, total')
    .single();

  if (orderErr || !order) {
    await undo();
    return NextResponse.json({ error: 'The order could not be saved. Please try again.' }, { status: 500 });
  }

  const { error: itemErr } = await sb
    .from('order_items')
    .insert(priced.items.map((i) => ({ ...i, order_id: order.id })));
  if (itemErr) {
    await sb.from('orders').delete().eq('id', order.id);
    await undo();
    return NextResponse.json({ error: 'The order could not be saved. Please try again.' }, { status: 500 });
  }

  // COD is confirmed here; card and UPI are confirmed after the payment verifies.
  if (method === 'cod') {
    const mail = { ...mailPayload, orderNo: order.order_no };
    await Promise.allSettled([
      sendOrderConfirmation(mail),
      sendOrderAlert(mail),
      // only if they asked for it at checkout
      body.wa === true
        ? sendOrderWhatsApp({
            phone: who.customer.phone,
            customerName: who.customer.customer_name,
            orderNo: order.order_no,
            total: priced.total,
          })
        : Promise.resolve(false),
    ]);
  }

  return NextResponse.json({
    ok: true,
    order_id: order.id,
    order_no: order.order_no,
    total: order.total,
    payment_method: method,
    razorpay_order_id: rzpOrderId,
    razorpay_key: method === 'razorpay' ? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID : null,
  });
}
