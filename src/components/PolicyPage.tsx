import type { ReactNode } from 'react';

/**
 * Shared frame for the four policy pages Razorpay requires before it will
 * activate a live account. Same measure and rhythm as the rest of the site, so
 * they read as part of the shop rather than pasted boilerplate.
 */
export default function PolicyPage({
  title,
  intro,
  updated,
  children,
}: {
  title: string;
  intro?: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <section className="py-[52px]">
      <div className="shell max-w-[70ch]">
        <h1 className="text-[clamp(27px,3.1vw,38px)] leading-tight">{title}</h1>
        {intro && <p className="mt-3 text-base text-ink-soft">{intro}</p>}
        <p className="mt-2 text-[13px] text-ink-soft/70">Last updated {updated}</p>

        <div className="zc-prose mt-10">{children}</div>
      </div>
    </section>
  );
}
