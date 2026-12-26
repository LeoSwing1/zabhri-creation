import { supabaseAdmin } from './supabase-server';
import { dbConfigured } from './queries';

/** How long an unpaid order may sit on its stock before the stock goes back. */
export const STALE_MINUTES = 30;

/**
 * Gives back stock claimed by orders that were never paid for.
 *
 * Called two ways. A daily cron is the floor — that is as often as Vercel's
 * Hobby plan will run one — but a day is far too long to leave the last piece
 * of a size locked up. So the order route also runs it just before it reserves
 * stock, which is exactly the moment the stock matters: a customer trying to
 * buy the thing somebody else abandoned frees it themselves.
 *
 * Bounded and safe to run as often as you like: cancelling is what releases,
 * and an order can only be cancelled once.
 */
export async function releaseStaleOrders(limit = 50): Promise<number> {
  if (!dbConfigured()) return 0;

  const sb = supabaseAdmin();
  const cutoff = new Date(Date.now() - STALE_MINUTES * 60_000).toISOString();

  const { data: stale, error } = await sb
    .from('orders')
    .select('id, coupon_code, order_items ( variant_id, qty )')
    .eq('payment_method', 'razorpay')
    .eq('payment_status', 'unpaid')
    .eq('status', 'pending')
    .lt('created_at', cutoff)
    .limit(limit);

  if (error || !stale?.length) return 0;

  let released = 0;
  for (const order of stale) {
    // Cancel first. If this updates nothing, something else got there and the
    // stock is already back — skip rather than release the same units twice.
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
    if (order.coupon_code) await sb.rpc('release_coupon', { p_code: order.coupon_code });
    released += 1;
  }
  return released;
}
