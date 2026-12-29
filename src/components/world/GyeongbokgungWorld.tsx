"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getHeroChapter } from "@/data/chapters";
import { useGameStore } from "@/store/gameStore";
import type { HeroId } from "@/types/game";
import { OptionalGlbModel } from "./OptionalGlbModel";

interface BiomeTheme {
  sky: string;
  fog: string;
  sunColor: string;
  sunIntensity: number;
  ambientIntensity: number;
  groundColor: string;
  pathColor: string;
  pathCenterColor: string;
  wallColor: string;
  roofColor: string;
  pillarColor: string;
  eaveColor: string;
  mountainColor: string;
  snowCap?: boolean;
  treeLeaf1: string;
  treeLeaf2: string;
  treeLeaf3: string;
  particleColor: string;
  particleFallSpeed: number;
  bannerColor1: string;
  bannerColor2: string;
  hasOceanSurround?: boolean;
  hasCrenelations?: boolean;
  hasWarBraziers?: boolean;
  hasTaegeukgiFlags?: boolean;
}

const BIOME_THEMES: Record<HeroId, BiomeTheme> = {
  // 1. 세종대왕 — 황금빛 경복궁
  sejong: {
    sky: "#d6b99c",
    fog: "#d8bfa5",
    sunColor: "#ffd29b",
    sunIntensity: 2.0,
    ambientIntensity: 0.78,
    groundColor: "#b8ae9e",
    pathColor: "#d6cebf",
    pathCenterColor: "#e5ddcf",
    wallColor: "#d8cec0",
    roofColor: "#3a4048",
    pillarColor: "#9e2d24",
    eaveColor: "#2a6255",
    mountainColor: "#6e7c76",
    treeLeaf1: "#2a4e36",
    treeLeaf2: "#2f5a3e",
    treeLeaf3: "#244630",
    particleColor: "#ffe4a1",
    particleFallSpeed: 0.25,
    bannerColor1: "#b93a2e",
    bannerColor2: "#2f668c",
  },
  // 2. 충무공 이순신 — 푸른 남해 바다 위의 한산도 통제영
  yisunsin: {
    sky: "#7ea8c9",
    fog: "#8cb1cc",
    sunColor: "#fff0d6",
    sunIntensity: 2.05,
    ambientIntensity: 0.84,
    groundColor: "#6e777d",
    pathColor: "#856b50", // weathered wooden pier boardwalk
    pathCenterColor: "#9c8062",
    wallColor: "#535b61",
    roofColor: "#2a343d",
    pillarColor: "#5c3d28",
    eaveColor: "#264d5e",
    mountainColor: "#4d6778",
    treeLeaf1: "#234a41",
    treeLeaf2: "#2a574d",
    treeLeaf3: "#1d3d36",
    particleColor: "#e0f4ff",
    particleFallSpeed: 0.35,
    bannerColor1: "#1f2730",
    bannerColor2: "#d5a956",
    hasOceanSurround: true,
  },
  // 3. 정조대왕 — 가을 단풍 석양의 수원 화성 성곽
  jeongjo: {
    sky: "#c78562",
    fog: "#c88d6c",
    sunColor: "#ffbe7a",
    sunIntensity: 2.2,
    ambientIntensity: 0.76,
    groundColor: "#8c9199",
    pathColor: "#aeb3ba",
    pathCenterColor: "#c5cad1",
    wallColor: "#787f8a", // Hwaseong granite ramparts
    roofColor: "#333942",
    pillarColor: "#8c2c24",
    eaveColor: "#2e5463",
    mountainColor: "#7a5b50",
    treeLeaf1: "#b83b24", // Crimson Korean autumn maples!
    treeLeaf2: "#d96726",
    treeLeaf3: "#8f2718",
    particleColor: "#e65c3a",
    particleFallSpeed: 0.75,
    bannerColor1: "#213a63",
    bannerColor2: "#d5a956",
    hasCrenelations: true,
  },
  // 4. 광개토대왕 — 설산과 흑석 성채의 고구려 국내성
  gwanggaeto: {
    sky: "#4f5e73",
    fog: "#5b6a7d",
    sunColor: "#ffd0a1",
    sunIntensity: 1.8,
    ambientIntensity: 0.74,
    groundColor: "#525861", // Dark volcanic basalt & frosted steppe
    pathColor: "#6d747e",
    pathCenterColor: "#c9d4de", // Frost-dusted stone lane
    wallColor: "#353940", // Heavy Goguryeo black basalt walls
    roofColor: "#24272d",
    pillarColor: "#63221f",
    eaveColor: "#3b3532",
    mountainColor: "#535f70",
    snowCap: true,
    treeLeaf1: "#2a3c3b",
    treeLeaf2: "#d4e0ea", // Snow-dusted northern firs
    treeLeaf3: "#1e2e2d",
    particleColor: "#eef6ff", // Falling northern snow!
    particleFallSpeed: 1.15,
    bannerColor1: "#1a191c",
    bannerColor2: "#c9342b",
    hasCrenelations: true,
    hasWarBraziers: true,
  },
  // 5. 유관순 열사 — 벚꽃 흩날리는 1919년 천안 아우내 장터
  yugwansun: {
    sky: "#c6dcf0",
    fog: "#d8dce6",
    sunColor: "#fff2e0",
    sunIntensity: 2.1,
    ambientIntensity: 0.88,
    groundColor: "#b89f7c", // Warm rural earthen market square
    pathColor: "#cfc0a8",
    pathCenterColor: "#dfd3be",
    wallColor: "#c9b698", // Earthen village walls
    roofColor: "#6b5a42", // Thatched / market roofs
    pillarColor: "#6e4c32",
    eaveColor: "#4f3e2e",
    mountainColor: "#7c8c80",
    treeLeaf1: "#f5b8c9", // Blooming pink spring cherry blossoms!
    treeLeaf2: "#ffd6e2",
    treeLeaf3: "#e598b0",
    particleColor: "#ffc7d9", // Swirling cherry blossom petals!
    particleFallSpeed: 0.65,
    bannerColor1: "#f7f4ee",
    bannerColor2: "#26528f",
    hasTaegeukgiFlags: true,
  },
};

