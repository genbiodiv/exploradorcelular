import type {
  LocalizedText,
  MissionStageDef,
  MolecularToolId,
  MolecularVisualKind,
  MoleculeEntity,
  PowerUpKind,
  SideQuestCategory,
} from '../types/game';
import { isInsideZones, resolveLabyrinthCollision, type CorridorZone } from '../engine/collision';

export interface MissionChallengePreview {
  id: string;
  category: SideQuestCategory;
  name: LocalizedText;
  objective: LocalizedText;
  requiredTool: Extract<MolecularToolId, 'binder' | 'catalyst' | 'chaperone' | 'transporter' | 'degrader'>;
  powerUpReward: PowerUpKind;
}

interface ChallengeTemplate {
  idSuffix: string;
  category: SideQuestCategory;
  atlasId: string;
  visualKind: MolecularVisualKind;
  name: LocalizedText;
  compartment: LocalizedText;
  objective: LocalizedText;
  functionDesc: LocalizedText;
  requiredTool: Extract<MolecularToolId, 'binder' | 'catalyst' | 'chaperone' | 'transporter' | 'degrader'>;
  powerUpReward: PowerUpKind;
  atpReward?: number;
  resourceReward?: number;
  foldingLoadDelta?: number;
  stressDelta?: number;
  membraneDelta?: number;
  proteinDelta?: number;
  wrongToolHint: LocalizedText;
  successMessage: LocalizedText;
}

export const SIDE_QUEST_CATEGORY_LABELS: Record<SideQuestCategory, LocalizedText> = {
  misfolded_protein: {
    en: 'Misfolded Proteins',
    es: 'Proteínas mal plegadas',
  },
  component_repair: {
    en: 'Component Repair',
    es: 'Reparar componentes',
  },
  sugar_atp: {
    en: 'Sugar & ATP Foraging',
    es: 'Azúcares y ATP',
  },
  protein_synthesis: {
    en: 'Protein Synthesis',
    es: 'Síntesis de proteínas',
  },
};

export const SIDE_QUEST_CATEGORY_COLORS: Record<SideQuestCategory, string> = {
  misfolded_protein: '#f87171',
  component_repair: '#a78bfa',
  sugar_atp: '#38bdf8',
  protein_synthesis: '#34d399',
};

