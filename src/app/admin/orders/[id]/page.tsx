import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase-server';
import { dbConfigured } from '@/lib/queries';
import { rupee, dateIN } from '@/lib/format';
import OrderControls from '@/components/admin/OrderControls';
import DispatchPanel from '@/components/admin/DispatchPanel';
import type { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!dbConfigured()) notFound();

  const sb = await supabaseServer();
  const { data } = await sb
    .from('orders')
    .select('*, order_items ( product_id, product_name, variant_label, unit_price, qty, line_total )')
    .eq('id', id)
    .maybeSingle();

  if (!data) notFound();
  const order = data as Order;

  const waText = encodeURIComponent(
    `Hello ${order.customer_name} 🙏\n\nWe have your Zabhri Creations order ${order.order_no}. ` +
    `Total ${rupee(order.total)}. We'll let you know as soon as it ships.`
  );

  return (
    <section className="shell py-10">
      <Link href="/admin" className="text-[14px] text-ink-soft underline-offset-4 hover:underline">
        ← All orders
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[clamp(24px,2.6vw,32px)]">{order.order_no}</h1>
          <p className="mt-1 text-[14px] text-ink-soft">{dateIN(order.created_at)}</p>
        </div>
        <a href={`https://wa.me/91${order.phone}?text=${waText}`} target="_blank" rel="noopener" className="btn btn-wa">
          Customer ko WhatsApp karein
        </a>
      </div>

      <div className="mt-8 grid grid-cols-[1.3fr_1fr] gap-8 max-[860px]:grid-cols-1">
        <div className="border border-marble-lo bg-white">
          <table className="w-full border-collapse text-[14.5px]">
            <thead>
              <tr className="border-b border-marble-lo text-left text-[13px] text-ink-soft">
                <th className="px-5 py-3 font-medium">Item</th>
                <th className="px-5 py-3 font-medium">Size</th>
                <th className="px-5 py-3 text-right font-medium">Rate</th>
                <th className="px-5 py-3 text-right font-medium">Qty</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {(order.order_items ?? []).map((it, i) => (
                <tr key={i} className="border-b border-marble-lo/70 last:border-0">
                  <td className="px-5 py-3">{it.product_name}</td>
                  <td className="px-5 py-3 text-ink-soft">{it.variant_label || '—'}</td>
                  <td className="px-5 py-3 text-right">{rupee(it.unit_price)}</td>
                  <td className="px-5 py-3 text-right">{it.qty}</td>
                  <td className="px-5 py-3 text-right font-serif">{rupee(it.line_total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-marble-lo">
              <tr><td colSpan={4} className="px-5 py-2 text-right text-ink-soft">Items</td><td className="px-5 py-2 text-right">{rupee(order.subtotal)}</td></tr>
              <tr><td colSpan={4} className="px-5 py-2 text-right text-ink-soft">Shipping</td><td className="px-5 py-2 text-right">{order.shipping ? rupee(order.shipping) : 'Free'}</td></tr>
              <tr><td colSpan={4} className="px-5 py-3 text-right text-[16px]">Total</td><td className="px-5 py-3 text-right font-serif text-[20px]">{rupee(order.total)}</td></tr>
            </tfoot>
          </table>
        </div>

        <aside className="grid gap-6">
          <div className="border border-marble-lo bg-white p-6">
            <h2 className="mb-4 font-serif text-[19px]">Ship to</h2>
            <p className="text-[15px] leading-relaxed">
              <strong>{order.customer_name}</strong><br />
              {order.address}<br />
              {order.city}, {order.state} — {order.pincode}<br />
              <a href={`tel:+91${order.phone}`} className="text-kesari hover:underline">+91 {order.phone}</a>
              {order.email && <><br /><a href={`mailto:${order.email}`} className="hover:underline">{order.email}</a></>}
            </p>
            {order.notes && (
              <p className="mt-4 border-l-[3px] border-kesari bg-kesari/5 py-2.5 pl-3 text-[14px]">
                <strong>Customer note:</strong> {order.notes}
              </p>
            )}
          </div>

          <DispatchPanel
            orderId={order.id}
            orderNo={order.order_no}
            status={order.status}
            courier={order.courier}
            awb={order.awb}
            trackingUrl={order.tracking_url}
            dispatchedAt={order.dispatched_at}
            deliveredAt={order.delivered_at}
            customerPhone={order.phone}
          />

          <OrderControls
            orderId={order.id}
            status={order.status}
            paymentStatus={order.payment_status}
            paymentMethod={order.payment_method}
            razorpayPaymentId={order.razorpay_payment_id}
          />
        </aside>
      </div>
    </section>
  );
}
