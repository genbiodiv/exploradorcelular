import type { LocalizedText, MoleculeEntity, Vec3 } from '../types/game';

export interface MissionSideQuestMeta {
  missionId: string;
  title: LocalizedText;
  demandSummary: LocalizedText;
  energyNote: LocalizedText;
}

interface SideQuestBlueprintsConfig {
  meta: MissionSideQuestMeta;
  steps: Array<{
    idSuffix: string;
    atlasId: string;
    name: LocalizedText;
    compartment: LocalizedText;
    functionDesc: LocalizedText;
    visualKind: 'glut_transporter' | 'glucose_shuttle' | 'respiration_hub' | 'nutrient_importer';
    requiredTool: 'transporter' | 'catalyst' | 'binder';
    position: Vec3;
    atpReward: number;
    resourceReward: number;
    stressDelta?: number;
    membraneDelta?: number;
    foldingLoadDelta?: number;
    wrongToolHint: LocalizedText;
    successMessage: LocalizedText;
    why: LocalizedText;
  }>;
}

/**
 * Side-quest placements are carefully anchored inside each mission's navigable CorridorZone[]
 * so every supply station is reachable, scannable, and clearly visible off the main pathway.
 */
function makeGlucoseRespirationSteps(
  pos1: Vec3,
  pos2: Vec3,
  pos3: Vec3,
  contextEn: string,
  contextEs: string
): SideQuestBlueprintsConfig['steps'] {
  return [
    {
      idSuffix: 'sq-glut-intake',
      atlasId: 'glut_transporter',
      name: {
        en: 'Membrane GLUT Glucose Transporter',
        es: 'Transportador de Glucosa GLUT (Membrana)',
      },
      compartment: { en: 'Plasma Membrane Supply Port', es: 'Puerto de Membrana Plasmática' },
      functionDesc: {
        en: 'Facilitates passive intake of extracellular glucose across the plasma membrane to fuel glycolysis and ATP synthesis.',
        es: 'Facilita la entrada de glucosa extracelular por la membrana plasmática para alimentar la glucólisis y la síntesis de ATP.',
      },
      visualKind: 'glut_transporter',
      requiredTool: 'transporter',
      position: pos1,
      atpReward: 6,
      resourceReward: 18,
      wrongToolHint: {
        en: 'Use Transport / Dock [5] to open the membrane GLUT channel and let glucose enter the cell.',
        es: 'Usa Transportar / Acoplar [5] para abrir el canal GLUT de la membrana y permitir la entrada de glucosa.',
      },
      successMessage: {
        en: 'Glucose entered through GLUT! Now carry the sugar into glycolysis to make pyruvate for the mitochondria (+18 Materials).',
        es: '¡Entró glucosa por GLUT! Ahora lleva el azúcar a la glucólisis para producir piruvato hacia la mitocondria (+18 Materiales).',
      },
      why: {
        en: `Step 1: Open the membrane GLUT channel to import glucose—cells cannot build ATP out of thin air (${contextEn}).`,
        es: `Paso 1: Abre el canal GLUT en la membrana para importar glucosa: la célula no puede crear ATP de la nada (${contextEs}).`,
      },
    },
    {
      idSuffix: 'sq-glycolysis-shuttle',
      atlasId: 'pyruvate_carrier',
      name: {
        en: 'Glycolysis & Pyruvate Shuttle',
        es: 'Glucólisis y Lanzadera de Piruvato',
      },
      compartment: { en: 'Cytosolic Metabolic Lane', es: 'Carril Metabólico Citosólico' },
      functionDesc: {
        en: 'Splits imported glucose into pyruvate molecules and shuttles them straight to the mitochondria for aerobic respiration.',
        es: 'Divide la glucosa importada en moléculas de piruvato y las lleva directamente a la mitocondria para la respiración aeróbica.',
      },
      visualKind: 'glucose_shuttle',
      requiredTool: 'catalyst',
      position: pos2,
      atpReward: 10,
      resourceReward: 12,
      wrongToolHint: {
        en: 'Use Catalyze / Modify [3] to split glucose into pyruvate and load it toward the mitochondria.',
        es: 'Usa Catalizar / Modificar [3] para dividir la glucosa en piruvato y llevarlo a la mitocondria.',
      },
      successMessage: {
        en: 'Glycolysis yielded 2 net ATP + pyruvate fuel! Deliver it to the Mitochondrial Respiration Hub next (+10 ATP).',
        es: '¡La glucólisis generó 2 ATP netos y combustible de piruvato! Entrégalo ahora en el centro de respiración mitocondrial (+10 ATP).',
      },
      why: {
        en: 'Step 2: Split glucose into pyruvate in the cytosol and bring fuel molecules to the mitochondria.',
        es: 'Paso 2: Divide la glucosa en piruvato en el citosol y lleva el combustible a la mitocondria.',
      },
    },
    {
      idSuffix: 'sq-mito-respiration',
      atlasId: 'atp_synthase',
      name: {
        en: 'Mitochondrial Respiration Hub',
        es: 'Centro de Respiración Mitocondrial',
      },
      compartment: { en: 'Mitochondrial Supply Alcove', es: 'Estación Mitocondrial de Apoyo' },
      functionDesc: {
        en: 'Burns pyruvate with oxygen via the TCA cycle and oxidative phosphorylation to yield ~30–32 ATP per glucose molecule.',
        es: 'Oxida el piruvato con oxígeno mediante el ciclo de Krebs y la fosforilación oxidativa para generar ~30–32 ATP por glucosa.',
      },
      visualKind: 'respiration_hub',
      requiredTool: 'catalyst',
      position: pos3,
      atpReward: 42,
      resourceReward: 16,
      stressDelta: -8,
      wrongToolHint: {
        en: 'Use Catalyze / Modify [3] to run cellular respiration and spin ATP Synthase.',
        es: 'Usa Catalizar / Modificar [3] para activar la respiración celular y hacer girar la ATP Sintasa.',
      },
      successMessage: {
        en: 'Supply Quest Complete! Cellular respiration flooded the cell with fresh ATP (+42 ATP, +16 Materials) to power the main pathway.',
        es: '¡Misión secundaria completa! La respiración celular recargó la célula con ATP fresco (+42 ATP, +16 Materiales) para la vía principal.',
      },
      why: {
        en: `Step 3: Perform aerobic respiration in the mitochondria to unleash the ATP surge needed for ${contextEn}.`,
        es: `Paso 3: Realiza respiración aeróbica en la mitocondria para liberar el impulso de ATP necesario para ${contextEs}.`,
      },
    },
  ];
}

