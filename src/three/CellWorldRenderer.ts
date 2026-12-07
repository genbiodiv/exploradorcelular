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
  SensorNavigationMode,
  Vec3,
  WorldMode,
} from '../types/game';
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
  resolveKeyboardSwimAndRotate,
} from '../engine/topology';
import { computeVictoryCelebrationFrame } from '../engine/victoryCinematics';
import { buildRelicModel } from './relicBuilder';
import {
  buildPlasmaMembraneFeatures,
  type MembraneFeatureTarget,
} from './membraneBuilder';
import {
  animateProteinNpc,
  buildProteinNpcModel,
  type ProteinNpcHandle,
} from './proteinNpcBuilder';
import { getZoomDirection, getZoomSpec } from '../engine/zoomScale';
import type { ProteinPortraitKind } from '../data/missionWelcomes';
import type { MissionRelic } from '../data/rewardsTrove';
import type { VictoryCelebrationHudState } from '../components/VictoryCelebrationOverlay';

export class WebGLUnavailableError extends Error {
  constructor(message = 'Unable to create a WebGL2 rendering context in this browser.') {
    super(message);
    this.name = 'WebGLUnavailableError';
  }
}

export interface ProjectedLabel {
  id: OrganelleId;
  x: number;
  y: number;
  distance: number;
  visible: boolean;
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
}

export interface CellWorldCallbacks {
  onHudUpdate: (snapshot: RendererHudSnapshot) => void;
  onInteractRequest: (target: InspectedTarget | null) => void;
  onInspectRequest: (target: InspectedTarget | null) => void;
  onCellularTick: (dt: number) => void;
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

const CELL_RADIUS = 46;
const AMBIENT_COUNT = 240;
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
  private organelleHandles: OrganelleMeshHandle[] = [];
  private organelleColliders: SphereCollider[] = [];
  private membraneInspectables: MembraneFeatureTarget[] = [];
  private membraneAnimatedParts: THREE.Object3D[] = [];
  private moleculeHandles = new Map<string, MoleculeMeshHandle>();
  private moleculeEntities: MoleculeEntity[] = [];
  private activeMissionStageIndex = 0;
  private activeMissionStages: MissionStageDef[] = GENE_TO_SIGNAL_STAGES;
  private activeMissionZones: CorridorZone[] = GENE_TO_SIGNAL_ZONES;
  private activeMissionBiome: MissionBiome = 'gene_to_signal';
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
  private ambientBaseData: Array<{ x: number; y: number; z: number; phase: number; speed: number; scale: number }> = [];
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

  private screenState: GameScreenState = 'title';
  private worldMode: WorldMode = 'lobby';
  private settings: GameSettings;
  private cameraMode: CameraMode = 'first_person';
  private aerialBlend = 0;
  private completedMissionIds: string[] = [];
  private missionCompletedInLobby = false;

  // Player 3D swimming kinematic state
  private playerPos: Vec3 = { x: 0, y: 4.2, z: 14.5 };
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

