import Image from 'next/image';

/**
 * The small sibling of the opening splash: the butterfly, flying.
 *
 * It is built from the same two wing halves as the opening animation, folded
 * about the body line, so the mark actually flaps rather than pulsing in
 * place. Used wherever the site is fetching a page — route changes and
 * Suspense boundaries both — so a slow page never looks like a dead click.
 *
 * Pure markup, no state, so it works as a server component inside loading.tsx.
 */
export default function MiniSplash({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="zc-mini" role="status" aria-live="polite">
      <span className="zc-mini__glow" aria-hidden="true" />

      <span className="zc-fly" aria-hidden="true">
        <span className="zc-fly__wings">
          <Image
            src="/brand/splash-wing-l.png"
            alt=""
            width={181}
            height={348}
            priority
            className="zc-fly__wing zc-fly__wing--l"
          />
          <Image
            src="/brand/splash-wing-r.png"
            alt=""
            width={181}
            height={348}
            priority
            className="zc-fly__wing zc-fly__wing--r"
          />
        </span>
        <span className="zc-fly__shadow" />
      </span>

      <span className="zc-mini__rail" aria-hidden="true">
        <span className="zc-mini__run" />
      </span>
      <span className="sr-only">{label}</span>
    </div>
  );
}
