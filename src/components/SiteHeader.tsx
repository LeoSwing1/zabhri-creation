'use client';

import Link from 'next/link';
import { useState } from 'react';
import Image from 'next/image';
import Ornament from './icons/Ornament';
import { useCart } from '@/store/cart';
import type { StoreSettings } from '@/lib/types';

const NAV = [
  { href: '/shop', label: 'Shop' },
  { href: '/shop?c=black-gold', label: 'Black & Gold' },
  { href: '/devotional', label: 'Devotional' },
  { href: '/bulk', label: 'Bulk Orders' },
  { href: '/about', label: 'Our Workshop' },
  { href: '/help', label: 'Help' },
];

export default function SiteHeader({ settings }: { settings: StoreSettings }) {
  const [menu, setMenu] = useState(false);
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const setOpen = useCart((s) => s.setOpen);
  const tel = settings.store_phone.replace(/\s/g, '');

  return (
    <>
      {/* ribbon */}
      <div className="border-b border-night/10 bg-paper text-[11.5px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
        <div className="shell flex min-h-9 flex-wrap items-center justify-between gap-y-1 py-2 max-[620px]:justify-center max-[620px]:gap-1 max-[620px]:text-center">
          <span>
            <span className="max-[620px]:hidden">{settings.announcement}</span>
            <span className="min-[621px]:hidden">Handmade in our own workshop</span>
          </span>
          <span>
            <span className="max-[620px]:hidden">Free shipping over ₹{settings.free_ship_above}</span>
            <span className="max-[620px]:hidden"> &nbsp;·&nbsp; </span>
            <a href={`tel:${tel}`} className="hover:text-night">{settings.store_phone}</a>
          </span>
        </div>
      </div>

      {/* header */}
      <header className="sticky top-0 z-50 border-b border-night/10 bg-paper/95 backdrop-blur">
        <div className="shell relative flex min-h-[72px] items-center gap-6 max-[620px]:min-h-[60px] max-[620px]:gap-3">
          <Link href="/" className="mr-auto flex items-center gap-3 text-brand">
            <Image
              src="/brand/mark-180.png"
              alt=""
              width={180}
              height={180}
              priority
              className="h-[44px] w-[44px] shrink-0 object-contain max-[620px]:h-[36px] max-[620px]:w-[36px]"
            />
            <span>
              <span className="block font-serif text-[21px] leading-[1.05] tracking-[0.02em] max-[620px]:whitespace-nowrap max-[620px]:text-[19px]">
                Zabhri Creations
              </span>
              <span className="eyebrow mt-0.5 text-brand-mark max-[620px]:hidden">Handmade with love</span>
            </span>
          </Link>

          <nav
            id="nav"
            className={
              menu
                ? 'absolute left-0 right-0 top-full flex flex-col gap-1 border-b border-night/10 bg-paper px-[4vw] pb-6 pt-[18px]'
                : 'flex gap-7 text-[11.5px] font-semibold uppercase tracking-[0.16em] max-[860px]:hidden'
            }
          >
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setMenu(false)}
                className={
                  menu
                    ? 'border-b border-night/10 py-3 text-[12.5px] font-semibold uppercase tracking-[0.16em] text-ink hover:text-rani'
                    : 'border-b border-transparent py-1.5 text-ink-soft transition-colors hover:border-rani hover:text-night'
                }
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 max-[620px]:gap-[7px]">
            <button
              type="button"
              onClick={() => setMenu((m) => !m)}
              aria-label="Open menu"
              aria-expanded={menu}
              className="grid h-[42px] w-[42px] place-items-center border border-night/15 text-night transition-colors hover:border-night min-[861px]:hidden max-[620px]:h-[38px] max-[620px]:w-[38px]"
            >
              <Ornament name={menu ? 'i-close' : 'i-menu'} className="h-[22px] w-[22px]" />
            </button>

            <Link
              href="/shop"
              aria-label="Search products"
              className="grid h-[42px] w-[42px] place-items-center border border-night/15 text-night transition-colors hover:border-night max-[620px]:h-[38px] max-[620px]:w-[38px]"
            >
              <Ornament name="i-search" className="h-5 w-5" />
            </Link>

            <button
              id="cart-button"
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open basket"
              className="relative grid h-[42px] w-[42px] place-items-center border border-night/15 text-night transition-colors hover:border-night max-[620px]:h-[38px] max-[620px]:w-[38px]"
            >
              <Ornament name="i-basket" className="h-[21px] w-[21px]" />
              {count > 0 && (
                <span key={count}
                  className="pip-in absolute -right-[7px] -top-[7px] min-w-[20px] rounded-full bg-rani px-[5px] text-center font-sans text-[11.5px] font-semibold leading-[20px] text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
