'use client';

import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStageFrame } from '@/lib/pen/stageBus';
import { scroll } from '@/lib/scroll';

/** Closing copy over the reassembled pen. Opacity and lift follow stage.finalO / finalY. No prices, no checkout. */
export default function FinalRevealSection() {
  const el = useRef<HTMLDivElement>(null);
  useStageFrame((s) => {
    const e = el.current;
    if (!e) return;
    e.style.opacity = String(s.finalO);
    e.style.transform = `translate3d(0, ${s.finalY}px, 0)`;
    e.style.visibility = s.finalO < 0.03 ? 'hidden' : 'visible';
  });

  return (
    <div
      ref={el}
      className="absolute inset-x-0 z-30 px-[clamp(20px,6vw,96px)] max-md:bottom-[calc(76px+env(safe-area-inset-bottom))] md:top-1/2 md:-translate-y-[58%]"
      style={{ opacity: 0, visibility: 'hidden' }}
    >
      <div className="max-w-[min(34rem,92vw)] md:max-w-[min(38rem,42vw)]">
        <p className="eyebrow" style={{ color: 'var(--stage-accent)' }}>
          The instrument, complete
        </p>
        <h2 className="display mt-5 text-[clamp(2.6rem,6vw,6rem)] font-light">
          Make Every <em className="serif-italic" style={{ color: 'var(--stage-accent)' }}>Word</em> Matter.
        </h2>
        <p className="mt-5 max-w-[28rem] text-[clamp(0.9rem,1.05vw,1rem)] leading-[1.75]" style={{ color: 'var(--stage-muted)' }}>
          Eleven parts, one gesture — cap, nib, feed and ink returned exactly to where they began.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <button
            type="button"
            className="inline-flex min-h-12 items-center gap-3 border border-[var(--stage-accent)] px-6 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors duration-500 hover:bg-[var(--stage-accent)] hover:text-[var(--stage-bg)]"
            onClick={() => scroll.toId('materials')}
          >
            Explore the Collection <ArrowRight size={15} strokeWidth={1.6} aria-hidden />
          </button>
          <button type="button" className="link-draw text-[11px] font-semibold uppercase tracking-[0.2em]" onClick={() => scroll.toId('craft')}>
            Discover the Atelier
          </button>
        </div>
      </div>
    </div>
  );
}
