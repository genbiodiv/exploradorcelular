import type { CellularDynamicsState } from '../types/game';

export function createInitialCellularState(missionCompleted = false): CellularDynamicsState {
  return {
    atp: 86,
    resources: 84,
    proteinAbundance: missionCompleted ? 78 : 42,
    foldingCapacity: 82,
    membraneIntegrity: 94,
    signalingActivity: missionCompleted ? 90 : 12,
    cellularStress: 14,
  };
}

export function clampMetric(val: number): number {
  return Math.max(0, Math.min(100, val));
}

/**
 * Advances simplified homeostatic cellular dynamics over dt seconds.
 * - Mitochondria steadily regenerate ATP slowly (faster if stress is low).
 * - Excess ER folding load raises cellular stress.
 * - High cellular stress gradually erodes membrane integrity and slows ATP output.
 */
export function tickCellularDynamics(
  state: CellularDynamicsState,
  dt: number,
  missionActive: boolean
): CellularDynamicsState {
  const clampedDt = Math.min(Math.max(dt, 0), 0.1);
  const stressFactor = state.cellularStress / 100;
  // During active missions, basal regeneration is intentionally modest so each pathway step
  // meaningfully depletes ATP, Materials, Folding Capacity, and Membrane reserves—inviting
  // the player onto the Outer Supply Circle whenever a limiting factor runs low.
  const atpRegenRate = (missionActive ? 0.22 : 2.2) * (1 - stressFactor * 0.5);
  const resourceRegenRate = missionActive ? 0.08 : 1.1;

  const foldingPressure = Math.max(0, 45 - state.foldingCapacity);
  const stressDelta =
    foldingPressure > 0
      ? foldingPressure * 0.045 * clampedDt
      : (missionActive ? -0.18 : -1.1) * clampedDt;

  const membraneDelta =
    state.cellularStress > 65
      ? -0.65 * clampedDt
      : (missionActive ? 0.05 : 0.35) * clampedDt;

  const foldingRecovery =
    state.cellularStress < 50
      ? (missionActive ? 0.12 : 0.75) * clampedDt
      : 0.04 * clampedDt;

  return {
    atp: clampMetric(state.atp + atpRegenRate * clampedDt),
    resources: clampMetric(state.resources + resourceRegenRate * clampedDt),
    proteinAbundance: clampMetric(state.proteinAbundance),
    foldingCapacity: clampMetric(state.foldingCapacity + foldingRecovery),
    membraneIntegrity: clampMetric(state.membraneIntegrity + membraneDelta),
    signalingActivity: clampMetric(state.signalingActivity),
    cellularStress: clampMetric(state.cellularStress + stressDelta),
  };
}

export function applyMolecularActionEffect(
  state: CellularDynamicsState,
  opts: {
    atpCost: number;
    resourceCost: number;
    foldingLoadDelta: number;
    atpReward?: number;
    resourceReward?: number;
    proteinDelta?: number;
    signalingDelta?: number;
    stressDelta?: number;
    membraneDelta?: number;
  }
): CellularDynamicsState {
  const nextFolding = clampMetric(state.foldingCapacity - opts.foldingLoadDelta);
  const overloadStress = opts.foldingLoadDelta > 0 && nextFolding < 30 ? 8 : 0;

  return {
    atp: clampMetric(state.atp - opts.atpCost + (opts.atpReward ?? 0)),
    resources: clampMetric(state.resources - opts.resourceCost + (opts.resourceReward ?? 0)),
    proteinAbundance: clampMetric(state.proteinAbundance + (opts.proteinDelta ?? 0)),
    foldingCapacity: nextFolding,
    membraneIntegrity: clampMetric(state.membraneIntegrity + (opts.membraneDelta ?? 0)),
    signalingActivity: clampMetric(state.signalingActivity + (opts.signalingDelta ?? 0)),
    cellularStress: clampMetric(state.cellularStress + (opts.stressDelta ?? 0) + overloadStress),
  };
}

export function applyAtpSynthaseBoost(state: CellularDynamicsState): CellularDynamicsState {
  return {
    ...state,
    atp: clampMetric(state.atp + 34),
    resources: clampMetric(state.resources + 18),
    cellularStress: clampMetric(state.cellularStress - 6),
  };
}

export function applyProteasomeClearance(state: CellularDynamicsState): CellularDynamicsState {
  return {
    ...state,
    atp: clampMetric(state.atp - 4),
    resources: clampMetric(state.resources + 16),
    foldingCapacity: clampMetric(state.foldingCapacity + 26),
    cellularStress: clampMetric(state.cellularStress - 22),
  };
}
