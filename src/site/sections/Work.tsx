import { useEffect, useRef, useState } from 'react';
import { projects, type ProjectData } from '../../data/projectsData';
import { DotField, loadLogos, type Place } from '../lib/dots';
import { ScrollTrigger, useScene } from '../lib/scene';
import { go } from '../lib/route';

/** Credit lines, lifted from each project's own contribution text. */
const credit: Record<string, string> = {
  avero: 'Built independently from scratch',
  nexus: 'Designed and built independently in Python and PySide6 (Qt)',
};

export const tones: Record<string, string> = { soundmesh: 'paper', avero: 'brass', nexus: 'violet' };

function place(shape: number, w: number, h: number): Place {
  if (w < 860) {
    const base = Math.min(w * 0.66, h * 0.7);
    return { scale: shape === 1 ? base * 1.08 : base, x: w / 2, y: h * 0.54 };
  }
  if (shape === 1) return { scale: Math.min(w * 0.44, h * 0.8), x: w * 0.25, y: h * 0.54 };
  return { scale: Math.min(w * 0.4, h * 0.72), x: w * 0.735, y: h * 0.52 };
}

/** SoundMesh's five bars play while it is on show. */
export function live(shape: number, x: number, y: number, s: number) {
  if (shape !== 0) return y;
  const bar = Math.round((x + 0.4) / 0.2);
  const beat = 0.8 + 0.2 * Math.sin(s * 3.1 + bar * 1.15) * Math.cos(s * 1.3 + bar * 0.6);
  return y * beat;
}

function Piece({ project, on }: { project: ProjectData; on: boolean }) {
  return (
    <article className="piece" data-id={project.id} data-on={on || undefined} aria-labelledby={`work-${project.id}`}>
      <div className="piece-copy">
        <h3 id={`work-${project.id}`}>{project.title}</h3>
        <p className="piece-quote">“{project.storyQuote}”</p>
        <p className="piece-sum">{project.cardSummary}</p>
        <p className="piece-credit">
          {project.collaboration ? (
            <>
              Co-built with{' '}
              <a href={project.collaboration.collaboratorUrl} target="_blank" rel="noopener noreferrer">
                {project.collaboration.collaboratorName}
              </a>
              . Role: {project.collaboration.myRole}
            </>
          ) : (
            credit[project.id]
          )}
        </p>
        <div className="piece-links">
          {project.links?.map((l, i) => (
            <a
              key={l.url}
              className={i === 0 ? 'btn btn-solid' : 'btn'}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${l.label}: ${project.title}`}
            >
              {l.label}
            </a>
          ))}
          <a
            className="link"
            href={`/projects#${project.id}`}
            onClick={(e) => go(e, `/projects#${project.id}`)}
            aria-label={`Explore Architecture: ${project.title}`}
          >
            Explore Architecture
          </a>
        </div>
      </div>
    </article>
  );
}

export function Work() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<DotField | null>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let alive = true;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        loadLogos()
          .then((set) => {
            if (!alive || !canvas.current) return;
            field.current = new DotField(canvas.current, set, { place, live, still });
            field.current.progress = progress.current;
          })
          .catch(() => undefined);
      },
      { rootMargin: '600px 0px' },
    );
    if (canvas.current) io.observe(canvas.current);
    return () => {
      alive = false;
      io.disconnect();
      field.current?.destroy();
      field.current = null;
    };
  }, []);

  useScene(root, ({ motion }, el) => {
    const pieces = [...el.querySelectorAll<HTMLElement>('.piece')];
    const set = (p: number) => {
      progress.current = p;
      if (field.current) field.current.progress = p;
      setActive(Math.round(p));
    };
    pieces.slice(1).forEach((piece, i) => {
      ScrollTrigger.create({
        trigger: piece,
        start: 'top 92%',
        end: 'top 28%',
        onUpdate: (self) => set(motion ? i + self.progress : i + Math.round(self.progress)),
        onLeave: () => set(i + 1),
        onLeaveBack: () => set(i),
      });
    });
  });

  return (
    <section
      ref={root}
      id="projects"
      className="work"
      data-tone={tones[projects[active].id]}
      aria-labelledby="projects-heading"
    >
      <div className="work-head">
        <h2 id="projects-heading">Featured Work</h2>
        <p>Software built around real problems</p>
      </div>
      <div className="work-pin" aria-hidden="true">
        <div className="work-stage">
          <canvas ref={canvas} />
        </div>
      </div>
      {projects.map((p, i) => (
        <Piece key={p.id} project={p} on={i === active} />
      ))}
      <div className="work-more">
        <a className="btn" href="/projects" onClick={(e) => go(e, '/projects')}>
          View All Projects
        </a>
        <p>Full architecture notes &amp; engineering writeups</p>
      </div>
    </section>
  );
}
