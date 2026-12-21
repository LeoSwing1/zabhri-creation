import Link from 'next/link';
import type { Metadata } from 'next';
import Ornament from '@/components/icons/Ornament';
import { getSettings } from '@/lib/queries';

export const metadata: Metadata = {
  title: 'Order received',
  robots: { index: false },
};

type Props = {
  params: Promise<{ orderNo: string }>;
  searchParams: Promise<{ demo?: string }>;
};

export default async function OrderDonePage({ params, searchParams }: Props) {
  const [{ orderNo }, sp, settings] = await Promise.all([params, searchParams, getSettings()]);
  const msg = encodeURIComponent(`Hello Zabhri Creations 🙏 My order number is ${orderNo}. Could you tell me the status?`);

  return (
    <section className="bg-paper pb-24 pt-[70px]">
      <div className="shell max-w-[680px] text-center">
        <Ornament name="i-seal" className="mx-auto mb-7 h-20 w-20" />
        <h1 className="text-[clamp(28px,3.4vw,40px)] leading-tight">Order received</h1>
        <p className="mt-3 text-[13px] uppercase tracking-[0.2em] text-mor">Thank you</p>

        <p className="mx-auto mt-7 max-w-[46ch] text-ink-soft">
          Your order number is <strong className="font-serif text-[21px] text-ink">{orderNo}</strong>.
          Keep it handy — quote it whenever you message us.
        </p>

        {sp.demo && (
          <p className="mx-auto mt-6 max-w-[52ch] border-l-[3px] border-kesari bg-kesari/5 py-3 pl-4 text-left text-[14px]">
            Demo mode — Supabase is not connected, so this order was not saved.
          </p>
        )}

        <div className="mt-9 grid gap-3 text-left">
          {[
            ['Now', 'We have your order and an email is on its way. A WhatsApp confirmation follows shortly.'],
            ['Next day', 'Your bracelets are checked and packed. Custom pieces go to the workshop.'],
            ['3–5 days', 'The courier picks up and we send you the tracking number.'],
          ].map(([when, what]) => (
            <div key={when} className="flex gap-4 border border-marble-lo bg-white p-5">
              <span className="w-[110px] shrink-0 font-serif text-[17px]">{when}</span>
              <span className="text-[15px] text-ink-soft">{what}</span>
            </div>
          ))}
        </div>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a href={`https://wa.me/${settings.whatsapp_number}?text=${msg}`} target="_blank" rel="noopener" className="btn btn-wa">
            <Ornament name="i-wa" className="h-[19px] w-[19px]" />
            Ask about this order
          </a>
          <Link href="/shop" className="btn btn-dark">Keep browsing</Link>
        </div>
      </div>
    </section>
  );
}
