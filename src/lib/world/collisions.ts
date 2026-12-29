import { NPCS } from "@/data/sejongChapter";

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Optional height ceiling: collider only blocks if player Y is below this */
  maxBlockY?: number;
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

const PLAYER_RADIUS = 0.55;

// Static AABB obstacles aligned with GyeongbokgungWorld.tsx geometry
const BOX_COLLIDERS: BoxCollider[] = [
  // Geunjeongjeon main hall structure (impassable at all heights)
  { minX: -9.8, maxX: 9.8, minZ: -26.5, maxZ: -16.1 },

  // Geunjeongjeon Lower Woldae retaining walls (leave central stair x: [-3.1, 3.1] open)
  { minX: -14.2, maxX: -3.1, minZ: -29.2, maxZ: -10.8, maxBlockY: 0.75 },
  { minX: 3.1, maxX: 14.2, minZ: -29.2, maxZ: -10.8, maxBlockY: 0.75 },

  // Geunjeongjeon Upper Woldae retaining walls (leave central upper stair x: [-2.7, 2.7] open)
  { minX: -11.7, maxX: -2.7, minZ: -27.5, maxZ: -12.9, maxBlockY: 1.75 },
  { minX: 2.7, maxX: 11.7, minZ: -27.5, maxZ: -12.9, maxBlockY: 1.75 },

  // Geunjeongjeon outer railings when already standing on terrace (prevent walking off sides)
  { minX: -14.5, maxX: -13.7, minZ: -29.2, maxZ: -10.8 },
  { minX: 13.7, maxX: 14.5, minZ: -29.2, maxZ: -10.8 },
  { minX: -14.2, maxX: 14.2, minZ: -29.5, maxZ: -28.6 },

  // Jiphyeonjeon Hall (West Wing)
  { minX: -28.6, maxX: -17.4, minZ: -9.6, maxZ: 5.6 },

  // Ganuidae Observatory Platform (leave west stair x: [14.4, 17.2], z: [-3.4, -0.6] open)
  { minX: 17.0, maxX: 27.2, minZ: -8.2, maxZ: -3.5, maxBlockY: 0.9 },
  { minX: 17.0, maxX: 27.2, minZ: -0.5, maxZ: 4.2, maxBlockY: 0.9 },
  { minX: 26.8, maxX: 27.5, minZ: -8.2, maxZ: 4.2 },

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
    { x: -5.2, z, radius: 0.52 },
    { x: 5.2, z, radius: 0.52 },
  ]),
  // Courtyard stone lanterns (석등)
  { x: -9.5, z: -7.0, radius: 0.6 },
  { x: 9.5, z: -7.0, radius: 0.6 },
  { x: -9.5, z: 12.0, radius: 0.6 },
  { x: 9.5, z: 12.0, radius: 0.6 },
  // Pine trees (소나무)
  { x: -24.0, z: -17.5, radius: 1.05 },
  { x: -19.5, z: -23.0, radius: 1.05 },
  { x: 22.5, z: -18.5, radius: 1.05 },
  { x: 26.5, z: 14.5, radius: 1.05 },
  { x: 20.0, z: 21.0, radius: 1.05 },
  // Observatory Armillary pedestal center
  { x: 22.0, z: -2.0, radius: 1.15 },
  // Sundial & Rain Gauge pedestals
  { x: 20.0, z: 1.8, radius: 0.65 },
  { x: 24.2, z: -5.2, radius: 0.55 },
  // NPCs
  ...NPCS.map((npc) => ({
    x: npc.position[0],
    z: npc.position[2],
    radius: 0.72,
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
  if (x >= -2.9 && x <= 2.9 && z >= -13.0 && z <= -11.0) {
    const t = (-11.0 - z) / 2.0;
    return 1.0 + Math.max(0, Math.min(1, t)) * 1.0;
  }

  // Geunjeongjeon Lower Woldae terrace (y = 1.0)
  if (x >= -14.0 && x <= 14.0 && z >= -29.0 && z <= -11.0) {
    return 1.0;
  }

  // Geunjeongjeon Lower Royal Stairs (z: -7.5 -> -11.0 ramps 0.0 -> 1.0)
  if (x >= -3.3 && x <= 3.3 && z >= -11.0 && z <= -7.5) {
    const t = (-7.5 - z) / 3.5;
    return Math.max(0, Math.min(1, t)) * 1.0;
  }

  // Ganuidae Observatory Platform (y = 1.2)
  if (x >= 17.0 && x <= 27.0 && z >= -8.0 && z <= 4.0) {
    return 1.2;
  }

  // Ganuidae Observatory West Stairs (x: 14.5 -> 17.0 ramps 0.0 -> 1.2)
  if (x >= 14.5 && x <= 17.0 && z >= -3.6 && z <= -0.4) {
    const t = (x - 14.5) / 2.5;
    return Math.max(0, Math.min(1, t)) * 1.2;
  }

  return 0;
}

function isBlocked(x: number, z: number, currentY: number): boolean {
  if (
    x < WORLD_BOUNDS.minX ||
    x > WORLD_BOUNDS.maxX ||
    z < WORLD_BOUNDS.minZ ||
    z > WORLD_BOUNDS.maxZ
  ) {
    return true;
  }

  // Prevent stepping straight up tall ledges without using stairs
  const targetY = getGroundElevation(x, z);
  if (targetY - currentY > 0.55) {
    return true;
  }

  for (const box of BOX_COLLIDERS) {
    if (box.maxBlockY !== undefined && currentY >= box.maxBlockY) {
      continue;
    }
    if (
      x + PLAYER_RADIUS > box.minX &&
      x - PLAYER_RADIUS < box.maxX &&
      z + PLAYER_RADIUS > box.minZ &&
      z - PLAYER_RADIUS < box.maxZ
    ) {
      return true;
    }
  }

  for (const c of STATIC_CIRCLES) {
    const dx = x - c.x;
    const dz = z - c.z;
    const minDist = c.radius + PLAYER_RADIUS;
    if (dx * dx + dz * dz < minDist * minDist) {
      return true;
    }
  }

  return false;
}

/**
 * Resolves desired movement with axis-separated sliding so King Sejong
 * glides smoothly along palace walls, pillars, and balustrades.
 */
export function resolvePlayerMovement(
  currentX: number,
  currentZ: number,
  desiredX: number,
  desiredZ: number,
  currentY: number
): { x: number; y: number; z: number; collided: boolean } {
  if (!isBlocked(desiredX, desiredZ, currentY)) {
    return {
      x: desiredX,
      y: getGroundElevation(desiredX, desiredZ),
      z: desiredZ,
      collided: false,
    };
  }

  // Try sliding along X only
  if (!isBlocked(desiredX, currentZ, currentY)) {
    return {
      x: desiredX,
      y: getGroundElevation(desiredX, currentZ),
      z: currentZ,
      collided: true,
    };
  }

  // Try sliding along Z only
  if (!isBlocked(currentX, desiredZ, currentY)) {
    return {
      x: currentX,
      y: getGroundElevation(currentX, desiredZ),
      z: desiredZ,
      collided: true,
    };
  }

  return {
    x: currentX,
    y: getGroundElevation(currentX, currentZ),
    z: currentZ,
    collided: true,
  };
}
