'use client';

import { useState } from 'react';
import Ornament from './icons/Ornament';
import { useCart } from '@/store/cart';
import { rupee, hasPrice } from '@/lib/format';
import type { Product, StoreSettings } from '@/lib/types';

export default function ProductBuy({
  product,
  settings,
}: {
  product: Product;
  settings: StoreSettings;
}) {
  const variants = product.product_variants ?? [];
  const [pick, setPick] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);

  const variant = variants[pick];
  const delta = variant?.price_delta ?? 0;
  const sellable = hasPrice(product);
  const price = sellable ? product.price! + delta : null;
  const mrp = sellable && product.mrp ? product.mrp + delta : null;
  const off = mrp && price && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const onAdd = () => {
    if (!sellable) return;
    add(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name_en,
        nameHi: product.name_hi,
        icon: product.icon,
        image: product.images?.[0] ?? null,
        variantId: variant?.id ?? null,
        variantLabel: variant?.label ?? '',
        unitPrice: price!,
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const waHref = () => {
    const line = sellable
      ? `• ${product.name_en}${variant ? ` (${variant.label})` : ''} × ${qty} — ${rupee(price! * qty)}`
      : `• ${product.name_en}${variant ? ` (${variant.label})` : ''} × ${qty}`;
    const msg = sellable
      ? `Hello Zabhri Creations 🙏\n\nI'd like to order:\n\n${line}\n\nName:\nFull address:\nPincode:`
      : `Hello Zabhri Creations 🙏\n\nCould you share the price for:\n\n${line}\n\nName:\nCity:`;
    return `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="mt-8">
      {sellable ? (
        <>
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-[34px]">{rupee(price!)}</span>
            {off > 0 && (
              <>
                <s className="text-base text-ink-soft/70">{rupee(mrp!)}</s>
                <span className="text-[13px] font-semibold tracking-[0.04em] text-mor">{off}% off</span>
              </>
            )}
          </div>
          <p className="mt-1 text-[13.5px] text-ink-soft">All taxes included · shipping at checkout</p>
        </>
      ) : (
        <div className="border-l-[3px] border-gold bg-gold/5 py-3 pl-4">
          <p className="font-serif text-[22px] leading-tight">Price on request</p>
          <p className="mt-1 text-[14px] text-ink-soft">
            Send an enquiry and we&apos;ll reply with the rate, usually the same day.
          </p>
        </div>
      )}

      {variants.length > 1 && (
        <div className="mt-6">
          <p className="label">Choose size</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Size">
            {variants.map((v, i) => (
              <button key={v.id} type="button" onClick={() => setPick(i)} aria-pressed={i === pick} className="chip">
                {v.label}
                {sellable && v.price_delta > 0 && (
                  <span className="ml-1.5 text-[12px] opacity-70">+{rupee(v.price_delta)}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6">
        <p className="label">Quantity</p>
        <div className="inline-flex items-center border border-ink/20">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Fewer" className="h-11 w-11 text-xl leading-none">–</button>
          <span className="w-12 text-center">{qty}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="More" className="h-11 w-11 text-xl leading-none">+</button>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap gap-3">
        {sellable ? (
          <button type="button" onClick={onAdd} className={`btn ${added ? 'btn-dark bg-mor' : 'btn-dark'}`}>
            {added ? 'Added to basket ✓' : 'Add to basket'}
          </button>
        ) : (
          <a href="#enquire" className="btn btn-fill">Ask for the price</a>
        )}
        <a href={waHref()} target="_blank" rel="noopener" className="btn btn-wa">
          <Ornament name="i-wa" className="h-[19px] w-[19px]" />
          {sellable ? 'Order on WhatsApp' : 'Ask on WhatsApp'}
        </a>
      </div>
    </div>
  );
}
