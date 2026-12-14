import * as THREE from 'three';
import type { ProblemScenarioId, Vec3 } from '../types/game';
import type { ProblemCinematicFrame, ProblemCinematicOutcome } from '../engine/problemCinematics';
import { PROBLEM_MITO_POS, PROBLEM_NUCLEUS_POS } from '../engine/problemsMode';

const _up = new THREE.Vector3(0, 1, 0);
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _q = new THREE.Quaternion();

function markSkip(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    child.userData.__aestheticSkip = true;
    child.raycast = () => {};
  });
}

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Pure camera pose evaluator for Problems Mode victory & defeat ending cinematics.
 * Frames the 3 biological beats calmly, then glides through a full 360° suspended orbital pan
 * before the summary card appears (and continues gently orbiting afterward).
 */
export function computeProblemCinematicCameraPose(
  frame: ProblemCinematicFrame,
  postOrbitSec = 0
): { position: Vec3; lookAt: Vec3 } {
  const a = frame.actionProgress;
  const h = frame.holdProgress;
  const isApopWin = frame.scenarioId === 'apoptosis_protocol' && frame.outcome === 'victory';

  // Anchor around Nucleus (or sweep from Mitochondria -> Nucleus in Apoptosis victory)
  const anchorX = isApopWin
    ? THREE.MathUtils.lerp(PROBLEM_MITO_POS.x * 0.55, PROBLEM_NUCLEUS_POS.x, Math.min(1, a * 1.35))
    : PROBLEM_NUCLEUS_POS.x;
  const anchorY = isApopWin
    ? THREE.MathUtils.lerp(PROBLEM_MITO_POS.y, PROBLEM_NUCLEUS_POS.y + 3, Math.min(1, a * 1.35))
    : PROBLEM_NUCLEUS_POS.y + 3.0;
  const anchorZ = isApopWin
    ? THREE.MathUtils.lerp(PROBLEM_MITO_POS.z * 0.55, PROBLEM_NUCLEUS_POS.z, Math.min(1, a * 1.35))
    : PROBLEM_NUCLEUS_POS.z;

  const baseAngle = frame.outcome === 'victory' ? -0.35 : 0.4;
  const actionSweep = frame.outcome === 'victory' ? Math.PI * 0.72 : Math.PI * 0.58;
  const holdOrbit360 = smoothstep01(h) * Math.PI * 2;
  const angle = baseAngle + a * actionSweep + holdOrbit360 + postOrbitSec * 0.16;

  const baseRadius = frame.outcome === 'victory' ? 54 - a * 6 : 48 + a * 11;
  const radius = baseRadius + Math.sin(h * Math.PI) * 5.0;
  const baseElev = frame.outcome === 'victory' ? 22 + Math.sin(a * Math.PI) * 7 : 18 + a * 9;
  const elev = baseElev + Math.sin(h * Math.PI) * 4.5;

  return {
    position: {
      x: anchorX + Math.sin(angle) * radius,
      y: anchorY + elev,
      z: anchorZ + Math.cos(angle) * radius,
    },
    lookAt: {
      x: anchorX,
      y: anchorY,
      z: anchorZ,
    },
  };
}

/**
 * Reusable zero-GC 3D choreography rig illustrating all 6 Problems Mode endings:
 * 3 crises (Viral Invasion, Radiation & DNA, Apoptosis vs. Cancer) × 2 outcomes (Victory / Defeat).
 */
export class ProblemCinematicRig {
  public readonly root = new THREE.Group();

  // 1a. Viral Victory: shattering fragments + expanding interferon shield sphere & rings
  private viralWinGroup = new THREE.Group();
  private viralWinWaveSphere!: THREE.Mesh;
  private viralWinWaveRing!: THREE.Mesh;
  private viralWinHalo!: THREE.Mesh;
  private viralWinShards: Array<{ mesh: THREE.Mesh; dir: THREE.Vector3; speed: number }> = [];

