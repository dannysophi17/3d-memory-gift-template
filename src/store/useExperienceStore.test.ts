import { spaceConfig } from '@/config/stages.config';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  allPhotosViewed,
  isGiftUnlocked,
  isStarUnlocked,
  nextStarIndex,
  useExperienceStore,
} from './useExperienceStore';

const regularStars = spaceConfig.stars.filter((star) => !star.isGift);
const regularStarIds = regularStars.map((star) => star.id);

const firstStarId = regularStarIds[0];
const secondStarId = regularStarIds[1];
const thirdStarId = regularStarIds[2];

if (!firstStarId || !secondStarId || !thirdStarId) {
  throw new Error(
    'The base experience requires at least three regular memory stars.',
  );
}

describe('useExperienceStore', () => {
  beforeEach(() => {
    useExperienceStore.setState({
      gamePhase: 'intro',
      introPhase: 'closed',
      launchPending: false,
      veil: 'idle',
      queuedPhase: null,
      currentStarIndex: null,
      visitedStars: new Set<string>(),
      shipPosition: [...spaceConfig.shipStartPosition],
      shipTarget: null,
      isFlying: false,
      guessText: '',
      isRevealed: false,
      freeExplore: false,
      giftPhase: 'intro',
      soundOn: false,
      easterEggOpen: false,
      activePhoto: null,
      viewedPhotos: new Set<string>(),
    });
  });

  describe('initial state', () => {
    it('starts in intro phase', () => {
      const state = useExperienceStore.getState();
      expect(state.gamePhase).toBe('intro');
    });

    it('starts with ship at origin', () => {
      const state = useExperienceStore.getState();
      expect(state.shipPosition).toEqual([0, 0, 0]);
    });

    it('starts with no visited stars', () => {
      const state = useExperienceStore.getState();
      expect(state.visitedStars.size).toBe(0);
    });

    it('starts not flying', () => {
      const state = useExperienceStore.getState();
      expect(state.isFlying).toBe(false);
      expect(state.shipTarget).toBeNull();
    });

    it('starts with gift not revealed', () => {
      const state = useExperienceStore.getState();
      expect(state.isRevealed).toBe(false);
      expect(state.guessText).toBe('');
    });
  });

  describe('intro letter', () => {
    it('starts closed', () => {
      expect(useExperienceStore.getState().introPhase).toBe('closed');
    });

    it('openLetter moves to opening', () => {
      useExperienceStore.getState().openLetter();
      expect(useExperienceStore.getState().introPhase).toBe('opening');
    });

    it('openLetter is ignored once already opening', () => {
      useExperienceStore.setState({ introPhase: 'open' });
      useExperienceStore.getState().openLetter();
      expect(useExperienceStore.getState().introPhase).toBe('open');
    });

    it('letterOpened marks the letter as open', () => {
      useExperienceStore.getState().letterOpened();
      expect(useExperienceStore.getState().introPhase).toBe('open');
    });
  });

  describe('startJourney / completeLaunch', () => {
    it('startJourney enters space with a pending launch', () => {
      useExperienceStore.getState().startJourney();
      let state = useExperienceStore.getState();
      expect(state.launchPending).toBe(true);
      expect(state.veil).toBe('closing');

      useExperienceStore.getState().applyQueuedPhase();
      state = useExperienceStore.getState();
      expect(state.gamePhase).toBe('space');
      expect(state.veil).toBe('opening');
    });

    it('completeLaunch clears the pending launch', () => {
      useExperienceStore.setState({ launchPending: true });
      useExperienceStore.getState().completeLaunch();
      expect(useExperienceStore.getState().launchPending).toBe(false);
    });
  });

  describe('veil', () => {
    it('applyQueuedPhase swaps the phase and starts opening', () => {
      useExperienceStore.setState({
        veil: 'closing',
        queuedPhase: 'gift-reveal',
      });
      useExperienceStore.getState().applyQueuedPhase();
      const state = useExperienceStore.getState();
      expect(state.gamePhase).toBe('gift-reveal');
      expect(state.queuedPhase).toBeNull();
      expect(state.veil).toBe('opening');
    });

    it('applyQueuedPhase with nothing queued just opens again', () => {
      useExperienceStore.setState({
        veil: 'closing',
        queuedPhase: null,
        gamePhase: 'space',
      });
      useExperienceStore.getState().applyQueuedPhase();
      const state = useExperienceStore.getState();
      expect(state.gamePhase).toBe('space');
      expect(state.veil).toBe('opening');
    });

    it('endVeil returns to idle', () => {
      useExperienceStore.setState({ veil: 'opening' });
      useExperienceStore.getState().endVeil();
      expect(useExperienceStore.getState().veil).toBe('idle');
    });
  });

  describe('setGamePhase', () => {
    it('changes game phase to space', () => {
      useExperienceStore.getState().setGamePhase('space');
      expect(useExperienceStore.getState().gamePhase).toBe('space');
    });

    it('changes game phase to star-exploration', () => {
      useExperienceStore.getState().setGamePhase('star-exploration');
      expect(useExperienceStore.getState().gamePhase).toBe('star-exploration');
    });

    it('changes game phase to gift-reveal', () => {
      useExperienceStore.getState().setGamePhase('gift-reveal');
      expect(useExperienceStore.getState().gamePhase).toBe('gift-reveal');
    });
  });

  describe('flyToStar', () => {
    it('sets isFlying and shipTarget for a regular star', () => {
      useExperienceStore.getState().setGamePhase('space');
      useExperienceStore.getState().flyToStar(0);
      const state = useExperienceStore.getState();
      expect(state.isFlying).toBe(true);
      expect(state.shipTarget).toEqual(spaceConfig.stars[0].position);
      expect(state.currentStarIndex).toBe(0);
    });

    it('does not fly if already flying', () => {
      useExperienceStore.setState({ isFlying: true, currentStarIndex: 0 });
      useExperienceStore.getState().flyToStar(1);
      expect(useExperienceStore.getState().currentStarIndex).toBe(0);
    });

    it('does not fly to gift star if not unlocked', () => {
      const giftIndex = spaceConfig.stars.findIndex((s) => s.isGift);
      useExperienceStore.getState().flyToStar(giftIndex);
      const state = useExperienceStore.getState();
      expect(state.isFlying).toBe(false);
    });

    it('flies to gift star if all regular stars visited', () => {
      const regularStars = spaceConfig.stars.filter((s) => !s.isGift);
      const visited = new Set(regularStars.map((s) => s.id));
      useExperienceStore.setState({ visitedStars: visited });

      const giftIndex = spaceConfig.stars.findIndex((s) => s.isGift);
      useExperienceStore.getState().flyToStar(giftIndex);
      const state = useExperienceStore.getState();
      expect(state.isFlying).toBe(true);
      expect(state.currentStarIndex).toBe(giftIndex);
    });
  });

  describe('arriveAtStar', () => {
    it('transitions to star-exploration for regular stars', () => {
      useExperienceStore.setState({
        isFlying: true,
        currentStarIndex: 0,
        shipTarget: spaceConfig.stars[0].position,
      });
      useExperienceStore.getState().arriveAtStar();
      let state = useExperienceStore.getState();
      expect(state.veil).toBe('closing');
      expect(state.queuedPhase).toBe('star-exploration');
      expect(state.isFlying).toBe(false);

      useExperienceStore.getState().applyQueuedPhase();
      state = useExperienceStore.getState();
      expect(state.gamePhase).toBe('star-exploration');
    });

    it('transitions to gift-reveal for gift star', () => {
      const giftIndex = spaceConfig.stars.findIndex((s) => s.isGift);
      useExperienceStore.setState({
        isFlying: true,
        currentStarIndex: giftIndex,
        shipTarget: spaceConfig.stars[giftIndex].position,
      });
      useExperienceStore.getState().arriveAtStar();
      expect(useExperienceStore.getState().queuedPhase).toBe('gift-reveal');
      useExperienceStore.getState().applyQueuedPhase();
      const state = useExperienceStore.getState();
      expect(state.gamePhase).toBe('gift-reveal');
      expect(state.isFlying).toBe(false);
    });

    it('no-ops if not flying', () => {
      useExperienceStore.setState({ isFlying: false, currentStarIndex: 0 });
      useExperienceStore.getState().arriveAtStar();
      expect(useExperienceStore.getState().gamePhase).toBe('intro');
    });
  });

  describe('markStarVisited', () => {
    it('adds star to visited set', () => {
      useExperienceStore.getState().markStarVisited(firstStarId);
      expect(useExperienceStore.getState().visitedStars.has(firstStarId)).toBe(
        true,
      );
    });

    it('accumulates visited stars', () => {
      useExperienceStore.getState().markStarVisited(firstStarId);
      useExperienceStore.getState().markStarVisited(secondStarId);
      expect(useExperienceStore.getState().visitedStars.size).toBe(2);
    });
  });

  describe('returnToSpace', () => {
    it('returns to space phase and marks star visited', () => {
      useExperienceStore.setState({
        gamePhase: 'star-exploration',
        currentStarIndex: 0,
      });
      useExperienceStore.getState().returnToSpace();
      useExperienceStore.getState().applyQueuedPhase();
      const state = useExperienceStore.getState();
      expect(state.gamePhase).toBe('space');
      expect(state.currentStarIndex).toBeNull();
      expect(state.visitedStars.has(firstStarId)).toBe(true);
    });
  });

  describe('photo management', () => {
    const testPhoto = {
      id: 'test-photo-1',
      src: '/photos/test',
      alt: 'Test memory photo',
    };

    it('openPhoto sets activePhoto', () => {
      useExperienceStore.getState().openPhoto(testPhoto);
      expect(useExperienceStore.getState().activePhoto).toEqual(testPhoto);
    });

    it('closePhoto marks photo viewed and clears activePhoto', () => {
      useExperienceStore.setState({ activePhoto: testPhoto });
      useExperienceStore.getState().closePhoto();
      const state = useExperienceStore.getState();
      expect(state.activePhoto).toBeNull();
      expect(state.viewedPhotos.has(testPhoto.id)).toBe(true);
    });

    it('markPhotoViewed adds to viewedPhotos', () => {
      const photoId = 'test-photo-2';

      useExperienceStore.getState().markPhotoViewed(photoId);

      expect(useExperienceStore.getState().viewedPhotos.has(photoId)).toBe(
        true,
      );
    });
  });

  describe('gift reveal', () => {
    it('setGuessText updates guess', () => {
      useExperienceStore.getState().setGuessText('A surprise');
      expect(useExperienceStore.getState().guessText).toBe('A surprise');
    });

    it('revealGift sets isRevealed true', () => {
      useExperienceStore.getState().revealGift();
      expect(useExperienceStore.getState().isRevealed).toBe(true);
    });
  });

  describe('isGiftUnlocked', () => {
    it('returns false when no stars visited', () => {
      expect(isGiftUnlocked(useExperienceStore.getState())).toBe(false);
    });

    it('returns false when some stars visited', () => {
      useExperienceStore.setState({
        visitedStars: new Set(regularStarIds.slice(0, -1)),
      });
      expect(isGiftUnlocked(useExperienceStore.getState())).toBe(false);
    });

    it('returns true when all regular stars visited', () => {
      useExperienceStore.setState({
        visitedStars: new Set(regularStarIds),
      });
      expect(isGiftUnlocked(useExperienceStore.getState())).toBe(true);
    });
  });

  describe('isStarUnlocked (sequential progression)', () => {
    it('unlocks only the first star at the start', () => {
      const state = useExperienceStore.getState();
      expect(isStarUnlocked(state, 0)).toBe(true);
      expect(isStarUnlocked(state, 1)).toBe(false);
      expect(isStarUnlocked(state, 2)).toBe(false);
    });

    it('unlocks the second star once the first is visited', () => {
      useExperienceStore.setState({ visitedStars: new Set([firstStarId]) });
      const state = useExperienceStore.getState();
      expect(isStarUnlocked(state, 1)).toBe(true);
      expect(isStarUnlocked(state, 2)).toBe(false);
    });

    it('keeps already visited stars reachable', () => {
      useExperienceStore.setState({
        visitedStars: new Set([firstStarId, secondStarId]),
      });
      const state = useExperienceStore.getState();
      expect(isStarUnlocked(state, 0)).toBe(true);
      expect(isStarUnlocked(state, 1)).toBe(true);
      expect(isStarUnlocked(state, 2)).toBe(true);
    });

    it('locks the gift until every regular star is visited', () => {
      const giftIndex = spaceConfig.stars.findIndex((s) => s.isGift);
      useExperienceStore.setState({
        visitedStars: new Set([firstStarId, secondStarId]),
      });
      expect(isStarUnlocked(useExperienceStore.getState(), giftIndex)).toBe(
        false,
      );

      useExperienceStore.setState({ visitedStars: new Set(regularStarIds) });
      expect(isStarUnlocked(useExperienceStore.getState(), giftIndex)).toBe(
        true,
      );
    });
  });

  describe('flyToStar respects sequential locks', () => {
    it('refuses to fly to a locked star', () => {
      useExperienceStore.getState().setGamePhase('space');
      useExperienceStore.getState().flyToStar(1);
      expect(useExperienceStore.getState().isFlying).toBe(false);
      expect(useExperienceStore.getState().currentStarIndex).toBeNull();
    });

    it('allows flying to the next star after visiting the previous one', () => {
      useExperienceStore.setState({
        gamePhase: 'space',
        visitedStars: new Set([firstStarId]),
      });
      useExperienceStore.getState().flyToStar(1);
      expect(useExperienceStore.getState().isFlying).toBe(true);
      expect(useExperienceStore.getState().currentStarIndex).toBe(1);
    });
  });

  describe('jumpToStar', () => {
    it('moves from star 1 to star 2 and marks star 1 visited', () => {
      useExperienceStore.setState({
        gamePhase: 'star-exploration',
        currentStarIndex: 0,
      });
      useExperienceStore.getState().jumpToStar(1);
      const state = useExperienceStore.getState();
      expect(state.currentStarIndex).toBe(1);
      expect(state.gamePhase).toBe('star-exploration');
      expect(state.visitedStars.has(firstStarId)).toBe(true);
    });

    it('does not skip ahead to a locked star', () => {
      useExperienceStore.setState({
        gamePhase: 'star-exploration',
        currentStarIndex: 0,
      });
      useExperienceStore.getState().jumpToStar(2);
      expect(useExperienceStore.getState().currentStarIndex).toBe(0);
    });

    it('enters gift-reveal when jumping to the unlocked gift', () => {
      const giftIndex = spaceConfig.stars.findIndex((s) => s.isGift);
      useExperienceStore.setState({
        gamePhase: 'star-exploration',
        currentStarIndex: 2,
        visitedStars: new Set([firstStarId, secondStarId]),
      });
      useExperienceStore.getState().jumpToStar(giftIndex);
      expect(useExperienceStore.getState().gamePhase).toBe('gift-reveal');
    });
  });

  describe('freeExplore', () => {
    it('revealGift opens the whole map', () => {
      useExperienceStore.getState().revealGift();
      const state = useExperienceStore.getState();
      expect(state.freeExplore).toBe(true);
      expect(isStarUnlocked(state, 2)).toBe(true);
    });

    it('every star is reachable once free exploration is on', () => {
      useExperienceStore.setState({ freeExplore: true });
      const state = useExperienceStore.getState();
      spaceConfig.stars.forEach((_, index) => {
        expect(isStarUnlocked(state, index)).toBe(true);
      });
    });
  });

  describe('sound + easter egg', () => {
    it('toggleSound flips the flag', () => {
      useExperienceStore.getState().toggleSound();
      expect(useExperienceStore.getState().soundOn).toBe(true);
      useExperienceStore.getState().toggleSound();
      expect(useExperienceStore.getState().soundOn).toBe(false);
    });

    it('easter egg opens and closes', () => {
      useExperienceStore.getState().openEasterEgg();
      expect(useExperienceStore.getState().easterEggOpen).toBe(true);
      useExperienceStore.getState().closeEasterEgg();
      expect(useExperienceStore.getState().easterEggOpen).toBe(false);
    });
  });

  describe('nextStarIndex', () => {
    it('points at the first star initially', () => {
      expect(nextStarIndex(useExperienceStore.getState())).toBe(0);
    });

    it('points at the gift once all regular stars are visited', () => {
      const giftIndex = spaceConfig.stars.findIndex((s) => s.isGift);
      useExperienceStore.setState({ visitedStars: new Set(regularStarIds) });
      expect(nextStarIndex(useExperienceStore.getState())).toBe(giftIndex);
    });
  });

  describe('allPhotosViewed', () => {
    it('returns false when no star selected', () => {
      expect(allPhotosViewed(useExperienceStore.getState())).toBe(false);
    });

    it('returns false when not all photos viewed', () => {
      useExperienceStore.setState({
        currentStarIndex: 0,
        viewedPhotos: new Set(['s1-p1']),
      });
      expect(allPhotosViewed(useExperienceStore.getState())).toBe(false);
    });

    it('returns true when all photos in current star viewed', () => {
      const star = spaceConfig.stars[0];
      const allIds = new Set(star.photos.map((p) => p.id));
      useExperienceStore.setState({
        currentStarIndex: 0,
        viewedPhotos: allIds,
      });
      expect(allPhotosViewed(useExperienceStore.getState())).toBe(true);
    });

    it('returns true for gift star (no photos)', () => {
      const giftIndex = spaceConfig.stars.findIndex((s) => s.isGift);
      useExperienceStore.setState({ currentStarIndex: giftIndex });
      expect(allPhotosViewed(useExperienceStore.getState())).toBe(true);
    });
  });
});
