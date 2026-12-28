import { useRef } from 'react';
import { gsap, useScene } from '../lib/scene';

const quote = 'Technology is the future. You should grow with the tech.'.split(' ');

/** The line grows as it goes. */
export function Going() {
  const root = useRef<HTMLElement>(null);

  useScene(root, ({ motion }) => {
    if (!motion) return;
    gsap.from('.grow span', {
      scale: 0.3,
      opacity: 0,
      transformOrigin: '0% 100%',
      stagger: 0.12,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.grow', start: 'top 95%', end: 'bottom 82%', scrub: 0.5 },
    });
  });

  return (
    <section ref={root} className="going" data-tone="snow" aria-labelledby="going-heading">
      <blockquote className="grow">
        <p>
          {quote.map((w, i) => (
            <span key={i} style={{ ['--g' as string]: i / (quote.length - 1) }}>
              {i === 0 && '“'}
              {w}
              {i === quote.length - 1 && '”'}{' '}
            </span>
          ))}
        </p>
      </blockquote>
      <div className="going-copy">
        <h2 id="going-heading">Where I’m going</h2>
        <p>
          I eventually want to build businesses. Technology isn’t just something I want to study—it’s
          something I want to actually use to build things people want. I don’t have it all figured out
          yet, but growing with the tech feels like the right direction.
        </p>
      </div>
    </section>
  );
}
