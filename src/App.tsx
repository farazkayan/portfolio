import React, { useState, useEffect, lazy, Suspense, startTransition } from 'react';
import { Navbar } from './components/Navbar';
import { HeroHome } from './components/HeroHome';
import { EditorialBackdrop } from './components/ui/EditorialBackdrop';
import { updateDocumentSeo } from './utils/seo';

const AboutSection = lazy(() =>
  import('./components/AboutSection').then((m) => ({
    default: m.AboutSection,
  }))
);

const VenturesSection = lazy(() =>
  import('./components/VenturesSection').then((m) => ({
    default: m.VenturesSection,
  }))
);

const SkillsSection = lazy(() =>
  import('./components/SkillsSection').then((m) => ({
    default: m.SkillsSection,
  }))
);

const ProjectsSection = lazy(() =>
  import('./components/ProjectsSection').then((m) => ({
    default: m.ProjectsSection,
  }))
);

const HobbiesSection = lazy(() =>
  import('./components/HobbiesSection').then((m) => ({
    default: m.HobbiesSection,
  }))
);

const ContactSection = lazy(() =>
  import('./components/ContactSection').then((m) => ({
    default: m.ContactSection,
  }))
);

const HalftoneWordmarkFooter = lazy(
  () => import('./components/ui/halftone-wordmark-footer')
);

const AllProjectsPage = lazy(() =>
  import('./components/AllProjectsPage').then((m) => ({
    default: m.AllProjectsPage,
  }))
);

const PhotographyPage = lazy(() =>
  import('./components/PhotographyPage').then((m) => ({
    default: m.PhotographyPage,
  }))
);

type RouteView = 'home' | 'projects' | 'photography';

const getInitialView = (): RouteView => {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname;
  const hash = window.location.hash;
  const search = window.location.search;

  if (
    path === '/photography' ||
    hash === '#/photography' ||
    search.includes('view=photography')
  ) {
    return 'photography';
  }
  if (
    path === '/projects' ||
    hash === '#/projects' ||
    search.includes('view=projects')
  ) {
    return 'projects';
  }
  return 'home';
};

const SectionPlaceholder: React.FC<{ id?: string; minHeightClass: string }> = ({
  id,
  minHeightClass,
}) => (
  <div
    id={id}
    aria-hidden="true"
    className={`w-full max-w-6xl mx-auto ${minHeightClass}`}
  />
);

export default function App() {
  const [currentView, setCurrentView] = useState<RouteView>(getInitialView);
  const [belowFoldStage, setBelowFoldStage] = useState(0);

  useEffect(() => {
    updateDocumentSeo(currentView);
  }, [currentView]);

  // Hydrate below-the-fold sections in brief waves after the Hero paints so main-thread tasks stay short
  useEffect(() => {
    if (currentView !== 'home' || belowFoldStage >= 3) return;
    if (belowFoldStage === 0) {
      let raf2: number | null = null;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          startTransition(() => setBelowFoldStage(1));
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        if (raf2 !== null) window.cancelAnimationFrame(raf2);
      };
    }

    const timer = window.setTimeout(() => {
      startTransition(() => setBelowFoldStage((stage) => Math.min(3, stage + 1)));
    }, 80);

    return () => {
      window.clearTimeout(timer);
    };
  }, [currentView, belowFoldStage]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentView(getInitialView());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleGoToAllProjects = () => {
    window.history.pushState(null, '', '/projects');
    setCurrentView('projects');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromProjects = () => {
    window.history.pushState(null, '', '/');
    setCurrentView('home');
    setBelowFoldStage(3);
    window.requestAnimationFrame(() => {
      const target = document.getElementById('projects');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  };

  const handleGoToPhotography = () => {
    window.history.pushState(null, '', '/photography');
    setCurrentView('photography');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromPhotography = () => {
    window.history.pushState(null, '', '/');
    setCurrentView('home');
    setBelowFoldStage(3);
    window.requestAnimationFrame(() => {
      const target = document.getElementById('hobbies');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  };

  if (currentView === 'projects') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#141418]" />}>
        <AllProjectsPage onBack={handleBackFromProjects} />
      </Suspense>
    );
  }

  if (currentView === 'photography') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#141418]" />}>
        <PhotographyPage onBack={handleBackFromPhotography} />
      </Suspense>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#141418] text-zinc-100 flex flex-col font-sans selection:bg-purple-900/40 selection:text-purple-200">
      <EditorialBackdrop />

      {/* Floating Limelight Navbar */}
      <Navbar />

      {/* Main Content Flow */}
      <main className="relative z-10 flex-1 flex flex-col">
        <HeroHome />

        {belowFoldStage >= 1 ? (
          <>
            <Suspense fallback={<SectionPlaceholder id="about" minHeightClass="min-h-[420px]" />}>
              <AboutSection />
            </Suspense>

            <Suspense fallback={<SectionPlaceholder id="ventures" minHeightClass="min-h-[480px]" />}>
              <VenturesSection />
            </Suspense>
          </>
        ) : (
          <>
            <SectionPlaceholder id="about" minHeightClass="min-h-[420px]" />
            <SectionPlaceholder id="ventures" minHeightClass="min-h-[480px]" />
          </>
        )}

        {belowFoldStage >= 2 ? (
          <>
            <Suspense fallback={<SectionPlaceholder id="skills" minHeightClass="min-h-[380px]" />}>
              <SkillsSection />
            </Suspense>

            <Suspense fallback={<SectionPlaceholder id="projects" minHeightClass="min-h-[520px]" />}>
              <ProjectsSection onViewAllProjects={handleGoToAllProjects} />
            </Suspense>
          </>
        ) : (
          <>
            <SectionPlaceholder id="skills" minHeightClass="min-h-[380px]" />
            <SectionPlaceholder id="projects" minHeightClass="min-h-[520px]" />
          </>
        )}

        {belowFoldStage >= 3 ? (
          <>
            <Suspense fallback={<SectionPlaceholder id="hobbies" minHeightClass="min-h-[540px]" />}>
              <HobbiesSection onExplorePhotography={handleGoToPhotography} />
            </Suspense>

            <Suspense fallback={<SectionPlaceholder id="contact" minHeightClass="min-h-[360px]" />}>
              <ContactSection />
            </Suspense>

            <Suspense fallback={<div aria-hidden="true" className="h-[520px] w-full bg-[#141418]" />}>
              <HalftoneWordmarkFooter
                wordmark="faraz"
                label=""
                meta=""
                note="hand-built in dhaka"
                palette={{
                  background: '#141418',
                  ink: '#e4e4e7',
                  warm: '#c084fc',
                }}
                height="520px"
              />
            </Suspense>
          </>
        ) : (
          <>
            <SectionPlaceholder id="hobbies" minHeightClass="min-h-[540px]" />
            <SectionPlaceholder id="contact" minHeightClass="min-h-[360px]" />
            <div aria-hidden="true" className="h-[520px] w-full bg-[#141418]" />
          </>
        )}
      </main>
    </div>
  );
}
