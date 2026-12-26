'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

/**
 * Opening splash — a blush ground, a soft bloom of pink, and the mark settling
 * into place. Light rather than dark, because the logo is pink on white and a
 * dark ground gives its edges a halo.
 *
 * Shown once per browser session. The <html data-splash="seen"> flag is set by a
 * blocking script in the head (see SplashGate), so a returning visitor never
 * sees a flicker of it before React hydrates.
 */
export default function Splash() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem('zc-splash', '1');
    } catch {
      /* private mode — the splash simply shows again next time */
    }

    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const done = () => setGone(true);
    const t = window.setTimeout(done, calm ? 1200 : 2100);
    window.addEventListener('pointerdown', done);
    window.addEventListener('keydown', done);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('pointerdown', done);
      window.removeEventListener('keydown', done);
    };
  }, []);

  if (gone) return null;

  return (
    <div className="zc-splash" aria-hidden="true">
      <div className="zc-splash__sky" />
      <div className="zc-bloom" />

      {/* a thin ring that opens outward, like a wing stroke */}
      <svg className="zc-arc" viewBox="0 0 400 400" focusable="false">
        <circle cx="200" cy="200" r="150" fill="none" stroke="#EE6AA0" strokeWidth="1.2" />
        <circle cx="200" cy="200" r="178" fill="none" stroke="#C8155C" strokeWidth="0.8" opacity="0.5" />
      </svg>

      <div className="zc-lockup">
        <Image
          src="/brand/logo-full.png"
          alt=""
          width={591}
          height={442}
          priority
          className="h-auto w-full"
        />
      </div>

      <p className="zc-line">HANDMADE WITH LOVE</p>
    </div>
  );
}

/** Blocking head script: marks returning visitors before the first paint. */
export function SplashGate() {
  const js = `try{if(sessionStorage.getItem('zc-splash'))document.documentElement.dataset.splash='seen'}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}