const TEMPLATES: Record<string, ChallengeTemplate> = {
  misfolded_clump: {
    idSuffix: 'sq-misfolded-clump',
    category: 'misfolded_protein',
    atlasId: 'proteasome_26s',
    visualKind: 'misfolded_protein',
    name: {
      en: 'Tangled Misfolded Protein Cluster',
      es: 'Cúmulo de proteínas mal plegadas',
    },
    compartment: {
      en: 'Side Quest · Quality Control',
      es: 'Misión secundaria · Control de calidad',
    },
    objective: {
      en: 'Clear misfolded protein aggregates before they add extra cellular stress.',
      es: 'Elimina las proteínas mal plegadas antes de que aumenten el estrés celular.',
    },
    functionDesc: {
      en: 'Misfolded polypeptide aggregates clog nearby corridors and drain folding bandwidth unless cleared with Degrade / Recycle.',
      es: 'Los agregados de proteínas mal plegadas bloquean el entorno y aumentan el estrés hasta que los reciclas.',
    },
    requiredTool: 'degrader',
    powerUpReward: 'omni_tool',
    foldingLoadDelta: -18,
    stressDelta: -20,
    resourceReward: 14,
    wrongToolHint: {
      en: 'Use Degrade / Recycle [6] to break down this misfolded protein cluster and unlock Universal Omni-Tool!',
      es: 'Usa Degradar / Reciclar [6] para despejar las proteínas mal plegadas y ganar la herramienta universal.',
    },
    successMessage: {
      en: 'Misfolded cluster cleared (-20 Stress, +18 Folding)! Power-Up active: Universal Omni-Tool!',
      es: '¡Proteínas mal plegadas despejadas (-20 estrés, +18 plegado)! Mejora activa: Herramienta universal.',
    },
  },
  misfolded_refold: {
    idSuffix: 'sq-misfolded-refold',
    category: 'misfolded_protein',
    atlasId: 'bip_chaperone',
    visualKind: 'misfolded_protein',
    name: {
      en: 'Stalled Unfolded Enzyme Tangle',
      es: 'Enzima atascada sin plegar',
    },
    compartment: {
      en: 'Side Quest · Chaperone Rescue',
      es: 'Misión secundaria · Rescate de plegado',
    },
    objective: {
      en: 'Refold a tangled nascent protein with a chaperone to relieve stress.',
      es: 'Ayuda a plegar una proteína enredada para aliviar la sobrecarga.',
    },
    functionDesc: {
      en: 'A freshly made enzyme tangled in mid-fold. Guiding it back into its native 3D shape restores folding capacity.',
      es: 'Una proteína recién fabricada se enredó a mitad de camino. Devolverle su forma recupera capacidad de plegado.',
    },
    requiredTool: 'chaperone',
    powerUpReward: 'growth',
    foldingLoadDelta: -22,
    stressDelta: -16,
    proteinDelta: 12,
    wrongToolHint: {
      en: 'Use Fold / Chaperone [4] to rescue this tangled protein and trigger Molecular Growth!',
      es: 'Usa Plegar / Chaperona [4] para rescatar esta proteína y crecer de tamaño.',
    },
    successMessage: {
      en: 'Protein rescued into native fold (+22 Folding, -16 Stress)! Power-Up active: Molecular Growth!',
      es: '¡Proteína plegada correctamente (+22 plegado, -16 estrés)! Mejora activa: Crecimiento molecular.',
    },
  },
  repair_channel: {
    idSuffix: 'sq-repair-channel',
    category: 'component_repair',
    atlasId: 'sec61_translocon',
    visualKind: 'sec61_translocon',
    name: {
      en: 'Damaged Membrane Channel Repair',
      es: 'Reparación de canal de membrana dañado',
    },
    compartment: {
      en: 'Side Quest · Structural Maintenance',
      es: 'Misión secundaria · Mantenimiento',
    },
    objective: {
      en: 'Stabilize and repair a worn membrane gate to reinforce cell integrity.',
      es: 'Repara una compuerta de membrana desgastada para reforzar la célula.',
    },
    functionDesc: {
      en: 'Oxidative wear has loosened this structural channel. Repairing it restores membrane integrity and fuels Molecular Growth.',
      es: 'El desgaste oxidativo aflojó este canal estructural. Repararlo fortalece la membrana y activa el crecimiento molecular.',
    },
    requiredTool: 'chaperone',
    powerUpReward: 'growth',
    membraneDelta: 22,
    foldingLoadDelta: -14,
    stressDelta: -10,
    wrongToolHint: {
      en: 'Use Fold / Chaperone [4] to stabilize this damaged component and unlock Molecular Growth!',
      es: 'Usa Plegar / Chaperona [4] para reparar este componente y activar Crecimiento molecular.',
    },
    successMessage: {
      en: 'Damaged component repaired (+22 Membrane, +14 Folding)! Power-Up active: Molecular Growth!',
      es: '¡Componente reparado (+22 membrana, +14 plegado)! Mejora activa: Crecimiento molecular.',
    },
  },
  repair_scaffold: {
    idSuffix: 'sq-repair-scaffold',
    category: 'component_repair',
    atlasId: 'secretory_vesicle',
    visualKind: 'autophagosome_cup',
    name: {
      en: 'Fractured Cytoskeletal Track Repair',
      es: 'Reparación de riel celular dañado',
    },
    compartment: {
      en: 'Side Quest · Track Maintenance',
      es: 'Misión secundaria · Reparación estructural',
    },
    objective: {
      en: 'Patch a fractured molecular transport rail so cargo flows smoothly.',
      es: 'Repara un tramo dañado del riel de transporte para que las cargas avancen sin atascos.',
    },
    functionDesc: {
      en: 'Re-docking fresh subunits along this worn track restores organelle traffic and grants a Speed Boost.',
      es: 'Acoplar nuevas subunidades en este riel desgastado restaura el tráfico interno y te da impulso de velocidad.',
    },
    requiredTool: 'binder',
    powerUpReward: 'speed_boost',
    membraneDelta: 18,
    resourceReward: 12,
    stressDelta: -10,
    wrongToolHint: {
      en: 'Use Recruit / Bind [2] to patch this damaged rail and gain Kinetic Surge speed!',
      es: 'Usa Reclutar / Unir [2] para reparar este riel y ganar Impulso de velocidad.',
    },
    successMessage: {
      en: 'Transport rail repaired (+18 Membrane, +12 Materials)! Power-Up active: Kinetic Surge!',
      es: '¡Riel reparado (+18 membrana, +12 materiales)! Mejora activa: Impulso de velocidad.',
    },
  },
  sugar_atp_cache: {
    idSuffix: 'sq-sugar-atp',
    category: 'sugar_atp',
    atlasId: 'glut_transporter',
    visualKind: 'glucose_shuttle',
    name: {
      en: 'Floating Glucose & ATP Reserve Pod',
      es: 'Reserva de azúcares y ATP',
    },
    compartment: {
      en: 'Side Quest · Energy Foraging',
      es: 'Misión secundaria · Búsqueda de energía',
    },
    objective: {
      en: 'Track down glucose molecules and convert them into fast ATP bursts.',
      es: 'Encuentra azúcares cercanos y conviértelos en un impulso rápido de ATP.',
    },
    functionDesc: {
      en: 'A rich pocket of glucose and ADP waiting to be catalyzed into fresh ATP—energizing your swim speed.',
      es: 'Una bolsa rica en glucosa y ADP lista para convertirse en ATP fresco y acelerar tu desplazamiento.',
    },
    requiredTool: 'catalyst',
    powerUpReward: 'speed_boost',
    atpReward: 30,
    resourceReward: 14,
    wrongToolHint: {
      en: 'Use Catalyze / Modify [3] to harvest glucose into ATP and trigger Kinetic Surge!',
      es: 'Usa Catalizar / Modificar [3] para convertir los azúcares en ATP y ganar Impulso de velocidad.',
    },
    successMessage: {
      en: 'Glucose harvested into fresh ATP (+30 ATP, +14 Materials)! Power-Up active: Kinetic Surge!',
      es: '¡Azúcares convertidos en ATP (+30 ATP, +14 materiales)! Mejora activa: Impulso de velocidad.',
    },
  },
  sugar_importer: {
    idSuffix: 'sq-sugar-import',
    category: 'sugar_atp',
    atlasId: 'glut_transporter',
    visualKind: 'glut_transporter',
    name: {
      en: 'Express Sugar & Fuel Shuttle',
      es: 'Lanzadera rápida de azúcares y ATP',
    },
    compartment: {
      en: 'Side Quest · Fuel Delivery',
      es: 'Misión secundaria · Suministro de combustible',
    },
    objective: {
      en: 'Import sugar fuel packets to refill ATP and accelerate across the pathway.',
      es: 'Importa paquetes de azúcar para recargar ATP y moverte mucho más rápido.',
    },
    functionDesc: {
      en: 'Pulls extracellular sugars into glycolysis so ATP stays abundant during demanding steps.',
      es: 'Introduce azúcares hacia la glucólisis para mantener abundante energía ATP en los tramos exigentes.',
    },
    requiredTool: 'transporter',
    powerUpReward: 'speed_boost',
    atpReward: 28,
    resourceReward: 16,
    wrongToolHint: {
      en: 'Use Transport / Dock [5] to pull in sugars and activate Kinetic Surge speed!',
      es: 'Usa Transportar / Acoplar [5] para importar azúcares y activar Impulso de velocidad.',
    },
    successMessage: {
      en: 'Sugar fuel imported (+28 ATP, +16 Materials)! Power-Up active: Kinetic Surge!',
      es: '¡Azúcares importados (+28 ATP, +16 materiales)! Mejora activa: Impulso de velocidad.',
    },
  },
  protein_synthesis_pod: {
    idSuffix: 'sq-protein-synth',
    category: 'protein_synthesis',
    atlasId: 'ribosome_80s',
    visualKind: 'ribosome_complex',
    name: {
      en: 'Rapid Ribosomal Protein Synthesis',
      es: 'Síntesis rápida de proteínas',
    },
    compartment: {
      en: 'Side Quest · Protein Assembly',
      es: 'Misión secundaria · Fábrica de proteínas',
    },
    objective: {
      en: 'Assemble backup helper proteins on a free ribosome to empower your tools.',
      es: 'Fabrica proteínas auxiliares en un ribosoma libre para potenciar tus herramientas.',
    },
    functionDesc: {
      en: 'Synthesizing fresh helper enzymes replenishes protein abundance and unlocks Universal Omni-Tool versatility.',
      es: 'Sintetizar nuevas enzimas de apoyo eleva tus reservas proteicas y desbloquea la Herramienta universal.',
    },
    requiredTool: 'binder',
    powerUpReward: 'omni_tool',
    resourceReward: 20,
    proteinDelta: 18,
    foldingLoadDelta: -10,
    wrongToolHint: {
      en: 'Use Recruit / Bind [2] to synthesize backup proteins and unlock Universal Omni-Tool!',
      es: 'Usa Reclutar / Unir [2] para sintetizar proteínas de refuerzo y ganar la Herramienta universal.',
    },
    successMessage: {
      en: 'Helper proteins synthesized (+18 Proteins, +20 Materials)! Power-Up active: Universal Omni-Tool!',
      es: '¡Proteínas sintetizadas (+18 proteínas, +20 materiales)! Mejora activa: Herramienta universal.',
    },
  },
};

