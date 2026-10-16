'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CHAPTERS } from '@/data/components';
import { DUR, EASE, STAGGER } from '@/lib/motion';

/**
 * One chapter, one panel. Content comes from data/components.ts and has a fixed structure:
 * number · name · headline · how it works (general fountain-pen knowledge) · in this model (verified against the
 * supplied GLB) · why it matters. Only the active chapter is mounted — the previous one leaves before the next enters.
 */
export default function ComponentInfoPanel({ index }: { index: number }) {
  const reduce = useReducedMotion();
  const c = CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, index))];
  const y = reduce ? 0 : 18;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.article
        key={c.id}
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.2, ease: EASE.exit } }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className="flex items-center gap-4"
          initial={{ opacity: 0, y }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DUR.ui, ease: EASE.atelier }}
        >
          <span className="eyebrow" style={{ color: 'var(--stage-accent)' }}>
            {c.number}
          </span>
          <span className="h-px w-14" style={{ background: 'var(--stage-accent)', opacity: 0.6 }} />
          <span className="eyebrow !text-[10px] opacity-70">of {String(CHAPTERS.length).padStart(2, '0')}</span>
        </motion.div>

        <motion.h2
          className="display mt-4 text-[clamp(2.3rem,min(4.6vw,7.4vh),4.6rem)] font-light"
          initial={{ opacity: 0, y }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DUR.reveal * 0.8, ease: EASE.atelier, delay: STAGGER.text }}
        >
          {c.name}
        </motion.h2>

        <motion.p
          className="serif-italic mt-3 text-[clamp(1.15rem,min(1.7vw,2.7vh),1.55rem)] leading-snug"
          style={{ color: 'var(--stage-accent)' }}
          initial={{ opacity: 0, y }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DUR.reveal * 0.8, ease: EASE.atelier, delay: STAGGER.text * 2 }}
        >
          {c.headline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DUR.reveal * 0.8, ease: EASE.atelier, delay: STAGGER.text * 3 }}
        >
          <p className="mt-5 max-w-[31rem] text-[clamp(0.84rem,min(1vw,1.9vh),0.97rem)] leading-[1.72]" style={{ color: 'var(--stage-muted)' }}>
            {c.function}
          </p>

          <p className="eyebrow mt-6 !text-[10px]" style={{ color: 'var(--stage-accent)' }}>
            In this model
          </p>
          <dl className="mt-2 max-w-[31rem] text-[clamp(0.8rem,min(0.95vw,1.8vh),0.9rem)]">
            {c.model.map((f) => (
              <div key={f.label} className="grid grid-cols-[6.5rem_1fr] gap-3 border-t py-[0.5em] hairline">
                <dt className="opacity-60">{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>

          <p className="serif-italic mt-4 hidden max-w-[31rem] text-[1.05rem] leading-snug [@media(min-height:780px)]:block" style={{ color: 'var(--stage-muted)' }}>
            {c.why}
          </p>
        </motion.div>
      </motion.article>
    </AnimatePresence>
  );
}
