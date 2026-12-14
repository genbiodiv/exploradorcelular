import * as THREE from 'three';
import type { MolecularToolId, Vec3 } from '../types/game';

export type ToolActionVisualKind =
  | 'scanner_tomography'
  | 'binder_clamps'
  | 'catalyst_arcs'
  | 'chaperone_cage'
  | 'transporter_track'
  | 'degrader_vortex'
  | 'error_ripple';

export interface ToolActionDescriptor {
  tool: MolecularToolId;
  visualKind: ToolActionVisualKind;
  durationSec: number;
  hexColor: number;
  armGesture: 'scan_sweep' | 'clasp_inward' | 'twist_catalyze' | 'cradle_fold' | 'guide_forward' | 'shred_twist';
}

export const TOOL_ACTION_DESCRIPTORS: Record<MolecularToolId, ToolActionDescriptor> = {
  scanner: {
    tool: 'scanner',
    visualKind: 'scanner_tomography',
    durationSec: 1.05,
    hexColor: 0x38bdf8,
    armGesture: 'scan_sweep',
  },
  binder: {
    tool: 'binder',
    visualKind: 'binder_clamps',
    durationSec: 1.1,
    hexColor: 0x818cf8,
    armGesture: 'clasp_inward',
  },
  catalyst: {
    tool: 'catalyst',
    visualKind: 'catalyst_arcs',
    durationSec: 1.05,
    hexColor: 0xf5b942,
    armGesture: 'twist_catalyze',
  },
  chaperone: {
    tool: 'chaperone',
    visualKind: 'chaperone_cage',
    durationSec: 1.25,
    hexColor: 0xa78bfa,
    armGesture: 'cradle_fold',
  },
  transporter: {
    tool: 'transporter',
    visualKind: 'transporter_track',
    durationSec: 1.15,
    hexColor: 0x34d399,
    armGesture: 'guide_forward',
  },
  degrader: {
    tool: 'degrader',
    visualKind: 'degrader_vortex',
    durationSec: 1.15,
    hexColor: 0xfb7185,
    armGesture: 'shred_twist',
  },
};

export interface ActiveToolActionState {
  active: boolean;
  kind: ToolActionVisualKind;
  elapsedSec: number;
  durationSec: number;
  target: Vec3;
  origin: Vec3;
  colorHex: number;
}

const _originVec = new THREE.Vector3();
const _targetVec = new THREE.Vector3();
const _dirVec = new THREE.Vector3();
const _midVec = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _up = new THREE.Vector3(0, 1, 0);

/**
 * Zero-GC procedural 3D VFX rig rendering 6 distinct, biologically faithful tool actions
 * around the target complex (no generic colored shooting laser!).
 */
export class ToolActionVfxRig {
  public readonly root = new THREE.Group();
  public readonly state: ActiveToolActionState = {
    active: false,
    kind: 'catalyst_arcs',
    elapsedSec: 0,
    durationSec: 1.0,
    target: { x: 0, y: 0, z: 0 },
    origin: { x: 0, y: 0, z: 0 },
    colorHex: 0xf5b942,
  };

  // 1. Scanner: tomography cone + dual sweeping scan rings + vertical crosshair ticks
  private scanGroup = new THREE.Group();
  private scanCone!: THREE.Mesh;
  private scanRingTop!: THREE.Mesh;
  private scanRingBot!: THREE.Mesh;

  // 2. Binder: 4 articulated docking clamps + interlocking magnetic tether rings
  private binderGroup = new THREE.Group();
  private binderClamps: THREE.Group[] = [];
  private binderRing!: THREE.Mesh;

  // 3. Catalyst: 3 helical enzymatic energy ribbons + 6 ATP->ADP phosphate sparks
  private catalystGroup = new THREE.Group();
  private catalystArcs: THREE.Mesh[] = [];
  private catalystSparks: THREE.Mesh[] = [];

  // 4. Chaperone: GroEL-style 6-rib folding chamber + top/bottom caps that breathe & sculpt
  private chaperoneGroup = new THREE.Group();
  private chaperoneRibs: THREE.Mesh[] = [];
  private chaperoneCapTop!: THREE.Mesh;
  private chaperoneCapBot!: THREE.Mesh;

  // 5. Transporter: directional track with 4 sequential chevron rings + gliding lipid vesicle pod
  private transportGroup = new THREE.Group();
  private transportChevrons: THREE.Mesh[] = [];
  private transportVesicle!: THREE.Group;

