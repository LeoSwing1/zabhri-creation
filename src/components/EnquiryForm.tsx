'use client';

import { useState } from 'react';
import Ornament from './icons/Ornament';
import { trackLead } from '@/lib/analytics';

type Props = {
  kind?: 'product' | 'bulk';
  productSlug?: string;
  productName?: string;
  whatsapp: string;
  heading?: string;
  intro?: string;
};

export default function EnquiryForm({
  kind = 'product',
  productSlug,
  productName,
  whatsapp,
  heading,
  intro,
}: Props) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '', phone: '', email: '', city: '', qty: kind === 'bulk' ? '50' : '1', message: '', company: '',
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...form, kind, product_slug: productSlug }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.');
        setBusy(false);
        return;
      }
      trackLead(kind);
      setSent(true);
    } catch {
      setError('Network problem. Please try again, or message us on WhatsApp.');
      setBusy(false);
    }
  }

  // WhatsApp is kept for bulk buyers only — retail enquiries come through this form.
  const isBulk = kind === 'bulk';
  const waText = encodeURIComponent(
    'Hello Zabhri Creations 🙏 I would like bulk rates.\n\nName:\nCity:\nApproximate quantity:'
  );

  if (sent) {
    return (
      <div className="border border-mor/40 bg-mor/5 p-7 text-center">
        <Ornament name="i-eye" className="mx-auto mb-4 h-12 w-12" />
        <h3 className="font-serif text-[22px]">We have your enquiry</h3>
        <p className="mx-auto mt-2 max-w-[42ch] text-ink-soft">
          We&apos;ll reply with the rate and availability, usually the same working day.
        </p>
        {isBulk && (
          <a href={`https://wa.me/${whatsapp}?text=${waText}`} target="_blank" rel="noopener" className="btn btn-wa mt-6">
            <Ornament name="i-wa" className="h-[19px] w-[19px]" />
            Message us instead
          </a>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="border border-marble-lo bg-white p-7 max-[620px]:p-5">
      <h3 className="font-serif text-[22px]">{heading ?? 'Ask for the price'}</h3>
      <p className="mt-1.5 max-w-[52ch] text-[14.5px] text-ink-soft">
        {intro ??
          (productName
            ? `Tell us how many ${productName} you need and we'll send the rate.`
            : "Tell us what you need and we'll send the rate.")}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 max-[620px]:grid-cols-1">
        <label>
          <span className="label">Your name</span>
          <input className="field" value={form.name} onChange={set('name')} required autoComplete="name" />
        </label>
        <label>
          <span className="label">Mobile number</span>
          <input className="field" value={form.phone} onChange={set('phone')} required inputMode="numeric" autoComplete="tel" placeholder="10 digits" />
        </label>
        <label>
          <span className="label">Email <span className="text-ink-soft/70">(optional)</span></span>
          <input className="field" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
        </label>
        <label>
          <span className="label">City</span>
          <input className="field" value={form.city} onChange={set('city')} autoComplete="address-level2" />
        </label>
        <label>
          <span className="label">{kind === 'bulk' ? 'Approximate quantity' : 'How many'}</span>
          <input className="field" value={form.qty} onChange={set('qty')} inputMode="numeric" />
        </label>
        {productName && (
          <div className="flex items-end pb-3">
            <p className="text-[14px] text-ink-soft">
              Enquiring about <strong className="text-ink">{productName}</strong>
            </p>
          </div>
        )}
        <label className="col-span-2 max-[620px]:col-span-1">
          <span className="label">Anything else? <span className="text-ink-soft/70">(colours, custom design, delivery date)</span></span>
          <textarea className="field min-h-[86px]" value={form.message} onChange={set('message')} />
        </label>
      </div>

      {/* honeypot — hidden from people, filled by bots */}
      <input
        type="text"
        name="company"
        value={form.company}
        onChange={set('company')}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />

      {error && (
        <p role="alert" className="mt-5 border-l-[3px] border-kesari bg-kesari/5 py-2.5 pl-3 text-[14px]">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="btn btn-fill">
          {busy ? 'Sending…' : 'Send enquiry'}
        </button>
        {isBulk && (
          <a href={`https://wa.me/${whatsapp}?text=${waText}`} target="_blank" rel="noopener" className="btn btn-wa">
            <Ornament name="i-wa" className="h-[19px] w-[19px]" />
            WhatsApp
          </a>
        )}
      </div>
    </form>
  );
}
