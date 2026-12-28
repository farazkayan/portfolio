import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react';
import { Home } from './site/Home';
import { markMoved, readView, startAtTop, takeHomeScroll, type RouteView } from './site/lib/route';
import { updateDocumentSeo } from './utils/seo';

const ProjectsPage = lazy(() =>
  import('./site/pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
);
const PhotographyPage = lazy(() =>
  import('./site/pages/PhotographyPage').then((m) => ({ default: m.PhotographyPage })),
);

/** `at` is only passed while building, where there is no address to read. */
export default function App({ at }: { at?: RouteView }) {
  const [view, setView] = useState<RouteView>(() => at ?? readView());

  useEffect(() => {
    const onPop = () => {
      markMoved();
      setView(readView());
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.running = '';
  }, []);

  useEffect(() => updateDocumentSeo(view), [view]);

  // Coming back to the home page: a #section wins, then the place it was left from, then the top.
  useLayoutEffect(() => {
    if (view !== 'home') return;
    const id = window.location.hash.slice(1);
    const saved = takeHomeScroll();
    const frame = requestAnimationFrame(() => {
      const target = id ? document.getElementById(id) : null;
      if (target) target.scrollIntoView({ behavior: 'instant' });
      else if (saved !== null) window.scrollTo({ top: saved, behavior: 'instant' });
      else startAtTop();
    });
    return () => cancelAnimationFrame(frame);
  }, [view]);

  if (view === 'home') return <Home />;
  return (
    <Suspense fallback={<div className="blank" />}>
      {view === 'projects' ? <ProjectsPage /> : <PhotographyPage />}
    </Suspense>
  );
}
