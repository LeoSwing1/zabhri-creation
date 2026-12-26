import type { Metadata } from 'next';
import TrackForm from '@/components/TrackForm';

export const metadata: Metadata = {
  title: 'Track your order',
  description: 'Enter your order number and mobile number to see where your parcel has reached.',
  alternates: { canonical: '/track' },
};

export default function TrackPage() {
  return (
    <section className="bg-paper pb-24 pt-[60px]">
      <div className="shell max-w-[640px]">
        <h1 className="text-[clamp(27px,3.1vw,38px)]">Track your order</h1>
        <p className="mt-2 text-ink-soft">
          Your order number is in the confirmation email — it looks like ZB-261222-1042.
        </p>
        <div className="mt-8">
          <TrackForm />
        </div>
      </div>
    </section>
  );
}
