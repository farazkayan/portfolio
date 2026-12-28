import { lazy, Suspense } from 'react';
import { Header } from './sections/Header';
import { Hero } from './sections/Hero';
import { Marquee } from './sections/Marquee';
import { Work } from './sections/Work';
import { Ventures } from './sections/Ventures';
import { About } from './sections/About';
import { Loop } from './sections/Loop';
import { Toolkit } from './sections/Toolkit';
import { Education } from './sections/Education';
import { Activity } from './sections/Activity';
import { Photos } from './sections/Photos';
import { Hobbies } from './sections/Hobbies';
import { Going } from './sections/Going';
import { Contact } from './sections/Contact';

const Footer = lazy(() => import('./sections/Footer'));

export function Home() {
  return (
    <>
      <Header home />
      <main id="content" tabIndex={-1}>
        <Hero />
        <div data-tone="sky">
          <Marquee className="mq-big" items={['Software', 'Systems', 'Independent Ventures']} />
        </div>
        <Work />
        <Ventures />
        <About />
        <Loop />
        <Toolkit />
        <Activity />
        <Education />
        <Hobbies />
        <Photos />
        <Going />
        <Contact />
      </main>
      <Suspense fallback={<div className="foot" data-tone="ink" style={{ height: 620 }} />}>
        <Footer />
      </Suspense>
    </>
  );
}
