import { useRef, useState } from 'react';
import { ScrollTrigger, useScene } from '../lib/scene';

const steps = [
  { id: 'break', title: 'Break', text: 'Try something until it inevitably breaks.' },
  { id: 'investigate', title: 'Investigate', text: 'Check the docs and work out what went wrong.' },
  { id: 'fix', title: 'Fix', text: 'Actually fix it.' },
  { id: 'learn', title: 'Learn', text: 'Figure out why it broke in the first place.' },
  { id: 'improve', title: 'Improve', text: 'Try not to do that again.' },
];

/** Five words that do what they say. One per screen of scroll. */
export function Loop() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useScene(root, ({ motion }, el) => {
    if (!motion) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => setActive(Math.min(steps.length - 1, Math.floor(self.progress * steps.length))),
    });
  });

  const jump = (i: number) => {
    const el = root.current!;
    const room = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (room * (i + 0.5)) / steps.length });
  };

  return (
    <section ref={root} className="loop" data-tone="pine" aria-labelledby="loop-heading">
      <div className="loop-stage">
        <div className="loop-head">
          <h2 id="loop-heading">How I build &amp; learn</h2>
          <p>the feedback loop</p>
        </div>
        <ol className="loop-words">
          {steps.map((s, i) => (
            <li key={s.id} data-step={s.id} data-on={i === active || undefined}>
              <h3 aria-label={s.title}>
                {[...s.title].map((ch, k) => (
                  <span key={k} aria-hidden="true" style={{ ['--i' as string]: k }}>
                    {ch}
                  </span>
                ))}
              </h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="loop-nav" role="group" aria-label="the feedback loop">
          {steps.map((s, i) => (
            <button key={s.id} type="button" aria-current={i === active ? 'step' : undefined} onClick={() => jump(i)}>
              {s.title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
