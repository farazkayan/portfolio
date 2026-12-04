import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  decodeMorphBinary,
  easeOutCubic,
  interpolateMorphProgress,
} from '../src/utils/portraitMorph';
import { MORPH_DATA, PARTICLE_COUNT } from '../src/data/halftoneMorphData';

describe('portraitMorph utilities', () => {
  it('easeOutCubic clamps inputs and eases monotonically from 0 to 1', () => {
    assert.equal(easeOutCubic(-0.5), 0);
    assert.equal(easeOutCubic(0), 0);
    assert.equal(easeOutCubic(1), 1);
    assert.equal(easeOutCubic(1.5), 1);

    const quarter = easeOutCubic(0.25);
    const half = easeOutCubic(0.5);
    assert.ok(quarter > 0.25 && quarter < half);
    assert.equal(half, 0.875);
  });

  it('interpolateMorphProgress handles zero duration and completion cleanly', () => {
    assert.deepEqual(interpolateMorphProgress(0, 1, 0, 0), { progress: 1, done: true });
    const mid = interpolateMorphProgress(0, 1, 500, 1000);
    assert.equal(mid.done, false);
    assert.equal(mid.progress, 0.875);
    assert.deepEqual(interpolateMorphProgress(0, 1, 1200, 1000), { progress: 1, done: true });
  });

  it('decodes public/halftone-morph.bin within 0.05px of original MORPH_DATA', () => {
    const binPath = path.resolve(process.cwd(), 'public/halftone-morph.bin');
    const raw = fs.readFileSync(binPath);
    const ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
    const decoded = decodeMorphBinary(ab);

    assert.equal(decoded.particleCount, PARTICLE_COUNT);
    assert.equal(decoded.data.length, MORPH_DATA.length);

    let maxDiff = 0;
    for (let i = 0; i < MORPH_DATA.length; i++) {
      const diff = Math.abs(decoded.data[i] - MORPH_DATA[i]);
      if (diff > maxDiff) maxDiff = diff;
    }
    assert.ok(maxDiff < 0.05, `Expected max quantization diff < 0.05, got ${maxDiff}`);
  });
});
