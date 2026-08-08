'use client';

import { spaceConfig } from '@/config/stages.config';
import { useExperienceStore } from '@/store/useExperienceStore';

/**
 * Arcade-style HUD shown while browsing a star: title plate, progress counter
 * and the prompt telling you the frames can be opened.
 */
export default function StarHud() {
  const gamePhase = useExperienceStore((s) => s.gamePhase);
  const currentStarIndex = useExperienceStore((s) => s.currentStarIndex);
  const activePhoto = useExperienceStore((s) => s.activePhoto);
  const viewedPhotos = useExperienceStore((s) => s.viewedPhotos);

  if (gamePhase !== 'star-exploration' || currentStarIndex === null)
    return null;
  if (activePhoto) return null;

  const star = spaceConfig.stars[currentStarIndex];
  if (!star) return null;

  const total = star.photos.length;
  const seen = star.photos.filter((p) => viewedPhotos.has(p.id)).length;
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="star-hud">
      <div className="star-hud__plate">
        <span className="star-hud__level">{star.label.toUpperCase()}</span>
        <h2 className="star-hud__title">{star.title.toUpperCase()}</h2>

        <div className="star-hud__meter">
          <div className="star-hud__bar">
            <span
              className="star-hud__fill"
              style={{ width: `${total ? (seen / total) * 100 : 0}%` }}
            />
          </div>
          <span className="star-hud__count">
            {pad(seen)}/{pad(total)}
          </span>
        </div>
      </div>

      <p className="star-hud__prompt">
        <span className="star-hud__caret">▸</span> TOUCH A PHOTO TO ENLARGE IT
      </p>
    </div>
  );
}
