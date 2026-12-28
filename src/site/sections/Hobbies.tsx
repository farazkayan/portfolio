import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { gsap, useScene } from '../lib/scene';

const RiveCatCanvas = lazy(() => import('../../components/RiveCatCanvas'));

const others = [
  {
    name: 'Gaming',
    mood: 'Relaxed & Indie',
    text: 'Chill and indie games to unwind. Stray, Stardew Valley, Minecraft. No competitive stress.',
  },
  {
    name: 'Anime',
    mood: 'Stories & Art',
    text: 'Great stories and beautiful animation. Just a nice way to disconnect from the terminal.',
  },
  {
    name: 'Side Quests',
    mood: 'Curiosity & Exploration',
    text: '“That sounds cool. I have the time and tools. Why not?”',
  },
];

/** Drawn cat for touch screens, reduced motion and while the live one loads. */
const CatStill = () => (
  <svg viewBox="0 0 120 120" aria-hidden="true">
    <path d="M32 54 28 24l23 15M88 54l4-30-23 15" fill="#101827" />
    <ellipse cx="60" cy="66" rx="34" ry="29" fill="#101827" />
    <circle cx="47" cy="63" r="6" fill="#fff" />
    <circle cx="73" cy="63" r="6" fill="#fff" />
    <circle cx="48.5" cy="63" r="3" fill="#101827" />
    <circle cx="74.5" cy="63" r="3" fill="#101827" />
    <path d="M57 74h6l-3 3.4z" fill="#ffba23" />
  </svg>
);

export function Hobbies() {
  const root = useRef<HTMLElement>(null);
  const cat = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [canPlay, setCanPlay] = useState(false);

  useEffect(() => {
    setCanPlay(
      matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    const io = new IntersectionObserver(
      ([e]) => setVisible(e.isIntersecting),
      { rootMargin: '250px 0px' },
    );
    // Fetched well ahead, so the cat is there before the visitor is.
    const early = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        early.disconnect();
      },
      { rootMargin: '1800px 0px' },
    );
    if (cat.current) {
      io.observe(cat.current);
      early.observe(cat.current);
    }
    return () => {
      io.disconnect();
      early.disconnect();
    };
  }, []);

  useScene(root, ({ motion }) => {
    if (!motion) return;
    gsap.from('.hob-row', {
      y: 48,
      stagger: 0.12,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.hob-rows', start: 'top 110%', end: 'top 86%', scrub: 0.3 },
    });
  });

  return (
    <section ref={root} id="hobbies" className="hob" data-tone="tulip" aria-labelledby="hob-heading">
      <p id="hob-heading" role="heading" aria-level={2} className="hob-head">
        Here’s what I do when I’m not building things.
      </p>
      <article ref={cat} className="cat">
        <div className="cat-stage" aria-hidden="true">
          {canPlay && near ? (
            <Suspense fallback={<CatStill />}>
              <RiveCatCanvas isHobbiesVisible={visible} cardRef={cat} />
            </Suspense>
          ) : (
            <CatStill />
          )}
        </div>
        <div className="cat-copy">
          <h3>Cats</h3>
          <p>I love cats. That’s basically the whole explanation.</p>
          {canPlay && <p className="small">move cursor</p>}
        </div>
      </article>
      <div className="hob-rows">
        {others.map((o) => (
          <article key={o.name} className="hob-row">
            <h3>{o.name}</h3>
            <p>{o.text}</p>
            <p className="small">{o.mood}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
