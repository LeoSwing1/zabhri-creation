'use client';

import Link from 'next/link';
import { useState } from 'react';
import Ornament from './icons/Ornament';
import { useCart } from '@/store/cart';
import type { StoreSettings } from '@/lib/types';

const NAV = [
  { href: '/shop', label: 'Shop' },
  { href: '/shop?c=black-gold', label: 'Black & Gold' },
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
      <div className="bg-night-deep text-[13.5px] tracking-[0.02em] text-gold-lite">
        <div className="shell flex min-h-10 flex-wrap items-center justify-between gap-y-1 py-[7px] max-[620px]:justify-center max-[620px]:gap-1 max-[620px]:text-center">
          <span>
            <span className="font-deva">नज़र सुरक्षा</span>
            <span className="max-[620px]:hidden"> &nbsp;·&nbsp; {settings.announcement}</span>
          </span>
          <span>
            <b className="font-semibold text-white">₹{settings.free_ship_above}+</b> free shipping
            {settings.cod_enabled && <span className="max-[620px]:hidden"> &nbsp;·&nbsp; COD available</span>}
            &nbsp;·&nbsp;
            <a href={`tel:${tel}`} className="hover:text-white">{settings.store_phone}</a>
          </span>
        </div>
      </div>

      {/* header */}
      <header className="sticky top-0 z-50 border-b border-gold/30 bg-night">
        <div className="shell relative flex min-h-[76px] items-center gap-6 max-[620px]:min-h-[64px] max-[620px]:gap-3">
          <Link href="/" className="mr-auto flex items-center gap-3 text-white">
            <Ornament name="i-seal" className="h-[42px] w-[42px] shrink-0 max-[620px]:h-[34px] max-[620px]:w-[34px]" />
            <span>
              <span className="block font-serif text-[23px] leading-[1.05] tracking-[0.04em] max-[620px]:whitespace-nowrap max-[620px]:text-[19px]">
                Zabhri Creations
              </span>
              <span className="block text-[11.5px] uppercase tracking-[0.17em] text-gold max-[620px]:hidden">
                Handmade with love
              </span>
            </span>
          </Link>

          <nav
            id="nav"
            className={
              menu
                ? 'absolute left-0 right-0 top-full flex flex-col gap-1 border-b border-gold/30 bg-night px-[4vw] pb-6 pt-[18px]'
                : 'flex gap-6 text-[15px] tracking-[0.03em] max-[860px]:hidden'
            }
          >
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setMenu(false)}
                className={
                  menu
                    ? 'border-b border-white/10 py-[11px] text-[#D7DBEA] hover:text-white'
                    : 'border-b-[1.5px] border-transparent py-1.5 text-[#D7DBEA] hover:border-gold hover:text-white'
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
              className="grid h-[42px] w-[42px] place-items-center rounded-sm border border-white/20 text-white hover:border-gold hover:text-gold-lite min-[861px]:hidden max-[620px]:h-[38px] max-[620px]:w-[38px]"
            >
              <Ornament name={menu ? 'i-close' : 'i-menu'} className="h-[22px] w-[22px]" />
            </button>

            <Link
              href="/shop"
              aria-label="Search products"
              className="grid h-[42px] w-[42px] place-items-center rounded-sm border border-white/20 text-white hover:border-gold hover:text-gold-lite max-[620px]:h-[38px] max-[620px]:w-[38px]"
            >
              <Ornament name="i-search" className="h-5 w-5" />
            </Link>

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open basket"
              className="relative grid h-[42px] w-[42px] place-items-center rounded-sm border border-white/20 text-white hover:border-gold hover:text-gold-lite max-[620px]:h-[38px] max-[620px]:w-[38px]"
            >
              <Ornament name="i-basket" className="h-[21px] w-[21px]" />
              {count > 0 && (
                <span className="absolute -right-[7px] -top-[7px] min-w-[21px] rounded-[11px] bg-kesari px-[5px] text-center font-sans text-xs font-semibold leading-[21px] text-white">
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
