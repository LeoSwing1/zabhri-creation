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
      <div className="mb-[30px] flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={() => choose('all')} aria-pressed={cat === 'all'} className="chip">
          All
        </button>
        {categories.map((c) => (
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

        <label className="ml-auto flex items-center gap-2.5 border-b-[1.5px] border-ink/30 px-0.5 py-1.5 max-[620px]:ml-0 max-[620px]:w-full">
          <Ornament name="i-search" className="h-[17px] w-[17px]" />
          <span className="sr-only">Search products</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="black gold, blue, pearl…"
            autoComplete="off"
            className="w-[190px] border-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-soft/60 max-[620px]:w-full"
          />
        </label>
      </div>

      {list.length === 0 ? (
        <div className="py-[52px] text-center text-ink-soft">
          <strong className="mb-1.5 block font-serif text-[22px] text-ink">Nothing matched that</strong>
          Try another word, or ask us — we make custom colourways too.
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-x-[22px] gap-y-[26px] max-[1040px]:grid-cols-3 max-[620px]:grid-cols-2 max-[620px]:gap-x-3.5 max-[620px]:gap-y-[18px]">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </>
  );
}
