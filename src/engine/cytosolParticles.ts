import type { GraphicsPreset, Vec3 } from '../types/game';

export interface AmbientPolyParticleSeed {
  x: number;
  y: number;
  z: number;
  phase: number;
  speed: number;
  scale: number;
  driftRadius: number;
  paletteIdx: number;
}

export interface MicroMoteSeed {
  /** Base offset (world coordinates for global motes, local box offset for player-following motes) */
  x: number;
  y: number;
  z: number;
  phase: number;
  speed: number;
  /** True for motes that wrap continuously in a volume around the player */
  followsPlayer: boolean;
  paletteIdx: number;
}

export interface CytosolParticleBudgets {
  primaryCount: number;
  macroCount: number;
  microCount: number;
}

export const AMBIENT_PRIMARY_MAX = 720;
export const AMBIENT_MACRO_MAX = 320;
export const AMBIENT_MICRO_MAX = 1800;

export const LOCAL_MOTE_SPAN_XZ = 92;
export const LOCAL_MOTE_SPAN_Y = 34;

/**
 * Computes graphics-preset-scaled particle counts across all three cytosolic particle layers.
 * Even on 'low' (and software WebGL), counts remain abundant while staying fast.
 */
export function getCytosolParticleBudgets(
  preset: GraphicsPreset,
  isSoftwareGl = false
): CytosolParticleBudgets {
  if (isSoftwareGl) {
    return {
      primaryCount: 340,
      macroCount: 140,
      microCount: 840,
    };
  }
  switch (preset) {
    case 'low':
      return { primaryCount: 280, macroCount: 120, microCount: 680 };
    case 'medium':
      return { primaryCount: 480, macroCount: 210, microCount: 1150 };
    case 'high':
      return { primaryCount: 620, macroCount: 270, microCount: 1500 };
    case 'ultra':
    default:
      return {
        primaryCount: AMBIENT_PRIMARY_MAX,
        macroCount: AMBIENT_MACRO_MAX,
        microCount: AMBIENT_MICRO_MAX,
      };
  }
}

/**
 * Deterministic PRNG (Park-Miller LCG) for reproducible biological particle layouts.
 */
function createSeededRand(initialSeed: number): () => number {
  let seed = initialSeed;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Generates deterministically distributed floating polyhedral/macromolecule seeds
 * that stay safely inside the enclosing spherical plasma membrane while keeping
 * rich density at player eye-level (Y = 1.4..26m) as well as overhead cytosol.
 */
export function generateAmbientParticleSeeds(
  count: number,
  cellRadius: number,
  initialSeed: number,
  minScale: number,
  maxScale: number
): AmbientPolyParticleSeed[] {
  const rand = createSeededRand(initialSeed);
  const maxSafeRadius = Math.max(18, cellRadius - 14);
  const seeds: AmbientPolyParticleSeed[] = [];

  for (let i = 0; i < count; i++) {
    const isNearBand = i % 3 !== 0; // ~67% at eye/mid level, ~33% high canopy
    const isInnerCluster = i % 5 === 0; // 20% biased toward central walk paths near spawn
    const u = rand();
    const r = isInnerCluster
      ? 5 + Math.sqrt(u) * Math.min(72, maxSafeRadius * 0.42)
      : 8 + Math.sqrt(u) * (maxSafeRadius - 8);
    const theta = rand() * Math.PI * 2;

    // Keep particles comfortably inside the spherical dome cap at radius r
    const domeHeightAtR = Math.sqrt(Math.max(25, maxSafeRadius * maxSafeRadius - r * r));
    const maxY = Math.min(isNearBand ? 28 : 82, 5 + domeHeightAtR * 0.86);
    const minY = isNearBand ? 1.4 : 18;
    const clampedMinY = Math.min(minY, Math.max(1.4, maxY - 2));
    const y = clampedMinY + rand() * Math.max(0.5, maxY - clampedMinY);

    seeds.push({
      x: Math.cos(theta) * r,
      y,
      z: Math.sin(theta) * r,
      phase: rand() * Math.PI * 2,
      speed: 0.28 + rand() * 0.64,
      scale: minScale + rand() * (maxScale - minScale),
      driftRadius: 0.65 + rand() * 1.15,
      paletteIdx: i,
    });
  }

  return seeds;
}

/**
 * Generates fine cytosolic ion/metabolite mote seeds:
 *  - Half follow/wrap around the player in a 3D box (so dense particles surround the camera
 *    both anywhere in the 10x Lobby AND throughout every Mission Labyrinth corridor).
 *  - Half fill the macro spherical cell interior for deep atmospheric parallax.
 */
export function generateMicroMoteSeeds(
  count: number,
  cellRadius: number,
  initialSeed = 27419
): MicroMoteSeed[] {
  const rand = createSeededRand(initialSeed);
  const maxSafeRadius = Math.max(20, cellRadius - 12);
  const seeds: MicroMoteSeed[] = [];

  for (let i = 0; i < count; i++) {
    const followsPlayer = i % 2 === 0;
    if (followsPlayer) {
      seeds.push({
        x: (rand() - 0.5) * LOCAL_MOTE_SPAN_XZ,
        y: (rand() - 0.5) * LOCAL_MOTE_SPAN_Y,
        z: (rand() - 0.5) * LOCAL_MOTE_SPAN_XZ,
        phase: rand() * Math.PI * 2,
        speed: 0.35 + rand() * 0.75,
        followsPlayer: true,
        paletteIdx: i,
      });
    } else {
      const r = 6 + Math.sqrt(rand()) * (maxSafeRadius - 6);
      const theta = rand() * Math.PI * 2;
      const domeHeightAtR = Math.sqrt(Math.max(25, maxSafeRadius * maxSafeRadius - r * r));
      const maxY = Math.min(92, 5 + domeHeightAtR * 0.9);
      const y = 1.2 + rand() * Math.max(2, maxY - 1.2);
      seeds.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        phase: rand() * Math.PI * 2,
        speed: 0.22 + rand() * 0.52,
        followsPlayer: false,
        paletteIdx: i,
      });
    }
  }

  return seeds;
}

