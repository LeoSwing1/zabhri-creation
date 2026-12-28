'use client';

import Image from 'next/image';
import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Ornament from '@/components/icons/Ornament';
import { setStock, adjustStock } from '@/app/admin/actions';
import type { Product, Variant } from '@/lib/types';

type Row = { product: Product; variant: Variant };

/** untracked → always sellable; 0 → sold out; at or below the threshold → low */
function state(v: Variant) {
  if (!v.track_stock) return { tone: 'bg-ink/10 text-ink-soft', label: 'not tracked' };
  if (v.stock <= 0) return { tone: 'bg-kesari text-white', label: 'sold out' };
  if (v.stock <= v.low_stock_at) return { tone: 'bg-gold text-night', label: 'low' };
  return { tone: 'bg-mor text-white', label: 'in stock' };
}

export default function StockAdmin({ products }: { products: Product[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'tracked' | 'low' | 'out'>('all');

  const rows: Row[] = useMemo(
    () =>
      products.flatMap((p) =>
        [...(p.product_variants ?? [])]
          .sort((a, b) => a.sort - b.sort)
          .map((variant) => ({ product: p, variant }))
      ),
    [products]
  );

  const shown = rows.filter(({ variant: v }) => {
    if (filter === 'tracked') return v.track_stock;
    if (filter === 'low') return v.track_stock && v.stock > 0 && v.stock <= v.low_stock_at;
    if (filter === 'out') return v.track_stock && v.stock <= 0;
    return true;
  });

  const tracked = rows.filter((r) => r.variant.track_stock);
  const lowCount = tracked.filter((r) => r.variant.stock > 0 && r.variant.stock <= r.variant.low_stock_at).length;
  const outCount = tracked.filter((r) => r.variant.stock <= 0).length;
  const totalUnits = tracked.reduce((n, r) => n + r.variant.stock, 0);

  function bump(id: string, delta: number) {
    start(async () => {
      setError(null);
      const r = await adjustStock(id, delta);
      if (!r.ok) setError(r.error);
      router.refresh();
    });
  }

  function save(id: string, e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      setError(null);
      const r = await setStock(id, fd);
      if (!r.ok) { setError(r.error); return; }
      setEditing(null);
      router.refresh();
    });
  }

  return (
    <section className="shell py-10">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-[clamp(24px,2.6vw,32px)]">Stock</h1>
          <p className="mt-1 text-[16px] text-ink-soft">
            Only sizes with tracking on are counted down when an order is placed.
          </p>
        </div>
        <div className="flex gap-8">
          <div>
            <span className="block font-serif text-[26px]">{totalUnits}</span>
            <span className="text-[14px] text-ink-soft">units tracked</span>
          </div>
          <div>
            <span className={`block font-serif text-[26px] ${lowCount ? 'text-kesari' : ''}`}>{lowCount}</span>
            <span className="text-[14px] text-ink-soft">running low</span>
          </div>
          <div>
            <span className={`block font-serif text-[26px] ${outCount ? 'text-kesari' : ''}`}>{outCount}</span>
            <span className="text-[14px] text-ink-soft">sold out</span>
          </div>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-2.5">
        {([
          ['all', 'All sizes'],
          ['tracked', 'Tracked'],
          ['low', 'Running low'],
          ['out', 'Sold out'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            aria-pressed={filter === key}
            className="chip"
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mb-5 border-l-[3px] border-kesari bg-kesari/5 py-3 pl-4 text-[15px]">{error}</p>
      )}

      <div className="overflow-x-auto border border-marble-lo bg-white">
        <table className="w-full min-w-[820px] border-collapse text-[15.5px]">
          <thead>
            <tr className="border-b border-marble-lo text-left text-[14px] text-ink-soft">
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Size</th>
              <th className="px-4 py-3 font-medium">State</th>
              <th className="px-4 py-3 text-right font-medium">In stock</th>
              <th className="px-4 py-3 font-medium">Adjust</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-ink-soft">Nothing here.</td></tr>
            )}
            {shown.map(({ product, variant }) => {
              const st = state(variant);
              const open = editing === variant.id;
              return (
                <tr key={variant.id} className="border-b border-marble-lo/70 last:border-0 align-top">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden bg-night">
                        {product.images?.[0] ? (
                          <Image src={product.images[0]} alt="" width={80} height={80} className="h-full w-full object-cover" />
                        ) : (
                          <Ornament name={product.icon} className="h-7 w-7" />
                        )}
                      </span>
                      <span>
                        <strong className="block font-semibold">{product.name_en}</strong>
                        {!product.is_active && <span className="text-[12.5px] text-ink-soft">hidden from the shop</span>}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">{variant.label}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-sm px-2 py-1 text-[12.5px] ${st.tone}`}>{st.label}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-serif text-[19px]">
                    {variant.track_stock ? variant.stock : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {variant.track_stock ? (
                      <span className="inline-flex items-center border border-ink/20">
                        <button type="button" disabled={pending} onClick={() => bump(variant.id, -1)} aria-label="One less" className="h-9 w-9 text-lg leading-none">–</button>
                        <button type="button" disabled={pending} onClick={() => bump(variant.id, 1)} aria-label="One more" className="h-9 w-9 border-l border-ink/20 text-lg leading-none">+</button>
                        <button type="button" disabled={pending} onClick={() => bump(variant.id, 10)} className="h-9 border-l border-ink/20 px-2.5 text-[14px]">+10</button>
                      </span>
                    ) : (
                      <span className="text-[14px] text-ink-soft/70">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {open ? (
                      <form onSubmit={(e) => save(variant.id, e)} className="inline-grid gap-2 text-left">
                        <label className="flex items-center gap-2 text-[14px]">
                          <span className="w-[96px] text-ink-soft">In stock</span>
                          <input name="stock" type="number" min={0} defaultValue={variant.stock} className="field w-[110px] px-2 py-1.5 text-[15px]" />
                        </label>
                        <label className="flex items-center gap-2 text-[14px]">
                          <span className="w-[96px] text-ink-soft">Warn at</span>
                          <input name="low_stock_at" type="number" min={0} defaultValue={variant.low_stock_at} className="field w-[110px] px-2 py-1.5 text-[15px]" />
                        </label>
                        <label className="flex items-center gap-2 text-[14px]">
                          <input type="checkbox" name="track_stock" defaultChecked={variant.track_stock} className="accent-[#141B38]" />
                          Track this size
                        </label>
                        <span className="flex gap-2">
                          <button type="submit" disabled={pending} className="rounded-sm bg-night px-3 py-1.5 text-[14px] text-white">Save</button>
                          <button type="button" onClick={() => setEditing(null)} className="rounded-sm border border-ink/25 px-3 py-1.5 text-[14px]">Cancel</button>
                        </span>
                      </form>
                    ) : (
                      <button type="button" onClick={() => setEditing(variant.id)} className="text-[14.5px] underline underline-offset-4 hover:text-kesari">
                        edit
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-5 max-w-[70ch] text-[14.5px] text-ink-soft">
        Stock is claimed the moment an order is placed, so two customers cannot take the last piece.
        Cancelling an order in the admin puts it back.
      </p>
    </section>
  );
}
