import type { MissionBiome, MissionStageDef, MoleculeEntity, Vec3 } from '../types/game';
import {
  makePolylineZone,
  makeRingZone,
  type CorridorZone,
  type OuterRingSpec,
} from './collision';
import { getLabyrinthFloorHeight } from './topology';

export type MissionPathArchetype =
  | 'grand_odyssey'
  | 'serpentine_s'
  | 'crescent_arc'
  | 'switchback_terrace'
  | 'forked_canyon'
  | 'helical_slalom';

export interface MissionPathBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  centerX: number;
  centerZ: number;
  width: number;
  depth: number;
}

export interface MissionPathProfile {
  archetype: MissionPathArchetype;
  /** Spawn point followed by every sequential stage target position in 3D */
  spinePoints: Vec3[];
  /** Optional scenic alternate fork branch points for forked_canyon / crescent_arc missions */
  forkPoints: Vec3[];
  /** Optional central landmark monolith placed inside an arc or split plaza */
  sanctuaryCenter: Vec3 | null;
  /** Enlarged 360° Outer Supply Circle framing the winding mission path */
  outerRing: OuterRingSpec;
  /** Exact bridge segments connecting central bends out to the Outer Supply Circle */
  bridgePaths: Array<[Vec3, Vec3]>;
  /** Bounding box covering both the winding path and the Outer Supply Circle */
  bounds: MissionPathBounds;
  spawnPosition: Vec3;
  spawnYaw: number;
}

export interface BuiltMissionSpatialLayout {
  stages: MissionStageDef[];
  zones: CorridorZone[];
  pathProfile: MissionPathProfile;
  applyToEntities: (baseEntities: MoleculeEntity[]) => MoleculeEntity[];
}

interface MissionArchetypeConfig {
  archetype: MissionPathArchetype;
  handedness: 1 | -1;
  /** Base horizontal distance between consecutive stage centers (~17–21m) */
  stageSpacing: number;
  /** Lateral sweep amplitude across X */
  lateralScale: number;
  /** Elevation profile amplitude */
  elevationScale: number;
}

