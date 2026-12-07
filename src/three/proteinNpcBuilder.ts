import * as THREE from 'three';
import type { ProteinPortraitKind } from '../data/missionWelcomes';

export interface ProteinNpcHandle {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  orbiters: THREE.Object3D[];
  spinners: THREE.Object3D[];
  auraRing: THREE.Mesh;
  talkPulse: number;
  dispose: () => void;
}

/**
 * Builds an expressive, composite 3D molecular RPG host character for each mission's
 * key protein or macromolecular complex. Mounted in camera space during the RPG welcome
 * dialogue so zero extra WebGL contexts are ever allocated.
 */
export function buildProteinNpcModel(
  kind: ProteinPortraitKind,
  accentHex: string
): ProteinNpcHandle {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const orbiters: THREE.Object3D[] = [];
  const spinners: THREE.Object3D[] = [];

  const accentColor = new THREE.Color(accentHex);
  const primaryMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor.clone().multiplyScalar(0.32),
    emissiveIntensity: 0.72,
    roughness: 0.32,
    metalness: 0.25,
  });
  const secondaryMat = new THREE.MeshStandardMaterial({
    color: 0xe2f3f7,
    emissive: accentColor.clone().multiplyScalar(0.16),
    emissiveIntensity: 0.4,
    roughness: 0.56,
    metalness: 0.08,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.65,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a52,
    emissive: accentColor.clone().multiplyScalar(0.1),
    emissiveIntensity: 0.25,
    roughness: 0.65,
    metalness: 0.2,
  });

  // Subtle translucent molecular showcase ring behind the RPG character
  const auraRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.025, 10, 48),
    new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    })
  );
  auraRing.rotation.x = 0.24;
  group.add(auraRing);

  switch (kind) {
    case 'polymerase': {
      // Crab-claw RNA Polymerase II clamping an open DNA double-helix with nascent gold RNA strand
      const upperJaw = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.22, 14, 24, Math.PI * 1.15),
        primaryMat
      );
      upperJaw.rotation.z = 0.2;
      upperJaw.position.set(0, 0.12, 0);
      bodyGroup.add(upperJaw);

      const lowerJaw = new THREE.Mesh(
        new THREE.TorusGeometry(0.54, 0.2, 14, 24, Math.PI * 1.1),
        darkMat
      );
      lowerJaw.rotation.z = Math.PI + 0.25;
      lowerJaw.position.set(0, -0.1, 0.05);
      bodyGroup.add(lowerJaw);

      // Catalytic Mg2+ active site orb
      const catCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 1), goldMat);
      bodyGroup.add(catCore);
      spinners.push(catCore);

      // DNA template & coding helical rails threading through the clamp
      const dnaPts1: THREE.Vector3[] = [];
      const dnaPts2: THREE.Vector3[] = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const x = (t - 0.5) * 1.9;
        const a = t * Math.PI * 3.2;
        dnaPts1.push(new THREE.Vector3(x, Math.sin(a) * 0.16, Math.cos(a) * 0.16));
        dnaPts2.push(new THREE.Vector3(x, -Math.sin(a) * 0.16, -Math.cos(a) * 0.16));
      }
      bodyGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dnaPts1), 24, 0.04, 6, false),
          secondaryMat
        )
      );
      bodyGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dnaPts2), 24, 0.04, 6, false),
          secondaryMat
        )
      );

      // Nascent golden mRNA ribbon emerging out the top-right exit channel
      const rnaCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.05, 0.05, 0.08),
        new THREE.Vector3(0.38, 0.42, 0.24),
        new THREE.Vector3(0.75, 0.65, 0.05),
        new THREE.Vector3(1.02, 0.92, -0.15),
      ]);
      const rnaRibbon = new THREE.Mesh(
        new THREE.TubeGeometry(rnaCurve, 18, 0.05, 6, false),
        goldMat
      );
      bodyGroup.add(rnaRibbon);
      break;
    }

    case 'remodeler': {
      // HAT Histone Acetyltransferase cradling two nucleosome spools with golden acetyl beacons
      for (const side of [-0.52, 0.52]) {
        const spool = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.32, 0.28, 18),
          darkMat
        );
        spool.rotation.x = Math.PI / 2;
        spool.position.set(side, -0.14, 0);
        bodyGroup.add(spool);

        const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.045, 8, 24), secondaryMat);
        wrap.position.set(side, -0.14, 0.04);
        bodyGroup.add(wrap);

        const acetylTag = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), goldMat);
        acetylTag.position.set(side, 0.36, 0.16);
        bodyGroup.add(acetylTag);
        orbiters.push(acetylTag);
      }
      const hatDome = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.15, 12, 24, Math.PI),
        primaryMat
      );
      hatDome.position.set(0, 0.12, 0.08);
      bodyGroup.add(hatDome);
      break;
    }

    case 'export_gate': {
      // Octagonal Nuclear Pore & NXF1 Export Carrier escorting golden mRNP
      const outerOct = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.13, 8, 8), primaryMat);
      bodyGroup.add(outerOct);
      spinners.push(outerOct);

      const innerBasket = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.07, 8, 8), darkMat);
      innerBasket.position.z = -0.18;
      bodyGroup.add(innerBasket);

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 4, 8), secondaryMat);
        spoke.position.set(Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0);
        spoke.rotation.z = a + Math.PI / 2;
        bodyGroup.add(spoke);
      }

      const nxfCargo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), goldMat);
      bodyGroup.add(nxfCargo);
      orbiters.push(nxfCargo);
      break;
    }

    case 'synthetase': {
      // L-shaped tRNA cradled inside Aminoacyl-tRNA Synthetase pocket with golden amino acid orb
      const pocket = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.58, 16, 1, false, 0, Math.PI * 1.45), primaryMat);
      pocket.rotation.y = -0.6;
      pocket.position.set(0, -0.1, -0.05);
      bodyGroup.add(pocket);

      const stemVert = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.68, 6, 10), secondaryMat);
      stemVert.position.set(-0.08, 0.1, 0.12);
      bodyGroup.add(stemVert);

      const stemHoriz = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.56, 6, 10), secondaryMat);
      stemHoriz.rotation.z = Math.PI / 2;
      stemHoriz.position.set(0.24, -0.22, 0.12);
      bodyGroup.add(stemHoriz);

      const aaOrb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.21, 0), goldMat);
      aaOrb.position.set(-0.08, 0.64, 0.14);
      bodyGroup.add(aaOrb);
      orbiters.push(aaOrb);
      break;
    }

    case 'importin': {
      // HEAT-repeat superhelical Importin-β solenoid wrapping a glowing NLS cargo
      const coilPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const a = t * Math.PI * 2.25;
        const r = 0.68 - t * 0.22;
        coilPts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, (t - 0.5) * 0.55));
      }
      const solenoid = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 36, 0.13, 10, false),
        primaryMat
      );
      bodyGroup.add(solenoid);

      const cargo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), goldMat);
      cargo.position.set(0.05, 0.02, 0.05);
      bodyGroup.add(cargo);
      spinners.push(cargo);

      const ranOrb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), secondaryMat);
      ranOrb.position.set(0.62, 0.45, 0.2);
      bodyGroup.add(ranOrb);
      orbiters.push(ranOrb);
      break;
    }

    case 'chaperone': {
      // BiP / Hsp70 & GroEL-inspired protective folding chamber with helical substrate inside
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.56, 0.9, 12, 1, true),
        primaryMat
      );
      bodyGroup.add(barrel);

      const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.1, 10, 24), darkMat);
      capRing.rotation.x = Math.PI / 2;
      capRing.position.y = 0.45;
      bodyGroup.add(capRing);

      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.1, 10, 24), darkMat);
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = -0.45;
      bodyGroup.add(baseRing);

      // Folding ribbon inside
      const foldPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const a = t * Math.PI * 4;
        foldPts.push(new THREE.Vector3(Math.cos(a) * 0.25, (t - 0.5) * 0.72, Math.sin(a) * 0.25));
      }
      const foldRibbon = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(foldPts), 24, 0.055, 8, false),
        secondaryMat
      );
      bodyGroup.add(foldRibbon);
      spinners.push(foldRibbon);

      const atpCap = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), goldMat);
      atpCap.position.set(0, 0.65, 0);
      bodyGroup.add(atpCap);
      orbiters.push(atpCap);
      break;
    }

    case 'kinesin': {
      // Two-footed Kinesin-1 motor walking on a microtubule rail carrying a secretory vesicle
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.9, 12), darkMat);
      rail.rotation.z = Math.PI / 2;
      rail.position.y = -0.62;
      bodyGroup.add(rail);

      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.52, 10), secondaryMat);
      stalk.position.y = 0.02;
      bodyGroup.add(stalk);

      const cargoVesicle = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 16), primaryMat);
      cargoVesicle.position.y = 0.52;
      bodyGroup.add(cargoVesicle);

      const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.34, 6, 8), primaryMat);
      leftLeg.position.set(-0.22, -0.34, 0.06);
      leftLeg.rotation.z = -0.45;
      bodyGroup.add(leftLeg);

      const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.34, 6, 8), goldMat);
      rightLeg.position.set(0.22, -0.34, -0.06);
      rightLeg.rotation.z = 0.45;
      bodyGroup.add(rightLeg);
      orbiters.push(leftLeg, rightLeg);
      break;
    }

    case 'g_protein': {
      // 7-TM GPCR helix bundle + heterotrimeric Gαs / Gβγ relay runner + glowing GTP orb
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const helix = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.64, 5, 8), darkMat);
        helix.position.set(Math.cos(a) * 0.28, 0.25, Math.sin(a) * 0.28);
        bodyGroup.add(helix);
      }
      const gAlpha = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), primaryMat);
      gAlpha.position.set(-0.18, -0.38, 0.14);
      bodyGroup.add(gAlpha);

      const gBetaGamma = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), secondaryMat);
      gBetaGamma.position.set(0.34, -0.42, -0.08);
      bodyGroup.add(gBetaGamma);

      const gtpSpark = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), goldMat);
      gtpSpark.position.set(-0.52, -0.26, 0.28);
      bodyGroup.add(gtpSpark);
      orbiters.push(gtpSpark);
      break;
    }

    case 'arrestin': {
      // Bilobed β-Arrestin clasp inside a clathrin geodesic triskelion cage
      const cage = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.84, 1),
        new THREE.MeshStandardMaterial({
          color: accentColor,
          wireframe: true,
          emissive: accentColor,
          emissiveIntensity: 0.45,
        })
      );
      bodyGroup.add(cage);
      spinners.push(cage);

      const nLobe = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), primaryMat);
      nLobe.scale.set(1.2, 0.85, 0.85);
      nLobe.position.set(-0.24, 0, 0);
      bodyGroup.add(nLobe);

      const cLobe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), secondaryMat);
      cLobe.scale.set(1.15, 0.85, 0.85);
      cLobe.position.set(0.24, 0, 0);
      bodyGroup.add(cLobe);

      const phos = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), goldMat);
      phos.position.set(0, 0.42, 0.18);
      bodyGroup.add(phos);
      orbiters.push(phos);
      break;
    }

    case 'ubiquitin': {
      // K48 Poly-Ubiquitin Chain of 5 linked glowing protein globes
      const linkPts: THREE.Vector3[] = [];
      for (let i = 0; i < 5; i++) {
        const t = i / 4;
        const p = new THREE.Vector3(
          (t - 0.5) * 1.15,
          (t - 0.5) * 0.95 + Math.sin(t * Math.PI * 2) * 0.16,
          Math.cos(t * Math.PI * 2) * 0.18
        );
        linkPts.push(p);
        const bead = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.21, 1),
          i === 4 ? goldMat : primaryMat
        );
        bead.position.copy(p);
        bodyGroup.add(bead);
        orbiters.push(bead);
      }
      const backbone = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(linkPts), 24, 0.05, 8, false),
        secondaryMat
      );
      bodyGroup.add(backbone);
      break;
    }

    case 'atp_turbine': {
      // F0F1 Rotary ATP Synthase: F0 membrane c-ring rotor + gamma shaft + F1 hexamer crown
      const rotorGroup = new THREE.Group();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const cSub = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.28, 5, 8), darkMat);
        cSub.position.set(Math.cos(a) * 0.4, -0.45, Math.sin(a) * 0.4);
        rotorGroup.add(cSub);
      }
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.72, 10), secondaryMat);
      shaft.position.y = -0.05;
      rotorGroup.add(shaft);
      bodyGroup.add(rotorGroup);
      spinners.push(rotorGroup);

      // F1 α3β3 catalytic hexamer crown
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const lobe = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 14, 12),
          i % 2 === 0 ? primaryMat : goldMat
        );
        lobe.scale.set(0.85, 1.25, 0.85);
        lobe.position.set(Math.cos(a) * 0.34, 0.38, Math.sin(a) * 0.34);
        bodyGroup.add(lobe);
      }
      break;
    }

    case 'annexin': {
      // Annexin Ca2+-bridged membrane patch shield with bilayer leaflets on each side
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.5, 0.24, 6), primaryMat);
      shield.rotation.x = Math.PI / 2;
      bodyGroup.add(shield);

      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), goldMat);
      core.position.z = 0.2;
      bodyGroup.add(core);
      spinners.push(core);

      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const caIon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), secondaryMat);
        caIon.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.12);
        bodyGroup.add(caIon);
        orbiters.push(caIon);
      }
      break;
    }

    case 'p53_guardian': {
      // Tetrameric p53 Guardian of the Genome clamping damaged DNA
      const tetramer = new THREE.Group();
      const offsets: Array<[number, number, number]> = [
        [-0.3, 0.3, 0.08],
        [0.3, 0.3, -0.08],
        [-0.3, -0.3, -0.08],
        [0.3, -0.3, 0.08],
      ];
      offsets.forEach(([x, y, z], idx) => {
        const subunit = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.28, 1),
          idx % 2 === 0 ? primaryMat : secondaryMat
        );
        subunit.position.set(x, y, z);
        tetramer.add(subunit);
      });
      bodyGroup.add(tetramer);

      const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.06, 8, 6), goldMat);
      bodyGroup.add(shieldRing);
      spinners.push(shieldRing);
      break;
    }
  }

  return {
    group,
    bodyGroup,
    orbiters,
    spinners,
    auraRing,
    talkPulse: 1,
    dispose: () => {
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
    },
  };
}

