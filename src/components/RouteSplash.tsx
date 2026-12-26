'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import MiniSplash from './MiniSplash';

/**
 * Shows the mini splash while the site moves between pages.
 *
 * Next's own loading.tsx only appears once a route actually suspends, which on
 * a mostly-static store can be never — so a click would feel like nothing had
 * happened. This listens for clicks on internal links instead, so the feedback
 * is immediate, and clears when the new path lands.
 *
 * It holds for a short floor (420ms) so a fast navigation reads as a beat
 * rather than a flicker, and gives up after 8s so a failed navigation can
 * never leave the overlay stuck over the page.
 */
export default function RouteSplash() {
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  const from = useRef<string | null>(null);
  const since = useRef(0);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // let the browser handle anything that is not a plain left click
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const a = (e.target as HTMLElement | null)?.closest?.('a');
      if (!a) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;

      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      // same page: nothing is going to load
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;

      from.current = window.location.pathname;
      since.current = performance.now();
      setBusy(true);
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  // clear once the new path has landed, never before the floor
  useEffect(() => {
    if (!busy) return;
    if (from.current !== null && pathname === from.current) return;

    const left = Math.max(0, 420 - (performance.now() - since.current));
    const t = window.setTimeout(() => {
      setBusy(false);
      from.current = null;
    }, left);
    return () => window.clearTimeout(t);
  }, [pathname, busy]);

  // a navigation that never arrives must not strand the overlay
  useEffect(() => {
    if (!busy) return;
    const t = window.setTimeout(() => {
      setBusy(false);
      from.current = null;
    }, 8000);
    return () => window.clearTimeout(t);
  }, [busy]);

  if (!busy) return null;
  return <MiniSplash />;
}
