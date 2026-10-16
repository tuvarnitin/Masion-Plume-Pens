'use client';

import { useFrame } from '@react-three/fiber';
import { PerspectiveCamera, Vector3 } from 'three';
import { stage } from '@/lib/pen/stageState';
import { AXIS_X, MM, clamp } from '@/lib/pen/transformUtils';
import { PERP_SIGN } from '@/lib/pen/animationConfig';
import type { PenRig } from '@/lib/pen/rig';

const _t = new Vector3();

/**
 * Camera rig. The camera never orbits: it looks straight down −Z at a focus point on the pen, and the screen
 * position of that point is set with a view offset (so framing can shift the pen to the right of the text
 * column without perspective skew). Framing adapts to the viewport aspect so the pen always fits.
 */
export function PenCamera({ rig }: { rig: PenRig }) {
  useFrame(({ camera, size }) => {
    const cam = camera as PerspectiveCamera;
    const { cam: c, pen } = stage;
    const aspect = size.width / size.height;
    const portrait = aspect < 0.9;
    const fit = clamp(1.6 / aspect, 1, 3.4);

    _t.set(c.fx * MM, c.fy * MM * PERP_SIGN, 0).applyAxisAngle(AXIS_X, -pen.rx);
    rig.root.localToWorld(_t);

    cam.position.set(_t.x, _t.y, _t.z + c.dist * fit);
    cam.quaternion.set(0, 0, 0, 1);

    const ax = portrait ? c.ax * 0.15 : aspect < 1.25 ? c.ax * 0.6 : c.ax;
    const ay = portrait ? c.ay + 0.2 : c.ay;
    cam.setViewOffset(size.width, size.height, -ax * size.width, ay * size.height, size.width, size.height);
    cam.updateMatrixWorld(true);
  });
  return null;
}
