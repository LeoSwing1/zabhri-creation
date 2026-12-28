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
  title: 'Privacy policy',
  description: 'What Zabhri Creations collects when you order, why, and how to have it removed.',
  alternates: { canonical: '/privacy' },
};

export default async function PrivacyPolicy() {
  const s = await getSettings();
  return (
    <PolicyPage
      title="Privacy policy"
      intro="We collect what an order needs and nothing beyond it."
      updated="26 December 2026"
    >
      <h2>What we collect</h2>
      <ul>
        <li><strong>To send your order</strong> — name, delivery address, phone number and email</li>
        <li><strong>To take payment</strong> — handled entirely by Razorpay. Your card and UPI details go to them, never to us, and we never see or store them</li>
        <li><strong>If you write to us</strong> — whatever you put in the enquiry form</li>
        <li><strong>How the site is used</strong> — anonymous page and visit counts, if analytics are switched on</li>
      </ul>

      <h2>Why we hold it</h2>
      <p>To pack and deliver your order, to answer you when you ask about it, to send order and dispatch emails, and to keep the records tax law requires.</p>
      <p>We do not sell your details, and we do not pass them to anyone for marketing.</p>

      <h2>Who else sees it</h2>
      <ul>
        <li><strong>Razorpay</strong> — to take and settle the payment</li>
        <li><strong>The courier</strong> — your name, address and phone, so the parcel reaches you</li>
        <li><strong>Brevo</strong> — to send order and dispatch email on our behalf</li>
        <li><strong>Supabase</strong> — where the order record is stored</li>
      </ul>
      <p>Each of them gets only what their part of the job needs.</p>

      <h2>How long we keep it</h2>
      <p>Order records stay as long as tax and accounting rules require. Enquiries that do not become orders are cleared once they are answered and closed.</p>

      <h2>Your choices</h2>
      <p>Ask us and we will tell you what we hold about you, correct it, or delete it where we are not required to keep it. Write to us with the phone number or email you ordered with.</p>

      <h2>Cookies</h2>
      <p>Your basket is kept in your own browser so it survives a refresh. Nothing in it identifies you. Analytics cookies are set only if analytics are switched on, and they are anonymous.</p>

      <h2>Contact</h2>
      <p>
        Call or WhatsApp <a href={`tel:${s.store_phone.replace(/\s/g, '')}`}>{s.store_phone}</a>, Monday to
        Saturday, 10am–7pm
        {s.store_email && <>, or write to <a href={`mailto:${s.store_email}`}>{s.store_email}</a></>}.
      </p>
    </PolicyPage>
  );
}
