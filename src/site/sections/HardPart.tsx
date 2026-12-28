import { useEffect, useRef, useState } from 'react';
import { projects } from '../../data/projectsData';
import { ScrollTrigger, useScene } from '../lib/scene';

const soundmesh = projects.find((p) => p.id === 'soundmesh')!;

const phones = [
  { name: 'Phone A (Host Coordinator)', note: 'Audio capture & clock master', drift: 0 },
  { name: 'Phone B', note: 'Receivers', drift: 9.4 },
  { name: 'Phone C', note: 'Receivers', drift: -6.7 },
];

/** A made-up tune: loudness at any moment, 0–1. */
const tune = (t: number) => {
  const a = Math.sin(t * 0.55) * 0.5 + 0.5;
  const b = Math.sin(t * 0.21 + 1.3) * 0.5 + 0.5;
  const c = Math.sin(t * 1.37 + 0.4) * 0.5 + 0.5;
  return Math.pow(a * 0.5 + b * 0.3 + c * 0.2, 1.8);
};

/** Three phones play the same audio. Drift pulls them apart, compensation lines them up. */
export function HardPart() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [synced, setSynced] = useState(false);
  const target = useRef(1);
  target.current = synced ? 0 : 1;
  const kick = useRef<() => void>(() => undefined);

  useScene(root, (_flags, el) => {
    ScrollTrigger.create({
      trigger: el.querySelector('.sync'),
      start: 'top 38%',
      once: true,
      onEnter: () => setSynced(true),
    });
  });

  useEffect(() => kick.current(), [synced]);

  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let seen = false;
    let drift = 1;
    let w = 0;
    let h = 0;
    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      const gap = w < 620 ? 9 : 13;
      const cols = Math.ceil(w / gap) + 1;
      const lane = h / 3;
      const half = Math.floor((lane * 0.42) / gap);
      const time = still ? 12 : now / 260;
      phones.forEach((phone, row) => {
        ctx.beginPath();
        const mid = lane * (row + 0.5);
        for (let c = 0; c < cols; c++) {
          const x = c * gap;
          const loud = tune(c * 0.34 - time + phone.drift * drift) * (half + 0.6);
          for (let k = -half; k <= half; k++) {
            const r = Math.max(0, Math.min(1, loud - Math.abs(k) + 0.55)) * gap * 0.44;
            const size = k === 0 ? Math.max(r, gap * 0.1) : r;
            if (size < 0.3) continue;
            ctx.moveTo(x + size, mid + k * gap);
            ctx.arc(x, mid + k * gap, size, 0, 6.2832);
          }
        }
        ctx.fillStyle = row === 0 ? '#101827' : '#2f6fc4';
        ctx.fill();
      });
    };
    const tick = (now: number) => {
      raf = 0;
      if (!seen) return;
      drift += (target.current - drift) * (still ? 1 : 0.035);
      draw(now);
      if (!still) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    kick.current = wake;
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
    });
    io.observe(cv);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <section ref={root} className="hard" data-nav="projects" data-tone="snow" aria-labelledby="hard-heading">
      <div className="hard-copy">
        <h2 id="hard-heading">The Hard Part</h2>
        <p>{soundmesh.theHardPart}</p>
      </div>
      <figure className="sync">
        <figcaption>
          <span>Zero-Cloud Audio Broadcast Flow</span>
          <button
            type="button"
            className="switch"
            role="switch"
            aria-checked={synced}
            onClick={() => setSynced((s) => !s)}
          >
            <i aria-hidden="true" />
            Monotonic clock drift compensation
          </button>
        </figcaption>
        <div className="sync-lanes">
          <canvas
            ref={canvas}
            role="img"
            aria-label={
              synced
                ? 'Illustration: three phones play the same sound wave in line.'
                : 'Illustration: three phones play the same sound wave out of step.'
            }
          />
          <ul>
            {phones.map((p) => (
              <li key={p.name}>
                <b>{p.name}</b>
                <span>{p.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </figure>
    </section>
  );
}