const MISSION_PATH_CONFIGS: Record<string, MissionArchetypeConfig> = {
  'from-gene-to-signal': {
    archetype: 'grand_odyssey',
    handedness: 1,
    stageSpacing: 19.5,
    lateralScale: 1.0,
    elevationScale: 1.0,
  },
  'the-silent-gene': {
    archetype: 'serpentine_s',
    handedness: 1,
    stageSpacing: 19.0,
    lateralScale: 1.0,
    elevationScale: 1.0,
  },
  'the-unfinished-message': {
    archetype: 'crescent_arc',
    handedness: 1,
    stageSpacing: 18.5,
    lateralScale: 1.0,
    elevationScale: 1.0,
  },
  'build-the-machine': {
    archetype: 'helical_slalom',
    handedness: 1,
    stageSpacing: 18.5,
    lateralScale: 1.0,
    elevationScale: 1.0,
  },
  'the-protein-that-got-lost': {
    archetype: 'switchback_terrace',
    handedness: 1,
    stageSpacing: 18.5,
    lateralScale: 1.0,
    elevationScale: 1.0,
  },
  'folding-under-pressure': {
    archetype: 'serpentine_s',
    handedness: -1,
    stageSpacing: 19.0,
    lateralScale: 1.12,
    elevationScale: 1.15,
  },
  'package-outside-world': {
    archetype: 'crescent_arc',
    handedness: -1,
    stageSpacing: 19.0,
    lateralScale: 1.05,
    elevationScale: 1.08,
  },
  'the-message-from-outside': {
    archetype: 'forked_canyon',
    handedness: 1,
    stageSpacing: 19.0,
    lateralScale: 1.0,
    elevationScale: 1.0,
  },
  'the-disappearing-receptor': {
    archetype: 'helical_slalom',
    handedness: -1,
    stageSpacing: 18.5,
    lateralScale: 1.15,
    elevationScale: 1.1,
  },
  'take-out-the-garbage': {
    archetype: 'forked_canyon',
    handedness: -1,
    stageSpacing: 19.5,
    lateralScale: 1.08,
    elevationScale: 1.12,
  },
  'energy-crisis': {
    archetype: 'switchback_terrace',
    handedness: -1,
    stageSpacing: 19.5,
    lateralScale: 1.06,
    elevationScale: 1.2,
  },
  'the-broken-membrane': {
    archetype: 'helical_slalom',
    handedness: 1,
    stageSpacing: 19.0,
    lateralScale: 1.22,
    elevationScale: 0.95,
  },
  'should-we-divide': {
    archetype: 'serpentine_s',
    handedness: 1,
    stageSpacing: 18.8,
    lateralScale: 1.18,
    elevationScale: 1.18,
  },
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Generates spacious, non-collinear 3D stage coordinates (minimum ~16–22m between sequential stages)
 * tailored to each mission's distinct biological path archetype.
 */
function generateStageWaypoints(
  stageCount: number,
  cfg: MissionArchetypeConfig,
  biome: MissionBiome
): {
  waypoints: Vec3[];
  forkPoints: Vec3[];
  sanctuaryCenter: Vec3 | null;
} {
  const h = cfg.handedness;
  const lat = cfg.lateralScale;
  const elev = cfg.elevationScale;
  const waypoints: Vec3[] = [];
  let forkPoints: Vec3[] = [];
  let sanctuaryCenter: Vec3 | null = null;

  const liftAboveFloor = (x: number, z: number, targetY: number): number => {
    const fl = getLabyrinthFloorHeight(x, z, biome);
    return round2(Math.max(fl + 2.05, Math.min(8.6, targetY)));
  };

  if (cfg.archetype === 'grand_odyssey' && stageCount === 13) {
    // 13-stage sweeping odyssey: Nucleus -> S-bend Cytosol -> Rising ER Ridge ->
    // Sweeping Golgi Crescent -> Elevated Plasma Membrane Frontier -> Return Loop to Nuclear Feedback Vault
    const raw: Array<[number, number, number]> = [
      [0, 2.8, 0],
      [8, 3.3, -18],
      [27, 4.2, -29],
      [17, 4.9, -49],
      [-4, 3.7, -64],
      [-24, 4.2, -78],
      [-30, 5.4, -98],
      [-14, 6.2, -116],
      [10, 5.8, -128],
      [28, 4.8, -142],
      [18, 6.0, -162],
      [-6, 6.6, -172],
      [-26, 5.4, -158],
    ];
    for (const [rx, ry, rz] of raw) {
      const x = round2(rx * h * lat);
      const z = round2(rz);
      waypoints.push({ x, y: liftAboveFloor(x, z, ry * elev), z });
    }
    sanctuaryCenter = { x: round2(-2 * h), y: 4.5, z: -96 };
  } else if (cfg.archetype === 'serpentine_s') {
    // Organic double-S river with gentle cresting ridges & valleys
    for (let i = 0; i < stageCount; i++) {
      const u = stageCount > 1 ? i / (stageCount - 1) : 0;
      const x = round2(Math.sin(u * Math.PI * 1.95) * 23 * h * lat);
      const z = round2(-i * cfg.stageSpacing);
      const y = liftAboveFloor(x, z, 2.7 + (Math.sin(u * Math.PI * 2.2) * 1.45 + 1.45) * elev);
      waypoints.push({ x, y, z });
    }
  } else if (cfg.archetype === 'crescent_arc') {
    // Sweeping grand horseshoe / C-arc curving boldly around a central organelle sanctuary
    const arcRadiusX = 33 * lat;
    const arcRadiusZ = Math.max(46, (stageCount - 1) * 10.6);
    const centerZ = -arcRadiusZ;
    for (let i = 0; i < stageCount; i++) {
      const u = stageCount > 1 ? i / (stageCount - 1) : 0;
      // Angle sweeps from +PI/2 (front start at x=0, z=0) around the side to -PI/2 (far end)
      const theta = Math.PI * 0.5 - u * Math.PI * 1.04;
      const x = round2(Math.cos(theta) * arcRadiusX * h);
      const z = round2(centerZ + Math.sin(theta) * arcRadiusZ);
      const y = liftAboveFloor(x, z, 2.6 + Math.sin(u * Math.PI) * 3.4 * elev);
      waypoints.push({ x, y, z });
    }
    sanctuaryCenter = { x: round2(6 * h), y: 4.2, z: round2(centerZ) };
  } else if (cfg.archetype === 'switchback_terrace') {
    // Bold terraced hairpin zig-zag ascending shelf-by-shelf to an elevated summit
    for (let i = 0; i < stageCount; i++) {
      const u = stageCount > 1 ? i / (stageCount - 1) : 0;
      const side = i === 0 ? 0 : i % 2 === 1 ? 1 : -1;
      const sweep = i === stageCount - 1 ? 0.45 : 1.0;
      const x = round2(side * 20.5 * sweep * h * lat);
      const z = round2(-i * (cfg.stageSpacing * 0.88));
      const terraceY = 2.55 + u * 4.2 * elev;
      waypoints.push({ x, y: liftAboveFloor(x, z, terraceY), z });
    }
  } else if (cfg.archetype === 'forked_canyon') {
    // Splits wide around a central organelle monolith, then sweeps across an elevated causeway
    const totalDepth = (stageCount - 1) * cfg.stageSpacing * 0.94;
    for (let i = 0; i < stageCount; i++) {
      const u = stageCount > 1 ? i / (stageCount - 1) : 0;
      // Sweeps wide on the primary side in the first half, crosses to the opposite flank in the second half
      const curveX =
        i === 0
          ? 0
          : u < 0.52
            ? -Math.sin((u / 0.52) * Math.PI * 0.85) * 24 * h * lat
            : Math.sin(((u - 0.46) / 0.54) * Math.PI * 0.92) * 24 * h * lat;
      const x = round2(curveX);
      const z = round2(-u * totalDepth);
      const y = liftAboveFloor(x, z, 2.7 + Math.sin(u * Math.PI * 1.5) * 2.1 * elev + u * 1.3);
      waypoints.push({ x, y, z });
    }
    // Scenic alternate mirror canyon branch flanking the opposite side of the central sanctuary
    const midIdx = Math.floor(stageCount * 0.5);
    const startPt = waypoints[0];
    const endPt = waypoints[Math.min(stageCount - 1, midIdx + 1)];
    const midZ = (startPt.z + endPt.z) * 0.5;
    forkPoints = [
      { ...startPt },
      { x: round2(22 * h * lat), y: liftAboveFloor(22 * h * lat, midZ + 12, 3.8), z: round2(midZ + 12) },
      { x: round2(24 * h * lat), y: liftAboveFloor(24 * h * lat, midZ - 12, 4.4), z: round2(midZ - 12) },
      { ...endPt },
    ];
    sanctuaryCenter = { x: round2(2 * h), y: 4.0, z: round2(midZ) };
  } else {
    // helical_slalom: alternating banked curves with lively undulating crests
    for (let i = 0; i < stageCount; i++) {
      const u = stageCount > 1 ? i / (stageCount - 1) : 0;
      const x =
        i === 0
          ? 0
          : round2(Math.sin(i * 1.55) * 21.5 * h * lat);
      const z = round2(-i * (cfg.stageSpacing * 0.92));
      const y = liftAboveFloor(x, z, 2.75 + (Math.cos(i * 1.25) * 1.35 + 1.5) * elev + u * 1.1);
      waypoints.push({ x, y, z });
    }
  }

  return { waypoints, forkPoints, sanctuaryCenter };
}

/**
 * Computes an oriented checkpoint 6.8m behind `target` along the incoming curve tangent
 * so respawns and mission spawns always look straight down the curved avenue toward the target.
 */
function computeOrientedCheckpoint(
  prevPt: Vec3,
  targetPt: Vec3,
  biome: MissionBiome,
  standOff = 6.8
): { pos: Vec3; yaw: number } {
  let dx = targetPt.x - prevPt.x;
  let dz = targetPt.z - prevPt.z;
  const len = Math.hypot(dx, dz);
  if (len < 0.001) {
    dx = 0;
    dz = -1;
  } else {
    dx /= len;
    dz /= len;
  }
  const cx = round2(targetPt.x - dx * standOff);
  const cz = round2(targetPt.z - dz * standOff);
  const fl = getLabyrinthFloorHeight(cx, cz, biome);
  const cy = round2(Math.max(fl + 1.75, Math.min(8.2, targetPt.y - 0.15)));
  const yaw = Math.atan2(-(targetPt.x - cx), -(targetPt.z - cz));
  return { pos: { x: cx, y: cy, z: cz }, yaw };
}

/**
 * Builds the complete spacious, curved, multi-elevation spatial layout for any playable mission:
 * - Remaps all stages & checkpoints onto the mission's distinct winding 3D path
 * - Generates navigable polyline corridors, scenic branches, radial access bridges, and an enlarged Outer Supply Circle
 * - Returns an entity mapper that positions stage targets along the path and ambient nodes in clean roadside alcoves
 */
export function buildMissionSpatialLayout(
  missionId: string,
  biome: MissionBiome,
  rawStages: MissionStageDef[]
): BuiltMissionSpatialLayout {
  const cfg =
    MISSION_PATH_CONFIGS[missionId] ?? {
      archetype: 'serpentine_s',
      handedness: 1,
      stageSpacing: 19.0,
      lateralScale: 1.0,
      elevationScale: 1.0,
    };

  const { waypoints, forkPoints, sanctuaryCenter } = generateStageWaypoints(
    rawStages.length,
    cfg,
    biome
  );

  // Spawn sits 12.5m behind Stage 1 along the initial forward axis
  const firstPt = waypoints[0];
  const secondPt = waypoints[1] ?? { x: firstPt.x, y: firstPt.y, z: firstPt.z - 18 };
  const initDirX = secondPt.x - firstPt.x;
  const initDirZ = secondPt.z - firstPt.z;
  const initLen = Math.hypot(initDirX, initDirZ) || 1;
  const spawnX = round2(firstPt.x - (initDirX / initLen) * 11.5);
  const spawnZ = round2(firstPt.z - (initDirZ / initLen) * 11.5);
  const spawnY = round2(
    Math.max(getLabyrinthFloorHeight(spawnX, spawnZ, biome) + 1.85, firstPt.y - 0.1)
  );
  const spawnPosition: Vec3 = { x: spawnX, y: spawnY, z: spawnZ };
  const spawnYaw = Math.atan2(-(firstPt.x - spawnX), -(firstPt.z - spawnZ));

  const spinePoints: Vec3[] = [spawnPosition, ...waypoints];

  // Map stages with oriented checkpoints
  const stages: MissionStageDef[] = rawStages.map((st, idx) => {
    const prevPt = idx === 0 ? spawnPosition : waypoints[idx - 1];
    const targetPt = waypoints[idx];
    const cp =
      idx === 0
        ? { pos: { ...spawnPosition }, yaw: spawnYaw }
        : computeOrientedCheckpoint(prevPt, targetPt, biome, 7.0);
    return {
      ...st,
      checkpointPosition: cp.pos,
      checkpointYaw: cp.yaw,
    };
  });

  // Compute bounding box of the entire winding spine + fork branch
  const allCorePts = [...spinePoints, ...forkPoints];
  let coreMinX = Infinity;
  let coreMaxX = -Infinity;
  let coreMinZ = Infinity;
  let coreMaxZ = -Infinity;
  for (const p of allCorePts) {
    if (p.x < coreMinX) coreMinX = p.x;
    if (p.x > coreMaxX) coreMaxX = p.x;
    if (p.z < coreMinZ) coreMinZ = p.z;
    if (p.z > coreMaxZ) coreMaxZ = p.z;
  }

  const coreCx = round2((coreMinX + coreMaxX) * 0.5);
  const coreCz = round2((coreMinZ + coreMaxZ) * 0.5);
  const halfSpanX = Math.max(18, (coreMaxX - coreMinX) * 0.5);
  const halfSpanZ = Math.max(36, (coreMaxZ - coreMinZ) * 0.5);

  // Enlarged 360° Outer Supply Circle framing the entire winding corridor with generous breathing room
  const outerRing: OuterRingSpec = {
    cx: coreCx,
    cz: coreCz,
    rx: round2(halfSpanX + 26),
    rz: round2(halfSpanZ + 24),
    halfWidth: 7.2,
  };

  // Radial access bridges connecting 3–4 distributed spine waypoints directly to East & West ring arcs
  const bridgeCount = rawStages.length >= 10 ? 4 : 3;
  const bridgePaths: Array<[Vec3, Vec3]> = [];
  const zones: CorridorZone[] = [];

  // Primary winding corridor polyline (generous 12.5m half-width so swimming around bends feels open & fluid)
  zones.push(makePolylineZone(spinePoints, 12.5));

  // Optional scenic alternate branch polyline
  if (forkPoints.length >= 2) {
    zones.push(makePolylineZone(forkPoints, 10.5));
  }

  for (let b = 0; b < bridgeCount; b++) {
    const frac = (b + 1) / (bridgeCount + 1);
    const wpIdx = Math.max(
      1,
      Math.min(waypoints.length - 1, Math.round(frac * (waypoints.length - 1)))
    );
    const anchor = waypoints[wpIdx];
    const normDz = Math.max(-0.88, Math.min(0.88, (anchor.z - outerRing.cz) / outerRing.rz));
    const ringHalfX = outerRing.rx * Math.sqrt(Math.max(0.12, 1 - normDz * normDz));

    const eastTarget: Vec3 = {
      x: round2(outerRing.cx + ringHalfX),
      y: round2(getLabyrinthFloorHeight(outerRing.cx + ringHalfX, anchor.z, biome) + 0.35),
      z: anchor.z,
    };
    const westTarget: Vec3 = {
      x: round2(outerRing.cx - ringHalfX),
      y: round2(getLabyrinthFloorHeight(outerRing.cx - ringHalfX, anchor.z, biome) + 0.35),
      z: anchor.z,
    };

    bridgePaths.push([anchor, eastTarget]);
    bridgePaths.push([anchor, westTarget]);
    zones.push(makePolylineZone([anchor, eastTarget], 7.4));
    zones.push(makePolylineZone([anchor, westTarget], 7.4));
  }

  // Continuous 360° Outer Supply Circle zone
  zones.push(makeRingZone(outerRing));

  const ringMargin = outerRing.halfWidth + 16;
  const minX = round2(outerRing.cx - outerRing.rx - ringMargin);
  const maxX = round2(outerRing.cx + outerRing.rx + ringMargin);
  const minZ = round2(outerRing.cz - outerRing.rz - ringMargin);
  const maxZ = round2(outerRing.cz + outerRing.rz + ringMargin);

  const bounds: MissionPathBounds = {
    minX,
    maxX,
    minZ,
    maxZ,
    centerX: round2((minX + maxX) * 0.5),
    centerZ: round2((minZ + maxZ) * 0.5),
    width: round2(maxX - minX),
    depth: round2(maxZ - minZ),
  };

  const pathProfile: MissionPathProfile = {
    archetype: cfg.archetype,
    spinePoints,
    forkPoints,
    sanctuaryCenter,
    outerRing,
    bridgePaths,
    bounds,
    spawnPosition,
    spawnYaw,
  };

  // Lookup map from targetEntityId -> stage index
  const targetStageByEntityId = new Map<string, number>();
  stages.forEach((st) => targetStageByEntityId.set(st.targetEntityId, st.index));

  const applyToEntities = (baseEntities: MoleculeEntity[]): MoleculeEntity[] => {
    let ambientCounter = 0;
    return baseEntities.map((ent) => {
      // Main stage entity -> place directly on its spacious 3D winding waypoint
      const stageIdx = targetStageByEntityId.get(ent.id);
      if (stageIdx !== undefined && waypoints[stageIdx]) {
        return {
          ...ent,
          position: { ...waypoints[stageIdx] },
        };
      }

      // Ambient ATP / misfolded cleanup entities (stageIndex === -1) -> place in clean roadside alcoves
      if (ent.stageIndex === -1) {
        const segIdx = Math.min(
          waypoints.length - 2,
          Math.max(0, Math.floor(((ambientCounter + 0.5) / 4) * Math.max(1, waypoints.length - 1)))
        );
        const a = waypoints[segIdx] ?? spawnPosition;
        const b = waypoints[segIdx + 1] ?? a;
        const midX = (a.x + b.x) * 0.5;
        const midY = (a.y + b.y) * 0.5;
        const midZ = (a.z + b.z) * 0.5;
        let tx = b.x - a.x;
        let tz = b.z - a.z;
        const tLen = Math.hypot(tx, tz) || 1;
        tx /= tLen;
        tz /= tLen;
        // Perpendicular normal to the curved segment, alternating left/right roadside alcoves
        const side = ambientCounter % 2 === 0 ? 1 : -1;
        const nx = -tz * side;
        const nz = tx * side;
        const alcoveDist = 7.2;
        const ax = round2(midX + nx * alcoveDist);
        const az = round2(midZ + nz * alcoveDist);
        const ay = round2(
          Math.max(getLabyrinthFloorHeight(ax, az, biome) + 1.9, midY + 0.2)
        );
        ambientCounter += 1;
        return {
          ...ent,
          position: { x: ax, y: ay, z: az },
        };
      }

      return ent;
    });
  };

  return {
    stages,
    zones,
    pathProfile,
    applyToEntities,
  };
}
