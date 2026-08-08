'use client';

import { useThree } from '@react-three/fiber';
import { useEffect, useState } from 'react';

export interface SceneMetrics {
  /** Phone-sized viewport. */
  isMobile: boolean;
  /** Small tablet / large phone. */
  isCompact: boolean;
  /** Portrait orientation (taller than wide). */
  isPortrait: boolean;
  /** Multiplier for camera distances so wide objects still fit on screen. */
  distance: number;
  /** Multiplier for 3D object scale. */
  scale: number;
  /** Multiplier for drei <Text> sizes (text needs to stay legible). */
  text: number;
}

function metricsFor(width: number, height: number): SceneMetrics {
  const isPortrait = height > width;
  const isMobile = width < 520;
  const isCompact = width >= 520 && width < 860;

  if (isMobile) {
    return {
      isMobile: true,
      isCompact: false,
      isPortrait,
      distance: isPortrait ? 1.62 : 1.3,
      scale: 0.68,
      text: 1.3,
    };
  }

  if (isCompact) {
    return {
      isMobile: false,
      isCompact: true,
      isPortrait,
      distance: isPortrait ? 1.3 : 1.15,
      scale: 0.84,
      text: 1.12,
    };
  }

  return {
    isMobile: false,
    isCompact: false,
    isPortrait,
    distance: 1,
    scale: 1,
    text: 1,
  };
}

/**
 * Viewport-aware sizing for objects inside the R3F canvas.
 */
export function useSceneMetrics(): SceneMetrics {
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  return metricsFor(width, height);
}

/**
 * Same breakpoints for DOM components rendered outside the canvas.
 */
export function useViewportMetrics(): SceneMetrics {
  const [metrics, setMetrics] = useState<SceneMetrics>(() =>
    metricsFor(1280, 800),
  );

  useEffect(() => {
    const update = () =>
      setMetrics(metricsFor(window.innerWidth, window.innerHeight));
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return metrics;
}
