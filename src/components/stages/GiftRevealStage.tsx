'use client';

import { OrbitControls, Sparkles, Stars } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

import GiftModel from '@/components/scene/GiftModel';
import { getSoftGlowTexture } from '@/lib/softTexture';
import { useSceneMetrics } from '@/lib/useResponsive';
import { useExperienceStore } from '@/store/useExperienceStore';

import ConfettiEffect from './ConfettiEffect';

type Phase = 'drop' | 'open' | 'rise' | 'guess' | 'revealed';

const BOX_Y = -1.9;
const GIFT_Y = 1.35;

const BOX = '#6d2fa8';
const BOX_LID = '#8341c9';
const RIBBON = '#ffcf4d';

function easeOutBack(x: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}
function easeOutCubic(x: number) {
  return 1 - Math.pow(1 - x, 3);
}
function easeInOut(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export default function GiftRevealStage() {
  const isRevealed = useExperienceStore((s) => s.isRevealed);
  const setGiftPhase = useExperienceStore((s) => s.setGiftPhase);

  const { camera } = useThree();
  const metrics = useSceneMetrics();
  const glow = getSoftGlowTexture();

  const [phase, setPhase] = useState<Phase>('drop');
  const t = useRef(0);

  const boxRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const giftRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const shakeRef = useRef<THREE.Group>(null);
  const shake = useRef(0);

  useEffect(() => {
    camera.position.set(0, 2.3, 12 * metrics.distance);
    camera.lookAt(0, 1.5, 0);
  }, [camera, metrics.distance]);

  // Let the DOM overlay know which stage of the ceremony we are in
  useEffect(() => {
    setGiftPhase(
      phase === 'guess' ? 'guess' : phase === 'revealed' ? 'revealed' : 'intro',
    );
  }, [phase, setGiftPhase]);

  useFrame((state, delta) => {
    t.current += delta;
    const time = state.clock.elapsedTime;

    // Impact shake
    if (shakeRef.current) {
      if (shake.current > 0.001) {
        shake.current *= 0.9;
        shakeRef.current.position.x = Math.sin(time * 90) * shake.current;
        shakeRef.current.position.y = Math.sin(time * 121) * shake.current;
      } else if (shakeRef.current.position.x !== 0) {
        shakeRef.current.position.set(0, 0, 0);
      }
    }

    // The box always breathes so nothing looks frozen
    if (boxRef.current && phase !== 'drop') {
      boxRef.current.position.y = BOX_Y + Math.sin(time * 1.1) * 0.09;
      boxRef.current.rotation.y = Math.sin(time * 0.35) * 0.12;
    }

    // The mystery gift floats gently during the reveal ceremony.
    if (giftRef.current && (phase === 'guess' || phase === 'revealed')) {
      giftRef.current.position.y = GIFT_Y + Math.sin(time * 0.85) * 0.16;
      giftRef.current.rotation.z = Math.sin(time * 0.5) * 0.05;
    }

    // Light shaft pulses
    if (beamRef.current) {
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      const base =
        phase === 'guess' ? 0.05 : phase === 'revealed' ? 0.1 : 0.025;
      mat.opacity = base + Math.sin(time * 2.2) * 0.012;
    }

    switch (phase) {
      case 'drop': {
        const p = Math.min(t.current / 1.1, 1);
        if (boxRef.current) {
          boxRef.current.scale.setScalar(easeOutBack(p));
          boxRef.current.position.y = BOX_Y + (1 - easeOutCubic(p)) * 6;
        }
        if (p >= 1) {
          setPhase('open');
          t.current = 0;
          shake.current = 0.14;
        }
        break;
      }
      case 'open': {
        const p = Math.min(t.current / 1.3, 1);
        const e = easeInOut(p);
        if (lidRef.current) {
          lidRef.current.position.y = 1.05 + e * 5.6;
          lidRef.current.rotation.z = e * 0.85;
          lidRef.current.rotation.x = e * 0.4;
        }
        if (p >= 1) {
          setPhase('rise');
          t.current = 0;
        }
        break;
      }
      case 'rise': {
        const p = Math.min(t.current / 1.2, 1);
        const e = easeOutCubic(p);
        if (giftRef.current) {
          giftRef.current.position.y = BOX_Y + 0.6 + e * (GIFT_Y - BOX_Y - 0.6);
          giftRef.current.scale.setScalar(0.4 + e * 0.6);
        }
        if (p >= 1) {
          setPhase('guess');
          t.current = 0;
        }
        break;
      }
      default:
        break;
    }

    if (isRevealed && phase === 'guess') {
      setPhase('revealed');
      shake.current = 0.2;
    }
  });

  return (
    <group ref={shakeRef}>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        target={[0, 1.5, 0]}
        minDistance={7}
        maxDistance={22}
        minPolarAngle={0.5}
        maxPolarAngle={2.05}
      />

      {/* Space stays visible behind the ceremony */}
      <Stars
        radius={130}
        depth={80}
        count={3600}
        factor={4}
        saturation={0.1}
        fade
        speed={0.4}
      />

      {glow && (
        <>
          <sprite position={[0, 1, -26]} scale={[70, 55, 1]}>
            <spriteMaterial
              map={glow}
              color="#3a1f6b"
              transparent
              opacity={0.45}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
          <sprite position={[0, GIFT_Y + 0.5, -3]} scale={[11, 11, 1]}>
            <spriteMaterial
              map={glow}
              color={isRevealed ? '#fff3d0' : '#7a5cc4'}
              transparent
              opacity={isRevealed ? 0.4 : 0.16}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        </>
      )}

      {/* Shaft of light coming out of the box */}
      <mesh ref={beamRef} position={[0, BOX_Y + 3.9, 0]}>
        <cylinderGeometry args={[2.5, 1.1, 6.6, 24, 1, true]} />
        <meshBasicMaterial
          color={isRevealed ? '#ffe9b0' : '#b98cff'}
          transparent
          opacity={0.03}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Gift box */}
      <group ref={boxRef} position={[0, BOX_Y, 0]} scale={0}>
        <mesh castShadow>
          <boxGeometry args={[2.4, 1.9, 2.4]} />
          <meshStandardMaterial
            color={BOX}
            metalness={0.25}
            roughness={0.45}
            flatShading
          />
        </mesh>

        {/* Ribbon cross */}
        <mesh position={[0, 0, 1.21]}>
          <boxGeometry args={[0.34, 1.92, 0.04]} />
          <meshStandardMaterial
            color={RIBBON}
            metalness={0.5}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[1.21, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.34, 1.92, 0.04]} />
          <meshStandardMaterial
            color={RIBBON}
            metalness={0.5}
            roughness={0.3}
          />
        </mesh>

        {/* Lid lifts away */}
        <group ref={lidRef} position={[0, 1.05, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.62, 0.32, 2.62]} />
            <meshStandardMaterial
              color={BOX_LID}
              metalness={0.25}
              roughness={0.4}
              flatShading
            />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <torusGeometry args={[0.42, 0.12, 8, 20]} />
            <meshStandardMaterial
              color={RIBBON}
              metalness={0.6}
              roughness={0.25}
              flatShading
            />
          </mesh>
        </group>
      </group>

      {/* Final gift */}
      {(phase === 'rise' || phase === 'guess' || phase === 'revealed') && (
        <group ref={giftRef} position={[0, BOX_Y + 0.6, 0]} scale={0.4}>
          <GiftModel isRevealed={isRevealed} />
        </group>
      )}

      {isRevealed && (
        <Sparkles
          count={90}
          scale={12}
          size={2.6}
          speed={0.9}
          color="#ffd75e"
          opacity={0.7}
        />
      )}

      <ConfettiEffect active={isRevealed} />

      {/* Lighting: dim while hidden, bright and warm on reveal */}
      <ambientLight
        intensity={isRevealed ? 0.85 : 0.32}
        color={isRevealed ? '#fff4e0' : '#3a2f5c'}
      />
      <directionalLight
        position={[4, 6, 8]}
        intensity={isRevealed ? 2.6 : 0.75}
        color={isRevealed ? '#ffffff' : '#b9a6ff'}
      />
      <directionalLight
        position={[-5, 2, 4]}
        intensity={isRevealed ? 1.3 : 0.3}
        color={isRevealed ? '#e8f0ff' : '#7a5cc4'}
      />
      <pointLight
        position={[0, GIFT_Y, 3]}
        intensity={isRevealed ? 3 : 0.6}
        color={isRevealed ? '#fff6e0' : '#a87cff'}
        distance={14}
      />
      <spotLight
        position={[0, 9, 2]}
        angle={0.45}
        penumbra={0.9}
        intensity={isRevealed ? 3.5 : 1.2}
        color={isRevealed ? '#fff4dc' : '#c9a6ff'}
        distance={26}
      />
    </group>
  );
}
