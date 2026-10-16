'use client';

import { useCallback, useState } from 'react';
import PenJourney, { type FallbackReason } from './PenJourney';
import StaticJourney from './StaticJourney';

/**
 * Chooses between the 3D scroll journey and the static editorial version. The static one is used when WebGL is
 * unavailable or fails, and when the visitor prefers reduced motion (with an explicit way to opt in to the 3D tour).
 */
export default function JourneyGate() {
  const [mode, setMode] = useState<'journey' | 'static'>('journey');
  const [reason, setReason] = useState<FallbackReason | null>(null);
  const [forced, setForced] = useState(false);

  const onFallback = useCallback((r: FallbackReason) => {
    setReason(r);
    setMode('static');
  }, []);

  if (mode === 'journey') return <PenJourney onFallback={onFallback} forced={forced} />;
  return (
    <StaticJourney
      reason={reason}
      onStart3D={
        reason === 'reduced'
          ? () => {
              setForced(true);
              setReason(null);
              setMode('journey');
            }
          : undefined
      }
    />
  );
}
