/**
 * Shiprocket — create the shipment, get an AWB, book the pickup.
 *
 * Everything is gated on SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD. Without
 * them the admin dispatch panel works exactly as it did: type the AWB in by
 * hand. This never becomes the only way to ship an order.
 *
 * Credentials are for an API user created in the Shiprocket panel under
 * Settings → API → Configure, not the owner's own login.
 */

const BASE = 'https://apiv2.shiprocket.in/v1/external';

export const shiprocketReady = () =>
  !!process.env.SHIPROCKET_EMAIL && !!process.env.SHIPROCKET_PASSWORD;

/**
 * Sources disagree on whether the token lasts 24 hours or 10 days, so it is
 * held for well under the shorter figure and any 401 triggers one fresh login
 * and one retry. Correct either way.
 */
let cached: { token: string; until: number } | null = null;

async function login(): Promise<string> {
  const r = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      email: process.env.SHIPROCKET_EMAIL,
      password: process.env.SHIPROCKET_PASSWORD,
    }),
  });
  const d = (await r.json().catch(() => ({}))) as { token?: string; message?: string };
  if (!r.ok || !d.token) throw new Error(d.message || 'Shiprocket login failed.');
  cached = { token: d.token, until: Date.now() + 20 * 60 * 60 * 1000 };
  return d.token;
}

async function token(): Promise<string> {
  if (cached && cached.until > Date.now()) return cached.token;
  return login();
}

async function call<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const t = await token();
  const r = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${t}`,
      ...(init.headers ?? {}),
    },
  });

  if (r.status === 401 && retry) {
    cached = null;
    return call<T>(path, init, false);
  }

  const body = (await r.json().catch(() => ({}))) as Record<string, unknown>;
  if (!r.ok) {
    const msg = (body.message as string) || (body.error as string) || `Shiprocket said ${r.status}.`;
    throw new Error(msg);
  }
  return body as T;
}

/** IST, which is what Shiprocket expects on order_date. */
const istDate = () => {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000);
  return d.toISOString().slice(0, 16).replace('T', ' ');
};

export type ShipOrder = {
  order_no: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  state: string;
  pincode: string;
  subtotal: number;
  payment_method: string;
  order_items?: { product_name: string; variant_label: string; qty: number; unit_price: number }[];
};

export type ShipResult = {
  awb: string;
  courier: string;
  shipmentId: number;
  pickupScheduled: boolean;
  label?: string | null;
};

/**
 * One call from the admin's point of view: create, assign, book.
 *
 * The three steps are not rolled back if a later one fails, on purpose — a
 * shipment that exists with no AWB is recoverable from the Shiprocket panel,
 * whereas a half-deleted one is not. The error says which step stopped.
 */
export async function shipOrder(order: ShipOrder): Promise<ShipResult> {
  if (!shiprocketReady()) throw new Error('Shiprocket credentials are not set.');

  const pickup = process.env.SHIPROCKET_PICKUP_LOCATION || 'Primary';
  const items = order.order_items?.length
    ? order.order_items
    : [{ product_name: 'Order', variant_label: '', qty: 1, unit_price: order.subtotal }];

  const created = await call<{ order_id: number; shipment_id: number }>('/orders/create/adhoc', {
    method: 'POST',
    body: JSON.stringify({
      order_id: order.order_no,
      order_date: istDate(),
      pickup_location: pickup,
      billing_customer_name: order.customer_name,
      billing_last_name: '',
      billing_address: order.address,
      billing_city: order.city,
      billing_pincode: order.pincode,
      billing_state: order.state,
      billing_country: 'India',
      billing_email: order.email || '',
      billing_phone: order.phone,
      shipping_is_billing: true,
      order_items: items.map((i) => ({
        name: [i.product_name, i.variant_label].filter(Boolean).join(' — ').slice(0, 100),
        sku: (i.product_name || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40),
        units: i.qty,
        selling_price: i.unit_price,
      })),
      // "COD" only for cash on delivery; everything else is prepaid
      payment_method: order.payment_method === 'cod' ? 'COD' : 'Prepaid',
      sub_total: order.subtotal,
      // A bracelet in a pouch. Devotional pieces are heavier — set these per
      // order from the panel when that line starts shipping.
      length: Number(process.env.SHIPROCKET_LENGTH_CM || 12),
      breadth: Number(process.env.SHIPROCKET_BREADTH_CM || 10),
      height: Number(process.env.SHIPROCKET_HEIGHT_CM || 4),
      weight: Number(process.env.SHIPROCKET_WEIGHT_KG || 0.1),
    }),
  });

  const awbRes = await call<{
    response?: { data?: { awb_code?: string; courier_name?: string } };
  }>('/courier/assign/awb', {
    method: 'POST',
    body: JSON.stringify({ shipment_id: created.shipment_id }),
  });

  const awb = awbRes.response?.data?.awb_code ?? '';
  const courier = awbRes.response?.data?.courier_name ?? '';
  if (!awb) throw new Error('Shipment created, but no AWB came back. Assign a courier in the Shiprocket panel.');

  // The pickup is the least important of the three: an unbooked pickup can be
  // booked from the panel, so a failure here does not lose the AWB.
  let pickupScheduled = true;
  try {
    await call('/courier/generate/pickup', {
      method: 'POST',
      body: JSON.stringify({ shipment_id: [created.shipment_id] }),
    });
  } catch {
    pickupScheduled = false;
  }

  let label: string | null = null;
  try {
    const l = await call<{ label_url?: string }>('/courier/generate/label', {
      method: 'POST',
      body: JSON.stringify({ shipment_id: [created.shipment_id] }),
    });
    label = l.label_url ?? null;
  } catch {
    label = null;
  }

  return { awb, courier, shipmentId: created.shipment_id, pickupScheduled, label };
}

/** Which couriers will carry it, and for how much. */
export async function serviceability(toPin: string, codAmount = 0) {
  if (!shiprocketReady()) throw new Error('Shiprocket credentials are not set.');
  const from = process.env.SHIPROCKET_PICKUP_PINCODE || '';
  const q = new URLSearchParams({
    pickup_postcode: from,
    delivery_postcode: toPin,
    weight: String(process.env.SHIPROCKET_WEIGHT_KG || 0.1),
    cod: codAmount > 0 ? '1' : '0',
  });
  return call<{ data?: { available_courier_companies?: unknown[] } }>(
    `/courier/serviceability/?${q}`,
    { method: 'GET' }
  );
}
