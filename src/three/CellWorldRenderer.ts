import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type {
  BiologicalZoomLevel,
  CameraMode,
  GameScreenState,
  GameSettings,
  InspectedTarget,
  MissionBiome,
  MissionStageDef,
  MolecularToolId,
  MoleculeEntity,
  OrganelleId,
  ProblemScenarioId,
  SensorNavigationMode,
  Vec3,
  VisualAestheticMode,
  WorldMode,
} from '../types/game';
import {
  AESTHETIC_ATMOSPHERE,
  BIOME_LIGHTING_PROFILES,
  getMissionAtmosphereHex,
} from './aestheticConfig';
import { SceneAestheticStyler } from './aestheticStyler';
import { ORGANELLES } from '../data/organelles';
import { GENE_TO_SIGNAL_STAGES } from '../data/missionGeneToSignal';
import {
  isPlayableMissionId,
  type PlayableMissionBlueprint,
} from '../data/missionRegistry';
import {
  GENE_TO_SIGNAL_ZONES,
  getOuterSupplyRingForZones,
  resolveLabyrinthCollision,
  resolveLobbyCollision,
  type CorridorZone,
  type OuterRingSpec,
  type SphereCollider,
} from '../engine/collision';
import { LIMITING_FACTOR_COLORS } from '../data/missionSideQuests';
import { createBioTextureLibrary, type BioTextureLibrary } from './proceduralTextures';
import { computeVideoAutopilotPose } from '../engine/videoMode';
import { buildOrganelleModel, type OrganelleMeshHandle } from './organelleBuilders';
import {
  animateMoleculeComplex,
  buildMoleculeModel,
  type MoleculeMeshHandle,
} from './moleculeBuilders';
import {
  animatePlayerAvatar,
  buildPlayerAvatar,
  setAvatarToolColor,
  type PlayerAvatarHandle,
} from './avatarBuilder';
import { computeCameraPose, resolveAvatarRigVisibility } from '../engine/cameraRig';
import {
  computeSwimVelocityTarget,
  getLabyrinthFloorHeight,
  getLobbyFloorHeight,
  LOBBY_CELL_RADIUS,
  LOBBY_SPAWN_POS,
  LOBBY_SWIM_PITCH_DEADZONE_RAD,
  MISSION_SWIM_PITCH_DEADZONE_RAD,
  resolveKeyboardSwimAndRotate,
  TERRAIN_LINEAR_SCALE,
} from '../engine/topology';
import {
  computeSchematicCascadePositions,
  computeVictoryCelebrationFrame,
  VICTORY_CELEBRATION_DURATION_SEC,
  VICTORY_CELEBRATION_REDUCED_SEC,
} from '../engine/victoryCinematics';
import type { PlayerPowerUpMultipliers } from '../engine/powerUps';
import {
  CELL_DIVISION_DURATION_SEC,
  CELL_DIVISION_REDUCED_SEC,
  computeCellDivisionFrame,
} from '../engine/cellDivisionCinematics';
import {
  computeDistanceToSpine,
  computeGuideThreadHex,
  evaluateGuideThreadAlert,
  type GuideThreadAlertState,
  type GuideThreadColorStage,
} from '../engine/guideThread';
import type { ProblemActor, ProblemsSimulationState } from '../engine/problemsMode';
import {
  computeProblemCinematicFrame,
  PROBLEM_CINEMATIC_DURATION_SEC,
  PROBLEM_CINEMATIC_REDUCED_SEC,
  type ProblemCinematicFrame,
  type ProblemCinematicOutcome,
} from '../engine/problemCinematics';
import { ToolActionVfxRig } from './toolActionVfx';
import {
  ProblemCinematicRig,
  computeProblemCinematicCameraPose,
} from './problemCinematicRig';
import { buildRelicModel } from './relicBuilder';
import {
  buildPlasmaMembraneFeatures,
  updateMembraneLateralDrift,
  type MembraneFeatureTarget,
  type MembraneLateralDriftItem,
} from './membraneBuilder';
import {
  buildNonMissionStructures,
  type NonMissionStructureHandle,
} from './nonMissionBuilders';
import {
  getAwakenedStructureIds,
  shouldCytoskeletonTrackAwaken,
} from '../engine/colorAwakening';
import {
  animateProteinNpc,
  buildProteinNpcModel,
  type ProteinNpcHandle,
} from './proteinNpcBuilder';
import { getZoomDirection, getZoomSpec } from '../engine/zoomScale';
import {
  AMBIENT_MACRO_MAX,
  AMBIENT_MICRO_MAX,
  AMBIENT_PRIMARY_MAX,
  computeMembraneUvDrift,
  computeMicroMotePosition,
  generateAmbientParticleSeeds,
  generateMicroMoteSeeds,
  getCytosolParticleBudgets,
  type AmbientPolyParticleSeed,
  type MicroMoteSeed,
} from '../engine/cytosolParticles';
import type { ProteinPortraitKind } from '../data/missionWelcomes';
import type { MissionRelic } from '../data/rewardsTrove';
import type { VictoryCelebrationHudState } from '../components/VictoryCelebrationOverlay';
import type { CellDivisionHudState } from '../components/CellDivisionOverlay';

export class WebGLUnavailableError extends Error {
  constructor(message = 'Unable to create a WebGL2 rendering context in this browser.') {
    super(message);
    this.name = 'WebGLUnavailableError';
  }
}

export interface ProjectedLabel {
  id: string;
  x: number;
  y: number;
  distance: number;
  visible: boolean;
  awakened?: boolean;
  isNonMission?: boolean;
}

export interface RendererHudSnapshot {
  fps: number;
  effectiveScale: number;
  playerPos: Vec3;
  playerYaw: number;
  reticleTarget: InspectedTarget | null;
  nearbyPortalOrganelle: OrganelleId | null;
  organelleLabels: ProjectedLabel[];
  pointerLocked: boolean;
  guideThreadAlert: GuideThreadAlertState;
}

export interface CellWorldCallbacks {
  onHudUpdate: (snapshot: RendererHudSnapshot) => void;
  onInteractRequest: (target: InspectedTarget | null) => void;
  onInspectRequest: (target: InspectedTarget | null) => void;
  onCellularTick: (dt: number, wallDt?: number) => void;
  onZoomWheelRequest?: (direction: 1 | -1) => void;
}

// Pre-allocated scratch math helpers to avoid per-frame GC allocations
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _move = new THREE.Vector3();
const _proj = new THREE.Vector3();
const _centerNdc = new THREE.Vector2(0, 0);
const _dummy = new THREE.Object3D();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _beamStart = new THREE.Vector3();
const _beamEnd = new THREE.Vector3();
const _beamMid = new THREE.Vector3();
const _beamDir = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _beamQuat = new THREE.Quaternion();
const _avatarOrigin = new THREE.Vector3();
const _avatarForward = new THREE.Vector3();
const _moteScratch: Vec3 = { x: 0, y: 0, z: 0 };

const CELL_RADIUS = LOBBY_CELL_RADIUS;
const AMBIENT_COUNT = AMBIENT_PRIMARY_MAX;
const BURST_COUNT = 56;

const TOOL_HEX_COLORS: Record<MolecularToolId, number> = {
  scanner: 0x5cd6c8,
  binder: 0x60a5fa,
  catalyst: 0xf5b942,
  chaperone: 0xa78bfa,
  transporter: 0x34d399,
  degrader: 0xf87171,
};

interface BurstParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  tx: number;
  ty: number;
  tz: number;
  attract: boolean;
  life: number;
  maxLife: number;
}

export class CellWorldRenderer {
  private container: HTMLElement;
  private callbacks: CellWorldCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: BioTextureLibrary;
  private raycaster = new THREE.Raycaster();

  private lobbyGroup = new THREE.Group();
  private labyrinthGroup = new THREE.Group();
  private cellDivisionGroup = new THREE.Group();
  private problemsGroup = new THREE.Group();
  private organelleHandles: OrganelleMeshHandle[] = [];
  private organelleColliders: SphereCollider[] = [];
  private nonMissionHandles: NonMissionStructureHandle[] = [];
  private highwayTrackRefs: Array<{ mesh: THREE.Mesh; from?: OrganelleId; to?: OrganelleId }> = [];
  private membraneInspectables: MembraneFeatureTarget[] = [];
  private membraneAnimatedParts: THREE.Object3D[] = [];
  private membraneLateralDriftItems: MembraneLateralDriftItem[] = [];
  private moleculeHandles = new Map<string, MoleculeMeshHandle>();
  private moleculeEntities: MoleculeEntity[] = [];
  private activeMissionStageIndex = 0;
  private videoAutopilotActive = false;
  private activeMissionStages: MissionStageDef[] = GENE_TO_SIGNAL_STAGES;
  private activeMissionZones: CorridorZone[] = GENE_TO_SIGNAL_ZONES;
  private activeMissionBiome: MissionBiome = 'gene_to_signal';
  private activeMissionSpinePoints: Vec3[] = [];
  private missionFloorRibbonMat: THREE.MeshStandardMaterial | null = null;
  private missionElevatedFilamentMat: THREE.MeshBasicMaterial | null = null;
  private missionDefaultSpineColor = 0x5cd6c8;
  private missionDefaultSpineEmissive = 0x0d9488;
  private lobbyGuideThreadLine!: THREE.Line;
  private lobbyGuideThreadMat!: THREE.LineBasicMaterial;
  private lobbyGuideThreadPositions!: Float32Array;
  private lobbyGuideBeads: THREE.Mesh[] = [];
  private lobbyGuideCordSegs: THREE.Mesh[] = [];
  private lobbyGuideBeadMat!: THREE.MeshBasicMaterial;
  private lobbyGuideCordMat!: THREE.MeshBasicMaterial;
  private guideTimeSinceProgressSec = 0;
  private guideIdleSec = 0;
  private guideLastPlayerPos: Vec3 = { ...LOBBY_SPAWN_POS };
  private guideLastPosInitialized = false;
  private guideMovingAwaySec = 0;
  private guidePrevDistToTarget = 0;
  private guideLastStageIdx = -1;
  private guideLastWaypointId: OrganelleId | null = null;
  private guideCurrentColor = new THREE.Color(0x6b7280);
  private guideCurrentEmissive = new THREE.Color(0x4b5563);
  private guideTargetColor = new THREE.Color(0x6b7280);
  private guideTargetEmissive = new THREE.Color(0x4b5563);
  private guideAlertState: GuideThreadAlertState = {
    stage: 'gray',
    isGreenHint: false,
    isRedAlert: false,
    urgency: 0,
    reason: 'normal',
    distanceToTarget: 0,
  };
  private problemActorVisuals = new Map<
    string,
    { group: THREE.Group; hitProxy: THREE.Mesh; actor: ProblemActor }
  >();
  private problemShieldMesh!: THREE.Mesh;
  private problemsActiveState: ProblemsSimulationState | null = null;
  private crisisBeams: Array<{ mesh: THREE.Mesh; life: number; maxLife: number }> = [];
  private toolActionVfx!: ToolActionVfxRig;
  private problemCinematicRig!: ProblemCinematicRig;
  private problemCinematicActive = false;
  private problemCinematicScenario: ProblemScenarioId = 'viral_invasion';
  private problemCinematicOutcome: ProblemCinematicOutcome = 'victory';
  private problemCinematicElapsed = 0;
  private problemCinematicPostOrbitSec = 0;
  private problemCinematicLastEmit = 0;
  private problemCinematicFinished = false;
  private problemCinematicOnProgress: ((frame: ProblemCinematicFrame) => void) | null = null;
  private outerRingCurve: THREE.CatmullRomCurve3 | null = null;
  private outerRingFlowBeads: Array<{ mesh: THREE.Mesh; offset: number }> = [];

  // Live 3D Welcome RPG Protein Host NPC (camera-mounted so zero extra WebGL contexts are created)
  private welcomeNpcAnchor = new THREE.Group();
  private welcomeNpcLight!: THREE.PointLight;
  private welcomeNpcHandle: ProteinNpcHandle | null = null;

  // 4-Tier Biological Magnification / Zoom System + 3D Scale Warp Animation
  private zoomLevel: BiologicalZoomLevel = 'organelle';
  private zoomFovCurrent = 72;
  private zoomPullbackCurrent = 0;
  private zoomHeightCurrent = 0;
  private zoomDollyCurrent = 0;
  private zoomWarpLife = 0;
  private zoomWarpDuration = 0.62;
  private zoomWarpDirection: 'in' | 'out' = 'in';
  private zoomWarpRing!: THREE.Mesh;
  private zoomWarpRingOuter!: THREE.Mesh;
  private microOrbitalGroup = new THREE.Group();
  private microOrbitalMeshes: THREE.Mesh[] = [];
  private lastWheelZoomMs = 0;

  private ambientMesh!: THREE.InstancedMesh;
  private ambientBaseData: AmbientPolyParticleSeed[] = [];
  private ambientMacroMesh!: THREE.InstancedMesh;
  private ambientMacroData: AmbientPolyParticleSeed[] = [];
  private ambientMicroPoints!: THREE.Points;
  private ambientMicroData: MicroMoteSeed[] = [];
  private ambientMicroPosArray!: Float32Array;
  private ambientMicroActiveCount = AMBIENT_MICRO_MAX;
  private burstMesh!: THREE.InstancedMesh;
  private burstParticles: BurstParticle[] = [];
  private actionBeamMesh!: THREE.Mesh;
  private actionBeamLife = 0;
  private actionBeamMaxLife = 0.5;
  private actionBeamTarget: Vec3 = { x: 0, y: 0, z: 0 };
  private shockwaveMesh!: THREE.Mesh;
  private shockwaveLife = 0;
  private shockwaveMaxLife = 0.65;
  private cameraTrauma = 0;

  private waypointBeam!: THREE.Mesh;
  private waypointOrganelleId: OrganelleId | null = null;
  private missionGuideBeacon!: THREE.Mesh;
  private avatar!: PlayerAvatarHandle;

  // 3-Aesthetic Visual Engine (Ink-on-Paper Default / Scientific / Cosmic Space)
  private aestheticStyler!: SceneAestheticStyler;
  private activeVisualAesthetic: VisualAestheticMode = 'ink_paper';
  private hemiLight!: THREE.HemisphereLight;
  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;

  private screenState: GameScreenState = 'title';
  private worldMode: WorldMode = 'lobby';
  private settings: GameSettings;
  private cameraMode: CameraMode = 'first_person';
  private aerialBlend = 0;
  private completedMissionIds: string[] = [];
  private inspectedStructureIds: string[] = [];
  private missionCompletedInLobby = false;

  // Player 3D swimming kinematic state
  private playerPos: Vec3 = { ...LOBBY_SPAWN_POS };
  private playerVel: Vec3 = { x: 0, y: 0, z: 0 };
  private playerYaw = 0;
  private playerPitch = -0.04;
  private sensorYawOffset = 0;
  private sensorPitchOffset = 0;
  private keys = new Set<string>();
  private touchMoveX = 0;
  private touchMoveZ = 0;
  private touchMoveY = 0;
  private lastMoveForward = 0;
  private lastMoveStrafe = 0;

  // In-place 3D Mission Victory Recap, 3D Schematic Pathway Cascade & 360° Hero Orbit state
  private victoryActive = false;
  private victoryElapsed = 0;
  private victoryDuration = VICTORY_CELEBRATION_DURATION_SEC;
  private victoryHeroAnchor: Vec3 = { x: 0, y: 2.2, z: 0 };
  private victoryHeroBaseYaw = 0;
  private victoryLastBurstStage = -1;
  private victoryLastCascadeBurstStage = -1;
  private victoryLastHudEmit = 0;
  private victoryOrbGroup: THREE.Group | null = null;
  private victoryRelicGroup: THREE.Group | null = null;
  private victoryCascadeGroup: THREE.Group | null = null;
  private victoryCascadeSockets: THREE.Mesh[] = [];
  private victoryCascadeConduits: THREE.Mesh[] = [];
  private victoryCascadeArrowheads: THREE.Mesh[] = [];
  private victoryOriginalStageTransforms = new Map<
    string,
    { pos: THREE.Vector3; scale: THREE.Vector3 }
  >();
  private victoryStartMs = 0;
  private victoryOnProgress: ((snap: VictoryCelebrationHudState) => void) | null = null;
  private victoryOnComplete: (() => void) | null = null;

  // Timed Power-Up 3D Multipliers (Growth scale/reach, Kinetic Surge swim speed & FOV)
  private powerUpTarget: PlayerPowerUpMultipliers = {
    scaleMultiplier: 1.0,
    reachMultiplier: 1.0,
    speedMultiplier: 1.0,
    fovBonus: 0,
    omniToolActive: false,
  };
  private powerUpScaleCurrent = 1.0;
  private powerUpReachCurrent = 1.0;
  private powerUpSpeedCurrent = 1.0;
  private powerUpFovCurrent = 0;

