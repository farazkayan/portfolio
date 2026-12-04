import React, { useEffect, useRef } from 'react';
import { useRive, Layout, Fit, Alignment } from '@rive-app/react-canvas';

export interface RiveCatCanvasProps {
  isHobbiesVisible: boolean;
  cardRef: React.RefObject<HTMLElement | null>;
}

const RIVE_STATE_MACHINE = 'State Machine 1';

const RiveCatCanvas: React.FC<RiveCatCanvasProps> = ({
  isHobbiesVisible,
  cardRef,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const latestPos = useRef<{ x: number; y: number } | null>(null);
  const cachedRects = useRef<{ card: DOMRect; canvas: DOMRect } | null>(null);
  const rafId = useRef<number | null>(null);
  const isPointerInside = useRef(false);

  const { rive, RiveComponent } = useRive({
    src: '/cat-following-the-mouse.riv',
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  });

  // Pause Rive animation loop when Hobbies section leaves viewport, resume when visible
  useEffect(() => {
    if (!rive) return;
    if (isHobbiesVisible) {
      rive.play();
    } else {
      rive.pause();
    }
  }, [rive, isHobbiesVisible]);

  // Clean up Rive instance when component unmounts
  useEffect(() => {
    return () => {
      if (rive) {
        rive.cleanup();
      }
    };
  }, [rive]);

  const dispatchToRive = (
    clientX: number,
    clientY: number,
    type: 'mouseover' | 'mousemove' | 'mouseout'
  ) => {
    const canvas = containerRef.current?.querySelector(
      'canvas'
    ) as HTMLCanvasElement | null;
    if (!canvas) return;

    const event = new MouseEvent(type, {
      clientX,
      clientY,
      bubbles: true,
      cancelable: true,
      view: window,
      buttons: 0,
    });

    canvas.dispatchEvent(event);
  };

  useEffect(() => {
    if (!isHobbiesVisible || !rive || !cardRef.current) return;

    const card = cardRef.current;

    const refreshRects = () => {
      const canvas = containerRef.current?.querySelector(
        'canvas'
      ) as HTMLCanvasElement | null;
      if (!canvas) {
        cachedRects.current = null;
        return null;
      }
      const rects = {
        card: card.getBoundingClientRect(),
        canvas: canvas.getBoundingClientRect(),
      };
      cachedRects.current = rects;
      return rects;
    };

    const invalidateRects = () => {
      cachedRects.current = null;
    };

    const mapPointerToCanvas = (
      clientX: number,
      clientY: number,
      rects: { card: DOMRect; canvas: DOMRect }
    ) => {
      const { card: cardRect, canvas: canvasRect } = rects;
      if (
        cardRect.width <= 0 ||
        cardRect.height <= 0 ||
        canvasRect.width <= 0 ||
        canvasRect.height <= 0
      ) {
        return null;
      }

      const normalizedX = Math.max(
        0,
        Math.min(1, (clientX - cardRect.left) / cardRect.width)
      );
      const normalizedY = Math.max(
        0,
        Math.min(1, (clientY - cardRect.top) / cardRect.height)
      );

      return {
        targetX: canvasRect.left + canvasRect.width * (0.12 + normalizedX * 0.76),
        targetY: canvasRect.top + canvasRect.height * (0.12 + normalizedY * 0.76),
      };
    };

    const updateRivePosition = () => {
      rafId.current = null;
      if (!latestPos.current || !isPointerInside.current) return;

      const rects = cachedRects.current ?? refreshRects();
      if (!rects) return;

      const mapped = mapPointerToCanvas(
        latestPos.current.x,
        latestPos.current.y,
        rects
      );
      if (!mapped) return;

      dispatchToRive(mapped.targetX, mapped.targetY, 'mousemove');
    };

    const handlePointerEnter = (event: PointerEvent) => {
      isPointerInside.current = true;
      latestPos.current = { x: event.clientX, y: event.clientY };

      const rects = refreshRects();
      if (!rects) return;

      const mapped = mapPointerToCanvas(event.clientX, event.clientY, rects);
      if (!mapped) return;

      dispatchToRive(mapped.targetX, mapped.targetY, 'mouseover');
      dispatchToRive(mapped.targetX, mapped.targetY, 'mousemove');
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!isPointerInside.current) return;
      latestPos.current = { x: event.clientX, y: event.clientY };

      if (rafId.current === null) {
        rafId.current = requestAnimationFrame(updateRivePosition);
      }
    };

    const handlePointerLeave = () => {
      isPointerInside.current = false;
      latestPos.current = null;

      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }

      const rects = cachedRects.current ?? refreshRects();
      if (!rects) return;

      dispatchToRive(
        rects.canvas.left - 100,
        rects.canvas.top - 100,
        'mouseout'
      );
    };

    card.addEventListener('pointerenter', handlePointerEnter);
    card.addEventListener('pointermove', handlePointerMove, { passive: true });
    card.addEventListener('pointerleave', handlePointerLeave);
    card.addEventListener('pointercancel', handlePointerLeave);
    window.addEventListener('scroll', invalidateRects, { passive: true });
    window.addEventListener('resize', invalidateRects, { passive: true });

    return () => {
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
      card.removeEventListener('pointerenter', handlePointerEnter);
      card.removeEventListener('pointermove', handlePointerMove);
      card.removeEventListener('pointerleave', handlePointerLeave);
      card.removeEventListener('pointercancel', handlePointerLeave);
      window.removeEventListener('scroll', invalidateRects);
      window.removeEventListener('resize', invalidateRects);
    };
  }, [isHobbiesVisible, rive, cardRef]);

  return (
    <div
      ref={containerRef}
      className="h-[135%] w-[135%] shrink-0 pointer-events-none flex items-center justify-center"
    >
      <RiveComponent className="w-full h-full" />
    </div>
  );
};

export default RiveCatCanvas;
