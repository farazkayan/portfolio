import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Camera, Gamepad2, Tv, Compass } from 'lucide-react';
import { HandwrittenNote, SketchArrow } from './ui/HandcraftedMarks';

const LazyRiveCatCanvas = lazy(() => import('./RiveCatCanvas'));

// ------------------------------------------------------------
// Lightweight Illustrated Cat Fallback
// Rendered immediately before Rive loads, on touch/mobile devices
// (avoiding the ~942 KB Rive WASM download where cursor tracking
// cannot operate), and when prefers-reduced-motion is active.
// ------------------------------------------------------------
const CatStaticIllustration: React.FC = () => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
    className="h-[78%] w-[78%] text-amber-200/90"
  >
    {/* Soft warm glow halo */}
    <circle cx="60" cy="64" r="40" fill="rgba(251,191,36,0.08)" />
    {/* Ears */}
    <path
      d="M32 54L28 24L51 39"
      fill="#27242b"
      stroke="#fbbf24"
      strokeOpacity="0.65"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M88 54L92 24L69 39"
      fill="#27242b"
      stroke="#fbbf24"
      strokeOpacity="0.65"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path d="M35 47L33 32L46 41Z" fill="rgba(232,104,74,0.35)" />
    <path d="M85 47L87 32L74 41Z" fill="rgba(232,104,74,0.35)" />
    {/* Head */}
    <ellipse
      cx="60"
      cy="66"
      rx="32"
      ry="27"
      fill="#232028"
      stroke="#fbbf24"
      strokeOpacity="0.7"
      strokeWidth="2.4"
    />
    {/* Eyes */}
    <circle cx="47.5" cy="63" r="4.6" fill="#FAF5E8" />
    <circle cx="72.5" cy="63" r="4.6" fill="#FAF5E8" />
    <circle cx="48.5" cy="63" r="2.2" fill="#141418" />
    <circle cx="73.5" cy="63" r="2.2" fill="#141418" />
    <circle cx="46.8" cy="61.4" r="1" fill="#ffffff" />
    <circle cx="71.8" cy="61.4" r="1" fill="#ffffff" />
    {/* Nose & Smile */}
    <path d="M56.5 71.5L63.5 71.5L60 75.5Z" fill="#E8684A" />
    <path
      d="M53.5 77.5C55.5 80 58.2 79.8 60 77.2C61.8 79.8 64.5 80 66.5 77.5"
      stroke="#FAF5E8"
      strokeOpacity="0.85"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Whiskers */}
    <path
      d="M24 66H39M22 72H38M96 66H81M98 72H82"
      stroke="#FAF5E8"
      strokeOpacity="0.45"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

// ------------------------------------------------------------
// Adaptive Cat Portrait Container
// Loads Rive dynamically only on desktop fine-pointer devices
// once Hobbies approaches the viewport and respects reduced motion.
// ------------------------------------------------------------
interface RiveCatProps {
  isHobbiesVisible: boolean;
  shouldLoadRive: boolean;
  cardRef: React.RefObject<HTMLElement | null>;
}

