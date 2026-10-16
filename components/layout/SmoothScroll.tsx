'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/lib/motion';
import { scroll } from '@/lib/scroll';

/**
 * The one and only smooth-scroll system. Lenis smooths wheel input on desktop; it is driven by GSAP's ticker and
 * feeds ScrollTrigger, so there is a single clock. Touch scrolling stays native (syncTouch is off), keyboard
 * scrolling stays native, and with reduced motion nothing is installed at all.
 */
export default function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      lerp: 0.13, // light smoothing: responsive wheel, no rubber-band
      wheelMultiplier: 1,
      smoothWheel: true,
      syncTouch: false,
      autoRaf: false,
    });
    scroll.attach(lenis);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenis.on('scroll', ScrollTrigger.update);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      scroll.attach(null);
    };
  }, []);

  return null;
}