function BiomeTree({
  position,
  scale = 1,
  theme,
}: {
  position: [number, number, number];
  scale?: number;
  theme: BiomeTheme;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.4, 0]} rotation={[0.06, 0, 0.08]} castShadow>
        <cylinderGeometry args={[0.22, 0.36, 2.9, 8]} />
        <meshStandardMaterial color="#523a29" roughness={0.92} />
      </mesh>
      <mesh position={[0.45, 2.6, 0.1]} rotation={[0, 0, -0.55]} castShadow>
        <cylinderGeometry args={[0.11, 0.18, 1.6, 7]} />
        <meshStandardMaterial color="#523a29" roughness={0.92} />
      </mesh>
      <mesh position={[-0.4, 2.4, -0.15]} rotation={[0.1, 0, 0.52]} castShadow>
        <cylinderGeometry args={[0.1, 0.16, 1.5, 7]} />
        <meshStandardMaterial color="#523a29" roughness={0.92} />
      </mesh>
      <mesh position={[0, 3.25, 0]} castShadow>
        <dodecahedronGeometry args={[1.45, 1]} />
        <meshStandardMaterial color={theme.treeLeaf1} roughness={0.84} />
      </mesh>
      <mesh position={[1.1, 2.95, 0.2]} scale={[1.1, 0.62, 1.0]} castShadow>
        <dodecahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color={theme.treeLeaf2} roughness={0.84} />
      </mesh>
      <mesh position={[-1.05, 2.75, -0.25]} scale={[1.05, 0.58, 1.0]} castShadow>
        <dodecahedronGeometry args={[0.98, 1]} />
        <meshStandardMaterial color={theme.treeLeaf3} roughness={0.84} />
      </mesh>
    </group>
  );
}

function StoneLanternOrBrazier({
  position,
  isBrazier,
}: {
  position: [number, number, number];
  isBrazier?: boolean;
}) {
  const flameRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (flameRef.current) {
      const s = 0.9 + Math.sin(clock.getElapsedTime() * 7 + position[0]) * 0.18;
      flameRef.current.scale.set(1, s, 1);
    }
  });

  if (isBrazier) {
    return (
      <group position={position}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.52, 1.1, 8]} />
          <meshStandardMaterial color="#2b2d33" metalness={0.65} roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.62, 0.36, 0.45, 8]} />
          <meshStandardMaterial color="#212328" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh ref={flameRef} position={[0, 1.72, 0]}>
          <coneGeometry args={[0.38, 0.82, 7]} />
          <meshStandardMaterial
            color="#ff9933"
            emissive="#ff5500"
            emissiveIntensity={2.0}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group position={position}>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.52, 0.5, 6]} />
        <meshStandardMaterial color="#9c9385" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.22, 1.15, 6]} />
        <meshStandardMaterial color="#c4bcb0" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.82, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.42, 6]} />
        <meshStandardMaterial
          color="#ffda93"
          emissive="#ffae42"
          emissiveIntensity={1.25}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, 2.22, 0]} castShadow>
        <coneGeometry args={[0.56, 0.44, 6]} />
        <meshStandardMaterial color="#9c9385" roughness={0.82} />
      </mesh>
    </group>
  );
}

