"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  type CharacterArchetype,
  getCharacterTextures,
} from "@/lib/textures/characterTextures";
import { useGameStore } from "@/store/gameStore";

interface RealisticJoseonCharacterProps {
  archetype: CharacterArchetype;
  isMovingRef?: React.MutableRefObject<boolean>;
  speedRatioRef?: React.MutableRefObject<number>;
  idlePose?: "royal" | "gongsu" | "artisan" | "commander";
  phaseOffset?: number;
  isPlayer?: boolean;
  npcId?: string;
  npcName?: string;
  npcPosition?: [number, number, number];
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

const RIBBON_COLORS: Record<CharacterArchetype, string> = {
  sejong: "#c99a44",
  jang: "#3b8a78",
  jeong: "#3f5e8a",
  choi: "#9e333a",
  kim: "#6e5a44",
  yisunsin: "#b8282b",
  nadaeyong: "#39567d",
  kwonyul: "#c2994a",
  ryuseongryong: "#b5363f",
  jeongjo: "#d4ad55",
  jeongyakyong: "#416c6b",
  pakjega: "#8c5c22",
  gwanggaeto: "#d6ab4e",
  goguryeo_general: "#a12d28",
  goguryeo_scholar: "#b88a42",
  yugwansun: "#24262e",
  kimgu: "#292e36",
  ahnchangho: "#1e2632",
  yunbonggil: "#2c333a",
};

const CAPE_COLORS: Record<string, { outer: string; lining: string }> = {
  yisunsin: { outer: "#6b171b", lining: "#b88b3f" },
  gwanggaeto: { outer: "#222129", lining: "#c99b42" },
  kwonyul: { outer: "#1f232b", lining: "#9e7b38" },
  goguryeo_general: { outer: "#4a1f1d", lining: "#b58b3c" },
};

/**
 * Anatomically sculpted head mesh preserving spherical UVs so faceMap stays 100% aligned.
 * In SphereGeometry local space (prior to rotation.y = -PI/2), +X is face-front, +Y is up, ±Z is sides.
 */
function createSculptedHeadGeometry(isFemale: boolean): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.132, 32, 28);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const r = Math.hypot(x, y, z) || 0.132;
    const nx = x / r; // +1 = front center of face
    const ny = y / r; // +1 = top of crown, -1 = chin
    const nz = z / r; // ±1 = left/right temples & ears

    // Base head aspect ratio
    x *= isFemale ? 0.93 : 0.96;
    y *= isFemale ? 1.04 : 1.07;
    z *= isFemale ? 0.84 : 0.88;

    // Gentle jaw & chin taper (natural oval face instead of egg sphere)
    if (ny < -0.08) {
      const jawWeight = Math.min(1, (-ny - 0.08) / 0.82);
      const frontWeight = Math.max(0, (nx + 0.25) / 1.25);
      const taper = 1 - jawWeight * (isFemale ? 0.24 : 0.17) * frontWeight;
      z *= taper;
      // Subtle chin contour forward
      if (nx > 0.3 && ny < -0.52 && Math.abs(nz) < 0.45) {
        x += (1 - Math.abs(nz) / 0.45) * 0.006 * (isFemale ? 0.7 : 1.0);
      }
    }

    // Subtle cheekbone fullness (광대뼈)
    if (nx > 0.22 && ny > -0.22 && ny < 0.12) {
      const cheekBand = Math.exp(-Math.pow((Math.abs(nz) - 0.48) / 0.22, 2));
      const vBand = Math.exp(-Math.pow((ny + 0.05) / 0.14, 2));
      const bump = cheekBand * vBand * (isFemale ? 0.0045 : 0.0055);
      x += bump * 0.7;
      z += Math.sign(nz) * bump * 0.6;
    }

    // Subtle brow ridge & eye-socket recess for natural facial depth
    if (nx > 0.45 && ny > 0.14 && ny < 0.34 && Math.abs(nz) < 0.62) {
      const browBand = Math.exp(-Math.pow((ny - 0.23) / 0.08, 2));
      x += browBand * (isFemale ? 0.0022 : 0.0052);
    }
    if (nx > 0.55 && ny > -0.02 && ny < 0.15 && Math.abs(nz) > 0.12 && Math.abs(nz) < 0.52) {
      const sock = Math.exp(-Math.pow((Math.abs(nz) - 0.32) / 0.13, 2)) *
        Math.exp(-Math.pow((ny - 0.06) / 0.07, 2));
      x -= sock * 0.0038;
    }

    // Natural occipital cranium curve at back of skull
    if (nx < -0.15 && ny > 0.05 && ny < 0.72) {
      const backCurve = Math.exp(-Math.pow((ny - 0.35) / 0.3, 2));
      x -= backCurve * 0.005;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Flowing layered 3D Korean chin beard (수염) replacing a stiff cone.
 */
function createBeardGeometry(isLong: boolean): THREE.BufferGeometry {
  const len = isLong ? 0.128 : 0.095;
  const pts = [
    new THREE.Vector2(0.003, 0.0),
    new THREE.Vector2(0.016, len * 0.22),
    new THREE.Vector2(0.032, len * 0.52),
    new THREE.Vector2(0.044, len * 0.8),
    new THREE.Vector2(0.048, len * 0.96),
    new THREE.Vector2(0.038, len),
  ];
  const geo = new THREE.LatheGeometry(pts, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = 1 - y / len; // 0 at chin, 1 at beard tip
    // Flatten front-to-back & add gentle strand wave
    const wave = Math.sin(Math.atan2(z, x) * 5) * 0.0025 * t;
    pos.setXYZ(i, x * 1.12 + wave, y - len, z * 0.42 + t * 0.014);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Pleated Hanbok robe / Chima skirt geometry with organic folds.
 */
function createPleatedRobeGeometry(isChima: boolean): THREE.BufferGeometry {
  const profile = isChima
    ? [
        new THREE.Vector2(0.39, 0.0),
        new THREE.Vector2(0.38, 0.15),
        new THREE.Vector2(0.35, 0.42),
        new THREE.Vector2(0.3, 0.72),
        new THREE.Vector2(0.245, 0.94),
        new THREE.Vector2(0.225, 1.02),
      ]
    : [
        new THREE.Vector2(0.375, 0.0),
        new THREE.Vector2(0.36, 0.13),
        new THREE.Vector2(0.318, 0.37),
        new THREE.Vector2(0.268, 0.65),
        new THREE.Vector2(0.232, 0.84),
        new THREE.Vector2(0.215, 0.92),
      ];
  const geo = new THREE.LatheGeometry(profile, 40);
  const pos = geo.attributes.position;
  const maxY = isChima ? 1.02 : 0.92;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    const hemWeight = Math.max(0, 1 - y / maxY);
    const pleat = isChima
      ? (Math.sin(angle * 16) * 0.011 + Math.cos(angle * 8) * 0.008) * hemWeight
      : (Math.sin(angle * 9) * 0.014 + Math.cos(angle * 5) * 0.009) * hemWeight;
    const scale = r > 0.001 ? (r + pleat) / r : 1;
    pos.setXYZ(i, x * scale * 1.07, y, z * scale * 0.91);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Tailored Korean upper torso (Jeogori / Gonryongpo / Dujeonggap).
 */
function createUpperTorsoGeometry(isFemale: boolean): THREE.BufferGeometry {
  const profile = isFemale
    ? [
        new THREE.Vector2(0.205, 0.0),
        new THREE.Vector2(0.215, 0.14),
        new THREE.Vector2(0.225, 0.32),
        new THREE.Vector2(0.232, 0.46),
        new THREE.Vector2(0.195, 0.54),
        new THREE.Vector2(0.102, 0.585),
      ]
    : [
        new THREE.Vector2(0.212, 0.0),
        new THREE.Vector2(0.226, 0.14),
        new THREE.Vector2(0.246, 0.34),
        new THREE.Vector2(0.266, 0.48),
        new THREE.Vector2(0.222, 0.56),
        new THREE.Vector2(0.11, 0.6),
      ];
  const geo = new THREE.LatheGeometry(profile, 30);
  geo.scale(isFemale ? 1.04 : 1.12, 1.0, isFemale ? 0.8 : 0.85);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Traditional curved Korean wide sleeve (배래) for silk hanbok & royal robes.
 */
function createBaeraeSleeveGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.096, 0.142, 0.29, 18, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i); // +0.145 top to -0.145 wrist
    const z = pos.getZ(i);
    const t = (0.145 - y) / 0.29; // 0 at elbow, 1 at cuff
    // Iconic graceful curved belly on lower/back edge of Korean sleeve
    const belly = Math.sin(t * Math.PI) * 0.036;
    const backBias = z < 0 ? (-z / 0.14) * belly : 0;
    pos.setXYZ(i, x * (1 + belly * 0.9), y, z - backBias);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Flowing curved Commander Cape (망토) pivoted at top shoulder edge (y = 0) hanging down to -0.98.
 */
function createCommanderCapeGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.56, 0.98, 12, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i); // +0.49 to -0.49
    const t = (0.49 - y) / 0.98; // 0 at shoulders, 1 at bottom hem
    const widthScale = 0.78 + t * 0.56;
    const sx = x * widthScale;
    const ny = -t * 0.98;
    // Gentle wrap around shoulders & organic pleated drape toward hem
    const wrapZ = -Math.pow(sx / 0.36, 2) * 0.065 * (1 - t * 0.45);
    const ripple = Math.sin(sx * 14) * 0.016 * t;
    pos.setXYZ(i, sx, ny, wrapZ - t * 0.09 + ripple);
  }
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
  isPlayer = false,
  npcId,
  npcName,
  npcPosition,
}: RealisticJoseonCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const skirtRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);
  const capeRef = useRef<THREE.Group>(null);
  const ribbonRef = useRef<THREE.Group>(null);
  const hairTailRef = useRef<THREE.Group>(null);
  const flagRef = useRef<THREE.Mesh>(null);
  const leftEyelidRef = useRef<THREE.Mesh>(null);
  const rightEyelidRef = useRef<THREE.Mesh>(null);

  // Smooth animation state refs (zero React re-renders per frame)
  const stridePhaseRef = useRef(phaseOffset);
  const idleTimeRef = useRef(phaseOffset * 1.37);
  const moveBlendRef = useRef(0);
  const sprintBlendRef = useRef(0);
  const talkBlendRef = useRef(0);
  const bowBlendRef = useRef(0);
  const bowTimerRef = useRef(0);
  const wasNearRef = useRef(false);
  const nextBlinkRef = useRef(2.4 + (Math.abs(phaseOffset * 1.7) % 2.8));
  const blinkProgressRef = useRef(-1);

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
  const hasTrimMustache = archetype === "kimgu" || archetype === "ahnchangho";
  const isCarpenter = archetype === "kim";
  const isGatScholar =
    archetype === "jeongyakyong" || archetype === "pakjega";
  const isJeollip =
    archetype === "nadaeyong" ||
    archetype === "kwonyul" ||
    archetype === "jeongjo";
  const isLongBeard = archetype === "choi" || archetype === "kwonyul";
  const capeTheme = CAPE_COLORS[archetype] ?? null;

  const textures = useMemo(() => getCharacterTextures(archetype), [archetype]);
  const headGeo = useMemo(
    () => createSculptedHeadGeometry(isYuGwanSun),
    [isYuGwanSun]
  );
  const beardGeo = useMemo(
    () => createBeardGeometry(isLongBeard),
    [isLongBeard]
  );
  const robeSkirtGeo = useMemo(
    () => createPleatedRobeGeometry(isYuGwanSun),
    [isYuGwanSun]
  );
  const torsoGeo = useMemo(
    () => createUpperTorsoGeometry(isYuGwanSun),
    [isYuGwanSun]
  );
  const baeraeSleeveGeo = useMemo(() => createBaeraeSleeveGeometry(), []);
  const capeGeo = useMemo(() => createCommanderCapeGeometry(), []);
  const officialCrownGeo = useMemo(
    () => createOfficialCrownGeometry(archetype === "sejong"),
    [archetype]
  );
  const paeraengiGeo = useMemo(() => createPaeraengiGeometry(), []);
  const tuguGeo = useMemo(() => createTuguHelmetGeometry(), []);

  const skinColor = SKIN_TONES[archetype];
  const beardColor = BEARD_COLORS[archetype];
  const ribbonColor = RIBBON_COLORS[archetype];
  const shoulderX = isYuGwanSun ? 0.226 : 0.272;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const moving = Boolean(isMovingRef?.current);
    const sprintTarget = moving ? (speedRatioRef?.current ?? 0) : 0;

    // Smoothly blend transitions (zero abrupt snap when starting/stopping!)
    moveBlendRef.current = THREE.MathUtils.lerp(
      moveBlendRef.current,
      moving ? 1 : 0,
      Math.min(1, dt * 8.5)
    );
    sprintBlendRef.current = THREE.MathUtils.lerp(
      sprintBlendRef.current,
      sprintTarget,
      Math.min(1, dt * 6.5)
    );

    const mb = moveBlendRef.current;
    const sb = sprintBlendRef.current;

    // Check dialogue state cleanly without React re-renders
    const storeState = useGameStore.getState();
    const dlg = storeState.activeDialogue;
    const currentSpeaker = dlg?.lines?.[dlg.lineIndex]?.speaker ?? "";
    const isSpeakingNow = Boolean(
      dlg &&
        (isPlayer ||
          (npcName && currentSpeaker.includes(npcName)) ||
          (npcId && storeState.nearbyInteractable?.id === npcId))
    );
    talkBlendRef.current = THREE.MathUtils.lerp(
      talkBlendRef.current,
      isSpeakingNow ? 1 : 0,
      Math.min(1, dt * 5.0)
    );
    const tb = talkBlendRef.current;

    // Proximity-triggered traditional Joseon greeting bow (인사 / 공수 배례)
    if (!isPlayer && npcPosition) {
      const [px, , pz] = storeState.playerPosition;
      const dist = Math.hypot(px - npcPosition[0], pz - npcPosition[2]);
      const isNear = dist < 5.0 && !dlg;
      if (isNear && !wasNearRef.current) {
        bowTimerRef.current = 1.65; // Trigger 1.65s respectful bow greeting
      }
      wasNearRef.current = dist < 6.4;
      if (bowTimerRef.current > 0) {
        bowTimerRef.current = Math.max(0, bowTimerRef.current - dt);
      }
      const bowTarget = bowTimerRef.current > 0.25 ? 1 : 0;
      bowBlendRef.current = THREE.MathUtils.lerp(
        bowBlendRef.current,
        bowTarget,
        Math.min(1, dt * 4.8)
      );
    }
    const bb = bowBlendRef.current;

    idleTimeRef.current += dt;
    const it = idleTimeRef.current;
    stridePhaseRef.current += dt * (2.2 + mb * (5.6 + sb * 3.8));
    const t = stridePhaseRef.current;

    const sinT = Math.sin(t);
    const cosT = Math.cos(t);

    // 1. Root vertical stride bounce, subtle pelvis sway & idle weight shift
    if (rootRef.current) {
      const walkBounce = Math.abs(sinT) * (0.044 + sb * 0.024);
      const idleBreathY = Math.sin(it * 1.65) * 0.006;
      rootRef.current.position.y = THREE.MathUtils.lerp(
        idleBreathY,
        walkBounce,
        mb
      );
      rootRef.current.position.x =
        cosT * 0.018 * mb + Math.sin(it * 0.72) * 0.008 * (1 - mb);
      rootRef.current.rotation.z =
        -cosT * (0.022 + sb * 0.012) * mb +
        Math.sin(it * 0.72) * 0.012 * (1 - mb);
    }

    // 2. Torso counter-twist, sprinting forward lean, breathing, greeting bow & dialogue attentiveness
    if (torsoRef.current) {
      const walkTwist = sinT * (0.095 + sb * 0.045);
      const idleSwayY = Math.sin(it * 0.62) * 0.028 * (1 - bb);
      const talkLean = Math.sin(it * 2.4) * 0.025 + 0.045;
      const greetingBowX = bb * 0.27;
      torsoRef.current.rotation.y = THREE.MathUtils.lerp(
        idleSwayY,
        walkTwist,
        mb
      );
      torsoRef.current.rotation.x =
        mb * (0.055 + sb * 0.13) +
        (1 - mb) * (Math.sin(it * 1.65) * 0.014 + tb * talkLean + greetingBowX);

      const breath = 1 + Math.sin(it * 1.65) * 0.011;
      torsoRef.current.scale.set(breath, 1 + Math.sin(it * 1.65) * 0.005, breath);
    }

    // 3. Head stabilization, organic multi-harmonic idle glance, greeting bow & dialogue nod
    if (headRef.current) {
      const walkHeadY = -sinT * 0.042;
      const idleLookY =
        (Math.sin(it * 0.55) * 0.075 + Math.sin(it * 0.23 + 1.2) * 0.045) *
        (1 - bb);
      const talkNodX = Math.sin(it * 3.1) * 0.048 - 0.02;
      const idleHeadX = Math.sin(it * 0.85) * 0.022 + bb * 0.2;

      headRef.current.rotation.y = THREE.MathUtils.lerp(
        idleLookY * (1 - tb * 0.65),
        walkHeadY,
        mb
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        idleHeadX * (1 - tb) + talkNodX * tb,
        0.02 - sb * 0.04,
        mb
      );
      headRef.current.rotation.z =
        Math.sin(it * 0.42 + 0.5) * 0.025 * (1 - mb) * (1 - bb) +
        Math.sin(it * 1.7) * 0.02 * tb;
    }

    // 4. Natural periodic eye blinking (~every 3.2 - 5.4s, ~0.14s blink duration)
    nextBlinkRef.current -= dt;
    if (nextBlinkRef.current <= 0 && blinkProgressRef.current < 0) {
      blinkProgressRef.current = 0;
      nextBlinkRef.current = 3.1 + ((Math.sin(it * 13.7 + phaseOffset) + 1) * 1.25);
    }
    if (leftEyelidRef.current && rightEyelidRef.current) {
      if (blinkProgressRef.current >= 0) {
        blinkProgressRef.current += dt / 0.145;
        if (blinkProgressRef.current >= 1) {
          blinkProgressRef.current = -1;
          leftEyelidRef.current.visible = false;
          rightEyelidRef.current.visible = false;
        } else {
          const lidCurve = Math.sin(blinkProgressRef.current * Math.PI);
          leftEyelidRef.current.visible = lidCurve > 0.08;
          rightEyelidRef.current.visible = lidCurve > 0.08;
          leftEyelidRef.current.scale.set(1, Math.max(0.08, lidCurve), 1);
          rightEyelidRef.current.scale.set(1, Math.max(0.08, lidCurve), 1);
        }
      } else {
        leftEyelidRef.current.visible = false;
        rightEyelidRef.current.visible = false;
      }
    }

    // 5. Articulated Arms & Forearms (smoothly blended between idle pose, dialogue gesture, and stride)
    if (
      leftArmRef.current &&
      rightArmRef.current &&
      leftForearmRef.current &&
      rightForearmRef.current
    ) {
      // Compute idle arm targets by pose archetype
      let idleLX = -0.11 + Math.sin(it * 1.65) * 0.022;
      let idleRX = -0.11 - Math.sin(it * 1.65) * 0.022;
      let idleLZ = 0.065;
      let idleRZ = -0.065;
      let idleLFX = -0.22;
      let idleRFX = -0.22;

      if (isYuGwanSun) {
        // Proudly carrying Taegeukgi in right hand, left arm poised gracefully
        idleLX = -0.14 + Math.sin(it * 1.5) * 0.025;
        idleLZ = 0.07;
        idleLFX = -0.26;
        idleRX = -0.58 + Math.sin(it * 1.5) * 0.035;
        idleRZ = -0.14;
        idleRFX = -0.56 + Math.cos(it * 1.5) * 0.025;
      } else if (idlePose === "gongsu") {
        // Traditional respectful clasped hands (공수)
        idleLX = -0.44 + Math.sin(it * 1.4) * 0.018;
        idleRX = -0.44 + Math.sin(it * 1.4) * 0.018;
        idleLZ = -0.21;
        idleRZ = 0.21;
        idleLFX = -0.56;
        idleRFX = -0.56;
      } else if (idlePose === "commander") {
        // Heroic left hand resting near sword hilt, right arm steady
        idleLX = -0.28 + Math.sin(it * 1.4) * 0.018;
        idleRX = -0.15 - Math.sin(it * 1.4) * 0.018;
        idleLZ = 0.09;
        idleRZ = -0.08;
        idleLFX = -0.48;
        idleRFX = -0.24;
      } else if (idlePose === "artisan") {
        idleLX = -0.18 + Math.sin(it * 1.5) * 0.025;
        idleRX = -0.36 + Math.cos(it * 1.5) * 0.025;
        idleLZ = 0.08;
        idleRZ = -0.06;
        idleLFX = -0.26;
        idleRFX = -0.62;
      }

      // Expressive subtle right-arm gesture during active dialogue
      if (tb > 0.01 && !isYuGwanSun) {
        idleRX = THREE.MathUtils.lerp(
          idleRX,
          -0.46 + Math.sin(it * 2.5) * 0.09,
          tb
        );
        idleRFX = THREE.MathUtils.lerp(
          idleRFX,
          -0.64 + Math.cos(it * 2.5) * 0.08,
          tb
        );
        idleRZ = THREE.MathUtils.lerp(idleRZ, -0.12, tb);
      }

      // Compute walking / sprinting arm swing targets
      const armAmp = 0.42 + sb * 0.22;
      const walkLX = sinT * armAmp;
      const walkRX = isYuGwanSun
        ? -0.52 - sinT * 0.14
        : -sinT * armAmp;
      const walkLZ = 0.09 + sb * 0.04;
      const walkRZ = isYuGwanSun ? -0.16 : -(0.09 + sb * 0.04);
      const walkLFX = -Math.max(0, -sinT) * (0.58 + sb * 0.25) - 0.18;
      const walkRFX = isYuGwanSun
        ? -0.58 + sinT * 0.08
        : -Math.max(0, sinT) * (0.58 + sb * 0.25) - 0.18;

      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(idleLX, walkLX, mb);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(idleRX, walkRX, mb);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(idleLZ, walkLZ, mb);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(idleRZ, walkRZ, mb);
      leftForearmRef.current.rotation.x = THREE.MathUtils.lerp(
        idleLFX,
        walkLFX,
        mb
      );
      rightForearmRef.current.rotation.x = THREE.MathUtils.lerp(
        idleRFX,
        walkRFX,
        mb
      );
    }

    // 6. Articulated 2-Segment Legs with Natural Knee Bend
    if (
      leftLegRef.current &&
      rightLegRef.current &&
      leftShinRef.current &&
      rightShinRef.current
    ) {
      const legAmp = 0.44 + sb * 0.22;
      const lThigh = -sinT * legAmp * mb;
      const rThigh = sinT * legAmp * mb;
      // Knee bends smoothly backward as each leg swings off the ground
      const lKnee =
        (Math.max(0, sinT) * 0.52 + Math.max(0, -cosT) * 0.22) *
        (1 + sb * 0.35) *
        mb;
      const rKnee =
        (Math.max(0, -sinT) * 0.52 + Math.max(0, cosT) * 0.22) *
        (1 + sb * 0.35) *
        mb;

      leftLegRef.current.rotation.x = lThigh;
      rightLegRef.current.rotation.x = rThigh;
      leftShinRef.current.rotation.x = lKnee;
      rightShinRef.current.rotation.x = rKnee;
    }

    // 7. Secondary Cloth & Hair Physics (Skirt/Robe hem, Commander Cape, Chest Goreum Ribbon, Braid & Flag)
    if (skirtRef.current) {
      skirtRef.current.rotation.x =
        -mb * (0.055 + sb * 0.085) + Math.abs(sinT) * 0.025 * mb;
      skirtRef.current.rotation.z =
        cosT * (0.032 + sb * 0.02) * mb + Math.sin(it * 1.2) * 0.008;
    }

    if (capeRef.current) {
      const windWave = Math.sin(it * 2.4 + phaseOffset) * 0.045;
      const runBillow = mb * (0.24 + sb * 0.28) + Math.abs(sinT) * 0.07 * mb;
      capeRef.current.rotation.x = 0.06 + runBillow + windWave;
      capeRef.current.rotation.z =
        Math.sin(it * 1.7 + phaseOffset) * 0.035 + cosT * 0.04 * mb;
    }

    if (ribbonRef.current) {
      ribbonRef.current.rotation.x =
        0.04 + mb * (0.12 + sb * 0.14) + Math.sin(it * 2.8) * 0.04;
      ribbonRef.current.rotation.z =
        Math.sin(it * 2.1 + phaseOffset) * 0.05 + cosT * 0.06 * mb;
    }

    if (hairTailRef.current) {
      hairTailRef.current.rotation.x =
        0.16 + mb * (0.18 + sb * 0.22) + Math.sin(it * 2.3) * 0.04;
      hairTailRef.current.rotation.z =
        Math.sin(it * 1.8) * 0.045 - cosT * 0.08 * mb;
    }

    if (flagRef.current) {
      flagRef.current.rotation.y =
        Math.sin(it * 4.4 + phaseOffset) * (0.16 + mb * 0.12 + sb * 0.1);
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
      {/* ARTICULATED 2-SEGMENT LEGS (THIGH + KNEE + SHIN + AUTHENTIC FOOTWEAR) */}
      {([-0.112, 0.112] as const).map((lx, idx) => (
        <group
          key={`leg-${idx}`}
          ref={idx === 0 ? leftLegRef : rightLegRef}
          position={[lx, 0.78, 0]}
        >
          {/* Upper thigh */}
          <mesh position={[0, -0.175, 0]} castShadow>
            <cylinderGeometry args={[0.082, 0.072, 0.36, 12]} />
            <meshStandardMaterial
              color={isCarpenter ? "#bfb29a" : isYuGwanSun ? "#f0eae0" : "#252020"}
              map={isCarpenter ? textures.robe.map : undefined}
              roughness={0.85}
            />
          </mesh>
          {/* Knee joint & articulated lower shin + shoe */}
          <group
            ref={idx === 0 ? leftShinRef : rightShinRef}
            position={[0, -0.35, 0]}
          >
            <mesh>
              <sphereGeometry args={[0.068, 10, 10]} />
              <meshStandardMaterial
                color={isCarpenter ? "#bfb29a" : isYuGwanSun ? "#f0eae0" : "#252020"}
                roughness={0.85}
              />
            </mesh>
            <mesh position={[0, -0.175, 0]} castShadow>
              <cylinderGeometry args={[0.068, 0.056, 0.35, 12]} />
              <meshStandardMaterial
                color={isCarpenter ? "#b5a68e" : isYuGwanSun ? "#f4efe6" : "#221d1d"}
                roughness={0.84}
              />
            </mesh>
            {/* Traditional Korean Footwear (목화 / 짚신 / 흰고무신) */}
            <mesh position={[0, -0.365, 0.04]} castShadow>
              <boxGeometry args={[0.098, 0.105, 0.22]} />
              <meshStandardMaterial
                color={
                  isCarpenter
                    ? "#8c7453"
                    : isYuGwanSun
                      ? "#202229"
                      : "#1c191a"
                }
                roughness={0.65}
              />
            </mesh>
            {/* Rounded upturned Korean shoe toe (코신) */}
            <mesh position={[0, -0.372, 0.148]} scale={[0.92, 0.72, 1.0]}>
              <sphereGeometry args={[0.05, 10, 8]} />
              <meshStandardMaterial
                color={
                  isCarpenter
                    ? "#8c7453"
                    : isYuGwanSun
                      ? "#202229"
                      : "#1c191a"
                }
                roughness={0.65}
              />
            </mesh>
            {/* Sole */}
            <mesh position={[0, -0.415, 0.045]}>
              <boxGeometry args={[0.104, 0.026, 0.235]} />
              <meshStandardMaterial color="#e5ddd0" roughness={0.84} />
            </mesh>
          </group>
        </group>
      ))}

      {/* LOWER GARMENT: Silk Robe / Finely Pleated Black Chima / Studded Armor / Carpenter Trousers */}
      {!isCarpenter ? (
        <group ref={skirtRef} position={[0, 0.12, 0]}>
          <mesh geometry={robeSkirtGeo} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#ffffff"
              map={
                isYuGwanSun && textures.chimaMap
                  ? textures.chimaMap
                  : textures.robe.map
              }
              bumpMap={textures.robe.bumpMap}
              bumpScale={isArmored ? 0.042 : isYuGwanSun ? 0.018 : 0.024}
              roughness={isArmored ? 0.46 : isYuGwanSun ? 0.76 : 0.6}
              metalness={isArmored ? 0.28 : 0.05}
              sheen={isArmored ? 0.22 : isYuGwanSun ? 0.28 : 0.52}
              sheenRoughness={0.5}
              sheenColor={
                isRoyalKing
                  ? "#e07b64"
                  : isYuGwanSun
                    ? "#52586a"
                    : "#9db8b2"
              }
            />
          </mesh>
          {/* Crisp layered under-robe / cotton slip hem (속치마 / 창의) tucked cleanly inside */}
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.325, 0.342, 0.044, 24]} />
            <meshStandardMaterial
              color={
                isArmored
                  ? "#3a251c"
                  : isRoyalKing
                    ? "#5e1114"
                    : isYuGwanSun
                      ? "#f5f1e8"
                      : "#efe7d8"
              }
              roughness={0.82}
            />
          </mesh>
          {/* Layered Armored Thigh Tassets (치마갑) for Military Commanders */}
          {isArmored && (
            <group position={[0, 0.72, 0]}>
              {([-1, 1] as const).map((side) => (
                <mesh
                  key={`tasset-${side}`}
                  position={[side * 0.255, -0.14, 0.02]}
                  rotation={[0, 0, side * -0.14]}
                  castShadow
                >
                  <boxGeometry args={[0.045, 0.34, 0.28]} />
                  <meshPhysicalMaterial
                    map={textures.robe.map}
                    bumpMap={textures.robe.bumpMap}
                    bumpScale={0.036}
                    roughness={0.44}
                    metalness={0.34}
                  />
                </mesh>
              ))}
              {/* Front armor apron panel with antique gold trim */}
              <mesh position={[0, -0.16, 0.23]} rotation={[-0.08, 0, 0]} castShadow>
                <boxGeometry args={[0.25, 0.38, 0.035]} />
                <meshPhysicalMaterial
                  map={textures.robe.map}
                  bumpMap={textures.robe.bumpMap}
                  bumpScale={0.036}
                  roughness={0.44}
                  metalness={0.32}
                />
              </mesh>
            </group>
          )}
        </group>
      ) : (
        <group ref={skirtRef} position={[0, 0.68, 0]}>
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

      {/* UPPER TORSO, HANBOK LAPEL/GOREUM, ARMOR, CAPE, SWORD, ARMS & HEAD */}
      <group ref={torsoRef} position={[0, 0.96, 0]}>
        <mesh geometry={torsoGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={textures.robe.map}
            bumpMap={textures.robe.bumpMap}
            bumpScale={isArmored ? 0.04 : 0.022}
            roughness={isCarpenter ? 0.88 : isArmored ? 0.45 : isYuGwanSun ? 0.72 : 0.58}
            metalness={isArmored ? 0.28 : 0.04}
            sheen={isCarpenter ? 0.15 : isYuGwanSun ? 0.3 : 0.52}
            sheenRoughness={0.52}
          />
        </mesh>

        {/* Yu Gwan-sun: Authentic High-Waisted Black Chima Waistband (치마말기) under White Jeogori */}
        {isYuGwanSun && (
          <mesh position={[0, 0.095, 0]} scale={[1.06, 1, 0.86]}>
            <cylinderGeometry args={[0.224, 0.232, 0.15, 28]} />
            <meshStandardMaterial
              map={textures.chimaMap ?? undefined}
              color="#ffffff"
              roughness={0.78}
            />
          </mesh>
        )}

        {/* Broad Shoulder Yoke / Armored Pauldrons */}
        <mesh
          position={[0, isYuGwanSun ? 0.435 : 0.45, 0]}
          scale={isYuGwanSun ? [0.96, 0.36, 0.74] : [1.14, 0.42, 0.82]}
          castShadow
        >
          <sphereGeometry args={[0.245, 24, 16]} />
          <meshPhysicalMaterial
            map={textures.robe.map}
            bumpMap={textures.robe.bumpMap}
            bumpScale={isArmored ? 0.036 : 0.02}
            roughness={isCarpenter ? 0.88 : isArmored ? 0.44 : isRoyalKing ? 0.5 : 0.58}
            metalness={isArmored ? 0.3 : isRoyalKing ? 0.06 : 0.04}
            sheen={isRoyalKing ? 0.62 : 0.42}
            sheenColor={isRoyalKing ? "#ffb090" : "#ffffff"}
          />
        </mesh>

        {/* Layered Armored Pauldrons & Bronze Dragon Shoulder Bosses (견갑) */}
        {isArmored && (
          <>
            {([-1, 1] as const).map((side) => (
              <group
                key={`pauldron-${side}`}
                position={[side * 0.275, 0.46, 0]}
                rotation={[0, 0, side * -0.34]}
              >
                {/* Layered steel/leather shoulder guard */}
                <mesh scale={[1.15, 0.65, 1.05]} castShadow>
                  <sphereGeometry args={[0.105, 16, 12]} />
                  <meshPhysicalMaterial
                    map={textures.robe.map}
                    bumpMap={textures.robe.bumpMap}
                    bumpScale={0.035}
                    metalness={0.35}
                    roughness={0.42}
                  />
                </mesh>
                {/* Antique gold dragon shoulder boss */}
                <mesh position={[side * 0.035, 0.015, 0.015]} castShadow>
                  <sphereGeometry args={[0.066, 14, 12]} />
                  <meshStandardMaterial
                    color="#c79e4f"
                    metalness={0.82}
                    roughness={0.28}
                  />
                </mesh>
                {/* Gold rim band */}
                <mesh position={[0, -0.042, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.102, 0.011, 8, 20]} />
                  <meshStandardMaterial
                    color="#e0b861"
                    metalness={0.85}
                    roughness={0.25}
                  />
                </mesh>
              </group>
            ))}
          </>
        )}

        {/* Flowing Commander Cape (망토) for Yi Sun-sin, Gwanggaeto, Kwon Yul & Goguryeo General */}
        {capeTheme && (
          <group
            ref={capeRef}
            position={[0, 0.51, -0.165]}
            rotation={[0.08, 0, 0]}
          >
            <mesh geometry={capeGeo} castShadow receiveShadow>
              <meshPhysicalMaterial
                color={capeTheme.outer}
                bumpMap={textures.robe.bumpMap}
                bumpScale={0.018}
                roughness={0.62}
                sheen={0.55}
                sheenColor={capeTheme.lining}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Gold shoulder cape clasp bar */}
            <mesh position={[0, -0.01, 0.03]}>
              <boxGeometry args={[0.36, 0.028, 0.025]} />
              <meshStandardMaterial
                color="#d8af57"
                metalness={0.82}
                roughness={0.26}
              />
            </mesh>
          </group>
        )}

        {/* Authentic Korean V-Shaped Overlapping Collar (깃) + Crisp White Dongjeong (동정) */}
        <group position={[0, isYuGwanSun ? 0.525 : 0.54, 0.015]}>
          {/* Neck base collar */}
          <mesh position={[0, 0.005, 0.012]} rotation={[0.24, 0, 0]}>
            <torusGeometry args={[isYuGwanSun ? 0.095 : 0.104, 0.02, 10, 24]} />
            <meshStandardMaterial color="#f8f4ec" roughness={0.76} />
          </mesh>
          {/* Left-over-right traditional overlapping Y-lapel (우임 동정) */}
          <mesh
            position={[-0.024, -0.082, isYuGwanSun ? 0.145 : 0.168]}
            rotation={[-0.24, -0.14, -0.44]}
          >
            <boxGeometry args={[0.028, 0.185, 0.018]} />
            <meshStandardMaterial color="#faf6ef" roughness={0.74} />
          </mesh>
          <mesh
            position={[0.03, -0.078, isYuGwanSun ? 0.142 : 0.165]}
            rotation={[-0.24, 0.14, 0.44]}
          >
            <boxGeometry args={[0.026, 0.17, 0.016]} />
            <meshStandardMaterial color="#f5efe4" roughness={0.76} />
          </mesh>
          {/* Royal gold collar piping for Sejong & Jeongjo */}
          {isRoyalKing && (
            <mesh
              position={[-0.038, -0.086, 0.171]}
              rotation={[-0.24, -0.14, -0.44]}
            >
              <boxGeometry args={[0.01, 0.195, 0.02]} />
              <meshStandardMaterial
                color="#e0b65c"
                metalness={0.72}
                roughness={0.3}
              />
            </mesh>
          )}
        </group>

        {/* Traditional Silk Goreum (고름) Chest Ribbon Tie with Swaying Tails */}
        {!isArmored && !isModernHero && (
          <group
            ref={ribbonRef}
            position={[
              isYuGwanSun ? 0.068 : 0.075,
              isYuGwanSun ? 0.345 : 0.37,
              isYuGwanSun ? 0.182 : 0.205,
            ]}
          >
            {/* Tied silk bow knot */}
            <mesh scale={[1.25, 0.72, 0.65]}>
              <sphereGeometry args={[0.022, 10, 8]} />
              <meshPhysicalMaterial
                color={ribbonColor}
                roughness={0.48}
                sheen={0.65}
              />
            </mesh>
            {/* Primary hanging silk ribbon tail */}
            <mesh
              position={[0.012, -0.11, 0.006]}
              rotation={[0.04, 0, 0.08]}
            >
              <boxGeometry args={[0.026, 0.21, 0.008]} />
              <meshPhysicalMaterial
                color={ribbonColor}
                roughness={0.46}
                sheen={0.65}
              />
            </mesh>
            {/* Secondary shorter ribbon tail */}
            <mesh
              position={[-0.014, -0.088, 0.01]}
              rotation={[0.05, 0, -0.14]}
            >
              <boxGeometry args={[0.022, 0.165, 0.008]} />
              <meshPhysicalMaterial
                color={ribbonColor}
                roughness={0.46}
                sheen={0.65}
              />
            </mesh>
          </group>
        )}

        {/* Korean Command Sword (환도) at Left Hip for Military Heroes */}
        {hasSword && (
          <group position={[-0.275, 0.03, 0.05]} rotation={[0.38, 0.15, 0.14]}>
            <mesh position={[0, -0.34, 0]} castShadow>
              <cylinderGeometry args={[0.022, 0.016, 0.72, 10]} />
              <meshStandardMaterial color="#1f1b18" roughness={0.5} />
            </mesh>
            {/* Gold scabbard fittings (장식) */}
            <mesh position={[0, -0.08, 0]}>
              <cylinderGeometry args={[0.024, 0.024, 0.045, 10]} />
              <meshStandardMaterial color="#d8ae58" metalness={0.82} roughness={0.28} />
            </mesh>
            <mesh position={[0, -0.66, 0]}>
              <cylinderGeometry args={[0.018, 0.016, 0.06, 10]} />
              <meshStandardMaterial color="#d8ae58" metalness={0.82} roughness={0.28} />
            </mesh>
            {/* Brass Hilt Guard (코등이) */}
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.046, 0.046, 0.016, 14]} />
              <meshStandardMaterial
                color="#d8ae58"
                metalness={0.82}
                roughness={0.26}
              />
            </mesh>
            {/* Wrapped Sword Grip */}
            <mesh position={[0, 0.14, 0]} castShadow>
              <cylinderGeometry args={[0.02, 0.022, 0.19, 10]} />
              <meshStandardMaterial color="#42261d" roughness={0.78} />
            </mesh>
            {/* Brass Pommel */}
            <mesh position={[0, 0.24, 0]}>
              <sphereGeometry args={[0.024, 10, 10]} />
              <meshStandardMaterial
                color="#d8ae58"
                metalness={0.82}
                roughness={0.26}
              />
            </mesh>
          </group>
        )}

        {/* Royal/Official Belt (옥대/각대) + Royal Sash Tassel (수대) */}
        {!isCarpenter && !isYuGwanSun && (
          <group position={[0, 0.06, 0]}>
            <mesh scale={[1.08, 1, 0.9]}>
              <cylinderGeometry args={[0.242, 0.246, 0.075, 26]} />
              <meshStandardMaterial
                color={isRoyalKing ? "#421c15" : "#231e1b"}
                roughness={0.5}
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
                  color={isRoyalKing ? "#ecc872" : "#cca85d"}
                  metalness={0.76}
                  roughness={0.26}
                />
              </mesh>
            ))}
            {/* Royal embroidered back sash (후수) for Kings */}
            {isRoyalKing && (
              <mesh position={[0, -0.22, -0.225]} rotation={[0.06, 0, 0]}>
                <boxGeometry args={[0.14, 0.38, 0.014]} />
                <meshPhysicalMaterial
                  color="#c99b44"
                  roughness={0.44}
                  metalness={0.35}
                  sheen={0.55}
                />
              </mesh>
            )}
          </group>
        )}

        {/* Royal 4 Dragon Roundels (보 - Sejong & Jeongjo) */}
        {isRoyalKing && textures.emblemMap && (
          <group>
            {/* Front Chest Dragon Medallion */}
            <mesh position={[0, 0.305, 0.228]} rotation={[-0.08, 0, 0]}>
              <circleGeometry args={[0.142, 32]} />
              <meshStandardMaterial
                map={textures.emblemMap}
                transparent
                roughness={0.3}
                metalness={0.56}
                emissive="#4a2e08"
                emissiveIntensity={0.16}
              />
            </mesh>
            {/* Prominent Heroic Back Dragon Medallion (등 보) + Gold Embroidered Rim */}
            <group position={[0, 0.315, -0.224]} rotation={[0.06, Math.PI, 0]}>
              <mesh>
                <circleGeometry args={[0.162, 36]} />
                <meshStandardMaterial
                  map={textures.emblemMap}
                  transparent
                  roughness={0.28}
                  metalness={0.58}
                  emissive="#523309"
                  emissiveIntensity={0.2}
                />
              </mesh>
              <mesh position={[0, 0, 0.002]}>
                <ringGeometry args={[0.156, 0.168, 36]} />
                <meshStandardMaterial
                  color="#eac46c"
                  metalness={0.78}
                  roughness={0.26}
                  emissive="#4b3008"
                  emissiveIntensity={0.18}
                />
              </mesh>
            </group>
            {/* Left & Right Shoulder Dragon Medallions (어깨 보) */}
            <mesh
              position={[-0.274, 0.448, 0.015]}
              rotation={[0, -Math.PI / 2, -0.48]}
            >
              <circleGeometry args={[0.088, 28]} />
              <meshStandardMaterial
                map={textures.emblemMap}
                transparent
                roughness={0.3}
                metalness={0.56}
                emissive="#4a2e08"
                emissiveIntensity={0.16}
              />
            </mesh>
            <mesh
              position={[0.274, 0.448, 0.015]}
              rotation={[0, Math.PI / 2, 0.48]}
            >
              <circleGeometry args={[0.088, 28]} />
              <meshStandardMaterial
                map={textures.emblemMap}
                transparent
                roughness={0.3}
                metalness={0.56}
                emissive="#4a2e08"
                emissiveIntensity={0.16}
              />
            </mesh>
          </group>
        )}

        {/* Official Twin Crane Rank Badges (흉배) */}
        {!isRoyalKing && !isCarpenter && textures.emblemMap && (
          <group>
            <mesh position={[0, 0.29, 0.224]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[0.205, 0.205]} />
              <meshStandardMaterial
                map={textures.emblemMap}
                roughness={0.44}
                metalness={0.3}
              />
            </mesh>
            <mesh position={[0, 0.295, -0.22]} rotation={[0.06, Math.PI, 0]}>
              <planeGeometry args={[0.205, 0.205]} />
              <meshStandardMaterial
                map={textures.emblemMap}
                roughness={0.44}
                metalness={0.3}
              />
            </mesh>
          </group>
        )}

        {/* LEFT & RIGHT ARTICULATED ARMS WITH SMOOTH JOINTS, CURVED BAERAE SLEEVES & SCULPTED HANDS */}
        {([-1, 1] as const).map((side) => (
          <group
            key={`arm-${side}`}
            ref={side === -1 ? leftArmRef : rightArmRef}
            position={[side * shoulderX, isYuGwanSun ? 0.435 : 0.455, 0]}
          >
            {/* Rounded shoulder joint sphere (smooth hanbok slope, no seam gaps) */}
            <mesh scale={[0.88, 0.88, 0.88]} castShadow>
              <sphereGeometry args={[isYuGwanSun ? 0.074 : 0.088, 14, 12]} />
              <meshPhysicalMaterial
                map={textures.robe.map}
                bumpMap={textures.robe.bumpMap}
                bumpScale={isArmored ? 0.032 : 0.018}
                roughness={isCarpenter ? 0.88 : isArmored ? 0.46 : 0.6}
                metalness={isArmored ? 0.26 : 0.04}
                sheen={0.42}
              />
            </mesh>
            {/* Upper arm sleeve */}
            <mesh position={[0, -0.14, 0]} castShadow>
              <cylinderGeometry
                args={[
                  isYuGwanSun ? 0.068 : 0.084,
                  isYuGwanSun ? 0.086 : 0.106,
                  0.29,
                  16,
                ]}
              />
              <meshPhysicalMaterial
                map={textures.robe.map}
                bumpMap={textures.robe.bumpMap}
                bumpScale={isArmored ? 0.032 : 0.018}
                roughness={isCarpenter ? 0.88 : isArmored ? 0.48 : 0.6}
                metalness={isArmored ? 0.24 : 0.04}
                sheen={0.44}
              />
            </mesh>

            {/* Elbow joint & Forearm */}
            <group
              ref={side === -1 ? leftForearmRef : rightForearmRef}
              position={[0, -0.275, 0]}
            >
              {/* Smooth elbow joint cap */}
              <mesh>
                <sphereGeometry args={[isYuGwanSun ? 0.088 : 0.102, 12, 10]} />
                <meshPhysicalMaterial
                  map={textures.robe.map}
                  bumpMap={textures.robe.bumpMap}
                  bumpScale={0.018}
                  roughness={isCarpenter ? 0.88 : isArmored ? 0.48 : 0.6}
                  metalness={isArmored ? 0.24 : 0.04}
                />
              </mesh>

              {/* Curved Baerae Hanbok Sleeve OR Tailored Jeogori / Armored Vambrace */}
              {!isCarpenter && !isArmored && !isYuGwanSun && !isModernHero ? (
                <mesh
                  geometry={baeraeSleeveGeo}
                  position={[0, -0.135, 0]}
                  castShadow
                >
                  <meshPhysicalMaterial
                    map={textures.robe.map}
                    bumpMap={textures.robe.bumpMap}
                    bumpScale={0.02}
                    roughness={0.58}
                    metalness={0.04}
                    sheen={0.5}
                  />
                </mesh>
              ) : (
                <mesh position={[0, -0.13, 0]} castShadow>
                  <cylinderGeometry
                    args={[
                      isYuGwanSun ? 0.088 : 0.098,
                      isCarpenter || isArmored
                        ? 0.074
                        : isYuGwanSun
                          ? 0.082
                          : 0.088,
                      0.285,
                      16,
                    ]}
                  />
                  <meshPhysicalMaterial
                    map={textures.robe.map}
                    bumpMap={textures.robe.bumpMap}
                    bumpScale={isArmored ? 0.032 : 0.018}
                    roughness={isCarpenter ? 0.88 : isArmored ? 0.46 : 0.64}
                    metalness={isArmored ? 0.28 : 0.04}
                    sheen={0.4}
                  />
                </mesh>
              )}

              {/* Gold armored cuff ring (팔갑 테두리) for warriors */}
              {isArmored && (
                <mesh position={[0, -0.255, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.074, 0.011, 8, 16]} />
                  <meshStandardMaterial
                    color="#d8b058"
                    metalness={0.82}
                    roughness={0.28}
                  />
                </mesh>
              )}

              {/* White inner silk cuff (소맷부리 / 한삼) */}
              {!isCarpenter && !isArmored && !isModernHero && (
                <mesh position={[0, -0.272, 0]}>
                  <cylinderGeometry
                    args={[
                      isYuGwanSun ? 0.072 : 0.086,
                      isYuGwanSun ? 0.078 : 0.096,
                      0.036,
                      14,
                    ]}
                  />
                  <meshStandardMaterial color="#f6f0e4" roughness={0.8} />
                </mesh>
              )}

              {/* Sculpted Hand (palm + thumb + curled finger silhouette) */}
              <group position={[0, -0.32, 0.01]}>
                {/* Palm */}
                <mesh scale={[0.82, 1.05, 0.56]} castShadow>
                  <sphereGeometry args={[0.044, 12, 10]} />
                  <meshStandardMaterial color={skinColor} roughness={0.68} />
                </mesh>
                {/* Curled fingers */}
                <mesh
                  position={[0, -0.038, 0.012]}
                  rotation={[0.28, 0, 0]}
                  scale={[0.78, 0.95, 0.48]}
                  castShadow
                >
                  <sphereGeometry args={[0.038, 10, 8]} />
                  <meshStandardMaterial color={skinColor} roughness={0.68} />
                </mesh>
                {/* Thumb */}
                <mesh
                  position={[-side * 0.032, -0.008, 0.022]}
                  rotation={[0.25, 0, side * 0.45]}
                >
                  <capsuleGeometry args={[0.011, 0.024, 4, 8]} />
                  <meshStandardMaterial color={skinColor} roughness={0.68} />
                </mesh>

                {/* Yu Gwan-sun's Authentic Handheld Taegeukgi Flag attached directly to Right Hand */}
                {isYuGwanSun && side === 1 && (
                  <group
                    position={[0.01, -0.02, 0.02]}
                    rotation={[0.85, 0.12, -0.18]}
                  >
                    {/* Bamboo/Wooden Flagpole */}
                    <mesh position={[0, 0.34, 0]} castShadow>
                      <cylinderGeometry args={[0.011, 0.013, 0.96, 10]} />
                      <meshStandardMaterial color="#785231" roughness={0.78} />
                    </mesh>
                    {/* Brass finial knob */}
                    <mesh position={[0, 0.83, 0]}>
                      <sphereGeometry args={[0.018, 10, 10]} />
                      <meshStandardMaterial
                        color="#d6ad52"
                        metalness={0.75}
                        roughness={0.32}
                      />
                    </mesh>
                    {/* Fluttering Authentic 4-Trigram Taegeukgi Cloth */}
                    <mesh
                      ref={flagRef}
                      position={[0.21, 0.66, 0]}
                      castShadow
                    >
                      <planeGeometry args={[0.42, 0.28]} />
                      <meshStandardMaterial
                        map={textures.taegeukgiMap ?? undefined}
                        roughness={0.72}
                        side={THREE.DoubleSide}
                      />
                    </mesh>
                  </group>
                )}
              </group>
            </group>
          </group>
        ))}

        {/* SCULPTED HEAD, LIFELIKE FACE, BLINKING EYELIDS & AUTHENTIC HISTORICAL HEADGEAR */}
        <group ref={headRef} position={[0, isYuGwanSun ? 0.545 : 0.56, 0]}>
          {/* Natural tapered neck */}
          <mesh position={[0, 0.045, 0]} castShadow>
            <cylinderGeometry
              args={[
                isYuGwanSun ? 0.056 : 0.066,
                isYuGwanSun ? 0.068 : 0.08,
                0.12,
                16,
              ]}
            />
            <meshStandardMaterial color={skinColor} roughness={0.68} />
          </mesh>

          <group position={[0, 0.195, 0.008]}>
            {/* Anatomically sculpted head mesh with painterly Korean face texture */}
            <mesh
              geometry={headGeo}
              rotation={[0, -Math.PI / 2, 0]}
              castShadow
            >
              <meshPhysicalMaterial
                map={textures.faceMap}
                roughness={0.62}
                metalness={0.01}
                sheen={0.18}
                sheenRoughness={0.75}
                sheenColor="#f7cfb8"
              />
            </mesh>

            {/* Animated Blinking Eyelids (invisible when open, sweep closed during periodic blink) */}
            <mesh
              ref={leftEyelidRef}
              position={[-0.036, 0.008, 0.118]}
              rotation={[0.08, -0.26, 0.04]}
              visible={false}
            >
              <sphereGeometry
                args={[0.021, 10, 8, 0, Math.PI, 0, Math.PI * 0.55]}
              />
              <meshStandardMaterial color={skinColor} roughness={0.65} />
            </mesh>
            <mesh
              ref={rightEyelidRef}
              position={[0.036, 0.008, 0.118]}
              rotation={[0.08, 0.26, -0.04]}
              visible={false}
            >
              <sphereGeometry
                args={[0.021, 10, 8, 0, Math.PI, 0, Math.PI * 0.55]}
              />
              <meshStandardMaterial color={skinColor} roughness={0.65} />
            </mesh>

            {/* Natural Sculpted 3D Nose (Smooth Bridge + Rounded Nasal Tip + Soft Wings) */}
            <group position={[0, -0.004, 0.116]}>
              {/* Nose bridge */}
              <mesh position={[0, 0.006, 0.004]} rotation={[-0.24, 0, 0]}>
                <capsuleGeometry args={[0.0095, 0.024, 6, 10]} />
                <meshStandardMaterial color={skinColor} roughness={0.64} />
              </mesh>
              {/* Soft rounded nose tip */}
              <mesh position={[0, -0.011, 0.012]} scale={[1.05, 0.82, 0.92]}>
                <sphereGeometry args={[0.0125, 12, 10]} />
                <meshStandardMaterial color={skinColor} roughness={0.62} />
              </mesh>
              {/* Subtle nose wings (콧망울) */}
              <mesh position={[-0.01, -0.014, 0.006]} scale={[0.9, 0.72, 0.85]}>
                <sphereGeometry args={[0.0085, 8, 8]} />
                <meshStandardMaterial color={skinColor} roughness={0.66} />
              </mesh>
              <mesh position={[0.01, -0.014, 0.006]} scale={[0.9, 0.72, 0.85]}>
                <sphereGeometry args={[0.0085, 8, 8]} />
                <meshStandardMaterial color={skinColor} roughness={0.66} />
              </mesh>
            </group>

            {/* Natural Angled Sculpted Ears */}
            {([-1, 1] as const).map((side) => (
              <group
                key={`ear-${side}`}
                position={[side * (isYuGwanSun ? 0.108 : 0.114), -0.006, -0.008]}
                rotation={[0, side * -0.26, 0]}
              >
                <mesh scale={[0.36, 1.0, 0.62]}>
                  <sphereGeometry args={[0.03, 12, 10]} />
                  <meshStandardMaterial color={skinColor} roughness={0.7} />
                </mesh>
                <mesh
                  position={[side * 0.004, -0.002, 0.004]}
                  scale={[0.25, 0.65, 0.42]}
                >
                  <sphereGeometry args={[0.024, 8, 8]} />
                  <meshStandardMaterial color="#b38262" roughness={0.82} />
                </mesh>
              </group>
            ))}

            {/* Soft Flowing 3D Korean Chin Beard & Curved Mustache Wings */}
            {hasChinBeard && (
              <group>
                <mesh
                  geometry={beardGeo}
                  position={[0, -0.095, 0.068]}
                  castShadow
                >
                  <meshStandardMaterial color={beardColor} roughness={0.9} />
                </mesh>
                {/* Sculpted mustache arcs hugging upper lip */}
                {([-1, 1] as const).map((side) => (
                  <mesh
                    key={`stache-${side}`}
                    position={[side * 0.021, -0.04, 0.113]}
                    rotation={[0.12, side * 0.34, side * -0.22]}
                    scale={[1.4, 0.55, 0.48]}
                  >
                    <capsuleGeometry args={[0.008, 0.02, 4, 8]} />
                    <meshStandardMaterial color={beardColor} roughness={0.9} />
                  </mesh>
                ))}
              </group>
            )}

            {/* Refined Early-Modern Mustache for Kim Gu & Ahn Chang-ho */}
            {hasTrimMustache && (
              <group position={[0, -0.038, 0.115]}>
                {([-1, 1] as const).map((side) => (
                  <mesh
                    key={`mod-stache-${side}`}
                    position={[side * 0.017, 0, 0]}
                    rotation={[0.08, side * 0.25, side * -0.15]}
                    scale={[1.25, 0.46, 0.42]}
                  >
                    <capsuleGeometry args={[0.0065, 0.014, 4, 8]} />
                    <meshStandardMaterial color={beardColor} roughness={0.88} />
                  </mesh>
                ))}
              </group>
            )}

            {/* Baekbeom Kim Gu's Iconic Round Gold Glasses (with bridge & temple arms) */}
            {archetype === "kimgu" && (
              <group position={[0, 0.006, 0.122]}>
                <mesh position={[-0.038, 0, 0]}>
                  <torusGeometry args={[0.024, 0.0035, 8, 22]} />
                  <meshStandardMaterial
                    color="#d8b058"
                    metalness={0.85}
                    roughness={0.22}
                  />
                </mesh>
                <mesh position={[0.038, 0, 0]}>
                  <torusGeometry args={[0.024, 0.0035, 8, 22]} />
                  <meshStandardMaterial
                    color="#d8b058"
                    metalness={0.85}
                    roughness={0.22}
                  />
                </mesh>
                {/* Nose bridge */}
                <mesh position={[0, 0.004, 0.002]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.0026, 0.0026, 0.028, 6]} />
                  <meshStandardMaterial
                    color="#d8b058"
                    metalness={0.85}
                    roughness={0.22}
                  />
                </mesh>
                {/* Temple arms */}
                {([-1, 1] as const).map((side) => (
                  <mesh
                    key={`temple-${side}`}
                    position={[side * 0.086, 0.002, -0.062]}
                    rotation={[Math.PI / 2, 0, side * 0.26]}
                  >
                    <cylinderGeometry args={[0.0022, 0.0022, 0.13, 6]} />
                    <meshStandardMaterial
                      color="#d8b058"
                      metalness={0.85}
                      roughness={0.22}
                    />
                  </mesh>
                ))}
              </group>
            )}

            {/* Yu Gwan-sun's Sculpted Center-Parted Hair Crown & Swaying Daenggi Braid (댕기머리) */}
            {isYuGwanSun && (
              <group>
                {/* Sculpted natural hair crown cap */}
                <mesh
                  position={[0, 0.022, -0.012]}
                  scale={[0.92, 1.03, 0.99]}
                  castShadow
                >
                  <sphereGeometry
                    args={[0.132, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]}
                  />
                  <meshPhysicalMaterial
                    color="#1a171a"
                    roughness={0.58}
                    sheen={0.35}
                    sheenColor="#4f4854"
                  />
                </mesh>
                {/* Soft side hair curtains framing temples */}
                {([-1, 1] as const).map((side) => (
                  <mesh
                    key={`bang-${side}`}
                    position={[side * 0.088, 0.025, 0.032]}
                    rotation={[0.14, side * 0.22, side * 0.28]}
                    scale={[0.62, 1.25, 0.82]}
                    castShadow
                  >
                    <sphereGeometry args={[0.056, 12, 10]} />
                    <meshPhysicalMaterial
                      color="#1b181b"
                      roughness={0.58}
                      sheen={0.32}
                    />
                  </mesh>
                ))}
                {/* Swaying Braided Ponytail + Crimson Silk Daenggi Ribbon */}
                <group
                  ref={hairTailRef}
                  position={[0, -0.04, -0.118]}
                  rotation={[0.18, 0, 0]}
                >
                  {[0, 1, 2, 3, 4].map((seg) => (
                    <mesh
                      key={`braid-${seg}`}
                      position={[
                        (seg % 2 === 0 ? -1 : 1) * 0.004,
                        -0.055 * seg - 0.03,
                        0,
                      ]}
                      scale={[1 - seg * 0.09, 1.15, 0.85 - seg * 0.06]}
                      castShadow
                    >
                      <sphereGeometry args={[0.032, 10, 8]} />
                      <meshPhysicalMaterial
                        color="#181518"
                        roughness={0.62}
                        sheen={0.3}
                      />
                    </mesh>
                  ))}
                  {/* Traditional Crimson Daenggi (댕기) Ribbon Knot & Tails */}
                  <mesh position={[0, -0.295, 0.002]}>
                    <torusGeometry args={[0.017, 0.007, 8, 14]} />
                    <meshPhysicalMaterial
                      color="#b8242b"
                      roughness={0.48}
                      sheen={0.6}
                    />
                  </mesh>
                  <mesh
                    position={[-0.012, -0.375, -0.004]}
                    rotation={[0.06, 0, 0.1]}
                  >
                    <boxGeometry args={[0.02, 0.15, 0.007]} />
                    <meshPhysicalMaterial
                      color="#c4272f"
                      roughness={0.46}
                      sheen={0.65}
                    />
                  </mesh>
                  <mesh
                    position={[0.012, -0.365, -0.002]}
                    rotation={[0.06, 0, -0.1]}
                  >
                    <boxGeometry args={[0.018, 0.13, 0.007]} />
                    <meshPhysicalMaterial
                      color="#c4272f"
                      roughness={0.46}
                      sheen={0.65}
                    />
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
                    metalness={0.78}
                    roughness={0.3}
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
                <mesh position={[0, 0.032, 0]}>
                  <cylinderGeometry args={[0.124, 0.126, 0.024, 20]} />
                  <meshStandardMaterial color="#141316" roughness={0.6} />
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
                    roughness={0.5}
                    sheen={0.38}
                  />
                </mesh>
                <mesh
                  position={[-0.048, 0.255, -0.095]}
                  rotation={[0.18, 0.18, 0.2]}
                  scale={[1, 1.6, 0.22]}
                  castShadow
                >
                  <sphereGeometry args={[0.052, 12, 10]} />
                  <meshStandardMaterial map={textures.hatMap} roughness={0.46} />
                </mesh>
                <mesh
                  position={[0.048, 0.255, -0.095]}
                  rotation={[0.18, -0.18, -0.2]}
                  scale={[1, 1.6, 0.22]}
                  castShadow
                >
                  <sphereGeometry args={[0.052, 12, 10]} />
                  <meshStandardMaterial map={textures.hatMap} roughness={0.46} />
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
                    metalness={0.75}
                    roughness={0.32}
                  />
                </mesh>
                {/* Front Visor Rim */}
                <mesh position={[0, 0.02, 0.115]} rotation={[0.25, 0, 0]}>
                  <boxGeometry args={[0.17, 0.02, 0.075]} />
                  <meshStandardMaterial
                    color="#c89f50"
                    metalness={0.8}
                    roughness={0.28}
                  />
                </mesh>
                {/* Crimson Neck/Cheek Armor Flaps (드림) */}
                <mesh position={[-0.125, -0.08, -0.02]} rotation={[0, 0, 0.18]}>
                  <boxGeometry args={[0.032, 0.2, 0.16]} />
                  <meshStandardMaterial
                    map={textures.robe.map}
                    roughness={0.55}
                  />
                </mesh>
                <mesh position={[0.125, -0.08, -0.02]} rotation={[0, 0, -0.18]}>
                  <boxGeometry args={[0.032, 0.2, 0.16]} />
                  <meshStandardMaterial
                    map={textures.robe.map}
                    roughness={0.55}
                  />
                </mesh>
                {/* Crimson Horsehair Top Plume (상모) */}
                <mesh
                  position={[0, 0.34, -0.04]}
                  rotation={[-0.55, 0, 0]}
                  castShadow
                >
                  <coneGeometry args={[0.048, 0.22, 10]} />
                  <meshStandardMaterial color="#a61e22" roughness={0.85} />
                </mesh>
              </group>
            )}

            {/* 3. JEONGJO, KWON YUL, NA DAE-YONG: MILITARY JEOLLIP / ROYAL JURIP */}
            {isJeollip && (
              <group position={[0, 0.055, 0]}>
                <mesh position={[0, 0.01, 0]} castShadow>
                  <cylinderGeometry args={[0.26, 0.27, 0.018, 28]} />
                  <meshStandardMaterial
                    color={archetype === "jeongjo" ? "#1c191f" : "#1c1b1d"}
                    roughness={0.75}
                  />
                </mesh>
                <mesh position={[0, 0.08, 0]} castShadow>
                  <sphereGeometry
                    args={[0.125, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55]}
                  />
                  <meshStandardMaterial color="#1b1a1e" roughness={0.72} />
                </mesh>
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
                <mesh position={[0, 0.01, 0]} castShadow>
                  <cylinderGeometry args={[0.295, 0.295, 0.012, 32]} />
                  <meshStandardMaterial
                    color="#171619"
                    roughness={0.62}
                    transparent
                    opacity={0.92}
                  />
                </mesh>
                <mesh position={[0, 0.125, 0]} castShadow>
                  <cylinderGeometry args={[0.095, 0.112, 0.22, 24]} />
                  <meshStandardMaterial
                    color="#171619"
                    roughness={0.6}
                    transparent
                    opacity={0.9}
                  />
                </mesh>
                <mesh
                  position={[-0.088, -0.1, 0.055]}
                  rotation={[0.2, 0, -0.35]}
                >
                  <cylinderGeometry args={[0.006, 0.006, 0.21, 6]} />
                  <meshStandardMaterial
                    color={archetype === "jeongyakyong" ? "#77b5a1" : "#2b2520"}
                    roughness={0.6}
                  />
                </mesh>
                <mesh
                  position={[0.088, -0.1, 0.055]}
                  rotation={[0.2, 0, 0.35]}
                >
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
                    roughness={0.52}
                    sheen={0.34}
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
                <mesh
                  position={[-0.082, -0.095, 0.06]}
                  rotation={[0.25, 0, -0.35]}
                >
                  <cylinderGeometry args={[0.0055, 0.0055, 0.19, 6]} />
                  <meshStandardMaterial color="#8f754d" roughness={0.9} />
                </mesh>
                <mesh
                  position={[0.082, -0.095, 0.06]}
                  rotation={[0.25, 0, 0.35]}
                >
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
