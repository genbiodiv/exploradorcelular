import type { MissionStageDef, MoleculeEntity, Vec3 } from '../types/game';

export type VictoryCelebrationPhase = 'recap' | 'orbit';

export interface VictoryCelebrationFrame {
  phase: VictoryCelebrationPhase;
  /** Overall normalized progress 0..1 */
  progress: number;
  /** Index of the stage currently highlighted during the 3D pathway recap */
  activeRecapStageIndex: number;
  /** 3D position of the luminous recap orb racing along completed stages */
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
}

const RECAP_SPLIT = 0.62;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Pure kinematic solver for the in-place 3D Mission Victory Celebration:
 * - Act 1 (0 .. 0.62): Sweeps a glowing molecular recap orb sequentially through every completed stage in 3D,
 *   framing the activated pathway so the player watches the whole biological cascade play back in place.
 * - Act 2 (0.62 .. 1.0): Performs a joyful Super Mario 64–style 360° hero orbit around the Cyto-Scout avatar
 *   as the newly earned 3D Molecular Relic materializes and spins triumphantly overhead.
 */
export function computeVictoryCelebrationFrame(
  rawProgress: number,
  stages: MissionStageDef[],
  entities: MoleculeEntity[],
  heroAnchor: Vec3,
  heroBaseYaw: number
): VictoryCelebrationFrame {
  const progress = Math.max(0, Math.min(1, rawProgress));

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

  const lastWp = waypoints[waypoints.length - 1];

  if (progress < RECAP_SPLIT) {
    const recapT = progress / RECAP_SPLIT; // 0..1 across all stages
    const segSpan = Math.max(1, waypoints.length - 1);
    const scaled = recapT * segSpan;
    const idxA = Math.min(waypoints.length - 1, Math.floor(scaled));
    const idxB = Math.min(waypoints.length - 1, idxA + 1);
    const localT = smoothstep(scaled - idxA);

    const wpA = waypoints[idxA];
    const wpB = waypoints[idxB];

    // Arching molecular pulse orb racing between consecutive stages
    const arcLift = Math.sin(localT * Math.PI) * 1.4;
    const pulsePos: Vec3 = {
      x: lerp(wpA.x, wpB.x, localT),
      y: lerp(wpA.y, wpB.y, localT) + arcLift,
      z: lerp(wpA.z, wpB.z, localT),
    };

    // Sweeping elevated diorama camera that glides alongside the recap pulse
    const swayAngle = recapT * Math.PI * 0.85 - 0.4;
    const camOffsetX = Math.sin(swayAngle) * 6.8;
    const camOffsetZ = 6.2 + Math.cos(swayAngle) * 2.2;
    const camY = Math.max(4.4, pulsePos.y + 3.2);

    // Near the end of Act 1, begin blending toward the hero anchor smoothly
    const tailBlend = smoothstep((recapT - 0.84) / 0.16);
    const orbitStartAngle = heroBaseYaw;
    const orbitRadius = 5.4;
    const orbitStartCam: Vec3 = {
      x: heroAnchor.x - Math.sin(orbitStartAngle) * orbitRadius,
      y: heroAnchor.y + 2.1,
      z: heroAnchor.z - Math.cos(orbitStartAngle) * orbitRadius,
    };

    const cameraPos: Vec3 = {
      x: lerp(pulsePos.x + camOffsetX, orbitStartCam.x, tailBlend),
      y: lerp(camY, orbitStartCam.y, tailBlend),
      z: lerp(pulsePos.z + camOffsetZ, orbitStartCam.z, tailBlend),
    };

    const cameraLookAt: Vec3 = {
      x: lerp(pulsePos.x, heroAnchor.x, tailBlend),
      y: lerp(pulsePos.y, heroAnchor.y + 0.9, tailBlend),
      z: lerp(pulsePos.z, heroAnchor.z, tailBlend),
    };

    return {
      phase: 'recap',
      progress,
      activeRecapStageIndex: Math.min(stages.length - 1, Math.round(scaled)),
      pulsePos,
      cameraPos,
      cameraLookAt,
      avatarSpinY: heroBaseYaw,
      avatarLiftY: tailBlend * 0.45,
      relicLiftY: 1.5,
      relicScale: 0,
      relicVisible: false,
    };
  }

  // ===== ACT 2: SUPER MARIO 64–STYLE FULL 360° HERO ORBIT + RELIC AWARD =====
  const orbitT = (progress - RECAP_SPLIT) / (1 - RECAP_SPLIT); // 0..1
  const easedOrbit = smoothstep(orbitT);

  // Full 360-degree (2 * Math.PI) cinematic orbit around the Cyto-Scout avatar!
  const angle = heroBaseYaw + easedOrbit * Math.PI * 2;
  const orbitRadius = lerp(5.4, 4.4, Math.sin(orbitT * Math.PI));
  const orbitHeight = 2.1 + Math.sin(orbitT * Math.PI) * 1.15;

  const cameraPos: Vec3 = {
    x: heroAnchor.x - Math.sin(angle) * orbitRadius,
    y: heroAnchor.y + orbitHeight,
    z: heroAnchor.z - Math.cos(angle) * orbitRadius,
  };

  // Joyful hero hover jump + celebratory 360° twirl before posing toward camera
  const jumpArc = Math.sin(Math.min(1, orbitT * 1.65) * Math.PI) * 0.85;
  const avatarLiftY = 0.45 + jumpArc;
  const avatarSpinY = heroBaseYaw + smoothstep(Math.min(1, orbitT * 1.35)) * Math.PI * 2;

  // Floating 3D Mission Relic pops out and levitates triumphantly above the avatar
  const relicPop = smoothstep(Math.min(1, orbitT * 2.6));
  const relicScale = relicPop * (1 + Math.sin(orbitT * Math.PI * 4) * 0.06);
  const relicLiftY = 1.65 + avatarLiftY + Math.sin(orbitT * Math.PI * 3) * 0.14;

  const cameraLookAt: Vec3 = {
    x: heroAnchor.x,
    y: heroAnchor.y + 0.95 + avatarLiftY * 0.45,
    z: heroAnchor.z,
  };

  return {
    phase: 'orbit',
    progress,
    activeRecapStageIndex: Math.max(0, stages.length - 1),
    pulsePos: { x: heroAnchor.x, y: heroAnchor.y + relicLiftY, z: heroAnchor.z },
    cameraPos,
    cameraLookAt,
    avatarSpinY,
    avatarLiftY,
    relicLiftY,
    relicScale,
    relicVisible: true,
  };
}
