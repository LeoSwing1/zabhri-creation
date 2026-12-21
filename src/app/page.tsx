import Link from 'next/link';
import Image from 'next/image';
import Ornament from '@/components/icons/Ornament';
import ProductCard from '@/components/ProductCard';
import { getCategories, getFeatured, getSettings } from '@/lib/queries';
import { BRAND_IMAGES } from '@/lib/fallback';

const TRUST = [
  ['Hand-strung, not machine-made', 'Every bracelet is strung by hand in our own workshop, bead by bead, on strong elastic cord.'],
  ['Made by our own team', 'A team of women we trained ourselves. No middlemen, no reselling — the people who make it are the people we pay.'],
  ['Bulk is our bread and butter', 'We supply shops, gifting companies and event organisers. Rates drop sharply with quantity.'],
  ['Gift-ready packing', 'Each piece comes in a pouch, sealed. It can be handed over the moment it arrives.'],
];

export default async function HomePage() {
  const [featured, categories, settings] = await Promise.all([
    getFeatured(4),
    getCategories(),
    getSettings(),
  ]);

  const hero = featured[0]?.images?.[0] ?? BRAND_IMAGES.lifestyle[0];

  return (
    <>
      {/* ---------------- hero ---------------- */}
      <section className="relative overflow-hidden bg-night pb-[86px] pt-[72px] text-[#EDEFF6] max-[860px]:py-[52px] max-[860px]:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[40%] -right-[10%] left-[55%] h-[70%]"
          style={{ background: 'radial-gradient(ellipse at center, rgba(199,162,75,.18), transparent 62%)' }}
        />
        <div className="shell relative z-10 grid grid-cols-[1.05fr_.95fr] items-center gap-[58px] max-[860px]:grid-cols-1 max-[860px]:gap-[38px]">
          <div>
            <p className="mb-[22px] text-[12px] uppercase tracking-[0.2em] text-gold">
              Evil eye bracelet manufacturer
            </p>
            <h1 className="font-serif text-[clamp(38px,5.1vw,62px)] leading-[1.07] text-white">
              The bracelet you
              <br />
              reach for every day.
            </h1>
            <p className="my-[26px] mb-[34px] max-w-[46ch] text-[17.5px] text-[#C3C9DC]">
              Black and gold, royal blue, pearl, wood and steel — hand-strung one at a time in our
              own workshop. Worn for protection, bought for the way it looks.
            </p>
            <div className="flex flex-wrap gap-3.5">
              <Link href="/shop" className="btn btn-fill">Browse bracelets</Link>
              <Link href="/bulk" className="btn btn-line">Get bulk rates</Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-[30px] text-sm text-[#9EA7C2]">
              {[
                ['Handmade', 'every single piece'],
                ['Bulk', 'orders welcome'],
                ['Amazon', 'also listed there'],
              ].map(([big, small]) => (
                <div key={big}>
                  <span className="block font-serif text-[23px] tracking-[0.02em] text-gold-lite">{big}</span>
                  {small}
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-3 border border-gold/25" aria-hidden="true" />
            <Image
              src={hero}
              alt="Black and gold evil eye bracelet"
              width={900}
              height={900}
              priority
              sizes="(max-width: 860px) 90vw, 44vw"
              className="relative aspect-square w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* bead band */}
      <div aria-hidden="true" className="flex h-[34px] items-center overflow-hidden bg-night-deep">
        <svg viewBox="0 0 1200 24" preserveAspectRatio="none" className="h-[22px] w-full opacity-90">
          <path d="M0 12h1200" fill="none" stroke="#1E5FA8" strokeWidth="1.4" opacity="0.5" />
          {Array.from({ length: 24 }, (_, i) => (
            <circle key={i} cx={25 + i * 50} cy="12" r={i % 2 ? 3 : 4} fill={i % 2 ? '#C7A24B' : '#1E5FA8'} />
          ))}
        </svg>
      </div>

      {/* ---------------- categories ---------------- */}
      <section className="bg-marble pb-2.5 pt-[62px]">
        <div className="shell">
          <div className="mb-[34px]">
            <h2 className="text-[clamp(27px,3.1vw,38px)] leading-tight">Find your colour</h2>
            <p className="mt-2 max-w-[52ch] text-base text-ink-soft">
              Same hand-strung build, five different looks.
            </p>
          </div>
          <div className="grid grid-cols-5 gap-[18px] max-[1040px]:grid-cols-3 max-[620px]:grid-cols-2">
            {categories.map((c) => (
              <Link key={c.slug} href={`/shop?c=${c.slug}`} className="niche">
                <Ornament name={c.icon} className="mx-auto mb-3.5 h-[62px] w-[62px]" />
                <span className="block font-serif text-[17px] leading-tight text-gold-lite">{c.name_en}</span>
                <em className="mt-1 block font-deva text-[12.5px] not-italic text-[#9EA7C2]">{c.name_hi}</em>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- featured ---------------- */}
      <section className="pb-20 pt-[66px]">
        <div className="shell">
          <div className="mb-[34px] flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="text-[clamp(27px,3.1vw,38px)] leading-tight">Most ordered</h2>
              <p className="mt-2 max-w-[52ch] text-base text-ink-soft">
                The designs that move fastest, in retail and in bulk.
              </p>
            </div>
            <Link href="/shop" className="btn btn-dark">See everything</Link>
          </div>
          <div className="grid grid-cols-4 gap-x-[22px] gap-y-[26px] max-[1040px]:grid-cols-3 max-[620px]:grid-cols-2 max-[620px]:gap-x-3.5">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- the workshop ---------------- */}
      <section className="bg-night-deep py-[72px] text-[#E6E9F2]">
        <div className="shell grid grid-cols-[1fr_1fr] items-center gap-[54px] max-[860px]:grid-cols-1 max-[860px]:gap-[38px]">
          <div className="grid grid-cols-2 gap-3">
            {BRAND_IMAGES.workshop.map((src, i) => (
              <Image
                key={src}
                src={src}
                alt="Our team making bracelets by hand"
                width={700}
                height={700}
                sizes="(max-width: 860px) 45vw, 22vw"
                className={`aspect-[4/5] w-full object-cover ${i === 1 ? 'mt-8' : ''}`}
              />
            ))}
          </div>
          <div>
            <p className="mb-5 text-[12px] uppercase tracking-[0.2em] text-gold">Our workshop</p>
            <h2 className="text-[clamp(26px,3vw,36px)] leading-snug text-white">
              Made by women who were taught the craft here.
            </h2>
            <p className="mt-5 max-w-[48ch] text-[#AEB6CE]">
              We did not start with a factory. We started by teaching a handful of women to string
              beads properly — tension, spacing, knotting — and paying them for what they made.
              That group is now our production line, and the training has become a programme of its own.
            </p>
            <p className="mt-4 max-w-[48ch] text-[#AEB6CE]">
              It is slower than machine assembly and we are fine with that. It is also why we can take
              a custom colourway and have samples ready in a few days.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link href="/about" className="btn btn-line">Read the full story</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- bulk ---------------- */}
      <section className="bg-marble py-[66px]">
        <div className="shell grid grid-cols-[1.1fr_.9fr] items-center gap-12 max-[860px]:grid-cols-1 max-[860px]:gap-8">
          <div>
            <h2 className="text-[clamp(26px,3vw,36px)] leading-snug">
              Buying for a shop, a wedding or a corporate gift?
            </h2>
            <p className="mt-4 max-w-[54ch] text-ink-soft">
              Bulk is most of what we do. We supply retailers, gifting companies, temples and event
              organisers across India, and we can match a colour or build a design to order. Tell us
              roughly how many you need and we&apos;ll send rates the same working day.
            </p>
            <Link href="/bulk" className="btn btn-fill mt-7">Get bulk rates</Link>
          </div>
          <div className="grid gap-px border border-gold/30 bg-gold/30">
            {[
              ['50 – 200 pieces', 'Shops and small gifting orders'],
              ['200 – 1,000', 'Wedding favours and events'],
              ['1,000 +', 'Distributors and corporate gifting'],
            ].map(([qty, who]) => (
              <div key={qty} className="flex items-baseline justify-between gap-4 bg-marble px-6 py-5">
                <span className="font-serif text-[20px]">{qty}</span>
                <span className="text-right text-[14px] text-ink-soft">{who}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- trust ---------------- */}
      <section className="bg-paper py-[60px]">
        <div className="shell grid grid-cols-4 gap-px border border-marble-lo bg-marble-lo max-[860px]:grid-cols-2">
          {TRUST.map(([h, p]) => (
            <div key={h} className="bg-paper px-[22px] py-[26px]">
              <h3 className="mb-[7px] text-lg leading-snug">{h}</h3>
              <p className="m-0 text-[14.5px] leading-normal text-ink-soft">{p}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
