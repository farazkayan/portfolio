import { useRef } from 'react';
import { ScrollTrigger, useScene } from '../lib/scene';

const steps = [
  { id: 'break', title: 'Break', text: 'Try something until it inevitably breaks.' },
  { id: 'investigate', title: 'Investigate', text: 'Check the docs and work out what went wrong.' },
  { id: 'fix', title: 'Fix', text: 'Actually fix it.' },
  { id: 'learn', title: 'Learn', text: 'Figure out why it broke in the first place.' },
  { id: 'improve', title: 'Improve', text: 'Try not to do that again.' },
];

/** Five words that do what they say, one after another as the list comes into view. */
export function Loop() {
  const root = useRef<HTMLElement>(null);

  useScene(root, ({ motion }, el) => {
    if (!motion) return;
    el.setAttribute('data-moves', '');
    el.querySelectorAll('li').forEach((row) => {
      ScrollTrigger.create({
        trigger: row,
        start: 'top 82%',
        once: true,
        onEnter: () => row.setAttribute('data-on', ''),
      });
    });
    return () => el.removeAttribute('data-moves');
  });

  return (
    <section ref={root} className="loop" data-nav="about" data-tone="pine" aria-labelledby="loop-heading">
      <div className="loop-head">
        <h2 id="loop-heading">How I build &amp; learn</h2>
        <p>the feedback loop</p>
      </div>
      <ol className="loop-words">
        {steps.map((s) => (
          <li key={s.id} data-step={s.id}>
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
    </section>
  );
}
