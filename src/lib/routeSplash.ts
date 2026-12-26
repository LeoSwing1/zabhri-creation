/**
 * A page change that does not start with a click on a link — the back button,
 * or a router.push() from code — still has to show the mini splash. Anything
 * that navigates fires this; RouteSplash listens for it.
 */
export const ROUTE_SPLASH_EVENT = 'zc:route-splash';

export function startRouteSplash() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(ROUTE_SPLASH_EVENT));
}
