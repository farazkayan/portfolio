import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  decodeMorphBinary,
  interpolateMorphProgress,
  MORPH_STRIDE,
} from '../utils/portraitMorph';

interface ChildhoodPortraitProps {
  className?: string;
}

interface LoadedMorphPayload {
  data: Float32Array;
  particleCount: number;
}

let cachedMorphPromise: Promise<LoadedMorphPayload> | null = null;

function loadMorphDataOnce(): Promise<LoadedMorphPayload> {
  if (!cachedMorphPromise) {
    cachedMorphPromise = fetch('/halftone-morph.bin')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.arrayBuffer();
      })
      .then((buffer) => decodeMorphBinary(buffer))
      .catch(async () => {
        const mod = await import('../data/halftoneMorphData');
        return {
          data: mod.MORPH_DATA,
          particleCount: mod.PARTICLE_COUNT,
        };
      });
  }
  return cachedMorphPromise;
}

const LOGICAL_WIDTH = 720;
const LOGICAL_HEIGHT = 960;

export const ChildhoodPortrait: React.FC<ChildhoodPortraitProps> = ({ className = '' }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const morphPayloadRef = useRef<LoadedMorphPayload | null>(null);
  const tweenRafRef = useRef<number | null>(null);
  const animProgressRef = useRef(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // -------------------------------------------------------------------------
  // High-performance batched Path2D frame renderer (60+ FPS, dynamically scaled)
  // -------------------------------------------------------------------------
  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const payload = morphPayloadRef.current;
    if (!canvas || !payload) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const t = animProgressRef.current;
    const scaleX = canvas.width / LOGICAL_WIDTH;
    const scaleY = canvas.height / LOGICAL_HEIGHT;

    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    ctx.fillStyle = '#eae6de';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const staggerWindow = 0.38;
    const invWindow = 1 - staggerWindow;

    const baseColor = '#101827';
    const scatterColor = '#3b1d5a';

    const basePath = new Path2D();
    const scatterPath = new Path2D();
    let hasScatter = false;

    const { data, particleCount } = payload;

    for (let i = 0; i < particleCount; i++) {
      const idx = i * MORPH_STRIDE;
      const x1 = data[idx];
      const y1 = data[idx + 1];
      const r1 = data[idx + 2];
      const x2 = data[idx + 3];
      const y2 = data[idx + 4];
      const r2 = data[idx + 5];
      const sx = data[idx + 6];
      const sy = data[idx + 7];
      const delay = data[idx + 8];

      const localT = Math.max(0, Math.min(1, (t - delay * staggerWindow) / invWindow));
      const ease =
        localT < 0.5
          ? 4 * localT * localT * localT
          : 1 - Math.pow(-2 * localT + 2, 3) / 2;

      const arc = prefersReducedMotion ? 0 : Math.sin(localT * Math.PI);

      const x = x1 + (x2 - x1) * ease + sx * arc;
      const y = y1 + (y2 - y1) * ease + sy * arc;
      const r = Math.max(0, r1 + (r2 - r1) * ease);

      if (r > 0.15) {
        if (arc > 0.35) {
          hasScatter = true;
          scatterPath.moveTo(x + r, y);
          scatterPath.arc(x, y, r, 0, Math.PI * 2);
        } else {
          basePath.moveTo(x + r, y);
          basePath.arc(x, y, r, 0, Math.PI * 2);
        }
      }
    }

    ctx.fillStyle = baseColor;
    ctx.fill(basePath);

    if (hasScatter) {
      ctx.fillStyle = scatterColor;
      ctx.fill(scatterPath);
    }
  }, []);

  const syncCanvasDimensions = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cssWidth = rect.width > 0 ? rect.width : 240;
    const targetWidth = Math.min(Math.round(LOGICAL_WIDTH * dpr), Math.max(240, Math.round(cssWidth * dpr)));
    const targetHeight = Math.round((targetWidth * LOGICAL_HEIGHT) / LOGICAL_WIDTH);

    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }
  }, []);

  // -------------------------------------------------------------------------
  // Load binary halftone payload asynchronously after initial paint
  // -------------------------------------------------------------------------
  useEffect(() => {
    let active = true;
    let resizeRaf: number | null = null;
    let initRaf: number | null = null;

    const paintWhenReady = () => {
      if (!active) return;
      syncCanvasDimensions();
      renderFrame();
    };

    initRaf = window.requestAnimationFrame(() => {
      loadMorphDataOnce().then((payload) => {
        if (!active) return;
        morphPayloadRef.current = payload;
        paintWhenReady();
      });
    });

    const handleResize = () => {
      if (resizeRaf !== null) return;
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = null;
        paintWhenReady();
      });
    };

    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      active = false;
      window.removeEventListener('resize', handleResize);
      if (initRaf !== null) window.cancelAnimationFrame(initRaf);
      if (resizeRaf !== null) window.cancelAnimationFrame(resizeRaf);
      if (tweenRafRef.current !== null) {
        window.cancelAnimationFrame(tweenRafRef.current);
        tweenRafRef.current = null;
      }
    };
  }, [renderFrame, syncCanvasDimensions]);

  // -------------------------------------------------------------------------
  // Parallax on mouse move (desktop fine-pointer only)
  // -------------------------------------------------------------------------
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReducedMotion || isTouchDevice) return;

    const container = containerRef.current;
    if (!container) return;

    let rafId: number | null = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const updateParallax = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      if (container) {
        container.style.setProperty('--parallax-x', `${currentX.toFixed(2)}px`);
        container.style.setProperty('--parallax-y', `${currentY.toFixed(2)}px`);
      }
      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        rafId = requestAnimationFrame(updateParallax);
      } else {
        rafId = null;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const normX = (e.clientX - innerWidth / 2) / (innerWidth / 2);
      const normY = (e.clientY - innerHeight / 2) / (innerHeight / 2);
      targetX = normX * 4;
      targetY = normY * 4;
      if (!rafId) rafId = requestAnimationFrame(updateParallax);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // -------------------------------------------------------------------------
  // Zero-dependency cubic ease-out morph transition (replaces GSAP)
  // -------------------------------------------------------------------------
  const triggerMorph = useCallback(
    (toHoverState: boolean) => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const durationMs = prefersReducedMotion ? 180 : 1150;
      const targetValue = toHoverState ? 1 : 0;
      const startValue = animProgressRef.current;

      setIsHovered(toHoverState);
      setIsAnimating(true);

      if (tweenRafRef.current !== null) {
        window.cancelAnimationFrame(tweenRafRef.current);
        tweenRafRef.current = null;
      }

      const startTime = performance.now();

      const step = (now: number) => {
        const { progress, done } = interpolateMorphProgress(
          startValue,
          targetValue,
          now - startTime,
          durationMs
        );
        animProgressRef.current = progress;
        renderFrame();

        if (!done) {
          tweenRafRef.current = window.requestAnimationFrame(step);
        } else {
          tweenRafRef.current = null;
          setIsAnimating(false);
        }
      };

      tweenRafRef.current = window.requestAnimationFrame(step);
    },
    [renderFrame]
  );

  const handlePointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') {
      triggerMorph(true);
    }
  };

  const handlePointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') {
      triggerMorph(false);
    }
  };

  const handleClick = () => {
    triggerMorph(!isHovered);
  };

  return (
    <div
      ref={containerRef}
      className={`group relative select-none transition-transform duration-500 ease-out motion-reduce:transition-none ${className}`}
      style={{
        transform: 'translate3d(var(--parallax-x, 0px), var(--parallax-y, 0px), 0)',
      }}
    >
      {/* Soft ambient violet glow behind the portrait card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 sm:-inset-3 -z-10 rounded-[2rem] bg-purple-500/12 blur-2xl transition-opacity duration-500 group-hover:bg-purple-500/22"
      />

      {/* Main Photo Card Container */}
      <div
        className={`photo-card relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#f4f1ea] border border-white/25 p-2.5 sm:p-3 shadow-[0_20px_50px_rgba(0,0,0,0.55)] transition-all duration-300 group-hover:shadow-[0_24px_56px_rgba(192,132,252,0.18)] group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 active:scale-[0.99] motion-reduce:active:scale-100 cursor-pointer focus-within:ring-2 focus-within:ring-purple-400 focus-within:ring-offset-2 focus-within:ring-offset-[#141418] ${
          isAnimating ? 'will-change-transform' : ''
        }`}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        {/* Subtle halftone paper texture overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#0000000a_1px,transparent_1px)] [background-size:6px_6px] opacity-70 z-10"
        />

        {/* 60FPS Halftone Morphing Canvas with fixed aspect ratio — native button covers entire card via ::after */}
        <button
          type="button"
          onClick={handleClick}
          aria-pressed={isHovered}
          aria-label="Interactive morphing halftone childhood portrait. Hover, tap, or press Enter to transform."
          className="block w-full p-0 m-0 border-0 bg-transparent text-left cursor-pointer focus-visible:outline-none after:content-[''] after:absolute after:inset-0 after:z-20"
        >
          <span className="block relative aspect-[3/4] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-[#eae6de] ring-1 ring-black/[0.06]">
            <canvas
              ref={canvasRef}
              className="w-full h-full object-cover block pointer-events-none"
              aria-hidden="true"
            />
          </span>
        </button>

        {/* Minimal editorial caption with micro-interaction (sibling outside button) */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-2 sm:mt-2.5 flex items-center justify-between px-1 text-[10px] sm:text-[11px] font-mono select-none"
        >
          <span className="tracking-widest uppercase text-zinc-800 font-medium transition-colors duration-300 group-hover:text-purple-900">
            ME
          </span>
          <span className="text-zinc-700 tracking-wider text-[9px] uppercase transition-opacity duration-300 opacity-85 group-hover:opacity-100">
            {isHovered ? 'State II' : 'Hover / Tap'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChildhoodPortrait;
