import { clamp } from './transformUtils';

/**
 * Turns one number (0…1 of "writing progress") into: the visible ink (a dash-offset on every stroke's reveal mask),
 * a short wet-ink window just behind the nib, and the nib position in viewBox units. Pure geometry — no timers —
 * so scrolling backwards un-writes the signature exactly.
 *
 * `strokes` are centre-lines in writing order. Between strokes the nib travels (lifted) to the next start point;
 * that travel takes a small share of the progress so the hand never teleports.
 */
interface Seg {
  kind: 'draw' | 'move';
  stroke: number;
  w0: number; // cumulative weight at start (0…1)
  w1: number;
  len: number;
  from?: [number, number];
  to?: [number, number];
}

const MOVE_WEIGHT = 0.18; // a lifted move costs this fraction of the same distance drawn

const smooth = (t: number) => t * t * (3 - 2 * t);

export class SignatureDriver {
  private geo: SVGPathElement[];
  private lens: number[];
  private segs: Seg[] = [];

  constructor(
    private strokes: string[],
    private reveal: SVGPathElement[],
    private wet: SVGPathElement[],
    private wetLength: number,
  ) {
    const ns = 'http://www.w3.org/2000/svg';
    // measuring paths live outside the document tree: nothing to clean up, nothing rendered
    this.geo = strokes.map((d) => {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      return p;
    });
    this.lens = this.geo.map((p) => p.getTotalLength());

    const raw: Omit<Seg, 'w0' | 'w1'>[] = [];
    this.geo.forEach((p, i) => {
      if (i > 0) {
        const a = this.geo[i - 1].getPointAtLength(this.lens[i - 1]);
        const b = p.getPointAtLength(0);
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        raw.push({ kind: 'move', stroke: i, len: dist * MOVE_WEIGHT, from: [a.x, a.y], to: [b.x, b.y] });
      }
      raw.push({ kind: 'draw', stroke: i, len: this.lens[i] });
    });
    const total = raw.reduce((s, r) => s + r.len, 0) || 1;
    let acc = 0;
    this.segs = raw.map((r) => {
      const w0 = acc / total;
      acc += r.len;
      return { ...r, w0, w1: acc / total };
    });

    // static dash set-up
    this.reveal.forEach((p, i) => {
      const L = this.lens[i];
      p.style.strokeDasharray = `${L} ${L + 2}`;
      p.style.strokeDashoffset = String(L + 1);
    });
    this.wet.forEach((p, i) => {
      const L = this.lens[i];
      p.style.strokeDasharray = `0 ${L + 2}`;
      p.style.strokeDashoffset = '0';
    });
  }

  /** Apply progress `p` (0…1). Returns the nib position in viewBox units. */
  set(p: number): { x: number; y: number } {
    p = clamp(p, 0, 1);
    const n = this.strokes.length;
    const drawn: number[] = new Array(n).fill(0);
    let head = { x: 0, y: 0 };
    let found = false;

    for (const s of this.segs) {
      if (s.kind === 'draw') {
        if (p >= s.w1) drawn[s.stroke] = this.lens[s.stroke];
        else if (p > s.w0) drawn[s.stroke] = ((p - s.w0) / (s.w1 - s.w0)) * this.lens[s.stroke];
      }
      if (!found && (p <= s.w1 || s === this.segs[this.segs.length - 1])) {
        found = true;
        const f = s.w1 > s.w0 ? clamp((p - s.w0) / (s.w1 - s.w0), 0, 1) : 1;
        if (s.kind === 'draw') {
          const pt = this.geo[s.stroke].getPointAtLength(f * this.lens[s.stroke]);
          head = { x: pt.x, y: pt.y };
        } else {
          const e = smooth(f);
          head = { x: s.from![0] + (s.to![0] - s.from![0]) * e, y: s.from![1] + (s.to![1] - s.from![1]) * e };
        }
      }
    }

    for (let i = 0; i < n; i++) {
      const L = this.lens[i];
      const r = drawn[i];
      const rp = this.reveal[i];
      rp.style.strokeDashoffset = String(L - r + 1);
      rp.style.opacity = r > 0.01 ? '1' : '0';

      const wp = this.wet[i];
      const start = Math.max(0, r - this.wetLength);
      const len = r - start;
      wp.style.strokeDasharray = `${Math.max(0, len)} ${L + 2}`;
      wp.style.strokeDashoffset = String(-start);
      // the wet window dries out once the stroke is finished and the nib has moved on
      wp.style.opacity = r > 0.01 && r < L - 0.5 ? '1' : '0';
    }
    return head;
  }
}
