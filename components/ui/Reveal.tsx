'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { DUR, EASE, VIEWPORT } from '@/lib/motion';

type Tag = 'div' | 'p' | 'h2' | 'h3' | 'li' | 'blockquote' | 'span';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: Tag;
}

/** Fade + small rise when scrolled into view. Reduced motion: opacity only. */
export function Reveal({ children, className, delay = 0, y = 26, as = 'div' }: RevealProps) {
  const reduce = useReducedMotion();
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: reduce ? 0.3 : DUR.reveal, ease: EASE.atelier, delay }}
    >
      {children}
    </M>
  );
}

/**
 * An image frame that opens like a curtain (clip-path) and drifts slightly against the scroll. The inner layer
 * is oversized so the drift never exposes an edge.
 */
export function ImageFrame({ children, className, aspect = '4 / 5' }: { children: ReactNode; className?: string; aspect?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);
  return (
    <motion.div
      ref={ref}
      className={`relative overflow-hidden ${className ?? ''}`}
      style={{ aspectRatio: aspect }}
      initial={{ clipPath: reduce ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)', opacity: reduce ? 0 : 1 }}
      whileInView={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
      viewport={VIEWPORT}
      transition={{ duration: reduce ? 0.3 : 1.2, ease: EASE.ink }}
    >
      <motion.div className="absolute inset-x-0 -inset-y-[8%]" style={{ y: reduce ? 0 : drift }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/** A fine rule that draws itself when it enters the viewport. */
export function DrawLine({ className, vertical = false }: { className?: string; vertical?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      className={`block bg-current ${vertical ? 'w-px h-full origin-top' : 'h-px w-full origin-left'} ${className ?? ''}`}
      initial={{ scaleX: vertical ? 1 : reduce ? 1 : 0, scaleY: vertical ? (reduce ? 1 : 0) : 1 }}
      whileInView={{ scaleX: 1, scaleY: 1 }}
      viewport={VIEWPORT}
      transition={{ duration: 1.3, ease: EASE.ink }}
    />
  );
}
