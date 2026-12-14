import type { Vec3 } from '../types/game';
import { PLAYABLE_MISSION_LIST } from '../data/missionRegistry';

export type VideoModePhase =
  | 'intro_card'
  | 'gliding_to_station'
  | 'inspecting_station'
  | 'admiring_result'
  | 'mission_victory'
  | 'cell_division_finale';

export interface VideoModeState {
  active: boolean;
  paused: boolean;
  missionIndex: number;
  phase: VideoModePhase;
  phaseElapsed: number;
  speedMultiplier: 1 | 1.5;
}

export const VIDEO_MODE_PLAYLIST: readonly string[] = PLAYABLE_MISSION_LIST.map((m) => m.id);

export const VIDEO_PHASE_TIMINGS = {
  introCardSec: 2.0,
  inspectHoldSec: 1.5,
  admireResultSec: 1.85,
  viewingStandOffMeters: 5.7,
  cruiseSpeedMetersPerSec: 11.5,
  arrivalThresholdMeters: 1.35,
} as const;

export function createInitialVideoModeState(active = false, missionIndex = 0): VideoModeState {
  const safeIdx = Math.max(0, Math.min(VIDEO_MODE_PLAYLIST.length - 1, missionIndex));
  return {
    active,
    paused: false,
    missionIndex: safeIdx,
    phase: 'intro_card',
    phaseElapsed: 0,
    speedMultiplier: 1,
  };
}

export function getVideoMissionId(index: number): string {
  const safe = Math.max(0, Math.min(VIDEO_MODE_PLAYLIST.length - 1, index));
  return VIDEO_MODE_PLAYLIST[safe];
}

export function getNextVideoMissionTarget(
  currentIndex: number,
  total: number = VIDEO_MODE_PLAYLIST.length
): number | 'cell_division' {
  if (currentIndex + 1 >= total) {
    return 'cell_division';
  }
  return currentIndex + 1;
}

export function getPrevVideoMissionIndex(
  currentIndex: number,
  total: number = VIDEO_MODE_PLAYLIST.length
): number {
  if (total <= 1) return 0;
  return (currentIndex - 1 + total) % total;
}

function wrapAngleDelta(delta: number): number {
  let d = delta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export interface VideoAutopilotResult {
  position: Vec3;
  yaw: number;
  pitch: number;
  distanceToVantage: number;
  arrived: boolean;
}

/**
 * Pure deterministic documentary autopilot steering:
 * Smoothly glides the camera to a clean viewing vantage (~5.7m in front of targetPos)
 * while continuously rotating yaw & pitch to frame the 3D molecular complex center-screen.
 */
export function computeVideoAutopilotPose(
  currentPos: Vec3,
  currentYaw: number,
  currentPitch: number,
  targetPos: Vec3,
  dt: number,
  speedMultiplier = 1,
  standOffMeters: number = VIDEO_PHASE_TIMINGS.viewingStandOffMeters
): VideoAutopilotResult {
  const safeDt = Math.max(0.001, Math.min(0.1, dt));

  // Compute comfortable vantage point slightly in front of and slightly above the target molecule
  let vx = currentPos.x - targetPos.x;
  let vz = currentPos.z - targetPos.z;
  let horizDist = Math.hypot(vx, vz);
  if (horizDist < 0.05) {
    // Fallback vantage directly behind target along +Z
    vx = 0;
    vz = 1;
    horizDist = 1;
  }
  const dirX = vx / horizDist;
  const dirZ = vz / horizDist;

  const vantage: Vec3 = {
    x: targetPos.x + dirX * standOffMeters,
    y: Math.max(2.35, targetPos.y + 0.55),
    z: targetPos.z + dirZ * standOffMeters,
  };

  const dx = vantage.x - currentPos.x;
  const dy = vantage.y - currentPos.y;
  const dz = vantage.z - currentPos.z;
  const distToVantage = Math.hypot(dx, dy, dz);

  // Smooth documentary cruising speed with gentle deceleration near the station
  const maxStep = VIDEO_PHASE_TIMINGS.cruiseSpeedMetersPerSec * speedMultiplier * safeDt;
  const easeFactor = Math.min(1, safeDt * 2.8 * speedMultiplier);
  let nextX = currentPos.x;
  let nextY = currentPos.y;
  let nextZ = currentPos.z;

  if (distToVantage > 0.01) {
    const stepLen = Math.min(distToVantage, Math.max(distToVantage * easeFactor, Math.min(maxStep, distToVantage)));
    const ratio = stepLen / distToVantage;
    nextX += dx * ratio;
    nextY += dy * ratio;
    nextZ += dz * ratio;
  }

  const nextPos: Vec3 = { x: nextX, y: nextY, z: nextZ };

  // Aim camera smoothly right at the molecular complex (matching Three.js camera yaw convention: forward = (-sin(yaw), 0, -cos(yaw)))
  const lookDx = targetPos.x - nextPos.x;
  const lookDy = targetPos.y + 0.15 - nextPos.y;
  const lookDz = targetPos.z - nextPos.z;
  const lookHoriz = Math.max(0.25, Math.hypot(lookDx, lookDz));

  const desiredYaw = Math.atan2(-lookDx, -lookDz);
  const desiredPitch = Math.max(-0.85, Math.min(0.85, Math.atan2(lookDy, lookHoriz)));

  const rotLerp = 1 - Math.exp(-5.2 * speedMultiplier * safeDt);
  const nextYaw = currentYaw + wrapAngleDelta(desiredYaw - currentYaw) * rotLerp;
  const nextPitch = currentPitch + (desiredPitch - currentPitch) * rotLerp;

  const remainingDist = Math.hypot(vantage.x - nextPos.x, vantage.y - nextPos.y, vantage.z - nextPos.z);
  const arrived = remainingDist <= VIDEO_PHASE_TIMINGS.arrivalThresholdMeters;

  return {
    position: nextPos,
    yaw: nextYaw,
    pitch: nextPitch,
    distanceToVantage: remainingDist,
    arrived,
  };
}