/**
 * Selects 3 biologically contextual difficulty side quests for each mission
 * (covering misfolded proteins, component repair, sugar/ATP foraging, and protein synthesis).
 */
function getTemplateKeysForMission(missionId: string): string[] {
  switch (missionId) {
    case 'tutorial-first-steps':
      return ['sugar_atp_cache', 'misfolded_clump'];
    case 'mitochondrial-oxidation-run':
      return ['sugar_importer', 'misfolded_clump'];
    case 'from-gene-to-signal':
      return ['sugar_atp_cache', 'misfolded_clump', 'protein_synthesis_pod'];
    case 'energy-crisis':
      return ['sugar_importer', 'repair_channel', 'misfolded_clump'];
    case 'take-out-the-garbage':
      return ['misfolded_clump', 'misfolded_refold', 'sugar_atp_cache'];
    case 'the-silent-gene':
      return ['sugar_atp_cache', 'protein_synthesis_pod', 'repair_channel'];
    case 'the-unfinished-message':
      return ['protein_synthesis_pod', 'sugar_atp_cache', 'misfolded_clump'];
    case 'build-the-machine':
      return ['protein_synthesis_pod', 'misfolded_refold', 'sugar_atp_cache'];
    case 'the-protein-that-got-lost':
      return ['misfolded_clump', 'repair_scaffold', 'sugar_importer'];
    case 'folding-under-pressure':
      return ['misfolded_clump', 'misfolded_refold', 'protein_synthesis_pod'];
    case 'package-outside-world':
      return ['repair_scaffold', 'sugar_importer', 'protein_synthesis_pod'];
    case 'the-message-from-outside':
      return ['sugar_atp_cache', 'repair_channel', 'protein_synthesis_pod'];
    case 'the-disappearing-receptor':
      return ['repair_channel', 'misfolded_clump', 'sugar_importer'];
    case 'the-broken-membrane':
      return ['repair_channel', 'repair_scaffold', 'sugar_atp_cache'];
    case 'should-we-divide':
      return ['protein_synthesis_pod', 'misfolded_clump', 'sugar_atp_cache'];
    default:
      return ['sugar_atp_cache', 'misfolded_clump', 'repair_channel'];
  }
}

