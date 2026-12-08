import type { MissionBiome, Vec3 } from '../types/game';
import { getLabyrinthFloorHeight, getLobbyFloorHeight } from './topology';

export interface SphereCollider {
  id: string;
  position: Vec3;
  radius: number;
}

export interface OuterRingSpec {
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  halfWidth: number;
}

export interface PolylineCorridorSpec {
  points: Array<{ x: number; z: number }>;
  halfWidth: number;
}

export interface CorridorZone {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Optional smooth elliptical/circular outer supply ring zone */
  ring?: OuterRingSpec;
  /** Optional winding polyline corridor ribbon with constant half-width */
  polyline?: PolylineCorridorSpec;
}

/**
 * Resolves 3D swimming movement inside the spherical Animal Cell Lobby.
 * Keeps the player safely above the sculpted cytosolic floor basin, inside the translucent
 * plasma membrane dome, and smoothly glides around multi-elevation organelle cores.
 */
export function resolveLobbyCollision(
  desired: Vec3,
  playerRadius: number,
  cellRadius: number,
  obstacles: SphereCollider[],
  minClearance = 1.25,
  maxY = 28.0
): Vec3 {
  let x = desired.x;
  let z = desired.z;
  const floorAt = (px: number, pz: number) => getLobbyFloorHeight(px, pz) + minClearance;
  let y = Math.max(floorAt(x, z), Math.min(maxY, desired.y));

  // Slide around solid organelle inner cores in full 3D
  for (const obs of obstacles) {
    const dx = x - obs.position.x;
    const dy = y - obs.position.y;
    const dz = z - obs.position.z;
    const distSq = dx * dx + dy * dy + dz * dz;
    const minDist = obs.radius + playerRadius;
    if (distSq < minDist * minDist) {
      const dist = Math.sqrt(distSq) || 0.0001;
      const push = minDist - dist;
      x += (dx / dist) * push;
      y = Math.max(floorAt(x, z), Math.min(maxY, y + (dy / dist) * push * 0.65));
      z += (dz / dist) * push;
    }
  }

  // Contain inside plasma membrane dome (centered at 0, 7.5, 0)
  const cx = x;
  const cy = y - 7.5;
  const cz = z;
  const maxR = cellRadius - playerRadius - 1.5;
  const rSq = cx * cx + cy * cy + cz * cz;
  if (rSq > maxR * maxR) {
    const r = Math.sqrt(rSq);
    const scale = maxR / r;
    x = cx * scale;
    z = cz * scale;
    y = Math.max(floorAt(x, z), Math.min(maxY, 7.5 + cy * scale));
  }

  y = Math.max(floorAt(x, z), Math.min(maxY, y));
  return { x, y, z };
}

export function makeRingZone(ring: OuterRingSpec): CorridorZone {
  return {
    minX: ring.cx - ring.rx - ring.halfWidth,
    maxX: ring.cx + ring.rx + ring.halfWidth,
    minZ: ring.cz - ring.rz - ring.halfWidth,
    maxZ: ring.cz + ring.rz + ring.halfWidth,
    ring,
  };
}

export function makePolylineZone(
  points: Array<{ x: number; z: number }>,
  halfWidth: number
): CorridorZone {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }
  return {
    minX: minX - halfWidth,
    maxX: maxX + halfWidth,
    minZ: minZ - halfWidth,
    maxZ: maxZ + halfWidth,
    polyline: { points, halfWidth },
  };
}

export const GENE_TO_SIGNAL_OUTER_RING: OuterRingSpec = {
  cx: -2,
  cz: -38,
  rx: 25,
  rz: 52,
  halfWidth: 5.5,
};

export const ENERGY_CRISIS_OUTER_RING: OuterRingSpec = {
  cx: 0,
  cz: -25,
  rx: 22,
  rz: 39,
  halfWidth: 5.2,
};

export const GARBAGE_CLEANUP_OUTER_RING: OuterRingSpec = {
  cx: 0,
  cz: -26,
  rx: 22,
  rz: 40,
  halfWidth: 5.2,
};

export const STANDARD_SIX_STAGE_OUTER_RING: OuterRingSpec = {
  cx: 0,
  cz: -24,
  rx: 22,
  rz: 37,
  halfWidth: 5.2,
};

/**
 * Connected biological chambers & corridors + navigable Outer Supply Circle for "From Gene to Signal".
 */
