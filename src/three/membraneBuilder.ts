import * as THREE from 'three';
import type { LocalizedText, Vec3 } from '../types/game';

export interface MembraneFeatureTarget {
  id: string;
  name: LocalizedText;
  compartment: LocalizedText;
  functionDesc: LocalizedText;
  stateLabel: LocalizedText;
  partners: LocalizedText;
  actionHint: LocalizedText;
  accentColor: string;
  position: Vec3;
  hitProxy: THREE.Mesh;
}

export interface PlasmaMembraneDecorHandle {
  group: THREE.Group;
  inspectables: MembraneFeatureTarget[];
  animatedParts: THREE.Object3D[];
}

/**
 * Populates the Living Cell Lobby's outer plasma membrane sphere with:
 *  - Cholesterol- & sphingolipid-enriched Lipid Raft microdomains (curved golden-amber patches
 *    housing clustered GPI-anchored proteins, Caveolin-1 arches, and RTK/GPCR signaling dimers)
 *  - Embedded Transmembrane Proteins distributed across the phospholipid bilayer:
 *      * GLUT Glucose Transporters (12-helix barrel intake channels)
 *      * Na+/K+-ATPase Ion Pumps
 *      * Voltage-Gated Ion Channels
 *      * Integrin Adhesion Dimers
 */
