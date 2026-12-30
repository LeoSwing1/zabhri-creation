'use client';

import { useEffect, useRef } from 'react';
import { markPoints, MARK_COLOURS, MARK_ASPECT } from '@/lib/markPoints';

/** Brightness steps. Alpha varies per point, but canvas makes you pay for every
 *  fillStyle change, so points are bucketed and each bucket drawn as one path. */
const STEPS = 5;

/**
 * A background of drifting pixels that gather into the butterfly, hold, and
 * scatter again.
 *
 * Sits behind the hero at low opacity — it is texture, not a thing to look at.
 *
 * Colour follows distance from the centre: gold at the core, crimson through
 * the wings, maroon at the rim, with occasional evil-eye blue. Those are the
 * bead colours Zabhri actually strings, so the mark reads as if it were made
 * from her own stock rather than tinted for decoration.
 *
 * Written to cost almost nothing when nobody is watching: the loop stops when
 * the section scrolls out of view and when the tab is hidden, and it never
 * starts at all for anyone who asked for less motion. The point cloud is
 * precomputed at build time rather than sampled from the PNG in the browser.
 */
export default function PixelButterfly({
  className = '',
  /** Where the mark sits in the canvas, 0..1. */
  cx = 0.27,
  cy = 0.5,
  /** The mark's height as a fraction of the shorter side. */
  scale = 0.86,
  /** Narrow screens stack the hero into a much taller box, so the same cy
      lands somewhere completely different — usually behind the photograph,
      well below the fold. These place it for that layout instead. */
  cxSm = cx,
  cySm = cy,
  scaleSm = scale,
}: {
  className?: string;
  cx?: number;
  cy?: number;
  scale?: number;
  cxSm?: number;
  cySm?: number;
  scaleSm?: number;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // cap the pixel ratio: at 3x this is three times the fill cost for a
    // texture nobody is inspecting
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    type P = {
      hx: number; hy: number;        // where it belongs in the butterfly
      x: number; y: number;          // where it is
      sx: number; sy: number;        // where it drifts to when scattered
      bucket: number;                // colour × brightness
      phase: number;
    };

    const cloud = markPoints();

    /** fillStyle strings, built once: one per colour per brightness step. */
    const styles: string[] = [];
    for (let c = 0; c < MARK_COLOURS.length; c++) {
      const hex = MARK_COLOURS[c];
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      for (let s = 0; s < STEPS; s++) {
        const lum = (s + 0.5) / STEPS;
        styles[c * STEPS + s] = `rgba(${r},${g},${b},${(0.34 + lum * 0.46).toFixed(3)})`;
      }
    }

    let parts: P[] = [];
    let w = 0;
    let h = 0;
    let dot = 2;
    let raf = 0;
    let t0 = 0;
    let running = false;

    const layout = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const sm = w < 860;
      const size = Math.min(w, h) * (sm ? scaleSm : scale);
      const mw = size * MARK_ASPECT;
      const ox = w * (sm ? cxSm : cx) - mw / 2;
      const oy = h * (sm ? cySm : cy) - size / 2;

      // Keep each speck the same share of the mark at every width, so the
      // grain looks the same on a phone as on a desktop.
      dot = Math.max(1.4, size * 0.0065);

      // A phone paints this on a weaker GPU and a smaller canvas, where half
      // the points read the same. Most of this shop's traffic is on one.
      const step = sm ? 2 : 1;

      parts = [];
      for (let i = 0; i < cloud.length; i += step) {
        const p = cloud[i];
        const hx = ox + p.x * mw;
        const hy = oy + p.y * size;
        const ang = (i / cloud.length) * Math.PI * 2;
        const far = size * (0.75 + ((i * 37) % 60) / 100);
        const s = Math.min(STEPS - 1, Math.floor(p.lum * STEPS));
        parts.push({
          hx, hy,
          x: hx + Math.cos(ang) * far,
          y: hy + Math.sin(ang) * far,
          sx: hx + Math.cos(ang) * far,
          sy: hy + Math.sin(ang) * far,
          bucket: p.c * STEPS + s,
          phase: (i % 23) / 23,
        });
      }
    };

    /** 0 → scattered, 1 → assembled. One slow breath in and out. */
    const gather = (ms: number) => {
      const CYCLE = 11000;
      const t = (ms % CYCLE) / CYCLE;
      if (t < 0.32) {
        const k = t / 0.32;                       // coming together
        return k * k * (3 - 2 * k);
      }
      if (t < 0.68) return 1;                     // held
      const k = (t - 0.68) / 0.32;                // drifting apart
      return 1 - k * k * (3 - 2 * k);
    };

    const paths: (Path2D | null)[] = new Array(styles.length).fill(null);

    const draw = (ms: number) => {
      if (!t0) t0 = ms;
      const el = ms - t0;
      const still = !!calm?.matches;
      const g = still ? 1 : gather(el);

      ctx.clearRect(0, 0, w, h);
      // The whole mark fades with the gather, so it rides on globalAlpha
      // instead of being multiplied into every point's colour.
      ctx.globalAlpha = 0.25 + g * 0.75;

      paths.fill(null);

      for (const p of parts) {
        // a slow wander, so even the held shape is never quite still
        const wob = still ? 0 : Math.sin(el / 1400 + p.phase * 6.28) * 2.2;
        p.x = p.sx + (p.hx - p.sx) * g + wob * (1 - g * 0.7);
        p.y = p.sy + (p.hy - p.sy) * g + wob * 0.6;

        let path = paths[p.bucket];
        if (!path) path = paths[p.bucket] = new Path2D();
        path.rect(p.x, p.y, dot, dot);
      }

      for (let i = 0; i < paths.length; i++) {
        const path = paths[i];
        if (!path) continue;
        ctx.fillStyle = styles[i];
        ctx.fill(path);
      }

      ctx.globalAlpha = 1;

      if (running) raf = requestAnimationFrame(draw);
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(draw);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    layout();

    // Reduced motion gets the assembled shape, drawn once, and no loop.
    if (calm?.matches) {
      draw(0);
      const onResize = () => { layout(); draw(0); };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    // Two separate reasons to pause, and it should only run when neither
    // applies — otherwise coming back to the tab restarts a loop for a canvas
    // that has long since scrolled away.
    let onScreen = false;

    const sync = () => {
      if (onScreen && !document.hidden) start();
      else stop();
    };

    const io = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        sync();
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    document.addEventListener('visibilitychange', sync);

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(layout, 150);
    };
    window.addEventListener('resize', onResize);

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(resizeTimer);
    };
  }, [cx, cy, scale, cxSm, cySm, scaleSm]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
