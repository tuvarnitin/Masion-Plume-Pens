/**
 * Motion tokens. One vocabulary for every UI transition so the site moves with a single voice:
 * calm, slightly decelerated, never bouncy. (The pinned 3D sequence is timed separately, in animationConfig.ts.)
 */
export const EASE = {
  /** Default: quick start, long soft landing. */
  atelier: [0.22, 0.8, 0.2, 1] as [number, number, number, number],
  /** For lines being drawn / wipes. */
  ink: [0.65, 0, 0.2, 1] as [number, number, number, number],
  /** For things leaving. */
  exit: [0.4, 0, 1, 1] as [number, number, number, number],
};

export const DUR = {
  micro: 0.2,
  ui: 0.45,
  reveal: 0.9,
  slow: 1.4,
};

export const STAGGER = {
  text: 0.09,
  list: 0.06,
};

export const VIEWPORT = { once: true, margin: '-10% 0px -8% 0px' } as const;

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isCoarsePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
}
