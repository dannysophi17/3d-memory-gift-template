'use client';

import { gameAudio } from '@/lib/audio';
import { useExperienceStore } from '@/store/useExperienceStore';

/**
 * Sound toggle. Rendered as a regular button inside the travel bar so it lines
 * up with the other controls, and as a floating corner button on the screens
 * where the bar is not present.
 */
export default function SoundButton({ inline = false }: { inline?: boolean }) {
  const soundOn = useExperienceStore((s) => s.soundOn);
  const toggleSound = useExperienceStore((s) => s.toggleSound);

  const handleToggle = () => {
    // Called straight from the gesture, which is what browsers require
    if (!soundOn) {
      void gameAudio.enable().then(() => gameAudio.play('click'));
    }
    toggleSound();
  };

  return (
    <button
      type="button"
      className={inline ? 'travel-btn travel-btn--sound' : 'sound-toggle'}
      onClick={handleToggle}
      aria-label={soundOn ? 'Mute audio' : 'Enable audio'}
      title={soundOn ? 'Mute audio' : 'Enable audio'}
    >
      {soundOn ? '♪ ON' : '♪ OFF'}
    </button>
  );
}

/**
 * Shows the floating variant only when the travel bar is absent, so there is
 * never a duplicate on screen.
 */
export function FloatingSoundButton() {
  const activePhoto = useExperienceStore((s) => s.activePhoto);
  const easterEggOpen = useExperienceStore((s) => s.easterEggOpen);

  if (activePhoto || easterEggOpen) return null;

  return <SoundButton />;
}
