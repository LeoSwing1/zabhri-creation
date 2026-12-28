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
  title: 'Returns, cancellations & refunds',
  description: 'How to cancel an order, return a bracelet and get a refund from Zabhri Creations.',
  alternates: { canonical: '/refunds' },
};

export default async function RefundPolicy() {
  const s = await getSettings();
  return (
    <PolicyPage
      title="Returns, cancellations and refunds"
      intro="If something is wrong with what arrived, tell us and we will put it right."
      updated="26 December 2026"
    >
      <h2>Cancelling an order</h2>
      <p>You can cancel free of charge any time before the parcel is dispatched. Call or WhatsApp us with your order number and we will stop it and refund you in full.</p>
      <p>Once a parcel has been handed to the courier it cannot be cancelled. Refuse the delivery or return it instead.</p>

      <h2>Returns</h2>
      <p>Tell us within <strong>7 days</strong> of delivery if you want to return something. The bracelet must come back unworn, undamaged and in its original packing.</p>
      <p>We cannot take back:</p>
      <ul>
        <li>Pieces made to your own specification, including custom sizes and colours</li>
        <li>Bulk and wholesale orders</li>
        <li>Anything worn, altered or damaged after delivery</li>
      </ul>

      <h2>If it arrived damaged or wrong</h2>
      <p>Tell us within <strong>48 hours</strong> of delivery and send a photo. We pay the return shipping and send a replacement, or refund you in full — whichever you prefer. An unopened-parcel video helps but is not required.</p>

      <h2>Who pays return shipping</h2>
      <p>We do, if the piece was damaged, faulty or not what you ordered. For a change of mind, the return shipping is yours.</p>

      <h2>Refunds</h2>
      <p>Once the returned piece reaches us and we have checked it, the refund is raised within <strong>2 working days</strong>. It goes back to the same method you paid with — the money usually shows in your account within 5–7 working days, depending on your bank.</p>
      <p>Shipping charges already paid are refunded only where the return was our fault.</p>

      <h2>How to start a return</h2>
      <p>
        Call or WhatsApp <a href={`tel:${s.store_phone.replace(/\s/g, '')}`}>{s.store_phone}</a> with your order
        number{s.store_email && <>, or email <a href={`mailto:${s.store_email}`}>{s.store_email}</a></>}. We reply
        the same working day.
      </p>
    </PolicyPage>
  );
}
