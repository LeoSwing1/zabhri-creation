'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import Ornament from './icons/Ornament';
import { useCart } from '@/store/cart';
import { rupee, shippingFor } from '@/lib/format';
import type { StoreSettings } from '@/lib/types';

export default function CartDrawer({ settings }: { settings: StoreSettings }) {
  const { lines, open, setOpen, setQty, remove } = useCart();
  const subtotal = lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
  const shipping = shippingFor(subtotal, settings.free_ship_above, settings.ship_flat);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  const waHref = () => {
    const body = lines
      .map((l) => `• ${l.name} (${l.variantLabel}) × ${l.qty} — ${rupee(l.unitPrice * l.qty)}`)
      .join('\n');
    const msg =
      `Hello Zabhri Creations 🙏\n\nI'd like to order:\n\n${body}\n\n` +
      `Items: ${rupee(subtotal)}\nShipping: ${shipping ? rupee(shipping) : 'Free'}\n` +
      `Total: ${rupee(subtotal + shipping)}\n\nName:\nFull address:\nPincode:\nPayment: UPI / COD`;
    return `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <>
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-[90] bg-night-deep/60 transition-opacity duration-200 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your basket"
        className={`fixed bottom-0 right-0 top-0 z-[100] flex w-[min(420px,100%)] flex-col bg-paper transition-transform duration-300 motion-reduce:transition-none ${
          open ? 'translate-x-0' : 'translate-x-[102%]'
        }`}
      >
        <header className="flex items-center justify-between bg-night px-[22px] py-5 text-white">
          <h2 className="font-serif text-[21px]">
            Your basket
            <span className="block text-[11px] uppercase tracking-[0.16em] text-gold">Handmade with love</span>
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close basket"
            className="grid h-[42px] w-[42px] place-items-center rounded-sm border border-white/30 hover:border-gold hover:text-gold-lite"
          >
            <Ornament name="i-close" className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-auto px-[22px] py-2">
          {lines.length === 0 ? (
            <div className="px-[22px] py-16 text-center text-ink-soft">
              <Ornament name="i-basket" className="mx-auto mb-4 h-[72px] w-[72px] opacity-50" />
              <p>
                Your basket is empty.
                <br />
                Pick a bracelet to get started.
              </p>
              <Link href="/shop" onClick={() => setOpen(false)} className="btn btn-dark mt-6">
                Browse bracelets
              </Link>
            </div>
          ) : (
            lines.map((l, i) => (
              <div
                key={`${l.productId}-${l.variantId ?? 'x'}`}
                className="grid grid-cols-[54px_1fr_auto] items-center gap-3.5 border-b border-marble-lo py-[18px]"
              >
                <span className="grid place-items-center bg-night p-[7px]">
                  <Ornament name={l.icon} className="h-10 w-10" />
                </span>
                <span>
                  <strong className="block font-sans text-[15px] font-semibold leading-tight">{l.name}</strong>
                  <em className="text-[13px] not-italic text-ink-soft">{l.variantLabel}</em>
                  <span className="mt-2 flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => setQty(i, l.qty - 1)}
                      aria-label="Fewer"
                      className="h-[26px] w-[26px] border border-ink/20 text-[15px] leading-none"
                    >
                      –
                    </button>
                    <span className="min-w-[30px] text-center text-sm">{l.qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty(i, l.qty + 1)}
                      aria-label="More"
                      className="h-[26px] w-[26px] border border-ink/20 text-[15px] leading-none"
                    >
                      +
                    </button>
                  </span>
                </span>
                <span className="text-right">
                  <span className="block whitespace-nowrap font-serif text-[17px]">
                    {rupee(l.unitPrice * l.qty)}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    className="mt-[7px] text-xs text-ink-soft underline"
                  >
                    remove
                  </button>
                </span>
              </div>
            ))
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-marble-lo bg-white px-[22px] pb-6 pt-5">
            <div className="mb-1.5 flex items-baseline justify-between text-[15px]">
              <span>Total</span>
              <b className="font-serif text-[26px] font-normal">{rupee(subtotal + shipping)}</b>
            </div>
            <p className="mb-4 text-[13px] text-mor">
              {shipping
                ? `Shipping ${rupee(shipping)} · add ${rupee(settings.free_ship_above - subtotal)} more for free delivery.`
                : 'Free shipping on this order.'}
            </p>
            <Link href="/checkout" onClick={() => setOpen(false)} className="btn btn-dark mb-2.5 w-full">
              Go to checkout
            </Link>
            <a href={waHref()} target="_blank" rel="noopener" className="btn btn-wa w-full">
              <Ornament name="i-wa" className="h-[19px] w-[19px]" />
              Order on WhatsApp
            </a>
          </div>
        )}
      </aside>
    </>
  );
}
