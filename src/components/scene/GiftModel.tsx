'use client';

import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import * as THREE from 'three';

import { giftConfig } from '@/config/gift.config';
import { useSceneMetrics } from '@/lib/useResponsive';

interface GiftModelProps {
  isRevealed: boolean;
}

interface CustomGiftModelProps extends GiftModelProps {
  modelUrl: string;
}

function CustomGiftModel({ isRevealed, modelUrl }: CustomGiftModelProps) {
  const { scene } = useGLTF(modelUrl);
  const metrics = useSceneMetrics();

  const spinRef = useRef<THREE.Group>(null);
  const spinSpeed = useRef(0);

  /**
   * Clone the cached GLTF scene before changing materials.
   * This prevents mutations from affecting other instances.
   */
  const model = useMemo(() => scene.clone(true), [scene]);

  /**
   * Store the original materials so the model can transition
   * from a mystery silhouette back to its real appearance.
   */
  const originalMaterials = useMemo(() => {
    const materials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();

    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) {
        return;
      }

      materials.set(child, child.material);
    });

    return materials;
  }, [model]);

  /**
   * Center the custom model and normalize it to a predictable size.
   * This lets users replace the GLB without manually adjusting scale.
   */
  const fit = useMemo(() => {
    const boundingBox = new THREE.Box3().setFromObject(model);

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    boundingBox.getSize(size);
    boundingBox.getCenter(center);

    const largestSide = Math.max(size.x, size.y, size.z) || 1;

    return {
      scale: (giftConfig.modelSize * metrics.scale) / largestSide,
      center,
    };
  }, [model, metrics.scale]);

  useEffect(() => {
    const silhouetteMaterial = new THREE.MeshStandardMaterial({
      color: '#08080a',
      roughness: 0.62,
      metalness: 0.15,
    });

    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) {
        return;
      }

      child.castShadow = true;

      const originalMaterial = originalMaterials.get(child);

      child.material =
        isRevealed && originalMaterial ? originalMaterial : silhouetteMaterial;
    });

    return () => {
      silhouetteMaterial.dispose();
    };
  }, [isRevealed, model, originalMaterials]);

  useFrame((_, delta) => {
    if (!spinRef.current) {
      return;
    }

    const targetSpeed = isRevealed ? 1.1 : 0.22;

    spinSpeed.current +=
      (targetSpeed - spinSpeed.current) * Math.min(1, delta * 2.5);

    spinRef.current.rotation.y += delta * spinSpeed.current;
  });

  return (
    <group ref={spinRef}>
      <group
        scale={fit.scale}
        position={fit.center.clone().multiplyScalar(-fit.scale)}
      >
        <primitive object={model} />
      </group>
    </group>
  );
}
/**
 * Built-in gift used when the template owner does not provide a GLB.
 *
 * Keeping this fallback entirely procedural means a fresh clone of the
 * repository works immediately without requiring external 3D assets.
 */
function DefaultGiftModel({ isRevealed }: GiftModelProps) {
  const groupRef = useRef<THREE.Group>(null);

  const primaryColor = isRevealed
    ? giftConfig.fallback.primaryColor
    : '#09090c';

  const secondaryColor = isRevealed
    ? giftConfig.fallback.secondaryColor
    : '#08080a';

  const accentColor = isRevealed ? giftConfig.fallback.accentColor : '#0b0b0d';

  useFrame((state, delta) => {
    if (!groupRef.current) {
      return;
    }

    const time = state.clock.elapsedTime;

    groupRef.current.rotation.y += delta * (isRevealed ? 0.8 : 0.18);

    groupRef.current.rotation.z = Math.sin(time * 0.6) * 0.04;
  });

  return (
    <group ref={groupRef}>
      {/* Main object */}
      <mesh castShadow>
        <icosahedronGeometry args={[1.15, 1]} />

        <meshStandardMaterial
          color={primaryColor}
          metalness={isRevealed ? 0.55 : 0.15}
          roughness={isRevealed ? 0.25 : 0.65}
        />
      </mesh>

      {/* Inner accent */}
      <mesh scale={0.72}>
        <icosahedronGeometry args={[1.15, 1]} />

        <meshStandardMaterial
          color={secondaryColor}
          emissive={isRevealed ? secondaryColor : '#000000'}
          emissiveIntensity={isRevealed ? 0.32 : 0}
          metalness={0.4}
          roughness={0.28}
        />
      </mesh>

      {/* Orbital ring */}
      <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
        <torusGeometry args={[1.55, 0.055, 12, 64]} />

        <meshStandardMaterial
          color={accentColor}
          emissive={isRevealed ? accentColor : '#000000'}
          emissiveIntensity={isRevealed ? 0.45 : 0}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>

      {/* Second orbital ring */}
      <mesh rotation={[0.35, Math.PI / 2.2, 0.3]}>
        <torusGeometry args={[1.42, 0.035, 12, 64]} />

        <meshStandardMaterial
          color={accentColor}
          metalness={0.65}
          roughness={0.22}
        />
      </mesh>
    </group>
  );
}

interface ModelBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ModelBoundaryState {
  failed: boolean;
}

/**
 * Prevents a missing or invalid custom model from breaking
 * the complete 3D experience.
 */
class ModelBoundary extends Component<ModelBoundaryProps, ModelBoundaryState> {
  state: ModelBoundaryState = {
    failed: false,
  };

  static getDerivedStateFromError(): ModelBoundaryState {
    return {
      failed: true,
    };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function GiftModel({ isRevealed }: GiftModelProps) {
  const fallback = <DefaultGiftModel isRevealed={isRevealed} />;

  if (!giftConfig.modelUrl) {
    return fallback;
  }

  return (
    <ModelBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <CustomGiftModel
          modelUrl={giftConfig.modelUrl}
          isRevealed={isRevealed}
        />
      </Suspense>
    </ModelBoundary>
  );
}
