"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getHeroChapter } from "@/data/chapters";
import { CHRONO_RIFTS_BY_HERO } from "@/data/chronoLegacy";
import { soundEngine } from "@/lib/audio/soundEngine";
import {
  getWorldTextures,
  type WorldTextureBundle,
} from "@/lib/textures/worldTextures";
import {
  useGameStore,
  type LightingMode,
  type WeatherMode,
} from "@/store/gameStore";
import type { HeroId } from "@/types/game";
import { OptionalGlbModel } from "./OptionalGlbModel";

interface BiomeTheme {
  sky: string;
  skyZenith: string;
  skyHorizon: string;
  fog: string;
  sunColor: string;
  sunIntensity: number;
  ambientIntensity: number;
  hemiSky: string;
  hemiGround: string;
  rimColor: string;
  groundColor: string;
  pathColor: string;
  pathCenterColor: string;
  wallColor: string;
  roofColor: string;
  pillarColor: string;
  eaveColor: string;
  mountainColor: string;
  mountainFarColor: string;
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
  // 1. 세종대왕 — 황금빛 경복궁 (따뜻한 아침 햇살과 푸른 하늘 그라데이션)
  sejong: {
    sky: "#d6b99c",
    skyZenith: "#5a82ad",
    skyHorizon: "#ecd2b2",
    fog: "#e0c8ad",
    sunColor: "#ffdcad",
    sunIntensity: 2.15,
    ambientIntensity: 0.72,
    hemiSky: "#cfe3ff",
    hemiGround: "#7a6855",
    rimColor: "#ffe4bd",
    groundColor: "#cbc1b1",
    pathColor: "#ded6c8",
    pathCenterColor: "#ece4d6",
    wallColor: "#dfd6c7",
    roofColor: "#464d56",
    pillarColor: "#9e2d24",
    eaveColor: "#2b6557",
    mountainColor: "#5e726b",
    mountainFarColor: "#8ea09c",
    treeLeaf1: "#2a5238",
    treeLeaf2: "#386847",
    treeLeaf3: "#21422c",
    particleColor: "#ffe4a1",
    particleFallSpeed: 0.25,
    bannerColor1: "#b93a2e",
    bannerColor2: "#2f668c",
  },
  // 2. 충무공 이순신 — 푸른 남해 바다 위의 한산도 통제영
  yisunsin: {
    sky: "#7ea8c9",
    skyZenith: "#2d6599",
    skyHorizon: "#bdd8ec",
    fog: "#a6c7de",
    sunColor: "#fff1d9",
    sunIntensity: 2.25,
    ambientIntensity: 0.76,
    hemiSky: "#c4e4ff",
    hemiGround: "#3b596b",
    rimColor: "#d6f0ff",
    groundColor: "#838b91",
    pathColor: "#9a7d5e",
    pathCenterColor: "#ae8f6d",
    wallColor: "#6e777e",
    roofColor: "#333f4a",
    pillarColor: "#63412b",
    eaveColor: "#275466",
    mountainColor: "#4b6b7d",
    mountainFarColor: "#7e9fb3",
    treeLeaf1: "#234f44",
    treeLeaf2: "#306457",
    treeLeaf3: "#1c3f36",
    particleColor: "#e6f6ff",
    particleFallSpeed: 0.35,
    bannerColor1: "#1f2730",
    bannerColor2: "#d5a956",
    hasOceanSurround: true,
  },
  // 3. 정조대왕 — 가을 단풍 석양의 수원 화성 성곽
  jeongjo: {
    sky: "#c78562",
    skyZenith: "#556488",
    skyHorizon: "#eda678",
    fog: "#d89c78",
    sunColor: "#ffc282",
    sunIntensity: 2.3,
    ambientIntensity: 0.7,
    hemiSky: "#ffd9ba",
    hemiGround: "#6c4c3f",
    rimColor: "#ffb87a",
    groundColor: "#9fa3aa",
    pathColor: "#babec4",
    pathCenterColor: "#d0d4da",
    wallColor: "#8b929d",
    roofColor: "#3c434d",
    pillarColor: "#8c2c24",
    eaveColor: "#2e5463",
    mountainColor: "#755248",
    mountainFarColor: "#a87e6d",
    treeLeaf1: "#c43f26",
    treeLeaf2: "#e3742d",
    treeLeaf3: "#942818",
    particleColor: "#f06a43",
    particleFallSpeed: 0.75,
    bannerColor1: "#213a63",
    bannerColor2: "#d5a956",
    hasCrenelations: true,
  },
  // 4. 광개토대왕 — 설산과 흑석 성채의 고구려 국내성
  gwanggaeto: {
    sky: "#4f5e73",
    skyZenith: "#26364d",
    skyHorizon: "#8fa2b8",
    fog: "#74869c",
    sunColor: "#ffd9b0",
    sunIntensity: 1.95,
    ambientIntensity: 0.72,
    hemiSky: "#b8d2f0",
    hemiGround: "#47505c",
    rimColor: "#c9e0ff",
    groundColor: "#6d747e",
    pathColor: "#858d98",
    pathCenterColor: "#d8e2eb",
    wallColor: "#484e57",
    roofColor: "#2d323a",
    pillarColor: "#6e2521",
    eaveColor: "#463e3a",
    mountainColor: "#4f5d70",
    mountainFarColor: "#7b8da3",
    snowCap: true,
    treeLeaf1: "#2c4240",
    treeLeaf2: "#dce7f0",
    treeLeaf3: "#1f3231",
    particleColor: "#f2f8ff",
    particleFallSpeed: 1.15,
    bannerColor1: "#1a191c",
    bannerColor2: "#c9342b",
    hasCrenelations: true,
    hasWarBraziers: true,
  },
  // 5. 유관순 열사 — 벚꽃 흩날리는 1919년 천안 아우내 장터
  yugwansun: {
    sky: "#c6dcf0",
    skyZenith: "#5d95cc",
    skyHorizon: "#f2e1e6",
    fog: "#e4dfe6",
    sunColor: "#fff4e4",
    sunIntensity: 2.15,
    ambientIntensity: 0.84,
    hemiSky: "#e0f0ff",
    hemiGround: "#87745e",
    rimColor: "#ffe3ec",
    groundColor: "#cab290",
    pathColor: "#dcd0ba",
    pathCenterColor: "#ebe2cf",
    wallColor: "#d6c5aa",
    roofColor: "#76634a",
    pillarColor: "#735036",
    eaveColor: "#574432",
    mountainColor: "#728a7c",
    mountainFarColor: "#a2b5ac",
    treeLeaf1: "#f7bed0",
    treeLeaf2: "#ffe0ea",
    treeLeaf3: "#e89bb4",
    particleColor: "#ffcce0",
    particleFallSpeed: 0.65,
    bannerColor1: "#f7f4ee",
    bannerColor2: "#26528f",
    hasTaegeukgiFlags: true,
  },
};

