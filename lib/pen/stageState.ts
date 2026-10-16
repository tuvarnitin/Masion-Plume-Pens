import type { PartId, StageState } from '@/types/pen';
import { PART_IDS } from './componentRegistry';
import { HERO_POSE } from './animationConfig';

export function createStage(): StageState {
  const parts = {} as StageState['parts'];
  PART_IDS.forEach((id) => (parts[id] = { x: 0, y: 0 }));
  return {
    pen: { ...HERO_POSE.pen },
    cam: { ...HERO_POSE.cam },
    parts,
    tone: 0,
    anno: 0,
    ink: 0,
    track: 0,
    shadow: 0.55,
    pointer: 1,
    env: 1,
    heroO: 1,
    heroY: 0,
    panelO: 0,
    sigO: 0,
    sigS: 1,
    sigX: 0,
    sigY: 0,
    capO: 0,
    finalO: 0,
    finalY: 24,
    chapter: -1,
    phase: 'hero',
  };
}

/**
 * Single mutable animation state. The GSAP timeline writes it; the React Three Fiber frame loop and the
 * DOM overlay read it. Nothing else writes pen transforms, so two animation systems never fight over one value.
 */
export const stage: StageState = createStage();

export function resetStage() {
  Object.assign(stage, createStage());
}

export function zeroParts(parts: Record<PartId, { x: number; y: number }>) {
  PART_IDS.forEach((id) => {
    parts[id].x = 0;
    parts[id].y = 0;
  });
}
