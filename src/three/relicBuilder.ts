import * as THREE from 'three';
import type { MissionRelic } from '../data/rewardsTrove';

/**
 * Builds a composite 4-8 part procedural 3D Molecular Relic mesh that materializes
 * above the Cyto-Scout avatar during the Mario 64–style 360° mission victory celebration.
 */
export function buildRelicModel(relic: MissionRelic): THREE.Group {
  const group = new THREE.Group();
  group.name = `MissionRelic_${relic.id}`;

  const primaryMat = new THREE.MeshStandardMaterial({
    color: relic.hexColor,
    emissive: relic.hexColor,
    emissiveIntensity: 0.72,
    roughness: 0.16,
    metalness: 0.58,
    flatShading: true,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.55,
    roughness: 0.2,
    metalness: 0.82,
  });

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });

  // Outer celebratory orbital halo ring (shared golden trophy silhouette)
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.04, 8, 32), haloMat);
  haloRing.rotation.x = Math.PI / 2.4;
  group.add(haloRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 8, 28), goldMat);
  innerRing.rotation.y = Math.PI / 3;
  group.add(innerRing);

  switch (relic.shape) {
    case 'helix': {
      for (let strand = 0; strand < 2; strand++) {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const a = t * Math.PI * 3 + strand * Math.PI;
          pts.push(new THREE.Vector3(Math.cos(a) * 0.34, (t - 0.5) * 1.15, Math.sin(a) * 0.34));
        }
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.065, 6, false),
          strand === 0 ? primaryMat : goldMat
        );
        group.add(tube);
      }
      for (let r = -2; r <= 2; r++) {
        const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 6), goldMat);
        rung.position.y = r * 0.22;
        rung.rotation.z = Math.PI / 2;
        rung.rotation.y = r * 0.7;
        group.add(rung);
      }
      break;
    }
    case 'ring': {
      const mainRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.12, 10, 24), primaryMat);
      group.add(mainRing);
      const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), goldMat);
      group.add(coreGem);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), goldMat);
        bead.position.set(Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0);
        group.add(bead);
      }
      break;
    }
    case 'cage': {
      const outerCage = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.56, 0),
        new THREE.MeshStandardMaterial({
          color: relic.hexColor,
          emissive: relic.hexColor,
          emissiveIntensity: 0.45,
          roughness: 0.25,
          metalness: 0.4,
          wireframe: true,
        })
      );
      const innerCore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), primaryMat);
      const capTop = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.32, 6), goldMat);
      capTop.position.y = 0.56;
      const capBot = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.32, 6), goldMat);
      capBot.position.y = -0.56;
      capBot.rotation.x = Math.PI;
      group.add(outerCage, innerCore, capTop, capBot);
      break;
    }
    case 'crown': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.26, 8), goldMat);
      base.position.y = -0.18;
      group.add(base);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 5), primaryMat);
        spire.position.set(Math.cos(a) * 0.36, 0.18, Math.sin(a) * 0.36);
        spire.rotation.z = -Math.cos(a) * 0.2;
        spire.rotation.x = Math.sin(a) * 0.2;
        group.add(spire);
      }
      const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), goldMat);
      orb.position.y = 0.14;
      group.add(orb);
      break;
    }
    case 'prism': {
      const prism = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.85, 6), primaryMat);
      const capA = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.34, 6), goldMat);
      capA.position.y = 0.59;
      const capB = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.34, 6), goldMat);
      capB.position.y = -0.59;
      capB.rotation.x = Math.PI;
      group.add(prism, capA, capB);
      break;
    }
    case 'crystal':
    default: {
      const mainCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.54, 0), primaryMat);
      mainCrystal.scale.set(0.82, 1.32, 0.82);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.06, 8, 20), goldMat);
      collar.rotation.x = Math.PI / 2;
      group.add(mainCrystal, collar);
      break;
    }
  }

  // Three tiny orbiting bioluminescent star motes around every relic
  for (let m = 0; m < 3; m++) {
    const a = (m / 3) * Math.PI * 2;
    const mote = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), goldMat);
    mote.position.set(Math.cos(a) * 0.92, Math.sin(a * 2) * 0.25, Math.sin(a) * 0.92);
    group.add(mote);
  }

  return group;
}
