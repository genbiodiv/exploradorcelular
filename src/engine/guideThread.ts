import type { Vec3 } from '../types/game';

export type GuideThreadAlertReason = 'normal' | 'delayed' | 'lost';

export interface GuideThreadEvaluationInput {
  /** Seconds elapsed since the player last completed a stage or changed waypoint */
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
  isRedAlert: boolean;
  /** 0 = normal guide color, 1 = urgent glowing red alert */
  urgency: number;
  reason: GuideThreadAlertReason;
  distanceToTarget: number;
}

/** Seconds without advancing before the guide thread ("hilo conductor") shifts red to remind the player */
export const GUIDE_DELAY_THRESHOLD_SEC = 10;

/** Seconds of walking steadily away from the target before triggering lost-player red guide */
export const GUIDE_MOVING_AWAY_THRESHOLD_SEC = 3.2;

/** Distance off the main corridor centerline before triggering lost-player red guide */
export const GUIDE_OFF_PATH_THRESHOLD_M = 28;

/**
 * Pure evaluator determining when the 3D guide thread ("hilo conductor") should turn red
 * to gently guide a player who has lingered too long or wandered off-route.
 */
export function evaluateGuideThreadAlert(
  input: GuideThreadEvaluationInput
): GuideThreadAlertState {
  if (input.withinArrivalRadius) {
    return {
      isRedAlert: false,
      urgency: 0,
      reason: 'normal',
      distanceToTarget: input.distanceToTarget,
    };
  }

  const isOffPath = input.offPathDistance >= GUIDE_OFF_PATH_THRESHOLD_M;
  const isWalkingAway = input.movingAwaySec >= GUIDE_MOVING_AWAY_THRESHOLD_SEC;
  const isDelayed = input.timeSinceProgressSec >= GUIDE_DELAY_THRESHOLD_SEC;

  if (isOffPath || isWalkingAway) {
    const offUrgency = isOffPath
      ? Math.min(1, 0.55 + (input.offPathDistance - GUIDE_OFF_PATH_THRESHOLD_M) / 28)
      : 0;
    const awayUrgency = isWalkingAway
      ? Math.min(1, 0.6 + (input.movingAwaySec - GUIDE_MOVING_AWAY_THRESHOLD_SEC) / 5)
      : 0;
    return {
      isRedAlert: true,
      urgency: Math.max(offUrgency, awayUrgency),
      reason: 'lost',
      distanceToTarget: input.distanceToTarget,
    };
  }

  if (isDelayed) {
    const delayUrgency = Math.min(
      1,
      0.55 + (input.timeSinceProgressSec - GUIDE_DELAY_THRESHOLD_SEC) / 14
    );
    return {
      isRedAlert: true,
      urgency: delayUrgency,
      reason: 'delayed',
      distanceToTarget: input.distanceToTarget,
    };
  }

  return {
    isRedAlert: false,
    urgency: 0,
    reason: 'normal',
    distanceToTarget: input.distanceToTarget,
  };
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