function RoyalBanner({
  position,
  color,
  isTaegeukgi,
}: {
  position: [number, number, number];
  color: string;
  isTaegeukgi?: boolean;
}) {
  const clothRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (clothRef.current) {
      clothRef.current.rotation.y =
        Math.sin(clock.getElapsedTime() * 2.2 + position[0]) * 0.18;
    }
  });
  return (
    <group position={position}>
      <mesh position={[0, 2.3, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.07, 4.6, 8]} />
        <meshStandardMaterial color="#4e3626" roughness={0.7} />
      </mesh>
      <mesh position={[0, 4.65, 0]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial color="#c99b49" metalness={0.7} roughness={0.3} />
      </mesh>
      <group ref={clothRef} position={[0.55, 3.65, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.05, 1.25, 0.04]} />
          <meshStandardMaterial
            color={isTaegeukgi ? "#f7f4ee" : color}
            roughness={0.75}
          />
        </mesh>
        {isTaegeukgi && (
          <>
            <mesh position={[0, 0, 0.025]}>
              <circleGeometry args={[0.26, 20]} />
              <meshStandardMaterial color="#c93636" roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.06, 0.028]}>
              <circleGeometry args={[0.14, 16]} />
              <meshStandardMaterial color="#234f8c" roughness={0.6} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}

function ProceduralMainHall({ theme }: { theme: BiomeTheme }) {
  return (
    <group position={[0, 0, -20]}>
      <mesh position={[0, 0.5, 0]} receiveShadow castShadow>
        <boxGeometry args={[28, 1.0, 18]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.5, -0.25]} receiveShadow castShadow>
        <boxGeometry args={[23, 1.0, 14.5]} />
        <meshStandardMaterial color={theme.pathColor} roughness={0.85} />
      </mesh>

      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={`lower-step-${i}`}
          position={[0, 0.1 + i * 0.2, 12.1 - i * 0.68]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[6.4, 0.2, 0.72]} />
          <meshStandardMaterial color={theme.pathCenterColor} roughness={0.84} />
        </mesh>
      ))}
      <mesh
        position={[0, 0.54, 10.75]}
        rotation={[0.28, 0, 0]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[1.6, 0.12, 3.7]} />
        <meshStandardMaterial color={theme.pathCenterColor} roughness={0.72} />
      </mesh>

      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`upper-step-${i}`}
          position={[0, 1.12 + i * 0.25, 8.75 - i * 0.52]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[5.6, 0.25, 0.56]} />
          <meshStandardMaterial color={theme.pathCenterColor} roughness={0.84} />
        </mesh>
      ))}

      {[-13.5, -10.2, -6.8, -3.5, 3.5, 6.8, 10.2, 13.5].map((x) => (
        <group key={`bal-post-${x}`} position={[x, 1.35, 8.85]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.75, 0.38]} />
            <meshStandardMaterial color={theme.wallColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshStandardMaterial color={theme.pathCenterColor} roughness={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position={[-8.5, 1.48, 8.85]} castShadow>
        <boxGeometry args={[10.2, 0.18, 0.24]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.85} />
      </mesh>
      <mesh position={[8.5, 1.48, 8.85]} castShadow>
        <boxGeometry args={[10.2, 0.18, 0.24]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.85} />
      </mesh>

      <mesh position={[0, 2.25, -1.2]} receiveShadow castShadow>
        <boxGeometry args={[18.8, 0.5, 10.4]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.86} />
      </mesh>
      <mesh position={[0, 4.9, -1.2]} castShadow receiveShadow>
        <boxGeometry args={[17.2, 4.8, 8.8]} />
        <meshStandardMaterial color="#efe4cd" roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.35, 3.24]}>
        <boxGeometry args={[4.4, 3.7, 0.14]} />
        <meshStandardMaterial color="#2a1912" roughness={0.7} />
      </mesh>
      <mesh position={[0, 3.55, 3.16]}>
        <boxGeometry args={[1.6, 1.4, 0.2]} />
        <meshStandardMaterial color="#c99b49" metalness={0.55} roughness={0.35} />
      </mesh>

      {[-8.4, -5.6, -2.8, 2.8, 5.6, 8.4].map((x) => (
        <React.Fragment key={`pillar-${x}`}>
          <mesh position={[x, 4.85, 3.45]} castShadow>
            <cylinderGeometry args={[0.26, 0.3, 5.0, 12]} />
            <meshStandardMaterial color={theme.pillarColor} roughness={0.68} />
          </mesh>
          <mesh position={[x, 4.85, -5.85]} castShadow>
            <cylinderGeometry args={[0.26, 0.3, 5.0, 12]} />
            <meshStandardMaterial color={theme.pillarColor} roughness={0.68} />
          </mesh>
        </React.Fragment>
      ))}

      <mesh position={[0, 7.35, -1.2]} castShadow>
        <boxGeometry args={[19.2, 0.65, 10.6]} />
        <meshStandardMaterial color={theme.eaveColor} roughness={0.72} />
      </mesh>
      <mesh position={[0, 7.0, -1.2]}>
        <boxGeometry args={[18.9, 0.22, 10.3]} />
        <meshStandardMaterial color={theme.pillarColor} roughness={0.72} />
      </mesh>
      <mesh position={[0, 8.55, -1.2]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[16.2, 2.35, 4]} />
        <meshStandardMaterial color={theme.roofColor} roughness={0.76} />
      </mesh>
      <mesh position={[0, 10.15, -1.2]} castShadow>
        <boxGeometry args={[12.8, 2.4, 6.4]} />
        <meshStandardMaterial color={theme.pillarColor} roughness={0.72} />
      </mesh>
      <mesh position={[0, 11.45, -1.2]} castShadow>
        <boxGeometry args={[14.0, 0.55, 7.6]} />
        <meshStandardMaterial color={theme.eaveColor} roughness={0.72} />
      </mesh>
      <mesh position={[0, 9.75, 2.15]} castShadow>
        <boxGeometry args={[2.9, 1.15, 0.18]} />
        <meshStandardMaterial color="#1f1a17" roughness={0.5} />
      </mesh>
      <mesh position={[0, 9.75, 2.25]}>
        <boxGeometry args={[2.6, 0.85, 0.04]} />
        <meshStandardMaterial color="#c99b49" metalness={0.65} roughness={0.32} />
      </mesh>
      <mesh position={[0, 13.05, -1.2]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[12.2, 3.0, 4]} />
        <meshStandardMaterial color={theme.roofColor} roughness={0.72} />
      </mesh>
      <mesh position={[0, 14.5, -1.2]} castShadow>
        <boxGeometry args={[8.4, 0.42, 0.52]} />
        <meshStandardMaterial color="#58606a" roughness={0.65} />
      </mesh>

      <RoyalBanner
        position={[-6.8, 2.0, 5.2]}
        color={theme.bannerColor1}
        isTaegeukgi={theme.hasTaegeukgiFlags}
      />
      <RoyalBanner
        position={[6.8, 2.0, 5.2]}
        color={theme.bannerColor2}
        isTaegeukgi={theme.hasTaegeukgiFlags}
      />
    </group>
  );
}

