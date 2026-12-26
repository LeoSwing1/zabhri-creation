'use client';

import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ProductCard from './ProductCard';
import Ornament from './icons/Ornament';
import type { Category, Product } from '@/lib/types';

type Props = { products: Product[]; categories: Category[] };

export default function ShopBrowser({ products, categories }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const [cat, setCat] = useState(params.get('c') ?? 'all');
  const [q, setQ] = useState('');

  const bySlug = useMemo(
    () => new Map(categories.map((c) => [c.id, c.slug])),
    [categories]
  );

  // A category with nothing in it is a dead end: the chip looks clickable and
  // leads to an empty grid. Hide it until it has something to show.
  const stocked = useMemo(() => {
    const used = new Set(products.map((p) => bySlug.get(p.category_id ?? '')));
    return categories.filter((c) => used.has(c.slug));
  }, [categories, products, bySlug]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return products.filter((p) => {
      const inCat = cat === 'all' || bySlug.get(p.category_id ?? '') === cat;
      if (!inCat) return false;
      if (!needle) return true;
      const hay = `${p.name_en} ${p.name_hi} ${p.blurb} ${p.metal ?? ''}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [products, cat, q, bySlug]);

  const choose = (slug: string) => {
    setCat(slug);
    const url = slug === 'all' ? '/shop' : `/shop?c=${slug}`;
    router.replace(url, { scroll: false });
  };

  return (
    <>
      <div className="mb-12 flex flex-wrap items-center gap-2.5 border-y border-night/10 py-4">
        <button type="button" onClick={() => choose('all')} aria-pressed={cat === 'all'} className="chip">
          All
        </button>
        {stocked.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => choose(c.slug)}
            aria-pressed={cat === c.slug}
            className="chip"
          >
            {c.name_en}
          </button>
        ))}

        <label className="ml-auto flex items-center gap-2.5 border-b border-night/25 px-0.5 py-1.5 max-[620px]:ml-0 max-[620px]:w-full">
          <Ornament name="i-search" className="h-[17px] w-[17px]" />
          <span className="sr-only">Search products</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="black gold, blue, pearl…"
            autoComplete="off"
            className="w-[180px] border-0 bg-transparent text-[13px] uppercase tracking-[0.08em] text-ink outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-soft/60 max-[620px]:w-full"
          />
        </label>
      </div>

      {list.length === 0 ? (
        <div className="py-[52px] text-center text-ink-soft">
          <strong className="mb-1.5 block font-serif text-[22px] text-ink">Nothing matched that</strong>
          Try another word, or ask us — we make custom colourways too.
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-x-8 gap-y-14 max-[1040px]:grid-cols-3 max-[620px]:grid-cols-2 max-[620px]:gap-x-5 max-[620px]:gap-y-10">
          {list.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </>
  );
}