export const GENE_TO_SIGNAL_ZONES: CorridorZone[] = [
  // Nuclear Chromatin & Transcription Chamber
  { minX: -11, maxX: 11, minZ: -15, maxZ: 14 },
  // Nuclear Pore Gate & Cytosol Translation Hub
  { minX: -10, maxX: 10, minZ: -35, maxZ: -13 },
  // Rough ER Membrane & Lumen Folding Chamber
  { minX: -10, maxX: 12, minZ: -52, maxZ: -33 },
  // Golgi Cisternae & Secretory Highway
  { minX: -10, maxX: 11, minZ: -74, maxZ: -50 },
  // Plasma Membrane Frontier & Signaling Bridge
  { minX: -13, maxX: 10, minZ: -89, maxZ: -72 },
  // Nuclear Transcriptional Feedback Chamber
  { minX: -22, maxX: -8, minZ: -89, maxZ: -69 },
  // Lateral Access Bridges connecting main corridor to the Outer Supply Circle
  { minX: -29, maxX: 25, minZ: -14, maxZ: -2 },
  { minX: -29, maxX: 25, minZ: -44, maxZ: -32 },
  { minX: -29, maxX: 25, minZ: -72, maxZ: -60 },
  // Continuous 360° Outer Supply Circle
  makeRingZone(GENE_TO_SIGNAL_OUTER_RING),
];

/**
 * Connected bioenergetic chambers + navigable Outer Supply Circle for "Energy Crisis".
 */
export const ENERGY_CRISIS_ZONES: CorridorZone[] = [
  // Outer Membrane Pyruvate Entry & Matrix TCA Hub
  { minX: -11, maxX: 11, minZ: -20, maxZ: 14 },
  // Inner Membrane Cristae Ridge (Complexes I, III, IV)
  { minX: -12, maxX: 12, minZ: -44, maxZ: -18 },
  // Chemiosmotic Rotary Chamber (ATP Synthase & ANT Export)
  { minX: -11, maxX: 11, minZ: -64, maxZ: -42 },
  // Lateral Access Bridges to the Outer Supply Circle
  { minX: -26, maxX: 26, minZ: -10, maxZ: 2 },
  { minX: -26, maxX: 26, minZ: -31, maxZ: -19 },
  { minX: -26, maxX: 26, minZ: -52, maxZ: -40 },
  // Continuous 360° Outer Supply Circle
  makeRingZone(ENERGY_CRISIS_OUTER_RING),
];

/**
 * Connected proteostasis & autophagy chambers + navigable Outer Supply Circle for "Take Out the Garbage".
 */
export const GARBAGE_CLEANUP_ZONES: CorridorZone[] = [
  // ERAD Triage & Ubiquitin E3 Ligase Corridor
  { minX: -11, maxX: 11, minZ: -20, maxZ: 14 },
  // 26S Proteasome Barrel & Damaged Mitochondrion Sensing Bay
  { minX: -12, maxX: 12, minZ: -44, maxZ: -18 },
  // Autophagosome Closure, V-ATPase Acidification & Autolysosome Vault
  { minX: -12, maxX: 12, minZ: -66, maxZ: -42 },
  // Lateral Access Bridges to the Outer Supply Circle
  { minX: -26, maxX: 26, minZ: -10, maxZ: 2 },
  { minX: -26, maxX: 26, minZ: -32, maxZ: -20 },
  { minX: -26, maxX: 26, minZ: -53, maxZ: -41 },
  // Continuous 360° Outer Supply Circle
  makeRingZone(GARBAGE_CLEANUP_OUTER_RING),
];

/**
 * Connected three-chamber molecular labyrinth + navigable Outer Supply Circle for all 6-stage campaigns.
 */
export const STANDARD_SIX_STAGE_ZONES: CorridorZone[] = [
  { minX: -11, maxX: 11, minZ: -18, maxZ: 14 },
  { minX: -12, maxX: 12, minZ: -40, maxZ: -16 },
  { minX: -11, maxX: 11, minZ: -60, maxZ: -38 },
  // Lateral Access Bridges connecting each chamber to the Outer Supply Circle
  { minX: -26, maxX: 26, minZ: -10, maxZ: 2 },
  { minX: -26, maxX: 26, minZ: -30, maxZ: -18 },
  { minX: -26, maxX: 26, minZ: -50, maxZ: -38 },
  // Continuous 360° Outer Supply Circle
  makeRingZone(STANDARD_SIX_STAGE_OUTER_RING),
];

export function getOuterSupplyRingForZones(zones: CorridorZone[]): OuterRingSpec | null {
  for (const z of zones) {
    if (z.ring) return z.ring;
  }
  return null;
}

function isInsideRing(x: number, z: number, ring: OuterRingSpec): boolean {
  const dx = x - ring.cx;
  const dz = z - ring.cz;
  const angle = Math.atan2(dz / ring.rz, dx / ring.rx);
  const ex = ring.cx + Math.cos(angle) * ring.rx;
  const ez = ring.cz + Math.sin(angle) * ring.rz;
  const dist = Math.hypot(x - ex, z - ez);
  return dist <= ring.halfWidth;
}

