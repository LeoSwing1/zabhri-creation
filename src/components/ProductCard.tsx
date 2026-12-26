'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { startRouteSplash } from '@/lib/routeSplash';
import Ornament from './icons/Ornament';
import { useCart } from '@/store/cart';
import { rupee, hasPrice } from '@/lib/format';
import { trackAddToCart } from '@/lib/analytics';
import { flyToCart } from '@/lib/flyToCart';
import type { Product } from '@/lib/types';

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const variants = product.product_variants ?? [];
  const [pick, setPick] = useState(0);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const router = useRouter();
  const shotRef = useRef<HTMLAnchorElement>(null);

  const variant = variants[pick];
  const delta = variant?.price_delta ?? 0;
  const soldOut = !!variant?.track_stock && variant.stock <= 0;
  const lowStock = !!variant?.track_stock && variant.stock > 0 && variant.stock <= variant.low_stock_at;
  const priced = hasPrice(product);
  const sellable = priced && !soldOut;
  const price = priced ? product.price! + delta : null;
  const mrp = priced && product.mrp ? product.mrp + delta : null;
  const image = product.images?.[0] ?? null;

  const line = () => ({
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

  const onAdd = () => {
    if (!sellable) return;
    add(line());
    trackAddToCart({ id: product.slug, name: product.name_en, price, variant: variant?.label });
    flyToCart(shotRef.current);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const onBuyNow = () => {
    if (!sellable) return;
    add(line());
    trackAddToCart({ id: product.slug, name: product.name_en, price, variant: variant?.label });
    setOpen(false);
    startRouteSplash();
        router.push('/checkout');
  };

  return (
    <article className="card group reveal" style={{ animationDelay: `${Math.min(index, 7) * 60}ms` }}>
      <Link ref={shotRef} href={`/shop/${product.slug}`} className="stage block overflow-hidden">
        {product.tag && (
          <span className="absolute left-0 top-4 z-10 bg-night py-[7px] pl-3 pr-3.5 font-sans text-[9.5px] font-semibold uppercase leading-none tracking-[0.16em] text-white">
            {product.tag}
          </span>
        )}
        {soldOut && (
          <span className="absolute inset-0 z-20 grid place-items-center bg-paper/80">
            <span className="eyebrow border border-night/30 px-4 py-2.5 text-night">Sold out</span>
          </span>
        )}
        {image ? (
          <Image
            src={image}
            alt={product.name_en}
            width={560}
            height={560}
            sizes="(max-width: 620px) 50vw, (max-width: 1040px) 33vw, 25vw"
            className="h-full w-full object-cover"
          />
        ) : (
          <Ornament name={product.icon} className="h-[104px] w-[104px]" />
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-5">
        {product.metal && (
          <p className="eyebrow mb-2 truncate text-ink-soft/80" title={product.metal}>
            {product.metal}
          </p>
        )}

        <h3 className="font-serif text-[20px] leading-snug max-[620px]:text-[17px]">
          <Link href={`/shop/${product.slug}`} className="transition-colors hover:text-rani">
            {product.name_en}
          </Link>
        </h3>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          {priced ? (
            <>
              <span className="font-serif text-[20px]">{rupee(price!)}</span>
              {mrp && mrp > price! && (
                <s className="font-sans text-[13px] text-ink-soft/60">{rupee(mrp)}</s>
              )}
            </>
          ) : (
            <span className="text-[14px] italic text-ink-soft">Price on request</span>
          )}
          {lowStock && (
            <span className="eyebrow text-rani">Only {variant!.stock} left</span>
          )}
        </div>

        <div className="mt-auto pt-5">
          {soldOut ? (
            <Link href={`/shop/${product.slug}#enquire`} className="btn btn-ghost w-full">
              Notify me
            </Link>
          ) : sellable ? (
            <div className="flex gap-2">
              <button type="button" onClick={onAdd} className={`btn w-full ${added ? 'btn-fill' : 'btn-dark'}`}>
                {added ? 'Added' : 'Add to basket'}
              </button>
              <button
                type="button"
                onClick={onBuyNow}
                aria-label={`Buy ${product.name_en} now`}
                className="btn btn-ghost shrink-0 px-4"
              >
                Buy
              </button>
            </div>
          ) : (
            <Link href={`/shop/${product.slug}#enquire`} className="btn btn-dark w-full">
              Enquire
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
