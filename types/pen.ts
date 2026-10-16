export type PartId =
  | 'cap' | 'finial' | 'band' | 'clip'
  | 'grip' | 'ring' | 'nib' | 'feed' | 'barrel' | 'converter' | 'piston';

export type ChapterId =
  | 'cap' | 'clipBand' | 'grip' | 'nib' | 'feed' | 'barrel' | 'converter' | 'whole';

export interface Fact {
  label: string;
  value: string;
}

export interface AnnotationSpec {
  /** GLB node the marker is attached to (by real node name). */
  node: string;
  /** Point in that node's local space, millimetres. */
  at: [number, number, number];
  label: string;
}

export interface Chapter {
  id: ChapterId;
  number: string;
  name: string;
  headline: string;
  /** General fountain-pen education. */
  function: string;
  /** Statements about THIS 3D model (verified against the GLB). */
  model: Fact[];
  why: string;
  annotations: AnnotationSpec[];
}

export interface Spec {
  label: string;
  value: string;
  status: 'model' | 'placeholder';
  note?: string;
}

/** Mutable animation state — written by the GSAP timeline, read by the R3F frame loop and the DOM overlay. */
export interface StageState {
  pen: { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number };
  /** Camera framing: focus point in pen-local millimetres (x along the axis), distance, and the screen anchor (fraction of viewport). */
  cam: { fx: number; fy: number; dist: number; ax: number; ay: number };
  /** World-aligned explode offsets in millimetres. */
  parts: Record<PartId, { x: number; y: number }>;
  tone: number;
  anno: number;
  ink: number;
  track: number;
  shadow: number;
  pointer: number;
  env: number;
  heroO: number;
  heroY: number;
  panelO: number;
  sigO: number;
  sigS: number;
  sigX: number;
  sigY: number;
  capO: number;
  finalO: number;
  finalY: number;
  chapter: number;
  phase: 'hero' | 'anatomy' | 'signature' | 'final';
}
