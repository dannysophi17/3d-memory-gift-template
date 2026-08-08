import { memories } from '@/data/memories';
import type { SpaceConfig, StarConfig } from '@/types/experience';

/**
 * Scene-level configuration.
 *
 * User-facing memory content lives in `src/data/memories.ts`.
 * This file only defines how those memories are positioned and
 * navigated inside the 3D experience.
 */

const memoryStars: StarConfig[] = [
  {
    ...memories[0],
    position: [-8, 2.5, -15],
  },
  {
    ...memories[1],
    position: [6, -1.5, -24],
  },
  {
    ...memories[2],
    position: [-3, 5, -33],
  },
];

const giftStar: StarConfig = {
  id: 'gift',
  position: [1, 0.5, -43],
  label: 'Gift',
  title: 'Final surprise',
  photos: [],
  isGift: true,
};

export const spaceConfig: SpaceConfig = {
  stars: [...memoryStars, giftStar],

  shipStartPosition: [0, 0, 0],

  flyDuration: 3.4,
};
