'use client';

import { useExperienceStore } from '@/store/useExperienceStore';

import GiftRevealStage from './GiftRevealStage';
import IntroStage from './IntroStage';
import SpaceStage from './SpaceStage';
import StarExploreStage from './StarExploreStage';

/**
 * Renders the active stage based on the current game phase.
 * Only one stage mounts at a time to conserve GPU resources.
 */
export default function StageRenderer() {
  const gamePhase = useExperienceStore((state) => state.gamePhase);

  switch (gamePhase) {
    case 'intro':
      return <IntroStage />;
    case 'space':
      return <SpaceStage />;
    case 'star-exploration':
      return <StarExploreStage />;
    case 'gift-reveal':
      return <GiftRevealStage />;
    default:
      return null;
  }
}
