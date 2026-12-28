'use client';

import Image from 'next/image';
import Shot from './Shot';
import { useCallback, useEffect, useRef, useState } from 'react';
import Ornament from './icons/Ornament';

type Props = {
  images: string[];
  alt: string;
  tag: string | null;
  /** Optional turntable frames. With 8 or more, the stage becomes drag-to-spin. */
  spin?: string[];
};

const calm = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function ProductViewer({ images, alt, tag, spin = [] }: Props) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [lens, setLens] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [frame, setFrame] = useState(0);

  const stage = useRef<HTMLDivElement>(null);
  const dragging = useRef<{ x: number; frame: number } | null>(null);

  const canSpin = spin.length >= 8;
  const src = canSpin ? spin[frame % spin.length] : images[active];

  /* ---------- tilt + magnifier ---------- */
  const onMove = useCallback(
    (e: React.PointerEvent) => {
      const el = stage.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;

      if (canSpin && dragging.current) {
        const dx = e.clientX - dragging.current.x;
        setFrame(Math.round(dragging.current.frame + dx / 8));
        return;
      }
      setLens({ x: px, y: py, w: r.width, h: r.height });
      if (!calm()) setTilt({ x: (0.5 - py) * 9, y: (px - 0.5) * 9 });
    },
    [canSpin]
  );

  const onLeave = () => {
    setLens(null);
    setTilt({ x: 0, y: 0 });
    dragging.current = null;
  };

  const close = useCallback(() => {
    setLightbox(false);
    setZoomed(false);
  }, []);

  /* ---------- lightbox keys ---------- */
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') setActive((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft') setActive((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightbox, images.length, close]);

  return (
    <div>
      <div
        ref={stage}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onPointerDown={(e) => {
          if (canSpin) dragging.current = { x: e.clientX, frame };
        }}
        onPointerUp={() => (dragging.current = null)}
        className="group relative aspect-square cursor-zoom-in overflow-hidden border border-night/8 bg-white"
        style={{ perspective: '1100px' }}
        onClick={() => setLightbox(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLightbox(true); } }}
        aria-label={`${alt} — open larger`}
      >
        {tag && (
          <span className="absolute left-0 top-5 z-20 bg-night py-[7px] pl-4 pr-4 font-sans text-[9.5px] font-semibold uppercase leading-none tracking-[0.16em] text-white">
            {tag}
          </span>
        )}

        <div
          className="h-full w-full transition-transform duration-300 ease-out will-change-transform"
          style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${lens ? 1.02 : 1})` }}
        >
          <Shot
            key={src}
            src={src}
            alt={alt}
            width={1200}
            height={1200}
            priority
            sizes="(max-width: 860px) 92vw, 46vw"
            className="h-full w-full object-cover"
          />
        </div>

        {/* a sheen that follows the pointer, so the surface reads as physical */}
        {lens && !calm() && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(420px circle at ${lens.x * 100}% ${lens.y * 100}%, rgba(255,255,255,.38), transparent 62%)`,
            }}
          />
        )}

        {/* desktop magnifier — the backdrop is sized to the stage, not the lens,
            so the pixel under the pointer is the pixel in the middle of the glass */}
        {lens && !canSpin && (() => {
          const ZOOM = 2.4;
          const R = 88;
          const bgW = lens.w * ZOOM;
          const bgH = lens.h * ZOOM;
          const bgX = lens.x * bgW - R;
          const bgY = lens.y * bgH - R;
          return (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute hidden rounded-full border border-white/70 bg-white shadow-[0_8px_30px_rgba(36,19,24,.28)] min-[861px]:block"
              style={{
                width: R * 2,
                height: R * 2,
                left: lens.x * lens.w - R,
                top: lens.y * lens.h - R,
                backgroundImage: `url(${src})`,
                backgroundSize: `${bgW}px ${bgH}px`,
                backgroundPosition: `${-bgX}px ${-bgY}px`,
                backgroundRepeat: 'no-repeat',
              }}
            />
          );
        })()}

        <span className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 bg-paper/90 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft opacity-0 transition-opacity group-hover:opacity-100">
          <Ornament name="i-search" className="h-3.5 w-3.5" />
          {canSpin ? 'Drag to spin' : 'Click to zoom'}
        </span>
      </div>

      {images.length > 1 && !canSpin && (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {images.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`${alt} — photo ${i + 1}`}
              aria-current={i === active}
              className={`h-[72px] w-[72px] overflow-hidden border transition-colors ${
                i === active ? 'border-night' : 'border-night/10 hover:border-night/40'
              }`}
            >
              <Image src={s} alt="" width={160} height={160} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* ---------- lightbox ---------- */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[300] flex flex-col bg-ink/92 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${alt} — larger view`}
        >
          <div className="flex items-center justify-between px-6 py-4 text-white">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.18em]">
              {alt} · {active + 1}/{images.length}
              <span className="ml-3 font-normal normal-case tracking-normal text-white/55 max-[620px]:hidden">
                Click the photo to zoom · click away or press Esc to close
              </span>
            </span>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="flex items-center gap-2 border border-white/45 bg-white/10 py-2.5 pl-3.5 pr-4 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-white hover:bg-white/20"
            >
              <Ornament name="i-close" className="h-4 w-4" />
              Close
            </button>
          </div>

          {/* Clicking away from the photo closes — that is what people try
              first, and when it did nothing the viewer felt stuck. Zoom is on
              the photo itself, so the two cannot be confused. */}
          <div
            className="flex flex-1 items-center justify-center overflow-auto p-4"
            onClick={close}
          >
            <Image
              src={images[active]}
              alt={alt}
              width={1400}
              height={1400}
              onClick={(e) => {
                e.stopPropagation();
                setZoomed((z) => !z);
              }}
              className={`bg-white transition-transform duration-300 ${
                zoomed ? 'max-w-none scale-[2] cursor-zoom-out' : 'max-h-[72vh] w-auto cursor-zoom-in'
              }`}
            />
          </div>

          {images.length > 1 && (
            <div className="flex justify-center gap-2.5 px-6 pb-6">
              {images.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => { setActive(i); setZoomed(false); }}
                  aria-label={`Photo ${i + 1}`}
                  className={`h-14 w-14 overflow-hidden border ${i === active ? 'border-white' : 'border-white/25'}`}
                >
                  <Image src={s} alt="" width={120} height={120} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
