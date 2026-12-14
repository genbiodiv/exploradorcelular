import * as THREE from 'three';
import type { MolecularToolId } from '../types/game';

export const AVATAR_TOOL_COLORS: Record<MolecularToolId, number> = {
  scanner: 0x5cd6c8,
  binder: 0x60a5fa,
  catalyst: 0xf5b942,
  chaperone: 0xa78bfa,
  transporter: 0x34d399,
  degrader: 0xf87171,
};

export interface PlayerAvatarHandle {
  /** Full-body Bio-Explorer avatar placed in world space (visible in Aerial view) */
  worldGroup: THREE.Group;
  /** First-person manipulator arms & active tool emitter mounted on camera (visible in 1st-Person view) */
  firstPersonGroup: THREE.Group;
  /** World-space anchor at right emitter tip of the full-body avatar */
  worldEmitterTip: THREE.Object3D;
  /** Camera-space anchor at right emitter tip of the 1st-person rig */
  fpEmitterTip: THREE.Object3D;
  /** Articulated parts for animation */
  worldBodyPivot: THREE.Group;
  leftFin: THREE.Mesh;
  rightFin: THREE.Mesh;
  tailSegments: THREE.Mesh[];
  worldCore: THREE.Mesh;
  worldToolCrystal: THREE.Mesh;
  worldToolRing: THREE.Mesh;
  worldGroundRing: THREE.Group;
  fpLeftArm: THREE.Group;
  fpRightArm: THREE.Group;
  fpScannerRing: THREE.Mesh;
  fpToolCrystal: THREE.Mesh;
  fpToolRing: THREE.Mesh;
  toolAccentMaterials: THREE.MeshStandardMaterial[];
  /** Ephemeral animation state (0..1) */
  actionPulse: number;
  actionTool: MolecularToolId;
  currentBank: number;
  currentPitchTilt: number;
  swayX: number;
  swayY: number;
  bobPhase: number;
}

/**
 * Builds the composite procedural 3D "Cyto-Scout" Bio-Explorer Avatar:
 * - Full-body organic lipid-vesicle explorer with optical visor, bioluminescent ATP core,
 *   beveled membrane stabilizer fins, articulated 3-segment flagellar tail, directional
 *   hover halo, and active molecular tool emitter arm (visible in Aerial mode).
 * - Matching first-person manipulator forearms & active tool emitter head mounted in
 *   foreground camera space so the player embodies the avatar in 1st-Person mode too.
 */
