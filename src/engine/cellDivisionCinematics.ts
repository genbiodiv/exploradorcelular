import type { LocalizedText, Vec3 } from '../types/game';

export type CellDivisionPhase =
  | 'prophase'
  | 'metaphase'
  | 'anaphase'
  | 'cytokinesis'
  | 'complete';

/** Slower, richer duration so the player can appreciate every mitotic structure and organelle split. */
export const CELL_DIVISION_DURATION_SEC = 34;
export const CELL_DIVISION_REDUCED_SEC = 12;

export interface CellDivisionPhaseInfo {
  id: CellDivisionPhase;
  stepNumber: number;
  title: LocalizedText;
  caption: LocalizedText;
  accentColor: string;
}

export const CELL_DIVISION_PHASES: Record<CellDivisionPhase, CellDivisionPhaseInfo> = {
  prophase: {
    id: 'prophase',
    stepNumber: 1,
    title: {
      en: 'Prophase — Packing DNA & Dissolving the Nuclear Shell',
      es: 'Profase — Compactación del ADN y apertura del núcleo',
      simple: {
        en: 'Step 1 — Packing the Instruction Books & Opening the Vault',
        es: 'Paso 1 — Empacando los manuales y abriendo la bóveda',
      },
      process: {
        en: 'Prophase — Chromatin Condensation & Spindle Assembly',
        es: 'Profase — Condensación y montaje del huso de división',
      },
    },
    caption: {
      en: 'Chromosomes condense into sister chromatids with glowing kinetochores, the nuclear envelope fragments into recycling vesicles, and two centrosomes radiate astral microtubules from opposite poles.',
      es: 'Los cromosomas se compactan en cromátidas hermanas con cinetocoros brillantes, la envoltura nuclear se fragmenta en vesículas reciclables y dos centrosomas irradian microtúbulos astrales desde polos opuestos.',
      simple: {
        en: 'The cell winds its genetic manuals into neat travel bundles, temporarily opens the central vault into tiny bubbles, and sets up two anchor towers at opposite ends.',
        es: 'La célula enrolla sus manuales genéticos en paquetes ordenados, abre la bóveda central en pequeñas burbujas y coloca dos torres guía en extremos opuestos.',
      },
      process: {
        en: 'Duplicated chromosomes condense, the nuclear envelope breaks into vesicles, and two opposite poles radiate guide fibers across the cell.',
        es: 'Los cromosomas duplicados se condensan, la envoltura nuclear se fragmenta en vesículas y dos polos opuestos extienden fibras guía por toda la célula.',
      },
    },
    accentColor: '#a78bfa',
  },
  metaphase: {
    id: 'metaphase',
    stepNumber: 2,
    title: {
      en: 'Metaphase — Kinetochore Tension & Equatorial Alignment',
      es: 'Metafase — Tensión de cinetocoros y alineación ecuatorial',
      simple: {
        en: 'Step 2 — Lining Every Copy Up at the Center',
        es: 'Paso 2 — Alineando todas las copias en el centro',
      },
      process: {
        en: 'Metaphase — Equatorial Alignment & Tension Check',
        es: 'Metafase — Alineación ecuatorial y verificación de tensión',
      },
    },
    caption: {
      en: 'Spindle microtubules lock onto every chromosome kinetochore and test equal tension along the metaphase plate, while mitochondria, ER sheets, and Golgi stacks prepare to split evenly.',
      es: 'Los microtúbulos del huso se sujetan a cada cinetocoro y comprueban la tensión en el plano ecuatorial, mientras mitocondrias, láminas del RE y pilas de Golgi se preparan para repartirse.',
      simple: {
        en: 'Elastic guide threads grab both halves of every bundle and line them up straight down the middle, while power plants and workshops get ready to split in half.',
        es: 'Hilos guía elásticos sujetan ambas mitades de cada paquete y las alinean en el centro, mientras las centrales de energía y talleres se preparan para repartirse.',
      },
      process: {
        en: 'Spindle fibers anchor onto both sides of each chromosome pair to verify balanced alignment along the equator as organelles prepare to partition.',
        es: 'Las fibras del huso sujetan ambos lados de cada par de cromosomas para confirmar una alineación exacta mientras los orgánulos se preparan para dividirse.',
      },
    },
    accentColor: '#38bdf8',
  },
  anaphase: {
    id: 'anaphase',
    stepNumber: 3,
    title: {
      en: 'Anaphase — Sister Chromatid & Organelle Partitioning',
      es: 'Anafase — Separación de cromátidas y reparto de orgánulos',
      simple: {
        en: 'Step 3 — Pulling Two Complete Sets Apart',
        es: 'Paso 3 — Separando dos juegos completos',
      },
      process: {
        en: 'Anaphase — Chromosome Segregation & Cell Elongation',
        es: 'Anafase — Segregación cromosómica y elongación celular',
      },
    },
    caption: {
      en: 'The checkpoint clears! Kinetochore fibers pull identical chromatid sets toward opposite poles as mitochondria, ER membranes, Golgi stacks, and ribosomes stream symmetrically into both halves.',
      es: '¡El punto de control da luz verde! Las fibras llevan juegos idénticos de cromátidas a polos opuestos mientras mitocondrias, membranas del RE, Golgi y ribosomas migran de forma simétrica a ambas mitades.',
      simple: {
        en: 'Green light! The guide cables reel identical copies to opposite sides as the cell stretches and shares its power plants, factories, and packaging hubs equally.',
        es: '¡Luz verde! Los cables recogen copias idénticas hacia cada extremo mientras la célula se estira y reparte por igual sus centrales de energía, fábricas y almacenes.',
      },
      process: {
        en: 'Identical chromosome sets separate toward opposite poles while the cell elongates and partitions mitochondria, ER sheets, Golgi stacks, and ribosomes into each side.',
        es: 'Los juegos idénticos de cromosomas se separan hacia polos opuestos mientras la célula se alarga y reparte mitocondrias, RE, Golgi y ribosomas hacia cada lado.',
      },
    },
    accentColor: '#34d399',
  },
  cytokinesis: {
    id: 'cytokinesis',
    stepNumber: 4,
    title: {
      en: 'Telophase & Cytokinesis — Cleavage Ring & Midbody Bridge',
      es: 'Telofase y citocinesis — Anillo de corte y puente medio',
      simple: {
        en: 'Step 4 — Rebuilding Two Vaults & Pinching the Middle',
        es: 'Paso 4 — Reconstruyendo dos bóvedas y cerrando la cintura',
      },
      process: {
        en: 'Telophase & Cytokinesis — Nuclear Reassembly & Cleavage',
        es: 'Telofase y citocinesis — Reensamblaje nuclear y división física',
      },
    },
    caption: {
      en: 'Nuclear vesicles fuse into two fresh envelopes around each genome while a golden actomyosin contractile ring tightens around the central midbody bridge to separate the membranes cleanly.',
      es: 'Las vesículas nucleares se fusionan en dos nuevas envolturas alrededor de cada genoma mientras un anillo contráctil dorado de actomiosina se cierra sobre el cuerpo medio para separar ambas membranas.',
      simple: {
        en: 'Two fresh central vaults wrap around each set of manuals while a golden drawstring tightens around the waist until the cell pinches cleanly into two.',
        es: 'Dos nuevas bóvedas rodean cada juego de manuales mientras un cordón dorado aprieta la cintura hasta separar con limpieza la célula en dos.',
      },
      process: {
        en: 'New nuclear envelopes reassemble around both chromosome sets while a contractile ring constricts around the central bridge to cleave the cell in two.',
        es: 'Dos nuevas envolturas nucleares se forman alrededor de ambos juegos de cromosomas mientras un anillo contráctil estrecha el puente central para dividir la célula en dos.',
      },
    },
    accentColor: '#fbbf24',
  },
  complete: {
    id: 'complete',
    stepNumber: 5,
    title: {
      en: 'Two Living Daughter Cells Born!',
      es: '¡Nacen dos nuevas células hijas!',
      simple: {
        en: 'Two Living Cells Ready for Life!',
        es: '¡Dos células vivas listas para continuar!',
      },
      process: {
        en: 'Cell Division Complete — Two Independent Daughter Cells',
        es: 'División completada — Dos células hijas independientes',
      },
    },
    caption: {
      en: 'All 13 cellular pathways converged in harmony: two genetically complete daughter cells—each with its own nucleus, mitochondria, ER, Golgi, and ribosomes—are ready to sustain life.',
      es: 'Los 13 procesos celulares convergieron en armonía: dos células hijas genéticamente completas —cada una con su propio núcleo, mitocondrias, RE, Golgi y ribosomas— ya sostienen nueva vida.',
      simple: {
        en: 'Mission accomplished! One living cell has become two complete, healthy cells, each equipped with its own control center, power plants, and workshops.',
        es: '¡Misión cumplida! Una célula viva se ha convertido en dos células completas y sanas, cada una con su propio centro de control, centrales de energía y talleres.',
      },
      process: {
        en: 'Every major organelle and genetic copy has been faithfully partitioned: two complete, thriving daughter cells now begin a new cycle.',
        es: 'Cada orgánulo principal y copia genética se ha repartido con precisión: dos células hijas completas y activas inician ahora un nuevo ciclo.',
      },
    },
    accentColor: '#5cd6c8',
  },
};

