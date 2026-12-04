export const MORPH_STRIDE = 9;
export const MORPH_QUANT_SCALES = [16, 16, 1000, 16, 16, 1000, 16, 16, 10000] as const;

export function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const inv = 1 - clamped;
  return 1 - inv * inv * inv;
}

export function interpolateMorphProgress(
  from: number,
  to: number,
  elapsedMs: number,
  durationMs: number
): { progress: number; done: boolean } {
  if (durationMs <= 0) {
    return { progress: to, done: true };
  }
  const rawT = Math.max(0, Math.min(1, elapsedMs / durationMs));
  const eased = easeOutCubic(rawT);
  return {
    progress: from + (to - from) * eased,
    done: rawT >= 1,
  };
}

export function decodeMorphBinary(buffer: ArrayBuffer): {
  data: Float32Array;
  particleCount: number;
} {
  const quantized = new Int16Array(buffer);
  const particleCount = Math.floor(quantized.length / MORPH_STRIDE);
  const data = new Float32Array(particleCount * MORPH_STRIDE);

  for (let i = 0; i < particleCount; i++) {
    const base = i * MORPH_STRIDE;
    for (let j = 0; j < MORPH_STRIDE; j++) {
      data[base + j] = quantized[base + j] / MORPH_QUANT_SCALES[j];
    }
  }

  return { data, particleCount };
}