export function buildPlayerAvatar(): PlayerAvatarHandle {
  const toolAccentMaterials: THREE.MeshStandardMaterial[] = [];

  // Shared PBR material palette (varied roughness/metalness per Three.js studio guidelines)
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x1f9cb0,
    emissive: 0x093542,
    emissiveIntensity: 0.45,
    roughness: 0.28,
    metalness: 0.24,
  });

  const chitinTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd9f2f7,
    emissive: 0x164e63,
    emissiveIntensity: 0.22,
    roughness: 0.42,
    metalness: 0.14,
  });

  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x091d2b,
    emissive: 0x0d3b4c,
    emissiveIntensity: 0.45,
    roughness: 0.1,
    metalness: 0.78,
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x7ef9eb,
    emissive: 0x5cd6c8,
    emissiveIntensity: 1.5,
    roughness: 0.15,
    metalness: 0.1,
  });

  const finMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.45,
    roughness: 0.32,
    metalness: 0.12,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.2,
    roughness: 0.2,
    metalness: 0.1,
  });

  const makeToolAccentMat = () => {
    const m = new THREE.MeshStandardMaterial({
      color: AVATAR_TOOL_COLORS.catalyst,
      emissive: AVATAR_TOOL_COLORS.catalyst,
      emissiveIntensity: 1.15,
      roughness: 0.18,
      metalness: 0.35,
    });
    toolAccentMaterials.push(m);
    return m;
  };

  // =========================================================================
  // 1. FULL-BODY WORLD AVATAR (Visible in Aerial View)
  // =========================================================================
  const worldGroup = new THREE.Group();
  worldGroup.name = 'PlayerBioExplorerWorld';

  const worldBodyPivot = new THREE.Group();
  worldGroup.add(worldBodyPivot);

  // Organic LatheGeometry teardrop hull oriented along -Z (forward)
  const lathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -0.82),
    new THREE.Vector2(0.24, -0.72),
    new THREE.Vector2(0.46, -0.42),
    new THREE.Vector2(0.54, -0.05),
    new THREE.Vector2(0.47, 0.36),
    new THREE.Vector2(0.3, 0.68),
    new THREE.Vector2(0.12, 0.88),
    new THREE.Vector2(0.01, 0.94),
  ];
  const hullGeo = new THREE.LatheGeometry(lathePts, 18);
  hullGeo.rotateX(Math.PI / 2); // Tip (-0.82) faces -Z forward, taper (+0.94) faces +Z aft
  const hullMesh = new THREE.Mesh(hullGeo, hullMat);
  hullMesh.castShadow = true;
  worldBodyPivot.add(hullMesh);

  // Dorsal organic spine rib / membrane saddle
  const dorsalArch = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.16, 0.72, 6, 12),
    chitinTrimMat
  );
  dorsalArch.rotation.x = Math.PI / 2;
  dorsalArch.position.set(0, 0.36, 0.04);
  worldBodyPivot.add(dorsalArch);

  // Equatorial lipid girdle ring
  const girdleMat = makeToolAccentMat();
  const girdleRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.045, 8, 24),
    girdleMat
  );
  girdleRing.rotation.x = Math.PI / 2;
  girdleRing.position.set(0, 0.04, -0.04);
  worldBodyPivot.add(girdleRing);

  // Glowing internal ATP bio-core visible on upper dorsal crest
  const worldCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), coreMat);
  worldCore.position.set(0, 0.44, 0.06);
  worldBodyPivot.add(worldCore);

  // Forward optical visor dome (-Z) + twin cyan photoreceptor eyes
  const visorDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    visorMat
  );
  visorDome.rotation.x = -Math.PI / 2.2;
  visorDome.position.set(0, 0.16, -0.44);
  worldBodyPivot.add(visorDome);

  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), eyeMat);
  leftEye.position.set(-0.15, 0.2, -0.71);
  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), eyeMat);
  rightEye.position.set(0.15, 0.2, -0.71);
  worldBodyPivot.add(leftEye, rightEye);

  // Sculpted beveled lateral stabilizer membrane fins (ExtrudeGeometry)
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.quadraticCurveTo(0.45, 0.08, 0.82, -0.26);
  finShape.quadraticCurveTo(0.52, -0.46, 0.04, -0.34);
  finShape.closePath();

  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.02,
    bevelThickness: 0.02,
  });
  finGeo.rotateX(Math.PI / 2);

  const rightFin = new THREE.Mesh(finGeo, finMat);
  rightFin.position.set(0.42, 0.05, -0.1);
  worldBodyPivot.add(rightFin);

  const leftFin = new THREE.Mesh(finGeo, finMat);
  leftFin.scale.x = -1;
  leftFin.position.set(-0.42, 0.05, -0.1);
  worldBodyPivot.add(leftFin);

  // Articulated 3-segment undulating flagellar propulsion tail (+Z)
  const tailSegments: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const seg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.085 - i * 0.02, 0.34, 5, 8),
      i === 2 ? eyeMat : finMat
    );
    seg.rotation.x = Math.PI / 2;
    seg.position.set(0, 0.02, 0.96 + i * 0.42);
    worldBodyPivot.add(seg);
    tailSegments.push(seg);
  }

  // Left bio-scanner manipulator arm
  const worldLeftArm = new THREE.Group();
  worldLeftArm.position.set(-0.56, -0.06, -0.32);
  const leftArmStrut = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.065, 0.44, 5, 8),
    chitinTrimMat
  );
  leftArmStrut.rotation.x = Math.PI / 2;
  leftArmStrut.position.set(0, 0, -0.2);
  const leftScannerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.13, 0.025, 6, 16),
    eyeMat
  );
  leftScannerRing.position.set(0, 0, -0.46);
  worldLeftArm.add(leftArmStrut, leftScannerRing);
  worldBodyPivot.add(worldLeftArm);

  // Right molecular tool emitter arm + glowing tool crystal
  const worldRightArm = new THREE.Group();
  worldRightArm.position.set(0.56, -0.06, -0.32);
  const rightArmStrut = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.065, 0.44, 5, 8),
    chitinTrimMat
  );
  rightArmStrut.rotation.x = Math.PI / 2;
  rightArmStrut.position.set(0, 0, -0.2);
  const worldToolMat = makeToolAccentMat();
  const worldToolCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), worldToolMat);
  worldToolCrystal.position.set(0, 0, -0.5);
  const worldToolRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.19, 0.024, 6, 16),
    worldToolMat
  );
  worldToolRing.position.set(0, 0, -0.5);
  const worldEmitterTip = new THREE.Object3D();
  worldEmitterTip.position.set(0, 0, -0.54);
  worldRightArm.add(rightArmStrut, worldToolCrystal, worldToolRing, worldEmitterTip);
  worldBodyPivot.add(worldRightArm);

  // Ground contact & forward heading halo (gives crisp readability in Aerial view)
  const worldGroundRing = new THREE.Group();
  const hoverRingMat = new THREE.MeshBasicMaterial({
    color: 0x5cd6c8,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const hoverRing = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.04, 28), hoverRingMat);
  hoverRing.rotation.x = -Math.PI / 2;
  const headingArrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.2, 0.42, 3),
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  headingArrow.rotation.x = -Math.PI / 2;
  headingArrow.position.set(0, 0.02, -1.28);
  worldGroundRing.add(hoverRing, headingArrow);
  worldGroup.add(worldGroundRing);

  // =========================================================================
  // 2. FIRST-PERSON AVATAR RIG (Mounted on Camera, Visible in 1st-Person View)
  // =========================================================================
  const firstPersonGroup = new THREE.Group();
  firstPersonGroup.name = 'PlayerBioExplorerFirstPerson';

  // Left foreground Bio-Scanner forearm (tucked cleanly in lower-left corner)
  const fpLeftArm = new THREE.Group();
  fpLeftArm.position.set(-0.47, -0.35, -0.78);
  fpLeftArm.rotation.set(0.14, 0.24, -0.14);

  const fpLeftForearm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.052, 0.42, 6, 12),
    hullMat
  );
  fpLeftForearm.rotation.x = Math.PI / 2;
  fpLeftForearm.position.set(0, -0.02, 0.12);

  const fpLeftCuff = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.015, 8, 18),
    chitinTrimMat
  );
  fpLeftCuff.position.set(0, 0.0, -0.1);

  const fpScannerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.072, 0.012, 8, 20),
    eyeMat
  );
  fpScannerRing.position.set(0.01, 0.02, -0.2);

  const fpLeftFinlet = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.016, 0.18),
    finMat
  );
  fpLeftFinlet.position.set(-0.065, 0.01, 0.04);
  fpLeftFinlet.rotation.z = 0.25;

  fpLeftArm.add(fpLeftForearm, fpLeftCuff, fpScannerRing, fpLeftFinlet);
  firstPersonGroup.add(fpLeftArm);

  // Right foreground Molecular Tool Emitter arm (tucked cleanly in lower-right corner)
  const fpRightArm = new THREE.Group();
  fpRightArm.position.set(0.47, -0.34, -0.8);
  fpRightArm.rotation.set(0.12, -0.24, 0.14);

  const fpRightForearm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.054, 0.44, 6, 12),
    hullMat
  );
  fpRightForearm.rotation.x = Math.PI / 2;
  fpRightForearm.position.set(0, -0.02, 0.12);

  const fpRightCuff = new THREE.Mesh(
    new THREE.TorusGeometry(0.07, 0.016, 8, 18),
    chitinTrimMat
  );
  fpRightCuff.position.set(0, 0, -0.11);

  // Three curved organic emitter prongs cradling the levitating active tool crystal
  for (let p = 0; p < 3; p++) {
    const angle = (p / 3) * Math.PI * 2 + Math.PI / 6;
    const prong = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.012, 0.11, 4, 6),
      chitinTrimMat
    );
    prong.rotation.x = Math.PI / 2.2;
    prong.position.set(Math.cos(angle) * 0.065, Math.sin(angle) * 0.065, -0.19);
    fpRightArm.add(prong);
  }

  const fpToolMat = makeToolAccentMat();
  const fpToolCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.062, 0), fpToolMat);
  fpToolCrystal.position.set(0, 0.01, -0.27);

  const fpToolRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.095, 0.01, 8, 20),
    fpToolMat
  );
  fpToolRing.position.set(0, 0.01, -0.27);

  const fpRightFinlet = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.016, 0.18),
    finMat
  );
  fpRightFinlet.position.set(0.065, 0.01, 0.04);
  fpRightFinlet.rotation.z = -0.25;

  const fpEmitterTip = new THREE.Object3D();
  fpEmitterTip.position.set(0, 0.01, -0.31);

  fpRightArm.add(
    fpRightForearm,
    fpRightCuff,
    fpToolCrystal,
    fpToolRing,
    fpRightFinlet,
    fpEmitterTip
  );
  firstPersonGroup.add(fpRightArm);

  return {
    worldGroup,
    firstPersonGroup,
    worldEmitterTip,
    fpEmitterTip,
    worldBodyPivot,
    leftFin,
    rightFin,
    tailSegments,
    worldCore,
    worldToolCrystal,
    worldToolRing,
    worldGroundRing,
    fpLeftArm,
    fpRightArm,
    fpScannerRing,
    fpToolCrystal,
    fpToolRing,
    toolAccentMaterials,
    actionPulse: 0,
    actionTool: 'catalyst',
    currentBank: 0,
    currentPitchTilt: 0,
    swayX: 0,
    swayY: 0,
    bobPhase: 0,
  };
}

