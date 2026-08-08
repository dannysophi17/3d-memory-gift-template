'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const PARTICLE_COUNT = 250;
const BURST_SPEED = 6;
const GRAVITY = -3;
const LIFETIME = 5; // seconds before all particles gone

// Cosmic palette colors
const COLORS = [
  new THREE.Color('#FFD700'), // gold
  new THREE.Color('#a855f7'), // purple
  new THREE.Color('#00e5ff'), // cyan
  new THREE.Color('#ffffff'), // white
  new THREE.Color('#f472b6'), // pink
  new THREE.Color('#3b82f6'), // blue
];

// Module-level storage for mutable simulation data, keyed by geometry instance.
// This avoids React ref/state purity rules while allowing frame-by-frame mutation.
const simulationStore = new WeakMap<
  THREE.BufferGeometry,
  { velocities: Float32Array; baseSizes: Float32Array }
>();

/**
 * Generate initial particle geometry and register mutable simulation data.
 */
function createConfettiGeometry(): THREE.BufferGeometry {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const velocities = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const sizes = new Float32Array(PARTICLE_COUNT);
  const baseSizes = new Float32Array(PARTICLE_COUNT);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;

    positions[i3] = 0;
    positions[i3 + 1] = 0;
    positions[i3 + 2] = 0;

    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI - Math.PI / 2;
    const speed = BURST_SPEED * (0.4 + Math.random() * 0.6);

    velocities[i3] = Math.cos(theta) * Math.cos(phi) * speed;
    velocities[i3 + 1] = Math.sin(phi) * speed * 0.8 + 2;
    velocities[i3 + 2] = Math.sin(theta) * Math.cos(phi) * speed;

    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    colors[i3] = color.r;
    colors[i3 + 1] = color.g;
    colors[i3 + 2] = color.b;

    const size = 0.05 + Math.random() * 0.1;
    sizes[i] = size;
    baseSizes[i] = size;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  // Store mutable simulation arrays keyed by this geometry instance
  simulationStore.set(geometry, { velocities, baseSizes });

  return geometry;
}

interface ConfettiEffectProps {
  active: boolean;
}

/**
 * Confetti particle system that bursts outward from center and falls with gravity.
 * Uses THREE.Points with imperatively-created BufferGeometry for performance.
 */
export default function ConfettiEffect({ active }: ConfettiEffectProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const elapsedRef = useRef(0);
  const hasStartedRef = useRef(false);

  // Create geometry once per instance; simulation data lives in module-level WeakMap
  const [geometry] = useState(createConfettiGeometry);

  // Clean up geometry on unmount
  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;

    const sim = simulationStore.get(geometry);
    if (!sim) return;

    const { velocities, baseSizes } = sim;
    const geo = pointsRef.current.geometry;
    const posAttr = geo.getAttribute('position');
    const sizeAttr = geo.getAttribute('size');
    if (!posAttr || !sizeAttr) return;

    const posArr = posAttr.array as Float32Array;
    const sizeArr = sizeAttr.array as Float32Array;

    if (!active) {
      if (hasStartedRef.current) {
        hasStartedRef.current = false;
        elapsedRef.current = 0;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const i3 = i * 3;
          posArr[i3] = 0;
          posArr[i3 + 1] = 0;
          posArr[i3 + 2] = 0;
          sizeArr[i] = 0;
        }
        posAttr.needsUpdate = true;
        sizeAttr.needsUpdate = true;
      }
      return;
    }

    hasStartedRef.current = true;
    elapsedRef.current += delta;
    const elapsed = elapsedRef.current;

    if (elapsed > LIFETIME) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        sizeArr[i] = 0;
      }
      sizeAttr.needsUpdate = true;
      return;
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      posArr[i3] += velocities[i3] * delta;
      posArr[i3 + 1] += velocities[i3 + 1] * delta;
      posArr[i3 + 2] += velocities[i3 + 2] * delta;

      // Gravity
      velocities[i3 + 1] += GRAVITY * delta;

      // Drag
      velocities[i3] *= 0.995;
      velocities[i3 + 2] *= 0.995;

      // Fade out near end of lifetime
      const fadeStart = LIFETIME * 0.6;
      if (elapsed > fadeStart) {
        const fadeProgress = (elapsed - fadeStart) / (LIFETIME - fadeStart);
        sizeArr[i] = baseSizes[i] * (1 - fadeProgress);
      } else {
        sizeArr[i] = baseSizes[i];
      }
    }

    posAttr.needsUpdate = true;
    sizeAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} position={[0, 1.5, 0]} geometry={geometry}>
      <pointsMaterial
        size={0.08}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
