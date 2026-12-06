import type {
  CellularDynamicsState,
  LocalizedText,
  MissionBiome,
  MissionStageDef,
  MoleculeEntity,
  OrganelleId,
} from '../types/game';
import { createInitialCellularState } from '../engine/cellularSimulation';
import {
  ENERGY_CRISIS_ZONES,
  GARBAGE_CLEANUP_ZONES,
  GENE_TO_SIGNAL_ZONES,
  type CorridorZone,
} from '../engine/collision';
import {
  createGeneToSignalEntities,
  GENE_TO_SIGNAL_STAGES,
} from './missionGeneToSignal';
import {
  createEnergyCrisisEntities,
  ENERGY_CRISIS_INITIAL_CELLULAR,
  ENERGY_CRISIS_STAGES,
} from './missionEnergyCrisis';
import {
  createGarbageEntities,
  GARBAGE_INITIAL_CELLULAR,
  GARBAGE_STAGES,
} from './missionGarbage';

export interface PlayableMissionBlueprint {
  id: string;
  title: LocalizedText;
  shortTitle: LocalizedText;
  subtitle: LocalizedText;
  completionSummary: LocalizedText;
  organelleIds: OrganelleId[];
  biome: MissionBiome;
  accentColor: string;
  stages: MissionStageDef[];
  zones: CorridorZone[];
  createEntities: () => MoleculeEntity[];
  createInitialCellular: (completedBefore: boolean) => CellularDynamicsState;
}

export const PLAYABLE_MISSIONS: Record<string, PlayableMissionBlueprint> = {
  'from-gene-to-signal': {
    id: 'from-gene-to-signal',
    title: { en: 'From Gene to Signal', es: 'Del Gen a la Señal' },
    shortTitle: { en: 'Gene to Signal', es: 'Gen a la Señal' },
    subtitle: {
      en: 'Nucleus → Rough ER → Golgi → Plasma Membrane → Transcriptional Feedback',
      es: 'Núcleo → RE Rugoso → Golgi → Membrana Plasmática → Retroalimentación',
    },
    completionSummary: {
      en: 'You awakened a silenced chromatin locus, guided mRNA export and co-translational Rough ER folding, matured the receptor in the Golgi, fused it into the plasma membrane, and relayed an extracellular ligand back into a new transcriptional response.',
      es: 'Despertaste un locus cromatínico silenciado, guiaste el ARNm y el plegamiento en el RE rugoso, maduraste el receptor en el Golgi, lo insertaste en la membrana y transmitiste la señal externa hacia una nueva respuesta transcripcional.',
    },
    organelleIds: ['nucleus', 'rough_er', 'ribosomes', 'golgi', 'plasma_membrane'],
    biome: 'gene_to_signal',
    accentColor: '#38bdf8',
    stages: GENE_TO_SIGNAL_STAGES,
    zones: GENE_TO_SIGNAL_ZONES,
    createEntities: createGeneToSignalEntities,
    createInitialCellular: (completedBefore) => createInitialCellularState(completedBefore),
  },
  'energy-crisis': {
    id: 'energy-crisis',
    title: { en: 'Energy Crisis', es: 'Crisis Energética' },
    shortTitle: { en: 'Energy Crisis', es: 'Crisis Energética' },
    subtitle: {
      en: 'Mitochondrial Cristae · Pyruvate → TCA → ETC Complexes I–IV → F₀F₁ ATP Synthase → ANT',
      es: 'Crestas Mitocondriales · Piruvato → Krebs → Complejos I–IV → ATP Sintasa F₀F₁ → ANT',
    },
    completionSummary: {
      en: 'You imported pyruvate across the inner membrane, spun the TCA cycle to charge NADH, propelled electrons through Complexes I, III, and IV onto O₂ to rebuild the proton-motive force, turned the F₀F₁ rotary turbine, and exported fresh ATP through ANT to rescue the cell.',
      es: 'Importaste piruvato a la matriz, activaste el ciclo de Krebs para cargar NADH, impulsaste electrones por los Complejos I, III y IV hacia el O₂ para restaurar la fuerza protón-motriz, giraste la turbina F₀F₁ y exportaste ATP fresco mediante ANT.',
    },
    organelleIds: ['mitochondria'],
    biome: 'mitochondria_cristae',
    accentColor: '#f5b942',
    stages: ENERGY_CRISIS_STAGES,
    zones: ENERGY_CRISIS_ZONES,
    createEntities: createEnergyCrisisEntities,
    createInitialCellular: () => ({ ...ENERGY_CRISIS_INITIAL_CELLULAR }),
  },
  'take-out-the-garbage': {
    id: 'take-out-the-garbage',
    title: { en: 'Take Out the Garbage', es: 'Sacar la Basura' },
    shortTitle: { en: 'Take Out the Garbage', es: 'Sacar la Basura' },
    subtitle: {
      en: 'Proteostasis Vault · ERAD → K48 Ubiquitin → 26S Proteasome → PINK1/Parkin Mitophagy → Autolysosome',
      es: 'Bóveda de Proteostasis · ERAD → Ubiquitina K48 → Proteasoma 26S → Mitofagia → Autolisosoma',
    },
    completionSummary: {
      en: 'You triaged misfolded ER polypeptides for ERAD, tagged them with K48 poly-ubiquitin for 26S proteasomal shredding, flagged a ROS-leaking mitochondrion with PINK1/Parkin, sealed an LC3-II autophagosome, acidified the lysosome via V-ATPase, and recycled the organelle in an autolysosome.',
      es: 'Clasificaste proteínas mal plegadas para ERAD, las etiquetaste con poli-ubiquitina K48 para el proteasoma 26S, marcaste una mitocondria dañada con PINK1/Parkin, sellaste un autofagosoma LC3-II, acidificaste el lisosoma con V-ATPasa y reciclaste el orgánulo.',
    },
    organelleIds: ['lysosomes', 'proteasomes'],
    biome: 'proteostasis_vault',
    accentColor: '#e85d75',
    stages: GARBAGE_STAGES,
    zones: GARBAGE_CLEANUP_ZONES,
    createEntities: createGarbageEntities,
    createInitialCellular: () => ({ ...GARBAGE_INITIAL_CELLULAR }),
  },
};

export const PLAYABLE_MISSION_LIST: PlayableMissionBlueprint[] = [
  PLAYABLE_MISSIONS['from-gene-to-signal'],
  PLAYABLE_MISSIONS['energy-crisis'],
  PLAYABLE_MISSIONS['take-out-the-garbage'],
];

export function getMissionBlueprint(missionId: string): PlayableMissionBlueprint {
  return PLAYABLE_MISSIONS[missionId] ?? PLAYABLE_MISSIONS['from-gene-to-signal'];
}

export function isPlayableMissionId(missionId: string): boolean {
  return missionId in PLAYABLE_MISSIONS;
}
