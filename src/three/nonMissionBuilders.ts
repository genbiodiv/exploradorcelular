import * as THREE from 'three';
import {
  NON_MISSION_STRUCTURES,
  type NonMissionStructureDef,
} from '../engine/colorAwakening';

export interface NonMissionStructureHandle {
  def: NonMissionStructureDef;
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  animatedParts: THREE.Object3D[];
}

/**
 * Builds sculpted multi-part 3D models for dedicated non-mission cellular structures
 * in the Living Cell Lobby. Each structure uses rich distinct sub-part colors so that
 * when inspected in the default Black & White Ink-on-Paper aesthetic, it bursts into
 * hand-painted multicolor with crisp black ink outlines.
 */
export function buildNonMissionStructures(): NonMissionStructureHandle[] {
  const handles: NonMissionStructureHandle[] = [];
  const hitProxyMat = new THREE.MeshBasicMaterial({ visible: false });

  for (const def of NON_MISSION_STRUCTURES) {
    const group = new THREE.Group();
    group.position.set(def.position.x, def.position.y, def.position.z);
    group.userData.__structureId = def.id;
    const animatedParts: THREE.Object3D[] = [];

    if (def.id === 'centrosome_pair') {
      // Orthogonal mother & daughter centriole barrels (9 microtubule triplets each) + glowing PCM halo
      const matBarrelA = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0x92400e,
        emissiveIntensity: 0.35,
        roughness: 0.32,
        metalness: 0.25,
      });
      const matBarrelB = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x155e75,
        emissiveIntensity: 0.35,
        roughness: 0.32,
        metalness: 0.25,
      });
      const matCore = new THREE.MeshStandardMaterial({
        color: 0xec4899,
        emissive: 0x831843,
        emissiveIntensity: 0.45,
        roughness: 0.28,
        metalness: 0.2,
      });

      const buildCentriole = (mat: THREE.MeshStandardMaterial) => {
        const cGroup = new THREE.Group();
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2;
          const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.2, 7), mat);
          rod.position.set(Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72);
          cGroup.add(rod);
        }
        const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.1, 8, 18), matCore);
        ringTop.rotation.x = Math.PI / 2;
        ringTop.position.y = 0.85;
        cGroup.add(ringTop);
        const ringBot = ringTop.clone();
        ringBot.position.y = -0.85;
        cGroup.add(ringBot);
        return cGroup;
      };

      const mother = buildCentriole(matBarrelA);
      mother.position.set(-0.95, 0.25, 0);
      mother.rotation.z = 0.18;
      group.add(mother);
      animatedParts.push(mother);

      const daughter = buildCentriole(matBarrelB);
      daughter.position.set(1.05, -0.2, 0.4);
      daughter.rotation.z = Math.PI / 2 - 0.15;
      daughter.rotation.y = 0.35;
      group.add(daughter);
      animatedParts.push(daughter);

      // Radiating pericentriolar γ-tubulin aster rays
      const rayMat = new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x581c87,
        emissiveIntensity: 0.4,
        roughness: 0.3,
      });
      for (let r = 0; r < 6; r++) {
        const ra = (r / 6) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 2.4, 6), rayMat);
        ray.position.set(Math.cos(ra) * 1.9, Math.sin(ra * 2) * 0.65, Math.sin(ra) * 1.9);
        ray.rotation.z = Math.PI / 2 - ra;
        group.add(ray);
      }
    } else if (def.id === 'peroxisomes') {
      // Cluster of 3 translucent-membrane peroxisomes with distinct geometric catalase crystal cores inside
      const shellColors = [0x10b981, 0x14b8a6, 0x38bdf8];
      const coreColors = [0xf59e0b, 0xf43f5e, 0xa855f7];
      const offsets: Array<[number, number, number, number]> = [
        [0, 0.4, 0, 1.45],
        [-1.65, -0.5, 0.9, 1.05],
        [1.55, -0.35, -0.85, 1.12],
      ];

      offsets.forEach(([ox, oy, oz, rad], idx) => {
        const pUnit = new THREE.Group();
        pUnit.position.set(ox, oy, oz);

        const membrane = new THREE.Mesh(
          new THREE.SphereGeometry(rad, 18, 14),
          new THREE.MeshStandardMaterial({
            color: shellColors[idx],
            emissive: shellColors[idx],
            emissiveIntensity: 0.25,
            transparent: true,
            opacity: 0.46,
            roughness: 0.22,
            depthWrite: false,
          })
        );
        pUnit.add(membrane);

        // Dense rhomboidal catalase enzyme crystal inside the peroxisome
        const crystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(rad * 0.56, 0),
          new THREE.MeshStandardMaterial({
            color: coreColors[idx],
            emissive: coreColors[idx],
            emissiveIntensity: 0.4,
            roughness: 0.24,
            metalness: 0.35,
          })
        );
        pUnit.add(crystal);
        animatedParts.push(crystal);

        // Embedded peroxin (PEX) import collar rings
        const pexRing = new THREE.Mesh(
          new THREE.TorusGeometry(rad * 0.42, 0.09, 8, 16),
          new THREE.MeshStandardMaterial({
            color: coreColors[(idx + 1) % coreColors.length],
            roughness: 0.35,
          })
        );
        pexRing.position.set(0, rad * 0.85, 0);
        pexRing.rotation.x = Math.PI / 2;
        pUnit.add(pexRing);

        group.add(pUnit);
      });
    } else if (def.id === 'lipid_droplets') {
      // Golden triacylglycerol core droplets studded with colorful perilipin coat caps
      const dropletSpecs: Array<[number, number, number, number, number]> = [
        [0, 0.35, 0, 1.48, 0xfbbf24],
        [-1.65, -0.4, 0.65, 1.02, 0xf97316],
        [1.45, -0.5, 0.85, 0.92, 0xeab308],
        [0.45, 0.9, -1.35, 0.82, 0xf43f5e],
      ];
      const capPalette = [0x06b6d4, 0xa855f7, 0x10b981, 0xf43f5e];

      dropletSpecs.forEach(([ox, oy, oz, rad, hex], idx) => {
        const drop = new THREE.Mesh(
          new THREE.SphereGeometry(rad, 18, 14),
          new THREE.MeshStandardMaterial({
            color: hex,
            emissive: hex,
            emissiveIntensity: 0.24,
            roughness: 0.2,
            metalness: 0.18,
          })
        );
        drop.position.set(ox, oy, oz);
        group.add(drop);

        // Perilipin coat belt around each droplet
        const belt = new THREE.Mesh(
          new THREE.TorusGeometry(rad * 1.02, 0.11, 8, 22),
          new THREE.MeshStandardMaterial({
            color: capPalette[idx % capPalette.length],
            roughness: 0.32,
          })
        );
        belt.position.set(ox, oy, oz);
        belt.rotation.set(0.6 + idx * 0.4, idx * 0.8, 0.2);
        group.add(belt);
        animatedParts.push(belt);
      });
    } else {
      // Glycogen Rosettes: branching coral-pink / violet / turquoise / amber glucose polymer clusters around glycogenin core
      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.68, 1),
        new THREE.MeshStandardMaterial({
          color: 0x7c3aed,
          emissive: 0x4c1d95,
          emissiveIntensity: 0.4,
          roughness: 0.28,
        })
      );
      group.add(core);
      animatedParts.push(core);

      const beadPalette = [0xec4899, 0x14b8a6, 0xf59e0b, 0x3b82f6, 0x22c55e];
      const beadGeo = new THREE.DodecahedronGeometry(0.42, 0);
      for (let i = 0; i < 14; i++) {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / 14);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const dist = i % 2 === 0 ? 1.35 : 1.95;
        const bead = new THREE.Mesh(
          beadGeo,
          new THREE.MeshStandardMaterial({
            color: beadPalette[i % beadPalette.length],
            emissive: beadPalette[i % beadPalette.length],
            emissiveIntensity: 0.24,
            roughness: 0.34,
          })
        );
        bead.position.set(
          Math.sin(phi) * Math.cos(theta) * dist,
          Math.cos(phi) * dist * 0.85,
          Math.sin(phi) * Math.sin(theta) * dist
        );
        group.add(bead);
      }
    }

    // Subtle ground pedestal / anchor ring so players immediately recognize it as an interactive landmark
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(def.radius * 0.85, 0.08, 8, 28),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(def.accentColor),
        transparent: true,
        opacity: 0.52,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -2.1;
    ring.userData.__aestheticRole = 'guide';
    group.add(ring);

    const hitProxy = new THREE.Mesh(new THREE.SphereGeometry(def.radius + 1.4, 10, 8), hitProxyMat);
    hitProxy.userData = { nonMissionStructureId: def.id };
    group.add(hitProxy);

    handles.push({ def, group, hitProxy, animatedParts });
  }

  return handles;
}
