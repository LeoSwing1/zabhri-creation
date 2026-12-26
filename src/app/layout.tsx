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
import Splash, { SplashGate } from '@/components/Splash';
import RouteSplash from '@/components/RouteSplash';
import Analytics from '@/components/Analytics';
import { getSettings } from '@/lib/queries';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zabhricreations.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Zabhri Creations — Handmade Evil Eye Bracelets',
    template: '%s · Zabhri Creations',
  },
  description:
    'Handmade evil eye bracelets — black and gold, royal blue, pearl, wood and steel. Hand-strung in our own workshop by a team of women. Retail and bulk, delivered across India.',
  keywords: [
    'evil eye bracelet', 'nazar bracelet', 'black gold evil eye bracelet',
    'evil eye bracelet manufacturer', 'handmade bracelets India',
    'bulk evil eye bracelets', 'nazar suraksha bracelet',
  ],
  openGraph: {
    type: 'website',
    siteName: 'Zabhri Creations',
    title: 'Zabhri Creations — Handmade Evil Eye Bracelets',
    description: 'Hand-strung evil eye bracelets from our own workshop. Retail and bulk, across India.',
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
      'Manufacturer of handmade evil eye bracelets — black and gold, royal blue, pearl, wood and steel. Retail and bulk orders across India.',
    url: siteUrl,
    telephone: settings.store_phone,
    priceRange: '₹₹',
    currenciesAccepted: 'INR',
    paymentAccepted: 'UPI, Card, Net Banking',
    address: { '@type': 'PostalAddress', addressCountry: 'IN' },
  };

  return (
    // the splash gate sets data-splash on <html> before hydration
    <html lang="en" suppressHydrationWarning>
      <body>
        <SplashGate />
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