function NaturalSkyDome({ theme }: { theme: BiomeTheme }) {
  const skyTexture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0.0, theme.skyZenith);
      grad.addColorStop(0.45, theme.sky);
      grad.addColorStop(0.68, theme.skyHorizon);
      grad.addColorStop(1.0, theme.fog);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [theme.skyZenith, theme.sky, theme.skyHorizon, theme.fog]);

  return (
    <group>
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[145, 28, 20]} />
        <meshBasicMaterial map={skyTexture} side={THREE.BackSide} depthWrite={false} fog={false} />
      </mesh>
      {/* Warm Sun Disc & Soft Atmospheric Halo */}
      <group position={[55, 52, -75]}>
        <mesh>
          <sphereGeometry args={[4.5, 16, 16]} />
          <meshBasicMaterial color={theme.sunColor} fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[11, 16, 16]} />
          <meshBasicMaterial
            color={theme.sunColor}
            transparent
            opacity={0.18}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function DriftingClouds({ theme }: { theme: BiomeTheme }) {
  const cloudsRef = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += dt * 0.008;
    }
  });

  const cloudPositions: [number, number, number, number][] = [
    [-46, 36, -55, 1.3],
    [34, 40, -62, 1.5],
    [-12, 44, -75, 1.2],
    [58, 34, -20, 1.1],
    [-58, 35, 15, 1.25],
    [22, 38, 52, 1.15],
  ];

  return (
    <group ref={cloudsRef}>
      {cloudPositions.map(([x, y, z, s], idx) => (
        <group key={idx} position={[x, y, z]} scale={s}>
          <mesh position={[0, 0, 0]} scale={[2.4, 0.72, 1.25]}>
            <sphereGeometry args={[4.2, 12, 10]} />
            <meshBasicMaterial
              color={theme.skyHorizon}
              transparent
              opacity={0.34}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[4.2, -0.4, 0.6]} scale={[1.8, 0.62, 1.1]}>
            <sphereGeometry args={[3.4, 12, 10]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.26}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[-3.8, -0.3, -0.5]} scale={[1.7, 0.58, 1.0]}>
            <sphereGeometry args={[3.2, 12, 10]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.24}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function OrganicMountainRange({ theme }: { theme: BiomeTheme }) {
  return (
    <group position={[0, -2, -72]}>
      {/* Far Misty Horizon Mountain Layer */}
      {[
        [-58, 9, -28, 34, 24, 18],
        [-14, 13, -34, 42, 31, 22],
        [36, 11, -30, 38, 28, 20],
        [72, 8, -22, 32, 22, 18],
      ].map(([x, y, z, sx, sy, sz], idx) => (
        <mesh key={`mtn-far-${idx}`} position={[x, y, z]} scale={[sx, sy, sz]}>
          <icosahedronGeometry args={[1, 2]} />
          <meshStandardMaterial color={theme.mountainFarColor} roughness={0.98} />
        </mesh>
      ))}

      {/* Foreground Sculpted Korean Ridge (Bugaksan / Baekdu / Paldalsan) */}
      {[
        [-42, 7, -8, 26, 18, 16],
        [0, 11, -12, 32, 25, 19],
        [44, 8, -9, 28, 20, 17],
      ].map(([x, y, z, sx, sy, sz], idx) => (
        <group key={`mtn-near-${idx}`} position={[x, y, z]}>
          <mesh scale={[sx, sy, sz]}>
            <icosahedronGeometry args={[1, 2]} />
            <meshStandardMaterial color={theme.mountainColor} roughness={0.96} />
          </mesh>
          {theme.snowCap && (
            <mesh position={[0, sy * 0.42, 0]} scale={[sx * 0.62, sy * 0.52, sz * 0.62]}>
              <icosahedronGeometry args={[1, 2]} />
              <meshStandardMaterial color="#e8f1f8" roughness={0.86} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function BiomeTree({
  position,
  scale = 1,
  theme,
  textures,
}: {
  position: [number, number, number];
  scale?: number;
  theme: BiomeTheme;
  textures: WorldTextureBundle;
}) {
  const canopyRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (canopyRef.current) {
      const t = clock.getElapsedTime();
      canopyRef.current.rotation.z = Math.sin(t * 1.1 + position[0]) * 0.028;
      canopyRef.current.rotation.x = Math.cos(t * 0.85 + position[2]) * 0.018;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Ground Contact Shadow under Tree */}
      <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial
          map={textures.contactShadow}
          transparent
          opacity={0.62}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 1.4, 0]} rotation={[0.05, 0, 0.07]} castShadow>
        <cylinderGeometry args={[0.2, 0.38, 2.9, 10]} />
        <meshStandardMaterial map={textures.bark} color="#7d5e48" roughness={0.94} />
      </mesh>
      <mesh position={[0.48, 2.55, 0.12]} rotation={[0, 0, -0.52]} castShadow>
        <cylinderGeometry args={[0.1, 0.18, 1.65, 8]} />
        <meshStandardMaterial map={textures.bark} color="#7d5e48" roughness={0.94} />
      </mesh>
      <mesh position={[-0.42, 2.38, -0.15]} rotation={[0.1, 0, 0.5]} castShadow>
        <cylinderGeometry args={[0.09, 0.16, 1.55, 8]} />
        <meshStandardMaterial map={textures.bark} color="#7d5e48" roughness={0.94} />
      </mesh>
      {/* Smooth Multi-Clustered Organic Canopy with Gentle Breeze Sway */}
      <group ref={canopyRef}>
        <mesh position={[0, 3.35, 0]} scale={[1.2, 0.78, 1.15]} castShadow>
          <icosahedronGeometry args={[1.38, 2]} />
          <meshStandardMaterial color={theme.treeLeaf1} roughness={0.88} />
        </mesh>
        <mesh position={[1.15, 2.95, 0.25]} scale={[1.15, 0.65, 1.05]} castShadow>
          <icosahedronGeometry args={[1.05, 2]} />
          <meshStandardMaterial color={theme.treeLeaf2} roughness={0.86} />
        </mesh>
        <mesh position={[-1.1, 2.8, -0.25]} scale={[1.1, 0.62, 1.0]} castShadow>
          <icosahedronGeometry args={[0.98, 2]} />
          <meshStandardMaterial color={theme.treeLeaf3} roughness={0.88} />
        </mesh>
        <mesh position={[0.35, 3.85, -0.35]} scale={[1.0, 0.68, 0.95]} castShadow>
          <icosahedronGeometry args={[0.95, 2]} />
          <meshStandardMaterial color={theme.treeLeaf2} roughness={0.85} />
        </mesh>
        <mesh position={[-0.4, 3.45, 0.75]} scale={[0.95, 0.6, 0.95]} castShadow>
          <icosahedronGeometry args={[0.88, 2]} />
          <meshStandardMaterial color={theme.treeLeaf1} roughness={0.87} />
        </mesh>
      </group>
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

  const textures = useMemo(() => getWorldTextures(), []);

  if (isBrazier) {
    return (
      <group position={position}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.52, 1.1, 8]} />
          <meshStandardMaterial
            map={textures.carvedGranite}
            bumpMap={textures.carvedGraniteBump}
            bumpScale={0.04}
            color="#353840"
            metalness={0.62}
            roughness={0.44}
          />
        </mesh>
        <mesh position={[0, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.62, 0.36, 0.45, 8]} />
          <meshStandardMaterial color="#212328" metalness={0.72} roughness={0.38} />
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
        <meshStandardMaterial
          map={textures.carvedGranite}
          bumpMap={textures.carvedGraniteBump}
          bumpScale={0.055}
          color="#a89f91"
          roughness={0.86}
        />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.22, 1.15, 6]} />
        <meshStandardMaterial
          map={textures.carvedGranite}
          bumpMap={textures.carvedGraniteBump}
          bumpScale={0.055}
          color="#cbc3b6"
          roughness={0.84}
        />
      </mesh>
      <mesh position={[0, 1.82, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.42, 6]} />
        <meshStandardMaterial
          map={textures.hanjiWindow}
          color="#ffda93"
          emissive="#ffae42"
          emissiveIntensity={1.25}
          roughness={0.45}
        />
      </mesh>
      <mesh position={[0, 2.22, 0]} castShadow>
        <coneGeometry args={[0.56, 0.44, 6]} />
        <meshStandardMaterial
          map={textures.carvedGranite}
          bumpMap={textures.carvedGraniteBump}
          bumpScale={0.055}
          color="#a49b8d"
          roughness={0.82}
        />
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
  const textures = useMemo(() => getWorldTextures(), []);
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
        <meshStandardMaterial
          map={textures.lacqueredWood}
          bumpMap={textures.lacqueredWoodBump}
          bumpScale={0.04}
          color="#5c3e2a"
          roughness={0.68}
        />
      </mesh>
      <mesh position={[0, 4.65, 0]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial color="#c99b49" metalness={0.75} roughness={0.28} />
      </mesh>
      <group ref={clothRef} position={[0.62, 3.65, 0]}>
        <mesh castShadow>
          <boxGeometry args={[isTaegeukgi ? 1.32 : 1.05, isTaegeukgi ? 0.9 : 1.25, 0.035]} />
          <meshStandardMaterial
            map={isTaegeukgi ? textures.taegeukgiFlag : textures.silkBanner}
            color={isTaegeukgi ? "#ffffff" : color}
            roughness={0.72}
          />
        </mesh>
      </group>
    </group>
  );
}

function ProceduralMainHall({
  theme,
  textures,
}: {
  theme: BiomeTheme;
  textures: WorldTextureBundle;
}) {
  return (
    <group position={[0, 0, -20]}>
      {/* Lower Woldae Dressed Masonry Base + Granite Flagstone Top Deck */}
      <mesh position={[0, 0.5, 0]} receiveShadow castShadow>
        <boxGeometry args={[28, 1.0, 18]} />
        <meshStandardMaterial
          map={textures.stoneWall}
          bumpMap={textures.stoneWallBump}
          bumpScale={0.075}
          color={theme.wallColor}
          roughness={0.86}
        />
      </mesh>
      <mesh
        position={[0, 1.006, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[27.9, 17.9]} />
        <meshStandardMaterial
          map={textures.terraceDeck}
          bumpMap={textures.terraceDeckBump}
          bumpScale={0.055}
          color={theme.pathColor}
          roughness={0.84}
        />
      </mesh>

      {/* Upper Woldae Dressed Masonry Base + Granite Flagstone Top Deck */}
      <mesh position={[0, 1.5, -0.25]} receiveShadow castShadow>
        <boxGeometry args={[23, 1.0, 14.5]} />
        <meshStandardMaterial
          map={textures.stoneWall}
          bumpMap={textures.stoneWallBump}
          bumpScale={0.07}
          color={theme.wallColor}
          roughness={0.85}
        />
      </mesh>
      <mesh
        position={[0, 2.006, -0.25]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[22.9, 14.4]} />
        <meshStandardMaterial
          map={textures.terraceDeck}
          bumpMap={textures.terraceDeckBump}
          bumpScale={0.05}
          color={theme.pathCenterColor}
          roughness={0.82}
        />
      </mesh>

      {/* Carved Granite Lower Stairs & Royal Dapdo Ramp */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={`lower-step-${i}`}
          position={[0, 0.1 + i * 0.2, 12.1 - i * 0.68]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[6.4, 0.2, 0.72]} />
          <meshStandardMaterial
            map={textures.carvedGranite}
            bumpMap={textures.carvedGraniteBump}
            bumpScale={0.055}
            color={theme.pathCenterColor}
            roughness={0.82}
          />
        </mesh>
      ))}
      <mesh
        position={[0, 0.54, 10.75]}
        rotation={[0.28, 0, 0]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[1.6, 0.12, 3.7]} />
        <meshStandardMaterial
          map={textures.carvedGranite}
          bumpMap={textures.carvedGraniteBump}
          bumpScale={0.06}
          color={theme.pathCenterColor}
          roughness={0.76}
        />
      </mesh>

      {/* Carved Granite Upper Stairs */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`upper-step-${i}`}
          position={[0, 1.12 + i * 0.25, 8.75 - i * 0.52]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[5.6, 0.25, 0.56]} />
          <meshStandardMaterial
            map={textures.carvedGranite}
            bumpMap={textures.carvedGraniteBump}
            bumpScale={0.055}
            color={theme.pathCenterColor}
            roughness={0.82}
          />
        </mesh>
      ))}

      {/* Carved Granite Balustrade Posts, Lotus Finials & Rails (난간석) */}
      {[-13.5, -10.2, -6.8, -3.5, 3.5, 6.8, 10.2, 13.5].map((x) => (
        <group key={`bal-post-${x}`} position={[x, 1.35, 8.85]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.75, 0.38]} />
            <meshStandardMaterial
              map={textures.carvedGranite}
              bumpMap={textures.carvedGraniteBump}
              bumpScale={0.055}
              color={theme.wallColor}
              roughness={0.84}
            />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow>
            <sphereGeometry args={[0.2, 12, 10]} />
            <meshStandardMaterial
              map={textures.carvedGranite}
              bumpMap={textures.carvedGraniteBump}
              bumpScale={0.045}
              color={theme.pathCenterColor}
              roughness={0.78}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[-8.5, 1.48, 8.85]} castShadow receiveShadow>
        <boxGeometry args={[10.2, 0.18, 0.24]} />
        <meshStandardMaterial
          map={textures.carvedGranite}
          bumpMap={textures.carvedGraniteBump}
          bumpScale={0.05}
          color={theme.wallColor}
          roughness={0.84}
        />
      </mesh>
      <mesh position={[8.5, 1.48, 8.85]} castShadow receiveShadow>
        <boxGeometry args={[10.2, 0.18, 0.24]} />
        <meshStandardMaterial
          map={textures.carvedGranite}
          bumpMap={textures.carvedGraniteBump}
          bumpScale={0.05}
          color={theme.wallColor}
          roughness={0.84}
        />
      </mesh>

      {/* Carved Stone Main Hall Stylobate & Hanok Lime Plaster Walls */}
      <mesh position={[0, 2.25, -1.2]} receiveShadow castShadow>
        <boxGeometry args={[18.8, 0.5, 10.4]} />
        <meshStandardMaterial
          map={textures.carvedGranite}
          bumpMap={textures.carvedGraniteBump}
          bumpScale={0.06}
          color={theme.wallColor}
          roughness={0.84}
        />
      </mesh>
      <mesh position={[0, 4.9, -1.2]} castShadow receiveShadow>
        <boxGeometry args={[17.2, 4.8, 8.8]} />
        <meshStandardMaterial
          map={textures.hanokPlaster}
          bumpMap={textures.hanokPlasterBump}
          bumpScale={0.045}
          color="#f7efe0"
          roughness={0.86}
        />
      </mesh>
      {/* Lattice Hanji Doors flanking Main Hall Entrance */}
      {[-5.4, 5.4].map((wx) => (
        <mesh key={`hall-win-${wx}`} position={[wx, 4.5, 3.23]}>
          <boxGeometry args={[2.8, 2.5, 0.08]} />
          <meshStandardMaterial
            map={textures.hanjiWindow}
            emissive="#f5c064"
            emissiveIntensity={0.28}
            roughness={0.62}
          />
        </mesh>
      ))}
      <mesh position={[0, 4.35, 3.24]}>
        <boxGeometry args={[4.4, 3.7, 0.14]} />
        <meshStandardMaterial
          map={textures.lacqueredWood}
          bumpMap={textures.lacqueredWoodBump}
          bumpScale={0.05}
          color="#382218"
          roughness={0.62}
        />
      </mesh>
      <mesh position={[0, 3.55, 3.16]}>
        <boxGeometry args={[1.6, 1.4, 0.2]} />
        <meshStandardMaterial color="#d4a44e" metalness={0.65} roughness={0.3} />
      </mesh>

      {/* Monumental Red-Lacquered Pine Columns with Granite Plinth Stones (주춧돌) */}
      {[-8.4, -5.6, -2.8, 2.8, 5.6, 8.4].map((x) => (
        <React.Fragment key={`pillar-${x}`}>
          <mesh position={[x, 2.56, 3.45]} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.44, 0.22, 12]} />
            <meshStandardMaterial
              map={textures.carvedGranite}
              bumpMap={textures.carvedGraniteBump}
              bumpScale={0.05}
              color="#cfc7b8"
              roughness={0.84}
            />
          </mesh>
          <mesh position={[x, 4.92, 3.45]} castShadow>
            <cylinderGeometry args={[0.26, 0.3, 4.85, 16]} />
            <meshStandardMaterial
              map={textures.lacqueredWood}
              bumpMap={textures.lacqueredWoodBump}
              bumpScale={0.06}
              color={theme.pillarColor}
              roughness={0.54}
            />
          </mesh>
          <mesh position={[x, 2.56, -5.85]} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.44, 0.22, 12]} />
            <meshStandardMaterial
              map={textures.carvedGranite}
              bumpMap={textures.carvedGraniteBump}
              bumpScale={0.05}
              color="#cfc7b8"
              roughness={0.84}
            />
          </mesh>
          <mesh position={[x, 4.92, -5.85]} castShadow>
            <cylinderGeometry args={[0.26, 0.3, 4.85, 16]} />
            <meshStandardMaterial
              map={textures.lacqueredWood}
              bumpMap={textures.lacqueredWoodBump}
              bumpScale={0.06}
              color={theme.pillarColor}
              roughness={0.54}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Dancheong Painted Eaves & Fluted Giwa Roof Tiers */}
      <mesh position={[0, 7.35, -1.2]} castShadow>
        <boxGeometry args={[19.2, 0.65, 10.6]} />
        <meshStandardMaterial
          map={textures.dancheongEave}
          color="#e8ece9"
          roughness={0.66}
        />
      </mesh>
      <mesh position={[0, 7.0, -1.2]}>
        <boxGeometry args={[18.9, 0.22, 10.3]} />
        <meshStandardMaterial
          map={textures.lacqueredWood}
          bumpMap={textures.lacqueredWoodBump}
          bumpScale={0.04}
          color={theme.pillarColor}
          roughness={0.58}
        />
      </mesh>
      <mesh position={[0, 8.55, -1.2]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[16.2, 2.35, 4]} />
        <meshStandardMaterial
          map={textures.giwaRoof}
          bumpMap={textures.giwaBump}
          bumpScale={0.11}
          color={theme.roofColor}
          roughness={0.66}
        />
      </mesh>
      <mesh position={[0, 10.15, -1.2]} castShadow>
        <boxGeometry args={[12.8, 2.4, 6.4]} />
        <meshStandardMaterial
          map={textures.lacqueredWood}
          bumpMap={textures.lacqueredWoodBump}
          bumpScale={0.05}
          color={theme.pillarColor}
          roughness={0.6}
        />
      </mesh>
      <mesh position={[0, 11.45, -1.2]} castShadow>
        <boxGeometry args={[14.0, 0.55, 7.6]} />
        <meshStandardMaterial
          map={textures.dancheongEave}
          color="#e8ece9"
          roughness={0.66}
        />
      </mesh>
      <mesh position={[0, 9.75, 2.15]} castShadow>
        <boxGeometry args={[2.9, 1.15, 0.18]} />
        <meshStandardMaterial color="#1f1a17" roughness={0.42} />
      </mesh>
      <mesh position={[0, 9.75, 2.25]}>
        <boxGeometry args={[2.6, 0.85, 0.04]} />
        <meshStandardMaterial color="#e0b357" metalness={0.75} roughness={0.26} />
      </mesh>
      <mesh position={[0, 13.05, -1.2]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[12.2, 3.0, 4]} />
        <meshStandardMaterial
          map={textures.giwaRoof}
          bumpMap={textures.giwaBump}
          bumpScale={0.11}
          color={theme.roofColor}
          roughness={0.64}
        />
      </mesh>
      <mesh position={[0, 14.5, -1.2]} castShadow>
        <boxGeometry args={[8.4, 0.42, 0.52]} />
        <meshStandardMaterial
          map={textures.carvedGranite}
          color="#67707c"
          roughness={0.58}
        />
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

function ProceduralWestHall({
  theme,
  textures,
}: {
  theme: BiomeTheme;
  textures: WorldTextureBundle;
}) {
  return (
    <group position={[-23, 0, -2]}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.8, 0.9, 15.0]} />
        <meshStandardMaterial
          map={textures.stoneWall}
          bumpMap={textures.stoneWallBump}
          bumpScale={0.07}
          color={theme.wallColor}
          roughness={0.86}
        />
      </mesh>
      <mesh position={[4.6, 0.95, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.16, 13.8]} />
        <meshStandardMaterial
          map={textures.woodDeck}
          bumpMap={textures.woodDeckBump}
          bumpScale={0.045}
          color="#a8815c"
          roughness={0.76}
        />
      </mesh>
      <mesh position={[-0.4, 2.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.8, 3.4, 13.4]} />
        <meshStandardMaterial
          map={textures.hanokPlaster}
          bumpMap={textures.hanokPlasterBump}
          bumpScale={0.045}
          color="#f7efe0"
          roughness={0.86}
        />
      </mesh>
      {[-4.2, -1.4, 1.4, 4.2].map((z) => (
        <mesh key={`jip-win-${z}`} position={[4.03, 2.55, z]}>
          <boxGeometry args={[0.08, 1.85, 1.75]} />
          <meshStandardMaterial
            map={textures.hanjiWindow}
            emissive="#f5b349"
            emissiveIntensity={0.42}
            roughness={0.58}
          />
        </mesh>
      ))}
      {[-6.2, -3.1, 0, 3.1, 6.2].map((z) => (
        <React.Fragment key={`jip-pil-${z}`}>
          <mesh position={[5.1, 1.08, z]} castShadow receiveShadow>
            <cylinderGeometry args={[0.25, 0.29, 0.16, 10]} />
            <meshStandardMaterial
              map={textures.carvedGranite}
              bumpMap={textures.carvedGraniteBump}
              bumpScale={0.04}
              color="#cfc7b8"
              roughness={0.84}
            />
          </mesh>
          <mesh position={[5.1, 2.72, z]} castShadow>
            <cylinderGeometry args={[0.18, 0.2, 3.3, 14]} />
            <meshStandardMaterial
              map={textures.lacqueredWood}
              bumpMap={textures.lacqueredWoodBump}
              bumpScale={0.055}
              color={theme.pillarColor}
              roughness={0.56}
            />
          </mesh>
        </React.Fragment>
      ))}
      <mesh position={[0.2, 4.45, 0]} castShadow>
        <boxGeometry args={[10.8, 0.42, 14.4]} />
        <meshStandardMaterial map={textures.dancheongEave} color="#e8ece9" roughness={0.66} />
      </mesh>
      <mesh position={[0.2, 5.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[10.8, 2.4, 4]} />
        <meshStandardMaterial
          map={textures.giwaRoof}
          bumpMap={textures.giwaBump}
          bumpScale={0.1}
          color={theme.roofColor}
          roughness={0.66}
        />
      </mesh>
    </group>
  );
}

// East Landmark 1: Sejong — Ganuidae Observatory
function ProceduralGanuidaeObservatory({
  textures,
}: {
  textures: WorldTextureBundle;
}) {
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
        <meshStandardMaterial
          map={textures.stoneWall}
          bumpMap={textures.stoneWallBump}
          bumpScale={0.07}
          color="#cbc3b6"
          roughness={0.86}
        />
      </mesh>
      <mesh position={[0, 1.206, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.9, 11.9]} />
        <meshStandardMaterial
          map={textures.terraceDeck}
          bumpMap={textures.terraceDeckBump}
          bumpScale={0.05}
          color="#d5cdbf"
          roughness={0.84}
        />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`obs-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial
            map={textures.carvedGranite}
            bumpMap={textures.carvedGraniteBump}
            bumpScale={0.055}
            color="#d8d0c2"
            roughness={0.84}
          />
        </mesh>
      ))}
      <group position={[0, 1.2, 0]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.95, 1.12, 0.9, 8]} />
          <meshStandardMaterial
            map={textures.carvedGranite}
            bumpMap={textures.carvedGraniteBump}
            bumpScale={0.06}
            color="#a99f91"
            roughness={0.84}
          />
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
function ProceduralTurtleShipDock({
  textures,
}: {
  textures: WorldTextureBundle;
}) {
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
        <meshStandardMaterial
          map={textures.stoneWall}
          bumpMap={textures.stoneWallBump}
          bumpScale={0.07}
          color="#6e7780"
          roughness={0.86}
        />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`dock-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial
            map={textures.woodDeck}
            bumpMap={textures.woodDeckBump}
            bumpScale={0.05}
            color="#94785b"
            roughness={0.82}
          />
        </mesh>
      ))}
      <mesh position={[0, 1.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.6, 10.6]} />
        <meshStandardMaterial
          color="#1f536e"
          bumpMap={textures.waterRipple}
          bumpScale={0.08}
          metalness={0.42}
          roughness={0.16}
        />
      </mesh>
      <group ref={shipRef} position={[0, 1.65, 0]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Sculpted Multi-Tiered Oak Hull */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[5.8, 0.92, 2.35]} />
          <meshStandardMaterial
            map={textures.woodDeck}
            bumpMap={textures.woodDeckBump}
            bumpScale={0.055}
            color="#7a5638"
            roughness={0.8}
          />
        </mesh>
        {/* Tapered Prow & Stern Hull Extensions */}
        <mesh position={[3.05, 0.08, 0]} rotation={[0, 0, 0.14]} castShadow>
          <boxGeometry args={[0.95, 0.78, 1.75]} />
          <meshStandardMaterial
            map={textures.woodDeck}
            color="#6b4a2f"
            roughness={0.82}
          />
        </mesh>
        <mesh position={[-3.05, 0.12, 0]} rotation={[0, 0, -0.1]} castShadow>
          <boxGeometry args={[0.85, 0.85, 1.85]} />
          <meshStandardMaterial
            map={textures.woodDeck}
            color="#65452b"
            roughness={0.82}
          />
        </mesh>
        {/* Gold Hull Gunwale Trim */}
        {([-1.2, 1.2] as const).map((sz) => (
          <mesh key={`trim-${sz}`} position={[0, 0.42, sz]}>
            <boxGeometry args={[5.85, 0.1, 0.08]} />
            <meshStandardMaterial color="#cfa450" metalness={0.65} roughness={0.34} />
          </mesh>
        ))}
        {/* Rowing Oars & Side Cannon Barrels on Port & Starboard */}
        {[-1.9, -0.95, 0, 0.95, 1.9].map((ox) => (
          <React.Fragment key={`oars-${ox}`}>
            <mesh position={[ox, -0.1, 1.55]} rotation={[0.55, 0, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.055, 1.45, 6]} />
              <meshStandardMaterial color="#8c6744" roughness={0.84} />
            </mesh>
            <mesh position={[ox, -0.1, -1.55]} rotation={[-0.55, 0, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.055, 1.45, 6]} />
              <meshStandardMaterial color="#8c6744" roughness={0.84} />
            </mesh>
            <mesh position={[ox, 0.28, 1.24]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.065, 0.08, 0.34, 8]} />
              <meshStandardMaterial color="#2a2d33" metalness={0.78} roughness={0.34} />
            </mesh>
            <mesh position={[ox, 0.28, -1.24]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.065, 0.08, 0.34, 8]} />
              <meshStandardMaterial color="#2a2d33" metalness={0.78} roughness={0.34} />
            </mesh>
          </React.Fragment>
        ))}
        {/* Iron-Plated Curved Turtle Shell Roof */}
        <mesh position={[0, 0.74, 0]} scale={[1.0, 0.52, 0.96]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[1.15, 1.22, 5.45, 12]} />
          <meshStandardMaterial
            map={textures.carvedGranite}
            bumpMap={textures.carvedGraniteBump}
            bumpScale={0.05}
            color="#4a5852"
            metalness={0.55}
            roughness={0.44}
          />
        </mesh>
        {/* Triple Rows of Steel Roof Spikes (송곳) */}
        {[-1.8, -0.9, 0, 0.9, 1.8].map((x) => (
          <React.Fragment key={`spike-${x}`}>
            <mesh position={[x, 1.32, 0]}>
              <coneGeometry args={[0.09, 0.32, 5]} />
              <meshStandardMaterial color="#b4bec6" metalness={0.82} roughness={0.28} />
            </mesh>
            <mesh position={[x, 1.16, 0.58]} rotation={[0.45, 0, 0]}>
              <coneGeometry args={[0.075, 0.26, 5]} />
              <meshStandardMaterial color="#b4bec6" metalness={0.82} roughness={0.28} />
            </mesh>
            <mesh position={[x, 1.16, -0.58]} rotation={[-0.45, 0, 0]}>
              <coneGeometry args={[0.075, 0.26, 5]} />
              <meshStandardMaterial color="#b4bec6" metalness={0.82} roughness={0.28} />
            </mesh>
          </React.Fragment>
        ))}
        {/* Sculpted Horned Golden Dragon Head Prow (용머리) */}
        <group position={[3.55, 0.72, 0]}>
          <mesh position={[-0.25, -0.18, 0]} rotation={[0, 0, -0.45]} castShadow>
            <cylinderGeometry args={[0.24, 0.32, 0.65, 10]} />
            <meshStandardMaterial color="#c4943e" metalness={0.68} roughness={0.32} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[0.92, 0.62, 0.68]} />
            <meshStandardMaterial color="#d4a44a" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Dragon horns */}
          <mesh position={[-0.12, 0.42, 0.24]} rotation={[0.35, 0, 0.35]}>
            <coneGeometry args={[0.06, 0.38, 6]} />
            <meshStandardMaterial color="#f0cc74" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[-0.12, 0.42, -0.24]} rotation={[-0.35, 0, 0.35]}>
            <coneGeometry args={[0.06, 0.38, 6]} />
            <meshStandardMaterial color="#f0cc74" metalness={0.8} roughness={0.25} />
          </mesh>
          {/* Glowing Cannon Mouth */}
          <mesh position={[0.44, 0.02, 0]}>
            <sphereGeometry args={[0.2, 10, 10]} />
            <meshStandardMaterial color="#b5332a" emissive="#ff6b35" emissiveIntensity={0.65} />
          </mesh>
        </group>
        {/* Mast & Fluttering Admiral Sail (수자기) */}
        <mesh position={[-0.4, 2.35, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 3.3, 10]} />
          <meshStandardMaterial
            map={textures.lacqueredWood}
            color="#5a3f2d"
            roughness={0.78}
          />
        </mesh>
        <mesh position={[-0.4, 3.35, 0.65]} castShadow>
          <boxGeometry args={[0.06, 1.25, 1.45]} />
          <meshStandardMaterial
            map={textures.silkBanner}
            color="#d8ad56"
            roughness={0.68}
          />
        </mesh>
      </group>
    </group>
  );
}

