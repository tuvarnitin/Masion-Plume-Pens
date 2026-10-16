'use client';

import { useEffect, useState } from 'react';
import PenCanvas from '@/components/pen/PenCanvas';
import { ANATOMY_POSE, STEPS } from '@/lib/pen/animationConfig';
import { PART_IDS } from '@/lib/pen/componentRegistry';
import { stage } from '@/lib/pen/stageState';
import { useSceneStatus } from '@/lib/pen/status';
import type { PartId, StageState } from '@/types/pen';

/**
 * DEV ONLY (the route 404s in production). Poses the real GLB with the same stage state the scroll timeline uses, so
 * scripts/capture-craft.mjs can render close-ups of the supplied model for the craftsmanship section.
 * Open /dev/capture?id=nib — the canvas is transparent; the script composites it.
 */
const SHOTS: Record<string, { upTo: number; cam: Partial<StageState['cam']>; pen?: Partial<StageState['pen']>; shadow?: number }> = {
  // assembled pen, camera on the barrel
  lacquer: { upTo: -1, cam: { fx: -34, fy: 0, dist: 1.7 }, pen: { rx: 0.6, rz: -2.8 } },
  // assembled, camera on the cap band
  band: { upTo: -1, cam: { fx: 56, fy: 2, dist: 1.05 }, pen: { rx: 0.5, rz: -2.7 } },
  // the clip lifted clear of the cap, band and finial drifting off
  clip: { upTo: 1, cam: { fx: 138, fy: 14, dist: 1.55 } },
  // cap slid off, grip moved, nib lifted
  nib: { upTo: 3, cam: { fx: 90, fy: 26, dist: 0.95 } },
  // …and the feed drawn away from the nib
  feed: { upTo: 4, cam: { fx: 90, fy: -4, dist: 1.5 } },
  // …and the barrel opened to show the converter
  converter: { upTo: 6, cam: { fx: -40, fy: 0, dist: 1.9 } },
};

export default function CaptureStage() {
  const [ready, setReady] = useState(false);
  const status = useSceneStatus();

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id') ?? 'lacquer';
    const shot = SHOTS[id] ?? SHOTS.lacquer;
    PART_IDS.forEach((p) => (stage.parts[p as PartId] = { x: 0, y: 0 }));
    for (let i = 0; i <= shot.upTo; i++) {
      for (const [p, m] of Object.entries(STEPS[i].moves) as [PartId, { x?: number; y?: number }][]) {
        if (m.x !== undefined) stage.parts[p].x = m.x;
        if (m.y !== undefined) stage.parts[p].y = m.y;
      }
    }
    stage.pen = { ...ANATOMY_POSE.pen, ...shot.pen };
    stage.cam = { ...ANATOMY_POSE.cam, ax: 0, ay: 0, ...shot.cam };
    stage.shadow = 0;
    stage.pointer = 0;
    stage.tone = 1;
    stage.env = 1;
    setReady(true);
    document.documentElement.setAttribute('data-capture', id);
  }, []);

  return (
    <div className="fixed inset-0" style={{ background: 'transparent' }} data-ready={ready && status === 'ready' ? 'true' : 'false'}>
      <style>{`html,body{background:transparent!important} body::after{display:none!important} nextjs-portal{display:none!important}`}</style>
      {ready && <PenCanvas withAnnotations={false} />}
    </div>
  );
}
