import { Fragment, useEffect, useRef, useState } from 'react';
import { gsap, useScene } from '../lib/scene';

const email = 'contact@farazkh.dev';

const socials = [
  { name: 'GitHub', handle: '@farazkayan', url: 'https://github.com/farazkayan' },
  {
    name: 'LinkedIn',
    handle: 'Faraz Kayan Haque',
    url: 'https://www.linkedin.com/in/faraz-kayan-haque-6b70253aa/',
  },
  { name: 'Instagram', handle: '@faraz_kayan_haque', url: 'https://www.instagram.com/faraz_kayan_haque/' },
  { name: 'Facebook', handle: 'farazkayanhaque', url: 'https://facebook.com/farazkayanhaque' },
];

const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Dhaka',
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
});

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const [time, setTime] = useState(() => clock.format(new Date()));
  const [copied, setCopied] = useState<'idle' | 'yes' | 'no'>('idle');

  useEffect(() => {
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(id);
      if (e.isIntersecting) id = window.setInterval(() => setTime(clock.format(new Date())), 1000);
    });
    if (root.current) io.observe(root.current);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (copied === 'idle') return;
    const id = window.setTimeout(() => setCopied('idle'), 2400);
    return () => clearTimeout(id);
  }, [copied]);

  useScene(root, ({ motion }) => {
    if (!motion) return;
    gsap.from('.contact-head .w', {
      yPercent: 110,
      rotate: 5,
      stagger: 0.05,
      duration: 0.9,
      ease: 'power4.out',
      scrollTrigger: { trigger: '.contact-head', start: 'top 80%' },
    });
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied('yes');
    } catch {
      setCopied('no');
    }
  };

  return (
    <section ref={root} id="contact" className="contact" data-tone="sky" aria-labelledby="contact-heading">
      <h2 id="contact-heading" className="contact-head">
        {'I don’t know what I’ll build next.'.split(' ').map((w, i) => (
          <Fragment key={i}>
            <span className="clip">
              <span className="w">{w}</span>
            </span>{' '}
          </Fragment>
        ))}
      </h2>
      <div className="contact-body">
        <p className="contact-fun">That’s kind of the fun part.</p>
        <p>
          Have an idea, want to build something, or just want to say hi? I’m probably interested.
        </p>
        <div className="contact-act">
          <a className="btn btn-solid" href={`mailto:${email}`}>
            Say hello
          </a>
          <button type="button" className="copy" onClick={copy}>
            <span>{email}</span>
            <b aria-live="polite">{copied === 'yes' ? 'Copied' : copied === 'no' ? 'Select to copy' : 'copy'}</b>
          </button>
        </div>
      </div>
      <ul className="social">
        {socials.map((s) => (
          <li key={s.name}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              <b>{s.name}</b>
              <span>{s.handle}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="contact-time">
        Dhaka <time>{time}</time>
      </p>
    </section>
  );
}
