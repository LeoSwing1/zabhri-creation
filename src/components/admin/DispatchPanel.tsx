'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { dispatchViaShiprocket, setDispatch, markDelivered } from '@/app/admin/actions';
import { COURIER_NAMES } from '@/lib/couriers';
import { dateIN } from '@/lib/format';

type Props = {
  orderId: string;
  status: string;
  courier: string | null;
  awb: string | null;
  trackingUrl: string | null;
  dispatchedAt: string | null;
  deliveredAt: string | null;
  customerPhone: string;
  orderNo: string;
  /** false when the Shiprocket credentials are not set — the button is hidden */
  shiprocket?: boolean;
};

export default function DispatchPanel({
  orderId, status, courier, awb, trackingUrl, dispatchedAt, deliveredAt, customerPhone, orderNo,
  shiprocket = false,
}: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [edit, setEdit] = useState(!awb);
  const [note, setNote] = useState<string | null>(null);

  /** Books it with Shiprocket; the hand-typed form below stays either way. */
  const bookWithShiprocket = () =>
    start(async () => {
      setError(null);
      setNote(null);
      const r = await dispatchViaShiprocket(orderId);
      if (r.ok) {
        setNote(r.message ?? 'Booked.');
        router.refresh();
      } else {
        setError(r.error);
      }
    });

  const dispatched = !!awb;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      setError(null);
      const r = await setDispatch(orderId, fd);
      if (!r.ok) { setError(r.error); return; }
      setEdit(false);
      router.refresh();
    });
  }

  function deliver() {
    start(async () => {
      const r = await markDelivered(orderId);
      if (!r.ok) setError(r.error);
      router.refresh();
    });
  }

  const waText = encodeURIComponent(
    `Hello 🙏 Your Zabhri Creations order ${orderNo} has been dispatched.\n\n` +
    `Courier: ${courier ?? ''}\nTracking number: ${awb ?? ''}` +
    (trackingUrl ? `\nTrack it here: ${trackingUrl}` : '')
  );

  return (
    <div className="border border-marble-lo bg-white p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-serif text-[19px]">Dispatch</h2>
        {dispatched && !edit && (
          <button type="button" onClick={() => setEdit(true)} className="text-[14px] underline underline-offset-4 hover:text-kesari">
            change
          </button>
        )}
      </div>

      {dispatched && !edit ? (
        <>
          <dl className="grid gap-2.5 text-[15.5px]">
            <div className="flex gap-3">
              <dt className="w-[110px] shrink-0 text-ink-soft">Courier</dt>
              <dd className="m-0">{courier}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-[110px] shrink-0 text-ink-soft">Tracking no.</dt>
              <dd className="m-0 tracking-[0.03em]">{awb}</dd>
            </div>
            {dispatchedAt && (
              <div className="flex gap-3">
                <dt className="w-[110px] shrink-0 text-ink-soft">Dispatched</dt>
                <dd className="m-0">{dateIN(dispatchedAt)}</dd>
              </div>
            )}
            {deliveredAt && (
              <div className="flex gap-3">
                <dt className="w-[110px] shrink-0 text-ink-soft">Delivered</dt>
                <dd className="m-0 text-mor">{dateIN(deliveredAt)}</dd>
              </div>
            )}
          </dl>

          <div className="mt-5 flex flex-wrap gap-2.5">
            {trackingUrl && (
              <a href={trackingUrl} target="_blank" rel="noopener" className="chip">
                Open tracking
              </a>
            )}
            <a href={`https://wa.me/91${customerPhone}?text=${waText}`} target="_blank" rel="noopener" className="chip">
              Send tracking on WhatsApp
            </a>
            {status !== 'delivered' && (
              <button type="button" disabled={pending} onClick={deliver} className="chip">
                Mark delivered
              </button>
            )}
          </div>

          <p className="mt-4 text-[13px] text-ink-soft">
            The customer was emailed the tracking link when this was saved.
          </p>
        </>
      ) : (
        <>
        {shiprocket && !awb && (
          <div className="mb-5 border border-mor/40 bg-mor/5 p-5">
            <p className="text-[16px] leading-relaxed">
              Book straight through Shiprocket — it creates the order, assigns a courier,
              returns an AWB and schedules the pickup.
            </p>
            <button
              type="button"
              onClick={bookWithShiprocket}
              disabled={pending}
              className="btn btn-fill mt-4 disabled:opacity-50"
            >
              {pending ? 'Booking…' : 'Book with Shiprocket'}
            </button>
            {note && <p className="mt-3 text-[15px] text-mor">{note}</p>}
            <p className="mt-3 text-[14px] text-ink-soft">
              Or enter the AWB manually below.
            </p>
          </div>
        )}

        <form onSubmit={submit}>
          <p className="mb-4 text-[15px] text-ink-soft">
            Saving this marks the order shipped and emails the customer the tracking link.
          </p>

          <label className="block">
            <span className="label">Courier</span>
            <select name="courier" className="field" defaultValue={courier ?? ''} required>
              <option value="">— choose —</option>
              {COURIER_NAMES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>

          <label className="mt-4 block">
            <span className="label">Tracking number (AWB)</span>
            <input name="awb" className="field" defaultValue={awb ?? ''} required autoComplete="off" />
          </label>

          <label className="mt-4 block">
            <span className="label">
              Tracking link <span className="text-ink-soft/70">(optional — built automatically if left empty)</span>
            </span>
            <input name="tracking_url" className="field" defaultValue={trackingUrl ?? ''} placeholder="https://" autoComplete="off" />
          </label>

          {error && (
            <p role="alert" className="mt-4 border-l-[3px] border-kesari bg-kesari/5 py-2 pl-3 text-[14.5px]">
              {error}
            </p>
          )}

          <div className="mt-5 flex gap-2.5">
            <button type="submit" disabled={pending} className="btn btn-dark">
              {pending ? 'Saving…' : dispatched ? 'Update dispatch' : 'Mark as shipped'}
            </button>
            {dispatched && (
              <button type="button" onClick={() => setEdit(false)} className="btn border border-ink/25">
                Cancel
              </button>
            )}
          </div>
        </form>
        </>
      )}
    </div>
  );
}
