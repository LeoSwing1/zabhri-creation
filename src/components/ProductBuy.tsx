'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { startRouteSplash } from '@/lib/routeSplash';
import { PERSONALISE_FIELDS, isPersonalised } from '@/lib/personalise';
import type { Personalisation } from '@/lib/types';
import { useCart } from '@/store/cart';
import { rupee, hasPrice } from '@/lib/format';
import { trackViewItem, trackAddToCart } from '@/lib/analytics';
import { flyToCart } from '@/lib/flyToCart';
import type { Product } from '@/lib/types';

export default function ProductBuy({ product }: { product: Product }) {
  const variants = product.product_variants ?? [];
  const [pick, setPick] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const router = useRouter();

  // the real action block; the sticky bar appears once it has scrolled away
  const actionsRef = useRef<HTMLDivElement | null>(null);
  const [showSticky, setShowSticky] = useState(false);

  const canPersonalise = !!product.personalisable;
  const [custom, setCustom] = useState<Personalisation>({});
  const [customErr, setCustomErr] = useState<string | null>(null);

  const variant = variants[pick];
  const delta = variant?.price_delta ?? 0;
  const soldOut = !!variant?.track_stock && variant.stock <= 0;
  const lowStock =
    !!variant?.track_stock && variant.stock > 0 && variant.stock <= variant.low_stock_at;
  const maxQty = variant?.track_stock && variant.stock > 0 ? Math.min(variant.stock, 99) : 99;
  const priced = hasPrice(product);
  const sellable = priced && !soldOut;
  const price = priced ? product.price! + delta : null;
  const mrp = priced && product.mrp ? product.mrp + delta : null;
  const off = mrp && price && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  /**
   * On a phone the buttons sit below the photo, the thumbnails and the title,
   * so they are a long scroll from where the customer lands. The sticky bar
   * carries them along once the real ones are off screen.
   *
   * It lives inside this component on purpose: it shares the size and quantity
   * the customer picked above. A separate component would keep its own, and
   * the bar could add a different variant from the one on screen.
   */
  useEffect(() => {
    const el = actionsRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setShowSticky(!entry.isIntersecting),
      { rootMargin: '0px 0px -8px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /**
   * The bar is fixed, so without this it sits on top of the last rows of the
   * footer and the policy links underneath can never be tapped. Reserve its
   * height at the bottom of the page for as long as it is up.
   */
  useEffect(() => {
    if (!showSticky) return;
    if (!window.matchMedia('(max-width: 860px)').matches) return;
    const previous = document.body.style.paddingBottom;
    document.body.style.paddingBottom = '82px';
    return () => {
      document.body.style.paddingBottom = previous;
    };
  }, [showSticky]);

  const requiredMissing = () =>
    PERSONALISE_FIELDS.filter((f) => f.required && !(custom[f.key] ?? '').trim()).map((f) => f.label);

  const line = () => ({
    productId: product.id,
    slug: product.slug,
    name: product.name_en,
    nameHi: product.name_hi,
    icon: product.icon,
    image: product.images?.[0] ?? null,
    variantId: variant?.id ?? null,
    variantLabel: variant?.label ?? '',
    unitPrice: price!,
    personalisation: canPersonalise && isPersonalised(custom) ? custom : null,
  });

  useEffect(() => {
    trackViewItem({ id: product.slug, name: product.name_en, price: product.price });
  }, [product.slug, product.name_en, product.price]);

  const onAdd = () => {
    if (canPersonalise) {
      const missing = requiredMissing();
      if (missing.length) {
        setCustomErr(`Please fill in: ${missing.join(', ')}.`);
        document.getElementById('zc-personalise')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      setCustomErr(null);
    }
    if (!sellable) return;
    add(line(), qty);
    trackAddToCart({ id: product.slug, name: product.name_en, price, qty, variant: variant?.label });
    flyToCart(document.querySelector<HTMLElement>('.stage'));
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  /** Straight to checkout — the basket drawer would only be in the way here. */
  const onBuyNow = () => {
    if (canPersonalise) {
      const missing = requiredMissing();
      if (missing.length) {
        setCustomErr(`Please fill in: ${missing.join(', ')}.`);
        document.getElementById('zc-personalise')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      setCustomErr(null);
    }
    if (!sellable) return;
    add(line(), qty);
    trackAddToCart({ id: product.slug, name: product.name_en, price, qty, variant: variant?.label });
    setOpen(false);
    startRouteSplash();
    router.push('/checkout');
  };


  return (
    <div className="mt-8">
      {soldOut ? (
        <div className="border-l-[3px] border-kesari bg-kesari/5 py-3 pl-4">
          <p className="font-serif text-[22px] leading-tight">Sold out</p>
          <p className="mt-1 text-[15px] text-ink-soft">
            This size is being made again. Send an enquiry and we&apos;ll tell you the moment it is back.
          </p>
        </div>
      ) : sellable ? (
        <>
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-[34px]">{rupee(price!)}</span>
            {off > 0 && (
              <>
                <s className="text-base text-ink-soft/70">{rupee(mrp!)}</s>
                <span className="text-[14px] font-semibold tracking-[0.04em] text-mor">{off}% off</span>
              </>
            )}
          </div>
          <p className="mt-1 text-[14.5px] text-ink-soft">All taxes included · shipping at checkout</p>
          {lowStock && (
            <p className="mt-2 text-[15px] font-semibold text-kesari">
              Only {variant!.stock} left in this size
            </p>
          )}
        </>
      ) : (
        <div className="border-l-[3px] border-gold bg-gold/5 py-3 pl-4">
          <p className="font-serif text-[22px] leading-tight">Price on request</p>
          <p className="mt-1 text-[15px] text-ink-soft">
            Send an enquiry and we&apos;ll reply with the rate, usually the same day.
          </p>
        </div>
      )}

      {variants.length > 1 && (
        <div className="mt-6">
          <p className="label">Choose size</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Size">
            {variants.map((v, i) => {
              const gone = v.track_stock && v.stock <= 0;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setPick(i)}
                  aria-pressed={i === pick}
                  className={`chip ${gone ? 'line-through opacity-50' : ''}`}
                >
                  {v.label}
                  {priced && v.price_delta > 0 && (
                    <span className="ml-1.5 text-[12.5px] opacity-70">+{rupee(v.price_delta)}</span>
                  )}
                  {gone && <span className="ml-1.5 text-[11.5px]">sold out</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className={`mt-6 ${soldOut ? 'hidden' : ''}`}>
        <p className="label">Quantity</p>
        <div className="inline-flex items-center border border-ink/20">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Fewer" className="h-11 w-11 text-xl leading-none">–</button>
          <span className="w-12 text-center">{qty}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} aria-label="More" className="h-11 w-11 text-xl leading-none">+</button>
        </div>
      </div>

      {canPersonalise && (
        <div id="zc-personalise" className="mt-7 border border-brand/25 bg-white p-6 max-[620px]:p-4">
          <h3 className="font-serif text-[20px] leading-snug">Make it theirs</h3>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">
            Personalised pieces are strung to order, so allow an extra day or two before dispatch.
          </p>

          <div className="mt-5 grid gap-4">
            {PERSONALISE_FIELDS.map((f) => (
              <label key={f.key}>
                <span className="label">
                  {f.label}
                  {!f.required && <span className="text-ink-soft/70"> (optional)</span>}
                </span>
                {f.key === 'message' ? (
                  <textarea
                    className="field min-h-[64px]"
                    maxLength={f.max}
                    value={custom[f.key] ?? ''}
                    onChange={(e) => setCustom((c) => ({ ...c, [f.key]: e.target.value }))}
                  />
                ) : (
                  <input
                    className="field"
                    maxLength={f.max}
                    value={custom[f.key] ?? ''}
                    onChange={(e) => setCustom((c) => ({ ...c, [f.key]: e.target.value }))}
                  />
                )}
                <span className="mt-1.5 block text-[13px] text-ink-soft/80">
                  {f.hint}
                  {(custom[f.key] ?? '').length > 0 && ` · ${(custom[f.key] ?? '').length}/${f.max}`}
                </span>
              </label>
            ))}
          </div>

          {customErr && <p className="mt-3 text-[15px] text-kesari">{customErr}</p>}
        </div>
      )}

      <div ref={actionsRef} className="mt-7 flex flex-wrap gap-3">
        {soldOut ? (
          <a href="#enquire" className="btn btn-fill">Tell me when it&apos;s back</a>
        ) : sellable ? (
          <>
            <button type="button" onClick={onBuyNow} className="btn btn-fill">
              Buy now
            </button>
            <button type="button" onClick={onAdd} className={`btn ${added ? 'btn-dark bg-mor' : 'btn-dark'}`}>
              {added ? 'Added to basket ✓' : 'Add to basket'}
            </button>
          </>
        ) : (
          <a href="#enquire" className="btn btn-fill">Ask for the price</a>
        )}
      </div>

      {/* phones only — on a wide screen the real buttons are already in view */}
      <div
        className={`zc-buybar min-[861px]:hidden ${showSticky ? 'is-up' : ''}`}
        aria-hidden={!showSticky}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] text-ink-soft">
              {product.name_en}
              {variant?.label ? ` · ${variant.label}` : ''}
            </p>
            {sellable ? (
              <p className="font-serif text-[20px] leading-tight">{rupee(price! * qty)}</p>
            ) : (
              <p className="font-serif text-[19px] leading-tight">
                {soldOut ? 'Sold out' : 'Price on request'}
              </p>
            )}
          </div>

          {soldOut || !priced ? (
            <a href="#enquire" className="btn btn-fill shrink-0">
              {soldOut ? 'Notify me' : 'Ask price'}
            </a>
          ) : (
            <>
              <button
                type="button"
                onClick={onAdd}
                className={`btn shrink-0 ${added ? 'btn-dark bg-mor' : 'btn-dark'}`}
              >
                {added ? 'Added ✓' : 'Add'}
              </button>
              <button type="button" onClick={onBuyNow} className="btn btn-fill shrink-0">
                Buy now
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
