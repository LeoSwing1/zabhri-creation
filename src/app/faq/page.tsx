import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings } from '@/lib/queries';
import { rupee } from '@/lib/format';
import { absolute } from '@/lib/site';

// These pages quote the shipping threshold, the flat rate and the shop's own
// contact details, all of which live in store settings. Fully static they
// would keep showing whatever was true at build time — a policy page stating
// a shipping rate the shop no longer charges. Saving settings in admin
// revalidates them immediately; this is the safety net.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Questions, answered',
  description:
    'Sizing, delivery, returns, bulk rates, custom colours and care — the questions we are asked most about Zabhri Creations bracelets.',
  alternates: { canonical: '/faq' },
};

export default async function FaqPage() {
  const s = await getSettings();

  const faqs: [string, string][] = [
    ['What size will fit me?',
     'Nearly everything we make is free size on a strong elastic cord, which suits most adult wrists — roughly 6 to 7.5 inches. There is no clasp; it stretches on. If a wrist is smaller or larger than that, say so when you order and we will string one to measure at no extra cost.'],
    ['How do I measure my wrist?',
     'Wrap a strip of paper around the wrist where you would wear the bracelet, mark where it meets, and measure the strip against a ruler. Add about half an inch for a comfortable fit.'],
    ['How long will delivery take?',
     'Orders leave us in 1 to 3 working days. After that it is usually 2 to 4 working days across Delhi NCR and north India, 4 to 7 for the rest of the country, and up to 10 for remote pin codes and the north-east.'],
    ['What does shipping cost?',
     `Free over ${rupee(s.free_ship_above)}. Below that it is a flat ${rupee(s.ship_flat)}, shown at checkout before you pay.`],
    ['Can I return it?',
     'Yes, within 7 days of delivery, unworn and in its original packing. If it arrived damaged or we sent the wrong thing, tell us within 48 hours with a photo and we cover the return and replace it.'],
    ['Is it really handmade?',
     'Every piece is strung by hand in our own workshop by a team of women. That is also why bead size and colour vary a little from piece to piece and from the photographs — it is the nature of the work, not a fault.'],
    ['Will the beads or the gold finish come off?',
     'The spacers are gold-finish, not solid gold. Kept away from perfume, water and harsh soap they hold their colour for a long time. There is more on this on the care page.'],
    ['Do you take bulk or wholesale orders?',
     'Yes, and a good part of what we make goes out that way — shops, gifting companies, weddings and events. Send your quantities and we come back with rates the same working day.'],
    ['Can I get a custom colour or a custom size?',
     'For bulk orders, yes — tell us the colourway and we will send a sample before the run. For single pieces we can usually match a size; colours depend on what is on the bench.'],
    ['How do I pay?',
     'UPI, card or net banking through Razorpay. Payment goes straight to the business account; we never see your card or UPI details.'],
    ['Where is my order?',
     'You get a tracking link by email the moment the parcel leaves us. You can also look it up on the tracking page with your order number and phone number.'],
  ];

  // Marked up for search engines as well as read by people — this is the kind
  // of page that answers a query directly in the results.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: absolute('/faq'),
    mainEntity: faqs.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  return (
    <section className="py-[52px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="shell max-w-[68ch]">
        <p className="eyebrow text-brand-mark">Before you ask</p>
        <h1 className="mt-3 text-[clamp(30px,3.4vw,42px)] leading-tight">Questions, answered.</h1>
        <p className="mt-4 text-[18px] leading-relaxed text-ink-soft">
          If yours is not here,{' '}
          <Link href="/contact" className="text-brand underline underline-offset-4">
            ask us
          </Link>{' '}
          — someone from the workshop will reply.
        </p>

        <dl className="mt-12">
          {faqs.map(([q, a]) => (
            <div key={q} className="border-t border-night/12 py-7">
              <dt className="font-serif text-[22px] leading-snug">{q}</dt>
              <dd className="m-0 mt-3 text-[16.5px] leading-relaxed text-ink-soft">{a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
