'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { WRITING } from '@/data/pen';
import { EASE, STAGGER } from '@/lib/motion';
import { Reveal } from '@/components/ui/Reveal';

/** An original calligraphic flourish (not a signature). Swap the path for any other. */
const FLOURISH =
  'M18 118 C 96 38, 176 36, 214 92 C 246 138, 150 150, 160 104 C 172 52, 330 44, 430 92 C 520 134, 612 120, 690 82 C 760 48, 852 56, 922 98 C 954 118, 984 112, 1000 96';

export default function WritingStorySection() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 55%'] });
  const draw = useSpring(useTransform(scrollYProgress, [0.1, 0.75], [0, 1]), { stiffness: 90, damping: 24, mass: 0.5 });
  const words = WRITING.quote.split(' ');

  return (
    <section ref={ref} id="writing" aria-labelledby="writing-title" className="relative overflow-hidden bg-ivory py-[clamp(96px,14vw,220px)]">
      {/* faint ruled lines, like a page */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.5]"
        style={{ backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 63px, rgba(84,26,43,0.09) 63px, rgba(84,26,43,0.09) 64px)' }}
      />
      <div className="relative mx-auto max-w-[1200px] px-[clamp(20px,6vw,96px)]">
        <Reveal>
          <p className="eyebrow text-brass-deep">The art of writing</p>
        </Reveal>

        <blockquote className="mt-10">
          <h2 id="writing-title" className="display max-w-[16ch] text-[clamp(2.8rem,7.4vw,7.4rem)] font-light">
            <span className="sr-only">{WRITING.quote}</span>
            <span aria-hidden>
              {words.map((w, i) => (
                <span key={i} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                  <motion.span
                    className={`inline-block ${w.startsWith('more') || w.startsWith('screen') ? 'serif-italic text-burgundy' : ''}`}
                    initial={{ y: reduce ? 0 : '105%', opacity: reduce ? 0 : 1 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    viewport={{ once: true, margin: '-12% 0px' }}
                    transition={{ duration: reduce ? 0.4 : 1.1, ease: EASE.atelier, delay: i * STAGGER.text }}
                  >
                    {w}&nbsp;
                  </motion.span>
                </span>
              ))}
            </span>
          </h2>
        </blockquote>

        <svg aria-hidden viewBox="0 0 1000 160" className="mt-10 h-auto w-[min(100%,720px)] text-burgundy" fill="none">
          <motion.path d={FLOURISH} stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ pathLength: reduce ? 1 : draw }} />
          <motion.path d={FLOURISH} stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" transform="translate(0 7)" opacity="0.45" style={{ pathLength: reduce ? 1 : draw }} />
        </svg>

        <div className="mt-16 grid gap-10 md:grid-cols-2 md:gap-20">
          {WRITING.paragraphs.map((p, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <p className="text-[clamp(1.05rem,1.35vw,1.22rem)] leading-[1.9] text-olive-deep first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-[4.2rem] first-letter:leading-[0.8] first-letter:text-burgundy">
                {p}
              </p>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <p className="mt-10 text-[11px] uppercase tracking-[0.2em] text-olive-deep/70">{WRITING.attribution}</p>
        </Reveal>
      </div>
    </section>
  );
}
