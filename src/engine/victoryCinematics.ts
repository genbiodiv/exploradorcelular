import type { MissionStageDef, MoleculeEntity, Vec3 } from '../types/game';

export type VictoryCelebrationPhase = 'recap' | 'cascade' | 'orbit';

/** Deliberate, unhurried duration (~30 seconds) with a full suspended 360° pan before the summary appears. */
export const VICTORY_CELEBRATION_DURATION_SEC = 30.0;
export const VICTORY_CELEBRATION_REDUCED_SEC = 14.0;

export interface VictoryCelebrationFrame {
  phase: VictoryCelebrationPhase;
  /** Overall normalized progress 0..1 */
  progress: number;
  /** True during the suspended post-finale 360° orbital pan before the summary modal opens */
  isHolding360: boolean;
  /** Index of the stage currently highlighted during recap or cascade wave */
  activeRecapStageIndex: number;
  /** 3D position of the luminous recap/cascade messenger orb */
  pulsePos: Vec3;
  /** Camera position in world space */
  cameraPos: Vec3;
  /** Camera look-at target in world space */
  cameraLookAt: Vec3;
  /** Hero avatar celebratory Y spin angle (radians) */
  avatarSpinY: number;
  /** Hero avatar celebratory hover lift above base position */
  avatarLiftY: number;
  /** Floating 3D mission relic vertical lift above avatar */
  relicLiftY: number;
  /** Floating 3D mission relic uniform scale (0..1.15) */
  relicScale: number;
  /** Whether the 360-degree Mario-64 style orbit has started (relic revealed) */
  relicVisible: boolean;
  /** Ordered 3D positions where mission complexes dock into a glowing schematic cascade */
  cascadePositions: Vec3[];
  /** Per-stage 0..1 docking interpolation from labyrinth position to 3D schematic cascade socket */
  cascadeDockProgress: number[];
  /** 0..1 overall illumination of the 3D directional conduits connecting the cascade */
  cascadeConnectorProgress: number;
  /** Active coupled stage index during the cascade signal wave (-1 before cascade) */
  cascadeSignalIndex: number;
}

const RECAP_END = 0.32;
const CASCADE_END = 0.68;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Computes elevated 3D schematic pathway cascade coordinates arranged in a sweeping amphitheater arc
 * hovering cleanly in front of and above the hero anchor.
 * Step 1 starts high on the left and cascades step-by-step across the 3D arc to the final step on the right.
 */
export function computeSchematicCascadePositions(
  stageCount: number,
  heroAnchor: Vec3,
  heroBaseYaw: number
): Vec3[] {
  const count = Math.max(1, stageCount);
  const positions: Vec3[] = [];

  // Forward and right unit vectors relative to hero facing
  const fwdX = -Math.sin(heroBaseYaw);
  const fwdZ = -Math.cos(heroBaseYaw);
  const rightX = Math.cos(heroBaseYaw);
  const rightZ = -Math.sin(heroBaseYaw);

  // Arc center sits slightly ahead of the hero so the cascade frames hero + relic dramatically
  const centerDist = count > 8 ? 5.6 : 4.8;
  const centerX = heroAnchor.x + fwdX * centerDist;
  const centerZ = heroAnchor.z + fwdZ * centerDist;

  const arcRadius = count > 8 ? 11.4 : count > 5 ? 8.8 : 6.6;
  const arcHalfSpan = count > 8 ? 1.18 : count > 5 ? 1.02 : 0.82; // radians

  for (let i = 0; i < count; i++) {
    const frac = count === 1 ? 0.5 : i / (count - 1); // 0..1
    const theta = lerp(-arcHalfSpan, arcHalfSpan, frac);
    // Curve wraps slightly toward the viewer at the ends while keeping every complex legible
    const localRight = Math.sin(theta) * arcRadius;
    const localForward = (Math.cos(theta) - 0.65) * (arcRadius * 0.52);

    // Sculpted biochemical cascade waterfall: gently steps downward with a graceful wave
    const cascadeStepY = lerp(5.8, 3.2, frac) + Math.sin(frac * Math.PI) * 0.85;

    positions.push({
      x: centerX + rightX * localRight + fwdX * localForward,
      y: heroAnchor.y + cascadeStepY,
      z: centerZ + rightZ * localRight + fwdZ * localForward,
    });
  }

  return positions;
}

