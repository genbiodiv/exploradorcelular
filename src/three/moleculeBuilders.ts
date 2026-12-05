import * as THREE from 'three';
import type { MoleculeEntity } from '../types/game';
import type { BioTextureLibrary } from './proceduralTextures';

export interface MoleculeMeshHandle {
  entityId: string;
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  haloRing: THREE.Mesh;
  coreGroup: THREE.Group;
}

/**
 * Builds scientifically inspired composite 3D molecular complexes for every station
 * in the "From Gene to Signal" Molecular Labyrinth.
 */
export function buildMoleculeModel(
  entity: MoleculeEntity,
  textures: BioTextureLibrary
): MoleculeMeshHandle {
  const group = new THREE.Group();
  group.position.set(entity.position.x, entity.position.y, entity.position.z);

  const coreGroup = new THREE.Group();
  group.add(coreGroup);

  // Soft contact shadow directly on the labyrinth floor (y = 0.02 world)
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.75, 20),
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
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.08, 8, 28), haloMat);
  haloRing.rotation.x = Math.PI / 2;
  haloRing.position.y = -entity.position.y + 0.14;
  group.add(haloRing);

  switch (entity.visualKind) {
    case 'chromatin_gene': {
      // DNA double helix wrapped around 3 histone octamer spools
      const histoneMat = new THREE.MeshStandardMaterial({
        color: 0x7c5ce6,
        roughness: 0.55,
        metalness: 0.15,
        flatShading: true,
      });
      const dnaMatA = new THREE.MeshStandardMaterial({
        color: 0xf5b942,
        emissive: 0xb45309,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.2,
      });
      const dnaMatB = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 0.4,
        roughness: 0.25,
        metalness: 0.2,
      });

      for (let h = -1; h <= 1; h++) {
        const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.42, 10), histoneMat);
        spool.position.set(h * 0.75, h * 0.45, 0);
        spool.rotation.z = 0.45;
        coreGroup.add(spool);
      }

      const ptsA: THREE.Vector3[] = [];
      const ptsB: THREE.Vector3[] = [];
      for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * Math.PI * 3;
        const y = (i / 24 - 0.5) * 2.5;
        ptsA.push(new THREE.Vector3(Math.cos(t) * 1.05, y, Math.sin(t) * 1.05));
        ptsB.push(new THREE.Vector3(Math.cos(t + Math.PI) * 1.05, y, Math.sin(t + Math.PI) * 1.05));
      }
      coreGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 36, 0.09, 6, false), dnaMatA),
        new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 36, 0.09, 6, false), dnaMatB)
      );
      break;
    }

    case 'rna_polymerase': {
      // Multi-subunit crab-claw RNA Pol II holoenzyme straddling DNA
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        roughness: 0.35,
        metalness: 0.2,
        flatShading: true,
      });
      const tfMat = new THREE.MeshStandardMaterial({
        color: 0x93c5fd,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.35,
        roughness: 0.65,
      });
      const mainLobe = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), bodyMat);
      mainLobe.scale.set(1.2, 0.85, 0.9);
      const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.24, 7, 14, Math.PI * 1.35), bodyMat);
      clamp.position.y = 0.35;
      const tf1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), tfMat);
      tf1.position.set(-1.05, -0.35, 0.4);
      const tf2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), tfMat);
      tf2.position.set(1.05, 0.25, -0.3);
      coreGroup.add(mainLobe, clamp, tf1, tf2);
      break;
    }

    case 'pre_mrna': {
      // Single-stranded RNA ribbon with looping intron rings and 5' cap sphere
      const rnaPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        rnaPts.push(new THREE.Vector3((u - 0.5) * 2.8, Math.sin(u * Math.PI * 3) * 0.65, Math.cos(u * Math.PI * 2) * 0.45));
      }
      const strand = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rnaPts), 30, 0.11, 6, false),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.45,
          roughness: 0.3,
        })
      );
      const intronMat = new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        roughness: 0.62,
        metalness: 0.1,
      });
      const intron1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 6, 12), intronMat);
      intron1.position.set(-0.5, 0.65, 0.2);
      const intron2 = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.08, 6, 12), intronMat);
      intron2.position.set(0.6, -0.45, -0.2);
      const cap = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.34, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.55,
          roughness: 0.25,
        })
      );
      cap.position.set(-1.45, 0, 0.4);
      coreGroup.add(strand, intron1, intron2, cap);
      break;
    }

    case 'nuclear_pore': {
      // Monumental octagonal Nuclear Pore Complex gateway arch
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x5cd6c8,
        emissive: 0x0f766e,
        emissiveIntensity: 0.45,
        roughness: 0.28,
        metalness: 0.35,
      });
      const basketMat = new THREE.MeshStandardMaterial({
        color: 0x6366f1,
        roughness: 0.6,
        metalness: 0.15,
      });
      const outer = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.32, 8, 8), ringMat);
      const inner = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.16, 6, 8), basketMat);
      coreGroup.add(outer, inner);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 6), basketMat);
        spoke.position.set(Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0);
        spoke.rotation.z = a + Math.PI / 2;
        coreGroup.add(spoke);
      }
      break;
    }

    case 'ribosome_complex': {
      const large = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.05, 0),
        new THREE.MeshStandardMaterial({ color: 0x269b86, roughness: 0.4, metalness: 0.15, flatShading: true })
      );
      large.position.y = 0.52;
      large.scale.set(1.2, 0.9, 1.0);
      const small = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.72, 0),
        new THREE.MeshStandardMaterial({ color: 0x5eead4, roughness: 0.68, metalness: 0.08, flatShading: true })
      );
      small.position.y = -0.45;
      const mrna = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 3.0, 8),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5, roughness: 0.3 })
      );
      mrna.rotation.z = Math.PI / 2;
      coreGroup.add(large, small, mrna);
      break;
    }

    case 'srp_particle': {
      // Elongated curved SRP ribonucleoprotein clasping hydrophobic orange signal peptide
      const srpCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.2, -0.6, 0),
        new THREE.Vector3(-0.3, 0.7, 0.4),
        new THREE.Vector3(0.9, 0.4, -0.3),
        new THREE.Vector3(1.3, -0.5, 0.2),
      ]);
      const srpBody = new THREE.Mesh(
        new THREE.TubeGeometry(srpCurve, 22, 0.26, 8, false),
        new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xc2410c, emissiveIntensity: 0.42, roughness: 0.35 })
      );
      const peptide = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.48, 0.11, 36, 6, 2, 3),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xca8a04, emissiveIntensity: 0.5, roughness: 0.55 })
      );
      peptide.position.set(0, -0.15, 0.15);
      coreGroup.add(srpBody, peptide);
      break;
    }

    case 'sec61_translocon': {
      // Hourglass ER membrane channel pore embedded in a lipid disc
      const bilayer = new THREE.Mesh(
        new THREE.CylinderGeometry(1.7, 1.7, 0.24, 16),
        new THREE.MeshStandardMaterial({
          color: 0xc45b47,
          roughness: 0.55,
          transparent: true,
          opacity: 0.78,
        })
      );
      const pore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.68, 1.4, 10, 1, true),
        new THREE.MeshStandardMaterial({
          color: 0xfdba74,
          emissive: 0x9a3412,
          emissiveIntensity: 0.45,
          roughness: 0.28,
          metalness: 0.28,
          side: THREE.DoubleSide,
        })
      );
      const ringTop = new THREE.Mesh(
        new THREE.TorusGeometry(0.7, 0.16, 6, 12),
        new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.3, metalness: 0.2 })
      );
      ringTop.rotation.x = Math.PI / 2;
      ringTop.position.y = 0.68;
      coreGroup.add(bilayer, pore, ringTop);
      break;
    }

    case 'er_chaperone': {
      // Chaperone folding cage cradling a nascent protein coil
      const cageMat = new THREE.MeshStandardMaterial({
        color: 0xa78bfa,
        emissive: 0x5b21b6,
        emissiveIntensity: 0.42,
        roughness: 0.32,
        metalness: 0.22,
      });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const rib = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.25, 4, 8), cageMat);
        rib.position.set(Math.cos(a) * 0.92, 0, Math.sin(a) * 0.92);
        rib.rotation.z = Math.cos(a) * 0.25;
        coreGroup.add(rib);
      }
      const protein = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.52, 0.12, 40, 6, 2, 3),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45, roughness: 0.4 })
      );
      coreGroup.add(protein);
      break;
    }

    case 'golgi_stack': {
      const cols = [0x1f7a68, 0x2ca187, 0x34d399, 0x6ee7b7];
      cols.forEach((c, idx) => {
        const disc = new THREE.Mesh(
          new THREE.TorusGeometry(1.15 - idx * 0.1, 0.2, 7, 18, Math.PI * 1.45),
          new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 + idx * 0.07, metalness: 0.12 })
        );
        disc.rotation.x = Math.PI / 2;
        disc.position.y = (idx - 1.5) * 0.55;
        coreGroup.add(disc);
      });
      break;
    }

    case 'secretory_vesicle': {
      const shell = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.15, 2),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          roughness: 0.22,
          metalness: 0.12,
          transparent: true,
          opacity: 0.52,
          flatShading: true,
        })
      );
      shell.renderOrder = 2;
      const cargo = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.52, 0),
        new THREE.MeshStandardMaterial({
          color: 0x6ee7b7,
          emissive: 0x059669,
          emissiveIntensity: 0.65,
          roughness: 0.3,
        })
      );
      const kinesinFoot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.28, 0.9, 8),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.2 })
      );
      kinesinFoot.position.y = -1.2;
      coreGroup.add(shell, cargo, kinesinFoot);
      break;
    }

    case 'membrane_receptor': {
      // Y-shaped Transmembrane Receptor Dimer + floating golden extracellular ligand above
      const recMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.55,
        roughness: 0.28,
        metalness: 0.3,
      });
      for (const sx of [-0.55, 0.55]) {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.1, 8), recMat);
        stem.position.set(sx, 0, 0);
        const pocket = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.7, 8), recMat);
        pocket.rotation.x = Math.PI;
        pocket.position.set(sx, 1.15, 0);
        coreGroup.add(stem, pocket);
      }
      const ligand = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.48, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.85,
          roughness: 0.2,
        })
      );
      ligand.position.set(0, 1.95, 0);
      coreGroup.add(ligand);
      break;
    }

    case 'kinase_cascade': {
      // Three-tier Raf -> MEK -> ERK phosphorylation nodes linked by energy beams
      const colors = [0xfbbf24, 0xf97316, 0xe879f9];
      colors.forEach((col, i) => {
        const node = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.55, 0),
          new THREE.MeshStandardMaterial({
            color: col,
            emissive: col,
            emissiveIntensity: 0.45,
            roughness: 0.32,
            metalness: 0.2,
          })
        );
        node.position.set((i - 1) * 0.95, (i - 1) * 0.45, (i % 2) * 0.35);
        coreGroup.add(node);
      });
      const link = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8),
        new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xca8a04, emissiveIntensity: 0.6 })
      );
      link.rotation.z = -1.1;
      coreGroup.add(link);
      break;
    }

    case 'target_promoter': {
      // Radiant downstream DNA enhancer + transcription factor lock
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
          new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x7e22ce, emissiveIntensity: 0.65, roughness: 0.25 })
        ),
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixB), 28, 0.1, 6, false),
          new THREE.MeshStandardMaterial({ color: 0x5cd6c8, emissive: 0x0d9488, emissiveIntensity: 0.65, roughness: 0.25 })
        )
      );
      const tfCore = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 0),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.75, roughness: 0.25 })
      );
      tfCore.position.y = 1.05;
      coreGroup.add(tfCore);
      break;
    }

    case 'atp_node': {
      // Rotary F0/F1 Mitochondrial ATP Synthase turbine
      const rotorMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.68,
        roughness: 0.25,
        metalness: 0.35,
      });
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.5, 8), rotorMat);
      coreGroup.add(stalk);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const lobe = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), rotorMat);
        lobe.position.set(Math.cos(a) * 0.68, 0.55, Math.sin(a) * 0.68);
        coreGroup.add(lobe);
      }
      break;
    }

    case 'misfolded_protein': {
      // Tangled jagged crimson hydrophobic aggregate
      const aggMat = new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        emissive: 0x881337,
        emissiveIntensity: 0.5,
        roughness: 0.72,
        metalness: 0.08,
        flatShading: true,
      });
      const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.7, 0.2, 32, 6, 3, 5), aggMat);
      const shard1 = new THREE.Mesh(new THREE.TetrahedronGeometry(0.45, 0), aggMat);
      shard1.position.set(0.65, 0.45, 0.3);
      const shard2 = new THREE.Mesh(new THREE.TetrahedronGeometry(0.42, 0), aggMat);
      shard2.position.set(-0.6, -0.35, -0.3);
      coreGroup.add(knot, shard1, shard2);
      break;
    }
  }

  // Simplified invisible hit proxy for smooth center-crosshair raycasting
  const hitProxy = new THREE.Mesh(
    new THREE.SphereGeometry(2.15, 10, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.userData = {
    kind: 'molecule',
    entityId: entity.id,
  };
  group.add(hitProxy);

  return {
    entityId: entity.id,
    group,
    hitProxy,
    haloRing,
    coreGroup,
  };
}
