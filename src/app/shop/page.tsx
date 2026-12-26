import { Suspense } from 'react';
import type { Metadata } from 'next';
import ShopBrowser from '@/components/ShopBrowser';
import CardSkeleton from '@/components/CardSkeleton';
import { getCategories, getProducts } from '@/lib/queries';

export const metadata: Metadata = {
  title: 'All bracelets',
  description:
    'Every evil eye bracelet we make — black and gold, royal blue, pearl, steel, wood, mala and couple sets. Hand-strung, retail and bulk.',
  alternates: { canonical: '/shop' },
};

export default async function ShopPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <section className="pb-20 pt-[52px]">
      <div className="shell">
        <div className="mb-[34px]">
          <h1 className="text-[clamp(27px,3.1vw,38px)] leading-tight">Every bracelet we make</h1>
          <p className="mt-2 max-w-[52ch] text-base text-ink-soft">
            All hand-strung on stretch cord, in our own workshop. Retail prices below;
            for wholesale rates send a bulk enquiry and we&apos;ll reply the same working day.
          </p>
        </div>
        <Suspense fallback={<CardSkeleton />}>
          <ShopBrowser products={products} categories={categories} />
        </Suspense>
      </div>
    </section>
  );
}
