'use client';

import { gameAudio } from '@/lib/audio';
import { useExperienceStore } from '@/store/useExperienceStore';
import { experienceConfig } from '@/config/experience.config';

/**
 * DOM interface for the gift ceremony. Living outside the canvas keeps it from
 * overlapping the 3D box the way the in-scene labels did.
 */
export default function GiftOverlay() {
  const gamePhase = useExperienceStore((s) => s.gamePhase);
  const giftPhase = useExperienceStore((s) => s.giftPhase);
  const guessText = useExperienceStore((s) => s.guessText);
  const isRevealed = useExperienceStore((s) => s.isRevealed);
  const soundOn = useExperienceStore((s) => s.soundOn);
  const setGuessText = useExperienceStore((s) => s.setGuessText);
  const revealGift = useExperienceStore((s) => s.revealGift);
  const returnToSpace = useExperienceStore((s) => s.returnToSpace);

  if (gamePhase !== 'gift-reveal') return null;

  const canReveal = guessText.trim().length > 0;

  const handleReveal = () => {
    if (!canReveal) return;
    if (soundOn) gameAudio.play('click');
    revealGift();
  };

  return (
    <div className="gift-ui">
      <button
        type="button"
        className="ghost-btn gift-ui__back"
        onClick={() => {
          if (soundOn) gameAudio.play('back');
          returnToSpace();
        }}
      >
        {`◂ ${experienceConfig.navigation.backToSpace}`}
      </button>

      {giftPhase === 'guess' && !isRevealed && (
        <div className="gift-ui__panel">
          <p className="gift-ui__question">
            {experienceConfig.gift.guessQuestion}
          </p>

          <form
            className="gift-ui__form"
            onSubmit={(e) => {
              e.preventDefault();
              handleReveal();
            }}
          >
            <input
              className="gift-ui__input"
              type="text"
              value={guessText}
              onChange={(e) => setGuessText(e.target.value)}
              placeholder={experienceConfig.gift.guessPlaceholder}
              maxLength={40}
              autoComplete="off"
            />
            <button
              type="submit"
              className="game-btn game-btn--gift"
              disabled={!canReveal}
            >
              <span className="game-btn__label">
                {experienceConfig.gift.revealButton}
              </span>
            </button>
          </form>
        </div>
      )}

      {isRevealed && (
        <div className="gift-ui__reveal">
          <p className="gift-ui__won">{experienceConfig.gift.revealedTitle}</p>

          <p className="gift-ui__cheer">
            {experienceConfig.gift.celebrationMessage}
          </p>
          <p className="gift-ui__note">
            {experienceConfig.gift.answerLabel}: <strong>{guessText}</strong>
          </p>
          <p className="gift-ui__hint">{experienceConfig.gift.finalHint}</p>
        </div>
      )}
    </div>
  );
}
