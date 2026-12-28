import { getProducts, getSettings } from '@/lib/queries';
import { absolute, siteUrl } from '@/lib/site';

export const runtime = 'nodejs';
export const revalidate = 3600;

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
   .replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/**
 * One product feed for Google Merchant Center and Meta's catalogue.
 *
 * Both read Google's RSS 2.0 shape, so a single file drives Shopping, free
 * listings, Performance Max, Instagram Shopping and dynamic Meta ads. Paste
 * this URL into either as a scheduled fetch and it stays current on its own —
 * no CSV to re-upload every time a price changes.
 *
 * Products without a price are left out rather than sent at zero: a feed that
 * lies about price gets the whole account warned.
 */
export async function GET() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);

  const items = products
    .filter((p) => p.is_active && typeof p.price === 'number' && p.price > 0)
    .map((p) => {
      const variants = p.product_variants ?? [];
      const inStock = variants.length
        ? variants.some((v) => !v.track_stock || v.stock > 0)
        : true;
      const link = absolute(`/shop/${p.slug}`);
      const image = p.images?.[0] ? absolute(p.images[0]) : null;
      const extra = (p.images ?? []).slice(1, 11).map((i) => absolute(i));

      return `  <item>
    <g:id>${esc(p.slug)}</g:id>
    <g:title>${esc(p.name_en)}</g:title>
    <g:description>${esc((p.blurb || p.description || p.name_en).slice(0, 4000))}</g:description>
    <g:link>${esc(link)}</g:link>
${image ? `    <g:image_link>${esc(image)}</g:image_link>\n` : ''}${extra.map((i) => `    <g:additional_image_link>${esc(i)}</g:additional_image_link>`).join('\n')}${extra.length ? '\n' : ''}    <g:availability>${inStock ? 'in_stock' : 'out_of_stock'}</g:availability>
    <g:price>${p.price!.toFixed(2)} INR</g:price>
${p.mrp && p.mrp > (p.price ?? 0) ? `    <g:sale_price>${p.price!.toFixed(2)} INR</g:sale_price>\n` : ''}    <g:brand>Zabhri Creations</g:brand>
    <g:condition>new</g:condition>
    <!-- handmade pieces carry no barcode, which Google expects to be stated -->
    <g:identifier_exists>no</g:identifier_exists>
    <g:mpn>${esc(p.slug)}</g:mpn>
    <g:product_type>${esc(p.categories?.name_en ?? 'Bracelets')}</g:product_type>
    <g:google_product_category>188</g:google_product_category>
    <g:shipping>
      <g:country>IN</g:country>
      <g:price>${(p.price! >= settings.free_ship_above ? 0 : settings.ship_flat).toFixed(2)} INR</g:price>
    </g:shipping>
  </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
  <title>Zabhri Creations</title>
  <link>${esc(siteUrl)}</link>
  <description>Handmade evil eye bracelets and wooden devotional décor.</description>
${items}
</channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