function makeNuclearMaterialSteps(
  pos1: Vec3,
  pos2: Vec3,
  pos3: Vec3,
  materialEn: string,
  materialEs: string
): SideQuestBlueprintsConfig['steps'] {
  return [
    {
      idSuffix: 'sq-nuc-importer',
      atlasId: 'nuclear_pore',
      name: {
        en: 'Membrane Glucose & Nucleoside Gate',
        es: 'Compuerta de Glucosa y Nucleósidos',
      },
      compartment: { en: 'Supply Intake Alcove', es: 'Estación de Entrada de Insumos' },
      functionDesc: {
        en: `Imports raw ${materialEn} and glucose precursors so the nucleus never stalls mid-process.`,
        es: `Importa ${materialEs} y precursores de glucosa para que el núcleo nunca se detenga a mitad del proceso.`,
      },
      visualKind: 'glut_transporter',
      requiredTool: 'transporter',
      position: pos1,
      atpReward: 6,
      resourceReward: 22,
      wrongToolHint: {
        en: 'Use Transport / Dock [5] to bring raw building blocks and glucose across the supply gate.',
        es: 'Usa Transportar / Acoplar [5] para ingresar bloques básicos y glucosa por la compuerta.',
      },
      successMessage: {
        en: `Imported raw ${materialEn} (+22 Materials)! Next, charge them with energy for nuclear enzymes.`,
        es: `¡Importados ${materialEs} (+22 Materiales)! Ahora cárgalos con energía para las enzimas nucleares.`,
      },
      why: {
        en: `Step 1: Gather ${materialEn}—DNA and RNA enzymes physically consume building blocks on every base.`,
        es: `Paso 1: Reúne ${materialEs}: las enzimas de ADN y ARN consumen bloques reales en cada base.`,
      },
    },
    {
      idSuffix: 'sq-nuc-charger',
      atlasId: 'atp_synthase',
      name: {
        en: 'Metabolic Precursor & Acetyl-CoA Shuttle',
        es: 'Lanzadera Metabólica y de Acetil-CoA',
      },
      compartment: { en: 'Cytosol-Nucleus Supply Corridor', es: 'Corredor de Suministro Nuclear' },
      functionDesc: {
        en: 'Converts imported sugars into pyruvate and acetyl-CoA donors while phosphorylating nucleotides.',
        es: 'Convierte azúcares importados en piruvato y donadores de acetil-CoA mientras fosforila nucleótidos.',
      },
      visualKind: 'glucose_shuttle',
      requiredTool: 'catalyst',
      position: pos2,
      atpReward: 12,
      resourceReward: 16,
      wrongToolHint: {
        en: 'Use Catalyze / Modify [3] to convert imported nutrients into active metabolic fuel and nucleotide triphosphates.',
        es: 'Usa Catalizar / Modificar [3] para convertir nutrientes en combustible metabólico y nucleótidos activos.',
      },
      successMessage: {
        en: 'Fuel and acetyl/nucleotide donors primed (+12 ATP, +16 Materials)! Power the mitochondrial station next.',
        es: '¡Combustible y donadores listos (+12 ATP, +16 Materiales)! Activa ahora la estación mitocondrial.',
      },
      why: {
        en: 'Step 2: Convert raw sugars into pyruvate and charge nucleosides into usable high-energy triphosphates.',
        es: 'Paso 2: Convierte azúcares en piruvato y carga nucleósidos en trifosfatos de alta energía.',
      },
    },
    {
      idSuffix: 'sq-nuc-resp',
      atlasId: 'atp_synthase',
      name: {
        en: 'Mitochondrial ATP Respiration Booster',
        es: 'Refuerzo de Respiración Mitocondrial',
      },
      compartment: { en: 'Perinuclear Mitochondrion', es: 'Mitocondria Perinuclear' },
      functionDesc: {
        en: 'Performs aerobic respiration right next to the nuclear envelope to supply continuous ATP for chromatin remodeling, splicing, and DNA repair.',
        es: 'Realiza respiración aeróbica junto a la envoltura nuclear para aportar ATP continuo a la remodelación, empalme y reparación del ADN.',
      },
      visualKind: 'respiration_hub',
      requiredTool: 'catalyst',
      position: pos3,
      atpReward: 38,
      resourceReward: 12,
      stressDelta: -6,
      wrongToolHint: {
        en: 'Use Catalyze / Modify [3] to run aerobic respiration and generate nuclear ATP.',
        es: 'Usa Catalizar / Modificar [3] para activar la respiración aeróbica y generar ATP nuclear.',
      },
      successMessage: {
        en: 'Supply Quest Complete! Perinuclear respiration refilled ATP & nuclear materials (+38 ATP, +12 Materials).',
        es: '¡Misión secundaria completa! La respiración perinuclear recargó el ATP y materiales nucleares (+38 ATP, +12 Materiales).',
      },
      why: {
        en: 'Step 3: Perform mitochondrial respiration so ATP-hungry nuclear complexes never stall.',
        es: 'Paso 3: Realiza respiración mitocondrial para que los complejos nucleares nunca se queden sin ATP.',
      },
    },
  ];
}

