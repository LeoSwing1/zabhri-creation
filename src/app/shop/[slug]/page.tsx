import type { Metadata } from 'next';
import { absolute } from '@/lib/site';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import Ornament from '@/components/icons/Ornament';
import ProductBuy from '@/components/ProductBuy';
import ProductCard from '@/components/ProductCard';
import ProductViewer from '@/components/ProductViewer';
import EnquiryForm from '@/components/EnquiryForm';
import { getProduct, getProducts, getSettings } from '@/lib/queries';
import { rupee, hasPrice } from '@/lib/format';

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  // Called here rather than only in the page body: by the time the body runs,
  // the response has started streaming and the status is already 200. A page
  // that says "not found" while returning 200 is a soft 404, and search
  // engines index it as a real page.
  if (!p) notFound();
  return {
    title: hasPrice(p) ? `${p.name_en} — ${rupee(p.price!)}` : p.name_en,
    description: p.blurb,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: {
      title: p.name_en,
      description: p.blurb,
      ...(p.images?.[0] ? { images: [p.images[0]] } : {}),
    },
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const [product, all, settings] = await Promise.all([getProduct(slug), getProducts(), getSettings()]);
  if (!product) notFound();

  const sellable = hasPrice(product);
  const anyStock = (product.product_variants ?? []).some((v) => !v.track_stock || v.stock > 0);
  const related = all.filter((p) => p.id !== product.id && p.category_id === product.category_id).slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name_en,
    alternateName: product.name_hi,
    description: product.description || product.blurb,
    material: product.metal ?? undefined,
    // crawlers resolve these on their own servers, so they have to be absolute
    image: product.images?.length ? product.images.map(absolute) : undefined,
    sku: product.slug,
    url: absolute(`/shop/${product.slug}`),
    brand: { '@type': 'Brand', name: 'Zabhri Creations' },
    ...(sellable
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: product.price,
            // Telling Google a sold-out piece is in stock earns a click that
            // ends in disappointment, and a penalty for the listing.
            availability: anyStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            url: absolute(`/shop/${product.slug}`),
            seller: { '@type': 'Organization', name: 'Zabhri Creations' },
          },
        }
      : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="pb-[70px] pt-10">
        <div className="shell">
          <nav aria-label="Breadcrumb" className="mb-7 text-sm text-ink-soft">
            <Link href="/" className="hover:text-ink">Home</Link>
            <span className="px-2">·</span>
            <Link href="/shop" className="hover:text-ink">Shop</Link>
            {product.categories && (
              <>
                <span className="px-2">·</span>
                <Link href={`/shop?c=${product.categories.slug}`} className="hover:text-ink">
                  {product.categories.name_en}
                </Link>
              </>
            )}
          </nav>

          <div className="grid grid-cols-[1fr_1fr] items-start gap-[54px] max-[860px]:grid-cols-1 max-[860px]:gap-9">
            {product.images?.length ? (
              <ProductViewer images={product.images} alt={product.name_en} tag={product.tag} />
            ) : (
              <div className="stage rounded-sm p-10">
                <Ornament name={product.icon} className="relative h-[260px] w-[260px]" />
              </div>
            )}

            <div>
              <h1 className="font-serif text-[clamp(28px,3.4vw,40px)] leading-tight">{product.name_en}</h1>
              <p className="mt-2 font-deva text-[18px] text-mor">{product.name_hi}</p>
              {product.metal && (
                <p className="mt-3 inline-block border border-ink/20 px-3 py-1.5 text-[13px] tracking-[0.04em] text-ink-soft">
                  {product.metal}
                </p>
              )}

              <p className="mt-6 max-w-[58ch] text-ink-soft">{product.description || product.blurb}</p>

              <ProductBuy product={product} />

              <dl className="mt-9 grid gap-3 border-t border-marble-lo pt-6 text-[15px]">
                <div className="flex gap-3">
                  <dt className="w-[140px] shrink-0 text-ink-soft">Made</dt>
                  <dd className="m-0">Hand-strung in our own workshop</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-[140px] shrink-0 text-ink-soft">Fit</dt>
                  <dd className="m-0">Stretch cord — slips on, no clasp</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-[140px] shrink-0 text-ink-soft">Bulk</dt>
                  <dd className="m-0">
                    <Link href="/bulk" className="underline underline-offset-4 hover:text-kesari">
                      Rates for 50 pieces and up
                    </Link>
                  </dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-[140px] shrink-0 text-ink-soft">Care</dt>
                  <dd className="m-0">Keep away from perfume and water; wipe with a dry cloth</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {(!sellable || !anyStock) && (
        <section className="bg-paper py-[60px]">
          <div className="shell max-w-[720px]" id="enquire">
            <EnquiryForm
              productSlug={product.slug}
              productName={product.name_en}
              whatsapp={settings.whatsapp_number}
              heading={!anyStock && sellable ? 'Tell me when it is back' : undefined}
              intro={
                !anyStock && sellable
                  ? 'Leave your number and we will message you the day this is back in stock.'
                  : undefined
              }
            />
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="bg-marble py-[90px] max-[860px]:py-14">
          <div className="shell">
            <p className="eyebrow text-rani">More like this</p>
            <h2 className="mb-10 mt-4 text-[clamp(26px,3vw,36px)]">You may also like</h2>
            <div className="grid grid-cols-4 gap-x-8 gap-y-14 max-[1040px]:grid-cols-3 max-[620px]:grid-cols-2 max-[620px]:gap-x-5">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
