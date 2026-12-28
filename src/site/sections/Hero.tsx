import { useEffect, useRef } from 'react';
import { DotField, loadPortrait, type Place } from '../lib/dots';
import { ScrollTrigger, useScene } from '../lib/scene';

/** Height of the menu, which the second portrait hangs from. */
const BAR = 72;
const narrow = (w: number) => w < 860;

/**
 * Portrait one leans in from the left edge. Portrait two hangs from the menu, on the right.
 * On phones the first one fills whatever height is left under the button (`from`, in px).
 */
function place(shape: number, w: number, h: number, from: number): Place {
  if (narrow(w)) {
    if (shape === 0) {
      const scale = Math.min((h - from - 6) / 910, (w * 0.98) / 610);
      return { scale, x: 0, y: h - 960 * scale };
    }
    const scale = (h - BAR) / 960;
    return { scale, x: w / 2 - 336 * scale, y: BAR };
  }
  const scale = h / 960;
  if (shape === 0) return { scale: scale * 0.98, x: 0, y: h - 960 * scale * 0.98 };
  const hung = (h - BAR) / 960;
  return { scale: hung, x: Math.min(w * 0.72, w - 220 * hung) - 336 * hung, y: BAR };
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<DotField | null>(null);
  const progress = useRef(0);

  useEffect(() => {
    let alive = true;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    loadPortrait()
      .then((set) => {
        if (!alive || !canvas.current) return;
        const button = root.current!.querySelector<HTMLElement>('.hero-one .btn')!;
        field.current = new DotField(canvas.current, set, {
          place: (shape, w, h) => place(shape, w, h, button.offsetTop + button.offsetHeight),
          still,
        });
        field.current.progress = progress.current;
      })
      .catch(() => {
        // The same picture ships as an SVG.
        if (alive) root.current?.setAttribute('data-fallback', '');
      });
    return () => {
      alive = false;
      field.current?.destroy();
      field.current = null;
    };
  }, []);

  useScene(root, ({ motion }, el) => {
    if (!motion) return;
    ScrollTrigger.create({
      trigger: el.querySelector('.hero-pin'),
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const p = Math.max(0, Math.min(1, (self.progress - 0.06) / 0.7));
        progress.current = p;
        if (field.current) field.current.progress = p;
      },
    });
  });

  return (
    <section ref={root} id="home" className="hero" data-tone="sky" aria-labelledby="hero-heading">
      <div className="hero-pin">
        <div className="hero-stage" role="img" aria-label="Halftone childhood portrait of Faraz Kayan Haque">
          <canvas ref={canvas} aria-hidden="true" />
          <img className="hero-fallback" src="/childhoodpic.svg" alt="" loading="lazy" />
        </div>
      </div>
      <div className="hero-one">
        <h1 id="hero-heading">
          <span>Faraz Kayan</span> <span>Haque</span>
        </h1>
        <p className="hero-who">
          Student &amp; builder
          <span className="dot" aria-hidden="true" />
          Dhaka, Bangladesh
        </p>
        <p className="hero-lead">I see something that doesn’t exist, and I decide to build it.</p>
        <a className="btn btn-solid" href="#projects">
          See my projects
        </a>
      </div>
      <div className="hero-two">
        <h2>still curious.</h2>
        <p>
          Building software, technical experiments, and small independent ventures—learning by making
          real things work.
        </p>
      </div>
    </section>
  );
}
