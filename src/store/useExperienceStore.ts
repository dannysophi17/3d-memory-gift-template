import { create } from 'zustand';

import { spaceConfig } from '@/config/stages.config';
import type { PhotoConfig } from '@/types/experience';

export type GamePhase = 'intro' | 'space' | 'star-exploration' | 'gift-reveal';
export type IntroPhase = 'closed' | 'opening' | 'open';
/** 'closing' fades the screen out, 'opening' fades it back in. */
export type VeilState = 'idle' | 'closing' | 'opening';
export type GiftPhase = 'intro' | 'guess' | 'revealed';

export interface ExperienceState {
  // Game phase
  gamePhase: GamePhase;

  // Intro letter
  introPhase: IntroPhase;

  // True while the ship should play its arrival fly-in
  launchPending: boolean;

  /** Screen fade used to mask scene swaps. */
  veil: VeilState;
  queuedPhase: GamePhase | null;

  // Space navigation
  currentStarIndex: number | null;
  visitedStars: Set<string>;
  shipPosition: [number, number, number];
  shipTarget: [number, number, number] | null;
  isFlying: boolean;

  // Gift reveal
  guessText: string;
  isRevealed: boolean;
  /** Once the gift is open every star can be revisited freely. */
  freeExplore: boolean;

  /** Which part of the gift ceremony the DOM overlay should show. */
  giftPhase: GiftPhase;

  // UI extras
  soundOn: boolean;
  easterEggOpen: boolean;

  // Photo overlay
  activePhoto: PhotoConfig | null;
  viewedPhotos: Set<string>;

  // Actions
  setGamePhase: (phase: GamePhase) => void;
  openLetter: () => void;
  letterOpened: () => void;
  startJourney: () => void;
  completeLaunch: () => void;
  applyQueuedPhase: () => void;
  endVeil: () => void;
  flyToStar: (starIndex: number) => void;
  arriveAtStar: () => void;
  markStarVisited: (starId: string) => void;
  returnToSpace: () => void;
  jumpToStar: (starIndex: number) => void;
  openPhoto: (photo: PhotoConfig) => void;
  closePhoto: () => void;
  markPhotoViewed: (photoId: string) => void;
  setGuessText: (text: string) => void;
  revealGift: () => void;
  updateShipPosition: (pos: [number, number, number]) => void;
  setGiftPhase: (phase: GiftPhase) => void;
  toggleSound: () => void;
  openEasterEgg: () => void;
  closeEasterEgg: () => void;
}

/**
 * Check if the gift star is unlocked (all regular stars visited).
 */
export function isGiftUnlocked(state: ExperienceState): boolean {
  const regularStars = spaceConfig.stars.filter((s) => !s.isGift);
  return regularStars.every((star) => state.visitedStars.has(star.id));
}

/**
 * Sequential progression: a star can only be reached once every regular star
 * before it has been visited. The gift needs all regular stars done.
 */
export function isStarUnlocked(
  state: ExperienceState,
  starIndex: number,
): boolean {
  const star = spaceConfig.stars[starIndex];
  if (!star) return false;
  if (state.freeExplore) return true;
  if (star.isGift) return isGiftUnlocked(state);

  return spaceConfig.stars
    .slice(0, starIndex)
    .filter((s) => !s.isGift)
    .every((s) => state.visitedStars.has(s.id));
}

/**
 * Index of the next star the player is expected to visit.
 */
export function nextStarIndex(state: ExperienceState): number {
  const pending = spaceConfig.stars.findIndex(
    (s) => !s.isGift && !state.visitedStars.has(s.id),
  );
  if (pending !== -1) return pending;
  return spaceConfig.stars.findIndex((s) => s.isGift);
}

/**
 * Check if all photos in the current star have been viewed.
 */
export function allPhotosViewed(state: ExperienceState): boolean {
  if (state.currentStarIndex === null) return false;
  const star = spaceConfig.stars[state.currentStarIndex];
  if (!star || star.photos.length === 0) return true;
  return star.photos.every((photo) => state.viewedPhotos.has(photo.id));
}

