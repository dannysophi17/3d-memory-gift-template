import type { MemoryCollection, PhotoConfig } from '@/types/experience';

/**
 * Creates a predictable set of photo paths.
 *
 * Example:
 * createPhotoSet('memory1', 4)
 *
 * generates:
 * /photos/memory1-1
 * /photos/memory1-2
 * /photos/memory1-3
 * /photos/memory1-4
 *
 * Supported extensions are resolved automatically by the photo loader.
 */
function createPhotoSet(memoryId: string, count: number): PhotoConfig[] {
  return Array.from({ length: count }, (_, index) => {
    const photoNumber = index + 1;

    return {
      id: `${memoryId}-photo-${photoNumber}`,
      src: `/photos/${memoryId}-${photoNumber}`,
      alt: `Memory photo ${photoNumber}`,
    };
  });
}

/**
 * Main customizable memory content.
 *
 * Template users normally only need to edit this file and replace
 * the matching images inside `public/photos/`.
 */
export const memories: MemoryCollection[] = [
  {
    id: 'memory-1',
    label: 'Star 1',
    title: 'Where it all began',
    photos: createPhotoSet('memory1', 7),
  },
  {
    id: 'memory-2',
    label: 'Star 2',
    title: 'Favorite adventures',
    photos: createPhotoSet('memory2', 8),
  },
  {
    id: 'memory-3',
    label: 'Star 3',
    title: 'Moments worth keeping',
    photos: createPhotoSet('memory3', 10),
  },
];
