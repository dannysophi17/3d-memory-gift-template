'use client';

import { useEffect, useRef } from 'react';

import { gameAudio, type Sfx } from '@/lib/audio';
import { useExperienceStore } from '@/store/useExperienceStore';

/**
 * Turns store changes into music and sound effects, and starts the soundtrack
 * as early as the browser allows. Renders nothing.
 */
export default function AudioDirector() {
  const soundOn = useExperienceStore((s) => s.soundOn);
  const gamePhase = useExperienceStore((s) => s.gamePhase);
  const introPhase = useExperienceStore((s) => s.introPhase);
  const isFlying = useExperienceStore((s) => s.isFlying);
  const isRevealed = useExperienceStore((s) => s.isRevealed);
  const activePhoto = useExperienceStore((s) => s.activePhoto);

  const prev = useRef({
    gamePhase,
    introPhase,
    isFlying,
    isRevealed,
    hadPhoto: activePhoto !== null,
  });

  // Start as soon as the browser allows; if it blocks the first attempt, latch
  // onto the next interaction of any kind.
  useEffect(() => {
    if (!soundOn) {
      gameAudio.stopMusic();
      gameAudio.setMuted(true);
      return;
    }

    let cancelled = false;

    const events = ['pointerdown', 'keydown', 'touchstart'] as const;
    const detach = () => {
      events.forEach((event) => window.removeEventListener(event, boot));
    };

    function boot() {
      if (cancelled || !useExperienceStore.getState().soundOn) return;
      void gameAudio.enable().then((started) => {
        if (started) detach();
      });
    }

    boot();
    events.forEach((event) =>
      window.addEventListener(event, boot, { passive: true }),
    );

    return () => {
      cancelled = true;
      detach();
    };
  }, [soundOn]);

  useEffect(() => {
    const before = prev.current;
    const cue = (name: Sfx) => {
      if (soundOn) gameAudio.play(name);
    };

    if (introPhase !== before.introPhase && introPhase === 'opening')
      cue('seal');

    if (gamePhase !== before.gamePhase) {
      if (gamePhase === 'space' && before.gamePhase === 'intro') cue('launch');
      else if (gamePhase === 'star-exploration') cue('arrive');
      else if (gamePhase === 'gift-reveal') cue('unlock');
      else if (gamePhase === 'space') cue('warp');
    }

    if (isFlying && !before.isFlying) cue('warp');
    if (isRevealed && !before.isRevealed) cue('reveal');

    const hasPhoto = activePhoto !== null;
    if (hasPhoto && !before.hadPhoto) cue('photo');
    if (!hasPhoto && before.hadPhoto) cue('close');

    prev.current = {
      gamePhase,
      introPhase,
      isFlying,
      isRevealed,
      hadPhoto: hasPhoto,
    };
  }, [gamePhase, introPhase, isFlying, isRevealed, activePhoto, soundOn]);

  // The button itself is rendered by SoundButton
  return null;
}
