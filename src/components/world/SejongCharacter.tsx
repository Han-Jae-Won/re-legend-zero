"use client";

import React, { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getHeroChapter } from "@/data/chapters";
import { soundEngine } from "@/lib/audio/soundEngine";
import { resolvePlayerMovement } from "@/lib/world/collisions";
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

  return (
    <group>
      {/* Subtle ground presence ring under active hero */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.54, 28]} />
        <meshBasicMaterial color="#e0b861" transparent opacity={0.38} />
      </mesh>
      <RealisticJoseonCharacter
        archetype={chapter.heroArchetype}
        isMovingRef={isMovingRef}
        speedRatioRef={speedRatioRef}
        idlePose={
          selectedHeroId === "yisunsin" || selectedHeroId === "gwanggaeto"
            ? "commander"
            : "royal"
        }
      />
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

  // Keyboard state
  const keysRef = useRef<Record<string, boolean>>({});
  const syncTimerRef = useRef(0);
  const saveTimerRef = useRef(0);
  const footstepTimerRef = useRef(0);
  const dirtySinceSaveRef = useRef(false);

  const teleportNonce = useGameStore((s) => s.teleportNonce);

  // Sync position on hydration / teleport / new game
  useEffect(() => {
    const { playerPosition, playerRotationY } = useGameStore.getState();
    posRef.current.set(playerPosition[0], playerPosition[1], playerPosition[2]);
    rotYRef.current = playerRotationY;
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
      if (!store.hasStarted) return;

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
        3.0,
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

    // Freeze walking while title screen, dialogue, or drawer is open
    const canMove =
      store.hasStarted &&
      !store.activeDialogue &&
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
        keysRef.current["ShiftLeft"] || keysRef.current["ShiftRight"]
      );
      speedRatioRef.current = sprinting ? 1 : 0;
      const moveSpeed = sprinting ? 9.4 : 6.2;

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

      // Stride-synced biome footstep audio
      const strideInterval = sprinting ? 0.27 : 0.4;
      footstepTimerRef.current += dt;
      if (footstepTimerRef.current >= strideInterval) {
        footstepTimerRef.current = 0;
        soundEngine.playFootstep(store.selectedHeroId, sprinting);
      }
    } else {
      footstepTimerRef.current = 0.28;
    }

    if (groupRef.current) {
      groupRef.current.position.copy(posRef.current);
      groupRef.current.rotation.y = rotYRef.current;
    }

    // Smooth 3rd-person orbit camera follow
    const targetLookAt = new THREE.Vector3(
      posRef.current.x,
      posRef.current.y + 1.75,
      posRef.current.z
    );
    const dist = camDistanceRef.current;
    const pitch = camPitchRef.current;
    const yaw = camYawRef.current;

    const desiredCamPos = new THREE.Vector3(
      targetLookAt.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      targetLookAt.y + Math.sin(pitch) * dist,
      targetLookAt.z + Math.cos(yaw) * Math.cos(pitch) * dist
    );
    // Keep camera above ground
    desiredCamPos.y = Math.max(posRef.current.y + 1.2, desiredCamPos.y);

    camera.position.lerp(desiredCamPos, Math.min(1, dt * 8.5));
    camera.lookAt(targetLookAt);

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
  );
}
