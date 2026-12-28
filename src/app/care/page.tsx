import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Care & sizing',
  description:
    'How to measure your wrist, how to put a stretch bracelet on without damaging the cord, and how to keep a gold finish looking new.',
  alternates: { canonical: '/care' },
};

export default function CarePage() {
  return (
    <section className="py-[52px]">
      <div className="shell max-w-[68ch]">
        <p className="eyebrow text-brand-mark">Looking after it</p>
        <h1 className="mt-3 text-[clamp(30px,3.4vw,42px)] leading-tight">Care &amp; sizing.</h1>
        <p className="mt-4 text-[18px] leading-relaxed text-ink-soft">
          A hand-strung bracelet will last years. Most of the ones that do not are lost to the same
          three things, and all three are easy to avoid.
        </p>

        <div className="zc-prose mt-12">
          <h2>Putting it on</h2>
          <p>
            <strong>Roll it on, do not pull it on.</strong> Bunch the bracelet, slip it over the
            knuckles and roll it up the hand. Stretching the cord wide every time is what eventually
            breaks it — this is the single biggest thing you can do to make it last.
          </p>

          <h2>Measuring your wrist</h2>
          <p>
            Wrap a strip of paper around your wrist where the bracelet will sit, mark where it
            overlaps, and measure the strip against a ruler. Add about half an inch for comfort.
          </p>
          <ul>
            <li>Under 6 inches — tell us and we will string one to measure</li>
            <li>6 to 7.5 inches — free size fits</li>
            <li>Over 7.5 inches — tell us and we will string one to measure</li>
          </ul>
          <p>Made-to-measure costs no more than the listed piece.</p>

          <h2>Keeping the gold finish</h2>
          <p>
            The spacers are gold-finish, not solid gold. Three habits keep them bright:
          </p>
          <ul>
            <li><strong>Last on, first off.</strong> Put the bracelet on after perfume, lotion and hairspray, and take it off before anything else.</li>
            <li><strong>Keep it out of water.</strong> Take it off before a shower, the pool or the sea. Chlorine and salt are the quickest way to dull a finish.</li>
            <li><strong>Wipe it, do not wash it.</strong> A dry soft cloth after wearing is enough. No soap, no jewellery dip, no toothpaste.</li>
          </ul>

          <h2>Storing it</h2>
          <p>
            Keep it in the pouch it came in, laid flat rather than hung — hanging keeps the cord
            under tension. Away from direct sun, and not loose in a drawer with harder jewellery
            that can scratch the beads.
          </p>

          <h2>If something does go wrong</h2>
          <p>
            A cord that snaps can usually be restrung. Send us a photo on the{' '}
            <Link href="/contact">contact page</Link> and we will tell you whether it is worth
            posting back to us.
          </p>
        </div>
      </div>
    </section>
  );
}