/**
 * Updates the active molecular tool crystal & accent glow color on both rigs.
 */
export function setAvatarToolColor(handle: PlayerAvatarHandle, tool: MolecularToolId): void {
  handle.actionTool = tool;
  const hex = AVATAR_TOOL_COLORS[tool];
  for (let i = 0; i < handle.toolAccentMaterials.length; i++) {
    const m = handle.toolAccentMaterials[i];
    m.color.setHex(hex);
    m.emissive.setHex(hex);
  }
}

/**
 * Animates both the world-space Bio-Explorer avatar and the 1st-person manipulator rig
 * with fluid 3D swimming strokes, vertical climb/dive pitch, sculpted terrain ground-ring
 * projection, and zero per-frame allocations.
 */
export function animatePlayerAvatar(
  handle: PlayerAvatarHandle,
  dt: number,
  elapsedSec: number,
  motionScale: number,
  playerPos: { x: number; y: number; z: number },
  playerYaw: number,
  moveForward: number,
  moveStrafe: number,
  isMission: boolean,
  verticalVel = 0,
  floorHeight = 0,
  celebrating = false
): void {
  const vertNorm = Math.max(-1, Math.min(1, verticalVel / 6.0));
  const speedMag = Math.min(1, Math.hypot(moveForward, moveStrafe, vertNorm * 0.75));
  const damp = 1 - Math.exp(-8.5 * dt);

  if (handle.actionPulse > 0) {
    handle.actionPulse = Math.max(0, handle.actionPulse - dt * 2.4);
  }
  const pulse = celebrating ? 0.55 + Math.sin(elapsedSec * 7.5) * 0.25 : handle.actionPulse;

  handle.bobPhase += dt * (2.4 + speedMag * 5.2 + (celebrating ? 3.4 : 0)) * motionScale;
  const hoverBob = Math.sin(handle.bobPhase) * (0.1 + speedMag * 0.06) * motionScale;

  // Smooth hydrodynamic banking & 3D swim pitch (nose up when ascending, dive when descending)
  const targetBank = celebrating ? Math.sin(elapsedSec * 5.2) * 0.16 : -moveStrafe * 0.28;
  const targetPitchTilt = celebrating
    ? 0.24
    : Math.max(-0.55, Math.min(0.55, vertNorm * 0.42 - moveForward * 0.12));
  handle.currentBank += (targetBank - handle.currentBank) * damp;
  handle.currentPitchTilt += (targetPitchTilt - handle.currentPitchTilt) * damp;

  // 1. Update Full-Body World Avatar (Aerial view & Victory 360° Celebration)
  const avatarY = isMission
    ? Math.max(floorHeight + 0.9, playerPos.y - 0.15)
    : Math.max(floorHeight + 1.0, playerPos.y - 0.35);
  handle.worldGroup.position.set(playerPos.x, avatarY, playerPos.z);
  handle.worldGroup.rotation.set(0, playerYaw, 0);

  handle.worldBodyPivot.position.y = hoverBob;
  handle.worldBodyPivot.rotation.set(
    handle.currentPitchTilt,
    0,
    handle.currentBank
  );

  // Graceful manta-ray pectoral fin swimming stroke
  const finFlutter =
    Math.sin(handle.bobPhase * 1.45) * (0.16 + speedMag * 0.28 + (celebrating ? 0.2 : 0)) * motionScale;
  handle.leftFin.rotation.z = finFlutter;
  handle.rightFin.rotation.z = -finFlutter;
  handle.leftFin.rotation.x = Math.cos(handle.bobPhase * 1.45) * 0.12 * speedMag * motionScale;
  handle.rightFin.rotation.x = Math.cos(handle.bobPhase * 1.45) * 0.12 * speedMag * motionScale;

  // Articulated flagellar swimming propulsion wave
  const tailFreq = 3.6 + speedMag * 8.4 + (celebrating ? 3.0 : 0);
  for (let i = 0; i < handle.tailSegments.length; i++) {
    const seg = handle.tailSegments[i];
    const wave = Math.sin(elapsedSec * tailFreq - i * 1.15) * (0.1 + i * 0.075) * motionScale;
    seg.position.x = wave;
    seg.position.y = 0.02 + Math.cos(elapsedSec * tailFreq * 0.65 - i) * 0.04 * speedMag * motionScale;
    seg.rotation.z = -wave * 1.45;
  }

  // Core heartbeat & active tool crystal spin + action pulse
  const coreScale = 1 + Math.sin(elapsedSec * 3.8) * 0.08 * motionScale + pulse * 0.22;
  handle.worldCore.scale.setScalar(coreScale);
  handle.worldCore.rotation.y = elapsedSec * 1.2;

  handle.worldToolCrystal.rotation.y = elapsedSec * (2.6 + pulse * 8);
  handle.worldToolCrystal.rotation.x = elapsedSec * 1.7;
  handle.worldToolCrystal.scale.setScalar(1 + pulse * 0.45);
  handle.worldToolRing.rotation.z = -elapsedSec * 2.2;
  handle.worldToolRing.scale.setScalar(1 + pulse * 0.3);

  // Keep ground depth-projection ring flush just above sculpted floor topology and scale subtly with altitude
  const altitude = Math.max(0.2, avatarY - floorHeight);
  handle.worldGroundRing.position.y = -(altitude - 0.08);
  const altScale = Math.max(0.52, Math.min(1.15, 1.05 - altitude * 0.032));
  handle.worldGroundRing.scale.setScalar(altScale);

  // 2. Update First-Person Manipulator Rig (1st-Person view) with distinct per-tool physical gestures
  const fpBobX = Math.cos(handle.bobPhase * 0.5) * (0.01 + speedMag * 0.018) * motionScale;
  const fpBobY = Math.sin(handle.bobPhase) * (0.009 + speedMag * 0.018) * motionScale - vertNorm * 0.025;
  const pWave = Math.sin(pulse * Math.PI);

  let lx = -0.56 + fpBobX;
  let ly = -0.38 + fpBobY;
  let lz = -0.78;
  let lRotX = 0.08;
  let lRotY = 0.22;
  let lRotZ = -0.1;

  let rx = 0.56 - fpBobX;
  let ry = -0.37 + fpBobY;
  let rz = -0.8;
  let rRotX = 0.12;
  let rRotY = -0.24;
  let rRotZ = 0.14;

  if (pulse > 0.001) {
    switch (handle.actionTool) {
      case 'scanner':
        // Left optical scanner lens raises & pans horizontally across the sample
        lx += pWave * 0.12;
        ly += pWave * 0.11;
        lz -= pWave * 0.08;
        lRotY += Math.sin(pulse * Math.PI * 2) * 0.22;
        break;
      case 'binder':
        // Both manipulator arms clasp smoothly inward together as if docking two complexes
        lx += pWave * 0.14;
        rx -= pWave * 0.14;
        lz -= pWave * 0.1;
        rz -= pWave * 0.1;
        lRotY += pWave * 0.28;
        rRotY -= pWave * 0.28;
        break;
      case 'catalyst':
        // Right catalytic head performs an energetic twisting enzymatic turn
        ry += pWave * 0.06;
        rz -= pWave * 0.07;
        rRotZ += Math.sin(pulse * Math.PI * 3) * 0.45;
        rRotX += pWave * 0.14;
        break;
      case 'chaperone':
        // Both arms lift and cup gently inward in a protective cradling fold motion
        lx += pWave * 0.1;
        rx -= pWave * 0.1;
        ly += pWave * 0.08;
        ry += pWave * 0.08;
        lRotZ -= pWave * 0.24;
        rRotZ += pWave * 0.24;
        break;
      case 'transporter':
        // Right arm sweeps smoothly forward and slightly upward along the vesicular rail
        rx -= pWave * 0.05;
        ry += pWave * 0.07;
        rz -= pWave * 0.18;
        rRotX -= pWave * 0.18;
        break;
      case 'degrader':
        // Right shredder head twists sharply inward while left arm stabilizes
        ry -= pWave * 0.05;
        rz -= pWave * 0.09;
        rRotZ -= pWave * 0.65;
        rRotX += pWave * 0.22;
        break;
    }
  }

  handle.fpLeftArm.position.set(lx, ly, lz);
  handle.fpLeftArm.rotation.set(lRotX, lRotY, lRotZ);
  handle.fpRightArm.position.set(rx, ry, rz);
  handle.fpRightArm.rotation.set(rRotX, rRotY, rRotZ);

  handle.fpScannerRing.rotation.z = elapsedSec * (1.4 + (handle.actionTool === 'scanner' ? pulse * 8 : 0));
  handle.fpToolCrystal.rotation.y = elapsedSec * (2.8 + pulse * 9);
  handle.fpToolCrystal.rotation.x = elapsedSec * 1.9;
  handle.fpToolCrystal.scale.setScalar(1 + pulse * 0.45);
  handle.fpToolRing.rotation.z = -elapsedSec * 2.4;
  handle.fpToolRing.scale.setScalar(1 + pulse * 0.35);

  for (let i = 0; i < handle.toolAccentMaterials.length; i++) {
    handle.toolAccentMaterials[i].emissiveIntensity = 1.05 + pulse * 1.25;
  }
}
