'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

/**
 * Opening splash — the butterfly arrives in two halves that meet, the name
 * settles in under it, one pass of light crosses the lockup, and it clears.
 * Gold and silver on near-black, which is the brand's own black-and-gold
 * bracelet in another form.
 *
 * It is over in about 1.4s. Shown once per browser session: the
 * <html data-splash="seen"> flag is set by a blocking script in the head
 * (see SplashGate), so a returning visitor never sees a flicker of it.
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
    const t = window.setTimeout(done, calm ? 1050 : 1450);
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

      <div className="zc-lockup">
        <div className="zc-wings">
          <Image
            src="/brand/splash-wing-l.png"
            alt=""
            width={181}
            height={348}
            priority
            className="zc-wing zc-wing--l"
          />
          <Image
            src="/brand/splash-wing-r.png"
            alt=""
            width={181}
            height={348}
            priority
            className="zc-wing zc-wing--r"
          />
        </div>

        <Image
          src="/brand/splash-word.png"
          alt=""
          width={578}
          height={56}
          priority
          className="zc-word"
        />
      </div>

      <span className="zc-sheen" />

      <p className="zc-line">HANDMADE WITH LOVE</p>
    </div>
  );
}

/** Blocking head script: marks returning visitors before the first paint. */
export function SplashGate() {
  const js = `try{if(sessionStorage.getItem('zc-splash'))document.documentElement.dataset.splash='seen'}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}