function makeAminoLipidSupplySteps(
  pos1: Vec3,
  pos2: Vec3,
  pos3: Vec3,
  nutrientNameEn: string,
  nutrientNameEs: string,
  purposeEn: string,
  purposeEs: string
): SideQuestBlueprintsConfig['steps'] {
  return [
    {
      idSuffix: 'sq-mem-import',
      atlasId: 'membrane_receptor',
      name: {
        en: `Membrane ${nutrientNameEn} Importer`,
        es: `Importador de ${nutrientNameEs} (Membrana)`,
      },
      compartment: { en: 'Membrane Supply Channel', es: 'Canal de Suministro de Membrana' },
      functionDesc: {
        en: `Brings extracellular ${nutrientNameEn.toLowerCase()} and glucose across the plasma membrane for ${purposeEn}.`,
        es: `Importa ${nutrientNameEs.toLowerCase()} y glucosa a través de la membrana plasmática para ${purposeEs}.`,
      },
      visualKind: 'nutrient_importer',
      requiredTool: 'transporter',
      position: pos1,
      atpReward: 6,
      resourceReward: 24,
      membraneDelta: 4,
      wrongToolHint: {
        en: `Use Transport / Dock [5] to open the membrane importer and bring in ${nutrientNameEn.toLowerCase()}.`,
        es: `Usa Transportar / Acoplar [5] para abrir el importador y traer ${nutrientNameEs.toLowerCase()}.`,
      },
      successMessage: {
        en: `${nutrientNameEn} imported (+24 Materials)! Next, route glucose-pyruvate fuel to the mitochondria.`,
        es: `¡${nutrientNameEs} importados (+24 Materiales)! Ahora lleva el combustible piruvato a la mitocondria.`,
      },
      why: {
        en: `Step 1: Import ${nutrientNameEn.toLowerCase()} from the membrane—every protein, vesicle, or lipid patch requires physical raw materials.`,
        es: `Paso 1: Importa ${nutrientNameEs.toLowerCase()} desde la membrana: cada proteína, vesícula o parche requiere materia prima real.`,
      },
    },
    {
      idSuffix: 'sq-fuel-shuttle',
      atlasId: 'pyruvate_carrier',
      name: {
        en: 'Glucose-to-Pyruvate Carrier',
        es: 'Transportador Glucosa-Piruvato',
      },
      compartment: { en: 'Cytosolic Fuel Lane', es: 'Ruta de Combustible Citosólico' },
      functionDesc: {
        en: 'Processes imported glucose into pyruvate and delivers high-energy carbon fuel to the mitochondrial supply hub.',
        es: 'Procesa la glucosa importada en piruvato y entrega combustible de carbono al centro mitocondrial.',
      },
      visualKind: 'glucose_shuttle',
      requiredTool: 'catalyst',
      position: pos2,
      atpReward: 10,
      resourceReward: 14,
      wrongToolHint: {
        en: 'Use Catalyze / Modify [3] to convert glucose into pyruvate and shuttle it to the mitochondria.',
        es: 'Usa Catalizar / Modificar [3] para convertir glucosa en piruvato y llevarlo a la mitocondria.',
      },
      successMessage: {
        en: 'Pyruvate delivered to the mitochondria (+10 ATP)! Run aerobic respiration at the Mitochondrial Hub next.',
        es: '¡Piruvato entregado a la mitocondria (+10 ATP)! Activa la respiración aeróbica en la estación mitocondrial.',
      },
      why: {
        en: 'Step 2: Break glucose into pyruvate and shuttle it to the mitochondria so respiration can ramp up.',
        es: 'Paso 2: Convierte glucosa en piruvato y llévalo a la mitocondria para acelerar la respiración.',
      },
    },
    {
      idSuffix: 'sq-atp-resp',
      atlasId: 'atp_synthase',
      name: {
        en: 'Mitochondrial Respiration & GTP/ATP Station',
        es: 'Estación Mitocondrial de Respiración y ATP/GTP',
      },
      compartment: { en: 'Mitochondrial Power Dock', es: 'Muelle Energético Mitocondrial' },
      functionDesc: {
        en: `Completes oxidative respiration to surge ATP/GTP reserves and boost folding/repair capacity for ${purposeEn}.`,
        es: `Completa la respiración oxidativa para recargar ATP/GTP y mejorar la capacidad de ${purposeEs}.`,
      },
      visualKind: 'respiration_hub',
      requiredTool: 'catalyst',
      position: pos3,
      atpReward: 40,
      resourceReward: 14,
      stressDelta: -8,
      foldingLoadDelta: -14,
      wrongToolHint: {
        en: 'Use Catalyze / Modify [3] to run mitochondrial respiration and recharge cellular ATP.',
        es: 'Usa Catalizar / Modificar [3] para ejecutar la respiración mitocondrial y recargar ATP.',
      },
      successMessage: {
        en: 'Supply Quest Complete! Cellular respiration energized ATP & materials (+40 ATP, +14 Materials).',
        es: '¡Misión secundaria completa! La respiración celular recargó el ATP y materiales (+40 ATP, +14 Materiales).',
      },
      why: {
        en: `Step 3: Perform mitochondrial respiration to pay the heavy ATP/GTP cost of ${purposeEn}.`,
        es: `Paso 3: Realiza respiración mitocondrial para cubrir el alto costo de ATP/GTP de ${purposeEs}.`,
      },
    },
  ];
}

