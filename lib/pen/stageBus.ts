import { useEffect, useRef } from 'react';
import { stage } from './stageState';
import type { StageState } from '@/types/pen';

/**
 * Overlay components (hero copy, info panel, signature, final copy…) are driven from the same mutable stage
 * state as the 3D scene, but they are DOM — so they subscribe here and write styles straight to their refs.
 * React never re-renders for a scroll tick; it only re-renders when the *chapter* changes.
 */
const subs = new Set<() => void>();

export const stageBus = {
  subscribe(fn: () => void) {
    subs.add(fn);
    return () => {
      subs.delete(fn);
    };
  },
  emit() {
    subs.forEach((fn) => fn());
  },
};

/** Run `apply(stage)` now and on every journey update. The callback may change between renders. */
export function useStageFrame(apply: (s: StageState) => void) {
  const ref = useRef(apply);
  ref.current = apply;
  useEffect(() => {
    const run = () => ref.current(stage);
    run();
    return stageBus.subscribe(run);
  }, []);
}