/**
 * Wraps a periodic coordinate around `center` within `[center - span/2, center + span/2)`.
 */
export function wrapAroundCenter(rawCoord: number, center: number, span: number): number {
  const half = span * 0.5;
  const rel = rawCoord - center + half;
  const wrapped = ((rel % span) + span) % span;
  return center - half + wrapped;
}

/**
 * Computes animated world position for a micro-mote without heap allocation (writes into `out`).
 */
export function computeMicroMotePosition(
  seed: MicroMoteSeed,
  playerPos: Vec3,
  elapsedSec: number,
  motionScale: number,
  isMissionMode: boolean,
  out: Vec3
): void {
  const t = elapsedSec * motionScale;
  const wave = t * seed.speed + seed.phase;
  const driftX = Math.sin(wave) * 1.15 + t * 0.42 * (seed.followsPlayer ? 1 : 0.4);
  const driftY = Math.cos(wave * 1.15) * 0.72 + Math.sin(t * 0.25 + seed.phase) * 0.35;
  const driftZ = Math.cos(wave * 0.85) * 1.15;

  if (seed.followsPlayer) {
    out.x = wrapAroundCenter(seed.x + driftX, playerPos.x, LOCAL_MOTE_SPAN_XZ);
    const wrappedY = wrapAroundCenter(seed.y + driftY, playerPos.y + 3.5, LOCAL_MOTE_SPAN_Y);
    out.y = Math.max(0.8, wrappedY);
    out.z = wrapAroundCenter(seed.z + driftZ, playerPos.z, LOCAL_MOTE_SPAN_XZ);
  } else {
    out.x = seed.x + Math.sin(wave) * 1.4;
    out.y = seed.y + Math.cos(wave * 1.1) * 0.9;
    out.z = (isMissionMode ? seed.z - 40 : seed.z) + Math.cos(wave * 0.75) * 1.4;
  }
}

/**
 * Pure helper computing gentle UV offset for fluid-mosaic plasma membrane drift.
 */
export function computeMembraneUvDrift(
  elapsedSec: number,
  motionScale: number
): { u: number; v: number } {
  const t = elapsedSec * motionScale;
  return {
    u: (t * 0.0028) % 1,
    v: (Math.sin(t * 0.08) * 0.015 + t * 0.0009) % 1,
  };
}
