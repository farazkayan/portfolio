import { useRef } from 'react';
import { photographyData } from '../../data/photographyData';
import { go } from '../lib/route';
import { gsap, useScene } from '../lib/scene';

export const smallPhoto = (url: string) => url.replace('/web/', '/web-sm/');

/** Every photo at once on wide screens. Phones swipe the row. */
export function Photos() {
  const root = useRef<HTMLElement>(null);

  useScene(root, ({ motion, wide }) => {
    if (!motion || !wide) return;
    gsap.from('.strip figure', {
      yPercent: 18,
      stagger: 0.12,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.strip', start: 'top 95%', end: 'top 45%', scrub: 0.5 },
    });
  });

  return (
    <section ref={root} className="photos" data-nav="hobbies" data-tone="snow" aria-labelledby="photos-heading">
      <div className="photos-copy">
        <h2 id="photos-heading">Photography</h2>
        <p>Taking pictures of things and capturing moments that just feel right.</p>
        <a className="btn btn-solid" href="/photography" onClick={(e) => go(e, '/photography')}>
          Explore photography
        </a>
      </div>
      <div className="strip">
        {photographyData.map((p) => (
          <figure key={p.id} style={{ ['--ar' as string]: p.aspectRatioValue }}>
            <img src={smallPhoto(p.previewUrl)} alt={p.alt} loading="lazy" decoding="async" />
          </figure>
        ))}
      </div>
    </section>
  );
}
