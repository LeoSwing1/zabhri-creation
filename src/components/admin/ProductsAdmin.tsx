'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Ornament from '@/components/icons/Ornament';
import { saveProduct, setProductActive } from '@/app/admin/actions';
import { priceLabel } from '@/lib/format';
import type { Category, Product } from '@/lib/types';

const ICONS = ['i-bead-gold', 'i-bead-eye', 'i-bead-wood', 'i-bead-pair', 'i-mala-skull', 'i-eye'];

export default function ProductsAdmin({
  products, categories,
}: { products: Product[]; categories: Category[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const p = editing === 'new' ? null : editing;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      setError(null);
      const r = await saveProduct(fd);
      if (!r.ok) { setError(r.error); return; }
      setEditing(null);
      router.refresh();
    });
  }

  function toggle(id: string, next: boolean) {
    start(async () => {
      const r = await setProductActive(id, next);
      if (!r.ok) setError(r.error);
      router.refresh();
    });
  }

  return (
    <section className="shell py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(24px,2.6vw,32px)]">Products</h1>
          <p className="mt-1 text-[16px] text-ink-soft">
            {products.length} products · leave the price empty to show “Price on request”
          </p>
        </div>
        <button type="button" onClick={() => { setEditing('new'); setError(null); }} className="btn btn-dark">
          New product
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-6 border-l-[3px] border-kesari bg-kesari/5 py-3 pl-4 text-[15px]">{error}</p>
      )}

      {editing && (
        <form onSubmit={submit} className="mb-10 border border-night bg-white p-7 max-[620px]:p-5">
          <h2 className="mb-5 font-serif text-[21px]">{p ? `Edit ${p.name_en}` : 'New product'}</h2>
          <input type="hidden" name="id" defaultValue={p?.id ?? ''} />

          <div className="grid grid-cols-2 gap-4 max-[620px]:grid-cols-1">
            <label><span className="label">Name (English)</span>
              <input name="name_en" className="field" defaultValue={p?.name_en ?? ''} required /></label>
            <label><span className="label">Name (Hindi)</span>
              <input name="name_hi" className="field" defaultValue={p?.name_hi ?? ''} /></label>

            <label><span className="label">Slug <span className="text-ink-soft/70">(leave empty to build it from the name)</span></span>
              <input name="slug" className="field" defaultValue={p?.slug ?? ''} /></label>
            <label><span className="label">Category</span>
              <select name="category_id" className="field" defaultValue={p?.category_id ?? ''}>
                <option value="">— none —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}
              </select></label>

            <label><span className="label">Price (₹) <span className="text-ink-soft/70">(empty = on request)</span></span>
              <input name="price" type="number" min={1} className="field" defaultValue={p?.price ?? ''} required /></label>
            <label><span className="label">MRP (₹)</span>
              <input name="mrp" type="number" min={1} className="field" defaultValue={p?.mrp ?? ''} required /></label>

            <label><span className="label">Material</span>
              <input name="metal" className="field" defaultValue={p?.metal ?? ''} placeholder="Glass beads, gold-finish spacers" /></label>
            <label><span className="label">Tag <span className="text-ink-soft/70">(badge on the card)</span></span>
              <input name="tag" className="field" defaultValue={p?.tag ?? ''} placeholder="BEST SELLER" /></label>

            <label className="col-span-2 max-[620px]:col-span-1"><span className="label">Short line (shown on the card)</span>
              <input name="blurb" className="field" defaultValue={p?.blurb ?? ''} /></label>

            <label className="col-span-2 max-[620px]:col-span-1"><span className="label">Full description</span>
              <textarea name="description" className="field min-h-[110px]" defaultValue={p?.description ?? ''} /></label>

            <label className="col-span-2 max-[620px]:col-span-1">
              <span className="label">Photo URLs <span className="text-ink-soft/70">(one per line)</span></span>
              <textarea name="images" className="field min-h-[80px]" defaultValue={(p?.images ?? []).join('\n')} />
            </label>

            <div className="col-span-2 max-[620px]:col-span-1">
              <span className="label">Fallback icon, used when there is no photo</span>
              <div className="flex flex-wrap gap-2">
                {ICONS.map((ic) => (
                  <label key={ic} className="cursor-pointer">
                    <input type="radio" name="icon" value={ic} defaultChecked={(p?.icon ?? 'i-bead-gold') === ic} className="peer sr-only" />
                    <span className="grid h-14 w-14 place-items-center border border-marble-lo bg-night peer-checked:border-kesari peer-checked:ring-2 peer-checked:ring-kesari/40">
                      <Ornament name={ic} className="h-9 w-9" />
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <label><span className="label">Sort (lower shows first)</span>
              <input name="sort" type="number" className="field" defaultValue={p?.sort ?? 0} /></label>

            <div className="flex items-end gap-6 pb-2">
              <label className="flex items-center gap-2 text-[16px]">
                <input type="checkbox" name="is_active" defaultChecked={p?.is_active ?? true} className="accent-[#141B38]" />
                Show on the site
              </label>
              <label className="flex items-center gap-2 text-[16px]">
                <input type="checkbox" name="is_featured" defaultChecked={p?.is_featured ?? false} className="accent-[#141B38]" />
                Feature on the home page
              </label>
              <label className="flex items-center gap-2 text-[16px]">
                <input type="checkbox" name="personalisable" defaultChecked={p?.personalisable ?? false} className="accent-[#98003E]" />
                Can be personalised
                <span className="text-[14px] text-ink-soft">— name, colour, occasion, gift note</span>
              </label>
            </div>
          </div>

          <p className="mt-5 text-[14px] text-ink-soft">
            Sizes are still edited in the Supabase <code>product_variants</code> table.
          </p>

          <div className="mt-6 flex gap-3">
            <button type="submit" disabled={pending} className="btn btn-dark">
              {pending ? 'Saving…' : 'Save'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="btn border border-ink/25">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto border border-marble-lo bg-white">
        <table className="w-full min-w-[760px] border-collapse text-[15.5px]">
          <thead>
            <tr className="border-b border-marble-lo text-left text-[14px] text-ink-soft">
              <th className="px-4 py-3 font-medium">Item</th>
              <th className="px-4 py-3 font-medium">Sizes</th>
              <th className="px-4 py-3 text-right font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Visible</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {products.map((pr) => (
              <tr key={pr.id} className="border-b border-marble-lo/70 last:border-0 hover:bg-marble/40">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center bg-night">
                      <Ornament name={pr.icon} className="h-7 w-7" />
                    </span>
                    <span>
                      <strong className="block font-semibold">{pr.name_en}</strong>
                      <span className="font-deva text-[14px] text-mor">{pr.name_hi}</span>
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-[14px] text-ink-soft">
                  {(pr.product_variants ?? []).map((v) => v.label).join(' · ') || '—'}
                </td>
                <td className="px-4 py-3 text-right font-serif text-[16px] whitespace-nowrap">{priceLabel(pr.price)}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => toggle(pr.id, !pr.is_active)}
                    className={`rounded-sm px-2 py-1 text-[12.5px] ${pr.is_active ? 'bg-mor text-white' : 'bg-ink/10 text-ink-soft'}`}
                  >
                    {pr.is_active ? 'live' : 'hidden'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => { setEditing(pr); setError(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className="text-[14.5px] underline underline-offset-4 hover:text-kesari"
                  >
                    edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
