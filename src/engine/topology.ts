import type { MissionBiome, Vec3 } from '../types/game';

/** Linear scaling factor (~3.16x -> ~10x playable area across the Lobby & Missions) */
export const TERRAIN_LINEAR_SCALE = 3.16;

export const LOBBY_CELL_RADIUS = 228;

export const LOBBY_SPAWN_POS: Vec3 = { x: 0, y: 4.8, z: 78 };

/**
 * Deterministic 3D sculpted cortical terrain elevation for the Living Cell Lobby.
 * Expands smoothly across the 10× cellular floor basin with undulating actin ridges,
 * a recessed nuclear canyon, and raised peripheral organelle terraces.
 */
export function getLobbyFloorHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const normR = Math.min(1, r / LOBBY_CELL_RADIUS);

  // Curved organic cortical basin: gently scooped in the center, rising smoothly toward the plasma membrane rim
  const bowlLift = Math.pow(normR, 1.8) * 7.8;

  // Soft depression cradling the central Nucleus vault at (0, -44)
  const distNucleus = Math.hypot(x, z + 44);
  const nuclearBasin = -1.65 * Math.exp(-(distNucleus * distNucleus) / 1800);

  // Sculpted organic undulating cytoskeletal ridges & valleys across the vast cytosol
  const organicWaves =
    Math.sin(x * 0.032 + z * 0.022) * 1.15 +
    Math.cos(x * 0.019 - z * 0.036) * 0.88 +
    Math.sin((x + z) * 0.052) * 0.36;

  // Gently sculpted terraces around major peripheral organelle hubs (scaled 3.16×)
  const erShelf = 1.1 * Math.exp(-((x - 80.6) ** 2 + (z + 42.7) ** 2) / 1600);
  const mitoRidge = 1.25 * Math.exp(-((x + 98.0) ** 2 + (z - 26.9) ** 2) / 1500);
  const golgiShelf = 1.05 * Math.exp(-((x - 69.5) ** 2 + (z - 105.9) ** 2) / 1600);
  const endosomeShelf = 0.95 * Math.exp(-((x + 79.0) ** 2 + (z - 109.0) ** 2) / 1500);

  return Math.max(
    -1.9,
    Math.min(8.6, bowlLift + nuclearBasin + organicWaves + erShelf + mitoRidge + golgiShelf + endosomeShelf)
  );
}

/**
 * Deterministic 3D sculpted membrane floor topology for Molecular Labyrinth missions.
 * Produces organic undulating cellular folds across wide curved and branching corridors
 * so every winding labyrinth feels carved inside living 3D organelle topography.
 */
export function getLabyrinthFloorHeight(
  x: number,
  z: number,
  biome: MissionBiome = 'gene_to_signal'
): number {
  // Subtle biome-varied harmonic phase so each organelle floor has distinct organic flow
  const phase =
    biome === 'mitochondria_cristae'
      ? 1.1
      : biome === 'proteostasis_vault'
        ? 2.2
        : biome === 'nucleus_chromatin'
          ? 0.5
          : biome === 'er_labyrinth'
            ? 1.7
            : biome === 'golgi_secretory'
              ? 2.8
              : biome === 'membrane_signaling'
                ? 3.4
                : biome === 'endosome_trafficking'
                  ? 4.1
                  : 0.0;

  // Broad undulating organelle folds + medium biological ripples so wide winding paths flow smoothly
  const macroFold =
    Math.sin(z * 0.075 + phase) * 0.64 +
    Math.cos(x * 0.092 - z * 0.052 + phase * 0.7) * 0.52;

  const microRipple =
    Math.sin(x * 0.21 + z * 0.13 - phase) * 0.34 +
    Math.cos((x - z) * 0.15 + phase * 1.3) * 0.22;

  // Subtle rim lift far from the corridor centerline
  const outerRim = Math.min(0.65, Math.max(0, Math.abs(x) - 34) * 0.025);

  return Math.max(-0.6, Math.min(2.2, macroFold + microRipple + outerRim + 0.45));
}

/** Micro horizontal deadzone (~1.4°) so dead-level gaze glides flat while any slight tilt swims effortlessly in 3D */
export const LOBBY_SWIM_PITCH_DEADZONE_RAD = 0.025;
export const MISSION_SWIM_PITCH_DEADZONE_RAD = 0.02;

