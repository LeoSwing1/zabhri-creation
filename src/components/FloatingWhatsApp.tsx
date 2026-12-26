import Ornament from './icons/Ornament';

/**
 * WhatsApp is the bulk-buyer channel, so this only appears on the bulk page.
 * Retail customers check out on the site instead of messaging.
 */
export default function FloatingWhatsApp({ number }: { number: string }) {
  const text = encodeURIComponent(
    'Hello Zabhri Creations 🙏 I would like bulk rates.\n\nName:\nCity:\nApproximate quantity:'
  );
  return (
    <a
      href={`https://wa.me/${number}?text=${text}`}
      target="_blank"
      rel="noopener"
      aria-label="Ask for bulk rates on WhatsApp"
      className="fixed bottom-[18px] right-[18px] z-40 grid h-[54px] w-[54px] place-items-center rounded-full bg-[#1E8F4E] shadow-[0_6px_22px_rgba(12,17,39,.3)]"
    >
      <Ornament name="i-wa" className="h-7 w-7" />
    </a>
  );
}
