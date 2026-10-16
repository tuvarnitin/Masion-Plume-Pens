'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { DoubleSide, Group, Mesh, MeshPhysicalMaterial, type Material } from 'three';
import { DRACO_PATH, MODEL_URL } from '@/lib/pen/componentRegistry';
import { inspectModel } from '@/lib/pen/assetInspection';
import { buildRig, type PenRig } from '@/lib/pen/rig';
import { PEN_SCALE } from '@/lib/pen/animationConfig';

useGLTF.setDecoderPath(DRACO_PATH);

interface Props {
  onRig: (rig: PenRig | null) => void;
}

/**
 * The supplied GLB, used as-is: its materials, normal-mapped nib engraving and hierarchy are preserved.
 * Only render-order / depth settings on the transparent converter are adjusted.
 */
export function PenModel({ onRig }: Props) {
  const gltf = useGLTF(MODEL_URL);
  const root = useRef<Group>(null);

  const scene = useMemo(() => gltf.scene, [gltf.scene]);

  useEffect(() => {
    scene.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.frustumCulled = true;
      const m = mesh.material as Material;
      if (m.name === 'Converter_Glass') {
        m.depthWrite = false;
        m.side = DoubleSide;
        mesh.renderOrder = 3;
      }
      if ((m as MeshPhysicalMaterial).isMeshPhysicalMaterial && m.name === 'Burgundy_Lacquer') {
        // keep the authored clear-coat; just make sure it is on
        (m as MeshPhysicalMaterial).clearcoat = Math.max((m as MeshPhysicalMaterial).clearcoat, 1);
      }
    });
    if (process.env.NODE_ENV !== 'production') {
      const inv = inspectModel(scene);
      if (inv.missing.length) console.warn('[pen] parts missing from model:', inv.missing);
    }
    if (root.current) onRig(buildRig(root.current, scene));
    return () => onRig(null);
  }, [scene, onRig]);

  useEffect(
    () => () => {
      // Free GPU memory on a real unmount. (Three re-uploads if Strict Mode remounts and the asset is used again.)
      scene.traverse((o) => {
        const mesh = o as Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat) => {
          Object.values(mat).forEach((v) => (v as { isTexture?: boolean; dispose?: () => void })?.isTexture && (v as { dispose: () => void }).dispose());
          mat.dispose();
        });
      });
    },
    [scene],
  );

  return (
    <group ref={root} scale={PEN_SCALE} rotation-order="ZYX">
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload(MODEL_URL);
