'use client';

import { Canvas } from '@react-three/fiber';
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three';
import PenScene from './PenScene';
import { sceneStatus } from '@/lib/pen/status';
import { FOV } from '@/lib/pen/animationConfig';

interface Props {
  /** Pause the render loop while the stage is off-screen. */
  active?: boolean;
  withAnnotations?: boolean;
}

export default function PenCanvas({ active = true, withAnnotations = true }: Props) {
  const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={active ? 'always' : 'never'}
      dpr={coarse ? [1, 1.5] : [1, 1.75]}
      camera={{ fov: FOV, near: 0.05, far: 80, position: [0, 0, 4] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: ACESFilmicToneMapping, outputColorSpace: SRGBColorSpace }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          sceneStatus.set('error');
        });
      }}
      style={{ pointerEvents: 'none' }}
      aria-hidden
    >
      <PenScene withAnnotations={withAnnotations} />
    </Canvas>
  );
}
