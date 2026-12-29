"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getHeroChapter } from "@/data/chapters";
import { useGameStore } from "@/store/gameStore";
import { OptionalGlbModel } from "./OptionalGlbModel";

// Shared architectural material palette (Joseon Dancheong & Granite)
const PALETTE = {
  granite: "#c4bcb0",
  graniteDark: "#9c9385",
  courtyardStone: "#b8ae9e",
  royalPath: "#d6cebf",
  vermilion: "#9e2d24",
  dancheongGreen: "#2a6255",
  dancheongGold: "#c99b49",
  kiwaRoof: "#3a4048",
  kiwaRidge: "#58606a",
  woodDark: "#4e3626",
  hanjiWindow: "#efe4cd",
  bronze: "#b58b46",
  pineBark: "#523a29",
  pineLeaf: "#2a4e36",
  pondWater: "#2b5e63",
};

const SKY_MOODS = {
  dawn: {
    sky: "#d9b99b",
    fog: "#d8bda4",
    sunColor: "#ffcf96",
    sunPos: [34, 24, 20] as [number, number, number],
    sunIntensity: 1.85,
    ambientIntensity: 0.72,
  },
  morning: {
    sky: "#b8cfe0",
    fog: "#c8d6df",
    sunColor: "#fff1d4",
    sunPos: [28, 38, 16] as [number, number, number],
    sunIntensity: 2.1,
    ambientIntensity: 0.82,
  },
  afternoon: {
    sky: "#c7d4dc",
    fog: "#d1d5d4",
    sunColor: "#ffe4b8",
    sunPos: [-26, 32, 22] as [number, number, number],
    sunIntensity: 2.0,
    ambientIntensity: 0.78,
  },
  golden: {
    sky: "#d4a67d",
    fog: "#cfa582",
    sunColor: "#ffbe73",
    sunPos: [-36, 18, 14] as [number, number, number],
    sunIntensity: 2.25,
    ambientIntensity: 0.74,
  },
};

function KoreanPineTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.4, 0]} rotation={[0.06, 0, 0.08]} castShadow>
        <cylinderGeometry args={[0.22, 0.36, 2.9, 8]} />
        <meshStandardMaterial color={PALETTE.pineBark} roughness={0.92} />
      </mesh>
      <mesh position={[0.45, 2.6, 0.1]} rotation={[0, 0, -0.55]} castShadow>
        <cylinderGeometry args={[0.11, 0.18, 1.6, 7]} />
        <meshStandardMaterial color={PALETTE.pineBark} roughness={0.92} />
      </mesh>
      <mesh position={[-0.4, 2.4, -0.15]} rotation={[0.1, 0, 0.52]} castShadow>
        <cylinderGeometry args={[0.1, 0.16, 1.5, 7]} />
        <meshStandardMaterial color={PALETTE.pineBark} roughness={0.92} />
      </mesh>
      {/* Layered Korean pine needle pads */}
      <mesh position={[0, 3.25, 0]} castShadow>
        <dodecahedronGeometry args={[1.45, 1]} />
        <meshStandardMaterial color={PALETTE.pineLeaf} roughness={0.85} />
      </mesh>
      <mesh position={[1.1, 2.95, 0.2]} scale={[1.1, 0.62, 1.0]} castShadow>
        <dodecahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#2f5a3e" roughness={0.85} />
      </mesh>
      <mesh position={[-1.05, 2.75, -0.25]} scale={[1.05, 0.58, 1.0]} castShadow>
        <dodecahedronGeometry args={[0.98, 1]} />
        <meshStandardMaterial color="#244630" roughness={0.85} />
      </mesh>
    </group>
  );
}

function StoneLantern({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.52, 0.5, 6]} />
        <meshStandardMaterial color={PALETTE.graniteDark} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.22, 1.15, 6]} />
        <meshStandardMaterial color={PALETTE.granite} roughness={0.85} />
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
        <meshStandardMaterial color={PALETTE.graniteDark} roughness={0.82} />
      </mesh>
    </group>
  );
}

