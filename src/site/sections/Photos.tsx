import { useEffect, useRef, useState } from 'react';
import { photographyData } from '../../data/photographyData';
import { go } from '../lib/route';
import { gsap, useScene } from '../lib/scene';

export const smallPhoto = (url: string) => url.replace('/web/', '/web-sm/');

/** Wide screens move the strip with the page scroll. Phones swipe it. */
export function Photos() {
  const root = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);

  // The strip moves sideways, so its last photos would otherwise start loading too late.
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: '1200px 0px' },
    );
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useScene(root, ({ motion, wide }, el) => {
    if (!motion || !wide) return;
    el.setAttribute('data-pinned', '');
    const strip = el.querySelector<HTMLElement>('.strip')!;
    const run = () => Math.max(0, strip.scrollWidth - window.innerWidth);
    const size = () => el.style.setProperty('--run', `${run()}px`);
    size();
    gsap.to(strip, {
      x: () => -run(),
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        invalidateOnRefresh: true,
        onRefreshInit: size,
      },
    });
    el.querySelectorAll('.strip img').forEach((img, i) => {
      gsap.fromTo(
        img,
        { yPercent: i % 2 ? -5 : 5 },
        {
          yPercent: i % 2 ? 5 : -5,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
        },
      );
    });
    return () => {
      el.removeAttribute('data-pinned');
      el.style.removeProperty('--run');
    };
  });

  return (
    <section ref={root} className="photos" data-tone="snow" aria-labelledby="photos-heading">
      <div className="photos-stage">
        <div className="strip">
          <div className="strip-copy">
            <h2 id="photos-heading">Photography</h2>
            <p>Taking pictures of things and capturing moments that just feel right.</p>
            <a className="btn btn-solid" href="/photography" onClick={(e) => go(e, '/photography')}>
              Explore photography
            </a>
          </div>
          {photographyData.map((p) => (
            <figure key={p.id} style={{ ['--ar' as string]: p.aspectRatioValue }}>
              <img src={smallPhoto(p.previewUrl)} alt={p.alt} loading={near ? 'eager' : 'lazy'} decoding="async" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
