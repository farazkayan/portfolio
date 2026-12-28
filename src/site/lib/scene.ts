import { useLayoutEffect, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

if (typeof document !== 'undefined') {
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

export interface SceneFlags {
  /** False when the visitor asked for reduced motion. */
  motion: boolean;
  /** 860px and up. */
  wide: boolean;
}

/**
 * Runs scroll animation inside one section. Selectors are scoped to the root,
 * and everything is undone on unmount or when the flags change.
 */
export function useScene(
  root: RefObject<HTMLElement | null>,
  build: (flags: SceneFlags, el: HTMLElement) => void | (() => void),
  deps: unknown[] = [],
) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    mm.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        still: '(prefers-reduced-motion: reduce)',
        wide: '(min-width: 860px)',
      },
      (ctx) => build(ctx.conditions as unknown as SceneFlags, el),
    );
    return () => mm.revert();
  }, deps);
}

export { gsap, ScrollTrigger };
