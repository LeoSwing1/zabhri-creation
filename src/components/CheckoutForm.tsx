'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startRouteSplash } from '@/lib/routeSplash';
import { useEffect, useState } from 'react';
import Ornament from './icons/Ornament';
import { useCart } from '@/store/cart';
import { rupee, shippingFor } from '@/lib/format';
import { trackBeginCheckout, trackPurchase } from '@/lib/analytics';
import type { StoreSettings } from '@/lib/types';

const STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

type Method = 'razorpay' | 'cod';

declare global {
  interface Window { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void } }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function CheckoutForm({ settings }: { settings: StoreSettings }) {
  const router = useRouter();
  const { lines, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [busy, setBusy] = useState(false);

  // The discount shown here is whatever the server said it was worth. The
  // browser never computes it — /api/coupon re-prices the basket and sends
  // the figure back, and the order route prices it again when paying.
  const [codeInput, setCodeInput] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeMsg, setCodeMsg] = useState<string | null>(null);

  // Pincode decides city and state, so the customer types one field instead
  // of three. Both stay editable: the lookup is a convenience, and if it is
  // down or wrong the form works exactly as it did before.
  const [pinBusy, setPinBusy] = useState(false);
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const [areas, setAreas] = useState<string[]>([]);
  const [showMore, setShowMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [method, setMethod] = useState<Method>('razorpay');
  const [form, setForm] = useState({
    name: '', phone: '', email: '', address: '', city: '', state: 'Uttar Pradesh', pincode: '', notes: '',
    wa: true,
  });

  useEffect(() => setMounted(true), []);

  const analyticsItems = () =>
    lines.map((l) => ({ id: l.slug, name: l.name, price: l.unitPrice, qty: l.qty, variant: l.variantLabel }));

  useEffect(() => {
    if (mounted && lines.length) trackBeginCheckout(analyticsItems());
    // fires once the basket is known, not on every quantity tweak
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  const subtotal = lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
  const shipping = shippingFor(subtotal, settings.free_ship_above, settings.ship_flat);
  const discount = coupon?.discount ?? 0;
  const total = Math.max(0, subtotal - discount) + shipping;

  const fillFrom = async (query: string) => {
    setPinBusy(true);
    setPinMsg(null);
    try {
      const r = await fetch(`/api/pincode?${query}`);
      const d = await r.json();
      if (!r.ok) {
        setAreas([]);
        setPinMsg(d.error ?? 'Could not find that pincode.');
        return;
      }
      setForm((f) => ({ ...f, pincode: d.pincode, city: d.city || f.city, state: d.state || f.state }));
      setAreas(d.areas ?? []);
      setPinMsg(null);
    } catch {
      setPinMsg('Could not check that right now — please fill it in yourself.');
    } finally {
      setPinBusy(false);
    }
  };

  const onPincode = (value: string) => {
    const pin = value.replace(/\D/g, '').slice(0, 6);
    setForm((f) => ({ ...f, pincode: pin }));
    if (pin.length === 6) fillFrom(`pin=${pin}`);
    else {
      setAreas([]);
      setPinMsg(null);
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setPinMsg('This browser cannot share a location.');
      return;
    }
    setPinBusy(true);
    setPinMsg('Finding you…');
    navigator.geolocation.getCurrentPosition(
      (pos) => fillFrom(`lat=${pos.coords.latitude.toFixed(5)}&lon=${pos.coords.longitude.toFixed(5)}`),
      () => {
        setPinBusy(false);
        // Denied is a choice, not a fault — say what to do instead.
        setPinMsg('No location shared. Please type your pincode.');
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  const applyCode = async () => {
    const code = codeInput.trim();
    if (!code || codeBusy) return;
    setCodeBusy(true);
    setCodeMsg(null);
    try {
      const r = await fetch('/api/coupon', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          code,
          lines: lines.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty, personalisation: l.personalisation ?? null })),
          coupon: coupon?.code ?? null,
          wa: form.wa,
        }),
      });
      const data = await r.json();
      if (!r.ok) {
        setCoupon(null);
        setCodeMsg(data.error ?? 'That code is not valid.');
      } else {
        setCoupon({ code: data.code, discount: data.discount });
        setCodeInput('');
        setCodeMsg(null);
      }
    } catch {
      setCodeMsg('Could not check that code. Please try again.');
    } finally {
      setCodeBusy(false);
    }
  };

  const dropCode = () => {
    setCoupon(null);
    setCodeMsg(null);
  };
  const codBlocked = total > settings.cod_max;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));


  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    setBusy(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...form,
          payment_method: method,
          lines: lines.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty, personalisation: l.personalisation ?? null })),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.');
        setBusy(false);
        return;
      }

      if (data.demo) {
        clear();
        startRouteSplash();
        router.push(`/order/${data.order_no}?demo=1`);
        return;
      }

      if (method === 'cod') {
        trackPurchase(data.order_no, data.total ?? total, analyticsItems());
        clear();
        startRouteSplash();
        router.push(`/order/${data.order_no}`);
        return;
      }

      const ready = await loadRazorpay();
      if (!ready || !window.Razorpay) {
        setError('The payment window did not open. Check your connection, or choose cash on delivery.');
        setBusy(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.razorpay_key,
        order_id: data.razorpay_order_id,
        amount: data.total * 100,
        currency: 'INR',
        name: 'Zabhri Creations',
        description: `Order ${data.order_no}`,
        prefill: { name: form.name, contact: form.phone, email: form.email || undefined },
        theme: { color: '#141B38' },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (resp: Record<string, string>) => {
          const v = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ ...resp, order_id: data.order_id }),
          });
          if (v.ok) {
            trackPurchase(data.order_no, data.total ?? total, analyticsItems());
            clear();
        startRouteSplash();
        router.push(`/order/${data.order_no}`);
          } else {
            setError('We could not verify that payment. If money was deducted, send us the order number on WhatsApp.');
            setBusy(false);
          }
        },
      });
      rzp.open();
    } catch {
      setError('Network problem. Please try again.');
      setBusy(false);
    }
  }

  if (!mounted) return <div className="py-16 text-center text-ink-soft">Loading…</div>;

  if (lines.length === 0) {
    return (
      <div className="border border-marble-lo bg-white px-6 py-16 text-center">
        <Ornament name="i-basket" className="mx-auto mb-4 h-16 w-16 opacity-40" />
        <p className="mb-6 text-ink-soft">Your basket is empty.</p>
        <Link href="/shop" className="btn btn-dark">Browse bracelets</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-[1.25fr_1fr] items-start gap-10 max-[860px]:grid-cols-1">
      {/* ---- details ---- */}
      <div className="border border-marble-lo bg-white p-7 max-[620px]:p-5">
        <h2 className="mb-5 text-[22px]">Delivery address</h2>

        <div className="grid grid-cols-2 gap-4 max-[620px]:grid-cols-1">
          <label className="col-span-2 max-[620px]:col-span-1">
            <span className="label">Full name</span>
            <input className="field" value={form.name} onChange={set('name')} required autoComplete="name" />
          </label>

          <label>
            <span className="label">Mobile number</span>
            <input className="field" value={form.phone} onChange={set('phone')} required inputMode="numeric" autoComplete="tel" placeholder="10 digit" />
          </label>

          <label>
            <span className="label">Pincode</span>
            <div className="flex gap-2">
              <input
                className="field flex-1"
                value={form.pincode}
                onChange={(e) => onPincode(e.target.value)}
                required
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="6 digit"
              />
              <button
                type="button"
                onClick={useMyLocation}
                disabled={pinBusy}
                className="btn btn-dark shrink-0 whitespace-nowrap px-3 disabled:opacity-40"
                title="Use my location"
              >
                {pinBusy ? '\u2026' : 'Locate'}
              </button>
            </div>
          </label>

          {/* City and state come from the pincode. Left editable on purpose:
              the lookup is a convenience, not a gate. */}
          <label>
            <span className="label">City</span>
            <input className="field" value={form.city} onChange={set('city')} required autoComplete="address-level2" />
          </label>

          <label>
            <span className="label">State</span>
            <select className="field" value={form.state} onChange={set('state')} required autoComplete="address-level1">
              {STATES.map((st) => <option key={st}>{st}</option>)}
            </select>
          </label>

          {pinMsg && (
            <p className="col-span-2 -mt-1 text-[14px] text-kesari max-[620px]:col-span-1">{pinMsg}</p>
          )}

          {areas.length > 1 && (
            <div className="col-span-2 -mt-1 max-[620px]:col-span-1">
              <span className="label">Your locality</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {areas.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        address: f.address.includes(a)
                          ? f.address
                          : `${f.address ? f.address.trim() + ', ' : ''}${a}`,
                      }))
                    }
                    className="chip"
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className="col-span-2 max-[620px]:col-span-1">
            <span className="label">House number, street, area</span>
            <textarea className="field min-h-[86px]" value={form.address} onChange={set('address')} required autoComplete="street-address" />
          </label>
        </div>

        {/* WhatsApp needs the customer's own agreement, so this is a real
            checkbox they can see and clear — not an assumption made for them. */}
        <label className="mt-5 flex items-start gap-2.5 text-[15.5px] leading-relaxed">
          <input
            type="checkbox"
            checked={form.wa}
            onChange={(e) => setForm((f) => ({ ...f, wa: e.target.checked }))}
            className="mt-1 accent-[#98003E]"
          />
          <span>
            Order updates mujhe WhatsApp par bhejein
            <span className="block text-[14px] text-ink-soft">
              Confirmation aur dispatch ki tracking — bas itna, koi promotion nahi.
            </span>
          </span>
        </label>

        {/* Everything below is optional, so it starts out of the way.
            A shorter form is a form more people finish. */}
        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          className="mt-5 text-[15px] text-ink-soft underline underline-offset-4 hover:text-brand"
        >
          {showMore ? 'Hide' : 'Add email or a note'}
        </button>

        {showMore && (
          <div className="mt-4 grid grid-cols-2 gap-4 max-[620px]:grid-cols-1">
            <label className="col-span-2 max-[620px]:col-span-1">
              <span className="label">Email <span className="text-ink-soft/70">(for the order confirmation)</span></span>
              <input className="field" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
            </label>
            <label className="col-span-2 max-[620px]:col-span-1">
              <span className="label">Anything we should know? <span className="text-ink-soft/70">(size, gift note, delivery date)</span></span>
              <textarea className="field min-h-[70px]" value={form.notes} onChange={set('notes')} />
            </label>
          </div>
        )}

        <h2 className="mb-4 mt-9 text-[22px]">Payment</h2>
        <div className="grid gap-2.5">
          {([
            ['razorpay', 'Pay online — UPI, card, net banking', 'Secure, through Razorpay'],
            // Cash on delivery is only offered when the store has turned it on.
            // A greyed-out option still suggests it might be available, so when
            // it is off the row is not rendered at all.
            ...(settings.cod_enabled
              ? [['cod', 'Cash on delivery', codBlocked ? `Available up to ${rupee(settings.cod_max)}` : 'Pay when it arrives'] as const]
              : []),
          ] as const).map(([val, title, sub]) => {
            const disabled = (val === 'cod' && (!settings.cod_enabled || codBlocked));
            return (
              <label
                key={val}
                className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
                  method === val ? 'border-night bg-marble/50' : 'border-marble-lo'
                } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                <input
                  type="radio"
                  name="pay"
                  value={val}
                  checked={method === val}
                  disabled={disabled}
                  onChange={() => setMethod(val)}
                  className="mt-1.5 accent-[#141B38]"
                />
                <span>
                  <strong className="block text-[16px] font-semibold">{title}</strong>
                  <span className="text-[14.5px] text-ink-soft">{sub}</span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* ---- summary ---- */}
      <aside className="border border-marble-lo bg-white p-7 max-[620px]:p-5">
        <h2 className="mb-5 text-[22px]">Your order</h2>

        <div className="grid gap-4">
          {lines.map((l) => (
            <div key={`${l.productId}-${l.variantId ?? 'x'}`} className="grid grid-cols-[46px_1fr_auto] items-center gap-3">
              <span className="grid place-items-center bg-night p-1.5">
                <Ornament name={l.icon} className="h-8 w-8" />
              </span>
              <span>
                <strong className="block text-[15.5px] font-semibold leading-tight">{l.name}</strong>
                <em className="text-[13px] not-italic text-ink-soft">
                  {l.variantLabel} · {l.qty} pcs
                </em>
              </span>
              <span className="whitespace-nowrap font-serif text-[16px]">{rupee(l.unitPrice * l.qty)}</span>
            </div>
          ))}
        </div>

        {!coupon && (
          <div className="mt-6 border-t border-marble-lo pt-5">
            <label className="label" htmlFor="zc-code">Discount code</label>
            <div className="mt-2 flex gap-2">
              <input
                id="zc-code"
                className="field flex-1 uppercase"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyCode();
                  }
                }}
                placeholder="WELCOME10"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                onClick={applyCode}
                disabled={codeBusy || !codeInput.trim()}
                className="btn btn-dark shrink-0 disabled:opacity-40"
              >
                {codeBusy ? 'Checking…' : 'Apply'}
              </button>
            </div>
            {codeMsg && <p className="mt-2 text-[14px] text-kesari">{codeMsg}</p>}
          </div>
        )}

        <dl className="mt-6 grid gap-2 border-t border-marble-lo pt-5 text-[16px]">
          <div className="flex justify-between"><dt>Items</dt><dd className="m-0">{rupee(subtotal)}</dd></div>
          {coupon && (
            <div className="flex justify-between text-mor">
              <dt className="flex items-center gap-2">
                {coupon.code}
                <button
                  type="button"
                  onClick={dropCode}
                  className="text-[12.5px] underline underline-offset-2 opacity-70 hover:opacity-100"
                >
                  remove
                </button>
              </dt>
              <dd className="m-0">−{rupee(coupon.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt>Shipping</dt>
            <dd className="m-0">{shipping ? rupee(shipping) : <span className="text-mor">Free</span>}</dd>
          </div>
          <div className="mt-2 flex items-baseline justify-between border-t border-marble-lo pt-3">
            <dt className="text-[18px]">Total</dt>
            <dd className="m-0 font-serif text-[28px]">{rupee(total)}</dd>
          </div>
        </dl>

        {shipping > 0 && (
          <p className="mt-3 text-[14px] text-mor">
            Add {rupee(settings.free_ship_above - subtotal)} more for free shipping.
          </p>
        )}

        {error && (
          <p role="alert" className="mt-5 border-l-[3px] border-kesari bg-kesari/5 py-2.5 pl-3 text-[15px] text-ink">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn btn-fill mt-6 w-full">
          {busy ? 'One moment…' : method === 'cod' ? `Place order — ${rupee(total)}` : `Pay ${rupee(total)}`}
        </button>

        <p className="mt-3.5 text-center text-[13px] text-ink-soft">
          You'll get a confirmation email as soon as we have the order.
        </p>
      </aside>
    </form>
  );
}
