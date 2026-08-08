'use client';

import { useEffect, useState } from 'react';

import { experienceConfig } from '@/config/experience.config';
import { spaceConfig } from '@/config/stages.config';
import { preloadPhotos } from '@/lib/photoSource';

/**
 * Warms every photo in the background from the moment the app opens, so
 * arriving at a star shows the frames immediately instead of loading them.
 */
/** Every photo path in the experience, derived once. */
const ALL_PHOTOS = spaceConfig.stars.flatMap((star) =>
  star.photos.map((p) => p.src),
);

export default function PhotoPreloader() {
  const total = ALL_PHOTOS.length;
  const [done, setDone] = useState(0);

  useEffect(() => {
    if (total === 0) return;
    let active = true;

    // Give the first render a moment before hammering the network
    const kickoff = setTimeout(() => {
      void preloadPhotos(ALL_PHOTOS, (loaded) => {
        if (active) setDone(loaded);
      });
    }, 400);

    return () => {
      active = false;
      clearTimeout(kickoff);
    };
  }, [total]);

  if (total === 0 || done >= total) return null;

  return (
    <div className="preload" aria-live="polite">
      <span className="preload__label">
        {experienceConfig.loading.memoriesLabel}
      </span>
      <span className="preload__bar">
        <span
          className="preload__fill"
          style={{ width: `${(done / total) * 100}%` }}
        />
      </span>
      <span className="preload__count">
        {done}/{total}
      </span>
    </div>
  );
}
