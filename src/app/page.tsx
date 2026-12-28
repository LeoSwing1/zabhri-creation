import Link from 'next/link';
import Image from 'next/image';
import Ornament from '@/components/icons/Ornament';
import ProductCard from '@/components/ProductCard';
import PixelButterfly from '@/components/PixelButterfly';
import { getCategories, getFeatured, getProducts, getSettings } from '@/lib/queries';
import { BRAND_IMAGES } from '@/lib/fallback';

// the homepage shows the free-shipping threshold from settings
export const revalidate = 300;

const TRUST = [
  ['Made by hand, not by machine', 'Every piece is finished by hand in our own workshop — beads strung one at a time, wood worked and painted the same way.'],
  ['Made by our own team', 'A team of women we trained ourselves. No middlemen, no reselling — the people who make it are the people we pay.'],
  ['Bulk is our bread and butter', 'We supply shops, gifting companies and event organisers. Rates drop sharply with quantity.'],
  ['Gift-ready packing', 'Each piece comes in a pouch, sealed. It can be handed over the moment it arrives.'],
];

export default async function HomePage() {
  const [featured, allCategories, products, settings] = await Promise.all([
    getFeatured(4),
    getCategories(),
    getProducts(),
    getSettings(),
  ]);

  // A tile for a category with nothing in it is a dead end. The décor line is
  // ready in the data and appears here on its own the day its photos land.
  const stocked = new Set(
    products.map((p) => allCategories.find((c) => c.id === p.category_id)?.slug)
  );
  const categories = allCategories.filter((c) => stocked.has(c.slug));

  const hero = featured[0]?.images?.[0] ?? BRAND_IMAGES.lifestyle[0];

  return (
    <>
      {/* ---------------- hero ---------------- */}
      <section className="relative overflow-hidden bg-paper pb-[110px] pt-[86px] max-[860px]:pb-16 max-[860px]:pt-12">
        {/* Replaces the flat watermark that used to sit here: the same mark,
            but gathering out of drifting pixels and scattering again. Texture
            behind the words, not something to look at. */}
        {/* Replaces the flat watermark that used to sit here. There is no gap in
            this hero wide enough for a legible butterfly, so it stays what the
            watermark was — texture behind the words — and earns its place
            through movement rather than contrast. Texture that makes a headline
            harder to read has stopped being texture. */}
        <PixelButterfly
          className="opacity-[0.38] max-[860px]:opacity-[0.22]"
          cx={0.31}
          cy={0.5}
          scale={0.78}
        />

        <div className="shell relative z-10 grid grid-cols-[1fr_1.05fr] items-center gap-[70px] max-[860px]:grid-cols-1 max-[860px]:gap-10">
          <div>
            <p className="eyebrow text-brand-mark">Made by hand · bracelets &amp; devotional décor</p>
            <div className="mt-5 h-px w-14 bg-night/25" />

            <h1 className="mt-7 font-serif text-[clamp(40px,5.4vw,68px)] leading-[1.04]">
              Made by hand,
              <br />
              one piece
              <br />
              at a time.
            </h1>

            <p className="mt-7 max-w-[42ch] text-[18px] leading-relaxed text-ink-soft">
              Evil eye bracelets strung bead by bead, and wooden devotional pieces worked and
              painted the same way — all of it out of our own workshop, by a team of women.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-7">
              <Link href="/shop" className="btn btn-fill">Browse the collection</Link>
              <Link
                href="/bulk"
                className="border-b border-night/30 pb-1 text-[14px] font-semibold uppercase tracking-[0.14em] transition-colors hover:border-rani hover:text-rani"
              >
                Bulk rates
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -right-5 -top-5 hidden h-28 w-28 border-r border-t border-night/20 min-[861px]:block" />
            <div className="absolute -bottom-5 -left-5 hidden h-28 w-28 border-b border-l border-night/20 min-[861px]:block" />
            <Image
              src={hero}
              alt="Black and gold evil eye bracelet"
              width={1000}
              height={1000}
              priority
              sizes="(max-width: 860px) 90vw, 46vw"
              className="relative aspect-square w-full bg-white object-cover"
            />
          </div>
        </div>

        <div className="shell relative z-10 mt-[70px] grid grid-cols-3 border-t border-night/12 pt-8 max-[620px]:grid-cols-1 max-[620px]:gap-6">
          {[
            ['Handmade', 'Every single piece, by hand'],
            ['Bulk welcome', 'From fifty pieces upward'],
            ['Across India', 'Delivered in three to five days'],
          ].map(([big, small]) => (
            <div key={big} className="pr-8">
              <p className="font-serif text-[21px]">{big}</p>
              <p className="mt-1 text-[15px] text-ink-soft">{small}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- categories ---------------- */}
      <section className="bg-marble py-[92px] max-[860px]:py-14">
        <div className="shell">
          <div className="mb-11">
            <p className="eyebrow text-rani">The collection</p>
            <h2 className="mt-4 text-[clamp(28px,3.3vw,40px)]">Find your colour</h2>
            <p className="mt-3 max-w-[48ch] text-ink-soft">
              The same workshop, the same hands, a different look each time.
            </p>
          </div>
          <div className="grid grid-cols-5 gap-[18px] max-[1040px]:grid-cols-3 max-[620px]:grid-cols-2">
            {categories.map((c) => (
              <Link key={c.slug} href={`/shop?c=${c.slug}`} className="niche">
                <Ornament name={c.icon} className="mx-auto mb-3.5 h-[62px] w-[62px]" />
                <span className="block font-serif text-[18px] leading-tight text-gold-lite">{c.name_en}</span>
                <em className="mt-1 block font-deva text-[13px] not-italic text-[#9EA7C2]">{c.name_hi}</em>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- featured ---------------- */}
      <section className="py-[96px] max-[860px]:py-14">
        <div className="shell">
          <div className="mb-11 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-rani">Most ordered</p>
              <h2 className="mt-4 text-[clamp(28px,3.3vw,40px)]">What people keep buying</h2>
            </div>
            <Link href="/shop" className="btn btn-ghost">See everything</Link>
          </div>
          <div className="grid grid-cols-4 gap-x-8 gap-y-14 max-[1040px]:grid-cols-3 max-[620px]:grid-cols-2 max-[620px]:gap-x-5 max-[620px]:gap-y-10">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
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
            <p className="mb-5 text-[12.5px] uppercase tracking-[0.2em] text-gold">Our workshop</p>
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
                <span className="text-right text-[15px] text-ink-soft">{who}</span>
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
              <p className="m-0 text-[15.5px] leading-normal text-ink-soft">{p}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
