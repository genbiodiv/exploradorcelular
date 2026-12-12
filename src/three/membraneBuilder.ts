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

export interface MembraneLateralDriftItem {
  id: string;
  kind: 'raft' | 'glut' | 'pump' | 'channel' | 'integrin';
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  inspectable: MembraneFeatureTarget;
  baseTheta: number;
  baseElevDeg: number;
  /** Slow azimuthal angular drift speed in rad/s (fluid-mosaic lateral diffusion) */
  thetaSpeed: number;
  /** Gentle lateral sinusoidal sway amplitude in radians */
  thetaOscAmp: number;
  thetaOscFreq: number;
  /** Subtle latitudinal drift amplitude in degrees */
  elevOscAmpDeg: number;
  elevOscFreq: number;
  phaseOffset: number;
}

export interface PlasmaMembraneDecorHandle {
  group: THREE.Group;
  inspectables: MembraneFeatureTarget[];
  animatedParts: THREE.Object3D[];
  lateralDriftItems: MembraneLateralDriftItem[];
}

const DOME_CENTER_Y = 7.5;
const UP_VECTOR = new THREE.Vector3(0, 1, 0);
const SCRATCH_NORMAL = new THREE.Vector3();

/**
 * Pure helper computing spherical coordinates on the inner plasma membrane dome
 * after applying slow fluid-mosaic lateral drift at time `elapsedSec`.
 */
export function computeMembraneDriftAngles(
  item: Pick<
    MembraneLateralDriftItem,
    'baseTheta' | 'baseElevDeg' | 'thetaSpeed' | 'thetaOscAmp' | 'thetaOscFreq' | 'elevOscAmpDeg' | 'elevOscFreq' | 'phaseOffset'
  >,
  elapsedSec: number,
  motionScale = 1
): { theta: number; elevDeg: number } {
  const t = elapsedSec * motionScale;
  const theta =
    item.baseTheta +
    item.thetaSpeed * t +
    Math.sin(t * item.thetaOscFreq + item.phaseOffset) * item.thetaOscAmp;
  const elevDeg =
    item.baseElevDeg +
    Math.sin(t * item.elevOscFreq + item.phaseOffset * 1.37) * item.elevOscAmpDeg;
  return { theta, elevDeg };
}

/**
 * Updates all plasma membrane lipid rafts and transmembrane proteins with slow,
 * organic fluid-mosaic lateral diffusion along the spherical bilayer curvature.
 * Zero per-frame heap allocations; keeps hitProxy and inspectable coordinates in sync.
 */
export function updateMembraneLateralDrift(
  items: MembraneLateralDriftItem[],
  elapsedSec: number,
  cellRadius: number,
  motionScale = 1
): void {
  const surfaceR = cellRadius - 0.85;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const { theta, elevDeg } = computeMembraneDriftAngles(item, elapsedSec, motionScale);
    const phi = THREE.MathUtils.degToRad(elevDeg);
    const cosPhi = Math.cos(phi);
    const x = Math.cos(theta) * cosPhi * surfaceR;
    const y = DOME_CENTER_Y + Math.sin(phi) * surfaceR;
    const z = Math.sin(theta) * cosPhi * surfaceR;

    item.group.position.set(x, y, z);
    SCRATCH_NORMAL.set(-x, DOME_CENTER_Y - y, -z).normalize();
    item.group.quaternion.setFromUnitVectors(UP_VECTOR, SCRATCH_NORMAL);

    item.hitProxy.position.set(x, y, z);
    item.inspectable.position.x = x;
    item.inspectable.position.y = y;
    item.inspectable.position.z = z;
  }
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
 *  All components exhibit slow lateral fluid-mosaic drift across the membrane curvature.
 */