export const useExperienceStore = create<ExperienceState>((set, get) => ({
  // Initial state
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

  // Actions
  setGamePhase: (phase: GamePhase) => {
    set({ gamePhase: phase });
  },

  openLetter: () => {
    if (get().introPhase !== 'closed') return;
    set({ introPhase: 'opening' });
  },

  letterOpened: () => {
    set({ introPhase: 'open' });
  },

  /** Leaves the letter behind and asks the space scene to play the fly-in. */
  startJourney: () => {
    set({ launchPending: true, veil: 'closing', queuedPhase: 'space' });
  },

  completeLaunch: () => {
    set({ launchPending: false });
  },

  /** Called once the screen is fully covered — swaps the scene unseen. */
  applyQueuedPhase: () => {
    const { queuedPhase } = get();
    if (!queuedPhase) {
      set({ veil: 'opening' });
      return;
    }
    set({ gamePhase: queuedPhase, queuedPhase: null, veil: 'opening' });
  },

  endVeil: () => {
    set({ veil: 'idle' });
  },

  flyToStar: (starIndex: number) => {
    const state = get();
    if (state.isFlying) return;

    const star = spaceConfig.stars[starIndex];
    if (!star) return;

    // Sequential progression — locked stars cannot be reached
    if (!isStarUnlocked(state, starIndex)) return;

    set({
      isFlying: true,
      shipTarget: [...star.position],
      currentStarIndex: starIndex,
    });
  },

  arriveAtStar: () => {
    const state = get();
    if (!state.isFlying || state.currentStarIndex === null) return;

    const star = spaceConfig.stars[state.currentStarIndex];
    if (!star) return;

    // shipPosition is intentionally left as-is: the scene parks the ship in a
    // holding orbit next to the star, so snapping it to the star centre would
    // bury the model inside it when we come back to open space.
    set({
      isFlying: false,
      shipTarget: null,
      veil: 'closing',
      queuedPhase: star.isGift ? 'gift-reveal' : 'star-exploration',
    });
  },

  markStarVisited: (starId: string) => {
    const state = get();
    const newVisited = new Set(state.visitedStars);
    newVisited.add(starId);
    set({ visitedStars: newVisited });
  },

  returnToSpace: () => {
    const state = get();
    // Mark current star as visited before returning
    if (state.currentStarIndex !== null) {
      const star = spaceConfig.stars[state.currentStarIndex];
      if (star) {
        const newVisited = new Set(state.visitedStars);
        newVisited.add(star.id);
        set({ visitedStars: newVisited });
      }
    }
    set({
      currentStarIndex: null,
      veil: 'closing',
      queuedPhase: 'space',
    });
  },

  /**
   * Travel directly from one star to another without going back to space.
   * Marks the star we are leaving as visited.
   */
  jumpToStar: (starIndex: number) => {
    const state = get();
    const target = spaceConfig.stars[starIndex];
    if (!target) return;
    if (starIndex === state.currentStarIndex) return;

    // Mark the star we are leaving as visited first, then check the lock so
    // moving forward one step at a time works.
    const newVisited = new Set(state.visitedStars);
    if (state.currentStarIndex !== null) {
      const leaving = spaceConfig.stars[state.currentStarIndex];
      if (leaving && !leaving.isGift) {
        newVisited.add(leaving.id);
      }
    }

    if (!isStarUnlocked({ ...state, visitedStars: newVisited }, starIndex))
      return;

    set({
      visitedStars: newVisited,
      currentStarIndex: starIndex,
      // Park just outside the star rather than inside it
      shipPosition: [
        target.position[0],
        target.position[1],
        target.position[2] + 4.6,
      ],
      shipTarget: null,
      isFlying: false,
      activePhoto: null,
      gamePhase: target.isGift ? 'gift-reveal' : 'star-exploration',
    });
  },

  openPhoto: (photo: PhotoConfig) => {
    set({ activePhoto: photo });
  },

  closePhoto: () => {
    const state = get();
    if (state.activePhoto) {
      const newViewed = new Set(state.viewedPhotos);
      newViewed.add(state.activePhoto.id);
      set({ viewedPhotos: newViewed, activePhoto: null });
    } else {
      set({ activePhoto: null });
    }
  },

  markPhotoViewed: (photoId: string) => {
    const state = get();
    const newViewed = new Set(state.viewedPhotos);
    newViewed.add(photoId);
    set({ viewedPhotos: newViewed });
  },

  setGuessText: (text: string) => {
    set({ guessText: text });
  },

  revealGift: () => {
    // Opening the gift unlocks the whole map so the photos stay browsable
    set({ isRevealed: true, freeExplore: true });
  },

  setGiftPhase: (phase: GiftPhase) => {
    if (get().giftPhase === phase) return;
    set({ giftPhase: phase });
  },

  toggleSound: () => {
    set({ soundOn: !get().soundOn });
  },

  openEasterEgg: () => {
    set({ easterEggOpen: true });
  },

  closeEasterEgg: () => {
    set({ easterEggOpen: false });
  },

  updateShipPosition: (pos: [number, number, number]) => {
    set({ shipPosition: pos });
  },
}));
