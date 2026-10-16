'use client';

import { useEffect, useRef } from 'react';
import { CHAPTERS } from '@/data/components';
import { annotationDom, type AnnoSlot } from '@/lib/pen/annotationDom';
import { useChapter } from '@/lib/pen/chapterStore';

function Slot({ index, label }: { index: number; label?: string }) {
  const g = useRef<SVGGElement>(null);
  const leader = useRef<SVGPathElement>(null);
  const tick = useRef<SVGPathElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const text = useRef<SVGTextElement>(null);

  useEffect(() => {
    const slot: AnnoSlot = { root: g.current!, leader: leader.current!, tick: tick.current!, ring: ring.current!, dot: dot.current!, label: text.current! };
    annotationDom.slots[index] = slot;
    return () => {
      if (annotationDom.slots[index] === slot) annotationDom.slots[index] = null;
    };
  }, [index]);

  return (
    <g ref={g} style={{ opacity: 0 }}>
      {/* pathLength=1 lets the layout code draw the leader with a single dash offset */}
      <path ref={leader} pathLength={1} strokeDasharray={1} strokeDashoffset={1} fill="none" stroke="var(--stage-line)" strokeWidth="1" />
      <path ref={tick} fill="none" stroke="var(--stage-line)" strokeWidth="1" />
      <circle ref={ring} r="9" fill="none" stroke="var(--stage-line)" strokeWidth="1" />
      <circle ref={dot} r="2.6" fill="var(--stage-line)" />
      <text
        ref={text}
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="0.2em"
        fill="var(--stage-fg)"
        style={{ textTransform: 'uppercase', fontFamily: 'var(--font-manrope), system-ui, sans-serif' }}
      >
        {label}
      </text>
    </g>
  );
}

/**
 * SVG leader lines anchored to real nodes of the model. This component only renders the (static) elements and
 * registers them; the frame loop (AnnotationProjector, inside the Canvas) projects each node-local anchor to screen
 * space every frame and writes the geometry straight into these refs — no React renders while scrolling.
 */
export default function ComponentAnnotations() {
  const chapter = useChapter();
  const last = useRef(0);
  if (chapter >= 0) last.current = chapter;
  const spec = CHAPTERS[last.current]?.annotations ?? [];
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible">
      {[0, 1, 2].map((k) => (
        <Slot key={k} index={k} label={spec[k]?.label} />
      ))}
    </svg>
  );
}