  // 1b. Viral Defeat: erupting virion swarm + cracking crimson lytic rupture rings
  private viralFailGroup = new THREE.Group();
  private viralFailVirions: Array<{
    group: THREE.Group;
    dir: THREE.Vector3;
    speed: number;
    delay: number;
  }> = [];
  private viralFailLysisRings: THREE.Mesh[] = [];
  private viralFailCore!: THREE.Mesh;

  // 2a. Radiation Victory: fading deflected rays + cyan shield dome + 4 re-zipping DNA helices
  private radWinGroup = new THREE.Group();
  private radWinDome!: THREE.Mesh;
  private radWinRays: Array<{ mesh: THREE.Mesh; angle: number }> = [];
  private radWinHelices: Array<{ group: THREE.Group; angle: number }> = [];

  // 2b. Radiation Defeat: 6 intense slashing rays + 16 shattered chromosome fragments + mutation core
  private radFailGroup = new THREE.Group();
  private radFailBeams: Array<{ mesh: THREE.Mesh; angle: number; elev: number }> = [];
  private radFailFragments: Array<{ mesh: THREE.Mesh; dir: THREE.Vector3; spin: number }> = [];
  private radFailMutationCore!: THREE.Mesh;

  // 3a. Apoptosis Victory: cytochrome c stream + 4 spinning caspase wheels + 6 sealed apoptotic bodies
  private apopWinGroup = new THREE.Group();
  private apopWinCytoOrbs: Array<{ mesh: THREE.Mesh; offset: number }> = [];
  private apopWinCaspases: Array<{ group: THREE.Group; angle: number }> = [];
  private apopWinBodies: Array<{ group: THREE.Group; dir: THREE.Vector3; radius: number }> = [];
  private apopWinCore!: THREE.Mesh;

  // 3b. Apoptosis Defeat: chaotic rapidly budding crimson-magenta tumorous cancer cluster
  private apopFailGroup = new THREE.Group();
  private apopFailNodules: Array<{
    mesh: THREE.Mesh;
    dir: THREE.Vector3;
    dist: number;
    baseScale: number;
    delay: number;
  }> = [];
  private apopFailRings: THREE.Mesh[] = [];

  private activeScenario: ProblemScenarioId | null = null;
  private activeOutcome: ProblemCinematicOutcome | null = null;

  constructor() {
    this.root.visible = false;
    this.buildViralWin();
    this.buildViralFail();
    this.buildRadWin();
    this.buildRadFail();
    this.buildApopWin();
    this.buildApopFail();

    this.root.add(
      this.viralWinGroup,
      this.viralFailGroup,
      this.radWinGroup,
      this.radFailGroup,
      this.apopWinGroup,
      this.apopFailGroup
    );
    markSkip(this.root);
    this.hideAll();
  }

  private hideAll(): void {
    this.viralWinGroup.visible = false;
    this.viralFailGroup.visible = false;
    this.radWinGroup.visible = false;
    this.radFailGroup.visible = false;
    this.apopWinGroup.visible = false;
    this.apopFailGroup.visible = false;
  }

