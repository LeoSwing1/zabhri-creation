import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BRAND_IMAGES } from '@/lib/fallback';

export const metadata: Metadata = {
  title: 'Our workshop — made by hand, by women we trained',
  description:
    'Zabhri Creations began by teaching a few women to string beads properly. That group is now our production line, and the training has become a programme of its own.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <>
      <section className="bg-night py-[70px] text-[#EDEFF6] max-[860px]:py-12">
        <div className="shell max-w-[720px]">
          <p className="mb-5 text-[12.5px] uppercase tracking-[0.2em] text-gold">Our workshop</p>
          <h1 className="font-serif text-[clamp(30px,3.8vw,46px)] leading-[1.12] text-white">
            We did not start with a factory.
          </h1>
          <p className="mt-6 text-[17.5px] text-[#C3C9DC]">
            We started with a table, a box of beads, and a few women who wanted work they could do
            well. Everything else grew from there.
          </p>
        </div>
      </section>

      <section className="bg-paper py-[70px]">
        <div className="shell grid grid-cols-[1fr_1fr] items-start gap-14 max-[860px]:grid-cols-1 max-[860px]:gap-9">
          <div>
            <h2 className="text-[clamp(24px,2.8vw,32px)] leading-snug">How a bracelet gets made</h2>
            <p className="mt-4 text-ink-soft">
              Beads are sorted by hand first — colour, size, and any that are chipped go back. The
              cord is cut longer than it needs to be, because a bracelet strung under tension sits
              badly and loosens within weeks.
            </p>
            <p className="mt-4 text-ink-soft">
              Then it is strung bead by bead, the eye placed where it will sit on the top of the
              wrist rather than wherever the pattern happens to land. The knot is pulled, glued,
              and hidden inside the bead next to it. That last step is the one that takes practice,
              and it is the difference between a bracelet that lasts a year and one that does not.
            </p>

            <h2 className="mt-12 text-[clamp(24px,2.8vw,32px)] leading-snug">
              Teaching turned into the business
            </h2>
            <p className="mt-4 text-ink-soft">
              The training was meant to be a one-off. It worked well enough that we kept running it —
              women come in, learn the craft over a few weeks, and leave able to earn from it,
              whether with us or on their own. Some have started their own small lines.
            </p>
            <p className="mt-4 text-ink-soft">
              It means our production is slower than a machine line. It also means we can take an
              unusual colourway, hand it to someone who has strung ten thousand bracelets, and have
              a sample back in a few days.
            </p>

            <div className="mt-10 flex flex-wrap gap-3.5">
              <Link href="/shop" className="btn btn-dark">See what we make</Link>
              <Link href="/bulk" className="btn border border-ink/25">Bulk and wholesale</Link>
            </div>
          </div>

          <div className="grid gap-4">
            {BRAND_IMAGES.workshop.map((src) => (
              <Image
                key={src}
                src={src}
                alt="Our team at work"
                width={1000}
                height={700}
                sizes="(max-width: 860px) 90vw, 44vw"
                className="w-full object-cover"
              />
            ))}
            <div className="grid grid-cols-2 gap-4">
              {BRAND_IMAGES.lifestyle.slice(0, 2).map((src) => (
                <Image
                  key={src}
                  src={src}
                  alt="Bracelets being worn"
                  width={600}
                  height={600}
                  sizes="(max-width: 860px) 45vw, 22vw"
                  className="aspect-square w-full object-cover"
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
