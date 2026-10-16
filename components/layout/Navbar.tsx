'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { BRAND, NAV } from '@/data/pen';
import { DUR, EASE, STAGGER } from '@/lib/motion';
import { scroll } from '@/lib/scroll';
import { stopTour } from '@/lib/pen/journeyControl';

function go(e: React.MouseEvent, href: string, afterMenu = false) {
  if (!href.startsWith('#')) return;
  e.preventDefault();
  stopTour();
  const id = href.slice(1);
  history.replaceState(null, '', href);
  // the full-screen menu freezes scrolling while it is open; let it release the lock before we move the page
  if (afterMenu) window.setTimeout(() => scroll.toId(id), 120);
  else scroll.toId(id);
}

/**
 * Fixed header. Its colour follows `--nav-ink`, which the pinned journey updates as the stage crossfades between
 * ivory and wine, so the wordmark and links are always legible. On small screens the links live in a full-screen menu.
 */
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>('');
  const reduce = useReducedMotion();
  const btn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  // highlight the section in view
  useEffect(() => {
    const ids = NAV.map((n) => n.href.slice(1));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => en.isIntersecting && setActive(en.target.id));
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // menu: lock scroll, Escape closes, focus moves in and back out
  useEffect(() => {
    if (!open) return;
    scroll.lock(true);
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btn.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      scroll.lock(false);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-[80]" style={{
        color: open ? '#F5F0E6' : 'var(--nav-ink)',
        background: open ? 'transparent' : 'var(--nav-bg)',
        backdropFilter: open ? undefined : 'blur(10px)',
        transition: 'color 0.4s, background-color 0.4s',
      }}>
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-0 flex h-[100dvh] flex-col justify-center bg-wine px-[clamp(24px,8vw,72px)]"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE.ink }}
          >
            <nav aria-label="Menu">
              <ul className="flex flex-col gap-2">
                {NAV.map((n, i) => (
                  <motion.li
                    key={n.href}
                    initial={{ opacity: 0, y: reduce ? 0 : 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + i * STAGGER.list, duration: DUR.reveal, ease: EASE.atelier }}
                  >
                    <a
                      ref={i === 0 ? firstLink : undefined}
                      href={n.href}
                      onClick={(e) => {
                        setOpen(false);
                        go(e, n.href, true);
                      }}
                      className="flex items-baseline gap-5 border-b border-ivory/15 py-4 font-serif text-[clamp(2.2rem,9vw,3.4rem)] font-light"
                    >
                      <span className="eyebrow w-8 text-brass">{String(i + 1).padStart(2, '0')}</span>
                      {n.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <p className="mt-10 max-w-xs text-[13px] leading-relaxed text-ivory/60">{BRAND.lede}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <nav aria-label="Primary" className="relative z-10 flex h-[72px] items-center justify-between px-[clamp(20px,4vw,56px)]">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setOpen(false);
            stopTour();
            scroll.to(0, { duration: 1.8 });
          }}
          className="group flex flex-col leading-none"
          aria-label={`${BRAND.fullName} — back to top`}
        >
          <span className="font-serif text-[22px] font-medium uppercase tracking-[0.26em]">{BRAND.name}</span>
          <span className="mt-1 flex items-center gap-2 text-[8.5px] font-semibold uppercase tracking-[0.46em] opacity-80">
            {BRAND.suffix}
            <span aria-hidden className="h-px w-8 bg-current opacity-60 transition-all duration-500 group-hover:w-14" />
          </span>
        </a>

        <ul className="hidden items-center gap-10 md:flex">
          {NAV.map((n) => {
            const current = active === n.href.slice(1);
            return (
              <li key={n.href}>
                <a
                  href={n.href}
                  onClick={(e) => go(e, n.href)}
                  aria-current={current ? 'location' : undefined}
                  className="link-draw py-2 text-[11px] font-semibold uppercase tracking-[0.2em]"
                  style={{ opacity: current ? 1 : 0.78 }}
                >
                  {n.label}
                </a>
              </li>
            );
          })}
        </ul>

        <button
          ref={btn}
          type="button"
          className="-mr-2 inline-flex h-12 w-12 items-center justify-center md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={24} strokeWidth={1.4} /> : <Menu size={24} strokeWidth={1.4} />}
        </button>
      </nav>
    </header>
  );
}
