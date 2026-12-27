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

/** Shows on the way up, steps aside on the way down, and takes the colours of the section behind it. */
export function Header({ home = false }: { home?: boolean }) {
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 120);
        last = y;
      }
      setSolid(y > 24);
      const el = bar.current;
      const under = document
        .elementsFromPoint(window.innerWidth / 2, 36)
        .find((n) => !el?.contains(n) && n.closest('[data-tone]'))
        ?.closest<HTMLElement>('[data-tone]');
      if (el && under) {
        const s = getComputedStyle(under);
        el.style.setProperty('--bar', s.getPropertyValue('--bg'));
        el.style.setProperty('--bar-ink', s.getPropertyValue('--fg'));
      }
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', ask);
      removeEventListener('resize', ask);
    };
  }, []);

  const to = (hash: string) => (home ? hash : `/${hash}`);
  const close = () => menu.current?.close();

  return (
    <>
      <header
        ref={bar}
        className="bar"
        data-hidden={hidden || undefined}
        data-solid={solid || undefined}
        onFocus={() => setHidden(false)}
      >
        <a className="bar-home" href={home ? '#home' : '/'} aria-label="FKH — Faraz Kayan Haque Home">
          FKH
        </a>
        <nav className="bar-links" aria-label="Main">
          {links.map((l) => (
            <a key={l.label} href={to(l.href)}>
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
            <a key={l.label} href={to(l.href)} onClick={close}>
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