function RoyalBanner({
  position,
  color,
}: {
  position: [number, number, number];
  color: string;
}) {
  const clothRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (clothRef.current) {
      clothRef.current.rotation.y =
        Math.sin(clock.getElapsedTime() * 2.1 + position[0]) * 0.16;
    }
  });
  return (
    <group position={position}>
      <mesh position={[0, 2.3, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.07, 4.6, 8]} />
        <meshStandardMaterial color={PALETTE.woodDark} roughness={0.7} />
      </mesh>
      <mesh position={[0, 4.65, 0]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial
          color={PALETTE.dancheongGold}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>
      <mesh ref={clothRef} position={[0.45, 3.65, 0]} castShadow>
        <boxGeometry args={[0.85, 1.45, 0.04]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
    </group>
  );
}

function ProceduralGeunjeongjeon() {
  return (
    <group position={[0, 0, -20]}>
      {/* Lower Woldae Terrace (y: 0 -> 1.0) */}
      <mesh position={[0, 0.5, 0]} receiveShadow castShadow>
        <boxGeometry args={[28, 1.0, 18]} />
        <meshStandardMaterial color={PALETTE.granite} roughness={0.88} />
      </mesh>

      {/* Upper Woldae Terrace (y: 1.0 -> 2.0) */}
      <mesh position={[0, 1.5, -0.25]} receiveShadow castShadow>
        <boxGeometry args={[23, 1.0, 14.5]} />
        <meshStandardMaterial color="#cdc5b9" roughness={0.85} />
      </mesh>

      {/* Lower Royal Central Stairs (z: +9 -> +12.5 in local, i.e. world -11 -> -7.5) */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={`lower-step-${i}`}
          position={[0, 0.1 + i * 0.2, 12.1 - i * 0.68]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[6.4, 0.2, 0.72]} />
          <meshStandardMaterial color={PALETTE.royalPath} roughness={0.84} />
        </mesh>
      ))}
      {/* Carved Royal Dapdo Ramp (답도) center */}
      <mesh
        position={[0, 0.54, 10.75]}
        rotation={[0.28, 0, 0]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[1.6, 0.12, 3.7]} />
        <meshStandardMaterial color="#dfd6c5" roughness={0.72} />
      </mesh>

      {/* Upper Royal Central Stairs (world z: -11 -> -13) */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`upper-step-${i}`}
          position={[0, 1.12 + i * 0.25, 8.75 - i * 0.52]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[5.6, 0.25, 0.56]} />
          <meshStandardMaterial color={PALETTE.royalPath} roughness={0.84} />
        </mesh>
      ))}

      {/* Stone Balustrade Posts along Lower Woldae */}
      {[-13.5, -10.2, -6.8, -3.5, 3.5, 6.8, 10.2, 13.5].map((x) => (
        <group key={`bal-post-${x}`} position={[x, 1.35, 8.85]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.75, 0.38]} />
            <meshStandardMaterial color={PALETTE.graniteDark} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshStandardMaterial color={PALETTE.royalPath} roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Balustrade horizontal rails (left & right of stairs) */}
      <mesh position={[-8.5, 1.48, 8.85]} castShadow>
        <boxGeometry args={[10.2, 0.18, 0.24]} />
        <meshStandardMaterial color={PALETTE.graniteDark} roughness={0.85} />
      </mesh>
      <mesh position={[8.5, 1.48, 8.85]} castShadow>
        <boxGeometry args={[10.2, 0.18, 0.24]} />
        <meshStandardMaterial color={PALETTE.graniteDark} roughness={0.85} />
      </mesh>

      {/* Main Hall Base Plinth on Upper Terrace */}
      <mesh position={[0, 2.25, -1.2]} receiveShadow castShadow>
        <boxGeometry args={[18.8, 0.5, 10.4]} />
        <meshStandardMaterial color={PALETTE.graniteDark} roughness={0.86} />
      </mesh>

      {/* Main Hall Inner Walls (Cream Hanji + Lattice + Vermilion Frame) */}
      <mesh position={[0, 4.9, -1.2]} castShadow receiveShadow>
        <boxGeometry args={[17.2, 4.8, 8.8]} />
        <meshStandardMaterial color={PALETTE.hanjiWindow} roughness={0.85} />
      </mesh>

      {/* Central Royal Entrance & Golden Throne Depth */}
      <mesh position={[0, 4.35, 3.24]}>
        <boxGeometry args={[4.4, 3.7, 0.14]} />
        <meshStandardMaterial color="#2a1912" roughness={0.7} />
      </mesh>
      {/* Royal Throne Silhouette inside entrance */}
      <mesh position={[0, 3.55, 3.16]}>
        <boxGeometry args={[1.6, 1.4, 0.2]} />
        <meshStandardMaterial
          color={PALETTE.dancheongGold}
          metalness={0.55}
          roughness={0.35}
        />
      </mesh>

      {/* Vermilion Pillars (Front & Back Colonade) */}
      {[-8.4, -5.6, -2.8, 2.8, 5.6, 8.4].map((x) => (
        <React.Fragment key={`pillar-${x}`}>
          <mesh position={[x, 4.85, 3.45]} castShadow>
            <cylinderGeometry args={[0.26, 0.3, 5.0, 12]} />
            <meshStandardMaterial color={PALETTE.vermilion} roughness={0.68} />
          </mesh>
          <mesh position={[x, 4.85, -5.85]} castShadow>
            <cylinderGeometry args={[0.26, 0.3, 5.0, 12]} />
            <meshStandardMaterial color={PALETTE.vermilion} roughness={0.68} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Dancheong Eaves & Bracket Frieze (Lower Tier) */}
      <mesh position={[0, 7.35, -1.2]} castShadow>
        <boxGeometry args={[19.2, 0.65, 10.6]} />
        <meshStandardMaterial color={PALETTE.dancheongGreen} roughness={0.72} />
      </mesh>
      <mesh position={[0, 7.0, -1.2]}>
        <boxGeometry args={[18.9, 0.22, 10.3]} />
        <meshStandardMaterial color={PALETTE.vermilion} roughness={0.72} />
      </mesh>

      {/* Lower Tier Paljak Tiled Roof (하층 지붕) */}
      <mesh position={[0, 8.55, -1.2]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[16.2, 2.35, 4]} />
        <meshStandardMaterial color={PALETTE.kiwaRoof} roughness={0.76} />
      </mesh>

      {/* Upper Tier Hall (중층 몸체) */}
      <mesh position={[0, 10.15, -1.2]} castShadow>
        <boxGeometry args={[12.8, 2.4, 6.4]} />
        <meshStandardMaterial color={PALETTE.vermilion} roughness={0.72} />
      </mesh>
      <mesh position={[0, 11.45, -1.2]} castShadow>
        <boxGeometry args={[14.0, 0.55, 7.6]} />
        <meshStandardMaterial color={PALETTE.dancheongGreen} roughness={0.72} />
      </mesh>

      {/* Royal Name Plaque (근정전 현판) */}
      <mesh position={[0, 9.75, 2.15]} castShadow>
        <boxGeometry args={[2.9, 1.15, 0.18]} />
        <meshStandardMaterial color="#1f1a17" roughness={0.5} />
      </mesh>
      <mesh position={[0, 9.75, 2.25]}>
        <boxGeometry args={[2.6, 0.85, 0.04]} />
        <meshStandardMaterial
          color={PALETTE.dancheongGold}
          metalness={0.65}
          roughness={0.32}
        />
      </mesh>

      {/* Upper Tier Grand Paljak Roof (상층 지붕) */}
      <mesh
        position={[0, 13.05, -1.2]}
        rotation={[0, Math.PI / 4, 0]}
        castShadow
      >
        <coneGeometry args={[12.2, 3.0, 4]} />
        <meshStandardMaterial color={PALETTE.kiwaRoof} roughness={0.72} />
      </mesh>
      {/* Yongmaru Ridge Beam (용마루) */}
      <mesh position={[0, 14.5, -1.2]} castShadow>
        <boxGeometry args={[8.4, 0.42, 0.52]} />
        <meshStandardMaterial color={PALETTE.kiwaRidge} roughness={0.65} />
      </mesh>

      {/* Royal Flags flanking the upper terrace */}
      <RoyalBanner position={[-6.8, 2.0, 5.2]} color="#b93a2e" />
      <RoyalBanner position={[6.8, 2.0, 5.2]} color="#2f668c" />
    </group>
  );
}

function ProceduralJiphyeonjeon() {
  return (
    <group position={[-23, 0, -2]}>
      {/* Granite Stone Foundation */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.8, 0.9, 15.0]} />
        <meshStandardMaterial color={PALETTE.granite} roughness={0.86} />
      </mesh>
      {/* Wooden Veranda (마루) facing East */}
      <mesh position={[4.6, 0.95, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.16, 13.8]} />
        <meshStandardMaterial color="#7a563a" roughness={0.8} />
      </mesh>
      {/* Hanok Body */}
      <mesh position={[-0.4, 2.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.8, 3.4, 13.4]} />
        <meshStandardMaterial color="#f2e6cf" roughness={0.84} />
      </mesh>
      {/* Warm glowing lattice scholar windows */}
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
      {/* Vermilion Pillars along veranda */}
      {[-6.2, -3.1, 0, 3.1, 6.2].map((z) => (
        <mesh key={`jip-pil-${z}`} position={[5.1, 2.65, z]} castShadow>
          <cylinderGeometry args={[0.18, 0.2, 3.4, 10]} />
          <meshStandardMaterial color={PALETTE.vermilion} roughness={0.7} />
        </mesh>
      ))}
      {/* Dancheong Beam */}
      <mesh position={[0.2, 4.45, 0]} castShadow>
        <boxGeometry args={[10.8, 0.42, 14.4]} />
        <meshStandardMaterial color={PALETTE.dancheongGreen} roughness={0.74} />
      </mesh>
      {/* Kiwa Tiled Roof */}
      <mesh position={[0.2, 5.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[10.8, 2.4, 4]} />
        <meshStandardMaterial color={PALETTE.kiwaRoof} roughness={0.75} />
      </mesh>
      <mesh position={[0.2, 6.9, 0]} castShadow>
        <boxGeometry args={[0.45, 0.35, 8.8]} />
        <meshStandardMaterial color={PALETTE.kiwaRidge} roughness={0.65} />
      </mesh>
    </group>
  );
}

function ProceduralGanuidaeObservatory() {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y = t * 0.25;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x = t * 0.38;
      innerRingRef.current.rotation.z = t * 0.18;
    }
  });

  return (
    <group position={[22, 0, -2]}>
      {/* Observatory Stone Platform (y: 0 -> 1.2) */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.0, 1.2, 12.0]} />
        <meshStandardMaterial color={PALETTE.granite} roughness={0.88} />
      </mesh>

      {/* Walkable West Stairs (world x: 14.5 -> 17.0, z: -3.5 -> -0.5) */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`obs-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial color={PALETTE.royalPath} roughness={0.85} />
        </mesh>
      ))}

      {/* Honcheoni (Armillary Sphere) centerpiece */}
      <group position={[0, 1.2, 0]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.95, 1.12, 0.9, 8]} />
          <meshStandardMaterial color={PALETTE.graniteDark} roughness={0.85} />
        </mesh>
        <group position={[0, 2.05, 0]}>
          <mesh ref={outerRingRef} castShadow>
            <torusGeometry args={[1.1, 0.065, 12, 36]} />
            <meshStandardMaterial
              color={PALETTE.bronze}
              metalness={0.78}
              roughness={0.28}
            />
          </mesh>
          <mesh ref={innerRingRef} rotation={[Math.PI / 3, 0, 0]} castShadow>
            <torusGeometry args={[0.82, 0.055, 12, 32]} />
            <meshStandardMaterial
              color="#d8b062"
              metalness={0.8}
              roughness={0.25}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.24, 16, 16]} />
            <meshStandardMaterial
              color="#46749e"
              metalness={0.5}
              roughness={0.35}
            />
          </mesh>
        </group>
      </group>

      {/* Angbuilgu (Hemispherical Sundial) */}
      <group position={[-2.0, 1.2, 3.8]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[0.85, 0.8, 0.85]} />
          <meshStandardMaterial color={PALETTE.graniteDark} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.95, 0]} rotation={[Math.PI, 0, 0]} castShadow>
          <sphereGeometry
            args={[0.45, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]}
          />
          <meshStandardMaterial
            color="#3e4b49"
            metalness={0.72}
            roughness={0.35}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Cheugugi (Rain Gauge) */}
      <group position={[2.2, 1.2, -3.2]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.72, 0.7, 0.72]} />
          <meshStandardMaterial color={PALETTE.graniteDark} roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.05, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.72, 14]} />
          <meshStandardMaterial
            color={PALETTE.bronze}
            metalness={0.75}
            roughness={0.32}
          />
        </mesh>
      </group>
    </group>
  );
}

function LotusPondGarden() {
  const waterRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (waterRef.current) {
      waterRef.current.position.y =
        0.04 + Math.sin(clock.getElapsedTime() * 1.4) * 0.015;
    }
  });

  const lotusPositions: [number, number][] = [
    [-25, 15],
    [-21, 18],
    [-17.5, 14.5],
    [-23, 21.5],
    [-18.5, 20.5],
  ];

  return (
    <group>
      {/* Stone Border around Pond */}
      <mesh position={[-22.2, 0.14, 17.6]} receiveShadow>
        <boxGeometry args={[17.2, 0.28, 13.8]} />
        <meshStandardMaterial color={PALETTE.graniteDark} roughness={0.9} />
      </mesh>
      {/* Shimmering Pond Water */}
      <mesh
        ref={waterRef}
        position={[-22.2, 0.04, 17.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[15.8, 12.4]} />
        <meshStandardMaterial
          color={PALETTE.pondWater}
          metalness={0.35}
          roughness={0.18}
        />
      </mesh>
      {/* Lotus Pads & Blossoms */}
      {lotusPositions.map(([x, z], idx) => (
        <group key={`lotus-${idx}`} position={[x, 0.18, z]}>
          <mesh rotation={[-Math.PI / 2, 0, idx]}>
            <circleGeometry args={[0.68, 12]} />
            <meshStandardMaterial color="#3c7353" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <coneGeometry args={[0.18, 0.22, 6]} />
            <meshStandardMaterial color="#f2b6c1" roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* Decorative Miniature Pavilion Stone Lantern on Pond Island */}
      <mesh position={[-22.2, 0.35, 17.6]} castShadow receiveShadow>
        <cylinderGeometry args={[2.2, 2.5, 0.65, 8]} />
        <meshStandardMaterial color={PALETTE.granite} roughness={0.85} />
      </mesh>
      <KoreanPineTree position={[-22.2, 0.65, 17.6]} scale={0.95} />
    </group>
  );
}

function AmbientSunlightMotes() {
  const count = 90;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 19.3) % 64) - 32,
        y: 0.8 + ((i * 7.1) % 8.5),
        z: ((i * 23.7) % 58) - 28,
        speed: 0.25 + (i % 5) * 0.08,
        phase: i * 1.13,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      dummy.position.set(
        s.x + Math.sin(t * s.speed + s.phase) * 0.9,
        s.y + Math.cos(t * s.speed * 0.7 + s.phase) * 0.45,
        s.z + Math.cos(t * s.speed + s.phase) * 0.7
      );
      const scale = 0.045 + Math.sin(t * 2 + s.phase) * 0.015;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#ffe4a1" transparent opacity={0.62} />
    </instancedMesh>
  );
}

function ProceduralTurtleShipDock() {
  const shipRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (shipRef.current) {
      shipRef.current.rotation.z = Math.sin(t * 1.1) * 0.025;
      shipRef.current.position.y = 1.65 + Math.sin(t * 1.4) * 0.04;
    }
  });

  return (
    <group position={[22, 0, -2]}>
      {/* Stone & Timber Drydock Platform (exact same collider footprint as Ganuidae) */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.0, 1.2, 12.0]} />
        <meshStandardMaterial color="#8c8376" roughness={0.88} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`dock-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial color={PALETTE.royalPath} roughness={0.85} />
        </mesh>
      ))}
      {/* Shallow water basin inside drydock */}
      <mesh position={[0, 1.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.6, 10.6]} />
        <meshStandardMaterial color="#234f63" metalness={0.35} roughness={0.22} />
      </mesh>

      {/* 3D Turtle Ship (거북선) Centerpiece */}
      <group ref={shipRef} position={[0, 1.65, 0]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Lower Pine Hull */}
        <mesh castShadow>
          <boxGeometry args={[5.8, 0.9, 2.3]} />
          <meshStandardMaterial color="#6b4a2f" roughness={0.84} />
        </mesh>
        {/* Curved Iron-Plated Turtle Roof */}
        <mesh position={[0, 0.72, 0]} scale={[1.0, 0.52, 0.96]} castShadow>
          <cylinderGeometry args={[1.15, 1.25, 5.4, 10, 1, false]} />
          <meshStandardMaterial
            color="#3e4247"
            metalness={0.52}
            roughness={0.5}
          />
        </mesh>
        {/* Iron Spikes along Turtle Roof */}
        {[-1.8, -0.9, 0, 0.9, 1.8].map((x) => (
          <mesh key={`spike-${x}`} position={[x, 1.28, 0]}>
            <coneGeometry args={[0.11, 0.34, 5]} />
            <meshStandardMaterial color="#8a9096" metalness={0.78} roughness={0.32} />
          </mesh>
        ))}
        {/* Carved Golden Dragon Head Prow (용두) */}
        <group position={[3.25, 0.55, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.95, 0.65, 0.7]} />
            <meshStandardMaterial
              color="#c89a45"
              metalness={0.62}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[0.45, 0.05, 0]}>
            <sphereGeometry args={[0.22, 10, 10]} />
            <meshStandardMaterial color="#b5332a" emissive="#ff6b35" emissiveIntensity={0.45} />
          </mesh>
        </group>
        {/* Naval Mast & Admiral Banner */}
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

