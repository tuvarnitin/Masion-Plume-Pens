'use client';

import { Environment, Lightformer } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { stage } from '@/lib/pen/stageState';
import { lerp } from '@/lib/pen/transformUtils';

/**
 * Warm studio lighting built from procedural light panels (no network HDRI): long strip lights give the lacquer
 * its stretched highlights, a warm side card makes the metal read as brass-toned, and a faint rim separates
 * the pen from a dark stage.
 */
export function PenLighting() {
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);

  useFrame(() => {
    const t = stage.tone;
    scene.environmentIntensity = lerp(1.0, 0.9, t) * stage.env;
    gl.toneMappingExposure = lerp(1.0, 1.08, t);
  });

  return (
    <>
      <Environment resolution={512} frames={1} environmentIntensity={1}>
        <color attach="background" args={['#2b1a17']} />
        {/* overhead softbox */}
        <Lightformer form="rect" intensity={3.4} color="#fff1dc" position={[0, 6, 1.5]} scale={[14, 3.2, 1]} rotation-x={Math.PI / 2.4} />
        {/* long vertical strips → streak highlights along the barrel */}
        <Lightformer form="rect" intensity={2.6} color="#ffffff" position={[-6.5, 0.5, 3]} scale={[1.4, 9, 1]} rotation-y={Math.PI / 3} />
        <Lightformer form="rect" intensity={3.0} color="#ffd8a4" position={[6.5, 0.5, 3.5]} scale={[1.2, 9, 1]} rotation-y={-Math.PI / 3} />
        {/* front fill, low and soft */}
        <Lightformer form="rect" intensity={0.9} color="#ffe9cf" position={[0, -0.5, 8]} scale={[10, 4, 1]} />
        {/* rim from behind */}
        <Lightformer form="rect" intensity={2.2} color="#ffe6c8" position={[0, 2, -7]} scale={[14, 2.4, 1]} />
        {/* warm bounce from below */}
        <Lightformer form="rect" intensity={0.8} color="#c98f6a" position={[0, -6, 2]} scale={[14, 2.5, 1]} rotation-x={-Math.PI / 2.5} />
      </Environment>
      <ambientLight intensity={0.18} color="#fff0e0" />
      <directionalLight position={[-3, 4, 5]} intensity={0.9} color="#fff1dd" />
    </>
  );
}
