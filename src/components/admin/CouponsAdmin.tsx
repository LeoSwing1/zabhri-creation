'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { saveCoupon, setCouponActive, deleteCoupon } from '@/app/admin/actions';
import { rupee, dateIN } from '@/lib/format';

type Coupon = {
  code: string;
  kind: 'percent' | 'flat';
  value: number;
  min_order: number;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  active: boolean;
};

export default function CouponsAdmin({ coupons }: { coupons: Coupon[] }) {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [kind, setKind] = useState<'percent' | 'flat'>('percent');
  const [pending, start] = useTransition();

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const r = await saveCoupon(form);
    setMsg(r.ok ? 'Code save ho gaya.' : r.error ?? 'Save nahi hua.');
    if (r.ok) {
      e.currentTarget.reset();
      setKind('percent');
      router.refresh();
    }
  };

  return (
    <section className="shell py-10">
      <h1 className="text-[28px]">Discount codes</h1>
      <p className="mt-2 text-[15px] text-ink-soft">
        Checkout par customer code daalta hai. Discount hamesha server par calculate hota hai —
        browser se bheji gayi koi value kabhi nahi maani jati.
      </p>

      <form onSubmit={submit} className="mt-8 border border-night bg-white p-7 max-[620px]:p-5">
        <div className="grid grid-cols-3 gap-5 max-[860px]:grid-cols-2 max-[560px]:grid-cols-1">
          <label>
            <span className="label">Code</span>
            <input name="code" className="field uppercase" placeholder="WELCOME10" required />
          </label>

          <label>
            <span className="label">Type</span>
            <select
              name="kind"
              className="field"
              value={kind}
              onChange={(e) => setKind(e.target.value as 'percent' | 'flat')}
            >
              <option value="percent">Percent off</option>
              <option value="flat">Flat ₹ off</option>
            </select>
          </label>

          <label>
            <span className="label">{kind === 'percent' ? 'Percent (1–90)' : 'Rupees off'}</span>
            <input name="value" type="number" min={1} max={kind === 'percent' ? 90 : undefined} className="field" required />
          </label>

          <label>
            <span className="label">Minimum order (₹)</span>
            <input name="min_order" type="number" min={0} defaultValue={0} className="field" />
          </label>

          {kind === 'percent' && (
            <label>
              <span className="label">
                Maximum discount (₹) <span className="text-ink-soft/70">(khali = koi cap nahi)</span>
              </span>
              <input name="max_discount" type="number" min={1} className="field" />
            </label>
          )}

          <label>
            <span className="label">
              Usage limit <span className="text-ink-soft/70">(khali = unlimited)</span>
            </span>
            <input name="usage_limit" type="number" min={1} className="field" />
          </label>

          <label>
            <span className="label">Starts</span>
            <input name="starts_at" type="datetime-local" className="field" />
          </label>

          <label>
            <span className="label">Expires</span>
            <input name="expires_at" type="datetime-local" className="field" />
          </label>
        </div>

        <label className="mt-5 flex items-center gap-2.5 text-[15px]">
          <input type="checkbox" name="active" defaultChecked className="accent-[#5E0A26]" />
          Abhi chalu rakhein
        </label>

        <button type="submit" className="btn btn-fill mt-6">Save code</button>
        {msg && <p className="mt-3 text-[14px] text-ink-soft">{msg}</p>}
      </form>

      <div className="mt-10 overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-[15px]">
          <thead>
            <tr className="border-b border-night/15 text-left">
              {['Code', 'Worth', 'Rules', 'Used', 'Window', '', ''].map((h, i) => (
                <th key={i} className="label py-3 pr-4 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {coupons.length === 0 && (
              <tr><td colSpan={7} className="py-8 text-ink-soft">Abhi koi code nahi hai.</td></tr>
            )}
            {coupons.map((c) => {
              const spent = c.usage_limit !== null && c.used_count >= c.usage_limit;
              const gone = c.expires_at ? new Date(c.expires_at) <= new Date() : false;
              return (
                <tr key={c.code} className="border-b border-marble-lo align-top">
                  <td className="py-4 pr-4 font-mono font-semibold">{c.code}</td>
                  <td className="py-4 pr-4">{c.kind === 'percent' ? `${c.value}%` : rupee(c.value)}</td>
                  <td className="py-4 pr-4 text-ink-soft">
                    {c.min_order > 0 && <>min {rupee(c.min_order)}<br /></>}
                    {c.max_discount !== null && <>cap {rupee(c.max_discount)}</>}
                    {c.min_order === 0 && c.max_discount === null && '—'}
                  </td>
                  <td className="py-4 pr-4">
                    {c.used_count}{c.usage_limit !== null ? ` / ${c.usage_limit}` : ''}
                  </td>
                  <td className="py-4 pr-4 text-ink-soft">
                    {c.starts_at ? dateIN(c.starts_at) : 'now'} → {c.expires_at ? dateIN(c.expires_at) : 'no end'}
                  </td>
                  <td className="py-4 pr-4">
                    {!c.active ? <span className="text-ink-soft">off</span>
                      : spent ? <span className="text-kesari">spent</span>
                      : gone ? <span className="text-kesari">expired</span>
                      : <span className="text-mor">live</span>}
                  </td>
                  <td className="py-4 text-right">
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => start(async () => { await setCouponActive(c.code, !c.active); router.refresh(); })}
                      className="text-[13px] underline underline-offset-2 hover:text-rani"
                    >
                      {c.active ? 'Turn off' : 'Turn on'}
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => start(async () => { await deleteCoupon(c.code); router.refresh(); })}
                      className="ml-4 text-[13px] text-kesari underline underline-offset-2"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
