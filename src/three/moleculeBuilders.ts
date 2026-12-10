import * as THREE from 'three';
import type { MoleculeEntity } from '../types/game';
import type { BioTextureLibrary } from './proceduralTextures';

export interface MoleculeAnimParts {
  // Chromatin
  histones?: THREE.Mesh[];
  acetylTags?: THREE.Mesh[];
  dnaStrands?: THREE.Group;
  // RNA Pol II
  polClamp?: THREE.Mesh;
  tfSubunits?: THREE.Mesh[];
  nascentRna?: THREE.Mesh;
  // Pre-mRNA
  introns?: THREE.Mesh[];
  capMesh?: THREE.Mesh;
  polyABeads?: THREE.Mesh[];
  // Nuclear Pore
  npcSpokes?: THREE.Mesh[];
  npcInner?: THREE.Mesh;
  npcCargo?: THREE.Mesh;
  // Ribosome
  riboLarge?: THREE.Mesh;
  riboSmall?: THREE.Mesh;
  nascentPeptide?: THREE.Mesh;
  // SRP
  srpBody?: THREE.Mesh;
  signalPeptide?: THREE.Mesh;
  // Sec61
  secPore?: THREE.Mesh;
  secRing?: THREE.Mesh;
  secThread?: THREE.Mesh;
  // Chaperone
  chapRibs?: THREE.Mesh[];
  chapProtein?: THREE.Mesh;
  // Golgi
  golgiDiscs?: THREE.Mesh[];
  glycanTrees?: THREE.Mesh[];
  // Vesicle
  kinesinLegs?: THREE.Mesh[];
  vesicleCargo?: THREE.Mesh;
  // Membrane Receptor
  receptorLeft?: THREE.Group;
  receptorRight?: THREE.Group;
  ligand?: THREE.Mesh;
  // Kinase Cascade
  kinaseNodes?: THREE.Mesh[];
  phosphates?: THREE.Mesh[];
  relayPulse?: THREE.Mesh;
  // Target Promoter
  tfCore?: THREE.Mesh;
  responseWaves?: THREE.Mesh[];
  // ATP Synthase
  atpRotor?: THREE.Group;
  // Misfolded Protein
  shards?: THREE.Mesh[];
  // Expansion 1: Energy Crisis
  mpcLeftGate?: THREE.Mesh;
  mpcRightGate?: THREE.Mesh;
  pyruvateCrystals?: THREE.Mesh[];
  tcaRing?: THREE.Group;
  nadhOrbs?: THREE.Mesh[];
  protonSpheres?: THREE.Mesh[];
  cytCOrb?: THREE.Mesh;
  o2Pair?: THREE.Group;
  waterDrops?: THREE.Mesh[];
  antRocker?: THREE.Group;
  antAtpOrb?: THREE.Mesh;
  antAdpOrb?: THREE.Mesh;
  // Expansion 2: Take Out the Garbage
  ubBeads?: THREE.Mesh[];
  e3Arm?: THREE.Mesh;
  protCap?: THREE.Group;
  protSubstrate?: THREE.Mesh;
  protPeptides?: THREE.Mesh[];
  pinkBeacons?: THREE.Mesh[];
  rosSparks?: THREE.Mesh[];
  phagophoreLeft?: THREE.Mesh;
  phagophoreRight?: THREE.Mesh;
  lc3Markers?: THREE.Mesh[];
  vatpCrown?: THREE.Group;
  vatpProtons?: THREE.Mesh[];
  lysoCore?: THREE.Mesh;
  fusionAuto?: THREE.Mesh;
  fusionLyso?: THREE.Mesh;
  recycledNutrients?: THREE.Mesh[];
  // Side-Quest Supply & Bioenergetics Stations
  supplyChannelRing?: THREE.Mesh;
  supplyCargoOrbs?: THREE.Mesh[];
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
 * Builds scientifically inspired composite 3D molecular complexes with articulated
 * sub-parts so every biological action triggers a visible, domain-specific transformation.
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
    new THREE.CircleGeometry(1.8, 20),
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
    emissiveIntensity: 0.55,
    roughness: 0.3,
    metalness: 0.2,
    transparent: true,
    opacity: 0.72,
  });
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.08, 8, 28), haloMat);
  haloRing.rotation.x = Math.PI / 2;
  haloRing.position.y = -entity.position.y + 0.14;
  group.add(haloRing);

  switch (entity.visualKind) {
    case 'chromatin_gene': {
      // DNA double helix wrapped tightly around 3 histone octamer spools; acetylation relaxes & adds golden acetyl tags
      const histoneMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x7c5ce6,
          emissive: 0x3b228a,
          emissiveIntensity: 0.22,
          roughness: 0.55,
          metalness: 0.15,
          flatShading: true,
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
          emissiveIntensity: 0.45,
          roughness: 0.25,
          metalness: 0.2,
        })
      );
      const dnaMatB = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0369a1,
          emissiveIntensity: 0.4,
          roughness: 0.25,
          metalness: 0.2,
        })
      );

      parts.histones = [];
      parts.acetylTags = [];
      for (let h = -1; h <= 1; h++) {
        const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.42, 10), histoneMat);
        spool.position.set(h * 0.56, h * 0.36, 0);
        spool.rotation.z = 0.42;
        coreGroup.add(spool);
        parts.histones.push(spool);

        // Two acetyl tags per histone spool (hidden until acetylated)
        for (const side of [-1, 1]) {
          const tag = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), acetylMat);
          tag.position.set(side * 0.58, 0.28, side * 0.15);
          tag.scale.setScalar(0.001);
          spool.add(tag);
          parts.acetylTags.push(tag);
        }
      }

      const dnaGroup = new THREE.Group();
      const ptsA: THREE.Vector3[] = [];
      const ptsB: THREE.Vector3[] = [];
      for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * Math.PI * 3;
        const y = (i / 24 - 0.5) * 2.5;
        ptsA.push(new THREE.Vector3(Math.cos(t) * 1.02, y, Math.sin(t) * 1.02));
        ptsB.push(new THREE.Vector3(Math.cos(t + Math.PI) * 1.02, y, Math.sin(t + Math.PI) * 1.02));
      }
      dnaGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 36, 0.09, 6, false), dnaMatA),
        new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 36, 0.09, 6, false), dnaMatB)
      );
      dnaGroup.scale.set(0.86, 0.82, 0.86);
      coreGroup.add(dnaGroup);
      parts.dnaStrands = dnaGroup;
      break;
    }

    case 'rna_polymerase': {
      // Multi-subunit crab-claw RNA Pol II holoenzyme; recruiting docks TFs, closes clamp, and extrudes nascent pre-mRNA
      const bodyMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x3b82f6,
          emissive: 0x1d4ed8,
          emissiveIntensity: 0.25,
          roughness: 0.35,
          metalness: 0.2,
          flatShading: true,
        })
      );
      const tfMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x93c5fd,
          emissive: 0x2563eb,
          emissiveIntensity: 0.45,
          roughness: 0.62,
        })
      );
      const rnaMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.78,
          roughness: 0.25,
        })
      );
      const mainLobe = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), bodyMat);
      mainLobe.scale.set(1.2, 0.85, 0.9);

      const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.24, 7, 14, Math.PI * 1.35), bodyMat);
      clamp.position.y = 0.55;
      clamp.rotation.x = -0.55; // Open before recruitment

      // General transcription factors hovering outward until recruited
      const tf1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), tfMat);
      tf1.position.set(-1.95, -0.55, 0.65);
      const tf2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), tfMat);
      tf2.position.set(1.95, 0.55, -0.55);
      const tf3 = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), tfMat);
      tf3.position.set(0, -1.35, 1.1);

      // Nascent pre-mRNA ribbon emerging upon activation
      const rnaCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.25, 0),
        new THREE.Vector3(0.4, 0.9, 0.35),
        new THREE.Vector3(-0.25, 1.55, 0.7),
        new THREE.Vector3(0.35, 2.15, 0.4),
      ]);
      const nascentRna = new THREE.Mesh(
        new THREE.TubeGeometry(rnaCurve, 22, 0.09, 6, false),
        rnaMat
      );
      nascentRna.scale.setScalar(0.001);

      coreGroup.add(mainLobe, clamp, tf1, tf2, tf3, nascentRna);
      parts.polClamp = clamp;
      parts.tfSubunits = [tf1, tf2, tf3];
      parts.nascentRna = nascentRna;
      break;
    }

    case 'pre_mrna': {
      // Single-stranded RNA ribbon; catalysis excises red intron lariats, snaps 5' cap on, and grows poly-A tail beads
      const rnaPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        rnaPts.push(new THREE.Vector3((u - 0.5) * 2.8, Math.sin(u * Math.PI * 3) * 0.65, Math.cos(u * Math.PI * 2) * 0.45));
      }
      const strand = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rnaPts), 30, 0.11, 6, false),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.45,
            roughness: 0.3,
          })
        )
      );
      const intronMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf43f5e,
          emissive: 0x9f1239,
          emissiveIntensity: 0.35,
          roughness: 0.62,
          metalness: 0.1,
        })
      );
      const intron1 = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.09, 6, 12), intronMat);
      intron1.position.set(-0.5, 0.65, 0.2);
      const intron2 = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 6, 12), intronMat);
      intron2.position.set(0.6, -0.45, -0.2);

      const capMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.72,
          roughness: 0.25,
        })
      );
      const cap = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 0), capMat);
      cap.position.set(-2.1, 0.75, 0.6);
      cap.scale.setScalar(0.35);

      parts.polyABeads = [];
      for (let b = 0; b < 5; b++) {
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), capMat);
        bead.position.set(1.5 + b * 0.26, Math.sin(b * 0.9) * 0.14, 0.15);
        bead.scale.setScalar(0.001);
        coreGroup.add(bead);
        parts.polyABeads.push(bead);
      }

      coreGroup.add(strand, intron1, intron2, cap);
      parts.introns = [intron1, intron2];
      parts.capMesh = cap;
      break;
    }

    case 'nuclear_pore': {
      // Monumental octagonal Nuclear Pore Complex; Transport dilates the 8 iris spokes & sends glowing mRNA cargo through
      const ringMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x5cd6c8,
          emissive: 0x0f766e,
          emissiveIntensity: 0.45,
          roughness: 0.28,
          metalness: 0.35,
        })
      );
      const basketMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x6366f1,
          emissive: 0x3730a3,
          emissiveIntensity: 0.3,
          roughness: 0.6,
          metalness: 0.15,
        })
      );
      const outer = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.32, 8, 8), ringMat);
      const inner = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 6, 8), basketMat);
      coreGroup.add(outer, inner);

      parts.npcSpokes = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.95, 6), basketMat);
        spoke.position.set(Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0);
        spoke.rotation.z = a + Math.PI / 2;
        coreGroup.add(spoke);
        parts.npcSpokes.push(spoke);
      }

      const cargo = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0ea5e9,
            emissiveIntensity: 0.85,
            roughness: 0.2,
          })
        )
      );
      cargo.scale.setScalar(0.001);
      coreGroup.add(cargo);
      parts.npcInner = inner;
      parts.npcCargo = cargo;
      break;
    }

    case 'ribosome_complex': {
      // 60S and 40S subunits start apart; Recruiting clamps them onto mRNA and extrudes golden polypeptide chain
      const large = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.02, 0),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x269b86,
            emissive: 0x0f766e,
            emissiveIntensity: 0.25,
            roughness: 0.4,
            metalness: 0.15,
            flatShading: true,
          })
        )
      );
      large.position.y = 1.25;
      large.scale.set(1.2, 0.88, 1.0);

      const small = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.72, 0),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x5eead4,
            emissive: 0x14b8a6,
            emissiveIntensity: 0.25,
            roughness: 0.68,
            metalness: 0.08,
            flatShading: true,
          })
        )
      );
      small.position.y = -1.05;

      const mrna = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 3.2, 8),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.5,
            roughness: 0.3,
          })
        )
      );
      mrna.rotation.z = Math.PI / 2;

      const pepCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.7, 0),
        new THREE.Vector3(0.35, 1.35, 0.25),
        new THREE.Vector3(-0.2, 1.9, -0.2),
        new THREE.Vector3(0.25, 2.35, 0.15),
      ]);
      const nascentPeptide = new THREE.Mesh(
        new THREE.TubeGeometry(pepCurve, 18, 0.1, 6, false),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            emissive: 0xd97706,
            emissiveIntensity: 0.72,
            roughness: 0.3,
          })
        )
      );
      nascentPeptide.scale.setScalar(0.001);

      coreGroup.add(large, small, mrna, nascentPeptide);
      parts.riboLarge = large;
      parts.riboSmall = small;
      parts.nascentPeptide = nascentPeptide;
      break;
    }

    case 'srp_particle': {
      // SRP hovers detached until Recruit/Bind swings it tightly around the yellow signal peptide
      const srpCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.2, -0.6, 0),
        new THREE.Vector3(-0.3, 0.7, 0.4),
        new THREE.Vector3(0.9, 0.4, -0.3),
        new THREE.Vector3(1.3, -0.5, 0.2),
      ]);
      const srpBody = new THREE.Mesh(
        new THREE.TubeGeometry(srpCurve, 22, 0.26, 8, false),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfb923c,
            emissive: 0xc2410c,
            emissiveIntensity: 0.42,
            roughness: 0.35,
          })
        )
      );
      srpBody.position.set(0.95, 0.75, 0);

      const peptide = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.48, 0.11, 36, 6, 2, 3),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfef08a,
            emissive: 0xca8a04,
            emissiveIntensity: 0.55,
            roughness: 0.55,
          })
        )
      );
      peptide.position.set(-0.35, -0.25, 0.15);

      coreGroup.add(srpBody, peptide);
      parts.srpBody = srpBody;
      parts.signalPeptide = peptide;
      break;
    }

    case 'sec61_translocon': {
      // Hourglass ER membrane channel; Transport widens pore and threads glowing polypeptide across the bilayer
      const bilayer = new THREE.Mesh(
        new THREE.CylinderGeometry(1.7, 1.7, 0.24, 16),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xc45b47,
            emissive: 0x7c2d12,
            emissiveIntensity: 0.18,
            roughness: 0.55,
            transparent: true,
            opacity: 0.78,
          })
        )
      );
      const pore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.65, 1.4, 10, 1, true),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfdba74,
            emissive: 0x9a3412,
            emissiveIntensity: 0.45,
            roughness: 0.28,
            metalness: 0.28,
            side: THREE.DoubleSide,
          })
        )
      );
      const ringTop = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.16, 6, 12),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfb923c,
            emissive: 0x9a3412,
            emissiveIntensity: 0.35,
            roughness: 0.3,
            metalness: 0.2,
          })
        )
      );
      ringTop.rotation.x = Math.PI / 2;
      ringTop.position.y = 0.68;

      const threadCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.65, 0),
        new THREE.Vector3(0.18, 0.6, 0.12),
        new THREE.Vector3(-0.18, -0.45, -0.1),
        new THREE.Vector3(0.1, -1.45, 0.08),
      ]);
      const secThread = new THREE.Mesh(
        new THREE.TubeGeometry(threadCurve, 20, 0.12, 6, false),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0ea5e9,
            emissiveIntensity: 0.8,
            roughness: 0.25,
          })
        )
      );
      secThread.scale.set(1, 0.001, 1);

      coreGroup.add(bilayer, pore, ringTop, secThread);
      parts.secPore = pore;
      parts.secRing = ringTop;
      parts.secThread = secThread;
      break;
    }

    case 'er_chaperone': {
      // 6 violet chaperone ribs splay outward until Chaperone tool draws them inward to compact the protein
      const cageMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xa78bfa,
          emissive: 0x5b21b6,
          emissiveIntensity: 0.42,
          roughness: 0.32,
          metalness: 0.22,
        })
      );
      parts.chapRibs = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const rib = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.25, 4, 8), cageMat);
        rib.position.set(Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25);
        rib.rotation.z = Math.cos(a) * 0.42;
        coreGroup.add(rib);
        parts.chapRibs.push(rib);
      }
      const protein = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.54, 0.12, 40, 6, 2, 3),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.45,
            roughness: 0.4,
          })
        )
      );
      protein.scale.set(1.35, 0.72, 1.25); // Unfolded stretched look before folding
      coreGroup.add(protein);
      parts.chapProtein = protein;
      break;
    }

    case 'golgi_stack': {
      // Golgi cisternae; Catalyze blooms glowing emerald glycan trees across cis->trans stacks
      const cols = [0x1f7a68, 0x2ca187, 0x34d399, 0x6ee7b7];
      parts.golgiDiscs = [];
      parts.glycanTrees = [];
      const glycanMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xa7f3d0,
          emissive: 0x10b981,
          emissiveIntensity: 0.8,
          roughness: 0.22,
        })
      );
      cols.forEach((c, idx) => {
        const disc = new THREE.Mesh(
          new THREE.TorusGeometry(1.15 - idx * 0.1, 0.2, 7, 18, Math.PI * 1.45),
          trackMat(
            new THREE.MeshStandardMaterial({
              color: c,
              emissive: c,
              emissiveIntensity: 0.18,
              roughness: 0.35 + idx * 0.07,
              metalness: 0.12,
            })
          )
        );
        disc.rotation.x = Math.PI / 2;
        disc.position.y = (idx - 1.5) * 0.55;
        coreGroup.add(disc);
        parts.golgiDiscs!.push(disc);

        // Glycan sugar antlers budding off each cisterna when glycosylated
        const branch = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), glycanMat);
        const angle = idx * 1.35;
        branch.position.set(Math.cos(angle) * 1.18, (idx - 1.5) * 0.55 + 0.28, Math.sin(angle) * 1.18);
        branch.scale.setScalar(0.001);
        coreGroup.add(branch);
        parts.glycanTrees!.push(branch);
      });
      break;
    }

    case 'secretory_vesicle': {
      // Lipid vesicle + glowing receptor cargo + twin stepping kinesin motor feet
      const shell = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.15, 2),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0369a1,
            emissiveIntensity: 0.22,
            roughness: 0.22,
            metalness: 0.12,
            transparent: true,
            opacity: 0.52,
            flatShading: true,
          })
        )
      );
      shell.renderOrder = 2;
      const cargo = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.52, 0),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x6ee7b7,
            emissive: 0x059669,
            emissiveIntensity: 0.65,
            roughness: 0.3,
          })
        )
      );
      const legMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xb45309,
          emissiveIntensity: 0.35,
          roughness: 0.45,
          metalness: 0.2,
        })
      );
      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.95, 8), legMat);
      legL.position.set(-0.28, -1.2, 0);
      const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.95, 8), legMat);
      legR.position.set(0.28, -1.2, 0);

      coreGroup.add(shell, cargo, legL, legR);
      parts.vesicleCargo = cargo;
      parts.kinesinLegs = [legL, legR];
      break;
    }

    case 'membrane_receptor': {
      // Two receptor monomers stand apart with floating ligand above; Recruiting drops ligand in & dimerizes stems!
      const recMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.52,
          roughness: 0.28,
          metalness: 0.3,
        })
      );
      const buildMonomer = (x: number) => {
        const g = new THREE.Group();
        g.position.set(x, 0, 0);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.1, 8), recMat);
        const pocket = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.7, 8), recMat);
        pocket.rotation.x = Math.PI;
        pocket.position.set(0, 1.15, 0);
        g.add(stem, pocket);
        return g;
      };
      const leftMono = buildMonomer(-1.02);
      const rightMono = buildMonomer(1.02);

      const ligand = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.48, 0),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            emissive: 0xf59e0b,
            emissiveIntensity: 0.85,
            roughness: 0.2,
          })
        )
      );
      ligand.position.set(0, 2.45, 0);

      coreGroup.add(leftMono, rightMono, ligand);
      parts.receptorLeft = leftMono;
      parts.receptorRight = rightMono;
      parts.ligand = ligand;
      break;
    }

    case 'kinase_cascade': {
      // Three-tier Raf -> MEK -> ERK phosphorylation nodes + orbiting phosphate tags + climbing energy pulse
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
      colors.forEach((col, i) => {
        const node = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.55, 0),
          trackMat(
            new THREE.MeshStandardMaterial({
              color: col,
              emissive: col,
              emissiveIntensity: 0.45,
              roughness: 0.32,
              metalness: 0.2,
            })
          )
        );
        node.position.set((i - 1) * 0.95, (i - 1) * 0.45, (i % 2) * 0.35);
        coreGroup.add(node);
        parts.kinaseNodes!.push(node);

        const phos = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), phosMat);
        phos.scale.setScalar(0.001);
        coreGroup.add(phos);
        parts.phosphates!.push(phos);
      });
      const link = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfde047,
            emissive: 0xca8a04,
            emissiveIntensity: 0.55,
          })
        )
      );
      link.rotation.z = -1.1;
      const relayPulse = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), phosMat);
      relayPulse.scale.setScalar(0.001);
      coreGroup.add(link, relayPulse);
      parts.relayPulse = relayPulse;
      break;
    }

    case 'target_promoter': {
      // Radiant downstream DNA enhancer; Recruiting docks golden TF into groove & emits transcription waves
      const helixA: THREE.Vector3[] = [];
      const helixB: THREE.Vector3[] = [];
      for (let i = 0; i <= 20; i++) {
        const t = (i / 20) * Math.PI * 2.5;
        const x = (i / 20 - 0.5) * 3.0;
        helixA.push(new THREE.Vector3(x, Math.cos(t) * 0.65, Math.sin(t) * 0.65));
        helixB.push(new THREE.Vector3(x, Math.cos(t + Math.PI) * 0.65, Math.sin(t + Math.PI) * 0.65));
      }
      coreGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixA), 28, 0.1, 6, false),
          trackMat(
            new THREE.MeshStandardMaterial({
              color: 0xc084fc,
              emissive: 0x7e22ce,
              emissiveIntensity: 0.65,
              roughness: 0.25,
            })
          )
        ),
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixB), 28, 0.1, 6, false),
          trackMat(
            new THREE.MeshStandardMaterial({
              color: 0x5cd6c8,
              emissive: 0x0d9488,
              emissiveIntensity: 0.65,
              roughness: 0.25,
            })
          )
        )
      );
      const tfCore = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 0),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            emissive: 0xd97706,
            emissiveIntensity: 0.78,
            roughness: 0.25,
          })
        )
      );
      tfCore.position.y = 1.65;
      coreGroup.add(tfCore);

      parts.responseWaves = [];
      const waveMat = new THREE.MeshBasicMaterial({
        color: 0x5cd6c8,
        transparent: true,
        opacity: 0.65,
      });
      for (let w = 0; w < 2; w++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 6, 20), waveMat.clone());
        ring.rotation.y = Math.PI / 2;
        ring.scale.setScalar(0.001);
        coreGroup.add(ring);
        parts.responseWaves.push(ring);
      }
      parts.tfCore = tfCore;
      break;
    }

    case 'atp_node': {
      // Rotary F0/F1 Mitochondrial ATP Synthase turbine
      const rotorMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.68,
          roughness: 0.25,
          metalness: 0.35,
        })
      );
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.5, 8), rotorMat);
      const rotorGroup = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const lobe = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), rotorMat);
        lobe.position.set(Math.cos(a) * 0.68, 0.55, Math.sin(a) * 0.68);
        rotorGroup.add(lobe);
      }
      coreGroup.add(stalk, rotorGroup);
      parts.atpRotor = rotorGroup;
      break;
    }

    case 'misfolded_protein': {
      // Tangled jagged crimson hydrophobic aggregate that fractures & dissolves on Degrade
      const aggMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe11d48,
          emissive: 0x881337,
          emissiveIntensity: 0.5,
          roughness: 0.72,
          metalness: 0.08,
          flatShading: true,
        })
      );
      const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.7, 0.2, 32, 6, 3, 5), aggMat);
      const shard1 = new THREE.Mesh(new THREE.TetrahedronGeometry(0.45, 0), aggMat);
      shard1.position.set(0.65, 0.45, 0.3);
      const shard2 = new THREE.Mesh(new THREE.TetrahedronGeometry(0.42, 0), aggMat);
      shard2.position.set(-0.6, -0.35, -0.3);
      const shard3 = new THREE.Mesh(new THREE.TetrahedronGeometry(0.38, 0), aggMat);
      shard3.position.set(0.15, -0.55, 0.55);
      coreGroup.add(knot, shard1, shard2, shard3);
      parts.shards = [knot, shard1, shard2, shard3];
      break;
    }

    // ================= EXPANSION 1: ENERGY CRISIS =================
    case 'pyruvate_carrier': {
      // Twin inner-membrane gate valves parting to stream golden pyruvate crystals into the matrix
      const gateMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xd97724,
          emissive: 0x92400e,
          emissiveIntensity: 0.35,
          roughness: 0.38,
          metalness: 0.25,
          flatShading: true,
        })
      );
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(1.35, 0.22, 8, 18),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0x78350f,
            emissiveIntensity: 0.28,
            roughness: 0.42,
          })
        )
      );
      collar.rotation.x = Math.PI / 2;

      const leftGate = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.15, 4, 8), gateMat);
      leftGate.position.set(-0.46, 0.1, 0);
      leftGate.rotation.z = -0.18;
      const rightGate = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.15, 4, 8), gateMat);
      rightGate.position.set(0.46, 0.1, 0);
      rightGate.rotation.z = 0.18;

      const pyrMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xd97706,
          emissiveIntensity: 0.85,
          roughness: 0.2,
        })
      );
      parts.pyruvateCrystals = [];
      for (let i = 0; i < 3; i++) {
        const crys = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), pyrMat);
        crys.position.set(0, 1.3 - i * 0.45, 0);
        crys.scale.setScalar(0.001);
        coreGroup.add(crys);
        parts.pyruvateCrystals.push(crys);
      }

      coreGroup.add(collar, leftGate, rightGate);
      parts.mpcLeftGate = leftGate;
      parts.mpcRightGate = rightGate;
      break;
    }

    case 'tca_hub': {
      // 8-node enzymatic ring of the Citric Acid Cycle budding luminous cyan NADH orbs
      const ringGroup = new THREE.Group();
      const ringTrack = new THREE.Mesh(
        new THREE.TorusGeometry(1.18, 0.12, 8, 24),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xb45309,
            emissiveIntensity: 0.42,
            roughness: 0.35,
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
          flatShading: true,
        })
      );
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const node = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), enzMat);
        node.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0);
        ringGroup.add(node);
      }
      ringGroup.rotation.x = 0.45;
      coreGroup.add(ringGroup);
      parts.tcaRing = ringGroup;

      const nadhMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );
      parts.nadhOrbs = [];
      for (let i = 0; i < 4; i++) {
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), nadhMat);
        orb.scale.setScalar(0.001);
        coreGroup.add(orb);
        parts.nadhOrbs.push(orb);
      }
      break;
    }

    case 'etc_complex_i': {
      // L-shaped Complex I (NADH Dehydrogenase) with Fe-S nodes pumping 4 cyan H+ protons upward
      const armMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x0ea5e9,
          emissive: 0x0369a1,
          emissiveIntensity: 0.38,
          roughness: 0.35,
          metalness: 0.22,
          flatShading: true,
        })
      );
      const memArm = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 0.82), armMat);
      memArm.position.set(0.15, -0.35, 0);
      const matrixArm = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 1.85, 8), armMat);
      matrixArm.position.set(-0.65, 0.55, 0);
      matrixArm.rotation.z = 0.14;

      const fesMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xd97706,
          emissiveIntensity: 0.82,
          roughness: 0.22,
        })
      );
      for (let i = 0; i < 3; i++) {
        const fes = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), fesMat);
        fes.position.set(-0.55 + i * 0.42, 0.9 - i * 0.48, 0.48);
        coreGroup.add(fes);
      }

      const protonMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x67e8f9,
          emissive: 0x06b6d4,
          emissiveIntensity: 0.95,
          roughness: 0.18,
        })
      );
      parts.protonSpheres = [];
      for (let i = 0; i < 4; i++) {
        const pOrb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), protonMat);
        pOrb.position.set(-0.2 + i * 0.42, -0.7, 0);
        pOrb.scale.setScalar(0.001);
        coreGroup.add(pOrb);
        parts.protonSpheres.push(pOrb);
      }

      coreGroup.add(memArm, matrixArm);
      break;
    }

    case 'etc_complex_iii': {
      // Dimeric Cytochrome bc1 Q-cycle arch shuttling glowing crimson Cytochrome c carrier
      const dimerMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xea580c,
          emissive: 0x9a3412,
          emissiveIntensity: 0.4,
          roughness: 0.36,
          metalness: 0.24,
          flatShading: true,
        })
      );
      const pillarL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72, 0), dimerMat);
      pillarL.position.set(-0.68, -0.05, 0);
      pillarL.scale.set(0.85, 1.35, 0.9);
      const pillarR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72, 0), dimerMat);
      pillarR.position.set(0.68, -0.05, 0);
      pillarR.scale.set(0.85, 1.35, 0.9);
      const qBridge = new THREE.Mesh(
        new THREE.TorusGeometry(0.85, 0.16, 8, 16, Math.PI),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            emissive: 0xb45309,
            emissiveIntensity: 0.5,
            roughness: 0.3,
          })
        )
      );
      qBridge.position.y = 0.55;

      const cytC = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.36, 0),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xf43f5e,
            emissive: 0xe11d48,
            emissiveIntensity: 0.85,
            roughness: 0.22,
          })
        )
      );
      cytC.position.set(-0.9, 1.1, 0.2);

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
      // Copper-teal Cytochrome c Oxidase barrel docking O2 diatomic pair -> releasing blue H2O droplets
      const barrelMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x14b8a6,
          emissive: 0x0f766e,
          emissiveIntensity: 0.4,
          roughness: 0.32,
          metalness: 0.3,
          flatShading: true,
        })
      );
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 1.55, 10), barrelMat);
      const hemeCore = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.14, 8, 16),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xb45309,
            emissiveIntensity: 0.72,
            roughness: 0.25,
          })
        )
      );
      hemeCore.rotation.x = Math.PI / 2;
      hemeCore.position.y = 0.82;

      const o2Group = new THREE.Group();
      const o2Mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf87171,
          emissive: 0xdc2626,
          emissiveIntensity: 0.85,
          roughness: 0.22,
        })
      );
      const oA = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), o2Mat);
      oA.position.x = -0.22;
      const oB = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), o2Mat);
      oB.position.x = 0.22;
      o2Group.add(oA, oB);
      o2Group.position.set(0, 1.95, 0);

      const h2oMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.85,
          roughness: 0.18,
        })
      );
      parts.waterDrops = [];
      for (let i = 0; i < 3; i++) {
        const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), h2oMat);
        drop.scale.setScalar(0.001);
        coreGroup.add(drop);
        parts.waterDrops.push(drop);
      }

      coreGroup.add(barrel, hemeCore, o2Group);
      parts.o2Pair = o2Group;
      break;
    }

    case 'ant_transporter': {
      // Rocker-switch ATP4-/ADP3- antiporter exporting golden ATP upward
      const rocker = new THREE.Group();
      const bodyMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0x92400e,
          emissiveIntensity: 0.42,
          roughness: 0.3,
          metalness: 0.32,
          flatShading: true,
        })
      );
      const lobeTop = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.15, 8), bodyMat);
      lobeTop.rotation.x = Math.PI;
      lobeTop.position.y = 0.52;
      const lobeBot = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.15, 8), bodyMat);
      lobeBot.position.y = -0.52;
      const waist = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.14, 8, 16), bodyMat);
      waist.rotation.x = Math.PI / 2;
      rocker.add(lobeTop, lobeBot, waist);
      coreGroup.add(rocker);
      parts.antRocker = rocker;

      const atpOrb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.38, 0),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfde047,
            emissive: 0xeab308,
            emissiveIntensity: 0.95,
            roughness: 0.18,
          })
        )
      );
      atpOrb.position.set(0, -1.1, 0);
      const adpOrb = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.28, 0),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.72,
            roughness: 0.25,
          })
        )
      );
      adpOrb.position.set(0.65, 1.1, 0);

      coreGroup.add(atpOrb, adpOrb);
      parts.antAtpOrb = atpOrb;
      parts.antAdpOrb = adpOrb;
      break;
    }

    // ================= EXPANSION 2: TAKE OUT THE GARBAGE =================
    case 'ubiquitin_ligase': {
      // Arched E3 ligase arm docking 5 golden K48 poly-ubiquitin beads onto a misfolded substrate
      const e3Mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf97316,
          emissive: 0x9a3412,
          emissiveIntensity: 0.38,
          roughness: 0.36,
          metalness: 0.22,
          flatShading: true,
        })
      );
      const scaffold = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.22, 8, 16, Math.PI * 1.2), e3Mat);
      scaffold.rotation.z = -0.35;
      const substrate = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.48, 0.14, 30, 6, 2, 3),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xe11d48,
            emissive: 0x881337,
            emissiveIntensity: 0.45,
            roughness: 0.55,
          })
        )
      );
      substrate.position.set(-0.25, -0.25, 0);

      const ubMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xd97706,
          emissiveIntensity: 0.9,
          roughness: 0.2,
          metalness: 0.28,
        })
      );
      parts.ubBeads = [];
      for (let i = 0; i < 5; i++) {
        const bead = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), ubMat);
        bead.position.set(-0.15 + Math.sin(i * 0.7) * 0.2, 0.35 + i * 0.36, Math.cos(i * 0.7) * 0.18);
        bead.scale.setScalar(0.001);
        coreGroup.add(bead);
        parts.ubBeads.push(bead);
      }

      coreGroup.add(scaffold, substrate);
      parts.e3Arm = scaffold;
      break;
    }

    case 'proteasome_barrel': {
      // Iconic 4-ring 20S catalytic barrel + spinning 19S cap shredding substrate into recycled peptides
      const ringCols = [0x9a3412, 0xea580c, 0xf97316, 0x9a3412];
      ringCols.forEach((col, i) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.88, 0.26, 8, 14),
          trackMat(
            new THREE.MeshStandardMaterial({
              color: col,
              emissive: col,
              emissiveIntensity: 0.24,
              roughness: 0.36,
              metalness: 0.22,
            })
          )
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = (i - 1.5) * 0.46;
        coreGroup.add(ring);
      });

      const capGroup = new THREE.Group();
      capGroup.position.y = 1.18;
      const capMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xb45309,
          emissiveIntensity: 0.45,
          roughness: 0.3,
          metalness: 0.3,
          flatShading: true,
        })
      );
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const tooth = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), capMat);
        tooth.position.set(Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72);
        capGroup.add(tooth);
      }
      coreGroup.add(capGroup);
      parts.protCap = capGroup;

      const sub = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.42, 0.11, 28, 6, 2, 3),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xf43f5e,
            emissive: 0x9f1239,
            emissiveIntensity: 0.55,
            roughness: 0.5,
          })
        )
      );
      sub.position.y = 1.85;
      coreGroup.add(sub);
      parts.protSubstrate = sub;

      const pepMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x059669,
          emissiveIntensity: 0.85,
          roughness: 0.22,
        })
      );
      parts.protPeptides = [];
      for (let i = 0; i < 5; i++) {
        const pep = new THREE.Mesh(new THREE.TetrahedronGeometry(0.2, 0), pepMat);
        pep.scale.setScalar(0.001);
        coreGroup.add(pep);
        parts.protPeptides.push(pep);
      }
      break;
    }

    case 'damaged_mito_sensor': {
      // Depolarized crimson-amber mitochondrion sparking ROS; Recruit/Bind docks 5 PINK1/Parkin beacons
      const shell = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.72, 1.45, 6, 12),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x9f1239,
            emissive: 0x881337,
            emissiveIntensity: 0.45,
            roughness: 0.65,
            flatShading: true,
          })
        )
      );
      shell.rotation.z = Math.PI / 2.2;
      coreGroup.add(shell);

      const sparkMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfb7185,
          emissive: 0xe11d48,
          emissiveIntensity: 0.95,
          roughness: 0.2,
        })
      );
      parts.rosSparks = [];
      for (let i = 0; i < 4; i++) {
        const sp = new THREE.Mesh(new THREE.TetrahedronGeometry(0.22, 0), sparkMat);
        coreGroup.add(sp);
        parts.rosSparks.push(sp);
      }

      const pinkMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );
      parts.pinkBeacons = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), pinkMat);
        b.position.set(Math.cos(a) * 1.9, Math.sin(a) * 1.4, Math.sin(a * 2) * 0.6);
        b.scale.setScalar(0.3);
        coreGroup.add(b);
        parts.pinkBeacons.push(b);
      }
      break;
    }

    case 'autophagosome_cup': {
      // Open crescent phagophore membrane halves that wrap 360° around cargo + bloom 6 LC3-II markers
      const memMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf472b6,
          emissive: 0xbe185d,
          emissiveIntensity: 0.35,
          roughness: 0.26,
          metalness: 0.14,
          transparent: true,
          opacity: 0.64,
          side: THREE.DoubleSide,
        })
      );
      const leftCup = new THREE.Mesh(
        new THREE.SphereGeometry(1.32, 16, 12, 0, Math.PI, 0, Math.PI),
        memMat
      );
      leftCup.position.x = -0.58;
      leftCup.rotation.y = -0.35;
      const rightCup = new THREE.Mesh(
        new THREE.SphereGeometry(1.32, 16, 12, Math.PI, Math.PI, 0, Math.PI),
        memMat
      );
      rightCup.position.x = 0.58;
      rightCup.rotation.y = 0.35;

      const cargo = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.45, 0.72, 4, 8),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x9f1239,
            emissive: 0x881337,
            emissiveIntensity: 0.38,
            roughness: 0.6,
          })
        )
      );
      cargo.rotation.z = 0.6;

      const lc3Mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x5eead4,
          emissive: 0x14b8a6,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );
      parts.lc3Markers = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), lc3Mat);
        m.position.set(Math.cos(a) * 1.44, Math.sin(a) * 0.62, Math.sin(a) * 1.18);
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
      // Lysosome sphere + spinning rotary V-ATPase crown pumping magenta H+ downward to acidify to pH 4.5
      const lysoCore = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.02, 2),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x6366f1,
            emissive: 0x4338ca,
            emissiveIntensity: 0.35,
            roughness: 0.32,
            transparent: true,
            opacity: 0.72,
          })
        )
      );
      lysoCore.position.y = -0.35;

      const crown = new THREE.Group();
      crown.position.y = 0.95;
      const crownMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xc084fc,
          emissive: 0x7e22ce,
          emissiveIntensity: 0.55,
          roughness: 0.28,
          metalness: 0.3,
        })
      );
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.72, 8), crownMat);
      stalk.position.y = -0.22;
      crown.add(stalk);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const subunit = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), crownMat);
        subunit.position.set(Math.cos(a) * 0.54, 0.16, Math.sin(a) * 0.54);
        crown.add(subunit);
      }

      const hMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf43f5e,
          emissive: 0xe11d48,
          emissiveIntensity: 0.95,
          roughness: 0.18,
        })
      );
      parts.vatpProtons = [];
      for (let i = 0; i < 4; i++) {
        const hOrb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), hMat);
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
      // Twin vesicles (autophagosome + acidified lysosome) fusing & releasing radiant recycled building blocks
      const autoVes = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.92, 2),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xf472b6,
            emissive: 0xbe185d,
            emissiveIntensity: 0.45,
            roughness: 0.28,
            transparent: true,
            opacity: 0.68,
          })
        )
      );
      autoVes.position.set(-1.12, 0, 0);

      const lysoVes = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.92, 2),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xe11d48,
            emissive: 0x9f1239,
            emissiveIntensity: 0.55,
            roughness: 0.28,
            transparent: true,
            opacity: 0.72,
          })
        )
      );
      lysoVes.position.set(1.12, 0, 0);

      const nutMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x059669,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );
      parts.recycledNutrients = [];
      for (let i = 0; i < 6; i++) {
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), nutMat);
        orb.scale.setScalar(0.001);
        coreGroup.add(orb);
        parts.recycledNutrients.push(orb);
      }

      coreGroup.add(autoVes, lysoVes);
      parts.fusionAuto = autoVes;
      parts.fusionLyso = lysoVes;
      break;
    }

    case 'glut_transporter':
    case 'nutrient_importer': {
      // Transmembrane supply channel embedded in a golden lipid-raft membrane disc
      const isGlut = entity.visualKind === 'glut_transporter';
      const channelHex = isGlut ? 0x34d399 : 0x38bdf8;
      const raftMat = new THREE.MeshStandardMaterial({
        color: 0xd99b2e,
        emissive: 0x784908,
        emissiveIntensity: 0.35,
        roughness: 0.32,
        metalness: 0.3,
      });
      const raftPatch = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.55, 0.24, 18), raftMat);
      raftPatch.position.y = -0.35;
      coreGroup.add(raftPatch);

      const channelMat = new THREE.MeshStandardMaterial({
        color: channelHex,
        emissive: channelHex,
        emissiveIntensity: 0.36,
        roughness: 0.35,
        metalness: 0.25,
      });
      flashMaterials.push({ mat: channelMat, baseIntensity: 0.36, baseHex: channelHex });

      // 6 transmembrane alpha-helix staves forming the central transport pore
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const helix = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 1.05, 5, 8), channelMat);
        helix.position.set(Math.cos(a) * 0.62, 0.15, Math.sin(a) * 0.62);
        coreGroup.add(helix);
      }

      const gateRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.11, 8, 20),
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xb45309,
          emissiveIntensity: 0.55,
          roughness: 0.25,
          metalness: 0.55,
        })
      );
      gateRing.rotation.x = Math.PI / 2;
      gateRing.position.y = 0.68;
      coreGroup.add(gateRing);
      parts.supplyChannelRing = gateRing;

      // Incoming glucose / nutrient molecules passing through the pore
      const cargoOrbs: THREE.Mesh[] = [];
      const orbMat = new THREE.MeshStandardMaterial({
        color: isGlut ? 0xfbbf24 : 0x67e8f9,
        emissive: isGlut ? 0xd97706 : 0x0e7490,
        emissiveIntensity: 0.65,
        roughness: 0.22,
        metalness: 0.3,
      });
      for (let i = 0; i < 4; i++) {
        const orb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), orbMat);
        orb.position.set(0, 1.15 - i * 0.55, 0);
        coreGroup.add(orb);
        cargoOrbs.push(orb);
      }
      parts.supplyCargoOrbs = cargoOrbs;
      break;
    }

    case 'glucose_shuttle': {
      // Glycolytic enzyme ring splitting 6-carbon glucose into twin glowing pyruvate fuel carriers
      const enzymeMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0c4a6e,
        emissiveIntensity: 0.42,
        roughness: 0.38,
        metalness: 0.22,
      });
      flashMaterials.push({ mat: enzymeMat, baseIntensity: 0.42, baseHex: 0x38bdf8 });

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.2, 10, 24), enzymeMat);
      coreGroup.add(ring);
      parts.supplyChannelRing = ring;

      const pyruvMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.72,
        roughness: 0.24,
        metalness: 0.45,
      });
      const cargoOrbs: THREE.Mesh[] = [];
      for (let i = 0; i < 4; i++) {
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), pyruvMat);
        const a = (i / 4) * Math.PI * 2;
        crystal.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0);
        coreGroup.add(crystal);
        cargoOrbs.push(crystal);
      }
      parts.supplyCargoOrbs = cargoOrbs;
      break;
    }

    case 'respiration_hub': {
      // Mitochondrial cristae supply dock with a spinning golden F0F1 ATP Synthase crown
      const cristaeMat = new THREE.MeshStandardMaterial({
        color: 0xe68a38,
        emissive: 0x7c2d12,
        emissiveIntensity: 0.36,
        roughness: 0.45,
        metalness: 0.18,
      });
      flashMaterials.push({ mat: cristaeMat, baseIntensity: 0.36, baseHex: 0xe68a38 });

      const baseFold = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.38, 0.36, 18), cristaeMat);
      baseFold.position.y = -0.45;
      coreGroup.add(baseFold);

      const turbine = new THREE.Group();
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.2, 0.95, 10),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.5 })
      );
      shaft.position.y = 0.08;
      turbine.add(shaft);

      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.72,
        roughness: 0.22,
        metalness: 0.62,
      });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), goldMat);
        lobe.scale.set(0.85, 1.25, 0.85);
        lobe.position.set(Math.cos(a) * 0.42, 0.58, Math.sin(a) * 0.42);
        turbine.add(lobe);
      }
      coreGroup.add(turbine);
      parts.supplyTurbine = turbine;

      const atpOrbs: THREE.Mesh[] = [];
      for (let i = 0; i < 4; i++) {
        const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0), goldMat);
        coreGroup.add(orb);
        atpOrbs.push(orb);
      }
      parts.supplyCargoOrbs = atpOrbs;
      break;
    }
  }

  // Simplified invisible hit proxy for smooth center-crosshair raycasting
  const hitProxy = new THREE.Mesh(
    new THREE.SphereGeometry(2.25, 10, 8),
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
 * Per-frame zero-GC articulated biological animation for every molecule in the labyrinth.
 */
export function animateMoleculeComplex(
  handle: MoleculeMeshHandle,
  dt: number,
  elapsed: number,
  motionScale: number,
  idx: number
): void {
  // Smoothly damp biological completion transition (0 -> 1 over ~1.1s)
  handle.animProgress = THREE.MathUtils.damp(handle.animProgress, handle.targetProgress, 3.2, dt);
  handle.actionPulse = Math.max(0, handle.actionPulse - dt * 1.15);
  handle.errorShake = Math.max(0, handle.errorShake - dt * 2.4);

  const p = handle.animProgress;
  const pulse = handle.actionPulse;
  const shake = handle.errorShake;

  // Emissive flash feedback on action / error
  for (let i = 0; i < handle.flashMaterials.length; i++) {
    const fm = handle.flashMaterials[i];
    if (shake > 0.02) {
      fm.mat.emissive.setHex(0xef4444);
      fm.mat.emissiveIntensity = fm.baseIntensity + shake * 1.3;
    } else if (pulse > 0.02) {
      fm.mat.emissive.setHex(fm.baseHex);
      fm.mat.emissiveIntensity = fm.baseIntensity + pulse * 1.45;
    } else {
      fm.mat.emissive.setHex(fm.baseHex);
      fm.mat.emissiveIntensity = fm.baseIntensity + p * 0.25;
    }
  }

  // Base floating & recoil / shake transforms
  const shakeOffsetX = shake > 0.01 ? Math.sin(elapsed * 58 + idx) * shake * 0.32 : 0;
  const bounceScale = 1 + Math.sin(pulse * Math.PI) * 0.16;

  handle.coreGroup.position.set(
    shakeOffsetX,
    Math.sin(elapsed * 1.9 + idx) * 0.11 * motionScale + pulse * 0.14,
    0
  );
  handle.coreGroup.rotation.y += dt * (0.38 + (idx % 3) * 0.1 + pulse * 2.2) * motionScale;
  handle.haloRing.rotation.z = elapsed * (0.7 + p * 0.45);
  handle.haloRing.scale.setScalar(1 + Math.sin(pulse * Math.PI) * 0.22);

  if (handle.visualKind !== 'misfolded_protein') {
    handle.coreGroup.scale.setScalar((1 + p * 0.06) * bounceScale);
  }

  const parts = handle.parts;

  switch (handle.visualKind) {
    case 'chromatin_gene': {
      // Histone spools spread outward, DNA helix relaxes open, golden acetyl tags bloom
      if (parts.histones) {
        for (let i = 0; i < parts.histones.length; i++) {
          const h = i - 1;
          parts.histones[i].position.set(h * (0.56 + p * 0.48), h * (0.36 + p * 0.24), 0);
          parts.histones[i].rotation.y = elapsed * (0.3 + p * 0.8) * motionScale;
        }
      }
      if (parts.acetylTags) {
        for (let i = 0; i < parts.acetylTags.length; i++) {
          const s = Math.max(0.001, p * (1 + Math.sin(elapsed * 4 + i) * 0.12));
          parts.acetylTags[i].scale.setScalar(s);
          parts.acetylTags[i].rotation.y = elapsed * 2.2;
        }
      }
      if (parts.dnaStrands) {
        const s = 0.86 + p * 0.34;
        parts.dnaStrands.scale.set(s, 0.82 + p * 0.34, s);
      }
      break;
    }

    case 'rna_polymerase': {
      // General TFs glide inward & dock; crab-claw clamp closes; glowing pre-mRNA ribbon extrudes & ripples
      if (parts.polClamp) {
        parts.polClamp.position.y = THREE.MathUtils.lerp(0.55, 0.22, p);
        parts.polClamp.rotation.x = THREE.MathUtils.lerp(-0.55, 0.08 + Math.sin(elapsed * 3.5) * 0.06 * p, p);
      }
      if (parts.tfSubunits && parts.tfSubunits.length >= 3) {
        parts.tfSubunits[0].position.set(
          THREE.MathUtils.lerp(-1.95, -0.92, p),
          THREE.MathUtils.lerp(-0.55, -0.22, p),
          THREE.MathUtils.lerp(0.65, 0.34, p)
        );
        parts.tfSubunits[1].position.set(
          THREE.MathUtils.lerp(1.95, 0.92, p),
          THREE.MathUtils.lerp(0.55, 0.22, p),
          THREE.MathUtils.lerp(-0.55, -0.26, p)
        );
        parts.tfSubunits[2].position.set(
          0,
          THREE.MathUtils.lerp(-1.35, -0.68, p),
          THREE.MathUtils.lerp(1.1, 0.52, p)
        );
      }
      if (parts.nascentRna) {
        const s = Math.max(0.001, p);
        parts.nascentRna.scale.set(s, s, s);
        parts.nascentRna.rotation.z = Math.sin(elapsed * 3.6) * 0.14 * p;
      }
      break;
    }

    case 'pre_mrna': {
      // Red intron lariats pinch off, spin upward & dissolve; 5' cap locks onto strand; poly-A beads grow sequentially
      if (parts.introns && parts.introns.length >= 2) {
        const inv = Math.max(0.001, 1 - p);
        parts.introns[0].position.set(-0.5 - p * 0.8, 0.65 + p * 1.4, 0.2);
        parts.introns[0].rotation.x = p * 5.2;
        parts.introns[0].scale.setScalar(inv);
        parts.introns[1].position.set(0.6 + p * 0.8, -0.45 - p * 1.1, -0.2);
        parts.introns[1].rotation.y = p * 5.2;
        parts.introns[1].scale.setScalar(inv);
      }
      if (parts.capMesh) {
        parts.capMesh.position.set(
          THREE.MathUtils.lerp(-2.1, -1.45, p),
          THREE.MathUtils.lerp(0.75, 0.02, p),
          THREE.MathUtils.lerp(0.6, 0.38, p)
        );
        parts.capMesh.scale.setScalar(THREE.MathUtils.lerp(0.35, 1.05, p));
      }
      if (parts.polyABeads) {
        for (let i = 0; i < parts.polyABeads.length; i++) {
          const threshold = i * 0.15;
          const beadProg = Math.max(0.001, Math.min(1, (p - threshold) / 0.35));
          parts.polyABeads[i].scale.setScalar(beadProg);
        }
      }
      break;
    }

    case 'nuclear_pore': {
      // 8 octagonal spokes dilate radially open; mature mRNA cargo pulses smoothly through the open gate
      if (parts.npcSpokes) {
        const radius = THREE.MathUtils.lerp(1.45, 1.88, p);
        for (let i = 0; i < parts.npcSpokes.length; i++) {
          const a = (i / 8) * Math.PI * 2 + elapsed * 0.18 * p * motionScale;
          parts.npcSpokes[i].position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
          parts.npcSpokes[i].rotation.z = a + Math.PI / 2;
        }
      }
      if (parts.npcInner) {
        parts.npcInner.scale.setScalar(THREE.MathUtils.lerp(0.82, 1.28, p));
        parts.npcInner.rotation.z = -elapsed * (0.2 + p * 0.9) * motionScale;
      }
      if (parts.npcCargo) {
        if (p > 0.05) {
          const cycle = (elapsed * 1.15) % 1;
          parts.npcCargo.position.set(0, 0, THREE.MathUtils.lerp(1.8, -2.1, cycle));
          parts.npcCargo.scale.setScalar(p * Math.sin(cycle * Math.PI) * 1.15 + 0.001);
          parts.npcCargo.rotation.x = elapsed * 2.5;
        } else {
          parts.npcCargo.scale.setScalar(0.001);
        }
      }
      break;
    }

    case 'ribosome_complex': {
      // 60S + 40S clamp tightly onto mRNA with rhythmic decoding oscillation; golden nascent peptide grows
      const ratchet = p > 0.5 ? Math.sin(elapsed * 5.2) * 0.06 * motionScale : 0;
      if (parts.riboLarge) {
        parts.riboLarge.position.y = THREE.MathUtils.lerp(1.25, 0.52, p) + ratchet;
      }
      if (parts.riboSmall) {
        parts.riboSmall.position.y = THREE.MathUtils.lerp(-1.05, -0.45, p) - ratchet;
      }
      if (parts.nascentPeptide) {
        const s = Math.max(0.001, p);
        parts.nascentPeptide.scale.set(s, s, s);
        parts.nascentPeptide.rotation.y = elapsed * 1.4 * p;
      }
      break;
    }

    case 'srp_particle': {
      // SRP glides around & clasps hydrophobic signal peptide
      if (parts.srpBody) {
        parts.srpBody.position.set(
          THREE.MathUtils.lerp(0.95, 0, p),
          THREE.MathUtils.lerp(0.75, 0, p),
          0
        );
        parts.srpBody.rotation.z = THREE.MathUtils.lerp(-0.45, 0, p);
      }
      if (parts.signalPeptide) {
        parts.signalPeptide.position.set(
          THREE.MathUtils.lerp(-0.35, 0, p),
          THREE.MathUtils.lerp(-0.25, -0.08, p),
          0.15
        );
      }
      break;
    }

    case 'sec61_translocon': {
      // Channel expands and threads transmembrane protein strand down through bilayer
      if (parts.secPore) {
        const w = THREE.MathUtils.lerp(0.85, 1.24, p);
        parts.secPore.scale.set(w, 1, w);
      }
      if (parts.secRing) {
        parts.secRing.scale.setScalar(THREE.MathUtils.lerp(0.85, 1.24, p));
      }
      if (parts.secThread) {
        parts.secThread.scale.set(1, Math.max(0.001, p), 1);
        parts.secThread.position.y = p > 0.5 ? Math.sin(elapsed * 3.0) * 0.12 * motionScale : 0;
      }
      break;
    }

    case 'er_chaperone': {
      // Chaperone arms hug inward rhythmically as interior protein compacts into native 3D fold
      if (parts.chapRibs) {
        const hug = p > 0.4 ? Math.sin(elapsed * 3.8) * 0.08 * motionScale : 0;
        const r = THREE.MathUtils.lerp(1.25, 0.86, p) + hug;
        for (let i = 0; i < parts.chapRibs.length; i++) {
          const a = (i / 6) * Math.PI * 2;
          parts.chapRibs[i].position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
          parts.chapRibs[i].rotation.z = Math.cos(a) * THREE.MathUtils.lerp(0.42, 0.12, p);
        }
      }
      if (parts.chapProtein) {
        parts.chapProtein.scale.set(
          THREE.MathUtils.lerp(1.35, 0.96, p),
          THREE.MathUtils.lerp(0.72, 1.04, p),
          THREE.MathUtils.lerp(1.25, 0.96, p)
        );
        parts.chapProtein.rotation.x = elapsed * (0.4 + p * 1.4) * motionScale;
      }
      break;
    }

    case 'golgi_stack': {
      // Cis-to-trans wave pulse and blooming glycan sugar antlers
      if (parts.golgiDiscs) {
        for (let i = 0; i < parts.golgiDiscs.length; i++) {
          const wave = Math.sin(elapsed * 4.2 - i * 0.9) * 0.08 * p * motionScale;
          parts.golgiDiscs[i].scale.setScalar(1 + wave);
        }
      }
      if (parts.glycanTrees) {
        for (let i = 0; i < parts.glycanTrees.length; i++) {
          const s = Math.max(0.001, Math.min(1, (p - i * 0.14) / 0.4));
          parts.glycanTrees[i].scale.setScalar(s);
          parts.glycanTrees[i].rotation.y = elapsed * 2.0 + i;
        }
      }
      break;
    }

    case 'secretory_vesicle': {
      // Alternate kinesin walking strides underneath the vesicle
      if (parts.kinesinLegs && parts.kinesinLegs.length >= 2) {
        const stride = p * 0.55 * motionScale;
        parts.kinesinLegs[0].rotation.x = Math.sin(elapsed * 6.5) * stride;
        parts.kinesinLegs[1].rotation.x = -Math.sin(elapsed * 6.5) * stride;
      }
      if (parts.vesicleCargo) {
        parts.vesicleCargo.rotation.y = elapsed * (0.8 + p * 2.2) * motionScale;
      }
      break;
    }

    case 'membrane_receptor': {
      // Golden ligand descends into the extracellular pocket & twin receptor monomers dimerize inward!
      if (parts.receptorLeft && parts.receptorRight) {
        const xOff = THREE.MathUtils.lerp(1.02, 0.42, p);
        parts.receptorLeft.position.x = -xOff;
        parts.receptorRight.position.x = xOff;
        parts.receptorLeft.rotation.z = THREE.MathUtils.lerp(0.14, -0.05, p);
        parts.receptorRight.rotation.z = THREE.MathUtils.lerp(-0.14, 0.05, p);
      }
      if (parts.ligand) {
        parts.ligand.position.y = THREE.MathUtils.lerp(2.45, 1.38, p) + Math.sin(elapsed * 3.0) * 0.08 * (1 - p);
        parts.ligand.rotation.y = elapsed * 2.4;
      }
      break;
    }

    case 'kinase_cascade': {
      // Phosphates orbit each kinase tier & luminous signal pulse climbs Raf -> MEK -> ERK
      if (parts.kinaseNodes && parts.phosphates) {
        for (let i = 0; i < parts.kinaseNodes.length; i++) {
          const n = parts.kinaseNodes[i];
          const ph = parts.phosphates[i];
          const phProg = Math.max(0.001, Math.min(1, (p - i * 0.2) / 0.4));
          ph.scale.setScalar(phProg);
          const orbit = elapsed * 4.0 + i * 2.1;
          ph.position.set(
            n.position.x + Math.cos(orbit) * 0.72,
            n.position.y + Math.sin(orbit) * 0.55,
            n.position.z + Math.sin(orbit) * 0.45
          );
        }
      }
      if (parts.relayPulse) {
        if (p > 0.1) {
          const c = (elapsed * 1.4) % 1;
          parts.relayPulse.position.set(
            THREE.MathUtils.lerp(-0.95, 0.95, c),
            THREE.MathUtils.lerp(-0.45, 0.45, c),
            0.25
          );
          parts.relayPulse.scale.setScalar(p * 1.15);
        } else {
          parts.relayPulse.scale.setScalar(0.001);
        }
      }
      break;
    }

    case 'target_promoter': {
      // Activated TF docks into DNA groove & transcription ripples expand outward
      if (parts.tfCore) {
        parts.tfCore.position.y = THREE.MathUtils.lerp(1.65, 0.42, p);
        parts.tfCore.rotation.y = elapsed * (1.2 + p * 2.0);
      }
      if (parts.responseWaves) {
        for (let i = 0; i < parts.responseWaves.length; i++) {
          const ring = parts.responseWaves[i];
          if (p > 0.15) {
            const phase = (elapsed * 0.9 + i * 0.5) % 1;
            ring.position.x = (phase - 0.5) * 3.0;
            ring.scale.setScalar(p * (0.65 + phase * 1.1));
            (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.75 * p;
          } else {
            ring.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'atp_node': {
      // Rotary F0/F1 turbine spins rapidly on catalysis burst
      if (parts.atpRotor) {
        parts.atpRotor.rotation.y += dt * (1.8 + pulse * 14.0) * motionScale;
      }
      break;
    }

    case 'misfolded_protein': {
      // Fractures outward and dissolves into recycled amino acids over ~0.9s on Degrade
      if (parts.shards) {
        const inv = Math.max(0.001, 1 - p);
        for (let i = 0; i < parts.shards.length; i++) {
          const sh = parts.shards[i];
          const a = i * 1.6;
          sh.position.x += Math.cos(a) * p * dt * 2.4;
          sh.position.y += (0.5 + i * 0.25) * p * dt * 2.2;
          sh.rotation.x += dt * p * 7.5;
          sh.scale.setScalar(inv);
        }
        handle.coreGroup.visible = p < 0.96;
      }
      break;
    }

    // ================= EXPANSION 1 ANIMATIONS =================
    case 'pyruvate_carrier': {
      if (parts.mpcLeftGate && parts.mpcRightGate) {
        const spread = THREE.MathUtils.lerp(0.46, 0.94, p);
        parts.mpcLeftGate.position.x = -spread;
        parts.mpcRightGate.position.x = spread;
        parts.mpcLeftGate.rotation.z = THREE.MathUtils.lerp(-0.18, 0.28, p);
        parts.mpcRightGate.rotation.z = THREE.MathUtils.lerp(0.18, -0.28, p);
      }
      if (parts.pyruvateCrystals) {
        for (let i = 0; i < parts.pyruvateCrystals.length; i++) {
          const c = parts.pyruvateCrystals[i];
          if (p > 0.08) {
            const phase = (elapsed * 1.2 + i * 0.33) % 1;
            c.position.set(Math.sin(phase * Math.PI * 2) * 0.16, THREE.MathUtils.lerp(1.5, -1.2, phase), 0);
            c.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.15 + 0.001);
            c.rotation.y = elapsed * 3.2 + i;
          } else {
            c.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'tca_hub': {
      if (parts.tcaRing) {
        parts.tcaRing.rotation.z += dt * (0.45 + p * 2.8 + pulse * 5.0) * motionScale;
      }
      if (parts.nadhOrbs) {
        for (let i = 0; i < parts.nadhOrbs.length; i++) {
          const orb = parts.nadhOrbs[i];
          if (p > 0.1) {
            const ang = elapsed * 2.4 + (i / parts.nadhOrbs.length) * Math.PI * 2;
            const r = 1.48 + Math.sin(elapsed * 3.0 + i) * 0.18;
            orb.position.set(Math.cos(ang) * r, Math.sin(ang) * 0.65, Math.sin(ang) * r);
            orb.scale.setScalar(p * 1.05);
          } else {
            orb.scale.setScalar(0.001);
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
            const phase = (elapsed * 1.35 + i * 0.25) % 1;
            orb.position.set(-0.35 + i * 0.36, THREE.MathUtils.lerp(-0.75, 1.85, phase), 0.32);
            orb.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.2 + 0.001);
          } else {
            orb.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'etc_complex_iii': {
      if (parts.cytCOrb) {
        const speed = 1.2 + p * 3.4;
        const arc = Math.sin(elapsed * speed * motionScale);
        parts.cytCOrb.position.set(arc * 1.05, 1.05 + Math.cos(arc * 1.4) * 0.42, 0.24);
        parts.cytCOrb.scale.setScalar(1 + p * 0.25);
      }
      if (parts.protonSpheres) {
        for (let i = 0; i < parts.protonSpheres.length; i++) {
          const orb = parts.protonSpheres[i];
          if (p > 0.08) {
            const phase = (elapsed * 1.25 + i * 0.33) % 1;
            orb.position.set((i - 1) * 0.55, THREE.MathUtils.lerp(-0.5, 1.7, phase), -0.2);
            orb.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.15 + 0.001);
          } else {
            orb.scale.setScalar(0.001);
          }
        }
      }
      break;
    }

    case 'etc_complex_iv': {
      if (parts.o2Pair) {
        parts.o2Pair.position.y = THREE.MathUtils.lerp(1.95, 0.85, p);
        parts.o2Pair.rotation.y = elapsed * (1.2 + p * 3.0);
        parts.o2Pair.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.35, p));
      }
      if (parts.waterDrops) {
        for (let i = 0; i < parts.waterDrops.length; i++) {
          const drop = parts.waterDrops[i];
          if (p > 0.15) {
            const phase = (elapsed * 1.1 + i * 0.33) % 1;
            const a = i * 2.1 + elapsed;
            drop.position.set(Math.cos(a) * (0.45 + phase * 0.6), 0.7 + phase * 1.45, Math.sin(a) * (0.45 + phase * 0.6));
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
        parts.antRocker.rotation.z = Math.sin(elapsed * (1.2 + p * 4.5) * motionScale) * (0.1 + p * 0.25);
      }
      if (parts.antAtpOrb && parts.antAdpOrb) {
        const phase = (elapsed * (0.5 + p * 1.2)) % 1;
        parts.antAtpOrb.position.set(0, THREE.MathUtils.lerp(-1.1, 1.85, p > 0.1 ? phase : 0), 0);
        parts.antAtpOrb.scale.setScalar(0.85 + p * 0.45);
        parts.antAdpOrb.position.set(0.68, THREE.MathUtils.lerp(1.3, -1.2, p > 0.1 ? phase : 0), 0);
      }
      break;
    }

    // ================= EXPANSION 2 ANIMATIONS =================
    case 'ubiquitin_ligase': {
      if (parts.e3Arm) {
        parts.e3Arm.rotation.z = THREE.MathUtils.lerp(-0.35, 0.08, p) + Math.sin(elapsed * 3.0) * 0.06 * p;
      }
      if (parts.ubBeads) {
        for (let i = 0; i < parts.ubBeads.length; i++) {
          const threshold = i * 0.14;
          const bProg = Math.max(0.001, Math.min(1, (p - threshold) / 0.32));
          parts.ubBeads[i].scale.setScalar(bProg);
          parts.ubBeads[i].rotation.y = elapsed * 2.5 + i;
        }
      }
      break;
    }

    case 'proteasome_barrel': {
      if (parts.protCap) {
        parts.protCap.rotation.y += dt * (1.2 + p * 7.5 + pulse * 8.0) * motionScale;
      }
      if (parts.protSubstrate) {
        parts.protSubstrate.position.y = THREE.MathUtils.lerp(1.85, 0.1, p);
        parts.protSubstrate.scale.setScalar(Math.max(0.001, 1 - p * 0.92));
        parts.protSubstrate.rotation.y = elapsed * (1.5 + p * 6.0);
      }
      if (parts.protPeptides) {
        for (let i = 0; i < parts.protPeptides.length; i++) {
          const pep = parts.protPeptides[i];
          if (p > 0.15) {
            const phase = (elapsed * 1.15 + i * 0.2) % 1;
            const a = i * 1.25;
            pep.position.set(Math.cos(a) * (0.25 + phase * 0.85), -0.8 - phase * 0.95, Math.sin(a) * (0.25 + phase * 0.85));
            pep.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.25 + 0.001);
            pep.rotation.x = elapsed * 4.0 + i;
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
          const a = elapsed * 3.8 + i * 1.57;
          sp.position.set(Math.cos(a) * 1.15, Math.sin(a * 1.4) * 0.85, Math.sin(a) * 0.95);
          sp.scale.setScalar(sparkAmp);
        }
      }
      if (parts.pinkBeacons) {
        for (let i = 0; i < parts.pinkBeacons.length; i++) {
          const a = (i / parts.pinkBeacons.length) * Math.PI * 2;
          const dist = THREE.MathUtils.lerp(1.9, 0.88, p);
          parts.pinkBeacons[i].position.set(Math.cos(a) * dist, Math.sin(a) * dist * 0.72, Math.sin(a * 2) * 0.45);
          parts.pinkBeacons[i].scale.setScalar(THREE.MathUtils.lerp(0.3, 1.05, p));
          parts.pinkBeacons[i].rotation.y = elapsed * 2.4 + i;
        }
      }
      break;
    }

    case 'autophagosome_cup': {
      if (parts.phagophoreLeft && parts.phagophoreRight) {
        const sep = THREE.MathUtils.lerp(0.58, 0.0, p);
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
          m.rotation.y = elapsed * 2.2 + i;
        }
      }
      break;
    }

    case 'vatpase_pump': {
      if (parts.vatpCrown) {
        parts.vatpCrown.rotation.y += dt * (1.2 + p * 8.0 + pulse * 9.0) * motionScale;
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
            const phase = (elapsed * 1.4 + i * 0.25) % 1;
            orb.position.set(Math.sin(i * 1.7) * 0.22, THREE.MathUtils.lerp(1.4, -0.45, phase), Math.cos(i * 1.7) * 0.22);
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
        const sep = THREE.MathUtils.lerp(1.12, 0.14, p);
        parts.fusionAuto.position.x = -sep;
        parts.fusionLyso.position.x = sep;
        const fusedScale = 1 + p * 0.24 + Math.sin(elapsed * 3.4) * 0.04 * p;
        parts.fusionAuto.scale.setScalar(fusedScale);
        parts.fusionLyso.scale.setScalar(fusedScale);
      }
      if (parts.recycledNutrients) {
        for (let i = 0; i < parts.recycledNutrients.length; i++) {
          const orb = parts.recycledNutrients[i];
          if (p > 0.15) {
            const phase = (elapsed * 0.95 + i * 0.16) % 1;
            const a = (i / parts.recycledNutrients.length) * Math.PI * 2 + elapsed * 0.6;
            const r = 0.6 + phase * 1.45;
            orb.position.set(Math.cos(a) * r, (phase - 0.3) * 1.6, Math.sin(a) * r);
            orb.scale.setScalar(p * Math.sin(phase * Math.PI) * 1.2 + 0.001);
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
        parts.supplyChannelRing.rotation.z = elapsed * (0.6 + p * 1.8) * motionScale;
        parts.supplyChannelRing.scale.setScalar(1 + p * 0.16);
      }
      if (parts.supplyCargoOrbs) {
        for (let i = 0; i < parts.supplyCargoOrbs.length; i++) {
          const orb = parts.supplyCargoOrbs[i];
          const speed = 0.45 + p * 1.15;
          const phase = (elapsed * speed + i * 0.25) % 1;
          orb.position.set(
            Math.sin(phase * Math.PI * 2 + i) * 0.18,
            1.15 - phase * 1.85,
            Math.cos(phase * Math.PI * 2 + i) * 0.18
          );
          orb.scale.setScalar(0.75 + p * 0.45);
        }
      }
      break;
    }

    case 'glucose_shuttle': {
      if (parts.supplyChannelRing) {
        parts.supplyChannelRing.rotation.y = elapsed * (0.9 + p * 2.1) * motionScale;
        parts.supplyChannelRing.rotation.x = Math.sin(elapsed * 1.3) * 0.25;
      }
      if (parts.supplyCargoOrbs) {
        for (let i = 0; i < parts.supplyCargoOrbs.length; i++) {
          const orb = parts.supplyCargoOrbs[i];
          const a = elapsed * (1.2 + p * 2.2) + (i / parts.supplyCargoOrbs.length) * Math.PI * 2;
          const r = 0.42 + p * 0.55;
          orb.position.set(Math.cos(a) * r, Math.sin(a * 1.5) * 0.45, Math.sin(a) * r);
          orb.rotation.y = elapsed * 2;
        }
      }
      break;
    }

    case 'respiration_hub': {
      if (parts.supplyTurbine) {
        parts.supplyTurbine.rotation.y += dt * (1.2 + p * 5.2) * motionScale;
      }
      if (parts.supplyCargoOrbs) {
        for (let i = 0; i < parts.supplyCargoOrbs.length; i++) {
          const orb = parts.supplyCargoOrbs[i];
          const phase = (elapsed * (0.55 + p * 1.25) + i * 0.25) % 1;
          const a = elapsed * 1.5 + i * 1.57;
          const r = 0.65 + phase * 0.65;
          orb.position.set(Math.cos(a) * r, 0.35 + phase * 1.55, Math.sin(a) * r);
          orb.scale.setScalar((0.55 + p * 0.65) * Math.sin(phase * Math.PI) + 0.15);
        }
      }
      break;
    }
  }
}
