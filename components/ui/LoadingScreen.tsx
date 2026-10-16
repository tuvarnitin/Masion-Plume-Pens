'use client';

import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/motion';
import { introStore } from '@/lib/pen/introStore';

type Phase = 'show' | 'leaving' | 'gone';

/**
 * A brief, skippable intro: ivory paper, the wordmark fades up, a burgundy line is drawn beneath it as the first
 * stroke of a calligrapher. It sits on top of an already-rendered page (nothing waits for it), shows once per
 * session, is skipped by any input, and does not exist at all under reduced motion.
 */
export default function LoadingScreen() {
  const [phase, setPhase] = useState<Phase>('show');
  const leaving = useRef(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem('mpa-intro') === '1';
    } catch {}
    const forced = new URLSearchParams(window.location.search).has('intro');
    if (prefersReducedMotion() || (seen && !forced)) {
      setPhase('gone');
      introStore.finish();
      return;
    }
    try {
      sessionStorage.setItem('mpa-intro', '1');
    } catch {}

    const timers: number[] = [];
    const leave = () => {
      if (leaving.current) return;
      leaving.current = true;
      setPhase('leaving');
      timers.push(window.setTimeout(() => introStore.finish(), 380));
      timers.push(window.setTimeout(() => setPhase('gone'), 1100));
    };
    timers.push(window.setTimeout(leave, 2500));

    const events = ['keydown', 'wheel', 'touchstart', 'pointerdown'] as const;
    events.forEach((e) => window.addEventListener(e, leave, { passive: true }));
    return () => {
      timers.forEach(clearTimeout);
      events.forEach((e) => window.removeEventListener(e, leave));
    };
  }, []);

  if (phase === 'gone') return null;

  return (
    <div
      className="intro fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ivory text-ink"
      style={{
        clipPath: phase === 'leaving' ? 'inset(0 0 100% 0)' : 'inset(0 0 0% 0)',
        transition: 'clip-path 0.95s cubic-bezier(0.65, 0, 0.2, 1)',
      }}
      role="status"
      aria-label="Maison Plume Atelier is loading"
    >
      <p
        className="mp-fade font-serif text-[clamp(1.7rem,4.6vw,3.1rem)] font-light uppercase tracking-[0.34em]"
        style={{ paddingLeft: '0.34em' }}
      >
        Maison Plume
      </p>
      <p className="mp-fade mt-2 text-[10px] font-semibold uppercase tracking-[0.5em] text-brass-deep" style={{ animationDelay: '0.35s', paddingLeft: '0.5em' }}>
        Atelier
      </p>
      <svg aria-hidden viewBox="0 0 420 28" className="mt-7 h-7 w-[min(72vw,420px)] text-burgundy" fill="none">
        <path
          className="mp-draw"
          pathLength={1}
          d="M4 17 C 52 6, 108 24, 178 14 S 304 5, 352 13 C 378 17, 396 14, 416 9"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle className="mp-fade" style={{ animationDelay: '1.7s' }} cx="416" cy="9" r="1.8" fill="currentColor" />
      </svg>
      <button
        type="button"
        onClick={() => {
          if (leaving.current) return;
          leaving.current = true;
          setPhase('leaving');
          window.setTimeout(() => introStore.finish(), 380);
          window.setTimeout(() => setPhase('gone'), 1100);
        }}
        className="mp-fade absolute bottom-9 text-[10px] font-semibold uppercase tracking-[0.3em] text-olive-deep underline-offset-8 hover:underline"
        style={{ animationDelay: '0.9s' }}
      >
        Skip intro
      </button>
    </div>
  );
}