function ProceduralWestHall({ theme }: { theme: BiomeTheme }) {
  return (
    <group position={[-23, 0, -2]}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.8, 0.9, 15.0]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.86} />
      </mesh>
      <mesh position={[4.6, 0.95, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.16, 13.8]} />
        <meshStandardMaterial color="#7a563a" roughness={0.8} />
      </mesh>
      <mesh position={[-0.4, 2.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.8, 3.4, 13.4]} />
        <meshStandardMaterial color="#f2e6cf" roughness={0.84} />
      </mesh>
      {[-4.2, -1.4, 1.4, 4.2].map((z) => (
        <mesh key={`jip-win-${z}`} position={[4.03, 2.55, z]}>
          <boxGeometry args={[0.08, 1.85, 1.75]} />
          <meshStandardMaterial
            color="#ffe4ad"
            emissive="#f5b349"
            emissiveIntensity={0.45}
            roughness={0.6}
          />
        </mesh>
      ))}
      {[-6.2, -3.1, 0, 3.1, 6.2].map((z) => (
        <mesh key={`jip-pil-${z}`} position={[5.1, 2.65, z]} castShadow>
          <cylinderGeometry args={[0.18, 0.2, 3.4, 10]} />
          <meshStandardMaterial color={theme.pillarColor} roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0.2, 4.45, 0]} castShadow>
        <boxGeometry args={[10.8, 0.42, 14.4]} />
        <meshStandardMaterial color={theme.eaveColor} roughness={0.74} />
      </mesh>
      <mesh position={[0.2, 5.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[10.8, 2.4, 4]} />
        <meshStandardMaterial color={theme.roofColor} roughness={0.75} />
      </mesh>
    </group>
  );
}

