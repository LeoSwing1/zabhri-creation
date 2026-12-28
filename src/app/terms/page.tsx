import type { Metadata } from 'next';
import PolicyPage from '@/components/PolicyPage';
import { getSettings } from '@/lib/queries';

// These pages quote the shipping threshold, the flat rate and the shop's own
// contact details, all of which live in store settings. Fully static they
// would keep showing whatever was true at build time — a policy page stating
// a shipping rate the shop no longer charges. Saving settings in admin
// revalidates them immediately; this is the safety net.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Terms and conditions',
  description: 'The terms you agree to when ordering from Zabhri Creations.',
  alternates: { canonical: '/terms' },
};

export default async function Terms() {
  const s = await getSettings();
  return (
    <PolicyPage
      title="Terms and conditions"
      intro="These apply when you order from this site."
      updated="26 December 2026"
    >
      <h2>Who you are buying from</h2>
      <p>
        Zabhri Creations, a handmade maker of evil eye bracelets and wooden devotional décor in India. Reach us on{' '}
        <a href={`tel:${s.store_phone.replace(/\s/g, '')}`}>{s.store_phone}</a>, Monday to Saturday, 10am–7pm
        {s.store_email && <>, or at <a href={`mailto:${s.store_email}`}>{s.store_email}</a></>}.
      </p>

      <h2>Orders</h2>
      <p>An order is placed when you pay, and accepted when we confirm it by email. If we cannot accept it — the piece has sold out, the address is outside our delivery area, or the order looks fraudulent — we cancel it and refund you in full.</p>

      <h2>Prices</h2>
      <p>All prices are in Indian rupees and include tax. Shipping is added at checkout and shown before you pay. We can change prices at any time, but never on an order already placed.</p>
      <p>If a price is listed wrongly, we tell you before dispatch and you choose: pay the correct price, or cancel for a full refund.</p>

      <h2>What you are buying</h2>
      <p>Every bracelet is strung by hand, so bead size, colour and finish vary slightly from piece to piece and from the photographs. That variation is the nature of handmade work, not a fault.</p>
      <p>These are ornaments. We make no claim that they bring luck, protection or any other outcome.</p>

      <h2>Stock</h2>
      <p>Stock shown on the site is our best record. If something sells out between your order and dispatch, we tell you and refund that item in full.</p>

      <h2>Delivery, returns and refunds</h2>
      <p>Covered in our <a href="/shipping">shipping policy</a> and <a href="/refunds">returns and refunds policy</a>, which form part of these terms.</p>

      <h2>Using this site</h2>
      <p>The photographs, text, logo and designs on this site are ours. Please do not copy them for your own selling. For bulk and reselling, talk to us about a <a href="/bulk">wholesale arrangement</a>.</p>

      <h2>Where we stand if something goes wrong</h2>
      <p>If an order is wrong, damaged or lost, we replace it or refund it. Beyond that we are not liable for indirect losses. Nothing here removes any right you have under Indian consumer law.</p>

      <h2>Governing law</h2>
      <p>Indian law applies, and the courts of Uttar Pradesh have jurisdiction.</p>

      <h2>Changes</h2>
      <p>We may update these terms. The version on this page when you order is the one that applies to that order.</p>
    </PolicyPage>
  );
}
