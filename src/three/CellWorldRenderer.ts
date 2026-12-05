import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type {
  GameScreenState,
  GameSettings,
  InspectedTarget,
  MoleculeEntity,
  OrganelleId,
  SensorNavigationMode,
  Vec3,
  WorldMode,
} from '../types/game';
import { ORGANELLES } from '../data/organelles';
import { GENE_TO_SIGNAL_STAGES } from '../data/missionGeneToSignal';
import {
  GENE_TO_SIGNAL_ZONES,
  resolveLabyrinthCollision,
  resolveLobbyCollision,
  type SphereCollider,
} from '../engine/collision';
import { createBioTextureLibrary, type BioTextureLibrary } from './proceduralTextures';
import { buildOrganelleModel, type OrganelleMeshHandle } from './organelleBuilders';
import { buildMoleculeModel, type MoleculeMeshHandle } from './moleculeBuilders';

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
}

// Pre-allocated scratch math helpers to avoid per-frame GC allocations
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _move = new THREE.Vector3();
const _proj = new THREE.Vector3();
const _centerNdc = new THREE.Vector2(0, 0);
const _dummy = new THREE.Object3D();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

const CELL_RADIUS = 46;
const AMBIENT_COUNT = 240;
const BURST_COUNT = 48;

interface BurstParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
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
  private moleculeHandles = new Map<string, MoleculeMeshHandle>();
  private moleculeEntities: MoleculeEntity[] = [];
  private activeMissionStageIndex = 0;

  private ambientMesh!: THREE.InstancedMesh;
  private ambientBaseData: Array<{ x: number; y: number; z: number; phase: number; speed: number; scale: number }> = [];
  private burstMesh!: THREE.InstancedMesh;
  private burstParticles: BurstParticle[] = [];

  private waypointBeam!: THREE.Mesh;
  private waypointOrganelleId: OrganelleId | null = null;
  private missionGuideBeacon!: THREE.Mesh;

  private screenState: GameScreenState = 'title';
  private worldMode: WorldMode = 'lobby';
  private settings: GameSettings;
  private missionCompletedInLobby = false;

  // Player kinematic state
  private playerPos: Vec3 = { x: 0, y: 3.1, z: 13.5 };
  private playerYaw = 0;
  private playerPitch = -0.04;
  private sensorYawOffset = 0;
  private sensorPitchOffset = 0;
  private keys = new Set<string>();
  private touchMoveX = 0;
  private touchMoveZ = 0;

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
    missionCompleted: boolean,
    callbacks: CellWorldCallbacks
  ) {
    this.container = container;
    this.settings = { ...initialSettings };
    this.missionCompletedInLobby = missionCompleted;
    this.callbacks = callbacks;

    this.isSoftwareGl = CellWorldRenderer.detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && initialSettings.graphicsPreset !== 'low',
      powerPreference: 'high-performance',
    });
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

    this.camera = new THREE.PerspectiveCamera(initialSettings.fov, width / height, 0.15, 190);
    this.camera.rotation.order = 'YXZ';

    // Mandatory procedural RoomEnvironment for PBR reflections on every device
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    this.textures = createBioTextureLibrary(this.renderer.capabilities.getMaxAnisotropy());

    this.setupLighting();
    this.buildLobbyScene();
    this.buildAmbientParticles();
    this.buildBurstParticles();

    this.scene.add(this.lobbyGroup);
    this.scene.add(this.labyrinthGroup);
    this.labyrinthGroup.visible = false;

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.lastTimeMs = performance.now();
    this.startLoop();
  }

  private static detectSoftwareGl(): boolean {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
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
    // 1. Cytoplasmic actin-mesh floor membrane
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.floorCytoplasmAlbedo,
      bumpMap: this.textures.membraneBump,
      bumpScale: 0.16,
      roughness: 0.78,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(CELL_RADIUS, 48), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.lobbyGroup.add(floor);

    // 2. Translucent Plasma Membrane Double-Bilayer Enclosing Dome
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
    plasmaDome.position.y = 6;
    plasmaDome.renderOrder = 5;
    this.lobbyGroup.add(plasmaDome);

    // Subtle organic latitude rings along plasma membrane for spatial scale cues
    const latMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.12,
    });
    for (const h of [3, 14, 26]) {
      const r = Math.sqrt(Math.max(10, CELL_RADIUS * CELL_RADIUS - (h - 6) * (h - 6)));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r - 0.3, 0.12, 6, 48), latMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = h;
      this.lobbyGroup.add(ring);
    }

    // 3. Sweeping Cytoskeletal Microtubule Highways linking organelles
    const trackMat = new THREE.MeshStandardMaterial({
      color: 0x2d7d90,
      emissive: 0x0e4f5c,
      emissiveIntensity: this.missionCompletedInLobby ? 0.65 : 0.32,
      roughness: 0.42,
      metalness: 0.2,
    });
    const highwayRoutes: Array<[Vec3, Vec3, number]> = [
      [{ x: 0, y: 0.4, z: -8 }, { x: 13.5, y: 0.4, z: -7.5 }, 1.6],
      [{ x: 13.5, y: 0.4, z: -7.5 }, { x: 11.5, y: 0.4, z: 16.5 }, 1.5],
      [{ x: 11.5, y: 0.4, z: 16.5 }, { x: 0, y: 0.4, z: 27.5 }, 1.4],
      [{ x: 0, y: 0.4, z: -8 }, { x: -16, y: 0.4, z: 4.5 }, 1.8],
      [{ x: 0, y: 0.4, z: -8 }, { x: -15.5, y: 0.4, z: -13 }, 1.4],
      [{ x: 0, y: 0.4, z: -8 }, { x: -3.5, y: 0.4, z: 7 }, 1.1],
      [{ x: -3.5, y: 0.4, z: 7 }, { x: 0, y: 0.4, z: 27.5 }, 1.2],
      [{ x: -3.5, y: 0.4, z: 7 }, { x: -7.5, y: 0.4, z: 18.5 }, 1.2],
    ];
    for (const [a, b, lift] of highwayRoutes) {
      const mid = new THREE.Vector3((a.x + b.x) * 0.5, lift, (a.z + b.z) * 0.5);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(a.x, a.y, a.z),
        mid,
        new THREE.Vector3(b.x, b.y, b.z),
      ]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.18, 6, false), trackMat);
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
        x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.6,
      });
      _dummy.position.set(0, -999, 0);
      _dummy.scale.setScalar(0.001);
      _dummy.updateMatrix();
      this.burstMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.burstMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.burstMesh);
  }

  public spawnInteractionBurst(pos: Vec3, success: boolean): void {
    const mat = this.burstMesh.material as THREE.MeshStandardMaterial;
    mat.color.setHex(success ? 0x6ee7b7 : 0xf87171);
    mat.emissive.setHex(success ? 0x10b981 : 0xb91c1c);

    for (let i = 0; i < BURST_COUNT; i++) {
      const p = this.burstParticles[i];
      const theta = (i / BURST_COUNT) * Math.PI * 2 + Math.random() * 0.4;
      const phi = (Math.random() - 0.3) * Math.PI;
      const speed = 2.0 + Math.random() * 4.2;
      p.x = pos.x;
      p.y = pos.y;
      p.z = pos.z;
      p.vx = Math.cos(theta) * Math.cos(phi) * speed;
      p.vy = Math.sin(phi) * speed + 1.4;
      p.vz = Math.sin(theta) * Math.cos(phi) * speed;
      p.maxLife = 0.45 + Math.random() * 0.4;
      p.life = p.maxLife;
    }
  }

  /**
   * Builds or refreshes the Molecular Labyrinth scene for "From Gene to Signal".
   */
  public loadMolecularLabyrinth(entities: MoleculeEntity[], currentStageIndex: number): void {
    // Clear existing labyrinth children
    while (this.labyrinthGroup.children.length > 0) {
      this.labyrinthGroup.remove(this.labyrinthGroup.children[0]);
    }
    this.moleculeHandles.clear();
    this.moleculeEntities = entities;
    this.activeMissionStageIndex = currentStageIndex;

    // 1. Organic Labyrinth Floor spanning all connected compartments
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.floorCytoplasmAlbedo,
      bumpMap: this.textures.membraneBump,
      bumpScale: 0.12,
      roughness: 0.78,
      metalness: 0.05,
    });
    const mainFloor = new THREE.Mesh(new THREE.PlaneGeometry(52, 120), floorMat);
    mainFloor.rotation.x = -Math.PI / 2;
    mainFloor.position.set(-4, 0, -40);
    mainFloor.receiveShadow = true;
    this.labyrinthGroup.add(mainFloor);

    // 2. Biologically themed architectural compartment canopies & membrane dividers
    const addArch = (z: number, x: number, width: number, color: number, rotY = 0) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(width, 0.42, 8, 22, Math.PI),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.22,
          roughness: 0.4,
          metalness: 0.12,
          transparent: true,
          opacity: 0.72,
        })
      );
      arch.position.set(x, 0, z);
      arch.rotation.y = rotY;
      this.labyrinthGroup.add(arch);
    };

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

    // 3. Glowing Biological Pathway Spine guiding along stages 1..13
    const spinePoints = GENE_TO_SIGNAL_STAGES.map((s) => {
      const ent = entities.find((e) => e.id === s.targetEntityId);
      return new THREE.Vector3(ent ? ent.position.x : 0, 0.14, ent ? ent.position.z : 0);
    });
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

    // 4. Local compartment lights (4 point lights max)
    const l1 = new THREE.PointLight(0xa78bfa, 22, 34, 1.4);
    l1.position.set(0, 6.5, -2);
    const l2 = new THREE.PointLight(0xf97316, 20, 34, 1.4);
    l2.position.set(2, 6.5, -39);
    const l3 = new THREE.PointLight(0x34d399, 20, 34, 1.4);
    l3.position.set(0, 6.5, -60);
    const l4 = new THREE.PointLight(0x38bdf8, 24, 38, 1.4);
    l4.position.set(-6, 6.5, -80);
    this.labyrinthGroup.add(l1, l2, l3, l4);

    // 5. All interactive molecular entities
    for (const entity of entities) {
      const handle = buildMoleculeModel(entity, this.textures);
      this.labyrinthGroup.add(handle.group);
      this.moleculeHandles.set(entity.id, handle);
    }

    // 6. Active Stage Guide Column Beacon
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

  public syncMissionEntities(entities: MoleculeEntity[], currentStageIndex: number): void {
    this.moleculeEntities = entities;
    this.activeMissionStageIndex = currentStageIndex;

    const activeStageDef = GENE_TO_SIGNAL_STAGES[currentStageIndex];

    for (const entity of entities) {
      const handle = this.moleculeHandles.get(entity.id);
      if (!handle) continue;
      const haloMat = handle.haloRing.material as THREE.MeshStandardMaterial;

      if (entity.completed) {
        haloMat.color.setHex(0x34d399);
        haloMat.emissive.setHex(0x059669);
        haloMat.emissiveIntensity = 0.85;
        handle.coreGroup.scale.setScalar(1.08);
        if (entity.visualKind === 'misfolded_protein') {
          handle.coreGroup.visible = false;
        }
      } else if (activeStageDef && entity.id === activeStageDef.targetEntityId) {
        haloMat.color.setHex(0xfbbf24);
        haloMat.emissive.setHex(0xd97706);
        haloMat.emissiveIntensity = 1.05;
        if (this.missionGuideBeacon) {
          this.missionGuideBeacon.visible = this.settings.showNavAssist;
          this.missionGuideBeacon.position.set(entity.position.x, 4.3, entity.position.z);
        }
      } else if (entity.stageIndex === -1) {
        haloMat.color.setHex(entity.visualKind === 'atp_node' ? 0xfbbf24 : 0xf87171);
        haloMat.emissive.setHex(entity.visualKind === 'atp_node' ? 0xb45309 : 0x991b1b);
        haloMat.emissiveIntensity = 0.6;
      } else {
        haloMat.color.setHex(0x64748b);
        haloMat.emissive.setHex(0x1e293b);
        haloMat.emissiveIntensity = 0.25;
      }
    }
  }

  public setWorldMode(mode: WorldMode, spawnPos?: Vec3, spawnYaw?: number): void {
    this.worldMode = mode;
    this.lobbyGroup.visible = mode === 'lobby';
    this.labyrinthGroup.visible = mode === 'mission';

    if (mode === 'lobby') {
      this.playerPos = spawnPos ? { ...spawnPos } : { x: 0, y: 3.1, z: 13.5 };
      this.playerYaw = spawnYaw ?? 0;
      this.playerPitch = -0.04;
      this.scene.fog = new THREE.FogExp2(0x07141d, 0.0115);
    } else {
      this.playerPos = spawnPos ? { ...spawnPos } : { x: 0, y: 1.85, z: 9.5 };
      this.playerYaw = spawnYaw ?? 0;
      this.playerPitch = -0.02;
      this.scene.fog = new THREE.FogExp2(0x07141d, 0.016);
    }
    this.keys.clear();
    this.touchMoveX = 0;
    this.touchMoveZ = 0;
    this.updateCameraTransform();
  }

  public setScreenState(state: GameScreenState): void {
    this.screenState = state;
    if (state !== 'playing') {
      this.keys.clear();
      this.touchMoveX = 0;
      this.touchMoveZ = 0;
      this.isDraggingLook = false;
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
    } else {
      this.updateCameraTransform();
    }
  }

  public setMissionCompletedInLobby(completed: boolean): void {
    if (this.missionCompletedInLobby !== completed) {
      this.missionCompletedInLobby = completed;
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
      this.waypointBeam.position.set(org.position.x, 11, org.position.z);
      this.waypointBeam.visible = this.settings.showNavAssist;
    }
  }

  public navigateNearOrganelle(id: OrganelleId): void {
    const org = ORGANELLES.find((o) => o.id === id);
    if (!org || this.worldMode !== 'lobby') return;
    // Place player on a clear open approach vector facing the organelle
    const dir = new THREE.Vector3(org.position.x, 0, org.position.z);
    if (dir.lengthSq() < 0.1) dir.set(0, 0, 1);
    dir.normalize();
    const approachDist = org.radius + 5.2;
    const rawPos: Vec3 = {
      x: org.position.x - dir.x * approachDist,
      y: 3.1,
      z: org.position.z - dir.z * approachDist,
    };
    // Special open front approach for Nucleus so player faces it cleanly
    if (id === 'nucleus') {
      rawPos.x = 0;
      rawPos.z = org.position.z + approachDist;
    }
    this.playerPos = resolveLobbyCollision(rawPos, 1.1, CELL_RADIUS, this.organelleColliders);
    this.playerYaw = Math.atan2(
      -(org.position.x - this.playerPos.x),
      -(org.position.z - this.playerPos.z)
    );
    this.playerPitch = 0.04;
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
      const stage = GENE_TO_SIGNAL_STAGES[this.activeMissionStageIndex];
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

  public updateSettings(next: GameSettings): void {
    this.settings = { ...next };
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

  private updateCameraTransform(): void {
    this.camera.position.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);
    _euler.set(
      Math.max(-1.28, Math.min(1.28, this.playerPitch + this.sensorPitchOffset)),
      this.playerYaw + this.sensorYawOffset,
      0,
      'YXZ'
    );
    this.camera.quaternion.setFromEuler(_euler);
  }

  private performCenterRaycast(): InspectedTarget | null {
    this.raycaster.setFromCamera(_centerNdc, this.camera);
    this.raycaster.far = this.worldMode === 'lobby' ? 32 : 18;

    if (this.worldMode === 'lobby') {
      const proxies = this.organelleHandles.map((h) => h.hitProxy);
      const hits = this.raycaster.intersectObjects(proxies, false);
      if (hits.length === 0) return null;
      const orgId = hits[0].object.userData.organelleId as OrganelleId;
      const def = ORGANELLES.find((o) => o.id === orgId);
      if (!def) return null;
      const hasPlayable = def.missionIds.includes('from-gene-to-signal');
      return {
        kind: 'organelle',
        id: def.id,
        name: def.name,
        compartment: def.subtitle,
        functionDesc: def.description,
        stateLabel: hasPlayable
          ? this.missionCompletedInLobby
            ? { en: 'Active Receptor Pathway', es: 'Vía del Receptor Activa' }
            : { en: 'Campaign Portal Available', es: 'Portal de Campaña Disponible' }
          : { en: 'Living Organelle · Future Mission Portal', es: 'Orgánulo Vivo · Portal de Misión Futura' },
        actionHint: {
          en: '[E / Click] Open Mission Portal · [RMB] Scan Organelle',
          es: '[E / Clic] Abrir Portal · [Clic Der.] Escanear Orgánulo',
        },
        distance: hits[0].distance,
        accentColor: def.accentColor,
        portalOrganelleId: def.id,
      };
    } else {
      const proxies = Array.from(this.moleculeHandles.values()).map((h) => h.hitProxy);
      const hits = this.raycaster.intersectObjects(proxies, false);
      if (hits.length === 0) return null;
      const entityId = hits[0].object.userData.entityId as string;
      const entity = this.moleculeEntities.find((e) => e.id === entityId);
      if (!entity) return null;
      return {
        kind: 'molecule',
        id: entity.id,
        name: entity.name,
        compartment: entity.compartment,
        functionDesc: entity.functionDesc,
        stateLabel: {
          en: entity.completed ? `Completed (${entity.state})` : `State: ${entity.state}`,
          es: entity.completed ? `Completado (${entity.state})` : `Estado: ${entity.state}`,
        },
        targetingSignal: entity.targetingSignal,
        partners: entity.partners,
        actionHint: {
          en: '[E / Click] Apply Selected Tool · [RMB] Deep Scan',
          es: '[E / Clic] Aplicar Herramienta · [Clic Der.] Escaneo Profundo',
        },
        distance: hits[0].distance,
        accentColor: entity.completed ? '#34d399' : '#fbbf24',
        entityRef: entity,
      };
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

    // 2. First-Person Navigation when playing
    if (this.screenState === 'playing') {
      const moveZ =
        (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
        (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) +
        this.touchMoveZ;
      const moveX =
        (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
        (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) +
        this.touchMoveX;
      const moveY =
        (this.keys.has('Space') ? 1 : 0) -
        (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 1 : 0);

      if (Math.abs(moveX) > 0.01 || Math.abs(moveZ) > 0.01 || Math.abs(moveY) > 0.01) {
        const yawTotal = this.playerYaw + this.sensorYawOffset;
        _forward.set(-Math.sin(yawTotal), 0, -Math.cos(yawTotal));
        _right.set(Math.cos(yawTotal), 0, -Math.sin(yawTotal));
        _move.set(0, 0, 0);
        _move.addScaledVector(_forward, moveZ);
        _move.addScaledVector(_right, moveX);
        if (_move.lengthSq() > 1) _move.normalize();

        const speed = this.worldMode === 'lobby' ? 11.5 : 9.2;
        const desired: Vec3 = {
          x: this.playerPos.x + _move.x * speed * dt,
          y: this.playerPos.y + moveY * 5.2 * dt,
          z: this.playerPos.z + _move.z * speed * dt,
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
            GENE_TO_SIGNAL_ZONES
          );
        }
      }

      this.updateCameraTransform();
      this.callbacks.onCellularTick(dt);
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
    }

    if (this.labyrinthGroup.visible) {
      let idx = 0;
      for (const h of this.moleculeHandles.values()) {
        h.coreGroup.rotation.y += dt * (0.45 + (idx % 3) * 0.12) * motionScale;
        h.coreGroup.position.y = Math.sin(this.elapsedSec * 1.9 + idx) * 0.12 * motionScale;
        h.haloRing.rotation.z = this.elapsedSec * 0.7;
        idx++;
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

    // 5. Pooled Interaction Burst Particles
    let burstDirty = false;
    for (let i = 0; i < BURST_COUNT; i++) {
      const p = this.burstParticles[i];
      if (p.life > 0) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.vy -= 4.2 * dt;
        const frac = Math.max(0.001, p.life / p.maxLife);
        _dummy.position.set(p.x, p.y, p.z);
        _dummy.scale.setScalar(frac * 1.15);
        _dummy.rotation.set(frac * 4, frac * 6, 0);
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
    dom.removeEventListener('webglcontextlost', this.onContextLost);
    dom.removeEventListener('webglcontextrestored', this.onContextRestored);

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
  }
}
