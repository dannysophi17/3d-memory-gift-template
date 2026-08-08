'use client';

import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

import { spaceConfig } from '@/config/stages.config';
import type { PhotoConfig } from '@/types/experience';
import { getPhotoTexture, textureAspect } from '@/lib/photoSource';
import { scatterPoints } from '@/lib/rng';
import { getSoftGlowTexture } from '@/lib/softTexture';
import { useSceneMetrics } from '@/lib/useResponsive';
import { useExperienceStore } from '@/store/useExperienceStore';

/** Frames are big so the drum fills the screen. */
const PANEL = 3.2;
const PANEL_D = 0.17;
/** Usable area inside the bezel. */
const INNER = PANEL - 0.4;
const GAP = 0.16;

// Arcade cabinet palette
const BEZEL = '#12131c';
const BEZEL_LIT = '#1e2436';
const ACCENT = '#7fb4d8';
const ACCENT_WARM = '#e8c07a';
const BACKDROP = '#000000';

export default function StarExploreStage() {
  const currentStarIndex = useExperienceStore((s) => s.currentStarIndex);

  if (currentStarIndex === null) return null;
  const star = spaceConfig.stars[currentStarIndex];
  if (!star) return null;

  return <StarScene key={star.id} starIndex={currentStarIndex} />;
}

function StarScene({ starIndex }: { starIndex: number }) {
  const openPhoto = useExperienceStore((s) => s.openPhoto);
  const viewedPhotos = useExperienceStore((s) => s.viewedPhotos);
  const markPhotoViewed = useExperienceStore((s) => s.markPhotoViewed);
  const star = spaceConfig.stars[starIndex];

  const { camera } = useThree();
  const metrics = useSceneMetrics();
  const ringRef = useRef<THREE.Group>(null);
  const floatRef = useRef<THREE.Group>(null);
  const frontIndex = useRef(-1);
  const glow = getSoftGlowTexture();

  const photos = star.photos;
  const count = photos.length;

  const radius = useMemo(() => {
    if (count < 2) return 0;
    return (PANEL + GAP) / (2 * Math.sin(Math.PI / count));
  }, [count]);

  const dust = useMemo(() => scatterPoints(200, [40, 24, 40], 991177), []);

  // Pull the camera in so the frames dominate the frame
  useEffect(() => {
    camera.position.set(0, 0.6, radius + 5.2 * metrics.distance);
    camera.lookAt(0, 0, 0);
  }, [camera, radius, starIndex, metrics.distance]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (ringRef.current) ringRef.current.rotation.y += delta * 0.12;
    if (floatRef.current)
      floatRef.current.position.y = Math.sin(t * 0.55) * 0.2;

    // Fill the progress meter as each frame swings past the front, so nothing
    // has to be clicked for the bar to advance
    if (ringRef.current && count > 0) {
      const rot = ringRef.current.rotation.y;
      let best = 0;
      let bestDelta = Infinity;
      for (let i = 0; i < count; i++) {
        const world = (i / count) * Math.PI * 2 + rot;
        const wrapped = Math.abs(Math.atan2(Math.sin(world), Math.cos(world)));
        if (wrapped < bestDelta) {
          bestDelta = wrapped;
          best = i;
        }
      }
      if (best !== frontIndex.current) {
        frontIndex.current = best;
        const photo = photos[best];
        if (photo) markPhotoViewed(photo.id);
      }
    }
  });

  return (
    <group>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={radius + 1.6}
        maxDistance={radius + 16 * metrics.distance}
        target={[0, 0, 0]}
        minPolarAngle={0.6}
        maxPolarAngle={2.1}
      />

      {/* Pure black void so the photos pop */}
      <mesh>
        <sphereGeometry args={[120, 24, 16]} />
        <meshBasicMaterial color={BACKDROP} side={THREE.BackSide} />
      </mesh>

      {glow && (
        <sprite position={[0, 0, -radius * 2.6]} scale={[140, 100, 1]}>
          <spriteMaterial
            map={glow}
            color="#1b2a4d"
            transparent
            opacity={0.42}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      )}

      <group ref={floatRef}>
        <group ref={ringRef}>
          {photos.map((photo, index) => {
            const angle = (index / count) * Math.PI * 2;
            return (
              <PhotoPanel
                key={photo.id}
                photo={photo}
                index={index}
                position={[
                  Math.sin(angle) * radius,
                  0,
                  Math.cos(angle) * radius,
                ]}
                rotationY={angle}
                isViewed={viewedPhotos.has(photo.id)}
                onClick={() => openPhoto(photo)}
              />
            );
          })}

          {/* Neon rails top and bottom */}
          {[PANEL / 2 + 0.18, -PANEL / 2 - 0.18].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry
                args={[radius, 0.035, 8, Math.max(64, count * 10)]}
              />
              <meshStandardMaterial
                color="#6b7382"
                metalness={0.6}
                roughness={0.4}
              />
            </mesh>
          ))}
        </group>
      </group>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.05}
          color="#7f9ec4"
          transparent
          opacity={0.45}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Flat, even light so the photos read true against the black */}
      <ambientLight intensity={1.35} color="#ffffff" />
      <directionalLight position={[6, 8, 12]} intensity={0.9} color="#ffffff" />
      <directionalLight
        position={[-8, 3, -10]}
        intensity={0.4}
        color="#cfe0ff"
      />
    </group>
  );
}

