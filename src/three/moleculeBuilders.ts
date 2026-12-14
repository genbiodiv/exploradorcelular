import * as THREE from 'three';
import type { MoleculeEntity } from '../types/game';
import type { BioTextureLibrary } from './proceduralTextures';

/** Calm museum-pace rotation & transition constants so every station mechanism is easy to observe */
export const MOLECULE_IDLE_ROTATION_SPEED = 0.11;
export const MOLECULE_TRANSITION_DAMP = 1.45;
export const MOLECULE_BOB_FREQ = 0.85;

export interface MoleculeAnimParts {
  // Chromatin
  histones?: THREE.Group[];
  acetylTags?: THREE.Mesh[];
  dnaStrands?: THREE.Group;
  // RNA Pol II
  polClamp?: THREE.Mesh;
  tfSubunits?: THREE.Mesh[];
  nascentRna?: THREE.Group;
  // Pre-mRNA
  introns?: THREE.Group[];
  spliceRing?: THREE.Group;
  capMesh?: THREE.Group;
  polyABeads?: THREE.Mesh[];
  // Nuclear Pore
  npcSpokes?: THREE.Mesh[];
  npcInner?: THREE.Mesh;
  npcCargo?: THREE.Group;
  // Ribosome
  riboLarge?: THREE.Group;
  riboSmall?: THREE.Group;
  trnaArms?: THREE.Group[];
  nascentPeptide?: THREE.Group;
  // SRP
  srpBody?: THREE.Group;
  signalPeptide?: THREE.Group;
  // Sec61
  secPore?: THREE.Group;
  secRing?: THREE.Mesh;
  secThread?: THREE.Group;
  // Chaperone
  chapRibs?: THREE.Mesh[];
  chapLid?: THREE.Mesh;
  chapProtein?: THREE.Group;
  // Golgi
  golgiDiscs?: THREE.Group[];
  golgiBuds?: THREE.Mesh[];
  glycanTrees?: THREE.Group[];
  // Vesicle & Kinesin
  kinesinLegs?: THREE.Group[];
  vesicleCargo?: THREE.Group;
  // Membrane Receptor
  receptorLeft?: THREE.Group;
  receptorRight?: THREE.Group;
  receptorPhosphates?: THREE.Mesh[];
  ligand?: THREE.Group;
  // Kinase Cascade
  kinaseNodes?: THREE.Group[];
  phosphates?: THREE.Mesh[];
  relayPulse?: THREE.Mesh;
  // Target Promoter
  tfCore?: THREE.Group;
  responseWaves?: THREE.Mesh[];
  // ATP Synthase
  atpRotor?: THREE.Group;
  atpProducts?: THREE.Group[];
  // Misfolded Protein
  shards?: THREE.Object3D[];
  // Expansion 1: Energy Crisis
  mpcLeftGate?: THREE.Group;
  mpcRightGate?: THREE.Group;
  pyruvateCrystals?: THREE.Group[];
  tcaRing?: THREE.Group;
  nadhOrbs?: THREE.Group[];
  co2Bubbles?: THREE.Mesh[];
  protonSpheres?: THREE.Mesh[];
  cytCOrb?: THREE.Group;
  o2Pair?: THREE.Group;
  waterDrops?: THREE.Group[];
  antRocker?: THREE.Group;
  antAtpOrb?: THREE.Group;
  antAdpOrb?: THREE.Group;
  // Expansion 2: Take Out the Garbage
  ubBeads?: THREE.Group[];
  e3Arm?: THREE.Group;
  protCap?: THREE.Group;
  protSubstrate?: THREE.Group;
  protPeptides?: THREE.Group[];
  pinkBeacons?: THREE.Group[];
  rosSparks?: THREE.Mesh[];
  phagophoreLeft?: THREE.Group;
  phagophoreRight?: THREE.Group;
  lc3Markers?: THREE.Mesh[];
  vatpCrown?: THREE.Group;
  vatpProtons?: THREE.Mesh[];
  lysoCore?: THREE.Mesh;
  fusionAuto?: THREE.Group;
  fusionLyso?: THREE.Group;
  snareCoils?: THREE.Mesh[];
  recycledNutrients?: THREE.Group[];
  // Side-Quest Supply & Bioenergetics Stations
  supplyChannelRing?: THREE.Mesh;
  supplyCargoOrbs?: THREE.Object3D[];
  supplyTurbine?: THREE.Group;
}

export interface MoleculeMeshHandle {
  entityId: string;
  visualKind: MoleculeEntity['visualKind'];
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  haloRing: THREE.Mesh;
  coreGroup: THREE.Group;
  parts: MoleculeAnimParts;
  animProgress: number;
  targetProgress: number;
  actionPulse: number;
  errorShake: number;
  flashMaterials: Array<{ mat: THREE.MeshStandardMaterial; baseIntensity: number; baseHex: number }>;
}

/**
 * Helper: Creates an unmistakable phospholipid bilayer membrane disc with
 * hydrophilic headgroup beads ringing both upper and lower leaflets.
 */
function createBilayerPatch(
  radius: number,
  thickness: number,
  coreMat: THREE.Material,
  headMat: THREE.Material,
  headCount = 18
): THREE.Group {
  const g = new THREE.Group();
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness, 20), coreMat);
  g.add(slab);

  const headGeo = new THREE.SphereGeometry(0.11, 7, 6);
  const rimR = radius - 0.08;
  const halfT = thickness * 0.5 + 0.05;
  for (let i = 0; i < headCount; i++) {
    const a = (i / headCount) * Math.PI * 2;
    const x = Math.cos(a) * rimR;
    const z = Math.sin(a) * rimR;
    const topHead = new THREE.Mesh(headGeo, headMat);
    topHead.position.set(x, halfT, z);
    const botHead = new THREE.Mesh(headGeo, headMat);
    botHead.position.set(x, -halfT, z);
    g.add(topHead, botHead);
  }
  return g;
}

/**
 * Helper: Builds a recognizable DNA double helix with color-coded A-T / G-C base-pair rungs.
 */
function createDoubleHelixWithRungs(
  length: number,
  radius: number,
  turns: number,
  horizontal: boolean,
  strandMatA: THREE.Material,
  strandMatB: THREE.Material,
  rungMatA: THREE.Material,
  rungMatB: THREE.Material,
  openBubbleAtCenter = false
): THREE.Group {
  const g = new THREE.Group();
  const steps = 28;
  const ptsA: THREE.Vector3[] = [];
  const ptsB: THREE.Vector3[] = [];

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const t = u * Math.PI * 2 * turns;
    const axis = (u - 0.5) * length;
    const bubbleSpread = openBubbleAtCenter ? Math.exp(-Math.pow((u - 0.5) * 4.5, 2)) * 0.58 : 0;
    const r = radius + bubbleSpread;
    if (horizontal) {
      ptsA.push(new THREE.Vector3(axis, Math.cos(t) * r, Math.sin(t) * r));
      ptsB.push(new THREE.Vector3(axis, Math.cos(t + Math.PI) * r, Math.sin(t + Math.PI) * r));
    } else {
      ptsA.push(new THREE.Vector3(Math.cos(t) * r, axis, Math.sin(t) * r));
      ptsB.push(new THREE.Vector3(Math.cos(t + Math.PI) * r, axis, Math.sin(t + Math.PI) * r));
    }
  }

  g.add(
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 36, 0.075, 6, false), strandMatA),
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 36, 0.075, 6, false), strandMatB)
  );

  // Base-pair ladder rungs (skipped inside open transcription bubble so the unzipped DNA reads clearly!)
  const rungGeo = new THREE.CylinderGeometry(0.036, 0.036, 1, 5);
  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  const mid = new THREE.Vector3();

  for (let i = 2; i <= steps - 2; i += 2) {
    const u = i / steps;
    if (openBubbleAtCenter && Math.abs(u - 0.5) < 0.19) continue;
    const a = ptsA[i];
    const b = ptsB[i];
    mid.addVectors(a, b).multiplyScalar(0.5);
    dir.subVectors(b, a);
    const len = dir.length();
    if (len < 0.05) continue;
    dir.normalize();

    // Two half-rungs so paired bases (A-T / G-C) show two distinct colors meeting at the center
    const halfA = new THREE.Mesh(rungGeo, i % 4 === 0 ? rungMatA : rungMatB);
    halfA.scale.set(1, len * 0.46, 1);
    halfA.position.lerpVectors(a, mid, 0.5);
    halfA.quaternion.setFromUnitVectors(up, dir);

    const halfB = new THREE.Mesh(rungGeo, i % 4 === 0 ? rungMatB : rungMatA);
    halfB.scale.set(1, len * 0.46, 1);
    halfB.position.lerpVectors(mid, b, 0.5);
    halfB.quaternion.setFromUnitVectors(up, dir);

    g.add(halfA, halfB);
  }

  return g;
}

/**
 * Helper: Builds a beaded chain (polypeptide amino acids, ubiquitin chain, or nascent RNA)
 */
function createBeadedChain(
  points: THREE.Vector3[],
  beadRadius: number,
  tubeMat: THREE.Material,
  beadMat: THREE.Material,
  beadCount: number
): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points);
  const spine = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, beadRadius * 0.42, 6, false), tubeMat);
  g.add(spine);

  const beadGeo = new THREE.SphereGeometry(beadRadius, 8, 6);
  for (let i = 0; i < beadCount; i++) {
    const p = curve.getPoint(i / Math.max(1, beadCount - 1));
    const bead = new THREE.Mesh(beadGeo, beadMat);
    bead.position.copy(p);
    g.add(bead);
  }
  return g;
}

/**
 * Helper: Builds a recognizable V-shaped H2O water molecule (1 red O + 2 white H at 104.5°).
 */
function createWaterMolecule(oMat: THREE.Material, hMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const ox = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), oMat);
  const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 7, 6), hMat);
  h1.position.set(-0.15, 0.12, 0);
  const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 7, 6), hMat);
  h2.position.set(0.15, 0.12, 0);
  g.add(ox, h1, h2);
  return g;
}

/**
 * Helper: Builds an ATP (3-phosphate) or ADP (2-phosphate) ball-and-stick energy carrier.
 */
function createAdenosinePhosphate(
  baseMat: THREE.Material,
  phosMat: THREE.Material,
  phosphates: 2 | 3
): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.09, 6), baseMat);
  base.rotation.x = Math.PI / 2;
  base.position.x = -0.22;
  g.add(base);

  const pGeo = new THREE.SphereGeometry(0.12, 8, 6);
  for (let i = 0; i < phosphates; i++) {
    const p = new THREE.Mesh(pGeo, phosMat);
    p.position.set(0.02 + i * 0.21, Math.sin(i * 1.1) * 0.04, 0);
    g.add(p);
  }
  return g;
}

/**
 * Helper: Builds a recognizable 6-carbon hexagonal glucose ring.
 */
function createHexoseGlucose(carbonMat: THREE.Material, bondMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const r = 0.28;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 6, 6), bondMat);
  g.add(ring);
  const cGeo = new THREE.SphereGeometry(0.085, 7, 6);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const c = new THREE.Mesh(cGeo, carbonMat);
    c.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
    g.add(c);
  }
  return g;
}

/**
 * Helper: Builds a recognizable 3-carbon pyruvate ball-and-stick molecule.
 */
function createPyruvateTriad(carbonMat: THREE.Material, oxyMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const cGeo = new THREE.SphereGeometry(0.1, 7, 6);
  const bondGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.22, 5);
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(cGeo, carbonMat);
    c.position.set((i - 1) * 0.2, i === 1 ? 0.08 : -0.04, 0);
    g.add(c);
  }
  const b1 = new THREE.Mesh(bondGeo, oxyMat);
  b1.position.set(-0.1, 0.02, 0);
  b1.rotation.z = -0.95;
  const b2 = new THREE.Mesh(bondGeo, oxyMat);
  b2.position.set(0.1, 0.02, 0);
  b2.rotation.z = 0.95;
  const ox = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 5), oxyMat);
  ox.position.set(0, 0.24, 0);
  g.add(b1, b2, ox);
  return g;
}

/**
 * Helper: Builds a recognizable Y-shaped branched glycan sugar tree.
 */
function createGlycanTree(stemMat: THREE.Material, sugarMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.42, 6), stemMat);
  stem.position.y = 0.21;
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.34, 6), stemMat);
  armL.position.set(-0.14, 0.52, 0);
  armL.rotation.z = 0.55;
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.34, 6), stemMat);
  armR.position.set(0.14, 0.52, 0);
  armR.rotation.z = -0.55;

  const sugarGeo = new THREE.OctahedronGeometry(0.12, 0);
  const baseBead = new THREE.Mesh(sugarGeo, sugarMat);
  baseBead.position.set(0, 0.38, 0);
  const tipL = new THREE.Mesh(sugarGeo, sugarMat);
  tipL.position.set(-0.26, 0.68, 0);
  const tipR = new THREE.Mesh(sugarGeo, sugarMat);
  tipR.position.set(0.26, 0.68, 0);
  const tipM = new THREE.Mesh(sugarGeo, sugarMat);
  tipM.position.set(0, 0.72, 0.14);

  g.add(stem, armL, armR, baseBead, tipL, tipR, tipM);
  return g;
}

/**
 * Builds biologically concrete, illustrative 3D molecular station models with articulated
 * sub-parts so every station visually explains the exact cellular mechanism it represents.
 */
