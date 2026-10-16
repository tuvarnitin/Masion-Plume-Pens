'use client';

import { useFrame } from '@react-three/fiber';
import { PerspectiveCamera, Vector3 } from 'three';
import { stage } from '@/lib/pen/stageState';
import { inkHead } from '@/lib/pen/inkHead';
import type { PenRig } from '@/lib/pen/rig';

const tip = new Vector3();
const ndc = new Vector3();
const dir = new Vector3();
const hit = new Vector3();

/** Nib tip, in the Nib node's local space (millimetres → metres). Verified against the GLB bounds: tip at x = 28 mm. */
const NIB_TIP_LOCAL = new Vector3(0.028, 0.002, 0);

/**
 * While the signature is written the whole pen is translated so the projected nib tip sits exactly on the
 * SVG pen-head position. The camera is computed from the untracked pen, so there is no feedback loop.
 */
export function NibTracker({ rig }: { rig: PenRig }) {
  useFrame(({ camera, size }) => {
    const w = stage.track;
    if (w <= 0.001 || !inkHead.valid || !rig.nib) return;
    const cam = camera as PerspectiveCamera;
    tip.copy(NIB_TIP_LOCAL);
    rig.nib.localToWorld(tip);

    ndc.set((inkHead.x / size.width) * 2 - 1, -((inkHead.y / size.height) * 2 - 1), 0.5).unproject(cam);
    dir.copy(ndc).sub(cam.position);
    const t = (tip.z - cam.position.z) / dir.z;
    hit.copy(cam.position).addScaledVector(dir, t);

    rig.root.position.x += (hit.x - tip.x) * w;
    rig.root.position.y += (hit.y - tip.y) * w;
    rig.root.updateMatrixWorld(true);
  });
  return null;
}
