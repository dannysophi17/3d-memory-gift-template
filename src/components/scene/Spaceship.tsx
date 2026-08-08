'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';

// Lighter hull so the ship reads clearly against deep space
const HULL = '#b9c4d4';
const HULL_MID = '#8d9aae';
const HULL_DARK = '#5c6879';
const GLASS = '#7fd8ff';
const GOLD = '#f0c356';

// Engine fire
const FLAME_OUTER = '#ff4d18';
const FLAME_INNER = '#ffc23d';

interface SpaceshipProps {
  isFlying?: boolean;
  /** Full-power flames, used during the launch fly-in. */
  boosting?: boolean;
}

export default function Spaceship({
  isFlying = false,
  boosting = false,
}: SpaceshipProps) {
  const groupRef = useRef<THREE.Group>(null);
  const plumeOuter = useRef<THREE.Mesh[]>([]);
  const plumeInner = useRef<THREE.Mesh[]>([]);
  const engineLight = useRef<THREE.PointLight>(null);
  const boost = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.rotation.z = Math.sin(t * 0.7) * 0.045;
      groupRef.current.position.y = Math.sin(t * 1.05) * 0.06;
    }

    // Ease the extra launch thrust in and out locally
    const boostTarget = boosting ? 1 : 0;
    boost.current += (boostTarget - boost.current) * Math.min(1, delta * 1.8);
    const power = (isFlying ? 2.9 : 1) + boost.current * 2.4;
    const flicker = 1 + Math.sin(t * 22) * 0.1 + Math.sin(t * 37) * 0.05;

    plumeOuter.current.forEach((mesh, i) => {
      if (!mesh) return;
      const target = power * flicker;
      mesh.scale.z += (target - mesh.scale.z) * Math.min(1, delta * 8);
      mesh.position.z = 1.44 + mesh.scale.z * 0.5;
      const inner = plumeInner.current[i];
      if (inner) {
        inner.scale.z = mesh.scale.z * 0.62;
        inner.position.z = 1.42 + inner.scale.z * 0.5;
      }
    });

    if (engineLight.current) {
      engineLight.current.intensity = (1.6 + power * 0.9) * flicker;
    }
  });

  return (
    <group ref={groupRef}>
      {/*
        The hull is modelled with its nose towards -Z, but Object3D.lookAt aims
        the +Z axis at the target. Flipping the whole model here means lookAt
        points the nose forwards and leaves the engines trailing behind.
      */}
      <group rotation={[0, Math.PI, 0]}>
        {/* Hull */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.44, 2.5, 6]} />
          <meshStandardMaterial
            color={HULL}
            metalness={0.55}
            roughness={0.4}
            flatShading
          />
        </mesh>

        {/* Nose */}
        <mesh position={[0, 0, -1.72]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.26, 0.95, 6]} />
          <meshStandardMaterial
            color={HULL_MID}
            metalness={0.6}
            roughness={0.35}
            flatShading
          />
        </mesh>

        {/* Cockpit canopy */}
        <mesh position={[0, 0.2, -0.72]} rotation={[0.15, 0, 0]}>
          <sphereGeometry
            args={[0.3, 12, 9, 0, Math.PI * 2, 0, Math.PI / 1.7]}
          />
          <meshStandardMaterial
            color={GLASS}
            metalness={0.2}
            roughness={0.1}
            emissive={GLASS}
            emissiveIntensity={0.35}
            transparent
            opacity={0.8}
          />
        </mesh>

        {/* Wings */}
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh
              position={[side * 0.95, -0.04, 0.35]}
              rotation={[0, 0, side * -0.06]}
              castShadow
            >
              <boxGeometry args={[1.5, 0.08, 1.1]} />
              <meshStandardMaterial
                color={HULL_MID}
                metalness={0.5}
                roughness={0.45}
                flatShading
              />
            </mesh>
            {/* Warm accent stripe to match the engines */}
            <mesh position={[side * 0.95, 0.03, 0.28]}>
              <boxGeometry args={[1.42, 0.045, 0.1]} />
              <meshStandardMaterial
                color="#ff8a3d"
                emissive="#ff6a1f"
                emissiveIntensity={0.55}
                metalness={0.35}
                roughness={0.3}
              />
            </mesh>
            <mesh
              position={[side * 1.68, -0.02, 0.62]}
              rotation={[0, side * -0.4, 0]}
            >
              <boxGeometry args={[0.34, 0.1, 0.55]} />
              <meshStandardMaterial
                color={HULL_DARK}
                metalness={0.6}
                roughness={0.4}
              />
            </mesh>
          </group>
        ))}

        {/* Tail fin */}
        <mesh position={[0, 0.38, 0.92]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[0.07, 0.6, 0.7]} />
          <meshStandardMaterial
            color={HULL_MID}
            metalness={0.5}
            roughness={0.42}
          />
        </mesh>
        <mesh position={[0, 0.63, 0.82]}>
          <boxGeometry args={[0.08, 0.1, 0.22]} />
          <meshStandardMaterial
            color={GOLD}
            metalness={0.8}
            roughness={0.2}
            emissive={GOLD}
            emissiveIntensity={0.3}
          />
        </mesh>

        {/* Hull band */}
        <mesh position={[0, 0, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.35, 0.37, 0.07, 6]} />
          <meshStandardMaterial
            color={GOLD}
            metalness={0.75}
            roughness={0.25}
          />
        </mesh>

        {/* Engines with orange/red fire */}
        {[-0.19, 0.19].map((x, i) => (
          <group key={x}>
            <mesh position={[x, 0, 1.28]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.15, 0.19, 0.4, 6]} />
              <meshStandardMaterial
                color={HULL_DARK}
                metalness={0.7}
                roughness={0.35}
                emissive="#4a1405"
                emissiveIntensity={0.5}
              />
            </mesh>

            {/* Outer flame */}
            <mesh
              ref={(el) => {
                if (el) plumeOuter.current[i] = el;
              }}
              position={[x, 0, 1.95]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <coneGeometry args={[0.16, 1, 10, 1, true]} />
              <meshBasicMaterial
                color={FLAME_OUTER}
                transparent
                opacity={0.5}
                side={THREE.DoubleSide}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>

            {/* Inner hotter core */}
            <mesh
              ref={(el) => {
                if (el) plumeInner.current[i] = el;
              }}
              position={[x, 0, 1.8]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <coneGeometry args={[0.09, 1, 8, 1, true]} />
              <meshBasicMaterial
                color={FLAME_INNER}
                transparent
                opacity={0.75}
                side={THREE.DoubleSide}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          </group>
        ))}

        <pointLight
          ref={engineLight}
          position={[0, 0, 1.8]}
          color={FLAME_OUTER}
          intensity={2.2}
          distance={7}
        />
      </group>
    </group>
  );
}