/**
 * Computes fluid 3D swimming displacement vector from player look pitch/yaw and input axes.
 * Forward movement follows your 3D gaze angle effortlessly so looking slightly up or down
 * smoothly climbs or dives toward your reticle.
 */
export function computeSwimVelocityTarget(
  yaw: number,
  pitch: number,
  moveForward: number,
  moveStrafe: number,
  moveVertical: number,
  swimSpeed: number,
  verticalSpeed: number,
  levelPitchDeadzoneRad = 0
): Vec3 {
  const clampedPitch = Math.max(-1.22, Math.min(1.22, pitch));
  let effectivePitch = clampedPitch;
  if (levelPitchDeadzoneRad > 0) {
    const absP = Math.abs(clampedPitch);
    if (absP <= levelPitchDeadzoneRad) {
      effectivePitch = 0;
    } else {
      const sign = clampedPitch >= 0 ? 1 : -1;
      const excess = absP - levelPitchDeadzoneRad;
      // Smoothly blend back to true gaze pitch right outside the micro deadzone
      const ramp = Math.min(1, excess / Math.max(0.04, levelPitchDeadzoneRad * 1.5));
      effectivePitch = sign * (excess + levelPitchDeadzoneRad * ramp * 0.9);
    }
  }

  const cosP = Math.cos(effectivePitch);
  const sinP = Math.sin(effectivePitch);

  // Responsive 3D gaze vector (gentle 1.15x vertical assist makes angled climbing/diving feel effortless)
  const fwdX = -Math.sin(yaw) * cosP;
  const fwdY = Math.max(-1, Math.min(1, sinP * 1.15));
  const fwdZ = -Math.cos(yaw) * cosP;

  // Strafe remains level horizontally for intuitive control
  const rightX = Math.cos(yaw);
  const rightZ = -Math.sin(yaw);

  let vx = fwdX * moveForward + rightX * moveStrafe;
  let vy = fwdY * moveForward;
  let vz = fwdZ * moveForward + rightZ * moveStrafe;

  const mag = Math.hypot(vx, vy, vz);
  if (mag > 1) {
    vx /= mag;
    vy /= mag;
    vz /= mag;
  }

  return {
    x: vx * swimSpeed,
    y: vy * swimSpeed + moveVertical * verticalSpeed,
    z: vz * swimSpeed,
  };
}

export interface KeyboardControlAxes {
  moveForward: number;
  moveStrafe: number;
  moveVertical: number;
  rotateYaw: number;
  rotatePitch: number;
}

/**
 * Resolves desktop keyboard locomotion and rotation axes:
 * - Hold Shift + Direction keys (Arrows or WASD) -> rotate camera (Left/Right yaw, Up/Down pitch) without diving/drifting.
 * - Hold Space + Direction keys (Arrows or WASD) -> swim around fluidly in 3D along look direction.
 * - Plain Direction keys (WASD / Arrows) -> swim around smoothly.
 * - Standalone Space / C (or standalone Shift) -> vertical buoyancy rise / dive.
 */
export function resolveKeyboardSwimAndRotate(
  keys: ReadonlySet<string>
): KeyboardControlAxes {
  const dirForward =
    (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
    (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const dirRight =
    (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
    (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  const hasDir = dirForward !== 0 || dirRight !== 0;

  const shiftHeld = keys.has('ShiftLeft') || keys.has('ShiftRight');
  const spaceHeld = keys.has('Space');
  const crouchHeld = keys.has('KeyC');

  if (shiftHeld && hasDir) {
    return {
      moveForward: 0,
      moveStrafe: 0,
      moveVertical: 0,
      rotateYaw: -dirRight,
      rotatePitch: dirForward,
    };
  }

  if (hasDir) {
    const swimBoost = spaceHeld ? 1.15 : 1.0;
    return {
      moveForward: dirForward * swimBoost,
      moveStrafe: dirRight * swimBoost,
      moveVertical: crouchHeld ? -1 : 0,
      rotateYaw: 0,
      rotatePitch: 0,
    };
  }

  return {
    moveForward: 0,
    moveStrafe: 0,
    moveVertical: (spaceHeld ? 1 : 0) - (shiftHeld || crouchHeld ? 1 : 0),
    rotateYaw: 0,
    rotatePitch: 0,
  };
}

