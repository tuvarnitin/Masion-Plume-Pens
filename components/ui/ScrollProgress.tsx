'use client';

import { motion, useScroll, useSpring } from 'framer-motion';

/** A 2px reading-progress line along the top edge of the page. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[85] h-[2px]">
      <motion.div className="h-full origin-left bg-burgundy" style={{ scaleX }} />
    </div>
  );
}
