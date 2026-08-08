'use client';

import { bonusConfig } from '@/config/bonus.config';
import { spaceConfig } from '@/config/stages.config';
import { gameAudio } from '@/lib/audio';
import { nextStarIndex, useExperienceStore } from '@/store/useExperienceStore';

import SoundButton from './SoundButton';

/**
 * Bottom navigation.
 * - While progressing: a single button towards the next objective.
 * - Once the journey is complete: a fast-travel bar to every destination.
 */
export default function StarNavBar() {
  const gamePhase = useExperienceStore((s) => s.gamePhase);
  const currentStarIndex = useExperienceStore((s) => s.currentStarIndex);
  const activePhoto = useExperienceStore((s) => s.activePhoto);
  const easterEggOpen = useExperienceStore((s) => s.easterEggOpen);
  const isFlying = useExperienceStore((s) => s.isFlying);
  const freeExplore = useExperienceStore((s) => s.freeExplore);
  const visitedStars = useExperienceStore((s) => s.visitedStars);
  const soundOn = useExperienceStore((s) => s.soundOn);
  const returnToSpace = useExperienceStore((s) => s.returnToSpace);
  const flyToStar = useExperienceStore((s) => s.flyToStar);
  const jumpToStar = useExperienceStore((s) => s.jumpToStar);
  const openEasterEgg = useExperienceStore((s) => s.openEasterEgg);

  if (activePhoto || easterEggOpen) return null;

  const inTravelPhase =
    gamePhase === 'space' ||
    gamePhase === 'star-exploration' ||
    gamePhase === 'gift-reveal';
  if (!inTravelPhase) return null;

  const click = () => {
    if (soundOn) gameAudio.play('click');
  };

  // ---- Fast travel, unlocked after the gift ----
  if (freeExplore) {
    const travel = (index: number) => {
      click();
      if (gamePhase === 'space') flyToStar(index);
      else jumpToStar(index);
    };

    const showOrbit =
      gamePhase === 'star-exploration' || gamePhase === 'gift-reveal';

    return (
      <div className="star-nav star-nav--travel">
        <span className="star-nav__tag">TRAVEL TO</span>

        {spaceConfig.stars.map((star, index) => {
          const here = index === currentStarIndex && gamePhase !== 'space';
          return (
            <button
              key={star.id}
              type="button"
              className={[
                'travel-btn',
                star.isGift ? 'travel-btn--gift' : `travel-btn--s${index + 1}`,
                here ? 'travel-btn--here' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => travel(index)}
              disabled={here || isFlying}
            >
              <span className="travel-btn__full">
                {star.isGift ? 'GIFT' : star.label.toUpperCase()}
              </span>
              <span className="travel-btn__short">
                {star.isGift ? '🎁' : `E${index + 1}`}
              </span>
            </button>
          );
        })}

        {bonusConfig.enabled && (
          <button
            type="button"
            className="travel-btn travel-btn--egg"
            onClick={() => {
              click();
              openEasterEgg();
            }}
            title={bonusConfig.navLabel}
            aria-label={bonusConfig.navLabel}
          >
            ?
          </button>
        )}

        {showOrbit && (
          <button
            type="button"
            className="travel-btn"
            onClick={() => {
              click();
              returnToSpace();
            }}
          >
            <span className="travel-btn__full">ORBIT</span>
            <span className="travel-btn__short">◂</span>
          </button>
        )}

        <SoundButton inline />
      </div>
    );
  }

  // ---- Guided progression ----
  if (gamePhase === 'gift-reveal') return null;

  if (gamePhase === 'star-exploration') {
    return (
      <div className="star-nav">
        <button
          type="button"
          className="travel-btn travel-btn--wide"
          onClick={() => {
            click();
            returnToSpace();
          }}
        >
          <span className="travel-btn__full">◂ RETURN TO SPACE</span>
          <span className="travel-btn__short">◂ TO SPACE</span>
        </button>

        <SoundButton inline />
      </div>
    );
  }

  if (isFlying) {
    return (
      <div className="star-nav">
        <span className="star-nav__status">TRAVELING...</span>
        <SoundButton inline />
      </div>
    );
  }

  const index = nextStarIndex(useExperienceStore.getState());
  const target = spaceConfig.stars[index];
  if (!target) return null;

  const visitedCount = spaceConfig.stars.filter(
    (s) => !s.isGift && visitedStars.has(s.id),
  ).length;
  const totalRegular = spaceConfig.stars.filter((s) => !s.isGift).length;

  return (
    <div className="star-nav">
      <span className="star-nav__status">
        {visitedCount}/{totalRegular} STARS
      </span>

      <button
        type="button"
        className={`travel-btn travel-btn--wide ${target.isGift ? 'travel-btn--gift' : ''}`}
        onClick={() => {
          click();
          flyToStar(index);
        }}
      >
        <span className="travel-btn__full">
          FLY TO {target.isGift ? 'THE GIFT' : target.label.toUpperCase()} ▸
        </span>
        <span className="travel-btn__short">
          {target.isGift
            ? 'GO TO GIFT ▸'
            : `GO TO ${target.label.toUpperCase()} ▸`}
        </span>
      </button>

      <SoundButton inline />
    </div>
  );
}
