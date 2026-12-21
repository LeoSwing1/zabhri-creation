import Ornament from './icons/Ornament';

export default function FloatingWhatsApp({ number }: { number: string }) {
  const text = encodeURIComponent('Hello Zabhri Creations 🙏 I had a question about your bracelets.');
  return (
    <a
      href={`https://wa.me/${number}?text=${text}`}
      target="_blank"
      rel="noopener"
      aria-label="Message us on WhatsApp"
      className="fixed bottom-[18px] right-[18px] z-40 grid h-[54px] w-[54px] place-items-center rounded-full bg-[#1E8F4E] shadow-[0_6px_22px_rgba(12,17,39,.3)]"
    >
      <Ornament name="i-wa" className="h-7 w-7" />
    </a>
  );
}
