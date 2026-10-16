'use client';

import { ChevronLeft, ChevronRight, ChevronsDown, Pause, Play, RotateCcw, Shrink } from 'lucide-react';
import { goNext, goPrev, nextWaypoint, prevWaypoint, reassemble, resetPen, toggleTour, useTour } from '@/lib/pen/journeyControl';
import { useChapter } from '@/lib/pen/chapterStore';
import { scroll } from '@/lib/scroll';
import { stopTour } from '@/lib/pen/journeyControl';

const btn =
  'inline-flex h-11 min-w-11 items-center justify-center gap-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] transition-opacity hover:opacity-100 opacity-75 focus-visible:opacity-100';

/**
 * Discreet, functional controls. Each one only moves the page scroll position (see lib/pen/journeyControl.ts), so
 * the scroll bar and these buttons can never disagree. "Play tour" is the explicit auto-scroll mode: it pauses on
 * demand and any wheel / touch / key press hands control straight back to the visitor.
 */
export default function ManualControls() {
  const tour = useTour();
  useChapter(); // re-render on chapter changes so the next/previous labels stay accurate
  const next = nextWaypoint();
  const prev = prevWaypoint();

  return (
    <div
      role="toolbar"
      aria-label="Pen tour controls"
      className="absolute z-40 flex items-center gap-0.5 border hairline bg-[color-mix(in_srgb,var(--stage-bg)_82%,transparent)] px-1 backdrop-blur-[2px] max-md:bottom-[calc(10px+env(safe-area-inset-bottom))] max-md:left-1/2 max-md:-translate-x-1/2 md:bottom-7 md:right-[clamp(14px,2.2vw,36px)]"
      style={{ color: 'var(--stage-fg)' }}
    >
      <button type="button" className={btn} onClick={goPrev} aria-label={prev ? `Previous: ${prev.label}` : 'Back to the beginning'}>
        <ChevronLeft size={16} strokeWidth={1.5} aria-hidden />
      </button>
      <button type="button" className={btn} onClick={goNext} aria-label={next ? `Next: ${next.label}` : 'Continue to the craftsmanship section'}>
        <ChevronRight size={16} strokeWidth={1.5} aria-hidden />
      </button>
      <span aria-hidden className="mx-1 h-5 w-px bg-current opacity-20" />
      <button type="button" className={btn} onClick={toggleTour} aria-pressed={tour === 'playing'} aria-label={tour === 'playing' ? 'Pause guided tour' : 'Play guided tour'}>
        {tour === 'playing' ? <Pause size={15} strokeWidth={1.5} aria-hidden /> : <Play size={15} strokeWidth={1.5} aria-hidden />}
        <span className="hidden lg:inline">{tour === 'playing' ? 'Pause' : 'Tour'}</span>
      </button>
      <button type="button" className={btn} onClick={resetPen} aria-label="Reset the pen to the beginning">
        <RotateCcw size={15} strokeWidth={1.5} aria-hidden />
        <span className="hidden lg:inline">Reset</span>
      </button>
      <button type="button" className={btn} onClick={reassemble} aria-label="Reassemble the pen">
        <Shrink size={15} strokeWidth={1.5} aria-hidden />
        <span className="hidden lg:inline">Reassemble</span>
      </button>
      <span aria-hidden className="mx-1 h-5 w-px bg-current opacity-20" />
      <button
        type="button"
        className={btn}
        onClick={() => {
          stopTour();
          scroll.toId('craft');
        }}
        aria-label="Skip the pen tour and continue to the craftsmanship section"
      >
        <ChevronsDown size={16} strokeWidth={1.5} aria-hidden />
        <span className="hidden lg:inline">Skip</span>
      </button>
    </div>
  );
}
