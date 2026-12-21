import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Delivery, returns and care',
  description:
    'How long delivery takes, what sizes fit, how to look after a beaded bracelet, and how bulk orders work at Zabhri Creations.',
  alternates: { canonical: '/help' },
};

const FAQ: [string, string, string?][] = [
  ['What size do these bracelets fit?',
   'They are strung on strong elastic cord, so one size fits most adult wrists — roughly 6.5 to 8 inches. If you need a specific size, or smaller ones for children, tell us at checkout and we will string it to measure at no extra cost.'],
  ['How long does delivery take?',
   'Ready stock ships in one working day and reaches most of India in three to five days. Custom colourways and bulk orders take longer — we will give you a date when we confirm.'],
  ['What payment methods do you take?',
   'UPI, cards, net banking and wallets through Razorpay, and cash on delivery up to ₹5,000. Bulk orders are normally part advance, balance before dispatch.'],
  ['Can I return it?',
   'Yes, within seven days if it is unworn and in its pouch. If something arrives broken, send us a photo on WhatsApp and we will replace it — we pay the return courier. Custom-made and personalised pieces cannot be returned.'],
  ['Will the colour fade or the cord snap?',
   'The beads are glass and keep their colour. What wears out is the cord, and it lasts longest if you slide the bracelet on rather than stretching it over a closed fist, and keep it away from perfume, sanitiser and water.'],
  ['Do you take bulk or wholesale orders?',
   'Yes — it is most of our work. Shops, gifting companies, wedding planners and temples. Rates drop sharply from fifty pieces upwards and we can match a colour or build a design to order.', 'bulk'],
  ['Are you on Amazon?',
   'Yes, some designs are listed there. Ordering here is usually cheaper, and it is the only way to get a custom colourway or a bulk rate.'],
];

export default function HelpPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  return (
    <section className="bg-paper pb-[86px] pt-[60px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="shell max-w-[860px]">
        <h1 className="mb-8 text-[clamp(27px,3.1vw,38px)]">Questions people ask</h1>
        {FAQ.map(([q, a, id], i) => (
          <details key={q} id={id} open={i === 0} className="border-b border-marble-lo py-1">
            <summary className="relative cursor-pointer list-none py-[18px] pr-9 font-serif text-[19.5px] leading-snug marker:content-none">
              {q}
              <span aria-hidden="true" className="absolute right-1 top-1/2 -translate-y-1/2 font-sans text-[26px] leading-none text-kesari">
                +
              </span>
            </summary>
            <p className="mb-5 max-w-[66ch] text-ink-soft">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
