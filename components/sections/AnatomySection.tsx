'use client';

import { useRef } from 'react';
import { CHAPTERS } from '@/data/components';
import { useChapter } from '@/lib/pen/chapterStore';
import { useStageFrame } from '@/lib/pen/stageBus';
import { goChapter } from '@/lib/pen/journeyControl';
import ComponentInfoPanel from '@/components/pen/ComponentInfoPanel';

/**
 * The anatomy overlay: info panel on the left (a bottom sheet on phones) and the chapter progress rail at the
 * edge. The 3D pen itself lives in the shared pinned stage behind it.
 */
export default function AnatomySection() {
  const chapter = useChapter();
  const shown = useRef(0);
  if (chapter >= 0) shown.current = chapter;

  const panel = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const scrim = useRef<HTMLDivElement>(null);

  useStageFrame((s) => {
    const o = s.panelO;
    const vis = o < 0.03 ? 'hidden' : 'visible';
    if (panel.current) {
      panel.current.style.opacity = String(o);
      panel.current.style.visibility = vis;
    }
    if (scrim.current) scrim.current.style.opacity = String(o);
    if (rail.current) {
      rail.current.style.opacity = String(o);
      rail.current.style.visibility = vis;
    }
  });

  return (
    <>
      {/* keeps the copy legible when an exploded part drifts behind the text column */}
      <div
        ref={scrim}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[25] bg-[linear-gradient(to_top,var(--stage-bg)_0%,var(--stage-bg)_24%,transparent_46%)] md:bg-[linear-gradient(to_right,var(--stage-bg)_0%,var(--stage-bg)_31%,transparent_47%)]"
        style={{ opacity: 0 }}
      />
      <div
        ref={panel}
        className="pointer-events-none absolute z-30 bottom-[calc(76px+env(safe-area-inset-bottom))] left-[clamp(20px,5vw,64px)] right-[clamp(20px,5vw,64px)] md:bottom-auto md:right-auto md:top-1/2 md:w-[min(32rem,36vw)] md:-translate-y-1/2 md:pt-4"
        style={{ opacity: 0, visibility: 'hidden' }}
      >
        <div className="max-md:max-h-[34svh] max-md:overflow-hidden max-md:[&_dl]:hidden max-md:[&_.serif-italic:last-child]:hidden">
          <ComponentInfoPanel index={shown.current} />
        </div>
      </div>

      {/* chapter progress rail */}
      <nav aria-label="Chapters" className="absolute z-30 max-md:left-[clamp(20px,5vw,64px)] max-md:right-[clamp(20px,5vw,64px)] max-md:top-[78px] md:right-[clamp(14px,2.2vw,36px)] md:top-1/2 md:-translate-y-1/2">
        <ol
          ref={rail}
          className="flex gap-0 max-md:items-stretch max-md:justify-between md:flex-col md:items-end md:gap-1"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          {CHAPTERS.map((c, i) => {
            const on = shown.current === i;
            return (
              <li key={c.id} className="max-md:flex-1">
                <button
                  type="button"
                  onClick={() => goChapter(i)}
                  aria-label={`Go to chapter ${c.number}: ${c.name}`}
                  aria-current={on ? 'step' : undefined}
                  className="group flex items-center gap-3 max-md:h-11 max-md:w-full max-md:items-center max-md:justify-center md:h-8 md:flex-row-reverse md:pl-3"
                >
                  <span
                    aria-hidden
                    className="block transition-all duration-500 max-md:h-[2px] max-md:w-[calc(100%-6px)] md:h-px"
                    style={{
                      background: on ? 'var(--stage-accent)' : 'var(--stage-fg)',
                      opacity: on ? 1 : 0.28,
                      width: undefined,
                    }}
                    data-on={on}
                  />
                  <span
                    aria-hidden
                    className="eyebrow hidden !text-[10px] tabular-nums transition-all duration-500 md:block"
                    style={{ color: on ? 'var(--stage-accent)' : 'var(--stage-fg)', opacity: on ? 1 : 0.45 }}
                  >
                    {c.number}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      <style>{`
        @media (min-width: 768px) {
          nav[aria-label="Chapters"] button > span:first-child { width: 14px; }
          nav[aria-label="Chapters"] button[aria-current="step"] > span:first-child { width: 40px; }
        }
      `}</style>
    </>
  );
}
