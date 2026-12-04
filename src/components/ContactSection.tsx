import React, { useState, useEffect, useRef } from 'react';
import {
  Copy,
  Check,
  Github,
  Linkedin,
  Instagram,
  Facebook,
  Clock,
} from 'lucide-react';
import { FlowButton } from './ui/flow-button';
import {
  HandwrittenNote,
  SketchArrow,
  SketchSparkle,
  SketchUnderline,
} from './ui/HandcraftedMarks';

function formatDhakaTime(): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Dhaka',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return 'Dhaka · UTC+6';
  }
}

export const ContactSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [dhakaTime, setDhakaTime] = useState(() => formatDhakaTime());

  const email = 'contact@farazkh.dev';

  // Run the 1s Dhaka clock interval only while ContactSection is near/in the viewport
  useEffect(() => {
    const node = sectionRef.current;
    let intervalId: number | null = null;

    const startClock = () => {
      if (intervalId !== null) return;
      setDhakaTime(formatDhakaTime());
      intervalId = window.setInterval(() => {
        setDhakaTime(formatDhakaTime());
      }, 1000);
    };

    const stopClock = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    if (!node || typeof IntersectionObserver === 'undefined') {
      startClock();
      return stopClock;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          startClock();
        } else {
          stopClock();
        }
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      stopClock();
    };
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const socials = [
    {
      name: 'GitHub',
      handle: '@farazkayan',
      url: 'https://github.com/farazkayan',
      icon: Github,
      accent: 'hover:border-zinc-500 hover:text-white',
    },
    {
      name: 'LinkedIn',
      handle: 'Faraz Kayan Haque',
      url: 'https://www.linkedin.com/in/faraz-kayan-haque-6b70253aa/',
      icon: Linkedin,
      accent: 'hover:border-blue-500/50 hover:text-blue-400',
    },
    {
      name: 'Instagram',
      handle: '@faraz_kayan_haque',
      url: 'https://www.instagram.com/faraz_kayan_haque/',
      icon: Instagram,
      accent: 'hover:border-rose-500/50 hover:text-rose-400',
    },
    {
      name: 'Facebook',
      handle: 'farazkayanhaque',
      url: 'https://facebook.com/farazkayanhaque',
      icon: Facebook,
      accent: 'hover:border-indigo-500/50 hover:text-indigo-400',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative scroll-mt-24 sm:scroll-mt-28 py-12 sm:py-16 px-4 xs:px-5 sm:px-8 lg:px-12 max-w-5xl mx-auto w-full border-t border-zinc-900/60"
    >
      <div className="flex flex-col items-center text-center space-y-6 sm:space-y-7">
        {/* EYEBROW / THE END LABEL */}
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
          <span className="text-purple-400 font-semibold">06</span>
          <span aria-hidden="true" className="text-zinc-600">/</span>
          <span className="uppercase tracking-widest text-zinc-300 font-medium">
            Contact &amp; Connect
          </span>
        </div>

        {/* MAIN MESSAGE: CENTRAL SIGN-OFF STATEMENT */}
        <div className="space-y-3 max-w-2xl px-2">
          <h2 className="text-3xl xs:text-4xl sm:text-5xl font-medium tracking-tight text-white font-display leading-[1.12]">
            I don’t know what I’ll build next.
          </h2>
          <p className="text-xl xs:text-2xl sm:text-3xl font-normal tracking-tight text-zinc-400 font-display">
            That’s kind of the{' '}
            <span className="relative inline-block pb-1 text-zinc-200">
              fun part.
              <SketchUnderline
                variant="squiggle"
                className="absolute left-0 -bottom-0.5 text-[#E8684A]/70"
              />
            </span>
          </p>
          <p className="pt-1 text-xs xs:text-sm sm:text-base text-zinc-400 font-display max-w-lg mx-auto leading-relaxed">
            Have an idea, want to build something, or just want to say hi? I’m probably interested.
          </p>
        </div>

        {/* LIVE DHAKA TIME PILL */}
        <div className="inline-flex max-w-full items-center justify-center gap-2 xs:gap-2.5 px-3.5 py-1.5 xs:px-4 sm:px-4 sm:py-2 rounded-full bg-[#1c1c22]/90 border border-zinc-800 text-xs font-mono text-zinc-300 shadow-sm backdrop-blur-md">
          <span aria-hidden="true" className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="text-zinc-200 font-medium flex items-center gap-1.5">
            <Clock aria-hidden="true" className="w-3.5 h-3.5 text-zinc-400" />
            {dhakaTime || 'Dhaka · UTC+6'}
          </span>
        </div>

        {/* PRIMARY ACTION: FLOW BUTTON & COPY EMAIL UTILITY */}
        <div className="w-full max-w-md pt-1 space-y-2">
          <div className="flex items-center justify-center gap-1.5">
            <HandwrittenNote className="text-[16px] text-[#FAF5E8]/80 -rotate-2">
              always down to build or chat
            </HandwrittenNote>
            <SketchArrow
              direction="down-left"
              width={20}
              height={14}
              className="text-[#E8684A]/75 translate-y-0.5"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
            {/* Primary Action Button */}
            <FlowButton
              text="Say hello"
              href={`mailto:${email}`}
              variant="primary"
              className="w-full sm:w-auto min-h-[44px]"
            />

            {/* Quick Copy Email Utility */}
            <button
              type="button"
              onClick={handleCopy}
              className="group inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#1c1c22] border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white font-mono text-xs transition-all cursor-pointer w-full sm:w-auto outline-none focus:ring-1 focus:ring-purple-500/50 min-h-[44px] touch-manipulation"
              title="Copy email address"
            >
              <span className="truncate text-zinc-300 group-hover:text-white text-xs">
                {email}
              </span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              {copied ? (
                <span className="inline-flex items-center gap-1 text-emerald-400 font-medium shrink-0">
                  <Check aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-zinc-400 group-hover:text-purple-300 transition-colors shrink-0">
                  <Copy aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>copy</span>
                </span>
              )}
              <span className="sr-only"> email address</span>
            </button>
          </div>
        </div>

        {/* SOCIAL PROFILES GRID WITH REAL HANDLES */}
        <div className="w-full max-w-2xl pt-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {socials.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-[#1c1c22]/90 border border-zinc-800/90 text-left transition-all duration-200 shadow-sm flex flex-col justify-between space-y-2 hover:-translate-y-0.5 ${social.accent}`}
                >
                  <div className="flex items-center justify-between">
                    <Icon aria-hidden="true" className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
                    <span aria-hidden="true" className="text-[10px] font-mono text-zinc-400 group-hover:text-zinc-200">
                      ↗
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-zinc-200 block">
                      {social.name}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400 truncate block">
                      {social.handle}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {/* QUIET SIGN-OFF DISCLAIMER */}
        <div className="pt-5 sm:pt-6 border-t border-zinc-900/90 w-full flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-zinc-400">
          <div className="flex items-center gap-2">
            <span>© 2026 Faraz Kayan Haque</span>
          </div>

          <div className="flex items-center gap-2 text-zinc-400 font-sans italic text-[11px] sm:text-xs">
            <span>Built because why not.</span>
            <SketchSparkle size={13} className="text-purple-400/80" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
