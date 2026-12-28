import { dbConfigured, getProducts, getSettings } from './queries';
import { applyCoupon } from './coupons';
import { cleanPersonalisation } from './personalise';
import { shippingFor } from './format';
import type { OrderItem } from './types';

export type IncomingLine = {
  productId: string;
  variantId: string | null;
  qty: number;
  personalisation?: unknown;
};

/**
 * Re-prices a cart on the server from the catalogue.
 * Prices sent by the browser are never trusted.
 */
export async function priceCart(lines: IncomingLine[], couponCode?: unknown) {
  if (!Array.isArray(lines) || lines.length === 0) {
    return { ok: false as const, error: 'Your basket is empty.' };
  }
  if (lines.length > 50) {
    return { ok: false as const, error: 'An order can hold at most 50 lines.' };
  }

  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  const items: OrderItem[] = [];
  const reserveLines: { variant_id: string; qty: number }[] = [];

  for (const line of lines) {
    const qty = Math.floor(Number(line.qty));
    if (!Number.isFinite(qty) || qty < 1 || qty > 99) {
      return { ok: false as const, error: 'That quantity is not valid.' };
    }

    const product = products.find((p) => p.id === line.productId);
    if (!product) {
      return { ok: false as const, error: 'An item is no longer available. Please check your basket.' };
    }

    const variants = product.product_variants ?? [];
    const variant = line.variantId ? variants.find((v) => v.id === line.variantId) : undefined;
    if (variants.length > 0 && !variant) {
      return { ok: false as const, error: `Please choose a size for ${product.name_en}.` };
    }
    if (variant?.track_stock && variant.stock < qty) {
      return {
        ok: false as const,
        error:
          variant.stock > 0
            ? `${product.name_en} (${variant.label}) has only ${variant.stock} left.`
            : `${product.name_en} (${variant.label}) is sold out.`,
      };
    }
    if (variant) reserveLines.push({ variant_id: variant.id, qty });

    if (typeof product.price !== 'number' || product.price <= 0) {
      return {
        ok: false as const,
        error: `${product.name_en} is price-on-request — please send an enquiry instead.`,
      };
    }

    const unitPrice = product.price + (variant?.price_delta ?? 0);
    items.push({
      product_id: dbConfigured() ? product.id : null,
      product_name: product.name_en,
      variant_label: variant?.label ?? '',
      // Sanitised here, not trusted from the browser: this text ends up in an
      // email and on the workshop's worksheet.
      personalisation: product.personalisable
        ? cleanPersonalisation(line.personalisation)
        : null,
      unit_price: unitPrice,
      qty,
      line_total: unitPrice * qty,
    });
  }

  const subtotal = items.reduce((n, i) => n + i.line_total, 0);

  // Worked out here, from the catalogue subtotal, never from anything the
  // browser sent. The shipping threshold is judged on the subtotal BEFORE the
  // discount, so a code cannot quietly cost the customer their free delivery.
  let discount = 0;
  let coupon: string | null = null;
  let couponError: string | null = null;
  if (couponCode) {
    const applied = await applyCoupon(couponCode, subtotal);
    if (applied.ok) {
      discount = applied.discount;
      coupon = applied.code;
    } else {
      couponError = applied.error;
    }
  }

  const shipping = shippingFor(subtotal, settings.free_ship_above, settings.ship_flat);
  const total = Math.max(0, subtotal - discount) + shipping;

  return {
    ok: true as const,
    items, reserveLines, subtotal, shipping, discount, coupon, couponError, total, settings,
  };
}

/** Light validation of the delivery details. */
export function validateCustomer(b: Record<string, unknown>) {
  const str = (k: string) => (typeof b[k] === 'string' ? (b[k] as string).trim() : '');
  const customer = {
    customer_name: str('name'),
    phone: str('phone').replace(/[^\d]/g, '').slice(-10),
    email: str('email') || null,
    address: str('address'),
    city: str('city'),
    state: str('state'),
    pincode: str('pincode').replace(/[^\d]/g, ''),
    notes: str('notes') || null,
  };

  if (customer.customer_name.length < 2) return { ok: false as const, error: 'Please tell us your name.' };
  if (customer.phone.length !== 10) return { ok: false as const, error: 'Please enter a 10-digit mobile number.' };
  if (customer.address.length < 8) return { ok: false as const, error: 'Please write the full address.' };
  if (!customer.city) return { ok: false as const, error: 'Please enter your city.' };
  if (!customer.state) return { ok: false as const, error: 'Please choose your state.' };
  if (customer.pincode.length !== 6) return { ok: false as const, error: 'Please enter a 6-digit pincode.' };
  if (customer.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customer.email)) {
    return { ok: false as const, error: 'That email address does not look right.' };
  }

  return { ok: true as const, customer };
}
