import type Lenis from 'lenis';
import { prefersReducedMotion } from './motion';

let lenis: Lenis | null = null;
let locks = 0;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * The single place that moves the page programmatically. When Lenis is running it owns the scroll position;
 * otherwise the native scroller is used. Nothing else in the app calls window.scrollTo.
 */
export const scroll = {
  attach(l: Lenis | null) {
    lenis = l;
  },
  get active() {
    return lenis !== null;
  },

  /** Scroll to an absolute document offset in px. */
  to(y: number, opts: { duration?: number; immediate?: boolean } = {}) {
    const immediate = opts.immediate || prefersReducedMotion();
    if (lenis) {
      lenis.scrollTo(y, { immediate, duration: opts.duration ?? 1.5, easing: easeInOutCubic, lock: false });
    } else {
      window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
    }
  },

  /** Scroll to the top of an element by id (used by nav anchors, skip links and CTAs). */
  toId(id: string, opts: { duration?: number } = {}) {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY;
    scroll.to(y, { duration: opts.duration ?? 1.7 });
    // keep keyboard focus order sensible after a jump
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  },

  /** Freeze / release page scrolling (full-screen menu). Reference-counted. */
  lock(on: boolean) {
    locks = Math.max(0, locks + (on ? 1 : -1));
    const locked = locks > 0;
    if (lenis) (locked ? lenis.stop() : lenis.start());
    document.documentElement.style.overflow = locked ? 'hidden' : '';
  },
};
