export interface BonusClip {
  id: string;
  label: string;
  src: string;
}

export interface BonusConfig {
  /**
   * Enables the optional hidden bonus area.
   *
   * Leave this as `false` if you do not want to include videos.
   */
  enabled: boolean;

  /**
   * Accessible label for the bonus navigation control.
   */
  navLabel: string;

  /**
   * Accessible name for the bonus dialog.
   */
  dialogLabel: string;

  /**
   * Heading displayed inside the bonus area.
   */
  title: string;

  /**
   * Text displayed on the close button.
   */
  closeLabel: string;

  /**
   * Optional video clips.
   *
   * Place your files inside `public/video/` and reference them here.
   */
  clips: BonusClip[];
}

export const bonusConfig: BonusConfig = {
  enabled: false,

  navLabel: 'Bonus',

  dialogLabel: 'Bonus content',

  title: 'BONUS AREA',

  closeLabel: 'CLOSE',

  clips: [],
};