/**
 * Pure kinematic solver for the 3-Act 3D Mission Victory Celebration:
 * - Act 1 (0.00 .. 0.34, 'recap'): Deliberate in-place 3D sweep visiting each completed complex along the pathway.
 * - Act 2 (0.34 .. 0.76, 'cascade'): Lifts & couples every completed complex into an elevated 3D Schematic Pathway
 *   Cascade connected by glowing directional conduits, then fires a visible reaction wave Step 1 -> ... -> Step N.
 * - Act 3 (0.76 .. 1.00, 'orbit'): Slow, triumphant 360° hero orbit showcasing the Cyto-Scout avatar, floating
 *   3D Molecular Relic, and the assembled glowing 3D cascade hovering behind them.
 */
export function computeVictoryCelebrationFrame(
  rawProgress: number,
  stages: MissionStageDef[],
  entities: MoleculeEntity[],
  heroAnchor: Vec3,
  heroBaseYaw: number
): VictoryCelebrationFrame {
  const progress = Math.max(0, Math.min(1, rawProgress));
  const stageCount = Math.max(1, stages.length);

  // Build ordered 3D waypoints from every stage target entity
  const waypoints: Vec3[] = stages.map((st) => {
    const ent = entities.find((e) => e.id === st.targetEntityId);
    if (ent) {
      return { x: ent.position.x, y: ent.position.y + 0.5, z: ent.position.z };
    }
    return { ...st.checkpointPosition };
  });

  if (waypoints.length === 0) {
    waypoints.push({ ...heroAnchor });
  }

  const cascadePositions = computeSchematicCascadePositions(stageCount, heroAnchor, heroBaseYaw);

  // Schematic showcase camera vantage (looks squarely at the full 3D cascade arc)
  const fwdX = -Math.sin(heroBaseYaw);
  const fwdZ = -Math.cos(heroBaseYaw);
  const rightX = Math.cos(heroBaseYaw);
  const rightZ = -Math.sin(heroBaseYaw);

  const cascadeCentroid: Vec3 = cascadePositions.reduce(
    (acc, p) => ({
      x: acc.x + p.x / cascadePositions.length,
      y: acc.y + p.y / cascadePositions.length,
      z: acc.z + p.z / cascadePositions.length,
    }),
    { x: 0, y: 0, z: 0 }
  );

  const showcaseBackDist = stageCount > 8 ? 16.2 : stageCount > 5 ? 12.8 : 10.6;
  const cascadeCamBase: Vec3 = {
    x: cascadeCentroid.x - fwdX * showcaseBackDist,
    y: cascadeCentroid.y + 3.4,
    z: cascadeCentroid.z - fwdZ * showcaseBackDist,
  };

  // ===== ACT 1: DELIBERATE IN-PLACE 3D PATHWAY RECAP =====
  if (progress < RECAP_END) {
    const recapT = progress / RECAP_END; // 0..1
    const segSpan = Math.max(1, waypoints.length - 1);
    const scaled = recapT * segSpan;
    const idxA = Math.min(waypoints.length - 1, Math.floor(scaled));
    const idxB = Math.min(waypoints.length - 1, idxA + 1);
    const localT = smoothstep(scaled - idxA);

    const wpA = waypoints[idxA];
    const wpB = waypoints[idxB];

    const arcLift = Math.sin(localT * Math.PI) * 1.45;
    const pulsePos: Vec3 = {
      x: lerp(wpA.x, wpB.x, localT),
      y: lerp(wpA.y, wpB.y, localT) + arcLift,
      z: lerp(wpA.z, wpB.z, localT),
    };

    const swayAngle = recapT * Math.PI * 0.75 - 0.35;
    const camOffsetX = Math.sin(swayAngle) * 7.2;
    const camOffsetZ = 6.6 + Math.cos(swayAngle) * 2.2;
    const camY = Math.max(4.6, pulsePos.y + 3.4);

    // Smooth camera pull-back near end of Act 1 toward the 3D Schematic Cascade showcase
    const tailBlend = smoothstep((recapT - 0.82) / 0.18);

    const cameraPos: Vec3 = {
      x: lerp(pulsePos.x + camOffsetX, cascadeCamBase.x, tailBlend),
      y: lerp(camY, cascadeCamBase.y, tailBlend),
      z: lerp(pulsePos.z + camOffsetZ, cascadeCamBase.z, tailBlend),
    };

    const cameraLookAt: Vec3 = {
      x: lerp(pulsePos.x, cascadeCentroid.x, tailBlend),
      y: lerp(pulsePos.y, cascadeCentroid.y, tailBlend),
      z: lerp(pulsePos.z, cascadeCentroid.z, tailBlend),
    };

    return {
      phase: 'recap',
      progress,
      isHolding360: false,
      activeRecapStageIndex: Math.min(stageCount - 1, Math.round(scaled)),
      pulsePos,
      cameraPos,
      cameraLookAt,
      avatarSpinY: heroBaseYaw,
      avatarLiftY: 0,
      relicLiftY: 1.5,
      relicScale: 0,
      relicVisible: false,
      cascadePositions,
      cascadeDockProgress: new Array(stageCount).fill(0),
      cascadeConnectorProgress: 0,
      cascadeSignalIndex: -1,
    };
  }

  // ===== ACT 2: 3D SCHEMATIC PATHWAY CASCADE COUPLING & SEQUENTIAL SIGNAL WAVE =====
  if (progress < CASCADE_END) {
    const cascadeT = (progress - RECAP_END) / (CASCADE_END - RECAP_END); // 0..1

    // Sub-act 2A (0..0.44): Staggered docking of each 3D complex into its schematic cascade socket
    // Sub-act 2B (0.44..1.0): Reaction energy wave flows sequentially through the coupled arrows Step 1 -> Step N
    const dockWindow = 0.44;
    const cascadeDockProgress: number[] = [];
    for (let i = 0; i < stageCount; i++) {
      const startFrac = stageCount > 1 ? (i / (stageCount - 1)) * 0.24 : 0;
      const localDock = smoothstep((cascadeT - startFrac) / (dockWindow - 0.18));
      cascadeDockProgress.push(localDock);
    }

    const waveT = Math.max(0, Math.min(1, (cascadeT - 0.36) / 0.6));
    const segSpan = Math.max(1, cascadePositions.length - 1);
    const waveScaled = waveT * segSpan;
    const idxA = Math.min(cascadePositions.length - 1, Math.floor(waveScaled));
    const idxB = Math.min(cascadePositions.length - 1, idxA + 1);
    const localWave = smoothstep(waveScaled - idxA);

    const cpA = cascadePositions[idxA];
    const cpB = cascadePositions[idxB];
    const pulsePos: Vec3 = {
      x: lerp(cpA.x, cpB.x, localWave),
      y: lerp(cpA.y, cpB.y, localWave) + Math.sin(localWave * Math.PI) * 0.55,
      z: lerp(cpA.z, cpB.z, localWave),
    };

    const cascadeConnectorProgress = smoothstep((cascadeT - 0.22) / 0.68);
    const activeCascadeStage =
      cascadeT < 0.36
        ? Math.min(stageCount - 1, Math.floor((cascadeT / 0.36) * stageCount))
        : Math.min(stageCount - 1, Math.round(waveScaled));

    // Gentle wide pan from left to right following the coupled 3D cascade, then blending into Act 3 orbit
    const panOffset = lerp(-3.6, 3.6, smoothstep(cascadeT));
    const tailToOrbit = smoothstep((cascadeT - 0.86) / 0.14);
    const orbitStartAngle = heroBaseYaw;
    const orbitRadius = 6.2;
    const orbitStartCam: Vec3 = {
      x: heroAnchor.x - Math.sin(orbitStartAngle) * orbitRadius,
      y: heroAnchor.y + 2.4,
      z: heroAnchor.z - Math.cos(orbitStartAngle) * orbitRadius,
    };

    const rawCam: Vec3 = {
      x: cascadeCamBase.x + rightX * panOffset,
      y: cascadeCamBase.y + Math.sin(cascadeT * Math.PI) * 0.9,
      z: cascadeCamBase.z + rightZ * panOffset,
    };

    const lookFocusX = lerp(cascadeCentroid.x, pulsePos.x, 0.32);
    const lookFocusY = lerp(cascadeCentroid.y, pulsePos.y, 0.25);
    const lookFocusZ = lerp(cascadeCentroid.z, pulsePos.z, 0.32);

    const cameraPos: Vec3 = {
      x: lerp(rawCam.x, orbitStartCam.x, tailToOrbit),
      y: lerp(rawCam.y, orbitStartCam.y, tailToOrbit),
      z: lerp(rawCam.z, orbitStartCam.z, tailToOrbit),
    };
    const cameraLookAt: Vec3 = {
      x: lerp(lookFocusX, heroAnchor.x, tailToOrbit),
      y: lerp(lookFocusY, heroAnchor.y + 1.2, tailToOrbit),
      z: lerp(lookFocusZ, heroAnchor.z, tailToOrbit),
    };

    return {
      phase: 'cascade',
      progress,
      isHolding360: false,
      activeRecapStageIndex: activeCascadeStage,
      pulsePos,
      cameraPos,
      cameraLookAt,
      avatarSpinY: heroBaseYaw,
      avatarLiftY: tailToOrbit * 0.45,
      relicLiftY: 1.5,
      relicScale: 0,
      relicVisible: false,
      cascadePositions,
      cascadeDockProgress,
      cascadeConnectorProgress,
      cascadeSignalIndex: activeCascadeStage,
    };
  }

  // ===== ACT 3: RELIC REVEAL + SUSPENDED FINALE WITH SLOW FULL 360° ORBITAL PAN =====
  const orbitT = (progress - CASCADE_END) / (1 - CASCADE_END); // 0..1 (~9.6s total)
  const revealFrac = 0.18;
  const isHolding360 = orbitT >= revealFrac;
  const panT = isHolding360 ? smoothstep((orbitT - revealFrac) / (1 - revealFrac)) : 0;

  // Hold briefly as the relic rises, then glide through a full, unhurried 360° pan around hero + relic + cascade
  const angle = heroBaseYaw + panT * Math.PI * 2;
  const orbitRadius = lerp(6.2, 7.1, Math.sin(panT * Math.PI));
  const orbitHeight = 2.4 + Math.sin(orbitT * Math.PI) * 1.35;

  const cameraPos: Vec3 = {
    x: heroAnchor.x - Math.sin(angle) * orbitRadius,
    y: heroAnchor.y + orbitHeight,
    z: heroAnchor.z - Math.cos(angle) * orbitRadius,
  };

  // Gentle suspended buoyancy hover after the initial celebratory rise
  const riseT = smoothstep(Math.min(1, orbitT / revealFrac));
  const hoverWave = Math.sin(orbitT * Math.PI * 4) * 0.16;
  const avatarLiftY = 0.45 + riseT * 0.55 + hoverWave;
  const avatarSpinY = heroBaseYaw + smoothstep(Math.min(1, orbitT / 0.45)) * Math.PI * 2;

  const relicPop = smoothstep(Math.min(1, orbitT / revealFrac));
  const relicScale = relicPop * (1 + Math.sin(orbitT * Math.PI * 5) * 0.05);
  const relicLiftY = 1.65 + avatarLiftY + Math.sin(orbitT * Math.PI * 4) * 0.12;

  const cameraLookAt: Vec3 = {
    x: heroAnchor.x,
    y: heroAnchor.y + 1.25 + avatarLiftY * 0.45,
    z: heroAnchor.z,
  };

  return {
    phase: 'orbit',
    progress,
    isHolding360,
    activeRecapStageIndex: Math.max(0, stageCount - 1),
    pulsePos: { x: heroAnchor.x, y: heroAnchor.y + relicLiftY, z: heroAnchor.z },
    cameraPos,
    cameraLookAt,
    avatarSpinY,
    avatarLiftY,
    relicLiftY,
    relicScale,
    relicVisible: true,
    cascadePositions,
    cascadeDockProgress: new Array(stageCount).fill(1),
    cascadeConnectorProgress: 1,
    cascadeSignalIndex: stageCount - 1,
  };
}
