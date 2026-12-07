import * as THREE from 'three';
import type { OrganelleDef } from '../types/game';
import type { BioTextureLibrary } from './proceduralTextures';
import { getLobbyFloorHeight } from '../engine/topology';

export interface OrganelleMeshHandle {
  id: OrganelleDef['id'];
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  beaconRing: THREE.Mesh;
  animatedParts: THREE.Object3D[];
}

function addContactShadow(
  parent: THREE.Group,
  radius: number,
  textures: BioTextureLibrary,
  yOffset: number,
  accentHex: number
): void {
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowTexture,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(radius * 1.15, 24), shadowMat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = yOffset;
  parent.add(disc);

  // Delicate translucent actin anchor filament showing vertical elevation above sculpted cytosol basin
  const tetherLen = Math.max(0.4, -yOffset - radius * 0.42);
  if (tetherLen > 0.8) {
    const tether = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.14, tetherLen, 6, 1, true),
      new THREE.MeshBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    tether.position.y = yOffset + tetherLen * 0.5;
    parent.add(tether);
  }
}

/**
 * Builds composite 3-12 part procedural 3D organelles with organic geometry,
 * varied roughness/metalness, distinct palettes, and glowing mission portal rings.
 */
export function buildOrganelleModel(
  def: OrganelleDef,
  textures: BioTextureLibrary,
  missionCompleted: boolean
): OrganelleMeshHandle {
  const group = new THREE.Group();
  group.position.set(def.position.x, def.position.y, def.position.z);
  const animatedParts: THREE.Object3D[] = [];

  // Ground contact shadow & delicate cytoskeletal anchor tether flush with sculpted floor topology
  const floorY = getLobbyFloorHeight(def.position.x, def.position.z);
  addContactShadow(group, def.radius * 0.92, textures, floorY - def.position.y + 0.08, def.hexColor);

  switch (def.id) {
    case 'nucleus': {
      // 1. Primary translucent nuclear envelope shell (faceted stylized low-poly icosahedron)
      const envGeo = new THREE.IcosahedronGeometry(5.6, 2);
      const envMat = new THREE.MeshStandardMaterial({
        color: 0x4b3699,
        roughness: 0.32,
        metalness: 0.08,
        transparent: true,
        opacity: 0.62,
        bumpMap: textures.membraneBump,
        bumpScale: 0.14,
        flatShading: true,
      });
      const envelope = new THREE.Mesh(envGeo, envMat);
      envelope.renderOrder = 2;
      group.add(envelope);

      // 2. Inner luminous nucleolus core
      const nucleolus = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.1, 1),
        new THREE.MeshStandardMaterial({
          color: 0xf5b942,
          emissive: 0xd97706,
          emissiveIntensity: missionCompleted ? 0.95 : 0.6,
          roughness: 0.68,
          metalness: 0.12,
          flatShading: true,
        })
      );
      group.add(nucleolus);
      animatedParts.push(nucleolus);

      // 3. Swirling chromatin fiber ribbons inside the nucleus
      const chromatinGroup = new THREE.Group();
      const chromatinMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0x92400e,
        emissiveIntensity: 0.45,
        roughness: 0.55,
        metalness: 0.15,
      });
      for (let i = 0; i < 4; i++) {
        const pts: THREE.Vector3[] = [];
        for (let t = 0; t <= 22; t++) {
          const a = (t / 22) * Math.PI * 3.5 + i * 1.5;
          const rad = 2.9 + Math.sin(t * 0.7 + i) * 0.9;
          pts.push(
            new THREE.Vector3(
              Math.cos(a) * rad,
              Math.sin(t * 0.45 + i * 1.2) * 2.7,
              Math.sin(a) * rad
            )
          );
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.15, 6, false), chromatinMat);
        chromatinGroup.add(tube);
      }
      group.add(chromatinGroup);
      animatedParts.push(chromatinGroup);

      // 4. Octagonal Nuclear Pore Complexes studded around the nuclear envelope
      const poreGeo = new THREE.TorusGeometry(0.55, 0.16, 6, 8);
      const poreMat = new THREE.MeshStandardMaterial({
        color: 0x5cd6c8,
        emissive: 0x1e7e7a,
        emissiveIntensity: missionCompleted ? 0.85 : 0.48,
        roughness: 0.25,
        metalness: 0.35,
      });
      const poreDirs = [
        [0, 0, 1], [0.7, 0.2, 0.68], [-0.7, 0.25, 0.68], [0, 0.68, 0.72],
        [0.85, -0.2, 0.45], [-0.85, -0.18, 0.45], [0.4, 0.85, 0.2], [-0.45, 0.8, -0.25],
        [0.6, 0.1, -0.78], [-0.6, 0.15, -0.78], [0, -0.35, 0.92], [0.95, 0.25, -0.1],
      ];
      for (const [dx, dy, dz] of poreDirs) {
        const dir = new THREE.Vector3(dx, dy, dz).normalize();
        const pore = new THREE.Mesh(poreGeo, poreMat);
        pore.position.copy(dir).multiplyScalar(5.55);
        pore.lookAt(dir.clone().multiplyScalar(8));
        group.add(pore);
      }
      break;
    }

    case 'rough_er': {
      // Stacked undulating coral cisternae ribbons + instanced teal ribosomes
      const cistMat = new THREE.MeshStandardMaterial({
        color: 0xc9604b,
        roughness: 0.52,
        metalness: 0.08,
        bumpMap: textures.organelleOrganicBump,
        bumpScale: 0.1,
        flatShading: true,
      });
      const riboGeo = new THREE.DodecahedronGeometry(0.22, 0);
      const riboMat = new THREE.MeshStandardMaterial({
        color: 0x38d9b8,
        emissive: 0x115e59,
        emissiveIntensity: 0.38,
        roughness: 0.22,
        metalness: 0.25,
      });
      const riboMatrices: THREE.Matrix4[] = [];
      const dummy = new THREE.Object3D();

      for (let layer = 0; layer < 5; layer++) {
        const radius = 2.6 + layer * 0.82;
        const arcPts: THREE.Vector3[] = [];
        for (let i = 0; i <= 14; i++) {
          const theta = -1.15 + (i / 14) * 2.3;
          const wobble = Math.sin(i * 1.1 + layer) * 0.35;
          arcPts.push(
            new THREE.Vector3(
              Math.cos(theta) * (radius + wobble) - 2.2,
              (layer - 2) * 0.72 + Math.cos(i * 0.8) * 0.22,
              Math.sin(theta) * (radius + wobble)
            )
          );
        }
        const curve = new THREE.CatmullRomCurve3(arcPts);
        const sheet = new THREE.Mesh(new THREE.TubeGeometry(curve, 26, 0.34, 7, false), cistMat);
        sheet.scale.set(1, 1.55, 1);
        group.add(sheet);

        // Place ribosomes along outer face
        for (let r = 1; r < 14; r += 2) {
          const pt = curve.getPoint(r / 14);
          dummy.position.set(pt.x, pt.y * 1.55 + 0.36, pt.z + 0.28);
          dummy.scale.setScalar(0.85 + ((layer + r) % 3) * 0.14);
          dummy.updateMatrix();
          riboMatrices.push(dummy.matrix.clone());
        }
      }

      const riboInst = new THREE.InstancedMesh(riboGeo, riboMat, riboMatrices.length);
      riboMatrices.forEach((m, i) => riboInst.setMatrixAt(i, m));
      riboInst.instanceMatrix.needsUpdate = true;
      riboInst.computeBoundingSphere();
      group.add(riboInst);
      break;
    }

    case 'smooth_er': {
      const tubuleMat = new THREE.MeshStandardMaterial({
        color: 0xd98a5b,
        roughness: 0.36,
        metalness: 0.12,
        bumpMap: textures.organelleOrganicBump,
        bumpScale: 0.08,
      });
      const nodeMat = new THREE.MeshStandardMaterial({
        color: 0xf4c078,
        roughness: 0.65,
        metalness: 0.05,
        flatShading: true,
      });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -1.2, 0),
          new THREE.Vector3(Math.cos(a) * 1.9, (i % 2 === 0 ? 1 : -0.4) * 1.1, Math.sin(a) * 1.9),
          new THREE.Vector3(Math.cos(a + 0.7) * 3.1, (i % 2 === 0 ? -0.3 : 1.4), Math.sin(a + 0.7) * 3.1),
        ]);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.38, 8, false), tubuleMat);
        group.add(tube);
        const cap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 0), nodeMat);
        cap.position.copy(curve.getPoint(1));
        group.add(cap);
      }
      break;
    }

    case 'golgi': {
      // Polarized stacked crescent cisternae (cis -> medial -> trans) + budding secretory vesicles
      const colors = [0x1f7a68, 0x2a947c, 0x35b092, 0x46cca8, 0x63e6be];
      for (let i = 0; i < 5; i++) {
        const pts: THREE.Vector3[] = [];
        const span = 2.6 + Math.sin((i / 4) * Math.PI) * 1.2;
        for (let s = 0; s <= 12; s++) {
          const u = (s / 12) * 2 - 1;
          pts.push(
            new THREE.Vector3(
              u * span,
              (i - 2) * 0.75,
              Math.cos(u * 1.35) * 1.45 - 0.8 + i * 0.35
            )
          );
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const mat = new THREE.MeshStandardMaterial({
          color: colors[i],
          roughness: 0.3 + i * 0.08,
          metalness: 0.1,
          flatShading: true,
        });
        const sac = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.36, 7, false), mat);
        sac.scale.set(1, 0.72, 1.35);
        group.add(sac);
      }
      // Budding vesicles orbiting the trans face
      const vesGroup = new THREE.Group();
      const vesMat = new THREE.MeshStandardMaterial({
        color: 0x63e6be,
        emissive: 0x10b981,
        emissiveIntensity: missionCompleted ? 0.75 : 0.4,
        roughness: 0.2,
        metalness: 0.15,
      });
      for (let v = 0; v < 6; v++) {
        const ves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42 + (v % 2) * 0.16, 1), vesMat);
        const ang = (v / 6) * Math.PI * 2;
        ves.position.set(Math.cos(ang) * 3.5, Math.sin(v * 1.3) * 1.4, Math.sin(ang) * 2.2 + 1.8);
        vesGroup.add(ves);
      }
      group.add(vesGroup);
      animatedParts.push(vesGroup);
      break;
    }

    case 'mitochondria': {
      // Cluster of 2 hero sculpted mitochondria with translucent outer capsule + glowing folded cristae
      const outerMat = new THREE.MeshStandardMaterial({
        color: 0xd97724,
        roughness: 0.28,
        metalness: 0.1,
        transparent: true,
        opacity: 0.52,
        bumpMap: textures.organelleOrganicBump,
        bumpScale: 0.12,
      });
      const cristaeMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xb45309,
        emissiveIntensity: missionCompleted ? 0.9 : 0.6,
        roughness: 0.58,
        metalness: 0.2,
      });

      const offsets: Array<[number, number, number, number, number]> = [
        [0, 0.4, 0, 0.2, 0.4],
        [-1.8, -1.2, 2.1, -0.35, 1.35],
      ];
      offsets.forEach(([ox, oy, oz, rx, ry]) => {
        const sub = new THREE.Group();
        sub.position.set(ox, oy, oz);
        sub.rotation.set(rx, ry, 0.18);
        const hull = new THREE.Mesh(new THREE.CapsuleGeometry(1.45, 3.6, 8, 14), outerMat);
        hull.rotation.z = Math.PI / 2;
        hull.renderOrder = 2;
        sub.add(hull);

        // Zigzag inner cristae tube
        const cPts: THREE.Vector3[] = [];
        for (let k = 0; k <= 14; k++) {
          const t = (k / 14) * 2 - 1;
          cPts.push(new THREE.Vector3(t * 2.2, (k % 2 === 0 ? 1 : -1) * 0.72, Math.sin(k) * 0.35));
        }
        const cristae = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cPts), 40, 0.22, 6, false),
          cristaeMat
        );
        sub.add(cristae);
        group.add(sub);
        animatedParts.push(sub);
      });
      break;
    }

    case 'ribosomes': {
      // Cluster of enlarged hero 80S ribosome complexes (60S + 40S subunits + mRNA thread)
      const largeMat = new THREE.MeshStandardMaterial({
        color: 0x269b86,
        roughness: 0.42,
        metalness: 0.12,
        flatShading: true,
      });
      const smallMat = new THREE.MeshStandardMaterial({
        color: 0x62e3ca,
        roughness: 0.68,
        metalness: 0.08,
        flatShading: true,
      });
      const strandPts: THREE.Vector3[] = [];
      for (let i = 0; i < 4; i++) {
        const rx = (i - 1.5) * 1.85;
        const ry = Math.sin(i * 1.4) * 0.6;
        const rz = Math.cos(i * 1.1) * 0.9;
        strandPts.push(new THREE.Vector3(rx, ry, rz));

        const ribo = new THREE.Group();
        ribo.position.set(rx, ry, rz);
        const large = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), largeMat);
        large.position.y = 0.42;
        large.scale.set(1.15, 0.9, 1.0);
        const small = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), smallMat);
        small.position.y = -0.32;
        ribo.add(large, small);
        group.add(ribo);
        animatedParts.push(ribo);
      }
      const mrnaTube = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandPts), 24, 0.12, 6, false),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.55,
          roughness: 0.3,
        })
      );
      group.add(mrnaTube);
      break;
    }

    case 'lysosomes': {
      // Acidic translucent crimson vesicle packed with enzymatic hydrolase granules
      const shell = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.6, 2),
        new THREE.MeshStandardMaterial({
          color: 0xb9384f,
          roughness: 0.25,
          metalness: 0.1,
          transparent: true,
          opacity: 0.58,
          flatShading: true,
        })
      );
      shell.renderOrder = 2;
      group.add(shell);

      const enzymeGroup = new THREE.Group();
      const enzMat = new THREE.MeshStandardMaterial({
        color: 0xfda4af,
        emissive: 0x9f1239,
        emissiveIntensity: 0.55,
        roughness: 0.62,
        metalness: 0.15,
      });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), enzMat);
        g.position.set(Math.cos(a) * 1.15, ((i % 3) - 1) * 0.72, Math.sin(a) * 1.15);
        enzymeGroup.add(g);
      }
      group.add(enzymeGroup);
      animatedParts.push(enzymeGroup);
      break;
    }

    case 'proteasomes': {
      // Three 26S proteasome stacked barrel complexes with 19S regulatory caps
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xe07a5f,
        roughness: 0.38,
        metalness: 0.28,
      });
      const capMat = new THREE.MeshStandardMaterial({
        color: 0x6366f1,
        emissive: 0x3730a3,
        emissiveIntensity: 0.45,
        roughness: 0.65,
        metalness: 0.15,
        flatShading: true,
      });
      for (let b = 0; b < 3; b++) {
        const barrel = new THREE.Group();
        barrel.position.set((b - 1) * 2.1, (b === 1 ? 0.7 : -0.3), (b % 2) * 1.1);
        barrel.rotation.z = (b - 1) * 0.22;
        for (let r = 0; r < 4; r++) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.22, 6, 10), ringMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = (r - 1.5) * 0.48;
          barrel.add(ring);
        }
        const topCap = new THREE.Mesh(new THREE.ConeGeometry(0.92, 0.9, 7), capMat);
        topCap.position.y = 1.35;
        const botCap = new THREE.Mesh(new THREE.ConeGeometry(0.92, 0.9, 7), capMat);
        botCap.rotation.x = Math.PI;
        botCap.position.y = -1.35;
        barrel.add(topCap, botCap);
        group.add(barrel);
        animatedParts.push(barrel);
      }
      break;
    }

    case 'endosomes': {
      // Multivesicular sorting endosome with orbiting cerulean transport vesicles
      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.3, 2),
        new THREE.MeshStandardMaterial({
          color: 0x2b9ed8,
          roughness: 0.24,
          metalness: 0.12,
          transparent: true,
          opacity: 0.56,
          flatShading: true,
        })
      );
      core.renderOrder = 2;
      group.add(core);
      const orbitGroup = new THREE.Group();
      const vesMat = new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x0369a1,
        emissiveIntensity: 0.45,
        roughness: 0.55,
      });
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const v = new THREE.Mesh(new THREE.IcosahedronGeometry(0.52, 1), vesMat);
        v.position.set(Math.cos(ang) * 3.1, Math.sin(i * 1.7) * 1.1, Math.sin(ang) * 3.1);
        orbitGroup.add(v);
      }
      group.add(orbitGroup);
      animatedParts.push(orbitGroup);
      break;
    }

    case 'cytoskeleton': {
      // Centrosome hub radiating microtubule beams + walking motor vesicle
      const hubMat = new THREE.MeshStandardMaterial({
        color: 0x5cd6c8,
        emissive: 0x0f766e,
        emissiveIntensity: 0.55,
        roughness: 0.35,
        metalness: 0.3,
      });
      const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.2, 9), hubMat);
      const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.2, 9), hubMat);
      c2.rotation.z = Math.PI / 2;
      c2.position.set(1.1, 0.3, 0.6);
      group.add(c1, c2);

      const spokeMat = new THREE.MeshStandardMaterial({
        color: 0x3898a8,
        roughness: 0.62,
        metalness: 0.15,
      });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 6.2, 7), spokeMat);
        spoke.rotation.z = Math.PI / 2;
        spoke.rotation.y = a;
        group.add(spoke);
      }
      animatedParts.push(c1);
      break;
    }

    case 'plasma_membrane': {
      // Hero embedded transmembrane receptor dock along the translucent plasma membrane frontier
      const archMat = new THREE.MeshStandardMaterial({
        color: 0x1d7ea8,
        roughness: 0.3,
        metalness: 0.12,
        transparent: true,
        opacity: 0.65,
        bumpMap: textures.membraneBump,
        bumpScale: 0.12,
      });
      const arch = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.65, 10, 24, Math.PI), archMat);
      arch.position.y = -1.2;
      group.add(arch);

      const recMat = new THREE.MeshStandardMaterial({
        color: missionCompleted ? 0x38bdf8 : 0x64748b,
        emissive: missionCompleted ? 0x0284c7 : 0x1e293b,
        emissiveIntensity: missionCompleted ? 0.95 : 0.25,
        roughness: 0.28,
        metalness: 0.32,
      });
      for (const side of [-1.2, 1.2]) {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 3.8, 10), recMat);
        stalk.position.set(side, 0.2, 0);
        const cup = new THREE.Mesh(new THREE.ConeGeometry(0.88, 1.1, 8), recMat);
        cup.rotation.x = Math.PI;
        cup.position.set(side, 2.3, 0);
        group.add(stalk, cup);
      }
      if (missionCompleted) {
        const ligand = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.75, 0),
          new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            emissive: 0xf59e0b,
            emissiveIntensity: 1.0,
            roughness: 0.2,
          })
        );
        ligand.position.set(0, 2.8, 0);
        group.add(ligand);
        animatedParts.push(ligand);
      }
      break;
    }
  }

  // Mission Portal Beacon Ring at bottom of organelle
  const hasPlayable = def.missionIds.includes('from-gene-to-signal');
  const beaconMat = new THREE.MeshStandardMaterial({
    color: hasPlayable ? 0x5cd6c8 : def.hexColor,
    emissive: hasPlayable ? 0x2dd4bf : def.hexColor,
    emissiveIntensity: hasPlayable ? (missionCompleted ? 0.95 : 0.72) : 0.28,
    roughness: 0.3,
    metalness: 0.2,
    transparent: true,
    opacity: hasPlayable ? 0.85 : 0.45,
  });
  const beaconRing = new THREE.Mesh(
    new THREE.TorusGeometry(def.radius * 0.78, 0.14, 8, 28),
    beaconMat
  );
  beaconRing.rotation.x = Math.PI / 2;
  beaconRing.position.y = -def.position.y + 0.25;
  group.add(beaconRing);

  // Invisible simplified raycast hit proxy sphere on layer 1 for fast raycasting
  const hitProxy = new THREE.Mesh(
    new THREE.SphereGeometry(def.radius * 0.92, 12, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.userData = {
    kind: 'organelle',
    organelleId: def.id,
  };
  group.add(hitProxy);

  return {
    id: def.id,
    group,
    hitProxy,
    beaconRing,
    animatedParts,
  };
}
