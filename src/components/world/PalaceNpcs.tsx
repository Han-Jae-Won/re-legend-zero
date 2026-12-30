"use client";

import React, { useMemo, useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getHeroChapter } from "@/data/chapters";
import { getWorldTextures } from "@/lib/textures/worldTextures";
import { useGameStore } from "@/store/gameStore";
import type { CharacterArchetype, NpcDefinition } from "@/types/game";
import { OptionalGlbModel } from "./OptionalGlbModel";
import { RealisticJoseonCharacter } from "./RealisticJoseonCharacter";

function resolveNpcPose(
  archetype: CharacterArchetype
): "gongsu" | "artisan" | "commander" {
  if (archetype === "kim") return "artisan";
  if (
    archetype === "kwonyul" ||
    archetype === "nadaeyong" ||
    archetype === "goguryeo_general"
  ) {
    return "commander";
  }
  return "gongsu";
}

function ProceduralNpcBody({
  npc,
  isQuestTarget,
  showNameplate,
}: {
  npc: NpcDefinition;
  isQuestTarget: boolean;
  showNameplate: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const worldTex = useMemo(() => getWorldTextures(), []);
  const archetype: CharacterArchetype =
    npc.archetype ?? (npc.id as CharacterArchetype);

  useFrame((_, delta) => {
    if (groupRef.current) {
      const [px, , pz] = useGameStore.getState().playerPosition;
      const dx = px - npc.position[0];
      const dz = pz - npc.position[2];
      const dist = Math.hypot(dx, dz);
      const targetRot = dist < 7.5 ? Math.atan2(dx, dz) : npc.rotationY;

      let diff = targetRot - groupRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      groupRef.current.rotation.y += diff * Math.min(1, delta * 4.5);
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    const store = useGameStore.getState();
    if (
      !store.hasStarted ||
      store.activeDialogue ||
      store.activeDrawer !== "none"
    ) {
      return;
    }
    const [px, , pz] = store.playerPosition;
    const dist = Math.hypot(px - npc.position[0], pz - npc.position[2]);
    if (dist <= 6.5) {
      store.interactWithNpc(npc.id);
    } else {
      store.pushToast(`${npc.name}에게 조금 더 가까이 다가가세요.`);
    }
  };

  return (
    <group
      ref={groupRef}
      position={npc.position}
      rotation={[0, npc.rotationY, 0]}
      onClick={handleClick}
    >
      <mesh position={[0, 0.024, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.3, 1.3]} />
        <meshBasicMaterial
          map={worldTex.contactShadow}
          transparent
          opacity={0.74}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.036, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.65, 28]} />
        <meshBasicMaterial
          color={isQuestTarget ? "#ffcf66" : "#88b3a6"}
          transparent
          opacity={isQuestTarget ? 0.68 : 0.25}
          depthWrite={false}
        />
      </mesh>

      <OptionalGlbModel
        assetKey={`npc_${npc.id}`}
        fallback={
          <RealisticJoseonCharacter
            archetype={archetype}
            idlePose={resolveNpcPose(archetype)}
            phaseOffset={npc.position[0] * 0.7}
            npcId={npc.id}
            npcName={npc.name}
            npcPosition={npc.position}
          />
        }
      />

      {showNameplate && (
        <Html
          position={[0, 2.38, 0]}
          center
          zIndexRange={[8, 0]}
          occlude={false}
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "2px",
              whiteSpace: "nowrap",
            }}
          >
            {isQuestTarget && (
              <span
                style={{
                  width: "18px",
                  height: "18px",
                  borderRadius: "50%",
                  background: "#d5a956",
                  color: "#161412",
                  fontWeight: 900,
                  fontSize: "11px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 0 10px rgba(213,169,86,0.85)",
                }}
              >
                !
              </span>
            )}
            <div
              style={{
                padding: "2px 7px",
                borderRadius: "5px",
                background: "rgba(20, 17, 15, 0.78)",
                border: isQuestTarget
                  ? "1px solid rgba(213, 169, 86, 0.8)"
                  : "1px solid rgba(213, 169, 86, 0.28)",
                color: "#f6efe2",
                fontSize: "11px",
                fontWeight: 600,
                letterSpacing: "0.02em",
                boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
              }}
            >
              {npc.name}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

export function PalaceNpcs() {
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const currentAct = useGameStore((s) => s.currentAct);
  const completedSceneIds = useGameStore((s) => s.completedSceneIds);
  const hasStarted = useGameStore((s) => s.hasStarted);
  const activeDialogue = useGameStore((s) => s.activeDialogue);
  const activeDrawer = useGameStore((s) => s.activeDrawer);

  const chapter = getHeroChapter(selectedHeroId);
  const showNameplate =
    hasStarted && !activeDialogue && activeDrawer === "none";

  const activeScene = chapter.scenes.find(
    (s) => s.actNumber === currentAct && !completedSceneIds.includes(s.id)
  );

  return (
    <group>
      {chapter.npcs.map((npc) => (
        <ProceduralNpcBody
          key={`${selectedHeroId}-${npc.id}`}
          npc={npc}
          isQuestTarget={activeScene?.targetNpcId === npc.id}
          showNameplate={showNameplate}
        />
      ))}
    </group>
  );
}