// East Landmark 1: Sejong — Ganuidae Observatory
function ProceduralGanuidaeObservatory() {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (outerRingRef.current) outerRingRef.current.rotation.y = t * 0.25;
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x = t * 0.38;
      innerRingRef.current.rotation.z = t * 0.18;
    }
  });

  return (
    <group position={[22, 0, -2]}>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.0, 1.2, 12.0]} />
        <meshStandardMaterial color="#c4bcb0" roughness={0.88} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`obs-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial color="#d6cebf" roughness={0.85} />
        </mesh>
      ))}
      <group position={[0, 1.2, 0]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.95, 1.12, 0.9, 8]} />
          <meshStandardMaterial color="#9c9385" roughness={0.85} />
        </mesh>
        <group position={[0, 2.05, 0]}>
          <mesh ref={outerRingRef} castShadow>
            <torusGeometry args={[1.1, 0.065, 12, 36]} />
            <meshStandardMaterial color="#b58b46" metalness={0.78} roughness={0.28} />
          </mesh>
          <mesh ref={innerRingRef} rotation={[Math.PI / 3, 0, 0]} castShadow>
            <torusGeometry args={[0.82, 0.055, 12, 32]} />
            <meshStandardMaterial color="#d8b062" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.24, 16, 16]} />
            <meshStandardMaterial color="#46749e" metalness={0.5} roughness={0.35} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

// East Landmark 2: Yi Sun-sin — Turtle Ship Drydock + Ocean Fleet
function ProceduralTurtleShipDock() {
  const shipRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (shipRef.current) {
      shipRef.current.rotation.z = Math.sin(t * 1.1) * 0.03;
      shipRef.current.position.y = 1.65 + Math.sin(t * 1.4) * 0.05;
    }
  });

  return (
    <group position={[22, 0, -2]}>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.0, 1.2, 12.0]} />
        <meshStandardMaterial color="#616970" roughness={0.88} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`dock-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial color="#856b50" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 1.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.6, 10.6]} />
        <meshStandardMaterial color="#1f536e" metalness={0.4} roughness={0.18} />
      </mesh>
      <group ref={shipRef} position={[0, 1.65, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[5.8, 0.9, 2.3]} />
          <meshStandardMaterial color="#6b4a2f" roughness={0.84} />
        </mesh>
        <mesh position={[0, 0.72, 0]} scale={[1.0, 0.52, 0.96]} castShadow>
          <cylinderGeometry args={[1.15, 1.25, 5.4, 10]} />
          <meshStandardMaterial color="#3e4247" metalness={0.55} roughness={0.48} />
        </mesh>
        {[-1.8, -0.9, 0, 0.9, 1.8].map((x) => (
          <mesh key={`spike-${x}`} position={[x, 1.28, 0]}>
            <coneGeometry args={[0.11, 0.34, 5]} />
            <meshStandardMaterial color="#8a9096" metalness={0.78} roughness={0.32} />
          </mesh>
        ))}
        <group position={[3.25, 0.55, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.95, 0.65, 0.7]} />
            <meshStandardMaterial color="#c89a45" metalness={0.62} roughness={0.35} />
          </mesh>
          <mesh position={[0.45, 0.05, 0]}>
            <sphereGeometry args={[0.22, 10, 10]} />
            <meshStandardMaterial color="#b5332a" emissive="#ff6b35" emissiveIntensity={0.5} />
          </mesh>
        </group>
        <mesh position={[-0.4, 2.35, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 3.3, 8]} />
          <meshStandardMaterial color="#4e3626" roughness={0.8} />
        </mesh>
        <mesh position={[-0.4, 3.35, 0.65]} castShadow>
          <boxGeometry args={[0.06, 1.15, 1.3]} />
          <meshStandardMaterial color="#d4a955" roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

// East Landmark 3: Jeongjo — Animated Geojunggi Crane
function ProceduralGeojunggiPlatform() {
  const stoneRef = useRef<THREE.Mesh>(null);
  const wheelRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (stoneRef.current) stoneRef.current.position.y = 1.9 + Math.sin(t * 1.0) * 0.45;
    if (wheelRef.current) wheelRef.current.rotation.z = t * 0.8;
  });

  return (
    <group position={[22, 0, -2]}>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.0, 1.2, 12.0]} />
        <meshStandardMaterial color="#878d96" roughness={0.88} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`geo-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial color="#aeb3ba" roughness={0.85} />
        </mesh>
      ))}
      <group position={[0, 1.2, 0]}>
        {[
          [-1.3, 0, -1.1, 0.22, -0.18],
          [1.3, 0, -1.1, 0.22, 0.18],
          [-1.3, 0, 1.1, -0.22, -0.18],
          [1.3, 0, 1.1, -0.22, 0.18],
        ].map(([x, y, z, rx, rz], idx) => (
          <mesh
            key={`beam-${idx}`}
            position={[x * 0.72, y + 2.1, z * 0.72]}
            rotation={[rx, 0, rz]}
            castShadow
          >
            <boxGeometry args={[0.24, 4.4, 0.24]} />
            <meshStandardMaterial color="#6e4b2e" roughness={0.86} />
          </mesh>
        ))}
        <mesh position={[0, 4.1, 0]} castShadow>
          <boxGeometry args={[2.3, 0.32, 0.4]} />
          <meshStandardMaterial color="#583a22" roughness={0.84} />
        </mesh>
        <mesh ref={wheelRef} position={[0, 3.7, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.26, 16]} />
          <meshStandardMaterial color="#b58a48" metalness={0.55} roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.75, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 2.1, 8]} />
          <meshStandardMaterial color="#d2be96" roughness={0.95} />
        </mesh>
        <mesh ref={stoneRef} position={[0, 1.9, 0]} castShadow>
          <boxGeometry args={[1.45, 0.92, 1.1]} />
          <meshStandardMaterial color="#ccc4b6" roughness={0.86} />
        </mesh>
      </group>
    </group>
  );
}

// East Landmark 4: Gwanggaeto — Towering 6.4m Gwanggaeto Stele Monument + War Braziers
function ProceduralGwanggaetoStele() {
  return (
    <group position={[22, 0, -2]}>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.0, 1.2, 12.0]} />
        <meshStandardMaterial color="#3c4047" roughness={0.9} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`stele-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial color="#585e68" roughness={0.86} />
        </mesh>
      ))}
      {/* Giant Basalt Stele Pedestal & 6.4m Monolith */}
      <group position={[0, 1.2, 0]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[3.0, 0.8, 2.6]} />
          <meshStandardMaterial color="#4a4e57" roughness={0.9} />
        </mesh>
        <mesh position={[0, 3.8, 0]} castShadow>
          <boxGeometry args={[1.65, 6.2, 1.35]} />
          <meshStandardMaterial color="#5c5952" roughness={0.92} />
        </mesh>
        {/* Golden Engraved Inscription Face */}
        <mesh position={[-0.84, 3.9, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.98, 4.8]} />
          <meshStandardMaterial
            color="#d8b058"
            emissive="#c98f32"
            emissiveIntensity={0.35}
            roughness={0.5}
          />
        </mesh>
        <StoneLanternOrBrazier position={[-2.6, 0, -3.4]} isBrazier />
        <StoneLanternOrBrazier position={[-2.6, 0, 3.4]} isBrazier />
      </group>
    </group>
  );
}

