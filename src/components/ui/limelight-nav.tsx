import React, { useState, useRef, useEffect, useCallback, cloneElement } from 'react';

// --- Internal Types and Defaults ---

const DefaultHomeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </svg>
);
const DefaultCompassIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" />
  </svg>
);
const DefaultBellIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

export type NavItem = {
  id: string | number;
  icon: React.ReactElement;
  label?: string;
  onClick?: () => void;
};

const defaultNavItems: NavItem[] = [
  { id: 'default-home', icon: <DefaultHomeIcon />, label: 'Home' },
  { id: 'default-explore', icon: <DefaultCompassIcon />, label: 'Explore' },
  { id: 'default-notifications', icon: <DefaultBellIcon />, label: 'Notifications' },
];

export type LimelightNavProps = {
  items?: NavItem[];
  defaultActiveIndex?: number;
  activeIndex?: number;
  onTabChange?: (index: number) => void;
  className?: string;
  limelightClassName?: string;
  iconContainerClassName?: string;
  iconClassName?: string;
};

/**
 * An adaptive-width navigation bar with a "limelight" effect that highlights the active item
 * and displays the active page title / label.
 */
export const LimelightNav = ({
  items = defaultNavItems,
  defaultActiveIndex = 0,
  activeIndex: controlledActiveIndex,
  onTabChange,
  className = '',
  limelightClassName = '',
  iconContainerClassName = '',
  iconClassName = '',
}: LimelightNavProps) => {
  const [internalActiveIndex, setInternalActiveIndex] = useState(defaultActiveIndex);
  const activeIndex = controlledActiveIndex !== undefined ? controlledActiveIndex : internalActiveIndex;
  const navRef = useRef<HTMLElement | null>(null);
  const navItemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const limelightRef = useRef<HTMLDivElement | null>(null);
  const hasPositionedRef = useRef(false);
  const measureRafRef = useRef<number | null>(null);

  const scheduleLimelightUpdate = useCallback(() => {
    if (measureRafRef.current !== null) return;
    measureRafRef.current = window.requestAnimationFrame(() => {
      measureRafRef.current = null;
      const limelight = limelightRef.current;
      const activeItem = navItemRefs.current[activeIndex];
      if (!limelight || !activeItem) return;

      // Single read phase before writes
      const itemWidth = activeItem.offsetWidth;
      const itemLeft = activeItem.offsetLeft;
      const limelightWidth = Math.max(36, itemWidth - 8);
      const newLeft = itemLeft + itemWidth / 2 - limelightWidth / 2;

      limelight.style.width = `${limelightWidth}px`;
      limelight.style.transform = `translate3d(${newLeft}px, 0, 0)`;
      limelight.style.opacity = '1';

      if (!hasPositionedRef.current) {
        hasPositionedRef.current = true;
        window.requestAnimationFrame(() => {
          if (limelightRef.current) {
            limelightRef.current.classList.add(
              'transition-[transform,width]',
              'duration-300',
              'ease-out'
            );
          }
        });
      }
    });
  }, [activeIndex]);

  useEffect(() => {
    if (items.length === 0) return;
    scheduleLimelightUpdate();

    return () => {
      if (measureRafRef.current !== null) {
        window.cancelAnimationFrame(measureRafRef.current);
        measureRafRef.current = null;
      }
    };
  }, [activeIndex, items.length, scheduleLimelightUpdate]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver(() => {
      scheduleLimelightUpdate();
    });
    ro.observe(nav);

    return () => ro.disconnect();
  }, [scheduleLimelightUpdate]);

  if (items.length === 0) {
    return null;
  }

  const handleItemClick = (index: number, itemOnClick?: () => void) => {
    setInternalActiveIndex(index);
    onTabChange?.(index);
    itemOnClick?.();
  };

  return (
    <nav
      ref={navRef}
      aria-label="Primary navigation"
      className={`relative inline-flex items-center h-12 xs:h-13 sm:h-16 rounded-xl bg-card text-foreground border px-1 xs:px-1.5 sm:px-2 shadow-2xl backdrop-blur-md ${className}`}
    >
      {items.map(({ id, icon, label, onClick }, index) => {
        const isActive = activeIndex === index;
        return (
          <a
            key={id}
            ref={(el) => {
              navItemRefs.current[index] = el;
            }}
            href={`#${id}`}
            tabIndex={0}
            aria-current={isActive ? 'page' : undefined}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleItemClick(index, onClick);
              }
            }}
            className={`relative z-20 flex h-full cursor-pointer items-center justify-center transition-all duration-300 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/80 rounded-lg ${
              isActive
                ? 'px-2 xs:px-2.5 sm:px-4'
                : 'px-1 xs:px-1.5 sm:px-3'
            } ${iconContainerClassName}`}
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                handleItemClick(index, onClick);
              }
            }}
            aria-label={label}
            title={label}
          >
            <span className="flex items-center justify-center">
              {cloneElement(icon as React.ReactElement<{ className?: string; 'aria-hidden'?: boolean }>, {
                'aria-hidden': true,
                className: `w-[18px] h-[18px] xs:w-5 xs:h-5 sm:w-[22px] sm:h-[22px] transition-all duration-200 ease-in-out shrink-0 ${
                  isActive ? 'opacity-100 text-white scale-105' : 'opacity-40 text-zinc-400 hover:opacity-75'
                } ${(icon.props as { className?: string })?.className || ''} ${iconClassName || ''}`,
              })}

              {/* Show the active page title in the navigation bar on tablet and desktop */}
              {label && (
                <span
                  onTransitionEnd={isActive ? scheduleLimelightUpdate : undefined}
                  className={`overflow-hidden whitespace-nowrap text-xs sm:text-[13px] font-medium tracking-tight text-white transition-all duration-300 ease-out select-none ${
                    isActive
                      ? 'hidden sm:inline-block max-w-[120px] opacity-100 ml-1.5 sm:ml-2'
                      : 'hidden sm:inline-block max-w-0 opacity-0 ml-0 pointer-events-none'
                  }`}
                >
                  {label}
                </span>
              )}
            </span>
          </a>
        );
      })}

      <div
        ref={limelightRef}
        aria-hidden="true"
        className={`absolute top-0 left-0 z-10 h-[4.5px] sm:h-[5px] rounded-full bg-primary shadow-[0_45px_15px_var(--primary)] will-change-transform ${limelightClassName}`}
        style={{ transform: 'translate3d(0, 0, 0)', width: '36px', opacity: 0 }}
      >
        <div className="absolute left-[-25%] top-[5px] w-[150%] h-14 [clip-path:polygon(5%_100%,25%_0,75%_0,95%_100%)] bg-gradient-to-b from-primary/30 to-transparent pointer-events-none" />
      </div>
    </nav>
  );
};

export default LimelightNav;
