// Turns the three project logos into halftone dots for the Work section.
// Needs ffmpeg on PATH. Run from the project root: node scripts/build-logo-dots.mjs
// Output: public/logo-dots.bin, Int16: [count, then x, y, r, colour] per dot, three logos in order.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const SIZE = 400;
const COUNT = 1700;

const logos = [
  { file: 'public/soundmesh.png', colours: [[34, 34, 34]], bg: [244, 243, 238] },
  { file: 'public/avero.png', colours: [[184, 148, 84]], bg: [22, 22, 22] },
  {
    file: 'public/nexus.png',
    colours: [[53, 34, 90], [179, 148, 253], [94, 245, 232], [139, 163, 232]],
    bg: null,
  },
];

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

function read(file) {
  return execFileSync(
    'ffmpeg',
    ['-v', 'error', '-i', file, '-vf', `scale=${SIZE}:${SIZE}:flags=area`, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { maxBuffer: 1 << 26 },
  );
}

/** Colour index per pixel, or -1 for the logo's background. */
function classify(buf, logo) {
  const map = new Int8Array(SIZE * SIZE).fill(-1);
  for (let i = 0; i < map.length; i++) {
    const px = [buf[i * 3], buf[i * 3 + 1], buf[i * 3 + 2]];
    if (logo.bg) {
      if (dist(px, logo.colours[0]) < dist(px, logo.bg)) map[i] = 0;
    } else {
      const best = logo.colours.map((c, k) => [dist(px, c), k]).sort((a, b) => a[0] - b[0])[0];
      // Nexus's background gradient turns the diamond's blue in the lower left. Only count it on the right.
      const strayBlue = best[1] === 3 && i % SIZE < SIZE / 2;
      if (best[0] < 34 && !strayBlue) map[i] = best[1];
    }
  }
  return map;
}

function sample(map, step) {
  const dots = [];
  let row = 0;
  for (let y = step / 2; y < SIZE; y += step * 0.866, row++) {
    for (let x = step / 2 + (row % 2 ? step / 2 : 0); x < SIZE; x += step) {
      const votes = [0, 0, 0, 0];
      let total = 0;
      let hit = 0;
      const h = Math.max(1, Math.floor(step / 2));
      for (let dy = -h; dy <= h; dy++) {
        for (let dx = -h; dx <= h; dx++) {
          const px = Math.round(x + dx);
          const py = Math.round(y + dy);
          if (px < 0 || py < 0 || px >= SIZE || py >= SIZE) continue;
          total++;
          const c = map[py * SIZE + px];
          if (c >= 0) {
            votes[c]++;
            hit++;
          }
        }
      }
      const cover = hit / total;
      if (cover > 0.3) dots.push([x, y, step * 0.47 * Math.sqrt(cover), votes.indexOf(Math.max(...votes))]);
    }
  }
  return dots;
}

const out = [COUNT];
for (const logo of logos) {
  const map = classify(read(logo.file), logo);
  let step = 3;
  let dots = sample(map, step);
  while (dots.length > COUNT) dots = sample(map, (step += 0.05));
  const xs = dots.map((d) => d[0]);
  const ys = dots.map((d) => d[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const span = Math.max(x1 - x0, y1 - y0);
  const real = dots.length;
  // Spare dots sit at radius 0 on top of real ones, so every logo has the same count.
  while (dots.length < COUNT) {
    const d = dots[(dots.length * 7919) % real];
    dots.push([d[0], d[1], 0, d[3]]);
  }
  dots.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const [x, y, r, c] of dots) {
    out.push(
      Math.round(((x - (x0 + x1) / 2) / span) * 10000),
      Math.round(((y - (y0 + y1) / 2) / span) * 10000),
      Math.round((r / span) * 100000),
      c,
    );
  }
  console.log(logo.file, real, 'dots, step', step.toFixed(2));
}
writeFileSync('public/logo-dots.bin', Buffer.from(Int16Array.from(out).buffer));
