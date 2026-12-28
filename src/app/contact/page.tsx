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
  title: 'Contact us',
  description: 'Reach Zabhri Creations — phone, WhatsApp for bulk, and where the workshop is.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const s = await getSettings();
  const tel = s.store_phone.replace(/\s/g, '');

  return (
    <>
      <section className="py-[52px]">
        <div className="shell max-w-[62ch]">
          <p className="eyebrow text-brand-mark">Talk to us</p>
          <h1 className="mt-3 text-[clamp(30px,3.4vw,42px)] leading-tight">
            There is a person at the other end.
          </h1>
          <p className="mt-4 text-[18px] leading-relaxed text-ink-soft">
            Not a ticket queue. Call or message and you will reach the workshop — usually the same
            people who strung the bracelet.
          </p>
        </div>
      </section>

      <section className="pb-[52px]">
        <div className="shell grid max-w-[1000px] gap-7 md:grid-cols-3">
          {[
            {
              head: 'Phone & WhatsApp',
              lines: [s.store_phone],
              href: `tel:${tel}`,
              note: 'Monday to Saturday, 10am – 7pm. Sunday we are at the bench, not the phone.',
            },
            {
              head: 'Orders already placed',
              lines: ['Track with your order number'],
              href: '/track',
              note: 'Order number and the phone number you ordered with is all it takes.',
            },
            ...(s.store_email
              ? [{
                  head: 'Email',
                  lines: [s.store_email],
                  href: `mailto:${s.store_email}`,
                  note: 'For anything that needs a record — invoices, bulk quotes, returns.',
                }]
              : []),
            {
              head: 'Bulk & wholesale',
              lines: ['Send your quantities'],
              href: '/bulk',
              note: 'Rates the same working day. Samples in a few days.',
            },
          ].map((c) => (
            <div key={c.head} className="border border-night/10 bg-white p-7">
              <h2 className="font-serif text-[21px] leading-snug">{c.head}</h2>
              <Link
                href={c.href}
                className="mt-3 block font-serif text-[20px] text-brand underline underline-offset-4"
              >
                {c.lines[0]}
              </Link>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{c.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="pb-[64px]">
        <div className="shell max-w-[62ch]">
          <EnquiryForm
            kind="product"
            whatsapp={s.whatsapp_number}
            heading="Or write it down here"
            intro="Tell us what you need and we will come back the same working day."
          />
        </div>
      </section>
    </>
  );
}
