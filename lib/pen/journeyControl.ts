import { useSyncExternalStore } from 'react';
import type { JourneyHandles } from '@/lib/animations/scrollTimeline';
import { CHAPTERS } from '@/data/components';
import { NAV_TIMES, T } from '@/lib/pen/animationConfig';
import { scroll } from '@/lib/scroll';

/**
 * Manual controls. The interaction model is deliberately simple: *the scroll position is the only source of
 * truth*. Every manual action (next, previous, jump to chapter, reassemble, guided tour) just moves the page
 * to the scroll offset where the timeline is in the wanted state. So the timeline can never overwrite a manual
 * choice, and there is nothing to "sync back" when the visitor starts scrolling again.
 */
let handles: JourneyHandles | null = null;

export const journey = {
  /** Current timeline time (viewports of scroll). Written by the journey on every update. */
  time: 0,
  set(h: JourneyHandles | null) {
    handles = h;
  },
  get ready() {
    return handles !== null;
  },
};

export interface Waypoint {
  t: number;
  label: string;
}

export const WAYPOINTS: Waypoint[] = [
  { t: NAV_TIMES.start, label: 'the beginning' },
  { t: NAV_TIMES.settled, label: 'the assembled pen' },
  ...CHAPTERS.slice(0, 7).map((c, i) => ({ t: NAV_TIMES.chapter(i), label: c.name })),
  { t: NAV_TIMES.whole, label: 'the whole instrument' },
  { t: NAV_TIMES.signature, label: 'the signature' },
  { t: NAV_TIMES.reassemble, label: 'the reassembled pen' },
];

const EPS = 0.2;

export function nextWaypoint(): Waypoint | null {
  return WAYPOINTS.find((w) => w.t > journey.time + EPS) ?? null;
}
export function prevWaypoint(): Waypoint | null {
  for (let i = WAYPOINTS.length - 1; i >= 0; i--) if (WAYPOINTS[i].t < journey.time - EPS) return WAYPOINTS[i];
  return null;
}

export function goToTime(t: number, opts: { duration?: number; immediate?: boolean } = {}) {
  if (!handles) return;
  stopTour();
  scroll.to(handles.scrollForTime(t), { duration: opts.duration ?? 1.6, immediate: opts.immediate });
}

export function goNext() {
  const w = nextWaypoint();
  if (w) goToTime(w.t);
  else {
    stopTour();
    scroll.toId('craft');
  }
}
export function goPrev() {
  const w = prevWaypoint();
  if (w) goToTime(w.t);
  else goToTime(0);
}
export function goChapter(i: number) {
  goToTime(i === 7 ? NAV_TIMES.whole : NAV_TIMES.chapter(i));
}
export function resetPen() {
  goToTime(0, { duration: 2 });
}
export function reassemble() {
  goToTime(NAV_TIMES.reassemble, { duration: 2 });
}
export function startFromHero() {
  goToTime(NAV_TIMES.settled, { duration: 2 });
}

// ---------------------------------------------------------------------------------------------------
// Guided tour: an explicit "auto-scroll" mode the visitor can pause. Any wheel / touch / key input hands
// control straight back to the visitor, so the tour never fights the scroll bar.
// ---------------------------------------------------------------------------------------------------
export type TourState = 'idle' | 'playing' | 'paused';
let tour: TourState = 'idle';
const tourSubs = new Set<() => void>();
const setTour = (s: TourState) => {
  if (s === tour) return;
  tour = s;
  tourSubs.forEach((f) => f());
};
export const useTour = () =>
  useSyncExternalStore(
    (f) => {
      tourSubs.add(f);
      return () => {
        tourSubs.delete(f);
      };
    },
    () => tour,
    () => 'idle' as TourState,
  );

let raf = 0;
let last = 0;
let cleanupInput: (() => void) | null = null;

function loop(now: number) {
  if (tour !== 'playing' || !handles) return;
  const dt = Math.min(0.2, (now - last) / 1000);
  last = now;
  if (journey.time >= T.end - 0.06) {
    stopTour();
    return;
  }
  const speed = window.innerHeight * 0.34; // px per second → roughly a minute for the whole journey
  scroll.to(window.scrollY + speed * dt, { immediate: true });
  raf = requestAnimationFrame(loop);
}

export function stopTour() {
  cancelAnimationFrame(raf);
  cleanupInput?.();
  cleanupInput = null;
  setTour('idle');
}

export function pauseTour() {
  if (tour !== 'playing') return;
  cancelAnimationFrame(raf);
  setTour('paused');
}

export function playTour() {
  if (!handles) return;
  if (journey.time >= T.end - 0.3) scroll.to(0, { immediate: true });
  setTour('playing');
  last = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
  if (!cleanupInput) {
    const stop = () => stopTour();
    const keys = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) stopTour();
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', keys);
    cleanupInput = () => {
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', keys);
    };
  }
}

export function toggleTour() {
  if (tour === 'playing') pauseTour();
  else playTour();
}