// East Landmark 5: Yu Gwan-sun — Giant Taegeukgi Monument & Maebongsan Signal Torch
function ProceduralTaegeukgiMonument() {
  const flagRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (flagRef.current) {
      flagRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 2.4) * 0.16;
    }
  });

  return (
    <group position={[22, 0, -2]}>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.0, 1.2, 12.0]} />
        <meshStandardMaterial color="#c4b59c" roughness={0.88} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`tg-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial color="#d9ccb6" roughness={0.85} />
        </mesh>
      ))}
      <group position={[0, 1.2, 0]}>
        {/* Tall Flagpole & Fluttering Taegeukgi */}
        <mesh position={[0, 3.8, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.12, 7.6, 10]} />
          <meshStandardMaterial color="#d8d4cc" metalness={0.4} roughness={0.4} />
        </mesh>
        <group ref={flagRef} position={[1.45, 6.2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.8, 1.85, 0.05]} />
            <meshStandardMaterial color="#faf8f4" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.035]}>
            <circleGeometry args={[0.48, 24]} />
            <meshStandardMaterial color="#c93636" roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.1, 0.04]}>
            <circleGeometry args={[0.26, 20]} />
            <meshStandardMaterial color="#234f8c" roughness={0.55} />
          </mesh>
        </group>
        {/* Maebongsan Independence Signal Torch */}
        <StoneLanternOrBrazier position={[-2.4, 0, 3.2]} isBrazier />
      </group>
    </group>
  );
}

function SurroundingOceanForYiSunSin() {
  const seaRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (seaRef.current) {
      seaRef.current.position.y = -0.35 + Math.sin(clock.getElapsedTime() * 1.3) * 0.08;
    }
  });

  return (
    <group>
      {/* Vast Shimmering Namhae Ocean Surrounding Hansando Island */}
      <mesh
        ref={seaRef}
        position={[0, -0.35, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[280, 280]} />
        <meshStandardMaterial color="#1f5373" metalness={0.38} roughness={0.22} />
      </mesh>
      {/* Distant Panokseon Warships Anchored on the Horizon */}
      {[
        [-48, 0.4, -22, 0.4],
        [48, 0.4, -18, -0.5],
        [44, 0.4, 24, -0.8],
      ].map(([x, y, z, ry], idx) => (
        <group key={`ship-${idx}`} position={[x, y, z]} rotation={[0, ry, 0]}>
          <mesh>
            <boxGeometry args={[7.5, 1.4, 2.8]} />
            <meshStandardMaterial color="#5c4028" roughness={0.85} />
          </mesh>
          <mesh position={[0, 3.0, 0]}>
            <boxGeometry args={[0.12, 4.2, 2.4]} />
            <meshStandardMaterial color="#ede4d3" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function LotusPondOrBasin({ heroId }: { heroId: HeroId }) {
  const waterRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (waterRef.current) {
      waterRef.current.position.y =
        0.04 + Math.sin(clock.getElapsedTime() * 1.4) * 0.015;
    }
  });

  const waterColor =
    heroId === "yisunsin"
      ? "#1e5170"
      : heroId === "gwanggaeto"
        ? "#8ca8be" // Frozen northern ice pond
        : heroId === "yugwansun"
          ? "#3b6e78"
          : "#2b5e63";

  return (
    <group>
      <mesh position={[-22.2, 0.14, 17.6]} receiveShadow>
        <boxGeometry args={[17.2, 0.28, 13.8]} />
        <meshStandardMaterial color="#8c8478" roughness={0.9} />
      </mesh>
      <mesh
        ref={waterRef}
        position={[-22.2, 0.04, 17.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[15.8, 12.4]} />
        <meshStandardMaterial
          color={waterColor}
          metalness={heroId === "gwanggaeto" ? 0.55 : 0.35}
          roughness={heroId === "gwanggaeto" ? 0.12 : 0.18}
        />
      </mesh>
      <mesh position={[-22.2, 0.35, 17.6]} castShadow receiveShadow>
        <cylinderGeometry args={[2.2, 2.5, 0.65, 8]} />
        <meshStandardMaterial color="#b8b0a4" roughness={0.85} />
      </mesh>
    </group>
  );
}

function BiomeWeatherParticles({ theme }: { theme: BiomeTheme }) {
  const count = 110;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 19.3) % 68) - 34,
        y: ((i * 7.1) % 12) + 0.5,
        z: ((i * 23.7) % 62) - 30,
        speed: 0.4 + (i % 5) * 0.12,
        phase: i * 1.13,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const y =
        ((s.y - t * theme.particleFallSpeed * s.speed) % 12 + 12) % 12 + 0.4;
      dummy.position.set(
        s.x + Math.sin(t * s.speed + s.phase) * 1.1,
        y,
        s.z + Math.cos(t * s.speed + s.phase) * 0.9
      );
      dummy.rotation.set(t + s.phase, t * 0.8, s.phase);
      const scale = 0.075 + Math.sin(t * 2 + s.phase) * 0.02;
      dummy.scale.set(scale, scale * 0.5, scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color={theme.particleColor} transparent opacity={0.78} />
    </instancedMesh>
  );
}

function WorldRelicsAndObjectiveBeam() {
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const currentAct = useGameStore((s) => s.currentAct);
  const inspectedRelicIds = useGameStore((s) => s.inspectedRelicIds);
  const beamRef = useRef<THREE.Mesh>(null);

  const chapter = getHeroChapter(selectedHeroId);
  const activeScene = chapter.scenes.find((s) => s.actNumber === currentAct);

  useFrame(({ clock }) => {
    if (beamRef.current) {
      const pulse = 0.85 + Math.sin(clock.getElapsedTime() * 3.0) * 0.2;
      beamRef.current.scale.set(pulse, 1, pulse);
    }
  });

  return (
    <group>
      {chapter.relics.map((relic) => {
        const done = inspectedRelicIds.includes(relic.id);
        const isAct4Altar = Boolean(relic.isMainTrigger);
        const accentColor = isAct4Altar
          ? currentAct === 4
            ? "#ffcf66"
            : "#9c8e78"
          : done
            ? "#4ea593"
            : "#e6b85c";

        return (
          <group key={relic.id} position={relic.position}>
            {isAct4Altar && (
              <group>
                <mesh position={[0, 0.55, 0]} castShadow>
                  <boxGeometry args={[1.45, 1.1, 0.85]} />
                  <meshStandardMaterial color={chapter.themeColor} roughness={0.65} />
                </mesh>
                <mesh position={[0, 1.16, 0]}>
                  <boxGeometry args={[1.0, 0.08, 0.56]} />
                  <meshStandardMaterial
                    color="#f6e7c5"
                    emissive="#ffd67a"
                    emissiveIntensity={currentAct === 4 ? 0.55 : 0.12}
                  />
                </mesh>
              </group>
            )}

            {relic.position[0] < -10 && (
              <mesh position={[0, 0.45, 0]} castShadow>
                <boxGeometry args={[0.9, 0.55, 0.65]} />
                <meshStandardMaterial color="#6e4b30" roughness={0.8} />
              </mesh>
            )}

            <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.85, 1.12, 24]} />
              <meshBasicMaterial
                color={accentColor}
                transparent
                opacity={done ? 0.32 : 0.78}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}

      {activeScene && (
        <mesh
          ref={beamRef}
          position={[
            activeScene.targetPosition[0],
            activeScene.targetPosition[1] + 4.0,
            activeScene.targetPosition[2],
          ]}
        >
          <cylinderGeometry args={[0.16, 0.55, 8.0, 16, 1, true]} />
          <meshBasicMaterial
            color={chapter.themeColor}
            transparent
            opacity={0.22}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

export function GyeongbokgungWorld() {
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const theme = BIOME_THEMES[selectedHeroId] ?? BIOME_THEMES.sejong;

  return (
    <group>
      <color attach="background" args={[theme.sky]} />
      <fog attach="fog" args={[theme.fog, 42, 120]} />

      <ambientLight intensity={theme.ambientIntensity} color="#fff5e6" />
      <hemisphereLight args={["#ffe9c8", "#4d4740", 0.55]} />
      <directionalLight
        position={[30, 32, 18]}
        intensity={theme.sunIntensity}
        color={theme.sunColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-camera-near={4}
        shadow-camera-far={120}
        shadow-bias={-0.0005}
      />

      {/* Surrounding Ocean for Yi Sun-sin OR Extended Ground for Land Chapters */}
      {theme.hasOceanSurround ? (
        <>
          <SurroundingOceanForYiSunSin />
          {/* Island Fortress Ground Deck */}
          <mesh position={[0, -0.15, -1.5]} receiveShadow>
            <boxGeometry args={[72, 0.3, 66]} />
            <meshStandardMaterial color={theme.groundColor} roughness={0.92} />
          </mesh>
        </>
      ) : (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[160, 160]} />
          <meshStandardMaterial color={theme.groundColor} roughness={0.94} />
        </mesh>
      )}

      {/* Central Pathway / Wooden Pier / Cobblestone Lane */}
      <mesh position={[0, 0.025, 10.2]} receiveShadow>
        <boxGeometry args={[6.4, 0.05, 36.5]} />
        <meshStandardMaterial color={theme.pathColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.04, 10.2]} receiveShadow>
        <boxGeometry args={[2.0, 0.04, 36.5]} />
        <meshStandardMaterial color={theme.pathCenterColor} roughness={0.82} />
      </mesh>

      {/* Courtyard Rank Stones / Bollards */}
      {[-3, 1, 5, 9, 13, 17].map((z, idx) => (
        <React.Fragment key={`rank-stone-${z}`}>
          <mesh position={[-5.2, 0.62, z]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 1.24, 0.34]} />
            <meshStandardMaterial
              color={idx === 2 ? "#e2d4b5" : theme.wallColor}
              roughness={0.86}
            />
          </mesh>
          <mesh position={[5.2, 0.62, z]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 1.24, 0.34]} />
            <meshStandardMaterial color={theme.wallColor} roughness={0.86} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Main North Hall */}
      <OptionalGlbModel
        assetKey="geunjeongjeon"
        fallback={<ProceduralMainHall theme={theme} />}
      />

      {/* West Hall */}
      <OptionalGlbModel
        assetKey="jiphyeonjeon"
        fallback={<ProceduralWestHall theme={theme} />}
      />

      {/* 5 Hero-Unique East Signature Landmarks */}
      {selectedHeroId === "sejong" && (
        <OptionalGlbModel
          assetKey="honcheoni"
          fallback={<ProceduralGanuidaeObservatory />}
        />
      )}
      {selectedHeroId === "yisunsin" && <ProceduralTurtleShipDock />}
      {selectedHeroId === "jeongjo" && <ProceduralGeojunggiPlatform />}
      {selectedHeroId === "gwanggaeto" && <ProceduralGwanggaetoStele />}
      {selectedHeroId === "yugwansun" && <ProceduralTaegeukgiMonument />}

      {/* Southwest Pond / Ice Basin / Harbor Pool + Signature Tree */}
      <LotusPondOrBasin heroId={selectedHeroId} />
      <BiomeTree position={[-22.2, 0.65, 17.6]} scale={0.95} theme={theme} />

      {/* Perimeter Walls (Lower sea parapet for Yi Sun-sin, crenelated fortress for Jeongjo/Gwanggaeto) */}
      <mesh
        position={[0, theme.hasOceanSurround ? 1.0 : 2.2, -33.5]}
        castShadow
        receiveShadow
      >
        <boxGeometry
          args={[72, theme.hasOceanSurround ? 2.0 : 4.4, 1.4]}
        />
        <meshStandardMaterial color={theme.wallColor} roughness={0.9} />
      </mesh>
      {!theme.hasOceanSurround && (
        <mesh position={[0, 4.65, -33.5]} castShadow>
          <boxGeometry args={[73, 0.65, 2.2]} />
          <meshStandardMaterial color={theme.roofColor} roughness={0.78} />
        </mesh>
      )}
      {/* West & East Perimeter Walls */}
      {([-35.5, 35.5] as const).map((wx) => (
        <group key={`wall-${wx}`}>
          <mesh
            position={[wx, theme.hasOceanSurround ? 0.9 : 2.2, -1.5]}
            castShadow
            receiveShadow
          >
            <boxGeometry
              args={[1.4, theme.hasOceanSurround ? 1.8 : 4.4, 65]}
            />
            <meshStandardMaterial color={theme.wallColor} roughness={0.9} />
          </mesh>
          {theme.hasCrenelations &&
            [-28, -20, -12, -4, 4, 12, 20, 26].map((cz) => (
              <mesh
                key={`crenel-${wx}-${cz}`}
                position={[wx, 4.95, cz]}
                castShadow
              >
                <boxGeometry args={[1.6, 1.1, 4.2]} />
                <meshStandardMaterial color={theme.wallColor} roughness={0.9} />
              </mesh>
            ))}
        </group>
      ))}

      {/* South Gate */}
      <group position={[0, 0, 30.2]}>
        <mesh position={[-20, 2.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[32, 4.0, 1.4]} />
          <meshStandardMaterial color={theme.wallColor} roughness={0.9} />
        </mesh>
        <mesh position={[20, 2.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[32, 4.0, 1.4]} />
          <meshStandardMaterial color={theme.wallColor} roughness={0.9} />
        </mesh>
        <mesh position={[-4.5, 2.6, 0]} castShadow>
          <boxGeometry args={[1.6, 5.2, 2.4]} />
          <meshStandardMaterial color={theme.pillarColor} roughness={0.72} />
        </mesh>
        <mesh position={[4.5, 2.6, 0]} castShadow>
          <boxGeometry args={[1.6, 5.2, 2.4]} />
          <meshStandardMaterial color={theme.pillarColor} roughness={0.72} />
        </mesh>
        <mesh position={[0, 5.4, 0]} castShadow>
          <boxGeometry args={[14.5, 1.2, 4.2]} />
          <meshStandardMaterial color={theme.eaveColor} roughness={0.72} />
        </mesh>
        <mesh position={[0, 7.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[11.2, 2.5, 4]} />
          <meshStandardMaterial color={theme.roofColor} roughness={0.74} />
        </mesh>
      </group>

      {/* Distant Mountain Peaks (with Snow Caps for Gwanggaeto!) */}
      <group position={[0, -1, -68]}>
        {[
          [0, 14, -10, 34, 30],
          [-28, 10, -4, 26, 22],
          [30, 11, -6, 28, 24],
        ].map(([x, y, z, r, h], idx) => (
          <group key={`mtn-${idx}`} position={[x, y, z]}>
            <mesh>
              <coneGeometry args={[r, h, 7]} />
              <meshStandardMaterial color={theme.mountainColor} roughness={0.98} />
            </mesh>
            {theme.snowCap && (
              <mesh position={[0, h * 0.28, 0]}>
                <coneGeometry args={[r * 0.45, h * 0.46, 7]} />
                <meshStandardMaterial color="#e8f0f6" roughness={0.85} />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* Lanterns OR Blazing War Braziers */}
      <StoneLanternOrBrazier
        position={[-9.5, 0, -7.0]}
        isBrazier={theme.hasWarBraziers}
      />
      <StoneLanternOrBrazier
        position={[9.5, 0, -7.0]}
        isBrazier={theme.hasWarBraziers}
      />
      <StoneLanternOrBrazier
        position={[-9.5, 0, 12.0]}
        isBrazier={theme.hasWarBraziers}
      />
      <StoneLanternOrBrazier
        position={[9.5, 0, 12.0]}
        isBrazier={theme.hasWarBraziers}
      />

      {/* Taegeukgi Flags lining the 1919 Market Square */}
      {theme.hasTaegeukgiFlags && (
        <>
          <RoyalBanner position={[-9.5, 0, 2.0]} color="#fff" isTaegeukgi />
          <RoyalBanner position={[9.5, 0, 2.0]} color="#fff" isTaegeukgi />
          <RoyalBanner position={[-9.5, 0, 21.0]} color="#fff" isTaegeukgi />
          <RoyalBanner position={[9.5, 0, 21.0]} color="#fff" isTaegeukgi />
        </>
      )}

      {/* Biome-Specific Trees (Pines / Crimson Maples / Snowy Firs / Pink Cherry Blossoms) */}
      <BiomeTree position={[-24.0, 0, -17.5]} scale={1.25} theme={theme} />
      <BiomeTree position={[-19.5, 0, -23.0]} scale={1.05} theme={theme} />
      <BiomeTree position={[22.5, 0, -18.5]} scale={1.2} theme={theme} />
      <BiomeTree position={[26.5, 0, 14.5]} scale={1.3} theme={theme} />
      <BiomeTree position={[20.0, 0, 21.0]} scale={1.1} theme={theme} />

      <BiomeWeatherParticles theme={theme} />
      <WorldRelicsAndObjectiveBeam />
    </group>
  );
}
