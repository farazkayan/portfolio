import { useEffect, useRef, useState } from 'react';
import { ventures } from '../../data/venturesData';
import { resolveFeaturedOfferingViewModel, type LatestReleaseResponse } from '../../utils/gumroadLatestRelease';
import { gsap, useScene } from '../lib/scene';

const sawah = ventures.find((v) => v.id === 'sawah')!;
const digital = ventures.find((v) => v.id === 'faraz-kayan-digital')!;

let latest: Promise<LatestReleaseResponse | null> | null = null;

function loadLatest() {
  latest ??= fetch('/api/ventures/latest-release', { headers: { Accept: 'application/json' } })
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json()) as LatestReleaseResponse;
      return data && typeof data === 'object' && 'status' in data ? data : null;
    })
    .catch(() => null);
  return latest;
}

export function Ventures() {
  const root = useRef<HTMLElement>(null);
  const shop = useRef<HTMLElement>(null);
  const [finish, setFinish] = useState(0);
  const [release, setRelease] = useState<LatestReleaseResponse | null>(null);
  const [broken, setBroken] = useState(false);
  const offer = resolveFeaturedOfferingViewModel(digital.featuredOffering, release);

  useEffect(() => {
    let alive = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        loadLatest().then((data) => alive && data && setRelease(data));
      },
      { rootMargin: '1500px 0px' },
    );
    if (shop.current) io.observe(shop.current);
    return () => {
      alive = false;
      io.disconnect();
    };
  }, []);

  useEffect(() => setBroken(false), [offer?.imageUrl]);

  useScene(root, ({ motion }) => {
    if (!motion) return;
    // The photo comes first, then the mat and the frame close round it.
    gsap.fromTo(
      '.frame',
      { '--f': 0, rotate: -7, scale: 1.12 },
      {
        '--f': 1,
        rotate: 0,
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.sawah', start: 'top 75%', end: 'top 5%', scrub: 0.6 },
      },
    );
    gsap.from('.kit img', {
      rotate: 14,
      yPercent: 26,
      ease: 'none',
      scrollTrigger: { trigger: '.shop', start: 'top 95%', end: 'top 20%', scrub: 0.6 },
    });
  });

  return (
    <section ref={root} id="ventures" aria-labelledby="ventures-heading">
      <div className="v-head" data-tone="snow">
        <h2 id="ventures-heading">Ventures &amp; Independent Work</h2>
        <p>From ideas to real offerings</p>
      </div>

      <article className="sawah" data-tone="olive" aria-labelledby="venture-sawah">
        <div className="sawah-wall">
          <div className="frame" style={{ ['--wood' as string]: sawah.frameSwatches![finish].hex }}>
            <img
              src="/ventures/sawah-frame.webp"
              alt={sawah.artworkAlt}
              width="896"
              height="1200"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
        <div className="sawah-copy">
          <h3 id="venture-sawah">{sawah.name}</h3>
          <p className="sawah-line">Your photos. Given a place.</p>
          <p>{sawah.description}</p>
          <div className="finishes" role="group" aria-label="Frames">
            {sawah.frameSwatches!.map((s, i) => (
              <button key={s.name} type="button" aria-pressed={i === finish} onClick={() => setFinish(i)}>
                <i style={{ background: s.hex }} aria-hidden="true" />
                {s.name}
              </button>
            ))}
          </div>
          <p className="small">
            Co-founded by ME &amp;{' '}
            <a href={sawah.coFounders![1].url} target="_blank" rel="noopener noreferrer">
              {sawah.coFounders![1].name}
            </a>
          </p>
          <a
            className="btn btn-solid"
            href={sawah.primaryAction.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={sawah.primaryAction.ariaLabel}
          >
            {sawah.primaryAction.label}
          </a>
        </div>
      </article>

      <article ref={shop} className="shop" data-tone="note" aria-labelledby="venture-shop">
        <div className="shop-copy">
          <h3 id="venture-shop">
            {digital.name} <span>{digital.subtitle}</span>
          </h3>
          <p>{digital.description}</p>
          <a
            className="btn btn-solid"
            href={digital.primaryAction.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={digital.primaryAction.ariaLabel}
          >
            {digital.primaryAction.label}
          </a>
        </div>
        {offer && (
          <a className="kit" href={offer.url} target="_blank" rel="noopener noreferrer">
            {offer.imageUrl && !broken && (
              <img
                src={offer.imageUrl}
                alt=""
                width="600"
                height="600"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setBroken(true)}
              />
            )}
            <span className="kit-copy">
              <small>psst... check out the latest</small>
              <b>{offer.name}</b>
              <span>{offer.subtitle}</span>
            </span>
          </a>
        )}
      </article>
    </section>
  );
}