export function buildPlasmaMembraneFeatures(cellRadius: number): PlasmaMembraneDecorHandle {
  const group = new THREE.Group();
  const inspectables: MembraneFeatureTarget[] = [];
  const animatedParts: THREE.Object3D[] = [];
  const lateralDriftItems: MembraneLateralDriftItem[] = [];

  const surfaceR = cellRadius - 0.85;
  // Scale membrane complexes gracefully on the expanded 10x cell dome so they remain legible silhouettes
  const featureScale = cellRadius > 120 ? 1.85 : 1.0;

  const placeOnDome = (obj: THREE.Object3D, theta: number, elevationDeg: number): Vec3 => {
    const phi = THREE.MathUtils.degToRad(elevationDeg);
    const cosPhi = Math.cos(phi);
    const x = Math.cos(theta) * cosPhi * surfaceR;
    const y = DOME_CENTER_Y + Math.sin(phi) * surfaceR;
    const z = Math.sin(theta) * cosPhi * surfaceR;
    obj.position.set(x, y, z);
    const inwardNormal = new THREE.Vector3(-x, DOME_CENTER_Y - y, -z).normalize();
    obj.quaternion.setFromUnitVectors(UP_VECTOR, inwardNormal);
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
    raftGroup.scale.setScalar(featureScale);

    const patchDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.8, 0.42, 20),
      raftLipidMat
    );
    raftGroup.add(patchDisc);

    const raftRim = new THREE.Mesh(
      new THREE.TorusGeometry(3.65, 0.11, 8, 28),
      cholesterolMat
    );
    raftRim.rotation.x = Math.PI / 2;
    raftRim.position.y = 0.16;
    raftGroup.add(raftRim);

    for (let c = 0; c < 6; c++) {
      const ca = (c / 6) * Math.PI * 2;
      const chol = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.72, 6), cholesterolMat);
      chol.position.set(Math.cos(ca) * 2.4, 0.25, Math.sin(ca) * 2.4);
      raftGroup.add(chol);
    }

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

    const raftId = `lipid-raft-${idx}`;
    raftGroup.userData.__structureId = raftId;
    const worldPos = placeOnDome(raftGroup, theta, elev);
    group.add(raftGroup);

    const proxy = new THREE.Mesh(new THREE.SphereGeometry(4.2 * featureScale, 8, 8), hitProxyMat);
    proxy.position.set(worldPos.x, worldPos.y, worldPos.z);
    proxy.userData = { membraneFeatureId: raftId };
    group.add(proxy);

    const inspectable: MembraneFeatureTarget = {
      id: raftId,
      name: {
        en: 'Cholesterol-Rich Lipid Raft',
        es: 'Balsa lipídica rica en colesterol',
        simple: { en: 'Floating Signal Platform', es: 'Plataforma flotante de señales' },
        process: { en: 'Ordered Membrane Microdomain', es: 'Microdominio ordenado de membrana' },
      },
      compartment: { en: 'Outer Plasma Membrane Microdomain', es: 'Microdominio de la membrana plasmática' },
      functionDesc: {
        en: 'Tightly packed sphingolipid and cholesterol microdomain that drifts laterally across the fluid bilayer, concentrating signaling receptors into rapid response hubs.',
        es: 'Zona compacta de esfingolípidos y colesterol que se desliza lentamente por la bicapa fluida y agrupa receptores para acelerar la respuesta a señales.',
        simple: {
          en: 'A floating dock on the cell wall that drifts slowly sideways and gathers signal antennas in one place so messages arrive faster.',
          es: 'Una plataforma flotante en la pared celular que se desliza despacio de lado y reúne antenas de señal para responder más rápido.',
        },
        process: {
          en: 'A denser lipid patch gliding laterally through the fluid plasma membrane, clustering surface receptors into rapid signaling hubs.',
          es: 'Un parche lipídico más denso que se desliza lateralmente por la membrana fluida y agrupa receptores para acelerar las señales.',
        },
      },
      stateLabel: { en: 'Fluid-Mosaic Lateral Drift', es: 'Deriva lateral en mosaico fluido' },
      partners: {
        en: 'Cholesterol · Sphingolipids · Caveolin-1 · GPCR/RTK Dimers',
        es: 'Colesterol · Esfingolípidos · Caveolina-1 · Dímeros GPCR/RTK',
        simple: { en: 'Membrane fats · Signal antennas', es: 'Grasas de membrana · Antenas de señal' },
        process: { en: 'Membrane lipids · Surface receptors', es: 'Lípidos de membrana · Receptores de superficie' },
      },
      actionHint: {
        en: '[E / Click] Read about this structure & awaken its color',
        es: '[E / Clic] Leer sobre esta estructura y darle color',
      },
      accentColor: '#fbbf24',
      position: worldPos,
      hitProxy: proxy,
    };

    inspectables.push(inspectable);
    // Lipid rafts are larger ordered platforms so they drift slightly slower than lone proteins
    lateralDriftItems.push({
      id: raftId,
      kind: 'raft',
      group: raftGroup,
      hitProxy: proxy,
      inspectable,
      baseTheta: theta,
      baseElevDeg: elev,
      thetaSpeed: (idx % 2 === 0 ? 1 : -1) * (0.0055 + (idx % 3) * 0.0014),
      thetaOscAmp: 0.032,
      thetaOscFreq: 0.14 + idx * 0.015,
      elevOscAmpDeg: 1.4,
      elevOscFreq: 0.11 + idx * 0.012,
      phaseOffset: idx * 1.13,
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
    pGroup.scale.setScalar(featureScale);

    if (spec.kind === 'glut') {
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
      const alphaBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.64, 1.65, 12), pumpMat);
      alphaBarrel.position.y = 0.45;
      pGroup.add(alphaBarrel);
      const atpCap = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.16, 8, 18), cholesterolMat);
      atpCap.rotation.x = Math.PI / 2;
      atpCap.position.y = 1.3;
      pGroup.add(atpCap);
      animatedParts.push(atpCap);
    } else if (spec.kind === 'channel') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.28, 10, 16), receptorMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.4;
      pGroup.add(ring);
      const poreGlow = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), pumpMat);
      poreGlow.position.y = 0.55;
      pGroup.add(poreGlow);
      animatedParts.push(poreGlow);
    } else {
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

    const featureId = `membrane-${spec.kind}-${idx}`;
    pGroup.userData.__structureId = featureId;
    const worldPos = placeOnDome(pGroup, spec.theta, spec.elev);
    group.add(pGroup);

    const proxy = new THREE.Mesh(new THREE.SphereGeometry(2.6 * featureScale, 8, 8), hitProxyMat);
    proxy.position.set(worldPos.x, worldPos.y, worldPos.z);
    proxy.userData = { membraneFeatureId: featureId };
    group.add(proxy);

    const meta =
      spec.kind === 'glut'
        ? {
            name: {
              en: 'GLUT Glucose Transporter',
              es: 'Transportador de glucosa GLUT',
              simple: { en: 'Sugar Intake Gate', es: 'Compuerta de entrada de azúcar' },
              process: { en: 'Glucose Membrane Carrier', es: 'Transportador de glucosa' },
            },
            functionDesc: {
              en: 'Transmembrane carrier gliding laterally in the bilayer to import blood glucose into the cytosol for glycolysis and mitochondrial ATP respiration.',
              es: 'Proteína transmembrana que se desliza por la bicapa y deja pasar glucosa al citosol para alimentar la glucólisis y la respiración mitocondrial.',
              simple: {
                en: 'A revolving doorway in the outer wall that brings sugar fuel inside so the cell can stay energized.',
                es: 'Una puerta giratoria en la membrana que deja entrar azúcar para alimentar a toda la célula.',
              },
              process: {
                en: 'Membrane carrier importing glucose into the cell interior to feed cellular respiration.',
                es: 'Transportador de membrana que importa glucosa al interior celular para alimentar la respiración celular.',
              },
            },
            partners: {
              en: 'D-Glucose · Hexokinase · Glycolysis',
              es: 'D-glucosa · Hexoquinasa · Glucólisis',
              simple: { en: 'Sugar fuel · Power stations', es: 'Azúcar · Centrales de energía' },
              process: { en: 'Glucose · Energy metabolism', es: 'Glucosa · Metabolismo energético' },
            },
            accent: '#34d399',
          }
        : spec.kind === 'pump'
          ? {
              name: {
                en: 'Na⁺/K⁺-ATPase Ion Pump',
                es: 'Bomba iónica Na⁺/K⁺-ATPasa',
                simple: { en: 'Membrane Balance Pump', es: 'Bomba de equilibrio de la pared' },
                process: { en: 'Ion Gradient Pump', es: 'Bomba de gradiente iónico' },
              },
              functionDesc: {
                en: 'Uses ATP to pump 3 Na⁺ out and 2 K⁺ in, maintaining membrane potential and powering secondary nutrient import.',
                es: 'Consume ATP para bombear 3 iones Na⁺ hacia fuera y 2 iones K⁺ hacia dentro, manteniendo el potencial eléctrico de la membrana.',
                simple: {
                  en: 'A tiny energy-powered pump that keeps the electrical balance steady across the outer wall.',
                  es: 'Una bomba diminuta que usa energía para mantener el equilibrio eléctrico en la pared celular.',
                },
                process: {
                  en: 'Active pump maintaining ion gradients and electrical potential across the plasma membrane.',
                  es: 'Bomba activa que mantiene el gradiente iónico y el potencial eléctrico de la membrana plasmática.',
                },
              },
              partners: {
                en: 'ATP · Na⁺ · K⁺ · Plasma Membrane',
                es: 'ATP · Na⁺ · K⁺ · Membrana plasmática',
                simple: { en: 'Energy packets · Outer wall', es: 'Paquetes de energía · Membrana' },
                process: { en: 'Cellular energy · Ion balance', es: 'Energía celular · Equilibrio iónico' },
              },
              accent: '#38bdf8',
            }
          : spec.kind === 'channel'
            ? {
                name: {
                  en: 'Gated Ion Channel',
                  es: 'Canal iónico regulado',
                  simple: { en: 'Smart Signal Pore', es: 'Poro inteligente de señales' },
                  process: { en: 'Selective Ion Channel', es: 'Canal iónico selectivo' },
                },
                functionDesc: {
                  en: 'Selective transmembrane pore allowing rapid Ca²⁺, K⁺, or Na⁺ signaling fluxes across the plasma membrane.',
                  es: 'Poro transmembrana selectivo que permite pasos rápidos de Ca²⁺, K⁺ o Na⁺ a través de la membrana.',
                  simple: {
                    en: 'A tiny tunnel that opens on cue to let quick electrical sparks pass into the cell.',
                    es: 'Un túnel diminuto que se abre a tiempo para dejar pasar chispas de aviso al interior.',
                  },
                  process: {
                    en: 'Selective membrane pore opening in response to stimuli to transmit rapid ion signals.',
                    es: 'Poro selectivo de membrana que se abre ante estímulos para transmitir señales rápidas.',
                  },
                },
                partners: {
                  en: 'Ca²⁺ · K⁺ · Membrane Potential',
                  es: 'Ca²⁺ · K⁺ · Potencial de membrana',
                  simple: { en: 'Signal sparks · Outer wall', es: 'Chispas de señal · Membrana' },
                  process: { en: 'Ion signals · Membrane potential', es: 'Señales iónicas · Potencial de membrana' },
                },
                accent: '#c084fc',
              }
            : {
                name: {
                  en: 'Integrin Adhesion Dimer',
                  es: 'Dímero de adhesión integrina',
                  simple: { en: 'Structural Anchor Clamp', es: 'Ancla estructural de la pared' },
                  process: { en: 'Membrane Adhesion Anchor', es: 'Anclaje de adhesión de membrana' },
                },
                functionDesc: {
                  en: 'Links the extracellular matrix directly to the internal actin cytoskeleton so the cell senses mechanical force.',
                  es: 'Conecta la matriz extracelular con el citoesqueleto de actina interno para que la célula perciba fuerzas mecánicas.',
                  simple: {
                    en: 'A flexible grapple connecting the outer wall to the inner skeleton so the cell feels tension and holds its shape.',
                    es: 'Un agarre flexible que une la pared exterior con el esqueleto interno para sentir la tensión y sostener la forma.',
                  },
                  process: {
                    en: 'Adhesion link bridging the external matrix and the internal cytoskeleton to sense mechanical tension.',
                    es: 'Puente de adhesión que enlaza la matriz externa con el citoesqueleto interno para percibir tensión mecánica.',
                  },
                },
                partners: {
                  en: 'Extracellular Matrix · Talin · Cortical Actin',
                  es: 'Matriz extracelular · Talina · Actina cortical',
                  simple: { en: 'Outer support · Inner beams', es: 'Soporte externo · Vigas internas' },
                  process: { en: 'External matrix · Cytoskeleton', es: 'Matriz externa · Citoesqueleto' },
                },
                accent: '#fb923c',
              };

    const inspectable: MembraneFeatureTarget = {
      id: featureId,
      name: meta.name,
      compartment: { en: 'Outer Plasma Membrane', es: 'Membrana plasmática exterior' },
      functionDesc: meta.functionDesc,
      stateLabel: { en: 'Fluid-Mosaic Lateral Drift', es: 'Deriva lateral en mosaico fluido' },
      partners: meta.partners,
      actionHint: {
        en: '[E / Click] Read about this membrane complex & awaken its color',
        es: '[E / Clic] Leer sobre este complejo y darle color',
      },
      accentColor: meta.accent,
      position: worldPos,
      hitProxy: proxy,
    };

    inspectables.push(inspectable);

    // Integrins are tethered to cortical actin so they sway gently; channels/pumps/GLUTs glide more freely
    const isTethered = spec.kind === 'integrin';
    const dir = idx % 2 === 0 ? 1 : -1;
    lateralDriftItems.push({
      id: featureId,
      kind: spec.kind,
      group: pGroup,
      hitProxy: proxy,
      inspectable,
      baseTheta: spec.theta,
      baseElevDeg: spec.elev,
      thetaSpeed: isTethered ? dir * 0.0022 : dir * (0.0085 + (idx % 4) * 0.002),
      thetaOscAmp: isTethered ? 0.022 : 0.048,
      thetaOscFreq: 0.17 + (idx % 5) * 0.025,
      elevOscAmpDeg: isTethered ? 0.9 : 2.1,
      elevOscFreq: 0.13 + (idx % 4) * 0.022,
      phaseOffset: idx * 0.79,
    });
  });

  return { group, inspectables, animatedParts, lateralDriftItems };
}
