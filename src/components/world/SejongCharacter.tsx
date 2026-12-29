"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getHeroChapter } from "@/data/chapters";
import { soundEngine } from "@/lib/audio/soundEngine";
import { getWorldTextures } from "@/lib/textures/worldTextures";
import {
  ensureSafePlayerPosition,
  resolvePlayerMovement,
} from "@/lib/world/collisions";
import { useGameStore } from "@/store/gameStore";
import { OptionalGlbModel } from "./OptionalGlbModel";
import { RealisticJoseonCharacter } from "./RealisticJoseonCharacter";

function ProceduralHeroMesh({
  isMovingRef,
  speedRatioRef,
}: {
  isMovingRef: React.MutableRefObject<boolean>;
  speedRatioRef: React.MutableRefObject<number>;
}) {
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const chapter = getHeroChapter(selectedHeroId);
  const worldTex = useMemo(() => getWorldTextures(), []);

  return (
    <group>
      {/* Soft radial ambient-occlusion contact shadow grounding the hero */}
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.35, 1.35]} />
        <meshBasicMaterial
          map={worldTex.contactShadow}
          transparent
          opacity={0.78}
          depthWrite={false}
        />
      </mesh>
      {/* Subtle ground presence ring under active hero */}
      <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.52, 28]} />
        <meshBasicMaterial color="#e0b861" transparent opacity={0.32} depthWrite={false} />
      </mesh>
      <RealisticJoseonCharacter
        archetype={chapter.heroArchetype}
        isMovingRef={isMovingRef}
        speedRatioRef={speedRatioRef}
        isPlayer
        idlePose={
          selectedHeroId === "yisunsin" || selectedHeroId === "gwanggaeto"
            ? "commander"
            : "royal"
        }
      />
    </group>
  );
}

interface DustPuff {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  life: number;
  size: number;
}

const BIOME_PUFF_COLOR: Record<string, string> = {
  sejong: "#d9c6a3",
  yisunsin: "#a9e1f6",
  jeongjo: "#df9e6c",
  gwanggaeto: "#f2f8ff",
  yugwansun: "#f9c4d6",
};