export function getMissionChallengePreviews(missionId: string): MissionChallengePreview[] {
  const keys = getTemplateKeysForMission(missionId);
  return keys.map((key) => {
    const tpl = TEMPLATES[key];
    return {
      id: `${missionId}-${tpl.idSuffix}`,
      category: tpl.category,
      name: tpl.name,
      objective: tpl.objective,
      requiredTool: tpl.requiredTool,
      powerUpReward: tpl.powerUpReward,
    };
  });
}

/**
 * Generates contextual difficulty & side-quest entities (stageIndex === -3) placed safely inside
 * the mission's walkable corridor zones alongside early/mid pathway stages so players spot them naturally.
 */
export function createMissionChallengeEntities(
  missionId: string,
  stages: MissionStageDef[],
  zones: CorridorZone[]
): MoleculeEntity[] {
  const keys = getTemplateKeysForMission(missionId);
  if (stages.length === 0) return [];

  return keys.map((key, idx) => {
    const tpl = TEMPLATES[key];
    // Spread pods across distinct stages along the mission corridor
    const stagePick = Math.min(
      stages.length - 1,
      Math.max(0, Math.floor(((idx + 0.5) / keys.length) * Math.max(1, stages.length - 1)))
    );
    const anchorStage = stages[stagePick];
    const sideSign = idx % 2 === 0 ? 1 : -1;
    const rawPos = {
      x: anchorStage.checkpointPosition.x + sideSign * 4.4,
      y: Math.max(2.3, anchorStage.checkpointPosition.y + 0.15),
      z: anchorStage.checkpointPosition.z + (idx % 2 === 0 ? -2.2 : 2.2),
    };
    const candidate =
      zones.length > 0
        ? resolveLabyrinthCollision(anchorStage.checkpointPosition, rawPos, zones)
        : rawPos;
    const clamped =
      zones.length === 0 || isInsideZones(candidate.x, candidate.z, zones)
        ? candidate
        : anchorStage.checkpointPosition;

    return {
      id: `${missionId}-${tpl.idSuffix}`,
      atlasId: tpl.atlasId,
      stageIndex: -3, // Contextual mission challenge & Power-Up side quest
      challengeCategory: tpl.category,
      powerUpReward: tpl.powerUpReward,
      sideQuestTitle: SIDE_QUEST_CATEGORY_LABELS[tpl.category],
      sideQuestWhy: tpl.objective,
      name: tpl.name,
      compartment: tpl.compartment,
      functionDesc: tpl.functionDesc,
      position: {
        x: Number(clamped.x.toFixed(2)),
        y: Number(rawPos.y.toFixed(2)),
        z: Number(clamped.z.toFixed(2)),
      },
      visualKind: tpl.visualKind,
      state: 'inactive',
      targetingSignal: 'none',
      partners: {
        en: 'Mission Side Quest · Grants Timed Power-Up',
        es: 'Misión secundaria · Otorga mejora temporal',
      },
      requiredTool: tpl.requiredTool,
      atpCost: 0,
      resourceCost: 0,
      foldingLoadDelta: tpl.foldingLoadDelta ?? 0,
      atpReward: tpl.atpReward ?? 0,
      resourceReward: tpl.resourceReward ?? 0,
      stressDelta: tpl.stressDelta ?? 0,
      membraneDelta: tpl.membraneDelta ?? 0,
      proteinDelta: tpl.proteinDelta ?? 0,
      nextState: 'active',
      wrongToolHint: tpl.wrongToolHint,
      successMessage: tpl.successMessage,
      completed: false,
    };
  });
}