  // 6. Degrader: twin counter-rotating proteasome shredder rings + 10 rising recycled amino spheres
  private degraderGroup = new THREE.Group();
  private degraderRingA!: THREE.Group;
  private degraderRingB!: THREE.Group;
  private degraderBeads: THREE.Mesh[] = [];

  // 7. Error rejection ripple (only when action fails)
  private errorGroup = new THREE.Group();
  private errorRingA!: THREE.Mesh;
  private errorRingB!: THREE.Mesh;

  private allGroups: THREE.Group[] = [];

  constructor() {
    this.root.name = 'ToolActionVfxRig';
    this.root.visible = false;
    this.root.userData.__aestheticSkip = true;

    this.buildScannerRig();
    this.buildBinderRig();
    this.buildCatalystRig();
    this.buildChaperoneRig();
    this.buildTransporterRig();
    this.buildDegraderRig();
    this.buildErrorRig();

    this.allGroups = [
      this.scanGroup,
      this.binderGroup,
      this.catalystGroup,
      this.chaperoneGroup,
      this.transportGroup,
      this.degraderGroup,
      this.errorGroup,
    ];
    for (const g of this.allGroups) {
      g.visible = false;
      g.traverse((obj) => {
        obj.userData.__aestheticSkip = true;
        obj.raycast = () => {};
      });
      this.root.add(g);
    }
  }