  // In-place 3D Mission Victory Recap & Mario-64 360° Hero Orbit state
  private victoryActive = false;
  private victoryElapsed = 0;
  private victoryDuration = 6.8;
  private victoryHeroAnchor: Vec3 = { x: 0, y: 2.2, z: 0 };
  private victoryHeroBaseYaw = 0;
  private victoryLastBurstStage = -1;
  private victoryLastHudEmit = 0;
  private victoryOrbGroup: THREE.Group | null = null;
  private victoryRelicGroup: THREE.Group | null = null;
  private victoryStartMs = 0;
  private victoryOnProgress: ((snap: VictoryCelebrationHudState) => void) | null = null;
  private victoryOnComplete: (() => void) | null = null;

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
    callbacks: CellWorldCallbacks
  ) {
    this.container = container;
    this.settings = { ...initialSettings };
    this.completedMissionIds = [...completedMissions];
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
    this.scene.fog = new THREE.FogExp2(0x07141d, 0.0115);

    this.camera = new THREE.PerspectiveCamera(initialSettings.fov, width / height, 0.12, 190);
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
    this.labyrinthGroup.visible = false;
    this.zoomFovCurrent = initialSettings.fov;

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
    // Warm/cool bio-luminescent 3-point rig
    const hemi = new THREE.HemisphereLight(0x5ad4e8, 0x0b1f2e, 1.15);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.75);
    keyLight.position.set(18, 34, 22);
    if (!this.isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 95;
      keyLight.shadow.camera.left = -38;
      keyLight.shadow.camera.right = 38;
      keyLight.shadow.camera.top = 38;
      keyLight.shadow.camera.bottom = -38;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x63d8d0, 0.72);
    rimLight.position.set(-22, 16, -24);
    this.scene.add(rimLight);

    // 4 localized unshadowed accent point lights (within <= 4-6 budget)
    const nucleusGlow = new THREE.PointLight(0xa78bfa, 22, 28, 1.5);
    nucleusGlow.position.set(0, 7.5, -8);
    this.lobbyGroup.add(nucleusGlow);

    const erGlow = new THREE.PointLight(0xf97316, 18, 24, 1.5);
    erGlow.position.set(13.5, 6.2, -7.5);
    this.lobbyGroup.add(erGlow);

    const golgiGlow = new THREE.PointLight(0x34d399, 16, 24, 1.5);
    golgiGlow.position.set(11.5, 6.2, 16.5);
    this.lobbyGroup.add(golgiGlow);

    const mitoGlow = new THREE.PointLight(0xfbbf24, 16, 22, 1.5);
    mitoGlow.position.set(-16, 6.5, 4.5);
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
      bumpScale: 0.28,
      roughness: 0.68,
      metalness: 0.1,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.receiveShadow = true;
    this.lobbyGroup.add(floor);

    // Sculpted organic contour rings echoing the 3D basin depth
    const contourMat = new THREE.MeshBasicMaterial({
      color: 0x6ce5d8,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    for (const rad of [11, 20, 30, 39]) {
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 48; s++) {
        const a = (s / 48) * Math.PI * 2;
        const cx = Math.cos(a) * rad;
        const cz = Math.sin(a) * rad;
        pts.push(new THREE.Vector3(cx, getLobbyFloorHeight(cx, cz) + 0.14, cz));
      }
      const ringTube = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 56, 0.09, 5, true),
        contourMat
      );
      this.lobbyGroup.add(ringTube);
    }

    // 2. Translucent Plasma Membrane Double-Bilayer Enclosing Sphere
    const domeGeo = new THREE.SphereGeometry(CELL_RADIUS, 32, 20);
    const domeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.membraneAlbedo,
      bumpMap: this.textures.membraneBump,
      bumpScale: 0.25,
      roughness: 0.34,
      metalness: 0.1,
      transparent: true,
      opacity: 0.28,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const plasmaDome = new THREE.Mesh(domeGeo, domeMat);
    plasmaDome.position.y = 7.5;
    plasmaDome.renderOrder = 5;
    this.lobbyGroup.add(plasmaDome);

    // Subtle organic latitude rings along plasma membrane for 3D vertical swimming cues
    const latMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14,
    });
    for (const h of [5, 14, 23, 32]) {
      const r = Math.sqrt(Math.max(10, CELL_RADIUS * CELL_RADIUS - (h - 7.5) * (h - 7.5)));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r - 0.3, 0.13, 6, 48), latMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = h;
      this.lobbyGroup.add(ring);
    }

    // 2b. Outer Plasma Membrane Embedded Transmembrane Proteins & Cholesterol-Rich Lipid Rafts
    const membraneDecor = buildPlasmaMembraneFeatures(CELL_RADIUS);
    this.lobbyGroup.add(membraneDecor.group);
    this.membraneInspectables = membraneDecor.inspectables;
    this.membraneAnimatedParts = membraneDecor.animatedParts;

    // 3. True 3D Multi-Elevation Cytoskeletal Microtubule Highways & Volumetric Overhead Arches
    const trackMat = new THREE.MeshStandardMaterial({
      color: 0x2d7d90,
      emissive: 0x0e4f5c,
      emissiveIntensity: this.missionCompletedInLobby ? 0.65 : 0.35,
      roughness: 0.4,
      metalness: 0.2,
    });
    const highwayRoutes: Array<[Vec3, Vec3, number]> = [
      [{ x: 0, y: 6.4, z: -8 }, { x: 13.5, y: 5.4, z: -7.5 }, 2.6],
      [{ x: 13.5, y: 5.4, z: -7.5 }, { x: 20.5, y: 8.8, z: 3.5 }, 3.4],
      [{ x: 13.5, y: 5.4, z: -7.5 }, { x: 11.5, y: 7.4, z: 16.5 }, 2.8],
      [{ x: 11.5, y: 7.4, z: 16.5 }, { x: 0, y: 7.0, z: 27.5 }, 2.4],
      [{ x: 0, y: 6.4, z: -8 }, { x: -16, y: 8.6, z: 4.5 }, 3.6],
      [{ x: 0, y: 6.4, z: -8 }, { x: -15.5, y: 4.2, z: -13 }, 2.2],
      [{ x: -15.5, y: 4.2, z: -13 }, { x: -8.0, y: 9.6, z: -21.5 }, 3.2],
      [{ x: 0, y: 6.4, z: -8 }, { x: -3.5, y: 4.8, z: 7 }, 1.8],
      [{ x: -3.5, y: 4.8, z: 7 }, { x: 0, y: 7.0, z: 27.5 }, 2.4],
      [{ x: -3.5, y: 4.8, z: 7 }, { x: -12.0, y: 6.4, z: 19.5 }, 2.2],
      // Sweeping overhead volumetric actin filaments spanning the upper cytosol
      [{ x: -24, y: 6.5, z: -16 }, { x: 24, y: 7.5, z: 16 }, 13.5],
      [{ x: -22, y: 7.0, z: 18 }, { x: 22, y: 6.8, z: -18 }, 12.0],
    ];
    for (const [a, b, lift] of highwayRoutes) {
      const mid = new THREE.Vector3(
        (a.x + b.x) * 0.5,
        (a.y + b.y) * 0.5 + lift,
        (a.z + b.z) * 0.5
      );
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(a.x, a.y, a.z),
        mid,
        new THREE.Vector3(b.x, b.y, b.z),
      ]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.16, 6, false), trackMat);
      this.lobbyGroup.add(tube);
    }

    // 4. All 11 Composite 3D Organelles
    this.rebuildLobbyOrganelles();

    // 5. Optional 3D Waypoint Guidance Beacon
    this.waypointBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.72, 22, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x5cd6c8,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.waypointBeam.visible = false;
    this.lobbyGroup.add(this.waypointBeam);
  }

  private rebuildLobbyOrganelles(): void {
    for (const handle of this.organelleHandles) {
      this.lobbyGroup.remove(handle.group);
    }
    this.organelleHandles = [];
    this.organelleColliders = [];

    for (const org of ORGANELLES) {
      const handle = buildOrganelleModel(org, this.textures, this.missionCompletedInLobby);
      this.lobbyGroup.add(handle.group);
      this.organelleHandles.push(handle);
      this.organelleColliders.push({
        id: org.id,
        position: org.position,
        radius: org.radius * 0.62,
      });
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
    const geo = new THREE.IcosahedronGeometry(0.18, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x164e63,
      emissiveIntensity: 0.5,
      roughness: 0.3,
      metalness: 0.1,
    });
    this.ambientMesh = new THREE.InstancedMesh(geo, mat, AMBIENT_COUNT);
    this.ambientMesh.frustumCulled = false;

    const palette = [
      new THREE.Color(0x5cd6c8),
      new THREE.Color(0xf5b942),
      new THREE.Color(0x8b7cf6),
      new THREE.Color(0x38bdf8),
      new THREE.Color(0xf97316),
    ];

    let seed = 9187;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const r = 4 + rand() * 36;
      const theta = rand() * Math.PI * 2;
      const y = 1.2 + rand() * 16;
      this.ambientBaseData.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        phase: rand() * Math.PI * 2,
        speed: 0.35 + rand() * 0.65,
        scale: 0.55 + rand() * 0.95,
      });
      this.ambientMesh.setColorAt(i, palette[i % palette.length]);
    }
    if (this.ambientMesh.instanceColor) {
      this.ambientMesh.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.ambientMesh);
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
    const mat = this.burstMesh.material as THREE.MeshStandardMaterial;
    mat.color.setHex(toolHex);
    mat.emissive.setHex(toolHex);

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

    // Trigger directed tool beam + expanding shockwave ring + subtle camera feedback
    this.actionBeamTarget = { ...pos };
    this.actionBeamMaxLife = success ? 0.52 : 0.34;
    this.actionBeamLife = this.actionBeamMaxLife;
    (this.actionBeamMesh.material as THREE.MeshBasicMaterial).color.setHex(toolHex);
    this.actionBeamMesh.visible = true;

    this.shockwaveMaxLife = success ? 0.68 : 0.38;
    this.shockwaveLife = this.shockwaveMaxLife;
    this.shockwaveMesh.position.set(pos.x, pos.y, pos.z);
    this.shockwaveMesh.rotation.set(tool === 'scanner' ? Math.PI / 2 : Math.PI / 2.2, 0, 0);
    (this.shockwaveMesh.material as THREE.MeshBasicMaterial).color.setHex(toolHex);
    this.shockwaveMesh.visible = true;

    if (this.avatar) {
      this.avatar.actionPulse = 1.0;
    }

    if (!this.settings.reducedMotion) {
      this.cameraTrauma = Math.min(1, this.cameraTrauma + (success ? 0.24 : 0.42));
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
    const geo = new THREE.PlaneGeometry(width, depth, 28, 48);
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

      const hNorm = Math.max(0, Math.min(1, (wy + 0.55) / 2.45));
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
   * Builds or refreshes the Molecular Labyrinth scene for any playable mission blueprint.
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

    const addArch = (z: number, x: number, width: number, color: number, rotY = 0) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(width, 0.42, 8, 22, Math.PI),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.24,
          roughness: 0.4,
          metalness: 0.14,
          transparent: true,
          opacity: 0.74,
        })
      );
      arch.position.set(x, 0, z);
      arch.rotation.y = rotY;
      this.labyrinthGroup.add(arch);
    };

    const buildDrapeSpinePoints = () =>
      blueprint.stages.map((s) => {
        const ent = entities.find((e) => e.id === s.targetEntityId);
        const sx = ent ? ent.position.x : 0;
        const sz = ent ? ent.position.z : 0;
        return new THREE.Vector3(sx, getLabyrinthFloorHeight(sx, sz, blueprint.biome) + 0.22, sz);
      });

    if (blueprint.biome === 'mitochondria_cristae') {
      // ===== BIOME 2: MITOCHONDRIAL CRISTAE BIOENERGETIC LABYRINTH =====
      const mainFloor = this.createSculptedLabyrinthFloor(
        72,
        114,
        0,
        -25,
        0xffd2a1,
        blueprint.biome
      );
      this.labyrinthGroup.add(mainFloor);

      // Folded inner-membrane cristae arches (warm amber-copper -> cyan-gold chemiosmotic vault)
      addArch(8, 0, 9.8, 0xb45309);
      addArch(-4, 0, 9.6, 0xd97706);
      addArch(-16, 0, 9.8, 0xea580c);
      addArch(-28, 0, 10.2, 0xf59e0b);
      addArch(-40, 0, 9.8, 0x0ea5e9);
      addArch(-52, 0, 9.6, 0xfbbf24);
      addArch(-62, 0, 9.0, 0x38bdf8);

      // Folded cristae membrane fins flanking the ETC ridge
      const finMat = new THREE.MeshStandardMaterial({
        color: 0xb45309,
        emissive: 0x78350f,
        emissiveIntensity: 0.28,
        roughness: 0.38,
        metalness: 0.15,
        transparent: true,
        opacity: 0.56,
        bumpMap: this.textures.membraneBump,
        bumpScale: 0.2,
      });
      for (const z of [-18, -26, -34, -42, -50]) {
        const leftFin = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.6, 0.75), finMat);
        leftFin.position.set(-9.6, 3.8, z);
        const rightFin = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.6, 0.75), finMat);
        rightFin.position.set(9.6, 3.8, z);
        this.labyrinthGroup.add(leftFin, rightFin);
      }

      // Luminous amber-gold bioenergetic spine draped over sculpted cristae floor
      const spinePoints = buildDrapeSpinePoints();
      const spineMesh = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spinePoints), 96, 0.14, 6, false),
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.8,
          roughness: 0.25,
        })
      );
      this.labyrinthGroup.add(spineMesh);

      // 4 compartment lights (amber matrix + copper ETC + cyan proton gradient + gold ATP turbine)
      const l1 = new THREE.PointLight(0xf59e0b, 24, 34, 1.4);
      l1.position.set(0, 6.5, 0);
      const l2 = new THREE.PointLight(0xea580c, 22, 34, 1.4);
      l2.position.set(-2, 6.5, -24);
      const l3 = new THREE.PointLight(0x38bdf8, 22, 34, 1.4);
      l3.position.set(2, 6.5, -39);
      const l4 = new THREE.PointLight(0xfde047, 26, 36, 1.4);
      l4.position.set(0, 6.5, -55);
      this.labyrinthGroup.add(l1, l2, l3, l4);
    } else if (blueprint.biome === 'proteostasis_vault') {
      // ===== BIOME 3: PROTEOSTASIS & AUTOLYSOSOME VAULT =====
      const mainFloor = this.createSculptedLabyrinthFloor(
        72,
        116,
        0,
        -26,
        0xe9c4d8,
        blueprint.biome
      );
      this.labyrinthGroup.add(mainFloor);

      // ER quality-control coral -> proteasome orange-amber -> mitophagy violet -> acidic rose lysosomal vault
      addArch(8, 0, 9.8, 0xc9604b);
      addArch(-4, 0, 9.6, 0xea580c);
      addArch(-17, 0, 9.6, 0xf97316);
      addArch(-30, 0, 10.2, 0x9333ea);
      addArch(-43, 0, 10.0, 0xdb2777);
      addArch(-55, 0, 9.6, 0xe11d48);
      addArch(-64, 0, 9.2, 0xf43f5e);

      // Translucent acidic lysosomal membrane curtains framing the autophagy zone
      const lysoWallMat = new THREE.MeshStandardMaterial({
        color: 0x9f1239,
        emissive: 0x4c0519,
        emissiveIntensity: 0.25,
        roughness: 0.34,
        metalness: 0.12,
        transparent: true,
        opacity: 0.48,
        bumpMap: this.textures.membraneBump,
        bumpScale: 0.16,
      });
      for (const z of [-38, -50]) {
        const wL = new THREE.Mesh(new THREE.BoxGeometry(4.2, 8.4, 0.75), lysoWallMat);
        wL.position.set(-9.4, 4.2, z);
        const wR = new THREE.Mesh(new THREE.BoxGeometry(4.2, 8.4, 0.75), lysoWallMat);
        wR.position.set(9.4, 4.2, z);
        this.labyrinthGroup.add(wL, wR);
      }

      // Luminous rose-amber proteostasis pathway spine draped over sculpted vault floor
      const spinePoints = buildDrapeSpinePoints();
      const spineMesh = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spinePoints), 96, 0.14, 6, false),
        new THREE.MeshStandardMaterial({
          color: 0xf472b6,
          emissive: 0xbe185d,
          emissiveIntensity: 0.75,
          roughness: 0.28,
        })
      );
      this.labyrinthGroup.add(spineMesh);

      // 4 compartment lights (coral ERAD + orange 26S + violet mitophagy + rose acidic autolysosome)
      const l1 = new THREE.PointLight(0xf97316, 22, 34, 1.4);
      l1.position.set(0, 6.5, -2);
      const l2 = new THREE.PointLight(0xfbbf24, 20, 34, 1.4);
      l2.position.set(0, 6.5, -22);
      const l3 = new THREE.PointLight(0xc084fc, 22, 34, 1.4);
      l3.position.set(0, 6.5, -42);
      const l4 = new THREE.PointLight(0xf43f5e, 26, 36, 1.4);
      l4.position.set(0, 6.5, -59);
      this.labyrinthGroup.add(l1, l2, l3, l4);
    } else if (blueprint.biome !== 'gene_to_signal') {
      // ===== ORGANELLE-SPECIFIC 6-STAGE BIOMES (6 Distinct Atmospheric Worlds) =====
      const biomeTheme: Record<
        Exclude<MissionBiome, 'gene_to_signal' | 'mitochondria_cristae' | 'proteostasis_vault'>,
        {
          floorTint: number;
          arches: number[];
          wallColor: number;
          wallEmissive: number;
          spineColor: number;
          spineEmissive: number;
          lights: [number, number, number, number];
          structureKind: 'pillars' | 'rails' | 'cisternae' | 'curtains' | 'rings';
        }
      > = {
        nucleus_chromatin: {
          floorTint: 0xc9c2ff,
          arches: [0x5b42b8, 0x7c3aed, 0x8b5cf6, 0x6366f1, 0xa855f7, 0x38bdf8],
          wallColor: 0x4c1d95,
          wallEmissive: 0x2e1065,
          spineColor: 0xc084fc,
          spineEmissive: 0x7e22ce,
          lights: [0xa78bfa, 0x818cf8, 0xc084fc, 0x38bdf8],
          structureKind: 'pillars',
        },
        ribosome_cytosol: {
          floorTint: 0xbaf5eb,
          arches: [0x0f766e, 0x14b8a6, 0x2dd4bf, 0x0d9488, 0x34d399, 0x38bdf8],
          wallColor: 0x115e59,
          wallEmissive: 0x042f2e,
          spineColor: 0x5eead4,
          spineEmissive: 0x0f766e,
          lights: [0x2dd4bf, 0x34d399, 0x5eead4, 0x38bdf8],
          structureKind: 'rails',
        },
        er_labyrinth: {
          floorTint: 0xffd0be,
          arches: [0xc2410c, 0xe07a5f, 0xea580c, 0xf97316, 0xf59e0b, 0x34d399],
          wallColor: 0x9a3412,
          wallEmissive: 0x431407,
          spineColor: 0xfdba74,
          spineEmissive: 0xc2410c,
          lights: [0xfb923c, 0xe07a5f, 0xf59e0b, 0xfde047],
          structureKind: 'cisternae',
        },
        golgi_secretory: {
          floorTint: 0xbef5dc,
          arches: [0x047857, 0x10b981, 0x34d399, 0x14b8a6, 0x0ea5e9, 0x38bdf8],
          wallColor: 0x065f46,
          wallEmissive: 0x022c22,
          spineColor: 0x34d399,
          spineEmissive: 0x047857,
          lights: [0x34d399, 0x10b981, 0x2dd4bf, 0x38bdf8],
          structureKind: 'cisternae',
        },
        membrane_signaling: {
          floorTint: 0xbce6ff,
          arches: [0x0369a1, 0x0284c7, 0x38bdf8, 0x0ea5e9, 0xf59e0b, 0x34d399],
          wallColor: 0x075985,
          wallEmissive: 0x082f49,
          spineColor: 0x38bdf8,
          spineEmissive: 0x0284c7,
          lights: [0x38bdf8, 0x0ea5e9, 0xf59e0b, 0x34d399],
          structureKind: 'curtains',
        },
        endosome_trafficking: {
          floorTint: 0xcbd8ff,
          arches: [0x1d4ed8, 0x3b82f6, 0x6366f1, 0x8b5cf6, 0x06b6d4, 0x38bdf8],
          wallColor: 0x1e3a8a,
          wallEmissive: 0x172554,
          spineColor: 0x60a5fa,
          spineEmissive: 0x2563eb,
          lights: [0x60a5fa, 0x818cf8, 0x38bdf8, 0xa78bfa],
          structureKind: 'rings',
        },
      };

      const theme = biomeTheme[blueprint.biome];
      const mainFloor = this.createSculptedLabyrinthFloor(
        72,
        110,
        0,
        -24,
        theme.floorTint,
        blueprint.biome
      );
      this.labyrinthGroup.add(mainFloor);

      // Six organic biological vault arches framing each stage chamber
      const archZs = [8, -4, -15, -26, -38, -50];
      archZs.forEach((z, idx) => {
        addArch(z, 0, idx % 2 === 0 ? 9.8 : 9.4, theme.arches[idx] ?? theme.arches[0]);
      });

      // Organelle-specific side architectural ribs/curtains/pillars/rings
      const sideMat = new THREE.MeshStandardMaterial({
        color: theme.wallColor,
        emissive: theme.wallEmissive,
        emissiveIntensity: 0.3,
        roughness: 0.36,
        metalness: 0.14,
        transparent: true,
        opacity: 0.52,
        bumpMap: this.textures.membraneBump,
        bumpScale: 0.18,
      });

      for (const z of [-10, -22, -34, -46]) {
        if (theme.structureKind === 'pillars') {
          // Chromatin histone columns
          const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 8.6, 8), sideMat);
          pL.position.set(-9.4, 4.3, z);
          const pR = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 8.6, 8), sideMat);
          pR.position.set(9.4, 4.3, z);
          this.labyrinthGroup.add(pL, pR);
        } else if (theme.structureKind === 'rails') {
          // Cytosolic mRNA / tRNA guide beams
          const rL = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 12, 7), sideMat);
          rL.rotation.x = Math.PI / 2;
          rL.position.set(-9.2, 3.2, z);
          const rR = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 12, 7), sideMat);
          rR.rotation.x = Math.PI / 2;
          rR.position.set(9.2, 3.2, z);
          this.labyrinthGroup.add(rL, rR);
        } else if (theme.structureKind === 'rings') {
          // Clathrin & endosome geodesic sorting hoops
          const ringL = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.24, 6, 12), sideMat);
          ringL.position.set(-9.4, 3.6, z);
          ringL.rotation.y = Math.PI / 2;
          const ringR = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.24, 6, 12), sideMat);
          ringR.position.set(9.4, 3.6, z);
          ringR.rotation.y = Math.PI / 2;
          this.labyrinthGroup.add(ringL, ringR);
        } else if (theme.structureKind === 'curtains') {
          // Translucent plasma membrane bilayer curtains
          const cL = new THREE.Mesh(new THREE.PlaneGeometry(10, 8.5), sideMat);
          cL.rotation.y = Math.PI / 2;
          cL.position.set(-10.2, 4.25, z);
          const cR = new THREE.Mesh(new THREE.PlaneGeometry(10, 8.5), sideMat);
          cR.rotation.y = -Math.PI / 2;
          cR.position.set(10.2, 4.25, z);
          this.labyrinthGroup.add(cL, cR);
        } else {
          // Folded ER / Golgi cisternae baffles
          const bL = new THREE.Mesh(new THREE.BoxGeometry(3.6, 7.8, 0.75), sideMat);
          bL.position.set(-9.6, 3.9, z);
          const bR = new THREE.Mesh(new THREE.BoxGeometry(3.6, 7.8, 0.75), sideMat);
          bR.position.set(9.6, 3.9, z);
          this.labyrinthGroup.add(bL, bR);
        }
      }

      // Terminal translucent membrane curtain behind Stage 6 (z = -59)
      const endCurtain = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 11),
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
      endCurtain.position.set(0, 5.2, -59.2);
      this.labyrinthGroup.add(endCurtain);

      // Glowing molecular pathway spine draped over sculpted 6-stage organelle floor
      const spinePoints = buildDrapeSpinePoints();
      const spineMesh = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spinePoints), 96, 0.14, 6, false),
        new THREE.MeshStandardMaterial({
          color: theme.spineColor,
          emissive: theme.spineEmissive,
          emissiveIntensity: 0.78,
          roughness: 0.26,
        })
      );
      this.labyrinthGroup.add(spineMesh);

      // 4 local atmospheric compartment lights
      const lightZs = [-1, -18, -35, -52];
      theme.lights.forEach((hex, idx) => {
        const pt = new THREE.PointLight(hex, 23, 36, 1.4);
        pt.position.set(idx % 2 === 0 ? -1.5 : 1.5, 6.5, lightZs[idx]);
        this.labyrinthGroup.add(pt);
      });
    } else {
      // ===== BIOME 1: FROM GENE TO SIGNAL LABYRINTH =====
      const mainFloor = this.createSculptedLabyrinthFloor(
        84,
        142,
        -2,
        -38,
        0xffffff,
        blueprint.biome
      );
      this.labyrinthGroup.add(mainFloor);

      // Nucleus Chromatin Vault arches (violet-indigo)
      addArch(8, 0, 9.8, 0x5b42b8);
      addArch(-2, 0, 9.6, 0x6d4fd6);
      addArch(-11, 0, 9.2, 0x5b42b8);

      // Nuclear Envelope Membrane Wall flanking the Nuclear Pore Gateway at z = -16.2
      const envWallMat = new THREE.MeshStandardMaterial({
        color: 0x3b2c7a,
        roughness: 0.35,
        metalness: 0.1,
        transparent: true,
        opacity: 0.56,
        bumpMap: this.textures.membraneBump,
        bumpScale: 0.15,
      });
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 9.5, 0.8), envWallMat);
      leftWall.position.set(-6.4, 4.75, -16.2);
      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 9.5, 0.8), envWallMat);
      rightWall.position.set(6.4, 4.75, -16.2);
      this.labyrinthGroup.add(leftWall, rightWall);

      // Cytosol & Rough ER Coral Cisternae ribs lining z = -22 to -50
      for (const z of [-24, -33, -42, -50]) {
        addArch(z, 0.5, 9.6, z <= -33 ? 0xc9604b : 0x2b7a8c);
      }

      // Golgi Emerald Cisternae arches (z = -56, -64)
      addArch(-56, 0, 9.4, 0x2a947c);
      addArch(-66, 0, 9.0, 0x38bdf8);

      // Plasma Membrane Translucent Frontier Curtain behind Stage 11 (z = -84.5)
      const pmCurtain = new THREE.Mesh(
        new THREE.PlaneGeometry(28, 12),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: this.textures.membraneAlbedo,
          bumpMap: this.textures.membraneBump,
          bumpScale: 0.2,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
        })
      );
      pmCurtain.position.set(-3, 5.5, -88.5);
      this.labyrinthGroup.add(pmCurtain);

      // Nuclear Feedback Chamber canopy at (-15.5, -76)
      addArch(-76, -15.5, 7.2, 0xa855f7, Math.PI / 2);

      // Glowing Biological Pathway Spine guiding along stages 1..13 draped over sculpted floor
      const spinePoints = buildDrapeSpinePoints();
      const spineCurve = new THREE.CatmullRomCurve3(spinePoints);
      const spineMesh = new THREE.Mesh(
        new THREE.TubeGeometry(spineCurve, 120, 0.13, 6, false),
        new THREE.MeshStandardMaterial({
          color: 0x5cd6c8,
          emissive: 0x0d9488,
          emissiveIntensity: 0.72,
          roughness: 0.3,
        })
      );
      this.labyrinthGroup.add(spineMesh);

      // Local compartment lights (4 point lights max)
      const l1 = new THREE.PointLight(0xa78bfa, 22, 34, 1.4);
      l1.position.set(0, 6.5, -2);
      const l2 = new THREE.PointLight(0xf97316, 20, 34, 1.4);
      l2.position.set(2, 6.5, -39);
      const l3 = new THREE.PointLight(0x34d399, 20, 34, 1.4);
      l3.position.set(0, 6.5, -60);
      const l4 = new THREE.PointLight(0x38bdf8, 24, 38, 1.4);
      l4.position.set(-6, 6.5, -80);
      this.labyrinthGroup.add(l1, l2, l3, l4);
    }

    // Continuous 360° Outer Supply Circle track, radial access bridges & orbiting flow beads
    const outerRing = getOuterSupplyRingForZones(blueprint.zones);
    if (outerRing) {
      this.buildOuterSupplyCircleVisuals(outerRing, blueprint.zones, blueprint.biome);
    }

    // All interactive molecular entities
    for (const entity of entities) {
      const handle = buildMoleculeModel(entity, this.textures);
      this.labyrinthGroup.add(handle.group);
      this.moleculeHandles.set(entity.id, handle);
    }

    // Active Stage Guide Column Beacon
    this.missionGuideBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.55, 8.5, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.labyrinthGroup.add(this.missionGuideBeacon);

    this.syncMissionEntities(entities, currentStageIndex);
  }

  private buildOuterSupplyCircleVisuals(
    ring: OuterRingSpec,
    zones: CorridorZone[],
    biome: MissionBiome
  ): void {
    const sampleCount = 64;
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
      new THREE.TubeGeometry(curve, 128, 0.24, 6, true),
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
      return new THREE.Vector3(ring.cx + dx * 1.12, p.y + 2.6, ring.cz + dz * 1.12);
    });
    const outerRail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outerRailPts, true), 96, 0.08, 5, true),
      new THREE.MeshBasicMaterial({
        color: 0x5eead4,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    this.labyrinthGroup.add(outerRail);

    // Lateral access-bridge floor guides connecting central mission corridor to East & West arcs
    const bridgeMat = new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: 0x0f766e,
      emissiveIntensity: 0.65,
      roughness: 0.3,
      transparent: true,
      opacity: 0.82,
    });
    for (const zZone of zones) {
      if (zZone.ring) continue;
      if (zZone.maxX - zZone.minX < 36) continue;
      const midZ = (zZone.minZ + zZone.maxZ) * 0.5;
      const normalizedDz = (midZ - ring.cz) / ring.rz;
      if (Math.abs(normalizedDz) >= 0.96) continue;
      const ringHalfX = ring.rx * Math.sqrt(Math.max(0.05, 1 - normalizedDz * normalizedDz));
      const eastX = ring.cx + ringHalfX;
      const westX = ring.cx - ringHalfX;

      const buildBridgeTube = (xStart: number, xEnd: number) => {
        const bPts: THREE.Vector3[] = [];
        for (let k = 0; k <= 8; k++) {
          const x = THREE.MathUtils.lerp(xStart, xEnd, k / 8);
          bPts.push(new THREE.Vector3(x, getLabyrinthFloorHeight(x, midZ, biome) + 0.24, midZ));
        }
        const mesh = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bPts), 16, 0.13, 5, false),
          bridgeMat
        );
        this.labyrinthGroup.add(mesh);
      };

      buildBridgeTube(8.5, eastX);
      buildBridgeTube(-8.5, westX);
    }

    // 12 bioluminescent metabolite flow beads continuously gliding along the 360° supply circle
    const beadGeo = new THREE.IcosahedronGeometry(0.32, 0);
    const beadPalette = [0xfbbf24, 0x34d399, 0xa78bfa, 0x38bdf8];
    this.outerRingFlowBeads = [];
    for (let i = 0; i < 12; i++) {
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
      const offset = i / 12;
      const initPt = curve.getPointAt(offset);
      bead.position.set(initPt.x, initPt.y + 0.85, initPt.z);
      this.labyrinthGroup.add(bead);
      this.outerRingFlowBeads.push({ mesh: bead, offset });
    }
  }

  public syncMissionEntities(entities: MoleculeEntity[], currentStageIndex: number): void {
    this.moleculeEntities = entities;
    this.activeMissionStageIndex = currentStageIndex;

    const activeStageDef = this.activeMissionStages[currentStageIndex];

    for (const entity of entities) {
      const handle = this.moleculeHandles.get(entity.id);
      if (!handle) continue;
      const haloMat = handle.haloRing.material as THREE.MeshStandardMaterial;

      if (entity.stageIndex === -2) {
        const factorHex = new THREE.Color(
          LIMITING_FACTOR_COLORS[entity.limitingFactor ?? 'atp'] ?? '#34d399'
        ).getHex();
        if (entity.completed) {
          haloMat.color.setHex(0x34d399);
          haloMat.emissive.setHex(0x065f46);
          haloMat.emissiveIntensity = 0.48;
          handle.targetProgress = 1;
        } else {
          // Every unvisited station on the Outer Supply Circle shines in its limiting-factor hue
          haloMat.color.setHex(factorHex);
          haloMat.emissive.setHex(factorHex);
          haloMat.emissiveIntensity = 0.96;
          handle.targetProgress = 0;
        }
      } else if (entity.completed) {
        haloMat.color.setHex(0x34d399);
        haloMat.emissive.setHex(0x059669);
        haloMat.emissiveIntensity = 0.85;
        handle.targetProgress = 1;
      } else if (activeStageDef && entity.id === activeStageDef.targetEntityId) {
        haloMat.color.setHex(0xfbbf24);
        haloMat.emissive.setHex(0xd97706);
        haloMat.emissiveIntensity = 1.05;
        handle.targetProgress = 0;
        if (this.missionGuideBeacon) {
          this.missionGuideBeacon.visible = this.settings.showNavAssist;
          this.missionGuideBeacon.position.set(entity.position.x, 4.3, entity.position.z);
        }
      } else if (entity.stageIndex === -1) {
        haloMat.color.setHex(entity.visualKind === 'atp_node' ? 0xfbbf24 : 0xf87171);
        haloMat.emissive.setHex(entity.visualKind === 'atp_node' ? 0xb45309 : 0x991b1b);
        haloMat.emissiveIntensity = 0.6;
        handle.targetProgress = 0;
      } else {
        haloMat.color.setHex(0x64748b);
        haloMat.emissive.setHex(0x1e293b);
        haloMat.emissiveIntensity = 0.25;
        handle.targetProgress = 0;
      }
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
    this.worldMode = mode;
    this.lobbyGroup.visible = mode === 'lobby';
    this.labyrinthGroup.visible = mode === 'mission';

    if (mode === 'lobby') {
      const defY = Math.max(4.2, getLobbyFloorHeight(0, 14.5) + 2.4);
      this.playerPos = spawnPos ? { ...spawnPos } : { x: 0, y: defY, z: 14.5 };
      this.playerYaw = spawnYaw ?? 0;
      this.playerPitch = -0.04;
      this.scene.background = new THREE.Color(0x07141d);
      this.scene.fog = new THREE.FogExp2(0x07141d, 0.0115);
    } else {
      const sp = spawnPos ? { ...spawnPos } : { x: 0, y: 2.1, z: 9.5 };
      sp.y = Math.max(sp.y, getLabyrinthFloorHeight(sp.x, sp.z, this.activeMissionBiome) + 1.65);
      this.playerPos = sp;
      this.playerYaw = spawnYaw ?? 0;
      this.playerPitch = -0.02;
      const biomeFogMap: Record<MissionBiome, number> = {
        gene_to_signal: 0x07141d,
        mitochondria_cristae: 0x1a1008,
        proteostasis_vault: 0x170a14,
        nucleus_chromatin: 0x0e0a22,
        ribosome_cytosol: 0x061b1e,
        er_labyrinth: 0x1e0e0b,
        golgi_secretory: 0x061a18,
        membrane_signaling: 0x061426,
        endosome_trafficking: 0x0c1126,
      };
      const biomeFogHex = biomeFogMap[this.activeMissionBiome] ?? 0x07141d;
      this.scene.background = new THREE.Color(biomeFogHex);
      this.scene.fog = new THREE.FogExp2(biomeFogHex, 0.0155);
    }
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
   * Launches the in-place 3D Mission Victory Recap & Super Mario 64–style 360° Hero Orbit.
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
    this.victoryDuration = this.settings.reducedMotion ? 2.4 : 7.6;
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
    this.victoryLastHudEmit = 0;
    this.victoryOnProgress = onProgress;
    this.victoryOnComplete = onComplete;
    this.screenState = 'victory_celebration';

    // Hide the yellow guide column so the celebratory scene is clean and dramatic
    if (this.missionGuideBeacon) {
      this.missionGuideBeacon.visible = false;
    }

    // Build luminous 3D Pathway Recap Messenger Orb
    const orbGroup = new THREE.Group();
    const coreOrb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.45, 1),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.65,
        roughness: 0.15,
        metalness: 0.25,
      })
    );
    const outerAura = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.055, 8, 28),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    const orbLight = new THREE.PointLight(0xfde047, 18, 16, 1.4);
    orbGroup.add(coreOrb, outerAura, orbLight);
    this.scene.add(orbGroup);
    this.victoryOrbGroup = orbGroup;

    // Build floating 3D Mission Relic mesh (appears during Act 2 Mario 64 360° Hero Orbit)
    const relicGroup = buildRelicModel(relic);
    relicGroup.visible = false;
    relicGroup.scale.setScalar(0.001);
    const relicLight = new THREE.PointLight(relic.hexColor, 20, 14, 1.4);
    relicGroup.add(relicLight);
    this.scene.add(relicGroup);
    this.victoryRelicGroup = relicGroup;

    onProgress({ phase: 'recap', progress: 0, activeRecapStageIndex: 0 });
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
    if (this.victoryOrbGroup) {
      this.scene.remove(this.victoryOrbGroup);
      this.victoryOrbGroup = null;
    }
    if (this.victoryRelicGroup) {
      this.scene.remove(this.victoryRelicGroup);
      this.victoryRelicGroup = null;
    }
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

  public setWaypointOrganelle(id: OrganelleId | null): void {
    this.waypointOrganelleId = id;
    if (!id) {
      this.waypointBeam.visible = false;
      return;
    }
    const org = ORGANELLES.find((o) => o.id === id);
    if (org) {
      this.waypointBeam.position.set(org.position.x, org.position.y + 5.5, org.position.z);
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
    const approachDist = org.radius + 5.2;
    const rawPos: Vec3 = {
      x: org.position.x - dir.x * approachDist,
      y: Math.max(3.2, org.position.y - 0.6),
      z: org.position.z - dir.z * approachDist,
    };
    // Special open front approach for Nucleus so player faces it cleanly
    if (id === 'nucleus') {
      rawPos.x = 0;
      rawPos.z = org.position.z + approachDist;
    }
    this.playerPos = resolveLobbyCollision(rawPos, 1.1, CELL_RADIUS, this.organelleColliders);
    this.playerVel = { x: 0, y: 0, z: 0 };
    this.playerYaw = Math.atan2(
      -(org.position.x - this.playerPos.x),
      -(org.position.z - this.playerPos.z)
    );
    const dy = org.position.y - this.playerPos.y;
    const horiz = Math.max(1, Math.hypot(org.position.x - this.playerPos.x, org.position.z - this.playerPos.z));
    this.playerPitch = Math.max(-0.5, Math.min(0.5, Math.atan2(dy, horiz)));
    this.updateCameraTransform();
  }

  public teleportToLabyrinthPosition(pos: Vec3, yaw: number): void {
    if (this.worldMode !== 'mission') return;
    this.playerPos = { ...pos };
    this.playerYaw = yaw;
    this.playerPitch = -0.02;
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

  public updateSettings(next: GameSettings): void {
    this.settings = { ...next };
    this.cameraMode = next.cameraMode ?? 'first_person';
    if (next.reducedMotion) {
      this.aerialBlend = this.cameraMode === 'aerial' ? 1 : 0;
    }
    this.camera.fov = next.fov;
    this.camera.updateProjectionMatrix();
    this.renderer.toneMappingExposure = 1.12 * next.brightness;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && next.graphicsPreset !== 'low';
    this.applyResolutionScale();
    if (this.waypointOrganelleId) {
      this.waypointBeam.visible = next.showNavAssist;
    }
    if (this.missionGuideBeacon) {
      this.missionGuideBeacon.visible = next.showNavAssist;
    }
    // Scale ambient particle visibility by graphics preset
    if (this.ambientMesh) {
      const presetCounts = { low: 80, medium: 150, high: 210, ultra: AMBIENT_COUNT };
      this.ambientMesh.count = presetCounts[next.graphicsPreset];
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

  public setTouchMove(vx: number, vz: number): void {
    this.touchMoveX = Math.max(-1, Math.min(1, vx));
    this.touchMoveZ = Math.max(-1, Math.min(1, vz));
  }

  public setTouchVertical(vy: number): void {
    this.touchMoveY = Math.max(-1, Math.min(1, vy));
  }

  public addTouchLook(dx: number, dy: number): void {
    if (this.screenState !== 'playing') return;
    const sens = 0.0042 * this.settings.touchLookSensitivity * this.settings.cameraSensitivity;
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
    const sens = 0.0022 * this.settings.cameraSensitivity;
    if (this.pointerLocked) {
      this.playerYaw -= e.movementX * sens;
      this.playerPitch = Math.max(-1.25, Math.min(1.25, this.playerPitch - e.movementY * sens));
    } else if (this.isDraggingLook) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.dragMovedPx += Math.abs(dx) + Math.abs(dy);
      this.playerYaw -= dx * sens * 1.35;
      this.playerPitch = Math.max(-1.25, Math.min(1.25, this.playerPitch - dy * sens * 1.35));
    }
  };

  private onMouseUp = (e: MouseEvent): void => {
    if (e.button === 0 && this.isDraggingLook) {
      this.isDraggingLook = false;
      // Short click without dragging: interact if aiming at a target, else offer pointer lock
      if (this.dragMovedPx < 6 && this.screenState === 'playing') {
        const hit = this.performCenterRaycast();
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
    const targetFov = this.zoomLevel === 'organelle' ? this.settings.fov : zoomSpec.fov;
    const targetPullback =
      this.worldMode === 'lobby' ? zoomSpec.cameraPullbackLobby : zoomSpec.cameraPullbackMission;
    const targetHeight =
      this.worldMode === 'lobby'
        ? zoomSpec.cameraHeightLobby
        : this.zoomLevel === 'whole_cell'
          ? 6.2
          : 0;
    const targetDolly = zoomSpec.focusDollyFactor;

    const damp = this.settings.reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);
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
          ? { en: 'Mission Complete · Organelle Active', es: 'Misión Completada · Orgánulo Activo' }
          : { en: 'Playable Mission Portal Available', es: 'Portal de Misión Jugable Disponible' }
        : { en: 'Living Organelle · Future Mission Portal', es: 'Orgánulo Vivo · Portal de Misión Futura' },
      actionHint: {
        en: '[E / Click] Open Mission Portal · [RMB] Scan Organelle',
        es: '[E / Clic] Abrir Portal · [Clic Der.] Escanear Orgánulo',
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
        es: '[E / Clic] Aplicar Herramienta · [Clic Der.] Escaneo Profundo',
      },
      distance,
      accentColor: chosenEntity.completed ? '#34d399' : '#fbbf24',
      entityRef: chosenEntity,
    };
  }

  private performCenterRaycast(): InspectedTarget | null {
    const isAerial = this.aerialBlend > 0.35;
    this.raycaster.setFromCamera(_centerNdc, this.camera);
    this.raycaster.far = this.worldMode === 'lobby' ? (isAerial ? 48 : 32) : (isAerial ? 28 : 18);

    if (this.worldMode === 'lobby') {
      const proxies = this.organelleHandles.map((h) => h.hitProxy);
      let hits = this.raycaster.intersectObjects(proxies, false);

      // In aerial mode, fall back to a forward ray from the Bio-Explorer avatar so walking up to an organelle locks cleanly
      if (hits.length === 0 && isAerial) {
        const yawTotal = this.playerYaw + this.sensorYawOffset;
        _avatarOrigin.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);
        _avatarForward.set(-Math.sin(yawTotal), 0.04, -Math.cos(yawTotal)).normalize();
        this.raycaster.set(_avatarOrigin, _avatarForward);
        this.raycaster.far = 28;
        hits = this.raycaster.intersectObjects(proxies, false);
      }

      if (hits.length > 0) {
        const orgId = hits[0].object.userData.organelleId as OrganelleId;
        const def = ORGANELLES.find((o) => o.id === orgId);
        if (def) return this.buildOrganelleTarget(def, hits[0].distance);
      }

      // Check outer plasma membrane proteins & cholesterol-rich lipid rafts!
      const membraneProxies = this.membraneInspectables.map((m) => m.hitProxy);
      this.raycaster.setFromCamera(_centerNdc, this.camera);
      this.raycaster.far = 42;
      const memHits = this.raycaster.intersectObjects(membraneProxies, false);
      if (memHits.length > 0) {
        const featId = memHits[0].object.userData.membraneFeatureId as string;
        const feat = this.membraneInspectables.find((m) => m.id === featId);
        if (feat) {
          return {
            kind: 'organelle',
            id: feat.id,
            name: feat.name,
            compartment: feat.compartment,
            functionDesc: feat.functionDesc,
            stateLabel: feat.stateLabel,
            partners: feat.partners,
            actionHint: feat.actionHint,
            distance: memHits[0].distance,
            accentColor: feat.accentColor,
            portalOrganelleId: 'plasma_membrane',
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
        dist < 44;

      out.push({
        id: org.id,
        x: ((_proj.x + 1) * 0.5) * width,
        y: ((-_proj.y + 1) * 0.5) * height,
        distance: dist,
        visible,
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
      if (d < org.radius + 4.2 && d < bestDist) {
        bestDist = d;
        closest = org.id;
      }
    }
    return closest;
  }

  private stepSimulation(dt: number): void {
    const motionScale = this.settings.reducedMotion ? 0.2 : 1.0;
    this.elapsedSec += dt * motionScale;

    // 1. Live World Camera Tour during Title Screen
    if (this.screenState === 'title') {
      const t = this.elapsedSec * 0.14;
      this.camera.position.set(
        Math.sin(t) * 23,
        7.8 + Math.sin(t * 1.6) * 2.2,
        Math.cos(t) * 23 + 3
      );
      this.camera.lookAt(0, 4.8, -5);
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

    // 1b. In-Place 3D Mission Victory Recap & Super Mario 64–Style 360° Hero Orbit
    if (this.victoryActive && this.screenState === 'victory_celebration') {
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

      // Animate luminous pathway recap orb + trigger emerald/gold flare as each stage lights up
      if (this.victoryOrbGroup) {
        this.victoryOrbGroup.visible = frame.phase === 'recap';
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
          activeRecapStageIndex: frame.activeRecapStageIndex,
        });
      }

      if (rawProg >= 1) {
        const done = this.victoryOnComplete;
        this.clearVictoryVisuals();
        done?.();
      }
    } else if (this.screenState === 'playing') {
      // 2. Fluid 3D Cytosolic Swimming Locomotion + Shift-Direction Rotation + Buoyancy
      const kb = resolveKeyboardSwimAndRotate(this.keys);
      if (kb.rotateYaw !== 0 || kb.rotatePitch !== 0) {
        const yawRate = 1.95 * this.settings.cameraSensitivity;
        const pitchRate = 1.35 * this.settings.cameraSensitivity;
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
      const swimSpeed = this.worldMode === 'lobby' ? 12.2 : 9.6;
      const vertSpeed = this.worldMode === 'lobby' ? 7.2 : 5.4;

      const targetVel = computeSwimVelocityTarget(
        yawTotal,
        pitchTotal,
        moveZ,
        moveX,
        moveY,
        swimSpeed,
        vertSpeed
      );

      // Exponential hydrodynamic drag so movement glides smoothly like swimming through cytosol
      const fluidDamp = 1 - Math.exp(-6.8 * dt);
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
            this.organelleColliders
          );
        } else {
          this.playerPos = resolveLabyrinthCollision(
            this.playerPos,
            desired,
            this.activeMissionZones,
            1.25,
            6.4,
            this.activeMissionBiome
          );
        }
      }

      this.updateCameraTransform(dt);
      this.callbacks.onCellularTick(dt);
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

    // Update Bio-Explorer Avatar visibility & per-frame swimming animation (skipped during victory_celebration which drives avatar directly)
    if (this.avatar && !this.victoryActive) {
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
      for (let i = 0; i < this.membraneAnimatedParts.length; i++) {
        const mp = this.membraneAnimatedParts[i];
        mp.rotation.y += dt * (0.65 + (i % 3) * 0.25) * motionScale;
      }
    }

    if (this.cameraTrauma > 0) {
      this.cameraTrauma = Math.max(0, this.cameraTrauma - dt * 1.9);
    }

    if (this.labyrinthGroup.visible) {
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

    // 4. Floating Cytoplasmic Instanced Molecules
    const count = this.ambientMesh.count;
    for (let i = 0; i < count; i++) {
      const b = this.ambientBaseData[i];
      const wave = this.elapsedSec * b.speed + b.phase;
      _dummy.position.set(
        b.x + Math.sin(wave) * 0.9,
        b.y + Math.cos(wave * 1.2) * 0.65,
        (this.worldMode === 'mission' ? b.z - 40 : b.z) + Math.cos(wave * 0.8) * 0.9
      );
      _dummy.rotation.set(wave * 0.4, wave * 0.6, 0);
      _dummy.scale.setScalar(b.scale);
      _dummy.updateMatrix();
      this.ambientMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.ambientMesh.instanceMatrix.needsUpdate = true;

    // 5. Directed Molecular Action Beam & Expanding Shockwave Ring
    if (this.actionBeamLife > 0) {
      this.actionBeamLife = Math.max(0, this.actionBeamLife - dt);
      const frac = this.actionBeamLife / this.actionBeamMaxLife;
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
      _beamEnd.set(this.actionBeamTarget.x, this.actionBeamTarget.y, this.actionBeamTarget.z);
      _beamMid.addVectors(_beamStart, _beamEnd).multiplyScalar(0.5);
      _beamDir.subVectors(_beamEnd, _beamStart);
      const len = Math.max(0.2, _beamDir.length());
      _beamDir.normalize();
      _beamQuat.setFromUnitVectors(_upAxis, _beamDir);

      this.actionBeamMesh.position.copy(_beamMid);
      this.actionBeamMesh.quaternion.copy(_beamQuat);
      this.actionBeamMesh.scale.set(0.55 + frac * 1.15, len, 0.55 + frac * 1.15);
      (this.actionBeamMesh.material as THREE.MeshBasicMaterial).opacity = frac * 0.78;
      if (this.actionBeamLife <= 0) {
        this.actionBeamMesh.visible = false;
      }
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
        this.stepSimulation(dt);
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

    this.resizeObserver?.disconnect();
    this.textures.dispose();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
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
