import type { MetadataRoute } from 'next';
import { getProducts, getCategories } from '@/lib/queries';

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zabhricreations.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  const pages: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/shop`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/bulk`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/help`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/track`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/devotional`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/faq`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/care`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${base}/shipping`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/refunds`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/terms`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
  ];

  for (const c of categories) {
    pages.push({ url: `${base}/shop?c=${c.slug}`, changeFrequency: 'weekly', priority: 0.7 });
  }
  for (const p of products) {
    pages.push({
      url: `${base}/shop/${p.slug}`,
      lastModified: p.created_at ? new Date(p.created_at) : undefined,
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  return pages;
}
