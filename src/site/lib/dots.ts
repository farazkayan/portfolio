import { decodeMorphBinary, MORPH_STRIDE } from '../../utils/portraitMorph';

/** One halftone picture. Coordinates are in the picture's own units. */
export interface DotShape {
  x: Float32Array;
  y: Float32Array;
  r: Float32Array;
  c: Uint8Array;
  colours: string[];
}

export interface DotSet {
  count: number;
  shapes: DotShape[];
  /** 0–1 per dot: how late it leaves for the next picture. */
  delay: Float32Array;
}

/** Where a picture sits on the canvas, in CSS px. */
export interface Place {
  scale: number;
  x: number;
  y: number;
}

let portrait: Promise<DotSet> | null = null;
let logos: Promise<DotSet> | null = null;

async function readBin(url: string): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.arrayBuffer();
}

/** The two childhood portraits, 720 × 960 units. */
export function loadPortrait(): Promise<DotSet> {
  portrait ??= readBin('/halftone-morph.bin')
    .then((buffer) => decodeMorphBinary(buffer))
    .then(({ data, particleCount: n }) => {
      const make = (): DotShape => ({
        x: new Float32Array(n),
        y: new Float32Array(n),
        r: new Float32Array(n),
        c: new Uint8Array(n),
        colours: ['#101827'],
      });
      const a = make();
      const b = make();
      const delay = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const k = i * MORPH_STRIDE;
        a.x[i] = data[k];
        a.y[i] = data[k + 1];
        a.r[i] = data[k + 2];
        b.x[i] = data[k + 3];
        b.y[i] = data[k + 4];
        b.r[i] = data[k + 5];
        delay[i] = data[k + 8];
      }
      return { count: n, shapes: [a, b], delay };
    })
    .catch((err) => {
      portrait = null;
      throw err;
    });
  return portrait;
}

const LOGO_COLOURS = [['#222222'], ['#c9a35f'], ['#2b1a4d', '#b394fd', '#5ef5e8', '#8fb0ff']];