export function buildMoleculeModel(
  entity: MoleculeEntity,
  textures: BioTextureLibrary
): MoleculeMeshHandle {
  const group = new THREE.Group();
  group.position.set(entity.position.x, entity.position.y, entity.position.z);

  const coreGroup = new THREE.Group();
  group.add(coreGroup);

  const parts: MoleculeAnimParts = {};
  const flashMaterials: Array<{
    mat: THREE.MeshStandardMaterial;
    baseIntensity: number;
    baseHex: number;
  }> = [];

  const trackMat = (mat: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial => {
    flashMaterials.push({
      mat,
      baseIntensity: mat.emissiveIntensity,
      baseHex: mat.emissive.getHex(),
    });
    return mat;
  };

  // Soft contact shadow directly on the labyrinth floor (y = 0.03 world)
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(2.1, 20),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowTexture,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -entity.position.y + 0.03;
  group.add(shadow);

  // Base pedestal/halo ring indicating active vs completed stage
  const haloMat = new THREE.MeshStandardMaterial({
    color: 0x5cd6c8,
    emissive: 0x14b8a6,
    emissiveIntensity: 0.52,
    roughness: 0.3,
    metalness: 0.2,
    transparent: true,
    opacity: 0.72,
  });
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.08, 8, 28), haloMat);
  haloRing.rotation.x = Math.PI / 2;
  haloRing.position.y = -entity.position.y + 0.14;
  group.add(haloRing);

  // Shared helper materials for biological clarity
  const lipidHeadMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0x92400e,
    emissiveIntensity: 0.22,
    roughness: 0.38,
    metalness: 0.12,
  });
  const basePairMatA = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0x9f1239,
    emissiveIntensity: 0.32,
    roughness: 0.35,
  });
  const basePairMatB = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x065f46,
    emissiveIntensity: 0.32,
    roughness: 0.35,
  });

  switch (entity.visualKind) {
    case 'chromatin_gene': {
      // 3 distinct nucleosome histone octamers (8-subunit clusters + tails) wrapped in base-paired DNA helix
      const histoneMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x7c5ce6,
          emissive: 0x3b228a,
          emissiveIntensity: 0.24,
          roughness: 0.5,
          metalness: 0.12,
        })
      );
      const tailMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xc4b5fd,
          emissive: 0x5b21b6,
          emissiveIntensity: 0.32,
          roughness: 0.45,
        })
      );
      const acetylMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xd97706,
          emissiveIntensity: 0.85,
          roughness: 0.2,
          metalness: 0.35,
        })
      );
      const dnaMatA = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf5b942,
          emissive: 0xb45309,
          emissiveIntensity: 0.42,
          roughness: 0.26,
          metalness: 0.2,
        })
      );
      const dnaMatB = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0369a1,
          emissiveIntensity: 0.4,
          roughness: 0.26,
          metalness: 0.2,
        })
      );

      parts.histones = [];
      parts.acetylTags = [];
      const subGeo = new THREE.SphereGeometry(0.24, 8, 6);
      const tailGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.42, 5);

      for (let h = -1; h <= 1; h++) {
        const octamer = new THREE.Group();
        octamer.position.set(h * 0.62, h * 0.48, 0);
        octamer.rotation.z = 0.38;

        // 8 histone subunits (2 stacked rings of 4 = true histone octamer!)
        for (let ring = 0; ring < 2; ring++) {
          for (let q = 0; q < 4; q++) {
            const a = (q / 4) * Math.PI * 2 + ring * 0.4;
            const sub = new THREE.Mesh(subGeo, histoneMat);
            sub.position.set(Math.cos(a) * 0.28, (ring - 0.5) * 0.24, Math.sin(a) * 0.28);
            octamer.add(sub);
          }
        }
        // DNA collar loop hugging each nucleosome
        const wrapLoop = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.065, 6, 18), dnaMatA);
        wrapLoop.rotation.x = Math.PI / 2;
        octamer.add(wrapLoop);

        // Two protruding lysine histone tails + acetyl tags
        for (const side of [-1, 1]) {
          const tail = new THREE.Mesh(tailGeo, tailMat);
          tail.position.set(side * 0.56, 0.2, side * 0.16);
          tail.rotation.z = -side * 0.72;
          octamer.add(tail);

          const tag = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), acetylMat);
          tag.position.set(side * 0.74, 0.36, side * 0.2);
          tag.scale.setScalar(0.001);
          octamer.add(tag);
          parts.acetylTags.push(tag);
        }

        coreGroup.add(octamer);
        parts.histones.push(octamer);
      }

      // Base-paired DNA double helix weaving vertically through the chromatin
      const dnaGroup = createDoubleHelixWithRungs(
        3.0,
        1.04,
        1.6,
        false,
        dnaMatA,
        dnaMatB,
        basePairMatA,
        basePairMatB
      );
      dnaGroup.scale.set(0.84, 0.82, 0.84);
      coreGroup.add(dnaGroup);
      parts.dnaStrands = dnaGroup;
      break;
    }

    case 'rna_polymerase': {
      // Sculpted RNA Pol II holoenzyme straddling a horizontal DNA double helix with an open transcription bubble!
      const bodyMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x3b82f6,
          emissive: 0x1d4ed8,
          emissiveIntensity: 0.28,
          roughness: 0.34,
          metalness: 0.18,
        })
      );
      const tfMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x93c5fd,
          emissive: 0x2563eb,
          emissiveIntensity: 0.45,
          roughness: 0.5,
        })
      );
      const rnaMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.78,
          roughness: 0.24,
        })
      );
      const dnaMatA = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf5b942,
          emissive: 0xb45309,
          emissiveIntensity: 0.42,
          roughness: 0.28,
        })
      );
      const dnaMatB = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x2dd4bf,
          emissive: 0x0f766e,
          emissiveIntensity: 0.36,
          roughness: 0.28,
        })
      );

      // Horizontal DNA template running through the polymerase with an unzipped central bubble
      const templateDna = createDoubleHelixWithRungs(
        3.6,
        0.42,
        2.0,
        true,
        dnaMatA,
        dnaMatB,
        basePairMatA,
        basePairMatB,
        true
      );
      templateDna.position.y = -0.15;
      coreGroup.add(templateDna);

      // Multi-lobed RNA Pol II body (lower jaw + side catalytic wall + upper moving clamp)
      const lowerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.88, 12, 10), bodyMat);
      lowerJaw.scale.set(1.25, 0.62, 0.95);
      lowerJaw.position.set(0, -0.42, -0.15);

      const backWall = new THREE.Mesh(new THREE.SphereGeometry(0.76, 12, 10), bodyMat);
      backWall.scale.set(1.05, 0.9, 0.65);
      backWall.position.set(0, 0.15, -0.58);

      const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.22, 8, 16, Math.PI * 1.15), bodyMat);
      clamp.position.set(0, 0.65, 0.05);
      clamp.rotation.x = -0.58;

      // General Transcription Factor lobes (TFIID/TFIIF/TFIIH) gliding inward to assemble initiation complex
      const tf1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.44, 4, 8), tfMat);
      tf1.position.set(-1.95, -0.55, 0.65);
      tf1.rotation.z = 0.5;
      const tf2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.42, 4, 8), tfMat);
      tf2.position.set(1.95, 0.55, -0.55);
      tf2.rotation.z = -0.45;
      const tf3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), tfMat);
      tf3.position.set(0, -1.35, 1.05);

      // Beaded nascent single-stranded pre-mRNA ribbon emerging from the transcription bubble
      const nascentRna = createBeadedChain(
        [
          new THREE.Vector3(0, 0.05, 0.12),
          new THREE.Vector3(0.38, 0.85, 0.42),
          new THREE.Vector3(-0.22, 1.55, 0.68),
          new THREE.Vector3(0.34, 2.25, 0.38),
        ],
        0.13,
        rnaMat,
        new THREE.MeshStandardMaterial({
          color: 0xbae6fd,
          emissive: 0x0284c7,
          emissiveIntensity: 0.72,
          roughness: 0.22,
        }),
        9
      );
      nascentRna.scale.setScalar(0.001);

      coreGroup.add(lowerJaw, backWall, clamp, tf1, tf2, tf3, nascentRna);
      parts.polClamp = clamp;
      parts.tfSubunits = [tf1, tf2, tf3];
      parts.nascentRna = nascentRna;
      break;
    }

    case 'pre_mrna': {
      // Segmented Exon blocks + looped crimson Intron hairpins + Spliceosome ring + 5' Cap crown + Poly-A tail
      const rnaPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        rnaPts.push(new THREE.Vector3((u - 0.5) * 3.0, Math.sin(u * Math.PI * 2.5) * 0.42, Math.cos(u * Math.PI * 2) * 0.28));
      }
      const rnaCurve = new THREE.CatmullRomCurve3(rnaPts);
      const exonMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.48,
          roughness: 0.28,
        })
      );
      const strand = new THREE.Mesh(new THREE.TubeGeometry(rnaCurve, 30, 0.09, 6, false), exonMat);
      coreGroup.add(strand);

      // Thick recognizable Exon sleeves along the coding segments
      const exonPositions = [0.16, 0.5, 0.84];
      for (const u of exonPositions) {
        const pos = rnaCurve.getPoint(u);
        const tan = rnaCurve.getTangent(u);
        const exonSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.48, 4, 8), exonMat);
        exonSleeve.position.copy(pos);
        exonSleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
        coreGroup.add(exonSleeve);
      }

      // Two crimson Intron lariat loops with nucleotide beads on them
      const intronMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf43f5e,
          emissive: 0x9f1239,
          emissiveIntensity: 0.42,
          roughness: 0.48,
        })
      );
      const buildIntronLariat = (x: number, y: number, z: number) => {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        const loop = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.085, 7, 16), intronMat);
        g.add(loop);
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 5), intronMat);
          b.position.set(Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0);
          g.add(b);
        }
        return g;
      };
      const intron1 = buildIntronLariat(-0.55, 0.62, 0.16);
      const intron2 = buildIntronLariat(0.58, -0.52, -0.14);

      // 5-subunit Spliceosome snRNP ring gripping around the middle splice junction
      const spliceRing = new THREE.Group();
      const snrnpMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xa78bfa,
          emissive: 0x5b21b6,
          emissiveIntensity: 0.42,
          roughness: 0.36,
        })
      );
      for (let s = 0; s < 5; s++) {
        const a = (s / 5) * Math.PI * 2;
        const unit = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), snrnpMat);
        unit.position.set(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0);
        spliceRing.add(unit);
      }
      spliceRing.position.set(-0.55, 0.55, 0.16);

      // 5' m7G Protective Cap Crown (golden hexagonal helmet + collar)
      const capMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.72,
          roughness: 0.24,
        })
      );
      const capGroup = new THREE.Group();
      const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.32, 6), capMat);
      capCrown.rotation.z = Math.PI / 2;
      const capJewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), capMat);
      capJewel.position.x = -0.24;
      capGroup.add(capCrown, capJewel);
      capGroup.position.set(-2.2, 0.75, 0.55);
      capGroup.scale.setScalar(0.42);

      // Poly-A tail beads growing at 3' end
      parts.polyABeads = [];
      for (let b = 0; b < 6; b++) {
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), capMat);
        bead.position.set(1.62 + b * 0.27, Math.sin(b * 0.85) * 0.16, 0.15);
        bead.scale.setScalar(0.001);
        coreGroup.add(bead);
        parts.polyABeads.push(bead);
      }

      coreGroup.add(intron1, intron2, spliceRing, capGroup);
      parts.introns = [intron1, intron2];
      parts.spliceRing = spliceRing;
      parts.capMesh = capGroup;
      break;
    }

    case 'nuclear_pore': {
      // Octagonal Nuclear Pore Complex embedded in a double nuclear envelope frame + cytoplasmic filaments + 8-strut nuclear basket!
      const ringMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x5cd6c8,
          emissive: 0x0f766e,
          emissiveIntensity: 0.45,
          roughness: 0.28,
          metalness: 0.3,
        })
      );
      const basketMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x6366f1,
          emissive: 0x3730a3,
          emissiveIntensity: 0.32,
          roughness: 0.52,
          metalness: 0.15,
        })
      );
      const envMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0x1e293b,
        emissiveIntensity: 0.2,
        roughness: 0.55,
        transparent: true,
        opacity: 0.62,
      });

      // Nuclear envelope ring frame surrounding the pore
      const envFrame = new THREE.Mesh(new THREE.TorusGeometry(2.52, 0.26, 8, 20), envMat);
      const outerFront = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.28, 8, 8), ringMat);
      outerFront.position.z = 0.28;
      const outerBack = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.28, 8, 8), ringMat);
      outerBack.position.z = -0.28;
      const inner = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.15, 6, 8), basketMat);
      coreGroup.add(envFrame, outerFront, outerBack, inner);

      // 8 radial iris spokes + 8 cytoplasmic filaments (front) + 8-strut tapered nuclear basket (back)
      parts.npcSpokes = [];
      const basketEndRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.1, 6, 8), basketMat);
      basketEndRing.position.z = -1.65;
      coreGroup.add(basketEndRing);

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.92, 6), basketMat);
        spoke.position.set(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0);
        spoke.rotation.z = a + Math.PI / 2;
        coreGroup.add(spoke);
        parts.npcSpokes.push(spoke);

        // Cytoplasmic docking filament on front face (+Z)
        const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.82, 5), ringMat);
        fil.position.set(Math.cos(a) * 1.92, Math.sin(a) * 1.92, 0.72);
        fil.rotation.x = Math.PI / 2;
        coreGroup.add(fil);

        // Tapered nuclear basket strut toward rear ring (-Z)
        const pStart = new THREE.Vector3(Math.cos(a) * 1.95, Math.sin(a) * 1.95, -0.35);
        const pEnd = new THREE.Vector3(Math.cos(a) * 1.02, Math.sin(a) * 1.02, -1.65);
        const dir = new THREE.Vector3().subVectors(pEnd, pStart);
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, dir.length(), 5), basketMat);
        strut.position.addVectors(pStart, pEnd).multiplyScalar(0.5);
        strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        coreGroup.add(strut);
      }

      // Recognizable capped mRNA ribbon cargo sliding through the central pore channel
      const cargoMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.82,
          roughness: 0.22,
        })
      );
      const capGold = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.85,
      });
      const cargo = createBeadedChain(
        [
          new THREE.Vector3(0, 0, -0.85),
          new THREE.Vector3(0.18, 0.14, -0.25),
          new THREE.Vector3(-0.14, -0.12, 0.35),
          new THREE.Vector3(0, 0, 0.85),
        ],
        0.13,
        cargoMat,
        cargoMat,
        6
      );
      const cargoCap = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), capGold);
      cargoCap.position.set(0, 0, 0.92);
      cargo.add(cargoCap);
      cargo.scale.setScalar(0.001);
      coreGroup.add(cargo);
      parts.npcInner = inner;
      parts.npcCargo = cargo;
      break;
    }

    case 'ribosome_complex': {
      // Sculpted 60S dome + exit tunnel, 40S head/platform, codon-notched mRNA tape, L-shaped tRNAs, and beaded nascent peptide!
      const largeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x269b86,
          emissive: 0x0f766e,
          emissiveIntensity: 0.26,
          roughness: 0.42,
          metalness: 0.14,
        })
      );
      const smallMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x5eead4,
          emissive: 0x14b8a6,
          emissiveIntensity: 0.26,
          roughness: 0.56,
          metalness: 0.08,
        })
      );
      const largeGroup = new THREE.Group();
      largeGroup.position.y = 1.25;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(1.02, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), largeMat);
      crown.scale.set(1.25, 0.98, 1.02);
      const tunnelCollar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 6, 14), largeMat);
      tunnelCollar.rotation.x = Math.PI / 2;
      tunnelCollar.position.y = 0.92;
      const stalkL = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.62, 4, 7), largeMat);
      stalkL.position.set(-1.12, 0.45, 0);
      stalkL.rotation.z = 0.62;
      largeGroup.add(crown, tunnelCollar, stalkL);

      const smallGroup = new THREE.Group();
      smallGroup.position.y = -1.08;
      const body40 = new THREE.Mesh(new THREE.SphereGeometry(0.76, 12, 10), smallMat);
      body40.scale.set(1.32, 0.65, 0.95);
      const head40 = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), smallMat);
      head40.position.set(0.42, 0.25, 0.25);
      smallGroup.add(body40, head40);

      // Codon-notched mRNA tape passing horizontally through the decoding cleft
      const mrnaMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.5,
          roughness: 0.3,
        })
      );
      const mrnaTape = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.22), mrnaMat);
      coreGroup.add(mrnaTape);
      for (let c = -5; c <= 5; c++) {
        const codonTick = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.22, 0.09),
          c % 2 === 0 ? basePairMatA : basePairMatB
        );
        codonTick.position.set(c * 0.3, 0.11, 0);
        coreGroup.add(codonTick);
      }

      // Twin L-shaped tRNA adaptors carrying amino-acid spheres docking into the P & A sites!
      const trnaMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xc084fc,
          emissive: 0x7e22ce,
          emissiveIntensity: 0.45,
          roughness: 0.35,
        })
      );
      const aaMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.72,
          roughness: 0.25,
        })
      );
      const buildTrna = (x: number) => {
        const g = new THREE.Group();
        const stemV = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.68, 6), trnaMat);
        stemV.position.y = 0.34;
        const armH = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.44, 6), trnaMat);
        armH.rotation.z = Math.PI / 2;
        armH.position.set(0.18, 0.66, 0);
        const aaOrb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), aaMat);
        aaOrb.position.set(0.42, 0.66, 0);
        g.add(stemV, armH, aaOrb);
        g.position.set(x, 0.08, 0.26);
        return g;
      };
      const trnaP = buildTrna(-0.34);
      const trnaA = buildTrna(0.38);

      // Beaded nascent polypeptide chain emerging from the 60S exit tunnel
      const nascentPeptide = createBeadedChain(
        [
          new THREE.Vector3(0, 0.95, 0),
          new THREE.Vector3(0.34, 1.52, 0.24),
          new THREE.Vector3(-0.22, 2.08, -0.18),
          new THREE.Vector3(0.24, 2.55, 0.14),
        ],
        0.15,
        aaMat,
        aaMat,
        8
      );
      nascentPeptide.scale.setScalar(0.001);

      coreGroup.add(largeGroup, smallGroup, trnaP, trnaA, nascentPeptide);
      parts.riboLarge = largeGroup;
      parts.riboSmall = smallGroup;
      parts.trnaArms = [trnaP, trnaA];
      parts.nascentPeptide = nascentPeptide;
      break;
    }

    case 'srp_particle': {
      // Emerging ribosome exit tunnel collar + hydrophobic yellow signal-peptide helix + hinged SRP clasp with GTPase head
      const srpMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfb923c,
          emissive: 0xc2410c,
          emissiveIntensity: 0.42,
          roughness: 0.35,
        })
      );
      const gtpMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.65,
          roughness: 0.25,
        })
      );
      const riboBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 1.05, 0.48, 12),
        new THREE.MeshStandardMaterial({ color: 0x269b86, emissive: 0x0f766e, emissiveIntensity: 0.24, roughness: 0.45 })
      );
      riboBase.position.set(-0.45, -1.05, 0);
      coreGroup.add(riboBase);

      // Sculpted SRP articulated arm (RNA spine + signal-binding cradle + GTPase docking head)
      const srpGroup = new THREE.Group();
      const srpCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.15, -0.45, 0),
        new THREE.Vector3(-0.35, 0.72, 0.32),
        new THREE.Vector3(0.82, 0.46, -0.22),
        new THREE.Vector3(1.25, -0.35, 0.18),
      ]);
      const srpRod = new THREE.Mesh(new THREE.TubeGeometry(srpCurve, 22, 0.22, 8, false), srpMat);
      const pocket = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.14, 7, 14, Math.PI * 1.4), srpMat);
      pocket.position.set(-0.32, 0.12, 0.15);
      const gtpHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), gtpMat);
      gtpHead.position.set(1.25, -0.35, 0.18);
      srpGroup.add(srpRod, pocket, gtpHead);
      srpGroup.position.set(0.95, 0.75, 0);

      // Hydrophobic yellow beaded signal peptide emerging from the ribosome collar
      const pepMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xca8a04,
          emissiveIntensity: 0.58,
          roughness: 0.4,
        })
      );
      const peptide = createBeadedChain(
        [
          new THREE.Vector3(-0.45, -0.82, 0),
          new THREE.Vector3(-0.22, -0.35, 0.18),
          new THREE.Vector3(-0.48, 0.18, 0.08),
          new THREE.Vector3(-0.12, 0.62, 0.22),
        ],
        0.15,
        pepMat,
        pepMat,
        7
      );

      coreGroup.add(srpGroup, peptide);
      parts.srpBody = srpGroup;
      parts.signalPeptide = peptide;
      break;
    }

    case 'sec61_translocon': {
      // ER phospholipid bilayer disc + 10-helix hourglass Sec61 channel + lateral gate + beaded chain threading into lumen
      const bilayerCoreMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xc45b47,
          emissive: 0x7c2d12,
          emissiveIntensity: 0.18,
          roughness: 0.55,
          transparent: true,
          opacity: 0.78,
        })
      );
      const bilayer = createBilayerPatch(1.85, 0.34, bilayerCoreMat, lipidHeadMat, 20);

      const poreMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfdba74,
          emissive: 0x9a3412,
          emissiveIntensity: 0.45,
          roughness: 0.3,
          metalness: 0.24,
        })
      );
      const poreGroup = new THREE.Group();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const stave = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 1.15, 4, 7), poreMat);
        stave.position.set(Math.cos(a) * 0.66, 0, Math.sin(a) * 0.66);
        stave.rotation.z = Math.cos(a) * 0.18;
        stave.rotation.x = -Math.sin(a) * 0.18;
        poreGroup.add(stave);
      }

      const ringTop = new THREE.Mesh(
        new THREE.TorusGeometry(0.76, 0.14, 7, 16),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfb923c,
            emissive: 0x9a3412,
            emissiveIntensity: 0.36,
            roughness: 0.3,
            metalness: 0.22,
          })
        )
      );
      ringTop.rotation.x = Math.PI / 2;
      ringTop.position.y = 0.72;

      const threadMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.78,
          roughness: 0.25,
        })
      );
      const secThread = createBeadedChain(
        [
          new THREE.Vector3(0, 1.75, 0),
          new THREE.Vector3(0.16, 0.65, 0.12),
          new THREE.Vector3(-0.16, -0.45, -0.1),
          new THREE.Vector3(0.12, -1.55, 0.08),
        ],
        0.15,
        threadMat,
        threadMat,
        9
      );
      secThread.scale.set(1, 0.001, 1);

      coreGroup.add(bilayer, poreGroup, ringTop, secThread);
      parts.secPore = poreGroup;
      parts.secRing = ringTop;
      parts.secThread = secThread;
      break;
    }

    case 'er_chaperone': {
      // GroEL/BiP double-ring folding barrel + hinged lid cap + ATP rim pockets + folding protein inside!
      const cageMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xa78bfa,
          emissive: 0x5b21b6,
          emissiveIntensity: 0.4,
          roughness: 0.32,
          metalness: 0.2,
        })
      );
      const rimMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xb45309,
          emissiveIntensity: 0.62,
          roughness: 0.26,
        })
      );

      // Base equatorial ring + 7 sculpted barrel staves
      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.16, 8, 16), cageMat);
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = -0.82;
      coreGroup.add(baseRing);

      parts.chapRibs = [];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const rib = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 1.32, 4, 8), cageMat);
        rib.position.set(Math.cos(a) * 1.24, 0, Math.sin(a) * 1.24);
        rib.rotation.z = Math.cos(a) * 0.36;
        // Golden ATP binding pocket stud on each rib
        const atpStud = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), rimMat);
        atpStud.position.set(0, -0.35, 0.18);
        rib.add(atpStud);
        coreGroup.add(rib);
        parts.chapRibs.push(rib);
      }

      // Hinged chaperone dome lid (GroES-style cap) that lowers gently to seal the folding chamber
      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(1.12, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.42),
        new THREE.MeshStandardMaterial({
          color: 0xc4b5fd,
          emissive: 0x6d28d9,
          emissiveIntensity: 0.36,
          roughness: 0.32,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
        })
      );
      lid.position.set(0, 1.45, 0);
      coreGroup.add(lid);
      parts.chapLid = lid;

      // Client polypeptide inside (alpha-helix ribbon + beaded domains that compact neatly)
      const protMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.48,
          roughness: 0.35,
        })
      );
      const proteinGroup = new THREE.Group();
      const coil = new THREE.Mesh(new THREE.TorusKnotGeometry(0.52, 0.12, 36, 7, 2, 3), protMat);
      const coreDomain = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), rimMat);
      proteinGroup.add(coil, coreDomain);
      proteinGroup.scale.set(1.32, 0.72, 1.22);
      coreGroup.add(proteinGroup);
      parts.chapProtein = proteinGroup;
      break;
    }

    case 'golgi_stack': {
      // 4 sculpted saucer cisternae with swollen rims + budding coated vesicles + branched Y-shaped glycan sugar trees!
      const cols = [0x1f7a68, 0x2ca187, 0x34d399, 0x6ee7b7];
      parts.golgiDiscs = [];
      parts.golgiBuds = [];
      parts.glycanTrees = [];
      const glycanStemMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x6ee7b7,
          emissive: 0x059669,
          emissiveIntensity: 0.55,
          roughness: 0.3,
        })
      );
      const glycanSugarMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xd97706,
          emissiveIntensity: 0.75,
          roughness: 0.22,
        })
      );

      cols.forEach((c, idx) => {
        const cisGroup = new THREE.Group();
        cisGroup.position.y = (idx - 1.5) * 0.58;
        const cMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: c,
            emissive: c,
            emissiveIntensity: 0.2,
            roughness: 0.35 + idx * 0.06,
            metalness: 0.12,
          })
        );
        const rad = 1.25 - idx * 0.1;
        // Flattened pancake membrane center + swollen fenestrated rim
        const pancake = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.92, rad * 0.96, 0.16, 18), cMat);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.18, 8, 20), cMat);
        rim.rotation.x = Math.PI / 2;
        cisGroup.add(pancake, rim);

        // Budding coated transport vesicle pinching off the swollen cisterna edge
        const budAngle = idx * 1.6 + 0.5;
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), cMat);
        bud.position.set(Math.cos(budAngle) * (rad + 0.34), 0.05, Math.sin(budAngle) * (rad + 0.34));
        cisGroup.add(bud);
        parts.golgiBuds!.push(bud);

        coreGroup.add(cisGroup);
        parts.golgiDiscs!.push(cisGroup);

        // Branched Y-shaped glycan sugar tree blooming off each stack upon glycosylation
        const tree = createGlycanTree(glycanStemMat, glycanSugarMat);
        const angle = idx * 1.45;
        tree.position.set(Math.cos(angle) * (rad * 0.85), (idx - 1.5) * 0.58 + 0.18, Math.sin(angle) * (rad * 0.85));
        tree.rotation.z = -Math.cos(angle) * 0.28;
        tree.scale.setScalar(0.001);
        coreGroup.add(tree);
        parts.glycanTrees!.push(tree);
      });
      break;
    }

    case 'secretory_vesicle': {
      // Microtubule cylindrical track + realistic Kinesin coiled stalk & twin stepping motor feet + lipid-studded vesicle with Y-receptor cargo!
      const trackMatCol = new THREE.MeshStandardMaterial({
        color: 0x0e7490,
        emissive: 0x164e63,
        emissiveIntensity: 0.28,
        roughness: 0.42,
        metalness: 0.18,
      });
      // Sculpted microtubule protofilament rail underneath the motor feet
      const mtTrack = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 3.6, 12), trackMatCol);
      mtTrack.rotation.z = Math.PI / 2;
      mtTrack.position.y = -1.72;
      coreGroup.add(mtTrack);
      for (let r = -3; r <= 3; r++) {
        const tubulinRing = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.04, 5, 10), trackMatCol);
        tubulinRing.rotation.y = Math.PI / 2;
        tubulinRing.position.set(r * 0.48, -1.72, 0);
        coreGroup.add(tubulinRing);
      }

      // Translucent lipid vesicle studded with surface phospholipid coat beads
      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(1.12, 18, 14),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0369a1,
            emissiveIntensity: 0.24,
            roughness: 0.24,
            metalness: 0.1,
            transparent: true,
            opacity: 0.48,
          })
        )
      );
      shell.position.y = 0.35;
      shell.renderOrder = 2;

      // Recognizable Y-shaped receptor cargo inside the vesicle
      const cargoMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x6ee7b7,
          emissive: 0x059669,
          emissiveIntensity: 0.68,
          roughness: 0.28,
        })
      );
      const cargoGroup = new THREE.Group();
      cargoGroup.position.y = 0.35;
      const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.68, 8), cargoMat);
      cStem.position.y = -0.15;
      const cArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.48, 8), cargoMat);
      cArmL.position.set(-0.22, 0.32, 0);
      cArmL.rotation.z = 0.55;
      const cArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.48, 8), cargoMat);
      cArmR.position.set(0.22, 0.32, 0);
      cArmR.rotation.z = -0.55;
      cargoGroup.add(cStem, cArmL, cArmR);

      // Coiled-coil Kinesin stalk + twin articulated walking legs with globular motor feet
      const legMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xb45309,
          emissiveIntensity: 0.38,
          roughness: 0.38,
          metalness: 0.24,
        })
      );
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.72, 8), legMat);
      stalk.position.y = -0.78;
      coreGroup.add(stalk);

      const buildMotorLeg = (zOff: number) => {
        const g = new THREE.Group();
        g.position.set(0, -1.06, zOff);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.56, 7), legMat);
        neck.position.y = -0.26;
        const foot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 9, 7), legMat);
        foot.scale.set(1.35, 0.75, 0.9);
        foot.position.set(0.06, -0.52, 0);
        g.add(neck, foot);
        return g;
      };
      const legL = buildMotorLeg(-0.18);
      const legR = buildMotorLeg(0.18);

      coreGroup.add(shell, cargoGroup, legL, legR);
      parts.vesicleCargo = cargoGroup;
      parts.kinesinLegs = [legL, legR];
      break;
    }

    case 'membrane_receptor': {
      // Plasma membrane bilayer patch + twin receptor monomers (extracellular Y-cleft + TM helix + intracellular kinase tail) + hormone ligand + cross-phosphorylation beads!
      const memMat = new THREE.MeshStandardMaterial({
        color: 0x0e7490,
        emissive: 0x164e63,
        emissiveIntensity: 0.2,
        roughness: 0.48,
        transparent: true,
        opacity: 0.72,
      });
      const bilayer = createBilayerPatch(1.9, 0.34, memMat, lipidHeadMat, 20);
      bilayer.position.y = -0.1;
      coreGroup.add(bilayer);

      const recMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.5,
          roughness: 0.28,
          metalness: 0.28,
        })
      );
      const kinaseTailMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x818cf8,
          emissive: 0x4338ca,
          emissiveIntensity: 0.42,
          roughness: 0.34,
        })
      );
      const phosMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xd97706,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );

      parts.receptorPhosphates = [];
      const buildMonomer = (x: number, dirSign: number) => {
        const g = new THREE.Group();
        g.position.set(x, 0, 0);
        // Transmembrane alpha-helix spanning the bilayer
        const tmHelix = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 1.75, 8), recMat);
        // Extracellular ligand-binding cup domain
        const ectoCup = new THREE.Mesh(
          new THREE.SphereGeometry(0.46, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65),
          recMat
        );
        ectoCup.position.set(0, 1.08, 0);
        ectoCup.rotation.x = Math.PI;
        ectoCup.rotation.z = dirSign * 0.28;
        // Intracellular tyrosine-kinase lobe below the membrane
        const kinaseLobe = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.44, 4, 8), kinaseTailMat);
        kinaseLobe.position.set(0, -1.02, 0);
        // Cross-phosphorylation golden phosphate tag on the inner tail
        const pTag = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), phosMat);
        pTag.position.set(-dirSign * 0.32, -1.12, 0.14);
        pTag.scale.setScalar(0.001);
        parts.receptorPhosphates!.push(pTag);

        g.add(tmHelix, ectoCup, kinaseLobe, pTag);
        return g;
      };
      const leftMono = buildMonomer(-1.02, -1);
      const rightMono = buildMonomer(1.02, 1);

      // Sculpted growth-factor ligand dimer descending into the extracellular pocket
      const ligandGroup = new THREE.Group();
      const ligMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.82,
          roughness: 0.22,
        })
      );
      const ligA = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), ligMat);
      ligA.position.x = -0.22;
      const ligB = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), ligMat);
      ligB.position.x = 0.22;
      ligandGroup.add(ligA, ligB);
      ligandGroup.position.set(0, 2.35, 0);

      coreGroup.add(leftMono, rightMono, ligandGroup);
      parts.receptorLeft = leftMono;
      parts.receptorRight = rightMono;
      parts.ligand = ligandGroup;
      break;
    }

    case 'kinase_cascade': {
      // Three bilobed kinase tiers (Raf -> MEK -> ERK) linked by curved relay conduits + glowing phosphate transfers!
      const colors = [0xfbbf24, 0xf97316, 0xe879f9];
      parts.kinaseNodes = [];
      parts.phosphates = [];
      const phosMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xeab308,
          emissiveIntensity: 0.9,
          roughness: 0.18,
        })
      );

      const nodePos: THREE.Vector3[] = [];
      colors.forEach((col, i) => {
        const kGroup = new THREE.Group();
        const kMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: col,
            emissive: col,
            emissiveIntensity: 0.42,
            roughness: 0.34,
            metalness: 0.18,
          })
        );
        // Classic two-lobed kinase fold (small N-lobe + large C-lobe forming an ATP-binding cleft)
        const nLobe = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), kMat);
        nLobe.position.set(-0.18, 0.24, 0);
        const cLobe = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), kMat);
        cLobe.scale.set(1.15, 0.88, 0.9);
        cLobe.position.set(0.14, -0.14, 0);
        kGroup.add(nLobe, cLobe);

        const pos = new THREE.Vector3((i - 1) * 1.15, (i - 1) * 0.56, (i % 2) * 0.32);
        kGroup.position.copy(pos);
        nodePos.push(pos);
        coreGroup.add(kGroup);
        parts.kinaseNodes!.push(kGroup);

        const phos = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), phosMat);
        phos.scale.setScalar(0.001);
        coreGroup.add(phos);
        parts.phosphates!.push(phos);
      });

      // Curved signal pathway conduit linking Tier 1 -> Tier 2 -> Tier 3
      const linkCurve = new THREE.CatmullRomCurve3(nodePos);
      const link = new THREE.Mesh(
        new THREE.TubeGeometry(linkCurve, 22, 0.08, 6, false),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfde047,
            emissive: 0xca8a04,
            emissiveIntensity: 0.55,
          })
        )
      );
      const relayPulse = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), phosMat);
      relayPulse.scale.setScalar(0.001);
      coreGroup.add(link, relayPulse);
      parts.relayPulse = relayPulse;
      break;
    }

    case 'target_promoter': {
      // Base-paired horizontal DNA double helix + golden TATA-box pad + dimeric winged-helix TF gripping the groove + slow transcription waves!
      const dnaMatA = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xc084fc,
          emissive: 0x7e22ce,
          emissiveIntensity: 0.55,
          roughness: 0.26,
        })
      );
      const dnaMatB = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x5cd6c8,
          emissive: 0x0d9488,
          emissiveIntensity: 0.55,
          roughness: 0.26,
        })
      );
      const dnaHelix = createDoubleHelixWithRungs(
        3.5,
        0.58,
        1.8,
        true,
        dnaMatA,
        dnaMatB,
        basePairMatA,
        basePairMatB
      );
      coreGroup.add(dnaHelix);

      // Highlighted TATA-box promoter landing ring around the center of the DNA
      const tataPad = new THREE.Mesh(
        new THREE.TorusGeometry(0.74, 0.06, 6, 16),
        new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.7 })
      );
      tataPad.rotation.y = Math.PI / 2;
      coreGroup.add(tataPad);

      // Dimeric winged-helix transcription factor (twin gripping DNA-binding arms + activation head)
      const tfMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.72,
          roughness: 0.25,
        })
      );
      const tfGroup = new THREE.Group();
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), tfMat);
      head.scale.set(1.25, 0.85, 0.9);
      head.position.y = 0.26;
      const gripL = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.55, 4, 7), tfMat);
      gripL.position.set(-0.34, -0.22, 0.16);
      gripL.rotation.z = 0.25;
      const gripR = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.55, 4, 7), tfMat);
      gripR.position.set(0.34, -0.22, -0.16);
      gripR.rotation.z = -0.25;
      tfGroup.add(head, gripL, gripR);
      tfGroup.position.y = 1.65;
      coreGroup.add(tfGroup);

      parts.responseWaves = [];
      const waveMat = new THREE.MeshBasicMaterial({
        color: 0x5cd6c8,
        transparent: true,
        opacity: 0.65,
      });
      for (let w = 0; w < 2; w++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.055, 6, 20), waveMat.clone());
        ring.rotation.y = Math.PI / 2;
        ring.scale.setScalar(0.001);
        coreGroup.add(ring);
        parts.responseWaves.push(ring);
      }
      parts.tfCore = tfGroup;
      break;
    }

    case 'atp_node': {
      // Complete Cristae-embedded F0/F1 ATP Synthase: bilayer disc, rotating 10-stave F0 c-ring + central axle, static peripheral stator arm + F1 crown, releasing 3-bead ATP!
      const cristaeMat = new THREE.MeshStandardMaterial({
        color: 0xb45309,
        emissive: 0x78350f,
        emissiveIntensity: 0.22,
        roughness: 0.48,
        transparent: true,
        opacity: 0.76,
      });
      const bilayer = createBilayerPatch(1.65, 0.34, cristaeMat, lipidHeadMat, 18);
      bilayer.position.y = -0.78;
      coreGroup.add(bilayer);

      const rotorMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.65,
          roughness: 0.24,
          metalness: 0.34,
        })
      );
      const statorMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 0.35,
        roughness: 0.34,
      });
      const crownMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xb45309,
          emissiveIntensity: 0.45,
          roughness: 0.28,
          metalness: 0.28,
        })
      );

      // Rotating F0 c-ring + central gamma-shaft
      const rotorGroup = new THREE.Group();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const cStave = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.56, 6), rotorMat);
        cStave.position.set(Math.cos(a) * 0.52, -0.78, Math.sin(a) * 0.52);
        rotorGroup.add(cStave);
      }
      const gammaAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.45, 8), rotorMat);
      gammaAxle.position.y = -0.05;
      rotorGroup.add(gammaAxle);
      coreGroup.add(rotorGroup);
      parts.atpRotor = rotorGroup;

      // Static F1 catalytic crown (6 alternating alpha/beta lobes) + curved peripheral stator arm
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const lobe = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.42, 4, 8), i % 2 === 0 ? crownMat : rotorMat);
        lobe.position.set(Math.cos(a) * 0.54, 0.72, Math.sin(a) * 0.54);
        coreGroup.add(lobe);
      }
      const statorCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.82, -0.78, 0),
        new THREE.Vector3(1.12, 0.05, 0),
        new THREE.Vector3(0.75, 1.05, 0),
        new THREE.Vector3(0, 1.24, 0),
      ]);
      const statorArm = new THREE.Mesh(new THREE.TubeGeometry(statorCurve, 18, 0.09, 6, false), statorMat);
      coreGroup.add(statorArm);

      // Newly synthesized 3-bead ATP molecules budding off the F1 crown
      parts.atpProducts = [];
      for (let i = 0; i < 3; i++) {
        const atp = createAdenosinePhosphate(statorMat, rotorMat, 3);
        atp.scale.setScalar(0.001);
        coreGroup.add(atp);
        parts.atpProducts.push(atp);
      }
      break;
    }

    case 'misfolded_protein': {
      // Misfolded amyloid aggregate: snarled denatured knot + stacked cross-beta plaques + sticky exposed hydrophobic knobs
      const aggMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe11d48,
          emissive: 0x881337,
          emissiveIntensity: 0.45,
          roughness: 0.62,
          metalness: 0.08,
          flatShading: true,
        })
      );
      const plateMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfb7185,
          emissive: 0x9f1239,
          emissiveIntensity: 0.4,
          roughness: 0.48,
        })
      );
      const hydrophobicMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xb45309,
          emissiveIntensity: 0.5,
          roughness: 0.42,
        })
      );

      const shards: THREE.Mesh[] = [];
      const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.56, 0.14, 32, 6, 3, 5), aggMat);
      coreGroup.add(knot);
      shards.push(knot);

      // 4 stacked jagged cross-beta amyloid ribbons with directional beta-strand tips
      const plateConfigs = [
        { pos: [0.4, 0.48, 0.22], rot: [0.25, 0.45, 0.35], len: 1.18 },
        { pos: [-0.42, 0.05, -0.24], rot: [-0.32, 0.28, -0.4], len: 1.12 },
        { pos: [0.24, -0.44, 0.44], rot: [0.46, -0.35, 0.2], len: 1.05 },
        { pos: [-0.28, -0.58, -0.32], rot: [-0.2, -0.55, 0.32], len: 0.96 },
      ] as const;

      for (const cfg of plateConfigs) {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(cfg.len, 0.11, 0.3), plateMat);
        plate.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
        plate.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.32, 4), plateMat);
        tip.rotation.z = -Math.PI / 2;
        tip.position.set(cfg.len * 0.5 + 0.12, 0, 0);
        plate.add(tip);
        coreGroup.add(plate);
        shards.push(plate);
      }

      // 6 exposed hydrophobic sticky patches (amber spheres protruding off the denatured core)
      const knobGeo = new THREE.DodecahedronGeometry(0.18, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const elev = (i % 2 === 0 ? 1 : -1) * 0.42;
        const knob = new THREE.Mesh(knobGeo, hydrophobicMat);
        knob.position.set(Math.cos(a) * 0.88, elev, Math.sin(a) * 0.88);
        coreGroup.add(knob);
        shards.push(knob);
      }

      parts.shards = shards;
      break;
    }

    // ================= EXPANSION 1: ENERGY CRISIS & OXIDATION RUN =================
    case 'pyruvate_carrier': {
      // Inner mitochondrial membrane bilayer ring + articulated MPC1/MPC2 twin gate valves + recognizable 3-carbon pyruvate molecules!
      const memMat = new THREE.MeshStandardMaterial({
        color: 0xb45309,
        emissive: 0x78350f,
        emissiveIntensity: 0.22,
        roughness: 0.48,
        transparent: true,
        opacity: 0.78,
      });
      const bilayer = createBilayerPatch(1.75, 0.34, memMat, lipidHeadMat, 18);
      coreGroup.add(bilayer);

      const gateMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xd97724,
          emissive: 0x92400e,
          emissiveIntensity: 0.38,
          roughness: 0.36,
          metalness: 0.24,
        })
      );
      const buildGateHalf = (sign: number) => {
        const g = new THREE.Group();
        g.position.set(sign * 0.48, 0.08, 0);
        for (let k = -1; k <= 1; k++) {
          const helix = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 1.15, 4, 7), gateMat);
          helix.position.set(0, 0, k * 0.28);
          g.add(helix);
        }
        g.rotation.z = -sign * 0.18;
        return g;
      };
      const leftGate = buildGateHalf(-1);
      const rightGate = buildGateHalf(1);

      const pyrCarbon = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xd97706,
          emissiveIntensity: 0.82,
          roughness: 0.22,
        })
      );
      const pyrOxy = new THREE.MeshStandardMaterial({
        color: 0xfb7185,
        emissive: 0xe11d48,
        emissiveIntensity: 0.55,
      });
      parts.pyruvateCrystals = [];
      for (let i = 0; i < 3; i++) {
        const pyr = createPyruvateTriad(pyrCarbon, pyrOxy);
        pyr.scale.setScalar(0.001);
        coreGroup.add(pyr);
        parts.pyruvateCrystals.push(pyr);
      }

      coreGroup.add(leftGate, rightGate);
      parts.mpcLeftGate = leftGate;
      parts.mpcRightGate = rightGate;
      break;
    }

    case 'tca_hub': {
      // 8-station Citric Acid Cycle enzymatic carousel with connecting reaction arrows, CO2 bubbles, and glowing cyan NADH carriers!
      const ringGroup = new THREE.Group();
      const ringTrack = new THREE.Mesh(
        new THREE.TorusGeometry(1.24, 0.11, 8, 28),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xb45309,
            emissiveIntensity: 0.42,
            roughness: 0.34,
          })
        )
      );
      ringGroup.add(ringTrack);
      const enzMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0x92400e,
          emissiveIntensity: 0.38,
          roughness: 0.35,
          metalness: 0.2,
        })
      );
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.24, 9, 7), enzMat);
        node.position.set(Math.cos(a) * 1.24, Math.sin(a) * 1.24, 0);
        ringGroup.add(node);
        // Tiny directional arrow cone between cycle enzymes
        const midA = ((i + 0.5) / 8) * Math.PI * 2;
        const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), enzMat);
        arrow.position.set(Math.cos(midA) * 1.24, Math.sin(midA) * 1.24, 0);
        arrow.rotation.z = midA;
        ringGroup.add(arrow);
      }
      ringGroup.rotation.x = 0.52;
      coreGroup.add(ringGroup);
      parts.tcaRing = ringGroup;

      // Glowing cyan NADH electron-carrier molecules (double-ring shuttle)
      const nadhMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.85,
          roughness: 0.2,
        })
      );
      const eMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xeab308,
        emissiveIntensity: 0.9,
      });
      parts.nadhOrbs = [];
      for (let i = 0; i < 4; i++) {
        const nadh = new THREE.Group();
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 6), nadhMat);
        const electron = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), eMat);
        electron.position.y = 0.14;
        nadh.add(ring, electron);
        nadh.scale.setScalar(0.001);
        coreGroup.add(nadh);
        parts.nadhOrbs.push(nadh);
      }

      // Pale CO2 exhaust bubbles rising gently above the cycle
      const co2Mat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        emissive: 0x64748b,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.72,
      });
      parts.co2Bubbles = [];
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), co2Mat);
        b.scale.setScalar(0.001);
        coreGroup.add(b);
        parts.co2Bubbles.push(b);
      }
      break;
    }

    case 'etc_complex_i': {
      // Cristae bilayer slab + realistic L-shaped Complex I boot + 5-node glowing Fe-S electron wire + pumping H+ protons!
      const memMat = new THREE.MeshStandardMaterial({
        color: 0xb45309,
        emissive: 0x78350f,
        emissiveIntensity: 0.2,
        roughness: 0.48,
        transparent: true,
        opacity: 0.74,
      });
      const bilayer = createBilayerPatch(1.85, 0.34, memMat, lipidHeadMat, 20);
      bilayer.position.y = -0.38;
      coreGroup.add(bilayer);

      const armMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x0ea5e9,
          emissive: 0x0369a1,
          emissiveIntensity: 0.38,
          roughness: 0.34,
          metalness: 0.22,
        })
      );
      // Horizontal membrane proton-pump domain (3 sculpted barrel modules)
      for (let m = 0; m < 3; m++) {
        const mod = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.56, 4, 8), armMat);
        mod.position.set(-0.2 + m * 0.62, -0.38, 0);
        coreGroup.add(mod);
      }
      // Vertical matrix NADH-binding arm
      const matrixArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.35, 5, 10), armMat);
      matrixArm.position.set(-0.78, 0.52, 0);
      matrixArm.rotation.z = 0.16;
      coreGroup.add(matrixArm);

      // Glowing golden Fe-S iron-sulfur cluster electron wire leading down the arm
      const fesMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xd97706,
          emissiveIntensity: 0.85,
          roughness: 0.2,
        })
      );
      const wirePts: THREE.Vector3[] = [];
      for (let i = 0; i < 5; i++) {
        const pt = new THREE.Vector3(-0.88 + i * 0.34, 1.12 - i * 0.36, 0.42);
        wirePts.push(pt);
        const fes = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), fesMat);
        fes.position.copy(pt);
        coreGroup.add(fes);
      }
      coreGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts), 16, 0.045, 5, false), fesMat)
      );

      // Cyan H+ protons pumped upward across the membrane
      const protonMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x67e8f9,
          emissive: 0x06b6d4,
          emissiveIntensity: 0.92,
          roughness: 0.18,
        })
      );
      parts.protonSpheres = [];
      for (let i = 0; i < 4; i++) {
        const pOrb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), protonMat);
        pOrb.scale.setScalar(0.001);
        coreGroup.add(pOrb);
        parts.protonSpheres.push(pOrb);
      }
      break;
    }

    case 'etc_complex_iii': {
      // Cristae bilayer + dimeric Cytochrome bc1 butterfly arches + glowing Q-cycle bridge + shuttling Cytochrome c + pumping H+!
      const memMat = new THREE.MeshStandardMaterial({
        color: 0xb45309,
        emissive: 0x78350f,
        emissiveIntensity: 0.2,
        roughness: 0.48,
        transparent: true,
        opacity: 0.74,
      });
      const bilayer = createBilayerPatch(1.8, 0.34, memMat, lipidHeadMat, 18);
      bilayer.position.y = -0.25;
      coreGroup.add(bilayer);

      const dimerMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xea580c,
          emissive: 0x9a3412,
          emissiveIntensity: 0.38,
          roughness: 0.34,
          metalness: 0.22,
        })
      );
      const pillarL = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 0.92, 5, 10), dimerMat);
      pillarL.position.set(-0.66, 0.02, 0);
      pillarL.rotation.z = 0.14;
      const pillarR = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 0.92, 5, 10), dimerMat);
      pillarR.position.set(0.66, 0.02, 0);
      pillarR.rotation.z = -0.14;

      const qBridge = new THREE.Mesh(
        new THREE.TorusGeometry(0.86, 0.14, 8, 18, Math.PI),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            emissive: 0xb45309,
            emissiveIntensity: 0.55,
            roughness: 0.28,
          })
        )
      );
      qBridge.position.y = 0.56;

      // Recognizable Cytochrome c carrier (crimson heme sphere with golden porphyrin belt)
      const cytC = new THREE.Group();
      const cytCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 10, 8),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xf43f5e,
            emissive: 0xe11d48,
            emissiveIntensity: 0.82,
            roughness: 0.22,
          })
        )
      );
      const cytBelt = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 6, 14), lipidHeadMat);
      cytC.add(cytCore, cytBelt);
      cytC.position.set(-0.9, 1.15, 0.22);

      const protonMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x67e8f9,
          emissive: 0x06b6d4,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );
      parts.protonSpheres = [];
      for (let i = 0; i < 3; i++) {
        const pOrb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), protonMat);
        pOrb.scale.setScalar(0.001);
        coreGroup.add(pOrb);
        parts.protonSpheres.push(pOrb);
      }

      coreGroup.add(pillarL, pillarR, qBridge, cytC);
      parts.cytCOrb = cytC;
      break;
    }

    case 'etc_complex_iv': {
      // Cristae bilayer + Cytochrome c Oxidase barrel with Cu/Heme center + O2 red dumbbell splitting into V-shaped H2O water molecules!
      const memMat = new THREE.MeshStandardMaterial({
        color: 0xb45309,
        emissive: 0x78350f,
        emissiveIntensity: 0.2,
        roughness: 0.48,
        transparent: true,
        opacity: 0.74,
      });
      const bilayer = createBilayerPatch(1.8, 0.34, memMat, lipidHeadMat, 18);
      bilayer.position.y = -0.25;
      coreGroup.add(bilayer);

      const barrelMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x14b8a6,
          emissive: 0x0f766e,
          emissiveIntensity: 0.38,
          roughness: 0.32,
          metalness: 0.28,
        })
      );
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const helix = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.12, 4, 7), barrelMat);
        helix.position.set(Math.cos(a) * 0.74, 0, Math.sin(a) * 0.74);
        coreGroup.add(helix);
      }
      const hemeCore = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.13, 8, 16),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xb45309,
            emissiveIntensity: 0.72,
            roughness: 0.24,
          })
        )
      );
      hemeCore.rotation.x = Math.PI / 2;
      hemeCore.position.y = 0.72;

      // Diatomic O2 red dumbbell docking into the Cu/Heme catalytic pocket
      const o2Group = new THREE.Group();
      const o2Mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf87171,
          emissive: 0xdc2626,
          emissiveIntensity: 0.85,
          roughness: 0.22,
        })
      );
      const oA = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), o2Mat);
      oA.position.x = -0.22;
      const oB = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), o2Mat);
      oB.position.x = 0.22;
      const oBond = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.36, 6), o2Mat);
      oBond.rotation.z = Math.PI / 2;
      o2Group.add(oA, oB, oBond);
      o2Group.position.set(0, 1.85, 0);

      // Recognizable V-shaped H2O water molecules (red O + 2 white H) released!
      const hWhiteMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.55,
        roughness: 0.2,
      });
      parts.waterDrops = [];
      for (let i = 0; i < 3; i++) {
        const drop = createWaterMolecule(o2Mat, hWhiteMat);
        drop.scale.setScalar(0.001);
        coreGroup.add(drop);
        parts.waterDrops.push(drop);
      }

      coreGroup.add(hemeCore, o2Group);
      parts.o2Pair = o2Group;
      break;
    }

    case 'ant_transporter': {
      // Inner mitochondrial membrane bilayer + sculpted hourglass ANT antiporter exchanging 3-bead golden ATP (up) for 2-bead blue ADP (down)!
      const memMat = new THREE.MeshStandardMaterial({
        color: 0xb45309,
        emissive: 0x78350f,
        emissiveIntensity: 0.22,
        roughness: 0.48,
        transparent: true,
        opacity: 0.74,
      });
      const bilayer = createBilayerPatch(1.75, 0.34, memMat, lipidHeadMat, 18);
      coreGroup.add(bilayer);

      const rocker = new THREE.Group();
      const bodyMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0x92400e,
          emissiveIntensity: 0.4,
          roughness: 0.3,
          metalness: 0.3,
        })
      );
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const stave = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 1.32, 4, 7), bodyMat);
        stave.position.set(Math.cos(a) * 0.64, 0, Math.sin(a) * 0.64);
        stave.rotation.z = Math.cos(a) * 0.22;
        stave.rotation.x = -Math.sin(a) * 0.22;
        rocker.add(stave);
      }
      const waist = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.13, 8, 16), bodyMat);
      waist.rotation.x = Math.PI / 2;
      rocker.add(waist);
      coreGroup.add(rocker);
      parts.antRocker = rocker;

      const atpMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xeab308,
          emissiveIntensity: 0.9,
          roughness: 0.18,
        })
      );
      const adpMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.72,
          roughness: 0.24,
        })
      );
      const atpOrb = createAdenosinePhosphate(adpMat, atpMat, 3);
      atpOrb.position.set(0, -1.1, 0);
      const adpOrb = createAdenosinePhosphate(adpMat, adpMat, 2);
      adpOrb.position.set(0.72, 1.15, 0);

      coreGroup.add(atpOrb, adpOrb);
      parts.antAtpOrb = atpOrb;
      parts.antAdpOrb = adpOrb;
      break;
    }

    // ================= EXPANSION 2: TAKE OUT THE GARBAGE =================
    case 'ubiquitin_ligase': {
      // C-shaped Cullin-RING E3 scaffold holding E2 conjugating enzyme + misfolded crimson protein + linked golden K48 poly-ubiquitin chain!
      const e3Mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf97316,
          emissive: 0x9a3412,
          emissiveIntensity: 0.38,
          roughness: 0.36,
          metalness: 0.2,
        })
      );
      const e3Group = new THREE.Group();
      const scaffold = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.2, 8, 18, Math.PI * 1.25), e3Mat);
      scaffold.rotation.z = -0.35;
      // E2 enzyme lobe mounted at the right tip of the C-arch
      const e2Lobe = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xfdba74, emissive: 0xc2410c, emissiveIntensity: 0.42 })
      );
      e2Lobe.position.set(1.12, -0.38, 0);
      e3Group.add(scaffold, e2Lobe);

      const substrate = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.46, 0.13, 30, 6, 2, 3),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xe11d48,
            emissive: 0x881337,
            emissiveIntensity: 0.45,
            roughness: 0.55,
          })
        )
      );
      substrate.position.set(-0.28, -0.25, 0);

      const ubMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xd97706,
          emissiveIntensity: 0.88,
          roughness: 0.2,
          metalness: 0.28,
        })
      );
      parts.ubBeads = [];
      for (let i = 0; i < 5; i++) {
        const ubUnit = new THREE.Group();
        const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.2, 9, 7), ubMat);
        const linkBond = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.24, 5), ubMat);
        linkBond.position.y = -0.18;
        ubUnit.add(sphere, linkBond);
        ubUnit.position.set(-0.18 + Math.sin(i * 0.65) * 0.16, 0.34 + i * 0.36, Math.cos(i * 0.65) * 0.14);
        ubUnit.scale.setScalar(0.001);
        coreGroup.add(ubUnit);
        parts.ubBeads.push(ubUnit);
      }

      coreGroup.add(e3Group, substrate);
      parts.e3Arm = e3Group;
      break;
    }

    case 'proteasome_barrel': {
      // Iconic 4-stacked 7-subunit 20S catalytic barrel (α-β-β-α) + 19S ATPase lid pulling red thread down -> ejecting 3-bead green peptide chains!
      const ringCols = [0x9a3412, 0xea580c, 0xf97316, 0x9a3412];
      ringCols.forEach((col, rIdx) => {
        const rMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: col,
            emissive: col,
            emissiveIntensity: 0.24,
            roughness: 0.36,
            metalness: 0.2,
          })
        );
        const y = (rIdx - 1.5) * 0.44;
        for (let s = 0; s < 7; s++) {
          const a = (s / 7) * Math.PI * 2 + (rIdx % 2) * 0.22;
          const sub = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), rMat);
          sub.scale.set(1.0, 0.82, 1.0);
          sub.position.set(Math.cos(a) * 0.82, y, Math.sin(a) * 0.82);
          coreGroup.add(sub);
        }
      });

      const capGroup = new THREE.Group();
      capGroup.position.y = 1.18;
      const capMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xb45309,
          emissiveIntensity: 0.45,
          roughness: 0.3,
          metalness: 0.28,
        })
      );
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const claw = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.32, 4, 7), capMat);
        claw.position.set(Math.cos(a) * 0.68, 0, Math.sin(a) * 0.68);
        claw.rotation.z = Math.cos(a) * 0.42;
        capGroup.add(claw);
      }
      coreGroup.add(capGroup);
      parts.protCap = capGroup;

      // Unfolding red substrate entering the 19S cap
      const subMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf43f5e,
          emissive: 0x9f1239,
          emissiveIntensity: 0.55,
          roughness: 0.48,
        })
      );
      const sub = createBeadedChain(
        [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0.28, 0.38, 0.16),
          new THREE.Vector3(-0.24, 0.72, -0.14),
          new THREE.Vector3(0.14, 1.05, 0.1),
        ],
        0.15,
        subMat,
        subMat,
        6
      );
      sub.position.y = 1.48;
      coreGroup.add(sub);
      parts.protSubstrate = sub;

      // Recycled 3-bead green tri-peptide fragments exiting out the bottom
      const pepMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x059669,
          emissiveIntensity: 0.82,
          roughness: 0.22,
        })
      );
      parts.protPeptides = [];
      for (let i = 0; i < 5; i++) {
        const tri = new THREE.Group();
        for (let b = -1; b <= 1; b++) {
          const bead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 5), pepMat);
          bead.position.set(b * 0.16, Math.abs(b) * 0.05, 0);
          tri.add(bead);
        }
        tri.scale.setScalar(0.001);
        coreGroup.add(tri);
        parts.protPeptides.push(tri);
      }
      break;
    }

    case 'damaged_mito_sensor': {
      // Recognizable cutaway mitochondrion (outer shell + wavy folded inner cristae!) + ROS flashes + docking PINK1/Parkin flag beacons!
      const shell = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.74, 1.48, 8, 14),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x9f1239,
            emissive: 0x881337,
            emissiveIntensity: 0.42,
            roughness: 0.55,
            transparent: true,
            opacity: 0.68,
          })
        )
      );
      shell.rotation.z = Math.PI / 2.2;
      coreGroup.add(shell);

      // Visible inner wavy mitochondrial cristae ribbon inside the damaged shell
      const cristaPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16;
        cristaPts.push(new THREE.Vector3((u - 0.5) * 1.9, Math.sin(u * Math.PI * 5) * 0.36, 0));
      }
      const cristaeMesh = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cristaPts), 26, 0.11, 6, false),
        new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0x9a3412, emissiveIntensity: 0.42 })
      );
      cristaeMesh.rotation.z = 0.12;
      coreGroup.add(cristaeMesh);

      const sparkMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfb7185,
          emissive: 0xe11d48,
          emissiveIntensity: 0.92,
          roughness: 0.2,
        })
      );
      parts.rosSparks = [];
      for (let i = 0; i < 4; i++) {
        const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), sparkMat);
        coreGroup.add(sp);
        parts.rosSparks.push(sp);
      }

      // PINK1/Parkin flag beacons (stalk + bright cyan diamond flag)
      const pinkMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.88,
          roughness: 0.2,
        })
      );
      parts.pinkBeacons = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const flag = new THREE.Group();
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.34, 5), pinkMat);
        const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), pinkMat);
        head.position.y = 0.2;
        flag.add(pin, head);
        flag.position.set(Math.cos(a) * 1.85, Math.sin(a) * 1.35, Math.sin(a * 2) * 0.55);
        flag.scale.setScalar(0.32);
        coreGroup.add(flag);
        parts.pinkBeacons.push(flag);
      }
      break;
    }

    case 'autophagosome_cup': {
      // Double-membrane crescent phagophore (outer + inner membrane cups!) enclosing damaged mitochondrion + blooming LC3-II docking pins!
      const outerMemMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf472b6,
          emissive: 0xbe185d,
          emissiveIntensity: 0.34,
          roughness: 0.28,
          transparent: true,
          opacity: 0.58,
          side: THREE.DoubleSide,
        })
      );
      const innerMemMat = new THREE.MeshStandardMaterial({
        color: 0xfbcfe8,
        emissive: 0x9d174d,
        emissiveIntensity: 0.26,
        roughness: 0.32,
        transparent: true,
        opacity: 0.44,
        side: THREE.DoubleSide,
      });

      const buildDoubleCup = (phiStart: number, xPos: number, yRot: number) => {
        const g = new THREE.Group();
        g.position.x = xPos;
        g.rotation.y = yRot;
        g.add(
          new THREE.Mesh(new THREE.SphereGeometry(1.36, 16, 12, phiStart, Math.PI, 0, Math.PI), outerMemMat),
          new THREE.Mesh(new THREE.SphereGeometry(1.18, 14, 10, phiStart, Math.PI, 0, Math.PI), innerMemMat)
        );
        return g;
      };
      const leftCup = buildDoubleCup(0, -0.62, -0.35);
      const rightCup = buildDoubleCup(Math.PI, 0.62, 0.35);

      const cargo = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.44, 0.72, 6, 10),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x9f1239,
            emissive: 0x881337,
            emissiveIntensity: 0.4,
            roughness: 0.56,
          })
        )
      );
      cargo.rotation.z = 0.62;

      const lc3Mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x5eead4,
          emissive: 0x14b8a6,
          emissiveIntensity: 0.88,
          roughness: 0.2,
        })
      );
      parts.lc3Markers = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), lc3Mat);
        m.position.set(Math.cos(a) * 1.48, Math.sin(a) * 0.62, Math.sin(a) * 1.2);
        m.scale.setScalar(0.001);
        coreGroup.add(m);
        parts.lc3Markers.push(m);
      }

      coreGroup.add(cargo, leftCup, rightCup);
      parts.phagophoreLeft = leftCup;
      parts.phagophoreRight = rightCup;
      break;
    }

    case 'vatpase_pump': {
      // Translucent lysosome filled with enzyme granules + rotary V0/V1 proton pump with stator arm pumping H+ inward!
      const lysoCore = new THREE.Mesh(
        new THREE.SphereGeometry(1.06, 18, 14),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x6366f1,
            emissive: 0x4338ca,
            emissiveIntensity: 0.35,
            roughness: 0.28,
            transparent: true,
            opacity: 0.62,
          })
        )
      );
      lysoCore.position.y = -0.35;

      // Visible internal hydrolytic enzyme granules inside the lysosome lumen
      const enzGranuleMat = new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xd97706,
        emissiveIntensity: 0.58,
      });
      for (let gIdx = 0; gIdx < 6; gIdx++) {
        const a = (gIdx / 6) * Math.PI * 2;
        const gran = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), enzGranuleMat);
        gran.position.set(Math.cos(a) * 0.48, -0.35 + ((gIdx % 3) - 1) * 0.26, Math.sin(a) * 0.48);
        coreGroup.add(gran);
      }

      const crown = new THREE.Group();
      crown.position.y = 0.98;
      const crownMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xc084fc,
          emissive: 0x7e22ce,
          emissiveIntensity: 0.52,
          roughness: 0.28,
          metalness: 0.28,
        })
      );
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.72, 8), crownMat);
      stalk.position.y = -0.22;
      crown.add(stalk);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const subunit = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.28, 4, 7), crownMat);
        subunit.position.set(Math.cos(a) * 0.52, 0.18, Math.sin(a) * 0.52);
        crown.add(subunit);
      }
      // Static membrane collar ring at the V0 base
      const v0Collar = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.09, 6, 14), crownMat);
      v0Collar.rotation.x = Math.PI / 2;
      v0Collar.position.y = 0.66;
      coreGroup.add(v0Collar);

      const hMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf43f5e,
          emissive: 0xe11d48,
          emissiveIntensity: 0.92,
          roughness: 0.18,
        })
      );
      parts.vatpProtons = [];
      for (let i = 0; i < 4; i++) {
        const hOrb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), hMat);
        hOrb.scale.setScalar(0.001);
        coreGroup.add(hOrb);
        parts.vatpProtons.push(hOrb);
      }

      coreGroup.add(lysoCore, crown);
      parts.vatpCrown = crown;
      parts.lysoCore = lysoCore;
      break;
    }

    case 'autolysosome_fusion': {
      // Twin vesicles (autophagosome carrying cargo + enzyme-filled acidic lysosome) pulled together by SNARE zipper coils -> releasing multi-colored nutrient clusters!
      const autoGroup = new THREE.Group();
      autoGroup.position.set(-1.18, 0, 0);
      const autoVes = new THREE.Mesh(
        new THREE.SphereGeometry(0.92, 16, 12),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xf472b6,
            emissive: 0xbe185d,
            emissiveIntensity: 0.42,
            roughness: 0.28,
            transparent: true,
            opacity: 0.6,
          })
        )
      );
      const innerCargo = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.28, 0.42, 4, 8),
        new THREE.MeshStandardMaterial({ color: 0x9f1239, emissive: 0x881337, emissiveIntensity: 0.4 })
      );
      innerCargo.rotation.z = 0.5;
      autoGroup.add(autoVes, innerCargo);

      const lysoGroup = new THREE.Group();
      lysoGroup.position.set(1.18, 0, 0);
      const lysoVes = new THREE.Mesh(
        new THREE.SphereGeometry(0.92, 16, 12),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xe11d48,
            emissive: 0x9f1239,
            emissiveIntensity: 0.52,
            roughness: 0.28,
            transparent: true,
            opacity: 0.64,
          })
        )
      );
      const enzMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.72 });
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2;
        const g = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), enzMat);
        g.position.set(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0);
        lysoGroup.add(g);
      }
      lysoGroup.add(lysoVes);

      // Twin SNARE zipper helices bridging the two membranes
      const snareMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.65,
      });
      parts.snareCoils = [];
      for (const yOff of [-0.36, 0.36]) {
        const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), snareMat);
        coil.rotation.z = Math.PI / 2;
        coil.position.set(0, yOff, 0.45);
        coreGroup.add(coil);
        parts.snareCoils.push(coil);
      }

      // Recycled nutrient clusters (emerald + cyan paired building blocks)
      const nutMatA = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x059669,
          emissiveIntensity: 0.85,
          roughness: 0.2,
        })
      );
      const nutMatB = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.75,
      });
      parts.recycledNutrients = [];
      for (let i = 0; i < 6; i++) {
        const cluster = new THREE.Group();
        const a = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), nutMatA);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), nutMatB);
        b.position.set(0.14, 0.1, 0);
        cluster.add(a, b);
        cluster.scale.setScalar(0.001);
        coreGroup.add(cluster);
        parts.recycledNutrients.push(cluster);
      }

      coreGroup.add(autoGroup, lysoGroup);
      parts.fusionAuto = autoGroup;
      parts.fusionLyso = lysoGroup;
      break;
    }

    case 'glut_transporter':
    case 'nutrient_importer': {
      // 12-helix transmembrane barrel embedded in a lipid-raft bilayer disc funneling hexagonal 6-carbon glucose rings (or nutrient beads)!
      const isGlut = entity.visualKind === 'glut_transporter';
      const channelHex = isGlut ? 0x34d399 : 0x38bdf8;
      const raftMat = new THREE.MeshStandardMaterial({
        color: 0xd99b2e,
        emissive: 0x784908,
        emissiveIntensity: 0.3,
        roughness: 0.34,
        metalness: 0.28,
      });
      const raftPatch = createBilayerPatch(1.62, 0.3, raftMat, lipidHeadMat, 18);
      raftPatch.position.y = -0.35;
      coreGroup.add(raftPatch);

      const channelMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: channelHex,
          emissive: channelHex,
          emissiveIntensity: 0.36,
          roughness: 0.34,
          metalness: 0.24,
        })
      );

      // 8 sculpted transmembrane alpha-helix staves forming the central pore
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const helix = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.05, 5, 8), channelMat);
        helix.position.set(Math.cos(a) * 0.64, 0.12, Math.sin(a) * 0.64);
        coreGroup.add(helix);
      }

      const gateRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.7, 0.1, 8, 20),
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xb45309,
          emissiveIntensity: 0.55,
          roughness: 0.25,
          metalness: 0.45,
        })
      );
      gateRing.rotation.x = Math.PI / 2;
      gateRing.position.y = 0.68;
      coreGroup.add(gateRing);
      parts.supplyChannelRing = gateRing;

      // Incoming hexagonal 6-carbon glucose rings or nutrient clusters sliding smoothly through the pore
      const cargoOrbs: THREE.Object3D[] = [];
      const orbMat = new THREE.MeshStandardMaterial({
        color: isGlut ? 0xfbbf24 : 0x67e8f9,
        emissive: isGlut ? 0xd97706 : 0x0e7490,
        emissiveIntensity: 0.68,
        roughness: 0.22,
        metalness: 0.28,
      });
      for (let i = 0; i < 3; i++) {
        const item = isGlut
          ? createHexoseGlucose(orbMat, lipidHeadMat)
          : createAdenosinePhosphate(channelMat, orbMat, 2);
        item.position.set(0, 1.15 - i * 0.65, 0);
        coreGroup.add(item);
        cargoOrbs.push(item);
      }
      parts.supplyCargoOrbs = cargoOrbs;
      break;
    }

    case 'glucose_shuttle': {
      // Glycolytic cleavage ring splitting a 6-carbon hexagonal glucose ring into 3-carbon pyruvate molecules!
      const enzymeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0c4a6e,
          emissiveIntensity: 0.4,
          roughness: 0.36,
          metalness: 0.22,
        })
      );
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.18, 10, 24), enzymeMat);
      coreGroup.add(ring);
      parts.supplyChannelRing = ring;

      // Central 6-carbon hexose glucose ring inside the enzyme
      const hexose = createHexoseGlucose(
        new THREE.MeshStandardMaterial({ color: 0x6ee7b7, emissive: 0x059669, emissiveIntensity: 0.6 }),
        lipidHeadMat
      );
      hexose.scale.setScalar(1.25);
      coreGroup.add(hexose);

      // Orbiting cleaved 3-carbon pyruvate fuel molecules
      const pyruvMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.72,
        roughness: 0.24,
        metalness: 0.4,
      });
      const oxyMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, emissive: 0xe11d48, emissiveIntensity: 0.5 });
      const cargoOrbs: THREE.Object3D[] = [];
      for (let i = 0; i < 4; i++) {
        const pyr = createPyruvateTriad(pyruvMat, oxyMat);
        const a = (i / 4) * Math.PI * 2;
        pyr.position.set(Math.cos(a) * 0.65, Math.sin(a) * 0.65, 0);
        coreGroup.add(pyr);
        cargoOrbs.push(pyr);
      }
      parts.supplyCargoOrbs = cargoOrbs;
      break;
    }

    case 'respiration_hub': {
      // Cristae bilayer fold + calm rotating F0/F1 ATP Synthase with stator arm releasing 3-bead golden ATP!
      const cristaeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe68a38,
          emissive: 0x7c2d12,
          emissiveIntensity: 0.34,
          roughness: 0.45,
          metalness: 0.18,
        })
      );
      const baseFold = createBilayerPatch(1.5, 0.32, cristaeMat, lipidHeadMat, 16);
      baseFold.position.y = -0.52;
      coreGroup.add(baseFold);

      const turbine = new THREE.Group();
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.2, 1.05, 10),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.45 })
      );
      shaft.position.y = 0.05;
      turbine.add(shaft);

      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.72,
        roughness: 0.22,
        metalness: 0.55,
      });
      const baseBlue = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const lobe = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.34, 4, 8), goldMat);
        lobe.position.set(Math.cos(a) * 0.46, 0.58, Math.sin(a) * 0.46);
        turbine.add(lobe);
      }
      coreGroup.add(turbine);
      parts.supplyTurbine = turbine;

      const atpOrbs: THREE.Object3D[] = [];
      for (let i = 0; i < 3; i++) {
        const atp = createAdenosinePhosphate(baseBlue, goldMat, 3);
        coreGroup.add(atp);
        atpOrbs.push(atp);
      }
      parts.supplyCargoOrbs = atpOrbs;
      break;
    }
  }

  // Simplified invisible hit proxy for smooth center-crosshair raycasting
  const hitProxy = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 10, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.userData = {
    kind: 'molecule',
    entityId: entity.id,
  };
  group.add(hitProxy);

  const initialProg = entity.completed ? 1 : 0;

  return {
    entityId: entity.id,
    visualKind: entity.visualKind,
    group,
    hitProxy,
    haloRing,
    coreGroup,
    parts,
    animProgress: initialProg,
    targetProgress: initialProg,
    actionPulse: 0,
    errorShake: 0,
    flashMaterials,
  };
}