// East Landmark 3: Jeongjo — Animated Geojunggi Crane
function ProceduralGeojunggiPlatform({
  textures,
}: {
  textures: WorldTextureBundle;
}) {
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
        <meshStandardMaterial
          map={textures.stoneWall}
          bumpMap={textures.stoneWallBump}
          bumpScale={0.075}
          color="#969ca6"
          roughness={0.86}
        />
      </mesh>
      <mesh position={[0, 1.206, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.9, 11.9]} />
        <meshStandardMaterial
          map={textures.terraceDeck}
          bumpMap={textures.terraceDeckBump}
          bumpScale={0.055}
          color="#b2b7c0"
          roughness={0.84}
        />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`geo-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial
            map={textures.carvedGranite}
            bumpMap={textures.carvedGraniteBump}
            bumpScale={0.055}
            color="#b5bac2"
            roughness={0.84}
          />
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
            <meshStandardMaterial
              map={textures.lacqueredWood}
              bumpMap={textures.lacqueredWoodBump}
              bumpScale={0.05}
              color="#7a5434"
              roughness={0.82}
            />
          </mesh>
        ))}
        <mesh position={[0, 4.1, 0]} castShadow>
          <boxGeometry args={[2.3, 0.32, 0.4]} />
          <meshStandardMaterial
            map={textures.lacqueredWood}
            bumpMap={textures.lacqueredWoodBump}
            bumpScale={0.05}
            color="#664428"
            roughness={0.8}
          />
        </mesh>
        <mesh ref={wheelRef} position={[0, 3.7, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.26, 16]} />
          <meshStandardMaterial color="#b58a48" metalness={0.58} roughness={0.38} />
        </mesh>
        <mesh position={[0, 2.75, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 2.1, 8]} />
          <meshStandardMaterial color="#d2be96" roughness={0.95} />
        </mesh>
        <mesh ref={stoneRef} position={[0, 1.9, 0]} castShadow>
          <boxGeometry args={[1.45, 0.92, 1.1]} />
          <meshStandardMaterial
            map={textures.carvedGranite}
            bumpMap={textures.carvedGraniteBump}
            bumpScale={0.065}
            color="#d0c8ba"
            roughness={0.86}
          />
        </mesh>
      </group>
    </group>
  );
}

// East Landmark 4: Gwanggaeto — Towering 6.4m Gwanggaeto Stele Monument + War Braziers
function ProceduralGwanggaetoStele({
  textures,
}: {
  textures: WorldTextureBundle;
}) {
  return (
    <group position={[22, 0, -2]}>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.0, 1.2, 12.0]} />
        <meshStandardMaterial
          map={textures.stoneWall}
          bumpMap={textures.stoneWallBump}
          bumpScale={0.08}
          color="#4b5059"
          roughness={0.88}
        />
      </mesh>
      <mesh position={[0, 1.206, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.9, 11.9]} />
        <meshStandardMaterial
          map={textures.terraceDeck}
          bumpMap={textures.terraceDeckBump}
          bumpScale={0.06}
          color="#5c626d"
          roughness={0.86}
        />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`stele-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial
            map={textures.carvedGranite}
            bumpMap={textures.carvedGraniteBump}
            bumpScale={0.06}
            color="#666d78"
            roughness={0.86}
          />
        </mesh>
      ))}
      {/* Giant Basalt Stele Pedestal & 6.4m Monolith */}
      <group position={[0, 1.2, 0]}>
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 0.8, 2.6]} />
          <meshStandardMaterial
            map={textures.carvedGranite}
            bumpMap={textures.carvedGraniteBump}
            bumpScale={0.075}
            color="#585d66"
            roughness={0.88}
          />
        </mesh>
        <mesh position={[0, 3.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 6.2, 1.35]} />
          <meshStandardMaterial
            map={textures.carvedGranite}
            bumpMap={textures.carvedGraniteBump}
            bumpScale={0.085}
            color="#6b675e"
            roughness={0.9}
          />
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
function ProceduralTaegeukgiMonument({
  textures,
}: {
  textures: WorldTextureBundle;
}) {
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
        <meshStandardMaterial
          map={textures.stoneWall}
          bumpMap={textures.stoneWallBump}
          bumpScale={0.07}
          color="#cbc0ab"
          roughness={0.86}
        />
      </mesh>
      <mesh position={[0, 1.206, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.9, 11.9]} />
        <meshStandardMaterial
          map={textures.terraceDeck}
          bumpMap={textures.terraceDeckBump}
          bumpScale={0.05}
          color="#d8cdb9"
          roughness={0.84}
        />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`tg-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial
            map={textures.carvedGranite}
            bumpMap={textures.carvedGraniteBump}
            bumpScale={0.055}
            color="#ded2be"
            roughness={0.84}
          />
        </mesh>
      ))}
      <group position={[0, 1.2, 0]}>
        {/* Tall Flagpole & Fluttering Authentic 4-Trigram Taegeukgi */}
        <mesh position={[0, 3.8, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.12, 7.6, 12]} />
          <meshStandardMaterial color="#d8d4cc" metalness={0.45} roughness={0.36} />
        </mesh>
        <mesh position={[0, 7.65, 0]}>
          <sphereGeometry args={[0.16, 12, 10]} />
          <meshStandardMaterial color="#d6ad52" metalness={0.78} roughness={0.28} />
        </mesh>
        <group ref={flagRef} position={[1.45, 6.2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.8, 1.85, 0.04]} />
            <meshStandardMaterial
              map={textures.taegeukgiFlag}
              color="#ffffff"
              roughness={0.7}
            />
          </mesh>
        </group>
        {/* Maebongsan Independence Signal Torch */}
        <StoneLanternOrBrazier position={[-2.4, 0, 3.2]} isBrazier />
      </group>
    </group>
  );
}

function SurroundingOceanForYiSunSin({
  textures,
}: {
  textures: WorldTextureBundle;
}) {
  const seaRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }, dt) => {
    if (seaRef.current) {
      seaRef.current.position.y =
        -0.35 + Math.sin(clock.getElapsedTime() * 1.3) * 0.08;
      const mat = seaRef.current.material as THREE.MeshStandardMaterial;
      if (mat.bumpMap) {
        mat.bumpMap.offset.x = (mat.bumpMap.offset.x + dt * 0.05) % 1;
        mat.bumpMap.offset.y = (mat.bumpMap.offset.y + dt * 0.03) % 1;
      }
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
        <meshStandardMaterial
          color="#1e5c80"
          bumpMap={textures.waterRipple}
          bumpScale={0.14}
          metalness={0.44}
          roughness={0.14}
        />
      </mesh>
      {/* Distant Panokseon Warships Anchored on the Horizon */}
      {[
        [-48, 0.4, -22, 0.4],
        [48, 0.4, -18, -0.5],
        [44, 0.4, 24, -0.8],
      ].map(([x, y, z, ry], idx) => (
        <group key={`ship-${idx}`} position={[x, y, z]} rotation={[0, ry, 0]}>
          <mesh>
            <boxGeometry args={[7.8, 1.35, 2.9]} />
            <meshStandardMaterial map={textures.woodDeck} color="#6b4a2e" roughness={0.84} />
          </mesh>
          {/* Upper battle deck & Admiral command tower (장대) */}
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[6.4, 0.8, 2.5]} />
            <meshStandardMaterial map={textures.woodDeck} color="#583c24" roughness={0.82} />
          </mesh>
          <mesh position={[-0.8, 2.0, 0]}>
            <boxGeometry args={[2.2, 1.1, 1.8]} />
            <meshStandardMaterial map={textures.lacqueredWood} color="#7c2822" roughness={0.68} />
          </mesh>
          <mesh position={[0.4, 3.4, 0]}>
            <boxGeometry args={[0.14, 4.4, 2.6]} />
            <meshStandardMaterial map={textures.silkBanner} color="#ede4d3" roughness={0.78} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function LotusPondOrBasin({
  heroId,
  textures,
}: {
  heroId: HeroId;
  textures: WorldTextureBundle;
}) {
  const waterRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }, dt) => {
    if (waterRef.current) {
      waterRef.current.position.y =
        0.04 + Math.sin(clock.getElapsedTime() * 1.4) * 0.015;
      if (heroId !== "gwanggaeto") {
        const mat = waterRef.current.material as THREE.MeshStandardMaterial;
        if (mat.bumpMap) {
          mat.bumpMap.offset.x = (mat.bumpMap.offset.x + dt * 0.025) % 1;
        }
      }
    }
  });

  const waterColor =
    heroId === "yisunsin"
      ? "#1e5d80"
      : heroId === "gwanggaeto"
        ? "#9ab6cc" // Frozen northern ice pond
        : heroId === "yugwansun"
          ? "#3c7682"
          : "#2a676e";

  return (
    <group>
      <mesh position={[-22.2, 0.14, 17.6]} receiveShadow>
        <boxGeometry args={[17.2, 0.28, 13.8]} />
        <meshStandardMaterial
          map={textures.stoneWall}
          color="#9c9387"
          roughness={0.88}
        />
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
          bumpMap={textures.waterRipple}
          bumpScale={heroId === "gwanggaeto" ? 0.03 : 0.09}
          metalness={heroId === "gwanggaeto" ? 0.58 : 0.42}
          roughness={heroId === "gwanggaeto" ? 0.1 : 0.14}
        />
      </mesh>
      <mesh position={[-22.2, 0.35, 17.6]} castShadow receiveShadow>
        <cylinderGeometry args={[2.2, 2.5, 0.65, 12]} />
        <meshStandardMaterial
          map={textures.stoneWall}
          color="#c4bbb0"
          roughness={0.85}
        />
      </mesh>
    </group>
  );
}

function BiomeWeatherParticles({
  theme,
  weatherMode,
  isLowSpec,
}: {
  theme: BiomeTheme;
  weatherMode: WeatherMode;
  isLowSpec: boolean;
}) {
  const maxCount = isLowSpec ? 56 : 160;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: maxCount }, (_, i) => ({
        x: ((i * 19.3) % 68) - 34,
        y: ((i * 7.1) % 14) + 0.4,
        z: ((i * 23.7) % 62) - 30,
        speed: 0.55 + (i % 6) * 0.14,
        phase: i * 1.13,
      })),
    [maxCount]
  );

  const effectiveWeather = weatherMode === "auto" ? "biome" : weatherMode;

  const particleColor =
    effectiveWeather === "rain"
      ? "#b9daf4"
      : effectiveWeather === "snow"
        ? "#f4f8ff"
        : effectiveWeather === "fog"
          ? "#e6eaef"
          : effectiveWeather === "wind"
            ? "#f7ead0"
            : theme.particleColor;

  const particleOpacity =
    effectiveWeather === "clear"
      ? 0
      : effectiveWeather === "rain"
        ? 0.72
        : effectiveWeather === "fog"
          ? 0.34
          : effectiveWeather === "wind"
            ? 0.62
            : 0.78;

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    if (effectiveWeather === "clear") {
      meshRef.current.visible = false;
      return;
    }
    meshRef.current.visible = true;
    const t = clock.getElapsedTime();

    for (let i = 0; i < maxCount; i++) {
      const s = seeds[i];
      if (effectiveWeather === "rain") {
        // Fast angled diagonal 3D raindrop streaks
        const y = ((s.y - t * 11.5 * s.speed) % 14 + 14) % 14 + 0.2;
        const x = ((s.x - t * 2.2 * s.speed + 34) % 68 + 68) % 68 - 34;
        dummy.position.set(x, y, s.z);
        dummy.rotation.set(0, 0, -0.18);
        dummy.scale.set(0.022, 0.42, 0.022);
      } else if (effectiveWeather === "snow") {
        // Gentle swirling 3D snowflakes
        const y = ((s.y - t * 1.65 * s.speed) % 13 + 13) % 13 + 0.3;
        dummy.position.set(
          s.x + Math.sin(t * 0.9 * s.speed + s.phase) * 1.8,
          y,
          s.z + Math.cos(t * 0.7 * s.speed + s.phase) * 1.5
        );
        dummy.rotation.set(t * 0.8 + s.phase, t * 0.6, s.phase);
        const sc = 0.075 + Math.sin(t * 2 + s.phase) * 0.02;
        dummy.scale.set(sc, sc, sc);
      } else if (effectiveWeather === "fog") {
        // Low-lying drifting mist puffs
        const x = ((s.x + t * 0.85 * s.speed + 34) % 68 + 68) % 68 - 34;
        dummy.position.set(
          x,
          0.9 + (i % 4) * 0.95 + Math.sin(t * 0.4 + s.phase) * 0.3,
          s.z + Math.cos(t * 0.3 + s.phase) * 1.4
        );
        dummy.rotation.set(0, t * 0.15 + s.phase, 0);
        dummy.scale.set(1.45, 0.32, 1.45);
      } else if (effectiveWeather === "wind") {
        // Sweeping horizontal wind-ribbon streaks
        const x = ((s.x + t * 12.5 * s.speed + 34) % 68 + 68) % 68 - 34;
        dummy.position.set(
          x,
          1.1 + (i % 7) * 1.2 + Math.sin(t * 2.8 + s.phase) * 0.45,
          s.z + Math.sin(t * 1.5 + s.phase) * 1.2
        );
        dummy.rotation.set(0, 0.08, Math.sin(t * 2 + s.phase) * 0.12);
        dummy.scale.set(0.85, 0.026, 0.035);
      } else {
        // Default biome ambient particles (petals / dust / snow / embers)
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
      }
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      key={`${effectiveWeather}-${maxCount}`}
      ref={meshRef}
      args={[undefined, undefined, maxCount]}
    >
      <dodecahedronGeometry args={[1, 0]} />
      <meshBasicMaterial
        color={particleColor}
        transparent
        opacity={particleOpacity}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

/** Organic flickering candlelight & palace lantern pools (amplified in Dawn & Night modes) */
function FlickeringCandleLights({
  isNight,
  isDawn,
  hasWarBraziers,
}: {
  isNight: boolean;
  isDawn: boolean;
  hasWarBraziers?: boolean;
}) {
  const leftRef = useRef<THREE.PointLight>(null);
  const rightRef = useRef<THREE.PointLight>(null);
  const hallRef = useRef<THREE.PointLight>(null);

  const baseIntensity = isNight
    ? 11.5
    : isDawn
      ? 6.2
      : hasWarBraziers
        ? 6.5
        : 3.2;
  const color = hasWarBraziers ? "#ff7b2e" : isNight ? "#ffaa44" : "#ffd082";

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const flickerA = 1 + Math.sin(t * 9.3) * 0.08 + Math.sin(t * 17.1) * 0.05;
    const flickerB = 1 + Math.cos(t * 8.7) * 0.08 + Math.sin(t * 14.3) * 0.05;
    if (leftRef.current) leftRef.current.intensity = baseIntensity * flickerA;
    if (rightRef.current) rightRef.current.intensity = baseIntensity * flickerB;
    if (hallRef.current) {
      hallRef.current.intensity = (isNight ? 9.0 : isDawn ? 4.5 : 2.0) * flickerA;
    }
  });

  return (
    <group>
      <pointLight
        ref={leftRef}
        position={[-9.5, 2.5, 12.0]}
        intensity={baseIntensity}
        distance={isNight ? 24 : 16}
        decay={2}
        color={color}
      />
      <pointLight
        ref={rightRef}
        position={[9.5, 2.5, 12.0]}
        intensity={baseIntensity}
        distance={isNight ? 24 : 16}
        decay={2}
        color={color}
      />
      <pointLight
        ref={hallRef}
        position={[0, 3.8, -11.5]}
        intensity={isNight ? 9.0 : 2.5}
        distance={22}
        decay={2}
        color="#ffbe66"
      />
    </group>
  );
}

/** Interactive 3D Palace Double Doors (문 열기 animation on proximity or click) */
function InteractivePalaceGateDoors({
  textures,
}: {
  textures: WorldTextureBundle;
}) {
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const manualToggleRef = useRef(false);
  const wasOpenRef = useRef(false);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const [px, , pz] = useGameStore.getState().playerPosition;
    const dist = Math.hypot(px, pz - 30.2);
    const shouldOpen = dist < 10.5 || manualToggleRef.current;

    if (shouldOpen && !wasOpenRef.current) {
      soundEngine.playDoorOpen();
      if (useGameStore.getState().hasStarted) {
        useGameStore.getState().pushToast("🚪 궁궐 남문이 장엄하게 열립니다.");
      }
    }
    wasOpenRef.current = shouldOpen;

    const targetAngle = shouldOpen ? 1.32 : 0;
    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        leftDoorRef.current.rotation.y,
        -targetAngle,
        Math.min(1, dt * 3.4)
      );
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        rightDoorRef.current.rotation.y,
        targetAngle,
        Math.min(1, dt * 3.4)
      );
    }
  });

  const handleToggle = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    manualToggleRef.current = !manualToggleRef.current;
    soundEngine.playDoorOpen();
    useGameStore
      .getState()
      .pushToast(
        manualToggleRef.current
          ? "🚪 궁궐 대문을 활짝 열었습니다."
          : "🚪 궁궐 대문을 닫았습니다."
      );
  };

  return (
    <group onClick={handleToggle}>
      {/* Left Palace Leaf Door hinged at x = -3.65 */}
      <group ref={leftDoorRef} position={[-3.65, 0, 0]}>
        <mesh position={[1.8, 2.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.55, 4.45, 0.24]} />
          <meshStandardMaterial
            map={textures.lacqueredWood}
            bumpMap={textures.lacqueredWoodBump}
            bumpScale={0.05}
            color="#8a2c24"
            roughness={0.56}
          />
        </mesh>
        {/* Golden Door Ring Knocker & Horizontal Brass Bands */}
        <mesh position={[3.15, 2.1, 0.16]}>
          <torusGeometry args={[0.18, 0.035, 8, 18]} />
          <meshStandardMaterial color="#e0b45c" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[3.15, 2.1, -0.16]}>
          <torusGeometry args={[0.18, 0.035, 8, 18]} />
          <meshStandardMaterial color="#e0b45c" metalness={0.78} roughness={0.28} />
        </mesh>
        {[0.8, 2.2, 3.6].map((by) => (
          <mesh key={`lband-${by}`} position={[1.8, by, 0]}>
            <boxGeometry args={[3.58, 0.12, 0.28]} />
            <meshStandardMaterial color="#c99b42" metalness={0.68} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Right Palace Leaf Door hinged at x = +3.65 */}
      <group ref={rightDoorRef} position={[3.65, 0, 0]}>
        <mesh position={[-1.8, 2.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.55, 4.45, 0.24]} />
          <meshStandardMaterial
            map={textures.lacqueredWood}
            bumpMap={textures.lacqueredWoodBump}
            bumpScale={0.05}
            color="#8a2c24"
            roughness={0.56}
          />
        </mesh>
        <mesh position={[-3.15, 2.1, 0.16]}>
          <torusGeometry args={[0.18, 0.035, 8, 18]} />
          <meshStandardMaterial color="#e0b45c" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[-3.15, 2.1, -0.16]}>
          <torusGeometry args={[0.18, 0.035, 8, 18]} />
          <meshStandardMaterial color="#e0b45c" metalness={0.78} roughness={0.28} />
        </mesh>
        {[0.8, 2.2, 3.6].map((by) => (
          <mesh key={`rband-${by}`} position={[-1.8, by, 0]}>
            <boxGeometry args={[3.58, 0.12, 0.28]} />
            <meshStandardMaterial color="#c99b42" metalness={0.68} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Hanyang Street (한양 저잣거리) market stalls & Cheongsachorong lanterns outside South Gate */
function HanyangStreetVista({
  textures,
  isNight,
}: {
  textures: WorldTextureBundle;
  isNight: boolean;
}) {
  const stalls: Array<{ x: number; z: number; awningColor: string; rotY: number }> = [
    { x: -10.5, z: 36.8, awningColor: "#315375", rotY: 0.18 },
    { x: 10.5, z: 36.8, awningColor: "#8b3a2e", rotY: -0.18 },
    { x: -12.5, z: 43.2, awningColor: "#5a6b48", rotY: 0.12 },
    { x: 12.5, z: 43.2, awningColor: "#6e4d2e", rotY: -0.12 },
  ];

  return (
    <group>
      {/* Stone-paved Hanyang avenue extending beyond South Gate */}
      <mesh position={[0, 0.02, 39.5]} receiveShadow>
        <boxGeometry args={[8.5, 0.04, 18]} />
        <meshStandardMaterial
          map={textures.granitePath}
          color="#b9aa92"
          roughness={0.86}
        />
      </mesh>

      {stalls.map((st, idx) => (
        <group key={`hanyang-stall-${idx}`} position={[st.x, 0, st.z]} rotation={[0, st.rotY, 0]}>
          {/* Timber stall counter & pillars */}
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 1.1, 1.6]} />
            <meshStandardMaterial color="#6e4b30" roughness={0.82} />
          </mesh>
          {[-1.5, 1.5].map((px) => (
            <mesh key={`p-${px}`} position={[px, 1.55, -0.65]} castShadow>
              <cylinderGeometry args={[0.09, 0.1, 3.1, 8]} />
              <meshStandardMaterial color="#583923" roughness={0.8} />
            </mesh>
          ))}
          {/* Sloped fabric/giwa shop awning */}
          <mesh position={[0, 2.95, 0.05]} rotation={[0.16, 0, 0]} castShadow>
            <boxGeometry args={[4.0, 0.16, 2.5]} />
            <meshStandardMaterial color={st.awningColor} roughness={0.78} />
          </mesh>
          {/* Hanging Cheongsachorong (청사초롱) glowing lantern */}
          <mesh position={[idx % 2 === 0 ? 1.55 : -1.55, 2.35, 1.05]}>
            <cylinderGeometry args={[0.16, 0.16, 0.42, 10]} />
            <meshStandardMaterial
              color="#e65045"
              emissive="#ff9f43"
              emissiveIntensity={isNight ? 2.2 : 0.9}
              roughness={0.4}
            />
          </mesh>
        </group>
      ))}
    </group>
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
  const currentAct = useGameStore((s) => s.currentAct);
  const lightingMode = useGameStore((s) => s.lightingMode);
  const weatherMode = useGameStore((s) => s.weatherMode);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const isLowSpec = graphicsQuality === "low";

  const baseTheme = BIOME_THEMES[selectedHeroId] ?? BIOME_THEMES.sejong;
  const chapter = getHeroChapter(selectedHeroId);
  const activeScene = chapter.scenes.find((s) => s.actNumber === currentAct);

  // Resolve effective lighting from explicit lightingMode OR active scene skyMood
  const resolvedLighting: Exclude<LightingMode, "auto"> =
    lightingMode !== "auto"
      ? lightingMode
      : activeScene?.skyMood === "dawn"
        ? "dawn"
        : activeScene?.skyMood === "golden"
          ? "sunset"
          : "day";

  const isNight = resolvedLighting === "night";
  const isDawn = resolvedLighting === "dawn";
  const isSunset = resolvedLighting === "sunset";

  const theme = useMemo<BiomeTheme>(() => {
    if (isNight) {
      return {
        ...baseTheme,
        skyZenith: "#070c1a",
        sky: "#101a32",
        skyHorizon: "#23304d",
        fog: "#162038",
        sunColor: "#9eb8e8",
        sunIntensity: 0.48,
        ambientIntensity: 0.36,
        hemiSky: "#2a3e6b",
        hemiGround: "#181410",
        rimColor: "#ffba66",
      };
    }
    if (isDawn) {
      return {
        ...baseTheme,
        skyZenith: "#3a4c7a",
        sky: "#c88974",
        skyHorizon: "#f7c79c",
        fog: "#dfb49a",
        sunColor: "#ffd0a1",
        sunIntensity: baseTheme.sunIntensity * 0.92,
        ambientIntensity: baseTheme.ambientIntensity * 0.88,
        hemiSky: "#f4b995",
        hemiGround: "#6f5946",
      };
    }
    if (isSunset) {
      return {
        ...baseTheme,
        skyZenith: "#35284c",
        sky: "#c26b4e",
        skyHorizon: "#f5b070",
        fog: "#d89872",
        sunColor: "#ffb874",
        sunIntensity: baseTheme.sunIntensity * 1.04,
        ambientIntensity: baseTheme.ambientIntensity * 0.9,
      };
    }
    return baseTheme;
  }, [baseTheme, isNight, isDawn, isSunset]);

  const textures = useMemo(() => getWorldTextures(), []);

  const fogNear =
    weatherMode === "fog" ? 12 : weatherMode === "rain" ? 28 : 46;
  const fogFar =
    weatherMode === "fog" ? 56 : weatherMode === "rain" ? 88 : 132;
  const sunPos: [number, number, number] = isDawn
    ? [38, 16, 22]
    : isSunset
      ? [-34, 15, 16]
      : isNight
        ? [-26, 36, -18]
        : [30, 34, 18];

  return (
    <group>
      <color attach="background" args={[theme.fog]} />
      <fog attach="fog" args={[theme.fog, fogNear, fogFar]} />

      {/* Atmospheric Gradient Sky Dome + Sun Halo + Drifting Clouds */}
      <NaturalSkyDome theme={theme} />
      {!isLowSpec && <DriftingClouds theme={theme} />}

      {/* 3-Point Natural Outdoor Lighting: Key Sun + Biome Hemisphere + Rim Back-Fill */}
      <ambientLight
        intensity={theme.ambientIntensity * 0.72}
        color={isNight ? "#a9c0e8" : "#fff7ea"}
      />
      <hemisphereLight
        args={[theme.hemiSky, theme.hemiGround, isNight ? 0.52 : 0.85]}
      />
      <directionalLight
        position={sunPos}
        intensity={theme.sunIntensity}
        color={theme.sunColor}
        castShadow={!isLowSpec}
        shadow-mapSize={isLowSpec ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-camera-near={4}
        shadow-camera-far={120}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-radius={4}
      />
      {/* Subtle Rim / Back Fill Light so character backs & royal robes gleam naturally */}
      <directionalLight
        position={[-24, 18, -28]}
        intensity={isNight ? 0.45 : 0.62}
        color={theme.rimColor}
      />
      {/* Organic Flickering Candlelight / Palace Lantern / Brazier Light Pools */}
      <FlickeringCandleLights
        isNight={isNight}
        isDawn={isDawn}
        hasWarBraziers={theme.hasWarBraziers}
      />

      {/* Surrounding Ocean for Yi Sun-sin OR Textured Granite Courtyard Ground */}
      {theme.hasOceanSurround ? (
        <>
          <SurroundingOceanForYiSunSin textures={textures} />
          {/* Island Fortress Ground Deck */}
          <mesh position={[0, -0.15, -1.5]} receiveShadow>
            <boxGeometry args={[72, 0.3, 66]} />
            <meshStandardMaterial
              map={textures.graniteGround}
              bumpMap={textures.graniteBump}
              bumpScale={0.072}
              color={theme.groundColor}
              roughness={0.88}
            />
          </mesh>
        </>
      ) : (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[160, 160]} />
          <meshStandardMaterial
            map={textures.graniteGround}
            bumpMap={textures.graniteBump}
            bumpScale={0.075}
            color={theme.groundColor}
            roughness={0.88}
          />
        </mesh>
      )}

      {/* Central Pathway / Weathered Wooden Pier / Ceremonial Flagstone Lane */}
      <mesh position={[0, 0.025, 10.2]} receiveShadow>
        <boxGeometry args={[6.4, 0.05, 36.5]} />
        <meshStandardMaterial
          map={theme.hasOceanSurround ? textures.woodDeck : textures.granitePath}
          bumpMap={
            theme.hasOceanSurround ? textures.woodDeckBump : textures.graniteBump
          }
          bumpScale={0.055}
          color={theme.pathColor}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[0, 0.04, 10.2]} receiveShadow>
        <boxGeometry args={[2.0, 0.04, 36.5]} />
        <meshStandardMaterial
          map={theme.hasOceanSurround ? textures.woodDeck : textures.granitePath}
          bumpMap={
            theme.hasOceanSurround
              ? textures.woodDeckBump
              : textures.carvedGraniteBump
          }
          bumpScale={0.045}
          color={theme.pathCenterColor}
          roughness={0.78}
        />
      </mesh>

      {/* Courtyard Rank Stones / Bollards */}
      {[-3, 1, 5, 9, 13, 17].map((z, idx) => (
        <React.Fragment key={`rank-stone-${z}`}>
          <mesh position={[-5.2, 0.62, z]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 1.24, 0.34]} />
            <meshStandardMaterial
              map={textures.carvedGranite}
              bumpMap={textures.carvedGraniteBump}
              bumpScale={0.055}
              color={idx === 2 ? "#e2d4b5" : theme.wallColor}
              roughness={0.84}
            />
          </mesh>
          <mesh position={[5.2, 0.62, z]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 1.24, 0.34]} />
            <meshStandardMaterial
              map={textures.carvedGranite}
              bumpMap={textures.carvedGraniteBump}
              bumpScale={0.055}
              color={theme.wallColor}
              roughness={0.84}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Main North Hall */}
      <OptionalGlbModel
        assetKey="geunjeongjeon"
        fallback={<ProceduralMainHall theme={theme} textures={textures} />}
      />

      {/* West Hall */}
      <OptionalGlbModel
        assetKey="jiphyeonjeon"
        fallback={<ProceduralWestHall theme={theme} textures={textures} />}
      />

      {/* 5 Hero-Unique East Signature Landmarks */}
      {selectedHeroId === "sejong" && (
        <OptionalGlbModel
          assetKey="honcheoni"
          fallback={<ProceduralGanuidaeObservatory textures={textures} />}
        />
      )}
      {selectedHeroId === "yisunsin" && (
        <ProceduralTurtleShipDock textures={textures} />
      )}
      {selectedHeroId === "jeongjo" && (
        <ProceduralGeojunggiPlatform textures={textures} />
      )}
      {selectedHeroId === "gwanggaeto" && (
        <ProceduralGwanggaetoStele textures={textures} />
      )}
      {selectedHeroId === "yugwansun" && (
        <ProceduralTaegeukgiMonument textures={textures} />
      )}

      {/* Southwest Pond / Ice Basin / Harbor Pool + Signature Tree */}
      <LotusPondOrBasin heroId={selectedHeroId} textures={textures} />
      <BiomeTree
        position={[-22.2, 0.65, 17.6]}
        scale={0.95}
        theme={theme}
        textures={textures}
      />

      {/* Perimeter Walls (Stone Masonry + Giwa Cap) */}
      <mesh
        position={[0, theme.hasOceanSurround ? 1.0 : 2.2, -33.5]}
        castShadow
        receiveShadow
      >
        <boxGeometry
          args={[72, theme.hasOceanSurround ? 2.0 : 4.4, 1.4]}
        />
        <meshStandardMaterial
          map={textures.stoneWall}
          bumpMap={textures.stoneWallBump}
          bumpScale={0.06}
          color={theme.wallColor}
          roughness={0.88}
        />
      </mesh>
      {!theme.hasOceanSurround && (
        <mesh position={[0, 4.65, -33.5]} castShadow>
          <boxGeometry args={[73, 0.65, 2.2]} />
          <meshStandardMaterial
            map={textures.giwaRoof}
            bumpMap={textures.giwaBump}
            bumpScale={0.07}
            color={theme.roofColor}
            roughness={0.7}
          />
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
            <meshStandardMaterial
              map={textures.stoneWall}
              bumpMap={textures.stoneWallBump}
              bumpScale={0.06}
              color={theme.wallColor}
              roughness={0.88}
            />
          </mesh>
          {theme.hasCrenelations &&
            [-28, -20, -12, -4, 4, 12, 20, 26].map((cz) => (
              <mesh
                key={`crenel-${wx}-${cz}`}
                position={[wx, 4.95, cz]}
                castShadow
              >
                <boxGeometry args={[1.6, 1.1, 4.2]} />
                <meshStandardMaterial
                  map={textures.stoneWall}
                  color={theme.wallColor}
                  roughness={0.88}
                />
              </mesh>
            ))}
        </group>
      ))}

      {/* South Gate */}
      <group position={[0, 0, 30.2]}>
        <mesh position={[-20, 2.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[32, 4.0, 1.4]} />
          <meshStandardMaterial
            map={textures.stoneWall}
            bumpMap={textures.stoneWallBump}
            bumpScale={0.06}
            color={theme.wallColor}
            roughness={0.88}
          />
        </mesh>
        <mesh position={[20, 2.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[32, 4.0, 1.4]} />
          <meshStandardMaterial
            map={textures.stoneWall}
            bumpMap={textures.stoneWallBump}
            bumpScale={0.06}
            color={theme.wallColor}
            roughness={0.88}
          />
        </mesh>
        <mesh position={[-4.5, 2.6, 0]} castShadow>
          <boxGeometry args={[1.6, 5.2, 2.4]} />
          <meshStandardMaterial
            map={textures.lacqueredWood}
            bumpMap={textures.lacqueredWoodBump}
            bumpScale={0.055}
            color={theme.pillarColor}
            roughness={0.58}
          />
        </mesh>
        <mesh position={[4.5, 2.6, 0]} castShadow>
          <boxGeometry args={[1.6, 5.2, 2.4]} />
          <meshStandardMaterial
            map={textures.lacqueredWood}
            bumpMap={textures.lacqueredWoodBump}
            bumpScale={0.055}
            color={theme.pillarColor}
            roughness={0.58}
          />
        </mesh>
        <mesh position={[0, 5.4, 0]} castShadow>
          <boxGeometry args={[14.5, 1.2, 4.2]} />
          <meshStandardMaterial
            map={textures.dancheongEave}
            color="#e8ece9"
            roughness={0.68}
          />
        </mesh>
        <mesh position={[0, 7.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[11.2, 2.5, 4]} />
          <meshStandardMaterial
            map={textures.giwaRoof}
            bumpMap={textures.giwaBump}
            bumpScale={0.08}
            color={theme.roofColor}
            roughness={0.68}
          />
        </mesh>
        {/* Interactive Wooden Palace Double Doors (문 열기 animation) */}
        <InteractivePalaceGateDoors textures={textures} />
      </group>

      {/* Hanyang Street (한양 저잣거리) Market Stalls & Cheongsachorong Lanterns beyond South Gate */}
      {!theme.hasOceanSurround && (
        <HanyangStreetVista textures={textures} isNight={isNight} />
      )}

      {/* Organic Multi-Layered Distant Mountain Ridges */}
      <OrganicMountainRange theme={theme} />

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

      {/* Biome-Specific Organic Trees (Pines / Crimson Maples / Snowy Firs / Pink Cherry Blossoms) */}
      <BiomeTree position={[-24.0, 0, -17.5]} scale={1.25} theme={theme} textures={textures} />
      <BiomeTree position={[-19.5, 0, -23.0]} scale={1.05} theme={theme} textures={textures} />
      <BiomeTree position={[22.5, 0, -18.5]} scale={1.2} theme={theme} textures={textures} />
      <BiomeTree position={[26.5, 0, 14.5]} scale={1.3} theme={theme} textures={textures} />
      <BiomeTree position={[20.0, 0, 21.0]} scale={1.1} theme={theme} textures={textures} />

      <BiomeWeatherParticles
        theme={theme}
        weatherMode={weatherMode}
        isLowSpec={isLowSpec}
      />
      <WorldRelicsAndObjectiveBeam />
      <ChronoRiftField />
    </group>
  );
}

function ChronoRiftOrb({
  position,
  name,
  phase,
}: {
  position: [number, number, number];
  name: string;
  phase: number;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const auraRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phase;
    if (coreRef.current) {
      coreRef.current.position.y = 1.65 + Math.sin(t * 2.4) * 0.24;
      coreRef.current.rotation.y = t * 1.4;
      coreRef.current.rotation.x = t * 0.85;
    }
    if (ringARef.current) {
      ringARef.current.position.y = 1.65 + Math.sin(t * 2.4) * 0.24;
      ringARef.current.rotation.x = Math.PI * 0.35 + Math.sin(t * 1.2) * 0.25;
      ringARef.current.rotation.z = t * 1.7;
    }
    if (ringBRef.current) {
      ringBRef.current.position.y = 1.65 + Math.sin(t * 2.4) * 0.24;
      ringBRef.current.rotation.y = -t * 1.5;
      ringBRef.current.rotation.x = -Math.PI * 0.32;
    }
    if (auraRef.current) {
      const s = 0.92 + Math.sin(t * 3.8) * 0.14;
      auraRef.current.scale.set(s, s, 1);
    }
  });

  const handleRiftClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    const store = useGameStore.getState();
    if (!store.hasStarted || store.activeDialogue || store.activeDrawer !== "none") {
      return;
    }
    const dist = Math.hypot(
      store.playerPosition[0] - position[0],
      store.playerPosition[2] - position[2]
    );
    if (dist <= 8.5) {
      store.castChronoWave();
    } else {
      store.pushToast(
        `🌀 「${name}」까지 ${Math.round(dist)}m — 가까이 이동해 F(시공 파동)로 정화하세요!`
      );
    }
  };

  return (
    <group position={position} onClick={handleRiftClick}>
      {/* Ground danger/target sigil ring */}
      <mesh ref={auraRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[0.95, 1.32, 32]} />
        <meshBasicMaterial
          color="#ff4b91"
          transparent
          opacity={0.72}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <circleGeometry args={[0.9, 24]} />
        <meshBasicMaterial
          color="#460f2b"
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </mesh>
      {/* Subtle rising rift beacon column */}
      <mesh position={[0, 2.4, 0]}>
        <cylinderGeometry args={[0.26, 0.55, 4.8, 16, 1, true]} />
        <meshBasicMaterial
          color="#d63b84"
          transparent
          opacity={0.2}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Floating spinning Chrono-Rift octahedral crystal */}
      <mesh ref={coreRef} position={[0, 1.65, 0]} castShadow>
        <octahedronGeometry args={[0.56, 0]} />
        <meshStandardMaterial
          color="#ff3b7f"
          emissive="#c9185c"
          emissiveIntensity={1.2}
          roughness={0.2}
          metalness={0.65}
        />
      </mesh>
      {/* Counter-rotating golden & crimson temporal rings */}
      <mesh ref={ringARef} position={[0, 1.65, 0]}>
        <torusGeometry args={[0.98, 0.055, 10, 32]} />
        <meshBasicMaterial color="#ffd166" transparent opacity={0.86} />
      </mesh>
      <mesh ref={ringBRef} position={[0, 1.65, 0]}>
        <torusGeometry args={[1.22, 0.04, 10, 32]} />
        <meshBasicMaterial color="#ff5ca8" transparent opacity={0.78} />
      </mesh>
    </group>
  );
}

function ChronoRiftField() {
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const purifiedRiftIds = useGameStore((s) => s.purifiedRiftIds);
  const rifts = CHRONO_RIFTS_BY_HERO[selectedHeroId];

  return (
    <group>
      {rifts.map((rift, idx) => {
        if (purifiedRiftIds.includes(rift.id)) return null;
        return (
          <ChronoRiftOrb
            key={rift.id}
            position={rift.position}
            name={rift.name}
            phase={idx * 2.1}
          />
        );
      })}
    </group>
  );
}
