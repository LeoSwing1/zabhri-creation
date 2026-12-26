import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';
import { dbConfigured } from '@/lib/queries';

/**
 * Order lookup for customers. The order number alone is not enough —
 * the phone number must match too, so this cannot be used to enumerate orders.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'We could not read that request.' }, { status: 400 });
  }

  const orderNo = String(body.order_no ?? '').trim().toUpperCase();
  const phone = String(body.phone ?? '').replace(/[^\d]/g, '').slice(-10);

  if (!orderNo) return NextResponse.json({ error: 'Enter your order number.' }, { status: 400 });
  if (phone.length !== 10) {
    return NextResponse.json({ error: 'Enter the 10-digit mobile number used for the order.' }, { status: 400 });
  }

  if (!dbConfigured()) {
    return NextResponse.json({ error: 'Order tracking is not switched on yet.' }, { status: 503 });
  }

  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select('order_no, status, payment_status, courier, awb, tracking_url, dispatched_at, delivered_at, created_at, city, state, total, order_items ( product_name, variant_label, qty )')
    .eq('order_no', orderNo)
    .eq('phone', phone)
    .maybeSingle();

  // Same message either way — a wrong phone must not reveal that the order exists.
  if (error || !data) {
    return NextResponse.json(
      { error: 'No order matched that number and mobile. Please check both.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, order: data });
}
