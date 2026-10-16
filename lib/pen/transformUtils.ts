import { Color, Vector3 } from 'three';

/** Pen-model millimetres → model metres (the GLB is authored in metres). */
export const MM = 0.001;

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const damp = (a: number, b: number, lambda: number, dt: number) => lerp(a, b, 1 - Math.exp(-lambda * dt));

const _a = new Color();
const _b = new Color();
export function mixHex(a: string, b: string, t: number): string {
  _a.set(a);
  _b.set(b);
  _a.lerp(_b, clamp(t, 0, 1));
  return `#${_a.getHexString()}`;
}

export const AXIS_X = new Vector3(1, 0, 0);

/** Stage palette crossfaded by the `tone` track: 0 = warm ivory paper, 1 = dark wine. */
export const TONE = {
  bg: ['#F5F0E6', '#32101C'] as const,
  fg: ['#1D1B1A', '#F5F0E6'] as const,
  muted: ['#5A584E', '#CDBFAF'] as const,
  accent: ['#7D6232', '#C9A55C'] as const,
  line: ['#541A2B', '#C9A55C'] as const,
};

/** The background passes through burgundy on the way from ivory to wine, so the crossfade never goes grey. */
const BG_MID = '#4A1A28';
function mixBg(t: number): string {
  return t < 0.5 ? mixHex(TONE.bg[0], BG_MID, t * 2) : mixHex(BG_MID, TONE.bg[1], (t - 0.5) * 2);
}

export function toneVars(t: number): Record<string, string> {
  return {
    '--stage-bg': mixBg(t),
    '--stage-fg': mixHex(TONE.fg[0], TONE.fg[1], t),
    '--stage-muted': mixHex(TONE.muted[0], TONE.muted[1], t),
    '--stage-accent': mixHex(TONE.accent[0], TONE.accent[1], t),
    '--stage-line': mixHex(TONE.line[0], TONE.line[1], t),
  };
}
