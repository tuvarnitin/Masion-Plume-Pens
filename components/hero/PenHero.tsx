'use client';

import { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '@/data/pen';
import { DUR, EASE, STAGGER } from '@/lib/motion';
import { useIntroDone } from '@/lib/pen/introStore';
import { useStageFrame } from '@/lib/pen/stageBus';
import { startFromHero } from '@/lib/pen/journeyControl';

const LINES = ['The Art', 'of Every', 'Stroke.'];

/**
 * Hero copy. The 3D pen is the centrepiece; this is the quiet editorial column beside it. The wrapper's opacity
 * and lift are scroll-driven (stage.heroO / heroY); the line-by-line entrance belongs to Framer Motion and runs
 * once the intro has finished — two systems, two different elements.
 */
export default function PenHero() {
  const reduce = useReducedMotion();
  const introDone = useIntroDone();
  const wrap = useRef<HTMLDivElement>(null);

  useStageFrame((s) => {
    const el = wrap.current;
    if (!el) return;
    el.style.opacity = String(s.heroO);
    el.style.transform = `translate3d(0, ${s.heroY}px, 0)`;
    const hidden = s.heroO < 0.04;
    el.style.visibility = hidden ? 'hidden' : 'visible';
  });

  const rise = (i: number) => ({
    initial: { y: reduce ? 0 : '105%', opacity: reduce ? 0 : 1 },
    animate: introDone ? { y: 0, opacity: 1 } : undefined,
    transition: { duration: reduce ? 0.4 : 1.15, ease: EASE.atelier, delay: 0.1 + i * STAGGER.text },
  });

  return (
    <div ref={wrap} className="absolute inset-0 z-30 flex flex-col justify-end lg:justify-center px-[clamp(20px,6vw,96px)] pb-28 pt-24 will-change-transform lg:pb-24">
      <div className="max-w-[min(34rem,92vw)] md:max-w-[min(40rem,46vw)]">
        <motion.p
          className="eyebrow mb-6 text-brass-deep"
          initial={{ opacity: 0 }}
          animate={introDone ? { opacity: 1 } : undefined}
          transition={{ duration: DUR.slow, delay: 0.05 }}
        >
          Writing is a craft
        </motion.p>

        <h1 className="display text-[clamp(3.1rem,7.2vw,7.2rem)] font-light text-ink">
          {LINES.map((l, i) => (
            <span key={l} className="block overflow-hidden pb-[0.08em]">
              <motion.span className="block" {...rise(i)}>
                {i === 2 ? <em className="serif-italic text-burgundy">{l}</em> : l}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          className="mt-7 max-w-[30rem] text-[clamp(0.95rem,1.15vw,1.08rem)] leading-[1.75] text-olive-deep"
          initial={{ opacity: 0, y: reduce ? 0 : 16 }}
          animate={introDone ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: DUR.reveal, ease: EASE.atelier, delay: 0.55 }}
        >
          {BRAND.lede}
        </motion.p>

        <motion.div
          className="mt-9"
          initial={{ opacity: 0, y: reduce ? 0 : 16 }}
          animate={introDone ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: DUR.reveal, ease: EASE.atelier, delay: 0.75 }}
        >
          <button type="button" className="btn-solid group" onClick={startFromHero}>
            Discover the Craft
            <ArrowRight size={15} strokeWidth={1.6} aria-hidden className="transition-transform duration-500 group-hover:translate-x-1.5" />
          </button>
        </motion.div>
      </div>

      <div aria-hidden className="absolute bottom-8 left-[clamp(20px,6vw,96px)] flex items-end gap-4 text-olive-deep">
        <span className="relative block h-14 w-px overflow-hidden bg-current/25">
          <span className="mp-cue absolute inset-0 block bg-burgundy" />
        </span>
        <span className="eyebrow !text-[10px]">Scroll to begin</span>
      </div>
    </div>
  );
}
