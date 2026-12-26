'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import MiniSplash from './MiniSplash';
import { ROUTE_SPLASH_EVENT } from '@/lib/routeSplash';

/**
 * Shows the mini splash while the site moves between pages.
 *
 * Next's own loading.tsx only appears once a route actually suspends, which on
 * a mostly-static store can be never — so a click would feel like nothing had
 * happened. Three things start it instead:
 *
 *   1. a plain click on a same-origin link,
 *   2. the browser's back and forward buttons,
 *   3. startRouteSplash(), called wherever code navigates with router.push().
 *
 * It clears when the path React reports actually changes, holds a 420ms floor
 * so a fast hop reads as a beat rather than a flicker, and gives up after 8s
 * so a navigation that never arrives can never strand the overlay.
 */
export default function RouteSplash() {
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);

  // the path React is currently showing, which is what "changed" is measured against
  const current = useRef(pathname);
  const from = useRef<string | null>(null);
  const since = useRef(0);

  useEffect(() => {
    current.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const begin = () => {
      from.current = current.current;
      since.current = performance.now();
      setBusy(true);
    };

    const onClick = (e: MouseEvent) => {
      // Anything that does not navigate THIS page is left to the browser.
      // Covering them would paint a full-screen overlay over a page that is
      // staying put — and then hold it until the safety timer fired.
      if (e.defaultPrevented || e.button !== 0) return;            // right/middle click
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // opens a new tab

      const a = (e.target as HTMLElement | null)?.closest?.('a');
      if (!a) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;

      const href = a.getAttribute('href');
      if (!href) return;
      if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;

      begin();
    };

    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', begin);
    window.addEventListener(ROUTE_SPLASH_EVENT, begin);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', begin);
      window.removeEventListener(ROUTE_SPLASH_EVENT, begin);
    };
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
