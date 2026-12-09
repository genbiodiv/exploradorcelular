import type { LocalizedText, MissionBiome, VisualAestheticMode } from '../types/game';

export const VISUAL_AESTHETIC_ORDER: VisualAestheticMode[] = [
  'ink_paper',
  'scientific',
  'cosmic_space',
];

export interface AestheticMetadata {
  id: VisualAestheticMode;
  label: LocalizedText;
  shortLabel: LocalizedText;
  description: LocalizedText;
  swatchColors: [string, string, string];
  accentColor: string;
}

export const VISUAL_AESTHETICS: Record<VisualAestheticMode, AestheticMetadata> = {
  scientific: {
    id: 'scientific',
    label: {
      en: 'Scientific Models',
      es: 'Modelos científicos',
    },
    shortLabel: {
      en: 'Scientific',
      es: 'Científico',
    },
    description: {
      en: 'Bioluminescent cellular models with realistic organic depth and translucent membranes.',
      es: 'Modelos celulares bioluminiscentes con volumen orgánico y membranas translúcidas.',
    },
    swatchColors: ['#07141d', '#2db5a3', '#8b7cf6'],
    accentColor: '#2db5a3',
  },
  ink_paper: {
    id: 'ink_paper',
    label: {
      en: 'Ink on Paper (Default)',
      es: 'Papel y tinta (predeterminado)',
    },
    shortLabel: {
      en: 'Ink & Paper',
      es: 'Papel y tinta',
    },
    description: {
      en: 'Alternating black-and-white hand-drawn paper illustration with varying ink lines. Structures awaken into vibrant multicolor as you complete missions or inspect them.',
      es: 'Ilustración en blanco y negro sobre papel, con trazos de distinto grosor. Al completar misiones o explorar estructuras, estas cobran vida a todo color.',
    },
    swatchColors: ['#f6f3ea', '#9c988e', '#111113'],
    accentColor: '#111113',
  },
  cosmic_space: {
    id: 'cosmic_space',
    label: {
      en: 'Cosmic Space',
      es: 'Espacial luminoso',
    },
    shortLabel: {
      en: 'Cosmic',
      es: 'Espacial',
    },
    description: {
      en: 'Vibrant neon-nebula colors, starfields, and glowing celestial organelles in deep space.',
      es: 'Colores vibrantes de estilo espacial, fondos estrellados y orgánulos luminosos.',
    },
    swatchColors: ['#07031c', '#00f0ff', '#ff3df0'],
    accentColor: '#d946ef',
  },
};

export function cycleVisualAesthetic(current: VisualAestheticMode): VisualAestheticMode {
  const idx = VISUAL_AESTHETIC_ORDER.indexOf(current);
  return VISUAL_AESTHETIC_ORDER[(idx + 1) % VISUAL_AESTHETIC_ORDER.length];
}

export interface SceneAtmospherePreset {
  lobbyBackground: number;
  lobbyFog: number;
  lobbyFogDensity: number;
  missionFogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  keyColor: number;
  keyIntensity: number;
  rimColor: number;
  rimIntensity: number;
  exposureScale: number;
  showCosmicBackdrop: boolean;
}

export const AESTHETIC_ATMOSPHERE: Record<VisualAestheticMode, SceneAtmospherePreset> = {
  scientific: {
    lobbyBackground: 0x07141d,
    lobbyFog: 0x07141d,
    lobbyFogDensity: 0.0065,
    missionFogDensity: 0.0078,
    hemiSky: 0x5ad4e8,
    hemiGround: 0x0b1f2e,
    hemiIntensity: 1.15,
    keyColor: 0xfff1d6,
    keyIntensity: 1.75,
    rimColor: 0x63d8d0,
    rimIntensity: 0.72,
    exposureScale: 1.12,
    showCosmicBackdrop: false,
  },
  ink_paper: {
    lobbyBackground: 0xf6f3ea,
    lobbyFog: 0xf6f3ea,
    lobbyFogDensity: 0.0052,
    missionFogDensity: 0.0056,
    hemiSky: 0xffffff,
    hemiGround: 0xd9d4c7,
    hemiIntensity: 1.48,
    keyColor: 0xfffdf8,
    keyIntensity: 1.42,
    rimColor: 0xe9e4d8,
    rimIntensity: 0.55,
    exposureScale: 1.0,
    showCosmicBackdrop: false,
  },
  cosmic_space: {
    lobbyBackground: 0x040214,
    lobbyFog: 0x08031f,
    lobbyFogDensity: 0.0042,
    missionFogDensity: 0.0050,
    hemiSky: 0x50d8ff,
    hemiGround: 0x2a0845,
    hemiIntensity: 1.08,
    keyColor: 0xffe49e,
    keyIntensity: 1.55,
    rimColor: 0xff4df2,
    rimIntensity: 1.18,
    exposureScale: 1.14,
    showCosmicBackdrop: true,
  },
};

