import { NPCS } from "@/data/sejongChapter";

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface CircleCollider {
  x: number;
  z: number;
  radius: number;
}

export const WORLD_BOUNDS = {
  minX: -33.2,
  maxX: 33.2,
  minZ: -31.0,
  maxZ: 28.5,
};

const PLAYER_RADIUS = 0.42;

/**
 * Full-height impassable structure AABBs aligned with GyeongbokgungWorld.tsx geometry.
 * NOTE: Terrace retaining walls are intentionally NOT solid boxes with maxBlockY, because
 * stepping off a terrace while Y lerped downward previously caused players to materialize
 * inside a box collider and become permanently trapped. Elevation step-up blocking is now
 * handled cleanly by getGroundElevation() alone, while solid buildings use MTV push-out.
 */
const BOX_COLLIDERS: BoxCollider[] = [
  // Geunjeongjeon main hall structure (impassable at all heights)
  { minX: -9.6, maxX: 9.6, minZ: -26.5, maxZ: -16.2 },

  // Geunjeongjeon rear terrace wall
  { minX: -14.2, maxX: 14.2, minZ: -29.6, maxZ: -28.7 },

  // Jiphyeonjeon Hall (West Wing)
  { minX: -28.6, maxX: -17.4, minZ: -9.6, maxZ: 5.6 },

  // Gyeonghoeru Lotus Pond (Southwest garden water)
  { minX: -30.5, maxX: -13.8, minZ: 10.8, maxZ: 24.4 },

  // South Gate (Heungnyemun) flanking pillars
  { minX: -13.5, maxX: -4.2, minZ: 27.5, maxZ: 30.5 },
  { minX: 4.2, maxX: 13.5, minZ: 27.5, maxZ: 30.5 },
];

// Circular colliders: Rank stones, stone lanterns, pines, Armillary pedestal, and NPCs
const STATIC_CIRCLES: CircleCollider[] = [
  // Rank stones (품계석)
  ...[-3, 1, 5, 9, 13, 17].flatMap((z) => [
    { x: -5.2, z, radius: 0.42 },
    { x: 5.2, z, radius: 0.42 },
  ]),
  // Courtyard stone lanterns (석등)
  { x: -9.5, z: -7.0, radius: 0.52 },
  { x: 9.5, z: -7.0, radius: 0.52 },
  { x: -9.5, z: 12.0, radius: 0.52 },
  { x: 9.5, z: 12.0, radius: 0.52 },
  // Pine trees (소나무)
  { x: -24.0, z: -17.5, radius: 0.95 },
  { x: -19.5, z: -23.0, radius: 0.95 },
  { x: 22.5, z: -18.5, radius: 0.95 },
  { x: 26.5, z: 14.5, radius: 0.95 },
  { x: 20.0, z: 21.0, radius: 0.95 },
  // Observatory Armillary pedestal center
  { x: 22.0, z: -2.0, radius: 1.05 },
  // Sundial & Rain Gauge pedestals
  { x: 20.0, z: 1.8, radius: 0.58 },
  { x: 24.2, z: -5.2, radius: 0.5 },
  // NPCs
  ...NPCS.map((npc) => ({
    x: npc.position[0],
    z: npc.position[2],
    radius: 0.56,
  })),
];

/**
 * Returns the exact walkable ground elevation (Y) at world (x, z),
 * including smooth ramps for Geunjeongjeon Woldae stairs and Ganuidae steps.
 */
export function getGroundElevation(x: number, z: number): number {
  // Geunjeongjeon Upper Woldae terrace (y = 2.0)
  if (x >= -11.5 && x <= 11.5 && z >= -27.5 && z <= -13.0) {
    return 2.0;
  }

  // Geunjeongjeon Upper Royal Stairs (z: -11.0 -> -13.0 ramps 1.0 -> 2.0)
  if (x >= -3.0 && x <= 3.0 && z >= -13.0 && z <= -11.0) {
    const t = (-11.0 - z) / 2.0;
    return 1.0 + Math.max(0, Math.min(1, t)) * 1.0;
  }

  // Geunjeongjeon Lower Woldae terrace (y = 1.0)
  if (x >= -14.0 && x <= 14.0 && z >= -29.0 && z <= -11.0) {
    return 1.0;
  }

  // Geunjeongjeon Lower Royal Stairs (z: -7.5 -> -11.0 ramps 0.0 -> 1.0)
  if (x >= -3.4 && x <= 3.4 && z >= -11.0 && z <= -7.5) {
    const t = (-7.5 - z) / 3.5;
    return Math.max(0, Math.min(1, t)) * 1.0;
  }

  // Ganuidae Observatory Platform (y = 1.2)
  if (x >= 17.0 && x <= 27.0 && z >= -8.0 && z <= 4.0) {
    return 1.2;
  }

  // Ganuidae Observatory West Stairs (x: 14.5 -> 17.0 ramps 0.0 -> 1.2)
  if (x >= 14.5 && x <= 17.0 && z >= -3.8 && z <= -0.2) {
    const t = (x - 14.5) / 2.5;
    return Math.max(0, Math.min(1, t)) * 1.2;
  }

  return 0;
}

