import { supabaseServer } from '@/lib/supabase-server';
import { dbConfigured } from '@/lib/queries';
import StockAdmin from '@/components/admin/StockAdmin';
import type { Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminStockPage() {
  if (!dbConfigured()) {
    return (
      <section className="shell max-w-[620px] py-24">
        <h1 className="text-[28px]">Database not connected</h1>
        <p className="mt-4 text-ink-soft">
          Stock is kept in Supabase. Add the keys and run <code className="bg-marble px-1.5 py-0.5">supabase/schema.sql</code>
          {' '}(or <code className="bg-marble px-1.5 py-0.5">migration-stock.sql</code> on an existing database).
        </p>
      </section>
    );
  }

  const sb = await supabaseServer();
  const { data } = await sb
    .from('products')
    .select('id, slug, name_en, name_hi, icon, images, is_active, sort, product_variants ( id, product_id, label, price_delta, stock, track_stock, low_stock_at, sort )')
    .order('sort');

  return <StockAdmin products={(data ?? []) as unknown as Product[]} />;
}
