import type { MissionBiome, Vec3 } from '../types/game';

/**
 * Deterministic 3D sculpted cortical terrain elevation for the Living Cell Lobby.
 * Transforms the former flat disc into an organic curved cellular floor basin with
 * undulating actin ridges, a recessed nuclear canyon, and raised peripheral organelle shelves.
 */
export function getLobbyFloorHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const normR = Math.min(1, r / 46);

  // Curved organic cortical basin: gently scooped in the center, rising smoothly toward the plasma membrane rim
  const bowlLift = Math.pow(normR, 2.15) * 4.4;

  // Soft depression cradling the central Nucleus vault at (0, -8)
  const distNucleus = Math.hypot(x, z + 8);
  const nuclearBasin = -1.25 * Math.exp(-(distNucleus * distNucleus) / 115);

  // Sculpted organic undulating cytoskeletal ridges & valleys
  const organicWaves =
    Math.sin(x * 0.14 + z * 0.09) * 0.72 +
    Math.cos(x * 0.08 - z * 0.15) * 0.58 +
    Math.sin((x + z) * 0.22) * 0.26;

  // Gently sculpted terraces around major peripheral organelle hubs
  const erShelf = 0.85 * Math.exp(-((x - 14) ** 2 + (z + 7) ** 2) / 95);
  const mitoRidge = 0.95 * Math.exp(-((x + 16) ** 2 + (z - 4.5) ** 2) / 85);
  const golgiShelf = 0.75 * Math.exp(-((x - 11.5) ** 2 + (z - 16.5) ** 2) / 90);

  return Math.max(-1.6, Math.min(5.2, bowlLift + nuclearBasin + organicWaves + erShelf + mitoRidge + golgiShelf));
}

/**
 * Deterministic 3D sculpted membrane floor topology for Molecular Labyrinth missions.
 * Keeps the central molecular corridor gently undulating while raising organic side ridges
 * so every labyrinth feels carved inside living 3D cellular folds rather than a flat slab.
 */
export function getLabyrinthFloorHeight(
  x: number,
  z: number,
  biome: MissionBiome = 'gene_to_signal'
): number {
  const lateralAbs = Math.abs(x);
  // Gently raised flanking membrane walls outside the core swim channel
  const sideBank = Math.max(0, lateralAbs - 5.8) * 0.22;
  const sideBankClamped = Math.min(1.65, sideBank * sideBank * 0.45 + sideBank * 0.55);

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
              : 0.0;

  const longitudinalWave =
    Math.sin(z * 0.12 + phase) * 0.34 +
    Math.cos(x * 0.26 + z * 0.08 - phase) * 0.2;

  return Math.max(-0.55, Math.min(2.1, longitudinalWave + sideBankClamped));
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