export function buildPlasmaMembraneFeatures(cellRadius: number): PlasmaMembraneDecorHandle {
  const group = new THREE.Group();
  const inspectables: MembraneFeatureTarget[] = [];
  const animatedParts: THREE.Object3D[] = [];

  const domeCenterY = 7.5;
  const surfaceR = cellRadius - 0.55;

  const placeOnDome = (obj: THREE.Object3D, theta: number, elevationDeg: number): Vec3 => {
    const phi = THREE.MathUtils.degToRad(elevationDeg);
    const cosPhi = Math.cos(phi);
    const x = Math.cos(theta) * cosPhi * surfaceR;
    const y = domeCenterY + Math.sin(phi) * surfaceR;
    const z = Math.sin(theta) * cosPhi * surfaceR;
    obj.position.set(x, y, z);
    // Orient local +Y axis inward toward the center of the cell
    const inwardNormal = new THREE.Vector3(-x, domeCenterY - y, -z).normalize();
    obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), inwardNormal);
    return { x, y, z };
  };

  // Shared materials (varied roughness & metalness so rafts & proteins read sharply against the teal bilayer)
  const raftLipidMat = new THREE.MeshStandardMaterial({
    color: 0xe6a83a,
    emissive: 0x7c4a08,
    emissiveIntensity: 0.45,
    roughness: 0.28,
    metalness: 0.35,
  });
  const cholesterolMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xa16207,
    emissiveIntensity: 0.42,
    roughness: 0.25,
    metalness: 0.45,
  });
  const glutMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x065f46,
    emissiveIntensity: 0.52,
    roughness: 0.36,
    metalness: 0.22,
  });
  const pumpMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x075985,
    emissiveIntensity: 0.48,
    roughness: 0.32,
    metalness: 0.38,
  });
  const receptorMat = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0x581c87,
    emissiveIntensity: 0.5,
    roughness: 0.3,
    metalness: 0.28,
  });
  const integrinMat = new THREE.MeshStandardMaterial({
    color: 0xfb923c,
    emissive: 0x9a3412,
    emissiveIntensity: 0.42,
    roughness: 0.48,
    metalness: 0.16,
  });
  const hitProxyMat = new THREE.MeshBasicMaterial({ visible: false });

  // 1. Cholesterol-Rich Lipid Raft Microdomains (7 distinct raised platforms around the outer membrane)
  const raftAngles = [0.28, 1.18, 2.02, 2.95, 3.85, 4.72, 5.55];
  raftAngles.forEach((theta, idx) => {
    const elev = idx % 2 === 0 ? 4 : 11;
    const raftGroup = new THREE.Group();

    // Thickened ordered sphingolipid/cholesterol raft disc (slightly thicker than surrounding fluid bilayer)
    const patchDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.8, 0.42, 20),
      raftLipidMat
    );
    raftGroup.add(patchDisc);

    // Subtle glowing golden boundary rim highlighting the ordered phase separation
    const raftRim = new THREE.Mesh(
      new THREE.TorusGeometry(3.65, 0.11, 8, 28),
      cholesterolMat
    );
    raftRim.rotation.x = Math.PI / 2;
    raftRim.position.y = 0.16;
    raftGroup.add(raftRim);

    // Packed cholesterol rods & Caveolin-1 scaffolding arches inside the raft
    for (let c = 0; c < 6; c++) {
      const ca = (c / 6) * Math.PI * 2;
      const chol = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.72, 6), cholesterolMat);
      chol.position.set(Math.cos(ca) * 2.4, 0.25, Math.sin(ca) * 2.4);
      raftGroup.add(chol);
    }

    // Clustered signaling GPCR/RTK receptor dimers & GPI-anchored proteins concentrated inside the lipid raft
    for (let r = 0; r < 3; r++) {
      const ra = (r / 3) * Math.PI * 2 + 0.4;
      const cluster = new THREE.Group();
      cluster.position.set(Math.cos(ra) * 1.25, 0.45, Math.sin(ra) * 1.25);

      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.35, 10), receptorMat);
      stalk.position.y = 0.45;
      cluster.add(stalk);

      const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 1), cholesterolMat);
      crown.position.y = 1.25;
      cluster.add(crown);

      raftGroup.add(cluster);
      animatedParts.push(crown);
    }

    const worldPos = placeOnDome(raftGroup, theta, elev);
    group.add(raftGroup);

    // Make every lipid raft inspectable with the Scanner [1] or zoomable!
    const proxy = new THREE.Mesh(new THREE.SphereGeometry(4.2, 8, 8), hitProxyMat);
    proxy.position.set(worldPos.x, worldPos.y, worldPos.z);
    proxy.userData = { membraneFeatureId: `lipid-raft-${idx}` };
    group.add(proxy);

    inspectables.push({
      id: `lipid-raft-${idx}`,
      name: { en: 'Cholesterol-Rich Lipid Raft', es: 'Balsa Lipídica Rica en Colesterol' },
      compartment: { en: 'Outer Plasma Membrane Microdomain', es: 'Microdominio de Membrana Plasmática' },
      functionDesc: {
        en: 'Tightly packed sphingolipid and cholesterol microdomain that concentrates signaling receptors (GPCRs, RTKs, GPI-anchored proteins) into rapid response hubs.',
        es: 'Microdominio compacto de esfingolípidos y colesterol que agrupa receptores (GPCR, RTK y proteínas ancladas a GPI) para acelerar la señalización.',
      },
      stateLabel: { en: 'Ordered Signaling Platform', es: 'Plataforma Ordenada de Señalización' },
      partners: { en: 'Cholesterol · Sphingolipids · Caveolin-1 · GPCR/RTK Dimers', es: 'Colesterol · Esfingolípidos · Caveolina-1 · Dímeros GPCR/RTK' },
      actionHint: {
        en: 'Use Zoom [Z] → Complex / Molecule to inspect clustered signaling proteins inside this lipid raft.',
        es: 'Usa Zoom [Z] → Complejo / Molécula para inspeccionar los receptores agrupados en esta balsa lipídica.',
      },
      accentColor: '#fbbf24',
      position: worldPos,
      hitProxy: proxy,
    });
  });

  // 2. Embedded Transmembrane Proteins distributed around the plasma membrane (18 complexes)
  const proteinSpecs: Array<{
    kind: 'glut' | 'pump' | 'channel' | 'integrin';
    theta: number;
    elev: number;
  }> = [
    { kind: 'glut', theta: 0.72, elev: 2 },
    { kind: 'pump', theta: 1.56, elev: 8 },
    { kind: 'integrin', theta: 2.48, elev: 1 },
    { kind: 'glut', theta: 3.38, elev: 3 },
    { kind: 'channel', theta: 4.26, elev: 9 },
    { kind: 'pump', theta: 5.14, elev: 2 },
    { kind: 'glut', theta: 5.96, elev: 5 },
    { kind: 'channel', theta: 0.05, elev: 16 },
    { kind: 'integrin', theta: 0.96, elev: 18 },
    { kind: 'pump', theta: 1.82, elev: 17 },
    { kind: 'glut', theta: 2.72, elev: 15 },
    { kind: 'channel', theta: 3.62, elev: 18 },
    { kind: 'integrin', theta: 4.5, elev: 16 },
    { kind: 'pump', theta: 5.38, elev: 17 },
    { kind: 'channel', theta: 0.5, elev: -4 },
    { kind: 'integrin', theta: 2.2, elev: -4 },
    { kind: 'glut', theta: 3.98, elev: -4 },
    { kind: 'pump', theta: 5.72, elev: -4 },
  ];

  proteinSpecs.forEach((spec, idx) => {
    const pGroup = new THREE.Group();

    if (spec.kind === 'glut') {
      // GLUT Glucose Transporter: 6-stave transmembrane barrel + glowing glucose ring
      for (let h = 0; h < 6; h++) {
        const ha = (h / 6) * Math.PI * 2;
        const stave = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.4, 5, 8), glutMat);
        stave.position.set(Math.cos(ha) * 0.72, 0.35, Math.sin(ha) * 0.72);
        pGroup.add(stave);
      }
      const glucoseOrb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), cholesterolMat);
      glucoseOrb.position.y = 0.95;
      pGroup.add(glucoseOrb);
      animatedParts.push(glucoseOrb);
    } else if (spec.kind === 'pump') {
      // Na+/K+-ATPase Ion Pump: asymmetric alpha catalytic head + beta stalk
      const alphaBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.64, 1.65, 12), pumpMat);
      alphaBarrel.position.y = 0.45;
      pGroup.add(alphaBarrel);
      const atpCap = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.16, 8, 18), cholesterolMat);
      atpCap.rotation.x = Math.PI / 2;
      atpCap.position.y = 1.3;
      pGroup.add(atpCap);
      animatedParts.push(atpCap);
    } else if (spec.kind === 'channel') {
      // Tetrameric Ion Channel pore
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.28, 10, 16), receptorMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.4;
      pGroup.add(ring);
      const poreGlow = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), pumpMat);
      poreGlow.position.y = 0.55;
      pGroup.add(poreGlow);
      animatedParts.push(poreGlow);
    } else {
      // Integrin α/β Adhesion Dimer
      const legA = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.75, 5, 8), integrinMat);
      legA.position.set(-0.36, 0.6, 0);
      legA.rotation.z = -0.14;
      pGroup.add(legA);
      const legB = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.75, 5, 8), integrinMat);
      legB.position.set(0.36, 0.6, 0);
      legB.rotation.z = 0.14;
      pGroup.add(legB);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), receptorMat);
      head.position.y = 1.45;
      pGroup.add(head);
    }

    const worldPos = placeOnDome(pGroup, spec.theta, spec.elev);
    group.add(pGroup);

    // Expose lower-horizon membrane proteins as scannable targets for players exploring the outer wall
    if (spec.elev <= 10) {
      const proxy = new THREE.Mesh(new THREE.SphereGeometry(2.3, 8, 8), hitProxyMat);
      proxy.position.set(worldPos.x, worldPos.y, worldPos.z);
      const featureId = `membrane-${spec.kind}-${idx}`;
      proxy.userData = { membraneFeatureId: featureId };
      group.add(proxy);

      const meta =
        spec.kind === 'glut'
          ? {
              name: { en: 'GLUT Glucose Transporter', es: 'Transportador de Glucosa GLUT' },
              functionDesc: {
                en: 'Transmembrane carrier that imports blood glucose into the cytosol to fuel glycolysis and mitochondrial ATP respiration.',
                es: 'Proteína transmembrana que importa glucosa al citosol para alimentar la glucólisis y la respiración mitocondrial.',
              },
              partners: { en: 'D-Glucose · Hexokinase · Glycolysis', es: 'D-Glucosa · Hexoquinasa · Glucólisis' },
              accent: '#34d399',
            }
          : spec.kind === 'pump'
            ? {
                name: { en: 'Na⁺/K⁺-ATPase Ion Pump', es: 'Bomba Iónica Na⁺/K⁺-ATPasa' },
                functionDesc: {
                  en: 'Uses ATP to pump 3 Na⁺ out and 2 K⁺ in, maintaining membrane potential and powering secondary nutrient import.',
                  es: 'Usa ATP para bombear 3 Na⁺ hacia afuera y 2 K⁺ adentro, manteniendo el potencial de membrana.',
                },
                partners: { en: 'ATP · Na⁺ · K⁺ · Plasma Membrane', es: 'ATP · Na⁺ · K⁺ · Membrana Plasmática' },
                accent: '#38bdf8',
              }
            : spec.kind === 'channel'
              ? {
                  name: { en: 'Gated Ion Channel', es: 'Canal Iónico Regulado' },
                  functionDesc: {
                    en: 'Selective transmembrane pore allowing rapid Ca²⁺, K⁺, or Na⁺ signaling fluxes across the plasma membrane.',
                    es: 'Poro transmembrana selectivo que permite flujos rápidos de Ca²⁺, K⁺ o Na⁺ a través de la membrana.',
                  },
                  partners: { en: 'Ca²⁺ · K⁺ · Membrane Potential', es: 'Ca²⁺ · K⁺ · Potencial de Membrana' },
                  accent: '#c084fc',
                }
              : {
                  name: { en: 'Integrin Adhesion Dimer', es: 'Dímero de Adhesión Integrina' },
                  functionDesc: {
                    en: 'Links the extracellular matrix directly to the internal actin cytoskeleton so the cell senses mechanical force.',
                    es: 'Conecta la matriz extracelular con el citoesqueleto de actina interno para sentir fuerzas mecánicas.',
                  },
                  partners: { en: 'Extracellular Matrix · Talin · Cortical Actin', es: 'Matriz Extracelular · Talina · Actina Cortical' },
                  accent: '#fb923c',
                };

      inspectables.push({
        id: featureId,
        name: meta.name,
        compartment: { en: 'Outer Plasma Membrane', es: 'Membrana Plasmática Externa' },
        functionDesc: meta.functionDesc,
        stateLabel: { en: 'Embedded Transmembrane Complex', es: 'Complejo Transmembrana Activo' },
        partners: meta.partners,
        actionHint: {
          en: 'Zoom in [Z] to Complex or Molecule scale to examine transmembrane helices, or visit the Membrane Portal for missions.',
          es: 'Acerca el Zoom [Z] a Complejo o Molécula para examinar las hélices transmembrana.',
        },
        accentColor: meta.accent,
        position: worldPos,
        hitProxy: proxy,
      });
    }
  });

  return { group, inspectables, animatedParts };
}
