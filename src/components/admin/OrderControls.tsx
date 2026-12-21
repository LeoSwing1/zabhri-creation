'use client';

import { useState, useTransition } from 'react';
import { setOrderStatus, setPaymentStatus } from '@/app/admin/actions';

const FLOW = ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'] as const;
const PAY = ['unpaid', 'paid', 'refunded', 'failed'] as const;

export default function OrderControls({
  orderId, status, paymentStatus, paymentMethod, razorpayPaymentId,
}: {
  orderId: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  razorpayPaymentId: string | null;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [s, setS] = useState(status);
  const [p, setP] = useState(paymentStatus);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      setError(null);
      const r = await fn();
      if (!r.ok) setError(r.error ?? 'Update nahi hua.');
    });

  return (
    <div className="border border-marble-lo bg-white p-6">
      <h2 className="mb-4 font-serif text-[19px]">Status</h2>

      <p className="label">Order kahan tak pahuncha</p>
      <div className="mb-5 flex flex-wrap gap-2">
        {FLOW.map((v) => (
          <button
            key={v}
            type="button"
            disabled={pending}
            data-on={s === v}
            onClick={() => { setS(v); run(() => setOrderStatus(orderId, v)); }}
            className="chip capitalize"
          >
            {v}
          </button>
        ))}
      </div>

      <p className="label">Payment</p>
      <div className="flex flex-wrap gap-2">
        {PAY.map((v) => (
          <button
            key={v}
            type="button"
            disabled={pending}
            data-on={p === v}
            onClick={() => { setP(v); run(() => setPaymentStatus(orderId, v)); }}
            className="chip capitalize"
          >
            {v}
          </button>
        ))}
      </div>

      <p className="mt-4 text-[13px] text-ink-soft">
        Method: <span className="uppercase">{paymentMethod}</span>
        {razorpayPaymentId && <><br />Razorpay: {razorpayPaymentId}</>}
      </p>

      {error && (
        <p role="alert" className="mt-4 border-l-[3px] border-kesari bg-kesari/5 py-2 pl-3 text-[13.5px]">
          {error}
        </p>
      )}
    </div>
  );
}
