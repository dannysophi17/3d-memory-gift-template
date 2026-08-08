'use client';

import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import {
  Component,
  Suspense,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import * as THREE from 'three';

import StageRenderer from '@/components/stages/StageRenderer';

// --- ErrorBoundary ---

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="webgl-fallback">
          <div className="webgl-fallback__gradient" />
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Restrained post-processing: a soft bloom on genuinely bright pixels only, and
 * a light vignette. No chromatic aberration — it was fringing every edge.
 */
function PostFX({ light }: { light: boolean }) {
  return (
    <EffectComposer>
      <Bloom
        intensity={light ? 0.35 : 0.5}
        luminanceThreshold={0.82}
        luminanceSmoothing={0.5}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.28} darkness={0.45} />
    </EffectComposer>
  );
}

export default function ExperienceCanvas() {
  // Trim effects and pixel ratio on small screens to keep the frame rate up
  const [isSmall, setIsSmall] = useState(false);

  useEffect(() => {
    const update = () => setIsSmall(window.innerWidth < 860);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return (
    <WebGLErrorBoundary>
      <div className="experience-canvas">
        <Canvas
          shadows={!isSmall}
          dpr={isSmall ? [1, 1.6] : [1, 2]}
          camera={{
            position: [0, 2, 9],
            fov: isSmall ? 62 : 55,
            near: 0.1,
            far: 400,
          }}
          gl={{
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
            antialias: true,
          }}
          scene={{ fog: new THREE.FogExp2('#050816', 0.007) }}
        >
          <Suspense fallback={null}>
            <StageRenderer />
          </Suspense>
          <PostFX light={isSmall} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