// --- Single photo panel ---

interface PhotoPanelProps {
  photo: PhotoConfig;
  index: number;
  position: [number, number, number];
  rotationY: number;
  isViewed: boolean;
  onClick: () => void;
}

function PhotoPanel({
  photo,
  index,
  position,
  rotationY,
  isViewed,
  onClick,
}: PhotoPanelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [aspect, setAspect] = useState(1);
  const [failed, setFailed] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getPhotoTexture(photo.src)
      .then((tex) => {
        if (cancelled) return;
        setAspect(textureAspect(tex));
        setTexture(tex);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    // The cache owns the texture, so nothing is disposed here
    return () => {
      cancelled = true;
    };
  }, [photo.src]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const target = hovered ? 1.07 : 1;
    const current = groupRef.current.scale.x;
    groupRef.current.scale.setScalar(current + (target - current) * 0.15);
    groupRef.current.position.y = Math.sin(t * 0.9 + index * 1.1) * 0.07;
  });

  // Contain the image inside the bezel without stretching it
  const [imgW, imgH] = useMemo(() => {
    if (aspect >= 1) return [INNER, INNER / aspect];
    return [INNER * aspect, INNER];
  }, [aspect]);

  const accent = isViewed ? '#5ce08a' : hovered ? ACCENT_WARM : ACCENT;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group ref={groupRef}>
        {/* Outer bezel */}
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'auto';
          }}
        >
          <boxGeometry args={[PANEL, PANEL, PANEL_D]} />
          <meshStandardMaterial
            color={hovered ? BEZEL_LIT : BEZEL}
            metalness={0.45}
            roughness={0.45}
            flatShading
          />
        </mesh>

        {/* Thin lit border */}
        <mesh position={[0, 0, PANEL_D / 2 + 0.004]}>
          <planeGeometry args={[INNER + 0.1, INNER + 0.1]} />
          <meshBasicMaterial
            color={accent}
            transparent
            opacity={hovered ? 0.75 : 0.35}
          />
        </mesh>

        {/* Corner brackets, arcade HUD style */}
        {[
          [-1, 1],
          [1, 1],
          [-1, -1],
          [1, -1],
        ].map(([sx, sy]) => (
          <group
            key={`${sx}${sy}`}
            position={[
              (sx * PANEL) / 2 - sx * 0.2,
              (sy * PANEL) / 2 - sy * 0.2,
              PANEL_D / 2 + 0.01,
            ]}
          >
            <mesh>
              <planeGeometry args={[0.32, 0.055]} />
              <meshBasicMaterial color={accent} transparent opacity={0.8} />
            </mesh>
            <mesh>
              <planeGeometry args={[0.055, 0.32]} />
              <meshBasicMaterial color={accent} transparent opacity={0.8} />
            </mesh>
          </group>
        ))}

        {/* Black screen behind the photo */}
        <mesh position={[0, 0, PANEL_D / 2 + 0.006]}>
          <planeGeometry args={[INNER, INNER]} />
          <meshBasicMaterial color="#000000" />
        </mesh>

        {texture && (
          <mesh position={[0, 0, PANEL_D / 2 + 0.012]}>
            <planeGeometry args={[imgW, imgH]} />
            <meshBasicMaterial map={texture} toneMapped={false} />
          </mesh>
        )}

        {/* Loading / missing state, drawn as a pixel-ish bar */}
        {!texture && (
          <mesh position={[0, 0, PANEL_D / 2 + 0.012]}>
            <planeGeometry args={[INNER * 0.5, 0.16]} />
            <meshBasicMaterial color={failed ? '#5a3a3a' : '#243044'} />
          </mesh>
        )}

        {/* Solid back */}
        <mesh
          position={[0, 0, -PANEL_D / 2 - 0.002]}
          rotation={[0, Math.PI, 0]}
        >
          <planeGeometry args={[PANEL - 0.08, PANEL - 0.08]} />
          <meshStandardMaterial color="#0a0b12" roughness={0.95} />
        </mesh>

        {/* Viewed tick */}
        {isViewed && (
          <mesh
            position={[PANEL / 2 - 0.34, -PANEL / 2 + 0.34, PANEL_D / 2 + 0.02]}
          >
            <planeGeometry args={[0.2, 0.2]} />
            <meshBasicMaterial color="#5ce08a" />
          </mesh>
        )}
      </group>
    </group>
  );
}
