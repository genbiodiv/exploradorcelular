import type {
  LimitingFactorKind,
  LocalizedText,
  MoleculeEntity,
  MolecularToolId,
  Vec3,
} from '../types/game';
import {
  ENERGY_CRISIS_OUTER_RING,
  GARBAGE_CLEANUP_OUTER_RING,
  GENE_TO_SIGNAL_OUTER_RING,
  STANDARD_SIX_STAGE_OUTER_RING,
  type OuterRingSpec,
} from './../engine/collision';
import { TUTORIAL_MISSION_ID, TUTORIAL_SIDE_QUEST_META } from './missionTutorial';
import {
  OXIDATION_RUN_MISSION_ID,
  OXIDATION_RUN_SIDE_QUEST_META,
} from './missionOxidationRun';
import { applySideQuestMetaModeCopy } from './entitySupplyModeCopy';

export interface MissionSideQuestMeta {
  missionId: string;
  title: LocalizedText;
  demandSummary: LocalizedText;
  energyNote: LocalizedText;
}

interface OuterCircleStationSpec {
  idSuffix: string;
  atlasId: string;
  limitingFactor: LimitingFactorKind;
  name: LocalizedText;
  compartment: LocalizedText;
  functionDesc: LocalizedText;
  visualKind: 'glut_transporter' | 'glucose_shuttle' | 'respiration_hub' | 'nutrient_importer';
  requiredTool: Extract<MolecularToolId, 'transporter' | 'catalyst' | 'binder' | 'chaperone' | 'degrader'>;
  atpReward?: number;
  resourceReward?: number;
  stressDelta?: number;
  membraneDelta?: number;
  foldingLoadDelta?: number; // negative restores Folding Capacity
  wrongToolHint: LocalizedText;
  successMessage: LocalizedText;
  why: LocalizedText;
}

interface SideQuestRingConfig {
  meta: MissionSideQuestMeta;
  ring: OuterRingSpec;
  stations: [
    OuterCircleStationSpec,
    OuterCircleStationSpec,
    OuterCircleStationSpec,
    OuterCircleStationSpec,
  ];
}

export const LIMITING_FACTOR_COLORS: Record<LimitingFactorKind, string> = {
  atp: '#fbbf24',
  materials: '#34d399',
  folding: '#a78bfa',
  membrane: '#38bdf8',
  redox_stress: '#fb7185',
};

export const LIMITING_FACTOR_LABELS: Record<LimitingFactorKind, LocalizedText> = {
  atp: { en: 'ATP Energy', es: 'Energía ATP' },
  materials: { en: 'Raw Materials', es: 'Materiales' },
  folding: { en: 'Folding Capacity', es: 'Plegado' },
  membrane: { en: 'Membrane Lipids', es: 'Lípidos de membrana' },
  redox_stress: { en: 'Redox & Stress', es: 'Redox y estrés' },
};

/**
 * Computes 4 evenly distributed positions directly on the mission's 360° Outer Supply Circle
 * (North-East -> South-East -> South-West -> North-West) so the swimmer can circle smoothly
 * around the outer ring whenever any reserve runs low.
 */
function computeOuterRingPositions(ring: OuterRingSpec): [Vec3, Vec3, Vec3, Vec3] {
  const angles = [0.24 * Math.PI, -0.22 * Math.PI, -0.78 * Math.PI, 0.76 * Math.PI];
  return angles.map((theta, idx) => ({
    x: Number((ring.cx + Math.cos(theta) * ring.rx).toFixed(2)),
    y: 2.4 + (idx % 2) * 0.2,
    z: Number((ring.cz + Math.sin(theta) * ring.rz).toFixed(2)),
  })) as [Vec3, Vec3, Vec3, Vec3];
}