function clampToRing(x: number, z: number, ring: OuterRingSpec): { x: number; z: number } {
  const dx = x - ring.cx;
  const dz = z - ring.cz;
  const angle = Math.atan2(dz / ring.rz, dx / ring.rx);
  const ex = ring.cx + Math.cos(angle) * ring.rx;
  const ez = ring.cz + Math.sin(angle) * ring.rz;
  const offX = x - ex;
  const offZ = z - ez;
  const dist = Math.hypot(offX, offZ);
  if (dist <= ring.halfWidth || dist < 0.0001) {
    return { x, z };
  }
  const scale = ring.halfWidth / dist;
  return {
    x: ex + offX * scale,
    z: ez + offZ * scale,
  };
}

function closestPointOnPolyline(
  x: number,
  z: number,
  poly: PolylineCorridorSpec
): { cx: number; cz: number; distSq: number } {
  const pts = poly.points;
  let bestCx = pts[0].x;
  let bestCz = pts[0].z;
  let bestDistSq = (x - bestCx) ** 2 + (z - bestCz) ** 2;

  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i].x;
    const az = pts[i].z;
    const bx = pts[i + 1].x;
    const bz = pts[i + 1].z;
    const abx = bx - ax;
    const abz = bz - az;
    const abLenSq = abx * abx + abz * abz;
    let t = 0;
    if (abLenSq > 0.00001) {
      t = Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / abLenSq));
    }
    const px = ax + abx * t;
    const pz = az + abz * t;
    const dSq = (x - px) ** 2 + (z - pz) ** 2;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestCx = px;
      bestCz = pz;
    }
  }
  return { cx: bestCx, cz: bestCz, distSq: bestDistSq };
}

function isInsidePolyline(x: number, z: number, poly: PolylineCorridorSpec): boolean {
  const { distSq } = closestPointOnPolyline(x, z, poly);
  return distSq <= poly.halfWidth * poly.halfWidth;
}

function clampToPolyline(x: number, z: number, poly: PolylineCorridorSpec): { x: number; z: number } {
  const { cx, cz, distSq } = closestPointOnPolyline(x, z, poly);
  const hwSq = poly.halfWidth * poly.halfWidth;
  if (distSq <= hwSq || distSq < 0.000001) {
    return { x, z };
  }
  const dist = Math.sqrt(distSq);
  const scale = poly.halfWidth / dist;
  return {
    x: cx + (x - cx) * scale,
    z: cz + (z - cz) * scale,
  };
}

export function isInsideZones(x: number, z: number, zones: CorridorZone[]): boolean {
  for (const zone of zones) {
    if (x < zone.minX || x > zone.maxX || z < zone.minZ || z > zone.maxZ) {
      continue;
    }
    if (zone.ring) {
      if (isInsideRing(x, z, zone.ring)) return true;
    } else if (zone.polyline) {
      if (isInsidePolyline(x, z, zone.polyline)) return true;
    } else {
      return true;
    }
  }
  return false;
}

/**
 * Resolves 3D swimming movement inside the Molecular Labyrinth chambers, winding spline corridors,
 * and Outer Supply Circle with smooth wall sliding and sculpted membrane-floor clearance.
 */
export function resolveLabyrinthCollision(
  current: Vec3,
  desired: Vec3,
  zones: CorridorZone[] = GENE_TO_SIGNAL_ZONES,
  minClearance = 1.25,
  maxY = 12.5,
  biome: MissionBiome = 'gene_to_signal'
): Vec3 {
  const clampY = (px: number, pz: number, py: number) => {
    const floorMin = getLabyrinthFloorHeight(px, pz, biome) + minClearance;
    return Math.max(floorMin, Math.min(maxY, py));
  };

  if (isInsideZones(desired.x, desired.z, zones)) {
    return { x: desired.x, y: clampY(desired.x, desired.z, desired.y), z: desired.z };
  }

  // Try sliding along X only
  if (isInsideZones(desired.x, current.z, zones)) {
    return { x: desired.x, y: clampY(desired.x, current.z, desired.y), z: current.z };
  }

  // Try sliding along Z only
  if (isInsideZones(current.x, desired.z, zones)) {
    return { x: current.x, y: clampY(current.x, desired.z, desired.y), z: desired.z };
  }

  // Clamp to nearest zone (rectangular chamber, winding polyline corridor, or circular Outer Supply Ring)
  let bestX = current.x;
  let bestZ = current.z;
  let bestDistSq = Infinity;
  for (const zone of zones) {
    let cx: number;
    let cz: number;
    if (zone.ring) {
      const clamped = clampToRing(desired.x, desired.z, zone.ring);
      cx = clamped.x;
      cz = clamped.z;
    } else if (zone.polyline) {
      const clamped = clampToPolyline(desired.x, desired.z, zone.polyline);
      cx = clamped.x;
      cz = clamped.z;
    } else {
      cx = Math.max(zone.minX, Math.min(zone.maxX, desired.x));
      cz = Math.max(zone.minZ, Math.min(zone.maxZ, desired.z));
    }
    const dSq = (cx - desired.x) ** 2 + (cz - desired.z) ** 2;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestX = cx;
      bestZ = cz;
    }
  }

  return { x: bestX, y: clampY(bestX, bestZ, desired.y), z: bestZ };
}
