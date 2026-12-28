'use client';

import Link from 'next/link';
import { useEffect } from 'react';

/**
 * Shown when a page throws. Without this the customer gets Next's own grey
 * error screen, which looks like the shop itself is gone.
 *
 * The real message is never printed: it can carry internals, and it would not
 * mean anything to someone trying to buy a bracelet. It goes to the console
 * instead, where it is useful.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="grid min-h-[60vh] place-items-center px-6 py-24">
      <div className="max-w-[46ch] text-center">
        <p className="eyebrow text-ink-soft">Something went wrong</p>
        <h1 className="mt-3 text-[clamp(26px,3vw,34px)] leading-tight">
          That page did not load.
        </h1>
        <p className="mt-3 text-base text-ink-soft">
          It is our side, not yours. Try again — and if it keeps happening, send us a message and
          we will sort it out.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-fill">
            Try again
          </button>
          <Link href="/shop" className="btn btn-dark">
            Back to the shop
          </Link>
        </div>

        {error.digest && (
          <p className="mt-7 text-[12.5px] tracking-[0.04em] text-ink-soft/60">
            Reference {error.digest}
          </p>
        )}
      </div>
    </section>
  );
}
