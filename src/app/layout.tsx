import type { Metadata } from 'next';
import '@fontsource/marcellus/400.css';
import '@fontsource/tiro-devanagari-hindi/devanagari-400.css';
import '@fontsource/tiro-devanagari-hindi/latin-400.css';
import '@fontsource/karla/400.css';
import '@fontsource/karla/500.css';
import '@fontsource/karla/600.css';
import '@fontsource/karla/700.css';
import './globals.css';
import Sprite from '@/components/icons/Sprite';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import CartDrawer from '@/components/CartDrawer';
import Splash from '@/components/Splash';
import RouteSplash from '@/components/RouteSplash';
import Analytics from '@/components/Analytics';
import { getSettings } from '@/lib/queries';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zabhricreations.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Zabhri Creations — Handmade Evil Eye Bracelets & Devotional Décor',
    template: '%s · Zabhri Creations',
  },
  description:
    'Handmade evil eye bracelets and wooden devotional décor, made in our own workshop by a team of women. Retail and bulk, delivered across India.',
  keywords: [
    'evil eye bracelet', 'evil eye bracelet India', 'black gold evil eye bracelet',
    'evil eye bracelet manufacturer', 'handmade bracelets India',
    'bulk evil eye bracelets', 'protection bracelet',
    'devotional decor', 'wooden temple decor', 'devotional wall frames',
    'handmade prayer decor', 'wooden devotional decor India',
  ],
  openGraph: {
    type: 'website',
    siteName: 'Zabhri Creations',
    title: 'Zabhri Creations — Handmade Evil Eye Bracelets & Devotional Décor',
    description: 'Evil eye bracelets and wooden devotional décor from our own workshop. Retail and bulk, across India.',
  },
  alternates: { canonical: '/' },
  icons: {
    icon: [
      { url: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/brand/icon-192.png',
  },
};

export const viewport = { themeColor: '#6B0B2C' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();

  const storeJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: 'Zabhri Creations',
    description:
      'Maker of handmade evil eye bracelets and wooden devotional décor. Retail and bulk orders across India.',
    url: siteUrl,
    telephone: settings.store_phone,
    priceRange: '₹₹',
    currenciesAccepted: 'INR',
    paymentAccepted: 'UPI, Card, Net Banking',
    address: { '@type': 'PostalAddress', addressCountry: 'IN' },
  };

  return (
    // browser extensions commonly add attributes to <html> before React hydrates
    <html lang="en" suppressHydrationWarning>
      <body>
        <Splash />
        <RouteSplash />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(storeJsonLd) }}
        />
        <Sprite />
        <SiteHeader settings={settings} />
        <main>{children}</main>
        <SiteFooter settings={settings} />
        <CartDrawer settings={settings} />
        <Analytics />
      </body>
    </html>
  );
}