export interface CellDivisionFrame {
  phase: CellDivisionPhase;
  /** Overall normalized progress 0..1 */
  progress: number;
  /** Camera position in world space */
  cameraPos: Vec3;
  /** Camera look-at target */
  cameraLookAt: Vec3;
  /** Distance of each daughter cell center from origin along +/- X */
  cellSeparationX: number;
  /** Elongation factor of the parent membrane along X before pinching */
  parentStretchX: number;
  /** Visibility / opacity of the parent unified membrane (1 -> 0 during pinch) */
  parentMembraneOpacity: number;
  /** Visibility / scale of the two individual daughter membranes (0 -> 1) */
  daughterMembraneBlend: number;
  /** Radius of the golden contractile cleavage ring (12.0 -> 0.45) */
  contractileRingRadius: number;
  /** Opacity of the contractile ring */
  contractileRingOpacity: number;
  /** Centrosome pole X distance from origin */
  poleOffsetX: number;
  /** Opacity of mitotic spindle fibers */
  spindleOpacity: number;
  /** Condensation scale of chromosomes (0.35 -> 1.0) */
  chromosomeScale: number;
  /** Alignment factor toward equator (0 = scattered in nucleus, 1 = crisp metaphase plate) */
  metaphaseAlignment: number;
  /** Separation distance of sister chromatids toward +/- X poles (0 -> 15.2) */
  chromatidSeparationX: number;
  /** Opacity of the original parent nuclear envelope (1 -> 0 during prophase) */
  parentNucleusOpacity: number;
  /** Scale of the two newly reforming daughter nuclei (0 -> 1 during telophase/cytokinesis) */
  daughterNucleusScale: number;
  /** Radius of the 13 orbiting golden artifact sparks */
  artifactOrbitRadius: number;
  /** Fragmentation dispersal of the broken parent nuclear envelope vesicles (0 -> 1 -> 0 as they reform daughter nuclei) */
  nuclearEnvelopeFragmentation: number;
  /** Glowing intensity of kinetochore clasps gripping the centromeres (0 -> 1 -> 0) */
  kinetochoreGlow: number;
  /** Expansion & visibility of astral microtubule rays radiating from both centrosome poles */
  asterRaySpread: number;
  /** Partitioning progress of cytoplasmic organelles (mitochondria, ER, Golgi, ribosomes) into both daughter cells */
  organellePartitionProgress: number;
  /** Glowing central midbody microtubule bridge during late cytokinesis cleavage */
  midbodyIntensity: number;
  /** Whether the completion action card should be shown */
  showCompletionCard: boolean;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function subPhase(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0;
  return smoothstep((progress - start) / (end - start));
}

/**
 * Pure deterministic choreographer for the detailed 34-second 3D Mitosis & Cytokinesis Grand Finale.
 * Drives chromosomes, kinetochores, nuclear envelope vesicles, astral & spindle fibers,
 * partitioning cytoplasmic organelles (mitochondria, ER, Golgi, ribosomes), contractile cleavage ring,
 * and the glowing midbody bridge across 5 rich biological phases:
 *   0.00 - 0.22: Prophase (condensation, nuclear envelope vesicle breakdown, centrosome & aster migration)
 *   0.22 - 0.44: Metaphase (kinetochore tension & equatorial alignment of chromosome pairs)
 *   0.44 - 0.68: Anaphase (sister chromatid separation, organelle partitioning, cell elongation)
 *   0.68 - 0.90: Telophase & Cytokinesis (contractile ring cleavage, midbody bridge, daughter nuclei reform)
 *   0.90 - 1.00: Complete (two thriving separated daughter cells + celebratory gentle orbit)
 */
export function computeCellDivisionFrame(
  rawProgress: number,
  showcaseOrbitSec = 0
): CellDivisionFrame {
  const progress = clamp01(rawProgress);

  let phase: CellDivisionPhase;
  if (progress < 0.22) {
    phase = 'prophase';
  } else if (progress < 0.44) {
    phase = 'metaphase';
  } else if (progress < 0.68) {
    phase = 'anaphase';
  } else if (progress < 0.9) {
    phase = 'cytokinesis';
  } else {
    phase = 'complete';
  }

  // Chromosomes condense early in prophase
  const chromosomeScale = lerp(0.35, 1.0, subPhase(progress, 0.0, 0.21));
  // Original nuclear envelope breaks down during prophase into dispersing vesicles
  const parentNucleusOpacity = lerp(0.88, 0, subPhase(progress, 0.06, 0.24));
  const envelopeBreakIn = subPhase(progress, 0.07, 0.25);
  const envelopeReabsorbOut = 1 - subPhase(progress, 0.72, 0.9);
  const nuclearEnvelopeFragmentation = envelopeBreakIn * envelopeReabsorbOut;

  // Chromosomes align cleanly onto the central metaphase plate
  const metaphaseAlignment = subPhase(progress, 0.17, 0.41);

  // Kinetochore clasps glow brightly while under spindle tension from late prophase through anaphase
  const kinIn = subPhase(progress, 0.16, 0.3);
  const kinOut = 1 - subPhase(progress, 0.68, 0.82);
  const kinetochoreGlow = kinIn * kinOut;

  // Centrosomes migrate to opposite poles, radiating astral rays
  const poleOffsetX =
    lerp(2.6, 10.6, subPhase(progress, 0.0, 0.26)) +
    lerp(0, 5.6, subPhase(progress, 0.44, 0.88));
  const asterIn = subPhase(progress, 0.05, 0.24);
  const asterOut = 1 - subPhase(progress, 0.78, 0.94);
  const asterRaySpread = asterIn * asterOut;

  // Mitotic spindle builds in prophase/metaphase, stays bright in anaphase, fades during cytokinesis
  const spindleIn = subPhase(progress, 0.08, 0.28);
  const spindleOut = 1 - subPhase(progress, 0.72, 0.9);
  const spindleOpacity = spindleIn * spindleOut;

  // Sister chromatids pull apart during anaphase and settle into daughter centers
  const chromatidSeparationX =
    lerp(0, 9.8, subPhase(progress, 0.44, 0.68)) +
    lerp(0, 5.1, subPhase(progress, 0.68, 0.92));

  // Mitochondria, ER lamellae, Golgi stacks, and ribosomes partition symmetrically into both halves
  const organellePartitionProgress = subPhase(progress, 0.36, 0.9);

  // Cell stretches during anaphase and pinches into two separated daughter cells in cytokinesis
  const parentStretchX = lerp(1.0, 1.66, subPhase(progress, 0.44, 0.78));
  const splitT = subPhase(progress, 0.64, 0.92);
  const cellSeparationX = lerp(0, 15.0, splitT);
  const parentMembraneOpacity = lerp(1, 0, subPhase(progress, 0.68, 0.87));
  const daughterMembraneBlend = subPhase(progress, 0.6, 0.87);

  // Actomyosin contractile cleavage ring appears around the equator and constricts tightly
  const ringIn = subPhase(progress, 0.61, 0.72);
  const ringPinch = subPhase(progress, 0.68, 0.9);
  const ringOut = 1 - subPhase(progress, 0.87, 0.96);
  const contractileRingRadius = lerp(12.0, 0.4, ringPinch);
  const contractileRingOpacity = ringIn * ringOut;

  // Glowing midbody bridge appears at the pinched equator during late cytokinesis
  const midIn = subPhase(progress, 0.74, 0.83);
  const midOut = 1 - subPhase(progress, 0.89, 0.97);
  const midbodyIntensity = midIn * midOut;

  // Two daughter nuclei reform around the separated chromosome sets
  const daughterNucleusScale = subPhase(progress, 0.73, 0.94);

  // Orbiting halo of the 13 collected artifacts expands around the twin cells
  const artifactOrbitRadius = lerp(17.0, 26.5, splitT);

  // Sweeping, unhurried cinematic camera with slight dwell on metaphase plate and cleavage furrow
  const baseAngle = progress * Math.PI * 1.25 - 0.38 + (progress >= 1 ? showcaseOrbitSec * 0.2 : 0);
  const camRadius = lerp(28.5, 45.5, subPhase(progress, 0.42, 0.92));
  const camHeight =
    lerp(8.2, 13.8, subPhase(progress, 0.2, 0.86)) + Math.sin(baseAngle * 1.4) * 1.8;

  const cameraPos: Vec3 = {
    x: Math.sin(baseAngle) * camRadius,
    y: camHeight,
    z: Math.cos(baseAngle) * camRadius,
  };

  const cameraLookAt: Vec3 = {
    x: 0,
    y: 0.4,
    z: 0,
  };

  return {
    phase,
    progress,
    cameraPos,
    cameraLookAt,
    cellSeparationX,
    parentStretchX,
    parentMembraneOpacity,
    daughterMembraneBlend,
    contractileRingRadius,
    contractileRingOpacity,
    poleOffsetX,
    spindleOpacity,
    chromosomeScale,
    metaphaseAlignment,
    chromatidSeparationX,
    parentNucleusOpacity,
    daughterNucleusScale,
    artifactOrbitRadius,
    nuclearEnvelopeFragmentation,
    kinetochoreGlow,
    asterRaySpread,
    organellePartitionProgress,
    midbodyIntensity,
    showCompletionCard: progress >= 0.9,
  };
}
