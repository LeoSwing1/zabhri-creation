import Link from 'next/link';
import Ornament from '@/components/icons/Ornament';

export default function NotFound() {
  return (
    <section className="bg-paper py-28">
      <div className="shell max-w-[560px] text-center">
        <Ornament name="i-eye" className="mx-auto mb-6 h-20 w-20 opacity-60" />
        <h1 className="text-[clamp(26px,3vw,36px)]">We couldn&apos;t find that page</h1>
        <p className="mx-auto mt-3 max-w-[40ch] text-ink-soft">
          The item may have been removed, or the link may be out of date.
        </p>
        <Link href="/shop" className="btn btn-dark mt-7">Browse bracelets</Link>
      </div>
    </section>
  );
}