/**
 * Per-frame zero-GC articulated biological animation for every station in the labyrinth.
 * Calibrated to a calm, observable documentary pace so players can clearly watch each
 * molecular mechanism unfold.
 */
export function animateMoleculeComplex(
  handle: MoleculeMeshHandle,
  dt: number,
  elapsed: number,
  motionScale: number,
  idx: number
): void {
  // Calmly damp biological completion transition (0 -> 1 over ~2.2s so you see the full transformation!)
  handle.animProgress = THREE.MathUtils.damp(
    handle.animProgress,
    handle.targetProgress,
    MOLECULE_TRANSITION_DAMP,
    dt
  );
  handle.actionPulse = Math.max(0, handle.actionPulse - dt * 0.85);
  handle.errorShake = Math.max(0, handle.errorShake - dt * 2.2);

  const p = handle.animProgress;
  const pulse = handle.actionPulse;
  const shake = handle.errorShake;
  const t = elapsed * motionScale;

  // Emissive flash feedback on action / error
  for (let i = 0; i < handle.flashMaterials.length; i++) {
    const fm = handle.flashMaterials[i];
    if (shake > 0.02) {
      fm.mat.emissive.setHex(0xef4444);
      fm.mat.emissiveIntensity = fm.baseIntensity + shake * 1.2;
    } else if (pulse > 0.02) {
      fm.mat.emissive.setHex(fm.baseHex);
      fm.mat.emissiveIntensity = fm.baseIntensity + pulse * 1.25;
    } else {
      fm.mat.emissive.setHex(fm.baseHex);
      fm.mat.emissiveIntensity = fm.baseIntensity + p * 0.24;
    }
  }

  // Calm cytosolic buoyancy & gentle museum-pedestal presentation
  const shakeOffsetX = shake > 0.01 ? Math.sin(elapsed * 44 + idx) * shake * 0.28 : 0;
  const bounceScale = 1 + Math.sin(pulse * Math.PI) * 0.12;

  handle.coreGroup.position.set(
    shakeOffsetX,
    Math.sin(t * MOLECULE_BOB_FREQ + idx) * 0.08 + pulse * 0.1,
    0
  );
  handle.coreGroup.rotation.y +=
    dt * (MOLECULE_IDLE_ROTATION_SPEED + (idx % 3) * 0.02 + pulse * 0.65) * motionScale;
  handle.haloRing.rotation.z = t * (0.28 + p * 0.18);
  handle.haloRing.scale.setScalar(1 + Math.sin(pulse * Math.PI) * 0.16);

  if (handle.visualKind !== 'misfolded_protein') {
    handle.coreGroup.scale.setScalar((1 + p * 0.06) * bounceScale);
  }

  const parts = handle.parts;

  switch (handle.visualKind) {
    case 'chromatin_gene': {
      // Histone octamers relax apart slowly, DNA unspools open, golden acetyl flags bloom on tails
      if (parts.histones) {
        for (let i = 0; i < parts.histones.length; i++) {
          const h = i - 1;
          parts.histones[i].position.set(h * (0.62 + p * 0.52), h * (0.48 + p * 0.24), 0);
          parts.histones[i].rotation.y = t * (0.14 + p * 0.28);
        }
      }
      if (parts.acetylTags) {
        for (let i = 0; i < parts.acetylTags.length; i++) {
          const s = Math.max(0.001, p * (1 + Math.sin(t * 1.8 + i) * 0.08));
          parts.acetylTags[i].scale.setScalar(s);
          parts.acetylTags[i].rotation.y = t * 0.9;
        }
      }
      if (parts.dnaStrands) {
        const s = 0.84 + p * 0.34;
        parts.dnaStrands.scale.set(s, 0.82 + p * 0.32, s);
      }
      break;
    }

    case 'rna_polymerase': {
      // General TFs glide inward calmly; crab-claw clamp closes; beaded nascent pre-mRNA emerges gently
      if (parts.polClamp) {
        parts.polClamp.position.y = THREE.MathUtils.lerp(0.65, 0.28, p);
        parts.polClamp.rotation.x = THREE.MathUtils.lerp(-0.58, 0.06 + Math.sin(t * 1.4) * 0.04 * p, p);
      }
      if (parts.tfSubunits && parts.tfSubunits.length >= 3) {
        parts.tfSubunits[0].position.set(
          THREE.MathUtils.lerp(-1.95, -0.98, p),
          THREE.MathUtils.lerp(-0.55, -0.22, p),
          THREE.MathUtils.lerp(0.65, 0.34, p)
        );
        parts.tfSubunits[1].position.set(
          THREE.MathUtils.lerp(1.95, 0.98, p),
          THREE.MathUtils.lerp(0.55, 0.22, p),
          THREE.MathUtils.lerp(-0.55, -0.26, p)
        );
        parts.tfSubunits[2].position.set(
          0,
          THREE.MathUtils.lerp(-1.35, -0.72, p),
          THREE.MathUtils.lerp(1.05, 0.52, p)
        );
      }
      if (parts.nascentRna) {
        const s = Math.max(0.001, p);
        parts.nascentRna.scale.set(s, s, s);
        parts.nascentRna.rotation.z = Math.sin(t * 1.4) * 0.09 * p;
      }
      break;
    }

    case 'pre_mrna': {
      // Spliceosome ring gently cinches & releases crimson intron lariats; 5' cap locks on; Poly-A beads grow sequentially
      if (parts.spliceRing) {
        parts.spliceRing.rotation.z = t * (0.45 + p * 0.75);
        parts.spliceRing.scale.setScalar(THREE.MathUtils.lerp(1.05, 0.72, p));
        parts.spliceRing.position.y = 0.55 + p * 0.45;
      }
      if (parts.introns && parts.introns.length >= 2) {
        const inv = Math.max(0.001, 1 - p);
        parts.introns[0].position.set(-0.55 - p * 0.75, 0.62 + p * 1.3, 0.16);
        parts.introns[0].rotation.x = p * 2.2;
        parts.introns[0].scale.setScalar(inv);
        parts.introns[1].position.set(0.58 + p * 0.75, -0.52 - p * 1.05, -0.14);
        parts.introns[1].rotation.y = p * 2.2;
        parts.introns[1].scale.setScalar(inv);
      }
      if (parts.capMesh) {
        parts.capMesh.position.set(
          THREE.MathUtils.lerp(-2.2, -1.56, p),
          THREE.MathUtils.lerp(0.75, 0.02, p),
          THREE.MathUtils.lerp(0.55, 0.28, p)
        );
        parts.capMesh.scale.setScalar(THREE.MathUtils.lerp(0.42, 1.0, p));
      }
      if (parts.polyABeads) {
        for (let i = 0; i < parts.polyABeads.length; i++) {
          const threshold = i * 0.13;
          const beadProg = Math.max(0.001, Math.min(1, (p - threshold) / 0.34));
          parts.polyABeads[i].scale.setScalar(beadProg);
        }
      }
      break;
    }

    case 'nuclear_pore': {
      // 8 octagonal spokes dilate smoothly; capped mRNA ribbon glides calmly through the pore channel
      if (parts.npcSpokes) {
        const radius = THREE.MathUtils.lerp(1.42, 1.84, p);
        for (let i = 0; i < parts.npcSpokes.length; i++) {
          const a = (i / 8) * Math.PI * 2 + t * 0.08 * p;
          parts.npcSpokes[i].position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
          parts.npcSpokes[i].rotation.z = a + Math.PI / 2;
        }
      }
      if (parts.npcInner) {
        parts.npcInner.scale.setScalar(THREE.MathUtils.lerp(0.84, 1.26, p));
        parts.npcInner.rotation.z = -t * (0.1 + p * 0.35);
      }
      if (parts.npcCargo) {
        if (p > 0.05) {
          const cycle = (t * 0.42) % 1;
          parts.npcCargo.position.set(0, 0, THREE.MathUtils.lerp(-1.85, 1.95, cycle));
          parts.npcCargo.scale.setScalar(p * Math.sin(cycle * Math.PI) * 1.05 + 0.001);
          parts.npcCargo.rotation.z = t * 0.7;
        } else {
          parts.npcCargo.scale.setScalar(0.001);
        }
      }
      break;
    }

    case 'ribosome_complex': {
      // 60S + 40S clamp calmly onto mRNA; L-shaped tRNAs gently rock in P/A sites; beaded peptide grows out the top tunnel
      const ratchet = p > 0.4 ? Math.sin(t * 2.1) * 0.05 : 0;
      if (parts.riboLarge) {
        parts.riboLarge.position.y = THREE.MathUtils.lerp(1.25, 0.48, p) + ratchet;
      }
      if (parts.riboSmall) {
        parts.riboSmall.position.y = THREE.MathUtils.lerp(-1.08, -0.46, p) - ratchet;
      }
      if (parts.trnaArms && parts.trnaArms.length >= 2) {
        parts.trnaArms[0].rotation.z = Math.sin(t * 1.8) * (0.08 + p * 0.14);
        parts.trnaArms[1].rotation.z = -Math.sin(t * 1.8) * (0.08 + p * 0.14);
      }
      if (parts.nascentPeptide) {
        const s = Math.max(0.001, p);
        parts.nascentPeptide.scale.set(s, s, s);
        parts.nascentPeptide.rotation.y = t * 0.55 * p;
      }
      break;
    }

    case 'srp_particle': {
      // SRP calmly swings over & clasps the hydrophobic yellow signal peptide
      if (parts.srpBody) {
        parts.srpBody.position.set(
          THREE.MathUtils.lerp(0.95, 0, p),
          THREE.MathUtils.lerp(0.75, 0, p),
          0
        );
        parts.srpBody.rotation.z = THREE.MathUtils.lerp(-0.42, 0, p);
      }
      if (parts.signalPeptide) {
        parts.signalPeptide.rotation.y = Math.sin(t * 1.2) * 0.15;
      }
      break;
    }

    case 'sec61_translocon': {
      // 10-helix pore gently widens and threads the beaded nascent protein down across the bilayer
      if (parts.secPore) {
        const w = THREE.MathUtils.lerp(0.88, 1.2, p);
        parts.secPore.scale.set(w, 1, w);
      }
      if (parts.secRing) {
        parts.secRing.scale.setScalar(THREE.MathUtils.lerp(0.88, 1.2, p));
      }
      if (parts.secThread) {
        parts.secThread.scale.set(1, Math.max(0.001, p), 1);
        parts.secThread.position.y = p > 0.4 ? Math.sin(t * 1.35) * 0.1 : 0;
      }
      break;
    }

    case 'er_chaperone': {
      // Chaperone ribs hug inward & dome lid lowers calmly as interior protein folds compactly
      if (parts.chapRibs) {
        const hug = p > 0.4 ? Math.sin(t * 1.6) * 0.06 : 0;
        const r = THREE.MathUtils.lerp(1.24, 0.92, p) + hug;
        for (let i = 0; i < parts.chapRibs.length; i++) {
          const a = (i / 7) * Math.PI * 2;
          parts.chapRibs[i].position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
          parts.chapRibs[i].rotation.z = Math.cos(a) * THREE.MathUtils.lerp(0.36, 0.08, p);
        }
      }
      if (parts.chapLid) {
        parts.chapLid.position.y = THREE.MathUtils.lerp(1.48, 0.72, p);
      }
      if (parts.chapProtein) {
        parts.chapProtein.scale.set(
          THREE.MathUtils.lerp(1.32, 0.96, p),
          THREE.MathUtils.lerp(0.72, 1.02, p),
          THREE.MathUtils.lerp(1.22, 0.96, p)
        );
        parts.chapProtein.rotation.y = t * (0.22 + p * 0.55);
      }
      break;
    }

    case 'golgi_stack': {
      // Calm cis-to-trans wave pulse, gently budding edge vesicles, and blooming Y-shaped glycan trees
      if (parts.golgiDiscs) {
        for (let i = 0; i < parts.golgiDiscs.length; i++) {
          const wave = Math.sin(t * 1.8 - i * 0.85) * 0.06 * (0.4 + p * 0.6);
          parts.golgiDiscs[i].scale.setScalar(1 + wave);
        }
      }
      if (parts.golgiBuds) {
        for (let i = 0; i < parts.golgiBuds.length; i++) {
          const bScale = 0.85 + Math.sin(t * 1.5 + i * 1.2) * 0.18;
          parts.golgiBuds[i].scale.setScalar(bScale);
        }
      }
      if (parts.glycanTrees) {
        for (let i = 0; i < parts.glycanTrees.length; i++) {
          const s = Math.max(0.001, Math.min(1, (p - i * 0.14) / 0.4));
          parts.glycanTrees[i].scale.setScalar(s);
          parts.glycanTrees[i].rotation.y = t * 0.65 + i;
        }
      }
      break;
    }

    case 'secretory_vesicle': {
      // Calm, unmistakable hand-over-hand kinesin walking strides along the microtubule track!
      if (parts.kinesinLegs && parts.kinesinLegs.length >= 2) {
        const stride = (0.22 + p * 0.42);
        parts.kinesinLegs[0].rotation.z = Math.sin(t * 2.2) * stride;
        parts.kinesinLegs[1].rotation.z = -Math.sin(t * 2.2) * stride;
      }
      if (parts.vesicleCargo) {
        parts.vesicleCargo.rotation.y = t * (0.35 + p * 0.65);
      }
      break;
    }

    case 'membrane_receptor': {
      // Hormone ligand descends calmly into cleft, receptor monomers dimerize, intracellular phosphates bloom!
      if (parts.receptorLeft && parts.receptorRight) {
        const xOff = THREE.MathUtils.lerp(1.02, 0.44, p);
        parts.receptorLeft.position.x = -xOff;
        parts.receptorRight.position.x = xOff;
        parts.receptorLeft.rotation.z = THREE.MathUtils.lerp(0.12, -0.04, p);
        parts.receptorRight.rotation.z = THREE.MathUtils.lerp(-0.12, 0.04, p);
      }
      if (parts.ligand) {
        parts.ligand.position.y = THREE.MathUtils.lerp(2.35, 1.38, p) + Math.sin(t * 1.4) * 0.06 * (1 - p);
        parts.ligand.rotation.y = t * 0.85;
      }
      if (parts.receptorPhosphates) {
        for (let i = 0; i < parts.receptorPhosphates.length; i++) {
          parts.receptorPhosphates[i].scale.setScalar(Math.max(0.001, (p - 0.35) / 0.65));
          parts.receptorPhosphates[i].rotation.y = t * 1.1;
        }
      }
      break;
    }

    case 'kinase_cascade': {
      // Phosphates orbit calmly around each bilobed kinase & luminous relay pulse glides down the cascade
      if (parts.kinaseNodes && parts.phosphates) {
        for (let i = 0; i < parts.kinaseNodes.length; i++) {
          const n = parts.kinaseNodes[i];
          const ph = parts.phosphates[i];
          const phProg = Math.max(0.001, Math.min(1, (p - i * 0.2) / 0.4));
          ph.scale.setScalar(phProg);
          const orbit = t * 1.55 + i * 2.1;
          ph.position.set(
            n.position.x + Math.cos(orbit) * 0.72,
            n.position.y + Math.sin(orbit) * 0.52,
            n.position.z + Math.sin(orbit) * 0.42
          );
        }
      }
      if (parts.relayPulse) {
        if (p > 0.1) {
          const c = (t * 0.52) % 1;
          parts.relayPulse.position.set(
            THREE.MathUtils.lerp(-1.15, 1.15, c),
            THREE.MathUtils.lerp(-0.56, 0.56, c),
            0.22
          );
          parts.relayPulse.scale.setScalar(p * 1.1);
        } else {
          parts.relayPulse.scale.setScalar(0.001);
        }
      }
      break;
    }

    case 'target_promoter': {
      // Winged-helix TF dimer descends smoothly onto the TATA-box & slow transcription waves ripple down the DNA
      if (parts.tfCore) {
        parts.tfCore.position.y = THREE.MathUtils.lerp(1.65, 0.58, p);
        parts.tfCore.rotation.y = t * (0.35 + p * 0.45);
      }
      if (parts.responseWaves) {
        for (let i = 0; i < parts.responseWaves.length; i++) {
          const ring = parts.responseWaves[i];
          if (p > 0.15) {
            const phase = (t * 0.38 + i * 0.5) % 1;
            ring.position.x = (phase - 0.5) * 3.2;
            ring.scale.setScalar(p * (0.65 + phase * 1.05));
            (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.72 * p;
          } else {
            ring.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'atp_node': {
      // F0 c-ring + central gamma-shaft rotates calmly inside static F1 crown, releasing 3-bead golden ATP!
      if (parts.atpRotor) {
        parts.atpRotor.rotation.y += dt * (0.75 + p * 1.65 + pulse * 3.2) * motionScale;
      }
      if (parts.atpProducts) {
        for (let i = 0; i < parts.atpProducts.length; i++) {
          const prod = parts.atpProducts[i];
          if (p > 0.12) {
            const phase = (t * 0.42 + i / parts.atpProducts.length) % 1;
            const a = i * 2.1 + t * 0.45;
            const r = 0.78 + phase * 0.85;
            prod.position.set(Math.cos(a) * r, 0.72 + phase * 1.25, Math.sin(a) * r);
            prod.rotation.y = t * 0.9 + i;
            prod.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.05 + 0.001);
          } else {
            prod.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'misfolded_protein': {
      // Calmly fractures apart and dissolves on Degrade
      if (parts.shards) {
        const inv = Math.max(0.001, 1 - p);
        for (let i = 0; i < parts.shards.length; i++) {
          const sh = parts.shards[i];
          const a = i * 1.6;
          sh.position.x += Math.cos(a) * p * dt * 1.2;
          sh.position.y += (0.4 + i * 0.18) * p * dt * 1.1;
          sh.rotation.x += dt * p * 2.8;
          sh.scale.setScalar(inv);
        }
        handle.coreGroup.visible = p < 0.96;
      }
      break;
    }

    // ================= EXPANSION 1 ANIMATIONS =================
    case 'pyruvate_carrier': {
      if (parts.mpcLeftGate && parts.mpcRightGate) {
        const spread = THREE.MathUtils.lerp(0.48, 0.92, p);
        parts.mpcLeftGate.position.x = -spread;
        parts.mpcRightGate.position.x = spread;
        parts.mpcLeftGate.rotation.z = THREE.MathUtils.lerp(0.18, -0.24, p);
        parts.mpcRightGate.rotation.z = THREE.MathUtils.lerp(-0.18, 0.24, p);
      }
      if (parts.pyruvateCrystals) {
        for (let i = 0; i < parts.pyruvateCrystals.length; i++) {
          const c = parts.pyruvateCrystals[i];
          if (p > 0.08) {
            const phase = (t * 0.45 + i * 0.33) % 1;
            c.position.set(Math.sin(phase * Math.PI * 2) * 0.12, THREE.MathUtils.lerp(1.45, -1.25, phase), 0);
            c.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.1 + 0.001);
            c.rotation.y = t * 1.1 + i;
          } else {
            c.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'tca_hub': {
      if (parts.tcaRing) {
        parts.tcaRing.rotation.z += dt * (0.22 + p * 0.85 + pulse * 1.8) * motionScale;
      }
      if (parts.nadhOrbs) {
        for (let i = 0; i < parts.nadhOrbs.length; i++) {
          const orb = parts.nadhOrbs[i];
          if (p > 0.1) {
            const ang = t * 0.85 + (i / parts.nadhOrbs.length) * Math.PI * 2;
            const r = 1.54 + Math.sin(t * 1.2 + i) * 0.14;
            orb.position.set(Math.cos(ang) * r, Math.sin(ang) * 0.62, Math.sin(ang) * r);
            orb.rotation.y = t * 0.9;
            orb.scale.setScalar(p * 1.0);
          } else {
            orb.scale.setScalar(0.001);
          }
        }
      }
      if (parts.co2Bubbles) {
        for (let i = 0; i < parts.co2Bubbles.length; i++) {
          const b = parts.co2Bubbles[i];
          if (p > 0.15) {
            const phase = (t * 0.42 + i * 0.33) % 1;
            b.position.set(Math.cos(i * 2.1) * 0.55, 0.35 + phase * 1.5, Math.sin(i * 2.1) * 0.55);
            b.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.0 + 0.001);
          } else {
            b.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'etc_complex_i': {
      if (parts.protonSpheres) {
        for (let i = 0; i < parts.protonSpheres.length; i++) {
          const orb = parts.protonSpheres[i];
          if (p > 0.08) {
            const phase = (t * 0.48 + i * 0.25) % 1;
            orb.position.set(-0.2 + i * 0.42, THREE.MathUtils.lerp(-0.95, 1.65, phase), 0.34);
            orb.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.15 + 0.001);
          } else {
            orb.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'etc_complex_iii': {
      if (parts.cytCOrb) {
        const speed = 0.55 + p * 0.95;
        const arc = Math.sin(t * speed);
        parts.cytCOrb.position.set(arc * 1.02, 1.12 + Math.cos(arc * 1.4) * 0.36, 0.24);
        parts.cytCOrb.rotation.y = t * 0.85;
        parts.cytCOrb.scale.setScalar(1 + p * 0.2);
      }
      if (parts.protonSpheres) {
        for (let i = 0; i < parts.protonSpheres.length; i++) {
          const orb = parts.protonSpheres[i];
          if (p > 0.08) {
            const phase = (t * 0.46 + i * 0.33) % 1;
            orb.position.set((i - 1) * 0.55, THREE.MathUtils.lerp(-0.7, 1.6, phase), -0.2);
            orb.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.1 + 0.001);
          } else {
            orb.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'etc_complex_iv': {
      if (parts.o2Pair) {
        parts.o2Pair.position.y = THREE.MathUtils.lerp(1.85, 0.78, p);
        parts.o2Pair.rotation.y = t * (0.45 + p * 0.9);
        parts.o2Pair.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.36, p));
      }
      if (parts.waterDrops) {
        for (let i = 0; i < parts.waterDrops.length; i++) {
          const drop = parts.waterDrops[i];
          if (p > 0.15) {
            const phase = (t * 0.42 + i * 0.33) % 1;
            const a = i * 2.1 + t * 0.35;
            drop.position.set(
              Math.cos(a) * (0.48 + phase * 0.62),
              0.72 + phase * 1.38,
              Math.sin(a) * (0.48 + phase * 0.62)
            );
            drop.rotation.y = t * 0.8 + i;
            drop.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.15 + 0.001);
          } else {
            drop.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'ant_transporter': {
      if (parts.antRocker) {
        parts.antRocker.rotation.z = Math.sin(t * (0.65 + p * 1.35)) * (0.08 + p * 0.18);
      }
      if (parts.antAtpOrb && parts.antAdpOrb) {
        const phase = (t * (0.28 + p * 0.44)) % 1;
        parts.antAtpOrb.position.set(0, THREE.MathUtils.lerp(-1.15, 1.75, p > 0.1 ? phase : 0), 0);
        parts.antAtpOrb.rotation.y = t * 0.8;
        parts.antAtpOrb.scale.setScalar(0.9 + p * 0.25);
        parts.antAdpOrb.position.set(0.72, THREE.MathUtils.lerp(1.25, -1.15, p > 0.1 ? phase : 0), 0);
        parts.antAdpOrb.rotation.y = -t * 0.8;
      }
      break;
    }

    // ================= EXPANSION 2 ANIMATIONS =================
    case 'ubiquitin_ligase': {
      if (parts.e3Arm) {
        parts.e3Arm.rotation.z = THREE.MathUtils.lerp(-0.22, 0.06, p) + Math.sin(t * 1.3) * 0.05 * p;
      }
      if (parts.ubBeads) {
        for (let i = 0; i < parts.ubBeads.length; i++) {
          const threshold = i * 0.14;
          const bProg = Math.max(0.001, Math.min(1, (p - threshold) / 0.34));
          parts.ubBeads[i].scale.setScalar(bProg);
          parts.ubBeads[i].rotation.y = t * 0.9 + i;
        }
      }
      break;
    }

    case 'proteasome_barrel': {
      if (parts.protCap) {
        parts.protCap.rotation.y += dt * (0.48 + p * 2.1 + pulse * 2.8) * motionScale;
      }
      if (parts.protSubstrate) {
        parts.protSubstrate.position.y = THREE.MathUtils.lerp(1.48, 0.15, p);
        parts.protSubstrate.scale.setScalar(Math.max(0.001, 1 - p * 0.88));
        parts.protSubstrate.rotation.y = t * (0.65 + p * 1.8);
      }
      if (parts.protPeptides) {
        for (let i = 0; i < parts.protPeptides.length; i++) {
          const pep = parts.protPeptides[i];
          if (p > 0.15) {
            const phase = (t * 0.44 + i * 0.2) % 1;
            const a = i * 1.25;
            pep.position.set(
              Math.cos(a) * (0.28 + phase * 0.85),
              -0.85 - phase * 0.95,
              Math.sin(a) * (0.28 + phase * 0.85)
            );
            pep.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.15 + 0.001);
            pep.rotation.x = t * 1.4 + i;
          } else {
            pep.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'damaged_mito_sensor': {
      if (parts.rosSparks) {
        const sparkAmp = Math.max(0.15, 1 - p * 0.8);
        for (let i = 0; i < parts.rosSparks.length; i++) {
          const sp = parts.rosSparks[i];
          const a = t * 1.55 + i * 1.57;
          sp.position.set(Math.cos(a) * 1.15, Math.sin(a * 1.3) * 0.82, Math.sin(a) * 0.92);
          sp.scale.setScalar(sparkAmp);
        }
      }
      if (parts.pinkBeacons) {
        for (let i = 0; i < parts.pinkBeacons.length; i++) {
          const a = (i / parts.pinkBeacons.length) * Math.PI * 2;
          const dist = THREE.MathUtils.lerp(1.85, 0.88, p);
          parts.pinkBeacons[i].position.set(
            Math.cos(a) * dist,
            Math.sin(a) * dist * 0.72,
            Math.sin(a * 2) * 0.45
          );
          parts.pinkBeacons[i].scale.setScalar(THREE.MathUtils.lerp(0.32, 1.0, p));
          parts.pinkBeacons[i].rotation.y = t * 0.9 + i;
        }
      }
      break;
    }

    case 'autophagosome_cup': {
      if (parts.phagophoreLeft && parts.phagophoreRight) {
        const sep = THREE.MathUtils.lerp(0.62, 0.0, p);
        parts.phagophoreLeft.position.x = -sep;
        parts.phagophoreRight.position.x = sep;
        parts.phagophoreLeft.rotation.y = THREE.MathUtils.lerp(-0.35, 0, p);
        parts.phagophoreRight.rotation.y = THREE.MathUtils.lerp(0.35, 0, p);
      }
      if (parts.lc3Markers) {
        for (let i = 0; i < parts.lc3Markers.length; i++) {
          const m = parts.lc3Markers[i];
          const s = Math.max(0.001, Math.min(1, (p - i * 0.1) / 0.35));
          m.scale.setScalar(s);
          m.rotation.y = t * 0.9 + i;
        }
      }
      break;
    }

    case 'vatpase_pump': {
      if (parts.vatpCrown) {
        parts.vatpCrown.rotation.y += dt * (0.55 + p * 2.2 + pulse * 3.0) * motionScale;
      }
      if (parts.lysoCore) {
        const colorHex = p > 0.45 ? 0xe11d48 : 0x6366f1;
        const emissiveHex = p > 0.45 ? 0xbe123c : 0x4338ca;
        const updateLysoMat = (m: THREE.Material | THREE.Material[] | undefined) => {
          if (!m || Array.isArray(m)) return;
          const std = m as THREE.Material & { color?: THREE.Color; emissive?: THREE.Color };
          if (std.color) std.color.setHex(colorHex);
          if (std.emissive) std.emissive.setHex(emissiveHex);
        };
        updateLysoMat(parts.lysoCore.userData.__origMaterial as THREE.Material | undefined);
        const curMat = parts.lysoCore.material as THREE.Material & { emissive?: THREE.Color };
        if (curMat && curMat.emissive) {
          updateLysoMat(curMat);
        }
      }
      if (parts.vatpProtons) {
        for (let i = 0; i < parts.vatpProtons.length; i++) {
          const orb = parts.vatpProtons[i];
          if (p > 0.08) {
            const phase = (t * 0.5 + i * 0.25) % 1;
            orb.position.set(
              Math.sin(i * 1.7) * 0.2,
              THREE.MathUtils.lerp(1.38, -0.45, phase),
              Math.cos(i * 1.7) * 0.2
            );
            orb.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.15 + 0.001);
          } else {
            orb.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'autolysosome_fusion': {
      if (parts.fusionAuto && parts.fusionLyso) {
        const sep = THREE.MathUtils.lerp(1.18, 0.14, p);
        parts.fusionAuto.position.x = -sep;
        parts.fusionLyso.position.x = sep;
        const fusedScale = 1 + p * 0.22 + Math.sin(t * 1.5) * 0.03 * p;
        parts.fusionAuto.scale.setScalar(fusedScale);
        parts.fusionLyso.scale.setScalar(fusedScale);
      }
      if (parts.snareCoils) {
        for (let i = 0; i < parts.snareCoils.length; i++) {
          parts.snareCoils[i].scale.set(1, Math.max(0.12, 1 - p * 0.85), 1);
        }
      }
      if (parts.recycledNutrients) {
        for (let i = 0; i < parts.recycledNutrients.length; i++) {
          const orb = parts.recycledNutrients[i];
          if (p > 0.15) {
            const phase = (t * 0.38 + i * 0.16) % 1;
            const a = (i / parts.recycledNutrients.length) * Math.PI * 2 + t * 0.25;
            const r = 0.6 + phase * 1.4;
            orb.position.set(Math.cos(a) * r, (phase - 0.3) * 1.5, Math.sin(a) * r);
            orb.rotation.y = t * 0.8;
            orb.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.15 + 0.001);
          } else {
            orb.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'glut_transporter':
    case 'nutrient_importer': {
      if (parts.supplyChannelRing) {
        parts.supplyChannelRing.rotation.z = t * (0.25 + p * 0.65);
        parts.supplyChannelRing.scale.setScalar(1 + p * 0.14);
      }
      if (parts.supplyCargoOrbs) {
        for (let i = 0; i < parts.supplyCargoOrbs.length; i++) {
          const orb = parts.supplyCargoOrbs[i];
          const speed = 0.24 + p * 0.38;
          const phase = (t * speed + i / parts.supplyCargoOrbs.length) % 1;
          orb.position.set(
            Math.sin(phase * Math.PI * 2 + i) * 0.14,
            1.2 - phase * 1.9,
            Math.cos(phase * Math.PI * 2 + i) * 0.14
          );
          orb.rotation.y = t * 0.7 + i;
          orb.scale.setScalar(0.82 + p * 0.28);
        }
      }
      break;
    }

    case 'glucose_shuttle': {
      if (parts.supplyChannelRing) {
        parts.supplyChannelRing.rotation.y = t * (0.32 + p * 0.72);
        parts.supplyChannelRing.rotation.x = Math.sin(t * 0.65) * 0.2;
      }
      if (parts.supplyCargoOrbs) {
        for (let i = 0; i < parts.supplyCargoOrbs.length; i++) {
          const orb = parts.supplyCargoOrbs[i];
          const a = t * (0.48 + p * 0.75) + (i / parts.supplyCargoOrbs.length) * Math.PI * 2;
          const r = 0.56 + p * 0.52;
          orb.position.set(Math.cos(a) * r, Math.sin(a * 1.5) * 0.42, Math.sin(a) * r);
          orb.rotation.y = t * 0.85;
        }
      }
      break;
    }

    case 'respiration_hub': {
      if (parts.supplyTurbine) {
        parts.supplyTurbine.rotation.y += dt * (0.55 + p * 1.85) * motionScale;
      }
      if (parts.supplyCargoOrbs) {
        for (let i = 0; i < parts.supplyCargoOrbs.length; i++) {
          const orb = parts.supplyCargoOrbs[i];
          const phase = (t * (0.28 + p * 0.45) + i / parts.supplyCargoOrbs.length) % 1;
          const a = t * 0.55 + i * 2.1;
          const r = 0.65 + phase * 0.65;
          orb.position.set(Math.cos(a) * r, 0.35 + phase * 1.45, Math.sin(a) * r);
          orb.rotation.y = t * 0.85;
          orb.scale.setScalar((0.65 + p * 0.45) * Math.sin(phase * Math.PI) + 0.12);
        }
      }
      break;
    }
  }
}