/**
 * Computes continuous Minimum Translation Vector (MTV) push-out so a player
 * can never get trapped inside any solid building, pillar, rock, or NPC collider.
 */
function depenetratePosition(
  rawX: number,
  rawZ: number
): { x: number; z: number; pushed: boolean } {
  let x = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, rawX));
  let z = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, rawZ));
  let pushed = x !== rawX || z !== rawZ;

  // Two relaxation passes handle corners cleanly without oscillation
  for (let pass = 0; pass < 2; pass++) {
    for (const box of BOX_COLLIDERS) {
      const minX = box.minX - PLAYER_RADIUS;
      const maxX = box.maxX + PLAYER_RADIUS;
      const minZ = box.minZ - PLAYER_RADIUS;
      const maxZ = box.maxZ + PLAYER_RADIUS;

      if (x > minX && x < maxX && z > minZ && z < maxZ) {
        const pushLeft = x - minX;
        const pushRight = maxX - x;
        const pushBack = z - minZ;
        const pushFront = maxZ - z;
        const minPush = Math.min(pushLeft, pushRight, pushBack, pushFront);

        if (minPush === pushLeft) x = minX;
        else if (minPush === pushRight) x = maxX;
        else if (minPush === pushBack) z = minZ;
        else z = maxZ;
        pushed = true;
      }
    }

    for (const c of STATIC_CIRCLES) {
      const dx = x - c.x;
      const dz = z - c.z;
      const minDist = c.radius + PLAYER_RADIUS;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = minDist - dist;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        } else {
          z += minDist;
        }
        pushed = true;
      }
    }

    x = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, x));
    z = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, z));
  }

  return { x, z, pushed };
}

/**
 * Ensures any saved/teleported coordinate starts on valid non-overlapping ground.
 */
export function ensureSafePlayerPosition(
  x: number,
  z: number
): { x: number; y: number; z: number } {
  const safe = depenetratePosition(x, z);
  return {
    x: safe.x,
    y: getGroundElevation(safe.x, safe.z),
    z: safe.z,
  };
}

/**
 * Resolves desired movement with elevation step-up checks and continuous MTV sliding
 * so the player glides smoothly along palace walls, terraces, and pillars without ever snagging.
 */
export function resolvePlayerMovement(
  currentX: number,
  currentZ: number,
  desiredX: number,
  desiredZ: number,
  currentY: number
): { x: number; y: number; z: number; collided: boolean } {
  const stepCheck = (tx: number, tz: number): boolean => {
    const targetY = getGroundElevation(tx, tz);
    return targetY - currentY <= 0.58;
  };

  // 1. Try full desired movement + smooth MTV push-out from solids
  const full = depenetratePosition(desiredX, desiredZ);
  if (stepCheck(full.x, full.z)) {
    return {
      x: full.x,
      y: getGroundElevation(full.x, full.z),
      z: full.z,
      collided: full.pushed,
    };
  }

  // 2. Elevation ledge blocked full diagonal: slide cleanly along X only
  const slideX = depenetratePosition(desiredX, currentZ);
  if (stepCheck(slideX.x, slideX.z)) {
    return {
      x: slideX.x,
      y: getGroundElevation(slideX.x, slideX.z),
      z: slideX.z,
      collided: true,
    };
  }

  // 3. Slide cleanly along Z only
  const slideZ = depenetratePosition(currentX, desiredZ);
  if (stepCheck(slideZ.x, slideZ.z)) {
    return {
      x: slideZ.x,
      y: getGroundElevation(slideZ.x, slideZ.z),
      z: slideZ.z,
      collided: true,
    };
  }

  // 4. Fallback: still depenetrate current position so player can never freeze in place
  const safeNow = depenetratePosition(currentX, currentZ);
  return {
    x: safeNow.x,
    y: getGroundElevation(safeNow.x, safeNow.z),
    z: safeNow.z,
    collided: true,
  };
}
