'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { photoCandidates } from '@/lib/photoSource';
import { useExperienceStore } from '@/store/useExperienceStore';

export default function PhotoOverlay() {
  const activePhoto = useExperienceStore((s) => s.activePhoto);
  const closePhoto = useExperienceStore((s) => s.closePhoto);

  const handleClose = useCallback(() => {
    closePhoto();
  }, [closePhoto]);

  // Escape key listener
  useEffect(() => {
    if (!activePhoto) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePhoto, handleClose]);

  if (!activePhoto) return null;

  return (
    <div
      className="photo-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Full-screen photo"
    >
      {/* Backdrop — click to dismiss */}
      <div
        className="photo-overlay__backdrop"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Content card */}
      <div className="photo-overlay__content">
        {/* Close button */}
        <button
          className="photo-overlay__close"
          onClick={handleClose}
          aria-label="Close photo"
          type="button"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Keyed by id so the extension search restarts for each photo */}
        <PhotoImage
          key={activePhoto.id}
          src={activePhoto.src}
          alt={activePhoto.alt}
        />
      </div>
    </div>
  );
}

/**
 * Renders the photo, walking through the possible file extensions until one of
 * them loads.
 */
function PhotoImage({ src, alt }: { src: string; alt: string }) {
  const candidates = useMemo(() => photoCandidates(src), [src]);
  const [attempt, setAttempt] = useState(0);

  return (
    // Plain img: the sources are arbitrary local files that need no optimisation
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="photo-overlay__image"
      src={candidates[attempt] ?? candidates[0]}
      alt={alt}
      onError={() => setAttempt((i) => (i + 1 < candidates.length ? i + 1 : i))}
    />
  );
}
