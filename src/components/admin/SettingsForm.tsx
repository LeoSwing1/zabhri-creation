'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { saveSettings } from '@/app/admin/actions';
import type { StoreSettings } from '@/lib/types';

export default function SettingsForm({ settings }: { settings: StoreSettings }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const r = await saveSettings(fd);
      setMsg(r.ok ? { ok: true, text: 'Saved.' } : { ok: false, text: r.error });
      if (r.ok) router.refresh();
    });
  }

  return (
    <section className="shell max-w-[720px] py-10">
      <h1 className="text-[clamp(24px,2.6vw,32px)]">Settings</h1>
      <p className="mt-1 text-[16px] text-ink-soft">
        Shipping and WhatsApp number — these take effect on the site straight away.
      </p>

      <form onSubmit={submit} className="mt-8 border border-marble-lo bg-white p-7 max-[620px]:p-5">
        <div className="grid grid-cols-2 gap-4 max-[620px]:grid-cols-1">
          <label><span className="label">Free shipping above (₹)</span>
            <input name="free_ship_above" type="number" min={0} className="field" defaultValue={settings.free_ship_above} required /></label>
          <label><span className="label">Shipping charge below that (₹)</span>
            <input name="ship_flat" type="number" min={0} className="field" defaultValue={settings.ship_flat} required /></label>

          <label><span className="label">Maximum COD order value (₹)</span>
            <input name="cod_max" type="number" min={0} className="field" defaultValue={settings.cod_max} required /></label>
          <div className="flex items-end pb-3">
            <label className="flex items-center gap-2 text-[16px]">
              <input type="checkbox" name="cod_enabled" defaultChecked={settings.cod_enabled} className="accent-[#141B38]" />
              Offer cash on delivery
            </label>
          </div>

          <label><span className="label">WhatsApp number <span className="text-ink-soft/70">(with country code)</span></span>
            <input name="whatsapp_number" className="field" defaultValue={settings.whatsapp_number} placeholder="919876543210" required /></label>
          <label><span className="label">Phone number <span className="text-ink-soft/70">(shown on the site)</span></span>
            <input name="store_phone" className="field" defaultValue={settings.store_phone} required /></label>
          <label><span className="label">Store email <span className="text-ink-soft/70">(shown to customers)</span></span>
            <input name="store_email" type="email" className="field" defaultValue={settings.store_email} placeholder="orders@yourdomain.com" /></label>

          <label className="col-span-2 max-[620px]:col-span-1"><span className="label">Top announcement bar message</span>
            <input name="announcement" className="field" defaultValue={settings.announcement} /></label>
        </div>

        {msg && (
          <p role="status" className={`mt-5 border-l-[3px] py-2.5 pl-3 text-[15px] ${msg.ok ? 'border-mor bg-mor/5' : 'border-kesari bg-kesari/5'}`}>
            {msg.text}
          </p>
        )}

        <button type="submit" disabled={pending} className="btn btn-dark mt-6">
          {pending ? 'Saving…' : 'Save'}
        </button>
      </form>
    </section>
  );
}
