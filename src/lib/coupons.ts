import { supabaseAdmin } from './supabase-server';
import { dbConfigured } from './queries';

export type Coupon = {
  code: string;
  kind: 'percent' | 'flat';
  value: number;
  min_order: number;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  active: boolean;
};

export type CouponResult =
  | { ok: true; code: string; discount: number; label: string }
  | { ok: false; error: string };

/** Codes are case- and space-insensitive to type; stored upper case. */
export const normaliseCode = (raw: unknown) =>
  typeof raw === 'string' ? raw.trim().toUpperCase().replace(/\s+/g, '') : '';

/**
 * Works out what a code is worth against a subtotal.
 *
 * Kept apart from the database read so the rules can be read in one place and
 * so the same arithmetic runs whether the coupon came from a live lookup or a
 * demo one. The discount never exceeds the subtotal — shipping is not
 * discountable, and a total can never go below zero.
 */
export function discountFor(c: Coupon, subtotal: number): CouponResult {
  const now = Date.now();

  if (!c.active) return { ok: false, error: 'That code is no longer active.' };
  if (c.starts_at && new Date(c.starts_at).getTime() > now)
    return { ok: false, error: 'That code is not live yet.' };
  if (c.expires_at && new Date(c.expires_at).getTime() <= now)
    return { ok: false, error: 'That code has expired.' };
  if (c.usage_limit !== null && c.used_count >= c.usage_limit)
    return { ok: false, error: 'That code has been fully used.' };
  if (subtotal < c.min_order)
    return {
      ok: false,
      error: `That code needs a basket of ₹${c.min_order.toLocaleString('en-IN')} or more.`,
    };

  let discount =
    c.kind === 'percent' ? Math.floor((subtotal * c.value) / 100) : Math.floor(c.value);

  if (c.kind === 'percent' && c.max_discount !== null) {
    discount = Math.min(discount, c.max_discount);
  }
  discount = Math.max(0, Math.min(discount, subtotal));

  if (discount <= 0) return { ok: false, error: 'That code is worth nothing on this basket.' };

  return {
    ok: true,
    code: c.code,
    discount,
    label: c.kind === 'percent' ? `${c.value}% off` : `₹${c.value} off`,
  };
}

/** Demo codes, so the checkout can be tried before a database exists. */
const DEMO: Coupon[] = [
  { code: 'WELCOME10', kind: 'percent', value: 10, min_order: 499, max_discount: 150,
    usage_limit: null, used_count: 0, starts_at: null, expires_at: null, active: true },
  { code: 'NAZAR50', kind: 'flat', value: 50, min_order: 599, max_discount: null,
    usage_limit: null, used_count: 0, starts_at: null, expires_at: null, active: true },
];

/** Looks a code up and prices it. Never says whether a code exists — see below. */
export async function applyCoupon(rawCode: unknown, subtotal: number): Promise<CouponResult> {
  const code = normaliseCode(rawCode);
  if (!code) return { ok: false, error: 'Enter a code.' };
  if (code.length > 32) return { ok: false, error: 'That code is not valid.' };

  if (!dbConfigured()) {
    const demo = DEMO.find((c) => c.code === code);
    // The same wording whether the code is wrong or simply unknown: anything
    // else turns the box into a way of guessing live codes.
    return demo ? discountFor(demo, subtotal) : { ok: false, error: 'That code is not valid.' };
  }

  const { data, error } = await supabaseAdmin()
    .from('coupons')
    .select('*')
    .eq('code', code)
    .maybeSingle();

  if (error || !data) return { ok: false, error: 'That code is not valid.' };
  return discountFor(data as Coupon, subtotal);
}

/**
 * Takes one redemption off a limited code, atomically.
 *
 * Returns false when the code ran out between the customer applying it and
 * paying — the caller must then drop the discount rather than honour it.
 */
export async function claimCoupon(code: string): Promise<boolean> {
  if (!dbConfigured()) return true;
  const { data, error } = await supabaseAdmin().rpc('claim_coupon', { p_code: code });
  return !error && data === true;
}

export async function releaseCoupon(code: string): Promise<void> {
  if (!dbConfigured() || !code) return;
  await supabaseAdmin().rpc('release_coupon', { p_code: code });
}
