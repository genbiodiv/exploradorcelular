import type { BiologicalZoomLevel, LocalizedText } from '../types/game';

export interface BiologicalZoomSpec {
  id: BiologicalZoomLevel;
  order: number;
  label: LocalizedText;
  shortLabel: LocalizedText;
  scaleBarText: string;
  magnificationText: string;
  description: LocalizedText;
  fov: number;
  cameraPullbackLobby: number;
  cameraHeightLobby: number;
  cameraPullbackMission: number;
  focusDollyFactor: number; // 0 = normal position, >0 = smoothly glides closer to active complex/molecule
  revealMicroParticles: boolean;
  accentColor: string;
}

export const BIOLOGICAL_ZOOM_ORDER: BiologicalZoomLevel[] = [
  'whole_cell',
  'organelle',
  'complex',
  'molecule',
];

export const BIOLOGICAL_ZOOM_SPECS: Record<BiologicalZoomLevel, BiologicalZoomSpec> = {
  whole_cell: {
    id: 'whole_cell',
    order: 0,
    label: { en: 'Whole Cell', es: 'Célula Completa' },
    shortLabel: { en: 'Cell', es: 'Célula' },
    scaleBarText: '50 µm',
    magnificationText: '1×',
    description: {
      en: 'Panoramic view of the plasma membrane, lipid rafts, cytoskeletal highways, and all organelles.',
      es: 'Vista panorámica de la membrana plasmática, balsas lipídicas, citoesqueleto y orgánulos.',
    },
    fov: 86,
    cameraPullbackLobby: 14.5,
    cameraHeightLobby: 10.5,
    cameraPullbackMission: 8.5,
    focusDollyFactor: 0,
    revealMicroParticles: false,
    accentColor: '#38bdf8',
  },
  organelle: {
    id: 'organelle',
    order: 1,
    label: { en: 'Organelle', es: 'Orgánulo' },
    shortLabel: { en: 'Organelle', es: 'Orgánulo' },
    scaleBarText: '5 µm',
    magnificationText: '10×',
    description: {
      en: 'Compartment-level view for swimming through organelles and membrane chambers.',
      es: 'Vista de compartimento para nadar entre orgánulos y cámaras de membrana.',
    },
    fov: 72,
    cameraPullbackLobby: 0,
    cameraHeightLobby: 0,
    cameraPullbackMission: 0,
    focusDollyFactor: 0,
    revealMicroParticles: false,
    accentColor: '#5cd6c8',
  },
  complex: {
    id: 'complex',
    order: 2,
    label: { en: 'Complex', es: 'Complejo' },
    shortLabel: { en: 'Complex', es: 'Complejo' },
    scaleBarText: '50 nm',
    magnificationText: '1,000×',
    description: {
      en: 'Close-up macromolecular scale highlighting protein subunits, channels, and docking rings.',
      es: 'Escala macromolecular cercana que destaca subunidades proteicas, canales y anillos.',
    },
    fov: 50,
    cameraPullbackLobby: 0,
    cameraHeightLobby: 0,
    cameraPullbackMission: 0,
    focusDollyFactor: 0.42,
    revealMicroParticles: true,
    accentColor: '#a78bfa',
  },
  molecule: {
    id: 'molecule',
    order: 3,
    label: { en: 'Molecule', es: 'Molécula' },
    shortLabel: { en: 'Molecule', es: 'Molécula' },
    scaleBarText: '2 nm',
    magnificationText: '25,000×',
    description: {
      en: 'Atomic-neighborhood zoom inspecting active sites, ATP phosphates, glucose rings, and ions.',
      es: 'Zoom molecular fino para inspeccionar sitios activos, fosfatos de ATP, glucosa e iones.',
    },
    fov: 34,
    cameraPullbackLobby: 0,
    cameraHeightLobby: 0,
    cameraPullbackMission: 0,
    focusDollyFactor: 0.68,
    revealMicroParticles: true,
    accentColor: '#fbbf24',
  },
};

export function getZoomSpec(level: BiologicalZoomLevel): BiologicalZoomSpec {
  return BIOLOGICAL_ZOOM_SPECS[level] ?? BIOLOGICAL_ZOOM_SPECS.organelle;
}

export function stepZoomLevel(
  current: BiologicalZoomLevel,
  direction: 1 | -1
): BiologicalZoomLevel {
  const idx = BIOLOGICAL_ZOOM_ORDER.indexOf(current);
  const nextIdx = Math.max(0, Math.min(BIOLOGICAL_ZOOM_ORDER.length - 1, idx + direction));
  return BIOLOGICAL_ZOOM_ORDER[nextIdx];
}

export function getZoomDirection(
  from: BiologicalZoomLevel,
  to: BiologicalZoomLevel
): 'in' | 'out' | 'same' {
  const a = BIOLOGICAL_ZOOM_SPECS[from].order;
  const b = BIOLOGICAL_ZOOM_SPECS[to].order;
  if (b > a) return 'in';
  if (b < a) return 'out';
  return 'same';
}
