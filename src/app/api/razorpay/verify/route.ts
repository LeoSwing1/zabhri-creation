import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';
import { dbConfigured } from '@/lib/queries';
import { verifyRazorpaySignature } from '@/lib/razorpay';
import { sendOrderConfirmation, sendOrderAlert } from '@/lib/email';
import { sendOrderWhatsApp } from '@/lib/whatsapp';

export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'We could not read that request.' }, { status: 400 });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: 'Payment details are incomplete.' }, { status: 400 });
  }

  const valid = await verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);

  if (!valid) {
    if (dbConfigured() && order_id) {
      await supabaseAdmin()
        .from('orders')
        .update({ payment_status: 'failed' })
        .eq('id', order_id)
        .eq('razorpay_order_id', razorpay_order_id);
    }
    return NextResponse.json({ error: 'That payment could not be verified.' }, { status: 400 });
  }

  if (dbConfigured() && order_id) {
    const sb = supabaseAdmin();
    const { data: order, error } = await sb
      .from('orders')
      .update({ payment_status: 'paid', status: 'confirmed', razorpay_payment_id })
      .eq('id', order_id)
      .eq('razorpay_order_id', razorpay_order_id)
      .select('*, order_items ( product_name, variant_label, qty, line_total )')
      .single();

    if (error || !order) {
      return NextResponse.json({ error: 'The order could not be updated. Please message us on WhatsApp.' }, { status: 500 });
    }

    const mail = {
      orderNo: order.order_no,
      customerName: order.customer_name,
      email: order.email,
      phone: order.phone,
      address: order.address,
      city: order.city,
      state: order.state,
      pincode: order.pincode,
      items: order.order_items ?? [],
      subtotal: order.subtotal,
      shipping: order.shipping,
      total: order.total,
      paymentMethod: order.payment_method,
    };
    await Promise.allSettled([
      sendOrderConfirmation(mail),
      sendOrderAlert(mail),
      order.wa_optin
        ? sendOrderWhatsApp({
            phone: order.phone,
            customerName: order.customer_name,
            orderNo: order.order_no,
            total: order.total,
          })
        : Promise.resolve(false),
    ]);
  }

  return NextResponse.json({ ok: true });
}