function ProceduralGeojunggiPlatform() {
  const stoneRef = useRef<THREE.Mesh>(null);
  const wheelRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (stoneRef.current) {
      stoneRef.current.position.y = 1.9 + Math.sin(t * 1.0) * 0.45;
    }
    if (wheelRef.current) {
      wheelRef.current.rotation.z = t * 0.8;
    }
  });

  return (
    <group position={[22, 0, -2]}>
      {/* Hwaseong Construction Stone Terrace */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.0, 1.2, 12.0]} />
        <meshStandardMaterial color={PALETTE.granite} roughness={0.88} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`geo-step-${i}`}
          position={[-7.2 + i * 0.62, 0.15 + i * 0.3, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.3, 3.0]} />
          <meshStandardMaterial color={PALETTE.royalPath} roughness={0.85} />
        </mesh>
      ))}

      {/* Animated 3D Geojunggi Pulley Crane (다산 정약용의 거중기) */}
      <group position={[0, 1.2, 0]}>
        {/* Four Timber A-Frame Support Beams */}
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
        {/* Top Pulley Crossbeam */}
        <mesh position={[0, 4.1, 0]} castShadow>
          <boxGeometry args={[2.3, 0.32, 0.4]} />
          <meshStandardMaterial color="#583a22" roughness={0.84} />
        </mesh>
        {/* Rotating Pulley Wheel */}
        <mesh ref={wheelRef} position={[0, 3.7, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.26, 16]} />
          <meshStandardMaterial color="#b58a48" metalness={0.55} roughness={0.4} />
        </mesh>
        {/* Rope Lines */}
        <mesh position={[0, 2.75, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 2.1, 8]} />
          <meshStandardMaterial color="#d2be96" roughness={0.95} />
        </mesh>
        {/* Hoisted Hwaseong Granite Fortress Block */}
        <mesh ref={stoneRef} position={[0, 1.9, 0]} castShadow>
          <boxGeometry args={[1.45, 0.92, 1.1]} />
          <meshStandardMaterial color="#ccc4b6" roughness={0.86} />
        </mesh>
      </group>

      {/* Stacked Hwaseong Fortress Bricks */}
      <mesh position={[-2.2, 1.65, 3.6]} castShadow>
        <boxGeometry args={[1.4, 0.9, 1.1]} />
        <meshStandardMaterial color="#7d7a77" roughness={0.9} />
      </mesh>
      <mesh position={[2.3, 1.6, -3.4]} castShadow>
        <boxGeometry args={[1.2, 0.8, 1.0]} />
        <meshStandardMaterial color="#8c867e" roughness={0.9} />
      </mesh>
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
      {/* Interactive Relics for Active Hero Chapter */}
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
                  <meshStandardMaterial
                    color={
                      selectedHeroId === "yisunsin"
                        ? "#2c4663"
                        : PALETTE.vermilion
                    }
                    roughness={0.65}
                  />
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

      {/* Current Main Objective Beacon Pillar */}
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
            color="#ffd372"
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
  const chapter = getHeroChapter(selectedHeroId);
  const activeScene =
    chapter.scenes.find((s) => s.actNumber === currentAct) ??
    chapter.scenes[chapter.scenes.length - 1];
  const mood = SKY_MOODS[activeScene.skyMood];

  return (
    <group>
      {/* Dynamic Joseon Sky & Atmospheric Fog */}
      <color attach="background" args={[mood.sky]} />
      <fog attach="fog" args={[mood.fog, 42, 118]} />

      {/* Lighting */}
      <ambientLight intensity={mood.ambientIntensity} color="#fff5e6" />
      <hemisphereLight args={["#ffe9c8", "#5b5145", 0.55]} />
      <directionalLight
        position={mood.sunPos}
        intensity={mood.sunIntensity}
        color={mood.sunColor}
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

      {/* Main Courtyard Granite Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color={PALETTE.courtyardStone} roughness={0.94} />
      </mesh>

      {/* Central Royal Stone Pathway */}
      <mesh position={[0, 0.025, 10.2]} receiveShadow>
        <boxGeometry args={[6.4, 0.05, 36.5]} />
        <meshStandardMaterial color={PALETTE.royalPath} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.04, 10.2]} receiveShadow>
        <boxGeometry args={[2.0, 0.04, 36.5]} />
        <meshStandardMaterial color="#e5ddcf" roughness={0.82} />
      </mesh>

      {/* Rank Stones / Courtyard Markers */}
      {[-3, 1, 5, 9, 13, 17].map((z, idx) => (
        <React.Fragment key={`rank-stone-${z}`}>
          <mesh position={[-5.2, 0.62, z]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 1.24, 0.34]} />
            <meshStandardMaterial
              color={idx === 2 ? "#e2d4b5" : PALETTE.granite}
              roughness={0.86}
            />
          </mesh>
          <mesh position={[5.2, 0.62, z]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 1.24, 0.34]} />
            <meshStandardMaterial color={PALETTE.granite} roughness={0.86} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Main Palace Hall (Geunjeongjeon / Jeseungdang / Hwaseong Haenggung) */}
      <OptionalGlbModel
        assetKey="geunjeongjeon"
        fallback={<ProceduralGeunjeongjeon />}
      />

      {/* West Scholar / Command Hall (Jiphyeonjeon / Gunryeongcheong / Kyujanggak) */}
      <OptionalGlbModel
        assetKey="jiphyeonjeon"
        fallback={<ProceduralJiphyeonjeon />}
      />

      {/* East Hero Signature Landmark: Honcheoni (Sejong) | Turtle Ship (Yi Sun-sin) | Geojunggi Crane (Jeongjo) */}
      {selectedHeroId === "sejong" && (
        <OptionalGlbModel
          assetKey="honcheoni"
          fallback={<ProceduralGanuidaeObservatory />}
        />
      )}
      {selectedHeroId === "yisunsin" && <ProceduralTurtleShipDock />}
      {selectedHeroId === "jeongjo" && <ProceduralGeojunggiPlatform />}

      {/* Southwest Lotus Pond / Harbor Basin */}
      <LotusPondGarden />

      {/* Surrounding Courtyard Walls */}
      <mesh position={[0, 2.2, -33.5]} castShadow receiveShadow>
        <boxGeometry args={[72, 4.4, 1.4]} />
        <meshStandardMaterial color="#d8cec0" roughness={0.9} />
      </mesh>
      <mesh position={[0, 4.65, -33.5]} castShadow>
        <boxGeometry args={[73, 0.65, 2.2]} />
        <meshStandardMaterial color={PALETTE.kiwaRoof} roughness={0.78} />
      </mesh>
      <mesh position={[-35.5, 2.2, -1.5]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 4.4, 65]} />
        <meshStandardMaterial color="#d8cec0" roughness={0.9} />
      </mesh>
      <mesh position={[-35.5, 4.65, -1.5]} castShadow>
        <boxGeometry args={[2.2, 0.65, 66]} />
        <meshStandardMaterial color={PALETTE.kiwaRoof} roughness={0.78} />
      </mesh>
      <mesh position={[35.5, 2.2, -1.5]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 4.4, 65]} />
        <meshStandardMaterial color="#d8cec0" roughness={0.9} />
      </mesh>
      <mesh position={[35.5, 4.65, -1.5]} castShadow>
        <boxGeometry args={[2.2, 0.65, 66]} />
        <meshStandardMaterial color={PALETTE.kiwaRoof} roughness={0.78} />
      </mesh>

      {/* South Gate */}
      <group position={[0, 0, 30.2]}>
        <mesh position={[-20, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[32, 4.4, 1.4]} />
          <meshStandardMaterial color="#d8cec0" roughness={0.9} />
        </mesh>
        <mesh position={[20, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[32, 4.4, 1.4]} />
          <meshStandardMaterial color="#d8cec0" roughness={0.9} />
        </mesh>
        <mesh position={[-4.5, 2.6, 0]} castShadow>
          <boxGeometry args={[1.6, 5.2, 2.4]} />
          <meshStandardMaterial color={PALETTE.vermilion} roughness={0.72} />
        </mesh>
        <mesh position={[4.5, 2.6, 0]} castShadow>
          <boxGeometry args={[1.6, 5.2, 2.4]} />
          <meshStandardMaterial color={PALETTE.vermilion} roughness={0.72} />
        </mesh>
        <mesh position={[0, 5.4, 0]} castShadow>
          <boxGeometry args={[14.5, 1.2, 4.2]} />
          <meshStandardMaterial color={PALETTE.dancheongGreen} roughness={0.72} />
        </mesh>
        <mesh position={[0, 7.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[11.2, 2.5, 4]} />
          <meshStandardMaterial color={PALETTE.kiwaRoof} roughness={0.74} />
        </mesh>
      </group>

      {/* Distant Mountain Silhouette */}
      <group position={[0, -1, -68]}>
        <mesh position={[0, 14, -10]}>
          <coneGeometry args={[34, 30, 7]} />
          <meshStandardMaterial color="#6e7c76" roughness={0.98} />
        </mesh>
        <mesh position={[-28, 10, -4]}>
          <coneGeometry args={[26, 22, 7]} />
          <meshStandardMaterial color="#7b8780" roughness={0.98} />
        </mesh>
        <mesh position={[30, 11, -6]}>
          <coneGeometry args={[28, 24, 7]} />
          <meshStandardMaterial color="#75827c" roughness={0.98} />
        </mesh>
      </group>

      {/* Stone Lanterns & Pines */}
      <StoneLantern position={[-9.5, 0, -7.0]} />
      <StoneLantern position={[9.5, 0, -7.0]} />
      <StoneLantern position={[-9.5, 0, 12.0]} />
      <StoneLantern position={[9.5, 0, 12.0]} />

      <KoreanPineTree position={[-24.0, 0, -17.5]} scale={1.25} />
      <KoreanPineTree position={[-19.5, 0, -23.0]} scale={1.05} />
      <KoreanPineTree position={[22.5, 0, -18.5]} scale={1.2} />
      <KoreanPineTree position={[26.5, 0, 14.5]} scale={1.3} />
      <KoreanPineTree position={[20.0, 0, 21.0]} scale={1.1} />

      <AmbientSunlightMotes />
      <WorldRelicsAndObjectiveBeam />
    </group>
  );
}