export function animateProteinNpc(
  handle: ProteinNpcHandle,
  elapsed: number,
  dt: number
): void {
  handle.talkPulse = Math.max(0, handle.talkPulse - dt * 2.4);
  const bounce = Math.sin(handle.talkPulse * Math.PI) * 0.18;
  const scalePulse = 1 + Math.sin(handle.talkPulse * Math.PI) * 0.09;

  handle.bodyGroup.position.y = Math.sin(elapsed * 2.1) * 0.08 + bounce;
  handle.bodyGroup.rotation.y = Math.sin(elapsed * 0.85) * 0.55 + elapsed * 0.42;
  handle.bodyGroup.rotation.x = Math.sin(elapsed * 1.15) * 0.1;
  handle.bodyGroup.scale.setScalar(scalePulse);

  handle.auraRing.rotation.z = elapsed * 0.45;

  for (let i = 0; i < handle.spinners.length; i++) {
    handle.spinners[i].rotation.y += dt * (1.5 + i * 0.35);
    handle.spinners[i].rotation.z += dt * 0.5;
  }

  for (let i = 0; i < handle.orbiters.length; i++) {
    const obj = handle.orbiters[i];
    obj.position.y += Math.sin(elapsed * 3.1 + i * 1.3) * 0.0022;
  }
}
