'use client';

import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import * as THREE from 'three';

import { getSoftGlowTexture } from '@/lib/softTexture';

interface GiftObjectProps {
  position: [number, number, number];
  label: string;
  isLocked?: boolean;
  isNext?: boolean;
  onClick: () => void;
}

const BOX = '#7b34bd';
const BOX_LID = '#9a4de0';
const RIBBON = '#ffcf4d';
const LOCKED = '#4a4a58';

/**
 * The final destination rendered as a floating present rather than a star, so
 * the goal reads instantly on the map.
 */
export default function GiftObject({
  position,
  label,
  isLocked = false,
  isNext = false,
  onClick,
}: GiftObjectProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const [hovered, setHovered] = useState(false);

  const glow = getSoftGlowTexture();
  const body = isLocked ? LOCKED : BOX;
  const lid = isLocked ? '#5a5a68' : BOX_LID;
  const ribbon = isLocked ? '#7a7a88' : RIBBON;

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.rotation.y += 0.004;
      groupRef.current.rotation.z = Math.sin(t * 0.45) * 0.07;
      groupRef.current.position.y = Math.sin(t * 0.7) * 0.3;

      const target = hovered ? 1.12 : 1;
      const current = groupRef.current.scale.x;
      groupRef.current.scale.setScalar(current + (target - current) * 0.12);
    }

    if (lightRef.current) {
      lightRef.current.intensity =
        (isLocked ? 0.3 : 1.1) + Math.sin(t * 1.6) * 0.18;
    }
  });

  return (
    <group position={position}>
      <group ref={groupRef}>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            if (!isLocked) onClick();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (isLocked) return;
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'auto';
          }}
          castShadow
        >
          <boxGeometry args={[1.9, 1.55, 1.9]} />
          <meshStandardMaterial
            color={body}
            metalness={0.3}
            roughness={0.45}
            flatShading
          />
        </mesh>

        {/* Ribbon wrapping both ways */}
        <mesh position={[0, 0, 0.96]}>
          <boxGeometry args={[0.3, 1.57, 0.03]} />
          <meshStandardMaterial
            color={ribbon}
            metalness={0.55}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0.96, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.3, 1.57, 0.03]} />
          <meshStandardMaterial
            color={ribbon}
            metalness={0.55}
            roughness={0.3}
          />
        </mesh>

        {/* Lid */}
        <mesh position={[0, 0.86, 0]} castShadow>
          <boxGeometry args={[2.08, 0.26, 2.08]} />
          <meshStandardMaterial
            color={lid}
            metalness={0.3}
            roughness={0.4}
            flatShading
          />
        </mesh>

        {/* Bow */}
        <mesh position={[0, 1.12, 0]}>
          <torusGeometry args={[0.34, 0.1, 8, 18]} />
          <meshStandardMaterial
            color={ribbon}
            metalness={0.6}
            roughness={0.28}
            flatShading
          />
        </mesh>
      </group>

      {glow && (
        <sprite scale={[7, 7, 1]}>
          <spriteMaterial
            map={glow}
            color={isLocked ? '#5b5b6b' : '#c79bff'}
            transparent
            opacity={isLocked ? 0.07 : 0.2}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      )}

      {isNext && !isLocked && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.3, 0.02, 6, 48]} />
          <meshBasicMaterial
            color="#e0b6ff"
            transparent
            opacity={0.3}
            depthWrite={false}
          />
        </mesh>
      )}

      <pointLight
        ref={lightRef}
        color="#d9b0ff"
        intensity={1.1}
        distance={16}
      />

      <Html
        position={[0, 2.4, 0]}
        center
        distanceFactor={20}
        style={{ pointerEvents: 'none' }}
      >
        <div
          className={`star-tag ${isLocked ? 'star-tag--locked' : 'star-tag--gift'}`}
        >
          {isLocked && <span>🔒</span>}
          {label}
        </div>
      </Html>
    </group>
  );
}