  private buildScannerRig(): void {
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    // Tapered tomographic light cone (length 1 along Y, scaled dynamically from emitter to target)
    this.scanCone = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 1.85, 1, 16, 1, true), coneMat);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.scanRingTop = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.06, 8, 32), ringMat);
    this.scanRingTop.rotation.x = Math.PI / 2;

    this.scanRingBot = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.045, 8, 32), ringMat.clone());
    this.scanRingBot.rotation.x = Math.PI / 2;

    this.scanGroup.add(this.scanCone, this.scanRingTop, this.scanRingBot);
  }

  private buildBinderRig(): void {
    const clampMat = new THREE.MeshStandardMaterial({
      color: 0x818cf8,
      emissive: 0x4f46e5,
      emissiveIntensity: 1.15,
      roughness: 0.28,
      transparent: true,
      opacity: 0.95,
    });
    const tipMat = new THREE.MeshBasicMaterial({
      color: 0xe0e7ff,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });

    for (let i = 0; i < 4; i++) {
      const clamp = new THREE.Group();
      // U-shaped molecular docking bracket (spine + 2 prongs)
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 0.22), clampMat);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.22), clampMat);
      upper.position.set(-0.24, 0.62, 0);
      const lower = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.22), clampMat);
      lower.position.set(-0.24, -0.62, 0);
      const dockDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), tipMat);
      dockDot.position.set(-0.48, 0, 0);
      clamp.add(spine, upper, lower, dockDot);
      this.binderClamps.push(clamp);
      this.binderGroup.add(clamp);
    }

    this.binderRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.6, 0.065, 8, 32),
      new THREE.MeshBasicMaterial({
        color: 0xa5b4fc,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    this.binderRing.rotation.x = Math.PI / 2;
    this.binderGroup.add(this.binderRing);
  }

  private buildCatalystRig(): void {
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const sparkMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.6,
      roughness: 0.2,
      transparent: true,
      opacity: 0.95,
    });

    // 3 inclined orbital enzyme catalysis ribbons
    for (let i = 0; i < 3; i++) {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(1.75 + i * 0.18, 0.065, 8, 32, Math.PI * 1.15),
        arcMat.clone()
      );
      arc.rotation.set(0.55 + i * 0.72, i * 1.05, i * 0.65);
      this.catalystArcs.push(arc);
      this.catalystGroup.add(arc);
    }

    // 6 ATP/phosphate high-energy transfer sparks orbiting the active cleft
    const sparkGeo = new THREE.OctahedronGeometry(0.2, 0);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(sparkGeo, sparkMat.clone());
      this.catalystSparks.push(sp);
      this.catalystGroup.add(sp);
    }
  }

  private buildChaperoneRig(): void {
    const ribMat = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.95,
      roughness: 0.3,
      transparent: true,
      opacity: 0.82,
    });
    const capMat = new THREE.MeshBasicMaterial({
      color: 0xddd6fe,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // 6 curved barrel staves forming a gentle GroEL folding chamber
    const ribGeo = new THREE.CapsuleGeometry(0.14, 1.95, 5, 8);
    for (let i = 0; i < 6; i++) {
      const rib = new THREE.Mesh(ribGeo, ribMat.clone());
      this.chaperoneRibs.push(rib);
      this.chaperoneGroup.add(rib);
    }

    this.chaperoneCapTop = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.1, 8, 28), capMat);
    this.chaperoneCapTop.rotation.x = Math.PI / 2;
    this.chaperoneCapBot = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.1, 8, 28), capMat.clone());
    this.chaperoneCapBot.rotation.x = Math.PI / 2;
    this.chaperoneGroup.add(this.chaperoneCapTop, this.chaperoneCapBot);
  }

  private buildTransporterRig(): void {
    const chevMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15 - i * 0.08, 0.06, 8, 24), chevMat.clone());
      ring.rotation.x = Math.PI / 2;
      this.transportChevrons.push(ring);
      this.transportGroup.add(ring);
    }

    // Gliding coated lipid vesicle pod with internal cargo core
    this.transportVesicle = new THREE.Group();
    const membrane = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 14, 12),
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x059669,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.65,
        roughness: 0.25,
      })
    );
    const cargo = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.34, 0),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95 })
    );
    this.transportVesicle.add(membrane, cargo);
    this.transportGroup.add(this.transportVesicle);
  }

  private buildDegraderRig(): void {
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      emissive: 0xbe123c,
      emissiveIntensity: 1.1,
      roughness: 0.3,
      transparent: true,
      opacity: 0.9,
    });
    const toothGeo = new THREE.ConeGeometry(0.18, 0.52, 4);

    const makeCutterRing = (): THREE.Group => {
      const rg = new THREE.Group();
      const torus = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.09, 8, 24), bladeMat.clone());
      torus.rotation.x = Math.PI / 2;
      rg.add(torus);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const tooth = new THREE.Mesh(toothGeo, bladeMat.clone());
        tooth.position.set(Math.cos(a) * 1.32, 0, Math.sin(a) * 1.32);
        tooth.lookAt(0, 0, 0);
        tooth.rotateX(Math.PI / 2);
        rg.add(tooth);
      }
      return rg;
    };

    this.degraderRingA = makeCutterRing();
    this.degraderRingB = makeCutterRing();
    this.degraderGroup.add(this.degraderRingA, this.degraderRingB);

    const beadGeo = new THREE.SphereGeometry(0.18, 8, 6);
    const beadMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: 0x059669,
      emissiveIntensity: 1.2,
      transparent: true,
      opacity: 0.92,
    });
    for (let i = 0; i < 10; i++) {
      const bead = new THREE.Mesh(beadGeo, beadMat.clone());
      this.degraderBeads.push(bead);
      this.degraderGroup.add(bead);
    }
  }

  private buildErrorRig(): void {
    const errMat = new THREE.MeshBasicMaterial({
      color: 0xf87171,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.errorRingA = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.09, 8, 24), errMat);
    this.errorRingA.rotation.x = Math.PI / 2;
    this.errorRingB = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.07, 8, 24), errMat.clone());
    this.errorRingB.rotation.y = Math.PI / 4;
    this.errorGroup.add(this.errorRingA, this.errorRingB);
  }

  public trigger(tool: MolecularToolId, success: boolean, origin: Vec3, target: Vec3): void {
    const desc = TOOL_ACTION_DESCRIPTORS[tool];
    this.state.active = true;
    this.state.kind = success ? desc.visualKind : 'error_ripple';
    this.state.elapsedSec = 0;
    this.state.durationSec = success ? desc.durationSec : 0.48;
    this.state.origin = { ...origin };
    this.state.target = { ...target };
    this.state.colorHex = success ? desc.hexColor : 0xf87171;

    this.root.visible = true;
    for (const g of this.allGroups) g.visible = false;
    switch (this.state.kind) {
      case 'scanner_tomography':
        this.scanGroup.visible = true;
        break;
      case 'binder_clamps':
        this.binderGroup.visible = true;
        break;
      case 'catalyst_arcs':
        this.catalystGroup.visible = true;
        break;
      case 'chaperone_cage':
        this.chaperoneGroup.visible = true;
        break;
      case 'transporter_track':
        this.transportGroup.visible = true;
        break;
      case 'degrader_vortex':
        this.degraderGroup.visible = true;
        break;
      case 'error_ripple':
        this.errorGroup.visible = true;
        break;
    }
  }

  public update(dt: number, liveOrigin?: Vec3): void {
    if (!this.state.active) return;
    if (liveOrigin) {
      this.state.origin.x = liveOrigin.x;
      this.state.origin.y = liveOrigin.y;
      this.state.origin.z = liveOrigin.z;
    }

    this.state.elapsedSec += dt;
    const p = Math.min(1, this.state.elapsedSec / Math.max(0.01, this.state.durationSec));
    const fadeIn = Math.min(1, p * 5);
    const fadeOut = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;
    const alpha = fadeIn * fadeOut;

    const tx = this.state.target.x;
    const ty = this.state.target.y;
    const tz = this.state.target.z;

    switch (this.state.kind) {
      case 'scanner_tomography': {
        // Orient translucent light cone from scanner emitter to target
        _originVec.set(this.state.origin.x, this.state.origin.y, this.state.origin.z);
        _targetVec.set(tx, ty, tz);
        _midVec.addVectors(_originVec, _targetVec).multiplyScalar(0.5);
        _dirVec.subVectors(_targetVec, _originVec);
        const len = Math.max(0.5, _dirVec.length());
        _dirVec.normalize();
        _quat.setFromUnitVectors(_up, _dirVec);

        this.scanCone.position.copy(_midVec);
        this.scanCone.quaternion.copy(_quat);
        this.scanCone.scale.set(1, len, 1);
        (this.scanCone.material as THREE.MeshBasicMaterial).opacity = alpha * 0.2;

        // Dual tomography scan planes sweeping smoothly up & down the target molecule
        const sweep = Math.sin(p * Math.PI * 2);
        this.scanRingTop.position.set(tx, ty + sweep * 1.45, tz);
        this.scanRingTop.scale.setScalar(0.95 + Math.cos(p * Math.PI) * 0.12);
        (this.scanRingTop.material as THREE.MeshBasicMaterial).opacity = alpha * 0.92;

        this.scanRingBot.position.set(tx, ty - sweep * 1.25, tz);
        this.scanRingBot.scale.setScalar(0.85 + Math.sin(p * Math.PI) * 0.2);
        (this.scanRingBot.material as THREE.MeshBasicMaterial).opacity = alpha * 0.72;
        break;
      }

      case 'binder_clamps': {
        // 4 molecular docking brackets glide inward & snap tightly around the complex
        this.binderGroup.position.set(tx, ty, tz);
        const ease = 1 - Math.pow(1 - Math.min(1, p * 1.45), 3);
        const radius = THREE.MathUtils.lerp(3.4, 1.38, ease);
        const spin = p * 0.85;
        for (let i = 0; i < this.binderClamps.length; i++) {
          const a = (i / 4) * Math.PI * 2 + spin;
          const c = this.binderClamps[i];
          c.position.set(Math.cos(a) * radius, Math.sin(p * Math.PI * 2 + i) * 0.14, Math.sin(a) * radius);
          c.rotation.set(0, -a, 0);
          c.traverse((m) => {
            const mat = (m as THREE.Mesh).material as THREE.Material & { opacity?: number };
            if (mat && typeof mat.opacity === 'number') mat.opacity = alpha * 0.95;
          });
        }
        this.binderRing.scale.setScalar(THREE.MathUtils.lerp(1.9, 0.92, ease));
        this.binderRing.rotation.z = p * 3.0;
        (this.binderRing.material as THREE.MeshBasicMaterial).opacity = alpha * 0.85;
        break;
      }

      case 'catalyst_arcs': {
        // 3 enzymatic catalysis ribbons + ATP phosphate sparks swirl tightly around the active site
        this.catalystGroup.position.set(tx, ty, tz);
        for (let i = 0; i < this.catalystArcs.length; i++) {
          const arc = this.catalystArcs[i];
          arc.rotation.z += dt * (4.2 + i * 1.3);
          arc.rotation.y += dt * (2.1 - i * 0.4);
          const s = 0.72 + Math.sin(p * Math.PI) * 0.42;
          arc.scale.setScalar(s);
          (arc.material as THREE.MeshBasicMaterial).opacity = alpha * 0.9;
        }
        for (let i = 0; i < this.catalystSparks.length; i++) {
          const sp = this.catalystSparks[i];
          const a = (i / this.catalystSparks.length) * Math.PI * 2 + p * 7.5;
          const r = 1.45 + Math.sin(p * Math.PI * 2 + i) * 0.55;
          sp.position.set(Math.cos(a) * r, Math.cos(a * 1.5 + i) * 0.95, Math.sin(a) * r);
          sp.scale.setScalar(0.65 + Math.sin(p * Math.PI) * 0.65);
          (sp.material as THREE.MeshStandardMaterial).opacity = alpha * 0.95;
        }
        break;
      }

      case 'chaperone_cage': {
        // GroEL folding chamber closes gently around the protein, breathes inward, then releases
        this.chaperoneGroup.position.set(tx, ty, tz);
        const breathe = Math.sin(p * Math.PI); // 0 -> 1 -> 0
        const r = THREE.MathUtils.lerp(2.45, 1.48, breathe);
        const spin = p * 1.25;
        for (let i = 0; i < this.chaperoneRibs.length; i++) {
          const a = (i / this.chaperoneRibs.length) * Math.PI * 2 + spin;
          const rib = this.chaperoneRibs[i];
          rib.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
          rib.rotation.set(0, -a, Math.sin(p * Math.PI) * 0.14);
          (rib.material as THREE.MeshStandardMaterial).opacity = alpha * 0.78;
        }
        const capY = THREE.MathUtils.lerp(1.75, 1.05, breathe);
        this.chaperoneCapTop.position.set(0, capY, 0);
        this.chaperoneCapBot.position.set(0, -capY, 0);
        this.chaperoneCapTop.scale.setScalar(r / 1.55);
        this.chaperoneCapBot.scale.setScalar(r / 1.55);
        (this.chaperoneCapTop.material as THREE.MeshBasicMaterial).opacity = alpha * 0.85;
        (this.chaperoneCapBot.material as THREE.MeshBasicMaterial).opacity = alpha * 0.85;
        break;
      }

      case 'transporter_track': {
        // Directional chevron rings align along the transport vector; lipid vesicle glides smoothly along the rail!
        _originVec.set(this.state.origin.x, this.state.origin.y, this.state.origin.z);
        _targetVec.set(tx, ty, tz);
        _dirVec.subVectors(_targetVec, _originVec);
        const totalDist = Math.max(2.0, _dirVec.length());
        _dirVec.normalize();
        _quat.setFromUnitVectors(_up, _dirVec);

        const trackSpan = Math.min(totalDist * 0.72, 7.5);
        const startPos = _targetVec.clone().addScaledVector(_dirVec, -trackSpan * 0.65);

        for (let i = 0; i < this.transportChevrons.length; i++) {
          const frac = (i + 0.5) / this.transportChevrons.length;
          const ring = this.transportChevrons[i];
          ring.position.copy(startPos).addScaledVector(_dirVec, frac * trackSpan);
          ring.quaternion.copy(_quat);
          ring.rotateX(Math.PI / 2);
          const wave = 0.75 + 0.35 * Math.sin((p * 3 - frac) * Math.PI);
          ring.scale.setScalar(wave);
          (ring.material as THREE.MeshBasicMaterial).opacity = alpha * 0.82;
        }

        const easeGlide = p * p * (3 - 2 * p);
        this.transportVesicle.position
          .copy(startPos)
          .addScaledVector(_dirVec, easeGlide * trackSpan * 1.15);
        this.transportVesicle.rotation.y += dt * 2.2;
        this.transportVesicle.scale.setScalar(0.85 + Math.sin(p * Math.PI) * 0.4);
        break;
      }

      case 'degrader_vortex': {
        // Twin counter-rotating proteasome shredder rings tighten & spin while recycled amino-acid spheres lift cleanly upward!
        this.degraderGroup.position.set(tx, ty, tz);
        const squeeze = 1 - Math.sin(p * Math.PI) * 0.32;
        this.degraderRingA.position.y = 0.52 * (1 - p * 0.45);
        this.degraderRingB.position.y = -0.52 * (1 - p * 0.45);
        this.degraderRingA.rotation.y += dt * 5.8;
        this.degraderRingB.rotation.y -= dt * 5.8;
        this.degraderRingA.scale.setScalar(squeeze);
        this.degraderRingB.scale.setScalar(squeeze);

        for (let i = 0; i < this.degraderBeads.length; i++) {
          const bead = this.degraderBeads[i];
          const a = (i / this.degraderBeads.length) * Math.PI * 2 + p * 3.8;
          const r = 0.35 + p * 1.65;
          const y = -0.4 + p * (2.4 + (i % 3) * 0.55);
          bead.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
          bead.scale.setScalar(Math.sin(p * Math.PI) * 1.15 + 0.05);
          (bead.material as THREE.MeshStandardMaterial).opacity = alpha * 0.95;
        }
        break;
      }

      case 'error_ripple': {
        this.errorGroup.position.set(tx, ty, tz);
        const s = 0.85 + p * 1.45;
        this.errorRingA.scale.setScalar(s);
        this.errorRingB.scale.setScalar(s * 0.85);
        this.errorRingB.rotation.z += dt * 5;
        (this.errorRingA.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.88;
        (this.errorRingB.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.72;
        break;
      }
    }

    if (p >= 1) {
      this.state.active = false;
      this.root.visible = false;
      for (const g of this.allGroups) g.visible = false;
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
