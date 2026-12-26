'use client';

import { useState } from 'react';
import { rupee, dateIN } from '@/lib/format';

type TrackedOrder = {
  order_no: string;
  status: string;
  payment_status: string;
  courier: string | null;
  awb: string | null;
  tracking_url: string | null;
  dispatched_at: string | null;
  delivered_at: string | null;
  created_at: string;
  city: string;
  state: string;
  total: number;
  order_items: { product_name: string; variant_label: string; qty: number }[];
};

const STAGES = ['pending', 'confirmed', 'packed', 'shipped', 'delivered'] as const;
const STAGE_LABEL: Record<string, string> = {
  pending: 'Order placed',
  confirmed: 'Confirmed',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
};

export default function TrackForm() {
  const [orderNo, setOrderNo] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setOrder(null);
    try {
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ order_no: orderNo, phone }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? 'We could not find that order.');
      else setOrder(data.order as TrackedOrder);
    } catch {
      setError('Network problem. Please try again.');
    }
    setBusy(false);
  }

  const cancelled = order?.status === 'cancelled';
  const reached = order ? STAGES.indexOf(order.status as (typeof STAGES)[number]) : -1;

  return (
    <>
      <form onSubmit={submit} className="border border-marble-lo bg-white p-7 max-[620px]:p-5">
        <div className="grid grid-cols-2 gap-4 max-[620px]:grid-cols-1">
          <label>
            <span className="label">Order number</span>
            <input
              className="field uppercase"
              value={orderNo}
              onChange={(e) => setOrderNo(e.target.value)}
              placeholder="ZB-261222-1042"
              required
              autoComplete="off"
            />
          </label>
          <label>
            <span className="label">Mobile number</span>
            <input
              className="field"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10 digits"
              inputMode="numeric"
              required
              autoComplete="tel"
            />
          </label>
        </div>

        {error && (
          <p role="alert" className="mt-5 border-l-[3px] border-kesari bg-kesari/5 py-2.5 pl-3 text-[14px]">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="btn btn-fill">
            {busy ? 'Looking…' : 'Find my order'}
          </button>
        </div>
      </form>

      {order && (
        <div className="mt-8 border border-marble-lo bg-white p-7 max-[620px]:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-serif text-[24px]">{order.order_no}</h2>
            <span className="text-[13.5px] text-ink-soft">Placed {dateIN(order.created_at)}</span>
          </div>

          {cancelled ? (
            <p className="mt-5 border-l-[3px] border-kesari bg-kesari/5 py-3 pl-4">
              This order was cancelled. If that is unexpected, message us on WhatsApp.
            </p>
          ) : (
            <ol className="mt-7 grid gap-0">
              {STAGES.map((st, i) => {
                const done = i <= reached;
                const current = i === reached;
                return (
                  <li key={st} className="grid grid-cols-[22px_1fr] gap-4">
                    <span className="relative flex justify-center">
                      <span
                        className={`z-10 mt-1.5 h-[13px] w-[13px] rounded-full border-2 ${
                          done ? 'border-mor bg-mor' : 'border-marble-lo bg-white'
                        }`}
                      />
                      {i < STAGES.length - 1 && (
                        <span
                          className={`absolute top-3 h-full w-[2px] ${done && i < reached ? 'bg-mor' : 'bg-marble-lo'}`}
                        />
                      )}
                    </span>
                    <span className="pb-7">
                      <strong className={`block text-[15.5px] ${done ? '' : 'text-ink-soft'}`}>
                        {STAGE_LABEL[st]}
                      </strong>
                      {current && st === 'shipped' && order.courier && (
                        <span className="mt-1 block text-[14px] text-ink-soft">
                          {order.courier} · {order.awb}
                          {order.dispatched_at && <> · {dateIN(order.dispatched_at)}</>}
                        </span>
                      )}
                      {st === 'delivered' && order.delivered_at && (
                        <span className="mt-1 block text-[14px] text-mor">{dateIN(order.delivered_at)}</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          {order.tracking_url && (
            <a href={order.tracking_url} target="_blank" rel="noopener" className="btn btn-dark">
              Track with {order.courier}
            </a>
          )}

          <dl className="mt-7 grid gap-2 border-t border-marble-lo pt-5 text-[14.5px]">
            <div className="flex gap-3">
              <dt className="w-[110px] shrink-0 text-ink-soft">Items</dt>
              <dd className="m-0">
                {order.order_items.map((i, n) => (
                  <span key={n} className="block">
                    {i.product_name}
                    {i.variant_label ? ` (${i.variant_label})` : ''} × {i.qty}
                  </span>
                ))}
              </dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-[110px] shrink-0 text-ink-soft">Going to</dt>
              <dd className="m-0">{order.city}, {order.state}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-[110px] shrink-0 text-ink-soft">Total</dt>
              <dd className="m-0">
                {rupee(order.total)}
                <span className="ml-2 text-ink-soft">
                  ({order.payment_status === 'paid' ? 'paid' : 'to be collected'})
                </span>
              </dd>
            </div>
          </dl>
        </div>
      )}
    </>
  );
}
