import { Vector3, type PerspectiveCamera } from 'three';
import { CHAPTERS } from '@/data/components';
import { annotationDom } from './annotationDom';
import { stage } from './stageState';
import { MM, clamp } from './transformUtils';
import type { PenRig } from './rig';

const _p = new Vector3();
const _q = new Vector3();

interface Item { k: number; px: number; py: number; lx: number; ly: number; dirX: number; w: number }

/**
 * Anchor annotation markers to real nodes: project each node-local point to screen space, then place its label
 * perpendicular to the pen's on-screen axis (so leaders never run across the pen), away from the text column,
 * and push labels apart so they cannot overlap each other.
 */
export function layoutAnnotations(rig: PenRig, camera: PerspectiveCamera, width: number, height: number, chapter: number) {
  const slots = annotationDom.slots;
  const spec = chapter >= 0 ? CHAPTERS[chapter]?.annotations ?? [] : [];
  const mobile = width < 768;
  const maxN = mobile ? 1 : 3;
  const anno = stage.anno;

  // pen axis on screen
  const m = rig.root.matrixWorld.elements;
  let ux = m[0];
  let uy = -m[1];
  const ul = Math.hypot(ux, uy) || 1;
  ux /= ul; uy /= ul;
  const nx = -uy, ny = ux;

  const leftZone = mobile ? 0 : width * 0.4;
  const dist = mobile ? 62 : clamp(width * 0.075, 86, 128);
  const tail = mobile ? 26 : 52;
  const top = mobile ? 70 : 86;
  const bottom = height - (mobile ? 190 : 96);

  const items: Item[] = [];
  for (let k = 0; k < 3; k++) {
    const slot = slots[k];
    if (!slot) continue;
    const s = spec[k];
    const draw = clamp((anno - k * 0.1) / 0.6, 0, 1);
    if (!s || k >= maxN || draw <= 0.001) {
      slot.root.style.opacity = '0';
      continue;
    }
    const node = rig.nodes.get(s.node);
    if (!node) { slot.root.style.opacity = '0'; continue; }
    _p.set(s.at[0] * MM, s.at[1] * MM, s.at[2] * MM);
    node.localToWorld(_p);
    _q.copy(_p).project(camera);
    const px = (_q.x * 0.5 + 0.5) * width;
    const py = (-_q.y * 0.5 + 0.5) * height;

    // choose the side of the pen the label sits on
    let best: { x: number; y: number; score: number } | null = null;
    for (const side of [1, -1]) {
      const x = px + nx * dist * side;
      const y = py + ny * dist * side;
      const dirX = x >= px ? 1 : -1;
      const endX = x + dirX * (tail + 150);
      let score = side * (k % 2 === 0 ? 8 : -8);
      if (y < top || y > bottom) score -= 300;
      if (Math.min(x, endX) < leftZone) score -= 500;
      if (Math.max(x, endX) > width - 12) score -= 200;
      if (!best || score > best.score) best = { x, y, score };
    }
    const b = best!;
    items.push({ k, px, py, lx: b.x, ly: clamp(b.y, top, bottom), dirX: b.x >= px ? 1 : -1, w: 0 });
  }

  // keep labels apart
  items.sort((a, b) => a.ly - b.ly);
  for (let i = 1; i < items.length; i++) {
    const a = items[i - 1], b = items[i];
    const sameSide = a.dirX === b.dirX || Math.abs(a.lx - b.lx) < 220;
    if (sameSide && b.ly - a.ly < 46) b.ly = a.ly + 46;
  }

  for (const it of items) {
    const slot = slots[it.k]!;
    const draw = clamp((anno - it.k * 0.1) / 0.6, 0, 1);
    const fade = clamp((anno - 0.45 - it.k * 0.1) / 0.4, 0, 1);
    const tx = it.lx + it.dirX * tail;
    slot.root.style.opacity = '1';
    slot.leader.setAttribute('d', `M${it.px.toFixed(1)} ${it.py.toFixed(1)}L${it.lx.toFixed(1)} ${it.ly.toFixed(1)}L${tx.toFixed(1)} ${it.ly.toFixed(1)}`);
    slot.leader.style.strokeDashoffset = String(1 - draw);
    slot.tick.setAttribute('d', `M${tx.toFixed(1)} ${(it.ly - 5).toFixed(1)}L${tx.toFixed(1)} ${(it.ly + 5).toFixed(1)}`);
    slot.tick.style.opacity = String(fade);
    slot.dot.setAttribute('cx', it.px.toFixed(1));
    slot.dot.setAttribute('cy', it.py.toFixed(1));
    slot.dot.style.opacity = String(clamp(draw * 3, 0, 1));
    slot.ring.setAttribute('cx', it.px.toFixed(1));
    slot.ring.setAttribute('cy', it.py.toFixed(1));
    slot.ring.style.opacity = String(clamp(draw * 2, 0, 1) * 0.9);
    slot.ring.style.transform = `scale(${0.4 + 0.6 * clamp(draw * 1.5, 0, 1)})`;
    slot.ring.style.transformOrigin = `${it.px.toFixed(1)}px ${it.py.toFixed(1)}px`;
    slot.label.setAttribute('x', (tx + it.dirX * 10).toFixed(1));
    slot.label.setAttribute('y', (it.ly + 4).toFixed(1));
    slot.label.setAttribute('text-anchor', it.dirX > 0 ? 'start' : 'end');
    slot.label.style.opacity = String(fade);
  }
}
