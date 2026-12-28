import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';
import { dbConfigured } from '@/lib/queries';
import { verifyRazorpayWebhook } from '@/lib/razorpay';
import { sendOrderConfirmation, sendOrderAlert } from '@/lib/email';
import { sendOrderWhatsApp } from '@/lib/whatsapp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Razorpay's own account of what happened to a payment.
 *
 * The browser callback at /api/razorpay/verify is the happy path, but it only
 * runs if the customer's tab survives long enough to make the call. If they
 * close it the moment the bank screen clears, the money has moved and the
 * order is still sitting unpaid: no confirmation, no alert to the workshop,
 * and stock claimed against an order nobody is working on.
 *
 * Razorpay retries this endpoint until it gets a 2xx, so it is the record that
 * can be trusted. Every branch is written to be safe to run twice.
 *
 * Set it up in the dashboard: Settings -> Webhooks -> /api/razorpay/webhook,
 * events payment.captured and payment.failed, and put the secret it gives you
 * in RAZORPAY_WEBHOOK_SECRET.
 */
export async function POST(req: Request) {
  // the exact bytes Razorpay signed — parsing and re-stringifying breaks the HMAC
  const raw = await req.text();
  const signature = req.headers.get('x-razorpay-signature') ?? '';

  if (!(await verifyRazorpayWebhook(raw, signature))) {
    // 400, not 500: a bad signature is not something a retry will fix
    return NextResponse.json({ error: 'Signature did not match.' }, { status: 400 });
  }

  let event: {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string; error_description?: string } } };
  };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Body was not JSON.' }, { status: 400 });
  }

  const payment = event.payload?.payment?.entity;
  const rzpOrderId = payment?.order_id;
  const rzpPaymentId = payment?.id;

  // Nothing to do, but it must not look like a failure or Razorpay keeps retrying.
  if (!dbConfigured() || !rzpOrderId) return NextResponse.json({ ok: true });

  const sb = supabaseAdmin();

  const { data: order } = await sb
    .from('orders')
    .select('*, order_items ( product_name, variant_label, qty, line_total, variant_id )')
    .eq('razorpay_order_id', rzpOrderId)
    .maybeSingle();

  if (!order) return NextResponse.json({ ok: true });

  if (event.event === 'payment.captured') {
    // already settled by the browser callback — do not send a second confirmation
    if (order.payment_status === 'paid') return NextResponse.json({ ok: true });

    const { data: updated } = await sb
      .from('orders')
      .update({ payment_status: 'paid', status: 'confirmed', razorpay_payment_id: rzpPaymentId })
      .eq('id', order.id)
      .neq('payment_status', 'paid')   // whichever path gets here first wins
      .select('id')
      .maybeSingle();

    // another request won the race and has already sent the emails
    if (!updated) return NextResponse.json({ ok: true });

    await Promise.allSettled([
      sendOrderConfirmation(order),
      sendOrderAlert(order),
      order.wa_optin
        ? sendOrderWhatsApp({
            phone: order.phone,
            customerName: order.customer_name,
            orderNo: order.order_no,
            total: order.total,
          })
        : Promise.resolve(false),
    ]);
    return NextResponse.json({ ok: true });
  }

  if (event.event === 'payment.failed') {
    if (order.payment_status === 'paid') return NextResponse.json({ ok: true });

    await sb
      .from('orders')
      .update({ payment_status: 'failed', status: 'cancelled' })
      .eq('id', order.id)
      .neq('payment_status', 'paid');

    // give the stock back, but only once
    if (order.status !== 'cancelled') {
      const lines = (order.order_items ?? [])
        .filter((i: { variant_id: string | null }) => i.variant_id)
        .map((i: { variant_id: string; qty: number }) => ({ variant_id: i.variant_id, qty: i.qty }));
      if (lines.length) await sb.rpc('release_stock', { lines });
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true });
}
