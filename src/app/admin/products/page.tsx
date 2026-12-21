import { supabaseServer } from '@/lib/supabase-server';
import { dbConfigured } from '@/lib/queries';
import ProductsAdmin from '@/components/admin/ProductsAdmin';
import type { Category, Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  if (!dbConfigured()) {
    return (
      <section className="shell max-w-[620px] py-24">
        <h1 className="text-[28px]">Database connect nahi hai</h1>
        <p className="mt-4 text-ink-soft">Supabase set karne ke baad products yahan se manage honge.</p>
      </section>
    );
  }

  const sb = await supabaseServer();
  const [{ data: products }, { data: categories }] = await Promise.all([
    sb.from('products').select('*, product_variants ( id, product_id, label, price_delta, stock, track_stock, sort )').order('sort'),
    sb.from('categories').select('*').order('sort'),
  ]);

  return (
    <ProductsAdmin
      products={(products ?? []) as Product[]}
      categories={(categories ?? []) as Category[]}
    />
  );
}
