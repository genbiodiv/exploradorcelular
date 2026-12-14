import type { Vec3, VisualAestheticMode } from '../types/game';

export type GuideThreadAlertReason = 'normal' | 'idle_green' | 'delayed' | 'lost';

export type GuideThreadColorStage = 'gray' | 'green' | 'red';

export interface GuideThreadEvaluationInput {
  /** Seconds spent stationary / without moving */
  idleSec?: number;
  /** Seconds elapsed since the player last completed a stage or changed waypoint (legacy fallback if idleSec omitted) */
  timeSinceProgressSec: number;
  /** Seconds spent continuously moving further away from the target */
  movingAwaySec: number;
  /** Current 3D horizontal distance from player to active target (next stage or waypoint organelle) */
  distanceToTarget: number;
  /** Perpendicular distance from the player to the nearest guide spine segment (0 in lobby) */
  offPathDistance: number;
  /** Whether the player is already close enough to interact with the target */
  withinArrivalRadius: boolean;
}

export interface GuideThreadAlertState {
  stage: GuideThreadColorStage;
  isGreenHint: boolean;
  isRedAlert: boolean;
  /** 0 = neutral gray, 0.5 = green idle hint, 1 = urgent glowing red alert */
  urgency: number;
  reason: GuideThreadAlertReason;
  distanceToTarget: number;
}

/** Seconds stationary without moving before the guide thread shifts from gray to green */
export const GUIDE_IDLE_GREEN_THRESHOLD_SEC = 15;

/** Seconds stationary without moving before the guide thread shifts from green to red */
export const GUIDE_IDLE_RED_THRESHOLD_SEC = 25;

/** Alias kept for compatibility with existing callers/tests */
export const GUIDE_DELAY_THRESHOLD_SEC = GUIDE_IDLE_RED_THRESHOLD_SEC;

/** Seconds of walking steadily away from the target before triggering lost-player red guide */
export const GUIDE_MOVING_AWAY_THRESHOLD_SEC = 3.2;

/** Distance off the main corridor centerline before triggering lost-player red guide */
export const GUIDE_OFF_PATH_THRESHOLD_M = 28;

/**
 * Pure evaluator determining the 3-stage color state of the 3D guide thread ("hilo conductor"):
 *  - 0..14.99s without moving: neutral gray ("hilo gris")
 *  - 15..24.99s without moving: helpful green ("hilo verde")
 *  - >=25s without moving (or wandering off-route / walking away): urgent red ("hilo rojo")
 */
export function evaluateGuideThreadAlert(
  input: GuideThreadEvaluationInput
): GuideThreadAlertState {
  if (input.withinArrivalRadius) {
    return {
      stage: 'gray',
      isGreenHint: false,
      isRedAlert: false,
      urgency: 0,
      reason: 'normal',
      distanceToTarget: input.distanceToTarget,
    };
  }

  const stationarySec = input.idleSec !== undefined ? input.idleSec : input.timeSinceProgressSec;
  const isOffPath = input.offPathDistance >= GUIDE_OFF_PATH_THRESHOLD_M;
  const isWalkingAway = input.movingAwaySec >= GUIDE_MOVING_AWAY_THRESHOLD_SEC;

  if (isOffPath || isWalkingAway) {
    const offUrgency = isOffPath
      ? Math.min(1, 0.65 + (input.offPathDistance - GUIDE_OFF_PATH_THRESHOLD_M) / 28)
      : 0;
    const awayUrgency = isWalkingAway
      ? Math.min(1, 0.7 + (input.movingAwaySec - GUIDE_MOVING_AWAY_THRESHOLD_SEC) / 5)
      : 0;
    return {
      stage: 'red',
      isGreenHint: false,
      isRedAlert: true,
      urgency: Math.max(offUrgency, awayUrgency),
      reason: 'lost',
      distanceToTarget: input.distanceToTarget,
    };
  }

  if (stationarySec >= GUIDE_IDLE_RED_THRESHOLD_SEC) {
    const redUrgency = Math.min(
      1,
      0.7 + (stationarySec - GUIDE_IDLE_RED_THRESHOLD_SEC) / 10
    );
    return {
      stage: 'red',
      isGreenHint: false,
      isRedAlert: true,
      urgency: redUrgency,
      reason: 'delayed',
      distanceToTarget: input.distanceToTarget,
    };
  }

  if (stationarySec >= GUIDE_IDLE_GREEN_THRESHOLD_SEC) {
    const greenProgress =
      (stationarySec - GUIDE_IDLE_GREEN_THRESHOLD_SEC) /
      (GUIDE_IDLE_RED_THRESHOLD_SEC - GUIDE_IDLE_GREEN_THRESHOLD_SEC);
    return {
      stage: 'green',
      isGreenHint: true,
      isRedAlert: false,
      urgency: 0.35 + Math.min(0.3, greenProgress * 0.3),
      reason: 'idle_green',
      distanceToTarget: input.distanceToTarget,
    };
  }

  return {
    stage: 'gray',
    isGreenHint: false,
    isRedAlert: false,
    urgency: 0,
    reason: 'normal',
    distanceToTarget: input.distanceToTarget,
  };
}

/**
 * Returns crisp aesthetic-calibrated hex colors for each guide thread stage:
 * gray (default idle < 15s) -> green (15s..25s idle) -> red (>= 25s idle or lost).
 */
export function computeGuideThreadHex(
  stage: GuideThreadColorStage,
  aesthetic: VisualAestheticMode
): { mainHex: number; emissiveHex: number } {
  if (stage === 'red') {
    return {
      mainHex: aesthetic === 'ink_paper' ? 0xdc2626 : 0xef4444,
      emissiveHex: 0xb91c1c,
    };
  }
  if (stage === 'green') {
    return {
      mainHex: aesthetic === 'ink_paper' ? 0x15803d : 0x22c55e,
      emissiveHex: 0x15803d,
    };
  }
  // Neutral gray ("hilo gris")
  if (aesthetic === 'ink_paper') {
    return { mainHex: 0x6b7280, emissiveHex: 0x4b5563 };
  }
  if (aesthetic === 'cosmic_space') {
    return { mainHex: 0x94a3b8, emissiveHex: 0x475569 };
  }
  return { mainHex: 0x8b99a8, emissiveHex: 0x475569 };
}

/**
 * Computes minimum horizontal distance from point (px, pz) to a polyline of 3D spine waypoints.
 */
export function computeDistanceToSpine(px: number, pz: number, spinePoints: Vec3[]): number {
  if (spinePoints.length === 0) return 0;
  if (spinePoints.length === 1) {
    return Math.hypot(px - spinePoints[0].x, pz - spinePoints[0].z);
  }
  let bestSq = Infinity;
  for (let i = 0; i < spinePoints.length - 1; i++) {
    const ax = spinePoints[i].x;
    const az = spinePoints[i].z;
    const bx = spinePoints[i + 1].x;
    const bz = spinePoints[i + 1].z;
    const abx = bx - ax;
    const abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    const t = lenSq > 0.0001 ? Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq)) : 0;
    const cx = ax + abx * t;
    const cz = az + abz * t;
    const dSq = (px - cx) * (px - cx) + (pz - cz) * (pz - cz);
    if (dSq < bestSq) bestSq = dSq;
  }
  return Math.sqrt(bestSq);
}
