export type Position3D = [number, number, number];

export interface PhotoConfig {
  id: string;

  /**
   * Path without a file extension.
   * The app automatically checks .jpg, .jpeg, .png and .webp.
   */
  src: string;

  /**
   * Accessible description used when the image is opened.
   */
  alt: string;
}

export interface MemoryCollection {
  id: string;
  label: string;
  title: string;
  photos: PhotoConfig[];
}

export interface StarConfig extends MemoryCollection {
  position: Position3D;
  isGift?: boolean;
}

export interface SpaceConfig {
  stars: StarConfig[];
  shipStartPosition: Position3D;
  flyDuration: number;
}
