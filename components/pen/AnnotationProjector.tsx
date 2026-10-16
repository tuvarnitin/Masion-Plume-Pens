'use client';

import { useFrame } from '@react-three/fiber';
import type { PerspectiveCamera } from 'three';
import { layoutAnnotations } from '@/lib/pen/annotationLayout';
import { chapterStore } from '@/lib/pen/chapterStore';
import type { PenRig } from '@/lib/pen/rig';

/** Frame-loop half of <ComponentAnnotations/>: projects node-local anchors to screen space every frame. */
export function AnnotationProjector({ rig }: { rig: PenRig }) {
  useFrame(({ camera, size }) => {
    layoutAnnotations(rig, camera as PerspectiveCamera, size.width, size.height, chapterStore.get());
  });
  return null;
}
