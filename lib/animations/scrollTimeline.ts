import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PartId, StageState } from '@/types/pen';
import { PART_IDS } from '@/lib/pen/componentRegistry';
import { ANATOMY_POSE, APPROACH_X, FINAL_POSE, HERO_POSE, PARK, STEPS, T, WRITING_POSE, chapterBoundary } from '@/lib/pen/animationConfig';
import { stage } from '@/lib/pen/stageState';

type Bag = Record<string, number>;

/**
 * Builds sequential tweens for one numeric property at a time. Every tween is created with explicit from/to
 * values (the previous end value), so the timeline is deterministic: jumping anywhere on the scroll bar, or
 * scrolling backward, always lands on the same state.
 */
class Tracker {
  private last = new WeakMap<object, Bag>();
  constructor(private tl: gsap.core.Timeline) {}

  init(obj: Bag, key: string, v: number) {
    obj[key] = v;
    const b = this.last.get(obj) ?? {};
    b[key] = v;
    this.last.set(obj, b);
  }

  to(obj: Bag, key: string, [t0, t1]: readonly [number, number], v: number, ease = 'power2.inOut') {
    const b = this.last.get(obj) ?? {};
    const from = b[key] ?? obj[key];
    if (from === v) return;
    this.tl.fromTo(obj, { [key]: from }, { [key]: v, duration: Math.max(0.0001, t1 - t0), ease, immediateRender: false }, t0);
    b[key] = v;
    this.last.set(obj, b);
  }

  many(obj: Bag, vals: Bag, win: readonly [number, number], ease?: string) {
    Object.entries(vals).forEach(([k, v]) => this.to(obj, k, win, v, ease));
  }
}

const CAP_GROUP: PartId[] = ['cap', 'finial', 'band', 'clip'];

export interface JourneyHandles {
  timeline: gsap.core.Timeline;
  trigger: ScrollTrigger;
  total: number;
  /** Scroll offset (px, document space) for a timeline time. */
  scrollForTime(t: number): number;
}

interface Options {
  trigger: Element;
  scrub: number | boolean;
  onUpdate: (time: number) => void;
}

let registered = false;

