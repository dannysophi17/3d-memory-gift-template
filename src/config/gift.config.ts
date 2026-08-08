export interface GiftConfig {
  /**
   * Optional path to a custom GLB/GLTF model placed inside `public/`.
   *
   * Example:
   * modelUrl: '/models/my-gift.glb'
   *
   * Leave it as `null` to use the built-in generic 3D gift.
   */
  modelUrl: string | null;

  /**
   * Normalized size of a custom model in Three.js world units.
   */
  modelSize: number;

  /**
   * Colors used by the built-in fallback gift.
   */
  fallback: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
  };
}

export const giftConfig: GiftConfig = {
  modelUrl: null,

  modelSize: 3,

  fallback: {
    primaryColor: '#7b34bd',
    secondaryColor: '#9a4de0',
    accentColor: '#ffcf4d',
  },
};
