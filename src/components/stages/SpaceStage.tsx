'use client';

import { OrbitControls, Stars } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

import Spaceship from '@/components/scene/Spaceship';
import GiftObject from '@/components/scene/GiftObject';
import StarObject from '@/components/scene/StarObject';
import SunObject from '@/components/scene/SunObject';
import { bonusConfig } from '@/config/bonus.config';
import { spaceConfig } from '@/config/stages.config';
import { scatterPoints } from '@/lib/rng';
import { getSoftGlowTexture } from '@/lib/softTexture';
import { useSceneMetrics } from '@/lib/useResponsive';
import {
  isStarUnlocked,
  nextStarIndex,
  useExperienceStore,
} from '@/store/useExperienceStore';

const ORBIT_RADIUS = 4.8;
const ORBIT_TIME = 1.5;
const LAUNCH_TIME = 3;
const CAM_BACK = 12;
const CAM_UP = 4.2;
/** Seconds spent easing the camera back into its default framing. */
const REFRAME_TIME = 1.1;

type Leg = 'launch' | 'idle' | 'cruise' | 'orbit';

/** Smootherstep — zero velocity and acceleration at both ends. */
function smootherstep(x: number) {
  const t = Math.min(Math.max(x, 0), 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export default function SpaceStage() {
  const shipPosition = useExperienceStore((s) => s.shipPosition);
  const shipTarget = useExperienceStore((s) => s.shipTarget);
  const isFlying = useExperienceStore((s) => s.isFlying);
  const launchPending = useExperienceStore((s) => s.launchPending);
  const visitedStars = useExperienceStore((s) => s.visitedStars);
  const flyToStar = useExperienceStore((s) => s.flyToStar);
  const arriveAtStar = useExperienceStore((s) => s.arriveAtStar);
  const completeLaunch = useExperienceStore((s) => s.completeLaunch);
  const updateShipPosition = useExperienceStore((s) => s.updateShipPosition);
  const openEasterEgg = useExperienceStore((s) => s.openEasterEgg);

  const shipRef = useRef<THREE.Group>(null);
  const debrisRef = useRef<THREE.Points>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const leg = useRef<Leg>(launchPending ? 'launch' : 'idle');
  const legT = useRef(0);
  const orbitAngle = useRef(0);
  const reframe = useRef(launchPending ? 0 : REFRAME_TIME);

  const curve = useRef<THREE.CatmullRomCurve3 | null>(null);
  const launchStart = useRef(new THREE.Vector3(-14, -9, 34));
  const starCenter = useRef(new THREE.Vector3());
  const prevFlying = useRef(false);
  const scratch = useRef(new THREE.Vector3());
  const scratchB = useRef(new THREE.Vector3());
  const camWanted = useRef(new THREE.Vector3());
  const lookAt = useRef(new THREE.Vector3());
  const lookAhead = useRef(new THREE.Vector3());
  const aimHelper = useRef(new THREE.Object3D());
  const idleT = useRef(0);

  const { camera } = useThree();
  const metrics = useSceneMetrics();
  const glowTexture = getSoftGlowTexture();

  const camBack = CAM_BACK * metrics.distance;
  const camUp = CAM_UP * metrics.distance;

  const debrisPositions = useMemo(
    () => scatterPoints(70, [170, 70, 170], 20240614),
    [],
  );

  /**
   * Turns the ship towards a point by interpolating its quaternion, so changes
   * of heading are always gradual instead of snapping to a new orientation.
   */
  const aimShip = (
    ship: THREE.Object3D,
    target: THREE.Vector3,
    bank: number,
    delta: number,
    responsiveness: number,
  ) => {
    const helper = aimHelper.current;
    helper.position.copy(ship.position);
    helper.up.set(0, 1, 0);
    helper.lookAt(target);
    if (bank !== 0) helper.rotateZ(bank);
    ship.quaternion.slerp(
      helper.quaternion,
      1 - Math.exp(-responsiveness * delta),
    );
  };

  useFrame((_, delta) => {
    const ship = shipRef.current;
    if (!ship) return;

    // --- Leg transitions (never during render) ---
    if (isFlying && !prevFlying.current && shipTarget) {
      starCenter.current.set(...shipTarget);

      const from = new THREE.Vector3(...shipPosition);
      scratch.current.copy(from).sub(starCenter.current);
      if (scratch.current.lengthSq() < 0.01) scratch.current.set(0, 0, 1);
      scratch.current.normalize();
      const approach = starCenter.current
        .clone()
        .addScaledVector(scratch.current, ORBIT_RADIUS);

      // Bow the path sideways so the trip arcs instead of running dead straight
      const mid = from.clone().lerp(approach, 0.5);
      const side = new THREE.Vector3()
        .subVectors(approach, from)
        .cross(new THREE.Vector3(0, 1, 0))
        .normalize()
        .multiplyScalar(from.distanceTo(approach) * 0.16);
      mid
        .add(side)
        .add(new THREE.Vector3(0, from.distanceTo(approach) * 0.1, 0));

      curve.current = new THREE.CatmullRomCurve3(
        [from, mid, approach],
        false,
        'catmullrom',
        0.5,
      );
      orbitAngle.current = Math.atan2(scratch.current.x, scratch.current.z);
      legT.current = 0;
      leg.current = 'cruise';
      reframe.current = 0;
    }
    if (!isFlying && (leg.current === 'cruise' || leg.current === 'orbit')) {
      leg.current = 'idle';
      reframe.current = REFRAME_TIME;
    }
    prevFlying.current = isFlying;

    // --- Movement ---
    if (leg.current === 'launch') {
      legT.current += delta;
      const p = smootherstep(legT.current / LAUNCH_TIME);

      scratch.current.set(...shipPosition);
      ship.position.lerpVectors(launchStart.current, scratch.current, p);

      // Aim along the direction of travel, easing the bank out of the entry
      scratchB.current
        .copy(scratch.current)
        .sub(launchStart.current)
        .normalize();
      lookAhead.current.copy(ship.position).add(scratchB.current);
      aimShip(ship, lookAhead.current, (1 - p) * 0.45, delta, 5);

      if (legT.current >= LAUNCH_TIME) {
        leg.current = 'idle';
        reframe.current = REFRAME_TIME;
        completeLaunch();
      }
    } else if (leg.current === 'cruise' && curve.current) {
      legT.current += delta / spaceConfig.flyDuration;
      const p = Math.min(legT.current, 1);
      const eased = smootherstep(p);

      curve.current.getPointAt(eased, scratch.current);
      ship.position.copy(scratch.current);

      // Aim along the tangent for a natural arc
      curve.current.getTangentAt(Math.min(eased + 0.02, 1), scratchB.current);
      lookAhead.current.copy(scratch.current).add(scratchB.current);
      aimShip(ship, lookAhead.current, -Math.sin(p * Math.PI) * 0.3, delta, 4);

      updateShipPosition([ship.position.x, ship.position.y, ship.position.z]);

      if (p >= 1) {
        leg.current = 'orbit';
        legT.current = 0;
      }
    } else if (leg.current === 'orbit') {
      legT.current += delta;
      // Ease into the circular motion, then ease out again
      const spin =
        0.95 * Math.sin(Math.min(legT.current / ORBIT_TIME, 1) * Math.PI) +
        0.25;
      orbitAngle.current += delta * spin;

      const a = orbitAngle.current;
      ship.position.set(
        starCenter.current.x + Math.sin(a) * ORBIT_RADIUS,
        starCenter.current.y + Math.sin(legT.current * 1.2) * 0.45,
        starCenter.current.z + Math.cos(a) * ORBIT_RADIUS,
      );

      scratch.current.set(
        starCenter.current.x + Math.sin(a + 0.3) * ORBIT_RADIUS,
        ship.position.y,
        starCenter.current.z + Math.cos(a + 0.3) * ORBIT_RADIUS,
      );
      aimShip(ship, scratch.current, -0.35, delta, 4);

      updateShipPosition([ship.position.x, ship.position.y, ship.position.z]);

      if (legT.current >= ORBIT_TIME) {
        leg.current = 'idle';
        reframe.current = REFRAME_TIME;
        arriveAtStar();
      }
    } else {
      // Idle: never fully still — the ship keeps a slow patrol drift so the
      // scene always feels alive, like a game holding pattern.
      idleT.current += delta;
      const it = idleT.current;

      // Just a soft hover in place — no wandering, no spinning
      ship.position.set(
        shipPosition[0],
        shipPosition[1] + Math.sin(it * 0.8) * 0.22,
        shipPosition[2],
      );

      // Hold a steady heading towards the next star
      const nextIdle =
        spaceConfig.stars[nextStarIndex(useExperienceStore.getState())];
      if (nextIdle) {
        lookAhead.current.set(...nextIdle.position);
      } else {
        lookAhead.current
          .copy(ship.position)
          .add(scratchB.current.set(0, 0, -1));
      }
      aimShip(ship, lookAhead.current, Math.sin(it * 0.5) * 0.05, delta, 1.6);
    }

    // --- Camera ---
    const controls = controlsRef.current;
    const cinematic = leg.current !== 'idle' || reframe.current > 0;

    if (controls) controls.enabled = !cinematic;

    if (leg.current === 'launch') {
      // Hold a wide shot so the ship is seen sweeping in
      camWanted.current.set(0, 3.5, camBack + 4);
      camera.position.lerp(camWanted.current, 0.05);
      lookAt.current.lerp(ship.position, 0.1);
      camera.lookAt(lookAt.current);
    } else if (leg.current === 'orbit') {
      camWanted.current
        .copy(starCenter.current)
        .add(
          scratchB.current.set(
            0,
            ORBIT_RADIUS * 0.85,
            ORBIT_RADIUS * 2.9 * metrics.distance,
          ),
        );
      camera.position.lerp(camWanted.current, 0.035);
      lookAt.current.lerp(starCenter.current, 0.06);
      camera.lookAt(lookAt.current);
    } else if (leg.current === 'cruise') {
      scratch.current.copy(starCenter.current).sub(ship.position);
      if (scratch.current.lengthSq() < 0.01) scratch.current.set(0, 0, -1);
      scratch.current.normalize();
      camWanted.current
        .copy(ship.position)
        .addScaledVector(scratch.current, -camBack)
        .add(scratchB.current.set(0, camUp, 0));
      camera.position.lerp(camWanted.current, 0.035);
      lookAt.current.lerp(ship.position, 0.08);
      camera.lookAt(lookAt.current);
    } else if (reframe.current > 0) {
      // Ease back to the default framing, then hand control to the player
      reframe.current -= delta;

      // Sit behind the ship, facing whichever star comes next
      const next =
        spaceConfig.stars[nextStarIndex(useExperienceStore.getState())];
      scratch.current.set(0, 0, 1);
      if (next) {
        scratchB.current.set(...next.position).sub(ship.position);
        if (scratchB.current.lengthSq() > 0.01) {
          scratch.current.copy(scratchB.current).normalize().negate();
        }
      }
      camWanted.current
        .copy(ship.position)
        .addScaledVector(scratch.current, camBack)
        .add(scratchB.current.set(0, camUp, 0));

      camera.position.lerp(camWanted.current, 0.06);
      lookAt.current.lerp(ship.position, 0.1);
      camera.lookAt(lookAt.current);

      if (reframe.current <= 0 && controls) {
        controls.target.copy(ship.position);
        controls.update();
      }
    } else if (controls) {
      // Free look: orbit stays locked on the ship so it is always centred
      controls.target.lerp(ship.position, 0.25);
      controls.update();
    }

    if (debrisRef.current) {
      debrisRef.current.rotation.y += delta * 0.004;
    }
  });

  const state = useExperienceStore.getState();
  const nextIndex = nextStarIndex(state);

  return (
    <group>
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.75}
        zoomSpeed={0.8}
        minDistance={5}
        maxDistance={38}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI - 0.25}
      />

      <Stars
        radius={140}
        depth={90}
        count={4200}
        factor={4}
        saturation={0.12}
        fade
        speed={0.5}
      />

      {glowTexture && (
        <>
          <sprite position={[-55, 18, -95]} scale={[95, 70, 1]}>
            <spriteMaterial
              map={glowTexture}
              color="#3d1c63"
              transparent
              opacity={0.24}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
          <sprite position={[50, -22, -110]} scale={[105, 75, 1]}>
            <spriteMaterial
              map={glowTexture}
              color="#12314f"
              transparent
              opacity={0.22}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        </>
      )}

      <SunObject
        position={[70, 34, -120]}
        onClick={bonusConfig.enabled ? openEasterEgg : undefined}
      />

      <points ref={debrisRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[debrisPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.16}
          color="#59667e"
          transparent
          opacity={0.35}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      <group ref={shipRef} position={shipPosition}>
        <Spaceship isFlying={isFlying} boosting={launchPending} />
      </group>

      {spaceConfig.stars.map((star, index) =>
        star.isGift ? (
          <GiftObject
            key={star.id}
            position={star.position}
            label={star.label.toUpperCase()}
            isLocked={!isStarUnlocked(state, index)}
            isNext={index === nextIndex}
            onClick={() => flyToStar(index)}
          />
        ) : (
          <StarObject
            key={star.id}
            index={index}
            position={star.position}
            label={star.label}
            isVisited={visitedStars.has(star.id)}
            isLocked={!isStarUnlocked(state, index)}
            isNext={index === nextIndex}
            onClick={() => flyToStar(index)}
          />
        ),
      )}

      {/* Brighter key light so the ship is not lost in shadow */}
      <ambientLight intensity={0.6} color="#3c4a6b" />
      <directionalLight
        position={[12, 14, 8]}
        intensity={1.35}
        color="#e8efff"
      />
      <directionalLight
        position={[-10, -4, -6]}
        intensity={0.4}
        color="#9a8ce0"
      />
      <hemisphereLight args={['#8fa6d8', '#241c3a', 0.5]} />
    </group>
  );
}