// Standard 6-stage zone bounds:
// Zone 0: x [-9.5, 9.5], z [-14, 7]
// Zone 1: x [-9.5, 9.5], z [-30, -13]
// Zone 2: x [-9.5, 9.5], z [-45, -29]
const STD_POS_1: Vec3 = { x: -6.8, y: 2.3, z: -4.2 };
const STD_POS_2: Vec3 = { x: 6.8, y: 2.4, z: -17.5 };
const STD_POS_3: Vec3 = { x: -6.8, y: 2.5, z: -26.0 };

// Gene-to-Signal zone bounds:
// Nucleus: x [-10, 10], z [-12, 6]
// Cytosol/Ribosome: x [-10, 10], z [-28, -11]
// Rough ER: x [-10, 10], z [-46, -27]
const G2S_POS_1: Vec3 = { x: -7.2, y: 2.3, z: -4.5 };
const G2S_POS_2: Vec3 = { x: 7.2, y: 2.4, z: -16.5 };
const G2S_POS_3: Vec3 = { x: -7.2, y: 2.5, z: -24.5 };

// Energy Crisis zone bounds:
// Zone 0: x [-10, 10], z [-12, 7]
// Zone 1: x [-10, 10], z [-28, -11]
// Zone 2: x [-10, 10], z [-45, -27]
const EC_POS_1: Vec3 = { x: -7.0, y: 2.3, z: -2.0 };
const EC_POS_2: Vec3 = { x: 7.0, y: 2.4, z: -14.5 };
const EC_POS_3: Vec3 = { x: -7.0, y: 2.5, z: -23.5 };

