'use server';

import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase-server';
import { slugify } from '@/lib/format';
import { trackingLink } from '@/lib/couriers';
import { sendDispatchNotice } from '@/lib/email';

type Result = { ok: true } | { ok: false; error: string };

/** Every action goes through the user's own session, so RLS enforces is_admin(). */
async function asAdmin() {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  if (!data.user) return null;
  return sb;
}

const DENIED = { ok: false as const, error: 'Aapke paas permission nahi hai.' };

export async function setOrderStatus(orderId: string, status: string): Promise<Result> {
  const sb = await asAdmin();
  if (!sb) return DENIED;
  const allowed = ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
  if (!allowed.includes(status)) return { ok: false, error: 'Status galat hai.' };

  const { data: before } = await sb.from('orders').select('status').eq('id', orderId).single();

  const { error } = await sb.from('orders').update({ status }).eq('id', orderId);
  if (error) return { ok: false, error: 'Update failed.' };

  // Putting an order back on the shelf returns its stock, once.
  if (status === 'cancelled' && before?.status !== 'cancelled') {
    await releaseOrderStock(sb, orderId);
  }
  revalidatePath('/admin');
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

export async function setPaymentStatus(orderId: string, payment_status: string): Promise<Result> {
  const sb = await asAdmin();
  if (!sb) return DENIED;
  const allowed = ['unpaid', 'paid', 'refunded', 'failed'];
  if (!allowed.includes(payment_status)) return { ok: false, error: 'Status galat hai.' };

  const { error } = await sb.from('orders').update({ payment_status }).eq('id', orderId);
  if (error) return { ok: false, error: 'Update nahi hua.' };
  revalidatePath('/admin');
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

export async function saveProduct(form: FormData): Promise<Result> {
  const sb = await asAdmin();
  if (!sb) return DENIED;

  const id = String(form.get('id') ?? '').trim();
  const name_en = String(form.get('name_en') ?? '').trim();
  const price = Number(form.get('price'));
  const mrp = Number(form.get('mrp'));

  if (name_en.length < 2) return { ok: false, error: 'Product ka naam likhein.' };
  if (!Number.isFinite(price) || price < 1) return { ok: false, error: 'Price galat hai.' };
  if (!Number.isFinite(mrp) || mrp < price) return { ok: false, error: 'MRP price se kam nahi ho sakta.' };

  const images = String(form.get('images') ?? '')
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const row = {
    slug: String(form.get('slug') ?? '').trim() || slugify(name_en),
    name_en,
    name_hi: String(form.get('name_hi') ?? '').trim(),
    blurb: String(form.get('blurb') ?? '').trim(),
    description: String(form.get('description') ?? '').trim(),
    category_id: String(form.get('category_id') ?? '') || null,
    price: Math.round(price),
    mrp: Math.round(mrp),
    tag: String(form.get('tag') ?? '').trim() || null,
    icon: String(form.get('icon') ?? 'i-kada'),
    metal: String(form.get('metal') ?? '').trim() || null,
    images,
    is_featured: form.get('is_featured') === 'on',
    is_active: form.get('is_active') === 'on',
    sort: Number(form.get('sort')) || 0,
  };

  const { error } = id
    ? await sb.from('products').update(row).eq('id', id)
    : await sb.from('products').insert(row);

  if (error) {
    return {
      ok: false,
      error: error.code === '23505' ? 'Ye slug pehle se hai — doosra slug dein.' : 'Save nahi hua.',
    };
  }

  revalidatePath('/admin/products');
  revalidatePath('/shop');
  revalidatePath('/');
  return { ok: true };
}

export async function setProductActive(id: string, is_active: boolean): Promise<Result> {
  const sb = await asAdmin();
  if (!sb) return DENIED;
  const { error } = await sb.from('products').update({ is_active }).eq('id', id);
  if (error) return { ok: false, error: 'Update nahi hua.' };
  revalidatePath('/admin/products');
  revalidatePath('/shop');
  return { ok: true };
}

export async function saveSettings(form: FormData): Promise<Result> {
  const sb = await asAdmin();
  if (!sb) return DENIED;

  const num = (k: string, min = 0) => {
    const v = Number(form.get(k));
    return Number.isFinite(v) && v >= min ? Math.round(v) : null;
  };

  const free_ship_above = num('free_ship_above');
  const ship_flat = num('ship_flat');
  const cod_max = num('cod_max');
  const whatsapp = String(form.get('whatsapp_number') ?? '').replace(/[^\d]/g, '');

  if (free_ship_above === null || ship_flat === null || cod_max === null) {
    return { ok: false, error: 'Numbers galat hain.' };
  }
  if (whatsapp.length < 10 || whatsapp.length > 15) {
    return { ok: false, error: 'WhatsApp number country code ke saath likhein, jaise 919876543210.' };
  }

  const { error } = await sb
    .from('store_settings')
    .update({
      free_ship_above,
      ship_flat,
      cod_max,
      cod_enabled: form.get('cod_enabled') === 'on',
      whatsapp_number: whatsapp,
      store_phone: String(form.get('store_phone') ?? '').trim(),
      announcement: String(form.get('announcement') ?? '').trim(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', 1);

  if (error) return { ok: false, error: 'Save nahi hua.' };
  revalidatePath('/', 'layout');
  return { ok: true };
}

/** Records the courier and AWB, marks the order shipped, and emails the tracking link. */
export async function setDispatch(orderId: string, form: FormData): Promise<Result> {
  const sb = await asAdmin();
  if (!sb) return DENIED;

  const courier = String(form.get('courier') ?? '').trim();
  const awb = String(form.get('awb') ?? '').trim();
  const manualUrl = String(form.get('tracking_url') ?? '').trim();

  if (!courier) return { ok: false, error: 'Choose a courier.' };
  if (awb.length < 5) return { ok: false, error: 'That tracking number looks too short.' };
  if (manualUrl && !/^https:\/\//i.test(manualUrl)) {
    return { ok: false, error: 'The tracking link must start with https://' };
  }

  const tracking_url = manualUrl || trackingLink(courier, awb);

  const { data: order, error } = await sb
    .from('orders')
    .update({
      courier,
      awb,
      tracking_url,
      dispatched_at: new Date().toISOString(),
      status: 'shipped',
    })
    .eq('id', orderId)
    .select('order_no, customer_name, email, city')
    .single();

  if (error || !order) return { ok: false, error: 'Dispatch could not be saved.' };

  await sendDispatchNotice({
    orderNo: order.order_no,
    customerName: order.customer_name,
    email: order.email,
    courier,
    awb,
    trackingUrl: tracking_url,
    city: order.city,
  }).catch(() => false);

  revalidatePath('/admin');
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

/** Closes the order out. */
export async function markDelivered(orderId: string): Promise<Result> {
  const sb = await asAdmin();
  if (!sb) return DENIED;
  const { error } = await sb
    .from('orders')
    .update({ status: 'delivered', delivered_at: new Date().toISOString() })
    .eq('id', orderId);
  if (error) return { ok: false, error: 'Update failed.' };
  revalidatePath('/admin');
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

type Sb = Awaited<ReturnType<typeof supabaseServer>>;

/** Rebuilds the variant lines of an order and hands the stock back. */
async function releaseOrderStock(sb: Sb, orderId: string) {
  const { data: items } = await sb
    .from('order_items')
    .select('product_id, variant_label, qty')
    .eq('order_id', orderId);
  if (!items?.length) return;

  const productIds = [...new Set(items.map((i) => i.product_id).filter(Boolean))] as string[];
  if (!productIds.length) return;

  const { data: variants } = await sb
    .from('product_variants')
    .select('id, product_id, label')
    .in('product_id', productIds);
  if (!variants?.length) return;

  const lines = items
    .map((i) => {
      const v = variants.find((x) => x.product_id === i.product_id && x.label === i.variant_label);
      return v ? { variant_id: v.id, qty: i.qty } : null;
    })
    .filter(Boolean);

  if (lines.length) await sb.rpc('release_stock', { lines });
}

/** Stock for one size. */
export async function setStock(variantId: string, form: FormData): Promise<Result> {
  const sb = await asAdmin();
  if (!sb) return DENIED;

  const stock = Number(form.get('stock'));
  const low = Number(form.get('low_stock_at'));
  const track = form.get('track_stock') === 'on';

  if (!Number.isFinite(stock) || stock < 0 || stock > 1_000_000) {
    return { ok: false, error: 'Stock must be zero or more.' };
  }
  if (!Number.isFinite(low) || low < 0 || low > 10_000) {
    return { ok: false, error: 'The low-stock number is not valid.' };
  }

  const { error } = await sb
    .from('product_variants')
    .update({ stock: Math.round(stock), low_stock_at: Math.round(low), track_stock: track })
    .eq('id', variantId);

  if (error) return { ok: false, error: 'Stock could not be saved.' };

  revalidatePath('/admin/stock');
  revalidatePath('/shop');
  revalidatePath('/', 'layout');
  return { ok: true };
}

/** Quick +/- from the stock table. */
export async function adjustStock(variantId: string, delta: number): Promise<Result> {
  const sb = await asAdmin();
  if (!sb) return DENIED;
  if (!Number.isFinite(delta) || Math.abs(delta) > 10_000) {
    return { ok: false, error: 'That change is too large.' };
  }

  const { data: v, error: readErr } = await sb
    .from('product_variants')
    .select('stock')
    .eq('id', variantId)
    .single();
  if (readErr || !v) return { ok: false, error: 'Size not found.' };

  const next = Math.max(0, v.stock + Math.round(delta));
  const { error } = await sb.from('product_variants').update({ stock: next }).eq('id', variantId);
  if (error) return { ok: false, error: 'Stock could not be saved.' };

  revalidatePath('/admin/stock');
  revalidatePath('/shop');
  return { ok: true };
}
