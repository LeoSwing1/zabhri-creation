import type { Metadata } from 'next';
import PolicyPage from '@/components/PolicyPage';
import { getSettings } from '@/lib/queries';
import { rupee } from '@/lib/format';

// These pages quote the shipping threshold, the flat rate and the shop's own
// contact details, all of which live in store settings. Fully static they
// would keep showing whatever was true at build time — a policy page stating
// a shipping rate the shop no longer charges. Saving settings in admin
// revalidates them immediately; this is the safety net.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Shipping & delivery',
  description: 'How and when Zabhri Creations ships handmade evil eye bracelets across India.',
  alternates: { canonical: '/shipping' },
};

export default async function ShippingPolicy() {
  const s = await getSettings();
  return (
    <PolicyPage
      title="Shipping and delivery"
      intro="Every bracelet is strung by hand before it ships, so there is a short making window on most orders."
      updated="26 December 2026"
    >
      <h2>Where we ship</h2>
      <p>Across India. We do not ship outside India at the moment — for an overseas order, write to us and we will tell you what is possible.</p>

      <h2>Dispatch time</h2>
      <p>Orders are packed and handed to the courier within <strong>1–3 working days</strong>. Pieces made to order, and bulk orders, take longer; we tell you the date when you place the order.</p>

      <h2>Delivery time</h2>
      <p>Once dispatched, delivery usually takes:</p>
      <ul>
        <li>Delhi NCR and north India — 2–4 working days</li>
        <li>Rest of India — 4–7 working days</li>
        <li>Remote pin codes, islands and the north-east — up to 10 working days</li>
      </ul>
      <p>These are the courier's estimates, not guarantees. Festivals, weather and local restrictions can add a day or two.</p>

      <h2>Charges</h2>
      <p>Shipping is <strong>free on orders over {rupee(s.free_ship_above)}</strong>. Below that a flat {rupee(s.ship_flat)} applies, shown at checkout before you pay.</p>

      <h2>Tracking</h2>
      <p>You get the courier name and tracking number by email as soon as the parcel leaves us. You can also follow it on our <a href="/track">tracking page</a> with your order number and phone number.</p>

      <h2>If a parcel does not arrive</h2>
      <p>Tell us within <strong>7 days</strong> of the expected delivery date and we will raise it with the courier. If the parcel is confirmed lost, we send a replacement or refund you in full.</p>

      <h2>Questions</h2>
      <p>
        Call or WhatsApp <a href={`tel:${s.store_phone.replace(/\s/g, '')}`}>{s.store_phone}</a>, Monday to
        Saturday, 10am–7pm
        {s.store_email && <>, or write to <a href={`mailto:${s.store_email}`}>{s.store_email}</a></>}.
      </p>
    </PolicyPage>
  );
}
