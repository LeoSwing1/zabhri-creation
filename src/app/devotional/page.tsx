import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings } from '@/lib/queries';
import EnquiryForm from '@/components/EnquiryForm';

// These pages quote the shipping threshold, the flat rate and the shop's own
// contact details, all of which live in store settings. Fully static they
// would keep showing whatever was true at build time — a policy page stating
// a shipping rate the shop no longer charges. Saving settings in admin
// revalidates them immediately; this is the safety net.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Devotional décor — wooden mandir, frames and puja pieces',
  description:
    'Wooden devotional pieces made by hand in our own workshop — mandir, frames and puja items, including made-to-order work. Retail and bulk across India.',
  alternates: { canonical: '/devotional' },
};

export default async function DevotionalPage() {
  const s = await getSettings();

  return (
    <>
      <section className="py-[56px]">
        <div className="shell max-w-[64ch]">
          <p className="eyebrow text-brand-mark">The other half of the workshop</p>
          <h1 className="mt-3 text-[clamp(32px,3.8vw,48px)] leading-[1.08]">
            Wood, worked by the same hands.
          </h1>
          <p className="mt-5 text-[18.5px] leading-relaxed text-ink-soft">
            Alongside the bracelets we make devotional pieces in wood — mandir for a corner of the
            house, framed work, and the small things a puja room collects over the years. Cut,
            sanded, painted and finished here, one at a time.
          </p>
        </div>
      </section>

      <section className="pb-[56px]">
        <div className="shell grid max-w-[1000px] gap-7 md:grid-cols-3">
          {[
            ['Made to the size you have', 'A mandir has to fit the wall or the shelf it is going on. Tell us the measurement and we work to it.'],
            ['Finished, not flat-packed', 'Painted and sealed before it leaves, so it arrives ready to place rather than ready to assemble.'],
            ['Single pieces or a batch', 'One for the house, or a run for a shop or a gifting order. Both come off the same bench.'],
          ].map(([h, b]) => (
            <div key={h} className="border-t border-night/15 pt-5">
              <h2 className="font-serif text-[21px] leading-snug">{h}</h2>
              <p className="mt-2.5 text-[15.5px] leading-relaxed text-ink-soft">{b}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="pb-[64px]">
        <div className="shell max-w-[64ch] border border-night/10 bg-white p-8 max-[620px]:p-6">
          <h2 className="font-serif text-[24px] leading-snug">
            The photographs are being shot now.
          </h2>
          <p className="mt-3 text-[16.5px] leading-relaxed text-ink-soft">
            This line is not on the shop yet — we would rather show you the real piece than a
            stand-in. Until it is listed, tell us what you are after and we will send photographs
            of what we have, with the rate.
          </p>
          <p className="mt-3 text-[16.5px] leading-relaxed text-ink-soft">
            Meanwhile, the{' '}
            <Link href="/shop" className="text-brand underline underline-offset-4">
              bracelets are all here
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="pb-[72px]">
        <div className="shell max-w-[64ch]">
          <EnquiryForm
            kind="bulk"
            whatsapp={s.whatsapp_number}
            heading="Ask about a devotional piece"
            intro="Size, where it is going, and how many. We reply the same working day."
          />
        </div>
      </section>
    </>
  );
}
