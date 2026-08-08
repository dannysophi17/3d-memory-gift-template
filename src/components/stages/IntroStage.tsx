'use client';

import { OrbitControls, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

import { getSoftGlowTexture } from '@/lib/softTexture';
import {
  getKraftTexture,
  getLiningTexture,
  getPaperTexture,
} from '@/lib/textures';
import { useSceneMetrics } from '@/lib/useResponsive';
import { useExperienceStore } from '@/store/useExperienceStore';
import { experienceConfig } from '@/config/experience.config';

const W = 4.4;
const H = 3.0;
const FLAP_DROP = 1.62;
const PAPER_W = W - 0.55;
const PAPER_H = H - 0.4;

const CARD = '#f2e0c6';
const CARD_HOVER = '#fbecd6';
const CARD_BACK = '#e2caa8';
const OPEN_DURATION = 2.1;

const CLOSED_TILT = new THREE.Euler(-0.13, 0.3, 0.04);

/** Ease in and out, no abrupt starts or stops. */
function easeInOut(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}
function easeOut(x: number) {
  return 1 - Math.pow(1 - x, 4);
}
function clamp01(x: number) {
  return Math.min(Math.max(x, 0), 1);
}

/** Fades a whole group by walking its materials. */
function setGroupOpacity(group: THREE.Object3D, opacity: number) {
  group.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];
    for (const material of materials) {
      const m = material as THREE.Material & {
        opacity: number;
        transparent: boolean;
      };
      m.transparent = true;
      m.opacity = opacity;
      m.depthWrite = opacity > 0.9;
    }
  });
}

