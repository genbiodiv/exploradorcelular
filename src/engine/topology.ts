import type { MissionBiome, Vec3 } from '../types/game';

export const LOBBY_CELL_RADIUS = 72;

/**
 * Deterministic 3D sculpted cortical terrain elevation for the Living Cell Lobby.
 * Transforms the former flat disc into an organic curved cellular floor basin with
 * undulating actin ridges, a recessed nuclear canyon, and raised peripheral organelle shelves.
 */
export function getLobbyFloorHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const normR = Math.min(1, r / LOBBY_CELL_RADIUS);

  // Curved organic cortical basin: gently scooped in the center, rising smoothly toward the plasma membrane rim
  const bowlLift = Math.pow(normR, 1.8) * 5.6;

  // Soft depression cradling the central Nucleus vault at (0, -14)
  const distNucleus = Math.hypot(x, z + 14);
  const nuclearBasin = -1.45 * Math.exp(-(distNucleus * distNucleus) / 220);

  // Sculpted organic undulating cytoskeletal ridges & valleys across the spacious cytosol
  const organicWaves =
    Math.sin(x * 0.095 + z * 0.065) * 0.78 +
    Math.cos(x * 0.055 - z * 0.105) * 0.62 +
    Math.sin((x + z) * 0.145) * 0.28;

  // Gently sculpted terraces around major peripheral organelle hubs
  const erShelf = 0.9 * Math.exp(-((x - 25.5) ** 2 + (z + 13.5) ** 2) / 180);
  const mitoRidge = 1.0 * Math.exp(-((x + 31.0) ** 2 + (z - 8.5) ** 2) / 170);
  const golgiShelf = 0.85 * Math.exp(-((x - 22.0) ** 2 + (z - 33.5) ** 2) / 180);
  const endosomeShelf = 0.75 * Math.exp(-((x + 25.0) ** 2 + (z - 34.5) ** 2) / 170);

  return Math.max(
    -1.7,
    Math.min(6.2, bowlLift + nuclearBasin + organicWaves + erShelf + mitoRidge + golgiShelf + endosomeShelf)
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

/**
 * Computes fluid 3D swimming displacement vector from player look pitch/yaw and input axes.
 * Pressing W/S swims smoothly along the 3D gaze vector (dive when looking down, ascend when looking up),
 * while Space/Shift (or mobile Rise/Dive buttons) provide direct buoyancy thrust.
 */
export function computeSwimVelocityTarget(
  yaw: number,
  pitch: number,
  moveForward: number,
  moveStrafe: number,
  moveVertical: number,
  swimSpeed: number,
  verticalSpeed: number
): Vec3 {
  const clampedPitch = Math.max(-1.18, Math.min(1.18, pitch));
  const cosP = Math.cos(clampedPitch);
  const sinP = Math.sin(clampedPitch);

  // Forward direction follows 3D gaze so looking upward/downward lets you swim effortlessly through the cell volume
  const fwdX = -Math.sin(yaw) * cosP;
  const fwdY = sinP * 0.85;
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