const SCIENTIFIC_BIOME_FOG: Record<MissionBiome, number> = {
  gene_to_signal: 0x07141d,
  mitochondria_cristae: 0x1a1008,
  proteostasis_vault: 0x170a14,
  nucleus_chromatin: 0x0e0a22,
  ribosome_cytosol: 0x061b1e,
  er_labyrinth: 0x1e0e0b,
  golgi_secretory: 0x061a18,
  membrane_signaling: 0x061426,
  endosome_trafficking: 0x0c1126,
};

const COSMIC_BIOME_FOG: Record<MissionBiome, number> = {
  gene_to_signal: 0x090426,
  mitochondria_cristae: 0x1e0624,
  proteostasis_vault: 0x1c0321,
  nucleus_chromatin: 0x0e032b,
  ribosome_cytosol: 0x03182b,
  er_labyrinth: 0x21071e,
  golgi_secretory: 0x031a29,
  membrane_signaling: 0x050c2b,
  endosome_trafficking: 0x11052b,
};

const INK_BIOME_PAPER: Record<MissionBiome, number> = {
  gene_to_signal: 0xf6f3ea,
  mitochondria_cristae: 0xf8f4e8,
  proteostasis_vault: 0xf4f2ec,
  nucleus_chromatin: 0xf5f2eb,
  ribosome_cytosol: 0xf5f4ed,
  er_labyrinth: 0xf7f3ea,
  golgi_secretory: 0xf4f4ec,
  membrane_signaling: 0xf3f3ee,
  endosome_trafficking: 0xf5f2ee,
};

export function getMissionAtmosphereHex(
  aesthetic: VisualAestheticMode,
  biome: MissionBiome
): number {
  if (aesthetic === 'ink_paper') {
    return INK_BIOME_PAPER[biome] ?? 0xf6f3ea;
  }
  if (aesthetic === 'cosmic_space') {
    return COSMIC_BIOME_FOG[biome] ?? 0x090426;
  }
  return SCIENTIFIC_BIOME_FOG[biome] ?? 0x07141d;
}

export type InkFillRole = 'paper_white' | 'crosshatch_mid' | 'india_ink_black';
export type InkLineWeightTier = 'fine' | 'medium' | 'bold';

export interface InkStyleDecision {
  fillRole: InkFillRole;
  fillHex: number;
  lineWeightTier: InkLineWeightTier;
  outlineThickness: number; // world-space normal extrusion thickness (scaled cleanly by object size)
  edgeColorHex: number;
  useHatchMap: boolean;
}

/**
 * Pure deterministic alternating B&W paper-and-ink decision for any 3D mesh part.
 * Produces alternating crisp paper-white, hand-hatched neutral, and deep India-ink black volumes
 * paired with three distinct black pen nib thicknesses (fine / medium / bold).
 */
