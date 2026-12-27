import { useEffect, useRef, useState } from 'react';
import { PolaroidLineCarousel } from '../../components/ui/polaroid-line-carousel';
import { photographyData } from '../../data/photographyData';
import { Header } from '../sections/Header';
import { smallPhoto } from '../sections/Photos';
import { go } from '../lib/route';

const hung = photographyData.map((p) => ({
  image: smallPhoto(p.previewUrl),
  title: p.title,
  caption: p.caption,
  alt: p.alt,
}));

export function PhotographyPage() {
  const [open, setOpen] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const photo = open === null ? null : photographyData[open];

  // Braces matter: scrollTo can return a promise, which React would take for a clean-up function.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (open !== null && !box.current?.open) box.current?.showModal();
    setReady(false);
    setFailed(false);
  }, [open]);

  const step = (by: number) =>
    setOpen((i) => (i === null ? null : (i + by + photographyData.length) % photographyData.length));

  return (
    <>
      <Header />
      <main>
        <div className="page-head" data-tone="snow">
          <h1>Photography</h1>
          <p>Taking pictures of things and capturing moments that just feel right.</p>
        </div>
        <div data-tone="snow">
          <PolaroidLineCarousel
            slides={hung}
            height="clamp(480px, 72vh, 640px)"
            cardWidth={300}
            background="#f3f6fa"
            ink="#101827"
            string="#101827"
            onSelect={setOpen}
            ariaLabel="Photography"
          />
        </div>
        <div className="wall" data-tone="snow">
          {photographyData.map((p, i) => (
            <button key={p.id} type="button" onClick={() => setOpen(i)} aria-label={`Open ${p.title}`}>
              <img
                src={smallPhoto(p.previewUrl)}
                alt={p.alt}
                style={{ aspectRatio: p.aspectRatioValue }}
                loading="lazy"
                decoding="async"
              />
              <b>{p.title}</b>
              <span>{p.caption}</span>
            </button>
          ))}
        </div>
        <div className="page-end" data-tone="snow">
          <a className="btn" href="/" onClick={(e) => go(e, '/')}>
            Return to Portfolio
          </a>
        </div>
      </main>
      <dialog
        ref={box}
        className="view"
        aria-label={photo?.title}
        onClose={() => setOpen(null)}
        onClick={(e) => (e.target as HTMLElement).tagName !== 'BUTTON' && (e.target as HTMLElement).tagName !== 'A' && box.current?.close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') step(-1);
          if (e.key === 'ArrowRight') step(1);
        }}
      >
        {photo && (
          <>
            <div className="view-img" style={{ ['--ar' as string]: photo.aspectRatioValue }}>
              <img src={smallPhoto(photo.previewUrl)} alt={photo.alt} />
              {!failed && (
                <img
                  key={photo.id}
                  src={photo.previewUrl}
                  alt=""
                  data-ready={ready || undefined}
                  onLoad={() => setReady(true)}
                  onError={() => setFailed(true)}
                />
              )}
            </div>
            <div className="view-bar">
              <p>
                <b>{photo.title}</b>
                <span>{photo.caption}</span>
              </p>
              <a href={photo.fullResUrl} target="_blank" rel="noopener noreferrer">
                Original File
              </a>
              <button type="button" onClick={() => step(-1)}>
                Previous
              </button>
              <button type="button" onClick={() => step(1)}>
                Next
              </button>
              <button type="button" onClick={() => box.current?.close()}>
                Close
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