// Garbage Cleanup zone bounds:
// Zone 0: x [-10, 10], z [-12, 7]
// Zone 1: x [-10, 10], z [-28, -11]
// Zone 2: x [-10, 10], z [-45, -27]
const GC_POS_1: Vec3 = { x: -7.0, y: 2.3, z: -3.0 };
const GC_POS_2: Vec3 = { x: 7.0, y: 2.4, z: -15.5 };
const GC_POS_3: Vec3 = { x: -7.0, y: 2.5, z: -24.5 };

const SIDE_QUEST_CONFIGS: Record<string, SideQuestBlueprintsConfig> = {
  'from-gene-to-signal': {
    meta: {
      missionId: 'from-gene-to-signal',
      title: { en: 'Supply Quest: Glucose to ATP Power', es: 'Misión Secundaria: Glucosa a Energía ATP' },
      demandSummary: {
        en: 'Building, folding, shipping, and signaling a receptor drains ~95 ATP plus nucleotides and amino acids.',
        es: 'Fabricar, plegar, enviar y señalizar un receptor consume ~95 ATP además de nucleótidos y aminoácidos.',
      },
      energyNote: {
        en: 'Open GLUT at the membrane to let glucose in, convert it to pyruvate, and run mitochondrial respiration to stay powered.',
        es: 'Abre GLUT en la membrana para dejar entrar glucosa, conviértela en piruvato y activa la respiración mitocondrial.',
      },
    },
    steps: makeGlucoseRespirationSteps(
      G2S_POS_1,
      G2S_POS_2,
      G2S_POS_3,
      'transcription, translation, and vesicle trafficking',
      'la transcripción, traducción y tráfico vesicular'
    ),
  },
  'the-silent-gene': {
    meta: {
      missionId: 'the-silent-gene',
      title: { en: 'Supply Quest: Acetyl Donors & Nuclear ATP', es: 'Misión Secundaria: Donadores Acetilo y ATP Nuclear' },
      demandSummary: {
        en: 'Opening condensed chromatin consumes ATP-driven remodelers and acetyl-CoA derived from glucose metabolism.',
        es: 'Abrir cromatina condensada consume remodeladores de ATP y acetil-CoA derivado de la glucosa.',
      },
      energyNote: {
        en: 'Import glucose & nucleosides, generate acetyl-CoA/pyruvate, and boost perinuclear respiration.',
        es: 'Importa glucosa y nucleósidos, genera acetil-CoA/piruvato e impulsa la respiración perinuclear.',
      },
    },
    steps: makeNuclearMaterialSteps(
      STD_POS_1,
      STD_POS_2,
      STD_POS_3,
      'NTPs & Acetyl Precursors',
      'NTPs y Precursores Acetilo'
    ),
  },
  'the-unfinished-message': {
    meta: {
      missionId: 'the-unfinished-message',
      title: { en: 'Supply Quest: RNA Nucleotides & Splicing ATP', es: 'Misión Secundaria: Nucleótidos de ARN y ATP de Empalme' },
      demandSummary: {
        en: '5′ capping, spliceosome rearrangements, and poly-A tail addition consume GTP, ATP, and hundreds of adenine nucleotides.',
        es: 'La caperuza 5′, el espliceosoma y la cola poli-A consumen GTP, ATP y cientos de nucleótidos de adenina.',
      },
      energyNote: {
        en: 'Import nucleoside precursors, charge triphosphates, and fuel perinuclear respiration.',
        es: 'Importa precursores de nucleósidos, carga trifosfatos y activa la respiración perinuclear.',
      },
    },
    steps: makeNuclearMaterialSteps(
      STD_POS_1,
      STD_POS_2,
      STD_POS_3,
      'ATP/GTP & Adenine Nucleotides',
      'ATP/GTP y Nucleótidos de Adenina'
    ),
  },
  'build-the-machine': {
    meta: {
      missionId: 'build-the-machine',
      title: { en: 'Supply Quest: Amino Acids & Translation Fuel', es: 'Misión Secundaria: Aminoácidos y Combustible de Traducción' },
      demandSummary: {
        en: 'Protein synthesis is one of the cell’s costliest jobs—4 high-energy phosphate bonds (ATP/GTP) per single amino acid added.',
        es: 'La síntesis proteica es uno de los procesos más costosos: 4 enlaces de ATP/GTP por cada aminoácido añadido.',
      },
      energyNote: {
        en: 'Open the membrane Amino Acid importer, shuttle pyruvate to mitochondria, and run respiration.',
        es: 'Abre el importador de aminoácidos en membrana, lleva piruvato a la mitocondria y activa la respiración.',
      },
    },
    steps: makeAminoLipidSupplySteps(
      STD_POS_1,
      STD_POS_2,
      STD_POS_3,
      'Amino Acid',
      'Aminoácidos',
      'tRNA charging and 80S ribosomal translation',
      'la carga de ARNt y la traducción ribosómica 80S'
    ),
  },
  'the-protein-that-got-lost': {
    meta: {
      missionId: 'the-protein-that-got-lost',
      title: { en: 'Supply Quest: Ran-GTP & Chaperone ATP', es: 'Misión Secundaria: Ran-GTP y ATP de Chaperonas' },
      demandSummary: {
        en: 'Directionally shipping proteins into the nucleus, mitochondria, and ER burns Ran-GTP gradients and mtHsp70 ATP cycles.',
        es: 'Dirigir proteínas al núcleo, mitocondria y RE consume gradientes de Ran-GTP y ciclos de ATP en mtHsp70.',
      },
      energyNote: {
        en: 'Import glucose & peptides at the membrane, shuttle pyruvate, and recharge mitochondrial ATP.',
        es: 'Importa glucosa y péptidos en la membrana, lleva piruvato y recarga el ATP mitocondrial.',
      },
    },
    steps: makeAminoLipidSupplySteps(
      STD_POS_1,
      STD_POS_2,
      STD_POS_3,
      'Peptide & Glucose',
      'Péptidos y Glucosa',
      'protein sorting and organelle import',
      'el direccionamiento e importación proteica'
    ),
  },
  'folding-under-pressure': {
    meta: {
      missionId: 'folding-under-pressure',
      title: { en: 'Supply Quest: Chaperone ATP & Folding Relief', es: 'Misión Secundaria: ATP para Chaperonas del RE' },
      demandSummary: {
        en: 'Every BiP chaperone clamp-and-release cycle burns ATP, while making new folding helpers needs fresh amino acids.',
        es: 'Cada ciclo de agarre y liberación de la chaperona BiP quema ATP, y fabricar nuevas chaperonas requiere aminoácidos.',
      },
      energyNote: {
        en: 'Import amino acids & glucose, fuel pyruvate transport, and run respiration to boost ATP and folding capacity.',
        es: 'Importa aminoácidos y glucosa, lleva piruvato y activa la respiración para subir ATP y capacidad de plegamiento.',
      },
    },
    steps: makeAminoLipidSupplySteps(
      STD_POS_1,
      STD_POS_2,
      STD_POS_3,
      'Amino Acid & Glucose',
      'Aminoácidos y Glucosa',
      'BiP chaperone ATP cycles and ER stress recovery',
      'los ciclos ATP de BiP y la recuperación del estrés del RE'
    ),
  },
  'package-outside-world': {
    meta: {
      missionId: 'package-outside-world',
      title: { en: 'Supply Quest: Sugar Glycans & Kinesin ATP', es: 'Misión Secundaria: Glicanos y ATP para Quinesina' },
      demandSummary: {
        en: 'Kinesin burns 1 ATP per 8 nm step along microtubules, and Golgi enzymes spend nucleotide-sugars to mature every secretory protein.',
        es: 'La quinesina gasta 1 ATP por cada paso de 8 nm y el Golgi consume azúcares-nucleótido para madurar cada proteína.',
      },
      energyNote: {
        en: 'Open GLUT at the membrane to import glucose for both glycans and mitochondrial ATP respiration.',
        es: 'Abre GLUT en la membrana para importar glucosa para glicanos y para la respiración mitocondrial.',
      },
    },
    steps: makeGlucoseRespirationSteps(
      STD_POS_1,
      STD_POS_2,
      STD_POS_3,
      'Golgi glycan tagging and Kinesin motor walking',
      'la glicosilación en el Golgi y el transporte con Quinesina'
    ),
  },
  'the-message-from-outside': {
    meta: {
      missionId: 'the-message-from-outside',
      title: { en: 'Supply Quest: ATP for cAMP & Kinase Cascades', es: 'Misión Secundaria: ATP para AMPc y Quinasas' },
      demandSummary: {
        en: 'Adenylyl Cyclase literally converts ATP into cAMP, and every PKA/MAPK phosphorylation spends another ATP molecule.',
        es: 'La Adenilil Ciclasa convierte ATP directamente en AMPc, y cada fosforilación de PKA/MAPK gasta otra molécula de ATP.',
      },
      energyNote: {
        en: 'Import glucose through membrane GLUT, shuttle pyruvate, and recharge ATP via mitochondrial respiration.',
        es: 'Importa glucosa por GLUT en membrana, lleva piruvato y recarga ATP por respiración mitocondrial.',
      },
    },
    steps: makeGlucoseRespirationSteps(
      STD_POS_1,
      STD_POS_2,
      STD_POS_3,
      'cAMP second messengers and kinase phosphorylation',
      'el segundo mensajero AMPc y las fosforilaciones de quinasas'
    ),
  },
  'the-disappearing-receptor': {
    meta: {
      missionId: 'the-disappearing-receptor',
      title: { en: 'Supply Quest: GTP Scission & Membrane Lipids', es: 'Misión Secundaria: GTP de Escisión y Lípidos' },
      demandSummary: {
        en: 'Pinching off clathrin pits via Dynamin GTPase and recycling Rab11 vesicles requires membrane lipids plus steady ATP/GTP.',
        es: 'Cortar fosas de clatrina con Dinamina GTPasa y reciclar vesículas Rab11 requiere lípidos y ATP/GTP constante.',
      },
      energyNote: {
        en: 'Import lipid precursors & glucose at the membrane, shuttle pyruvate, and boost mitochondrial ATP.',
        es: 'Importa precursores lipídicos y glucosa, lleva piruvato e impulsa el ATP mitocondrial.',
      },
    },
    steps: makeAminoLipidSupplySteps(
      STD_POS_1,
      STD_POS_2,
      STD_POS_3,
      'Lipid & Glucose',
      'Lípidos y Glucosa',
      'Dynamin vesicle scission and endosomal recycling',
      'la escisión vesicular de Dinamina y el reciclaje endosomal'
    ),
  },
  'take-out-the-garbage': {
    meta: {
      missionId: 'take-out-the-garbage',
      title: { en: 'Supply Quest: Powering Proteasomes & Lysosomes', es: 'Misión Secundaria: Energía para Proteasomas y Lisosomas' },
      demandSummary: {
        en: 'Even taking out the trash costs energy: E1 ubiquitin activation, 26S proteasome unfolding, and lysosomal V-ATPase proton pumping all burn ATP.',
        es: 'Incluso sacar la basura cuesta energía: activar ubiquitina, desplegar en el proteasoma 26S y acidificar el lisosoma queman ATP.',
      },
      energyNote: {
        en: 'Open the membrane nutrient channel, process glucose to pyruvate, and run healthy mitochondrial respiration.',
        es: 'Abre el canal de nutrientes en membrana, convierte glucosa en piruvato y activa la respiración en una mitocondria sana.',
      },
    },
    steps: makeAminoLipidSupplySteps(
      GC_POS_1,
      GC_POS_2,
      GC_POS_3,
      'Nutrient & Lipid',
      'Nutrientes y Lípidos',
      'ubiquitin tagging, 26S shredding, and V-ATPase acidification',
      'el etiquetado de ubiquitina, proteasoma 26S y acidificación V-ATPasa'
    ),
  },
  'energy-crisis': {
    meta: {
      missionId: 'energy-crisis',
      title: { en: 'Supply Quest: Upstream Membrane Glucose Intake', es: 'Misión Secundaria: Captación de Glucosa en Membrana' },
      demandSummary: {
        en: 'Mitochondria cannot run on empty! Upstream glucose intake at the outer membrane and cytosolic glycolysis feed pyruvate into the cristae.',
        es: '¡Las mitocondrias no funcionan vacías! La entrada de glucosa en la membrana y la glucólisis alimentan de piruvato a las crestas.',
      },
      energyNote: {
        en: 'Allow glucose intake via GLUT, split it into pyruvate in glycolysis, and kick-start auxiliary respiration.',
        es: 'Permite la entrada de glucosa por GLUT, divídela en piruvato en la glucólisis e impulsa la respiración auxiliar.',
      },
    },
    steps: makeGlucoseRespirationSteps(
      EC_POS_1,
      EC_POS_2,
      EC_POS_3,
      'restarting the mitochondrial power grid',
      'reiniciar la red energética mitocondrial'
    ),
  },
  'the-broken-membrane': {
    meta: {
      missionId: 'the-broken-membrane',
      title: { en: 'Supply Quest: Patch Lipids & Emergency ATP', es: 'Misión Secundaria: Lípidos de Parche y ATP de Emergencia' },
      demandSummary: {
        en: 'Sealing a torn plasma membrane requires fatty-acid/phospholipid building blocks plus ATP for ESCRT-III scission and actin rebuilding.',
        es: 'Sellar una membrana rota exige bloques de fosfolípidos y ATP para el corte ESCRT-III y la actina cortical.',
      },
      energyNote: {
        en: 'Import phospholipid precursors & glucose, deliver pyruvate fuel, and boost mitochondrial ATP.',
        es: 'Importa precursores de fosfolípidos y glucosa, entrega piruvato y recarga ATP mitocondrial.',
      },
    },
    steps: makeAminoLipidSupplySteps(
      STD_POS_1,
      STD_POS_2,
      STD_POS_3,
      'Phospholipid & Glucose',
      'Fosfolípidos y Glucosa',
      'vesicle patch fusion and ESCRT-III membrane repair',
      'la fusión de parches vesiculares y la reparación ESCRT-III'
    ),
  },
  'should-we-divide': {
    meta: {
      missionId: 'should-we-divide',
      title: { en: 'Supply Quest: dNTP Bricks & Repair ATP', es: 'Misión Secundaria: Bloques dNTP y ATP de Reparación' },
      demandSummary: {
        en: 'Repairing double-strand DNA breaks and running the p53 checkpoint demands dNTP nucleotides plus ATP for DNA Ligase IV and kinases.',
        es: 'Reparar roturas de ADN y operar el control p53 exige nucleótidos dNTP y ATP para la Ligasa IV y quinasas.',
      },
      energyNote: {
        en: 'Import deoxyribonucleosides & glucose, charge dNTPs/pyruvate, and boost perinuclear respiration.',
        es: 'Importa desoxirribonucleósidos y glucosa, carga dNTPs/piruvato e impulsa la respiración perinuclear.',
      },
    },
    steps: makeNuclearMaterialSteps(
      STD_POS_1,
      STD_POS_2,
      STD_POS_3,
      'dNTP Building Blocks',
      'Bloques dNTP de Reparación'
    ),
  },
};