export function computeInkStyleForMesh(
  meshOrderIndex: number,
  sourceLuminance: number,
  boundingRadius: number,
  isHeroOrTarget: boolean
): InkStyleDecision {
  // Alternate cleanly across mesh parts so adjacent components form striking B&W ink contrast
  const bucket = Math.abs(meshOrderIndex) % 5;
  let fillRole: InkFillRole;
  if (bucket === 1 || (bucket === 4 && sourceLuminance < 0.34)) {
    fillRole = 'india_ink_black';
  } else if (bucket === 3 || (bucket === 2 && sourceLuminance < 0.56)) {
    fillRole = 'crosshatch_mid';
  } else {
    fillRole = 'paper_white';
  }

  // Determine calligraphic nib thickness tier (bold outer heroes, medium structures, fine details)
  let lineWeightTier: InkLineWeightTier;
  if (isHeroOrTarget || boundingRadius >= 3.2 || meshOrderIndex % 4 === 0) {
    lineWeightTier = 'bold';
  } else if (boundingRadius >= 1.1 || meshOrderIndex % 2 === 0) {
    lineWeightTier = 'medium';
  } else {
    lineWeightTier = 'fine';
  }

  // Distinct visible thickness values (world-space extrusion multiplied gently by radius)
  const thicknessTable: Record<InkLineWeightTier, number> = {
    fine: 0.022,
    medium: 0.052,
    bold: 0.095,
  };

  const fillHexMap: Record<InkFillRole, number> = {
    paper_white: 0xfbf9f3,
    crosshatch_mid: 0xe6e1d5,
    india_ink_black: 0x151518,
  };

  return {
    fillRole,
    fillHex: fillHexMap[fillRole],
    lineWeightTier,
    outlineThickness: thicknessTable[lineWeightTier],
    // Solid black parts get crisp paper-white interior etching lines so details stay sharp
    edgeColorHex: fillRole === 'india_ink_black' ? 0xf6f3ea : 0x0c0c0e,
    useHatchMap: fillRole === 'crosshatch_mid',
  };
}

/**
 * Pure RGB -> HSL -> vibrant cosmic nebula RGB converter.
 * Maps cellular hues into luminous electric space colors (cyan, neon magenta, supernova gold,
 * aurora emerald, plasma violet) with high saturation and bright emissive energy.
 */
export function transformRgbToCosmic(
  r: number,
  g: number,
  b: number
): { color: [number, number, number]; emissive: [number, number, number]; emissiveIntensity: number } {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) * 0.5;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      default:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  } else {
    // Neutral tones tint toward luminous starlight cyan-violet
    h = 0.58;
    s = 0.65;
  }

  // Preserve distinct organelle hue separation while boosting saturation to vibrant cosmic neon
  const cosmicH = (h * 0.96 + 0.02) % 1;
  const cosmicS = Math.max(0.86, Math.min(1.0, s * 1.4 + 0.34));
  const cosmicL = Math.max(0.44, Math.min(0.58, l * 0.45 + 0.26));

  const hslToRgb = (hh: number, ss: number, ll: number): [number, number, number] => {
    const q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss;
    const p = 2 * ll - q;
    const hue2rgb = (tVal: number) => {
      let t = tVal;
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [hue2rgb(hh + 1 / 3), hue2rgb(hh), hue2rgb(hh - 1 / 3)];
  };

  const color = hslToRgb(cosmicH, cosmicS, cosmicL);
  const emissive = hslToRgb((cosmicH + 0.025) % 1, Math.min(1, cosmicS + 0.06), Math.min(0.54, cosmicL * 0.88));

  return {
    color,
    emissive,
    emissiveIntensity: 0.56,
  };
}

/**
 * Pure multicolored hand-painted illustration palette for awakened structures in Ink-on-Paper mode.
 * Preserves vibrant distinct hues across adjacent sub-parts of an organelle or structure
 * (like luminous watercolor/gouache painted inside crisp black ink outlines on archival paper).
 */
export function computeMulticoloredInkRgb(
  r: number,
  g: number,
  b: number,
  meshOrderIndex: number
): [number, number, number] {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) * 0.5;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      default:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  } else {
    // Neutral parts receive harmonic vibrant rainbow accents across sub-meshes
    h = ((Math.abs(meshOrderIndex) * 0.19) % 1);
    s = 0.78;
  }

  // Spread adjacent sub-parts across rich multicolored analogous/triadic accents so every awakened structure looks genuinely multicolored!
  const harmonicOffsets = [0, 0.14, -0.12, 0.28, -0.22, 0.42];
  const hueOffset = harmonicOffsets[Math.abs(meshOrderIndex) % harmonicOffsets.length];
  const multiH = ((h + hueOffset) % 1 + 1) % 1;
  const multiS = Math.max(0.76, Math.min(0.98, s * 1.35 + 0.28));
  const multiL = Math.max(0.42, Math.min(0.62, l * 0.48 + 0.28));

  const q = multiL < 0.5 ? multiL * (1 + multiS) : multiL + multiS - multiL * multiS;
  const p = 2 * multiL - q;
  const hue2rgb = (tVal: number) => {
    let t = tVal;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [hue2rgb(multiH + 1 / 3), hue2rgb(multiH), hue2rgb(multiH - 1 / 3)];
}

