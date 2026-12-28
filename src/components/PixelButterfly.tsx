'use client';

import { useEffect, useRef } from 'react';
import { MARK_POINTS, MARK_LUM, MARK_ASPECT } from '@/lib/markPoints';

/**
 * A background of drifting pixels that gather into the butterfly, hold, and
 * scatter again.
 *
 * Sits behind the hero at low opacity — it is texture, not a thing to look at.
 *
 * Written to cost almost nothing when nobody is watching: the loop stops when
 * the section scrolls out of view and when the tab is hidden, and it never
 * starts at all for anyone who asked for less motion. The point cloud is
 * precomputed at build time rather than sampled from the PNG in the browser.
 */
export default function PixelButterfly({
  className = '',
  /** Where the mark sits in the canvas, 0..1. Default is left of centre, so
      it falls in the open space beside the headline rather than behind the
      product photograph. */
  cx = 0.27,
  cy = 0.5,
  /** The mark's height as a fraction of the shorter side. */
  scale = 0.86,
}: {
  className?: string;
  cx?: number;
  cy?: number;
  scale?: number;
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
      lum: number;
      phase: number;
    };

    let parts: P[] = [];
    let w = 0;
    let h = 0;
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

      const size = Math.min(w, h) * scale;
      const mw = size * MARK_ASPECT;
      const ox = w * cx - mw / 2;
      const oy = h * cy - size / 2;

      // A phone paints this on a weaker GPU and a smaller canvas, where half
      // the points read the same. Most of this shop's traffic is on one.
      const step = w < 860 ? 2 : 1;
      const src = step === 1 ? MARK_POINTS : MARK_POINTS.filter((_, i) => i % step === 0);

      parts = src.map(([px, py], i) => {
        const hx = ox + px * mw;
        const hy = oy + py * size;
        const ang = (i / src.length) * Math.PI * 2;
        const far = size * (0.75 + ((i * 37) % 60) / 100);
        return {
          hx, hy,
          x: hx + Math.cos(ang) * far,
          y: hy + Math.sin(ang) * far,
          sx: hx + Math.cos(ang) * far,
          sy: hy + Math.sin(ang) * far,
          lum: MARK_LUM[i * step] ?? 0.5,
          phase: (i % 23) / 23,
        };
      });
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

    const draw = (ms: number) => {
      if (!t0) t0 = ms;
      const el = ms - t0;
      const g = calm?.matches ? 1 : gather(el);

      ctx.clearRect(0, 0, w, h);

      for (const p of parts) {
        // a slow wander, so even the held shape is never quite still
        const wob = calm?.matches ? 0 : Math.sin(el / 1400 + p.phase * 6.28) * 2.2;
        p.x = p.sx + (p.hx - p.sx) * g + wob * (1 - g * 0.7);
        p.y = p.sy + (p.hy - p.sy) * g + wob * 0.6;

        const alpha = (0.30 + p.lum * 0.42) * (0.25 + g * 0.75);
        // the mark's own crimson, kept faint
        ctx.fillStyle = `rgba(200, 8, 80, ${alpha.toFixed(3)})`;
        ctx.fillRect(p.x, p.y, 2.4, 2.4);
      }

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
  }, [cx, cy, scale]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
