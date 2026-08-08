'use client';

import { useState } from 'react';

import { bonusConfig } from '@/config/bonus.config';
import { gameAudio } from '@/lib/audio';
import { useExperienceStore } from '@/store/useExperienceStore';

/**
 * Hidden reward for poking the sun: an arcade-framed player with a clip
 * selector. Videos live in `public/video/`.
 */
export default function EasterEgg() {
  const open = useExperienceStore((s) => s.easterEggOpen);
  const closeEasterEgg = useExperienceStore((s) => s.closeEasterEgg);
  const soundOn = useExperienceStore((s) => s.soundOn);

  const clips = bonusConfig.clips;
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<Record<string, boolean>>({});

  if (!bonusConfig.enabled || !open) {
    return null;
  }

  const clip = clips[index];
  const broken = clip ? failed[clip.id] : false;

  const close = () => {
    if (soundOn) gameAudio.play('close');
    closeEasterEgg();
  };

  return (
    <div
      className="egg"
      role="dialog"
      aria-modal="true"
      aria-label={bonusConfig.dialogLabel}
    >
      <div className="egg__backdrop" onClick={close} />

      <div className="egg__frame">
        <span className="egg__corner egg__corner--tl" />
        <span className="egg__corner egg__corner--tr" />
        <span className="egg__corner egg__corner--bl" />
        <span className="egg__corner egg__corner--br" />

        <p className="egg__title">{bonusConfig.title}</p>

        {clips.length > 1 && (
          <div className="egg__tabs">
            {clips.map((c, i) => (
              <button
                key={c.id}
                type="button"
                className={`travel-btn ${i === index ? 'travel-btn--here' : ''}`}
                onClick={() => {
                  if (soundOn) gameAudio.play('click');
                  setIndex(i);
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}

        {!clip || broken ? (
          <p className="egg__missing">
            Add your videos to <code>public/video/</code> and configure them in{' '}
            <code>src/config/bonus.config.ts</code>.
          </p>
        ) : (
          <video
            key={clip.id}
            className="egg__video"
            src={clip.src}
            controls
            autoPlay
            playsInline
            onError={() => setFailed((prev) => ({ ...prev, [clip.id]: true }))}
          />
        )}

        <button
          type="button"
          className="game-btn game-btn--small"
          onClick={close}
        >
          <span className="game-btn__label">{bonusConfig.closeLabel}</span>
        </button>
      </div>
    </div>
  );
}
