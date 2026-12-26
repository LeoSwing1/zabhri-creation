'use client';

/**
 * Thin wrapper over GA4 and the Meta Pixel.
 * Every call is a no-op when the tags are not configured, so nothing here
 * can break the shop if the IDs are missing or a blocker is running.
 */

type Item = { id: string; name: string; price?: number | null; qty?: number; variant?: string };

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const ga = (event: string, params: Record<string, unknown>) => {
  try { window.gtag?.('event', event, params); } catch { /* ignore */ }
};
const fb = (event: string, params: Record<string, unknown>) => {
  try { window.fbq?.('track', event, params); } catch { /* ignore */ }
};

const toGaItems = (items: Item[]) =>
  items.map((i) => ({
    item_id: i.id,
    item_name: i.name,
    item_variant: i.variant,
    price: i.price ?? undefined,
    quantity: i.qty ?? 1,
  }));

const value = (items: Item[]) =>
  items.reduce((n, i) => n + (i.price ?? 0) * (i.qty ?? 1), 0);

export function trackViewItem(item: Item) {
  ga('view_item', { currency: 'INR', value: item.price ?? 0, items: toGaItems([item]) });
  fb('ViewContent', { content_ids: [item.id], content_name: item.name, content_type: 'product', currency: 'INR', value: item.price ?? 0 });
}

export function trackAddToCart(item: Item) {
  ga('add_to_cart', { currency: 'INR', value: value([item]), items: toGaItems([item]) });
  fb('AddToCart', { content_ids: [item.id], content_name: item.name, content_type: 'product', currency: 'INR', value: value([item]) });
}

export function trackBeginCheckout(items: Item[]) {
  ga('begin_checkout', { currency: 'INR', value: value(items), items: toGaItems(items) });
  fb('InitiateCheckout', { content_ids: items.map((i) => i.id), content_type: 'product', num_items: items.length, currency: 'INR', value: value(items) });
}

export function trackPurchase(orderNo: string, total: number, items: Item[]) {
  ga('purchase', { transaction_id: orderNo, currency: 'INR', value: total, items: toGaItems(items) });
  fb('Purchase', { content_ids: items.map((i) => i.id), content_type: 'product', currency: 'INR', value: total });
}

export function trackLead(kind: string) {
  ga('generate_lead', { currency: 'INR', value: 0, method: kind });
  fb('Lead', { content_category: kind });
}
