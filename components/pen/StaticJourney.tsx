'use client';

import Image from 'next/image';
import { ArrowRight, Box } from 'lucide-react';
import { BRAND } from '@/data/pen';
import { CHAPTERS } from '@/data/components';
import { SIGNATURE } from '@/data/signature';
import { Reveal } from '@/components/ui/Reveal';
import { scroll } from '@/lib/scroll';
import type { ChapterId } from '@/types/pen';
import type { FallbackReason } from './PenJourney';

const IMAGES: Record<ChapterId, { src: string; alt: string }> = {
  cap: { src: '/images/craft-lacquer.webp', alt: 'The burgundy lacquered cap' },
  clipBand: { src: '/images/craft-clip.webp', alt: 'The pocket clip and cap band' },
  grip: { src: '/images/craft-band.webp', alt: 'The grip section and joint ring' },
  nib: { src: '/images/craft-nib.webp', alt: 'The engraved gold-coloured nib' },
  feed: { src: '/images/craft-feed.webp', alt: 'The dark finned feed' },
  barrel: { src: '/images/craft-lacquer.webp', alt: 'The lacquered barrel' },
  converter: { src: '/images/craft-converter.webp', alt: 'The transparent ink converter and piston' },
  whole: { src: '/images/colorway-burgundy.webp', alt: 'The complete burgundy fountain pen with its cap beside it' },
};

const NOTE: Record<FallbackReason, string> = {
  reduced: 'Reduced motion is on, so the animated 3D tour is switched off. The same story is told here in still images and text.',
  nowebgl: 'This browser could not start WebGL, so the interactive 3D pen is unavailable. The same story is told here in still images and text.',
  error: 'The 3D pen could not be loaded. The same story is told here in still images and text.',
};

/**
 * Text-and-image version of the whole journey. Everything the 3D experience says is here, with no WebGL and no
 * scroll-driven motion — used for reduced motion, missing WebGL and load failures.
 */
export default function StaticJourney({ reason, onStart3D }: { reason: FallbackReason | null; onStart3D?: () => void }) {
  return (
    <section id="journey" aria-label="The pen, component by component" className="relative bg-ivory">
      <div className="mx-auto grid min-h-[100svh] max-w-[1400px] items-center gap-10 px-[clamp(20px,6vw,96px)] pb-20 pt-32 md:grid-cols-2">
        <div>
          <p className="eyebrow mb-6 text-brass-deep">Writing is a craft</p>
          <h1 className="display text-[clamp(3rem,7vw,6.6rem)] font-light">
            The Art <br /> of Every <br />
            <em className="serif-italic text-burgundy">Stroke.</em>
          </h1>
          <p className="mt-7 max-w-md text-[1.02rem] leading-[1.75] text-olive-deep">{BRAND.lede}</p>
          {reason && <p className="mt-6 max-w-md border-l-2 border-brass pl-4 text-[13px] leading-relaxed text-olive-deep">{NOTE[reason]}</p>}
          <div className="mt-8 flex flex-wrap gap-4">
            <button type="button" className="btn-solid" onClick={() => scroll.toId('static-chapters')}>
              Discover the Craft <ArrowRight size={15} strokeWidth={1.6} aria-hidden />
            </button>
            {onStart3D && (
              <button type="button" className="btn-ghost" onClick={onStart3D}>
                <Box size={15} strokeWidth={1.5} aria-hidden /> Play the 3D tour
              </button>
            )}
          </div>
        </div>
        <div className="relative aspect-square w-full overflow-hidden">
          <Image src="/images/colorway-burgundy.webp" alt="A burgundy lacquer fountain pen with gold-toned trim, resting on burgundy velvet" fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      </div>

      <div id="static-chapters" className="mx-auto max-w-[1400px] px-[clamp(20px,6vw,96px)] pb-16">
        <ol className="space-y-[clamp(64px,10vw,140px)]">
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <article className={`grid items-center gap-8 md:grid-cols-2 md:gap-16 ${i % 2 ? 'md:[&>div:first-child]:order-2' : ''}`}>
                <div className="relative aspect-[4/3] overflow-hidden bg-wine">
                  <Image src={IMAGES[c.id].src} alt={IMAGES[c.id].alt} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
                </div>
                <div>
                  <Reveal>
                    <p className="eyebrow text-brass-deep">
                      {c.number} — of {String(CHAPTERS.length).padStart(2, '0')}
                    </p>
                    <h2 className="display mt-3 text-[clamp(2.2rem,4.4vw,3.8rem)] font-light">{c.name}</h2>
                    <p className="serif-italic mt-2 text-[1.4rem] text-burgundy">{c.headline}</p>
                    <p className="mt-5 max-w-[34rem] leading-[1.75] text-olive-deep">{c.function}</p>
                    <p className="eyebrow mt-6 !text-[10px] text-brass-deep">In this model</p>
                    <dl className="mt-2 max-w-[34rem] text-[14px]">
                      {c.model.map((f) => (
                        <div key={f.label} className="grid grid-cols-[7rem_1fr] gap-3 border-t py-2 hairline">
                          <dt className="opacity-60">{f.label}</dt>
                          <dd>{f.value}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="serif-italic mt-4 text-[1.1rem] text-olive-deep">{c.why}</p>
                  </Reveal>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>

      <div className="bg-wine px-[clamp(20px,6vw,96px)] py-[clamp(64px,10vw,140px)] text-ivory">
        <div className="mx-auto max-w-[1100px]">
          <svg role="img" aria-label="A handwritten signature reading Nitin Tuvar" viewBox={SIGNATURE.viewBox.join(' ')} className="w-[min(80vw,640px)]">
            <path d={SIGNATURE.outline} fill="#C9A55C" />
          </svg>
          <h2 className="display mt-10 text-[clamp(2.6rem,6vw,5.6rem)] font-light">
            Make Every <em className="serif-italic text-brass">Word</em> Matter.
          </h2>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
            <button type="button" className="btn-ghost" onClick={() => scroll.toId('materials')}>
              Explore the Collection <ArrowRight size={15} strokeWidth={1.6} aria-hidden />
            </button>
            <button type="button" className="link-draw text-[11px] font-semibold uppercase tracking-[0.2em]" onClick={() => scroll.toId('craft')}>
              Discover the Atelier
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
