'use client';

import { experienceConfig } from '@/config/experience.config';
import { useExperienceStore } from '@/store/useExperienceStore';

/**
 * Indie-game styled overlay for the intro screen. Deliberately keeps the middle
 * of the screen clear so nothing sits on top of the 3D letter.
 */
export default function IntroOverlay() {
  const gamePhase = useExperienceStore((s) => s.gamePhase);
  const introPhase = useExperienceStore((s) => s.introPhase);
  const startJourney = useExperienceStore((s) => s.startJourney);

  if (gamePhase !== 'intro') return null;

  return (
    <div className="intro-ui">
      <p className="intro-ui__kicker">{experienceConfig.intro.missionLabel}</p>

      <div className="intro-ui__bottom">
        {introPhase === 'closed' && (
          <p className="intro-ui__prompt">
            <span className="intro-ui__caret">▸</span>{' '}
            {experienceConfig.intro.closedLetterPrompt}
          </p>
        )}

        {introPhase === 'open' && (
          <button
            type="button"
            className="game-btn game-btn--launch"
            onClick={startJourney}
          >
            <span className="game-btn__label">
              {experienceConfig.intro.launchButton}
            </span>
            <span className="game-btn__hint">▲</span>
          </button>
        )}
      </div>

      {/* Burst of light the instant the letter is tapped, covering the
          moment the flap and the sheet cross over each other */}
      {introPhase === 'opening' && (
        <div className="screen-flash" aria-hidden="true" />
      )}
    </div>
  );
}
