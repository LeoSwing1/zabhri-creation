import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase-server';
import { dbConfigured } from '@/lib/queries';
import { rupee, dateIN } from '@/lib/format';
import type { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';

const STATUS_TONE: Record<string, string> = {
  pending: 'bg-kesari/15 text-kesari',
  confirmed: 'bg-mor/15 text-mor',
  packed: 'bg-mor/15 text-mor',
  shipped: 'bg-night/10 text-night',
  delivered: 'bg-mor text-white',
  cancelled: 'bg-ink/10 text-ink-soft',
};

export default async function AdminOrdersPage() {
  if (!dbConfigured()) {
    return (
      <section className="shell max-w-[620px] py-24">
        <h1 className="text-[28px]">Database not connected</h1>
        <p className="mt-4 text-ink-soft">
          Put the Supabase keys in <code className="bg-marble px-1.5 py-0.5">.env.local</code> and run{' '}
          <code className="bg-marble px-1.5 py-0.5">supabase/schema.sql</code>. The README has the full steps.
        </p>
      </section>
    );
  }

  const sb = await supabaseServer();
  const { data, error } = await sb
    .from('orders')
    .select('id, order_no, customer_name, phone, city, state, total, payment_method, payment_status, status, courier, awb, created_at')
    .order('created_at', { ascending: false })
    .limit(100);

  const orders = (data ?? []) as Order[];
  const open = orders.filter((o) => o.status === 'pending').length;
  const revenue = orders.filter((o) => o.payment_status === 'paid').reduce((n, o) => n + o.total, 0);

  return (
    <section className="shell py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-[clamp(24px,2.6vw,32px)]">Orders</h1>
          <p className="mt-1 text-[15px] text-ink-soft">Newest first · last 100 orders</p>
        </div>
        <div className="flex gap-8">
          <div>
            <span className="block font-serif text-[26px]">{open}</span>
            <span className="text-[13px] text-ink-soft">to action</span>
          </div>
          <div>
            <span className="block font-serif text-[26px]">{rupee(revenue)}</span>
            <span className="text-[13px] text-ink-soft">paid, in these 100</span>
          </div>
        </div>
      </div>

      {error && (
        <p className="border-l-[3px] border-kesari bg-kesari/5 py-3 pl-4 text-[14px]">
          Orders did not load. If you are not an admin yet, add your user id to the
          <code>admins</code> table in Supabase.
        </p>
      )}

      {orders.length === 0 && !error ? (
        <p className="border border-marble-lo bg-white px-6 py-16 text-center text-ink-soft">
          No orders yet.
        </p>
      ) : (
        <div className="overflow-x-auto border border-marble-lo bg-white">
          <table className="w-full min-w-[820px] border-collapse text-[14.5px]">
            <thead>
              <tr className="border-b border-marble-lo text-left text-[13px] text-ink-soft">
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Ships to</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Dispatch</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-marble-lo/70 last:border-0 hover:bg-marble/40">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${o.id}`} className="font-serif text-[15px] underline-offset-4 hover:underline">
                      {o.order_no}
                    </Link>
                    <span className="block text-[12.5px] text-ink-soft">{dateIN(o.created_at)}</span>
                  </td>
                  <td className="px-4 py-3">
                    {o.customer_name}
                    <a href={`tel:+91${o.phone}`} className="block text-[12.5px] text-ink-soft hover:text-kesari">
                      {o.phone}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{o.city}, {o.state}</td>
                  <td className="px-4 py-3">
                    <span className="uppercase">{o.payment_method}</span>
                    <span className={`ml-2 rounded-sm px-1.5 py-0.5 text-[11.5px] ${o.payment_status === 'paid' ? 'bg-mor text-white' : 'bg-ink/10 text-ink-soft'}`}>
                      {o.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-sm px-2 py-1 text-[12px] ${STATUS_TONE[o.status]}`}>{o.status}</span>
                  </td>
                  <td className="px-4 py-3 text-[13px]">
                    {o.awb ? (
                      <>
                        {o.courier}
                        <span className="block text-ink-soft">{o.awb}</span>
                      </>
                    ) : (
                      <span className="text-ink-soft/60">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-serif text-[16px]">{rupee(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