function FootstepParticles({
  spawnQueueRef,
}: {
  spawnQueueRef: React.MutableRefObject<
    Array<{ x: number; y: number; z: number; sprinting: boolean }>
  >;
}) {
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const meshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const poolRef = useRef<DustPuff[]>(
    Array.from({ length: 24 }, () => ({
      active: false,
      pos: new THREE.Vector3(0, -100, 0),
      vel: new THREE.Vector3(),
      age: 0,
      life: 0.6,
      size: 0.14,
    }))
  );
  const cursorRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const queue = spawnQueueRef.current;
    while (queue.length > 0) {
      const ev = queue.shift();
      if (!ev) break;
      const count = ev.sprinting ? 3 : 2;
      for (let c = 0; c < count; c++) {
        const p = poolRef.current[cursorRef.current % poolRef.current.length];
        cursorRef.current += 1;
        const ang = Math.random() * Math.PI * 2;
        const spd = (ev.sprinting ? 1.2 : 0.7) * (0.5 + Math.random() * 0.7);
        p.active = true;
        p.age = 0;
        p.life = ev.sprinting ? 0.55 : 0.48;
        p.size = ev.sprinting ? 0.18 : 0.12;
        p.pos.set(
          ev.x + (Math.random() - 0.5) * 0.3,
          ev.y + 0.08,
          ev.z + (Math.random() - 0.5) * 0.3
        );
        p.vel.set(Math.cos(ang) * spd, 0.7 + Math.random() * 0.7, Math.sin(ang) * spd);
      }
    }

    for (let i = 0; i < poolRef.current.length; i++) {
      const p = poolRef.current[i];
      const mesh = meshRefs.current[i];
      if (!mesh) continue;
      if (!p.active) {
        mesh.visible = false;
        continue;
      }
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        mesh.visible = false;
        continue;
      }
      p.pos.addScaledVector(p.vel, dt);
      p.vel.y -= 1.2 * dt;
      const t = p.age / p.life;
      const s = p.size * (0.6 + t * 1.1) * (1 - t * 0.85);
      mesh.visible = true;
      mesh.position.copy(p.pos);
      mesh.scale.setScalar(Math.max(0.01, s));
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - t) * 0.65;
    }
  });

  const color = BIOME_PUFF_COLOR[selectedHeroId] ?? "#d9c6a3";

  return (
    <group>
      {Array.from({ length: 24 }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          visible={false}
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color={color} transparent opacity={0.5} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

export function SejongController() {
  const { camera, gl } = useThree();

  const groupRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(0, 0, 20));
  const rotYRef = useRef(Math.PI);
  const isMovingRef = useRef(false);
  const speedRatioRef = useRef(0);

  // Camera spherical orbit state (yaw = 0 looks from +Z toward -Z Geunjeongjeon)
  const camYawRef = useRef(0);
  const camPitchRef = useRef(0.28);
  const camDistanceRef = useRef(6.8);
  const isDraggingRef = useRef(false);
  const pointerLastRef = useRef({ x: 0, y: 0 });
  const dragPointerIdRef = useRef<number | null>(null);

  // Cinematic camera look-at smoother & impact camera shake
  const smoothLookAtRef = useRef(new THREE.Vector3(0, 1.75, 20));
  const shakeTimerRef = useRef(0);
  const lastMissionFxIdRef = useRef<number | null>(null);
  const dustQueueRef = useRef<
    Array<{ x: number; y: number; z: number; sprinting: boolean }>
  >([]);

  // Keyboard state
  const keysRef = useRef<Record<string, boolean>>({});
  const syncTimerRef = useRef(0);
  const saveTimerRef = useRef(0);
  const footstepTimerRef = useRef(0);
  const dirtySinceSaveRef = useRef(false);

  const teleportNonce = useGameStore((s) => s.teleportNonce);

  // Sync position on hydration / teleport / new game (auto-rescues any old stuck save)
  useEffect(() => {
    const { playerPosition, playerRotationY } = useGameStore.getState();
    const safe = ensureSafePlayerPosition(playerPosition[0], playerPosition[2]);
    posRef.current.set(safe.x, safe.y, safe.z);
    rotYRef.current = playerRotationY;
    smoothLookAtRef.current.set(safe.x, safe.y + 1.75, safe.z);
    if (groupRef.current) {
      groupRef.current.position.copy(posRef.current);
      groupRef.current.rotation.y = rotYRef.current;
    }
  }, [teleportNonce]);

  // Keyboard & Mouse/Touch Orbit Listeners
  useEffect(() => {
    const dom = gl.domElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      keysRef.current[code] = true;

      const store = useGameStore.getState();
      if (!store.hasStarted || store.activeMiniGame) return;

      if (code === "KeyE" || code === "Space" || code === "Enter") {
        if (store.activeDialogue) {
          e.preventDefault();
          store.advanceDialogue();
        } else if (store.activeDrawer === "none" && store.nearbyInteractable) {
          e.preventDefault();
          store.triggerNearbyInteraction();
        }
      } else if (code === "KeyQ") {
        if (!store.activeDialogue) {
          store.setActiveDrawer(
            store.activeDrawer === "quests" ? "none" : "quests"
          );
        }
      } else if (code === "Escape") {
        if (store.activeDialogue) {
          store.closeDialogue();
        } else if (store.activeDrawer !== "none") {
          store.setActiveDrawer("none");
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const handleBlur = () => {
      keysRef.current = {};
      isDraggingRef.current = false;
      dragPointerIdRef.current = null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      // Allow mouse drag or touch drag on the 3D canvas
      if (e.button !== 0 && e.button !== 2 && e.pointerType === "mouse") return;
      isDraggingRef.current = true;
      dragPointerIdRef.current = e.pointerId;
      pointerLastRef.current = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current || dragPointerIdRef.current !== e.pointerId) {
        return;
      }
      const dx = e.clientX - pointerLastRef.current.x;
      const dy = e.clientY - pointerLastRef.current.y;
      pointerLastRef.current = { x: e.clientX, y: e.clientY };

      camYawRef.current -= dx * 0.0065;
      camPitchRef.current = Math.max(
        0.16,
        Math.min(0.95, camPitchRef.current + dy * 0.0055)
      );
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (dragPointerIdRef.current === e.pointerId) {
        isDraggingRef.current = false;
        dragPointerIdRef.current = null;
      }
    };

    const handleWheel = (e: WheelEvent) => {
      camDistanceRef.current = Math.max(
        2.2,
        Math.min(18.0, camDistanceRef.current + e.deltaY * 0.008)
      );
    };

    const handleContextMenu = (e: MouseEvent) => e.preventDefault();

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    dom.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    dom.addEventListener("wheel", handleWheel, { passive: true });
    dom.addEventListener("contextmenu", handleContextMenu);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
      dom.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      dom.removeEventListener("wheel", handleWheel);
      dom.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const store = useGameStore.getState();

    // Detect new Mission FX to fire punchy camera shake
    if (
      store.activeMissionFx &&
      store.activeMissionFx.id !== lastMissionFxIdRef.current
    ) {
      lastMissionFxIdRef.current = store.activeMissionFx.id;
      shakeTimerRef.current = 0.5;
    }

    // Freeze walking while title screen, dialogue, drawer, or mini-game is open
    const canMove =
      store.hasStarted &&
      !store.activeDialogue &&
      !store.activeMiniGame &&
      store.activeDrawer === "none";

    let inputX = 0;
    let inputZ = 0;

    if (canMove) {
      const k = keysRef.current;
      if (k["KeyW"] || k["ArrowUp"]) inputZ -= 1;
      if (k["KeyS"] || k["ArrowDown"]) inputZ += 1;
      if (k["KeyA"] || k["ArrowLeft"]) inputX -= 1;
      if (k["KeyD"] || k["ArrowRight"]) inputX += 1;

      // Combine with mobile touch D-pad input
      inputX += store.touchMove.x;
      inputZ += store.touchMove.z;
    }

    const mag = Math.hypot(inputX, inputZ);
    const isMoving = mag > 0.05;
    isMovingRef.current = isMoving;

    if (isMoving) {
      const normX = inputX / Math.max(1, mag);
      const normZ = inputZ / Math.max(1, mag);

      const sprinting = Boolean(
        keysRef.current["ShiftLeft"] ||
          keysRef.current["ShiftRight"] ||
          store.touchSprint
      );
      speedRatioRef.current = sprinting ? 1 : 0;
      const moveSpeed = sprinting ? 10.2 : 6.2;

      // Camera-relative movement direction
      const yaw = camYawRef.current;
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);

      const worldDirX = normX * cosY + normZ * sinY;
      const worldDirZ = -normX * sinY + normZ * cosY;

      const desiredX = posRef.current.x + worldDirX * moveSpeed * dt;
      const desiredZ = posRef.current.z + worldDirZ * moveSpeed * dt;

      const resolved = resolvePlayerMovement(
        posRef.current.x,
        posRef.current.z,
        desiredX,
        desiredZ,
        posRef.current.y
      );

      posRef.current.x = resolved.x;
      posRef.current.z = resolved.z;
      posRef.current.y = THREE.MathUtils.lerp(
        posRef.current.y,
        resolved.y,
        Math.min(1, dt * 14)
      );

      // Smoothly interpolate character facing toward movement vector
      const targetRotY = Math.atan2(worldDirX, worldDirZ);
      let angleDiff = targetRotY - rotYRef.current;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      rotYRef.current += angleDiff * Math.min(1, dt * 12);

      dirtySinceSaveRef.current = true;

      // Stride-synced biome footstep audio + 3D dust/snow/petal particles
      const strideInterval = sprinting ? 0.25 : 0.4;
      footstepTimerRef.current += dt;
      if (footstepTimerRef.current >= strideInterval) {
        footstepTimerRef.current = 0;
        soundEngine.playFootstep(store.selectedHeroId, sprinting);
        dustQueueRef.current.push({
          x: posRef.current.x,
          y: posRef.current.y,
          z: posRef.current.z,
          sprinting,
        });
      }
    } else {
      footstepTimerRef.current = 0.28;
    }

    if (groupRef.current) {
      groupRef.current.position.copy(posRef.current);
      groupRef.current.rotation.y = rotYRef.current;
    }

    // Smooth 3rd-person orbit camera OR Cinematic Over-the-Shoulder Dialogue Zoom
    const inDialogue = Boolean(store.activeDialogue && store.hasStarted);
    const targetLookAt = new THREE.Vector3();
    const desiredCamPos = new THREE.Vector3();

    if (inDialogue) {
      // Dramatic close-up over-the-shoulder angle during conversations
      const fwdX = Math.sin(rotYRef.current);
      const fwdZ = Math.cos(rotYRef.current);
      const rightX = Math.cos(rotYRef.current);
      const rightZ = -Math.sin(rotYRef.current);

      targetLookAt.set(
        posRef.current.x + fwdX * 1.4,
        posRef.current.y + 1.65,
        posRef.current.z + fwdZ * 1.4
      );
      desiredCamPos.set(
        posRef.current.x - fwdX * 2.8 + rightX * 1.35,
        posRef.current.y + 2.15,
        posRef.current.z - fwdZ * 2.8 + rightZ * 1.35
      );
    } else {
      targetLookAt.set(
        posRef.current.x,
        posRef.current.y + 1.75,
        posRef.current.z
      );
      const dist = camDistanceRef.current;
      const pitch = camPitchRef.current;
      const yaw = camYawRef.current;

      desiredCamPos.set(
        targetLookAt.x + Math.sin(yaw) * Math.cos(pitch) * dist,
        targetLookAt.y + Math.sin(pitch) * dist,
        targetLookAt.z + Math.cos(yaw) * Math.cos(pitch) * dist
      );
    }

    // Keep camera above ground
    desiredCamPos.y = Math.max(posRef.current.y + 1.2, desiredCamPos.y);

    // Apply decaying impact camera shake on mission choice / mini-game victory
    if (shakeTimerRef.current > 0) {
      shakeTimerRef.current = Math.max(0, shakeTimerRef.current - dt);
      const amp = shakeTimerRef.current * 0.42;
      desiredCamPos.x += (Math.random() - 0.5) * amp;
      desiredCamPos.y += (Math.random() - 0.5) * amp;
    }

    camera.position.lerp(desiredCamPos, Math.min(1, dt * (inDialogue ? 5.5 : 8.5)));
    smoothLookAtRef.current.lerp(targetLookAt, Math.min(1, dt * 8.0));
    camera.lookAt(smoothLookAtRef.current);

    // Sync transform to Zustand & scan nearby interactables ~10 times/sec
    syncTimerRef.current += dt;
    if (syncTimerRef.current >= 0.1) {
      syncTimerRef.current = 0;
      store.setPlayerTransform(
        [
          Number(posRef.current.x.toFixed(2)),
          Number(posRef.current.y.toFixed(2)),
          Number(posRef.current.z.toFixed(2)),
        ],
        Number(rotYRef.current.toFixed(2))
      );

      // Find nearest interactable NPC or Relic for active hero chapter
      const activeChapter = getHeroChapter(store.selectedHeroId);
      let best: {
        kind: "npc" | "relic";
        id: string;
        label: string;
        subtitle: string;
        distance: number;
      } | null = null;

      for (const npc of activeChapter.npcs) {
        const d = Math.hypot(
          posRef.current.x - npc.position[0],
          posRef.current.z - npc.position[2]
        );
        if (d < 3.9 && (!best || d < best.distance)) {
          const lastChar = npc.name.charCodeAt(npc.name.length - 1);
          const hasBatchim =
            lastChar >= 0xac00 &&
            lastChar <= 0xd7a3 &&
            (lastChar - 0xac00) % 28 !== 0;
          best = {
            kind: "npc",
            id: npc.id,
            label: `${npc.name}${hasBatchim ? "과" : "와"} 대화하기`,
            subtitle: npc.title,
            distance: d,
          };
        }
      }

      for (const relic of activeChapter.relics) {
        const d = Math.hypot(
          posRef.current.x - relic.position[0],
          posRef.current.z - relic.position[2]
        );
        const yDiff = Math.abs(posRef.current.y - relic.position[1]);
        if (d < 3.4 && yDiff < 1.2 && (!best || d < best.distance)) {
          best = {
            kind: "relic",
            id: relic.id,
            label: relic.isMainTrigger
              ? `${relic.name}에 서기`
              : `${relic.name} 조사하기`,
            subtitle: relic.subtitle,
            distance: d,
          };
        }
      }

      store.setNearbyInteractable(best);
    }

    // Auto-save player coordinates to IndexedDB periodically after moving
    if (dirtySinceSaveRef.current) {
      saveTimerRef.current += dt;
      if (saveTimerRef.current >= 4.0) {
        saveTimerRef.current = 0;
        dirtySinceSaveRef.current = false;
        void store.persistNow();
      }
    }
  });

  return (
    <>
      <group ref={groupRef} position={[0, 0, 20]} rotation={[0, Math.PI, 0]}>
        <OptionalGlbModel
          assetKey="sejong"
          fallback={
            <ProceduralHeroMesh
              isMovingRef={isMovingRef}
              speedRatioRef={speedRatioRef}
            />
          }
        />
      </group>
      <FootstepParticles spawnQueueRef={dustQueueRef} />
    </>
  );
}
