'use client';

import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { PART_ORDER, PART_PARENT } from '@/lib/pen/componentRegistry';
import { PERP_SIGN } from '@/lib/pen/animationConfig';
import { stage } from '@/lib/pen/stageState';
import { AXIS_X, MM, damp } from '@/lib/pen/transformUtils';
import { pointer } from '@/lib/pen/pointer';
import type { PenRig } from '@/lib/pen/rig';

const _v = new Vector3();

/**
 * Applies the pen pose and the explode offsets from the shared stage state.
 * Each part is placed at `savedOrigin + (ownOffset − parentOffset)`; offsets are world-aligned in the pen's
 * post-roll frame, so a nib can be lifted "up" on screen no matter how the pen is rolled.
 */
export function ExplodedViewController({ rig }: { rig: PenRig }) {
  useFrame((_, dt) => {
    const { pen, parts } = stage;
    // very small pointer response, only while the hero is on screen
    const k = pointer.enabled ? stage.pointer : 0;
    pointer.sx = damp(pointer.sx, pointer.x, 4, dt);
    pointer.sy = damp(pointer.sy, pointer.y, 4, dt);
    rig.root.position.set(pen.x, pen.y, pen.z);
    rig.root.rotation.set(pen.rx, pen.ry + pointer.sx * 0.07 * k, pen.rz + pointer.sy * 0.05 * k, 'ZYX');
    rig.root.scale.setScalar(pen.s);

    for (const id of PART_ORDER) {
      const p = rig.parts[id];
      if (!p) continue;
      const parent = PART_PARENT[id];
      const o = parts[id];
      const po = parent ? parts[parent] : null;
      _v.set(((o.x - (po?.x ?? 0)) * MM), ((o.y - (po?.y ?? 0)) * MM * PERP_SIGN), 0).applyAxisAngle(AXIS_X, -pen.rx);
      p.node.position.copy(p.origin).add(_v);
    }
    rig.root.updateMatrixWorld(true);
  });
  return null;
}
