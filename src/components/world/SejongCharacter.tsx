"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getHeroChapter } from "@/data/chapters";
import { CHRONO_LEGACY_ORDER } from "@/data/chronoLegacy";
import { soundEngine } from "@/lib/audio/soundEngine";
import { getWorldTextures } from "@/lib/textures/worldTextures";
import {
  ensureSafePlayerPosition,
  getGroundElevation,
  resolvePlayerMovement,
  WORLD_BOUNDS,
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
        <ringGeometry args={[0.44, 0.52, 28]} />
        <meshBasicMaterial color="#e0b861" transparent opacity={0.12} depthWrite={false} />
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

function ClickTargetBeacon({
  targetRef,
}: {
  targetRef: React.MutableRefObject<{ x: number; y: number; z: number } | null>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const target = targetRef.current;
    if (!groupRef.current) return;
    if (!target) {
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;
    groupRef.current.position.set(target.x, target.y + 0.06, target.z);
    if (ringRef.current) {
      const pulse = 0.85 + Math.sin(clock.getElapsedTime() * 6.5) * 0.22;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.56, 28]} />
        <meshBasicMaterial
          color="#ffd778"
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.16, 20]} />
        <meshBasicMaterial
          color="#fff0bc"
          transparent
          opacity={0.7}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function SkillPulseAura({
  posRef,
}: {
  posRef: React.MutableRefObject<THREE.Vector3>;
}) {
  const activeSkillPulse = useGameStore((s) => s.activeSkillPulse);
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const pillarRef = useRef<THREE.Mesh>(null);
  const startTimeRef = useRef<number>(0);
  const pulseIdRef = useRef<number | null>(null);

  useFrame(({ clock }) => {
    const grp = groupRef.current;
    if (!grp) return;
    if (!activeSkillPulse) {
      grp.visible = false;
      pulseIdRef.current = null;
      return;
    }

    if (pulseIdRef.current !== activeSkillPulse.id) {
      pulseIdRef.current = activeSkillPulse.id;
      startTimeRef.current = clock.getElapsedTime();
    }

    const age = clock.getElapsedTime() - startTimeRef.current;
    const duration = 1.65;
    if (age >= duration) {
      grp.visible = false;
      return;
    }

    const t = age / duration;
    const easeOut = 1 - Math.pow(1 - t, 2.4);
    grp.visible = true;
    grp.position.set(posRef.current.x, posRef.current.y + 0.08, posRef.current.z);

    if (outerRingRef.current) {
      const s = 0.8 + easeOut * 11.5;
      outerRingRef.current.scale.set(s, s, 1);
      const mat = outerRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, (1 - t) * 0.88);
    }
    if (innerRingRef.current) {
      const s = 0.5 + easeOut * 7.2;
      innerRingRef.current.scale.set(s, s, 1);
      const mat = innerRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, (1 - t) * 0.65);
    }
    if (pillarRef.current) {
      const ps = 0.7 + easeOut * 1.4;
      pillarRef.current.scale.set(ps, 1 + easeOut * 0.9, ps);
      const mat = pillarRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, (1 - t * 1.25) * 0.44);
    }
  });

  const color = activeSkillPulse?.color ?? "#f5cc66";

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.72, 40]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={innerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.38, 0.5, 36]} />
        <meshBasicMaterial
          color="#fff4cc"
          transparent
          opacity={0.6}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={pillarRef} position={[0, 2.2, 0]}>
        <cylinderGeometry args={[0.45, 0.95, 4.4, 24, 1, true]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.35}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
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
  const camPitchRef = useRef(0.08);
  const camDistanceRef = useRef(4.85);
  const isDraggingRef = useRef(false);
  const pointerLastRef = useRef({ x: 0, y: 0 });
  const pointerMovedDistRef = useRef(0);
  const pointerDownButtonRef = useRef(0);
  const dragPointerIdRef = useRef<number | null>(null);

  // Mouse / Tap Click-to-Move state
  const clickTargetRef = useRef<{ x: number; y: number; z: number } | null>(null);
  const clickSprintRef = useRef(false);
  const clickStuckTimerRef = useRef(0);
  const lastClickTimeRef = useRef(0);
  const raycasterRef = useRef(new THREE.Raycaster());

  // Cinematic camera look-at smoother & impact camera shake
  const smoothLookAtRef = useRef(new THREE.Vector3(0, 1.88, 20));
  const shakeTimerRef = useRef(0);
  const lastMissionFxIdRef = useRef<number | null>(null);
  const lastSkillPulseIdRef = useRef<number | null>(null);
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
    clickTargetRef.current = null;
    smoothLookAtRef.current.set(safe.x, safe.y + 1.88, safe.z);
    if (groupRef.current) {
      groupRef.current.position.copy(posRef.current);
      groupRef.current.rotation.y = rotYRef.current;
    }
  }, [teleportNonce]);

  // Keyboard & Mouse Click-to-Move + Drag Orbit Listeners
  useEffect(() => {
    const dom = gl.domElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      keysRef.current[code] = true;

      const store = useGameStore.getState();
      if (!store.hasStarted || store.activeMiniGame) return;

      const canFieldAction =
        !store.activeDialogue && store.activeDrawer === "none";

      if (code === "KeyE" || code === "Space" || code === "Enter") {
        if (store.activeDialogue) {
          e.preventDefault();
          store.advanceDialogue();
        } else if (store.activeDrawer === "none" && store.nearbyInteractable) {
          e.preventDefault();
          store.triggerNearbyInteraction();
        } else if (code === "Space" && canFieldAction) {
          e.preventDefault();
          store.castChronoWave();
        }
      } else if (code === "KeyF" && canFieldAction) {
        e.preventDefault();
        store.castChronoWave();
      } else if (
        canFieldAction &&
        (code === "Digit1" ||
          code === "Digit2" ||
          code === "Digit3" ||
          code === "Digit4" ||
          code === "Digit5")
      ) {
        const idx = Number(code.replace("Digit", "")) - 1;
        const heroId = CHRONO_LEGACY_ORDER[idx];
        if (heroId) {
          e.preventDefault();
          store.castLegacySkill(heroId);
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
      clickTargetRef.current = null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.button !== 2 && e.pointerType === "mouse") return;
      isDraggingRef.current = true;
      dragPointerIdRef.current = e.pointerId;
      pointerDownButtonRef.current = e.button;
      pointerMovedDistRef.current = 0;
      pointerLastRef.current = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current || dragPointerIdRef.current !== e.pointerId) {
        return;
      }
      const dx = e.clientX - pointerLastRef.current.x;
      const dy = e.clientY - pointerLastRef.current.y;
      pointerLastRef.current = { x: e.clientX, y: e.clientY };
      pointerMovedDistRef.current += Math.hypot(dx, dy);

      if (pointerMovedDistRef.current >= 4) {
        camYawRef.current -= dx * 0.0065;
        camPitchRef.current = Math.max(
          0.08,
          Math.min(0.92, camPitchRef.current + dy * 0.0055)
        );
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (dragPointerIdRef.current !== e.pointerId) return;
      const wasClick =
        pointerMovedDistRef.current < 8 &&
        (pointerDownButtonRef.current === 0 || e.pointerType !== "mouse");
      isDraggingRef.current = false;
      dragPointerIdRef.current = null;

      if (!wasClick) return;

      const store = useGameStore.getState();
      const canMoveNow =
        store.hasStarted &&
        !store.activeDialogue &&
        !store.activeMiniGame &&
        store.activeDrawer === "none";
      if (!canMoveNow) return;

      // Raycast clicked screen position onto 3D walkable ground (2-pass elevation refine)
      const rect = dom.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycasterRef.current.setFromCamera(ndc, camera);
      const hitPoint = new THREE.Vector3();
      const plane0 = new THREE.Plane(new THREE.Vector3(0, 1, 0), -posRef.current.y);
      if (!raycasterRef.current.ray.intersectPlane(plane0, hitPoint)) return;

      const refinedY = getGroundElevation(hitPoint.x, hitPoint.z);
      if (Math.abs(refinedY - posRef.current.y) > 0.05) {
        const plane1 = new THREE.Plane(new THREE.Vector3(0, 1, 0), -refinedY);
        raycasterRef.current.ray.intersectPlane(plane1, hitPoint);
      }

      const clampedX = Math.max(
        WORLD_BOUNDS.minX + 0.5,
        Math.min(WORLD_BOUNDS.maxX - 0.5, hitPoint.x)
      );
      const clampedZ = Math.max(
        WORLD_BOUNDS.minZ + 0.5,
        Math.min(WORLD_BOUNDS.maxZ - 0.5, hitPoint.z)
      );
      const safeTarget = ensureSafePlayerPosition(clampedX, clampedZ);

      const now = performance.now();
      const isDoubleClick = now - lastClickTimeRef.current < 360;
      lastClickTimeRef.current = now;
      const dist = Math.hypot(
        safeTarget.x - posRef.current.x,
        safeTarget.z - posRef.current.z
      );

      if (dist > 0.35) {
        clickTargetRef.current = safeTarget;
        clickSprintRef.current = isDoubleClick || dist > 9.5;
        clickStuckTimerRef.current = 0;
        soundEngine.unlock();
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
  }, [camera, gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const store = useGameStore.getState();

    // Detect new Mission FX or 3D Skill Pulse to fire punchy camera shake
    if (
      store.activeMissionFx &&
      store.activeMissionFx.id !== lastMissionFxIdRef.current
    ) {
      lastMissionFxIdRef.current = store.activeMissionFx.id;
      shakeTimerRef.current = 0.5;
    }
    if (
      store.activeSkillPulse &&
      store.activeSkillPulse.id !== lastSkillPulseIdRef.current
    ) {
      lastSkillPulseIdRef.current = store.activeSkillPulse.id;
      shakeTimerRef.current = Math.max(shakeTimerRef.current, 0.28);
    }

    // Freeze walking while title screen, dialogue, drawer, or mini-game is open
    const canMove =
      store.hasStarted &&
      !store.activeDialogue &&
      !store.activeMiniGame &&
      store.activeDrawer === "none";

    if (!canMove) {
      clickTargetRef.current = null;
    }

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

    const manualMag = Math.hypot(inputX, inputZ);
    const hasManualInput = manualMag > 0.05;
    if (hasManualInput) {
      // Manual keyboard or D-pad input immediately overrides click-to-move
      clickTargetRef.current = null;
    }

    let worldDirX = 0;
    let worldDirZ = 0;
    let isMoving = false;
    let sprinting = false;

    if (hasManualInput) {
      isMoving = true;
      const normX = inputX / Math.max(1, manualMag);
      const normZ = inputZ / Math.max(1, manualMag);
      sprinting = Boolean(
        keysRef.current["ShiftLeft"] ||
          keysRef.current["ShiftRight"] ||
          store.touchSprint
      );

      // Camera-relative movement direction
      const yaw = camYawRef.current;
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      worldDirX = normX * cosY + normZ * sinY;
      worldDirZ = -normX * sinY + normZ * cosY;
    } else if (canMove && clickTargetRef.current) {
      const tgt = clickTargetRef.current;
      const dx = tgt.x - posRef.current.x;
      const dz = tgt.z - posRef.current.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.42) {
        clickTargetRef.current = null;
      } else {
        isMoving = true;
        worldDirX = dx / dist;
        worldDirZ = dz / dist;
        sprinting = Boolean(
          clickSprintRef.current ||
            keysRef.current["ShiftLeft"] ||
            keysRef.current["ShiftRight"]
        );
      }
    }

    isMovingRef.current = isMoving;

    if (isMoving) {
      speedRatioRef.current = sprinting ? 1 : 0;
      const gwanggaetoBoost = store.unlockedLegacyIds.includes("gwanggaeto")
        ? 1.18
        : 1.0;
      const surgeBoost = Date.now() < store.surgeUntilMs ? 1.22 : 1.0;
      const moveSpeed = (sprinting ? 10.2 : 6.2) * gwanggaetoBoost * surgeBoost;

      const prevX = posRef.current.x;
      const prevZ = posRef.current.z;
      const desiredX = prevX + worldDirX * moveSpeed * dt;
      const desiredZ = prevZ + worldDirZ * moveSpeed * dt;

      const resolved = resolvePlayerMovement(
        prevX,
        prevZ,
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

      // Stop click-to-move cleanly if blocked against a solid obstacle
      if (clickTargetRef.current) {
        const moved = Math.hypot(resolved.x - prevX, resolved.z - prevZ);
        if (moved < 0.01) {
          clickStuckTimerRef.current += dt;
          if (clickStuckTimerRef.current > 0.32) {
            clickTargetRef.current = null;
          }
        } else {
          clickStuckTimerRef.current = 0;
        }
      }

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
        posRef.current.y + 1.88,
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
    desiredCamPos.y = Math.max(posRef.current.y + 0.92, desiredCamPos.y);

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
      <ClickTargetBeacon targetRef={clickTargetRef} />
      <SkillPulseAura posRef={posRef} />
      <FootstepParticles spawnQueueRef={dustQueueRef} />
    </>
  );
}
