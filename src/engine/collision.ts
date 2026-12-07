import type { Vec3 } from '../types/game';

export interface SphereCollider {
  id: string;
  position: Vec3;
  radius: number;
}

export interface CorridorZone {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Resolves 3D first-person movement inside the spherical Animal Cell Lobby.
 * Keeps the player safely inside the translucent plasma membrane dome and smoothly slides around organelle cores.
 */
export function resolveLobbyCollision(
  desired: Vec3,
  playerRadius: number,
  cellRadius: number,
  obstacles: SphereCollider[],
  minY = 1.4,
  maxY = 18.0
): Vec3 {
  let x = desired.x;
  let y = Math.max(minY, Math.min(maxY, desired.y));
  let z = desired.z;

  // Slide around solid organelle inner cores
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
      y = Math.max(minY, Math.min(maxY, y + (dy / dist) * push * 0.45));
      z += (dz / dist) * push;
    }
  }

  // Contain inside plasma membrane dome (centered at 0, 6, 0)
  const cx = x;
  const cy = y - 6.0;
  const cz = z;
  const maxR = cellRadius - playerRadius - 1.5;
  const rSq = cx * cx + cy * cy + cz * cz;
  if (rSq > maxR * maxR) {
    const r = Math.sqrt(rSq);
    const scale = maxR / r;
    x = cx * scale;
    y = Math.max(minY, Math.min(maxY, 6.0 + cy * scale));
    z = cz * scale;
  }

  return { x, y, z };
}

/**
 * Connected biological chambers & corridors for the "From Gene to Signal" Molecular Labyrinth.
 * Every chamber overlaps its neighbor so the player moves seamlessly from Nucleus -> Cytosol -> Rough ER -> Golgi -> Plasma Membrane -> Nuclear Feedback Chamber.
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
];

/**
 * Connected bioenergetic chambers for "Energy Crisis" (Mitochondrial Cristae Labyrinth).
 * Outer Membrane MPC -> Matrix TCA Hub -> Inner Membrane ETC Complexes I / III / IV -> ATP Synthase & ANT Export Bridge.
 */
export const ENERGY_CRISIS_ZONES: CorridorZone[] = [
  // Outer Membrane Pyruvate Entry & Matrix TCA Hub
  { minX: -11, maxX: 11, minZ: -20, maxZ: 14 },
  // Inner Membrane Cristae Ridge (Complexes I, III, IV)
  { minX: -12, maxX: 12, minZ: -44, maxZ: -18 },
  // Chemiosmotic Rotary Chamber (ATP Synthase & ANT Export)
  { minX: -11, maxX: 11, minZ: -64, maxZ: -42 },
];

/**
 * Connected proteostasis & autophagy chambers for "Take Out the Garbage".
 * ER Quality Control & E3 Ubiquitin Vault -> 26S Proteasome Shredder -> Mitophagy & Autolysosome Recycling Chamber.
 */
export const GARBAGE_CLEANUP_ZONES: CorridorZone[] = [
  // ERAD Triage & Ubiquitin E3 Ligase Corridor
  { minX: -11, maxX: 11, minZ: -20, maxZ: 14 },
  // 26S Proteasome Barrel & Damaged Mitochondrion Sensing Bay
  { minX: -12, maxX: 12, minZ: -44, maxZ: -18 },
  // Autophagosome Closure, V-ATPase Acidification & Autolysosome Vault
  { minX: -12, maxX: 12, minZ: -66, maxZ: -42 },
];

/**
 * Connected three-chamber molecular labyrinth for all 6-stage organelle campaigns.
 * Overlaps cleanly across Entry Chamber (z: 14..-18), Central Processing Hall (z: -16..-40), and Terminal Chamber (z: -38..-60).
 */
export const STANDARD_SIX_STAGE_ZONES: CorridorZone[] = [
  { minX: -11, maxX: 11, minZ: -18, maxZ: 14 },
  { minX: -12, maxX: 12, minZ: -40, maxZ: -16 },
  { minX: -11, maxX: 11, minZ: -60, maxZ: -38 },
];

export function isInsideZones(x: number, z: number, zones: CorridorZone[]): boolean {
  for (const zone of zones) {
    if (x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ) {
      return true;
    }
  }
  return false;
}

/**
 * Resolves movement inside the Molecular Labyrinth chambers with smooth wall sliding
 * and vertical floating bounds.
 */
export function resolveLabyrinthCollision(
  current: Vec3,
  desired: Vec3,
  zones: CorridorZone[] = GENE_TO_SIGNAL_ZONES,
  minY = 1.5,
  maxY = 5.2
): Vec3 {
  const y = Math.max(minY, Math.min(maxY, desired.y));

  if (isInsideZones(desired.x, desired.z, zones)) {
    return { x: desired.x, y, z: desired.z };
  }

  // Try sliding along X only
  if (isInsideZones(desired.x, current.z, zones)) {
    return { x: desired.x, y, z: current.z };
  }

  // Try sliding along Z only
  if (isInsideZones(current.x, desired.z, zones)) {
    return { x: current.x, y, z: desired.z };
  }

  // Clamp to nearest zone if somehow displaced
  let bestX = current.x;
  let bestZ = current.z;
  let bestDistSq = Infinity;
  for (const zone of zones) {
    const cx = Math.max(zone.minX, Math.min(zone.maxX, desired.x));
    const cz = Math.max(zone.minZ, Math.min(zone.maxZ, desired.z));
    const dSq = (cx - desired.x) ** 2 + (cz - desired.z) ** 2;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestX = cx;
      bestZ = cz;
    }
  }

  return { x: bestX, y, z: bestZ };
}
