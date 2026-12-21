'use client';

import Image from 'next/image';
import { useState } from 'react';

export default function ProductGallery({
  images, alt, tag, featured,
}: { images: string[]; alt: string; tag: string | null; featured: boolean }) {
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="stage relative rounded-sm">
        {tag && (
          <span
            className={`absolute left-5 top-5 z-10 rounded-sm px-2.5 py-2 font-sans text-[11px] font-semibold leading-none tracking-[0.09em] text-white ${
              featured ? 'bg-kesari' : 'bg-mor'
            }`}
          >
            {tag}
          </span>
        )}
        <Image
          key={images[active]}
          src={images[active]}
          alt={alt}
          width={1000}
          height={1000}
          priority
          sizes="(max-width: 860px) 92vw, 46vw"
          className="relative h-full w-full object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`${alt} — photo ${i + 1}`}
              aria-current={i === active}
              className={`h-[74px] w-[74px] overflow-hidden border-2 transition-colors ${
                i === active ? 'border-night' : 'border-transparent hover:border-ink/25'
              }`}
            >
              <Image src={src} alt="" width={160} height={160} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
