import { useEffect, useRef, useState } from 'react';
import { go } from '../lib/route';

const links = [
  { label: 'Projects', href: '#projects' },
  { label: 'Ventures', href: '#ventures' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education', href: '#education' },
  { label: 'Hobbies', href: '#hobbies' },
  { label: 'Contact', href: '#contact' },
];

/** Always there. Takes the colours of the section behind it and marks the one being read. */
export function Header({ home = false }: { home?: boolean }) {
  const [here, setHere] = useState('');
  const [solid, setSolid] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let frame = 0;
    let settle = 0;
    const read = () => {
      frame = 0;
      setSolid(window.scrollY > 24);
      const el = bar.current;
      const under = document
        .elementsFromPoint(window.innerWidth / 2, (el?.offsetHeight ?? 64) + 4)
        .find((n) => !el?.contains(n) && n.closest('[data-tone]'))
        ?.closest<HTMLElement>('[data-tone]');
      if (el && under) {
        const s = getComputedStyle(under);
        el.style.setProperty('--bar', s.getPropertyValue('--bg'));
        el.style.setProperty('--bar-ink', s.getPropertyValue('--fg'));
      }
      if (home) {
        const reading = document
          .elementsFromPoint(window.innerWidth / 2, window.innerHeight * 0.4)
          .find((n) => n.closest('main > *'))
          ?.closest<HTMLElement>('main > *');
        // Past the last section is the footer, which sits under Contact.
        setHere(reading ? (reading.dataset.nav ?? reading.id) : 'contact');
      }
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(read);
      // A section can change colour just after the scroll that caused it.
      clearTimeout(settle);
      settle = window.setTimeout(read, 120);
    };
    read();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      removeEventListener('scroll', ask);
      removeEventListener('resize', ask);
    };
  }, [home]);

  const to = (hash: string) => (home ? hash : `/${hash}`);
  const close = () => menu.current?.close();

  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header
        ref={bar}
        className="bar"
        data-solid={solid || undefined}
      >
        <a className="bar-home" href={home ? '#home' : '/'} aria-label="FKH — Faraz Kayan Haque Home">
          FKH
        </a>
        <nav className="bar-links" aria-label="Main">
          {links.map((l) => (
            <a key={l.label} href={to(l.href)} aria-current={l.href === `#${here}` ? 'true' : undefined}>
              {l.label}
            </a>
          ))}
        </nav>
        <button type="button" className="bar-menu" onClick={() => menu.current?.showModal()}>
          Menu
        </button>
      </header>
      <dialog
        ref={menu}
        className="menu"
        aria-label="Menu"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <button type="button" className="menu-close" onClick={close}>
          Close
        </button>
        <nav aria-label="Main">
          {links.map((l) => (
            <a
              key={l.label}
              href={to(l.href)}
              onClick={close}
              aria-current={l.href === `#${here}` ? 'true' : undefined}
            >
              {l.label}
            </a>
          ))}
          <a
            href="/photography"
            onClick={(e) => {
              close();
              go(e, '/photography');
            }}
          >
            Photography
          </a>
        </nav>
      </dialog>
    </>
  );
}
