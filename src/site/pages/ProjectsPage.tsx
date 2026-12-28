import { useEffect, useState } from 'react';
import { projects, type ProjectData } from '../../data/projectsData';
import { Header } from '../sections/Header';
import { LogoDots } from '../sections/LogoDots';
import { tones } from '../sections/Work';
import { go, startAtTop } from '../lib/route';

function Case({ p, index }: { p: ProjectData; index: number }) {
  return (
    <article id={p.id} className="case" data-tone={tones[p.id]} aria-labelledby={`case-${p.id}`}>
      <div className="case-side">
        <LogoDots index={index} />
      </div>
      <div className="case-body">
        <h2 id={`case-${p.id}`}>{p.title}</h2>
        <p className="case-short">{p.shortDescription}</p>
        <div className="piece-links">
          {p.links?.map((l, i) => (
            <a
              key={l.url}
              className={i === 0 ? 'btn btn-solid' : 'btn'}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${l.label}: ${p.title}`}
            >
              {l.label}
            </a>
          ))}
        </div>

        <h3>The Motivation</h3>
        <p className="case-quote">“{p.storyQuote}”</p>
        <p>{p.story}</p>

        <h3>My Contribution</h3>
        <p>{p.contributionSummary}</p>
        {p.collaboration && (
          <p>
            Built with{' '}
            <a href={p.collaboration.collaboratorUrl} target="_blank" rel="noopener noreferrer">
              {p.collaboration.collaboratorName}
            </a>{' '}
            ({p.collaboration.collaboratorRole})
          </p>
        )}
        {p.role?.areas && (
          <ul className="case-list">
            {p.role.areas.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        )}

        <h3>System Architecture</h3>
        <p>{p.overview}</p>
        {p.technicalDetails?.explanation && <p>{p.technicalDetails.explanation}</p>}
        {p.technicalDetails?.subsections && (
          <dl className="case-parts">
            {p.technicalDetails.subsections.map((s) => (
              <div key={s.title}>
                <dt>{s.title}</dt>
                <dd>{s.content}</dd>
              </div>
            ))}
          </dl>
        )}
        {p.capabilities && (
          <dl className="case-parts">
            {p.capabilities.map((c) => (
              <div key={c.title}>
                <dt>{c.title}</dt>
                <dd>{c.description}</dd>
              </div>
            ))}
          </dl>
        )}

        <h3>The Hard Part</h3>
        <p>{p.theHardPart}</p>

        <h3>Engineering Takeaways</h3>
        <p>{p.whatILearned}</p>

        <h3>Technologies &amp; Architecture</h3>
        <p>{p.techStack.join(', ')}</p>
        <p className="small">{p.status}</p>
      </div>
    </article>
  );
}

export function ProjectsPage() {
  const [here, setHere] = useState('');

  // Marks the project being read in the bar under the menu.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) =>
          setHere((now) => (e.isIntersecting ? e.target.id : now === e.target.id ? '' : now)),
        ),
      { rootMargin: '-40% 0px -60% 0px' },
    );
    document.querySelectorAll('.case').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    const target = id && !id.startsWith('/') ? document.getElementById(id) : null;
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else startAtTop();
  }, []);

  return (
    <>
      <Header />
      <main id="content" tabIndex={-1}>
        <div className="page-head" data-tone="snow">
          <h1>Things I’ve built.</h1>
          <p>Software built because something was missing, annoying, or worth making from scratch.</p>
        </div>
        <nav className="jump" data-tone="snow" aria-label="Projects">
          {projects.map((p) => (
            <a key={p.id} href={`#${p.id}`} aria-current={p.id === here ? 'true' : undefined}>
              {p.title}
            </a>
          ))}
        </nav>
        {projects.map((p, i) => (
          <Case key={p.id} p={p} index={i} />
        ))}
        <div className="page-end" data-tone="snow">
          <p>
            Zero tutorial copies. Real everyday problems, local-first experiments, and software I actually
            use.
          </p>
          <a className="btn" href="/" onClick={(e) => go(e, '/')}>
            Return to Portfolio
          </a>
        </div>
      </main>
    </>
  );
}