const RiveCat: React.FC<RiveCatProps> = ({
  isHobbiesVisible,
  shouldLoadRive,
  cardRef,
}) => {
  const [canUseInteractiveRive, setCanUseInteractiveRive] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setCanUseInteractiveRive(finePointer && !reducedMotion);
  }, []);

  const mountRive = canUseInteractiveRive && shouldLoadRive;

  return (
    <div
      className="pointer-events-none absolute bottom-4 right-4 z-0 flex flex-col items-end gap-1 select-none"
      aria-hidden="true"
    >
      {canUseInteractiveRive && (
        <div className="hidden sm:flex items-center gap-1 pr-1 opacity-75 group-hover:opacity-100 transition-opacity duration-200">
          <HandwrittenNote className="text-[14px] text-amber-300/85 -rotate-2">
            move cursor
          </HandwrittenNote>
          <SketchArrow
            direction="down-right"
            width={16}
            height={12}
            className="text-amber-300/75 translate-y-0.5"
          />
        </div>
      )}

      <div
        className="
          h-[clamp(7rem,22vw,10rem)] w-[clamp(7rem,22vw,10rem)]
          overflow-hidden rounded-[1.4rem] sm:rounded-[1.7rem]
          border border-amber-400/25 bg-[radial-gradient(circle_at_50%_38%,rgba(245,158,11,0.12),rgba(12,12,14,0.2)_68%)]
          shadow-[0_12px_32px_rgba(0,0,0,0.38)]
          flex items-center justify-center
          group-hover:border-amber-400/45 transition-colors duration-300
        "
      >
        {mountRive ? (
          <Suspense fallback={<CatStaticIllustration />}>
            <LazyRiveCatCanvas
              isHobbiesVisible={isHobbiesVisible}
              cardRef={cardRef}
            />
          </Suspense>
        ) : (
          <CatStaticIllustration />
        )}
      </div>
    </div>
  );
};

// ------------------------------------------------------------
// Cats Card
// ------------------------------------------------------------
interface CatsCardProps {
  isHobbiesVisible: boolean;
  shouldLoadRive: boolean;
}