export function buildJourney({ trigger, scrub, onUpdate }: Options): JourneyHandles {
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  const S = stage;
  // Start from the hero state every time the timeline is (re)built — safe under React Strict Mode.
  S.pen = { ...HERO_POSE.pen };
  S.cam = { ...HERO_POSE.cam };
  PART_IDS.forEach((id) => (S.parts[id] = { x: 0, y: 0 }));
  Object.assign(S, { tone: 0, anno: 0, ink: 0, track: 0, shadow: 0.5, pointer: 1, heroO: 1, heroY: 0, panelO: 0, sigO: 0, sigS: 1, sigX: 0, sigY: 0, capO: 0, finalO: 0, finalY: 28, env: 1 } satisfies Partial<StageState>);

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  const tr = new Tracker(tl);

  // ---- initial values ----
  (['x', 'y', 'z', 'rx', 'ry', 'rz', 's'] as const).forEach((k) => tr.init(S.pen as unknown as Bag, k, S.pen[k]));
  (['fx', 'fy', 'dist', 'ax', 'ay'] as const).forEach((k) => tr.init(S.cam as unknown as Bag, k, S.cam[k]));
  PART_IDS.forEach((id) => {
    tr.init(S.parts[id], 'x', 0);
    tr.init(S.parts[id], 'y', 0);
  });
  (['tone', 'anno', 'ink', 'track', 'shadow', 'pointer', 'heroO', 'heroY', 'panelO', 'sigO', 'sigS', 'sigX', 'sigY', 'capO', 'finalO', 'finalY', 'env'] as const).forEach((k) => tr.init(S as unknown as Bag, k, S[k] as number));

  const P = S.pen as unknown as Bag;
  const C = S.cam as unknown as Bag;
  const St = S as unknown as Bag;

  // ---- A. hero ----
  tr.to(St, 'heroO', T.heroFade, 0, 'power1.out');
  tr.to(St, 'heroY', T.heroFade, -70, 'power1.out');
  tr.to(St, 'pointer', [0.3, 1.0], 0);

  // ---- B. travel: assembled pen glides from the hero composition to its anatomy position ----
  tr.many(P, { rx: ANATOMY_POSE.pen.rx, ry: ANATOMY_POSE.pen.ry, rz: ANATOMY_POSE.pen.rz, x: 0, y: 0 }, T.travel, 'power3.inOut');
  tr.many(C, { fx: ANATOMY_POSE.cam.fx, dist: ANATOMY_POSE.cam.dist, ax: ANATOMY_POSE.cam.ax, ay: ANATOMY_POSE.cam.ay }, T.travel, 'power3.inOut');
  tr.to(St, 'tone', [1.25, 1.95], STEPS[0].tone);
  tr.to(St, 'panelO', T.panelIn, 1, 'power1.out');
  // 1.95 → 2.5: settled, assembled — nothing moves.

  // ---- C. anatomy: one primary component per step ----
  const cur: Record<PartId, { x: number; y: number }> = {} as never;
  PART_IDS.forEach((id) => (cur[id] = { x: 0, y: 0 }));

  STEPS.forEach((step, i) => {
    const s = T.stepStart(i);
    const move: [number, number] = [s, s + T.moveDur];
    (Object.entries(step.moves) as [PartId, { x?: number; y?: number }][]).forEach(([id, m]) => {
      if (m.x !== undefined) tr.to(S.parts[id], 'x', move, m.x);
      if (m.y !== undefined) tr.to(S.parts[id], 'y', move, m.y);
      cur[id] = { x: m.x ?? cur[id].x, y: m.y ?? cur[id].y };
    });
    const camWin: [number, number] = [s - T.camLead, s + T.moveDur + 0.35];
    tr.many(C, { fx: step.cam.fx, fy: step.cam.fy, dist: step.cam.dist, ax: step.cam.ax, ay: step.cam.ay }, camWin);
    if (i > 0) tr.to(St, 'tone', [s - 0.2, s + 0.4], step.tone);
    if (step.id !== 'whole') {
      tr.to(St, 'anno', [s + T.annoIn[0], s + T.annoIn[1]], 1, 'power1.out');
      tr.to(St, 'anno', [s + T.annoOut[0], s + T.annoOut[1]], 0, 'power1.in');
    }
  });

  // ---- D. writing prep: the pen comes back together except the cap, which is parked out of frame ----
  const prepA: [number, number] = [T.prep[0], T.prep[0] + 0.7];
  const prepB: [number, number] = [T.prep[0] + 0.55, T.prep[1]];
  tr.to(St, 'panelO', T.panelOut, 0, 'power1.in');
  PART_IDS.filter((id) => !CAP_GROUP.includes(id)).forEach((id) => {
    tr.to(S.parts[id], 'x', prepA, 0);
    tr.to(S.parts[id], 'y', prepA, 0);
  });
  CAP_GROUP.forEach((id) => {
    tr.to(S.parts[id], 'y', prepA, PARK.lift);
    tr.to(S.parts[id], 'x', prepA, STEPS[0].moves.cap!.x!);
    tr.to(S.parts[id], 'x', prepB, PARK.back);
  });
  tr.many(P, { rx: WRITING_POSE.pen.rx, ry: WRITING_POSE.pen.ry, rz: WRITING_POSE.pen.rz }, T.prep, 'power3.inOut');
  tr.many(C, { fx: WRITING_POSE.cam.fx, fy: WRITING_POSE.cam.fy, dist: WRITING_POSE.cam.dist, ax: WRITING_POSE.cam.ax, ay: WRITING_POSE.cam.ay }, T.prep, 'power3.inOut');
  tr.to(St, 'tone', [T.prep[0], T.prep[1] - 0.1], 0);
  tr.to(St, 'shadow', T.prep, 0.15);

  // ---- E. the signature ----
  tr.to(St, 'sigO', [T.prep[1] - 0.3, T.prep[1] + 0.1], 1, 'power1.out');
  tr.to(St, 'track', [T.prep[1] - 0.2, T.write[0] + 0.1], 1, 'power2.out');
  tr.to(St, 'ink', T.write, 1, 'none');
  tr.to(St, 'capO', [T.write[0], T.write[0] + 0.3], 1, 'power1.out');
  tr.to(St, 'capO', [T.write[1] + 0.1, T.write[1] + 0.4], 0, 'power1.in');
  tr.to(St, 'track', [T.write[1] + 0.15, T.write[1] + 0.6], 0, 'power2.inOut');

  // ---- F. exact reassembly + final reveal ----
  tr.many(P, { rx: FINAL_POSE.pen.rx, ry: FINAL_POSE.pen.ry, rz: FINAL_POSE.pen.rz }, T.final, 'power3.inOut');
  tr.many(C, { fx: FINAL_POSE.cam.fx, fy: FINAL_POSE.cam.fy, dist: FINAL_POSE.cam.dist, ax: FINAL_POSE.cam.ax, ay: FINAL_POSE.cam.ay }, T.final, 'power3.inOut');
  tr.to(St, 'tone', [T.final[0] + 0.1, T.final[1]], 1);
  tr.to(St, 'shadow', T.final, 0.9);
  tr.to(St, 'sigS', T.final, 0.3, 'power3.inOut');
  tr.to(St, 'sigX', T.final, 1, 'power3.inOut');
  tr.to(St, 'sigY', T.final, 1, 'power3.inOut');
  CAP_GROUP.forEach((id) => {
    tr.to(S.parts[id], 'x', T.reassemble.lift, APPROACH_X, 'power2.inOut');
    tr.to(S.parts[id], 'y', T.reassemble.drop, 0, 'power2.inOut');
    tr.to(S.parts[id], 'x', T.reassemble.slide, 0, 'power3.inOut');
  });
  tr.to(St, 'finalO', T.finalCopy, 1, 'power1.out');
  tr.to(St, 'finalY', T.finalCopy, 0, 'power2.out');

  // pad to a fixed length so scroll distance maps exactly onto timeline time
  tl.to({}, { duration: 0.0001 }, T.end);

  const handles: JourneyHandles = {
    timeline: tl,
    total: T.end,
    trigger: undefined as unknown as ScrollTrigger,
    scrollForTime(t) {
      const st = this.trigger;
      return st.start + (t / T.end) * (st.end - st.start);
    },
  };

  tl.eventCallback('onUpdate', () => onUpdate(tl.time()));
  // Drive the timeline directly from the scroll position (smoothed by `scrub`).
  const st = ScrollTrigger.create({
    trigger,
    start: 'top top',
    end: 'bottom bottom',
    scrub,
    invalidateOnRefresh: true,
    animation: tl,
  });
  handles.trigger = st;
  return handles;
}

export function disposeJourney(h: JourneyHandles | null) {
  if (!h) return;
  h.trigger.animation?.kill();
  h.trigger.kill();
  h.timeline.kill();
}

/** Active chapter index for a timeline time (-1 = none). */
export function chapterAt(t: number): number {
  if (t < chapterBoundary(0) || t >= T.panelOut[0]) return -1;
  let idx = 0;
  for (let i = 0; i < STEPS.length; i++) if (t >= chapterBoundary(i)) idx = i;
  return idx;
}

export function phaseAt(t: number): StageState['phase'] {
  if (t < 2.1) return 'hero';
  if (t < T.panelOut[0]) return 'anatomy';
  if (t < T.sigHold + 0.0) return 'signature';
  return 'final';
}
