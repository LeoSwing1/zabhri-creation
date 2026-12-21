'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import Ornament from './icons/Ornament';
import { useCart } from '@/store/cart';
import { rupee, hasPrice } from '@/lib/format';
import type { Product } from '@/lib/types';

export default function ProductCard({ product }: { product: Product }) {
  const variants = product.product_variants ?? [];
  const [pick, setPick] = useState(0);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);

  const variant = variants[pick];
  const delta = variant?.price_delta ?? 0;
  const sellable = hasPrice(product);
  const price = sellable ? product.price! + delta : null;
  const mrp = sellable && product.mrp ? product.mrp + delta : null;
  const image = product.images?.[0] ?? null;

  const onAdd = () => {
    if (!sellable) return;
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name_en,
      nameHi: product.name_hi,
      icon: product.icon,
      image,
      variantId: variant?.id ?? null,
      variantLabel: variant?.label ?? '',
      unitPrice: price!,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className="flex flex-col border border-marble-lo bg-paper">
      <Link
        href={`/shop/${product.slug}`}
        className="stage min-h-[240px] max-[620px]:min-h-[180px]"
      >
        {product.tag && (
          <span
            className={`absolute left-3 top-3 z-10 rounded-sm px-[9px] py-1.5 font-sans text-[11px] font-semibold leading-none tracking-[0.09em] text-white ${
              product.is_featured ? 'bg-kesari' : 'bg-mor'
            }`}
          >
            {product.tag}
          </span>
        )}
        {image ? (
          <Image
            src={image}
            alt={product.name_en}
            width={520}
            height={520}
            sizes="(max-width: 620px) 50vw, (max-width: 1040px) 33vw, 25vw"
            className="relative h-full w-full object-cover"
          />
        ) : (
          <Ornament
            name={product.icon}
            className="relative h-[116px] w-[116px] max-[620px]:h-[88px] max-[620px]:w-[88px]"
          />
        )}
      </Link>

      <div className="flex flex-1 flex-col p-[18px] pb-5 max-[620px]:p-3.5">
        <h3 className="font-serif text-[19px] leading-tight max-[620px]:text-[17px]">
          <Link href={`/shop/${product.slug}`}>{product.name_en}</Link>
        </h3>
        <p className="my-2.5 mb-3.5 text-sm leading-normal text-ink-soft">{product.blurb}</p>

        {sellable && variants.length > 1 && (
          <div className="mb-4 flex flex-wrap gap-[7px]" role="group" aria-label={`${product.name_en} size`}>
            {variants.map((v, i) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setPick(i)}
                aria-pressed={i === pick}
                className="chip px-[11px] py-1.5 text-[12.5px] text-ink-soft"
              >
                {v.label}
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 max-[620px]:flex-col max-[620px]:items-stretch max-[620px]:gap-2.5">
          {sellable ? (
            <span className="font-serif text-[23px]">
              {rupee(price!)}
              {mrp && mrp > price! && (
                <s className="ml-[7px] font-sans text-[13.5px] text-ink-soft/70">{rupee(mrp)}</s>
              )}
            </span>
          ) : (
            <span className="font-serif text-[17px] leading-tight text-ink-soft max-[620px]:text-center">
              Price on request
            </span>
          )}

          {sellable ? (
            <button
              type="button"
              onClick={onAdd}
              className={`whitespace-nowrap rounded-sm px-[17px] py-3 font-sans text-sm font-semibold leading-none tracking-[0.04em] text-white transition-colors max-[620px]:text-center ${
                added ? 'bg-mor' : 'bg-night hover:bg-kesari'
              }`}
            >
              {added ? 'In basket ✓' : 'Add to basket'}
            </button>
          ) : (
            <Link
              href={`/shop/${product.slug}#enquire`}
              className="whitespace-nowrap rounded-sm bg-night px-[17px] py-3 text-center font-sans text-sm font-semibold leading-none tracking-[0.04em] text-white transition-colors hover:bg-kesari"
            >
              Enquire
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