const CatsCard: React.FC<CatsCardProps> = ({
  isHobbiesVisible,
  shouldLoadRive,
}) => {
  const cardRef = useRef<HTMLElement | null>(null);

  return (
    <article
      ref={cardRef}
      className="
        group
        relative
        overflow-hidden
        rounded-2xl
        sm:rounded-3xl
        bg-[#1c1c22]/95
        border
        border-zinc-800/90
        p-5
        sm:p-6
        flex
        flex-col
        justify-between
        space-y-4
        sm:space-y-5
        shadow-[0_12px_40px_rgba(0,0,0,0.35)]
        transition-all
        duration-300
        hover:border-amber-500/40
        hover:bg-[#22222a]
      "
    >
      {/* Background Cat (interactive Rive on desktop when in view, lightweight SVG fallback otherwise) */}
      <RiveCat
        isHobbiesVisible={isHobbiesVisible}
        shouldLoadRive={shouldLoadRive}
        cardRef={cardRef}
      />

      {/* Card Header & Icon */}
      <div
        className="
          space-y-3
          sm:space-y-4
          relative
          z-20
          pointer-events-none
        "
      >
        <div className="flex items-center justify-between">
          <div
            className="
              w-9
              h-9
              sm:w-10
              sm:h-10
              rounded-2xl
              bg-amber-950/30
              border
              border-amber-500/30
              flex
              items-center
              justify-center
              text-amber-400
              group-hover:border-amber-500/50
              group-hover:bg-amber-950/50
              transition-all
              duration-300
            "
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="
                transition-transform
                duration-300
                group-hover:scale-110
              "
            >
              <path d="M12 5c-4 0-7.5 2.5-7.5 7 0 4.5 3.5 7 7.5 7s7.5-2.5 7.5-7c0-4.5-3.5-7-7.5-7z" />
              <path d="M4.5 12c-.5-1.5-.5-5 2-8l4 2.5" />
              <path d="M19.5 12c.5-1.5-.5-5-2-8l-4 2.5" />
              <circle cx="9" cy="12" r="1" fill="currentColor" />
              <circle cx="15" cy="12" r="1" fill="currentColor" />
              <path d="M11 15h2" />
            </svg>
          </div>

          <span
            className="
              text-[11px]
              font-mono
              text-zinc-400
              font-medium
              group-hover:text-amber-400
              transition-colors
              relative
              z-20
            "
          >
            01
          </span>
        </div>

        <div className="space-y-1">
          <h3
            className="
              text-xl
              xs:text-2xl
              sm:text-3xl
              font-medium
              tracking-tight
              text-white
              font-display
            "
          >
            Cats
          </h3>

          <span
            className="
              text-[10.5px]
              sm:text-[11px]
              font-mono
              text-amber-400/90
              uppercase
              tracking-wider
              block
            "
          >
            Warm &amp; Playful
          </span>
        </div>
      </div>

      {/* Card Body */}
      <p
        className="
          text-xs
          sm:text-base
          text-zinc-300
          font-display
          leading-relaxed
          relative
          z-10
          pointer-events-none
          max-w-[18rem]
          pr-[5.5rem]
          sm:max-w-[17rem]
          md:pr-[6.5rem]
          xl:pr-0
        "
      >
        I love cats. That’s basically the whole explanation.
      </p>
    </article>
  );
};

// ------------------------------------------------------------
// Main Hobbies Section
// ------------------------------------------------------------
interface HobbiesSectionProps {
  onExplorePhotography?: () => void;
}

export const HobbiesSection: React.FC<HobbiesSectionProps> = ({
  onExplorePhotography,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hasApproached, setHasApproached] = useState(false);

  // Detect when Hobbies approaches and enters the viewport
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        const intersecting = entry.isIntersecting;
        setIsVisible(intersecting);
        if (intersecting) {
          setHasApproached(true);
        }
      },
      {
        rootMargin: '250px 0px 250px 0px',
        threshold: 0.01,
      }
    );

    visibilityObserver.observe(node);

    return () => visibilityObserver.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hobbies"
      className="
        scroll-mt-24
        sm:scroll-mt-28
        py-12
        sm:py-14
        lg:py-16
        px-4
        xs:px-5
        sm:px-8
        lg:px-12
        max-w-6xl
        mx-auto
        w-full
        relative
        overflow-hidden
        border-t
        border-zinc-900/60
      "
    >
      <div className="space-y-6 sm:space-y-8">
        {/* SECTION HEADER */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
              <span className="text-zinc-400 font-semibold">05</span>
              <span aria-hidden="true" className="text-zinc-600">/</span>
              <span className="uppercase tracking-widest text-zinc-300 font-medium">
                Hobbies
              </span>
            </div>

            <span className="text-xs font-mono text-zinc-400 hidden sm:inline">
              Beyond the terminal
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl xs:text-3xl sm:text-4xl font-medium tracking-tight text-white font-display">
              Hobbies
            </h2>

            <p className="text-sm xs:text-base sm:text-lg text-zinc-400 font-display">
              Here’s what I do when I’m not building things.
            </p>
          </div>
        </div>

        {/* 2 + 3 CARD COMPOSITION */}
        <div className="space-y-4 sm:space-y-5">
          {/* TOP ROW: TWO LARGE CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {/* 01 — CATS */}
            <CatsCard
              isHobbiesVisible={isVisible}
              shouldLoadRive={hasApproached}
            />

            {/* 02 — PHOTOGRAPHY */}
            <article className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#1c1c22]/95 border border-zinc-800/90 p-5 sm:p-6 flex flex-col justify-between space-y-4 sm:space-y-5 shadow-[0_12px_40px_rgba(0,0,0,0.35)] transition-all duration-300 hover:border-sky-500/40 hover:bg-[#22222a]">
              {/* Faint Camera Viewfinder Watermark */}
              <div
                className="pointer-events-none absolute -bottom-4 -right-4 text-sky-500/[0.03] group-hover:text-sky-500/[0.07] transition-all duration-500"
                aria-hidden="true"
              >
                <svg
                  width="150"
                  height="150"
                  viewBox="0 0 100 100"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <circle cx="50" cy="50" r="30" strokeDasharray="3 3" />
                  <circle cx="50" cy="50" r="18" />
                  <path d="M 20 30 L 20 20 L 30 20" />
                  <path d="M 80 30 L 80 20 L 70 20" />
                  <path d="M 20 70 L 20 80 L 30 80" />
                  <path d="M 80 70 L 80 80 L 70 80" />
                  <line x1="50" y1="42" x2="50" y2="58" />
                  <line x1="42" y1="50" x2="58" y2="50" />
                </svg>
              </div>

              {/* Card Header */}
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-sky-950/30 border border-sky-500/30 flex items-center justify-center text-sky-400 group-hover:border-sky-500/50 group-hover:bg-sky-950/50 transition-all duration-300">
                    <Camera
                      aria-hidden="true"
                      className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <span className="text-[11px] font-mono text-zinc-400 group-hover:text-sky-400/90 transition-colors">
                    02
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl xs:text-2xl sm:text-3xl font-medium tracking-tight text-white font-display">
                    Photography
                  </h3>

                  <span className="text-[10.5px] sm:text-[11px] font-mono text-sky-400/90 uppercase tracking-wider block">
                    Observational &amp; Calm
                  </span>
                </div>
              </div>

              {/* Card Body & CTA */}
              <div className="space-y-4 relative z-10">
                <p className="text-xs sm:text-base text-zinc-300 font-display leading-relaxed">
                  Taking pictures of things and capturing moments
                  that just feel right.
                </p>

                <div className="pt-1">
                  <a
                    href="/photography"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        if (onExplorePhotography) {
                          onExplorePhotography();
                        } else {
                          window.history.pushState(null, '', '/photography');
                          window.dispatchEvent(new PopStateEvent('popstate'));
                        }
                      }
                    }}
                    className="
                      group/cta
                      inline-flex
                      items-center
                      gap-2.5
                      px-4
                      py-2
                      rounded-xl
                      bg-sky-950/40
                      hover:bg-sky-900/60
                      border
                      border-sky-500/30
                      hover:border-sky-400/60
                      text-xs
                      sm:text-[13px]
                      font-mono
                      text-sky-300
                      hover:text-white
                      transition-all
                      cursor-pointer
                      min-h-[44px]
                      touch-manipulation
                      focus:outline-none
                      focus:ring-2
                      focus:ring-sky-400/60
                    "
                    aria-label="Explore photography — observational collection"
                  >
                    <span className="font-medium">Explore photography</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover/cta:translate-x-1 text-sky-400"
                    >
                      &rarr;
                    </span>
                  </a>
                </div>
              </div>
            </article>
          </div>

          {/* BOTTOM ROW: THREE SMALLER CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
            {/* 03 — GAMING */}
            <article className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#1c1c22]/95 border border-zinc-800/90 p-5 sm:p-6 flex flex-col justify-between space-y-3.5 sm:space-y-4 shadow-[0_10px_30px_rgba(0,0,0,0.3)] transition-all duration-300 hover:border-emerald-500/40 hover:bg-[#22222a]">
              <div
                className="pointer-events-none absolute -bottom-3 -right-3 text-emerald-500/[0.03] group-hover:text-emerald-500/[0.06] transition-all duration-500"
                aria-hidden="true"
              >
                <svg
                  width="110"
                  height="110"
                  viewBox="0 0 100 100"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="35" y="15" width="30" height="70" rx="6" />
                  <rect x="15" y="35" width="70" height="30" rx="6" />
                </svg>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:border-emerald-500/50 group-hover:bg-emerald-950/50 transition-all duration-300">
                    <Gamepad2
                      aria-hidden="true"
                      className="w-4 h-4 transition-transform duration-300 group-hover:-rotate-6"
                    />
                  </div>

                  <span className="text-[11px] font-mono text-zinc-400 group-hover:text-emerald-400/90 transition-colors">
                    03
                  </span>
                </div>

                <div className="space-y-0.5 sm:space-y-1">
                  <h3 className="text-lg xs:text-xl sm:text-2xl font-medium tracking-tight text-white font-display">
                    Gaming
                  </h3>

                  <span className="text-[10px] sm:text-[10.5px] font-mono text-emerald-400/90 uppercase tracking-wider block">
                    Relaxed &amp; Indie
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-[13.5px] text-zinc-400 font-sans leading-relaxed relative z-10">
                Chill and indie games to unwind. Stray, Stardew
                Valley, Minecraft. No competitive stress.
              </p>
            </article>

            {/* 04 — ANIME */}
            <article className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#1c1c22]/95 border border-zinc-800/90 p-5 sm:p-6 flex flex-col justify-between space-y-3.5 sm:space-y-4 shadow-[0_10px_30px_rgba(0,0,0,0.3)] transition-all duration-300 hover:border-rose-500/40 hover:bg-[#22222a]">
              <div
                className="pointer-events-none absolute -bottom-3 -right-3 text-rose-500/[0.03] group-hover:text-rose-500/[0.06] transition-all duration-500"
                aria-hidden="true"
              >
                <svg
                  width="110"
                  height="110"
                  viewBox="0 0 100 100"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="15" y="20" width="70" height="50" rx="8" />
                  <path d="M 35 78 L 65 78" />
                  <path d="M 50 70 L 50 78" />
                </svg>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-rose-950/30 border border-rose-500/30 flex items-center justify-center text-rose-400 group-hover:border-rose-500/50 group-hover:bg-rose-950/50 transition-all duration-300">
                    <Tv
                      aria-hidden="true"
                      className="w-4 h-4 transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <span className="text-[11px] font-mono text-zinc-400 group-hover:text-rose-400/90 transition-colors">
                    04
                  </span>
                </div>

                <div className="space-y-0.5 sm:space-y-1">
                  <h3 className="text-lg xs:text-xl sm:text-2xl font-medium tracking-tight text-white font-display">
                    Anime
                  </h3>

                  <span className="text-[10px] sm:text-[10.5px] font-mono text-rose-400/90 uppercase tracking-wider block">
                    Stories &amp; Art
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-[13.5px] text-zinc-400 font-sans leading-relaxed relative z-10">
                Great stories and beautiful animation. Just a nice
                way to disconnect from the terminal.
              </p>
            </article>

            {/* 05 — SIDE QUESTS */}
            <article className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#1c1c22]/95 border border-zinc-800/90 p-5 sm:p-6 flex flex-col justify-between space-y-3.5 sm:space-y-4 shadow-[0_10px_30px_rgba(0,0,0,0.3)] transition-all duration-300 hover:border-purple-500/50 hover:bg-[#22222a] sm:col-span-2 md:col-span-1">
              <div
                className="pointer-events-none absolute -bottom-3 -right-3 text-purple-500/[0.04] group-hover:text-purple-500/[0.08] transition-all duration-500"
                aria-hidden="true"
              >
                <svg
                  width="110"
                  height="110"
                  viewBox="0 0 100 100"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <circle cx="50" cy="50" r="35" strokeDasharray="4 3" />
                  <path d="M 50 10 L 50 90 M 10 50 L 90 50" />
                  <polygon points="50,25 56,50 50,45 44,50" fill="currentColor" />
                  <polygon points="50,75 56,50 50,55 44,50" />
                </svg>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-purple-950/40 border border-purple-500/40 flex items-center justify-center text-purple-400 group-hover:border-purple-500/60 group-hover:bg-purple-950/60 transition-all duration-300">
                    <Compass
                      aria-hidden="true"
                      className="w-4 h-4 transition-transform duration-500 group-hover:rotate-45"
                    />
                  </div>

                  <span className="text-[11px] font-mono text-zinc-400 group-hover:text-purple-400/90 transition-colors">
                    05
                  </span>
                </div>

                <div className="space-y-0.5 sm:space-y-1">
                  <h3 className="text-lg xs:text-xl sm:text-2xl font-medium tracking-tight text-white font-display">
                    Side Quests
                  </h3>

                  <span className="text-[10px] sm:text-[10.5px] font-mono text-purple-300 uppercase tracking-wider block">
                    Curiosity &amp; Exploration
                  </span>
                </div>
              </div>

              <blockquote className="border-l border-purple-500/60 pl-3 py-0.5 relative z-10">
                <p className="text-xs sm:text-[13.5px] text-zinc-300 font-display italic leading-relaxed">
                  &ldquo;That sounds cool. I have the time and
                  tools. Why not?&rdquo;
                </p>
              </blockquote>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HobbiesSection;
