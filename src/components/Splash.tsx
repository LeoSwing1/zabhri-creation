'use client';

import { useEffect, useState } from 'react';
import SplashVisual from './SplashVisual';

/** How long the opening animation runs before the store is revealed. */
export const SPLASH_MS = 1450;
export const SPLASH_MS_CALM = 1050;

/**
 * Plays the opening animation on every page load, refresh included.
 *
 * A tap or a key press clears it early, so it is a flourish rather than a gate
 * for anyone who does not want to wait through it.
 */
export default function Splash() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const done = () => setGone(true);
    const t = window.setTimeout(done, calm ? SPLASH_MS_CALM : SPLASH_MS);
    window.addEventListener('pointerdown', done);
    window.addEventListener('keydown', done);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('pointerdown', done);
      window.removeEventListener('keydown', done);
    };
  }, []);

  if (gone) return null;
  return <SplashVisual />;
}
