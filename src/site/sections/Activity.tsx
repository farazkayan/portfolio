import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { fetchGitHubContributions, getSnapshotContributions } from '../../utils/githubActivityAdapter';
import { gsap, useScene } from '../lib/scene';

type Range = 'last' | '2026';

const CELL = 14;
const dayName = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});
const monthName = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const asDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const say = (n: number) => `${n} ${n === 1 ? 'contribution' : 'contributions'}`;

/** GitHub activity as halftone: a busier day is a bigger dot. */
export function Activity() {
  const root = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState<Range>('last');
  const [near, setNear] = useState(false);
  const [data, setData] = useState(() => getSnapshotContributions('last'));
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: '1200px 0px' },
    );
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    let alive = true;
    fetchGitHubContributions('farazkayan', range).then((res) => {
      if (alive) setData({ days: res.days, total: res.total, period: res.period });
    });
    return () => {
      alive = false;
    };
  }, [near, range]);

  const { dots, months, width } = useMemo(() => {
    const first = data.days[0] ? asDate(data.days[0].date).getUTCDay() : 0;
    const max = Math.max(1, ...data.days.map((d) => d.count));
    const labels: { x: number; text: string }[] = [];
    let seen = -1;
    const list = data.days.map((d, i) => {
      const col = Math.floor((i + first) / 7);
      const row = (i + first) % 7;
      const date = asDate(d.date);
      if (date.getUTCMonth() !== seen && date.getUTCDate() <= 7) {
        seen = date.getUTCMonth();
        labels.push({ x: col * CELL, text: monthName.format(date) });
      }
      const r = d.count ? 2.6 + 4 * Math.sqrt(d.count / max) : 1.1;
      return { ...d, cx: col * CELL + CELL / 2, cy: row * CELL + CELL / 2, r };
    });
    return { dots: list, months: labels, width: (Math.ceil((data.days.length + first) / 7) || 1) * CELL };
  }, [data]);

  useEffect(() => {
    const s = scroller.current;
    if (s) s.scrollLeft = s.scrollWidth;
  }, [width]);

  useScene(
    root,
    ({ motion }) => {
      if (!motion) return;
      gsap.from('.act-dots', {
        clipPath: 'inset(0 100% 0 0)',
        duration: 1.1,
        ease: 'power2.inOut',
        clearProps: 'clipPath',
        scrollTrigger: { trigger: '.act-map', start: 'top 80%' },
      });
    },
    [],
  );

  const choose = (next: Range) => {
    setRange(next);
    setPicked(null);
    setData(getSnapshotContributions(next));
  };

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const col = Math.floor(((e.clientX - box.left) / box.width) * (width / CELL));
    const row = Math.floor(((e.clientY - box.top) / box.height) * 7);
    const i = dots.findIndex((d) => Math.floor(d.cx / CELL) === col && Math.floor(d.cy / CELL) === row);
    setPicked(i < 0 ? null : i);
  };

  const onKey = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    setPicked((p) => Math.max(0, Math.min(dots.length - 1, (p ?? dots.length - 1) + (p === null ? 0 : by))));
  };

  const day = picked === null ? null : dots[picked];

  return (
    <section ref={root} className="act" data-nav="skills" data-tone="snow" aria-labelledby="act-heading">
      <div className="act-head">
        <h2 id="act-heading">
          {say(data.total)} in {data.period}
        </h2>
        <div className="act-range" role="group" aria-label="Period">
          <button type="button" aria-pressed={range === 'last'} onClick={() => choose('last')}>
            Last 12 Mo
          </button>
          <button type="button" aria-pressed={range === '2026'} onClick={() => choose('2026')}>
            2026
          </button>
        </div>
      </div>
      <div className="act-scroll" ref={scroller}>
        <div className="act-map" style={{ ['--cols' as string]: width / CELL }}>
          <div className="act-months" aria-hidden="true">
            {months.map((m) => (
              <span key={`${m.text}${m.x}`} style={{ left: `${(m.x / width) * 100}%` }}>
                {m.text}
              </span>
            ))}
          </div>
          <svg
            className="act-dots"
            viewBox={`0 0 ${width} ${7 * CELL}`}
            tabIndex={0}
            role="img"
            aria-label={`GitHub: ${say(data.total)} in ${data.period}`}
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setPicked(null)}
            onKeyDown={onKey}
            onBlur={() => setPicked(null)}
          >
            {dots.map((d, i) => (
              <circle key={d.date} cx={d.cx} cy={d.cy} r={d.r} className={i === picked ? 'on' : d.count ? 'has' : ''} />
            ))}
          </svg>
        </div>
      </div>
      <p className="act-read" aria-live="polite">
        {day ? `${say(day.count)}, ${dayName.format(asDate(day.date))}` : (
          <a href="https://github.com/farazkayan" target="_blank" rel="noopener noreferrer">
            GitHub @farazkayan
          </a>
        )}
      </p>
    </section>
  );
}
