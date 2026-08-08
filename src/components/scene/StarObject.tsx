'use client';

import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

import { getSoftGlowTexture } from '@/lib/softTexture';
import { getStarGeometry } from '@/lib/starGeometry';
import { getStarSurfaceTexture } from '@/lib/textures';

interface StarObjectProps {
  position: [number, number, number];
  label: string;
  /** Used to de-synchronise the idle motion of every star. */
  index: number;
  isVisited?: boolean;
  isLocked?: boolean;
  isNext?: boolean;
  onClick: () => void;
}

/**
 * One colour per star, matching the fast-travel buttons. Visited stars keep
 * their colour — only a tick marks them as done.
 */
const PALETTES = [
  { body: '#ffd35e', edge: '#c07f14', glow: '#ffe08f' },
  { body: '#6fe0a4', edge: '#1f8b5c', glow: '#a4f2cb' },
  { body: '#7fc0ff', edge: '#2a68b8', glow: '#b3dcff' },
  { body: '#f79ad3', edge: '#b83f8e', glow: '#ffc4e6' },
];
const LOCKED_PALETTE = { body: '#5c6472', edge: '#343a45', glow: '#7a838f' };

/** Per-star motion signature so no two stars bob the same way. */
function motionFor(index: number) {
  const golden = 2.399963;
  return {
    phase: index * golden,
    bobSpeed: 0.55 + ((index * 7) % 5) * 0.09,
    bobAmp: 0.16 + ((index * 3) % 4) * 0.07,
    spin: (index % 2 === 0 ? 1 : -1) * (0.0035 + ((index * 5) % 4) * 0.0012),
    tiltSpeed: 0.32 + ((index * 11) % 5) * 0.07,
    tiltAmp: 0.08 + ((index * 13) % 4) * 0.045,
    axis: index % 3,
  };
}

export default function StarObject({
  position,
  label,
  index,
  isVisited = false,
  isLocked = false,
  isNext = false,
  onClick,
}: StarObjectProps) {
  const starRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const [hovered, setHovered] = useState(false);

  const geometry = getStarGeometry();
  const glowTexture = getSoftGlowTexture();
  const surface = getStarSurfaceTexture();
  const motion = useMemo(() => motionFor(index), [index]);

  const palette = isLocked ? LOCKED_PALETTE : PALETTES[index % PALETTES.length];
  const baseScale = 1.4;

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (starRef.current) {
      const g = starRef.current;
      g.rotation.y += motion.spin;

      // Each star wobbles on a different axis at its own rhythm
      const tilt =
        Math.sin(t * motion.tiltSpeed + motion.phase) * motion.tiltAmp;
      if (motion.axis === 0) g.rotation.z = tilt;
      else if (motion.axis === 1) g.rotation.x = tilt;
      else {
        g.rotation.z = tilt * 0.6;
        g.rotation.x = tilt * 0.6;
      }

      g.position.y =
        Math.sin(t * motion.bobSpeed + motion.phase) * motion.bobAmp;
      g.position.x =
        Math.cos(t * motion.bobSpeed * 0.6 + motion.phase) *
        motion.bobAmp *
        0.35;

      const target = baseScale * (hovered ? 1.12 : 1);
      const current = g.scale.x;
      g.scale.setScalar(current + (target - current) * 0.12);
    }

    if (lightRef.current) {
      const base = isLocked ? 0.3 : 1.35;
      lightRef.current.intensity =
        base + Math.sin(t * 1.4 + motion.phase) * 0.18;
    }
  });

  const clickable = !isLocked;

  return (
    <group position={position}>
      <group ref={starRef} scale={baseScale}>
        {/* Main body — textured so the facets read as a material, not plastic */}
        <mesh
          geometry={geometry}
          onClick={(e) => {
            e.stopPropagation();
            if (clickable) onClick();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (!clickable) return;
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'auto';
          }}
          castShadow
        >
          <meshStandardMaterial
            color={palette.body}
            map={surface ?? undefined}
            emissive={palette.edge}
            emissiveMap={surface ?? undefined}
            emissiveIntensity={isLocked ? 0.1 : 0.5}
            metalness={0.5}
            roughness={0.34}
            flatShading
          />
        </mesh>

        {/* Darker shell just behind, giving the silhouette a defined edge */}
        <mesh geometry={geometry} scale={1.08} position={[0, 0, -0.07]}>
          <meshStandardMaterial
            color={palette.edge}
            map={surface ?? undefined}
            metalness={0.4}
            roughness={0.68}
            flatShading
          />
        </mesh>

        {/* Small offset core adds depth when the star turns */}
        <mesh
          geometry={geometry}
          scale={0.55}
          rotation={[0, 0, Math.PI / 5]}
          position={[0, 0, 0.1]}
        >
          <meshStandardMaterial
            color="#fff3d0"
            emissive={palette.glow}
            emissiveIntensity={isLocked ? 0.1 : 0.6}
            metalness={0.3}
            roughness={0.28}
            flatShading
          />
        </mesh>
      </group>

      {glowTexture && (
        <sprite scale={[6.4, 6.4, 1]}>
          <spriteMaterial
            map={glowTexture}
            color={palette.glow}
            transparent
            opacity={isLocked ? 0.07 : 0.2}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      )}

      {isNext && !isVisited && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.4, 0.02, 6, 48]} />
          <meshBasicMaterial
            color={palette.glow}
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
      )}

      <pointLight
        ref={lightRef}
        color={palette.glow}
        intensity={1.35}
        distance={19}
      />

      <Html
        position={[0, 2.6, 0]}
        center
        distanceFactor={20}
        style={{ pointerEvents: 'none' }}
      >
        <div className={`star-tag ${isLocked ? 'star-tag--locked' : ''}`}>
          {isLocked && <span>🔒</span>}
          {label}
          {isVisited && <span className="star-tag__check">✓</span>}
        </div>
      </Html>
    </group>
  );
}
