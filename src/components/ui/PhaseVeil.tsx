'use client';

import { useEffect } from 'react';

import { useExperienceStore } from '@/store/useExperienceStore';

/** Milliseconds to cover the screen. Keep in sync with the CSS transition. */
const CLOSE_MS = 240;
/** Milliseconds to reveal the new scene. */
const OPEN_MS = 440;

/**
 * Full-screen fade that masks scene swaps: it covers the screen, lets the store
 * switch phase while nothing is visible, then fades back in.
 */
export default function PhaseVeil() {
  const veil = useExperienceStore((s) => s.veil);
  const applyQueuedPhase = useExperienceStore((s) => s.applyQueuedPhase);
  const endVeil = useExperienceStore((s) => s.endVeil);

  useEffect(() => {
    if (veil === 'closing') {
      const id = setTimeout(applyQueuedPhase, CLOSE_MS);
      return () => clearTimeout(id);
    }
    if (veil === 'opening') {
      const id = setTimeout(endVeil, OPEN_MS);
      return () => clearTimeout(id);
    }
  }, [veil, applyQueuedPhase, endVeil]);

  return (
    <div
      className={`phase-veil phase-veil--${veil}`}
      aria-hidden="true"
      data-testid="phase-veil"
    />
  );
}
