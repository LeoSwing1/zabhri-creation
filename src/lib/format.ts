export const rupee = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function shippingFor(subtotal: number, freeAbove: number, flat: number) {
  return subtotal >= freeAbove ? 0 : flat;
}

export const dateIN = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata',
  });

/** A product with no price yet is shown as "Price on request" and routed to enquiry. */
export const hasPrice = (p: { price: number | null }) =>
  typeof p.price === 'number' && p.price > 0;

export const priceLabel = (price: number | null) =>
  typeof price === 'number' && price > 0 ? rupee(price) : 'Price on request';
