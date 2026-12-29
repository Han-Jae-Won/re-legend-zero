"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  type CharacterArchetype,
  getCharacterTextures,
} from "@/lib/textures/characterTextures";

interface RealisticJoseonCharacterProps {
  archetype: CharacterArchetype;
  isMovingRef?: React.MutableRefObject<boolean>;
  speedRatioRef?: React.MutableRefObject<number>;
  idlePose?: "royal" | "gongsu" | "artisan" | "commander";
  phaseOffset?: number;
}

const SKIN_TONES: Record<CharacterArchetype, string> = {
  sejong: "#deb28c",
  jang: "#d4a47c",
  jeong: "#e0b794",
  choi: "#d5a782",
  kim: "#c89268",
  yisunsin: "#d19e75",
  nadaeyong: "#d3a27a",
  kwonyul: "#cf9e77",
  ryuseongryong: "#dbb08c",
  jeongjo: "#e2b996",
  jeongyakyong: "#e3bc9a",
  pakjega: "#d9ab84",
  gwanggaeto: "#d5a27a",
  goguryeo_general: "#cf9b74",
  goguryeo_scholar: "#ddb28e",
  yugwansun: "#f0d2b8",
  kimgu: "#ddb18b",
  ahnchangho: "#e0b590",
  yunbonggil: "#e2b995",
};

const BEARD_COLORS: Record<CharacterArchetype, string> = {
  sejong: "#221d1a",
  jang: "#231e1a",
  jeong: "#26211e",
  choi: "#7b7874",
  kim: "#29231e",
  yisunsin: "#211d1a",
  nadaeyong: "#231f1c",
  kwonyul: "#625e5b",
  ryuseongryong: "#484440",
  jeongjo: "#231e1b",
  jeongyakyong: "#25201d",
  pakjega: "#26211e",
  gwanggaeto: "#211c19",
  goguryeo_general: "#2d2825",
  goguryeo_scholar: "#3a3532",
  yugwansun: "#1c191a",
  kimgu: "#4c4946",
  ahnchangho: "#24201d",
  yunbonggil: "#1d1a18",
};

function createPleatedRobeGeometry(): THREE.BufferGeometry {
  const profile = [
    new THREE.Vector2(0.37, 0.0),
    new THREE.Vector2(0.355, 0.12),
    new THREE.Vector2(0.315, 0.36),
    new THREE.Vector2(0.265, 0.64),
    new THREE.Vector2(0.23, 0.84),
    new THREE.Vector2(0.215, 0.92),
  ];
  const geo = new THREE.LatheGeometry(profile, 36);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    const hemWeight = Math.max(0, 1 - y / 0.92);
    const pleat =
      (Math.sin(angle * 10) * 0.015 + Math.cos(angle * 6) * 0.009) * hemWeight;
    const scale = r > 0.001 ? (r + pleat) / r : 1;
    pos.setXYZ(i, x * scale * 1.08, y, z * scale * 0.9);
  }
  geo.computeVertexNormals();
  return geo;
}

function createUpperTorsoGeometry(): THREE.BufferGeometry {
  const profile = [
    new THREE.Vector2(0.21, 0.0),
    new THREE.Vector2(0.225, 0.14),
    new THREE.Vector2(0.245, 0.34),
    new THREE.Vector2(0.265, 0.48),
    new THREE.Vector2(0.22, 0.56),
    new THREE.Vector2(0.11, 0.6),
  ];
  const geo = new THREE.LatheGeometry(profile, 28);
  geo.scale(1.12, 1.0, 0.84);
  geo.computeVertexNormals();
  return geo;
}

function createOfficialCrownGeometry(isKing: boolean): THREE.BufferGeometry {
  const pts = isKing
    ? [
        new THREE.Vector2(0.118, 0.0),
        new THREE.Vector2(0.122, 0.08),
        new THREE.Vector2(0.114, 0.14),
        new THREE.Vector2(0.095, 0.19),
        new THREE.Vector2(0.086, 0.25),
        new THREE.Vector2(0.068, 0.295),
        new THREE.Vector2(0.0, 0.31),
      ]
    : [
        new THREE.Vector2(0.116, 0.0),
        new THREE.Vector2(0.118, 0.075),
        new THREE.Vector2(0.106, 0.13),
        new THREE.Vector2(0.092, 0.16),
        new THREE.Vector2(0.084, 0.235),
        new THREE.Vector2(0.062, 0.278),
        new THREE.Vector2(0.0, 0.29),
      ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.scale(0.95, 1.0, 1.05);
  geo.computeVertexNormals();
  return geo;
}

function createPaeraengiGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.285, 0.0),
    new THREE.Vector2(0.22, 0.045),
    new THREE.Vector2(0.155, 0.095),
    new THREE.Vector2(0.115, 0.145),
    new THREE.Vector2(0.092, 0.205),
    new THREE.Vector2(0.062, 0.232),
    new THREE.Vector2(0.0, 0.238),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.computeVertexNormals();
  return geo;
}

function createTuguHelmetGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.135, 0.0),
    new THREE.Vector2(0.13, 0.08),
    new THREE.Vector2(0.115, 0.14),
    new THREE.Vector2(0.082, 0.2),
    new THREE.Vector2(0.04, 0.25),
    new THREE.Vector2(0.018, 0.29),
    new THREE.Vector2(0.0, 0.31),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.computeVertexNormals();
  return geo;
}

export function RealisticJoseonCharacter({
  archetype,
  isMovingRef,
  speedRatioRef,
  idlePose = "royal",
  phaseOffset = 0,
}: RealisticJoseonCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const phaseRef = useRef(phaseOffset);

  const textures = useMemo(() => getCharacterTextures(archetype), [archetype]);
  const robeSkirtGeo = useMemo(() => createPleatedRobeGeometry(), []);
  const torsoGeo = useMemo(() => createUpperTorsoGeometry(), []);
  const officialCrownGeo = useMemo(
    () => createOfficialCrownGeometry(archetype === "sejong"),
    [archetype]
  );
  const paeraengiGeo = useMemo(() => createPaeraengiGeometry(), []);
  const tuguGeo = useMemo(() => createTuguHelmetGeometry(), []);

  const isRoyalKing = archetype === "sejong" || archetype === "jeongjo";
  const isGoguryeoWarrior =
    archetype === "gwanggaeto" || archetype === "goguryeo_general";
  const isArmored =
    archetype === "yisunsin" || archetype === "kwonyul" || isGoguryeoWarrior;
  const hasSword =
    archetype === "yisunsin" ||
    archetype === "kwonyul" ||
    archetype === "nadaeyong" ||
    isGoguryeoWarrior;
  const isYuGwanSun = archetype === "yugwansun";
  const isModernHero =
    archetype === "kimgu" ||
    archetype === "ahnchangho" ||
    archetype === "yunbonggil";
  const hasChinBeard =
    !isYuGwanSun &&
    archetype !== "kimgu" &&
    archetype !== "ahnchangho" &&
    archetype !== "yunbonggil";
  const isCarpenter = archetype === "kim";
  const isGatScholar =
    archetype === "jeongyakyong" || archetype === "pakjega";
  const isJeollip =
    archetype === "nadaeyong" ||
    archetype === "kwonyul" ||
    archetype === "jeongjo";

  const skinColor = SKIN_TONES[archetype];
  const beardColor = BEARD_COLORS[archetype];

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const moving = Boolean(isMovingRef?.current);
    const sprint = speedRatioRef?.current ?? 0;

    phaseRef.current += dt * (moving ? 7.4 + sprint * 3.8 : 1.75);
    const t = phaseRef.current;

    if (rootRef.current) {
      rootRef.current.position.y = moving
        ? Math.abs(Math.sin(t)) * 0.048
        : Math.sin(t) * 0.008;
    }

    if (torsoRef.current) {
      torsoRef.current.rotation.y = moving ? Math.sin(t) * 0.09 : 0;
      const breath = 1 + Math.sin(t * 0.9) * 0.01;
      torsoRef.current.scale.set(breath, 1, breath);
    }

    if (headRef.current) {
      headRef.current.rotation.y = moving
        ? -Math.sin(t) * 0.04
        : Math.sin(t * 0.55) * 0.05;
      headRef.current.rotation.x = moving ? 0.03 : Math.sin(t * 0.7) * 0.025;
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (moving) {
        const swing = Math.sin(t) * (0.42 + sprint * 0.16);
        leftArmRef.current.rotation.x = swing;
        rightArmRef.current.rotation.x = -swing;
        leftArmRef.current.rotation.z = 0.08;
        rightArmRef.current.rotation.z = -0.08;
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x =
            -Math.max(0, -swing) * 0.65 - 0.16;
          rightForearmRef.current.rotation.x =
            -Math.max(0, swing) * 0.65 - 0.16;
        }
      } else if (idlePose === "gongsu") {
        leftArmRef.current.rotation.x = -0.44 + Math.sin(t) * 0.02;
        rightArmRef.current.rotation.x = -0.44 + Math.sin(t) * 0.02;
        leftArmRef.current.rotation.z = -0.22;
        rightArmRef.current.rotation.z = 0.22;
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -0.55;
          rightForearmRef.current.rotation.x = -0.55;
        }
      } else if (idlePose === "commander") {
        // Heroic left hand resting near sword hilt, right arm steady
        leftArmRef.current.rotation.x = -0.28 + Math.sin(t) * 0.02;
        rightArmRef.current.rotation.x = -0.14 - Math.sin(t) * 0.02;
        leftArmRef.current.rotation.z = 0.1;
        rightArmRef.current.rotation.z = -0.08;
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -0.48;
          rightForearmRef.current.rotation.x = -0.2;
        }
      } else if (idlePose === "artisan") {
        leftArmRef.current.rotation.x = -0.18 + Math.sin(t) * 0.03;
        rightArmRef.current.rotation.x = -0.35 + Math.cos(t) * 0.03;
        leftArmRef.current.rotation.z = 0.08;
        rightArmRef.current.rotation.z = -0.06;
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -0.25;
          rightForearmRef.current.rotation.x = -0.62;
        }
      } else {
        leftArmRef.current.rotation.x = -0.12 + Math.sin(t) * 0.025;
        rightArmRef.current.rotation.x = -0.12 - Math.sin(t) * 0.025;
        leftArmRef.current.rotation.z = 0.06;
        rightArmRef.current.rotation.z = -0.06;
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -0.22;
          rightForearmRef.current.rotation.x = -0.22;
        }
      }
    }

    if (leftLegRef.current && rightLegRef.current) {
      const stride = moving ? Math.sin(t) * (0.44 + sprint * 0.14) : 0;
      leftLegRef.current.rotation.x = -stride;
      rightLegRef.current.rotation.x = stride;
    }
  });

  const beltPlaques = useMemo(
    () =>
      Array.from({ length: 10 }, (_, idx) => {
        const angle = (idx / 10) * Math.PI * 2;
        return {
          x: Math.sin(angle) * 0.255,
          z: Math.cos(angle) * 0.215,
          rotY: angle,
        };
      }),
    []
  );

  return (
    <group ref={rootRef}>
      {/* LEGS & FOOTWEAR */}
      {([-0.115, 0.115] as const).map((lx, idx) => (
        <group
          key={`leg-${idx}`}
          ref={idx === 0 ? leftLegRef : rightLegRef}
          position={[lx, 0.78, 0]}
        >
          <mesh position={[0, -0.35, 0]} castShadow>
            <cylinderGeometry args={[0.085, 0.065, 0.68, 12]} />
            <meshStandardMaterial
              color={isCarpenter ? "#bfb29a" : "#252020"}
              map={isCarpenter ? textures.robe.map : undefined}
              roughness={0.85}
            />
          </mesh>
          <mesh position={[0, -0.71, 0.04]} castShadow>
            <boxGeometry args={[0.105, 0.12, 0.23]} />
            <meshStandardMaterial
              color={isCarpenter ? "#8c7453" : "#1c191a"}
              roughness={0.68}
            />
          </mesh>
          <mesh position={[0, -0.755, 0.04]}>
            <boxGeometry args={[0.112, 0.032, 0.24]} />
            <meshStandardMaterial color="#dfd6c5" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* LOWER GARMENT: Silk Robe / Black Chima (Yu Gwan-sun) / Armor / Carpenter Trousers */}
      {!isCarpenter ? (
        <group position={[0, 0.12, 0]}>
          <mesh geometry={robeSkirtGeo} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={isYuGwanSun ? "#1d1e22" : "#ffffff"}
              map={isYuGwanSun ? undefined : textures.robe.map}
              bumpMap={textures.robe.bumpMap}
              bumpScale={isArmored ? 0.04 : 0.025}
              roughness={isArmored ? 0.5 : isYuGwanSun ? 0.78 : 0.64}
              metalness={isArmored ? 0.24 : 0.05}
              sheen={isArmored ? 0.2 : 0.45}
              sheenRoughness={0.55}
              sheenColor={isRoyalKing ? "#d96c5b" : "#9db8b2"}
            />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.36, 0.38, 0.055, 24]} />
            <meshStandardMaterial
              color={isArmored ? "#38241d" : isYuGwanSun ? "#f2ede4" : "#ebe3d5"}
              roughness={0.82}
            />
          </mesh>
        </group>
      ) : (
        <group position={[0, 0.68, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.23, 0.29, 0.34, 20]} />
            <meshStandardMaterial
              map={textures.robe.map}
              bumpMap={textures.robe.bumpMap}
              bumpScale={0.03}
              roughness={0.92}
            />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.24, 0.245, 0.08, 20]} />
            <meshStandardMaterial color="#6e5a44" roughness={0.9} />
          </mesh>
        </group>
      )}

      {/* UPPER TORSO, ARMOR/SILK, EMBLEMS, SWORD, ARMS & HEAD */}
      <group ref={torsoRef} position={[0, 0.96, 0]}>
        <mesh geometry={torsoGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={textures.robe.map}
            bumpMap={textures.robe.bumpMap}
            bumpScale={isArmored ? 0.04 : 0.022}
            roughness={isCarpenter ? 0.9 : isArmored ? 0.48 : 0.62}
            metalness={isArmored ? 0.26 : 0.04}
            sheen={isCarpenter ? 0.12 : 0.48}
            sheenRoughness={0.58}
          />
        </mesh>

        {/* Broad Shoulder Yoke / Armored Pauldrons */}
        <mesh position={[0, 0.45, 0]} scale={[1.22, 0.46, 0.84]} castShadow>
          <sphereGeometry args={[0.255, 22, 16]} />
          <meshPhysicalMaterial
            map={textures.robe.map}
            bumpMap={textures.robe.bumpMap}
            bumpScale={isArmored ? 0.035 : 0.018}
            roughness={isCarpenter ? 0.9 : isArmored ? 0.46 : 0.62}
            metalness={isArmored ? 0.28 : 0.04}
          />
        </mesh>

        {/* Armored Bronze Shoulder Dragon Bosses for Yi Sun-sin & Gwon Yul */}
        {isArmored && (
          <>
            <mesh position={[-0.275, 0.46, 0]} rotation={[0, 0, 0.35]} castShadow>
              <sphereGeometry args={[0.095, 14, 12]} />
              <meshStandardMaterial
                color="#b88f46"
                metalness={0.78}
                roughness={0.32}
              />
            </mesh>
            <mesh position={[0.275, 0.46, 0]} rotation={[0, 0, -0.35]} castShadow>
              <sphereGeometry args={[0.095, 14, 12]} />
              <meshStandardMaterial
                color="#b88f46"
                metalness={0.78}
                roughness={0.32}
              />
            </mesh>
          </>
        )}

        {/* White Collar (동정) */}
        <mesh position={[0, 0.545, 0.035]} rotation={[0.22, 0, 0]}>
          <torusGeometry args={[0.105, 0.024, 10, 24]} />
          <meshStandardMaterial color="#f5f0e6" roughness={0.78} />
        </mesh>

        {/* Korean Command Sword (환도) at Left Hip for Military Heroes */}
        {hasSword && (
          <group position={[-0.27, 0.03, 0.05]} rotation={[0.38, 0.15, 0.14]}>
            {/* Scabbard (칼집) */}
            <mesh position={[0, -0.34, 0]} castShadow>
              <cylinderGeometry args={[0.022, 0.016, 0.72, 10]} />
              <meshStandardMaterial color="#1f1b18" roughness={0.55} />
            </mesh>
            {/* Brass Hilt Guard (코등이) */}
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.016, 12]} />
              <meshStandardMaterial
                color="#d8ae58"
                metalness={0.78}
                roughness={0.28}
              />
            </mesh>
            {/* Wrapped Sword Grip */}
            <mesh position={[0, 0.14, 0]} castShadow>
              <cylinderGeometry args={[0.02, 0.022, 0.19, 10]} />
              <meshStandardMaterial color="#42261d" roughness={0.8} />
            </mesh>
            {/* Brass Pommel */}
            <mesh position={[0, 0.24, 0]}>
              <sphereGeometry args={[0.024, 10, 10]} />
              <meshStandardMaterial
                color="#d8ae58"
                metalness={0.8}
                roughness={0.28}
              />
            </mesh>
          </group>
        )}

        {/* Royal/Official Belt (옥대/각대) */}
        {!isCarpenter && (
          <group position={[0, 0.06, 0]}>
            <mesh scale={[1.08, 1, 0.9]}>
              <cylinderGeometry args={[0.242, 0.246, 0.075, 24]} />
              <meshStandardMaterial
                color={isRoyalKing ? "#421c15" : "#231e1b"}
                roughness={0.55}
              />
            </mesh>
            {beltPlaques.map((p, idx) => (
              <mesh
                key={`plaque-${idx}`}
                position={[p.x, 0, p.z]}
                rotation={[0, p.rotY, 0]}
              >
                <boxGeometry args={[0.068, 0.056, 0.016]} />
                <meshStandardMaterial
                  color={isRoyalKing ? "#e8c26b" : "#c7a359"}
                  metalness={0.72}
                  roughness={0.28}
                />
              </mesh>
            ))}
          </group>
        )}

        {/* Royal 4 Dragon Roundels (Sejong & Jeongjo) */}
        {isRoyalKing && textures.emblemMap && (
          <group>
            <mesh position={[0, 0.305, 0.225]} rotation={[-0.08, 0, 0]}>
              <circleGeometry args={[0.122, 28]} />
              <meshStandardMaterial
                map={textures.emblemMap}
                transparent
                roughness={0.38}
                metalness={0.45}
              />
            </mesh>
            <mesh position={[0, 0.31, -0.22]} rotation={[0.06, Math.PI, 0]}>
              <circleGeometry args={[0.122, 28]} />
              <meshStandardMaterial
                map={textures.emblemMap}
                transparent
                roughness={0.38}
                metalness={0.45}
              />
            </mesh>
            <mesh
              position={[-0.272, 0.445, 0.015]}
              rotation={[0, -Math.PI / 2, -0.52]}
            >
              <circleGeometry args={[0.072, 24]} />
              <meshStandardMaterial
                map={textures.emblemMap}
                transparent
                roughness={0.38}
                metalness={0.45}
              />
            </mesh>
            <mesh
              position={[0.272, 0.445, 0.015]}
              rotation={[0, Math.PI / 2, 0.52]}
            >
              <circleGeometry args={[0.072, 24]} />
              <meshStandardMaterial
                map={textures.emblemMap}
                transparent
                roughness={0.38}
                metalness={0.45}
              />
            </mesh>
          </group>
        )}

        {/* Official Twin Crane Rank Badges */}
        {!isRoyalKing && !isCarpenter && textures.emblemMap && (
          <group>
            <mesh position={[0, 0.29, 0.222]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[0.205, 0.205]} />
              <meshStandardMaterial
                map={textures.emblemMap}
                roughness={0.46}
                metalness={0.28}
              />
            </mesh>
            <mesh position={[0, 0.295, -0.218]} rotation={[0.06, Math.PI, 0]}>
              <planeGeometry args={[0.205, 0.205]} />
              <meshStandardMaterial
                map={textures.emblemMap}
                roughness={0.46}
                metalness={0.28}
              />
            </mesh>
          </group>
        )}

        {/* LEFT & RIGHT ARTICULATED ARMS */}
        {([-1, 1] as const).map((side) => (
          <group
            key={`arm-${side}`}
            ref={side === -1 ? leftArmRef : rightArmRef}
            position={[side * 0.29, 0.455, 0]}
          >
            <mesh position={[0, -0.14, 0]} castShadow>
              <cylinderGeometry args={[0.088, 0.112, 0.3, 14]} />
              <meshPhysicalMaterial
                map={textures.robe.map}
                bumpMap={textures.robe.bumpMap}
                bumpScale={isArmored ? 0.032 : 0.018}
                roughness={isCarpenter ? 0.9 : isArmored ? 0.5 : 0.64}
                metalness={isArmored ? 0.22 : 0.04}
              />
            </mesh>
            <group
              ref={side === -1 ? leftForearmRef : rightForearmRef}
              position={[0, -0.28, 0]}
            >
              <mesh position={[0, -0.13, 0]} castShadow>
                <cylinderGeometry
                  args={[
                    0.102,
                    isCarpenter || isArmored ? 0.08 : 0.15,
                    0.29,
                    14,
                  ]}
                />
                <meshPhysicalMaterial
                  map={textures.robe.map}
                  bumpMap={textures.robe.bumpMap}
                  bumpScale={isArmored ? 0.032 : 0.02}
                  roughness={isCarpenter ? 0.9 : isArmored ? 0.5 : 0.64}
                  metalness={isArmored ? 0.22 : 0.04}
                />
              </mesh>
              {!isCarpenter && !isArmored && (
                <mesh position={[0, -0.275, 0]}>
                  <cylinderGeometry args={[0.085, 0.095, 0.04, 12]} />
                  <meshStandardMaterial color="#f2eadc" roughness={0.82} />
                </mesh>
              )}
              <group position={[0, -0.325, 0.01]}>
                <mesh scale={[0.85, 1.15, 0.65]} castShadow>
                  <sphereGeometry args={[0.048, 12, 10]} />
                  <meshStandardMaterial color={skinColor} roughness={0.72} />
                </mesh>
              </group>
            </group>
          </group>
        ))}

        {/* HEAD, FACE & AUTHENTIC HISTORICAL HEADGEAR */}
        <group ref={headRef} position={[0, 0.56, 0]}>
          <mesh position={[0, 0.045, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.082, 0.12, 14]} />
            <meshStandardMaterial color={skinColor} roughness={0.72} />
          </mesh>

          <group position={[0, 0.195, 0.008]}>
            <mesh
              scale={[0.87, 1.07, 0.95]}
              rotation={[0, -Math.PI / 2, 0]}
              castShadow
            >
              <sphereGeometry args={[0.132, 28, 24]} />
              <meshStandardMaterial
                map={textures.faceMap}
                roughness={0.68}
                metalness={0.02}
              />
            </mesh>

            {/* 3D Nose & Ears */}
            <mesh position={[0, -0.008, 0.122]} rotation={[-0.22, 0, 0]}>
              <coneGeometry args={[0.018, 0.048, 8]} />
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            </mesh>
            <mesh
              position={[-0.114, -0.005, -0.008]}
              scale={[0.38, 1.0, 0.65]}
            >
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.72} />
            </mesh>
            <mesh
              position={[0.114, -0.005, -0.008]}
              scale={[0.38, 1.0, 0.65]}
            >
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.72} />
            </mesh>

            {/* 3D Tapered Chin Beard (only for bearded historical heroes) */}
            {hasChinBeard && (
              <mesh
                position={[0, -0.132, 0.068]}
                rotation={[Math.PI - 0.18, 0, 0]}
                scale={[1.05, 1.0, 0.52]}
              >
                <coneGeometry
                  args={[
                    isCarpenter ? 0.03 : 0.042,
                    archetype === "choi" || archetype === "kwonyul"
                      ? 0.115
                      : 0.088,
                    10,
                  ]}
                />
                <meshStandardMaterial color={beardColor} roughness={0.92} />
              </mesh>
            )}

            {/* Baekbeom Kim Gu's Iconic Round Gold Glasses */}
            {archetype === "kimgu" && (
              <group position={[0, 0.008, 0.122]}>
                <mesh position={[-0.042, 0, 0]}>
                  <torusGeometry args={[0.028, 0.004, 8, 20]} />
                  <meshStandardMaterial color="#d8b058" metalness={0.8} roughness={0.25} />
                </mesh>
                <mesh position={[0.042, 0, 0]}>
                  <torusGeometry args={[0.028, 0.004, 8, 20]} />
                  <meshStandardMaterial color="#d8b058" metalness={0.8} roughness={0.25} />
                </mesh>
              </group>
            )}

            {/* Yu Gwan-sun's Dark Braided Hair & Handheld Taegeukgi Flag */}
            {isYuGwanSun && (
              <group>
                <mesh position={[0, -0.14, -0.11]} rotation={[0.15, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.032, 0.022, 0.34, 10]} />
                  <meshStandardMaterial color="#1a1718" roughness={0.85} />
                </mesh>
                {/* Taegeukgi Flag held aloft beside right shoulder */}
                <group position={[0.38, -0.18, 0.18]} rotation={[0.1, 0, -0.18]}>
                  <mesh position={[0, 0.25, 0]}>
                    <cylinderGeometry args={[0.012, 0.014, 0.95, 8]} />
                    <meshStandardMaterial color="#6e4b2e" roughness={0.8} />
                  </mesh>
                  <mesh position={[0.2, 0.56, 0]}>
                    <boxGeometry args={[0.38, 0.25, 0.012]} />
                    <meshStandardMaterial color="#f7f4ee" roughness={0.7} />
                  </mesh>
                  <mesh position={[0.2, 0.56, 0.009]}>
                    <circleGeometry args={[0.065, 18]} />
                    <meshStandardMaterial color="#c93636" roughness={0.6} />
                  </mesh>
                </group>
              </group>
            )}

            {/* GOGURYEO WARRIORS (Gwanggaeto & General Gomu): Feathered Gold Crown Helmet (조우관 투구) */}
            {isGoguryeoWarrior && (
              <group position={[0, 0.052, -0.004]}>
                <mesh geometry={tuguGeo} castShadow>
                  <meshStandardMaterial
                    map={textures.hatMap}
                    bumpMap={textures.hatBumpMap}
                    bumpScale={0.015}
                    metalness={0.76}
                    roughness={0.32}
                  />
                </mesh>
                {/* Gold Forehead Diadem Band */}
                <mesh position={[0, 0.025, 0]}>
                  <torusGeometry args={[0.128, 0.014, 8, 24]} />
                  <meshStandardMaterial
                    color="#e6bd62"
                    metalness={0.85}
                    roughness={0.25}
                  />
                </mesh>
                {/* Twin Tall Golden Pheasant Feathers (조우) */}
                <mesh
                  position={[-0.08, 0.34, -0.02]}
                  rotation={[0.08, 0, 0.42]}
                  castShadow
                >
                  <coneGeometry args={[0.026, 0.32, 8]} />
                  <meshStandardMaterial
                    color="#e8be63"
                    metalness={0.65}
                    roughness={0.32}
                  />
                </mesh>
                <mesh
                  position={[0.08, 0.34, -0.02]}
                  rotation={[0.08, 0, -0.42]}
                  castShadow
                >
                  <coneGeometry args={[0.026, 0.32, 8]} />
                  <meshStandardMaterial
                    color="#e8be63"
                    metalness={0.65}
                    roughness={0.32}
                  />
                </mesh>
              </group>
            )}

            {/* EARLY-MODERN HEROES (Ahn Chang-ho & Yun Bong-gil): Classic 1919 Fedora */}
            {isModernHero && archetype !== "kimgu" && (
              <group position={[0, 0.068, 0]}>
                <mesh position={[0, 0.01, 0]} castShadow>
                  <cylinderGeometry args={[0.19, 0.2, 0.016, 24]} />
                  <meshStandardMaterial color="#2a282c" roughness={0.8} />
                </mesh>
                <mesh position={[0, 0.08, 0]} castShadow>
                  <cylinderGeometry args={[0.115, 0.125, 0.13, 20]} />
                  <meshStandardMaterial color="#252328" roughness={0.78} />
                </mesh>
              </group>
            )}

            {/* 1. KING SEJONG: IKSEONGWAN */}
            {archetype === "sejong" && (
              <group position={[0, 0.055, -0.006]}>
                <mesh geometry={officialCrownGeo} castShadow>
                  <meshPhysicalMaterial
                    map={textures.hatMap}
                    bumpMap={textures.hatBumpMap}
                    bumpScale={0.01}
                    roughness={0.52}
                    sheen={0.35}
                  />
                </mesh>
                <mesh
                  position={[-0.048, 0.255, -0.095]}
                  rotation={[0.18, 0.18, 0.2]}
                  scale={[1, 1.6, 0.22]}
                  castShadow
                >
                  <sphereGeometry args={[0.052, 12, 10]} />
                  <meshStandardMaterial map={textures.hatMap} roughness={0.48} />
                </mesh>
                <mesh
                  position={[0.048, 0.255, -0.095]}
                  rotation={[0.18, -0.18, -0.2]}
                  scale={[1, 1.6, 0.22]}
                  castShadow
                >
                  <sphereGeometry args={[0.052, 12, 10]} />
                  <meshStandardMaterial map={textures.hatMap} roughness={0.48} />
                </mesh>
              </group>
            )}

            {/* 2. ADMIRAL YI SUN-SIN: FORGED IRON & BRASS TUGU HELMET WITH CRIMSON PLUME */}
            {archetype === "yisunsin" && (
              <group position={[0, 0.05, -0.004]}>
                <mesh geometry={tuguGeo} castShadow>
                  <meshStandardMaterial
                    map={textures.hatMap}
                    bumpMap={textures.hatBumpMap}
                    bumpScale={0.015}
                    metalness={0.72}
                    roughness={0.34}
                  />
                </mesh>
                {/* Front Visor Rim */}
                <mesh position={[0, 0.02, 0.115]} rotation={[0.25, 0, 0]}>
                  <boxGeometry args={[0.17, 0.02, 0.075]} />
                  <meshStandardMaterial
                    color="#c59c4d"
                    metalness={0.78}
                    roughness={0.3}
                  />
                </mesh>
                {/* Crimson Neck/Cheek Armor Flaps (드림) */}
                <mesh position={[-0.125, -0.08, -0.02]} rotation={[0, 0, 0.18]}>
                  <boxGeometry args={[0.032, 0.2, 0.16]} />
                  <meshStandardMaterial
                    map={textures.robe.map}
                    roughness={0.58}
                  />
                </mesh>
                <mesh position={[0.125, -0.08, -0.02]} rotation={[0, 0, -0.18]}>
                  <boxGeometry args={[0.032, 0.2, 0.16]} />
                  <meshStandardMaterial
                    map={textures.robe.map}
                    roughness={0.58}
                  />
                </mesh>
                {/* Crimson Horsehair Top Plume (상모) */}
                <mesh position={[0, 0.34, -0.04]} rotation={[-0.55, 0, 0]} castShadow>
                  <coneGeometry args={[0.048, 0.22, 10]} />
                  <meshStandardMaterial color="#a61e22" roughness={0.85} />
                </mesh>
              </group>
            )}

            {/* 3. JEONGJO, KWON YUL, NA DAE-YONG: MILITARY JEOLLIP / ROYAL JURIP */}
            {isJeollip && (
              <group position={[0, 0.055, 0]}>
                {/* Wide Felt Brim */}
                <mesh position={[0, 0.01, 0]} castShadow>
                  <cylinderGeometry args={[0.26, 0.27, 0.018, 28]} />
                  <meshStandardMaterial
                    color={archetype === "jeongjo" ? "#1c191f" : "#1c1b1d"}
                    roughness={0.75}
                  />
                </mesh>
                {/* Rounded Military Dome */}
                <mesh position={[0, 0.08, 0]} castShadow>
                  <sphereGeometry
                    args={[0.125, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55]}
                  />
                  <meshStandardMaterial
                    color="#1b1a1e"
                    roughness={0.72}
                  />
                </mesh>
                {/* Gold Finial Topknot & Feather / Red Tassel */}
                <mesh position={[0, 0.22, 0]}>
                  <sphereGeometry args={[0.024, 10, 10]} />
                  <meshStandardMaterial
                    color="#e0b65c"
                    metalness={0.8}
                    roughness={0.28}
                  />
                </mesh>
                <mesh
                  position={[-0.14, 0.14, -0.05]}
                  rotation={[0.2, 0.2, 1.05]}
                  castShadow
                >
                  <coneGeometry args={[0.026, 0.26, 8]} />
                  <meshStandardMaterial
                    color={
                      archetype === "nadaeyong"
                        ? "#a62426"
                        : archetype === "kwonyul"
                          ? "#2f6e62"
                          : "#b8914b"
                    }
                    roughness={0.75}
                  />
                </mesh>
              </group>
            )}

            {/* 4. JEONG YAK-YONG & PARK JE-GA: TRANSLUCENT BLACK HORSEHAIR GAT (갓) */}
            {isGatScholar && (
              <group position={[0, 0.062, 0]}>
                {/* Wide Flat Circular Brim (양태) */}
                <mesh position={[0, 0.01, 0]} castShadow>
                  <cylinderGeometry args={[0.295, 0.295, 0.012, 32]} />
                  <meshStandardMaterial
                    color="#171619"
                    roughness={0.62}
                    transparent
                    opacity={0.92}
                  />
                </mesh>
                {/* Tall Tapered Cylindrical Crown (모자) */}
                <mesh position={[0, 0.125, 0]} castShadow>
                  <cylinderGeometry args={[0.095, 0.112, 0.22, 24]} />
                  <meshStandardMaterial
                    color="#171619"
                    roughness={0.6}
                    transparent
                    opacity={0.9}
                  />
                </mesh>
                {/* Beaded Chin Cord */}
                <mesh position={[-0.088, -0.1, 0.055]} rotation={[0.2, 0, -0.35]}>
                  <cylinderGeometry args={[0.006, 0.006, 0.21, 6]} />
                  <meshStandardMaterial
                    color={archetype === "jeongyakyong" ? "#77b5a1" : "#2b2520"}
                    roughness={0.6}
                  />
                </mesh>
                <mesh position={[0.088, -0.1, 0.055]} rotation={[0.2, 0, 0.35]}>
                  <cylinderGeometry args={[0.006, 0.006, 0.21, 6]} />
                  <meshStandardMaterial
                    color={archetype === "jeongyakyong" ? "#77b5a1" : "#2b2520"}
                    roughness={0.6}
                  />
                </mesh>
              </group>
            )}

            {/* 5. COURT OFFICIALS (Jang, Jeong, Choi, Ryu): SAMO */}
            {(archetype === "jang" ||
              archetype === "jeong" ||
              archetype === "choi" ||
              archetype === "ryuseongryong") && (
              <group position={[0, 0.052, -0.006]}>
                <mesh geometry={officialCrownGeo} castShadow>
                  <meshPhysicalMaterial
                    map={textures.hatMap}
                    bumpMap={textures.hatBumpMap}
                    bumpScale={0.01}
                    roughness={0.54}
                    sheen={0.3}
                  />
                </mesh>
                <mesh
                  position={[-0.175, 0.095, -0.068]}
                  rotation={[0.05, -0.24, 0.08]}
                  scale={[1.85, 0.88, 0.16]}
                  castShadow
                >
                  <sphereGeometry args={[0.055, 12, 10]} />
                  <meshStandardMaterial
                    map={textures.hatMap}
                    roughness={0.5}
                    transparent
                    opacity={0.92}
                  />
                </mesh>
                <mesh
                  position={[0.175, 0.095, -0.068]}
                  rotation={[0.05, 0.24, -0.08]}
                  scale={[1.85, 0.88, 0.16]}
                  castShadow
                >
                  <sphereGeometry args={[0.055, 12, 10]} />
                  <meshStandardMaterial
                    map={textures.hatMap}
                    roughness={0.5}
                    transparent
                    opacity={0.92}
                  />
                </mesh>
              </group>
            )}

            {/* 6. ARTISAN / FISHERMAN: WOVEN BAMBOO PAERAENGI */}
            {isCarpenter && (
              <group position={[0, 0.048, 0]}>
                <mesh geometry={paeraengiGeo} castShadow>
                  <meshStandardMaterial
                    map={textures.hatMap}
                    bumpMap={textures.hatBumpMap}
                    bumpScale={0.025}
                    roughness={0.86}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                <mesh position={[-0.082, -0.095, 0.06]} rotation={[0.25, 0, -0.35]}>
                  <cylinderGeometry args={[0.0055, 0.0055, 0.19, 6]} />
                  <meshStandardMaterial color="#8f754d" roughness={0.9} />
                </mesh>
                <mesh position={[0.082, -0.095, 0.06]} rotation={[0.25, 0, 0.35]}>
                  <cylinderGeometry args={[0.0055, 0.0055, 0.19, 6]} />
                  <meshStandardMaterial color="#8f754d" roughness={0.9} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
}
