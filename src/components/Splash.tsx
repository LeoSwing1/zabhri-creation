'use client';

import { useEffect, useState } from 'react';

/**
 * Opening splash — a burst of gold, the nazar eye opening at the centre, then it clears.
 *
 * Shown once per browser session. The <html data-splash="seen"> flag is set by a
 * blocking script in the document head (see SplashGate), so a returning visitor
 * never sees a flicker of it before React hydrates.
 */
export default function Splash() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem('zc-splash', '1');
    } catch {
      /* private mode — splash simply shows again next time */
    }

    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const done = () => setGone(true);
    const t = window.setTimeout(done, calm ? 1300 : 2300);
    window.addEventListener('pointerdown', done);
    window.addEventListener('keydown', done);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('pointerdown', done);
      window.removeEventListener('keydown', done);
    };
  }, []);

  if (gone) return null;

  const RAYS = 28;

  return (
    <div className="zc-splash" aria-hidden="true">
      <div className="zc-splash__sky" />

      <svg className="zc-splash__art" viewBox="0 0 400 400" focusable="false">
        <defs>
          <radialGradient id="zc-glow">
            <stop offset="0" stopColor="#E8CE87" stopOpacity="0.95" />
            <stop offset="0.45" stopColor="#C7A24B" stopOpacity="0.32" />
            <stop offset="1" stopColor="#C7A24B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* the burst */}
        <circle className="zc-bloom" cx="200" cy="190" r="150" fill="url(#zc-glow)" />

        <g className="zc-rays" stroke="#C7A24B" strokeLinecap="round">
          {Array.from({ length: RAYS }, (_, i) => {
            const long = i % 4 === 0;
            return (
              <line
                key={i}
                x1="200"
                y1={long ? 112 : 122}
                x2="200"
                y2={long ? 60 : 88}
                strokeWidth={long ? 2.6 : 1.3}
                opacity={long ? 0.9 : 0.45}
                transform={`rotate(${(360 / RAYS) * i} 200 190)`}
              />
            );
          })}
        </g>

        {/* the bracelet ring of beads */}
        <g className="zc-ring">
          {Array.from({ length: 24 }, (_, i) => {
            const a = (Math.PI * 2 * i) / 24 - Math.PI / 2;
            return (
              <circle
                key={i}
                cx={+(200 + 86 * Math.cos(a)).toFixed(2)}
                cy={+(190 + 86 * Math.sin(a)).toFixed(2)}
                r={i % 2 ? 5.4 : 6.4}
                fill={i % 2 ? '#C7A24B' : '#2A3356'}
              />
            );
          })}
        </g>

        {/* the eye opens */}
        <g className="zc-eye">
          <circle cx="200" cy="190" r="56" fill="#1E5FA8" />
          <circle className="zc-eye-white" cx="200" cy="190" r="40" fill="#F4F7FB" />
          <circle className="zc-eye-iris" cx="200" cy="190" r="25" fill="#1E5FA8" />
          <circle className="zc-eye-pupil" cx="200" cy="190" r="11" fill="#0E1A2E" />
        </g>

        <text className="zc-name" x="200" y="326" textAnchor="middle">Zabhri Creations</text>
        <text className="zc-line" x="200" y="356" textAnchor="middle">
          CRAFTING BEAUTY · SPREADING DEVOTION
        </text>
      </svg>
    </div>
  );
}

/** Blocking head script: marks returning visitors before the first paint. */
export function SplashGate() {
  const js = `try{if(sessionStorage.getItem('zc-splash'))document.documentElement.dataset.splash='seen'}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}