const SIDE_QUEST_CONFIGS: Record<string, SideQuestRingConfig> = {
  'from-gene-to-signal': {
    ring: GENE_TO_SIGNAL_OUTER_RING,
    meta: {
      missionId: 'from-gene-to-signal',
      title: {
        en: 'Outer Supply Circle: Multi-Reserve Homeostasis',
        es: 'Circuito exterior: equilibrio de reservas',
      },
      demandSummary: {
        en: 'Every stage drains a different reserve: ATP powers enzymes, nucleotides & amino acids build RNA/protein, chaperones handle folding load, and Smooth ER lipids supply vesicles.',
        es: 'Cada etapa agota una reserva distinta: ATP da energía, nucleótidos y aminoácidos construyen ARN/proteína, chaperonas sostienen el plegamiento y lípidos del RE liso forman vesículas.',
      },
      energyNote: {
        en: 'Swim out onto the glowing Outer Supply Circle anytime to refill whichever reserve is running low—completing all 4 stations triggers a full Homeostasis Bonus!',
        es: 'Acércate al circuito exterior luminoso siempre que necesites recargar alguna reserva: ¡completar las 4 estaciones activa una bonificación de equilibrio!',
      },
    },
    stations: [
      {
        idSuffix: 'ring-glut-atp',
        atlasId: 'glut_transporter',
        limitingFactor: 'atp',
        name: { en: 'Membrane GLUT & Respiration Loop', es: 'Canal GLUT y respiración mitocondrial' },
        compartment: { en: 'Outer Circle · East Bioenergetics', es: 'Circuito exterior · Bioenergética' },
        functionDesc: {
          en: 'Imports extracellular glucose via GLUT and routes pyruvate to mitochondria to replenish ATP.',
          es: 'Importa glucosa vía GLUT y lleva piruvato a la mitocondria para reponer el ATP.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'transporter',
        atpReward: 34,
        resourceReward: 10,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to open GLUT glucose intake and feed ATP respiration.',
          es: 'Usa Transportar / Acoplar [5] para abrir GLUT y alimentar la respiración de ATP.',
        },
        successMessage: {
          en: 'Glucose intake & respiration surged cellular ATP (+34 ATP, +10 Materials)!',
          es: '¡La entrada de glucosa y la respiración recargaron el ATP (+34 ATP, +10 materiales)!',
        },
        why: {
          en: 'Limiting factor: ATP energy for polymerases, remodelers, motors, and kinases.',
          es: 'Factor limitante: energía ATP para polimerasas, remodeladores, motores y quinasas.',
        },
      },
      {
        idSuffix: 'ring-amino-ntp',
        atlasId: 'pyruvate_carrier',
        limitingFactor: 'materials',
        name: { en: 'Amino Acid & Nucleoside Importer (LAT1)', es: 'Importador de aminoácidos y nucleósidos' },
        compartment: { en: 'Outer Circle · South-East Substrates', es: 'Circuito exterior · Sustratos' },
        functionDesc: {
          en: 'Brings in essential amino acids and ribonucleotide precursors—the physical bricks of mRNA and receptor proteins.',
          es: 'Ingresa aminoácidos esenciales y ribonucleótidos: los bloques físicos del ARNm y receptores.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'transporter',
        resourceReward: 34,
        atpReward: 6,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to import raw amino acids and nucleotides across the membrane.',
          es: 'Usa Transportar / Acoplar [5] para importar aminoácidos y nucleótidos por la membrana.',
        },
        successMessage: {
          en: 'Fresh amino acids & nucleotides stocked (+34 Materials) for transcription and translation!',
          es: '¡Aminoácidos y nucleótidos frescos repuestos (+34 materiales) para transcripción y traducción!',
        },
        why: {
          en: 'Limiting factor: Raw building blocks—ribosomes and polymerases stall without substrates.',
          es: 'Factor limitante: materia prima; ribosomas y polimerasas se detienen sin sustratos.',
        },
      },
      {
        idSuffix: 'ring-er-redox',
        atlasId: 'bip_chaperone',
        limitingFactor: 'folding',
        name: { en: 'ER Chaperone & Glutathione Redox Refill', es: 'Recarga de chaperonas y glutatión redox' },
        compartment: { en: 'Outer Circle · West Proteostasis', es: 'Circuito exterior · Proteostasis' },
        functionDesc: {
          en: 'Rebalances ER lumen glutathione redox and recycles BiP/Calnexin chaperones to restore folding capacity.',
          es: 'Reequilibra el redox del glutatión en el RE y recicla chaperonas BiP/Calnexina.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'chaperone',
        foldingLoadDelta: -30,
        stressDelta: -18,
        wrongToolHint: {
          en: 'Use Fold / Chaperone [4] to recycle BiP chaperones and relieve ER folding load.',
          es: 'Usa Plegar / Chaperona [4] para reciclar chaperonas BiP y aliviar la carga del RE.',
        },
        successMessage: {
          en: 'BiP chaperones refreshed and ER stress eased (+30 Folding Cap., -18 Stress)!',
          es: '¡Chaperonas BiP renovadas y estrés del RE reducido (+30 plegamiento, -18 estrés)!',
        },
        why: {
          en: 'Limiting factor: ER folding bandwidth—overloaded chaperones trigger ER stress.',
          es: 'Factor limitante: capacidad de plegado del RE; chaperonas saturadas causan estrés.',
        },
      },
      {
        idSuffix: 'ring-ser-lipids',
        atlasId: 'membrane_lipids',
        limitingFactor: 'membrane',
        name: { en: 'Smooth ER Phospholipid & Vesicle Pool', es: 'Reserva de fosfolípidos del RE liso' },
        compartment: { en: 'Outer Circle · North-West Lipids', es: 'Circuito exterior · Lípidos' },
        functionDesc: {
          en: 'Synthesizes fresh phospholipids and cholesterol so budding vesicles never deplete cellular membranes.',
          es: 'Sintetiza fosfolípidos y colesterol frescos para que las vesículas no agoten las membranas.',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        membraneDelta: 26,
        resourceReward: 14,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to synthesize fresh Smooth ER phospholipids.',
          es: 'Usa Catalizar / Modificar [3] para sintetizar fosfolípidos frescos en el RE liso.',
        },
        successMessage: {
          en: 'Smooth ER replenished bilayer phospholipids (+26 Membrane, +14 Materials)!',
          es: '¡El RE liso repuso fosfolípidos de bicapa (+26 membrana, +14 materiales)!',
        },
        why: {
          en: 'Limiting factor: Membrane lipids—vesicle budding and exocytosis consume real bilayer.',
          es: 'Factor limitante: lípidos de membrana; brotar y fusionar vesículas consume bicapa real.',
        },
      },
    ],
  },

  'the-silent-gene': {
    ring: STANDARD_SIX_STAGE_OUTER_RING,
    meta: {
      missionId: 'the-silent-gene',
      title: {
        en: 'Outer Supply Circle: Epigenetic Cofactors & NTPs',
        es: 'Circuito exterior: cofactores epigenéticos y NTP',
      },
      demandSummary: {
        en: 'Unlocking silent DNA is limited by chemical donors—not just ATP: histone acetyltransferases require Acetyl-CoA, demethylases require α-Ketoglutarate, and Pol II needs NTPs.',
        es: 'Desbloquear ADN silenciado depende de donadores químicos, no solo ATP: las HAT requieren Acetil-CoA, las desmetilasas α-cetoglutarato y la Pol II necesita NTP.',
      },
      energyNote: {
        en: 'Circle the outer supply loop whenever acetyl donors, cofactors, NTPs, or nuclear ATP dip low.',
        es: 'Recorre el círculo exterior cuando bajen los donadores acetilo, cofactores, NTP o ATP nuclear.',
      },
    },
    stations: [
      {
        idSuffix: 'ring-acetyl-coa',
        atlasId: 'hat_remodeler',
        limitingFactor: 'materials',
        name: { en: 'Citrate → Acetyl-CoA Donor Shuttle (ACLY)', es: 'Lanzadera Citrato → Acetil-CoA (ACLY)' },
        compartment: { en: 'Outer Circle · East Acetyl Pool', es: 'Circuito exterior · Reserva Acetilo' },
        functionDesc: {
          en: 'Cleaves mitochondrial citrate inside the nucleus to generate Acetyl-CoA—the physical chemical tag HAT enzymes attach to histone lysines.',
          es: 'Escinde citrato en el núcleo para generar Acetil-CoA, la etiqueta química que las HAT unen a las histonas.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'catalyst',
        resourceReward: 32,
        atpReward: 6,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to cleave citrate into nuclear Acetyl-CoA donors.',
          es: 'Usa Catalizar / Modificar [3] para convertir citrato en donadores nucleares de Acetil-CoA.',
        },
        successMessage: {
          en: 'Nuclear Acetyl-CoA pool refilled (+32 Materials) for histone tail acetylation!',
          es: '¡Reserva nuclear de Acetil-CoA recargada (+32 materiales) para acetilar histonas!',
        },
        why: {
          en: 'Limiting factor: Acetyl-CoA donors—without acetyl groups, HAT enzymes cannot loosen chromatin.',
          es: 'Factor limitante: donadores Acetil-CoA; sin grupos acetilo las HAT no pueden abrir la cromatina.',
        },
      },
      {
        idSuffix: 'ring-akg-cofactor',
        atlasId: 'chromatin_dna',
        limitingFactor: 'redox_stress',
        name: { en: 'α-Ketoglutarate & Fe²⁺ Demethylase Cofactor Pump', es: 'Bomba de Cofactor α-Cetoglutarato y Fe²⁺' },
        compartment: { en: 'Outer Circle · South-East Cofactors', es: 'Circuito exterior · Cofactores' },
        functionDesc: {
          en: 'Supplies α-ketoglutarate and clears inhibitory succinate so JmjC histone demethylases can erase H3K9me3 marks.',
          es: 'Aporta α-cetoglutarato y retira succinato inhibidor para que las desmetilasas borren H3K9me3.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'transporter',
        stressDelta: -20,
        foldingLoadDelta: -18,
        resourceReward: 14,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to pump α-ketoglutarate cofactors into the nucleus.',
          es: 'Usa Transportar / Acoplar [5] para bombear α-cetoglutarato al núcleo.',
        },
        successMessage: {
          en: 'α-Ketoglutarate cofactors restored (+18 Folding Cap., -20 Stress, +14 Materials)!',
          es: '¡Cofactores α-cetoglutarato repuestos (+18 plegamiento, -20 estrés, +14 materiales)!',
        },
        why: {
          en: 'Limiting factor: Metabolic cofactors—histone demethylases strictly depend on α-ketoglutarate.',
          es: 'Factor limitante: cofactores metabólicos; las desmetilasas dependen de α-cetoglutarato.',
        },
      },
      {
        idSuffix: 'ring-nuc-ntp',
        atlasId: 'nuclear_pore',
        limitingFactor: 'folding',
        name: { en: 'Nucleosome Chaperone (FACT) & NTP Gate', es: 'Chaperona de Nucleosomas (FACT) y NTP' },
        compartment: { en: 'Outer Circle · West Chromatin', es: 'Circuito exterior · Cromatina' },
        functionDesc: {
          en: 'Replenishes histone chaperones that gently displace nucleosomes ahead of RNA Pol II without tangling DNA.',
          es: 'Repone chaperonas de histonas que desplazan nucleosomas sin enredar el ADN.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'chaperone',
        foldingLoadDelta: -26,
        membraneDelta: 14,
        wrongToolHint: {
          en: 'Use Fold / Chaperone [4] to mobilize FACT histone chaperones.',
          es: 'Usa Plegar / Chaperona [4] para movilizar chaperonas de histonas FACT.',
        },
        successMessage: {
          en: 'FACT histone chaperones ready (+26 Folding Cap., +14 Membrane)!',
          es: '¡Chaperonas de histonas FACT listas (+26 plegamiento, +14 membrana)!',
        },
        why: {
          en: 'Limiting factor: Histone chaperones keep unpacked chromatin organized during transcription.',
          es: 'Factor limitante: chaperonas de histonas mantienen ordenada la cromatina abierta.',
        },
      },
      {
        idSuffix: 'ring-swisnf-atp',
        atlasId: 'atp_synthase',
        limitingFactor: 'atp',
        name: { en: 'Perinuclear SWI/SNF ATP Station', es: 'Estación de ATP Perinuclear SWI/SNF' },
        compartment: { en: 'Outer Circle · North-West Energy', es: 'Circuito exterior · Energía' },
        functionDesc: {
          en: 'Provides continuous ATP hydrolysis power for SWI/SNF nucleosome sliding and TFIIH CTD phosphorylation.',
          es: 'Aporta energía ATP continua para deslizar nucleosomas con SWI/SNF y activar TFIIH.',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        atpReward: 34,
        membraneDelta: 12,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to recharge perinuclear ATP reserves.',
          es: 'Usa Catalizar / Modificar [3] para recargar las reservas de ATP perinuclear.',
        },
        successMessage: {
          en: 'Perinuclear ATP recharged (+34 ATP, +12 Membrane)!',
          es: '¡ATP perinuclear recargado (+34 ATP, +12 membrana)!',
        },
        why: {
          en: 'Limiting factor: ATP drives physical sliding of histone octamers along DNA.',
          es: 'Factor limitante: el ATP impulsa el desplazamiento físico de los octámeros de histonas.',
        },
      },
    ],
  },

  'the-unfinished-message': {
    ring: STANDARD_SIX_STAGE_OUTER_RING,
    meta: {
      missionId: 'the-unfinished-message',
      title: {
        en: 'Outer Supply Circle: RNA Caps, snRNPs & Poly-A',
        es: 'Circuito exterior: caperuzas, snRNP y cola poli-A',
      },
      demandSummary: {
        en: 'RNA maturation depends on S-adenosylmethionine (SAM) methyl groups for 5′ capping, recycled U1–U6 snRNPs for splicing, and ~200 adenine bases for every 3′ poly-A tail.',
        es: 'Madurar el ARN depende de grupos metilo SAM para la caperuza 5′, reciclaje de snRNP U1–U6 para el empalme y ~200 adeninas para cada cola poli-A.',
      },
      energyNote: {
        en: 'Loop along the Outer Supply Circle to restock SAM methyl donors, snRNP complexes, poly-A bases, or export ATP.',
        es: 'Recorre el circuito exterior para reponer donadores SAM, complejos snRNP, adeninas o ATP de exportación.',
      },
    },
    stations: [
      {
        idSuffix: 'ring-sam-methyl',
        atlasId: 'mrna_transcript',
        limitingFactor: 'materials',
        name: { en: 'SAM Methyl Donor Pool (5′ m7G Cap)', es: 'Reserva de Metilo SAM (Caperuza 5′)' },
        compartment: { en: 'Outer Circle · East One-Carbon', es: 'Circuito exterior · Donadores SAM' },
        functionDesc: {
          en: 'Supplies S-adenosylmethionine (SAM) methyl groups needed to methylate the protective 5′ m7G RNA cap.',
          es: 'Aporta grupos metilo de S-adenosilmetionina (SAM) para metilar la caperuza protectora 5′ m7G.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'catalyst',
        resourceReward: 34,
        stressDelta: -8,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to synthesize fresh SAM methyl donors.',
          es: 'Usa Catalizar / Modificar [3] para sintetizar donadores metilo SAM frescos.',
        },
        successMessage: {
          en: 'SAM methyl donors & adenine bases restocked (+34 Materials, -8 Stress)!',
          es: '¡Donadores metilo SAM y bases de adenina repuestos (+34 materiales, -8 estrés)!',
        },
        why: {
          en: 'Limiting factor: Methyl donors—without SAM, the 5′ cap cannot shield mRNA from degradation.',
          es: 'Factor limitante: donadores metilo; sin SAM la caperuza 5′ no protege el ARNm.',
        },
      },
      {
        idSuffix: 'ring-snrnp-recycle',
        atlasId: 'spliceosome',
        limitingFactor: 'folding',
        name: { en: 'Spliceosome U1–U6 snRNP Recycling Bay', es: 'Bahía de Reciclaje de snRNP U1–U6' },
        compartment: { en: 'Outer Circle · South-East Splicing', es: 'Circuito exterior · Empalme' },
        functionDesc: {
          en: 'Unwinds excised intron lariats and reassembles U4/U6·U5 tri-snRNPs so splicing never bottlenecks.',
          es: 'Desenrolla lazos intrónicos y reensambla tri-snRNP U4/U6·U5 para evitar cuellos de botella.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'chaperone',
        foldingLoadDelta: -30,
        stressDelta: -14,
        wrongToolHint: {
          en: 'Use Fold / Chaperone [4] to reassemble recycled spliceosome snRNPs.',
          es: 'Usa Plegar / Chaperona [4] para reensamblar los snRNP reciclados del espliceosoma.',
        },
        successMessage: {
          en: 'Spliceosome snRNP assemblies recycled (+30 Folding Cap., -14 Stress)!',
          es: '¡snRNP del espliceosoma reciclados (+30 plegamiento, -14 estrés)!',
        },
        why: {
          en: 'Limiting factor: Recycled snRNPs—cells must reuse spliceosome rings after every intron.',
          es: 'Factor limitante: reciclaje de snRNP tras cada intrón cortado.',
        },
      },
      {
        idSuffix: 'ring-npc-integrity',
        atlasId: 'nuclear_pore',
        limitingFactor: 'membrane',
        name: { en: 'Nuclear Envelope FG-Mesh Maintainer', es: 'Mantenimiento de Malla FG Nuclear' },
        compartment: { en: 'Outer Circle · West Nuclear Rim', es: 'Circuito exterior · Envoltura' },
        functionDesc: {
          en: 'Maintains selective FG-repeat nucleoporin barriers and nuclear envelope integrity during heavy mRNA export.',
          es: 'Mantiene la barrera selectiva de nucleoporinas FG y la integridad nuclear durante la exportación.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'transporter',
        membraneDelta: 26,
        resourceReward: 12,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to stabilize the Nuclear Pore FG-repeat barrier.',
          es: 'Usa Transportar / Acoplar [5] para estabilizar la barrera FG del Poro Nuclear.',
        },
        successMessage: {
          en: 'Nuclear Pore envelope barrier reinforced (+26 Membrane, +12 Materials)!',
          es: '¡Barrera de la envoltura nuclear reforzada (+26 membrana, +12 materiales)!',
        },
        why: {
          en: 'Limiting factor: Selective nuclear barrier quality prevents leaking unspliced RNA.',
          es: 'Factor limitante: la selectividad nuclear evita fugas de ARN sin empalmar.',
        },
      },
      {
        idSuffix: 'ring-helicase-atp',
        atlasId: 'atp_synthase',
        limitingFactor: 'atp',
        name: { en: 'RNA Helicase & Poly-A ATP Supply', es: 'Suministro ATP para Helicasas y Poli-A' },
        compartment: { en: 'Outer Circle · North-West Energy', es: 'Circuito exterior · Energía' },
        functionDesc: {
          en: 'Generates ATP for DEAD-box RNA helicases (Dbp5) that pull mature mRNP smoothly into the cytosol.',
          es: 'Genera ATP para helicasas DEAD-box (Dbp5) que tiran del ARNm maduro hacia el citosol.',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        atpReward: 34,
        resourceReward: 10,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to recharge nuclear RNA-helicase ATP.',
          es: 'Usa Catalizar / Modificar [3] para recargar el ATP de helicasas de ARN.',
        },
        successMessage: {
          en: 'ATP for RNA helicases & poly-A polymerase recharged (+34 ATP, +10 Materials)!',
          es: '¡ATP para helicasas y polimerasa poli-A recargado (+34 ATP, +10 materiales)!',
        },
        why: {
          en: 'Limiting factor: ATP drives directional RNA remodeling and cytosolic export.',
          es: 'Factor limitante: el ATP impulsa el remodelado direccional y la salida al citosol.',
        },
      },
    ],
  },

  'build-the-machine': {
    ring: STANDARD_SIX_STAGE_OUTER_RING,
    meta: {
      missionId: 'build-the-machine',
      title: {
        en: 'Outer Supply Circle: Amino Acids, Mg²⁺ & Folding',
        es: 'Circuito exterior: aminoácidos, Mg²⁺ y plegado',
      },
      demandSummary: {
        en: 'Translation stalls if ANY of 4 reserves run out: essential amino acids (LAT1), Mg²⁺ ions stabilizing 80S ribosomes, Hsp70 folding helpers, or GTP/ATP elongation fuel.',
        es: 'La traducción se frena si falta cualquiera de 4 reservas: aminoácidos esenciales (LAT1), iones Mg²⁺ para el ribosoma 80S, chaperonas Hsp70 o combustible GTP/ATP.',
      },
      energyNote: {
        en: 'Use the Outer Supply Circle around the ribosome bay to restock amino acids, Mg²⁺, Hsp70 chaperones, and translation GTP/ATP.',
        es: 'Usa el circuito exterior para reponer aminoácidos, Mg²⁺, chaperonas Hsp70 y GTP/ATP de traducción.',
      },
    },
    stations: [
      {
        idSuffix: 'ring-lat1-aa',
        atlasId: 'ribosome_80s',
        limitingFactor: 'materials',
        name: { en: 'LAT1 Essential Amino Acid Importer', es: 'Importador de Aminoácidos Esenciales LAT1' },
        compartment: { en: 'Outer Circle · East Amino Pool', es: 'Circuito exterior · Aminoácidos' },
        functionDesc: {
          en: 'Imports branched-chain and essential amino acids across the membrane so aminoacyl-tRNA synthetases never stall.',
          es: 'Importa aminoácidos esenciales para que las aminoacil-ARNt sintetasas nunca se detengan.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'transporter',
        resourceReward: 36,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to open the LAT1 membrane amino-acid channel.',
          es: 'Usa Transportar / Acoplar [5] para abrir el canal de aminoácidos LAT1.',
        },
        successMessage: {
          en: 'Essential amino acids flooded the cytosol (+36 Materials) for tRNA charging!',
          es: '¡Aminoácidos esenciales cargados en el citosol (+36 materiales) para los ARNt!',
        },
        why: {
          en: 'Limiting factor: Essential amino acids—a single missing amino acid stalls the entire 80S ribosome.',
          es: 'Factor limitante: aminoácidos esenciales; basta que falte uno para detener el ribosoma 80S.',
        },
      },
      {
        idSuffix: 'ring-mg2-stabilizer',
        atlasId: 'membrane_lipids',
        limitingFactor: 'membrane',
        name: { en: 'Mg²⁺ Ion & Ribosome Subunit Stabilizer', es: 'Canal de Iones Mg²⁺ y Estabilidad 80S' },
        compartment: { en: 'Outer Circle · South-East Ions', es: 'Circuito exterior · Iones Mg²⁺' },
        functionDesc: {
          en: 'Maintains intracellular Mg²⁺ concentration required to neutralize rRNA phosphate repulsion and hold 40S+60S subunits together.',
          es: 'Mantiene el Mg²⁺ necesario para neutralizar fosfatos del ARNr y mantener unidas las subunidades 40S+60S.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'transporter',
        membraneDelta: 26,
        stressDelta: -10,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to import Mg²⁺ ions via TRPM7 channels.',
          es: 'Usa Transportar / Acoplar [5] para importar iones Mg²⁺ por canales TRPM7.',
        },
        successMessage: {
          en: 'Intracellular Mg²⁺ balanced (+26 Membrane, -10 Stress)—80S ribosomes locked stable!',
          es: '¡Mg²⁺ intracelular equilibrado (+26 membrana, -10 estrés) para ribosomas 80S estables!',
        },
        why: {
          en: 'Limiting factor: Mg²⁺ ions—too little magnesium causes 80S ribosomes to fall apart into 40S + 60S.',
          es: 'Factor limitante: iones Mg²⁺; sin magnesio suficiente el ribosoma 80S se disocia.',
        },
      },
      {
        idSuffix: 'ring-hsp70-pool',
        atlasId: 'bip_chaperone',
        limitingFactor: 'folding',
        name: { en: 'Cytosolic Hsp70 / Hsp40 Chaperone Reserve', es: 'Reserva de Chaperonas Citosólicas Hsp70' },
        compartment: { en: 'Outer Circle · West Folding', es: 'Circuito exterior · Plegamiento' },
        functionDesc: {
          en: 'Replenishes ribosome-associated chaperones that catch nascent polypeptides emerging from the 60S exit tunnel.',
          es: 'Repone chaperonas asociadas al ribosoma que protegen las cadenas nacientes al salir del túnel 60S.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'chaperone',
        foldingLoadDelta: -32,
        stressDelta: -14,
        wrongToolHint: {
          en: 'Use Fold / Chaperone [4] to replenish cytosolic Hsp70/Hsp40 folding capacity.',
          es: 'Usa Plegar / Chaperona [4] para reponer chaperonas citosólicas Hsp70/Hsp40.',
        },
        successMessage: {
          en: 'Cytosolic Hsp70 chaperone pool refreshed (+32 Folding Cap., -14 Stress)!',
          es: '¡Reserva citosólica de Hsp70 renovada (+32 plegamiento, -14 estrés)!',
        },
        why: {
          en: 'Limiting factor: Nascent chains aggregate instantly without Hsp70 chaperones at the exit tunnel.',
          es: 'Factor limitante: sin Hsp70 en el túnel de salida, las cadenas nacientes se agregan.',
        },
      },
      {
        idSuffix: 'ring-gtp-translation',
        atlasId: 'atp_synthase',
        limitingFactor: 'atp',
        name: { en: 'GTP / ATP Elongation Power Hub', es: 'Centro Energético GTP / ATP de Traducción' },
        compartment: { en: 'Outer Circle · North-West Energy', es: 'Circuito exterior · Energía' },
        functionDesc: {
          en: 'Pays the steep bioenergetic cost of protein synthesis: 2 ATP equivalents for tRNA charging + 2 GTP for EF1α/eEF2 per amino acid.',
          es: 'Cubre el alto costo de la síntesis proteica: 2 equivalentes ATP al cargar ARNt + 2 GTP por aminoácido.',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        atpReward: 34,
        resourceReward: 10,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to run respiration and regenerate GTP/ATP.',
          es: 'Usa Catalizar / Modificar [3] para activar la respiración y regenerar GTP/ATP.',
        },
        successMessage: {
          en: 'GTP/ATP translation fuel recharged (+34 ATP, +10 Materials)!',
          es: '¡Combustible GTP/ATP de traducción recargado (+34 ATP, +10 materiales)!',
        },
        why: {
          en: 'Limiting factor: Translation consumes up to 50% of a rapidly growing cell’s energy budget.',
          es: 'Factor limitante: la traducción consume hasta el 50 % del presupuesto energético celular.',
        },
      },
    ],
  },

  'the-protein-that-got-lost': {
    ring: STANDARD_SIX_STAGE_OUTER_RING,
    meta: {
      missionId: 'the-protein-that-got-lost',
      title: {
        en: 'Outer Supply Circle: Ran-GTP, Δψ & Unfoldases',
        es: 'Circuito exterior: Ran-GTP, Δψ y desplegasas',
      },
      demandSummary: {
        en: 'Sorting proteins to the right organelles depends on directional gradients—not just ATP: Ran-GTP nuclear gradients, cytosolic Hsp70 unfoldases, mitochondrial membrane potential (Δψ), and COPI lipids.',
        es: 'Dirigir proteínas depende de gradientes direccionales, no solo ATP: gradiente Ran-GTP nuclear, desplegasas Hsp70, potencial mitocondrial Δψ y lípidos COPI.',
      },
      energyNote: {
        en: 'Visit any station on the Outer Supply Circle to rebuild gradients, folding capacity, or membrane trafficking lipids.',
        es: 'Visita cualquier estación del circuito exterior para restaurar gradientes, plegado o lípidos de tráfico.',
      },
    },
    stations: [
      {
        idSuffix: 'ring-rangtp-grad',
        atlasId: 'nuclear_pore',
        limitingFactor: 'materials',
        name: { en: 'Ran-GEF / Ran-GTP Directional Gradient Hub', es: 'Centro de Gradiente Ran-GEF / Ran-GTP' },
        compartment: { en: 'Outer Circle · East Nuclear Axis', es: 'Circuito exterior · Eje Nuclear' },
        functionDesc: {
          en: 'Maintains high Ran-GTP inside the nucleus so Importin-α/β releases nuclear cargo strictly inside the right compartment.',
          es: 'Mantiene alto Ran-GTP en el núcleo para que la Importina-α/β libere su carga en el lugar correcto.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'catalyst',
        resourceReward: 34,
        atpReward: 8,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to recharge the nuclear Ran-GTP gradient.',
          es: 'Usa Catalizar / Modificar [3] para recargar el gradiente nuclear Ran-GTP.',
        },
        successMessage: {
          en: 'Ran-GTP nuclear directionality gradient restored (+34 Materials, +8 ATP)!',
          es: '¡Gradiente direccional Ran-GTP restaurado (+34 materiales, +8 ATP)!',
        },
        why: {
          en: 'Limiting factor: Without a sharp Ran-GTP gradient, nuclear import becomes random diffusion.',
          es: 'Factor limitante: sin gradiente Ran-GTP, la importación nuclear pierde dirección.',
        },
      },
      {
        idSuffix: 'ring-hsp70-unfold',
        atlasId: 'bip_chaperone',
        limitingFactor: 'folding',
        name: { en: 'Pre-Import Hsp70 Threading Chaperones', es: 'Chaperonas Hsp70 de Pre-Importación' },
        compartment: { en: 'Outer Circle · South-East Chaperones', es: 'Circuito exterior · Chaperonas' },
        functionDesc: {
          en: 'Keeps mitochondrial precursors loosely unfolded in the cytosol so they can thread cleanly through narrow TOM/TIM pores.',
          es: 'Mantiene los precursores mitocondriales desplegados para cruzar los estrechos poros TOM/TIM.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'chaperone',
        foldingLoadDelta: -32,
        stressDelta: -14,
        wrongToolHint: {
          en: 'Use Fold / Chaperone [4] to refresh cytosolic pre-import Hsp70 chaperones.',
          es: 'Usa Plegar / Chaperona [4] para renovar las chaperonas Hsp70 de pre-importación.',
        },
        successMessage: {
          en: 'Pre-import Hsp70 chaperones mobilized (+32 Folding Cap., -14 Stress)!',
          es: '¡Chaperonas Hsp70 de pre-importación listas (+32 plegamiento, -14 estrés)!',
        },
        why: {
          en: 'Limiting factor: Pre-folded proteins physically jam the TOM/TIM mitochondrial pore.',
          es: 'Factor limitante: proteínas plegadas antes de tiempo atascan el poro TOM/TIM.',
        },
      },
      {
        idSuffix: 'ring-copi-lipids',
        atlasId: 'copii_coat',
        limitingFactor: 'membrane',
        name: { en: 'ER–Golgi COPI Retrieval Membrane Pool', es: 'Reserva Membranosa COPI RE–Golgi' },
        compartment: { en: 'Outer Circle · West Membrane', es: 'Circuito exterior · Membrana' },
        functionDesc: {
          en: 'Supplies phospholipids and Arf1-COPI coat components for retrograde KDEL chaperone rescue.',
          es: 'Aporta fosfolípidos y cubierta Arf1-COPI para rescatar chaperonas KDEL.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'transporter',
        membraneDelta: 28,
        resourceReward: 10,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to replenish COPI retrograde membrane lipids.',
          es: 'Usa Transportar / Acoplar [5] para reponer lípidos de transporte retrógrado COPI.',
        },
        successMessage: {
          en: 'COPI retrograde trafficking membrane pool topped up (+28 Membrane, +10 Materials)!',
          es: '¡Reserva membranosa retrógrada COPI recargada (+28 membrana, +10 materiales)!',
        },
        why: {
          en: 'Limiting factor: Retrograde vesicle coats prevent the ER from losing its resident enzymes.',
          es: 'Factor limitante: sin tráfico retrógrado, el RE pierde sus enzimas residentes.',
        },
      },
      {
        idSuffix: 'ring-mito-psi',
        atlasId: 'atp_synthase',
        limitingFactor: 'atp',
        name: { en: 'Inner-Membrane Δψ Potential & mtHsp70 Fuel', es: 'Potencial Δψ y Energía mtHsp70' },
        compartment: { en: 'Outer Circle · North-West Bioenergetics', es: 'Circuito exterior · Bioenergética' },
        functionDesc: {
          en: 'Maintains negative-inside membrane potential (Δψ) to pull positively charged MTS zip codes into mitochondria + ATP for mtHsp70.',
          es: 'Mantiene el potencial Δψ para atraer secuencias MTS positivas hacia la mitocondria y ATP para mtHsp70.',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        atpReward: 34,
        stressDelta: -8,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to restore mitochondrial Δψ and ATP supply.',
          es: 'Usa Catalizar / Modificar [3] para restaurar el potencial Δψ y el ATP mitocondrial.',
        },
        successMessage: {
          en: 'Mitochondrial Δψ & matrix ATP recharged (+34 ATP, -8 Stress)!',
          es: '¡Potencial Δψ y ATP de matriz recargados (+34 ATP, -8 estrés)!',
        },
        why: {
          en: 'Limiting factor: Electrical potential (Δψ) electrophoretically drives MTS import.',
          es: 'Factor limitante: el potencial eléctrico Δψ impulsa la entrada de secuencias MTS.',
        },
      },
    ],
  },

  'folding-under-pressure': {
    ring: STANDARD_SIX_STAGE_OUTER_RING,
    meta: {
      missionId: 'folding-under-pressure',
      title: {
        en: 'Outer Supply Circle: ER Ca²⁺, Redox & Chaperones',
        es: 'Circuito exterior: Ca²⁺ del RE, redox y chaperonas',
      },
      demandSummary: {
        en: 'Heat shock overwhelms more than energy: ER chaperones need luminal Ca²⁺ (SERCA), disulfide isomerases require balanced GSH/GSSG redox chemistry, and BiP needs folding headroom.',
        es: 'El choque térmico agota más que energía: las chaperonas del RE requieren Ca²⁺ luminal (SERCA), la PDI necesita equilibrio redox GSH/GSSG y BiP requiere capacidad de plegado.',
      },
      energyNote: {
        en: 'Ride the Outer Supply Circle to pump ER Ca²⁺, balance glutathione redox, recycle BiP, or replenish ATP.',
        es: 'Recorre el circuito exterior para bombear Ca²⁺ al RE, equilibrar el glutatión, reciclar BiP o reponer ATP.',
      },
    },
    stations: [
      {
        idSuffix: 'ring-serca-ca2',
        atlasId: 'membrane_lipids',
        limitingFactor: 'membrane',
        name: { en: 'SERCA ER Calcium (Ca²⁺) Pump', es: 'Bomba SERCA de Calcio (Ca²⁺) del RE' },
        compartment: { en: 'Outer Circle · East ER Membrane', es: 'Circuito exterior · Membrana RE' },
        functionDesc: {
          en: 'Pumps Ca²⁺ back into the ER lumen—Calnexin, Calreticulin, and BiP all lose folding efficiency if ER calcium leaks out.',
          es: 'Bombea Ca²⁺ al lumen del RE: Calnexina, Calreticulina y BiP pierden eficacia si cae el calcio.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'transporter',
        membraneDelta: 28,
        foldingLoadDelta: -14,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to pump luminal Ca²⁺ via SERCA.',
          es: 'Usa Transportar / Acoplar [5] para bombear Ca²⁺ luminal mediante SERCA.',
        },
        successMessage: {
          en: 'ER luminal Ca²⁺ restored (+28 Membrane, +14 Folding Cap.) for Calnexin & BiP!',
          es: '¡Ca²⁺ luminal del RE restaurado (+28 membrana, +14 plegamiento) para Calnexina y BiP!',
        },
        why: {
          en: 'Limiting factor: ER Ca²⁺ concentration—low luminal calcium directly triggers ER stress.',
          es: 'Factor limitante: concentración de Ca²⁺ en el RE; su pérdida dispara estrés del RE.',
        },
      },
      {
        idSuffix: 'ring-gsh-redox',
        atlasId: 'bip_chaperone',
        limitingFactor: 'redox_stress',
        name: { en: 'Glutathione (GSH / GSSG) ER Redox Buffer', es: 'Amortiguador Redox Glutatión (GSH/GSSG)' },
        compartment: { en: 'Outer Circle · South-East Redox', es: 'Circuito exterior · Redox RE' },
        functionDesc: {
          en: 'Maintains the oxidizing GSH:GSSG ratio inside the ER so PDI can break tangled disulfide bridges and form native bonds.',
          es: 'Mantiene la relación GSH:GSSG en el RE para que la PDI corrija puentes disulfuro mal formados.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'catalyst',
        stressDelta: -26,
        resourceReward: 18,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to rebalance the ER glutathione redox ratio.',
          es: 'Usa Catalizar / Modificar [3] para equilibrar la proporción redox del glutatión.',
        },
        successMessage: {
          en: 'ER disulfide redox chemistry stabilized (-26 Stress, +18 Materials)!',
          es: '¡Química redox de disulfuros estabilizada (-26 estrés, +18 materiales)!',
        },
        why: {
          en: 'Limiting factor: Redox balance—over-oxidized ER locks misfolded proteins into tangled clumps.',
          es: 'Factor limitante: equilibrio redox; un RE hiperoxidado bloquea proteínas mal plegadas.',
        },
      },
      {
        idSuffix: 'ring-bip-regen',
        atlasId: 'bip_chaperone',
        limitingFactor: 'folding',
        name: { en: 'BiP / Grp170 Chaperone Nucleotide Exchange', es: 'Intercambio de Nucleótidos BiP / Grp170' },
        compartment: { en: 'Outer Circle · West Lumen', es: 'Circuito exterior · Lumen RE' },
        functionDesc: {
          en: 'Swaps spent ADP for fresh ATP on BiP chaperones so they release folded proteins and grab new unfolded chains.',
          es: 'Intercambia ADP gastado por ATP en BiP para liberar proteínas plegadas y atender nuevas cadenas.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'chaperone',
        foldingLoadDelta: -34,
        stressDelta: -10,
        wrongToolHint: {
          en: 'Use Fold / Chaperone [4] to recycle BiP chaperones via Grp170.',
          es: 'Usa Plegar / Chaperona [4] para reciclar chaperonas BiP mediante Grp170.',
        },
        successMessage: {
          en: 'BiP chaperone fleet cleared and ready (+34 Folding Cap., -10 Stress)!',
          es: '¡Flota de chaperonas BiP despejada y lista (+34 plegamiento, -10 estrés)!',
        },
        why: {
          en: 'Limiting factor: Free BiP chaperones—stuck ADP-BiP halts protein quality control.',
          es: 'Factor limitante: chaperonas BiP libres; BiP atrapada en ADP frena el plegamiento.',
        },
      },
      {
        idSuffix: 'ring-upr-atp',
        atlasId: 'atp_synthase',
        limitingFactor: 'atp',
        name: { en: 'ER–Mitochondria Contact (MAM) ATP Bridge', es: 'Puente ATP Mitocondria–RE (MAM)' },
        compartment: { en: 'Outer Circle · North-West Energy', es: 'Circuito exterior · Energía MAM' },
        functionDesc: {
          en: 'Transfers fresh mitochondrial ATP directly across ER–mitochondria contact sites (MAMs) to power chaperones.',
          es: 'Transfiere ATP mitocondrial directamente por sitios de contacto RE–mitocondria (MAM).',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        atpReward: 34,
        resourceReward: 14,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to pump fresh MAM ATP into the ER lumen.',
          es: 'Usa Catalizar / Modificar [3] para impulsar ATP fresco desde las MAM al lumen del RE.',
        },
        successMessage: {
          en: 'MAM contact site flooded the ER with ATP (+34 ATP, +14 Materials)!',
          es: '¡El sitio de contacto MAM inundó el RE de ATP (+34 ATP, +14 materiales)!',
        },
        why: {
          en: 'Limiting factor: ER folding cycles require steady ATP imported via AXER/MAM bridges.',
          es: 'Factor limitante: los ciclos de plegamiento del RE requieren ATP constante vía MAM.',
        },
      },
    ],
  },

  'package-outside-world': {
    ring: STANDARD_SIX_STAGE_OUTER_RING,
    meta: {
      missionId: 'package-outside-world',
      title: {
        en: 'Outer Supply Circle: Glycan Sugars, Lipids & Tracks',
        es: 'Circuito exterior: glicanos, lípidos y microtúbulos',
      },
      demandSummary: {
        en: 'Secretion demands nucleotide-sugars (UDP-GlcNAc) for Golgi glycosylation, Smooth ER lipids for budding vesicles, GTP-capped microtubule tracks, and Kinesin ATP.',
        es: 'La secreción exige azúcares-nucleótido (UDP-GlcNAc) para el Golgi, lípidos del RE liso para vesículas, microtúbulos estables con GTP y ATP para la Quinesina.',
      },
      energyNote: {
        en: 'Swim around the Outer Supply Circle to replenish sugar-donors, vesicle lipids, microtubule stability, or Kinesin ATP.',
        es: 'Recorre el circuito exterior para reponer donadores de azúcares, lípidos vesiculares, microtúbulos o ATP.',
      },
    },
    stations: [
      {
        idSuffix: 'ring-udp-sugars',
        atlasId: 'golgi_glycosyl',
        limitingFactor: 'materials',
        name: { en: 'UDP-GlcNAc & Sialic Acid Glycan Importer', es: 'Importador de Glicanos UDP-GlcNAc' },
        compartment: { en: 'Outer Circle · East Glycan Pool', es: 'Circuito exterior · Glicanos' },
        functionDesc: {
          en: 'Antiporters import activated nucleotide-sugars into Golgi cisternae so glycosyltransferases can decorate secreted proteins.',
          es: 'Importa azúcares-nucleótido activados a las cisternas del Golgi para glicosilar proteínas secretoras.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'transporter',
        resourceReward: 36,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to pump UDP-sugars into the Golgi lumen.',
          es: 'Usa Transportar / Acoplar [5] para bombear azúcares UDP al lumen del Golgi.',
        },
        successMessage: {
          en: 'Golgi nucleotide-sugar pool refilled (+36 Materials) for glycan maturation!',
          es: '¡Reserva de azúcares-nucleótido del Golgi recargada (+36 materiales) para glicosilación!',
        },
        why: {
          en: 'Limiting factor: Activated sugar donors—Golgi enzymes cannot glycosylate without UDP-sugars.',
          es: 'Factor limitante: donadores de azúcares activados para las enzimas del Golgi.',
        },
      },
      {
        idSuffix: 'ring-vesicle-lipids',
        atlasId: 'membrane_lipids',
        limitingFactor: 'membrane',
        name: { en: 'Secretory Bilayer & Phospholipid Forge', es: 'Forja de Fosfolípidos Secretorios' },
        compartment: { en: 'Outer Circle · South-East Lipids', es: 'Circuito exterior · Lípidos' },
        functionDesc: {
          en: 'Replenishes sphingolipids and phospholipids lost from the trans-Golgi as secretory granules bud outward.',
          es: 'Repone esfingolípidos y fosfolípidos que salen del trans-Golgi en cada gránulo secretor.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'catalyst',
        membraneDelta: 30,
        resourceReward: 10,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to synthesize fresh secretory bilayer lipids.',
          es: 'Usa Catalizar / Modificar [3] para sintetizar lípidos frescos para vesículas.',
        },
        successMessage: {
          en: 'Secretory bilayer lipid reserves replenished (+30 Membrane, +10 Materials)!',
          es: '¡Reservas lipídicas secretoras repuestas (+30 membrana, +10 materiales)!',
        },
        why: {
          en: 'Limiting factor: Membrane surface area—continuous exocytosis drains Golgi lipids.',
          es: 'Factor limitante: área de membrana; la exocitosis continua consume lípidos del Golgi.',
        },
      },
      {
        idSuffix: 'ring-tubulin-cap',
        atlasId: 'secretory_vesicle',
        limitingFactor: 'folding',
        name: { en: 'Microtubule GTP-Tubulin Track Stabilizer', es: 'Estabilizador de Microtúbulos GTP-Tubulina' },
        compartment: { en: 'Outer Circle · West Cytoskeleton', es: 'Circuito exterior · Citoesqueleto' },
        functionDesc: {
          en: 'Adds fresh GTP-tubulin dimers to plus-ends so cytoskeletal highways stay intact under heavy Kinesin traffic.',
          es: 'Añade dímeros de GTP-tubulina para mantener intactas las autopistas bajo el tráfico de Quinesina.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'binder',
        foldingLoadDelta: -28,
        stressDelta: -14,
        wrongToolHint: {
          en: 'Use Recruit / Bind [2] to cap microtubule highways with GTP-tubulin.',
          es: 'Usa Reclutar / Unir [2] para estabilizar los microtúbulos con GTP-tubulina.',
        },
        successMessage: {
          en: 'Microtubule highways stabilized (+28 Folding Cap., -14 Stress)!',
          es: '¡Autopistas de microtúbulos estabilizadas (+28 plegamiento, -14 estrés)!',
        },
        why: {
          en: 'Limiting factor: Microtubule stability—without a GTP cap, tracks suffer catastrophe shrinkage.',
          es: 'Factor limitante: sin caperuza GTP, los microtúbulos se despolimerizan.',
        },
      },
      {
        idSuffix: 'ring-kinesin-atp',
        atlasId: 'atp_synthase',
        limitingFactor: 'atp',
        name: { en: 'GLUT → Kinesin Motor ATP Dock', es: 'Estación ATP para Motores Quinesina' },
        compartment: { en: 'Outer Circle · North-West Energy', es: 'Circuito exterior · Energía' },
        functionDesc: {
          en: 'Supplies ATP to Kinesin motor heads (1 ATP per 8 nm step) and NSF complexes that untangle spent SNAREs.',
          es: 'Suministra ATP a la Quinesina (1 ATP por paso de 8 nm) y a NSF para reciclar SNAREs.',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        atpReward: 36,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to fuel mitochondrial ATP output for Kinesin motors.',
          es: 'Usa Catalizar / Modificar [3] para activar el ATP mitocondrial de la Quinesina.',
        },
        successMessage: {
          en: 'Kinesin motor ATP reserves surged (+36 ATP)!',
          es: '¡Reservas de ATP para motores Quinesina recargadas (+36 ATP)!',
        },
        why: {
          en: 'Limiting factor: Kinesin walks hundreds of steps per vesicle—each step hydrolyzes 1 ATP.',
          es: 'Factor limitante: la Quinesina da cientos de pasos por vesícula gastando 1 ATP por paso.',
        },
      },
    ],
  },

  'the-message-from-outside': {
    ring: STANDARD_SIX_STAGE_OUTER_RING,
    meta: {
      missionId: 'the-message-from-outside',
      title: {
        en: 'Outer Supply Circle: Lipid Rafts, GTP & Signal Reset',
        es: 'Circuito exterior: balsas lipídicas, GTP y reinicio',
      },
      demandSummary: {
        en: 'Signal transduction needs cholesterol-rich Lipid Rafts to cluster receptors, cytosolic GTP for Gαs/Ras switches, phosphatases to clear noise, and ATP for cAMP & MAPK.',
        es: 'La señalización requiere Balsas Lipídicas con colesterol para agrupar receptores, GTP para Gαs/Ras, fosfatasas para limpiar ruido y ATP para AMPc y MAPK.',
      },
      energyNote: {
        en: 'Loop along the Outer Supply Circle to organize lipid rafts, charge GTP, reset stress, or top up ATP.',
        es: 'Recorre el circuito exterior para organizar balsas lipídicas, cargar GTP, bajar estrés o recargar ATP.',
      },
    },
    stations: [
      {
        idSuffix: 'ring-raft-chol',
        atlasId: 'lipid_raft',
        limitingFactor: 'membrane',
        name: { en: 'Cholesterol & Lipid Raft Platform Organizer', es: 'Organizador de Balsas Lipídicas y Colesterol' },
        compartment: { en: 'Outer Circle · East Plasma Membrane', es: 'Circuito exterior · Membrana' },
        functionDesc: {
          en: 'Packs cholesterol and sphingolipids into ordered Lipid Rafts that bring GPCRs, G-proteins, and RTKs within nanometer reach.',
          es: 'Agrupa colesterol y esfingolípidos en Balsas Lipídicas que acercan GPCRs, proteínas G y RTKs.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'binder',
        membraneDelta: 30,
        foldingLoadDelta: -10,
        wrongToolHint: {
          en: 'Use Recruit / Bind [2] to cluster cholesterol into ordered Lipid Rafts.',
          es: 'Usa Reclutar / Unir [2] para agrupar colesterol en Balsas Lipídicas ordenadas.',
        },
        successMessage: {
          en: 'Lipid Raft signaling microdomains organized (+30 Membrane, +10 Folding Cap.)!',
          es: '¡Microdominios de Balsas Lipídicas organizados (+30 membrana, +10 plegamiento)!',
        },
        why: {
          en: 'Limiting factor: Receptor proximity—dispersed receptors miss their downstream effectors.',
          es: 'Factor limitante: proximidad en balsas lipídicas para encender cascadas rápidas.',
        },
      },
      {
        idSuffix: 'ring-gtp-switch',
        atlasId: 'gpcr_camp',
        limitingFactor: 'materials',
        name: { en: 'Cytosolic GTP Switch Pool (NDPK)', es: 'Reserva de GTP para Interruptores Gαs / Ras' },
        compartment: { en: 'Outer Circle · South-East Nucleotides', es: 'Circuito exterior · Nucleótidos' },
        functionDesc: {
          en: 'Nucleoside diphosphate kinase replenishes GTP—the mandatory molecular switch required by both Gαs and Ras.',
          es: 'Repone GTP, el interruptor molecular obligatorio tanto para la proteína Gαs como para Ras.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'catalyst',
        resourceReward: 34,
        atpReward: 6,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to recharge cytosolic GTP for G-proteins and Ras.',
          es: 'Usa Catalizar / Modificar [3] para recargar GTP citosólico para proteínas G y Ras.',
        },
        successMessage: {
          en: 'Fresh GTP switch pool charged (+34 Materials, +6 ATP) for Gαs & Ras!',
          es: '¡Reserva de GTP recargada (+34 materiales, +6 ATP) para Gαs y Ras!',
        },
        why: {
          en: 'Limiting factor: GTP availability—G-proteins cannot flip ON without fresh GTP.',
          es: 'Factor limitante: disponibilidad de GTP para encender proteínas G y Ras.',
        },
      },
      {
        idSuffix: 'ring-pp2a-noise',
        atlasId: 'mapk_cascade',
        limitingFactor: 'redox_stress',
        name: { en: 'Phosphatase (PP2A) & PDE Signal-Noise Reset', es: 'Reinicio de Ruido Fosfatasa PP2A y PDE' },
        compartment: { en: 'Outer Circle · West Signal Balance', es: 'Circuito exterior · Balance' },
        functionDesc: {
          en: 'Clears stale background phosphorylation and runaway cAMP so new extracellular messages stand out crisply.',
          es: 'Limpia fosforilaciones residuales y exceso de AMPc para que las señales nuevas destaquen.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'degrader',
        stressDelta: -24,
        foldingLoadDelta: -18,
        wrongToolHint: {
          en: 'Use Degrade / Recycle [6] to clear noisy background cAMP and stray phosphates.',
          es: 'Usa Degradar / Reciclar [6] para limpiar ruido de fondo en AMPc y fosfatos.',
        },
        successMessage: {
          en: 'Signaling noise cleared and pathway sensitivity restored (-24 Stress, +18 Folding Cap.)!',
          es: '¡Ruido de señalización limpiado y sensibilidad restaurada (-24 estrés, +18 plegamiento)!',
        },
        why: {
          en: 'Limiting factor: Signal-to-noise ratio—saturated circuits become deaf to new hormones.',
          es: 'Factor limitante: relación señal-ruido; un circuito saturado deja de oír hormonas nuevas.',
        },
      },
      {
        idSuffix: 'ring-camp-atp',
        atlasId: 'atp_synthase',
        limitingFactor: 'atp',
        name: { en: 'GLUT → ATP Substrate for cAMP & Kinases', es: 'Sustrato ATP para AMPc y Quinasas' },
        compartment: { en: 'Outer Circle · North-West Energy', es: 'Circuito exterior · Energía' },
        functionDesc: {
          en: 'Adenylyl Cyclase literally converts ATP into cAMP, and Raf/MEK/ERK each consume ATP phosphates.',
          es: 'La Adenilil Ciclasa convierte ATP en AMPc y Raf/MEK/ERK consumen fosfatos del ATP.',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        atpReward: 36,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to run respiration and supply ATP for cAMP & MAPK.',
          es: 'Usa Catalizar / Modificar [3] para aportar ATP fresco a AMPc y MAPK.',
        },
        successMessage: {
          en: 'ATP supply for cAMP & MAPK cascades surged (+36 ATP)!',
          es: '¡Suministro de ATP para AMPc y MAPK recargado (+36 ATP)!',
        },
        why: {
          en: 'Limiting factor: ATP is both the fuel for kinases and the direct precursor of cAMP.',
          es: 'Factor limitante: el ATP es combustible de quinasas y precursor directo del AMPc.',
        },
      },
    ],
  },

  'the-disappearing-receptor': {
    ring: STANDARD_SIX_STAGE_OUTER_RING,
    meta: {
      missionId: 'the-disappearing-receptor',
      title: {
        en: 'Outer Supply Circle: PIP₂ Lipids, Coat Reuse & pH',
        es: 'Circuito exterior: lípidos PIP₂, cubiertas y pH',
      },
      demandSummary: {
        en: 'Endocytosis relies on PIP₂ signaling lipids to recruit AP2/Clathrin, Hsc70 to recycle coat cages, mild endosomal acidity (pH 6.0) to release ligand, and Dynamin GTP.',
        es: 'La endocitosis depende de lípidos PIP₂ para reclutar AP2/Clatrina, Hsc70 para reciclar cubiertas, acidez endosomal (pH 6.0) para soltar ligando y GTP de Dinamina.',
      },
      energyNote: {
        en: 'Swim the Outer Supply Circle to replenish PIP₂ lipids, recycle clathrin coats, tune endosomal pH, or recharge GTP/ATP.',
        es: 'Recorre el circuito exterior para reponer lípidos PIP₂, reciclar clatrina, ajustar pH endosomal o recargar GTP/ATP.',
      },
    },
    stations: [
      {
        idSuffix: 'ring-pip2-lipid',
        atlasId: 'membrane_lipids',
        limitingFactor: 'membrane',
        name: { en: 'PIP₂ Phosphoinositide Lipid Synthesizer', es: 'Sintetizador de Lípidos PIP₂' },
        compartment: { en: 'Outer Circle · East Membrane', es: 'Circuito exterior · Membrana' },
        functionDesc: {
          en: 'Phosphorylates membrane inositol lipids into PI(4,5)P₂—the docking beacon that anchors AP2 adaptors and clathrin pits.',
          es: 'Fosforila lípidos de membrana en PI(4,5)P₂, la baliza que ancla adaptadores AP2 y clatrina.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'catalyst',
        membraneDelta: 30,
        resourceReward: 12,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to synthesize PI(4,5)P₂ docking lipids.',
          es: 'Usa Catalizar / Modificar [3] para sintetizar lípidos de anclaje PI(4,5)P₂.',
        },
        successMessage: {
          en: 'Membrane PI(4,5)P₂ docking patches refreshed (+30 Membrane, +12 Materials)!',
          es: '¡Parches de anclaje PI(4,5)P₂ renovados (+30 membrana, +12 materiales)!',
        },
        why: {
          en: 'Limiting factor: PIP₂ lipids—without PI(4,5)P₂, clathrin pits cannot nucleate.',
          es: 'Factor limitante: sin lípidos PI(4,5)P₂ no se forman fosas de clatrina.',
        },
      },
      {
        idSuffix: 'ring-hsc70-uncoat',
        atlasId: 'clathrin_endosome',
        limitingFactor: 'folding',
        name: { en: 'Hsc70 / Auxilin Clathrin Coat Recycler', es: 'Reciclador de Clatrina Hsc70 / Auxilina' },
        compartment: { en: 'Outer Circle · South-East Recycling', es: 'Circuito exterior · Reciclaje' },
        functionDesc: {
          en: 'Disassembles clathrin cages from pinched vesicles so free triskelions can immediately form new endocytic pits.',
          es: 'Desensambla jaulas de clatrina para reutilizar los trisqueliones en nuevas fosas endocíticas.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'chaperone',
        foldingLoadDelta: -30,
        resourceReward: 18,
        wrongToolHint: {
          en: 'Use Fold / Chaperone [4] to uncoat vesicles and recycle clathrin triskelions.',
          es: 'Usa Plegar / Chaperona [4] para retirar la cubierta y reciclar trisqueliones de clatrina.',
        },
        successMessage: {
          en: 'Clathrin triskelion pool recycled (+30 Folding Cap., +18 Materials)!',
          es: '¡Reserva de trisqueliones de clatrina reciclada (+30 plegamiento, +18 materiales)!',
        },
        why: {
          en: 'Limiting factor: Free clathrin coats—uncoated vesicles are required before Rab5 fusion.',
          es: 'Factor limitante: las vesículas deben perder la clatrina antes de fusionarse con Rab5.',
        },
      },
      {
        idSuffix: 'ring-endo-ph',
        atlasId: 'vatpase_lysosome',
        limitingFactor: 'redox_stress',
        name: { en: 'Endosomal pH 6.0 Gentle Acidification Buffer', es: 'Regulador de pH 6.0 Endosomal' },
        compartment: { en: 'Outer Circle · West Endosome', es: 'Circuito exterior · Endosoma' },
        functionDesc: {
          en: 'Maintains gentle pH ~6.0 inside early endosomes so ligands detach cleanly while receptors survive intact for recycling.',
          es: 'Mantiene pH ~6.0 en endosomas tempranos para liberar ligandos sin destruir los receptores.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'transporter',
        stressDelta: -22,
        resourceReward: 16,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to tune mild proton balance inside early endosomes.',
          es: 'Usa Transportar / Acoplar [5] para ajustar el pH suave de los endosomas tempranos.',
        },
        successMessage: {
          en: 'Endosomal pH 6.0 calibrated (-22 Stress, +16 Materials) for clean ligand release!',
          es: '¡pH 6.0 endosomal calibrado (-22 estrés, +16 materiales) para liberar el ligando!',
        },
        why: {
          en: 'Limiting factor: Exact luminal pH distinguishes gentle receptor recycling from lysosomal destruction.',
          es: 'Factor limitante: el pH exacto separa el reciclaje limpio de la destrucción lisosomal.',
        },
      },
      {
        idSuffix: 'ring-dynamin-gtp',
        atlasId: 'atp_synthase',
        limitingFactor: 'atp',
        name: { en: 'Dynamin GTP & Rab11 Energy Station', es: 'Estación GTP de Dinamina y Rab11' },
        compartment: { en: 'Outer Circle · North-West Energy', es: 'Circuito exterior · Energía' },
        functionDesc: {
          en: 'Provides GTP hydrolysis power for Dynamin collar constriction and Rab11 vesicular return.',
          es: 'Aporta energía GTP para la constricción de Dinamina y el retorno vesicular Rab11.',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        atpReward: 34,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to recharge GTP/ATP for Dynamin scission.',
          es: 'Usa Catalizar / Modificar [3] para recargar GTP/ATP de la Dinamina.',
        },
        successMessage: {
          en: 'Dynamin GTP & Rab11 trafficking energy restored (+34 ATP)!',
          es: '¡Energía GTP de Dinamina y tráfico Rab11 restaurada (+34 ATP)!',
        },
        why: {
          en: 'Limiting factor: Dynamin physically pinches membrane necks using GTP hydrolysis.',
          es: 'Factor limitante: la Dinamina corta los cuellos vesiculares hidrolizando GTP.',
        },
      },
    ],
  },

  'take-out-the-garbage': {
    ring: GARBAGE_CLEANUP_OUTER_RING,
    meta: {
      missionId: 'take-out-the-garbage',
      title: {
        en: 'Outer Supply Circle: Free Ubiquitin, ROS & ATG9 Lipids',
        es: 'Circuito exterior: ubiquitina, ROS y lípidos ATG9',
      },
      demandSummary: {
        en: 'Cleanup fails if you run out of free Ubiquitin tags (recycled by DUBs), antioxidant ROS scavengers, ATG9 double-membrane sheets for autophagosomes, or V-ATPase ATP.',
        es: 'La limpieza falla si se agota la Ubiquitina libre (reciclada por DUBs), antioxidantes contra ROS, membranas ATG9 para autofagosomas o ATP de la V-ATPasa.',
      },
      energyNote: {
        en: 'Circle the Outer Supply Ring to recycle ubiquitin monomers, neutralize mitochondrial ROS, gather ATG9 membrane sheets, or boost ATP.',
        es: 'Recorre el circuito exterior para reciclar ubiquitina, neutralizar ROS, reunir membranas ATG9 o recargar ATP.',
      },
    },
    stations: [
      {
        idSuffix: 'ring-dub-ub',
        atlasId: 'ubiquitin_ligase',
        limitingFactor: 'materials',
        name: { en: 'DUB Free-Ubiquitin Monomer Recycler', es: 'Reciclador DUB de Ubiquitina Libre' },
        compartment: { en: 'Outer Circle · East Proteasome', es: 'Circuito exterior · Proteasoma' },
        functionDesc: {
          en: 'Deubiquitinating enzymes (DUBs) rescue ubiquitin monomers before substrates enter the 26S shredder so tagging never stalls.',
          es: 'Las enzimas DUB rescatan monómeros de ubiquitina antes del proteasoma 26S para no agotar las etiquetas.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'degrader',
        resourceReward: 34,
        stressDelta: -10,
        wrongToolHint: {
          en: 'Use Degrade / Recycle [6] to cleave and recover free ubiquitin monomers.',
          es: 'Usa Degradar / Reciclar [6] para recuperar monómeros de ubiquitina libre.',
        },
        successMessage: {
          en: 'Free ubiquitin monomer pool replenished (+34 Materials, -10 Stress)!',
          es: '¡Reserva de ubiquitina libre repuesta (+34 materiales, -10 estrés)!',
        },
        why: {
          en: 'Limiting factor: Free ubiquitin pool—shredding ubiquitin along with trash starves E3 ligases.',
          es: 'Factor limitante: ubiquitina libre; sin reciclarla se detiene el etiquetado E3.',
        },
      },
      {
        idSuffix: 'ring-ros-sod',
        atlasId: 'proteasome_26s',
        limitingFactor: 'redox_stress',
        name: { en: 'SOD / Catalase ROS Scavenger Station', es: 'Estación Antioxidante SOD / Catalasa' },
        compartment: { en: 'Outer Circle · South-East Redox', es: 'Circuito exterior · Antioxidantes' },
        functionDesc: {
          en: 'Detoxifies superoxide and H₂O₂ leaking from damaged mitochondria so oxidative stress does not ruin healthy proteins.',
          es: 'Detoxifica superóxido y H₂O₂ fugados de mitocondrias dañadas para proteger proteínas sanas.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'catalyst',
        stressDelta: -26,
        foldingLoadDelta: -16,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to neutralize leaking ROS with SOD & Catalase.',
          es: 'Usa Catalizar / Modificar [3] para neutralizar ROS con SOD y Catalasa.',
        },
        successMessage: {
          en: 'Toxic ROS neutralized (-26 Stress, +16 Folding Cap.)!',
          es: '¡ROS tóxicos neutralizados (-26 estrés, +16 plegamiento)!',
        },
        why: {
          en: 'Limiting factor: Oxidative ROS burden—unchecked free radicals accelerate protein misfolding.',
          es: 'Factor limitante: carga oxidativa ROS; los radicales libres dañan proteínas sanas.',
        },
      },
      {
        idSuffix: 'ring-atg9-mem',
        atlasId: 'autophagosome',
        limitingFactor: 'membrane',
        name: { en: 'ATG9 Autophagosome Lipid-Sheet Donor', es: 'Donador Lipídico ATG9 para Autofagosomas' },
        compartment: { en: 'Outer Circle · West Autophagy', es: 'Circuito exterior · Autofagia' },
        functionDesc: {
          en: 'Shuttles specialized phospholipid vesicles to expand the crescent phagophore around damaged organelles.',
          es: 'Aporta vesículas fosfolipídicas para expandir el fagóforo alrededor de orgánulos dañados.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'transporter',
        membraneDelta: 30,
        foldingLoadDelta: -12,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to deliver ATG9 membrane sheets to expanding phagophores.',
          es: 'Usa Transportar / Acoplar [5] para llevar láminas ATG9 a los fagóforos.',
        },
        successMessage: {
          en: 'ATG9 double-membrane lipids supplied (+30 Membrane, +12 Folding Cap.)!',
          es: '¡Lípidos ATG9 de doble membrana suministrados (+30 membrana, +12 plegamiento)!',
        },
        why: {
          en: 'Limiting factor: Double-membrane lipid supply required to seal large autophagosomes.',
          es: 'Factor limitante: suministro lipídico para cerrar autofagosomas de doble membrana.',
        },
      },
      {
        idSuffix: 'ring-clean-atp',
        atlasId: 'atp_synthase',
        limitingFactor: 'atp',
        name: { en: 'Healthy Mitochondrion Cleanup ATP Hub', es: 'Estación ATP de Mitocondria Sana' },
        compartment: { en: 'Outer Circle · North-West Energy', es: 'Circuito exterior · Energía' },
        functionDesc: {
          en: 'Supplies ATP needed to activate E1 ubiquitin, unfold substrates into the 26S barrel, and pump lysosomal H⁺ via V-ATPase.',
          es: 'Aporta ATP para activar ubiquitina E1, desplegar sustratos en el proteasoma 26S y acidificar lisosomas.',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        atpReward: 34,
        foldingLoadDelta: -12,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to boost healthy mitochondrial ATP output.',
          es: 'Usa Catalizar / Modificar [3] para impulsar el ATP de una mitocondria sana.',
        },
        successMessage: {
          en: 'Cleanup ATP surged (+34 ATP, +12 Folding Cap.) for proteasomes & V-ATPases!',
          es: '¡ATP de limpieza recargado (+34 ATP, +12 plegamiento) para proteasomas y V-ATPasas!',
        },
        why: {
          en: 'Limiting factor: Active cleanup costs ATP—both unfolding and lysosomal acidification burn energy.',
          es: 'Factor limitante: limpiar la célula exige ATP para desplegar proteínas y bombear H⁺.',
        },
      },
    ],
  },

  'energy-crisis': {
    ring: ENERGY_CRISIS_OUTER_RING,
    meta: {
      missionId: 'energy-crisis',
      title: {
        en: 'Outer Supply Circle: Glucose, O₂, NAD⁺ & Phosphate',
        es: 'Circuito exterior: glucosa, O₂, NAD⁺ y fosfato',
      },
      demandSummary: {
        en: 'Even mitochondria depend on 4 upstream inputs: plasma membrane GLUT glucose uptake, molecular O₂ electron acceptors, oxidized NAD⁺/FAD carriers, and inorganic phosphate (Pi).',
        es: 'Incluso la mitocondria depende de 4 entradas: glucosa por GLUT en membrana, O₂ como aceptor final, portadores NAD⁺/FAD y fosfato inorgánico (Pi).',
      },
      energyNote: {
        en: 'Loop the Outer Supply Circle to bring in glucose, oxygen, NAD⁺ coenzymes, and Pi/emergency ATP.',
        es: 'Recorre el circuito exterior para traer glucosa, oxígeno, coenzimas NAD⁺ y fosfato Pi.',
      },
    },
    stations: [
      {
        idSuffix: 'ring-ec-glut',
        atlasId: 'glut_transporter',
        limitingFactor: 'materials',
        name: { en: 'Membrane GLUT Glucose Intake Channel', es: 'Canal GLUT de Entrada de Glucosa' },
        compartment: { en: 'Outer Circle · East Outer Membrane', es: 'Circuito exterior · Membrana' },
        functionDesc: {
          en: 'Opens outer-membrane glucose uptake so cytosolic glycolysis can continuously deliver pyruvate fuel to mitochondria.',
          es: 'Abre la entrada de glucosa para que la glucólisis entregue piruvato continuo a la mitocondria.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'transporter',
        resourceReward: 34,
        atpReward: 12,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to open GLUT glucose intake at the cell border.',
          es: 'Usa Transportar / Acoplar [5] para abrir el canal GLUT de glucosa.',
        },
        successMessage: {
          en: 'Glucose entered & glycolysis yielded pyruvate (+34 Materials, +12 ATP)!',
          es: '¡Entró glucosa y la glucólisis generó piruvato (+34 materiales, +12 ATP)!',
        },
        why: {
          en: 'Limiting factor: Carbon fuel—mitochondria cannot spin without glucose-derived pyruvate.',
          es: 'Factor limitante: combustible de carbono; sin piruvato la mitocondria no puede arrancar.',
        },
      },
      {
        idSuffix: 'ring-ec-o2',
        atlasId: 'etc_complexes',
        limitingFactor: 'redox_stress',
        name: { en: 'Molecular O₂ & Iron-Sulfur (Fe-S) Diffusion Hub', es: 'Difusión de Oxígeno O₂ y Clústeres Fe-S' },
        compartment: { en: 'Outer Circle · South-East Cristae', es: 'Circuito exterior · Crestas' },
        functionDesc: {
          en: 'Delivers terminal O₂ electron acceptors to Complex IV and repairs Fe-S clusters so electrons never back up into ROS.',
          es: 'Entrega O₂ como aceptor final al Complejo IV y repara clústeres Fe-S para evitar fuga de ROS.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'binder',
        stressDelta: -24,
        membraneDelta: 18,
        wrongToolHint: {
          en: 'Use Recruit / Bind [2] to bind O₂ acceptors and stabilize Fe-S clusters.',
          es: 'Usa Reclutar / Unir [2] para suministrar O₂ y estabilizar clústeres Fe-S.',
        },
        successMessage: {
          en: 'O₂ electron sink & Fe-S relays primed (-24 Stress, +18 Membrane)!',
          es: '¡Aceptor O₂ y relevos Fe-S listos (-24 estrés, +18 membrana)!',
        },
        why: {
          en: 'Limiting factor: Oxygen (O₂)—without the final electron sink, the entire ETC halts instantly.',
          es: 'Factor limitante: sin oxígeno O₂ al final, toda la cadena de electrones se atasca.',
        },
      },
      {
        idSuffix: 'ring-ec-nad',
        atlasId: 'pyruvate_carrier',
        limitingFactor: 'folding',
        name: { en: 'NAD⁺ / FAD Coenzyme & Cardiolipin Stabilizer', es: 'Coenzimas NAD⁺ / FAD y Cardiolipina' },
        compartment: { en: 'Outer Circle · West Inner Membrane', es: 'Circuito exterior · Membrana Interna' },
        functionDesc: {
          en: 'Replenishes oxidized NAD⁺/FAD carriers and inner-membrane cardiolipin that locks ETC supercomplexes tight against proton leaks.',
          es: 'Repone portadores NAD⁺/FAD y cardiolipina que sella las crestas contra fugas de protones.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'chaperone',
        foldingLoadDelta: -28,
        membraneDelta: 22,
        wrongToolHint: {
          en: 'Use Fold / Chaperone [4] to stabilize cardiolipin cristae and NAD⁺/FAD pools.',
          es: 'Usa Plegar / Chaperona [4] para estabilizar la cardiolipina y el NAD⁺/FAD.',
        },
        successMessage: {
          en: 'Cardiolipin seal & NAD⁺ coenzymes restored (+28 Folding Cap., +22 Membrane)!',
          es: '¡Sello de cardiolipina y coenzimas NAD⁺ restaurados (+28 plegamiento, +22 membrana)!',
        },
        why: {
          en: 'Limiting factor: Leaky inner membranes waste the proton gradient as heat instead of ATP.',
          es: 'Factor limitante: fugas en la membrana interna desperdician el gradiente de protones.',
        },
      },
      {
        idSuffix: 'ring-ec-pi',
        atlasId: 'atp_synthase',
        limitingFactor: 'atp',
        name: { en: 'Phosphate Carrier (PiC) & Glycolytic Reserve', es: 'Portador de Fosfato (PiC) y Reserva ATP' },
        compartment: { en: 'Outer Circle · North-West Matrix', es: 'Circuito exterior · Matriz' },
        functionDesc: {
          en: 'Imports inorganic phosphate (Pi) alongside H⁺ into the matrix—ATP Synthase physically needs ADP + Pi to forge ATP.',
          es: 'Importa fosfato inorgánico (Pi) a la matriz: la ATP Sintasa necesita ADP + Pi para forjar ATP.',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        atpReward: 30,
        resourceReward: 14,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to import Pi and spin auxiliary ATP recovery.',
          es: 'Usa Catalizar / Modificar [3] para importar Pi y activar recuperación auxiliar de ATP.',
        },
        successMessage: {
          en: 'Inorganic phosphate (Pi) & auxiliary ATP stocked (+30 ATP, +14 Materials)!',
          es: '¡Fosfato inorgánico (Pi) y ATP auxiliar repuestos (+30 ATP, +14 materiales)!',
        },
        why: {
          en: 'Limiting factor: Inorganic phosphate (Pi)—without Pi, ADP cannot be phosphorylated into ATP.',
          es: 'Factor limitante: sin fosfato Pi, el ADP no puede convertirse en ATP.',
        },
      },
    ],
  },

  'the-broken-membrane': {
    ring: STANDARD_SIX_STAGE_OUTER_RING,
    meta: {
      missionId: 'the-broken-membrane',
      title: {
        en: 'Outer Supply Circle: Patch Lipids, G-Actin & Ca²⁺ Control',
        es: 'Circuito exterior: lípidos, actina-G y control de Ca²⁺',
      },
      demandSummary: {
        en: 'Sealing a torn plasma membrane is limited by fresh Smooth ER phospholipids, G-actin monomers to re-anchor the cortex, Ca²⁺ stress buffering, and Vps4/ESCRT ATP.',
        es: 'Sellar una membrana rota depende de fosfolípidos del RE liso, monómeros de actina-G para la corteza, amortiguación de Ca²⁺ y ATP para ESCRT-III/Vps4.',
      },
      energyNote: {
        en: 'Swim around the Outer Supply Circle to forge patch lipids, stockpile G-actin, buffer Ca²⁺ stress, or recharge ATP.',
        es: 'Recorre el circuito exterior para sintetizar fosfolípidos, reunir actina-G, amortiguar Ca²⁺ o recargar ATP.',
      },
    },
    stations: [
      {
        idSuffix: 'ring-bm-lipids',
        atlasId: 'membrane_lipids',
        limitingFactor: 'membrane',
        name: { en: 'Smooth ER Fatty-Acid & Phospholipid Forge', es: 'Forja de Fosfolípidos del RE Liso' },
        compartment: { en: 'Outer Circle · East Smooth ER', es: 'Circuito exterior · RE Liso' },
        functionDesc: {
          en: 'Assembles fresh phosphatidylcholine and cholesterol to rebuild torn plasma membrane area.',
          es: 'Ensambla fosfatidilcolina y colesterol frescos para reconstruir la membrana plasmática rota.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'catalyst',
        membraneDelta: 34,
        resourceReward: 12,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to synthesize emergency bilayer phospholipids.',
          es: 'Usa Catalizar / Modificar [3] para sintetizar fosfolípidos de emergencia.',
        },
        successMessage: {
          en: 'Fresh patch phospholipids forged (+34 Membrane, +12 Materials)!',
          es: '¡Fosfolípidos de parche sintetizados (+34 membrana, +12 materiales)!',
        },
        why: {
          en: 'Limiting factor: Phospholipid supply—patching holes physically consumes replacement membrane.',
          es: 'Factor limitante: fosfolípidos; cerrar brechas consume membrana de repuesto real.',
        },
      },
      {
        idSuffix: 'ring-bm-actin',
        atlasId: 'escrt_repair',
        limitingFactor: 'materials',
        name: { en: 'G-Actin Monomer & Profilin Cortex Depot', es: 'Depósito de Actina-G y Profilina' },
        compartment: { en: 'Outer Circle · South-East Cortex', es: 'Circuito exterior · Corteza' },
        functionDesc: {
          en: 'Loads ATP-bound G-actin monomers onto Profilin so cortical actin filaments can cinch and brace the healed membrane.',
          es: 'Carga monómeros de actina-G sobre Profilina para reforzar mecánicamente la membrana reparada.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'binder',
        resourceReward: 34,
        foldingLoadDelta: -12,
        wrongToolHint: {
          en: 'Use Recruit / Bind [2] to load G-actin monomers onto Profilin.',
          es: 'Usa Reclutar / Unir [2] para cargar monómeros de actina-G en Profilina.',
        },
        successMessage: {
          en: 'G-Actin cortical building blocks stocked (+34 Materials, +12 Folding Cap.)!',
          es: '¡Bloques corticales de Actina-G repuestos (+34 materiales, +12 plegamiento)!',
        },
        why: {
          en: 'Limiting factor: G-actin monomers—without cortical actin bracing, repaired patches re-tear.',
          es: 'Factor limitante: sin actina cortical que sostenga el parche, la membrana vuelve a romperse.',
        },
      },
      {
        idSuffix: 'ring-bm-ca-buf',
        atlasId: 'escrt_repair',
        limitingFactor: 'redox_stress',
        name: { en: 'PMCA / Calmodulin Ca²⁺-Overload Buffer', es: 'Amortiguador de Sobrecarga Ca²⁺ (PMCA)' },
        compartment: { en: 'Outer Circle · West Homeostasis', es: 'Circuito exterior · Homeostasis' },
        functionDesc: {
          en: 'Clears excess cytosolic Ca²⁺ after the initial wound alarm—too much Ca²⁺ triggers lethal cell death pathways.',
          es: 'Retira el exceso de Ca²⁺ citosólico tras la alarma inicial para evitar muerte celular tóxica.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'transporter',
        stressDelta: -26,
        foldingLoadDelta: -16,
        wrongToolHint: {
          en: 'Use Transport / Dock [5] to pump out toxic excess cytosolic Ca²⁺.',
          es: 'Usa Transportar / Acoplar [5] para bombear el exceso tóxico de Ca²⁺ citosólico.',
        },
        successMessage: {
          en: 'Excess cytosolic Ca²⁺ buffered safely (-26 Stress, +16 Folding Cap.)!',
          es: '¡Exceso de Ca²⁺ amortiguado con seguridad (-26 estrés, +16 plegamiento)!',
        },
        why: {
          en: 'Limiting factor: Ca²⁺ homeostasis—brief Ca²⁺ signals repair, sustained Ca²⁺ kills the cell.',
          es: 'Factor limitante: un pulso breve de Ca²⁺ repara, pero el exceso sostenido daña la célula.',
        },
      },
      {
        idSuffix: 'ring-bm-atp',
        atlasId: 'atp_synthase',
        limitingFactor: 'atp',
        name: { en: 'Vps4 / ESCRT-III ATP Dismantling Power', es: 'Potencia ATP para Vps4 / ESCRT-III' },
        compartment: { en: 'Outer Circle · North-West Energy', es: 'Circuito exterior · Energía' },
        functionDesc: {
          en: 'Fuels Vps4 AAA-ATPase to constrict ESCRT-III spirals and shed scarred membrane rims.',
          es: 'Alimenta la ATPasa Vps4 para cerrar espirales ESCRT-III y recortar bordes dañados.',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        atpReward: 34,
        membraneDelta: 10,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to recharge ATP for Vps4 / ESCRT-III.',
          es: 'Usa Catalizar / Modificar [3] para recargar ATP de Vps4 / ESCRT-III.',
        },
        successMessage: {
          en: 'Emergency repair ATP restored (+34 ATP, +10 Membrane)!',
          es: '¡ATP de reparación de emergencia restaurado (+34 ATP, +10 membrana)!',
        },
        why: {
          en: 'Limiting factor: Vps4 burns ATP to constrict and recycle ESCRT-III repair rings.',
          es: 'Factor limitante: Vps4 quema ATP para cerrar y reciclar los anillos ESCRT-III.',
        },
      },
    ],
  },

  'should-we-divide': {
    ring: STANDARD_SIX_STAGE_OUTER_RING,
    meta: {
      missionId: 'should-we-divide',
      title: {
        en: 'Outer Supply Circle: dNTP Bricks, Antioxidants & Histones',
        es: 'Circuito exterior: bloques dNTP, antioxidantes e histonas',
      },
      demandSummary: {
        en: 'DNA checkpoint repair is limited by balanced dNTP nucleotides (from Ribonucleotide Reductase), glutathione DNA-damage shields, ASF1/CAF-1 histone chaperones, and Ligase IV ATP.',
        es: 'La reparación del ADN depende de nucleótidos dNTP equilibrados (RNR), escudos antioxidantes de glutatión, chaperonas de histonas ASF1/CAF-1 y ATP de la Ligasa IV.',
      },
      energyNote: {
        en: 'Loop the Outer Supply Circle to synthesize dNTPs, shield DNA from ROS, mobilize histone chaperones, or boost repair ATP.',
        es: 'Recorre el circuito exterior para sintetizar dNTP, proteger el ADN de ROS, movilizar histonas o recargar ATP.',
      },
    },
    stations: [
      {
        idSuffix: 'ring-div-dntp',
        atlasId: 'p53_checkpoint',
        limitingFactor: 'materials',
        name: { en: 'Ribonucleotide Reductase (dNTP Supply)', es: 'Ribonucleótido Reductasa (Bloques dNTP)' },
        compartment: { en: 'Outer Circle · East DNA Bricks', es: 'Circuito exterior · Bloques ADN' },
        functionDesc: {
          en: 'Converts ribonucleotides into balanced dATP, dTTP, dGTP, and dCTP bricks so DNA polymerases can patch broken chromosomes accurately.',
          es: 'Convierte ribonucleótidos en bloques equilibrados dATP, dTTP, dGTP y dCTP para reparar cromosomas.',
        },
        visualKind: 'nutrient_importer',
        requiredTool: 'catalyst',
        resourceReward: 36,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to synthesize balanced dNTP repair bricks.',
          es: 'Usa Catalizar / Modificar [3] para sintetizar bloques dNTP equilibrados.',
        },
        successMessage: {
          en: 'Balanced dNTP DNA-repair bricks synthesized (+36 Materials)!',
          es: '¡Bloques dNTP equilibrados para reparar ADN sintetizados (+36 materiales)!',
        },
        why: {
          en: 'Limiting factor: dNTP balance—imbalanced dNTP pools cause mutations during DNA repair.',
          es: 'Factor limitante: equilibrio de dNTP; un desequilibrio induce mutaciones al reparar.',
        },
      },
      {
        idSuffix: 'ring-div-gsh',
        atlasId: 'chromatin_dna',
        limitingFactor: 'redox_stress',
        name: { en: 'Nuclear Glutathione Antioxidant DNA Shield', es: 'Escudo Antioxidante Nuclear de Glutatión' },
        compartment: { en: 'Outer Circle · South-East Protection', es: 'Circuito exterior · Protección' },
        functionDesc: {
          en: 'Quenches nuclear hydroxyl radicals so exposed DNA ends do not suffer fresh double-strand breaks during checkpoint arrest.',
          es: 'Neutraliza radicales hidroxilo en el núcleo para evitar nuevas roturas mientras se repara el ADN.',
        },
        visualKind: 'glucose_shuttle',
        requiredTool: 'degrader',
        stressDelta: -26,
        membraneDelta: 16,
        wrongToolHint: {
          en: 'Use Degrade / Recycle [6] to quench nuclear oxidative radicals.',
          es: 'Usa Degradar / Reciclar [6] para eliminar radicales oxidativos en el núcleo.',
        },
        successMessage: {
          en: 'Nuclear oxidative stress cleared (-26 Stress, +16 Membrane)!',
          es: '¡Estrés oxidativo nuclear despejado (-26 estrés, +16 membrana)!',
        },
        why: {
          en: 'Limiting factor: Genome shielding—oxidative radicals keep snapping chromosomes faster than repair.',
          es: 'Factor limitante: los radicales libres rompen el ADN más rápido de lo que puede repararse.',
        },
      },
      {
        idSuffix: 'ring-div-histone',
        atlasId: 'hat_remodeler',
        limitingFactor: 'folding',
        name: { en: 'ASF1 / CAF-1 Histone Chaperone Reserve', es: 'Chaperonas de Histonas ASF1 / CAF-1' },
        compartment: { en: 'Outer Circle · West Chromatin', es: 'Circuito exterior · Cromatina' },
        functionDesc: {
          en: 'Re-deposits H3/H4 histones smoothly onto newly ligated DNA so chromosomes can condense cleanly for mitosis.',
          es: 'Reinstala histonas H3/H4 sobre el ADN reparado para condensar cromosomas antes de la mitosis.',
        },
        visualKind: 'glut_transporter',
        requiredTool: 'chaperone',
        foldingLoadDelta: -32,
        membraneDelta: 12,
        wrongToolHint: {
          en: 'Use Fold / Chaperone [4] to mobilize ASF1/CAF-1 histone chaperones.',
          es: 'Usa Plegar / Chaperona [4] para movilizar chaperonas de histonas ASF1/CAF-1.',
        },
        successMessage: {
          en: 'Histone chromatin-repackaging capacity restored (+32 Folding Cap., +12 Membrane)!',
          es: '¡Capacidad de reempaquetado de histonas restaurada (+32 plegamiento, +12 membrana)!',
        },
        why: {
          en: 'Limiting factor: Naked repaired DNA must be re-wrapped on histones before spindle tension.',
          es: 'Factor limitante: el ADN reparado debe re-enrollarse en histonas antes de la mitosis.',
        },
      },
      {
        idSuffix: 'ring-div-atp',
        atlasId: 'atp_synthase',
        limitingFactor: 'atp',
        name: { en: 'DNA Ligase IV & Checkpoint Kinase ATP Hub', es: 'Centro ATP para Ligasa IV y Quinasas' },
        compartment: { en: 'Outer Circle · North-West Energy', es: 'Circuito exterior · Energía' },
        functionDesc: {
          en: 'Supplies ATP for ATM/Chk2 phosphorylation cascades and the adenylation step of DNA Ligase IV.',
          es: 'Aporta ATP para las quinasas ATM/Chk2 y el sellado del ADN por la Ligasa IV.',
        },
        visualKind: 'respiration_hub',
        requiredTool: 'catalyst',
        atpReward: 34,
        resourceReward: 10,
        wrongToolHint: {
          en: 'Use Catalyze / Modify [3] to boost perinuclear DNA-repair ATP.',
          es: 'Usa Catalizar / Modificar [3] para recargar el ATP perinuclear de reparación.',
        },
        successMessage: {
          en: 'DNA Ligase IV & checkpoint ATP recharged (+34 ATP, +10 Materials)!',
          es: '¡ATP para Ligasa IV y punto de control recargado (+34 ATP, +10 materiales)!',
        },
        why: {
          en: 'Limiting factor: Sealing broken DNA backbones requires ATP-dependent DNA Ligase IV.',
          es: 'Factor limitante: sellar el esqueleto del ADN requiere la Ligasa IV dependiente de ATP.',
        },
      },
    ],
  },
};

export function getMissionSideQuestMeta(missionId: string): MissionSideQuestMeta {
  const raw =
    missionId === TUTORIAL_MISSION_ID
      ? TUTORIAL_SIDE_QUEST_META
      : missionId === OXIDATION_RUN_MISSION_ID
        ? OXIDATION_RUN_SIDE_QUEST_META
        : (SIDE_QUEST_CONFIGS[missionId]?.meta ??
          SIDE_QUEST_CONFIGS['from-gene-to-signal'].meta);
  return applySideQuestMetaModeCopy(raw);
}

export function createMissionSideQuestEntities(
  missionId: string,
  overrideRing?: OuterRingSpec
): MoleculeEntity[] {
  const cfg =
    missionId === OXIDATION_RUN_MISSION_ID
      ? SIDE_QUEST_CONFIGS['energy-crisis']
      : (SIDE_QUEST_CONFIGS[missionId] ?? SIDE_QUEST_CONFIGS['from-gene-to-signal']);
  const activeRing = overrideRing ?? cfg.ring;
  const positions = computeOuterRingPositions(activeRing);
  const total = cfg.stations.length;

  const factorPowerUps: Record<LimitingFactorKind, 'growth' | 'omni_tool' | 'speed_boost'> = {
    atp: 'speed_boost',
    materials: 'growth',
    folding: 'omni_tool',
    membrane: 'growth',
    redox_stress: 'omni_tool',
  };

  return cfg.stations.map((station, idx) => ({
    id: `${missionId}-${station.idSuffix}`,
    atlasId: station.atlasId,
    stageIndex: -2, // Outer Supply Circle station (playable anytime & repeatable in full laps)
    sideQuestStepIndex: idx,
    sideQuestTotalSteps: total,
    sideQuestTitle: cfg.meta.title,
    sideQuestWhy: station.why,
    limitingFactor: station.limitingFactor,
    powerUpReward: factorPowerUps[station.limitingFactor],
    name: station.name,
    compartment: station.compartment,
    functionDesc: station.functionDesc,
    position: { ...positions[idx] },
    visualKind: station.visualKind,
    state: 'inactive',
    targetingSignal: 'none',
    partners: {
      en: 'Outer Supply Circle · Limiting-Factor Homeostasis Loop',
      es: 'Circuito exterior de suministros · Bucle de equilibrio celular',
    },
    requiredTool: station.requiredTool,
    atpCost: 0,
    resourceCost: 0,
    foldingLoadDelta: station.foldingLoadDelta ?? 0,
    atpReward: station.atpReward ?? 0,
    resourceReward: station.resourceReward ?? 0,
    stressDelta: station.stressDelta ?? 0,
    membraneDelta: station.membraneDelta ?? 0,
    nextState: 'active',
    wrongToolHint: station.wrongToolHint,
    successMessage: station.successMessage,
    completed: false,
  }));
}