  // Grand Finale 3D Cell Division (Mitosis & Cytokinesis) state & rig references
  private divisionActive = false;
  private divisionStartMs = 0;
  private divisionDuration = CELL_DIVISION_DURATION_SEC;
  private divisionShowcaseSec = 0;
  private divisionLastHudEmit = 0;
  private divisionCompletionNotified = false;
  private divisionOnProgress: ((snap: CellDivisionHudState) => void) | null = null;
  private divisionRig: {
    parentMembrane: THREE.Mesh;
    parentMembraneMat: THREE.MeshPhysicalMaterial;
    leftDaughterGroup: THREE.Group;
    rightDaughterGroup: THREE.Group;
    leftDaughterMat: THREE.MeshPhysicalMaterial;
    rightDaughterMat: THREE.MeshPhysicalMaterial;
    contractileRing: THREE.Mesh;
    contractileRingMat: THREE.MeshStandardMaterial;
    midbodyBridge: THREE.Mesh;
    midbodyMat: THREE.MeshStandardMaterial;
    parentNucleus: THREE.Mesh;
    parentNucleusMat: THREE.MeshStandardMaterial;
    nuclearEnvelopeVesicles: Array<{
      mesh: THREE.Mesh;
      dir: THREE.Vector3;
      targetSide: -1 | 1;
      phase: number;
    }>;
    leftNucleus: THREE.Mesh;
    rightNucleus: THREE.Mesh;
    leftCentrosome: THREE.Group;
    rightCentrosome: THREE.Group;
    asterRays: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      side: -1 | 1;
      dir: THREE.Vector3;
    }>;
    chromatidPairs: Array<{
      left: THREE.Group;
      right: THREE.Group;
      leftKinetochore: THREE.Mesh;
      rightKinetochore: THREE.Mesh;
      baseY: number;
      baseZ: number;
      scatterX: number;
      scatterY: number;
      scatterZ: number;
    }>;
    spindleFibers: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      side: -1 | 1;
      pairIndex: number;
    }>;
    partitionOrganelles: Array<{
      group: THREE.Group;
      side: -1 | 1;
      startPos: THREE.Vector3;
      endOffset: THREE.Vector3;
      rotSpeed: number;
    }>;
    artifactOrbs: THREE.Mesh[];
  } | null = null;

  // Pointer lock & drag fallback
  private pointerLocked = false;
  private isDraggingLook = false;
  private dragMovedPx = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Timing, FPS & auto-resolution
  private frameId = 0;
  private disposed = false;
  private lastTimeMs = 0;
  private elapsedSec = 0;
  private lastHudEmitMs = 0;
  private fpsAccumFrames = 0;
  private fpsAccumTime = 0;
  private currentFps = 60;
  private autoScaleFactor = 1.0;
  private lastAutoAdjustMs = 0;
  private lastRenderMs = 0;
  private lastReticleTarget: InspectedTarget | null = null;
  private contextLost = false;
  private resizeObserver: ResizeObserver | null = null;

  constructor(
    container: HTMLElement,
    initialSettings: GameSettings,
    completedMissions: string[],
    callbacks: CellWorldCallbacks,
    inspectedStructures: string[] = []
  ) {
    this.container = container;
    this.settings = { ...initialSettings };
    this.completedMissionIds = [...completedMissions];
    this.inspectedStructureIds = [...inspectedStructures];
    this.missionCompletedInLobby = completedMissions.length > 0;
    this.callbacks = callbacks;

    const acquired = CellWorldRenderer.acquireWebGL2Context(
      initialSettings.graphicsPreset !== 'low'
    );
    if (!acquired) {
      throw new WebGLUnavailableError();
    }

    this.isSoftwareGl = acquired.isSoftwareGl;
    const actualAntialias = Boolean(acquired.context.getContextAttributes()?.antialias);

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: acquired.canvas,
        context: acquired.context,
        antialias: actualAntialias,
      });
    } catch (err) {
      throw new WebGLUnavailableError(
        err instanceof Error ? err.message : 'Error initializing Three.js WebGLRenderer.'
      );
    }

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12 * initialSettings.brightness;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && initialSettings.graphicsPreset !== 'low';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);
    this.renderer.setSize(width, height);
    this.applyResolutionScale();

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('data-testid', 'cell-webgl-canvas');
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x07141d);
    this.scene.fog = new THREE.FogExp2(0x07141d, 0.0065);

    this.camera = new THREE.PerspectiveCamera(initialSettings.fov, width / height, 0.15, 1400);
    this.camera.rotation.order = 'YXZ';
    this.cameraMode = initialSettings.cameraMode ?? 'first_person';
    this.aerialBlend = this.cameraMode === 'aerial' ? 1 : 0;
    this.scene.add(this.camera);

    // Procedural RoomEnvironment for PBR reflections (guarded for constrained software drivers)
    try {
      const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      pmremGenerator.dispose();
    } catch {
      this.scene.environment = null;
    }

    this.textures = createBioTextureLibrary(this.renderer.capabilities.getMaxAnisotropy());
    this.aestheticStyler = new SceneAestheticStyler(this.renderer.capabilities.getMaxAnisotropy());
    this.scene.add(this.aestheticStyler.cosmicBackdropGroup);

    this.setupLighting();
    this.buildLobbyScene();
    this.buildAmbientParticles();
    this.buildBurstParticles();
    this.buildZoomEffects();

    // Camera-mounted RPG Welcome Protein NPC showcase anchor
    this.welcomeNpcAnchor.position.set(0, 0.44, -3.55);
    this.welcomeNpcAnchor.visible = false;
    this.welcomeNpcLight = new THREE.PointLight(0xdff8ff, 9, 10, 1.5);
    this.welcomeNpcLight.position.set(1.2, 1.4, -1.6);
    this.welcomeNpcLight.visible = false;
    this.camera.add(this.welcomeNpcAnchor);
    this.camera.add(this.welcomeNpcLight);

    // Build Bio-Explorer player avatar (1st-person arms on camera + full-body aerial rig in world)
    this.avatar = buildPlayerAvatar();
    this.scene.add(this.avatar.worldGroup);
    this.camera.add(this.avatar.firstPersonGroup);
    this.avatar.worldGroup.visible = false;
    this.avatar.firstPersonGroup.visible = false;

    this.scene.add(this.lobbyGroup);
    this.scene.add(this.labyrinthGroup);
    this.scene.add(this.cellDivisionGroup);
    this.scene.add(this.problemsGroup);
    this.labyrinthGroup.visible = false;
    this.cellDivisionGroup.visible = false;
    this.problemsGroup.visible = false;

    // Protective cellular defense shield sphere for Problems Mode
    this.problemShieldMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(14, 2),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    this.problemShieldMesh.visible = false;
    this.problemsGroup.add(this.problemShieldMesh);

    // Distinct biological 3D tool action VFX rig (replaces generic colored shooting lasers)
    this.toolActionVfx = new ToolActionVfxRig();
    this.scene.add(this.toolActionVfx.root);

    // Problems Mode victory & defeat ending cinematic rig
    this.problemCinematicRig = new ProblemCinematicRig();
    this.scene.add(this.problemCinematicRig.root);

    this.zoomFovCurrent = initialSettings.fov;

    this.applyVisualAesthetic(initialSettings.visualAesthetic ?? 'ink_paper');

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.lastTimeMs = performance.now();
    this.startLoop();
  }

  private static detectSoftwareRendererString(gl: WebGL2RenderingContext): boolean {
    try {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) ?? '');
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private static acquireWebGL2Context(
    preferAntialias: boolean
  ): { canvas: HTMLCanvasElement; context: WebGL2RenderingContext; isSoftwareGl: boolean } | null {
    const attempts: WebGLContextAttributes[] = [
      {
        antialias: preferAntialias,
        alpha: false,
        depth: true,
        stencil: false,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false,
      },
      {
        antialias: false,
        alpha: false,
        depth: true,
        stencil: false,
        powerPreference: 'low-power',
        failIfMajorPerformanceCaveat: false,
      },
      {
        antialias: false,
        failIfMajorPerformanceCaveat: false,
      },
      {},
    ];

    for (const attrs of attempts) {
      try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2', attrs) as WebGL2RenderingContext | null;
        if (gl && !gl.isContextLost()) {
          return {
            canvas,
            context: gl,
            isSoftwareGl: CellWorldRenderer.detectSoftwareRendererString(gl),
          };
        }
      } catch {
        // Try next progressively more conservative WebGL2 profile
      }
    }

    return null;
  }

  private setupLighting(): void {
    // Warm/cool bio-luminescent 3-point rig (dynamically adapted per aesthetic mode)
    const hemi = new THREE.HemisphereLight(0x5ad4e8, 0x0b1f2e, 1.15);
    this.hemiLight = hemi;
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.75);
    keyLight.position.set(24, 46, 30);
    if (!this.isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 140;
      keyLight.shadow.camera.left = -64;
      keyLight.shadow.camera.right = 64;
      keyLight.shadow.camera.top = 64;
      keyLight.shadow.camera.bottom = -64;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    this.keyLight = keyLight;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x63d8d0, 0.72);
    rimLight.position.set(-28, 22, -32);
    this.rimLight = rimLight;
    this.scene.add(rimLight);

    // 4 localized unshadowed accent point lights anchored cleanly to key organelles
    const orgPos = (id: OrganelleId, fallback: Vec3) =>
      ORGANELLES.find((o) => o.id === id)?.position ?? fallback;

    const nucP = orgPos('nucleus', { x: 0, y: 9.2, z: -44.2 });
    const nucleusGlow = new THREE.PointLight(0xa78bfa, 54, 155, 1.35);
    nucleusGlow.position.set(nucP.x, nucP.y + 4.0, nucP.z);
    this.lobbyGroup.add(nucleusGlow);

    const erP = orgPos('rough_er', { x: 80.6, y: 7.4, z: -42.7 });
    const erGlow = new THREE.PointLight(0xf97316, 46, 140, 1.35);
    erGlow.position.set(erP.x, erP.y + 4.0, erP.z);
    this.lobbyGroup.add(erGlow);

    const golgiP = orgPos('golgi', { x: 69.5, y: 12.2, z: 105.9 });
    const golgiGlow = new THREE.PointLight(0x34d399, 46, 140, 1.35);
    golgiGlow.position.set(golgiP.x, golgiP.y + 4.0, golgiP.z);
    this.lobbyGroup.add(golgiGlow);

    const mitoP = orgPos('mitochondria', { x: -98.0, y: 14.5, z: 26.9 });
    const mitoGlow = new THREE.PointLight(0xfbbf24, 50, 150, 1.35);
    mitoGlow.position.set(mitoP.x, mitoP.y + 4.0, mitoP.z);
    this.lobbyGroup.add(mitoGlow);
  }

  private buildLobbyScene(): void {
    // 1. Sculpted 3D Organic Cortical Basin Floor (replaces flat disc with living cellular topography)
    const gridSegs = 56;
    const floorGeo = new THREE.PlaneGeometry(CELL_RADIUS * 2.02, CELL_RADIUS * 2.02, gridSegs, gridSegs);
    floorGeo.rotateX(-Math.PI / 2);
    const posAttr = floorGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const lowCol = new THREE.Color(0x0b2434);
    const midCol = new THREE.Color(0x28788c);
    const highCol = new THREE.Color(0x68d4d8);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      let vx = posAttr.getX(i);
      let vz = posAttr.getZ(i);
      const r = Math.hypot(vx, vz);
      if (r > CELL_RADIUS) {
        const s = CELL_RADIUS / r;
        vx *= s;
        vz *= s;
      }
      const vy = getLobbyFloorHeight(vx, vz);
      posAttr.setXYZ(i, vx, vy, vz);

      // Subtle bioluminescent elevation shading so troughs, ridges, and cortical shelves read immediately in 3D
      const hNorm = Math.max(0, Math.min(1, (vy + 1.4) / 6.2));
      if (hNorm < 0.5) {
        tmpCol.copy(lowCol).lerp(midCol, hNorm * 2);
      } else {
        tmpCol.copy(midCol).lerp(highCol, (hNorm - 0.5) * 2);
      }
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }
    floorGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    floorGeo.computeVertexNormals();

    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: this.textures.floorCytoplasmAlbedo,
      bumpMap: this.textures.membraneBump,
      bumpScale: 0.22,
      roughness: 0.68,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.receiveShadow = true;
    floor.userData.__aestheticRole = 'floor';
    this.lobbyGroup.add(floor);

    // Sculpted organic contour rings echoing the 3D basin depth
    const contourMat = new THREE.MeshBasicMaterial({
      color: 0x6ce5d8,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    for (const rad of [54, 102, 152, 200]) {
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 56; s++) {
        const a = (s / 56) * Math.PI * 2;
        const cx = Math.cos(a) * rad;
        const cz = Math.sin(a) * rad;
        pts.push(new THREE.Vector3(cx, getLobbyFloorHeight(cx, cz) + 0.24, cz));
      }
      const ringTube = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, 0.22, 5, true),
        contourMat
      );
      ringTube.userData.__aestheticRole = 'guide';
      this.lobbyGroup.add(ringTube);
    }

    // 2. Translucent Plasma Membrane Double-Bilayer Enclosing Sphere (clean, softly textured lipid dome)
    const domeGeo = new THREE.SphereGeometry(CELL_RADIUS, 48, 30);
    const domeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.membraneAlbedo,
      bumpMap: this.textures.membraneBump,
      bumpScale: 0.32,
      roughnessMap: this.textures.membraneRoughness,
      roughness: 0.56,
      metalness: 0.12,
      emissive: new THREE.Color(0x0d506b),
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.46,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const plasmaDome = new THREE.Mesh(domeGeo, domeMat);
    plasmaDome.position.y = 7.5;
    plasmaDome.renderOrder = 5;
    plasmaDome.userData.__aestheticRole = 'dome';
    this.lobbyGroup.add(plasmaDome);

    // Subtle organic latitude rings along plasma membrane for 3D vertical swimming cues
    const latMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14,
    });
    for (const h of [12, 38, 70, 106]) {
      const r = Math.sqrt(Math.max(12, CELL_RADIUS * CELL_RADIUS - (h - 7.5) * (h - 7.5)));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r - 0.55, 0.32, 6, 64), latMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = h;
      this.lobbyGroup.add(ring);
    }

    // 2b. Outer Plasma Membrane Embedded Transmembrane Proteins & Cholesterol-Rich Lipid Rafts (with slow lateral drift!)
    const membraneDecor = buildPlasmaMembraneFeatures(CELL_RADIUS);
    this.lobbyGroup.add(membraneDecor.group);
    this.membraneInspectables = membraneDecor.inspectables;
    this.membraneAnimatedParts = membraneDecor.animatedParts;
    this.membraneLateralDriftItems = membraneDecor.lateralDriftItems;

    // 3. True 3D Multi-Elevation Cytoskeletal Microtubule Highways & Volumetric Overhead Arches
    const trackMat = new THREE.MeshStandardMaterial({
      color: 0x2d7d90,
      emissive: 0x0e4f5c,
      emissiveIntensity: this.missionCompletedInLobby ? 0.65 : 0.35,
      roughness: 0.4,
      metalness: 0.2,
    });
    const orgById = new Map(ORGANELLES.map((o) => [o.id, o.position]));
    const highwayPairs: Array<[OrganelleId, OrganelleId, number]> = [
      ['nucleus', 'rough_er', 9.0],
      ['rough_er', 'smooth_er', 11.0],
      ['rough_er', 'ribosomes', 7.5],
      ['ribosomes', 'golgi', 9.2],
      ['golgi', 'plasma_membrane', 9.8],
      ['nucleus', 'mitochondria', 12.5],
      ['nucleus', 'lysosomes', 8.5],
      ['lysosomes', 'proteasomes', 11.2],
      ['nucleus', 'cytoskeleton', 7.5],
      ['cytoskeleton', 'endosomes', 9.2],
      ['endosomes', 'plasma_membrane', 9.0],
      ['cytoskeleton', 'ribosomes', 6.8],
    ];
    const highwayRoutes: Array<{ a: Vec3; b: Vec3; lift: number; from?: OrganelleId; to?: OrganelleId }> = [];
    for (const [idA, idB, lift] of highwayPairs) {
      const a = orgById.get(idA);
      const b = orgById.get(idB);
      if (a && b) highwayRoutes.push({ a, b, lift, from: idA, to: idB });
    }
    // Sweeping overhead volumetric actin filaments spanning the 10x expanded upper cytosol
    highwayRoutes.push(
      {
        a: { x: -42 * TERRAIN_LINEAR_SCALE, y: 12.5, z: -28 * TERRAIN_LINEAR_SCALE },
        b: { x: 42 * TERRAIN_LINEAR_SCALE, y: 15.5, z: 28 * TERRAIN_LINEAR_SCALE },
        lift: 48.0,
      },
      {
        a: { x: -40 * TERRAIN_LINEAR_SCALE, y: 13.0, z: 30 * TERRAIN_LINEAR_SCALE },
        b: { x: 40 * TERRAIN_LINEAR_SCALE, y: 13.5, z: -30 * TERRAIN_LINEAR_SCALE },
        lift: 44.0,
      }
    );

    this.highwayTrackRefs = [];
    for (const route of highwayRoutes) {
      const mid = new THREE.Vector3(
        (route.a.x + route.b.x) * 0.5,
        (route.a.y + route.b.y) * 0.5 + route.lift,
        (route.a.z + route.b.z) * 0.5
      );
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(route.a.x, route.a.y, route.a.z),
        mid,
        new THREE.Vector3(route.b.x, route.b.y, route.b.z),
      ]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.34, 6, false), trackMat);
      this.lobbyGroup.add(tube);
      this.highwayTrackRefs.push({ mesh: tube, from: route.from, to: route.to });
    }

    // 3b. Dedicated Non-Mission Cytosolic Structures (interactive, readable, color-awakening in Ink & Paper mode)
    this.nonMissionHandles = buildNonMissionStructures();
    for (const handle of this.nonMissionHandles) {
      this.lobbyGroup.add(handle.group);
    }

    // 4. All 11 Composite 3D Organelles
    this.rebuildLobbyOrganelles();

    // 5. Optional 3D Waypoint Guidance Beacon + Dynamic 3D Guide Thread ("hilo conductor")
    this.waypointBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 1.35, 38, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x5cd6c8,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.waypointBeam.visible = false;
    this.waypointBeam.userData.__aestheticSkip = true;
    this.lobbyGroup.add(this.waypointBeam);

    const threadSegs = 24;
    this.lobbyGuideThreadPositions = new Float32Array((threadSegs + 1) * 3);
    const threadGeo = new THREE.BufferGeometry();
    threadGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(this.lobbyGuideThreadPositions, 3)
    );
    this.lobbyGuideThreadMat = new THREE.LineBasicMaterial({
      color: 0x0f766e,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    this.lobbyGuideThreadLine = new THREE.Line(threadGeo, this.lobbyGuideThreadMat);
    this.lobbyGuideThreadLine.frustumCulled = false;
    this.lobbyGuideThreadLine.visible = false;
    this.lobbyGuideThreadLine.userData.__aestheticSkip = true;
    this.lobbyGroup.add(this.lobbyGuideThreadLine);

    // Volumetric 3D continuous cord segments + streaming directional beads along the Lobby guide thread
    // so the "hilo conductor" reads boldly across the 10x cell dome and turns vivid red in ALL aesthetics
    this.lobbyGuideCordMat = new THREE.MeshBasicMaterial({
      color: 0x0f766e,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const cordSegGeo = new THREE.CylinderGeometry(0.22, 0.22, 1, 6, 1, true);
    this.lobbyGuideCordSegs = [];
    for (let s = 0; s < threadSegs; s++) {
      const segMesh = new THREE.Mesh(cordSegGeo, this.lobbyGuideCordMat);
      segMesh.visible = false;
      segMesh.userData.__aestheticSkip = true;
      segMesh.raycast = () => {};
      this.lobbyGroup.add(segMesh);
      this.lobbyGuideCordSegs.push(segMesh);
    }

    this.lobbyGuideBeadMat = new THREE.MeshBasicMaterial({
      color: 0x0f766e,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const beadGeo = new THREE.SphereGeometry(0.42, 10, 8);
    this.lobbyGuideBeads = [];
    for (let b = 0; b < 24; b++) {
      const bead = new THREE.Mesh(beadGeo, this.lobbyGuideBeadMat);
      bead.visible = false;
      bead.userData.__aestheticSkip = true;
      bead.raycast = () => {};
      this.lobbyGroup.add(bead);
      this.lobbyGuideBeads.push(bead);
    }
  }

  private rebuildLobbyOrganelles(): void {
    for (const handle of this.organelleHandles) {
      this.lobbyGroup.remove(handle.group);
    }
    this.organelleHandles = [];
    this.organelleColliders = [];

    for (const org of ORGANELLES) {
      const handle = buildOrganelleModel(org, this.textures, this.missionCompletedInLobby);
      handle.group.userData.__structureId = org.id;
      this.lobbyGroup.add(handle.group);
      this.organelleHandles.push(handle);
      this.organelleColliders.push({
        id: org.id,
        position: org.position,
        radius: org.radius * 0.62,
      });
    }

    for (const nm of this.nonMissionHandles) {
      this.organelleColliders.push({
        id: nm.def.id,
        position: nm.def.position,
        radius: nm.def.radius * 0.55,
      });
    }

    if (this.aestheticStyler) {
      this.refreshColorAwakening();
    }
  }

  private buildZoomEffects(): void {
    // Concentric optical magnification warp rings mounted in front of the camera
    this.zoomWarpRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.018, 8, 48),
      new THREE.MeshBasicMaterial({
        color: 0x5cd6c8,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    this.zoomWarpRing.position.set(0, 0, -2.4);
    this.zoomWarpRing.visible = false;
    this.camera.add(this.zoomWarpRing);

    this.zoomWarpRingOuter = new THREE.Mesh(
      new THREE.TorusGeometry(1.32, 0.012, 8, 48),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    this.zoomWarpRingOuter.position.set(0, 0, -2.5);
    this.zoomWarpRingOuter.visible = false;
    this.camera.add(this.zoomWarpRingOuter);

    // Sub-nanometer molecular orbitals revealed when zoomed into Complex (50 nm) or Molecule (2 nm)
    this.microOrbitalGroup.visible = false;
    const colors = [0xfbbf24, 0x38bdf8, 0x34d399, 0xc084fc];
    for (let i = 0; i < 16; i++) {
      const col = colors[i % colors.length];
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.85,
        roughness: 0.25,
        metalness: 0.35,
      });
      const geo =
        i % 3 === 0
          ? new THREE.OctahedronGeometry(0.11, 0)
          : new THREE.IcosahedronGeometry(0.085, 0);
      const m = new THREE.Mesh(geo, mat);
      this.microOrbitalGroup.add(m);
      this.microOrbitalMeshes.push(m);
    }
    this.scene.add(this.microOrbitalGroup);
  }

  private buildAmbientParticles(): void {
    const palette = [
      new THREE.Color(0x5cd6c8),
      new THREE.Color(0xf5b942),
      new THREE.Color(0x8b7cf6),
      new THREE.Color(0x38bdf8),
      new THREE.Color(0xf97316),
      new THREE.Color(0x34d399),
    ];

    // Layer 1: Primary floating metabolites, ATP & small vesicles (icosahedra)
    const geo = new THREE.IcosahedronGeometry(0.22, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x164e63,
      emissiveIntensity: 0.55,
      roughness: 0.28,
      metalness: 0.12,
    });
    this.ambientMesh = new THREE.InstancedMesh(geo, mat, AMBIENT_COUNT);
    this.ambientMesh.frustumCulled = false;

    this.ambientBaseData = generateAmbientParticleSeeds(
      AMBIENT_COUNT,
      CELL_RADIUS,
      9187,
      0.58,
      1.85
    );
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      this.ambientMesh.setColorAt(i, palette[this.ambientBaseData[i].paletteIdx % palette.length]);
    }
    if (this.ambientMesh.instanceColor) {
      this.ambientMesh.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.ambientMesh);

    // Layer 2: Floating folded polypeptides, enzymes & signaling rods (capsules)
    const macroGeo = new THREE.CapsuleGeometry(0.14, 0.36, 4, 8);
    const macroMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x1e3a5f,
      emissiveIntensity: 0.48,
      roughness: 0.32,
      metalness: 0.18,
    });
    this.ambientMacroMesh = new THREE.InstancedMesh(macroGeo, macroMat, AMBIENT_MACRO_MAX);
    this.ambientMacroMesh.frustumCulled = false;

    this.ambientMacroData = generateAmbientParticleSeeds(
      AMBIENT_MACRO_MAX,
      CELL_RADIUS,
      19423,
      0.72,
      1.95
    );
    for (let i = 0; i < AMBIENT_MACRO_MAX; i++) {
      this.ambientMacroMesh.setColorAt(
        i,
        palette[(this.ambientMacroData[i].paletteIdx + 2) % palette.length]
      );
    }
    if (this.ambientMacroMesh.instanceColor) {
      this.ambientMacroMesh.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.ambientMacroMesh);

    // Layer 3: High-density drifting cytosolic ion, sugar & water-solute mote cloud (Points)
    this.ambientMicroData = generateMicroMoteSeeds(AMBIENT_MICRO_MAX, CELL_RADIUS, 27419);
    this.ambientMicroPosArray = new Float32Array(AMBIENT_MICRO_MAX * 3);
    const microColors = new Float32Array(AMBIENT_MICRO_MAX * 3);
    for (let i = 0; i < AMBIENT_MICRO_MAX; i++) {
      const s = this.ambientMicroData[i];
      this.ambientMicroPosArray[i * 3] = s.x;
      this.ambientMicroPosArray[i * 3 + 1] = Math.max(1.2, s.y);
      this.ambientMicroPosArray[i * 3 + 2] = s.z;
      const col = palette[s.paletteIdx % palette.length];
      microColors[i * 3] = col.r;
      microColors[i * 3 + 1] = col.g;
      microColors[i * 3 + 2] = col.b;
    }
    const microGeo = new THREE.BufferGeometry();
    microGeo.setAttribute('position', new THREE.BufferAttribute(this.ambientMicroPosArray, 3));
    microGeo.setAttribute('color', new THREE.BufferAttribute(microColors, 3));
    const microMat = new THREE.PointsMaterial({
      color: 0xffffff,
      map: this.textures.particleSprite,
      size: 0.92,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.84,
      alphaTest: 0.02,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.ambientMicroPoints = new THREE.Points(microGeo, microMat);
    this.ambientMicroPoints.frustumCulled = false;
    this.scene.add(this.ambientMicroPoints);

    // Apply initial graphics-preset / software-WebGL particle budgets immediately
    const initialBudgets = getCytosolParticleBudgets(
      this.settings.graphicsPreset,
      this.isSoftwareGl
    );
    this.ambientMesh.count = initialBudgets.primaryCount;
    this.ambientMacroMesh.count = initialBudgets.macroCount;
    this.ambientMicroActiveCount = initialBudgets.microCount;
    microGeo.setDrawRange(0, initialBudgets.microCount);
  }

  private buildBurstParticles(): void {
    const geo = new THREE.OctahedronGeometry(0.16, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: 0x10b981,
      emissiveIntensity: 0.95,
      roughness: 0.2,
    });
    this.burstMesh = new THREE.InstancedMesh(geo, mat, BURST_COUNT);
    this.burstMesh.frustumCulled = false;
    for (let i = 0; i < BURST_COUNT; i++) {
      this.burstParticles.push({
        x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, tx: 0, ty: 0, tz: 0, attract: false, life: 0, maxLife: 0.6,
      });
      _dummy.position.set(0, -999, 0);
      _dummy.scale.setScalar(0.001);
      _dummy.updateMatrix();
      this.burstMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.burstMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.burstMesh);

    // Directed molecular action beam (sleek energy filament from player emitter -> target complex)
    this.actionBeamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.042, 1, 8, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x5cd6c8,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.actionBeamMesh.visible = false;
    this.scene.add(this.actionBeamMesh);

    // Expanding catalytic shockwave ring centered on acted molecule
    this.shockwaveMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.1, 0.08, 8, 28),
      new THREE.MeshBasicMaterial({
        color: 0x6ee7b7,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    this.shockwaveMesh.rotation.x = Math.PI / 2;
    this.shockwaveMesh.visible = false;
    this.scene.add(this.shockwaveMesh);
  }

  public spawnInteractionBurst(
    pos: Vec3,
    success: boolean,
    tool: MolecularToolId = 'catalyst',
    entityId?: string
  ): void {
    const toolHex = success ? TOOL_HEX_COLORS[tool] : 0xf87171;
    const mat = this.burstMesh.material as THREE.Material & {
      color?: THREE.Color;
      emissive?: THREE.Color;
    };
    if (mat.color) mat.color.setHex(toolHex);
    if (mat.emissive) mat.emissive.setHex(toolHex);

    // Trigger articulated molecule pulse or error shake
    if (entityId) {
      const handle = this.moleculeHandles.get(entityId);
      if (handle) {
        if (success) {
          handle.actionPulse = 1.0;
        } else {
          handle.errorShake = 1.0;
        }
      }
    }

    // Compute live player emitter origin for tool-specific physical VFX (no generic shooting lasers!)
    if (this.avatar && this.avatar.worldGroup.visible) {
      this.avatar.worldGroup.updateMatrixWorld(true);
      this.avatar.worldEmitterTip.getWorldPosition(_beamStart);
    } else if (this.avatar && this.avatar.firstPersonGroup.visible) {
      this.camera.updateMatrixWorld(true);
      this.avatar.fpEmitterTip.getWorldPosition(_beamStart);
    } else {
      const yawTotal = this.playerYaw + this.sensorYawOffset;
      _forward.set(-Math.sin(yawTotal), 0, -Math.cos(yawTotal));
      _right.set(Math.cos(yawTotal), 0, -Math.sin(yawTotal));
      _beamStart.set(
        this.playerPos.x + _right.x * 0.48 + _forward.x * 0.55,
        this.playerPos.y - 0.34,
        this.playerPos.z + _right.z * 0.48 + _forward.z * 0.55
      );
    }

    // Trigger bespoke biological 3D tool animation (tomography rings, docking clamps, helical enzyme arcs,
    // folding cage, coated vesicle rail, or proteasome shredder vortex)
    this.toolActionVfx.trigger(
      tool,
      success,
      { x: _beamStart.x, y: _beamStart.y, z: _beamStart.z },
      pos
    );
    this.actionBeamLife = 0;
    this.actionBeamMesh.visible = false;

    // Subtle complementary pulse ring only for catalytic sparks or error rejection
    if (!success || tool === 'catalyst') {
      this.shockwaveMaxLife = success ? 0.56 : 0.38;
      this.shockwaveLife = this.shockwaveMaxLife;
      this.shockwaveMesh.position.set(pos.x, pos.y, pos.z);
      this.shockwaveMesh.rotation.set(Math.PI / 2.2, 0, 0);
      (this.shockwaveMesh.material as THREE.MeshBasicMaterial).color.setHex(toolHex);
      this.shockwaveMesh.visible = true;
    } else {
      this.shockwaveLife = 0;
      this.shockwaveMesh.visible = false;
    }

    if (this.avatar) {
      this.avatar.actionTool = tool;
      this.avatar.actionPulse = 1.0;
    }

    if (!this.settings.reducedMotion) {
      this.cameraTrauma = Math.min(1, this.cameraTrauma + (success ? 0.16 : 0.38));
    }

    // Tool-specific particle choreography
    const isInward = success && (tool === 'binder' || tool === 'chaperone');
    const isScanner = tool === 'scanner';

    for (let i = 0; i < BURST_COUNT; i++) {
      const p = this.burstParticles[i];
      const theta = (i / BURST_COUNT) * Math.PI * 2 + Math.random() * 0.35;
      p.tx = pos.x;
      p.ty = pos.y;
      p.tz = pos.z;
      p.attract = isInward;

      if (isInward) {
        // Recruit/Bind & Chaperone: subunits spiral inward to dock onto the target complex
        const startR = 2.4 + Math.random() * 1.6;
        const startY = (Math.random() - 0.5) * 2.2;
        p.x = pos.x + Math.cos(theta) * startR;
        p.y = pos.y + startY;
        p.z = pos.z + Math.sin(theta) * startR;
        p.vx = -Math.sin(theta) * 2.6;
        p.vy = -startY * 1.2;
        p.vz = Math.cos(theta) * 2.6;
        p.maxLife = 0.55 + Math.random() * 0.3;
      } else if (isScanner) {
        // Scanner: horizontal luminous scan ring sweeping up/down
        const r = 1.65;
        p.x = pos.x + Math.cos(theta) * r;
        p.y = pos.y - 0.9;
        p.z = pos.z + Math.sin(theta) * r;
        p.vx = Math.cos(theta) * 0.4;
        p.vy = 3.2;
        p.vz = Math.sin(theta) * 0.4;
        p.maxLife = 0.55;
      } else if (success && tool === 'transporter') {
        // Transport: buoyant helical stream rising/gliding forward
        const r = 0.6 + Math.random() * 0.8;
        p.x = pos.x + Math.cos(theta) * r;
        p.y = pos.y - 0.4 + Math.random() * 0.8;
        p.z = pos.z + Math.sin(theta) * r;
        p.vx = Math.cos(theta) * 1.4;
        p.vy = 2.6 + Math.random() * 2.2;
        p.vz = Math.sin(theta) * 1.4 - 1.6;
        p.maxLife = 0.55 + Math.random() * 0.35;
      } else {
        // Catalyze / Degrade / Error: crisp radial burst
        const phi = (Math.random() - 0.25) * Math.PI;
        const speed = (success ? 2.4 : 1.8) + Math.random() * (tool === 'degrader' ? 5.2 : 3.8);
        p.x = pos.x;
        p.y = pos.y;
        p.z = pos.z;
        p.vx = Math.cos(theta) * Math.cos(phi) * speed;
        p.vy = Math.sin(phi) * speed + (success ? 1.8 : 0.6);
        p.vz = Math.sin(theta) * Math.cos(phi) * speed;
        p.maxLife = (success ? 0.5 : 0.35) + Math.random() * 0.35;
      }
      p.life = p.maxLife;
    }
  }

  private createSculptedLabyrinthFloor(
    width: number,
    depth: number,
    centerX: number,
    centerZ: number,
    tintHex: number,
    biome: MissionBiome
  ): THREE.Mesh {
    const geo = new THREE.PlaneGeometry(width, depth, 36, 56);
    geo.rotateX(-Math.PI / 2);
    const posAttr = geo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const baseCol = new THREE.Color(tintHex);
    const lowCol = baseCol.clone().multiplyScalar(0.62);
    const highCol = baseCol.clone().lerp(new THREE.Color(0xffffff), 0.28);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const lx = posAttr.getX(i);
      const lz = posAttr.getZ(i);
      const wx = lx + centerX;
      const wz = lz + centerZ;
      const wy = getLabyrinthFloorHeight(wx, wz, biome);
      posAttr.setY(i, wy);

      const hNorm = Math.max(0, Math.min(1, (wy + 0.6) / 2.6));
      tmpCol.copy(lowCol).lerp(highCol, hNorm);
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: this.textures.floorCytoplasmAlbedo,
      bumpMap: this.textures.membraneBump,
      bumpScale: 0.18,
      roughness: 0.72,
      metalness: 0.08,
    });
    const mesh = new THREE.Mesh(geo, floorMat);
    mesh.position.set(centerX, 0, centerZ);
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * Builds or refreshes the Molecular Labyrinth scene for any playable mission blueprint,
   * following each mission's unique winding 3D path, elevation profile, sanctuary monoliths,
   * tangential biological arches, and biome-diverse roadside landmarks.
   */
  public loadMolecularLabyrinth(
    blueprint: PlayableMissionBlueprint,
    entities: MoleculeEntity[],
    currentStageIndex: number
  ): void {
    this.clearVictoryVisuals();
    // Clear existing labyrinth children
    while (this.labyrinthGroup.children.length > 0) {
      this.labyrinthGroup.remove(this.labyrinthGroup.children[0]);
    }
    this.moleculeHandles.clear();
    this.outerRingCurve = null;
    this.outerRingFlowBeads = [];
    this.moleculeEntities = entities;
    this.activeMissionStageIndex = currentStageIndex;
    this.activeMissionStages = blueprint.stages;
    this.activeMissionZones = blueprint.zones;
    this.activeMissionBiome = blueprint.biome;
    this.aestheticStyler.setActiveBiome(blueprint.biome);

    type LandmarkStyle =
      | 'odyssey'
      | 'cristae'
      | 'vault'
      | 'pillars'
      | 'rails'
      | 'cisternae'
      | 'golgi_stacks'
      | 'curtains'
      | 'rings';

    const biomeVisuals: Record<
      MissionBiome,
      {
        floorTint: number;
        arches: number[];
        wallColor: number;
        wallEmissive: number;
        spineColor: number;
        spineEmissive: number;
        lights: [number, number, number, number];
        landmarkStyle: LandmarkStyle;
      }
    > = {
      gene_to_signal: {
        floorTint: 0xdff5ff,
        arches: [0x5b42b8, 0x6d4fd6, 0x2b7a8c, 0xc9604b, 0x2a947c, 0x38bdf8, 0xa855f7],
        wallColor: 0x3b2c7a,
        wallEmissive: 0x1e1b4b,
        spineColor: 0x5cd6c8,
        spineEmissive: 0x0d9488,
        lights: [0xa78bfa, 0xf97316, 0x34d399, 0x38bdf8],
        landmarkStyle: 'odyssey',
      },
      mitochondria_cristae: {
        floorTint: 0xffd2a1,
        arches: [0xb45309, 0xd97706, 0xea580c, 0xf59e0b, 0x0ea5e9, 0xfbbf24, 0x38bdf8],
        wallColor: 0xb45309,
        wallEmissive: 0x78350f,
        spineColor: 0xfbbf24,
        spineEmissive: 0xd97706,
        lights: [0xf59e0b, 0xea580c, 0x38bdf8, 0xfde047],
        landmarkStyle: 'cristae',
      },
      proteostasis_vault: {
        floorTint: 0xe9c4d8,
        arches: [0xc9604b, 0xea580c, 0xf97316, 0x9333ea, 0xdb2777, 0xe11d48, 0xf43f5e],
        wallColor: 0x9f1239,
        wallEmissive: 0x4c0519,
        spineColor: 0xf472b6,
        spineEmissive: 0xbe185d,
        lights: [0xf97316, 0xfbbf24, 0xc084fc, 0xf43f5e],
        landmarkStyle: 'vault',
      },
      nucleus_chromatin: {
        floorTint: 0xc9c2ff,
        arches: [0x5b42b8, 0x7c3aed, 0x8b5cf6, 0x6366f1, 0xa855f7, 0x38bdf8],
        wallColor: 0x4c1d95,
        wallEmissive: 0x2e1065,
        spineColor: 0xc084fc,
        spineEmissive: 0x7e22ce,
        lights: [0xa78bfa, 0x818cf8, 0xc084fc, 0x38bdf8],
        landmarkStyle: 'pillars',
      },
      ribosome_cytosol: {
        floorTint: 0xbaf5eb,
        arches: [0x0f766e, 0x14b8a6, 0x2dd4bf, 0x0d9488, 0x34d399, 0x38bdf8],
        wallColor: 0x115e59,
        wallEmissive: 0x042f2e,
        spineColor: 0x5eead4,
        spineEmissive: 0x0f766e,
        lights: [0x2dd4bf, 0x34d399, 0x5eead4, 0x38bdf8],
        landmarkStyle: 'rails',
      },
      er_labyrinth: {
        floorTint: 0xffd0be,
        arches: [0xc2410c, 0xe07a5f, 0xea580c, 0xf97316, 0xf59e0b, 0x34d399],
        wallColor: 0x9a3412,
        wallEmissive: 0x431407,
        spineColor: 0xfdba74,
        spineEmissive: 0xc2410c,
        lights: [0xfb923c, 0xe07a5f, 0xf59e0b, 0xfde047],
        landmarkStyle: 'cisternae',
      },
      golgi_secretory: {
        floorTint: 0xbef5dc,
        arches: [0x047857, 0x10b981, 0x34d399, 0x14b8a6, 0x0ea5e9, 0x38bdf8],
        wallColor: 0x065f46,
        wallEmissive: 0x022c22,
        spineColor: 0x34d399,
        spineEmissive: 0x047857,
        lights: [0x34d399, 0x10b981, 0x2dd4bf, 0x38bdf8],
        landmarkStyle: 'golgi_stacks',
      },
      membrane_signaling: {
        floorTint: 0xbce6ff,
        arches: [0x0369a1, 0x0284c7, 0x38bdf8, 0x0ea5e9, 0xf59e0b, 0x34d399],
        wallColor: 0x075985,
        wallEmissive: 0x082f49,
        spineColor: 0x38bdf8,
        spineEmissive: 0x0284c7,
        lights: [0x38bdf8, 0x0ea5e9, 0xf59e0b, 0x34d399],
        landmarkStyle: 'curtains',
      },
      endosome_trafficking: {
        floorTint: 0xcbd8ff,
        arches: [0x1d4ed8, 0x3b82f6, 0x6366f1, 0x8b5cf6, 0x06b6d4, 0x38bdf8],
        wallColor: 0x1e3a8a,
        wallEmissive: 0x172554,
        spineColor: 0x60a5fa,
        spineEmissive: 0x2563eb,
        lights: [0x60a5fa, 0x818cf8, 0x38bdf8, 0xa78bfa],
        landmarkStyle: 'rings',
      },
    };

    const theme = biomeVisuals[blueprint.biome];
    const profile = blueprint.pathProfile;

    // 1. Dynamically sized sculpted 3D biological membrane floor covering winding path + Outer Supply Circle
    const mainFloor = this.createSculptedLabyrinthFloor(
      profile.bounds.width + 32,
      profile.bounds.depth + 32,
      profile.bounds.centerX,
      profile.bounds.centerZ,
      theme.floorTint,
      blueprint.biome
    );
    mainFloor.userData.__aestheticRole = 'floor';
    this.labyrinthGroup.add(mainFloor);

    // 2. Smooth 3D winding pathway curves (floor-draped guide ribbon + elevated 3D elevation filament)
    const floorSpineVecs = profile.spinePoints.map(
      (p) => new THREE.Vector3(p.x, getLabyrinthFloorHeight(p.x, p.z, blueprint.biome) + 0.24, p.z)
    );
    const elevatedSpineVecs = profile.spinePoints.map(
      (p) => new THREE.Vector3(p.x, Math.max(getLabyrinthFloorHeight(p.x, p.z, blueprint.biome) + 0.55, p.y - 1.25), p.z)
    );
    const spineCurve = new THREE.CatmullRomCurve3(floorSpineVecs);
    const elevatedCurve = new THREE.CatmullRomCurve3(elevatedSpineVecs);

    const spineMat = new THREE.MeshStandardMaterial({
      color: theme.spineColor,
      emissive: theme.spineEmissive,
      emissiveIntensity: 0.62,
      roughness: 0.32,
      transparent: true,
      opacity: 0.84,
    });
    this.missionFloorRibbonMat = spineMat;
    this.missionDefaultSpineColor = theme.spineColor;
    this.missionDefaultSpineEmissive = theme.spineEmissive;
    this.activeMissionSpinePoints = profile.spinePoints;

    const floorRibbon = new THREE.Mesh(
      new THREE.TubeGeometry(spineCurve, Math.min(220, profile.spinePoints.length * 18), 0.34, 6, false),
      spineMat
    );
    floorRibbon.userData.__aestheticSkip = true;
    this.labyrinthGroup.add(floorRibbon);

    // Elevated gossamer filament highlighting climbs/terraces along the 3D winding path (turns red when delayed/lost!)
    const filamentMat = new THREE.MeshBasicMaterial({
      color: theme.spineColor,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    });
    this.missionElevatedFilamentMat = filamentMat;
    const elevatedFilament = new THREE.Mesh(
      new THREE.TubeGeometry(elevatedCurve, Math.min(200, profile.spinePoints.length * 16), 0.16, 5, false),
      filamentMat
    );
    elevatedFilament.userData.__aestheticSkip = true;
    this.labyrinthGroup.add(elevatedFilament);

    // Optional scenic fork canyon ribbon (for forked_canyon missions)
    if (profile.forkPoints.length >= 2) {
      const forkVecs = profile.forkPoints.map(
        (p) => new THREE.Vector3(p.x, getLabyrinthFloorHeight(p.x, p.z, blueprint.biome) + 0.24, p.z)
      );
      const forkCurve = new THREE.CatmullRomCurve3(forkVecs);
      const forkMesh = new THREE.Mesh(
        new THREE.TubeGeometry(forkCurve, 64, 0.14, 5, false),
        new THREE.MeshStandardMaterial({
          color: 0x5eead4,
          emissive: 0x0f766e,
          emissiveIntensity: 0.65,
          roughness: 0.3,
          transparent: true,
          opacity: 0.78,
        })
      );
      this.labyrinthGroup.add(forkMesh);
    }

    // 3. Tangentially-oriented organic biological vault arches curving naturally along every bend
    const archCount = Math.min(15, Math.max(7, blueprint.stages.length + 2));
    const archGeoWide = new THREE.TorusGeometry(11.6, 0.44, 8, 22, Math.PI);
    const archGeoTall = new THREE.TorusGeometry(10.8, 0.4, 8, 22, Math.PI);
    for (let i = 0; i < archCount; i++) {
      const u = (i + 0.35) / archCount;
      const pt = spineCurve.getPointAt(Math.min(0.98, u));
      const elevPt = elevatedCurve.getPointAt(Math.min(0.98, u));
      const tan = spineCurve.getTangentAt(Math.min(0.98, u));
      const yaw = Math.atan2(tan.x, tan.z);
      const color = theme.arches[i % theme.arches.length];
      const arch = new THREE.Mesh(
        i % 2 === 0 ? archGeoWide : archGeoTall,
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.28,
          roughness: 0.38,
          metalness: 0.16,
          transparent: true,
          opacity: 0.76,
        })
      );
      arch.userData.__aestheticRole = 'biome_accent';
      // Rise slightly with terraced sections so overhead clearance stays generous even at y=6.5m!
      const baseRise = Math.max(0, elevPt.y - pt.y - 1.2) * 0.65;
      arch.position.set(pt.x, pt.y - 0.35 + baseRise, pt.z);
      arch.rotation.y = yaw;
      this.labyrinthGroup.add(arch);
    }

    // 4. Function-matched bespoke 3D architectural landmarks per cellular compartment
    const sideMat = new THREE.MeshStandardMaterial({
      color: theme.wallColor,
      emissive: theme.wallEmissive,
      emissiveIntensity: 0.36,
      roughness: 0.34,
      metalness: 0.16,
      transparent: true,
      opacity: 0.74,
      bumpMap: this.textures.membraneBump,
      bumpScale: 0.16,
    });
    const accentOrbMat = new THREE.MeshStandardMaterial({
      color: theme.spineColor,
      emissive: theme.spineEmissive,
      emissiveIntensity: 0.75,
      roughness: 0.24,
      metalness: 0.22,
    });
    const secondaryAccentMat = new THREE.MeshStandardMaterial({
      color: theme.lights[1],
      emissive: theme.lights[0],
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.26,
    });

    const landmarkCount = Math.min(12, Math.max(6, blueprint.stages.length));
    // Shared reusable primitives for rich composite architectural groups
    const histoneDrumGeo = new THREE.CylinderGeometry(1.05, 1.15, 1.4, 10);
    const dnaStrandBeadGeo = new THREE.SphereGeometry(0.34, 8, 8);
    const poreOctagonGeo = new THREE.TorusGeometry(2.1, 0.26, 7, 8);

    const mrnaRailGeo = new THREE.CylinderGeometry(0.24, 0.24, 12.5, 8);
    const riboLargeGeo = new THREE.SphereGeometry(1.15, 10, 8);
    const riboSmallGeo = new THREE.SphereGeometry(0.78, 10, 8);
    const trnaStemGeo = new THREE.CylinderGeometry(0.14, 0.18, 1.8, 6);

    const erShelfGeo = new THREE.BoxGeometry(5.4, 0.48, 3.1);
    const erBridgeGeo = new THREE.CylinderGeometry(0.32, 0.38, 2.2, 7);
    const riboPearlGeo = new THREE.SphereGeometry(0.28, 7, 7);

    const golgiDiscGeo = new THREE.TorusGeometry(2.4, 0.46, 8, 18, Math.PI * 1.15);
    const vesicleBudGeo = new THREE.SphereGeometry(0.62, 10, 8);

    const cristaeBaffleGeo = new THREE.BoxGeometry(4.6, 8.8, 0.92);
    const protonPipeGeo = new THREE.CylinderGeometry(0.28, 0.28, 7.6, 8);
    const turbineCrownGeo = new THREE.TorusGeometry(1.05, 0.22, 7, 12);
    const turbineHubGeo = new THREE.CylinderGeometry(0.42, 0.56, 1.35, 8);

    const proteasomeRingGeo = new THREE.TorusGeometry(1.45, 0.36, 8, 14);
    const lysosomeChamberGeo = new THREE.IcosahedronGeometry(1.65, 1);

    const bilayerSheetGeo = new THREE.BoxGeometry(0.35, 8.4, 8.6);
    const receptorStemGeo = new THREE.CylinderGeometry(0.18, 0.22, 2.5, 7);
    const receptorArmGeo = new THREE.CylinderGeometry(0.13, 0.16, 1.55, 6);

    const tubuleBranchGeo = new THREE.CylinderGeometry(0.44, 0.54, 5.2, 8);
    const clathrinCageGeo = new THREE.IcosahedronGeometry(1.75, 0);
    const cargoCoreGeo = new THREE.SphereGeometry(0.88, 10, 8);

    const markAccent = (obj: THREE.Object3D): void => {
      obj.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.userData.__aestheticRole = 'biome_accent';
        }
      });
    };

    for (let i = 0; i < landmarkCount; i++) {
      const u = (i + 0.5) / landmarkCount;
      const pt = spineCurve.getPointAt(Math.min(0.96, u));
      const tan = spineCurve.getTangentAt(Math.min(0.96, u));
      const yaw = Math.atan2(tan.x, tan.z);
      const nx = -tan.z;
      const nz = tan.x;
      const nLen = Math.hypot(nx, nz) || 1;
      const rx = nx / nLen;
      const rz = nz / nLen;
      const lateralOffset = 12.2 + (i % 3) * 1.1;

      for (const side of [-1, 1] as const) {
        const lx = pt.x + rx * lateralOffset * side;
        const lz = pt.z + rz * lateralOffset * side;
        const ly = getLabyrinthFloorHeight(lx, lz, blueprint.biome);

        const kind =
          theme.landmarkStyle === 'odyssey'
            ? (['pillars', 'cisternae', 'golgi_stacks', 'curtains'] as const)[
                Math.min(3, Math.floor(u * 4))
              ]
            : theme.landmarkStyle;

        const propGroup = new THREE.Group();
        propGroup.position.set(lx, ly, lz);
        propGroup.rotation.y = yaw + (side === 1 ? 0 : Math.PI);

        if (kind === 'pillars') {
          // NUCLEUS: Chromatin histone-drum columns wrapped in double-helix DNA + octagonal nuclear pore frame
          for (let tier = 0; tier < 4; tier++) {
            const drum = new THREE.Mesh(histoneDrumGeo, sideMat);
            drum.position.y = 1.4 + tier * 2.15;
            propGroup.add(drum);
            for (let b = 0; b < 4; b++) {
              const ang = tier * 1.1 + b * (Math.PI / 2);
              const strandA = new THREE.Mesh(dnaStrandBeadGeo, accentOrbMat);
              strandA.position.set(Math.cos(ang) * 1.38, 1.0 + tier * 2.15 + b * 0.45, Math.sin(ang) * 1.38);
              propGroup.add(strandA);
              const strandB = new THREE.Mesh(dnaStrandBeadGeo, secondaryAccentMat);
              strandB.position.set(Math.cos(ang + Math.PI) * 1.38, 1.0 + tier * 2.15 + b * 0.45, Math.sin(ang + Math.PI) * 1.38);
              propGroup.add(strandB);
            }
          }
          if (i % 2 === 0) {
            const pore = new THREE.Mesh(poreOctagonGeo, accentOrbMat);
            pore.position.y = 9.8;
            pore.rotation.x = Math.PI / 2;
            propGroup.add(pore);
          }
        } else if (kind === 'rails') {
          // RIBOSOME / CYTOSOL: Polysome mRNA rails threaded through twin-subunit ribosomes & tRNA stalks
          const rail = new THREE.Mesh(mrnaRailGeo, accentOrbMat);
          rail.position.y = 4.6;
          rail.rotation.x = Math.PI / 2;
          propGroup.add(rail);
          for (const zOff of [-3.4, 0, 3.4]) {
            const large60 = new THREE.Mesh(riboLargeGeo, sideMat);
            large60.scale.set(1.15, 0.9, 1.0);
            large60.position.set(0, 5.45, zOff);
            propGroup.add(large60);
            const small40 = new THREE.Mesh(riboSmallGeo, secondaryAccentMat);
            small40.scale.set(1.1, 0.72, 0.95);
            small40.position.set(0, 4.15, zOff);
            propGroup.add(small40);
            const trna = new THREE.Mesh(trnaStemGeo, accentOrbMat);
            trna.position.set(0, 6.9, zOff);
            propGroup.add(trna);
          }
        } else if (kind === 'cisternae') {
          // ROUGH ER: Multi-tier stacked folded cisternae sheets bridged by Sec61 pillars & ribosome pearls
          for (let tier = 0; tier < 3; tier++) {
            const shelf = new THREE.Mesh(erShelfGeo, sideMat);
            shelf.position.set(0, 1.9 + tier * 2.55, 0);
            shelf.rotation.z = (tier % 2 === 0 ? 1 : -1) * 0.14;
            propGroup.add(shelf);
            for (const xOff of [-1.7, 0, 1.7]) {
              const pearl = new THREE.Mesh(riboPearlGeo, accentOrbMat);
              pearl.position.set(xOff, 2.32 + tier * 2.55, 1.32);
              propGroup.add(pearl);
            }
          }
          for (const xBridge of [-1.6, 1.6]) {
            const bridge = new THREE.Mesh(erBridgeGeo, secondaryAccentMat);
            bridge.position.set(xBridge, 4.4, 0);
            bridge.scale.set(1, 2.6, 1);
            propGroup.add(bridge);
          }
        } else if (kind === 'golgi_stacks') {
          // GOLGI APPARATUS: Stacked concave cis-to-trans cisternae arcs with budding secretory vesicles
          for (let tier = 0; tier < 4; tier++) {
            const arc = new THREE.Mesh(golgiDiscGeo, tier % 2 === 0 ? sideMat : secondaryAccentMat);
            const scale = 1.12 - tier * 0.11;
            arc.scale.set(scale, scale, 1.15);
            arc.position.set(0, 1.6 + tier * 1.95, 0);
            arc.rotation.x = Math.PI / 2;
            arc.rotation.z = -Math.PI * 0.08;
            propGroup.add(arc);
          }
          for (const [bx, by, bz] of [
            [-2.6, 3.2, 1.4],
            [2.4, 5.4, 1.1],
            [-1.8, 7.6, 1.6],
            [1.9, 8.8, 0.8],
          ] as const) {
            const bud = new THREE.Mesh(vesicleBudGeo, accentOrbMat);
            bud.position.set(bx, by, bz);
            propGroup.add(bud);
          }
        } else if (kind === 'cristae') {
          // MITOCHONDRIA: Folded inner-membrane cristae baffles + glowing proton conduits + golden ATP turbines
          const baffle = new THREE.Mesh(cristaeBaffleGeo, sideMat);
          baffle.position.y = 4.4;
          baffle.rotation.y = side * 0.28;
          propGroup.add(baffle);
          const pipe = new THREE.Mesh(protonPipeGeo, secondaryAccentMat);
          pipe.position.set(-1.35, 4.6, 1.1);
          propGroup.add(pipe);
          const hub = new THREE.Mesh(turbineHubGeo, accentOrbMat);
          hub.position.set(-1.35, 8.9, 1.1);
          propGroup.add(hub);
          const crown = new THREE.Mesh(turbineCrownGeo, accentOrbMat);
          crown.position.set(-1.35, 9.6, 1.1);
          crown.rotation.x = Math.PI / 2;
          propGroup.add(crown);
        } else if (kind === 'vault') {
          // PROTEOSTASIS / LYSOSOME: 4-ring 26S proteasome barrel tower + acidic hydrolysis chamber
          for (let r = 0; r < 4; r++) {
            const ring = new THREE.Mesh(proteasomeRingGeo, r === 0 || r === 3 ? secondaryAccentMat : sideMat);
            ring.position.y = 1.6 + r * 1.65;
            ring.rotation.x = Math.PI / 2;
            propGroup.add(ring);
          }
          const chamber = new THREE.Mesh(lysosomeChamberGeo, accentOrbMat);
          chamber.position.set(0, 8.4, 0);
          propGroup.add(chamber);
        } else if (kind === 'curtains') {
          // PLASMA MEMBRANE: Double phospholipid bilayer wall + Y-shaped transmembrane receptor antennae
          const outerLeaf = new THREE.Mesh(bilayerSheetGeo, sideMat);
          outerLeaf.position.set(0.55, 4.4, 0);
          propGroup.add(outerLeaf);
          const innerLeaf = new THREE.Mesh(bilayerSheetGeo, secondaryAccentMat);
          innerLeaf.position.set(-0.55, 4.4, 0);
          propGroup.add(innerLeaf);
          for (const zOff of [-2.4, 2.4]) {
            const stem = new THREE.Mesh(receptorStemGeo, accentOrbMat);
            stem.position.set(-1.4, 5.2, zOff);
            stem.rotation.z = Math.PI / 2;
            propGroup.add(stem);
            const armUp = new THREE.Mesh(receptorArmGeo, accentOrbMat);
            armUp.position.set(-2.9, 5.75, zOff);
            armUp.rotation.z = Math.PI / 3;
            propGroup.add(armUp);
            const armDn = new THREE.Mesh(receptorArmGeo, accentOrbMat);
            armDn.position.set(-2.9, 4.65, zOff);
            armDn.rotation.z = (Math.PI * 2) / 3;
            propGroup.add(armDn);
          }
        } else {
          // ENDOSOME TRAFFICKING: Branching sorting tubules + faceted clathrin geodesic cage & cargo pearl
          const trunk = new THREE.Mesh(tubuleBranchGeo, sideMat);
          trunk.position.y = 2.6;
          propGroup.add(trunk);
          const armA = new THREE.Mesh(tubuleBranchGeo, sideMat);
          armA.scale.set(0.75, 0.68, 0.75);
          armA.position.set(-1.1, 5.8, 0);
          armA.rotation.z = 0.55;
          propGroup.add(armA);
          const cage = new THREE.Mesh(
            clathrinCageGeo,
            new THREE.MeshStandardMaterial({
              color: theme.spineColor,
              emissive: theme.spineEmissive,
              emissiveIntensity: 0.45,
              wireframe: true,
            })
          );
          cage.position.set(-1.9, 7.6, 0);
          propGroup.add(cage);
          const cargo = new THREE.Mesh(cargoCoreGeo, secondaryAccentMat);
          cargo.position.set(-1.9, 7.6, 0);
          propGroup.add(cargo);
        }

        markAccent(propGroup);
        this.labyrinthGroup.add(propGroup);
      }
    }

    // 5. Monumental Central Sanctuary Spire for curved / forked path archetypes (visual anchor around the bend!)
    if (profile.sanctuaryCenter) {
      const sc = profile.sanctuaryCenter;
      const scFloor = getLabyrinthFloorHeight(sc.x, sc.z, blueprint.biome);
      const sanctGroup = new THREE.Group();
      sanctGroup.position.set(sc.x, scFloor, sc.z);

      const coreSpire = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 3.6, 15.5, 12),
        new THREE.MeshStandardMaterial({
          color: theme.wallColor,
          emissive: theme.spineEmissive,
          emissiveIntensity: 0.38,
          roughness: 0.34,
          metalness: 0.16,
          transparent: true,
          opacity: 0.72,
        })
      );
      coreSpire.position.y = 7.75;
      sanctGroup.add(coreSpire);

      for (const [ry, rad] of [
        [4.2, 5.2],
        [8.4, 4.1],
        [12.4, 2.8],
      ] as const) {
        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(rad, 0.22, 8, 28),
          accentOrbMat
        );
        halo.rotation.x = Math.PI / 2 + (ry === 8.4 ? 0.18 : -0.12);
        halo.position.y = ry;
        sanctGroup.add(halo);
      }
      this.labyrinthGroup.add(sanctGroup);
    }

    // 6. Subtle Glowing Elevation Pedestal Rings beneath each stage target so vertical terraces read cleanly
    const padRingGeo = new THREE.TorusGeometry(2.15, 0.08, 6, 24);
    const tetherGeo = new THREE.CylinderGeometry(0.05, 0.09, 1, 6);
    const padMat = new THREE.MeshBasicMaterial({
      color: theme.spineColor,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    for (const st of blueprint.stages) {
      const target = entities.find((e) => e.id === st.targetEntityId);
      if (!target) continue;
      const flY = getLabyrinthFloorHeight(target.position.x, target.position.z, blueprint.biome);
      const padY = Math.max(flY + 0.22, target.position.y - 1.45);
      const ring = new THREE.Mesh(padRingGeo, padMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(target.position.x, padY, target.position.z);
      this.labyrinthGroup.add(ring);

      const tetherH = padY - flY;
      if (tetherH > 0.35) {
        const tether = new THREE.Mesh(tetherGeo, padMat);
        tether.scale.set(1, tetherH, 1);
        tether.position.set(target.position.x, flY + tetherH * 0.5, target.position.z);
        this.labyrinthGroup.add(tether);
      }
    }

    // 7. Terminal Translucent Membrane Frontier Curtain behind the final stage along the exit tangent
    const endPt = spineCurve.getPointAt(1);
    const endTan = spineCurve.getTangentAt(1);
    const endCurtain = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 13),
      new THREE.MeshStandardMaterial({
        color: theme.floorTint,
        map: this.textures.membraneAlbedo,
        bumpMap: this.textures.membraneBump,
        bumpScale: 0.18,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      })
    );
    endCurtain.position.set(
      endPt.x + endTan.x * 11,
      Math.max(5.5, endPt.y + 3.2),
      endPt.z + endTan.z * 11
    );
    endCurtain.rotation.y = Math.atan2(endTan.x, endTan.z);
    this.labyrinthGroup.add(endCurtain);

    // 8. 4 Localized Compartment Point Lights distributed smoothly along the 10x winding curve
    const lightUs = [0.14, 0.42, 0.7, 0.94];
    theme.lights.forEach((hex, idx) => {
      const lp = elevatedCurve.getPointAt(lightUs[idx]);
      const pt = new THREE.PointLight(hex, 46, 130, 1.3);
      pt.position.set(lp.x, lp.y + 8.5, lp.z);
      this.labyrinthGroup.add(pt);
    });

    // Continuous 360° Outer Supply Circle track, exact radial access bridges & orbiting flow beads
    const outerRing = getOuterSupplyRingForZones(blueprint.zones);
    if (outerRing) {
      this.buildOuterSupplyCircleVisuals(outerRing, profile.bridgePaths, blueprint.biome);
    }

    // All interactive molecular entities
    for (const entity of entities) {
      const handle = buildMoleculeModel(entity, this.textures);
      this.labyrinthGroup.add(handle.group);
      this.moleculeHandles.set(entity.id, handle);
    }

    // Active Stage Guide Column Beacon
    this.missionGuideBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 1.05, 16, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.missionGuideBeacon.userData.__aestheticSkip = true;
    this.labyrinthGroup.add(this.missionGuideBeacon);
    this.resetGuideAlertTimers();

    this.syncMissionEntities(entities, currentStageIndex);
    this.aestheticStyler.applyToSubtree(
      this.labyrinthGroup,
      this.activeVisualAesthetic,
      this.getAwakenedSet()
    );
  }

  private buildOuterSupplyCircleVisuals(
    ring: OuterRingSpec,
    bridgePaths: Array<[Vec3, Vec3]>,
    biome: MissionBiome
  ): void {
    const sampleCount = 72;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < sampleCount; i++) {
      const theta = (i / sampleCount) * Math.PI * 2;
      const x = ring.cx + Math.cos(theta) * ring.rx;
      const z = ring.cz + Math.sin(theta) * ring.rz;
      const y = getLabyrinthFloorHeight(x, z, biome) + 0.3;
      pts.push(new THREE.Vector3(x, y, z));
    }

    const curve = new THREE.CatmullRomCurve3(pts, true);
    this.outerRingCurve = curve;

    // Primary glowing emerald-teal Outer Supply Circle conduit
    const mainTrack = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 140, 0.26, 6, true),
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x0d9488,
        emissiveIntensity: 0.85,
        roughness: 0.24,
        metalness: 0.12,
      })
    );
    this.labyrinthGroup.add(mainTrack);

    // Subtle elevated outer bio-halo rail framing the circular swimway
    const outerRailPts = pts.map((p) => {
      const dx = p.x - ring.cx;
      const dz = p.z - ring.cz;
      return new THREE.Vector3(ring.cx + dx * 1.09, p.y + 2.8, ring.cz + dz * 1.09);
    });
    const outerRail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outerRailPts, true), 108, 0.09, 5, true),
      new THREE.MeshBasicMaterial({
        color: 0x5eead4,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    this.labyrinthGroup.add(outerRail);

    // Exact lateral access-bridge floor guides connecting curved mission bends to East & West arcs
    const bridgeMat = new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: 0x0f766e,
      emissiveIntensity: 0.65,
      roughness: 0.3,
      transparent: true,
      opacity: 0.82,
    });
    for (const [startPt, endPt] of bridgePaths) {
      const bPts: THREE.Vector3[] = [];
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        const x = THREE.MathUtils.lerp(startPt.x, endPt.x, t);
        const z = THREE.MathUtils.lerp(startPt.z, endPt.z, t);
        bPts.push(new THREE.Vector3(x, getLabyrinthFloorHeight(x, z, biome) + 0.24, z));
      }
      const mesh = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bPts), 18, 0.14, 5, false),
        bridgeMat
      );
      this.labyrinthGroup.add(mesh);
    }

    // 14 bioluminescent metabolite flow beads continuously gliding along the 360° supply circle
    const beadGeo = new THREE.IcosahedronGeometry(0.35, 0);
    const beadPalette = [0xfbbf24, 0x34d399, 0xa78bfa, 0x38bdf8];
    this.outerRingFlowBeads = [];
    for (let i = 0; i < 14; i++) {
      const hex = beadPalette[i % beadPalette.length];
      const bead = new THREE.Mesh(
        beadGeo,
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 1.15,
          roughness: 0.2,
          metalness: 0.1,
        })
      );
      const offset = i / 14;
      const initPt = curve.getPointAt(offset);
      bead.position.set(initPt.x, initPt.y + 0.9, initPt.z);
      this.labyrinthGroup.add(bead);
      this.outerRingFlowBeads.push({ mesh: bead, offset });
    }
  }

  public syncMissionEntities(entities: MoleculeEntity[], currentStageIndex: number): void {
    this.moleculeEntities = entities;
    this.activeMissionStageIndex = currentStageIndex;

    const activeStageDef = this.activeMissionStages[currentStageIndex];

    const setHaloColors = (
      ring: THREE.Mesh,
      colorHex: number,
      emissiveHex: number,
      emissiveIntensity: number
    ) => {
      const applyMat = (m: THREE.Material | THREE.Material[] | undefined) => {
        if (!m || Array.isArray(m)) return;
        const std = m as THREE.Material & {
          color?: THREE.Color;
          emissive?: THREE.Color;
          emissiveIntensity?: number;
        };
        if (std.color) std.color.setHex(colorHex);
        if (std.emissive) {
          std.emissive.setHex(emissiveHex);
          std.emissiveIntensity = emissiveIntensity;
        }
      };
      // Always keep the underlying scientific material updated so switching aesthetics or awakening color stays accurate
      applyMat(ring.userData.__origMaterial as THREE.Material | undefined);
      // Only tint the live material directly when not in B&W paper veil (ink_paper handles tinting via aestheticStyler)
      if (this.activeVisualAesthetic !== 'ink_paper' || ring.material === ring.userData.__origMaterial) {
        applyMat(ring.material);
      }
    };

    for (const entity of entities) {
      const handle = this.moleculeHandles.get(entity.id);
      if (!handle) continue;

      if (entity.stageIndex === -2) {
        const factorHex = new THREE.Color(
          LIMITING_FACTOR_COLORS[entity.limitingFactor ?? 'atp'] ?? '#34d399'
        ).getHex();
        if (entity.completed) {
          setHaloColors(handle.haloRing, 0x34d399, 0x065f46, 0.48);
          handle.targetProgress = 1;
        } else {
          // Every unvisited station on the Outer Supply Circle shines in its limiting-factor hue
          setHaloColors(handle.haloRing, factorHex, factorHex, 0.96);
          handle.targetProgress = 0;
        }
      } else if (entity.completed) {
        setHaloColors(handle.haloRing, 0x34d399, 0x059669, 0.85);
        handle.targetProgress = 1;
      } else if (activeStageDef && entity.id === activeStageDef.targetEntityId) {
        setHaloColors(handle.haloRing, 0xfbbf24, 0xd97706, 1.05);
        handle.targetProgress = 0;
        if (this.missionGuideBeacon) {
          this.missionGuideBeacon.visible = this.settings.showNavAssist;
          this.missionGuideBeacon.position.set(
            entity.position.x,
            entity.position.y + 2.2,
            entity.position.z
          );
        }
      } else if (entity.stageIndex === -1) {
        setHaloColors(
          handle.haloRing,
          entity.visualKind === 'atp_node' ? 0xfbbf24 : 0xf87171,
          entity.visualKind === 'atp_node' ? 0xb45309 : 0x991b1b,
          0.6
        );
        handle.targetProgress = 0;
      } else {
        setHaloColors(handle.haloRing, 0x64748b, 0x1e293b, 0.25);
        handle.targetProgress = 0;
      }

      // Mark completed mission molecular machines so they burst into multicolor in Ink-on-Paper mode
      handle.group.userData.__structureId = entity.completed ? `mol_done:${entity.id}` : `mol_pending:${entity.id}`;
    }

    if (this.aestheticStyler && this.activeVisualAesthetic === 'ink_paper') {
      this.aestheticStyler.applyToSubtree(
        this.labyrinthGroup,
        this.activeVisualAesthetic,
        this.getAwakenedSet()
      );
    }
  }

  public setWelcomeNpc(kind: ProteinPortraitKind | null, accentColor = '#38bdf8'): void {
    if (this.welcomeNpcHandle) {
      this.welcomeNpcAnchor.remove(this.welcomeNpcHandle.group);
      this.welcomeNpcHandle.dispose();
      this.welcomeNpcHandle = null;
    }
    if (!kind) {
      this.welcomeNpcAnchor.visible = false;
      this.welcomeNpcLight.visible = false;
      return;
    }
    const npc = buildProteinNpcModel(kind, accentColor);
    this.welcomeNpcHandle = npc;
    this.welcomeNpcAnchor.add(npc.group);
    this.aestheticStyler.applyToSubtree(this.welcomeNpcAnchor, this.activeVisualAesthetic);
    this.welcomeNpcAnchor.visible = true;
    this.welcomeNpcLight.color.set(accentColor);
    this.welcomeNpcLight.visible = true;
  }

  public pulseWelcomeNpc(): void {
    if (this.welcomeNpcHandle) {
      this.welcomeNpcHandle.talkPulse = 1;
    }
  }

  public setZoomLevel(level: BiologicalZoomLevel): void {
    if (this.zoomLevel === level) return;
    const dir = getZoomDirection(this.zoomLevel, level);
    this.zoomLevel = level;
    if (dir !== 'same') {
      this.zoomWarpDirection = dir;
      this.zoomWarpLife = this.settings.reducedMotion ? 0.12 : this.zoomWarpDuration;
      const spec = getZoomSpec(level);
      (this.zoomWarpRing.material as THREE.MeshBasicMaterial).color.set(spec.accentColor);
    }
  }

  public setWorldMode(mode: WorldMode, spawnPos?: Vec3, spawnYaw?: number): void {
    this.clearVictoryVisuals();
    this.clearCellDivisionVisuals();
    this.worldMode = mode;
    this.lobbyGroup.visible = mode === 'lobby';
    this.labyrinthGroup.visible = mode === 'mission';
    this.cellDivisionGroup.visible = false;

    if (mode === 'lobby') {
      const defY = Math.max(
        LOBBY_SPAWN_POS.y,
        getLobbyFloorHeight(LOBBY_SPAWN_POS.x, LOBBY_SPAWN_POS.z) + 3.2
      );
      this.playerPos = spawnPos ? { ...spawnPos } : { ...LOBBY_SPAWN_POS, y: defY };
      this.playerYaw = spawnYaw ?? 0;
      this.playerPitch = -0.04;
    } else {
      const sp = spawnPos ? { ...spawnPos } : { x: 0, y: 3.2, z: 24.0 };
      sp.y = Math.max(sp.y, getLabyrinthFloorHeight(sp.x, sp.z, this.activeMissionBiome) + 1.85);
      this.playerPos = sp;
      this.playerYaw = spawnYaw ?? 0;
      this.playerPitch = -0.02;
    }
    this.resetGuideAlertTimers();
    this.applyAtmosphereForCurrentMode();
    this.clearVictoryVisuals();
    this.playerVel = { x: 0, y: 0, z: 0 };
    this.keys.clear();
    this.touchMoveX = 0;
    this.touchMoveZ = 0;
    this.touchMoveY = 0;
    this.updateCameraTransform();
  }

  public setScreenState(state: GameScreenState): void {
    this.screenState = state;
    if (state !== 'playing') {
      this.keys.clear();
      this.touchMoveX = 0;
      this.touchMoveZ = 0;
      this.touchMoveY = 0;
      this.playerVel = { x: 0, y: 0, z: 0 };
      this.isDraggingLook = false;
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
    } else {
      this.updateCameraTransform();
    }
  }

  /**
   * Launches the 3-Act 3D Mission Victory Celebration:
   * Act 1: Deliberate 3D recap sweep across completed stages.
   * Act 2: Lifts & couples all completed complexes into an elevated 3D Schematic Pathway Cascade with directional conduits.
   * Act 3: Slow 360° hero orbit + floating 3D Mission Relic reveal.
   */
  public startVictoryCelebration(
    relic: MissionRelic,
    onProgress: (snap: VictoryCelebrationHudState) => void,
    onComplete: () => void
  ): void {
    this.clearVictoryVisuals();
    this.victoryActive = true;
    this.victoryElapsed = 0;
    this.victoryStartMs = performance.now();
    this.victoryDuration = this.settings.reducedMotion
      ? VICTORY_CELEBRATION_REDUCED_SEC
      : VICTORY_CELEBRATION_DURATION_SEC;
    this.victoryHeroAnchor = {
      x: this.playerPos.x,
      y: Math.max(
        this.playerPos.y,
        getLabyrinthFloorHeight(this.playerPos.x, this.playerPos.z, this.activeMissionBiome) + 1.85
      ),
      z: this.playerPos.z,
    };
    this.victoryHeroBaseYaw = this.playerYaw + this.sensorYawOffset;
    this.victoryLastBurstStage = -1;
    this.victoryLastCascadeBurstStage = -1;
    this.victoryLastHudEmit = 0;
    this.victoryOnProgress = onProgress;
    this.victoryOnComplete = onComplete;
    this.screenState = 'victory_celebration';

    // Hide the yellow guide column so the celebratory scene is clean and dramatic
    if (this.missionGuideBeacon) {
      this.missionGuideBeacon.visible = false;
    }

    // Save original labyrinth position/scale of every mission stage complex so we can couple them into the 3D cascade & restore afterward
    this.victoryOriginalStageTransforms.clear();
    for (const st of this.activeMissionStages) {
      const handle = this.moleculeHandles.get(st.targetEntityId);
      if (handle) {
        this.victoryOriginalStageTransforms.set(st.targetEntityId, {
          pos: handle.group.position.clone(),
          scale: handle.group.scale.clone(),
        });
      }
    }

    // Build luminous 3D Pathway Recap & Cascade Messenger Orb
    const orbGroup = new THREE.Group();
    const coreOrb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.48, 1),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
      })
    );
    const outerAura = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.06, 8, 28),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      })
    );
    const orbLight = new THREE.PointLight(0xfde047, 18, 18, 1.35);
    orbGroup.add(coreOrb, outerAura, orbLight);
    this.scene.add(orbGroup);
    this.victoryOrbGroup = orbGroup;

    // Build elevated 3D Schematic Pathway Cascade sockets & directional arrow conduits
    this.buildVictoryCascadeRig();

    // Build floating 3D Mission Relic mesh (appears during Act 3 360° Hero Orbit)
    const relicGroup = buildRelicModel(relic);
    relicGroup.visible = false;
    relicGroup.scale.setScalar(0.001);
    const relicLight = new THREE.PointLight(relic.hexColor, 20, 14, 1.4);
    relicGroup.add(relicLight);
    this.scene.add(relicGroup);
    this.victoryRelicGroup = relicGroup;

    onProgress({ phase: 'recap', progress: 0, activeRecapStageIndex: 0 });
  }

  private buildVictoryCascadeRig(): void {
    const stageCount = Math.max(1, this.activeMissionStages.length);
    const cascadePositions = computeSchematicCascadePositions(
      stageCount,
      this.victoryHeroAnchor,
      this.victoryHeroBaseYaw
    );

    const group = new THREE.Group();
    group.visible = false;
    this.victoryCascadeSockets = [];
    this.victoryCascadeConduits = [];
    this.victoryCascadeArrowheads = [];

    const isInk = this.activeVisualAesthetic === 'ink_paper';
    const socketColor = isInk ? 0x111113 : 0x38bdf8;
    const conduitColor = isInk ? 0x0ea5e9 : 0x5cd6c8;
    const arrowColor = 0xfbbf24;

    // 1. Schematic 3D docking socket rings & pedestals at every coupled step
    for (let i = 0; i < cascadePositions.length; i++) {
      const p = cascadePositions[i];
      const socketRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.18, 0.085, 10, 32),
        new THREE.MeshBasicMaterial({
          color: socketColor,
          transparent: true,
          opacity: 0.0,
          depthWrite: false,
        })
      );
      socketRing.position.set(p.x, p.y - 0.15, p.z);
      socketRing.rotation.x = Math.PI / 2;
      group.add(socketRing);
      this.victoryCascadeSockets.push(socketRing);

      // Vertical coupling halo pedestal ring below each socket
      const innerHalo = new THREE.Mesh(
        new THREE.CircleGeometry(0.95, 24),
        new THREE.MeshBasicMaterial({
          color: isInk ? 0x38bdf8 : 0x0ea5e9,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      innerHalo.position.set(0, 0, -0.02);
      socketRing.add(innerHalo);
    }

    // 2. Directional 3D conduit tubes + 3D arrowheads coupling Step i -> Step i+1
    for (let i = 0; i < cascadePositions.length - 1; i++) {
      const a = new THREE.Vector3(
        cascadePositions[i].x,
        cascadePositions[i].y,
        cascadePositions[i].z
      );
      const b = new THREE.Vector3(
        cascadePositions[i + 1].x,
        cascadePositions[i + 1].y,
        cascadePositions[i + 1].z
      );
      const mid = a.clone().lerp(b, 0.5);
      mid.y += 0.42;

      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const tubeGeo = new THREE.TubeGeometry(curve, 18, 0.095, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: conduitColor,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      group.add(tubeMesh);
      this.victoryCascadeConduits.push(tubeMesh);

      // Directional 3D cone arrowhead positioned at 62% along the conduit pointing toward Step i+1
      const arrowPos = curve.getPoint(0.62);
      const arrowTan = curve.getTangent(0.62).normalize();
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.62, 10),
        new THREE.MeshBasicMaterial({
          color: arrowColor,
          transparent: true,
          opacity: 0.0,
          depthWrite: false,
        })
      );
      cone.position.copy(arrowPos);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arrowTan);
      group.add(cone);
      this.victoryCascadeArrowheads.push(cone);
    }

    this.scene.add(group);
    this.victoryCascadeGroup = group;
  }

  public skipVictoryCelebration(): void {
    if (!this.victoryActive) return;
    const done = this.victoryOnComplete;
    this.clearVictoryVisuals();
    done?.();
  }

  private clearVictoryVisuals(): void {
    this.victoryActive = false;
    this.victoryOnProgress = null;
    this.victoryOnComplete = null;

    // Restore original labyrinth positions & scales of all stage complexes
    for (const [entityId, saved] of this.victoryOriginalStageTransforms.entries()) {
      const handle = this.moleculeHandles.get(entityId);
      if (handle) {
        handle.group.position.copy(saved.pos);
        handle.group.scale.copy(saved.scale);
      }
    }
    this.victoryOriginalStageTransforms.clear();

    if (this.victoryOrbGroup) {
      this.scene.remove(this.victoryOrbGroup);
      this.victoryOrbGroup = null;
    }
    if (this.victoryRelicGroup) {
      this.scene.remove(this.victoryRelicGroup);
      this.victoryRelicGroup = null;
    }
    if (this.victoryCascadeGroup) {
      this.scene.remove(this.victoryCascadeGroup);
      this.victoryCascadeGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      this.victoryCascadeGroup = null;
    }
    this.victoryCascadeSockets = [];
    this.victoryCascadeConduits = [];
    this.victoryCascadeArrowheads = [];
  }

  /**
   * Launches the Grand Finale 3D Cell Division (Mitosis & Cytokinesis) animation once all
   * 13 missions and 13 artifacts have been collected.
   */
  public startCellDivisionAnimation(
    onProgress: (snap: CellDivisionHudState) => void
  ): void {
    this.clearVictoryVisuals();
    this.clearCellDivisionVisuals();

    this.lobbyGroup.visible = false;
    this.labyrinthGroup.visible = false;
    this.cellDivisionGroup.visible = true;
    this.welcomeNpcAnchor.visible = false;
    this.welcomeNpcLight.visible = false;
    if (this.avatar) {
      this.avatar.firstPersonGroup.visible = false;
      this.avatar.worldGroup.visible = false;
    }

    this.applyAtmosphereForCurrentMode(true);
    this.camera.fov = 58;
    this.camera.updateProjectionMatrix();

    this.buildCellDivisionRig();
    this.aestheticStyler.applyToSubtree(this.cellDivisionGroup, this.activeVisualAesthetic);

    this.divisionActive = true;
    this.divisionStartMs = performance.now();
    this.divisionDuration = this.settings.reducedMotion
      ? CELL_DIVISION_REDUCED_SEC
      : CELL_DIVISION_DURATION_SEC;
    this.divisionShowcaseSec = 0;
    this.divisionLastHudEmit = -1;
    this.divisionCompletionNotified = false;
    this.divisionOnProgress = onProgress;
    this.screenState = 'cell_division';

    onProgress({ phase: 'prophase', progress: 0, showCompletionCard: false });
  }

  public skipCellDivisionAnimation(): void {
    if (!this.divisionActive) return;
    this.divisionStartMs = performance.now() - this.divisionDuration * 1000;
  }

  public clearCellDivisionVisuals(): void {
    this.divisionActive = false;
    this.divisionOnProgress = null;
    this.divisionRig = null;
    this.cellDivisionGroup.visible = false;
    while (this.cellDivisionGroup.children.length > 0) {
      const child = this.cellDivisionGroup.children[0];
      this.cellDivisionGroup.remove(child);
      child.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
    }
  }

  private buildCellDivisionRig(): void {
    const group = this.cellDivisionGroup;

    // Local dramatic bioluminescent rim lights for mitosis showcase
    const keyPt = new THREE.PointLight(0x5eead4, 38, 95, 1.25);
    keyPt.position.set(0, 18, 22);
    const warmPt = new THREE.PointLight(0xfbbf24, 28, 85, 1.3);
    warmPt.position.set(0, -10, 14);
    const violetPt = new THREE.PointLight(0xa78bfa, 22, 85, 1.3);
    violetPt.position.set(0, 14, -22);
    group.add(keyPt, warmPt, violetPt);

    // 1. Unified parent plasma membrane sphere (elongates in anaphase, fades during cleavage)
    const membraneGeo = new THREE.SphereGeometry(12.0, 30, 22);
    const parentMembraneMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.05,
      transparent: true,
      opacity: 0.24,
      bumpMap: this.textures.membraneBump,
      bumpScale: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const parentMembrane = new THREE.Mesh(membraneGeo, parentMembraneMat);
    group.add(parentMembrane);

    // 2. Two daughter cell groups (translucent membrane shells emerging as cleavage completes)
    const createDaughterCell = (tintHex: number) => {
      const dGroup = new THREE.Group();
      const dMat = new THREE.MeshPhysicalMaterial({
        color: tintHex,
        emissive: 0x0f766e,
        emissiveIntensity: 0.42,
        roughness: 0.2,
        metalness: 0.06,
        transparent: true,
        opacity: 0,
        bumpMap: this.textures.membraneBump,
        bumpScale: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const shell = new THREE.Mesh(new THREE.SphereGeometry(10.8, 28, 20), dMat);
      dGroup.add(shell);
      return { dGroup, dMat };
    };

    const leftD = createDaughterCell(0x4fd1c5);
    const rightD = createDaughterCell(0x38bdf8);
    leftD.dGroup.scale.setScalar(0.01);
    rightD.dGroup.scale.setScalar(0.01);
    group.add(leftD.dGroup, rightD.dGroup);

    // 3. Golden Actomyosin Contractile Cleavage Ring + Glowing Central Midbody Bridge
    const contractileRingMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
      roughness: 0.22,
      metalness: 0.28,
      transparent: true,
      opacity: 0,
    });
    const contractileRing = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.06, 10, 42),
      contractileRingMat
    );
    contractileRing.rotation.y = Math.PI / 2;
    group.add(contractileRing);

    const midbodyMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.8,
      roughness: 0.2,
      transparent: true,
      opacity: 0,
    });
    const midbodyBridge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 7.6, 12),
      midbodyMat
    );
    midbodyBridge.rotation.z = Math.PI / 2;
    const midbodyRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.16, 8, 24),
      contractileRingMat
    );
    midbodyRing.rotation.y = Math.PI / 2;
    midbodyBridge.add(midbodyRing);
    midbodyBridge.visible = false;
    group.add(midbodyBridge);

    // 4. Parent Nucleus + 18 Fragmenting Nuclear Envelope Vesicles + Two Reforming Daughter Nuclei
    const parentNucleusMat = new THREE.MeshStandardMaterial({
      color: 0x8b7cf6,
      emissive: 0x5b21b6,
      emissiveIntensity: 0.65,
      roughness: 0.32,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    const parentNucleus = new THREE.Mesh(
      new THREE.IcosahedronGeometry(5.2, 2),
      parentNucleusMat
    );
    group.add(parentNucleus);

    const nuclearEnvelopeVesicles: Array<{
      mesh: THREE.Mesh;
      dir: THREE.Vector3;
      targetSide: -1 | 1;
      phase: number;
    }> = [];
    const vesGeo = new THREE.DodecahedronGeometry(0.48, 0);
    const vesMat = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.8,
      roughness: 0.3,
      transparent: true,
      opacity: 0.78,
    });
    for (let i = 0; i < 18; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 18);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta)
      ).normalize();
      const mesh = new THREE.Mesh(vesGeo, vesMat);
      mesh.visible = false;
      group.add(mesh);
      nuclearEnvelopeVesicles.push({
        mesh,
        dir,
        targetSide: i % 2 === 0 ? -1 : 1,
        phase: i * 0.65,
      });
    }

    const daughterNucGeo = new THREE.IcosahedronGeometry(4.5, 2);
    const daughterNucMat = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.85,
      roughness: 0.28,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const leftNucleus = new THREE.Mesh(daughterNucGeo, daughterNucMat);
    const rightNucleus = new THREE.Mesh(daughterNucGeo, daughterNucMat);
    leftNucleus.scale.setScalar(0.001);
    rightNucleus.scale.setScalar(0.001);
    group.add(leftNucleus, rightNucleus);

    // 5. Two Centrosome Spindle Poles + 16 Radiating Astral Microtubule Rays
    const buildCentrosome = () => {
      const cGroup = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.0, 1),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xf59e0b,
          emissiveIntensity: 1.4,
          roughness: 0.2,
        })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.62, 0.09, 8, 22),
        new THREE.MeshBasicMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: 0.72,
        })
      );
      cGroup.add(core, ring);
      return cGroup;
    };
    const leftCentrosome = buildCentrosome();
    const rightCentrosome = buildCentrosome();
    group.add(leftCentrosome, rightCentrosome);

    const asterRays: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      side: -1 | 1;
      dir: THREE.Vector3;
    }> = [];
    const asterGeo = new THREE.CylinderGeometry(0.025, 0.055, 1, 5);
    for (const side of [-1, 1] as const) {
      for (let r = 0; r < 8; r++) {
        const a = (r / 8) * Math.PI * 2;
        const dir = new THREE.Vector3(side * 0.78, Math.sin(a) * 0.62, Math.cos(a) * 0.62).normalize();
        const mat = new THREE.MeshBasicMaterial({
          color: 0xfde047,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(asterGeo, mat);
        group.add(mesh);
        asterRays.push({ mesh, mat, side, dir });
      }
    }

    // 6. Eight Sister Chromatid Pairs + Glowing Kinetochore Clasps + 16 Microtubule Spindle Fibers
    const chromColors = [0xf472b6, 0x38bdf8, 0xa78bfa, 0x34d399, 0xfbbf24, 0xfb7185, 0x60a5fa, 0x2dd4bf];
    const armGeo = new THREE.CapsuleGeometry(0.24, 1.38, 5, 8);
    const kinetoGeo = new THREE.SphereGeometry(0.27, 10, 8);
    const spindleGeo = new THREE.CylinderGeometry(0.048, 0.048, 1, 6);

    const chromatidPairs: Array<{
      left: THREE.Group;
      right: THREE.Group;
      leftKinetochore: THREE.Mesh;
      rightKinetochore: THREE.Mesh;
      baseY: number;
      baseZ: number;
      scatterX: number;
      scatterY: number;
      scatterZ: number;
    }> = [];
    const spindleFibers: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      side: -1 | 1;
      pairIndex: number;
    }> = [];

    for (let i = 0; i < 8; i++) {
      const theta = (i / 8) * Math.PI * 2;
      const ringR = i % 2 === 0 ? 2.6 : 4.3;
      const baseY = Math.sin(theta) * ringR;
      const baseZ = Math.cos(theta) * ringR;
      const col = chromColors[i % chromColors.length];

      const makeChromatid = (tiltSign: number) => {
        const g = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.78,
          roughness: 0.25,
          metalness: 0.12,
        });
        const upper = new THREE.Mesh(armGeo, mat);
        upper.position.set(tiltSign * 0.22, 0.56, 0);
        upper.rotation.z = -tiltSign * 0.38;
        const lower = new THREE.Mesh(armGeo, mat);
        lower.position.set(tiltSign * 0.22, -0.56, 0);
        lower.rotation.z = tiltSign * 0.38;
        const kin = new THREE.Mesh(
          kinetoGeo,
          new THREE.MeshStandardMaterial({
            color: 0xfef08a,
            emissive: 0xf59e0b,
            emissiveIntensity: 1.4,
            roughness: 0.2,
          })
        );
        kin.position.set(tiltSign * 0.08, 0, 0);
        g.add(upper, lower, kin);
        return { g, kin };
      };

      const leftBuild = makeChromatid(-1);
      const rightBuild = makeChromatid(1);
      group.add(leftBuild.g, rightBuild.g);

      chromatidPairs.push({
        left: leftBuild.g,
        right: rightBuild.g,
        leftKinetochore: leftBuild.kin,
        rightKinetochore: rightBuild.kin,
        baseY,
        baseZ,
        scatterX: Math.sin(i * 2.3) * 2.3,
        scatterY: baseY * 0.72 + Math.cos(i * 1.7) * 1.15,
        scatterZ: baseZ * 0.72 + Math.sin(i * 1.9) * 1.15,
      });

      for (const side of [-1, 1] as const) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(spindleGeo, mat);
        group.add(mesh);
        spindleFibers.push({ mesh, mat, side, pairIndex: i });
      }
    }

    // 7. Rich Partitioning Cytoplasmic Organelles (10 Mitochondria, 6 ER Lamellae, 6 Golgi Stacks, 20 Ribosomes)
    const partitionOrganelles: Array<{
      group: THREE.Group;
      side: -1 | 1;
      startPos: THREE.Vector3;
      endOffset: THREE.Vector3;
      rotSpeed: number;
    }> = [];

    const mitoGeo = new THREE.CapsuleGeometry(0.58, 1.45, 6, 10);
    const mitoMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.72,
      roughness: 0.34,
    });
    const erGeo = new THREE.TorusGeometry(1.55, 0.24, 7, 16, Math.PI * 1.1);
    const erMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0x9a3412,
      emissiveIntensity: 0.55,
      roughness: 0.4,
    });
    const golgiGeo = new THREE.TorusGeometry(1.4, 0.22, 7, 18, Math.PI * 1.25);
    const golgiMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x047857,
      emissiveIntensity: 0.62,
      roughness: 0.32,
    });
    const riboGeo = new THREE.IcosahedronGeometry(0.28, 0);
    const riboMat = new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: 0x0f766e,
      emissiveIntensity: 0.75,
      roughness: 0.28,
    });

    for (const side of [-1, 1] as const) {
      // 5 Mitochondria per daughter hemisphere
      for (let m = 0; m < 5; m++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(mitoGeo, mitoMat);
        body.rotation.set(0.5 + m * 0.7, 0.8 * m, 0.4);
        g.add(body);
        const a = (m / 5) * Math.PI * 2 + (side > 0 ? 0.4 : 0);
        const startPos = new THREE.Vector3(side * (2.6 + (m % 2) * 1.6), Math.sin(a) * 6.4, Math.cos(a) * 6.4);
        const endOffset = new THREE.Vector3(side * (2.2 + (m % 3) * 1.2), Math.sin(a) * 5.2, Math.cos(a) * 5.2);
        group.add(g);
        partitionOrganelles.push({ group: g, side, startPos, endOffset, rotSpeed: 0.45 + m * 0.08 });
      }
      // 3 ER Lamellae sheets per daughter hemisphere
      for (let e = 0; e < 3; e++) {
        const g = new THREE.Group();
        for (let s = 0; s < 2; s++) {
          const sheet = new THREE.Mesh(erGeo, erMat);
          sheet.position.y = (s - 0.5) * 0.55;
          sheet.rotation.x = Math.PI / 2 + 0.25;
          g.add(sheet);
        }
        const a = (e / 3) * Math.PI * 2 + 0.5;
        const startPos = new THREE.Vector3(side * 3.8, Math.sin(a) * 5.4, Math.cos(a) * 5.4);
        const endOffset = new THREE.Vector3(side * 3.1, Math.sin(a) * 4.5, Math.cos(a) * 4.5);
        group.add(g);
        partitionOrganelles.push({ group: g, side, startPos, endOffset, rotSpeed: 0.28 });
      }
      // 3 Golgi cisternae stacks per daughter hemisphere
      for (let gIdx = 0; gIdx < 3; gIdx++) {
        const g = new THREE.Group();
        for (let k = 0; k < 3; k++) {
          const stack = new THREE.Mesh(golgiGeo, golgiMat);
          stack.position.y = (k - 1) * 0.36;
          stack.scale.setScalar(1 - k * 0.14);
          g.add(stack);
        }
        const a = (gIdx / 3) * Math.PI * 2 + 1.2;
        const startPos = new THREE.Vector3(side * 4.2, -3.8 + gIdx * 2.8, Math.cos(a) * 4.4);
        const endOffset = new THREE.Vector3(side * 2.5, -3.6 + gIdx * 2.6, Math.cos(a) * 4.0);
        group.add(g);
        partitionOrganelles.push({ group: g, side, startPos, endOffset, rotSpeed: 0.35 });
      }
      // 10 Ribosome granules per daughter hemisphere
      for (let rb = 0; rb < 10; rb++) {
        const g = new THREE.Group();
        g.add(new THREE.Mesh(riboGeo, riboMat));
        const a = (rb / 10) * Math.PI * 2 + (side > 0 ? 0.3 : 0);
        const rad = 5.4 + (rb % 3) * 1.4;
        const startPos = new THREE.Vector3(side * (1.8 + (rb % 4) * 1.1), Math.sin(a) * rad, Math.cos(a) * rad);
        const endOffset = new THREE.Vector3(side * ((rb % 3) - 1) * 2.4, Math.sin(a) * (rad * 0.78), Math.cos(a) * (rad * 0.78));
        group.add(g);
        partitionOrganelles.push({ group: g, side, startPos, endOffset, rotSpeed: 0.9 });
      }
    }

    // 8. 13 Golden Orbiting Artifact Sparks celebrating all 13 collected relics
    const artifactOrbs: THREE.Mesh[] = [];
    const orbGeo = new THREE.OctahedronGeometry(0.46, 0);
    for (let i = 0; i < 13; i++) {
      const hueColor = chromColors[i % chromColors.length];
      const orb = new THREE.Mesh(
        orbGeo,
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: hueColor,
          emissiveIntensity: 1.45,
          roughness: 0.18,
          metalness: 0.3,
        })
      );
      group.add(orb);
      artifactOrbs.push(orb);
    }

    this.divisionRig = {
      parentMembrane,
      parentMembraneMat,
      leftDaughterGroup: leftD.dGroup,
      rightDaughterGroup: rightD.dGroup,
      leftDaughterMat: leftD.dMat,
      rightDaughterMat: rightD.dMat,
      contractileRing,
      contractileRingMat,
      midbodyBridge,
      midbodyMat,
      parentNucleus,
      parentNucleusMat,
      nuclearEnvelopeVesicles,
      leftNucleus,
      rightNucleus,
      leftCentrosome,
      rightCentrosome,
      asterRays,
      chromatidPairs,
      spindleFibers,
      partitionOrganelles,
      artifactOrbs,
    };
  }

  public setCompletedMissions(ids: string[]): void {
    const prevKey = this.completedMissionIds.join(',');
    const nextKey = ids.join(',');
    if (prevKey !== nextKey) {
      this.completedMissionIds = [...ids];
      this.missionCompletedInLobby = ids.length > 0;
      this.rebuildLobbyOrganelles();
    }
  }

  public setInspectedStructures(ids: string[]): void {
    const prevKey = this.inspectedStructureIds.join(',');
    const nextKey = ids.join(',');
    if (prevKey !== nextKey) {
      this.inspectedStructureIds = [...ids];
      this.refreshColorAwakening();
    }
  }

  public triggerStructureColorBurst(structureId: string): void {
    const nm = this.nonMissionHandles.find((h) => h.def.id === structureId);
    if (nm) {
      this.spawnInteractionBurst(nm.def.position, true, 'scanner');
      return;
    }
    const mem = this.membraneInspectables.find((m) => m.id === structureId);
    if (mem) {
      this.spawnInteractionBurst(mem.position, true, 'scanner');
      return;
    }
    const org = ORGANELLES.find((o) => o.id === structureId);
    if (org) {
      this.spawnInteractionBurst(org.position, true, 'catalyst');
    }
  }

  private getAwakenedSet(): Set<string> {
    const set = getAwakenedStructureIds(this.completedMissionIds, this.inspectedStructureIds);
    for (const ent of this.moleculeEntities) {
      if (ent.completed) {
        set.add(`mol_done:${ent.id}`);
      }
    }
    return set;
  }

  private refreshColorAwakening(): void {
    const awakened = this.getAwakenedSet();
    for (const track of this.highwayTrackRefs) {
      if (track.from && track.to) {
        track.mesh.userData.__awakenedTrack = shouldCytoskeletonTrackAwaken(
          track.from,
          track.to,
          awakened
        );
      } else {
        track.mesh.userData.__awakenedTrack = awakened.has('cytoskeleton');
      }
    }
    if (this.aestheticStyler) {
      this.aestheticStyler.applyToSubtree(this.lobbyGroup, this.activeVisualAesthetic, awakened);
      this.aestheticStyler.applyToSubtree(this.labyrinthGroup, this.activeVisualAesthetic, awakened);
    }
  }

  private resetGuideAlertTimers(): void {
    this.guideTimeSinceProgressSec = 0;
    this.guideIdleSec = 0;
    this.guideLastPosInitialized = false;
    this.guideMovingAwaySec = 0;
    this.guidePrevDistToTarget = 0;
    this.guideAlertState = {
      stage: 'gray',
      isGreenHint: false,
      isRedAlert: false,
      urgency: 0,
      reason: 'normal',
      distanceToTarget: 0,
    };
  }

  private isNonInteractiveProblemActor(kind: ProblemActor['kind']): boolean {
    return (
      kind === 'radiation_beam' ||
      kind === 'cytochrome_orb' ||
      kind === 'caspase_escort' ||
      kind === 'caspase_worker' ||
      kind === 'cell_debris'
    );
  }

  private resetLobbyOrganelleDismantleVisuals(): void {
    for (const h of this.organelleHandles) {
      h.group.scale.setScalar(1.0);
    }
  }

  public syncProblemsState(state: ProblemsSimulationState | null): void {
    this.problemsActiveState = state;
    if (!state) {
      this.problemsGroup.visible = false;
      this.problemShieldMesh.visible = false;
      for (const entry of this.problemActorVisuals.values()) {
        this.problemsGroup.remove(entry.group);
        this.problemsGroup.remove(entry.hitProxy);
      }
      this.problemActorVisuals.clear();
      this.resetLobbyOrganelleDismantleVisuals();
      return;
    }

    if (state.scenarioId !== 'apoptosis_protocol' || state.subPhase === 0) {
      this.resetLobbyOrganelleDismantleVisuals();
    }

    this.problemsGroup.visible = true;
    this.problemShieldMesh.visible = state.shieldActiveSec > 0;
    if (state.shieldActiveSec > 0) {
      this.problemShieldMesh.position.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);
    }

    const activeIds = new Set<string>();
    for (const actor of state.actors) {
      if (!actor.active) continue;
      activeIds.add(actor.id);
      let entry = this.problemActorVisuals.get(actor.id);
      if (!entry) {
        entry = this.createProblemActorVisual(actor);
        this.problemsGroup.add(entry.group);
        this.problemsGroup.add(entry.hitProxy);
        this.problemActorVisuals.set(actor.id, entry);
      }
      entry.actor = actor;
      if (actor.kind === 'radiation_beam') {
        _beamStart.set(actor.position.x, actor.position.y, actor.position.z);
        _beamEnd.set(actor.targetPosition.x, actor.targetPosition.y, actor.targetPosition.z);
        const maxLife = Math.max(0.5, actor.maxLifeSec ?? 3.2);
        const age = Math.max(0, maxLife - actor.lifeSec);
        // Fast piercing strike extension from outside the plasma membrane into the Nucleus/DNA!
        const strikeFrac = Math.min(1, age / 0.28);
        // When shield is active, deflect rays short of the DNA target
        const shieldStopFrac = state.shieldActiveSec > 0 ? 0.72 : 1.0;
        const tipFrac = strikeFrac * shieldStopFrac;
        _beamDir.subVectors(_beamEnd, _beamStart);
        const fullLen = Math.max(1, _beamDir.length());
        const activeLen = Math.max(2, fullLen * tipFrac);
        _beamDir.normalize();
        _beamMid.copy(_beamStart).addScaledVector(_beamDir, activeLen * 0.5);
        _beamQuat.setFromUnitVectors(_upAxis, _beamDir);
        entry.group.position.copy(_beamMid);
        entry.group.quaternion.copy(_beamQuat);
        entry.group.scale.set(1, activeLen, 1);
      } else {
        entry.group.position.set(actor.position.x, actor.position.y, actor.position.z);
        entry.hitProxy.position.set(actor.position.x, actor.position.y, actor.position.z);
      }
    }

    for (const [id, entry] of this.problemActorVisuals.entries()) {
      if (!activeIds.has(id)) {
        this.problemsGroup.remove(entry.group);
        this.problemsGroup.remove(entry.hitProxy);
        this.problemActorVisuals.delete(id);
      }
    }
  }

  /**
   * Fires a short glowing 3D defensive energy pulse beam from the player toward a targeted crisis actor
   * (virion, DNA break, mitochondrial pore, or caspase node) for crisp visual shooting/activation feedback.
   */
  public spawnCrisisBeam(targetPos: Vec3, accentHex = '#38bdf8'): void {
    const start = new THREE.Vector3(
      this.playerPos.x,
      this.playerPos.y - 0.35,
      this.playerPos.z
    );
    const end = new THREE.Vector3(targetPos.x, targetPos.y, targetPos.z);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = Math.max(1, dir.length());
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    dir.normalize();

    const colorNum = Number.parseInt(accentHex.replace('#', ''), 16);
    const beamMat = new THREE.MeshBasicMaterial({
      color: Number.isFinite(colorNum) ? colorNum : 0x38bdf8,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const beamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.38, len, 8, 1, true),
      beamMat
    );
    beamMesh.position.copy(mid);
    beamMesh.quaternion.setFromUnitVectors(_upAxis, dir);
    beamMesh.userData.__aestheticSkip = true;
    beamMesh.raycast = () => {};
    this.problemsGroup.add(beamMesh);
    this.crisisBeams.push({ mesh: beamMesh, life: 0.28, maxLife: 0.28 });
  }

  private createProblemActorVisual(actor: ProblemActor): {
    group: THREE.Group;
    hitProxy: THREE.Mesh;
    actor: ProblemActor;
  } {
    const g = new THREE.Group();
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const proxy = new THREE.Mesh(
      new THREE.SphereGeometry(Math.max(4.5, actor.radius * 1.35), 8, 8),
      hitMat
    );
    proxy.userData = { problemActorId: actor.id };

    if (actor.kind === 'virion') {
      const capsid = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.6, 1),
        new THREE.MeshStandardMaterial({
          color: 0xf43f5e,
          emissive: 0x9f1239,
          emissiveIntensity: 1.05,
          roughness: 0.28,
        })
      );
      g.add(capsid);
      const spikeGeo = new THREE.ConeGeometry(0.45, 2.2, 6);
      const spikeMat = new THREE.MeshStandardMaterial({
        color: 0xfda4af,
        emissive: 0xe11d48,
        emissiveIntensity: 0.9,
        roughness: 0.25,
      });
      const dirs = [
        [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0],
        [0, 0, 1], [0, 0, -1], [0.7, 0.7, 0], [-0.7, -0.7, 0],
      ];
      for (const [dx, dy, dz] of dirs) {
        const sp = new THREE.Mesh(spikeGeo, spikeMat);
        const v = new THREE.Vector3(dx, dy, dz).normalize();
        sp.position.copy(v).multiplyScalar(3.1);
        sp.quaternion.setFromUnitVectors(_upAxis, v);
        g.add(sp);
      }
      const aura = new THREE.Mesh(
        new THREE.TorusGeometry(4.2, 0.16, 6, 22),
        new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.65 })
      );
      g.add(aura);
    } else if (actor.kind === 'radiation_beam') {
      // Composite ionizing electromagnetic ray: white-yellow core bolt + sinusoidal wave helix + outer UV-amber sheath + entry/impact flares
      const coreBolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.58, 1, 8, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      coreBolt.userData.__aestheticSkip = true;

      const wavePts: THREE.Vector3[] = [];
      const waveSegs = 32;
      for (let w = 0; w <= waveSegs; w++) {
        const u = w / waveSegs;
        const y = -0.5 + u;
        const amp = 1.15;
        wavePts.push(
          new THREE.Vector3(Math.sin(u * Math.PI * 14) * amp, y, Math.cos(u * Math.PI * 14) * 0.55)
        );
      }
      const waveHelix = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wavePts), 42, 0.24, 6, false),
        new THREE.MeshBasicMaterial({
          color: 0xfde047,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
        })
      );
      waveHelix.userData.__aestheticSkip = true;
      waveHelix.userData.__isWaveHelix = true;

      const outerSheath = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 1.85, 1, 10, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.32,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      outerSheath.userData.__aestheticSkip = true;

      const impactFlare = new THREE.Mesh(
        new THREE.TorusGeometry(2.6, 0.26, 8, 20),
        new THREE.MeshBasicMaterial({
          color: 0xf97316,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        })
      );
      impactFlare.rotation.x = Math.PI / 2;
      impactFlare.position.y = 0.5;
      impactFlare.scale.set(1, 1, 0.04);
      impactFlare.userData.__aestheticSkip = true;

      g.add(coreBolt, waveHelix, outerSheath, impactFlare);
      proxy.scale.setScalar(0.01);
    } else if (actor.kind === 'dna_break') {
      // Fractured double-helix DNA segment (two snapped helix halves tilted apart + glowing orange lightning spark)
      const strandMatA = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 1.0,
        roughness: 0.28,
      });
      const strandMatB = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x059669,
        emissiveIntensity: 1.0,
        roughness: 0.28,
      });
      const rungGeo = new THREE.CylinderGeometry(0.11, 0.11, 1.5, 6);
      rungGeo.rotateZ(Math.PI / 2);
      const rungMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const beadGeo = new THREE.SphereGeometry(0.34, 8, 8);

      const leftHalf = new THREE.Group();
      leftHalf.position.set(-1.35, 0.25, 0);
      leftHalf.rotation.z = 0.28;
      const rightHalf = new THREE.Group();
      rightHalf.position.set(1.35, -0.25, 0);
      rightHalf.rotation.z = -0.28;

      for (let s = 0; s < 4; s++) {
        const xOff = (s - 1.5) * 0.72;
        const twist = s * 0.85;
        for (const half of [leftHalf, rightHalf]) {
          const b1 = new THREE.Mesh(beadGeo, strandMatA);
          b1.position.set(xOff, Math.cos(twist) * 0.78, Math.sin(twist) * 0.78);
          const b2 = new THREE.Mesh(beadGeo, strandMatB);
          b2.position.set(xOff, -Math.cos(twist) * 0.78, -Math.sin(twist) * 0.78);
          const rung = new THREE.Mesh(rungGeo, rungMat);
          rung.position.set(xOff, 0, 0);
          rung.rotation.z = Math.PI / 2;
          rung.rotation.x = twist;
          half.add(b1, b2, rung);
        }
      }

      const crackSpark = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.15, 0),
        new THREE.MeshStandardMaterial({
          color: 0xf97316,
          emissive: 0xea580c,
          emissiveIntensity: 1.65,
          roughness: 0.18,
        })
      );
      const warnRing = new THREE.Mesh(
        new THREE.TorusGeometry(3.4, 0.22, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85 })
      );
      warnRing.rotation.x = Math.PI / 2;
      g.add(leftHalf, rightHalf, crackSpark, warnRing);
      g.traverse((ch) => {
        ch.userData.__aestheticSkip = true;
      });
    } else if (actor.kind === 'mito_pore') {
      // BAX/BAK outer-membrane release pore ring + 6 protein barrel subunits + glowing golden cytochrome aperture
      const poreRing = new THREE.Mesh(
        new THREE.TorusGeometry(3.3, 0.58, 10, 24),
        new THREE.MeshStandardMaterial({
          color: 0xfb923c,
          emissive: 0xea580c,
          emissiveIntensity: 1.25,
          roughness: 0.25,
        })
      );
      const subunitGeo = new THREE.CylinderGeometry(0.45, 0.45, 1.35, 8);
      const subunitMat = new THREE.MeshStandardMaterial({
        color: 0xfdba74,
        emissive: 0xc2410c,
        emissiveIntensity: 0.95,
        roughness: 0.3,
      });
      for (let s = 0; s < 6; s++) {
        const a = (s / 6) * Math.PI * 2;
        const sub = new THREE.Mesh(subunitGeo, subunitMat);
        sub.position.set(Math.cos(a) * 3.3, Math.sin(a) * 3.3, 0);
        sub.rotation.x = Math.PI / 2;
        g.add(sub);
      }
      const aperture = new THREE.Mesh(
        new THREE.SphereGeometry(1.55, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.88 })
      );
      g.add(poreRing, aperture);
      g.traverse((ch) => {
        ch.userData.__aestheticSkip = true;
      });
    } else if (actor.kind === 'cytochrome_orb') {
      const orb = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.82, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xf59e0b,
          emissiveIntensity: 1.75,
        })
      );
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(1.4, 10, 10),
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.3,
          depthWrite: false,
        })
      );
      g.add(orb, halo);
      g.traverse((ch) => {
        ch.userData.__aestheticSkip = true;
      });
      proxy.scale.setScalar(0.01);
    } else if (
      actor.kind === 'caspase_node' ||
      actor.kind === 'caspase_escort' ||
      actor.kind === 'caspase_worker'
    ) {
      // Active 7-spoke apoptosome / executioner caspase cleavage wheel
      const isEscort = actor.kind === 'caspase_escort';
      const isWorker = actor.kind === 'caspase_worker';
      const hub = new THREE.Mesh(
        new THREE.TorusGeometry(3.4, 0.38, 8, 28),
        new THREE.MeshStandardMaterial({
          color: isEscort ? 0xc084fc : 0xe879f9,
          emissive: isEscort ? 0x9333ea : 0xc026d3,
          emissiveIntensity: 1.45,
        })
      );
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.3, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfdf4ff,
          emissive: 0xd946ef,
          emissiveIntensity: 1.6,
          roughness: 0.18,
        })
      );
      g.add(hub, core);
      const spokeGeo = new THREE.BoxGeometry(0.42, 3.1, 0.42);
      const spokeMat = new THREE.MeshStandardMaterial({
        color: 0xf0abfc,
        emissive: 0xa855f7,
        emissiveIntensity: 1.2,
      });
      for (let s = 0; s < 7; s++) {
        const a = (s / 7) * Math.PI * 2;
        const spoke = new THREE.Mesh(spokeGeo, spokeMat);
        spoke.position.set(Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0);
        spoke.rotation.z = a - Math.PI / 2;
        g.add(spoke);
      }
      if (isEscort) {
        const guideHalo = new THREE.Mesh(
          new THREE.TorusGeometry(4.65, 0.18, 6, 24),
          new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.82,
            depthWrite: false,
          })
        );
        g.add(guideHalo);
      }
      if (isWorker) {
        const bladeRing = new THREE.Mesh(
          new THREE.TorusGeometry(4.3, 0.2, 6, 22),
          new THREE.MeshBasicMaterial({
            color: 0xf43f5e,
            transparent: true,
            opacity: 0.78,
            depthWrite: false,
          })
        );
        bladeRing.rotation.x = Math.PI * 0.35;
        bladeRing.userData.__isCleavageBlade = true;
        g.add(bladeRing);
      }
      g.traverse((ch) => {
        ch.userData.__aestheticSkip = true;
      });
      if (isEscort || isWorker) {
        proxy.scale.setScalar(0.01);
      }
    } else if (actor.kind === 'cell_debris') {
      // Translucent membrane-wrapped apoptotic bleb fragment
      const blebShell = new THREE.Mesh(
        new THREE.SphereGeometry(1.65, 10, 10),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.48,
          depthWrite: false,
        })
      );
      const innerChunk = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.85, 0),
        new THREE.MeshStandardMaterial({
          color: 0xe879f9,
          emissive: 0x9333ea,
          emissiveIntensity: 1.2,
          roughness: 0.3,
        })
      );
      g.add(blebShell, innerChunk);
      g.traverse((ch) => {
        ch.userData.__aestheticSkip = true;
      });
      proxy.scale.setScalar(0.01);
    } else {
      // disassembly_node: Nuclear Lamina & Condensed Chromatin Cleavage Cluster around the Nucleus
      const laminaRingA = new THREE.Mesh(
        new THREE.TorusGeometry(2.65, 0.26, 8, 22),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 1.35,
          roughness: 0.25,
        })
      );
      const laminaRingB = new THREE.Mesh(
        new THREE.TorusGeometry(2.65, 0.26, 8, 22),
        new THREE.MeshStandardMaterial({
          color: 0x818cf8,
          emissive: 0x4f46e5,
          emissiveIntensity: 1.3,
          roughness: 0.25,
        })
      );
      laminaRingB.rotation.y = Math.PI / 2;
      const chromatinCore = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.85, 1),
        new THREE.MeshStandardMaterial({
          color: 0xc084fc,
          emissive: 0x7e22ce,
          emissiveIntensity: 1.2,
          roughness: 0.3,
        })
      );
      const cleavageHalo = new THREE.Mesh(
        new THREE.TorusGeometry(4.2, 0.24, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.85 })
      );
      g.add(laminaRingA, laminaRingB, chromatinCore, cleavageHalo);
      g.traverse((ch) => {
        ch.userData.__aestheticSkip = true;
      });
    }

    return { group: g, hitProxy: proxy, actor };
  }

  /**
   * Starts the 3-beat 3D Victory or Failure ending animation for a Problems Mode crisis.
   */
  public startProblemCinematic(
    scenarioId: ProblemScenarioId,
    outcome: ProblemCinematicOutcome,
    onProgress: (frame: ProblemCinematicFrame) => void
  ): void {
    this.problemCinematicActive = true;
    this.problemCinematicScenario = scenarioId;
    this.problemCinematicOutcome = outcome;
    this.problemCinematicElapsed = 0;
    this.problemCinematicPostOrbitSec = 0;
    this.problemCinematicLastEmit = -1;
    this.problemCinematicFinished = false;
    this.problemCinematicOnProgress = onProgress;

    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    this.resetLobbyOrganelleDismantleVisuals();
    this.lobbyGroup.visible = true;
    this.labyrinthGroup.visible = false;
    this.cellDivisionGroup.visible = false;
    this.problemsGroup.visible = false;
    if (this.waypointBeam) this.waypointBeam.visible = false;
    if (this.lobbyGuideThreadLine) this.lobbyGuideThreadLine.visible = false;
    for (const bead of this.lobbyGuideBeads) bead.visible = false;
    for (const seg of this.lobbyGuideCordSegs) seg.visible = false;
    if (this.avatar) {
      this.avatar.firstPersonGroup.visible = false;
      this.avatar.worldGroup.visible = false;
    }
    this.problemCinematicRig.start(scenarioId, outcome);

    const initialFrame = computeProblemCinematicFrame(
      scenarioId,
      outcome,
      0,
      this.settings.reducedMotion
    );
    this.problemCinematicRig.update(initialFrame, this.elapsedSec);
    const camPose = computeProblemCinematicCameraPose(initialFrame);
    this.camera.position.set(camPose.position.x, camPose.position.y, camPose.position.z);
    this.camera.lookAt(camPose.lookAt.x, camPose.lookAt.y, camPose.lookAt.z);
    onProgress(initialFrame);
  }

  public skipProblemCinematic(): void {
    if (!this.problemCinematicActive) return;
    const dur = this.settings.reducedMotion
      ? PROBLEM_CINEMATIC_REDUCED_SEC
      : PROBLEM_CINEMATIC_DURATION_SEC;
    this.problemCinematicElapsed = dur;
    this.problemCinematicFinished = true;
    const finalFrame = computeProblemCinematicFrame(
      this.problemCinematicScenario,
      this.problemCinematicOutcome,
      dur,
      this.settings.reducedMotion
    );
    this.problemCinematicRig.update(finalFrame, this.elapsedSec);
    this.problemCinematicOnProgress?.(finalFrame);
  }

  public clearProblemCinematic(): void {
    this.problemCinematicActive = false;
    this.problemCinematicFinished = false;
    this.problemCinematicPostOrbitSec = 0;
    this.problemCinematicOnProgress = null;
    this.problemCinematicRig?.stop();
  }

  public setWaypointOrganelle(id: OrganelleId | null): void {
    if (id !== this.guideLastWaypointId) {
      this.guideLastWaypointId = id;
      this.resetGuideAlertTimers();
    }
    this.waypointOrganelleId = id;
    if (!id) {
      this.waypointBeam.visible = false;
      if (this.lobbyGuideThreadLine) this.lobbyGuideThreadLine.visible = false;
      for (const bead of this.lobbyGuideBeads) bead.visible = false;
      for (const seg of this.lobbyGuideCordSegs) seg.visible = false;
      return;
    }
    const org = ORGANELLES.find((o) => o.id === id);
    if (org) {
      this.waypointBeam.position.set(org.position.x, org.position.y + 12.0, org.position.z);
      this.waypointBeam.visible = this.settings.showNavAssist;
    }
  }

  public navigateNearOrganelle(id: OrganelleId): void {
    const org = ORGANELLES.find((o) => o.id === id);
    if (!org || this.worldMode !== 'lobby') return;
    // Place player on a clear open 3D swimming approach vector at the organelle's elevation
    const dir = new THREE.Vector3(org.position.x, 0, org.position.z);
    if (dir.lengthSq() < 0.1) dir.set(0, 0, 1);
    dir.normalize();
    const approachDist = org.radius + 11.5;
    const rawPos: Vec3 = {
      x: org.position.x - dir.x * approachDist,
      y: Math.max(4.5, org.position.y - 0.4),
      z: org.position.z - dir.z * approachDist,
    };
    if (id === 'nucleus') {
      rawPos.x = 0;
      rawPos.z = org.position.z + approachDist;
    }
    this.playerPos = resolveLobbyCollision(rawPos, 1.1, CELL_RADIUS, this.organelleColliders, 1.8, 48.0);
    this.playerVel = { x: 0, y: 0, z: 0 };
    this.playerYaw = Math.atan2(
      -(org.position.x - this.playerPos.x),
      -(org.position.z - this.playerPos.z)
    );
    const dy = org.position.y - this.playerPos.y;
    const horiz = Math.max(1, Math.hypot(org.position.x - this.playerPos.x, org.position.z - this.playerPos.z));
    this.playerPitch = Math.max(-0.5, Math.min(0.5, Math.atan2(dy, horiz)));
    this.resetGuideAlertTimers();
    this.updateCameraTransform();
  }

  public teleportToLabyrinthPosition(pos: Vec3, yaw: number): void {
    if (this.worldMode !== 'mission') return;
    this.playerPos = { ...pos };
    this.playerYaw = yaw;
    this.playerPitch = -0.02;
    this.resetGuideAlertTimers();
    this.updateCameraTransform();
  }

  public recenterView(): void {
    this.playerPitch = 0;
    this.sensorYawOffset = 0;
    this.sensorPitchOffset = 0;
    if (this.worldMode === 'lobby' && this.waypointOrganelleId) {
      const org = ORGANELLES.find((o) => o.id === this.waypointOrganelleId);
      if (org) {
        this.playerYaw = Math.atan2(
          -(org.position.x - this.playerPos.x),
          -(org.position.z - this.playerPos.z)
        );
      }
    } else if (this.worldMode === 'mission') {
      const stage = this.activeMissionStages[this.activeMissionStageIndex];
      const target = stage && this.moleculeEntities.find((e) => e.id === stage.targetEntityId);
      if (target) {
        this.playerYaw = Math.atan2(
          -(target.position.x - this.playerPos.x),
          -(target.position.z - this.playerPos.z)
        );
      }
    }
    this.updateCameraTransform();
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
    if (this.settings.reducedMotion || this.isSoftwareGl) {
      this.aerialBlend = mode === 'aerial' ? 1 : 0;
    }
    this.updateCameraTransform();
  }

  public setSelectedTool(tool: MolecularToolId): void {
    if (this.avatar) {
      setAvatarToolColor(this.avatar, tool);
    }
  }

  public setVideoAutopilotActive(active: boolean): void {
    this.videoAutopilotActive = active;
    if (active) {
      this.playerVel.x = 0;
      this.playerVel.y = 0;
      this.playerVel.z = 0;
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
    }
  }

  public stepVideoAutopilot(
    targetPos: Vec3,
    dt: number,
    speedMultiplier = 1
  ): { arrived: boolean; distance: number } {
    const res = computeVideoAutopilotPose(
      this.playerPos,
      this.playerYaw,
      this.playerPitch,
      targetPos,
      dt,
      speedMultiplier
    );
    this.playerPos.x = res.position.x;
    this.playerPos.y = res.position.y;
    this.playerPos.z = res.position.z;
    this.playerYaw = res.yaw;
    this.playerPitch = res.pitch;
    this.updateCameraTransform();
    return { arrived: res.arrived, distance: res.distanceToVantage };
  }

  private applyAtmosphereForCurrentMode(isCellDivision = false): void {
    const preset = AESTHETIC_ATMOSPHERE[this.activeVisualAesthetic];
    let bgHex = preset.lobbyBackground;
    let fogHex = preset.lobbyFog;
    let fogDensity = preset.lobbyFogDensity;

    const inMission = !isCellDivision && this.worldMode === 'mission';
    this.aestheticStyler.setActiveBiome(inMission ? this.activeMissionBiome : null);

    if (isCellDivision) {
      bgHex =
        this.activeVisualAesthetic === 'ink_paper'
          ? 0xf6f3ea
          : this.activeVisualAesthetic === 'cosmic_space'
            ? 0x040214
            : 0x05111b;
      fogHex = bgHex;
      fogDensity = this.activeVisualAesthetic === 'ink_paper' ? 0.0046 : 0.0062;
    } else if (inMission) {
      bgHex = getMissionAtmosphereHex(this.activeVisualAesthetic, this.activeMissionBiome);
      fogHex = bgHex;
      fogDensity = preset.missionFogDensity;
    }

    // Tailor scene lighting temperature to the active cellular compartment
    if (this.hemiLight && this.keyLight && this.rimLight) {
      if (inMission) {
        const biomeLight = BIOME_LIGHTING_PROFILES[this.activeMissionBiome];
        const blend = this.activeVisualAesthetic === 'ink_paper' ? 0.32 : 0.78;
        this.hemiLight.color
          .setHex(preset.hemiSky)
          .lerp(new THREE.Color(biomeLight.hemiSky), blend);
        this.hemiLight.groundColor
          .setHex(preset.hemiGround)
          .lerp(new THREE.Color(biomeLight.hemiGround), blend);
        this.keyLight.color
          .setHex(preset.keyColor)
          .lerp(new THREE.Color(biomeLight.keyColor), blend * 0.85);
        this.rimLight.color
          .setHex(preset.rimColor)
          .lerp(new THREE.Color(biomeLight.rimColor), blend);
      } else {
        this.hemiLight.color.setHex(preset.hemiSky);
        this.hemiLight.groundColor.setHex(preset.hemiGround);
        this.keyLight.color.setHex(preset.keyColor);
        this.rimLight.color.setHex(preset.rimColor);
      }
    }

    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(fogHex, fogDensity);
    this.aestheticStyler.syncInkFog(fogHex, fogDensity);
    this.aestheticStyler.cosmicBackdropGroup.visible = preset.showCosmicBackdrop;
  }

  public applyVisualAesthetic(mode: VisualAestheticMode): void {
    this.activeVisualAesthetic = mode;
    const preset = AESTHETIC_ATMOSPHERE[mode];

    if (this.hemiLight) {
      this.hemiLight.color.setHex(preset.hemiSky);
      this.hemiLight.groundColor.setHex(preset.hemiGround);
      this.hemiLight.intensity = preset.hemiIntensity;
    }
    if (this.keyLight) {
      this.keyLight.color.setHex(preset.keyColor);
      this.keyLight.intensity = preset.keyIntensity;
    }
    if (this.rimLight) {
      this.rimLight.color.setHex(preset.rimColor);
      this.rimLight.intensity = preset.rimIntensity;
    }

    this.renderer.toneMappingExposure = preset.exposureScale * this.settings.brightness;
    this.applyAtmosphereForCurrentMode(this.screenState === 'cell_division');

    const awakened = this.getAwakenedSet();
    for (const track of this.highwayTrackRefs) {
      if (track.from && track.to) {
        track.mesh.userData.__awakenedTrack = shouldCytoskeletonTrackAwaken(
          track.from,
          track.to,
          awakened
        );
      } else {
        track.mesh.userData.__awakenedTrack = awakened.has('cytoskeleton');
      }
    }

    this.aestheticStyler.applyToSubtree(this.lobbyGroup, mode, awakened);
    this.aestheticStyler.applyToSubtree(this.labyrinthGroup, mode, awakened);
    this.aestheticStyler.applyToSubtree(this.cellDivisionGroup, mode);
    this.aestheticStyler.applyToSubtree(this.welcomeNpcAnchor, mode);
    if (this.avatar) {
      this.aestheticStyler.applyToSubtree(this.avatar.worldGroup, mode);
      this.aestheticStyler.applyToSubtree(this.avatar.firstPersonGroup, mode);
    }
    if (this.ambientMesh) {
      this.aestheticStyler.applyToSubtree(this.ambientMesh, mode);
    }
    if (this.ambientMacroMesh) {
      this.aestheticStyler.applyToSubtree(this.ambientMacroMesh, mode);
    }
    if (this.ambientMicroPoints) {
      this.aestheticStyler.applyToSubtree(this.ambientMicroPoints, mode);
    }
  }

  public updateSettings(next: GameSettings): void {
    const prevAesthetic = this.activeVisualAesthetic;
    this.settings = { ...next };
    this.cameraMode = next.cameraMode ?? 'first_person';
    if (next.reducedMotion) {
      this.aerialBlend = this.cameraMode === 'aerial' ? 1 : 0;
    }
    this.camera.fov = next.fov;
    this.camera.updateProjectionMatrix();
    const targetAesthetic = next.visualAesthetic ?? 'ink_paper';
    if (targetAesthetic !== prevAesthetic) {
      this.applyVisualAesthetic(targetAesthetic);
    } else {
      const preset = AESTHETIC_ATMOSPHERE[this.activeVisualAesthetic];
      this.renderer.toneMappingExposure = preset.exposureScale * next.brightness;
    }
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && next.graphicsPreset !== 'low';
    this.applyResolutionScale();
    if (this.waypointOrganelleId) {
      this.waypointBeam.visible = next.showNavAssist;
    }
    if (this.missionGuideBeacon) {
      this.missionGuideBeacon.visible = next.showNavAssist;
    }
    // Scale all three cytosolic particle layers cleanly by graphics preset
    const budgets = getCytosolParticleBudgets(next.graphicsPreset, this.isSoftwareGl);
    if (this.ambientMesh) {
      this.ambientMesh.count = budgets.primaryCount;
    }
    if (this.ambientMacroMesh) {
      this.ambientMacroMesh.count = budgets.macroCount;
    }
    if (this.ambientMicroPoints) {
      this.ambientMicroActiveCount = budgets.microCount;
      this.ambientMicroPoints.geometry.setDrawRange(0, budgets.microCount);
    }
  }

  private applyResolutionScale(): void {
    if (this.isSoftwareGl) {
      this.renderer.setPixelRatio(1);
      return;
    }
    const baseDpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = this.settings.resolutionScale * (this.settings.autoResolution ? this.autoScaleFactor : 1);
    const clamped = Math.max(0.5, Math.min(2.25, baseDpr * scale));
    this.renderer.setPixelRatio(clamped);
  }

  public setPowerUpMultipliers(mults: PlayerPowerUpMultipliers): void {
    this.powerUpTarget = { ...mults };
  }

  public setTouchMove(vx: number, vz: number): void {
    this.touchMoveX = Math.max(-1, Math.min(1, vx));
    this.touchMoveZ = Math.max(-1, Math.min(1, vz));
  }

  public setTouchVertical(vy: number): void {
    this.touchMoveY = Math.max(-1, Math.min(1, vy));
  }

  public addTouchLook(dx: number, dy: number): void {
    if (this.screenState !== 'playing') return;
    const sens = 0.0026 * this.settings.touchLookSensitivity * this.settings.cameraSensitivity;
    this.playerYaw -= dx * sens;
    this.playerPitch = Math.max(-1.25, Math.min(1.25, this.playerPitch - dy * sens));
  }

  public applySensorLook(yawRad: number, pitchRad: number, mode: SensorNavigationMode): void {
    if (this.screenState !== 'playing' || mode === 'touch_only') {
      this.sensorYawOffset = 0;
      this.sensorPitchOffset = 0;
      return;
    }
    const weight = mode === 'gyro_immersive' ? 1.0 : 0.45;
    this.sensorYawOffset = yawRad * weight;
    this.sensorPitchOffset = pitchRad * weight;
  }

  public triggerInteract(): void {
    if (this.screenState !== 'playing') return;
    const target = this.performCenterRaycast();
    this.callbacks.onInteractRequest(target);
  }

  public triggerInspect(): void {
    if (this.screenState !== 'playing') return;
    const target = this.performCenterRaycast();
    this.callbacks.onInspectRequest(target);
  }

  public requestPointerLock(): void {
    if (this.screenState !== 'playing') return;
    try {
      this.renderer.domElement.requestPointerLock?.();
    } catch {
      // Fallback drag-to-look remains active
    }
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    window.addEventListener('resize', this.onResize);

    const dom = this.renderer.domElement;
    dom.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    dom.addEventListener('contextmenu', this.onContextMenu);
    dom.addEventListener('wheel', this.onWheelZoom, { passive: true });
    dom.addEventListener('webglcontextlost', this.onContextLost);
    dom.addEventListener('webglcontextrestored', this.onContextRestored);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.onResize());
      this.resizeObserver.observe(this.container);
    }
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.screenState !== 'playing') return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (
      e.code === 'Space' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      e.preventDefault();
    }
    this.keys.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onWindowBlur = (): void => {
    this.keys.clear();
    this.isDraggingLook = false;
  };

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      this.keys.clear();
      this.isDraggingLook = false;
    }
  };

  private onPointerLockChange = (): void => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
  };

  private onMouseDown = (e: MouseEvent): void => {
    if (this.screenState !== 'playing') return;
    if (e.button === 2) {
      e.preventDefault();
      this.triggerInspect();
      return;
    }
    if (e.button === 0) {
      if (this.pointerLocked) {
        this.triggerInteract();
      } else {
        this.isDraggingLook = true;
        this.dragMovedPx = 0;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
      }
    }
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (this.screenState !== 'playing') return;
    const sens = 0.00145 * this.settings.cameraSensitivity;
    if (this.pointerLocked) {
      this.playerYaw -= e.movementX * sens;
      this.playerPitch = Math.max(-1.25, Math.min(1.25, this.playerPitch - e.movementY * sens));
    } else if (this.isDraggingLook) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.dragMovedPx += Math.abs(dx) + Math.abs(dy);
      this.playerYaw -= dx * sens * 1.1;
      this.playerPitch = Math.max(-1.25, Math.min(1.25, this.playerPitch - dy * sens * 1.1));
    }
  };

  private onMouseUp = (e: MouseEvent): void => {
    if (e.button === 0 && this.isDraggingLook) {
      this.isDraggingLook = false;
      // Short click without dragging: interact with center reticle target OR directly clicked 3D object, else lock pointer
      if (this.dragMovedPx < 6 && this.screenState === 'playing') {
        const hit = this.performCenterRaycast() ?? this.performPointerRaycast(e.clientX, e.clientY);
        if (hit) {
          this.callbacks.onInteractRequest(hit);
        } else {
          this.requestPointerLock();
        }
      }
    }
  };

  private onContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private onWheelZoom = (e: WheelEvent): void => {
    if (this.screenState !== 'playing') return;
    if (Math.abs(e.deltaY) < 12) return;
    const now = performance.now();
    if (now - this.lastWheelZoomMs < 260) return;
    this.lastWheelZoomMs = now;
    const dir: 1 | -1 = e.deltaY < 0 ? 1 : -1;
    this.callbacks.onZoomWheelRequest?.(dir);
  };

  private onContextLost = (e: Event): void => {
    e.preventDefault();
    this.contextLost = true;
  };

  private onContextRestored = (): void => {
    this.contextLost = false;
  };

  private onResize = (): void => {
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 240);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private findZoomFocusPoint(): Vec3 | null {
    if (this.worldMode === 'mission') {
      if (this.lastReticleTarget?.kind === 'molecule' && this.lastReticleTarget.entityRef) {
        return this.lastReticleTarget.entityRef.position;
      }
      const activeStageDef = this.activeMissionStages[this.activeMissionStageIndex];
      const activeEnt = activeStageDef
        ? this.moleculeEntities.find((e) => e.id === activeStageDef.targetEntityId)
        : null;
      if (activeEnt) {
        const d = Math.hypot(
          activeEnt.position.x - this.playerPos.x,
          activeEnt.position.z - this.playerPos.z
        );
        if (d < 18) return activeEnt.position;
      }
      // Nearest entity within 16m
      let best: Vec3 | null = null;
      let bestD = 16;
      for (const e of this.moleculeEntities) {
        const d = Math.hypot(e.position.x - this.playerPos.x, e.position.z - this.playerPos.z);
        if (d < bestD) {
          bestD = d;
          best = e.position;
        }
      }
      return best;
    }

    // Lobby mode: focus nearest membrane protein/raft or organelle in front
    if (this.lastReticleTarget?.kind === 'organelle') {
      const mem = this.membraneInspectables.find((m) => m.id === this.lastReticleTarget?.id);
      if (mem) return mem.position;
      const org = ORGANELLES.find((o) => o.id === this.lastReticleTarget?.id);
      if (org) return org.position;
    }
    return null;
  }

  private updateCameraTransform(dt = 0.016): void {
    const shakeSq = this.cameraTrauma * this.cameraTrauma;
    const shakeYaw = shakeSq > 0.001 ? Math.sin(this.elapsedSec * 52) * shakeSq * 0.032 : 0;
    const shakePitch = shakeSq > 0.001 ? Math.cos(this.elapsedSec * 47) * shakeSq * 0.022 : 0;

    const zoomSpec = getZoomSpec(this.zoomLevel);
    const damp = this.settings.reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);
    this.powerUpScaleCurrent += (this.powerUpTarget.scaleMultiplier - this.powerUpScaleCurrent) * damp;
    this.powerUpReachCurrent += (this.powerUpTarget.reachMultiplier - this.powerUpReachCurrent) * damp;
    this.powerUpSpeedCurrent += (this.powerUpTarget.speedMultiplier - this.powerUpSpeedCurrent) * damp;
    this.powerUpFovCurrent += (this.powerUpTarget.fovBonus - this.powerUpFovCurrent) * damp;

    const targetFov =
      (this.zoomLevel === 'organelle' ? this.settings.fov : zoomSpec.fov) + this.powerUpFovCurrent;
    const targetPullback =
      this.worldMode === 'lobby' ? zoomSpec.cameraPullbackLobby : zoomSpec.cameraPullbackMission;
    const targetHeight =
      (this.worldMode === 'lobby'
        ? zoomSpec.cameraHeightLobby
        : this.zoomLevel === 'whole_cell'
          ? 6.2
          : 0) +
      (this.powerUpScaleCurrent - 1.0) * 0.72;
    const targetDolly = zoomSpec.focusDollyFactor;

    this.zoomFovCurrent += (targetFov - this.zoomFovCurrent) * damp;
    this.zoomPullbackCurrent += (targetPullback - this.zoomPullbackCurrent) * damp;
    this.zoomHeightCurrent += (targetHeight - this.zoomHeightCurrent) * damp;
    this.zoomDollyCurrent += (targetDolly - this.zoomDollyCurrent) * damp;

    if (Math.abs(this.camera.fov - this.zoomFovCurrent) > 0.04) {
      this.camera.fov = this.zoomFovCurrent;
      this.camera.updateProjectionMatrix();
    }

    const pose = computeCameraPose(
      this.cameraMode,
      this.worldMode,
      this.playerPos,
      this.playerYaw + this.sensorYawOffset,
      this.playerPitch + this.sensorPitchOffset,
      this.aerialBlend,
      shakeYaw,
      shakePitch
    );

    const yawTotal = this.playerYaw + this.sensorYawOffset;
    let camX = pose.position.x + Math.sin(yawTotal) * this.zoomPullbackCurrent;
    let camY = pose.position.y + this.zoomHeightCurrent;
    let camZ = pose.position.z + Math.cos(yawTotal) * this.zoomPullbackCurrent;

    // Smooth dolly toward focused molecule/complex when zoomed into Complex (50 nm) or Molecule (2 nm)
    const focusPt = this.zoomDollyCurrent > 0.02 ? this.findZoomFocusPoint() : null;
    if (focusPt) {
      const dx = focusPt.x - camX;
      const dy = focusPt.y - camY;
      const dz = focusPt.z - camZ;
      const dist = Math.hypot(dx, dy, dz);
      const minStandOff = this.zoomLevel === 'molecule' ? 2.1 : 3.2;
      if (dist > minStandOff) {
        const moveAmt = Math.min(dist - minStandOff, dist * this.zoomDollyCurrent);
        camX += (dx / dist) * moveAmt;
        camY += (dy / dist) * moveAmt;
        camZ += (dz / dist) * moveAmt;
      }
    }

    this.camera.position.set(camX, camY, camZ);
    if (pose.useLookAt || this.zoomPullbackCurrent > 1.5) {
      this.camera.lookAt(
        pose.useLookAt ? pose.lookAt.x : this.playerPos.x,
        pose.useLookAt ? pose.lookAt.y : this.playerPos.y,
        pose.useLookAt ? pose.lookAt.z : this.playerPos.z
      );
    } else {
      _euler.set(pose.pitch, pose.yaw, 0, 'YXZ');
      this.camera.quaternion.setFromEuler(_euler);
    }
  }

  private buildOrganelleTarget(def: (typeof ORGANELLES)[number], distance: number): InspectedTarget {
    const playableIds = def.missionIds.filter((id) => isPlayableMissionId(id));
    const hasPlayable = playableIds.length > 0;
    const anyCompleted = playableIds.some((id) => this.completedMissionIds.includes(id));
    return {
      kind: 'organelle',
      id: def.id,
      name: def.name,
      compartment: def.subtitle,
      functionDesc: def.description,
      stateLabel: hasPlayable
        ? anyCompleted
          ? { en: 'Mission Complete · Organelle Active', es: 'Misión completada · Orgánulo activo' }
          : { en: 'Playable Mission Portal Available', es: 'Misión disponible' }
        : { en: 'Living Organelle · Future Mission Portal', es: 'Orgánulo · Próximamente' },
      actionHint: {
        en: '[E / Click] Open Mission Portal · [RMB] Scan Organelle',
        es: '[E / Clic] Abrir misión · [Clic der.] Ver detalles',
      },
      distance,
      accentColor: def.accentColor,
      portalOrganelleId: def.id,
    };
  }

  private buildMoleculeTarget(chosenEntity: MoleculeEntity, distance: number): InspectedTarget {
    return {
      kind: 'molecule',
      id: chosenEntity.id,
      name: chosenEntity.name,
      compartment: chosenEntity.compartment,
      functionDesc: chosenEntity.functionDesc,
      stateLabel: {
        en: chosenEntity.completed ? `Completed (${chosenEntity.state})` : `State: ${chosenEntity.state}`,
        es: chosenEntity.completed ? `Completado (${chosenEntity.state})` : `Estado: ${chosenEntity.state}`,
      },
      targetingSignal: chosenEntity.targetingSignal,
      partners: chosenEntity.partners,
      actionHint: {
        en: '[E / Click] Apply Selected Tool · [RMB] Deep Scan',
        es: '[E / Clic] Usar herramienta · [Clic der.] Ver detalles',
      },
      distance,
      accentColor: chosenEntity.completed ? '#34d399' : '#fbbf24',
      entityRef: chosenEntity,
    };
  }

  private performPointerRaycast(clientX: number, clientY: number): InspectedTarget | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    return this.performRaycastAtNdc(ndc, false);
  }

  private performCenterRaycast(): InspectedTarget | null {
    return this.performRaycastAtNdc(_centerNdc, true);
  }

  private performRaycastAtNdc(ndc: THREE.Vector2, allowAerialFallback: boolean): InspectedTarget | null {
    const isAerial = allowAerialFallback && this.aerialBlend > 0.35;
    this.raycaster.setFromCamera(ndc, this.camera);
    this.raycaster.far =
      (this.worldMode === 'lobby' ? (isAerial ? 120 : 88) : (isAerial ? 52 : 34)) *
      this.powerUpReachCurrent;

    // Problems Mode active targets (virions, DNA breaks, mito pores, caspases, disassembly nodes) take top aiming priority
    if (
      this.worldMode === 'lobby' &&
      this.problemsActiveState &&
      this.problemsActiveState.status === 'active' &&
      this.problemActorVisuals.size > 0
    ) {
      const problemProxies = Array.from(this.problemActorVisuals.values())
        .filter((e) => !this.isNonInteractiveProblemActor(e.actor.kind))
        .map((e) => e.hitProxy);
      if (problemProxies.length > 0) {
        this.raycaster.far = 210;
        const pHits = this.raycaster.intersectObjects(problemProxies, false);
        if (pHits.length > 0) {
          const aid = pHits[0].object.userData.problemActorId as string;
          const entry = this.problemActorVisuals.get(aid);
          if (entry) {
            return {
              kind: 'problem_actor',
              id: entry.actor.id,
              name: entry.actor.label,
              compartment: { en: 'Cellular Crisis Mode', es: 'Modo Problemas' },
              functionDesc: {
                en: 'Click or press [E] to fire a targeted cellular response pulse at this threat.',
                es: 'Haz clic o pulsa [E] para disparar o activar una respuesta celular contra este objetivo.',
              },
              stateLabel: { en: 'Active Crisis Target', es: 'Objetivo de crisis activo' },
              actionHint: {
                en: '[Click / E] Fire Response · [F] Shield Pulse',
                es: '[Clic / E] Disparar / Activar · [F] Escudo',
              },
              distance: pHits[0].distance,
              accentColor: entry.actor.color,
            };
          }
        }
        this.raycaster.far = (isAerial ? 120 : 88) * this.powerUpReachCurrent;
      }
    }

    if (this.worldMode === 'lobby') {
      const orgProxies = this.organelleHandles.map((h) => h.hitProxy);
      const nonMissionProxies = this.nonMissionHandles.map((h) => h.hitProxy);
      const combinedProxies = [...orgProxies, ...nonMissionProxies];
      let hits = this.raycaster.intersectObjects(combinedProxies, false);

      // In aerial mode, fall back to a forward ray from the Bio-Explorer avatar so walking up to a structure locks cleanly
      if (hits.length === 0 && isAerial) {
        const yawTotal = this.playerYaw + this.sensorYawOffset;
        _avatarOrigin.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);
        _avatarForward.set(-Math.sin(yawTotal), 0.04, -Math.cos(yawTotal)).normalize();
        this.raycaster.set(_avatarOrigin, _avatarForward);
        this.raycaster.far = 42;
        hits = this.raycaster.intersectObjects(combinedProxies, false);
      }

      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const nmId = hitObj.userData.nonMissionStructureId as string | undefined;
        if (nmId) {
          const nmHandle = this.nonMissionHandles.find((h) => h.def.id === nmId);
          if (nmHandle) {
            const awakened = this.inspectedStructureIds.includes(nmHandle.def.id);
            return {
              kind: 'structure',
              id: nmHandle.def.id,
              name: nmHandle.def.name,
              compartment: nmHandle.def.compartment,
              functionDesc: nmHandle.def.functionDesc,
              stateLabel: awakened
                ? { en: 'Color Awakened · Structure Read', es: '¡A todo color! · Estructura explorada' }
                : nmHandle.def.stateLabel,
              partners: nmHandle.def.partners,
              actionHint: awakened
                ? { en: '[E / Click] Read Structure Notes', es: '[E / Clic] Leer sobre esta estructura' }
                : {
                    en: '[E / Click] Read about this structure & awaken its color',
                    es: '[E / Clic] Leer sobre esta estructura y darle color',
                  },
              distance: hits[0].distance,
              accentColor: nmHandle.def.accentColor,
              isNonMissionStructure: true,
              colorAwakened: awakened,
            };
          }
        }
        const orgId = hitObj.userData.organelleId as OrganelleId | undefined;
        if (orgId) {
          const def = ORGANELLES.find((o) => o.id === orgId);
          if (def) return this.buildOrganelleTarget(def, hits[0].distance);
        }
      }

      // Check outer plasma membrane proteins & cholesterol-rich lipid rafts (non-mission interactive structures)!
      const membraneProxies = this.membraneInspectables.map((m) => m.hitProxy);
      this.raycaster.setFromCamera(ndc, this.camera);
      this.raycaster.far = 68;
      const memHits = this.raycaster.intersectObjects(membraneProxies, false);
      if (memHits.length > 0) {
        const featId = memHits[0].object.userData.membraneFeatureId as string;
        const feat = this.membraneInspectables.find((m) => m.id === featId);
        if (feat) {
          const awakened = this.inspectedStructureIds.includes(feat.id);
          return {
            kind: 'structure',
            id: feat.id,
            name: feat.name,
            compartment: feat.compartment,
            functionDesc: feat.functionDesc,
            stateLabel: awakened
              ? { en: 'Color Awakened · Structure Read', es: '¡A todo color! · Estructura explorada' }
              : feat.stateLabel,
            partners: feat.partners,
            actionHint: awakened
              ? { en: '[E / Click] Read Structure Notes', es: '[E / Clic] Leer sobre esta estructura' }
              : feat.actionHint,
            distance: memHits[0].distance,
            accentColor: feat.accentColor,
            isNonMissionStructure: true,
            colorAwakened: awakened,
          };
        }
      }
      return null;
    } else {
      const proxies = Array.from(this.moleculeHandles.values()).map((h) => h.hitProxy);
      let hits = this.raycaster.intersectObjects(proxies, false);

      // In aerial mode, also check avatar-forward ray & forward proximity cone so aiming feels effortless from above
      if (hits.length === 0 && isAerial) {
        const yawTotal = this.playerYaw + this.sensorYawOffset;
        _avatarOrigin.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);
        _avatarForward.set(-Math.sin(yawTotal), -0.02, -Math.cos(yawTotal)).normalize();
        this.raycaster.set(_avatarOrigin, _avatarForward);
        this.raycaster.far = 18;
        hits = this.raycaster.intersectObjects(proxies, false);
      }

      const activeStageDef = this.activeMissionStages[this.activeMissionStageIndex];

      if (hits.length === 0 && isAerial) {
        // Forward-cone proximity lock for aerial playability
        const yawTotal = this.playerYaw + this.sensorYawOffset;
        const fwdX = -Math.sin(yawTotal);
        const fwdZ = -Math.cos(yawTotal);
        let bestEntity: MoleculeEntity | null = null;
        let bestScore = Infinity;
        for (const ent of this.moleculeEntities) {
          const dx = ent.position.x - this.playerPos.x;
          const dz = ent.position.z - this.playerPos.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 14.5 || dist < 0.01) continue;
          const dot = (dx * fwdX + dz * fwdZ) / dist;
          if (dot < 0.62) continue;
          const activeBonus = activeStageDef && ent.id === activeStageDef.targetEntityId && !ent.completed ? -6 : 0;
          const completedPenalty = ent.completed ? 8 : 0;
          const score = dist + activeBonus + completedPenalty;
          if (score < bestScore) {
            bestScore = score;
            bestEntity = ent;
          }
        }
        if (bestEntity) {
          const dist = Math.hypot(
            bestEntity.position.x - this.playerPos.x,
            bestEntity.position.z - this.playerPos.z
          );
          return this.buildMoleculeTarget(bestEntity, dist);
        }
        return null;
      }

      if (hits.length === 0) return null;

      // Prioritize active/incomplete targets along the ray so an already-completed
      // upstream molecule never blocks aiming at the next stage.
      let chosenHit = hits[0];
      let chosenEntity = this.moleculeEntities.find(
        (e) => e.id === (hits[0].object.userData.entityId as string)
      );

      for (const h of hits) {
        const ent = this.moleculeEntities.find(
          (e) => e.id === (h.object.userData.entityId as string)
        );
        if (!ent) continue;
        if (activeStageDef && ent.id === activeStageDef.targetEntityId && !ent.completed) {
          chosenHit = h;
          chosenEntity = ent;
          break;
        }
        if (chosenEntity?.completed && !ent.completed) {
          chosenHit = h;
          chosenEntity = ent;
        }
      }

      if (!chosenEntity) return null;
      return this.buildMoleculeTarget(chosenEntity, chosenHit.distance);
    }
  }

  private computeOrganelleLabels(): ProjectedLabel[] {
    if (this.worldMode !== 'lobby' || !this.settings.showOrganelleLabels) return [];
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const out: ProjectedLabel[] = [];
    const awakened = this.getAwakenedSet();

    for (const org of ORGANELLES) {
      _proj.set(org.position.x, org.position.y + org.radius * 0.65, org.position.z);
      const dist = _proj.distanceTo(this.camera.position);
      _proj.project(this.camera);
      // Guard world-to-screen projection inside NDC depth range
      const visible =
        _proj.z >= -1 &&
        _proj.z <= 1 &&
        _proj.x >= -0.95 &&
        _proj.x <= 0.95 &&
        _proj.y >= -0.88 &&
        _proj.y <= 0.88 &&
        dist < 295;

      out.push({
        id: org.id,
        x: ((_proj.x + 1) * 0.5) * width,
        y: ((-_proj.y + 1) * 0.5) * height,
        distance: dist,
        visible,
        awakened: awakened.has(org.id),
        isNonMission: false,
      });
    }

    for (const nm of this.nonMissionHandles) {
      _proj.set(nm.def.position.x, nm.def.position.y + nm.def.radius * 0.85, nm.def.position.z);
      const dist = _proj.distanceTo(this.camera.position);
      _proj.project(this.camera);
      const visible =
        _proj.z >= -1 &&
        _proj.z <= 1 &&
        _proj.x >= -0.95 &&
        _proj.x <= 0.95 &&
        _proj.y >= -0.88 &&
        _proj.y <= 0.88 &&
        dist < 235;

      out.push({
        id: nm.def.id,
        x: ((_proj.x + 1) * 0.5) * width,
        y: ((-_proj.y + 1) * 0.5) * height,
        distance: dist,
        visible,
        awakened: awakened.has(nm.def.id),
        isNonMission: true,
      });
    }
    return out;
  }

  private findNearbyPortal(): OrganelleId | null {
    if (this.worldMode !== 'lobby') return null;
    let closest: OrganelleId | null = null;
    let bestDist = Infinity;
    for (const org of ORGANELLES) {
      const d = Math.hypot(
        this.playerPos.x - org.position.x,
        this.playerPos.z - org.position.z
      );
      if (d < org.radius + 9.5 && d < bestDist) {
        bestDist = d;
        closest = org.id;
      }
    }
    return closest;
  }

  private stepSimulation(dt: number, wallDt: number = dt): void {
    const motionScale = this.settings.reducedMotion ? 0.2 : 1.0;
    this.elapsedSec += dt * motionScale;

    // 1. Live World Camera Tour during Title Screen (sweeps across the expanded 10x Living Cell)
    if (this.screenState === 'title') {
      const t = this.elapsedSec * 0.12;
      this.camera.position.set(
        Math.sin(t) * 108,
        28.0 + Math.sin(t * 1.5) * 6.5,
        Math.cos(t) * 108 + 18
      );
      this.camera.lookAt(0, 10.0, -24);
    }

    // 2. First-Person & Aerial Navigation + Bio-Explorer Avatar Kinematics
    const targetAerial = this.cameraMode === 'aerial' ? 1 : 0;
    if (this.settings.reducedMotion || this.isSoftwareGl) {
      this.aerialBlend = targetAerial;
    } else {
      const camDamp = 1 - Math.exp(-11.0 * dt);
      this.aerialBlend += (targetAerial - this.aerialBlend) * camDamp;
      if (Math.abs(targetAerial - this.aerialBlend) < 0.004) {
        this.aerialBlend = targetAerial;
      }
    }

    // 1a. Grand Finale 3D Cell Division (Mitosis & Cytokinesis)
    if (this.divisionActive && this.screenState === 'cell_division' && this.divisionRig) {
      const elapsedDiv = Math.max(0, (performance.now() - this.divisionStartMs) / 1000);
      const rawProg = Math.min(1, elapsedDiv / this.divisionDuration);
      if (rawProg >= 1) {
        this.divisionShowcaseSec += dt * motionScale;
      }
      const frame = computeCellDivisionFrame(rawProg, this.divisionShowcaseSec);
      const rig = this.divisionRig;

      this.camera.position.set(frame.cameraPos.x, frame.cameraPos.y, frame.cameraPos.z);
      this.camera.lookAt(frame.cameraLookAt.x, frame.cameraLookAt.y, frame.cameraLookAt.z);

      // Parent membrane stretches horizontally during anaphase, then fades out cleanly as daughter shells take over
      rig.parentMembrane.visible = frame.parentMembraneOpacity > 0.01;
      rig.parentMembrane.scale.set(
        frame.parentStretchX,
        1 - (frame.parentStretchX - 1) * 0.22,
        1 - (frame.parentStretchX - 1) * 0.22
      );
      rig.parentMembraneMat.opacity = frame.parentMembraneOpacity * 0.25;

      // Two daughter cells emerge and separate smoothly along +/- X
      const dScale = Math.max(0.001, 0.55 + frame.daughterMembraneBlend * 0.45);
      rig.leftDaughterGroup.visible = frame.daughterMembraneBlend > 0.01;
      rig.rightDaughterGroup.visible = frame.daughterMembraneBlend > 0.01;
      rig.leftDaughterGroup.position.set(-frame.cellSeparationX, 0, 0);
      rig.rightDaughterGroup.position.set(frame.cellSeparationX, 0, 0);
      rig.leftDaughterGroup.scale.setScalar(dScale);
      rig.rightDaughterGroup.scale.setScalar(dScale);
      rig.leftDaughterGroup.rotation.y = this.elapsedSec * 0.14;
      rig.rightDaughterGroup.rotation.y = -this.elapsedSec * 0.14;
      rig.leftDaughterMat.opacity = frame.daughterMembraneBlend * 0.28;
      rig.rightDaughterMat.opacity = frame.daughterMembraneBlend * 0.28;

      // Golden contractile cleavage ring cinches down the center furrow + glowing midbody bridge
      rig.contractileRing.visible = frame.contractileRingOpacity > 0.01;
      rig.contractileRing.scale.setScalar(Math.max(0.1, frame.contractileRingRadius));
      rig.contractileRing.rotation.x = this.elapsedSec * 1.1;
      rig.contractileRingMat.opacity = frame.contractileRingOpacity * 0.92;

      rig.midbodyBridge.visible = frame.midbodyIntensity > 0.02;
      rig.midbodyMat.opacity = frame.midbodyIntensity * 0.88;
      rig.midbodyBridge.scale.set(
        1,
        Math.max(0.2, 0.55 + frame.midbodyIntensity * 0.65),
        1
      );

      // Parent nuclear envelope dissolves into dispersing vesicles that later re-fuse into daughter nuclei
      rig.parentNucleus.visible = frame.parentNucleusOpacity > 0.01;
      rig.parentNucleus.rotation.y = this.elapsedSec * 0.28;
      rig.parentNucleusMat.opacity = frame.parentNucleusOpacity * 0.48;

      for (let i = 0; i < rig.nuclearEnvelopeVesicles.length; i++) {
        const v = rig.nuclearEnvelopeVesicles[i];
        v.mesh.visible = frame.nuclearEnvelopeFragmentation > 0.02;
        if (!v.mesh.visible) continue;
        const spreadR = 5.4 + frame.nuclearEnvelopeFragmentation * 4.8;
        const targetCenterX = v.targetSide * frame.cellSeparationX;
        const bx = THREE.MathUtils.lerp(v.dir.x * spreadR, targetCenterX + v.dir.x * 4.4, frame.organellePartitionProgress * 0.85);
        const by = v.dir.y * spreadR * (1 - frame.daughterNucleusScale * 0.22) + Math.sin(this.elapsedSec * 1.6 + v.phase) * 0.35;
        const bz = v.dir.z * spreadR * (1 - frame.daughterNucleusScale * 0.22);
        v.mesh.position.set(bx, by, bz);
        v.mesh.scale.setScalar(0.45 + frame.nuclearEnvelopeFragmentation * 0.72);
        v.mesh.rotation.y = this.elapsedSec * 1.1 + v.phase;
      }

      const nucScale = Math.max(0.001, frame.daughterNucleusScale);
      rig.leftNucleus.visible = frame.daughterNucleusScale > 0.01;
      rig.rightNucleus.visible = frame.daughterNucleusScale > 0.01;
      rig.leftNucleus.position.set(-frame.cellSeparationX, 0, 0);
      rig.rightNucleus.position.set(frame.cellSeparationX, 0, 0);
      rig.leftNucleus.scale.setScalar(nucScale);
      rig.rightNucleus.scale.setScalar(nucScale);
      rig.leftNucleus.rotation.y = this.elapsedSec * 0.25;
      rig.rightNucleus.rotation.y = -this.elapsedSec * 0.25;

      // Centrosome poles move apart & radiate astral microtubules
      rig.leftCentrosome.position.set(-frame.poleOffsetX, 0, 0);
      rig.rightCentrosome.position.set(frame.poleOffsetX, 0, 0);
      rig.leftCentrosome.rotation.y = this.elapsedSec * 1.4;
      rig.rightCentrosome.rotation.y = -this.elapsedSec * 1.4;
      rig.leftCentrosome.visible = frame.spindleOpacity > 0.02 || rawProg < 0.8;
      rig.rightCentrosome.visible = rig.leftCentrosome.visible;

      for (let i = 0; i < rig.asterRays.length; i++) {
        const ar = rig.asterRays[i];
        ar.mesh.visible = frame.asterRaySpread > 0.02;
        if (!ar.mesh.visible) continue;
        const rayLen = 1.6 + frame.asterRaySpread * 4.2;
        _beamStart.set(ar.side * frame.poleOffsetX, 0, 0);
        _beamEnd.copy(_beamStart).addScaledVector(ar.dir, rayLen);
        _beamMid.addVectors(_beamStart, _beamEnd).multiplyScalar(0.5);
        _beamQuat.setFromUnitVectors(_upAxis, ar.dir);
        ar.mesh.position.copy(_beamMid);
        ar.mesh.quaternion.copy(_beamQuat);
        ar.mesh.scale.set(1, rayLen, 1);
        ar.mat.opacity = frame.asterRaySpread * 0.55;
      }

      // Sister chromatids condense, flash glowing kinetochores under metaphase tension, then separate cleanly
      for (let i = 0; i < rig.chromatidPairs.length; i++) {
        const pair = rig.chromatidPairs[i];
        const yPos = THREE.MathUtils.lerp(pair.scatterY, pair.baseY, frame.metaphaseAlignment);
        const zPos = THREE.MathUtils.lerp(pair.scatterZ, pair.baseZ, frame.metaphaseAlignment);
        const xScatter = THREE.MathUtils.lerp(pair.scatterX, 0, frame.metaphaseAlignment);
        const settleFactor = 1 - frame.daughterNucleusScale * 0.35;
        const leftX = xScatter - 0.32 - frame.chromatidSeparationX;
        const rightX = xScatter + 0.32 + frame.chromatidSeparationX;

        pair.left.position.set(leftX, yPos * settleFactor, zPos * settleFactor);
        pair.right.position.set(rightX, yPos * settleFactor, zPos * settleFactor);
        pair.left.scale.setScalar(frame.chromosomeScale);
        pair.right.scale.setScalar(frame.chromosomeScale);
        pair.left.rotation.x = this.elapsedSec * 0.28 + i;
        pair.right.rotation.x = -this.elapsedSec * 0.28 - i;

        const kinScale = 0.65 + frame.kinetochoreGlow * (0.75 + Math.sin(this.elapsedSec * 6 + i) * 0.18);
        pair.leftKinetochore.scale.setScalar(kinScale);
        pair.rightKinetochore.scale.setScalar(kinScale);
      }

      // Microtubule spindle fibers connect each centrosome pole to its 8 kinetochores
      for (let i = 0; i < rig.spindleFibers.length; i++) {
        const sf = rig.spindleFibers[i];
        sf.mesh.visible = frame.spindleOpacity > 0.015;
        if (!sf.mesh.visible) continue;
        const pair = rig.chromatidPairs[sf.pairIndex];
        const targetChrom = sf.side < 0 ? pair.left : pair.right;
        _beamStart.set(sf.side * frame.poleOffsetX, 0, 0);
        _beamEnd.copy(targetChrom.position);
        _beamMid.addVectors(_beamStart, _beamEnd).multiplyScalar(0.5);
        _beamDir.subVectors(_beamEnd, _beamStart);
        const len = Math.max(0.1, _beamDir.length());
        _beamDir.normalize();
        _beamQuat.setFromUnitVectors(_upAxis, _beamDir);
        sf.mesh.position.copy(_beamMid);
        sf.mesh.quaternion.copy(_beamQuat);
        sf.mesh.scale.set(1, len, 1);
        sf.mat.opacity = frame.spindleOpacity * 0.58;
      }

      // Cytoplasmic organelles (mitochondria, ER sheets, Golgi stacks, ribosomes) visibly partition into both daughter cells
      for (let i = 0; i < rig.partitionOrganelles.length; i++) {
        const po = rig.partitionOrganelles[i];
        const targetX = po.side * frame.cellSeparationX + po.endOffset.x;
        const targetY = po.endOffset.y;
        const targetZ = po.endOffset.z;
        const partT = frame.organellePartitionProgress;
        po.group.position.set(
          THREE.MathUtils.lerp(po.startPos.x, targetX, partT),
          THREE.MathUtils.lerp(po.startPos.y, targetY, partT) + Math.sin(this.elapsedSec * 1.1 + i) * 0.25,
          THREE.MathUtils.lerp(po.startPos.z, targetZ, partT)
        );
        po.group.rotation.y = this.elapsedSec * po.rotSpeed + i * 0.5;
      }

      // 13 orbiting artifact sparks celebrate every collected mission relic
      for (let i = 0; i < rig.artifactOrbs.length; i++) {
        const orb = rig.artifactOrbs[i];
        const angle = (i / rig.artifactOrbs.length) * Math.PI * 2 + this.elapsedSec * 0.38;
        const tiltY = Math.sin(angle * 2 + i) * 5.4;
        orb.position.set(
          Math.cos(angle) * frame.artifactOrbitRadius,
          tiltY,
          Math.sin(angle) * (frame.artifactOrbitRadius * 0.58)
        );
        orb.rotation.y = this.elapsedSec * 1.9 + i;
        orb.rotation.x = this.elapsedSec * 1.2;
      }

      // Emit throttled HUD progress updates
      if (
        this.divisionOnProgress &&
        (elapsedDiv - this.divisionLastHudEmit >= 0.08 ||
          (frame.showCompletionCard && !this.divisionCompletionNotified))
      ) {
        this.divisionLastHudEmit = elapsedDiv;
        if (frame.showCompletionCard) {
          this.divisionCompletionNotified = true;
        }
        this.divisionOnProgress({
          phase: frame.phase,
          progress: rawProg,
          isHolding360: frame.isHolding360,
          showCompletionCard: frame.showCompletionCard,
        });
      }
    } else if (this.victoryActive && this.screenState === 'victory_celebration') {
      // 1b. In-Place 3D Mission Victory Recap & Super Mario 64–Style 360° Hero Orbit
      this.victoryElapsed = Math.max(0, (performance.now() - this.victoryStartMs) / 1000);
      const rawProg = Math.min(1, this.victoryElapsed / this.victoryDuration);
      const frame = computeVictoryCelebrationFrame(
        rawProg,
        this.activeMissionStages,
        this.moleculeEntities,
        this.victoryHeroAnchor,
        this.victoryHeroBaseYaw
      );

      // Update sweeping camera directly from victory choreographer
      this.camera.position.set(frame.cameraPos.x, frame.cameraPos.y, frame.cameraPos.z);
      this.camera.lookAt(frame.cameraLookAt.x, frame.cameraLookAt.y, frame.cameraLookAt.z);

      // Animate luminous pathway recap & cascade signal orb
      if (this.victoryOrbGroup) {
        this.victoryOrbGroup.visible = frame.phase === 'recap' || frame.phase === 'cascade';
        this.victoryOrbGroup.position.set(frame.pulsePos.x, frame.pulsePos.y, frame.pulsePos.z);
        this.victoryOrbGroup.rotation.y = this.elapsedSec * 4.2;
        this.victoryOrbGroup.rotation.x = this.elapsedSec * 2.6;
      }

      if (frame.phase === 'recap' && frame.activeRecapStageIndex !== this.victoryLastBurstStage) {
        this.victoryLastBurstStage = frame.activeRecapStageIndex;
        const st = this.activeMissionStages[frame.activeRecapStageIndex];
        const ent = st && this.moleculeEntities.find((e) => e.id === st.targetEntityId);
        if (ent) {
          this.spawnInteractionBurst(ent.position, true, ent.requiredTool, ent.id);
        }
      }

      // ===== 3D SCHEMATIC PATHWAY CASCADE COUPLING =====
      const showCascade = frame.phase === 'cascade' || frame.phase === 'orbit';
      if (this.victoryCascadeGroup) {
        this.victoryCascadeGroup.visible = showCascade;
      }
      if (showCascade) {
        const stageCount = this.activeMissionStages.length;
        for (let i = 0; i < stageCount; i++) {
          const st = this.activeMissionStages[i];
          const handle = this.moleculeHandles.get(st.targetEntityId);
          const orig = this.victoryOriginalStageTransforms.get(st.targetEntityId);
          const targetPos = frame.cascadePositions[i];
          const dockT = frame.cascadeDockProgress[i] ?? 1;

          if (handle && orig && targetPos) {
            // Smoothly lift & dock each real 3D molecular complex into its schematic cascade socket!
            const arcY = Math.sin(dockT * Math.PI) * 1.4;
            handle.group.position.set(
              THREE.MathUtils.lerp(orig.pos.x, targetPos.x, dockT),
              THREE.MathUtils.lerp(orig.pos.y, targetPos.y, dockT) + arcY,
              THREE.MathUtils.lerp(orig.pos.z, targetPos.z, dockT)
            );
            const activePulse =
              frame.phase === 'cascade' && i === frame.cascadeSignalIndex
                ? 1.18 + Math.sin(this.elapsedSec * 9) * 0.08
                : 0.92;
            const targetScaleFactor = THREE.MathUtils.lerp(1.0, activePulse, dockT);
            handle.group.scale.set(
              orig.scale.x * targetScaleFactor,
              orig.scale.y * targetScaleFactor,
              orig.scale.z * targetScaleFactor
            );
            handle.group.rotation.y += dt * 1.15;
          }

          // Animate docking socket ring illumination & rotation
          const sock = this.victoryCascadeSockets[i];
          if (sock) {
            const mat = sock.material as THREE.MeshBasicMaterial;
            mat.opacity = dockT * (i <= frame.cascadeSignalIndex ? 0.92 : 0.45);
            sock.rotation.z = this.elapsedSec * (i === frame.cascadeSignalIndex ? 2.4 : 0.7);
            const sScale = 0.75 + dockT * 0.3 + (i === frame.cascadeSignalIndex ? 0.14 : 0);
            sock.scale.setScalar(sScale);
          }
        }

        // Light up 3D directional conduit tubes & arrowheads sequentially as the cascade fires Step i -> i+1
        const linkCount = this.victoryCascadeConduits.length;
        for (let i = 0; i < linkCount; i++) {
          const linkReached = i < frame.cascadeSignalIndex;
          const linkActive = i === frame.cascadeSignalIndex - 1;
          const baseVis = frame.cascadeConnectorProgress;
          const tube = this.victoryCascadeConduits[i];
          if (tube) {
            const mat = tube.material as THREE.MeshBasicMaterial;
            mat.opacity = baseVis * (linkReached ? 0.92 : 0.28);
            mat.color.setHex(linkActive ? 0xfbbf24 : linkReached ? 0x34d399 : 0x38bdf8);
          }
          const cone = this.victoryCascadeArrowheads[i];
          if (cone) {
            const mat = cone.material as THREE.MeshBasicMaterial;
            mat.opacity = baseVis * (linkReached ? 0.98 : 0.35);
            cone.scale.setScalar(linkActive ? 1.32 : 1.0);
          }
        }

        // Spawn celebratory coupling burst on each newly coupled cascade node
        if (
          frame.phase === 'cascade' &&
          frame.cascadeSignalIndex >= 0 &&
          frame.cascadeSignalIndex !== this.victoryLastCascadeBurstStage
        ) {
          this.victoryLastCascadeBurstStage = frame.cascadeSignalIndex;
          const cp = frame.cascadePositions[frame.cascadeSignalIndex];
          const st = this.activeMissionStages[frame.cascadeSignalIndex];
          const ent = st && this.moleculeEntities.find((e) => e.id === st.targetEntityId);
          if (cp) {
            this.spawnInteractionBurst(cp, true, ent?.requiredTool ?? 'catalyst');
          }
        }
      }

      // Show full-body Cyto-Scout avatar performing celebratory spin & buoyancy flourish
      if (this.avatar) {
        this.avatar.firstPersonGroup.visible = false;
        this.avatar.worldGroup.visible = true;
        const heroPos: Vec3 = {
          x: this.victoryHeroAnchor.x,
          y: this.victoryHeroAnchor.y + frame.avatarLiftY,
          z: this.victoryHeroAnchor.z,
        };
        const heroFloor = getLabyrinthFloorHeight(heroPos.x, heroPos.z, this.activeMissionBiome);
        animatePlayerAvatar(
          this.avatar,
          dt,
          this.elapsedSec,
          motionScale,
          heroPos,
          frame.avatarSpinY,
          0.35,
          0,
          true,
          frame.phase === 'orbit' ? 2.4 : 0.6,
          heroFloor,
          true
        );
      }

      // Materialize and spin the newly earned 3D Molecular Relic overhead during Act 2 360° orbit
      if (this.victoryRelicGroup) {
        this.victoryRelicGroup.visible = frame.relicVisible;
        if (frame.relicVisible) {
          this.victoryRelicGroup.position.set(
            this.victoryHeroAnchor.x,
            this.victoryHeroAnchor.y + frame.relicLiftY,
            this.victoryHeroAnchor.z
          );
          this.victoryRelicGroup.rotation.y = this.elapsedSec * 2.4;
          this.victoryRelicGroup.rotation.z = Math.sin(this.elapsedSec * 2.2) * 0.14;
          this.victoryRelicGroup.scale.setScalar(Math.max(0.001, frame.relicScale));
          if (this.victoryLastBurstStage !== 999) {
            this.victoryLastBurstStage = 999;
            this.spawnInteractionBurst(
              {
                x: this.victoryHeroAnchor.x,
                y: this.victoryHeroAnchor.y + frame.relicLiftY,
                z: this.victoryHeroAnchor.z,
              },
              true,
              'catalyst'
            );
          }
        }
      }

      // Throttled HUD caption callback
      if (this.victoryOnProgress && (this.victoryElapsed - this.victoryLastHudEmit >= 0.08 || rawProg >= 1)) {
        this.victoryLastHudEmit = this.victoryElapsed;
        this.victoryOnProgress({
          phase: frame.phase,
          progress: rawProg,
          isHolding360: frame.isHolding360,
          activeRecapStageIndex: frame.activeRecapStageIndex,
        });
      }

      if (rawProg >= 1) {
        const done = this.victoryOnComplete;
        this.clearVictoryVisuals();
        done?.();
      }
    } else if (this.problemCinematicActive) {
      // 1c. Problems Mode 3D Victory / Failure Ending Cinematic (runs in wall-clock time + continuous slow post-orbit)
      const dur = this.settings.reducedMotion
        ? PROBLEM_CINEMATIC_REDUCED_SEC
        : PROBLEM_CINEMATIC_DURATION_SEC;
      if (!this.problemCinematicFinished) {
        this.problemCinematicElapsed = Math.min(dur, this.problemCinematicElapsed + wallDt);
      } else {
        this.problemCinematicPostOrbitSec += wallDt * motionScale;
      }
      const frame = computeProblemCinematicFrame(
        this.problemCinematicScenario,
        this.problemCinematicOutcome,
        this.problemCinematicElapsed,
        this.settings.reducedMotion
      );
      this.problemCinematicRig.update(frame, this.elapsedSec);
      const camPose = computeProblemCinematicCameraPose(frame, this.problemCinematicPostOrbitSec);
      this.camera.position.set(camPose.position.x, camPose.position.y, camPose.position.z);
      this.camera.lookAt(camPose.lookAt.x, camPose.lookAt.y, camPose.lookAt.z);

      const shouldEmit =
        frame.showResultCard && !this.problemCinematicFinished
          ? true
          : !this.problemCinematicFinished &&
            this.problemCinematicElapsed - this.problemCinematicLastEmit >= 0.08;
      if (shouldEmit && this.problemCinematicOnProgress) {
        this.problemCinematicLastEmit = this.problemCinematicElapsed;
        if (frame.showResultCard) {
          this.problemCinematicFinished = true;
        }
        this.problemCinematicOnProgress(frame);
      }
    } else if (this.screenState === 'playing') {
      if (!this.videoAutopilotActive) {
        // 2. Fluid 3D Cytosolic Swimming Locomotion + Shift-Direction Rotation + Buoyancy
        const kb = resolveKeyboardSwimAndRotate(this.keys);
        if (kb.rotateYaw !== 0 || kb.rotatePitch !== 0) {
          const yawRate = 1.45 * this.settings.cameraSensitivity;
          const pitchRate = 1.05 * this.settings.cameraSensitivity;
          this.playerYaw += kb.rotateYaw * yawRate * dt;
          this.playerPitch = Math.max(
            -1.25,
            Math.min(1.25, this.playerPitch + kb.rotatePitch * pitchRate * dt)
          );
        }

        const moveZ = kb.moveForward + this.touchMoveZ;
        const moveX = kb.moveStrafe + this.touchMoveX;
        const moveY = kb.moveVertical + this.touchMoveY;

        this.lastMoveForward = Math.max(-1, Math.min(1, moveZ));
        this.lastMoveStrafe = Math.max(-1, Math.min(1, moveX));

        const yawTotal = this.playerYaw + this.sensorYawOffset;
        const pitchTotal = this.playerPitch + this.sensorPitchOffset;
        // Calibrated walking/swimming speeds for the 10x expanded playable area so traveling between stations feels substantial
        const swimSpeed = (this.worldMode === 'lobby' ? 24.0 : 20.5) * this.powerUpSpeedCurrent;
        const vertSpeed = (this.worldMode === 'lobby' ? 11.2 : 9.2) * Math.min(1.35, this.powerUpSpeedCurrent);

        const pitchDeadzone =
          this.worldMode === 'lobby' ? LOBBY_SWIM_PITCH_DEADZONE_RAD : MISSION_SWIM_PITCH_DEADZONE_RAD;

        const targetVel = computeSwimVelocityTarget(
          yawTotal,
          pitchTotal,
          moveZ,
          moveX,
          moveY,
          swimSpeed,
          vertSpeed,
          pitchDeadzone
        );

        // Exponential hydrodynamic drag so movement glides smoothly like swimming through cytosol
        const fluidDamp = 1 - Math.exp(-7.4 * dt);
        this.playerVel.x += (targetVel.x - this.playerVel.x) * fluidDamp;
        this.playerVel.y += (targetVel.y - this.playerVel.y) * fluidDamp;
        this.playerVel.z += (targetVel.z - this.playerVel.z) * fluidDamp;

        const speedSq =
          this.playerVel.x * this.playerVel.x +
          this.playerVel.y * this.playerVel.y +
          this.playerVel.z * this.playerVel.z;

        if (speedSq > 0.0004) {
          const desired: Vec3 = {
            x: this.playerPos.x + this.playerVel.x * dt,
            y: this.playerPos.y + this.playerVel.y * dt,
            z: this.playerPos.z + this.playerVel.z * dt,
          };

          if (this.worldMode === 'lobby') {
            this.playerPos = resolveLobbyCollision(
              desired,
              1.1,
              CELL_RADIUS,
              this.organelleColliders,
              1.8,
              48.0
            );
          } else {
            this.playerPos = resolveLabyrinthCollision(
              this.playerPos,
              desired,
              this.activeMissionZones,
              1.25,
              22.0,
              this.activeMissionBiome
            );
          }
        }
      } else {
        this.lastMoveForward = 0.45;
        this.lastMoveStrafe = 0;
      }

      this.updateGuideThreadGuidance(wallDt);
      this.callbacks.onCellularTick(dt, wallDt);
      this.updateCameraTransform(dt);
    } else {
      this.lastMoveForward = 0;
      this.lastMoveStrafe = 0;
    }

    // Animate 3D RPG Welcome Protein NPC (stays alive & expressive even while gameplay is paused for dialogue!)
    if (this.welcomeNpcHandle && this.welcomeNpcAnchor.visible) {
      animateProteinNpc(this.welcomeNpcHandle, this.elapsedSec, dt);
    }

    // Animate 3D Zoom-Scale Optical Warp Ring & Micro-Scale Molecular Orbitals
    if (this.zoomWarpLife > 0) {
      this.zoomWarpLife = Math.max(0, this.zoomWarpLife - dt);
      const tProg = 1 - this.zoomWarpLife / Math.max(0.05, this.zoomWarpDuration);
      const fade = Math.sin(tProg * Math.PI);
      const innerScale =
        this.zoomWarpDirection === 'in'
          ? THREE.MathUtils.lerp(1.7, 0.45, tProg)
          : THREE.MathUtils.lerp(0.45, 1.75, tProg);
      const outerScale =
        this.zoomWarpDirection === 'in'
          ? THREE.MathUtils.lerp(2.15, 0.72, tProg)
          : THREE.MathUtils.lerp(0.72, 2.2, tProg);
      this.zoomWarpRing.visible = true;
      this.zoomWarpRingOuter.visible = true;
      this.zoomWarpRing.scale.setScalar(innerScale);
      this.zoomWarpRingOuter.scale.setScalar(outerScale);
      this.zoomWarpRing.rotation.z = this.elapsedSec * 2.2;
      this.zoomWarpRingOuter.rotation.z = -this.elapsedSec * 1.5;
      (this.zoomWarpRing.material as THREE.MeshBasicMaterial).opacity = fade * 0.58;
      (this.zoomWarpRingOuter.material as THREE.MeshBasicMaterial).opacity = fade * 0.36;
    } else if (this.zoomWarpRing.visible) {
      this.zoomWarpRing.visible = false;
      this.zoomWarpRingOuter.visible = false;
    }

    const zoomSpecNow = getZoomSpec(this.zoomLevel);
    const focusMicro =
      this.screenState === 'playing' && zoomSpecNow.revealMicroParticles
        ? this.findZoomFocusPoint()
        : null;
    if (focusMicro) {
      this.microOrbitalGroup.visible = true;
      this.microOrbitalGroup.position.set(focusMicro.x, focusMicro.y, focusMicro.z);
      const orbitRad = this.zoomLevel === 'molecule' ? 1.05 : 1.75;
      for (let i = 0; i < this.microOrbitalMeshes.length; i++) {
        const m = this.microOrbitalMeshes[i];
        const a = this.elapsedSec * (1.1 + (i % 4) * 0.32) + i * 0.85;
        const elev = Math.sin(this.elapsedSec * 1.6 + i * 1.1) * 0.82;
        m.position.set(Math.cos(a) * orbitRad, elev, Math.sin(a) * orbitRad);
        m.rotation.x = a;
        m.rotation.y = a * 1.3;
      }
    } else if (this.microOrbitalGroup.visible) {
      this.microOrbitalGroup.visible = false;
    }

    // Orbit glowing metabolite beads along the 360° Outer Supply Circle
    if (this.worldMode === 'mission' && this.outerRingCurve && this.outerRingFlowBeads.length > 0) {
      const flowSpeed = this.settings.reducedMotion ? 0.005 : 0.022;
      for (let i = 0; i < this.outerRingFlowBeads.length; i++) {
        const b = this.outerRingFlowBeads[i];
        const u = (b.offset + this.elapsedSec * flowSpeed) % 1;
        this.outerRingCurve.getPointAt(u, _proj);
        b.mesh.position.set(_proj.x, _proj.y + 0.85 + Math.sin(this.elapsedSec * 2.2 + i) * 0.22, _proj.z);
        b.mesh.rotation.y = this.elapsedSec * 1.8 + i;
      }
    }

    // Update Bio-Explorer Avatar visibility & per-frame swimming animation (skipped during victory_celebration, cell_division & problem cinematics)
    if (this.avatar && !this.victoryActive && !this.divisionActive && !this.problemCinematicActive) {
      const vis = resolveAvatarRigVisibility(
        this.aerialBlend,
        this.screenState === 'playing' && this.zoomLevel !== 'molecule'
      );
      this.avatar.firstPersonGroup.visible = vis.showFirstPersonRig && this.zoomLevel !== 'complex';
      this.avatar.worldGroup.visible = vis.showWorldAvatar;
      if (this.screenState === 'playing') {
        const curFloorY =
          this.worldMode === 'lobby'
            ? getLobbyFloorHeight(this.playerPos.x, this.playerPos.z)
            : getLabyrinthFloorHeight(this.playerPos.x, this.playerPos.z, this.activeMissionBiome);
        animatePlayerAvatar(
          this.avatar,
          dt,
          this.elapsedSec,
          motionScale,
          this.playerPos,
          this.playerYaw + this.sensorYawOffset,
          this.lastMoveForward,
          this.lastMoveStrafe,
          this.worldMode === 'mission',
          this.playerVel.y,
          curFloorY,
          false
        );
        // Apply live Molecular Growth power-up scale visibly to both world avatar & first-person hands
        this.avatar.worldGroup.scale.setScalar(this.powerUpScaleCurrent);
        this.avatar.firstPersonGroup.scale.setScalar(
          1 + (this.powerUpScaleCurrent - 1) * 0.55
        );
      }
    }

    // 3. Organic Animations in Lobby or Labyrinth
    const activityBoost = this.missionCompletedInLobby ? 1.55 : 1.0;
    if (this.lobbyGroup.visible) {
      for (const h of this.organelleHandles) {
        h.beaconRing.rotation.z = this.elapsedSec * 0.45 * activityBoost;
        for (let i = 0; i < h.animatedParts.length; i++) {
          const part = h.animatedParts[i];
          part.rotation.y += dt * (0.28 + i * 0.1) * motionScale * activityBoost;
        }
      }
      // Slow fluid-mosaic lateral diffusion of membrane lipid rafts and transmembrane proteins
      updateMembraneLateralDrift(
        this.membraneLateralDriftItems,
        this.elapsedSec,
        CELL_RADIUS,
        motionScale
      );
      for (let i = 0; i < this.membraneAnimatedParts.length; i++) {
        const mp = this.membraneAnimatedParts[i];
        mp.rotation.y += dt * (0.65 + (i % 3) * 0.25) * motionScale;
      }
      for (const nm of this.nonMissionHandles) {
        for (let i = 0; i < nm.animatedParts.length; i++) {
          const part = nm.animatedParts[i];
          part.rotation.y += dt * (0.38 + i * 0.14) * motionScale;
        }
      }
    }

    // Animate 3D Problems Mode crisis actors (spinning virions, pulsing DNA breaks, rotating apoptosome wheels)
    if (this.problemsGroup.visible) {
      if (this.problemShieldMesh.visible) {
        this.problemShieldMesh.position.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);
        this.problemShieldMesh.rotation.y = this.elapsedSec * 0.7;
        this.problemShieldMesh.rotation.x = this.elapsedSec * 0.4;
      }
      let pIdx = 0;
      for (const entry of this.problemActorVisuals.values()) {
        if (entry.actor.kind === 'radiation_beam') {
          // Spin electromagnetic wave helix rapidly and flicker ionizing intensity
          const maxLife = Math.max(0.5, entry.actor.maxLifeSec ?? 3.2);
          const fadeOut = Math.min(1, entry.actor.lifeSec / 0.55);
          const flicker = 0.78 + Math.abs(Math.sin(this.elapsedSec * 16.0 + pIdx * 1.7)) * 0.25;
          for (const child of entry.group.children) {
            if (child.userData.__isWaveHelix) {
              child.rotation.y += dt * 7.5 * motionScale;
            }
            if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshBasicMaterial) {
              const baseOp = child.userData.__isWaveHelix ? 0.92 : 0.62;
              child.material.opacity = baseOp * fadeOut * flicker;
            }
          }
          void maxLife;
        } else if (entry.actor.kind === 'caspase_escort' || entry.actor.kind === 'caspase_worker') {
          // Rapidly spinning active executioner caspase wheels cleaving cellular structures
          entry.group.rotation.z += dt * 4.4 * motionScale;
          entry.group.rotation.y += dt * 1.4 * motionScale;
          for (const child of entry.group.children) {
            if (child.userData.__isCleavageBlade) {
              child.rotation.y -= dt * 6.0 * motionScale;
            }
          }
          const pulse = 1 + Math.sin(this.elapsedSec * 5.8 + pIdx) * 0.1;
          entry.group.scale.setScalar(pulse);
        } else if (entry.actor.kind === 'cell_debris') {
          const maxL = Math.max(1, entry.actor.maxLifeSec ?? 7.5);
          const fade = Math.min(1, entry.actor.lifeSec / 1.8);
          entry.group.rotation.x += dt * 1.3 * motionScale;
          entry.group.rotation.y += dt * 1.8 * motionScale;
          entry.group.scale.setScalar(Math.max(0.15, fade * (0.85 + 0.15 * Math.sin(this.elapsedSec * 4 + pIdx))));
          void maxL;
        } else {
          entry.group.rotation.y += dt * (entry.actor.kind === 'caspase_node' ? 1.8 : 0.9) * motionScale;
          entry.group.rotation.x += dt * (entry.actor.kind === 'virion' ? 0.65 : 0.25) * motionScale;
          const pulse = 1 + Math.sin(this.elapsedSec * 4.2 + pIdx) * 0.08;
          entry.group.scale.setScalar(pulse);
        }
        pIdx++;
      }

      // Live cellular dismantling response during Apoptosis Phase 2: organelles shudder & contract as caspases dismantle them, and the Nucleus shrinks progressively with each dismantled target!
      if (
        this.problemsActiveState &&
        this.problemsActiveState.scenarioId === 'apoptosis_protocol' &&
        this.problemsActiveState.subPhase >= 1
      ) {
        const nuclearDone = Math.max(0, Math.min(5, this.problemsActiveState.score - 7));
        const cytoShrink = Math.max(0.68, 1.0 - Math.min(0.32, this.problemsActiveState.elapsedSec * 0.008));
        for (const h of this.organelleHandles) {
          if (h.id === 'nucleus') {
            const nucBase = 1.0 - nuclearDone * 0.095;
            const tremor = Math.sin(this.elapsedSec * 14.0) * 0.02 * motionScale;
            h.group.scale.setScalar(Math.max(0.5, nucBase + tremor));
          } else if (
            h.id === 'cytoskeleton' ||
            h.id === 'ribosomes' ||
            h.id === 'rough_er' ||
            h.id === 'lysosomes'
          ) {
            const tremor = Math.sin(this.elapsedSec * 12.0 + h.group.position.x) * 0.025 * motionScale;
            h.group.scale.setScalar(cytoShrink + tremor);
          }
        }
      }
    }

    // Fade active Problems Mode defensive pulse beams
    for (let i = this.crisisBeams.length - 1; i >= 0; i--) {
      const b = this.crisisBeams[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.problemsGroup.remove(b.mesh);
        b.mesh.geometry.dispose();
        (b.mesh.material as THREE.Material).dispose();
        this.crisisBeams.splice(i, 1);
      } else {
        const t = b.life / b.maxLife;
        (b.mesh.material as THREE.MeshBasicMaterial).opacity = t * 0.92;
        b.mesh.scale.set(0.5 + t * 0.8, 1, 0.5 + t * 0.8);
      }
    }

    if (this.cameraTrauma > 0) {
      this.cameraTrauma = Math.max(0, this.cameraTrauma - dt * 1.9);
    }

    if (this.labyrinthGroup.visible && !this.victoryActive) {
      let idx = 0;
      for (const h of this.moleculeHandles.values()) {
        animateMoleculeComplex(h, dt, this.elapsedSec, motionScale, idx);
        idx++;
      }
      if (this.missionGuideBeacon && this.missionGuideBeacon.visible) {
        this.missionGuideBeacon.rotation.y = this.elapsedSec * 0.9;
        const pulseScale = 1 + Math.sin(this.elapsedSec * 3.4) * 0.12;
        this.missionGuideBeacon.scale.set(pulseScale, 1, pulseScale);
      }
    }

    // 3b. Gentle fluid-mosaic UV drift across the enclosing plasma membrane bilayer
    if (motionScale > 0) {
      const uvDrift = computeMembraneUvDrift(this.elapsedSec, motionScale);
      this.textures.membraneAlbedo.offset.set(uvDrift.u, uvDrift.v);
      this.textures.membraneBump.offset.set(uvDrift.u, uvDrift.v);
      this.textures.membraneRoughness.offset.set(uvDrift.u, uvDrift.v);
    }

    // 4. Multi-Layer Floating Cytoplasmic Particles (Metabolites, Polypeptides, and Cytosolic Solute Motes)
    const isMission = this.worldMode === 'mission';
    const primaryCount = this.ambientMesh.count;
    for (let i = 0; i < primaryCount; i++) {
      const b = this.ambientBaseData[i];
      const wave = this.elapsedSec * b.speed * motionScale + b.phase;
      _dummy.position.set(
        b.x + Math.sin(wave) * b.driftRadius,
        b.y + Math.cos(wave * 1.2) * (b.driftRadius * 0.7),
        (isMission ? b.z - 40 : b.z) + Math.cos(wave * 0.8) * b.driftRadius
      );
      _dummy.rotation.set(wave * 0.42, wave * 0.65, wave * 0.22);
      _dummy.scale.setScalar(b.scale);
      _dummy.updateMatrix();
      this.ambientMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.ambientMesh.instanceMatrix.needsUpdate = true;

    const macroCount = this.ambientMacroMesh.count;
    for (let i = 0; i < macroCount; i++) {
      const m = this.ambientMacroData[i];
      const wave = this.elapsedSec * m.speed * 0.82 * motionScale + m.phase;
      _dummy.position.set(
        m.x + Math.cos(wave * 0.9) * m.driftRadius * 1.1,
        m.y + Math.sin(wave * 1.05) * m.driftRadius * 0.65,
        (isMission ? m.z - 40 : m.z) + Math.sin(wave * 0.75) * m.driftRadius * 1.1
      );
      _dummy.rotation.set(wave * 0.55 + m.phase, wave * 0.4, wave * 0.35);
      _dummy.scale.setScalar(m.scale);
      _dummy.updateMatrix();
      this.ambientMacroMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.ambientMacroMesh.instanceMatrix.needsUpdate = true;

    const microCount = this.ambientMicroActiveCount;
    for (let i = 0; i < microCount; i++) {
      computeMicroMotePosition(
        this.ambientMicroData[i],
        this.playerPos,
        this.elapsedSec,
        motionScale,
        isMission,
        _moteScratch
      );
      const idx3 = i * 3;
      this.ambientMicroPosArray[idx3] = _moteScratch.x;
      this.ambientMicroPosArray[idx3 + 1] = _moteScratch.y;
      this.ambientMicroPosArray[idx3 + 2] = _moteScratch.z;
    }
    (this.ambientMicroPoints.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate =
      true;

    // 5. Distinct Biological 3D Tool Action VFX + Complementary Pulse Ring
    if (this.toolActionVfx.state.active) {
      if (this.avatar && this.avatar.worldGroup.visible) {
        this.avatar.worldGroup.updateMatrixWorld(true);
        this.avatar.worldEmitterTip.getWorldPosition(_beamStart);
      } else if (this.avatar && this.avatar.firstPersonGroup.visible) {
        this.camera.updateMatrixWorld(true);
        this.avatar.fpEmitterTip.getWorldPosition(_beamStart);
      } else {
        const yawTotal = this.playerYaw + this.sensorYawOffset;
        _forward.set(-Math.sin(yawTotal), 0, -Math.cos(yawTotal));
        _right.set(Math.cos(yawTotal), 0, -Math.sin(yawTotal));
        _beamStart.set(
          this.playerPos.x + _right.x * 0.48 + _forward.x * 0.55,
          this.playerPos.y - 0.34,
          this.playerPos.z + _right.z * 0.48 + _forward.z * 0.55
        );
      }
      this.toolActionVfx.update(dt, { x: _beamStart.x, y: _beamStart.y, z: _beamStart.z });
    }

    if (this.shockwaveLife > 0) {
      this.shockwaveLife = Math.max(0, this.shockwaveLife - dt);
      const tProg = 1 - this.shockwaveLife / this.shockwaveMaxLife;
      const eased = 1 - Math.pow(1 - tProg, 3);
      this.shockwaveMesh.scale.setScalar(0.65 + eased * 2.65);
      (this.shockwaveMesh.material as THREE.MeshBasicMaterial).opacity = (1 - tProg) * 0.85;
      if (this.shockwaveLife <= 0) {
        this.shockwaveMesh.visible = false;
      }
    }

    // 6. Pooled Interaction Burst Particles (supports inward recruiting spirals & outward bursts)
    let burstDirty = false;
    for (let i = 0; i < BURST_COUNT; i++) {
      const p = this.burstParticles[i];
      if (p.life > 0) {
        p.life -= dt;
        if (p.attract) {
          // Spiral smoothly inward toward the molecular complex
          const pull = 5.4 * dt;
          p.x += (p.tx - p.x) * pull + p.vx * dt * 0.55;
          p.y += (p.ty - p.y) * pull + p.vy * dt * 0.55;
          p.z += (p.tz - p.z) * pull + p.vz * dt * 0.55;
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          p.vy -= 3.6 * dt;
        }
        const frac = Math.max(0.001, p.life / p.maxLife);
        _dummy.position.set(p.x, p.y, p.z);
        _dummy.scale.setScalar((p.attract ? Math.sin(frac * Math.PI) : frac) * 1.25 + 0.05);
        _dummy.rotation.set(frac * 5, frac * 7, 0);
        _dummy.updateMatrix();
        this.burstMesh.setMatrixAt(i, _dummy.matrix);
        burstDirty = true;
      } else if (p.y > -500) {
        p.y = -999;
        _dummy.position.set(0, -999, 0);
        _dummy.scale.setScalar(0.001);
        _dummy.updateMatrix();
        this.burstMesh.setMatrixAt(i, _dummy.matrix);
        burstDirty = true;
      }
    }
    if (burstDirty) {
      this.burstMesh.instanceMatrix.needsUpdate = true;
    }
  }

  /**
   * Evaluates whether the player is delayed, moving away from the next station, or wandering
   * off-path, and smoothly shifts the 3D guide thread ("hilo conductor") & beacons to vivid pulsing red.
   */
  private updateGuideThreadGuidance(dt: number): void {
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsedSec * 5.2);

    // Measure stationary idle time only while actively playing
    if (this.screenState === 'playing') {
      if (!this.guideLastPosInitialized) {
        this.guideLastPlayerPos.x = this.playerPos.x;
        this.guideLastPlayerPos.y = this.playerPos.y;
        this.guideLastPlayerPos.z = this.playerPos.z;
        this.guideLastPosInitialized = true;
      } else {
        const dx = this.playerPos.x - this.guideLastPlayerPos.x;
        const dy = this.playerPos.y - this.guideLastPlayerPos.y;
        const dz = this.playerPos.z - this.guideLastPlayerPos.z;
        const speed = Math.hypot(dx, dy, dz) / Math.max(dt, 0.001);
        this.guideLastPlayerPos.x = this.playerPos.x;
        this.guideLastPlayerPos.y = this.playerPos.y;
        this.guideLastPlayerPos.z = this.playerPos.z;

        if (speed < 0.45) {
          this.guideIdleSec += dt;
        } else {
          this.guideIdleSec = 0;
        }
      }
    }

    const lerpRate = Math.min(1, dt * 3.2);

    if (this.worldMode === 'mission') {
      if (this.activeMissionStageIndex !== this.guideLastStageIdx) {
        this.guideLastStageIdx = this.activeMissionStageIndex;
        this.resetGuideAlertTimers();
      }
      const activeStageDef = this.activeMissionStages[this.activeMissionStageIndex];
      const target = activeStageDef
        ? this.moleculeEntities.find((e) => e.id === activeStageDef.targetEntityId)
        : null;

      if (!target) {
        this.guideAlertState = {
          stage: 'gray',
          isGreenHint: false,
          isRedAlert: false,
          urgency: 0,
          reason: 'normal',
          distanceToTarget: 0,
        };
        return;
      }

      const distNow = Math.hypot(
        target.position.x - this.playerPos.x,
        target.position.z - this.playerPos.z
      );
      if (this.guidePrevDistToTarget > 0) {
        if (distNow > this.guidePrevDistToTarget + 0.04) {
          this.guideMovingAwaySec += dt;
        } else if (distNow < this.guidePrevDistToTarget - 0.18) {
          this.guideMovingAwaySec = Math.max(0, this.guideMovingAwaySec - dt * 2.2);
        }
      }
      this.guidePrevDistToTarget = distNow;
      this.guideTimeSinceProgressSec += dt;

      const offPath = computeDistanceToSpine(
        this.playerPos.x,
        this.playerPos.z,
        this.activeMissionSpinePoints
      );
      const alert = evaluateGuideThreadAlert({
        idleSec: this.guideIdleSec,
        timeSinceProgressSec: this.guideTimeSinceProgressSec,
        movingAwaySec: this.guideMovingAwaySec,
        distanceToTarget: distNow,
        offPathDistance: offPath,
        withinArrivalRadius: distNow <= 14,
      });
      this.guideAlertState = alert;

      const palette = computeGuideThreadHex(alert.stage, this.activeVisualAesthetic);
      this.guideTargetColor.setHex(palette.mainHex);
      this.guideTargetEmissive.setHex(palette.emissiveHex);
      this.guideCurrentColor.lerp(this.guideTargetColor, lerpRate);
      this.guideCurrentEmissive.lerp(this.guideTargetEmissive, lerpRate);

      if (this.missionFloorRibbonMat) {
        this.missionFloorRibbonMat.color.copy(this.guideCurrentColor);
        this.missionFloorRibbonMat.emissive.copy(this.guideCurrentEmissive);
        this.missionFloorRibbonMat.emissiveIntensity =
          alert.stage === 'red'
            ? 1.05 + pulse * 0.75
            : alert.stage === 'green'
              ? 0.8 + pulse * 0.45
              : 0.42;
      }
      if (this.missionElevatedFilamentMat) {
        this.missionElevatedFilamentMat.color.copy(this.guideCurrentColor);
        this.missionElevatedFilamentMat.opacity =
          alert.stage === 'red'
            ? 0.84 + pulse * 0.16
            : alert.stage === 'green'
              ? 0.72 + pulse * 0.16
              : 0.52;
      }
      if (this.missionGuideBeacon) {
        const bMat = this.missionGuideBeacon.material as THREE.MeshBasicMaterial;
        bMat.color.copy(this.guideCurrentColor);
        bMat.opacity =
          alert.stage === 'red'
            ? 0.56 + pulse * 0.28
            : alert.stage === 'green'
              ? 0.46 + pulse * 0.2
              : 0.34;
      }
      return;
    }

    // Living Cell Lobby (or active Problems Mode inside Lobby): dynamic 3D guide thread to active target
    let targetPos: Vec3 | null = null;
    if (this.problemsActiveState && this.problemsActiveState.status === 'active') {
      // Guide directly toward nearest active crisis target!
      let bestDist = Infinity;
      for (const actor of this.problemsActiveState.actors) {
        if (!actor.active || this.isNonInteractiveProblemActor(actor.kind)) continue;
        const d = Math.hypot(actor.position.x - this.playerPos.x, actor.position.z - this.playerPos.z);
        if (d < bestDist) {
          bestDist = d;
          targetPos = actor.position;
        }
      }
    } else if (this.waypointOrganelleId) {
      const org = ORGANELLES.find((o) => o.id === this.waypointOrganelleId);
      if (org) targetPos = org.position;
    }

    if (!targetPos || !this.settings.showNavAssist) {
      this.lobbyGuideThreadLine.visible = false;
      for (const bead of this.lobbyGuideBeads) bead.visible = false;
      for (const seg of this.lobbyGuideCordSegs) seg.visible = false;
      this.guideAlertState = {
        stage: 'gray',
        isGreenHint: false,
        isRedAlert: false,
        urgency: 0,
        reason: 'normal',
        distanceToTarget: 0,
      };
      return;
    }

    const distNow = Math.hypot(
      targetPos.x - this.playerPos.x,
      targetPos.z - this.playerPos.z
    );
    if (this.guidePrevDistToTarget > 0) {
      if (distNow > this.guidePrevDistToTarget + 0.05) {
        this.guideMovingAwaySec += dt;
      } else if (distNow < this.guidePrevDistToTarget - 0.22) {
        this.guideMovingAwaySec = Math.max(0, this.guideMovingAwaySec - dt * 2.0);
      }
    }
    this.guidePrevDistToTarget = distNow;
    this.guideTimeSinceProgressSec += dt;

    const alert = evaluateGuideThreadAlert({
      idleSec: this.guideIdleSec,
      timeSinceProgressSec: this.guideTimeSinceProgressSec,
      movingAwaySec: this.guideMovingAwaySec,
      distanceToTarget: distNow,
      offPathDistance: 0,
      withinArrivalRadius: distNow <= 22,
    });
    this.guideAlertState = alert;

    // Update smooth 24-segment floor-hugging 3D guide thread ("hilo conductor") + streaming pearls toward target
    const segs = 24;
    const posArr = this.lobbyGuideThreadPositions;
    const sampleThreadPoint = (t: number): [number, number, number] => {
      const wx = THREE.MathUtils.lerp(this.playerPos.x, targetPos!.x, t);
      const wz = THREE.MathUtils.lerp(this.playerPos.z, targetPos!.z, t);
      // Hug the sculpted cell floor cleanly so the guide cord never obstructs the player's forward sightline
      const floorY = getLobbyFloorHeight(wx, wz) + 0.62;
      const endLift = Math.pow(t, 3.0) * Math.max(0, targetPos!.y - floorY) * 0.55;
      return [wx, floorY + endLift, wz];
    };
    for (let i = 0; i <= segs; i++) {
      const [wx, wy, wz] = sampleThreadPoint(i / segs);
      posArr[i * 3] = wx;
      posArr[i * 3 + 1] = wy;
      posArr[i * 3 + 2] = wz;
    }
    const attr = this.lobbyGuideThreadLine.geometry.attributes.position as THREE.BufferAttribute;
    attr.needsUpdate = true;
    const showThread = distNow > 10;
    this.lobbyGuideThreadLine.visible = showThread;

    const isCrisis = Boolean(this.problemsActiveState && this.problemsActiveState.status === 'active');
    const effectiveStage: GuideThreadColorStage = isCrisis ? 'red' : alert.stage;
    const palette = computeGuideThreadHex(effectiveStage, this.activeVisualAesthetic);
    this.guideTargetColor.setHex(palette.mainHex);
    this.guideCurrentColor.lerp(this.guideTargetColor, lerpRate);

    const isRed = effectiveStage === 'red';
    const isGreen = effectiveStage === 'green';

    this.lobbyGuideThreadMat.color.copy(this.guideCurrentColor);
    this.lobbyGuideThreadMat.opacity = isRed ? 0.86 + pulse * 0.14 : isGreen ? 0.78 + pulse * 0.14 : 0.62;

    this.lobbyGuideCordMat.color.copy(this.guideCurrentColor);
    this.lobbyGuideCordMat.opacity = isRed ? 0.84 + pulse * 0.16 : isGreen ? 0.74 + pulse * 0.14 : 0.56;
    const cordThickness = isRed ? 1.35 + pulse * 0.35 : isGreen ? 1.15 + pulse * 0.18 : 0.95;
    for (let s = 0; s < this.lobbyGuideCordSegs.length; s++) {
      const segMesh = this.lobbyGuideCordSegs[s];
      segMesh.visible = showThread && s >= 1;
      if (!segMesh.visible) continue;
      _beamStart.set(posArr[s * 3], posArr[s * 3 + 1], posArr[s * 3 + 2]);
      _beamEnd.set(posArr[(s + 1) * 3], posArr[(s + 1) * 3 + 1], posArr[(s + 1) * 3 + 2]);
      _beamMid.addVectors(_beamStart, _beamEnd).multiplyScalar(0.5);
      _beamDir.subVectors(_beamEnd, _beamStart);
      const segLen = Math.max(0.1, _beamDir.length());
      _beamDir.normalize();
      _beamQuat.setFromUnitVectors(_upAxis, _beamDir);
      segMesh.position.copy(_beamMid);
      segMesh.quaternion.copy(_beamQuat);
      segMesh.scale.set(cordThickness, segLen, cordThickness);
    }

    this.lobbyGuideBeadMat.color.copy(this.guideCurrentColor);
    this.lobbyGuideBeadMat.opacity = isRed ? 0.9 + pulse * 0.1 : isGreen ? 0.84 + pulse * 0.12 : 0.68;
    const flowSpeed = isRed ? 0.36 : isGreen ? 0.24 : 0.16;
    const beadCount = this.lobbyGuideBeads.length;
    for (let b = 0; b < beadCount; b++) {
      const bead = this.lobbyGuideBeads[b];
      bead.visible = showThread;
      if (!showThread) continue;
      const t = ((b / beadCount) + this.elapsedSec * flowSpeed) % 1;
      const clampedT = 0.08 + t * 0.88;
      const [bx, by, bz] = sampleThreadPoint(clampedT);
      bead.position.set(bx, by + 0.15, bz);
      const scalePulse = isRed
        ? 1.2 + pulse * 0.32
        : isGreen
          ? 1.05 + pulse * 0.18
          : 0.88 + Math.sin(this.elapsedSec * 2.4 + b * 0.5) * 0.1;
      bead.scale.setScalar(scalePulse);
    }

    if (this.waypointBeam) {
      const wMat = this.waypointBeam.material as THREE.MeshBasicMaterial;
      wMat.color.copy(this.guideCurrentColor);
      wMat.opacity = isRed ? 0.56 + pulse * 0.28 : isGreen ? 0.48 + pulse * 0.2 : 0.34;
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;
      const now = performance.now();

      // Enforce user FPS limit on GPU devices
      if (!this.isSoftwareGl && this.settings.fpsLimit > 0) {
        const minInterval = 1000 / this.settings.fpsLimit;
        if (now - this.lastRenderMs < minInterval - 1) {
          this.frameId = requestAnimationFrame(tick);
          return;
        }
      }

      const rawDt = (now - this.lastTimeMs) / 1000;
      this.lastTimeMs = now;
      this.lastRenderMs = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      const wallDt = Math.min(Math.max(rawDt, 0.001), 1.0);

      // Track rolling FPS & auto-resolution adjustment
      this.fpsAccumFrames++;
      this.fpsAccumTime += rawDt;
      if (this.fpsAccumTime >= 0.6) {
        this.currentFps = Math.round(this.fpsAccumFrames / this.fpsAccumTime);
        this.fpsAccumFrames = 0;
        this.fpsAccumTime = 0;
        if (!this.isSoftwareGl && this.settings.autoResolution && now - this.lastAutoAdjustMs > 3000) {
          if (this.currentFps < 28 && this.autoScaleFactor > 0.65) {
            this.autoScaleFactor = Math.max(0.65, this.autoScaleFactor - 0.1);
            this.applyResolutionScale();
            this.lastAutoAdjustMs = now;
          } else if (this.currentFps > 54 && this.autoScaleFactor < 1.0) {
            this.autoScaleFactor = Math.min(1.0, this.autoScaleFactor + 0.05);
            this.applyResolutionScale();
            this.lastAutoAdjustMs = now;
          }
        }
      }

      if (!this.contextLost) {
        this.stepSimulation(dt, wallDt);
        this.aestheticStyler.tick(dt, this.activeVisualAesthetic);
        this.renderer.render(this.scene, this.camera);
      }

      // Throttled HUD updates (<= 8 Hz so React never reconciles at 60Hz)
      if (now - this.lastHudEmitMs >= 125) {
        this.lastHudEmitMs = now;
        if (this.screenState === 'playing') {
          this.lastReticleTarget = this.performCenterRaycast();
        } else {
          this.lastReticleTarget = null;
        }
        this.callbacks.onHudUpdate({
          fps: this.currentFps,
          effectiveScale: Math.round(this.settings.resolutionScale * this.autoScaleFactor * 100) / 100,
          playerPos: { ...this.playerPos },
          playerYaw: this.playerYaw + this.sensorYawOffset,
          reticleTarget: this.lastReticleTarget,
          nearbyPortalOrganelle: this.findNearbyPortal(),
          organelleLabels: this.screenState === 'playing' ? this.computeOrganelleLabels() : [],
          pointerLocked: this.pointerLocked,
          guideThreadAlert: { ...this.guideAlertState },
        });
      }

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      tick();
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    window.removeEventListener('resize', this.onResize);

    const dom = this.renderer.domElement;
    dom.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    dom.removeEventListener('contextmenu', this.onContextMenu);
    dom.removeEventListener('wheel', this.onWheelZoom);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
    dom.removeEventListener('webglcontextrestored', this.onContextRestored);

    this.welcomeNpcHandle?.dispose();
    this.welcomeNpcHandle = null;
    this.toolActionVfx?.dispose();
    this.problemCinematicRig?.dispose();

    this.resizeObserver?.disconnect();
    this.aestheticStyler.dispose();
    this.textures.dispose();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