/** SoundMesh, Avero and Nexus. Centred on 0,0 with the longest side 1 unit. */
export function loadLogos(): Promise<DotSet> {
  logos ??= readBin('/logo-dots.bin')
    .then((buffer) => {
      const raw = new Int16Array(buffer);
      const n = raw[0];
      const shapes = LOGO_COLOURS.map((colours, s): DotShape => {
        const shape: DotShape = {
          x: new Float32Array(n),
          y: new Float32Array(n),
          r: new Float32Array(n),
          c: new Uint8Array(n),
          colours,
        };
        for (let i = 0; i < n; i++) {
          const k = 1 + (s * n + i) * 4;
          shape.x[i] = raw[k] / 10000;
          shape.y[i] = raw[k + 1] / 10000;
          shape.r[i] = raw[k + 2] / 100000;
          shape.c[i] = raw[k + 3];
        }
        return shape;
      });
      const delay = new Float32Array(n);
      for (let i = 0; i < n; i++) delay[i] = (((i * 7919) % 997) / 997) * 0.55 + (i / n) * 0.45;
      return { count: n, shapes, delay };
    })
    .catch((err) => {
      logos = null;
      throw err;
    });
  return logos;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function mix(a: string, b: string, t: number): string {
  if (a === b || t <= 0) return a;
  if (t >= 1) return b;
  const p = rgb(a);
  const q = rgb(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`;
}

interface FieldOptions {
  place: (shape: number, width: number, height: number) => Place;
  /** Moves a dot while its picture is on show. Return the new y, in picture units. */
  live?: (shape: number, x: number, y: number, seconds: number) => number;
  still?: boolean;
}

/**
 * Draws a DotSet on a canvas and carries the same dots from one picture to the
 * next. It only repaints when the progress, pointer or live motion changes.
 */
export class DotField {
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private w = 0;
  private h = 0;
  private seen = false;
  private target = 0;
  private shown = 0;
  private born = 0;
  private px = -1e4;
  private py = -1e4;
  private push = 0;
  private pushTo = 0;
  private cleanup: Array<() => void> = [];

  constructor(
    private canvas: HTMLCanvasElement,
    private set: DotSet,
    private o: FieldOptions,
  ) {
    this.ctx = canvas.getContext('2d')!;
    const ro = new ResizeObserver(() => this.measure());
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      if (this.seen) this.wake();
    });
    io.observe(canvas);
    this.cleanup.push(() => ro.disconnect(), () => io.disconnect());

    if (!o.still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const move = (e: PointerEvent) => {
        if (!this.seen) return;
        const b = canvas.getBoundingClientRect();
        this.px = e.clientX - b.left;
        this.py = e.clientY - b.top;
        this.pushTo = this.px >= 0 && this.py >= 0 && this.px <= b.width && this.py <= b.height ? 1 : 0;
        this.wake();
      };
      addEventListener('pointermove', move, { passive: true });
      this.cleanup.push(() => removeEventListener('pointermove', move));
    }
    this.measure();
  }

  /** 0 is the first picture, 1 the second. Fractions are between the two. */
  set progress(value: number) {
    const p = Math.max(0, Math.min(this.set.shapes.length - 1, value));
    if (p === this.target) return;
    this.target = p;
    this.wake();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.cleanup.forEach((fn) => fn());
  }

  private measure() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = this.canvas.clientWidth;
    this.h = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.w && this.h) this.draw(performance.now());
  }

  private wake() {
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.raf = 0;
    if (!this.seen || !this.w) return;
    if (!this.born) this.born = now;
    this.shown += (this.target - this.shown) * (this.o.still ? 1 : 0.16);
    if (Math.abs(this.target - this.shown) < 0.0006) this.shown = this.target;
    this.push += (this.pushTo - this.push) * 0.12;
    if (Math.abs(this.pushTo - this.push) < 0.004) this.push = this.pushTo;
    this.draw(now);
    const arriving = !this.o.still && now - this.born < 1700;
    const live = this.o.live && !this.o.still;
    if (arriving || live || this.shown !== this.target || this.push !== this.pushTo) this.wake();
  };

  private draw(now: number) {
    const { ctx, w, h, set, o } = this;
    ctx.clearRect(0, 0, w, h);
    const p = this.shown;
    const i0 = Math.min(set.shapes.length - 1, Math.floor(p));
    const i1 = Math.min(set.shapes.length - 1, i0 + 1);
    const f = p - i0;
    const A = set.shapes[i0];
    const B = set.shapes[i1];
    const a = o.place(i0, w, h);
    const b = o.place(i1, w, h);
    const age = o.still ? 1 : this.born ? Math.min(1, (now - this.born) / 1700) : 0;
    const sec = now / 1000;
    const swirl = Math.min(w, h) * 0.09;
    const reach = Math.min(130, w * 0.14);
    const paths = new Map<number, Path2D>();

    for (let i = 0; i < set.count; i++) {
      const wait = set.delay[i] * 0.42;
      const raw = f <= 0 ? 0 : Math.max(0, Math.min(1, (f - wait) / 0.58));
      const t = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      let ay = A.y[i];
      let by = B.y[i];
      if (o.live && !o.still) {
        ay += (o.live(i0, A.x[i], ay, sec) - ay) * (1 - t);
        by += (o.live(i1, B.x[i], by, sec) - by) * t;
      }
      const x0 = a.x + A.x[i] * a.scale;
      const y0 = a.y + ay * a.scale;
      const x1 = b.x + B.x[i] * b.scale;
      const y1 = b.y + by * b.scale;
      const arc = Math.sin(raw * Math.PI) * swirl;
      const spin = i * 2.39996;
      let x = x0 + (x1 - x0) * t + Math.cos(spin) * arc;
      let y = y0 + (y1 - y0) * t + Math.sin(spin) * arc;
      let r = A.r[i] * a.scale * (1 - t) + B.r[i] * b.scale * t;

      if (age < 1) {
        const e = Math.max(0, Math.min(1, (age - set.delay[i] * 0.5) / 0.5));
        const k = 1 - Math.pow(1 - e, 3);
        r *= k;
        y += (1 - k) * h * 0.05;
      }
      if (this.push > 0) {
        const dx = x - this.px;
        const dy = y - this.py;
        const d2 = dx * dx + dy * dy;
        if (d2 < reach * reach) {
          const d = Math.sqrt(d2) + 0.01;
          const k = (1 - d / reach) ** 2 * 46 * this.push;
          x += (dx / d) * k;
          y += (dy / d) * k;
        }
      }
      if (r < 0.2 || x < -r || y < -r || x > w + r || y > h + r) continue;
      const step = A.colours[A.c[i]] === B.colours[B.c[i]] ? 0 : Math.round(t * 8);
      const key = A.c[i] * 100 + B.c[i] * 10 + step;
      let path = paths.get(key);
      if (!path) paths.set(key, (path = new Path2D()));
      path.moveTo(x + r, y);
      path.arc(x, y, r, 0, 6.2832);
    }
    for (const [key, path] of paths) {
      const ca = A.colours[Math.floor(key / 100)];
      const cb = B.colours[Math.floor((key % 100) / 10)];
      ctx.fillStyle = mix(ca, cb, (key % 10) / 8);
      ctx.fill(path);
    }
  }
}