  private buildMiniVirion(scale = 1.0): THREE.Group {
    const g = new THREE.Group();
    const capsid = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.5 * scale, 0),
      new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xbe123c,
        emissiveIntensity: 1.15,
        roughness: 0.28,
      })
    );
    g.add(capsid);
    const spikeGeo = new THREE.ConeGeometry(0.28 * scale, 1.2 * scale, 5);
    const spikeMat = new THREE.MeshStandardMaterial({
      color: 0xfda4af,
      emissive: 0xe11d48,
      emissiveIntensity: 0.9,
    });
    const dirs = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ];
    for (const [dx, dy, dz] of dirs) {
      const sp = new THREE.Mesh(spikeGeo, spikeMat);
      _vDir.set(dx, dy, dz).normalize();
      sp.position.copy(_vDir).multiplyScalar(1.8 * scale);
      sp.quaternion.setFromUnitVectors(_up, _vDir);
      g.add(sp);
    }
    return g;
  }

  private buildWaveRayMesh(colorHex: number, outerHex: number): THREE.Mesh {
    // Sinusoidal electromagnetic wave tube running along local Y from -0.5 to +0.5
    const pts: THREE.Vector3[] = [];
    const segs = 28;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const y = -0.5 + t;
      const wave = Math.sin(t * Math.PI * 10) * 1.1;
      pts.push(new THREE.Vector3(wave, y, Math.cos(t * Math.PI * 10) * 0.45));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const groupMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.9, 1, 8, 1, true),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const helix = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, 0.28, 6, false),
      new THREE.MeshBasicMaterial({
        color: outerHex,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      })
    );
    groupMesh.add(helix);
    return groupMesh;
  }

  private buildViralWin(): void {
    this.viralWinGroup.position.set(
      PROBLEM_NUCLEUS_POS.x,
      PROBLEM_NUCLEUS_POS.y + 3,
      PROBLEM_NUCLEUS_POS.z
    );
    this.viralWinWaveSphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(10, 2),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    this.viralWinWaveRing = new THREE.Mesh(
      new THREE.TorusGeometry(12, 0.45, 8, 36),
      new THREE.MeshBasicMaterial({
        color: 0x5cd6c8,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    this.viralWinWaveRing.rotation.x = Math.PI / 2;

    this.viralWinHalo = new THREE.Mesh(
      new THREE.TorusGeometry(16, 0.5, 8, 42),
      new THREE.MeshBasicMaterial({
        color: 0x6ee7b7,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    this.viralWinGroup.add(this.viralWinWaveSphere, this.viralWinWaveRing, this.viralWinHalo);

    const shardGeo = new THREE.TetrahedronGeometry(1.1, 0);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const elev = ((i % 5) - 2) * 0.28;
      const dir = new THREE.Vector3(Math.cos(a), elev, Math.sin(a)).normalize();
      const shard = new THREE.Mesh(
        shardGeo,
        new THREE.MeshStandardMaterial({
          color: 0xf43f5e,
          emissive: 0xbe123c,
          emissiveIntensity: 0.9,
          transparent: true,
          opacity: 0.95,
        })
      );
      this.viralWinGroup.add(shard);
      this.viralWinShards.push({ mesh: shard, dir, speed: 14 + (i % 4) * 5 });
    }
  }

  private buildViralFail(): void {
    this.viralFailGroup.position.set(
      PROBLEM_NUCLEUS_POS.x,
      PROBLEM_NUCLEUS_POS.y + 3,
      PROBLEM_NUCLEUS_POS.z
    );
    this.viralFailCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(9.5, 1),
      new THREE.MeshBasicMaterial({
        color: 0xe11d48,
        wireframe: true,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      })
    );
    this.viralFailGroup.add(this.viralFailCore);

    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + (i % 3) * 0.25;
      const elev = ((i % 7) - 3) * 0.24;
      const dir = new THREE.Vector3(Math.cos(a), elev, Math.sin(a)).normalize();
      const v = this.buildMiniVirion(0.85 + (i % 3) * 0.18);
      this.viralFailGroup.add(v);
      this.viralFailVirions.push({
        group: v,
        dir,
        speed: 22 + (i % 5) * 6,
        delay: (i % 6) * 0.06,
      });
    }

    for (let r = 0; r < 3; r++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(11, 0.55, 8, 36),
        new THREE.MeshBasicMaterial({
          color: r === 0 ? 0xf43f5e : 0xfb7185,
          transparent: true,
          opacity: 0.82,
          depthWrite: false,
        })
      );
      ring.rotation.set(r * 0.65, r * 0.45, 0);
      this.viralFailGroup.add(ring);
      this.viralFailLysisRings.push(ring);
    }
  }

  private buildRadWin(): void {
    this.radWinGroup.position.set(
      PROBLEM_NUCLEUS_POS.x,
      PROBLEM_NUCLEUS_POS.y + 3,
      PROBLEM_NUCLEUS_POS.z
    );
    this.radWinDome = new THREE.Mesh(
      new THREE.IcosahedronGeometry(21, 2),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    this.radWinGroup.add(this.radWinDome);

    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2 + 0.3;
      const ray = this.buildWaveRayMesh(0xfef08a, 0x38bdf8);
      this.radWinGroup.add(ray);
      this.radWinRays.push({ mesh: ray, angle });
    }

    // 4 pristine re-zipping DNA double-helix ribbons orbiting the nucleus
    const strandMatA = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.15,
    });
    const strandMatB = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 1.15,
    });
    const rungGeo = new THREE.CylinderGeometry(0.14, 0.14, 2.2, 6);
    rungGeo.rotateZ(Math.PI / 2);
    const rungMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

    for (let h = 0; h < 4; h++) {
      const hg = new THREE.Group();
      for (let s = 0; s < 8; s++) {
        const y = -5.5 + s * 1.55;
        const twist = s * 0.72;
        const bA = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), strandMatA);
        bA.position.set(Math.cos(twist) * 1.25, y, Math.sin(twist) * 1.25);
        const bB = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), strandMatB);
        bB.position.set(-Math.cos(twist) * 1.25, y, -Math.sin(twist) * 1.25);
        const rung = new THREE.Mesh(rungGeo, rungMat);
        rung.position.set(0, y, 0);
        rung.rotation.y = -twist;
        hg.add(bA, bB, rung);
      }
      this.radWinGroup.add(hg);
      this.radWinHelices.push({ group: hg, angle: (h / 4) * Math.PI * 2 });
    }
  }

  private buildRadFail(): void {
    this.radFailGroup.position.set(
      PROBLEM_NUCLEUS_POS.x,
      PROBLEM_NUCLEUS_POS.y + 3,
      PROBLEM_NUCLEUS_POS.z
    );
    this.radFailMutationCore = new THREE.Mesh(
      new THREE.DodecahedronGeometry(10.5, 1),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xdc2626,
        emissiveIntensity: 1.35,
        wireframe: true,
        transparent: true,
        opacity: 0.62,
      })
    );
    this.radFailGroup.add(this.radFailMutationCore);

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + 0.18;
      const elev = 28 + (i % 3) * 12;
      const beam = this.buildWaveRayMesh(0xfde047, 0xef4444);
      this.radFailGroup.add(beam);
      this.radFailBeams.push({ mesh: beam, angle, elev });
    }

    const fragGeo = new THREE.CapsuleGeometry(0.45, 2.2, 4, 6);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const dir = new THREE.Vector3(Math.cos(a), ((i % 5) - 2) * 0.3, Math.sin(a)).normalize();
      const frag = new THREE.Mesh(
        fragGeo,
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0xf59e0b : 0xef4444,
          emissive: i % 2 === 0 ? 0xd97706 : 0xb91c1c,
          emissiveIntensity: 1.25,
        })
      );
      this.radFailGroup.add(frag);
      this.radFailFragments.push({ mesh: frag, dir, spin: (i % 2 === 0 ? 1 : -1) * 2.8 });
    }
  }

  private buildApopWin(): void {
    // Positioned at world origin so cytochrome orbs can flow from Mitochondria -> Nucleus cleanly
    this.apopWinCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(12, 1),
      new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x6b21a8,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.55,
        wireframe: true,
      })
    );
    this.apopWinCore.position.set(
      PROBLEM_NUCLEUS_POS.x,
      PROBLEM_NUCLEUS_POS.y + 3,
      PROBLEM_NUCLEUS_POS.z
    );
    this.apopWinGroup.add(this.apopWinCore);

    // 14 golden cytochrome c signal spheres pouring from Mitochondria -> Nucleus
    const orbGeo = new THREE.IcosahedronGeometry(1.3, 0);
    const orbMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
    });
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(orbGeo, orbMat);
      this.apopWinGroup.add(m);
      this.apopWinCytoOrbs.push({ mesh: m, offset: i / 14 });
    }

    // 4 spinning 7-spoke purple caspase apoptosome wheels orbiting inward
    const hubGeo = new THREE.TorusGeometry(3.8, 0.38, 8, 24);
    const hubMat = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0x9333ea,
      emissiveIntensity: 1.35,
    });
    const spokeGeo = new THREE.BoxGeometry(0.45, 3.4, 0.45);
    const spokeMat = new THREE.MeshStandardMaterial({
      color: 0xe879f9,
      emissive: 0xa855f7,
      emissiveIntensity: 1.1,
    });
    for (let c = 0; c < 4; c++) {
      const cg = new THREE.Group();
      cg.add(new THREE.Mesh(hubGeo, hubMat));
      for (let s = 0; s < 7; s++) {
        const a = (s / 7) * Math.PI * 2;
        const sp = new THREE.Mesh(spokeGeo, spokeMat);
        sp.position.set(Math.cos(a) * 1.9, Math.sin(a) * 1.9, 0);
        sp.rotation.z = a - Math.PI / 2;
        cg.add(sp);
      }
      this.apopWinGroup.add(cg);
      this.apopWinCaspases.push({ group: cg, angle: (c / 4) * Math.PI * 2 });
    }

    // 6 neat membrane-wrapped sealed apoptotic bodies floating calmly apart
    const dirs = [
      [1, 0.25, 0.3],
      [-1, 0.35, -0.25],
      [0.3, 0.45, -1],
      [-0.35, 0.2, 1],
      [0.75, 0.65, -0.65],
      [-0.7, 0.55, 0.65],
    ];
    for (let b = 0; b < 6; b++) {
      const bg = new THREE.Group();
      const inner = new THREE.Mesh(
        new THREE.DodecahedronGeometry(2.6, 0),
        new THREE.MeshStandardMaterial({
          color: 0xc084fc,
          emissive: 0x7e22ce,
          emissiveIntensity: 0.9,
          roughness: 0.3,
        })
      );
      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(4.2, 16, 12),
        new THREE.MeshPhysicalMaterial({
          color: 0x5cd6c8,
          emissive: 0x0d9488,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.38,
          roughness: 0.2,
          depthWrite: false,
        })
      );
      bg.add(inner, shell);
      this.apopWinGroup.add(bg);
      const [dx, dy, dz] = dirs[b];
      this.apopWinBodies.push({
        group: bg,
        dir: new THREE.Vector3(dx, dy, dz).normalize(),
        radius: 17 + (b % 3) * 4.5,
      });
    }
  }

  private buildApopFail(): void {
    this.apopFailGroup.position.set(
      PROBLEM_NUCLEUS_POS.x,
      PROBLEM_NUCLEUS_POS.y + 3,
      PROBLEM_NUCLEUS_POS.z
    );
    const noduleGeo = new THREE.IcosahedronGeometry(3.6, 1);
    for (let i = 0; i < 18; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 18);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi) * 0.72,
        Math.sin(phi) * Math.sin(theta)
      ).normalize();
      const mesh = new THREE.Mesh(
        noduleGeo,
        new THREE.MeshStandardMaterial({
          color: i % 3 === 0 ? 0xdc2626 : i % 3 === 1 ? 0xbe185d : 0x991b1b,
          emissive: i % 2 === 0 ? 0x9f1239 : 0x7f1d1d,
          emissiveIntensity: 1.15,
          roughness: 0.42,
        })
      );
      this.apopFailGroup.add(mesh);
      this.apopFailNodules.push({
        mesh,
        dir,
        dist: 6.5 + (i % 4) * 5.2,
        baseScale: 0.8 + (i % 3) * 0.45,
        delay: (i / 18) * 0.45,
      });
    }

    for (let r = 0; r < 3; r++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(14 + r * 5, 0.45, 8, 36),
        new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          transparent: true,
          opacity: 0.7,
          depthWrite: false,
        })
      );
      ring.rotation.set(Math.PI / 2 + r * 0.4, r * 0.5, 0);
      this.apopFailGroup.add(ring);
      this.apopFailRings.push(ring);
    }
  }

  public start(scenarioId: ProblemScenarioId, outcome: ProblemCinematicOutcome): void {
    this.activeScenario = scenarioId;
    this.activeOutcome = outcome;
    this.hideAll();
    this.root.visible = true;

    if (scenarioId === 'viral_invasion') {
      if (outcome === 'victory') this.viralWinGroup.visible = true;
      else this.viralFailGroup.visible = true;
    } else if (scenarioId === 'radiation_attack') {
      if (outcome === 'victory') this.radWinGroup.visible = true;
      else this.radFailGroup.visible = true;
    } else {
      if (outcome === 'victory') this.apopWinGroup.visible = true;
      else this.apopFailGroup.visible = true;
    }
  }

  public stop(): void {
    this.activeScenario = null;
    this.activeOutcome = null;
    this.hideAll();
    this.root.visible = false;
  }

  public update(frame: ProblemCinematicFrame, elapsedSec: number): void {
    if (!this.root.visible || !this.activeScenario || !this.activeOutcome) return;
    // Use actionProgress (0..1 across the 3 narrative beats, then suspended at 1.0 during the 360° pan!)
    const p = frame.actionProgress;

    if (frame.scenarioId === 'viral_invasion' && frame.outcome === 'victory') {
      // Expanding emerald interferon sphere & wave ring + shattering red viral shards
      const waveT = Math.max(0, Math.min(1, (p - 0.15) / 0.75));
      this.viralWinWaveSphere.scale.setScalar(0.4 + waveT * 5.2);
      this.viralWinWaveSphere.rotation.y = elapsedSec * 0.45;
      (this.viralWinWaveSphere.material as THREE.MeshBasicMaterial).opacity =
        Math.sin(waveT * Math.PI) * 0.55;

      this.viralWinWaveRing.scale.setScalar(0.5 + waveT * 5.6);
      (this.viralWinWaveRing.material as THREE.MeshBasicMaterial).opacity = Math.max(
        waveT > 0.7 ? 0.24 : 0,
        Math.sin(waveT * Math.PI) * 0.85
      );

      this.viralWinHalo.rotation.y = elapsedSec * 0.7;
      this.viralWinHalo.rotation.x = Math.sin(elapsedSec * 0.6) * 0.35;
      this.viralWinHalo.scale.setScalar(
        0.85 + Math.min(1, p * 1.4) * 0.45 + Math.sin(elapsedSec * 2.2) * 0.04
      );

      const shardFade = Math.max(0, 1 - p * 1.35);
      for (const s of this.viralWinShards) {
        s.mesh.visible = shardFade > 0.02;
        s.mesh.position.copy(s.dir).multiplyScalar(6 + p * s.speed * 1.8);
        s.mesh.rotation.set(elapsedSec * 2.4, elapsedSec * 1.9, 0);
        s.mesh.scale.setScalar(Math.max(0.01, shardFade * 1.25));
        (s.mesh.material as THREE.MeshStandardMaterial).opacity = shardFade;
      }
      return;
    }

    if (frame.scenarioId === 'viral_invasion' && frame.outcome === 'defeat') {
      // Hijacked core swelling + erupting swarm of 20 spiky crimson virions + lytic rupture rings
      this.viralFailCore.scale.setScalar(0.8 + p * 1.8);
      this.viralFailCore.rotation.y = elapsedSec * 0.9;
      for (const v of this.viralFailVirions) {
        const localT = Math.max(0, Math.min(1, (p - v.delay) / (1 - v.delay)));
        const eased = Math.pow(localT, 0.75);
        v.group.position.copy(v.dir).multiplyScalar(4 + eased * v.speed * 1.5);
        v.group.scale.setScalar(Math.max(0.05, 0.35 + eased * 1.15));
        v.group.rotation.set(elapsedSec * 1.8, elapsedSec * 2.2, 0);
      }
      for (let i = 0; i < this.viralFailLysisRings.length; i++) {
        const r = this.viralFailLysisRings[i];
        const ringT = Math.max(0, Math.min(1, (p - 0.35 - i * 0.1) / 0.55));
        r.visible = ringT > 0.01;
        r.scale.setScalar(0.4 + ringT * 4.5);
        (r.material as THREE.MeshBasicMaterial).opacity = (1 - ringT) * 0.85;
      }
      return;
    }

    if (frame.scenarioId === 'radiation_attack' && frame.outcome === 'victory') {
      // Cyan dome glowing brightly + external rays deflecting & fading + 4 pristine DNA helices re-zipping
      this.radWinDome.rotation.y = elapsedSec * 0.32;
      this.radWinDome.scale.setScalar(0.85 + Math.sin(p * Math.PI) * 0.18);
      (this.radWinDome.material as THREE.MeshBasicMaterial).opacity = 0.22 + (1 - p) * 0.35;

      const rayFade = Math.max(0, 1 - p * 1.65);
      for (let i = 0; i < this.radWinRays.length; i++) {
        const entry = this.radWinRays[i];
        entry.mesh.visible = rayFade > 0.02;
        if (!entry.mesh.visible) continue;
        const a = entry.angle;
        _vA.set(Math.cos(a) * 95, 42 + (i % 3) * 8, Math.sin(a) * 95);
        _vB.set(Math.cos(a) * 21, 5, Math.sin(a) * 21);
        _vMid.addVectors(_vA, _vB).multiplyScalar(0.5);
        _vDir.subVectors(_vB, _vA);
        const len = Math.max(1, _vDir.length());
        _vDir.normalize();
        _q.setFromUnitVectors(_up, _vDir);
        entry.mesh.position.copy(_vMid);
        entry.mesh.quaternion.copy(_q);
        entry.mesh.scale.set(1, len, 1);
        (entry.mesh.material as THREE.MeshBasicMaterial).opacity = rayFade * 0.72;
      }

      const helixRise = Math.min(1, p * 1.45);
      for (const h of this.radWinHelices) {
        const orbitA = h.angle + elapsedSec * 0.55;
        h.group.position.set(Math.cos(orbitA) * 14, Math.sin(elapsedSec * 1.4 + h.angle) * 2, Math.sin(orbitA) * 14);
        h.group.rotation.y = elapsedSec * 1.4;
        h.group.scale.setScalar(0.2 + helixRise * 0.95);
      }
      return;
    }

    if (frame.scenarioId === 'radiation_attack' && frame.outcome === 'defeat') {
      // Relentless slashing external ionizing beams + tumbling shattered DNA chromosome fragments
      this.radFailMutationCore.rotation.y = elapsedSec * 1.25;
      this.radFailMutationCore.rotation.x = elapsedSec * 0.75;
      this.radFailMutationCore.scale.setScalar(0.75 + p * 1.35);

      for (let i = 0; i < this.radFailBeams.length; i++) {
        const b = this.radFailBeams[i];
        const a = b.angle + elapsedSec * 0.14;
        _vA.set(Math.cos(a) * 125, b.elev, Math.sin(a) * 125);
        _vB.set(Math.cos(a) * 4, 0, Math.sin(a) * 4);
        _vMid.addVectors(_vA, _vB).multiplyScalar(0.5);
        _vDir.subVectors(_vB, _vA);
        const len = Math.max(1, _vDir.length());
        _vDir.normalize();
        _q.setFromUnitVectors(_up, _vDir);
        b.mesh.position.copy(_vMid);
        b.mesh.quaternion.copy(_q);
        const pulse = 0.75 + Math.abs(Math.sin(elapsedSec * 6.5 + i)) * 0.6;
        b.mesh.scale.set(pulse, len, pulse);
      }

      for (const f of this.radFailFragments) {
        const spread = 6 + p * 28;
        f.mesh.position.copy(f.dir).multiplyScalar(spread);
        f.mesh.rotation.set(elapsedSec * f.spin, elapsedSec * f.spin * 0.8, 0);
        f.mesh.scale.setScalar(0.7 + p * 0.65);
      }
      return;
    }

    if (frame.scenarioId === 'apoptosis_protocol' && frame.outcome === 'victory') {
      // Beat 1: golden cytochrome c wave pouring from Mitochondria -> Nucleus
      // Beat 2: 4 spinning caspase wheels closing inward while damaged core shrinks
      // Beat 3: 6 neat sealed translucent apoptotic bodies separating cleanly!
      for (const orb of this.apopWinCytoOrbs) {
        const u = Math.min(1, Math.max(0, (p * 1.8 - orb.offset * 0.65)));
        orb.mesh.visible = p < 0.78 && u > 0;
        const arcY = Math.sin(u * Math.PI) * 14;
        orb.mesh.position.set(
          THREE.MathUtils.lerp(PROBLEM_MITO_POS.x, PROBLEM_NUCLEUS_POS.x, u),
          THREE.MathUtils.lerp(PROBLEM_MITO_POS.y, PROBLEM_NUCLEUS_POS.y + 3, u) + arcY,
          THREE.MathUtils.lerp(PROBLEM_MITO_POS.z, PROBLEM_NUCLEUS_POS.z, u)
        );
        orb.mesh.rotation.y = elapsedSec * 3.0;
      }

      const caspaseT = Math.max(0, Math.min(1, (p - 0.15) / 0.55));
      for (const c of this.apopWinCaspases) {
        c.group.visible = p > 0.12 && p < 0.92;
        const rad = THREE.MathUtils.lerp(24, 9, caspaseT);
        const a = c.angle + elapsedSec * 1.4;
        c.group.position.set(
          PROBLEM_NUCLEUS_POS.x + Math.cos(a) * rad,
          PROBLEM_NUCLEUS_POS.y + 3 + Math.sin(elapsedSec * 2 + c.angle) * 3,
          PROBLEM_NUCLEUS_POS.z + Math.sin(a) * rad
        );
        c.group.rotation.z = elapsedSec * 3.2;
        c.group.scale.setScalar(Math.sin(Math.min(1, caspaseT) * Math.PI * 0.85) * 1.05 + 0.15);
      }

      // Damaged core shrinks cleanly as apoptotic bodies bud and seal
      const shrink = Math.max(0.02, 1 - Math.max(0, (p - 0.3) / 0.55));
      this.apopWinCore.visible = shrink > 0.04;
      this.apopWinCore.scale.setScalar(shrink);
      this.apopWinCore.rotation.y = elapsedSec * 0.8;

      const bodyT = Math.max(0, Math.min(1, (p - 0.38) / 0.58));
      const easedBody = 1 - Math.pow(1 - bodyT, 2.5);
      for (const b of this.apopWinBodies) {
        b.group.visible = bodyT > 0.02;
        b.group.position.set(
          PROBLEM_NUCLEUS_POS.x + b.dir.x * b.radius * easedBody,
          PROBLEM_NUCLEUS_POS.y + 3 + b.dir.y * b.radius * easedBody + Math.sin(elapsedSec * 1.4) * 0.8,
          PROBLEM_NUCLEUS_POS.z + b.dir.z * b.radius * easedBody
        );
        b.group.scale.setScalar(0.15 + easedBody * 1.05);
        b.group.rotation.y = elapsedSec * 0.5;
      }
      return;
    }

    // Apoptosis Defeat: chaotic rapidly budding crimson-magenta cancerous tumor cluster
    for (let i = 0; i < this.apopFailNodules.length; i++) {
      const n = this.apopFailNodules[i];
      const localT = Math.max(0, Math.min(1, (p - n.delay) / (1 - n.delay)));
      const eased = 1 - Math.pow(1 - localT, 2);
      const jitter = 1 + Math.sin(elapsedSec * 5.2 + i * 1.1) * 0.12;
      n.mesh.visible = localT > 0.01;
      n.mesh.position.copy(n.dir).multiplyScalar(n.dist * eased);
      n.mesh.scale.setScalar(Math.max(0.05, n.baseScale * eased * 1.55 * jitter));
      n.mesh.rotation.set(elapsedSec * 0.6 + i, elapsedSec * 0.8, 0);
    }
    for (let r = 0; r < this.apopFailRings.length; r++) {
      const ring = this.apopFailRings[r];
      ring.rotation.z = elapsedSec * (0.9 + r * 0.35);
      ring.scale.setScalar(0.75 + p * 0.85);
    }
  }

  public dispose(): void {
    this.root.traverse((obj) => {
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
