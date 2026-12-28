import type { MouseEvent } from 'react';

export type RouteView = 'home' | 'projects' | 'photography';

let homeScroll: number | null = null;

export function readView(): RouteView {
  const { pathname, hash, search } = window.location;
  if (pathname === '/photography' || hash === '#/photography' || search.includes('view=photography')) {
    return 'photography';
  }
  if (pathname === '/projects' || hash === '#/projects' || search.includes('view=projects')) {
    return 'projects';
  }
  return 'home';
}

let moved = false;

/** Called once the visitor goes anywhere from the address they arrived at. */
export function markMoved() {
  moved = true;
}

/**
 * Starts a page at the top. The page they arrived at is left alone: it was
 * readable as plain HTML before the scripts loaded, so they may have scrolled.
 */
export function startAtTop() {
  if (moved) window.scrollTo({ top: 0, behavior: 'instant' });
}

/** Client-side link. Modified clicks keep the browser's own behaviour. */
export function go(event: MouseEvent<HTMLElement>, path: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
  event.preventDefault();
  if (readView() === 'home') homeScroll = window.scrollY;
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/** The place on the home page the visitor left from, used once. */
export function takeHomeScroll(): number | null {
  const y = homeScroll;
  homeScroll = null;
  return y;
}

