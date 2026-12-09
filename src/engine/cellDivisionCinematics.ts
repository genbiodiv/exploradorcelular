import type { LocalizedText, Vec3 } from '../types/game';

export type CellDivisionPhase =
  | 'prophase'
  | 'metaphase'
  | 'anaphase'
  | 'cytokinesis'
  | 'complete';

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
      en: 'Prophase — Packing DNA & Building the Spindle',
      es: 'Profase — Compactación del ADN y formación del huso',
    },
    caption: {
      en: 'Every chromosome condenses into paired sister chromatids as two centrosomes move to opposite poles and weave the mitotic spindle.',
      es: 'Cada cromosoma se compacta en cromátidas hermanas mientras dos centrosomas se desplazan a polos opuestos y tienden el huso mitótico.',
    },
    accentColor: '#a78bfa',
  },
  metaphase: {
    id: 'metaphase',
    stepNumber: 2,
    title: {
      en: 'Metaphase — Perfect Alignment at the Center',
      es: 'Metafase — Alineación precisa en el centro',
    },
    caption: {
      en: 'Microtubule spindle fibers lock onto every chromosome pair and align them neatly along the metaphase plate before the split.',
      es: 'Las fibras del huso se sujetan a cada par de cromosomas y los alinean con precisión en el plano ecuatorial antes de separarlos.',
    },
    accentColor: '#38bdf8',
  },
  anaphase: {
    id: 'anaphase',
    stepNumber: 3,
    title: {
      en: 'Anaphase — Pulling Sister Copies Apart',
      es: 'Anafase — Separación de las copias hermanas',
    },
    caption: {
      en: 'The checkpoint clears! Spindle fibers shorten and pull identical chromosome sets smoothly toward opposite ends of the lengthening cell.',
      es: '¡Se supera el punto de control! Las fibras del huso se acortan y llevan juegos idénticos de cromosomas hacia cada extremo de la célula.',
    },
    accentColor: '#34d399',
  },
  cytokinesis: {
    id: 'cytokinesis',
    stepNumber: 4,
    title: {
      en: 'Telophase & Cytokinesis — Pinching Into Two Cells',
      es: 'Telofase y citocinesis — División en dos células',
    },
    caption: {
      en: 'Two new nuclear envelopes form around the separated DNA while an actomyosin contractile ring pinches the plasma membrane right down the middle.',
      es: 'Dos nuevas envolturas nucleares rodean el ADN ya separado mientras un anillo contráctil de actomiosina estrecha la membrana plasmática por la mitad.',
    },
    accentColor: '#fbbf24',
  },
  complete: {
    id: 'complete',
    stepNumber: 5,
    title: {
      en: 'Two Living Daughter Cells Born!',
      es: '¡Nacen dos nuevas células hijas!',
    },
    caption: {
      en: 'All 13 cellular pathways and artifacts converged in harmony: one mastered cell has successfully divided into two thriving, genetically complete daughter cells.',
      es: 'Los 13 procesos celulares y sus artefactos trabajaron en perfecta armonía: la célula ha completado su ciclo y se ha dividido con éxito en dos células hijas sanas y completas.',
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
  /** Radius of the golden contractile cleavage ring (12.5 -> 0.35) */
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
  /** Separation distance of sister chromatids toward +/- X poles (0 -> 10.5) */
  chromatidSeparationX: number;
  /** Opacity of the original parent nuclear envelope (1 -> 0 during prophase) */
  parentNucleusOpacity: number;
  /** Scale of the two newly reforming daughter nuclei (0 -> 1 during telophase/cytokinesis) */
  daughterNucleusScale: number;
  /** Radius of the 13 orbiting golden artifact sparks */
  artifactOrbitRadius: number;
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
 * Pure deterministic choreographer for the 3D Mitosis & Cytokinesis Grand Finale.
 * Drives all geometry parameters and a smooth cinematic orbit camera across 5 biological phases:
 *   0.00 - 0.22: Prophase (condensation, nuclear envelope breakdown, centrosome migration)
 *   0.22 - 0.44: Metaphase (spindle tension & equatorial alignment of chromosome pairs)
 *   0.44 - 0.68: Anaphase (sister chromatid separation + cell elongation)
 *   0.68 - 0.90: Telophase & Cytokinesis (contractile ring cleavage + two daughter nuclei reform)
 *   0.90 - 1.00: Complete (two glowing separated daughter cells + celebratory gentle orbit)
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
  const chromosomeScale = lerp(0.35, 1.0, subPhase(progress, 0.0, 0.2));
  // Original nuclear envelope breaks down during prophase
  const parentNucleusOpacity = lerp(0.85, 0, subPhase(progress, 0.06, 0.24));
  // Chromosomes align cleanly onto the central metaphase plate
  const metaphaseAlignment = subPhase(progress, 0.16, 0.4);
  // Centrosomes migrate to opposite poles, then drift further as the cell elongates
  const poleOffsetX =
    lerp(2.6, 10.2, subPhase(progress, 0.0, 0.26)) +
    lerp(0, 5.4, subPhase(progress, 0.44, 0.88));

  // Mitotic spindle builds in prophase/metaphase, stays bright in anaphase, fades during cytokinesis
  const spindleIn = subPhase(progress, 0.08, 0.28);
  const spindleOut = 1 - subPhase(progress, 0.72, 0.9);
  const spindleOpacity = spindleIn * spindleOut;

  // Sister chromatids pull apart during anaphase and settle into daughter centers
  const chromatidSeparationX =
    lerp(0, 9.6, subPhase(progress, 0.44, 0.68)) +
    lerp(0, 4.9, subPhase(progress, 0.68, 0.92));

  // Cell stretches during anaphase and pinches into two separated daughter cells in cytokinesis
  const parentStretchX = lerp(1.0, 1.62, subPhase(progress, 0.44, 0.78));
  const splitT = subPhase(progress, 0.64, 0.92);
  const cellSeparationX = lerp(0, 14.5, splitT);
  const parentMembraneOpacity = lerp(1, 0, subPhase(progress, 0.68, 0.86));
  const daughterMembraneBlend = subPhase(progress, 0.6, 0.86);

  // Actomyosin contractile cleavage ring appears around the equator and constricts tightly
  const ringIn = subPhase(progress, 0.62, 0.72);
  const ringPinch = subPhase(progress, 0.68, 0.89);
  const ringOut = 1 - subPhase(progress, 0.86, 0.95);
  const contractileRingRadius = lerp(11.6, 0.35, ringPinch);
  const contractileRingOpacity = ringIn * ringOut;

  // Two daughter nuclei reform around the separated chromosome sets
  const daughterNucleusScale = subPhase(progress, 0.72, 0.93);

  // Orbiting halo of the 13 collected artifacts expands around the twin cells
  const artifactOrbitRadius = lerp(16.5, 25.5, splitT);

  // Sweeping cinematic camera: starts close for prophase, glides around metaphase plate,
  // pulls back cleanly to frame both separated daughter cells, then keeps a gentle live orbit
  const baseAngle = progress * Math.PI * 1.15 - 0.35 + (progress >= 1 ? showcaseOrbitSec * 0.22 : 0);
  const camRadius = lerp(29, 44, subPhase(progress, 0.42, 0.92));
  const camHeight = lerp(8.5, 13.5, subPhase(progress, 0.2, 0.85)) + Math.sin(baseAngle * 1.5) * 1.6;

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
    showCompletionCard: progress >= 0.88,
  };
}
