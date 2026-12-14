import * as THREE from 'three';
import type { MissionRelic } from '../data/rewardsTrove';

/**
 * Builds a bespoke, immediately recognizable 3D trophy artifact (8–16 composite parts)
 * tailored to each mission's relic ID so every trophy feels like a memorable physical
 * keepsake (Skeleton Key, Royal Scroll Seal, Blacksmith Anvil, Mariner Astrolabe,
 * Origami Lantern, Lighthouse Beacon, Alchemist Amphora, Geodesic Orrery, Hourglass,
 * Solar Turbine Crown, Heraldic Shield, Guardian Scales, Signal Scepter).
 */
export function buildRelicModel(relic: MissionRelic): THREE.Group {
  const group = new THREE.Group();
  group.name = `MissionRelic_${relic.id}`;
  group.userData.__relicArtifactId = relic.id;

  const primaryMat = new THREE.MeshStandardMaterial({
    color: relic.hexColor,
    emissive: relic.hexColor,
    emissiveIntensity: 0.62,
    roughness: 0.2,
    metalness: 0.56,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xd97706,
    emissiveIntensity: 0.42,
    roughness: 0.18,
    metalness: 0.86,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a056,
    emissive: 0x78350f,
    emissiveIntensity: 0.28,
    roughness: 0.26,
    metalness: 0.82,
  });

  const crystalGlassMat = new THREE.MeshStandardMaterial({
    color: 0xe0f7ff,
    emissive: relic.hexColor,
    emissiveIntensity: 0.35,
    roughness: 0.08,
    metalness: 0.18,
    transparent: true,
    opacity: 0.78,
  });

  const velvetBaseMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0x0f172a,
    emissiveIntensity: 0.25,
    roughness: 0.45,
    metalness: 0.35,
  });

  // Sculpted museum trophy plinth shared underneath every keepsake
  const plinthBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.14, 16), velvetBaseMat);
  plinthBottom.position.y = -0.68;
  const plinthRim = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.036, 8, 24), goldMat);
  plinthRim.rotation.x = Math.PI / 2;
  plinthRim.position.y = -0.61;
  group.add(plinthBottom, plinthRim);

  switch (relic.id) {
    case 'relic_acetyl_histone_key': {
      // ORNATE DOUBLE-HELIX SKELETON KEY (bow ring, twisted helix shaft, 3 golden acetyl teeth)
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.068, 10, 24), goldMat);
      bow.position.y = 0.46;
      const bowGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), primaryMat);
      bowGem.position.y = 0.46;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.9, 10), goldMat);
      shaft.position.y = -0.1;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 8, 16), primaryMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.16;
      group.add(bow, bowGem, shaft, collar);

      // Helix wrap around the key shaft
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        const a = t * Math.PI * 2.4;
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), primaryMat);
        bead.position.set(Math.cos(a) * 0.11, -0.35 + t * 0.52, Math.sin(a) * 0.11);
        group.add(bead);
      }
      // Three distinct key bit teeth tipped with glowing acetyl jewels
      for (let tIdx = 0; tIdx < 3; tIdx++) {
        const yTooth = -0.22 - tIdx * 0.13;
        const len = tIdx === 1 ? 0.34 : 0.26;
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(len, 0.065, 0.06), goldMat);
        tooth.position.set(len * 0.5 + 0.03, yTooth, 0);
        const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), primaryMat);
        jewel.position.set(len + 0.05, yTooth, 0);
        group.add(tooth, jewel);
      }
      break;
    }

    case 'relic_mrnp_export_seal': {
      // ROYAL WAX-STAMPED NUCLEAR PASSPORT SCROLL (gilded scroll + octagonal wax seal + poly-A beads)
      const parchment = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.86, 16), crystalGlassMat);
      parchment.rotation.z = Math.PI / 2;
      parchment.position.y = 0.12;
      const rollerL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.06, 10), goldMat);
      rollerL.rotation.z = Math.PI / 2;
      rollerL.position.set(0, 0.12, 0.24);
      const rollerR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.06, 10), goldMat);
      rollerR.rotation.z = Math.PI / 2;
      rollerR.position.set(0, 0.12, -0.24);
      // Octagonal nuclear-pore wax seal medallion on front
      const waxOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.09, 8), primaryMat);
      waxOuter.rotation.x = Math.PI / 2;
      waxOuter.position.set(0, 0.12, 0.29);
      const waxRim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.04, 8, 8), goldMat);
      waxRim.position.set(0, 0.12, 0.33);
      group.add(parchment, rollerL, rollerR, waxOuter, waxRim);
      // Cascading golden poly(A) ribbon beads dangling below seal
      for (let b = 0; b < 4; b++) {
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), b % 2 === 0 ? goldMat : primaryMat);
        bead.position.set((b - 1.5) * 0.13, -0.22 - Math.abs(b - 1.5) * 0.06, 0.26);
        group.add(bead);
      }
      break;
    }

    case 'relic_80s_peptidyl_forge': {
      // ALCHEMIST'S RIBOSOMAL ANVIL & MOLTEN PEPTIDE RIBBON
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.16, 0.44), brassMat);
      foot.position.y = -0.44;
      const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.28, 8), velvetBaseMat);
      waist.position.y = -0.24;
      const anvilTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.46), primaryMat);
      anvilTop.position.set(-0.04, 0.02, 0);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.56, 10), goldMat);
      horn.rotation.z = -Math.PI / 2;
      horn.position.set(0.58, 0.04, 0);
      const heel = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.4), goldMat);
      heel.position.set(-0.48, 0.04, 0);
      group.add(foot, waist, anvilTop, horn, heel);

      // Glowing forged peptide ribbon curling out of the anvil furnace
      const ribbonPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        ribbonPts.push(
          new THREE.Vector3(
            -0.18 + Math.sin(t * Math.PI * 2) * 0.22,
            0.16 + t * 0.56,
            Math.cos(t * Math.PI * 2) * 0.16
          )
        );
      }
      const peptide = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribbonPts), 22, 0.055, 7, false),
        goldMat
      );
      const sparkOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), primaryMat);
      sparkOrb.position.set(-0.18, 0.74, 0.14);
      group.add(peptide, sparkOrb);
      break;
    }

    case 'relic_zipcode_compass': {
      // BRASS MARINER'S 3-RING ASTROLABE COMPASS
      const standStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.28, 10), brassMat);
      standStem.position.y = -0.45;
      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.048, 10, 28), goldMat);
      outerRing.position.y = 0.14;
      const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 10, 24), brassMat);
      midRing.position.y = 0.14;
      midRing.rotation.y = Math.PI / 3;
      midRing.rotation.x = 0.35;
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.036, 10, 24), primaryMat);
      innerRing.position.y = 0.14;
      innerRing.rotation.x = Math.PI / 2.2;
      // Double-pointed compass needle
      const needleN = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.38, 4), primaryMat);
      needleN.position.y = 0.32;
      const needleS = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 4), goldMat);
      needleS.position.y = -0.02;
      needleS.rotation.x = Math.PI;
      const pivotGem = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), goldMat);
      pivotGem.position.y = 0.14;
      group.add(standStem, outerRing, midRing, innerRing, needleN, needleS, pivotGem);
      break;
    }

    case 'relic_bip_chaperone_cage': {
      // GOLDEN ORIGAMI TEMPLE LANTERN (gilded roof, 6 filigree ribs, glowing folded origami bird inside)
      const baseDish = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.12, 6), goldMat);
      baseDish.position.y = -0.42;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.34, 6), goldMat);
      roof.position.y = 0.56;
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), primaryMat);
      finial.position.y = 0.76;
      const glassCore = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.76, 6), crystalGlassMat);
      glassCore.position.y = 0.02;
      group.add(baseDish, roof, finial, glassCore);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.8, 6), brassMat);
        rib.position.set(Math.cos(a) * 0.35, 0.02, Math.sin(a) * 0.35);
        group.add(rib);
      }
      // Sculpted golden origami crane/protein wings suspended inside the lantern
      const wingL = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 3), primaryMat);
      wingL.position.set(-0.14, 0.06, 0);
      wingL.rotation.z = 0.72;
      const wingR = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 3), primaryMat);
      wingR.position.set(0.14, 0.06, 0);
      wingR.rotation.z = -0.72;
      group.add(wingL, wingR);
      break;
    }

    case 'relic_snare_fusion_beacon': {
      // NAUTICAL SECRETORY LIGHTHOUSE TOWER (braided SNARE tower + glowing glass lantern dome)
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 0.76, 12), brassMat);
      tower.position.y = -0.14;
      const gallery = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.09, 12), goldMat);
      gallery.position.y = 0.26;
      const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.28, 12), crystalGlassMat);
      lanternGlass.position.y = 0.44;
      const beaconCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), primaryMat);
      beaconCore.position.y = 0.44;
      const cupola = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.24, 12), primaryMat);
      cupola.position.y = 0.68;
      group.add(tower, gallery, lanternGlass, beaconCore, cupola);
      // Twin braided SNARE helical ropes spiraling up the lighthouse
      for (let s = 0; s < 2; s++) {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          const a = t * Math.PI * 3 + s * Math.PI;
          const r = 0.36 - t * 0.13;
          pts.push(new THREE.Vector3(Math.cos(a) * r, -0.5 + t * 0.74, Math.sin(a) * r));
        }
        const rope = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 22, 0.04, 6, false),
          s === 0 ? primaryMat : goldMat
        );
        group.add(rope);
      }
      break;
    }

    case 'relic_camp_amplifier_vial': {
      // WINGED ALCHEMIST'S POTION AMPHORA (curved glass flask, glowing elixir core, winged gold stopper)
      const flaskPts = [
        new THREE.Vector2(0.01, -0.52),
        new THREE.Vector2(0.28, -0.48),
        new THREE.Vector2(0.42, -0.14),
        new THREE.Vector2(0.35, 0.18),
        new THREE.Vector2(0.14, 0.38),
        new THREE.Vector2(0.18, 0.52),
      ];
      const flask = new THREE.Mesh(new THREE.LatheGeometry(flaskPts, 20), crystalGlassMat);
      const elixir = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), primaryMat);
      elixir.position.y = -0.12;
      const neckCollar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 18), goldMat);
      neckCollar.rotation.x = Math.PI / 2;
      neckCollar.position.y = 0.38;
      const stopper = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), goldMat);
      stopper.position.y = 0.64;
      // Twin golden alchemist wings flanking the amphora neck
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.05), goldMat);
      wingL.position.set(-0.34, 0.42, 0);
      wingL.rotation.z = 0.42;
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.05), goldMat);
      wingR.position.set(0.34, 0.42, 0);
      wingR.rotation.z = -0.42;
      group.add(flask, elixir, neckCollar, stopper, wingL, wingR);
      break;
    }

    case 'relic_clathrin_lattice': {
      // GEODESIC CLATHRIN ORRERY DOME (brass cradle arm + faceted wireframe sphere + luminous receptor pearl)
      const arcStand = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.042, 8, 24, Math.PI * 1.15), brassMat);
      arcStand.position.y = 0.08;
      arcStand.rotation.z = -Math.PI * 0.58;
      const cage = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.46, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfde68a,
          emissive: relic.hexColor,
          emissiveIntensity: 0.45,
          metalness: 0.72,
          roughness: 0.22,
          wireframe: true,
        })
      );
      cage.position.y = 0.08;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), primaryMat);
      pearl.position.y = 0.08;
      const equator = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.032, 8, 24), goldMat);
      equator.position.y = 0.08;
      equator.rotation.x = Math.PI / 2.4;
      const apexPin = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 6), goldMat);
      apexPin.position.y = 0.66;
      const baseStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.24, 10), goldMat);
      baseStem.position.y = -0.48;
      group.add(arcStand, cage, pearl, equator, apexPin, baseStem);
      break;
    }

    case 'relic_proteasome_seal': {
      // GILDED RECYCLING HOURGLASS & 4-LINK UBIQUITIN CHAIN
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 12), goldMat);
      topCap.position.y = 0.58;
      const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 12), goldMat);
      botCap.position.y = -0.5;
      const upperBulb = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.48, 14), crystalGlassMat);
      upperBulb.rotation.x = Math.PI;
      upperBulb.position.y = 0.3;
      const lowerBulb = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.48, 14), crystalGlassMat);
      lowerBulb.position.y = -0.22;
      const sandCore = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), primaryMat);
      sandCore.position.y = -0.3;
      const waistBand = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 8, 16), primaryMat);
      waistBand.rotation.x = Math.PI / 2;
      waistBand.position.y = 0.04;
      group.add(topCap, botCap, upperBulb, lowerBulb, sandCore, waistBand);
      // 4 brass support pillars + 4 Ub chain gems
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.06, 8), brassMat);
        post.position.set(Math.cos(a) * 0.36, 0.04, Math.sin(a) * 0.36);
        const ubGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), primaryMat);
        ubGem.position.set(Math.cos(a) * 0.36, -0.18 + i * 0.16, Math.sin(a) * 0.36);
        group.add(post, ubGem);
      }
      break;
    }

    case 'relic_atp_rotor_crown': {
      // SOLAR DYNAMO TURBINE & GOLDEN LAUREL CROWN
      const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.24, 12), goldMat);
      crownBase.position.y = -0.28;
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.68, 10), brassMat);
      axle.position.y = 0.08;
      const sunCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), primaryMat);
      sunCore.position.y = 0.36;
      const turbineRim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.048, 10, 24), goldMat);
      turbineRim.position.y = 0.36;
      turbineRim.rotation.x = Math.PI / 2;
      group.add(crownBase, axle, sunCore, turbineRim);
      // 6 sculpted golden F1 turbine blades + crown spires
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.42), i % 2 === 0 ? goldMat : primaryMat);
        blade.position.set(Math.cos(a) * 0.32, 0.36, Math.sin(a) * 0.32);
        blade.rotation.y = -a;
        blade.rotation.z = 0.32;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 5), goldMat);
        spire.position.set(Math.cos(a) * 0.38, -0.06, Math.sin(a) * 0.38);
        group.add(blade, spire);
      }
      break;
    }

    case 'relic_escrt_bilayer_patch': {
      // HERALDIC MEMBRANE SHIELD & GOLDEN SPIRAL CLASP
      const shieldBody = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.22, 0.86, 6), primaryMat);
      shieldBody.scale.set(1.0, 1.0, 0.34);
      shieldBody.position.y = 0.04;
      const shieldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.055, 8, 6), goldMat);
      shieldTrim.scale.set(1.02, 1.12, 0.7);
      shieldTrim.position.set(0, 0.08, 0.05);
      // Spiral ESCRT-III golden clasp embossed on shield face
      const spiralPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const a = t * Math.PI * 3.6;
        const r = 0.04 + t * 0.28;
        spiralPts.push(new THREE.Vector3(Math.cos(a) * r, 0.06 + Math.sin(a) * r, 0.17));
      }
      const spiral = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiralPts), 28, 0.036, 7, false),
        goldMat
      );
      const centerBoss = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), goldMat);
      centerBoss.position.set(0, 0.06, 0.19);
      const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.28, 4), goldMat);
      spearTip.rotation.x = Math.PI;
      spearTip.position.y = -0.44;
      group.add(shieldBody, shieldTrim, spiral, centerBoss, spearTip);
      break;
    }

    case 'relic_p53_guardian_sigil': {
      // TETRAMERIC GUARDIAN CROWN & SCALES OF JUSTICE
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.1, 0.94, 10), goldMat);
      pillar.position.y = -0.06;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.065, 0.065), goldMat);
      beam.position.y = 0.32;
      const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 8, 16), primaryMat);
      crownRing.rotation.x = Math.PI / 2;
      crownRing.position.y = 0.5;
      const guardianGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), primaryMat);
      guardianGem.position.y = 0.62;
      group.add(pillar, beam, crownRing, guardianGem);
      // Twin golden balance pans + 4 tetramer guardian shields
      for (const side of [-1, 1] as const) {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.38, 6), brassMat);
        cord.position.set(side * 0.42, 0.12, 0);
        const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.09, 12), goldMat);
        pan.position.set(side * 0.42, -0.09, 0);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), primaryMat);
        orb.position.set(side * 0.42, 0.0, 0);
        group.add(cord, pan, orb);
      }
      break;
    }

    case 'relic_signal_loop_core':
    default: {
      // GOLDEN SIGNAL SCEPTER & CLOSED-LOOP RELAY MEDALLION
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.92, 10), goldMat);
      staff.position.y = -0.1;
      const coreDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), primaryMat);
      coreDiamond.scale.set(0.85, 1.25, 0.85);
      coreDiamond.position.y = 0.34;
      const loopA = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.042, 8, 28), goldMat);
      loopA.position.y = 0.32;
      loopA.rotation.y = Math.PI / 4;
      const loopB = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.042, 8, 28), primaryMat);
      loopB.position.y = 0.32;
      loopB.rotation.y = -Math.PI / 4;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), brassMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = -0.02;
      const apexOrb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), goldMat);
      apexOrb.position.y = 0.78;
      group.add(staff, coreDiamond, loopA, loopB, collar, apexOrb);
      break;
    }
  }

  // Three delicate floating golden sparkles framing every museum keepsake
  for (let m = 0; m < 3; m++) {
    const a = (m / 3) * Math.PI * 2;
    const mote = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), goldMat);
    mote.position.set(Math.cos(a) * 0.78, 0.12 + Math.sin(a * 2) * 0.26, Math.sin(a) * 0.78);
    group.add(mote);
  }

  return group;
}
