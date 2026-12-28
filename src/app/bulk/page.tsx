import type { Metadata } from 'next';
import EnquiryForm from '@/components/EnquiryForm';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import { getSettings } from '@/lib/queries';

// These pages quote the shipping threshold, the flat rate and the shop's own
// contact details, all of which live in store settings. Fully static they
// would keep showing whatever was true at build time — a policy page stating
// a shipping rate the shop no longer charges. Saving settings in admin
// revalidates them immediately; this is the safety net.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Bulk and wholesale — bracelets and devotional décor',
  description:
    'Wholesale evil eye bracelets and wooden devotional décor for shops, gifting companies, weddings and events. Custom colourways, samples in a few days, rates the same working day.',
  alternates: { canonical: '/bulk' },
};

const TIERS = [
  ['50 – 200 pieces', 'Shops, salons and small gifting orders. Mixed designs are fine at this size.'],
  ['200 – 1,000 pieces', 'Wedding favours, temple distributions and company events. One or two designs works best.'],
  ['1,000 pieces and above', 'Distributors and corporate gifting. We will quote per design and hold stock for staggered delivery.'],
];

const FAQ = [
  ['Can you match a specific colour?', 'Usually yes. Send a photo or a shade reference and we will string a sample. Samples take about three to five days.'],
  ['Do you add our logo or card?', 'We can include a printed card or a branded pouch with the order. Tell us at the enquiry stage so it is costed in.'],
  ['What about GST and invoicing?', 'Every bulk order goes out with a proper tax invoice.'],
  ['How is bulk shipped?', 'By surface courier for large orders, air for urgent ones. Freight is quoted separately so you can see what it costs.'],
];

export default async function BulkPage() {
  const settings = await getSettings();

  return (
    <>
      <FloatingWhatsApp number={settings.whatsapp_number} />
      <section className="bg-night py-[64px] text-[#EDEFF6] max-[860px]:py-11">
        <div className="shell max-w-[720px]">
          <p className="mb-5 text-[12.5px] uppercase tracking-[0.2em] text-gold">Bulk &amp; wholesale</p>
          <h1 className="font-serif text-[clamp(30px,3.8vw,46px)] leading-[1.12] text-white">
            Most of what we make leaves in boxes, not envelopes.
          </h1>
          <p className="mt-6 text-[17.5px] text-[#C3C9DC]">
            We supply shops, gifting companies, wedding planners and temples across India. Tell us
            roughly how many you need and we will send rates the same working day.
          </p>
        </div>
      </section>

      <section className="bg-paper py-[62px]">
        <div className="shell grid grid-cols-[1fr_1fr] items-start gap-12 max-[1040px]:grid-cols-1">
          <div>
            <h2 className="text-[clamp(23px,2.6vw,30px)]">Where rates change</h2>
            <div className="mt-6 grid gap-px border border-marble-lo bg-marble-lo">
              {TIERS.map(([qty, who]) => (
                <div key={qty} className="bg-paper px-6 py-5">
                  <h3 className="font-serif text-[20px]">{qty}</h3>
                  <p className="mt-1.5 text-[15.5px] text-ink-soft">{who}</p>
                </div>
              ))}
            </div>

            <h2 className="mt-12 text-[clamp(23px,2.6vw,30px)]">Common questions</h2>
            <div className="mt-5">
              {FAQ.map(([q, a], i) => (
                <details key={q} open={i === 0} className="border-b border-marble-lo py-1">
                  <summary className="relative cursor-pointer list-none py-4 pr-9 font-serif text-[19px] leading-snug marker:content-none">
                    {q}
                    <span aria-hidden="true" className="absolute right-1 top-1/2 -translate-y-1/2 font-sans text-[24px] leading-none text-kesari">+</span>
                  </summary>
                  <p className="mb-4 max-w-[60ch] text-[16px] text-ink-soft">{a}</p>
                </details>
              ))}
            </div>
          </div>

          <div id="enquire" className="scroll-mt-28">
            <EnquiryForm
              kind="bulk"
              whatsapp={settings.whatsapp_number}
              heading="Ask for bulk rates"
              intro="Roughly how many, and which designs? We'll come back with per-piece rates and lead time."
            />
          </div>
        </div>
      </section>
    </>
  );
}
