"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore } from "@/store/gameStore";

const PARTICLE_COUNT = 64;
const FX_DURATION = 2.2;

export function MissionEffects3D() {
  const activeMissionFx = useGameStore((s) => s.activeMissionFx);

  const ringRef = useRef<THREE.Mesh>(null);
  const pillarRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);

  const elapsedRef = useRef(FX_DURATION + 1);
  const originRef = useRef(new THREE.Vector3(0, 0, 20));
  const colorRef = useRef(new THREE.Color("#ffd369"));
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particleSeeds = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, i) => {
        const angle = (i / PARTICLE_COUNT) * Math.PI * 2 + (i % 3) * 0.25;
        const speed = 2.4 + (i % 7) * 0.75;
        const upSpeed = 2.2 + (i % 5) * 0.9;
        return { angle, speed, upSpeed, phase: i * 0.7 };
      }),
    []
  );

  useEffect(() => {
    if (!activeMissionFx) return;
    const [px, py, pz] = useGameStore.getState().playerPosition;
    originRef.current.set(px, py, pz);
    colorRef.current.set(activeMissionFx.accentColor || "#ffd369");
    elapsedRef.current = 0;
  }, [activeMissionFx]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (elapsedRef.current > FX_DURATION) {
      if (ringRef.current) ringRef.current.visible = false;
      if (pillarRef.current) pillarRef.current.visible = false;
      if (particlesRef.current) particlesRef.current.visible = false;
      return;
    }

    elapsedRef.current += dt;
    const t = Math.min(1, elapsedRef.current / FX_DURATION);
    const easeOut = 1 - Math.pow(1 - t, 3);
    const fade = Math.max(0, 1 - t);
    const o = originRef.current;

    // 1. Expanding Ground Shockwave Ring
    if (ringRef.current) {
      ringRef.current.visible = true;
      ringRef.current.position.set(o.x, o.y + 0.12, o.z);
      const scale = 0.6 + easeOut * 11.5;
      ringRef.current.scale.set(scale, scale, 1);
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.color.copy(colorRef.current);
      mat.opacity = fade * 0.85;
    }

    // 2. Rising Celestial Light Pillar
    if (pillarRef.current) {
      pillarRef.current.visible = true;
      pillarRef.current.position.set(o.x, o.y + 6.0, o.z);
      const radiusScale = 1.6 * (1 - t * 0.55);
      pillarRef.current.scale.set(radiusScale, 1 + easeOut * 0.8, radiusScale);
      const mat = pillarRef.current.material as THREE.MeshBasicMaterial;
      mat.color.copy(colorRef.current);
      mat.opacity = Math.sin(t * Math.PI) * 0.52;
    }

    // 3. Swirling 3D Spark / Petal / Ember Burst
    if (particlesRef.current) {
      particlesRef.current.visible = true;
      const mat = particlesRef.current.material as THREE.MeshBasicMaterial;
      mat.color.copy(colorRef.current);
      mat.opacity = fade * 0.92;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const s = particleSeeds[i];
        const swirl = s.angle + t * 3.4;
        const r = easeOut * s.speed * 1.4;
        const y = o.y + 0.5 + easeOut * s.upSpeed * 1.65;
        dummy.position.set(
          o.x + Math.cos(swirl) * r,
          y,
          o.z + Math.sin(swirl) * r
        );
        dummy.rotation.set(t * 6 + s.phase, t * 4, s.phase);
        const pScale = (0.14 + (i % 3) * 0.04) * fade;
        dummy.scale.setScalar(Math.max(0.001, pScale));
        dummy.updateMatrix();
        particlesRef.current.setMatrixAt(i, dummy.matrix);
      }
      particlesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.78, 1.0, 36]} />
        <meshBasicMaterial
          color="#ffd369"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={pillarRef} visible={false}>
        <cylinderGeometry args={[0.35, 1.15, 12.0, 20, 1, true]} />
        <meshBasicMaterial
          color="#ffd369"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <instancedMesh
        ref={particlesRef}
        args={[undefined, undefined, PARTICLE_COUNT]}
        visible={false}
      >
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ffd369" transparent opacity={0} />
      </instancedMesh>
    </group>
  );
}
