import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';
import { dbConfigured } from '@/lib/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** How long an unpaid order may sit on its stock before the stock goes back. */
const STALE_MINUTES = 30;

/**
 * Gives back stock claimed by orders that were never paid for.
 *
 * Stock is reserved the moment an order is created, so the last bracelet in a
 * size cannot be sold twice while someone is at the bank screen. But a customer
 * who changes their mind just closes the tab, and nothing tells us. Without
 * this the stock sits claimed until somebody notices and cancels by hand, and
 * the shop shows sold out while the drawer is full.
 *
 * Razorpay's payment.failed webhook covers a payment that was actually
 * attempted and declined. This covers the quieter case: a checkout that was
 * opened and abandoned.
 *
 * Runs on a schedule (see vercel.json). Safe to run as often as you like —
 * each order is only released once, because releasing also cancels it.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  // Without a secret this endpoint would let anyone cancel pending orders.
  if (!secret) {
    return NextResponse.json({ error: 'CRON_SECRET is not set.' }, { status: 503 });
  }
  if (req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Not allowed.' }, { status: 401 });
  }
  if (!dbConfigured()) return NextResponse.json({ ok: true, released: 0 });

  const sb = supabaseAdmin();
  const cutoff = new Date(Date.now() - STALE_MINUTES * 60_000).toISOString();

  const { data: stale, error } = await sb
    .from('orders')
    .select('id, order_items ( variant_id, qty )')
    .eq('payment_method', 'razorpay')
    .eq('payment_status', 'unpaid')
    .eq('status', 'pending')
    .lt('created_at', cutoff)
    .limit(100);

  if (error) {
    return NextResponse.json({ error: 'Could not read orders.' }, { status: 500 });
  }

  let released = 0;

  for (const order of stale ?? []) {
    // Cancel first. If this does not update a row, something else got there
    // first and the stock has already gone back — skip it rather than release
    // the same units twice.
    const { data: claimed } = await sb
      .from('orders')
      .update({ status: 'cancelled', payment_status: 'failed' })
      .eq('id', order.id)
      .eq('status', 'pending')
      .eq('payment_status', 'unpaid')
      .select('id')
      .maybeSingle();

    if (!claimed) continue;

    const lines = (order.order_items ?? [])
      .filter((i: { variant_id: string | null }) => i.variant_id)
      .map((i: { variant_id: string; qty: number }) => ({ variant_id: i.variant_id, qty: i.qty }));

    if (lines.length) await sb.rpc('release_stock', { lines });
    released += 1;
  }

  return NextResponse.json({ ok: true, released, cutoff });
}