export function getMissionSideQuestMeta(missionId: string): MissionSideQuestMeta {
  return (
    SIDE_QUEST_CONFIGS[missionId]?.meta ??
    SIDE_QUEST_CONFIGS['from-gene-to-signal'].meta
  );
}

export function createMissionSideQuestEntities(missionId: string): MoleculeEntity[] {
  const cfg =
    SIDE_QUEST_CONFIGS[missionId] ?? SIDE_QUEST_CONFIGS['from-gene-to-signal'];
  const total = cfg.steps.length;

  return cfg.steps.map((step, idx) => ({
    id: `${missionId}-${step.idSuffix}`,
    atlasId: step.atlasId,
    stageIndex: -2, // Dedicated side-quest supply chain station
    sideQuestStepIndex: idx,
    sideQuestTotalSteps: total,
    sideQuestTitle: cfg.meta.title,
    sideQuestWhy: step.why,
    name: step.name,
    compartment: step.compartment,
    functionDesc: step.functionDesc,
    position: { ...step.position },
    visualKind: step.visualKind,
    state: 'inactive',
    targetingSignal: 'none',
    partners: {
      en: 'Glucose · Pyruvate · O₂ · ATP Synthase · Membrane Transporters',
      es: 'Glucosa · Piruvato · O₂ · ATP Sintasa · Transportadores de Membrana',
    },
    requiredTool: step.requiredTool,
    atpCost: 0,
    resourceCost: 0,
    foldingLoadDelta: step.foldingLoadDelta ?? 0,
    atpReward: step.atpReward,
    resourceReward: step.resourceReward,
    stressDelta: step.stressDelta ?? 0,
    membraneDelta: step.membraneDelta ?? 0,
    nextState: 'active',
    wrongToolHint: step.wrongToolHint,
    successMessage: step.successMessage,
    completed: false,
  }));
}
