'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { stage } from '@/lib/pen/stageState';
import type { PenRig } from '@/lib/pen/rig';

/**
 * A cheap, soft contact shadow: one transparent plane with a blurred, pre-drawn texture that sits just behind the
 * pen and follows its in-plane angle. No real-time shadow maps.
 */
export function ShadowPlane({ rig }: { rig: PenRig }) {
  const mesh = useRef<Mesh>(null);
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const g = c.getContext('2d')!;
    g.filter = 'blur(16px)';
    g.fillStyle = '#fff';
    const r = 26;
    g.beginPath();
    g.roundRect(60, 44, 392, 40, r);
    g.fill();
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);
  const mat = useMemo(() => new MeshBasicMaterial({ map: tex, color: '#2a0f10', transparent: true, depthWrite: false, opacity: 0, toneMapped: false }), [tex]);

  useEffect(() => () => { tex.dispose(); mat.dispose(); }, [tex, mat]);

  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    const { pen } = stage;
    const o = stage.shadow;
    m.visible = o > 0.01;
    if (!m.visible) return;
    mat.opacity = 0.42 * o;
    m.position.set(rig.root.position.x + 0.05, rig.root.position.y - 0.085, rig.root.position.z - 0.5);
    m.rotation.set(0, 0, pen.rz);
    m.scale.set(1.75, 0.5, 1);
  });

  return (
    <mesh ref={mesh} material={mat} renderOrder={-1}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}
