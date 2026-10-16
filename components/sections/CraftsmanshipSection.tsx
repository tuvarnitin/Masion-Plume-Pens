import Image from 'next/image';
import { CRAFT } from '@/data/pen';
import { DrawLine, ImageFrame, Reveal } from '@/components/ui/Reveal';

/**
 * Details, shown large. Every image is a close-up rendered from the supplied GLB; the copy describes what is visible
 * in the model. Nothing here claims a workshop, a person or a production method.
 */
export default function CraftsmanshipSection() {
  return (
    <section id="craft" aria-labelledby="craft-title" className="relative bg-ivory py-[clamp(80px,12vw,180px)]">
      <div className="mx-auto max-w-[1400px] px-[clamp(20px,5vw,72px)]">
        <header className="grid gap-8 md:grid-cols-[1fr_1.2fr] md:items-end">
          <div>
            <Reveal>
              <p className="eyebrow text-brass-deep">The details</p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 id="craft-title" className="display mt-5 text-[clamp(2.8rem,6.4vw,6rem)] font-light">
                Built from <em className="serif-italic text-burgundy">small</em> decisions.
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.16}>
            <p className="max-w-lg text-[1.02rem] leading-[1.8] text-olive-deep md:justify-self-end">
              A fountain pen is a handful of quiet parts doing exact jobs. These close-ups are rendered from the supplied 3D model — what you see is
              what is modelled, and the notes describe design choices, not a manufacturing process.
            </p>
          </Reveal>
        </header>

        <div className="mt-[clamp(56px,8vw,120px)] text-burgundy/30">
          <DrawLine />
        </div>

        <ol className="mt-[clamp(48px,7vw,110px)] space-y-[clamp(72px,11vw,170px)]">
          {CRAFT.map((d, i) => {
            const flip = i % 2 === 1;
            return (
              <li key={d.id}>
                <article className="grid items-center gap-8 md:grid-cols-12 md:gap-10">
                  <div className={`md:col-span-7 ${flip ? 'md:col-start-6 md:row-start-1' : 'md:col-start-1'}`}>
                    <ImageFrame aspect={flip ? '5 / 4' : '4 / 3'} className="bg-wine">
                      <Image
                        src={d.image}
                        alt={d.alt}
                        fill
                        sizes="(min-width: 1024px) 56vw, 100vw"
                        className="object-cover"
                      />
                    </ImageFrame>
                    <p className="eyebrow mt-3 !text-[10px] text-olive-deep">Render from the supplied 3D model</p>
                  </div>

                  <div className={`md:col-span-4 ${flip ? 'md:col-start-1 md:row-start-1' : 'md:col-start-9'}`}>
                    <Reveal>
                      <p className="flex items-center gap-4 text-brass-deep">
                        <span className="eyebrow tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                        <span className="h-px w-12 bg-current opacity-60" />
                        <span className="eyebrow">{d.kicker}</span>
                      </p>
                    </Reveal>
                    <Reveal delay={0.08} as="h3" className="display mt-5 text-[clamp(2rem,3.6vw,3.3rem)] font-light">
                      {d.title}
                    </Reveal>
                    <Reveal delay={0.16}>
                      <p className="mt-5 max-w-[30rem] leading-[1.8] text-olive-deep">{d.body}</p>
                    </Reveal>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
