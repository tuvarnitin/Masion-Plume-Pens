import type { ChapterId, PartId, StageState } from '@/types/pen';

/** Pen root scale: the GLB is in metres; ×10 makes 1 world unit = 100 mm (the pen is ~1.37 units long). */
export const PEN_SCALE = 10;
/** Vertical field of view of the stage camera. */
export const FOV = 22;
/** Sign for the "perpendicular" explode axis so that +y reads as screen-up for the anatomy pose. */
export const PERP_SIGN = -1;

type Pose = { pen: StageState['pen']; cam: StageState['cam'] };

/** The complete, assembled pen in a three-quarter view. */
export const HERO_POSE: Pose = {
  pen: { x: 0, y: 0, z: 0, rx: 0.95, ry: -0.28, rz: -2.62, s: PEN_SCALE },
  cam: { fx: 0, fy: 0, dist: 3.55, ax: 0.2, ay: -0.02 },
};

/** Where the assembled pen settles before anything separates. */
export const ANATOMY_POSE: Pose = {
  pen: { x: 0, y: 0, z: 0, rx: 0.55, ry: 0, rz: -2.74, s: PEN_SCALE },
  cam: { fx: 0, fy: 0, dist: 3.9, ax: 0.2, ay: 0 },
};

/** Writing pose: nib toward the lower-left, pen leaning back toward the viewer. */
export const WRITING_POSE: Pose = {
  pen: { x: 0, y: 0, z: 0, rx: 0.3, ry: 0.62, rz: -2.5, s: PEN_SCALE },
  cam: { fx: 52, fy: 0, dist: 3.75, ax: 0.0, ay: 0.02 },
};

/** Final composition: assembled, warm light, resting on a soft shadow. */
export const FINAL_POSE: Pose = {
  pen: { x: 0, y: 0, z: 0, rx: 0.7, ry: -0.18, rz: -2.7, s: PEN_SCALE },
  cam: { fx: 0, fy: 0, dist: 3.3, ax: 0.2, ay: 0.0 },
};

export interface Step {
  id: ChapterId;
  /** Explode offsets reached at the end of the step (mm, world-aligned: x along the pen, y perpendicular). */
  moves: Partial<Record<PartId, { x?: number; y?: number }>>;
  cam: StageState['cam'];
  /** 0 = ivory stage, 1 = wine stage. */
  tone: number;
}

const CAP_X = 110;

/**
 * One primary component per step, adapted to the real hierarchy of the supplied GLB:
 * the converter is a child of the grip section, so the grip chapter moves the grip with its nib and feed
 * and deliberately leaves the converter behind (a counter-offset is applied by the controller).
 */
export const STEPS: Step[] = [
  {
    id: 'cap',
    moves: { cap: { x: CAP_X }, finial: { x: CAP_X }, band: { x: CAP_X }, clip: { x: CAP_X } },
    cam: { fx: 50, fy: 0, dist: 6.3, ax: 0.2, ay: 0 },
    tone: 1,
  },
  {
    id: 'clipBand',
    moves: { clip: { x: CAP_X + 6, y: 30 }, band: { x: CAP_X + 16 }, finial: { x: CAP_X + 28 } },
    cam: { fx: 142, fy: 6, dist: 3.1, ax: 0.2, ay: 0 },
    tone: 0,
  },
  {
    id: 'grip',
    moves: { grip: { x: 30 }, nib: { x: 30 }, feed: { x: 30 } },
    cam: { fx: 28, fy: 0, dist: 3.6, ax: 0.2, ay: 0 },
    tone: 1,
  },
  {
    id: 'nib',
    moves: { nib: { x: 46, y: 26 } },
    cam: { fx: 82, fy: 8, dist: 2.1, ax: 0.2, ay: 0 },
    tone: 0,
  },
  {
    id: 'feed',
    moves: { feed: { x: 54, y: -22 } },
    cam: { fx: 80, fy: 0, dist: 2.3, ax: 0.2, ay: 0 },
    tone: 1,
  },
  {
    id: 'barrel',
    moves: { barrel: { x: -100 }, ring: { x: -100 } },
    cam: { fx: -62, fy: 0, dist: 3.7, ax: 0.2, ay: 0 },
    tone: 0,
  },
  {
    id: 'converter',
    moves: { converter: { x: -18 }, piston: { x: -34 } },
    cam: { fx: -40, fy: 0, dist: 2.8, ax: 0.2, ay: 0 },
    tone: 1,
  },
  {
    id: 'whole',
    moves: {},
    cam: { fx: 8, fy: 4, dist: 8.7, ax: 0.15, ay: 0 },
    tone: 0,
  },
];

/** Timeline positions, in "viewports of scroll". Total = T.end. */
export const T = {
  heroFade: [0.25, 0.85] as const,
  travel: [0.35, 1.95] as const,
  panelIn: [2.0, 2.3] as const,
  stepStart: (i: number) => 2.5 + 1.3 * i,
  stepLen: 1.3,
  moveDur: 0.55,
  camLead: 0.1,
  annoIn: [0.4, 0.7] as const,
  annoOut: [1.1, 1.25] as const,
  whole: 11.6,
  wholeSettle: [11.6, 12.5] as const,
  panelOut: [13.2, 13.6] as const,
  prep: [13.2, 14.4] as const,
  write: [14.5, 16.9] as const,
  sigHold: 17.3,
  final: [17.3, 18.9] as const,
  reassemble: { lift: [17.3, 17.9] as const, drop: [17.9, 18.4] as const, slide: [18.4, 19.1] as const },
  finalCopy: [18.7, 19.2] as const,
  end: 19.7,
};

/** Cap group parking while the pen writes: lifted clear of the pen and moved well behind the barrel. */
export const PARK = { lift: 60, back: -210 };
/** Where the cap hovers (in front of the nib, lifted) before sliding back on. */
export const APPROACH_X = 85;

/** Scroll positions (timeline time) that the manual controls jump to. */
export const NAV_TIMES = {
  start: 0,
  settled: 2.4,
  chapter: (i: number) => T.stepStart(i) + 0.95,
  whole: 12.7,
  signature: 15.9,
  reassemble: 19.2,
  end: 19.7,
};

/** First timeline time at which chapter `i` is the visible one. */
export const chapterBoundary = (i: number) => (i === 0 ? 2.1 : T.stepStart(i) - 0.1);
