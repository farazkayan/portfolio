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

