import { useEffect, useRef } from 'react';
import { DotField, loadLogos } from '../lib/dots';
import { live } from './Work';

/** One project's logo as halftone, for the archive page. */
export function LogoDots({ index }: { index: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let alive = true;
    let field: DotField | null = null;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    loadLogos()
      .then((set) => {
        if (!alive || !canvas.current) return;
        const one = { ...set, shapes: [set.shapes[index]] };
        field = new DotField(canvas.current, one, {
          still,
          live: index === 0 ? live : undefined,
          place: (_s, w, h) => ({ scale: Math.min(w * 0.84, h * 0.84), x: w / 2, y: h / 2 }),
        });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      field?.destroy();
    };
  }, [index]);

  return <canvas ref={canvas} aria-hidden="true" />;
}
