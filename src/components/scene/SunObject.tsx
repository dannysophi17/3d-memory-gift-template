'use client';

import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

import { getSoftGlowTexture } from '@/lib/softTexture';
import { getStarSurfaceTexture } from '@/lib/textures';

interface SunObjectProps {
  position: [number, number, number];
  onClick?: () => void;
}

/**
 * A proper star: rotating textured core, a churning inner shell, layered corona
 * sprites and a ring of flares. Clicking it opens the easter egg.
 */
export default function SunObject({ position, onClick }: SunObjectProps) {
  const coreRef = useRef<THREE.Mesh>(null);
  const shellRef = useRef<THREE.Mesh>(null);
  const flaresRef = useRef<THREE.Group>(null);
  const coronaRef = useRef<THREE.Sprite>(null);
  const [hovered, setHovered] = useState(false);

  const glow = getSoftGlowTexture();
  const surface = getStarSurfaceTexture();

  const flares = useMemo(
    () => Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (coreRef.current) coreRef.current.rotation.y += delta * 0.035;
    if (shellRef.current) {
      shellRef.current.rotation.y -= delta * 0.055;
      shellRef.current.rotation.x += delta * 0.02;
      const s = 1.04 + Math.sin(t * 0.7) * 0.02;
      shellRef.current.scale.setScalar(s);
    }
    if (flaresRef.current) {
      flaresRef.current.rotation.z += delta * 0.08;
    }
    if (coronaRef.current) {
      const mat = coronaRef.current.material as THREE.SpriteMaterial;
      mat.opacity = 0.5 + Math.sin(t * 0.9) * 0.06 + (hovered ? 0.12 : 0);
      const s = 46 + Math.sin(t * 0.6) * 1.6;
      coronaRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={position}>
      {/* Core */}
      <mesh
        ref={coreRef}
        onClick={
          onClick
            ? (event) => {
                event.stopPropagation();
                onClick();
              }
            : undefined
        }
        onPointerOver={
          onClick
            ? (event) => {
                event.stopPropagation();
                setHovered(true);
                document.body.style.cursor = 'pointer';
              }
            : undefined
        }
        onPointerOut={
          onClick
            ? () => {
                setHovered(false);
                document.body.style.cursor = 'auto';
              }
            : undefined
        }
      >
        <sphereGeometry args={[5, 40, 28]} />
        <meshBasicMaterial
          color="#fff0c2"
          map={surface ?? undefined}
          toneMapped={false}
        />
      </mesh>

      {/* Churning outer shell */}
      <mesh ref={shellRef} scale={1.04}>
        <sphereGeometry args={[5, 28, 20]} />
        <meshBasicMaterial
          color="#ffab33"
          map={surface ?? undefined}
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Flares */}
      <group ref={flaresRef}>
        {flares.map((angle, i) => (
          <mesh
            key={angle}
            position={[Math.cos(angle) * 6.6, Math.sin(angle) * 6.6, 0]}
            rotation={[0, 0, angle + Math.PI / 2]}
          >
            <coneGeometry args={[0.55, i % 2 === 0 ? 4.2 : 2.8, 5]} />
            <meshBasicMaterial
              color="#ff9524"
              transparent
              opacity={0.22}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      {/* Corona layers */}
      {glow && (
        <>
          <sprite ref={coronaRef} scale={[46, 46, 1]}>
            <spriteMaterial
              map={glow}
              color="#ffb347"
              transparent
              opacity={0.5}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
          <sprite scale={[86, 86, 1]}>
            <spriteMaterial
              map={glow}
              color="#ff7a1f"
              transparent
              opacity={0.16}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        </>
      )}

      <pointLight color="#ffd7a0" intensity={2.4} distance={260} />

      {onClick && (
        <Html
          position={[0, 9, 0]}
          center
          distanceFactor={60}
          style={{ pointerEvents: 'none' }}
        >
          <div className={`sun-tag ${hovered ? 'sun-tag--hot' : ''}`}>???</div>
        </Html>
      )}
    </group>
  );
}
