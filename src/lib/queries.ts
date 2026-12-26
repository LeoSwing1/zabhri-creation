import { supabaseServer } from './supabase-server';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS, FALLBACK_SETTINGS } from './fallback';
import type { Category, Product, StoreSettings } from './types';

/** True once both Supabase env vars are present. */
export const dbConfigured = () =>
  !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const PRODUCT_COLS = `
  id, slug, name_en, name_hi, blurb, description, category_id, price, mrp, tag, icon,
  images, metal, is_featured, is_active, sort, created_at,
  categories ( slug, name_en, name_hi ),
  product_variants ( id, product_id, label, price_delta, stock, track_stock, low_stock_at, sort )
`;

const bySort = <T extends { sort: number }>(rows: T[]) => [...rows].sort((a, b) => a.sort - b.sort);

export async function getSettings(): Promise<StoreSettings> {
  if (!dbConfigured()) return FALLBACK_SETTINGS;
  try {
    const sb = await supabaseServer();
    const { data, error } = await sb.from('store_settings').select('*').eq('id', 1).single();
    if (error || !data) return FALLBACK_SETTINGS;
    return data as StoreSettings;
  } catch {
    return FALLBACK_SETTINGS;
  }
}

export async function getCategories(): Promise<Category[]> {
  if (!dbConfigured()) return FALLBACK_CATEGORIES;
  try {
    const sb = await supabaseServer();
    const { data, error } = await sb.from('categories').select('*').order('sort');
    if (error || !data?.length) return FALLBACK_CATEGORIES;
    return data as Category[];
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export async function getProducts(): Promise<Product[]> {
  if (!dbConfigured()) return FALLBACK_PRODUCTS;
  try {
    const sb = await supabaseServer();
    const { data, error } = await sb
      .from('products')
      .select(PRODUCT_COLS)
      .eq('is_active', true)
      .order('sort');
    if (error || !data?.length) return FALLBACK_PRODUCTS;
    return (data as unknown as Product[]).map((p) => ({
      ...p,
      product_variants: bySort(p.product_variants ?? []),
    }));
  } catch {
    return FALLBACK_PRODUCTS;
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  if (!dbConfigured()) return FALLBACK_PRODUCTS.find((p) => p.slug === slug) ?? null;
  try {
    const sb = await supabaseServer();
    const { data, error } = await sb
      .from('products')
      .select(PRODUCT_COLS)
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();
    if (error || !data) return FALLBACK_PRODUCTS.find((p) => p.slug === slug) ?? null;
    const p = data as unknown as Product;
    return { ...p, product_variants: bySort(p.product_variants ?? []) };
  } catch {
    return FALLBACK_PRODUCTS.find((p) => p.slug === slug) ?? null;
  }
}

export async function getFeatured(limit = 4): Promise<Product[]> {
  const all = await getProducts();
  const featured = all.filter((p) => p.is_featured);
  return (featured.length ? featured : all).slice(0, limit);
}
