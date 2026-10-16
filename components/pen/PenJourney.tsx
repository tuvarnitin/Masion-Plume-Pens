'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAPTERS } from '@/data/components';
import { buildJourney, chapterAt, disposeJourney, phaseAt } from '@/lib/animations/scrollTimeline';
import { chapterStore } from '@/lib/pen/chapterStore';
import { journey, stopTour } from '@/lib/pen/journeyControl';
import { pointer } from '@/lib/pen/pointer';
import { hasWebGL, sceneStatus, useSceneStatus } from '@/lib/pen/status';
import { stageBus } from '@/lib/pen/stageBus';
import { stage } from '@/lib/pen/stageState';
import { toneVars } from '@/lib/pen/transformUtils';
import { isCoarsePointer, prefersReducedMotion } from '@/lib/motion';
import PenHero from '@/components/hero/PenHero';
import AnatomySection from '@/components/sections/AnatomySection';
import InkSignatureSection from '@/components/sections/InkSignatureSection';
import FinalRevealSection from '@/components/sections/FinalRevealSection';
import ComponentAnnotations from './ComponentAnnotations';
import ManualControls from './ManualControls';

// The WebGL scene is a separate chunk: the page is readable before three.js has even downloaded.
const PenCanvas = dynamic(() => import('./PenCanvas'), { ssr: false });

export type FallbackReason = 'nowebgl' | 'error' | 'reduced';

interface Props {
  onFallback: (reason: FallbackReason) => void;
  /** The visitor chose the 3D tour even though reduced motion is on. */
  forced?: boolean;
}

/**
 * The pinned stage. A tall wrapper provides the scroll distance; a CSS-sticky stage inside it stays on screen.
 * (No ScrollTrigger pin → no pin-spacer, no jump when the section starts or ends.) One GSAP timeline, scrubbed by
 * the scroll position, writes the shared stage state that the 3D scene and all overlays read.
 */
export default function PenJourney({ onFallback, forced = false }: Props) {
  const wrap = useRef<HTMLElement>(null);
  const stageEl = useRef<HTMLDivElement>(null);
  const poolLight = useRef<HTMLDivElement>(null);
  const poolDark = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(true);
  const status = useSceneStatus();

  useEffect(() => {
    if (status === 'error' || status === 'nowebgl') onFallback(status);
  }, [status, onFallback]);

  useEffect(() => {
    if (!forced && prefersReducedMotion()) {
      onFallback('reduced');
      return;
    }
    if (!hasWebGL()) {
      sceneStatus.set('nowebgl');
      return;
    }
    setMounted(true);

    const wrapEl = wrap.current!;
    const stageNode = stageEl.current!;
    const root = document.documentElement;
    const coarse = isCoarsePointer();

    const applyTone = () => {
      // the nav follows the stage only while the stage is on screen (a lagging scrub, or a jump past the end, must not repaint it)
      const stageOn = wrapEl.getBoundingClientRect().bottom > 72;
      const vars = toneVars(stage.tone);
      for (const k in vars) stageNode.style.setProperty(k, vars[k]);
      root.style.setProperty('--nav-ink', stageOn ? vars['--stage-fg'] : '#1D1B1A');
      root.style.setProperty('--nav-bg', stageOn ? 'transparent' : 'rgba(245,240,230,0.88)');
      if (poolLight.current) poolLight.current.style.opacity = String(1 - stage.tone);
      if (poolDark.current) poolDark.current.style.opacity = String(stage.tone);
    };

    const handles = buildJourney({
      trigger: wrapEl,
      scrub: coarse || forced ? 0.35 : true,
      onUpdate: (t) => {
        journey.time = t;
        const ch = chapterAt(t);
        stage.chapter = ch;
        stage.phase = phaseAt(t);
        chapterStore.set(ch);
        applyTone();
        stageBus.emit();
      },
    });
    journey.set(handles);
    applyTone();
    stageBus.emit();

    // give the nav its default colour back once the stage has scrolled away
    const navTrigger = ScrollTrigger.create({
      trigger: wrapEl,
      start: 'top top',
      end: 'bottom top+=72',
      onToggle: (self) => {
        if (!self.isActive) applyTone();
      },
    });

    // render only while the stage is on screen
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '120px' });
    io.observe(wrapEl);

    // tiny pointer response on the hero (fine pointers only)
    pointer.enabled = !coarse && !forced;
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (pointer.enabled) window.addEventListener('pointermove', onMove, { passive: true });

    // layout is fixed by CSS, but fonts / the image-less stage can still change measurements slightly
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);

    return () => {
      window.removeEventListener('load', refresh);
      window.removeEventListener('pointermove', onMove);
      io.disconnect();
      navTrigger.kill();
      stopTour();
      disposeJourney(handles);
      journey.set(null);
      chapterStore.set(-1);
      root.style.setProperty('--nav-ink', '#1D1B1A');
      root.style.setProperty('--nav-bg', 'rgba(245,240,230,0.88)');
    };
  }, [forced, onFallback]);

  return (
    <section ref={wrap} id="journey" aria-label="The pen, component by component" className="journey-wrap relative">
      <div
        ref={stageEl}
        className="journey-stage sticky top-0 w-full overflow-hidden"
        style={{ background: 'var(--stage-bg)', color: 'var(--stage-fg)' }}
      >
        {/* soft studio pool of light behind the pen: warm paper-white on ivory, a faint wine glow on the dark stage */}
        <div ref={poolLight} aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(60% 75% at 68% 46%, rgba(255,251,242,0.85), rgba(255,251,242,0) 70%)' }} />
        <div ref={poolDark} aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(55% 70% at 68% 46%, rgba(132,52,70,0.5), rgba(132,52,70,0) 70%)', opacity: 0 }} />
        <InkSignatureSection />
        <div className="absolute inset-0 z-20">{mounted && <PenCanvas active={active} />}</div>
        <ComponentAnnotations />
        <PenHero />
        <AnatomySection />
        <FinalRevealSection />
        <ManualControls />
        {status === 'loading' && <SceneLoading />}
        <a
          href="#craft"
          onClick={(e) => {
            e.preventDefault();
            stopTour();
            import('@/lib/scroll').then(({ scroll }) => scroll.toId('craft'));
          }}
          className="skip-link !left-1/2 !-translate-x-1/2"
        >
          Skip the pen tour
        </a>
      </div>

      {/* The same content, in reading order, for assistive technology (the visual panel is aria-hidden). */}
      <div className="sr-only-static">
        <h2>Pen anatomy</h2>
        <ol>
          {CHAPTERS.map((c) => (
            <li key={c.id}>
              <h3>
                {c.number}. {c.name} — {c.headline}
              </h3>
              <p>{c.function}</p>
              <ul>
                {c.model.map((f) => (
                  <li key={f.label}>
                    {f.label}: {f.value}
                  </li>
                ))}
              </ul>
              <p>{c.why}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function SceneLoading() {
  return (
    <div className="pointer-events-none absolute z-30 flex flex-col items-center gap-4 max-md:left-1/2 max-md:top-[58%] max-md:-translate-x-1/2 md:right-[22%] md:top-1/2 md:-translate-y-1/2" role="status">
      <span className="relative block h-px w-24 overflow-hidden bg-burgundy/20">
        <span className="absolute inset-y-0 left-0 w-1/2 animate-[mp-load_1.4s_ease-in-out_infinite] bg-burgundy" />
      </span>
      <span className="eyebrow !text-[10px] text-olive-deep">Preparing the pen</span>
    </div>
  );
}
