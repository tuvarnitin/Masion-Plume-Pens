'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { COLORWAYS, MATERIALS } from '@/data/pen';
import { DUR, EASE } from '@/lib/motion';
import { DrawLine, Reveal } from '@/components/ui/Reveal';

/** Close-up "camera" presets for the studio render: focus point (% of the frame) and zoom. */
const FOCI = [
  { id: 'whole', label: 'Whole pen', x: 50, y: 50, s: 1 },
  { id: 'lacquer', label: 'Lacquer', x: 42, y: 56, s: 2.1 },
  { id: 'trim', label: 'Trim', x: 58, y: 38, s: 2.3 },
  { id: 'nib', label: 'Nib', x: 17, y: 79, s: 2.4 },
] as const;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export default function MaterialsSection() {
  const reduce = useReducedMotion();
  const [colorway, setColorway] = useState(0);
  const [focus, setFocus] = useState<(typeof FOCI)[number]['id']>('whole');
  const radios = useRef<(HTMLButtonElement | null)[]>([]);
  const cw = COLORWAYS[colorway];
  const f = FOCI.find((x) => x.id === focus)!;
  const maxT = (f.s - 1) * 50;
  const tx = clamp(-(f.x - 50) * f.s, -maxT, maxT);
  const ty = clamp(-(f.y - 50) * f.s, -maxT, maxT);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = COLORWAYS.length;
    let next = i;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    else return;
    e.preventDefault();
    setColorway(next);
    radios.current[next]?.focus();
  };

  return (
    <section id="materials" aria-labelledby="materials-title" className="relative overflow-hidden bg-paper/45 py-[clamp(80px,12vw,180px)]">
      <div className="mx-auto max-w-[1400px] px-[clamp(20px,5vw,72px)]">
        <header className="max-w-3xl">
          <Reveal>
            <p className="eyebrow text-brass-deep">Materials &amp; colorways</p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 id="materials-title" className="display mt-5 text-[clamp(2.8rem,6.4vw,6rem)] font-light">
              Lacquer, warm metal, <em className="serif-italic text-burgundy">ink.</em>
            </h2>
          </Reveal>
        </header>

        <div className="mt-[clamp(40px,6vw,90px)] grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          {/* controls + copy */}
          <div className="order-2 flex flex-col lg:order-1">
            <Reveal>
              <p className="eyebrow !text-[10px] text-olive-deep">Colorway</p>
              <div role="radiogroup" aria-label="Colorway" className="mt-4 flex flex-wrap gap-3">
                {COLORWAYS.map((c, i) => {
                  const on = i === colorway;
                  return (
                    <button
                      key={c.id}
                      ref={(el) => {
                        radios.current[i] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={c.name}
                      tabIndex={on ? 0 : -1}
                      onClick={() => setColorway(i)}
                      onKeyDown={(e) => onKey(e, i)}
                      className="group relative h-12 w-12 rounded-full border border-ink/20 transition-transform duration-500 hover:scale-105"
                      style={{ background: `linear-gradient(135deg, ${c.swatch} 58%, ${c.trimSwatch} 58%)` }}
                    >
                      <span
                        aria-hidden
                        className="absolute -inset-[5px] rounded-full border transition-opacity duration-500"
                        style={{ borderColor: 'var(--color-burgundy)', opacity: on ? 1 : 0 }}
                      />
                    </button>
                  );
                })}
              </div>
            </Reveal>

            <div className="mt-8 min-h-[9.5rem]" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={cw.id}
                  initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ duration: DUR.ui, ease: EASE.atelier }}
                >
                  <h3 className="display text-[clamp(2rem,3.4vw,3.2rem)] font-light">{cw.name}</h3>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-brass-deep">
                    {cw.finish} · {cw.trim}
                  </p>
                  <p className="mt-4 max-w-md leading-[1.75] text-olive-deep">{cw.note}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-8">
              <p className="eyebrow !text-[10px] text-olive-deep">Camera</p>
              <div role="group" aria-label="Close-up camera" className="mt-3 flex flex-wrap gap-2">
                {FOCI.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    aria-pressed={focus === x.id}
                    onClick={() => setFocus(x.id)}
                    className={`min-h-11 border px-4 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors duration-500 ${
                      focus === x.id ? 'border-burgundy bg-burgundy text-ivory' : 'border-ink/25 hover:border-burgundy'
                    }`}
                  >
                    {x.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-8 max-w-md border-l-2 border-brass pl-4 text-[12.5px] leading-relaxed text-olive-deep">
              The six colorways are studio renders supplied with the project. Only the burgundy edition exists as the interactive 3D model above.
            </p>
          </div>

          {/* studio render */}
          <div className="order-1 lg:order-2">
            <div className="relative mx-auto aspect-square w-full max-w-[680px] overflow-hidden" style={{ background: cw.tone, transition: 'background 0.8s' }}>
              <motion.div
                className="absolute inset-0"
                animate={{ scale: f.s, x: `${tx}%`, y: `${ty}%` }}
                transition={{ duration: reduce ? 0.2 : 1.1, ease: EASE.ink }}
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={cw.id}
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0.2 : 0.9, ease: EASE.atelier }}
                  >
                    <Image
                      src={cw.image}
                      alt={`${cw.name} fountain pen with ${cw.trim.toLowerCase()}, studio render`}
                      fill
                      sizes="(min-width: 1024px) 46vw, 100vw"
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>
          </div>
        </div>

        {/* material notes, from the model's own material definitions */}
        <div className="mt-[clamp(72px,10vw,150px)]">
          <Reveal>
            <h3 className="display text-[clamp(1.8rem,3vw,2.6rem)] font-light">
              What the burgundy model is <em className="serif-italic text-burgundy">made of</em>
            </h3>
            <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-olive-deep">
              Taken from the material names and parameters inside the supplied file. They describe how the model is rendered, not real-world alloys or lacquer formulas.
            </p>
          </Reveal>
          <div className="mt-8 text-burgundy/30">
            <DrawLine />
          </div>
          <ul>
            {MATERIALS.map((m, i) => (
              <Reveal as="li" key={m.name} delay={Math.min(i, 3) * 0.04} className="grid items-baseline gap-x-8 gap-y-2 border-b border-burgundy/15 py-6 md:grid-cols-[2.5rem_minmax(0,1.1fr)_minmax(0,1.6fr)_minmax(0,0.8fr)]">
                <span aria-hidden className="h-5 w-5 rounded-full border border-ink/20 md:self-center" style={{ background: m.swatch }} />
                <span className="font-serif text-[1.5rem] leading-tight">{m.name}</span>
                <span className="text-[14.5px] leading-[1.7] text-olive-deep">{m.detail}</span>
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-brass-deep md:text-right">{m.src}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
