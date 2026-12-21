import type { Metadata } from 'next';
import CheckoutForm from '@/components/CheckoutForm';
import { getSettings } from '@/lib/queries';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Enter your address and complete the order.',
  robots: { index: false },
};

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <section className="bg-paper pb-20 pt-[52px]">
      <div className="shell">
        <h1 className="mb-2 text-[clamp(27px,3.1vw,38px)]">Checkout</h1>
        <p className="mb-9 max-w-[52ch] text-ink-soft">
          Please check the address — the courier goes exactly here. Anything unclear, message us on WhatsApp.
        </p>
        <CheckoutForm settings={settings} />
      </div>
    </section>
  );
}
