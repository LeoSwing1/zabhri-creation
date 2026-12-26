import { supabaseServer } from '@/lib/supabase-server';
import { dbConfigured } from '@/lib/queries';
import CouponsAdmin from '@/components/admin/CouponsAdmin';

export const dynamic = 'force-dynamic';

export default async function AdminCouponsPage() {
  if (!dbConfigured()) {
    return (
      <section className="shell max-w-[620px] py-24">
        <h1 className="text-[28px]">Database not connected</h1>
        <p className="mt-4 text-ink-soft">
          Codes Supabase mein rehte hain. Keys daalkar{' '}
          <code className="bg-marble px-1.5 py-0.5">supabase/migration-coupons.sql</code> chala dein.
        </p>
      </section>
    );
  }

  const sb = await supabaseServer();
  const { data } = await sb.from('coupons').select('*').order('created_at', { ascending: false });
  return <CouponsAdmin coupons={(data ?? []) as never} />;
}