export default function IntroStage() {
  const introPhase = useExperienceStore((s) => s.introPhase);
  const openLetter = useExperienceStore((s) => s.openLetter);
  const letterOpened = useExperienceStore((s) => s.letterOpened);
  const metrics = useSceneMetrics();

  const letterRef = useRef<THREE.Group>(null);
  const envelopeRef = useRef<THREE.Group>(null);
  const flapPivotRef = useRef<THREE.Group>(null);
  const paperRef = useRef<THREE.Group>(null);
  const sealRef = useRef<THREE.Group>(null);
  const progress = useRef(0);
  const hovered = useRef(false);
  const appear = useRef(0);

  const kraft = getKraftTexture();
  const paperTex = getPaperTexture();
  const lining = getLiningTexture();
  const glow = getSoftGlowTexture();

  const shapes = useMemo(() => {
    const halfW = W / 2;
    const halfH = H / 2;

    const sideLeft = new THREE.Shape();
    sideLeft.moveTo(-halfW, halfH);
    sideLeft.lineTo(-0.14, 0);
    sideLeft.lineTo(-halfW, -halfH);
    sideLeft.closePath();

    const sideRight = new THREE.Shape();
    sideRight.moveTo(halfW, halfH);
    sideRight.lineTo(0.14, 0);
    sideRight.lineTo(halfW, -halfH);
    sideRight.closePath();

    const bottom = new THREE.Shape();
    bottom.moveTo(-halfW, -halfH);
    bottom.lineTo(halfW, -halfH);
    bottom.lineTo(0, 0.2);
    bottom.closePath();

    const top = new THREE.Shape();
    top.moveTo(-halfW, 0);
    top.lineTo(halfW, 0);
    top.lineTo(0, -FLAP_DROP);
    top.closePath();

    return { sideLeft, sideRight, bottom, top };
  }, []);

  const extrude = useMemo(
    () => ({
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 1,
      curveSegments: 1,
    }),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    // Entrance: the letter eases in and settles
    if (appear.current < 1) {
      appear.current = Math.min(appear.current + delta / 1.2, 1);
    }
    const appearEased = easeOut(appear.current);

    if (letterRef.current) {
      const g = letterRef.current;
      const openness =
        introPhase === 'closed' ? 0 : Math.min(progress.current, 1);

      const tx = CLOSED_TILT.x * (1 - openness) + Math.sin(t * 0.5) * 0.02;
      const ty = CLOSED_TILT.y * (1 - openness) + Math.sin(t * 0.37) * 0.035;
      const tz = CLOSED_TILT.z * (1 - openness) + Math.sin(t * 0.63) * 0.012;

      g.rotation.x += (tx - g.rotation.x) * 0.045;
      g.rotation.y += (ty - g.rotation.y) * 0.045;
      g.rotation.z += (tz - g.rotation.z) * 0.045;

      const hoverLift = hovered.current && introPhase === 'closed' ? 0.1 : 0;
      g.position.y =
        Math.sin(t * 0.8) * 0.09 + hoverLift + (1 - appearEased) * -2.4;
      g.position.z = (1 - appearEased) * -4;
      g.scale.setScalar(metrics.scale * (0.9 + appearEased * 0.1));
    }

    if (introPhase === 'opening') {
      progress.current = Math.min(progress.current + delta / OPEN_DURATION, 1);
      const p = progress.current;

      // 1. The flap swings open
      if (flapPivotRef.current) {
        flapPivotRef.current.rotation.x =
          easeInOut(Math.min(p / 0.4, 1)) * Math.PI * 0.9;
      }

      // 2. The sheet stays invisible until it is already well in front of the
      //    envelope (z >= 1.1), so the flap and
      //    the paper never share a plane with it.
      if (paperRef.current) {
        const emerge = clamp01((p - 0.4) / 0.32);
        const settle = easeInOut(clamp01((p - 0.58) / 0.42));

        paperRef.current.visible = emerge > 0;
        setGroupOpacity(paperRef.current, easeOut(emerge));

        paperRef.current.position.y = easeOut(emerge) * 1.7 - settle * 1.35;
        paperRef.current.position.z =
          1.1 + easeOut(emerge) * 0.7 + settle * 0.45;
        paperRef.current.rotation.x = (1 - settle) * -0.14;
        paperRef.current.scale.setScalar(0.94 + settle * 0.12);
      }

      // 3. The envelope bows out: sinks, tilts back and fades away
      if (envelopeRef.current) {
        const exit = easeInOut(clamp01((p - 0.46) / 0.54));
        envelopeRef.current.position.y = -exit * 2.6;
        envelopeRef.current.position.z = -exit * 1.4;
        envelopeRef.current.rotation.x = exit * 0.5;
        setGroupOpacity(envelopeRef.current, 1 - exit);
        envelopeRef.current.visible = exit < 0.995;
      }

      if (p >= 1) letterOpened();
    }

    if (introPhase === 'open' && paperRef.current) {
      paperRef.current.rotation.z = Math.sin(t * 1.1) * 0.0035;
    }
  });

  const interactive = introPhase === 'closed';
  const pointerProps = interactive
    ? {
        onClick: (e: { stopPropagation: () => void }) => {
          e.stopPropagation();
          openLetter();
          document.body.style.cursor = 'auto';
        },
        onPointerOver: (e: { stopPropagation: () => void }) => {
          e.stopPropagation();
          hovered.current = true;
          document.body.style.cursor = 'pointer';
        },
        onPointerOut: () => {
          hovered.current = false;
          document.body.style.cursor = 'auto';
        },
      }
    : {};

  return (
    <group>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={4.5 * metrics.distance}
        maxDistance={14 * metrics.distance}
        target={[0, 0.3, 0]}
        minPolarAngle={0.55}
        maxPolarAngle={2.1}
      />

      {glow && (
        <sprite position={[0, 0, -14]} scale={[70, 50, 1]}>
          <spriteMaterial
            map={glow}
            color="#2c1c4d"
            transparent
            opacity={0.42}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      )}

      <group ref={letterRef} rotation={CLOSED_TILT} scale={metrics.scale}>
        {/* Sheet of paper */}
        {/*
          The sheet stays at a fixed depth *behind* the front flaps for the whole
          animation and only travels upwards. Pushing it forward made it clip
          through the envelope face.
        */}
        <group ref={paperRef} position={[0, 0, 1.1]} visible={false}>
          <mesh castShadow>
            <boxGeometry args={[PAPER_W, PAPER_H, 0.02]} />
            <meshStandardMaterial
              color="#fdf9ef"
              map={paperTex ?? undefined}
              roughness={0.55}
              metalness={0.02}
              transparent
            />
          </mesh>

          <Text
            position={[0, 0.78, 0.014]}
            fontSize={0.2 * metrics.text}
            color="#3d2210"
            anchorX="center"
            anchorY="middle"
            maxWidth={PAPER_W - 0.5}
            textAlign="center"
            fontWeight="bold"
          >
            {experienceConfig.intro.title}
          </Text>

          <Text
            position={[0, 0.02, 0.014]}
            fontSize={0.145 * metrics.text}
            color="#5a3520"
            anchorX="center"
            anchorY="middle"
            maxWidth={PAPER_W - 0.55}
            textAlign="center"
            lineHeight={1.55}
          >
            {experienceConfig.intro.message}
          </Text>

          <Text
            position={[0, -0.82, 0.014]}
            fontSize={0.14 * metrics.text}
            color="#8a5a30"
            anchorX="center"
            anchorY="middle"
          >
            {experienceConfig.intro.closingMessage}
          </Text>
        </group>

        <group ref={envelopeRef}>
          {/* Back panel */}
          <mesh receiveShadow>
            <boxGeometry args={[W, H, 0.07]} />
            <meshStandardMaterial
              color={CARD_BACK}
              map={kraft ?? undefined}
              roughness={0.6}
              metalness={0.04}
            />
          </mesh>

          {/* Side flaps */}
          {[shapes.sideLeft, shapes.sideRight].map((shape, i) => (
            <mesh key={i} position={[0, 0, 0.075]} {...pointerProps}>
              <extrudeGeometry args={[shape, extrude]} />
              <meshStandardMaterial
                color={CARD}
                map={kraft ?? undefined}
                roughness={0.55}
                metalness={0.05}
              />
            </mesh>
          ))}

          {/* Bottom flap */}
          <mesh position={[0, 0, 0.088]} {...pointerProps}>
            <extrudeGeometry args={[shapes.bottom, extrude]} />
            <meshStandardMaterial
              color={CARD}
              map={kraft ?? undefined}
              roughness={0.52}
              metalness={0.05}
            />
          </mesh>

          <Text
            position={[0, -0.95, 0.135]}
            fontSize={0.15 * metrics.text}
            color="#6b4423"
            anchorX="center"
            anchorY="middle"
          >
            {`${experienceConfig.intro.recipientLabel}: ${experienceConfig.recipient.displayName}`}
          </Text>

          {/* Top flap */}
          <group ref={flapPivotRef} position={[0, H / 2, 0.115]}>
            <mesh {...pointerProps} castShadow>
              <extrudeGeometry args={[shapes.top, extrude]} />
              <meshStandardMaterial
                color={CARD_HOVER}
                map={kraft ?? undefined}
                roughness={0.52}
                metalness={0.05}
                side={THREE.DoubleSide}
              />
            </mesh>

            <mesh position={[0, 0, -0.012]} scale={0.97}>
              <extrudeGeometry args={[shapes.top, extrude]} />
              <meshStandardMaterial
                color="#d8bb94"
                map={lining ?? undefined}
                roughness={0.7}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Wax seal */}
            <group ref={sealRef} position={[0, -FLAP_DROP + 0.12, 0.05]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} {...pointerProps}>
                <cylinderGeometry args={[0.27, 0.3, 0.08, 20]} />
                <meshStandardMaterial
                  color="#a52a2a"
                  metalness={0.2}
                  roughness={0.45}
                  emissive="#5e0f0f"
                  emissiveIntensity={0.25}
                />
              </mesh>
              <mesh position={[0, 0, 0.045]}>
                <circleGeometry args={[0.16, 5]} />
                <meshStandardMaterial color="#c9524a" roughness={0.5} />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      {/* Clean, brighter lighting so the paper looks crisp */}
      <ambientLight intensity={0.85} color="#fff6e8" />
      <directionalLight
        position={[3.5, 5.5, 6]}
        intensity={1.9}
        color="#fffaf0"
        castShadow
      />
      <directionalLight
        position={[-4, -1, 3]}
        intensity={0.45}
        color="#dfe6ff"
      />
    </group>
  );
}
