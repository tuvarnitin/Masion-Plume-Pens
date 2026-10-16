'use client';

import { Suspense, useCallback, useState } from 'react';
import { PenModel } from './PenModel';
import { PenLighting } from './PenLighting';
import { ExplodedViewController } from './ExplodedViewController';
import { PenCamera } from './PenCamera';
import { NibTracker } from './NibTracker';
import { AnnotationProjector } from './AnnotationProjector';
import { ShadowPlane } from './ShadowPlane';
import { sceneStatus } from '@/lib/pen/status';
import type { PenRig } from '@/lib/pen/rig';

/**
 * Order matters: controller (pose + explode) → camera → nib tracking → annotation projection.
 * They share one frame loop and one mutable state object that only the GSAP timeline writes.
 */
export default function PenScene({ withAnnotations = true }: { withAnnotations?: boolean }) {
  const [rig, setRig] = useState<PenRig | null>(null);
  const onRig = useCallback((r: PenRig | null) => {
    setRig(r);
    if (r) sceneStatus.set('ready');
  }, []);

  return (
    <>
      <PenLighting />
      <Suspense fallback={null}>
        <PenModel onRig={onRig} />
      </Suspense>
      {rig && (
        <>
          <ExplodedViewController rig={rig} />
          <PenCamera rig={rig} />
          <NibTracker rig={rig} />
          <ShadowPlane rig={rig} />
          {withAnnotations && <AnnotationProjector rig={rig} />}
        </>
      )}
    </>
  );
}
