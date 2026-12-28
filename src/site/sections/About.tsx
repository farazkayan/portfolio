import { Fragment, useRef } from 'react';
import { gsap, useScene } from '../lib/scene';

const story = [
  'I’m a student based in Dhaka. I didn’t get into tech with a corporate master plan or a resume checklist. I just found myself constantly noticing everyday friction—like wanting synchronized audio across our phones when we didn’t have a speaker, or wanting a fast desktop utility that didn’t hog memory—and deciding to solve it myself.',
  'While I study Python in class, the engineering that actually stuck came from hands-on debugging: diagnosing TCP packet drift over local Wi-Fi and collaborating with friends on real builds. Curiosity, real technical problems, and having the persistence to fix what breaks matter far more to me than impressive-sounding jargon.',
];

export function About() {
  const root = useRef<HTMLElement>(null);

  useScene(root, ({ motion }, el) => {
    if (!motion) return;
    gsap.from('.about-head .w', {
      yPercent: 110,
      rotate: 5,
      stagger: 0.06,
      duration: 0.9,
      ease: 'power4.out',
      scrollTrigger: { trigger: '.about-head', start: 'top 82%' },
    });
    el.querySelectorAll('.story p').forEach((p) => {
      gsap.fromTo(
        p.querySelectorAll('span'),
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: p, start: 'top 98%', end: 'bottom 84%', scrub: true },
        },
      );
    });
  });

  return (
    <section ref={root} id="about" className="about" data-tone="snow" aria-labelledby="about-heading">
      <h2 id="about-heading" className="about-head">
        {'I learn best by actually building things.'.split(' ').map((w, i) => (
          <Fragment key={i}>
            <span className="clip">
              <span className="w">{w}</span>
            </span>{' '}
          </Fragment>
        ))}
      </h2>
      <div className="story">
        <h3>How this started</h3>
        {story.map((p) => (
          <p key={p.slice(0, 20)}>
            {p.split(' ').map((w, i) => (
              <span key={i}>{w} </span>
            ))}
          </p>
        ))}
      </div>
    </section>
  );
}
