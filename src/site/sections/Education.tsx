import { useRef } from 'react';
import { gsap, useScene } from '../lib/scene';

const years = Array.from({ length: 10 }, (_, i) => 2015 + i);

export function Education() {
  const root = useRef<HTMLElement>(null);

  useScene(root, ({ motion }) => {
    if (!motion) return;
    gsap.fromTo(
      '.years i',
      { scale: 0.18 },
      {
        scale: 1,
        stagger: 0.5,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: '.years', start: 'top 85%', end: 'top 30%', scrub: 0.5 },
      },
    );
  });

  return (
    <section ref={root} id="education" className="edu" data-tone="snow" aria-labelledby="edu-heading">
      <h2 id="edu-heading">Academic Journey</h2>
      <div className="edu-grid">
        <div className="years" aria-hidden="true">
          {years.map((y) => (
            <i key={y} data-now={y === 2024 || undefined} />
          ))}
        </div>
        <article>
          <p className="edu-when">2015 — 2024</p>
          <img src="/yale-sm.webp" alt="Yale International School Logo" width="96" height="96" loading="lazy" />
          <h3>Yale International School</h3>
          <p>Nine years of early education. Basically where I figured out how to learn.</p>
        </article>
        <article>
          <p className="edu-when">
            2024 — Present <span>(still figuring it out)</span>
          </p>
          <img
            src="/mastermind-sm.webp"
            alt="Mastermind English Medium School Logo"
            width="96"
            height="96"
            loading="lazy"
          />
          <h3>Mastermind English Medium School</h3>
          <p>
            Where I’m at right now. Learning Python for class, and spending the rest of my time building
            software projects.
          </p>
        </article>
      </div>
    </section>
  );
}
