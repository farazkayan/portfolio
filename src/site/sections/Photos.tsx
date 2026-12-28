import { useEffect, useRef, useState } from 'react';
import { photographyData } from '../../data/photographyData';
import { go } from '../lib/route';

export const smallPhoto = (url: string) => url.replace('/web/', '/web-sm/');
const tinyPhoto = (url: string) => url.replace('/web/', '/web-xs/');

/** Every photo at once on wide screens. Phones swipe the row. */
export function Photos() {
  const root = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);

  // All six load together, well before they are reached, so none shows up as a blank box.
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: '2000px 0px' },
    );
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} className="photos" data-nav="hobbies" data-tone="snow" aria-labelledby="photos-heading">
      <div className="photos-copy">
        <div>
          <h2 id="photos-heading">Photography</h2>
          <p>Taking pictures of things and capturing moments that just feel right.</p>
        </div>
        <a className="btn btn-solid" href="/photography" onClick={(e) => go(e, '/photography')}>
          Explore photography
        </a>
      </div>
      <div className="strip">
        {photographyData.map((p) => (
          <figure key={p.id}>
            <img src={tinyPhoto(p.previewUrl)} alt={p.alt} loading={near ? 'eager' : 'lazy'} decoding="sync" />
          </figure>
        ))}
      </div>
    </section>
  );
}
