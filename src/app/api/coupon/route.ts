import { NextResponse } from 'next/server';
import { priceCart } from '@/lib/pricing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Prices a basket with a code applied, so the checkout can show the discount
 * before the customer pays.
 *
 * It re-prices the whole basket from the catalogue rather than taking a
 * subtotal from the browser — otherwise a made-up subtotal would mint a
 * made-up discount. This is a preview only; the order route prices again when
 * the order is actually placed.
 */
export async function POST(req: Request) {
  let body: { lines?: unknown; code?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'We could not read that request.' }, { status: 400 });
  }

  const priced = await priceCart(body.lines as never, body.code);
  if (!priced.ok) return NextResponse.json({ error: priced.error }, { status: 400 });

  if (priced.couponError) {
    return NextResponse.json({ error: priced.couponError }, { status: 400 });
  }

  return NextResponse.json({
    code: priced.coupon,
    discount: priced.discount,
    subtotal: priced.subtotal,
    shipping: priced.shipping,
    total: priced.total,
  });
}
