import { Fragment, useRef } from 'react';
import { gsap, ScrollTrigger, useScene } from '../lib/scene';

interface MarqueeProps {
  items: string[];
  /** 1 runs left, -1 runs right. */
  direction?: 1 | -1;
  /** Seconds for one full pass. */
  seconds?: number;
  className?: string;
}

/** One line of type on a loop. Scrolling speeds it up, and scrolling back turns it round. */
export function Marquee({ items, direction = 1, seconds = 26, className = '' }: MarqueeProps) {
  const root = useRef<HTMLDivElement>(null);

  useScene(root, ({ motion }, el) => {
    if (!motion) return;
    const track = el.querySelector('.mq-track');
    const loop = gsap.fromTo(
      track,
      { xPercent: direction === 1 ? 0 : -50 },
      { xPercent: direction === 1 ? -50 : 0, duration: seconds, ease: 'none', repeat: -1 },
    );
    loop.totalTime(seconds * 100);
    const speed = gsap.quickTo(loop, 'timeScale', { duration: 0.5, ease: 'power2.out' });
    let settle = 0;
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
      onUpdate: (self) => {
        const v = gsap.utils.clamp(-5, 5, self.getVelocity() / 420);
        speed(Math.sign(v || 1) * (1 + Math.abs(v)));
        clearTimeout(settle);
        settle = window.setTimeout(() => speed(Math.sign(v || 1)), 140);
      },
    });
    if (!st.isActive) loop.pause();
    return () => clearTimeout(settle);
  });

  const row = (copy: number) => (
    <span className="mq-row" key={copy}>
      {items.map((item) => (
        <Fragment key={item}>
          <span>{item}</span>
          <i className="mq-dot" />
        </Fragment>
      ))}
    </span>
  );

  return (
    <div ref={root} className={`mq ${className}`}>
      <p className="sr">{items.join(', ')}</p>
      <div className="mq-track" aria-hidden="true">
        {[0, 1, 2, 3].map(row)}
      </div>
    </div>
  );
}
