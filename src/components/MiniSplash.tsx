import Image from 'next/image';

/**
 * The small sibling of the opening splash: the mark, a breath of gold, and a
 * line of light underneath. Used wherever the site is fetching a page —
 * route changes and Suspense boundaries both — so a slow page never looks
 * like a dead click.
 *
 * Pure markup, no state, so it works as a server component inside loading.tsx.
 */
export default function MiniSplash({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="zc-mini" role="status" aria-live="polite">
      <span className="zc-mini__glow" aria-hidden="true" />
      <Image
        src="/brand/splash-mark.png"
        alt=""
        width={362}
        height={348}
        priority
        className="zc-mini__mark"
      />
      <span className="zc-mini__rail" aria-hidden="true">
        <span className="zc-mini__run" />
      </span>
      <span className="sr-only">{label}</span>
    </div>
  );
}
