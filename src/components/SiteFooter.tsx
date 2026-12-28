import Link from 'next/link';
import Image from 'next/image';
import type { StoreSettings } from '@/lib/types';

export default function SiteFooter({ settings }: { settings: StoreSettings }) {
  const tel = settings.store_phone.replace(/\s/g, '');
  return (
    <footer className="bg-night-deep pb-6 pt-[62px] text-[16px] text-[#A9B1C9]">
      <div className="shell grid grid-cols-[1.4fr_1fr_1fr_1.1fr] gap-10 max-[1040px]:grid-cols-2 max-[620px]:grid-cols-1 max-[620px]:gap-8">
        <div>
          <Image
            src="/brand/mark-light-180.png"
            alt="Zabhri Creations"
            width={180}
            height={180}
            className="mb-4 h-12 w-12 object-contain"
          />
          <h4 className="mb-4 font-serif text-[19px] tracking-[0.03em] text-white">Zabhri Creations</h4>
          <p className="mb-3.5 max-w-[38ch] leading-relaxed">
            Evil eye bracelets and wooden devotional décor, made by hand in our own workshop by a team of women. Retail and bulk, across India.
          </p>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {['UPI', 'CARD', 'NET BANKING', settings.cod_enabled ? 'COD' : null]
              .filter(Boolean)
              .map((p) => (
                <span key={p as string} className="border border-white/15 px-2.5 py-[5px] text-[11.5px] tracking-[0.06em] text-[#C8CEE2]">
                  {p}
                </span>
              ))}
          </div>
        </div>

        <div>
          <h4 className="mb-4 font-serif text-[18px] tracking-[0.03em] text-white">Shop</h4>
          <ul className="grid gap-2.5">
            <li><Link href="/shop?c=black-gold" className="hover:text-gold-lite">Black &amp; Gold</Link></li>
            <li><Link href="/shop?c=classic" className="hover:text-gold-lite">Classic Evil Eye</Link></li>
            <li><Link href="/shop?c=colour" className="hover:text-gold-lite">Colour &amp; Wood</Link></li>
            <li><Link href="/shop?c=mala" className="hover:text-gold-lite">Mala &amp; Pendants</Link></li>
            <li><Link href="/shop?c=sets" className="hover:text-gold-lite">Couple Sets</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-serif text-[18px] tracking-[0.03em] text-white">Help</h4>
          <ul className="grid gap-2.5">
            <li><Link href="/track" className="hover:text-gold-lite">Track your order</Link></li>
            <li><Link href="/about" className="hover:text-gold-lite">Our workshop</Link></li>
            <li><Link href="/help" className="hover:text-gold-lite">Delivery &amp; returns</Link></li>
            <li><Link href="/bulk" className="hover:text-gold-lite">Bulk &amp; wholesale</Link></li>
            <li><Link href="/devotional" className="hover:text-gold-lite">Devotional décor</Link></li>
            <li><Link href="/faq" className="hover:text-gold-lite">Questions, answered</Link></li>
            <li><Link href="/care" className="hover:text-gold-lite">Care &amp; sizing</Link></li>
            <li><Link href="/contact" className="hover:text-gold-lite">Contact us</Link></li>
          </ul>

          <h4 className="mb-4 mt-7 font-serif text-[18px] tracking-[0.03em] text-white">Policies</h4>
          <ul className="grid gap-2.5">
            <li><Link href="/shipping" className="hover:text-gold-lite">Shipping &amp; delivery</Link></li>
            <li><Link href="/refunds" className="hover:text-gold-lite">Returns &amp; refunds</Link></li>
            <li><Link href="/terms" className="hover:text-gold-lite">Terms &amp; conditions</Link></li>
            <li><Link href="/privacy" className="hover:text-gold-lite">Privacy policy</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-serif text-[18px] tracking-[0.03em] text-white">Contact</h4>
          <ul className="grid gap-2.5">
            <li><a href={`tel:${tel}`} className="hover:text-gold-lite">{settings.store_phone}</a></li>
            {/* Shown only once a real inbox exists. Printing an address that
                nobody reads is worse than printing none: the customer writes,
                it bounces, and they assume the shop is dead. */}
            {settings.store_email && (
              <li>
                <a href={`mailto:${settings.store_email}`} className="hover:text-gold-lite">
                  {settings.store_email}
                </a>
              </li>
            )}
            <li><Link href="/contact" className="hover:text-gold-lite">Contact us</Link></li>
            <li>Available on Amazon</li>
            <li>Mon–Sat · 10am – 7pm</li>
          </ul>
        </div>
      </div>

      <div className="shell mt-11 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-5 text-[14.5px]">
        <span>© {new Date().getFullYear()} Zabhri Creations · GSTIN pending</span>
        <span className="text-gold">Crafting beauty, spreading devotion</span>
      </div>
    </footer>
  );
}
