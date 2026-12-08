import type {
  CellularDynamicsState,
  LocalizedText,
  MissionBiome,
  MissionStageDef,
  MoleculeEntity,
  OrganelleId,
} from '../types/game';
import { createInitialCellularState } from '../engine/cellularSimulation';
import { type CorridorZone } from '../engine/collision';
import {
  buildMissionSpatialLayout,
  type MissionPathProfile,
} from '../engine/missionPathLayout';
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
import {
  BUILD_MACHINE_INITIAL_CELLULAR,
  BUILD_MACHINE_STAGES,
  createBuildMachineEntities,
  createDivideEntities,
  createSilentGeneEntities,
  createUnfinishedMessageEntities,
  DIVIDE_INITIAL_CELLULAR,
  DIVIDE_STAGES,
  SILENT_GENE_INITIAL_CELLULAR,
  SILENT_GENE_STAGES,
  UNFINISHED_MSG_INITIAL_CELLULAR,
  UNFINISHED_MSG_STAGES,
} from './missionsNucleusRibosome';
import {
  createFoldingPressureEntities,
  createLostProteinEntities,
  createPackageWorldEntities,
  FOLDING_PRESSURE_INITIAL_CELLULAR,
  FOLDING_PRESSURE_STAGES,
  LOST_PROTEIN_INITIAL_CELLULAR,
  LOST_PROTEIN_STAGES,
  PACKAGE_WORLD_INITIAL_CELLULAR,
  PACKAGE_WORLD_STAGES,
} from './missionsErGolgi';
import {
  BROKEN_MEMBRANE_INITIAL_CELLULAR,
  BROKEN_MEMBRANE_STAGES,
  createBrokenMembraneEntities,
  createDisappearingReceptorEntities,
  createMessageOutsideEntities,
  DISAPPEARING_REC_INITIAL_CELLULAR,
  DISAPPEARING_REC_STAGES,
  MSG_OUTSIDE_INITIAL_CELLULAR,
  MSG_OUTSIDE_STAGES,
} from './missionsMembraneTraffic';
import { createMissionSideQuestEntities } from './missionSideQuests';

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
  pathProfile: MissionPathProfile;
  createEntities: () => MoleculeEntity[];
  createInitialCellular: (completedBefore: boolean) => CellularDynamicsState;
}

interface RawMissionBlueprintInput {
  id: string;
  title: LocalizedText;
  shortTitle: LocalizedText;
  subtitle: LocalizedText;
  completionSummary: LocalizedText;
  organelleIds: OrganelleId[];
  biome: MissionBiome;
  accentColor: string;
  rawStages: MissionStageDef[];
  createRawEntities: () => MoleculeEntity[];
  createInitialCellular: (completedBefore: boolean) => CellularDynamicsState;
}

function createSpaciousBlueprint(input: RawMissionBlueprintInput): PlayableMissionBlueprint {
  const layout = buildMissionSpatialLayout(input.id, input.biome, input.rawStages);
  return {
    id: input.id,
    title: input.title,
    shortTitle: input.shortTitle,
    subtitle: input.subtitle,
    completionSummary: input.completionSummary,
    organelleIds: input.organelleIds,
    biome: input.biome,
    accentColor: input.accentColor,
    stages: layout.stages,
    zones: layout.zones,
    pathProfile: layout.pathProfile,
    createEntities: () => [
      ...layout.applyToEntities(input.createRawEntities()),
      ...createMissionSideQuestEntities(input.id, layout.pathProfile.outerRing),
    ],
    createInitialCellular: input.createInitialCellular,
  };
}

export const PLAYABLE_MISSIONS: Record<string, PlayableMissionBlueprint> = {
  'from-gene-to-signal': createSpaciousBlueprint({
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
    rawStages: GENE_TO_SIGNAL_STAGES,
    createRawEntities: createGeneToSignalEntities,
    createInitialCellular: (completedBefore) => createInitialCellularState(completedBefore),
  }),
  'the-silent-gene': createSpaciousBlueprint({
    id: 'the-silent-gene',
    title: { en: 'The Silent Gene', es: 'El Gen Silencioso' },
    shortTitle: { en: 'Silent Gene', es: 'Gen Silencioso' },
    subtitle: {
      en: 'Nucleus · H3K9me3 Demethylation → HAT → Enhancer-Mediator Loop → TFIIH → Elongation',
      es: 'Núcleo · Desmetilación H3K9me3 → HAT → Bucle Mediador → TFIIH → Elongación',
    },
    completionSummary: {
      en: 'You erased repressive H3K9me3 heterochromatin marks, acetylated histone tails into open euchromatin, looped the distal enhancer via Mediator, docked TFIID/Pol II, phosphorylated CTD Ser5 with TFIIH, and launched active metabolic transcription.',
      es: 'Borraste marcas represivas H3K9me3, acetilaste histonas hacia eucromatina abierta, plegaste el potenciador vía Mediador, acoplaste TFIID/Pol II, fosforilaste CTD con TFIIH e iniciaste transcripción metabólica.',
    },
    organelleIds: ['nucleus'],
    biome: 'nucleus_chromatin',
    accentColor: '#8b7cf6',
    rawStages: SILENT_GENE_STAGES,
    createRawEntities: createSilentGeneEntities,
    createInitialCellular: () => ({ ...SILENT_GENE_INITIAL_CELLULAR }),
  }),
  'the-unfinished-message': createSpaciousBlueprint({
    id: 'the-unfinished-message',
    title: { en: 'The Unfinished Message', es: 'El Mensaje Inacabado' },
    shortTitle: { en: 'Unfinished RNA', es: 'ARNm Inacabado' },
    subtitle: {
      en: 'Nucleus · 5′ Cap → U1/U2 snRNPs → Alternative Splicing → 3′ Poly-A → NXF1 → NPC Export',
      es: 'Núcleo · Caperuza 5′ → snRNP U1/U2 → Empalme Alternativo → Poli-A → NXF1 → Exportación NPC',
    },
    completionSummary: {
      en: 'You shielded nascent pre-mRNA with a 5′ m7G cap, assembled U1/U2 snRNPs, excised introns into the functional exon isoform, stabilized the 3′ poly-A tail, loaded NXF1/NXT1 export receptors, and delivered mature mRNA through the Nuclear Pore.',
      es: 'Protegiste el pre-ARNm con caperuza 5′ m7G, ensamblaste snRNP U1/U2, cortaste intrones hacia la isoforma funcional, añadiste cola poli-A, cargaste receptores NXF1/NXT1 y exportaste el ARNm por el Poro Nuclear.',
    },
    organelleIds: ['nucleus'],
    biome: 'nucleus_chromatin',
    accentColor: '#60a5fa',
    rawStages: UNFINISHED_MSG_STAGES,
    createRawEntities: createUnfinishedMessageEntities,
    createInitialCellular: () => ({ ...UNFINISHED_MSG_INITIAL_CELLULAR }),
  }),
  'build-the-machine': createSpaciousBlueprint({
    id: 'build-the-machine',
    title: { en: 'Build the Machine', es: 'Construye la Máquina' },
    shortTitle: { en: 'Build Machine', es: 'Traducción 80S' },
    subtitle: {
      en: 'Cytosolic Ribosomes · tRNA Charging → 43S AUG Scan → 80S Assembly → Peptide Bond → eEF2 → Hsp70',
      es: 'Ribosomas · Carga ARNt → Escaneo 43S → Ensamblaje 80S → Enlace Peptídico → eEF2 → Hsp70',
    },
    completionSummary: {
      en: 'You charged cognate aminoacyl-tRNAs, locked the 43S complex onto the AUG start codon, joined the 60S subunit into an 80S ribosome, fired the 28S rRNA peptidyl transferase, ratcheted codons via eEF2, and folded the newly synthesized enzyme with Hsp70.',
      es: 'Cargaste aminoacil-ARNt, fijaste el complejo 43S en AUG, ensamblaste el ribosoma 80S, activaste la peptidil transferasa, translocaste codones con eEF2 y plegaste la nueva enzima con Hsp70.',
    },
    organelleIds: ['ribosomes'],
    biome: 'ribosome_cytosol',
    accentColor: '#38b29a',
    rawStages: BUILD_MACHINE_STAGES,
    createRawEntities: createBuildMachineEntities,
    createInitialCellular: () => ({ ...BUILD_MACHINE_INITIAL_CELLULAR }),
  }),
  'the-protein-that-got-lost': createSpaciousBlueprint({
    id: 'the-protein-that-got-lost',
    title: { en: 'The Protein That Got Lost', es: 'La Proteína Perdida' },
    shortTitle: { en: 'Lost Protein', es: 'Proteína Perdida' },
    subtitle: {
      en: 'Targeting Zip Codes · Mutant Tag Clearance → NLS/Importin → NPC → MTS/TOM-TIM → mtHsp70 → KDEL',
      es: 'Direccionamiento · Limpieza Mutación → NLS/Importina → NPC → MTS/TOM-TIM → mtHsp70 → KDEL',
    },
    completionSummary: {
      en: 'You excised a corrupted misrouting patch, restored nuclear import via NLS and Importin-α/β/Ran-GTP, targeted a mitochondrial enzyme via its amphipathic MTS and mtHsp70, and retrieved an escaped KDEL chaperone back to the Rough ER.',
      es: 'Eliminaste el parche mutado, restauraste la importación nuclear por NLS/Importina, dirigiste una enzima mitocondrial con MTS/mtHsp70 y devolviste la chaperona KDEL al RE rugoso.',
    },
    organelleIds: ['rough_er'],
    biome: 'er_labyrinth',
    accentColor: '#e07a5f',
    rawStages: LOST_PROTEIN_STAGES,
    createRawEntities: createLostProteinEntities,
    createInitialCellular: () => ({ ...LOST_PROTEIN_INITIAL_CELLULAR }),
  }),
  'folding-under-pressure': createSpaciousBlueprint({
    id: 'folding-under-pressure',
    title: { en: 'Folding Under Pressure', es: 'Plegamiento Bajo Presión' },
    shortTitle: { en: 'ER UPR Stress', es: 'Estrés UPR' },
    subtitle: {
      en: 'Rough ER · IRE1 Stress Sensor → XBP1s Splicing → PERK-eIF2α Brake → BiP/Calnexin → PDI → ERAD',
      es: 'RE Rugoso · Sensor IRE1 → Empalme XBP1s → Freno PERK-eIF2α → BiP/Calnexina → PDI → ERAD',
    },
    completionSummary: {
      en: 'You balanced the Unfolded Protein Response during heat shock—activating IRE1/XBP1s chaperone induction, braking protein influx with PERK-eIF2α, dissolving aggregates with BiP/Calnexin, locking native disulfides via PDI, and clearing irreparable remnants via ERAD.',
      es: 'Equilibraste la respuesta UPR durante el choque térmico activando IRE1/XBP1s, frenando la carga con PERK-eIF2α, disolviendo agregados con BiP/Calnexina, corrigiendo puentes disulfuro con PDI y limpiando restos vía ERAD.',
    },
    organelleIds: ['rough_er'],
    biome: 'er_labyrinth',
    accentColor: '#fb923c',
    rawStages: FOLDING_PRESSURE_STAGES,
    createRawEntities: createFoldingPressureEntities,
    createInitialCellular: () => ({ ...FOLDING_PRESSURE_INITIAL_CELLULAR }),
  }),
  'package-outside-world': createSpaciousBlueprint({
    id: 'package-outside-world',
    title: { en: 'A Package for the Outside World', es: 'Un Paquete para el Exterior' },
    shortTitle: { en: 'Secretory Pack', es: 'Secreción Golgi' },
    subtitle: {
      en: 'Golgi & Cytoskeleton · COPII Budding → COPI Retrieval → Golgi Glycans → Kinesin → SNAREs → Exocytosis',
      es: 'Golgi y Citoesqueleto · COPII → Retorno COPI → Glicanos Golgi → Quinesina → SNAREs → Exocitosis',
    },
    completionSummary: {
      en: 'You orchestrated the full vesicular secretory highway—budding ER cargo in COPII coats, recycling escaped enzymes via COPI, maturing glycans in the Golgi, walking granules along microtubules via Kinesin, zippering v/t-SNAREs, and triggering regulated exocytosis.',
      es: 'Orquestaste la vía secretora vesicular completa: gemación COPII, retorno COPI, maduración en el Golgi, transporte con Quinesina, cierre v/t-SNARE y exocitosis regulada.',
    },
    organelleIds: ['golgi', 'cytoskeleton'],
    biome: 'golgi_secretory',
    accentColor: '#34d399',
    rawStages: PACKAGE_WORLD_STAGES,
    createRawEntities: createPackageWorldEntities,
    createInitialCellular: () => ({ ...PACKAGE_WORLD_INITIAL_CELLULAR }),
  }),
  'the-message-from-outside': createSpaciousBlueprint({
    id: 'the-message-from-outside',
    title: { en: 'The Message from Outside', es: 'El Mensaje del Exterior' },
    shortTitle: { en: 'GPCR & RTK', es: 'GPCR y RTK' },
    subtitle: {
      en: 'Plasma Membrane · GPCR/Gαs → Adenylyl Cyclase cAMP → PKA + RTK/Grb2 → MAPK/CREB → Nucleus',
      es: 'Membrana Plasmática · GPCR/Gαs → Adenilil Ciclasa AMPc → PKA + RTK/Grb2 → MAPK/CREB → Núcleo',
    },
    completionSummary: {
      en: 'You untangled dual-receptor crosstalk—switching on GPCR-Gαs, cAMP amplification, and PKA alongside RTK dimerization and Grb2/SOS recruitment, harmonizing MAPK/ERK signaling, and importing PKA and phospho-ERK into the nucleus to activate nuclear CREB.',
      es: 'Desenredaste la señalización cruzada activando GPCR-Gαs, AMPc y PKA junto con la dimerización RTK y Grb2/SOS, armonizando MAPK/ERK e importando PKA y fosfo-ERK al núcleo para activar CREB nuclear.',
    },
    organelleIds: ['plasma_membrane'],
    biome: 'membrane_signaling',
    accentColor: '#38bdf8',
    rawStages: MSG_OUTSIDE_STAGES,
    createRawEntities: createMessageOutsideEntities,
    createInitialCellular: () => ({ ...MSG_OUTSIDE_INITIAL_CELLULAR }),
  }),
  'the-disappearing-receptor': createSpaciousBlueprint({
    id: 'the-disappearing-receptor',
    title: { en: 'The Disappearing Receptor', es: 'El Receptor que Desaparece' },
    shortTitle: { en: 'Endocytosis', es: 'Endocitosis' },
    subtitle: {
      en: 'Endosomes · β-Arrestin → AP2/Clathrin Pit → Dynamin Scission → Rab5 Endosome → Reset → Rab11 Recycle',
      es: 'Endosomas · β-Arrestina → Clatrina AP2 → Dinamina → Endosoma Rab5 → Reinicio → Reciclaje Rab11',
    },
    completionSummary: {
      en: 'You halted receptor burnout with β-Arrestin, assembled a clathrin-coated pit, severed it cleanly with Dynamin GTPase, delivered it to the Rab5 Early Endosome, resensitized the receptor via endosomal phosphatases, and recycled it via Rab11.',
      es: 'Frenaste la saturación con β-Arrestina, ensamblaste la fosa de clatrina, la cortaste con Dinamina, la llevaste al Endosoma Temprano Rab5, resensibilizaste el receptor y lo reciclaste vía Rab11.',
    },
    organelleIds: ['endosomes'],
    biome: 'endosome_trafficking',
    accentColor: '#38bdf8',
    rawStages: DISAPPEARING_REC_STAGES,
    createRawEntities: createDisappearingReceptorEntities,
    createInitialCellular: () => ({ ...DISAPPEARING_REC_INITIAL_CELLULAR }),
  }),
  'take-out-the-garbage': createSpaciousBlueprint({
    id: 'take-out-the-garbage',
    title: { en: 'Take Out the Garbage', es: 'Sacar la Basura' },
    shortTitle: { en: 'Garbage Cleanup', es: 'Proteostasis' },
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
    rawStages: GARBAGE_STAGES,
    createRawEntities: createGarbageEntities,
    createInitialCellular: () => ({ ...GARBAGE_INITIAL_CELLULAR }),
  }),
  'energy-crisis': createSpaciousBlueprint({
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
    rawStages: ENERGY_CRISIS_STAGES,
    createRawEntities: createEnergyCrisisEntities,
    createInitialCellular: () => ({ ...ENERGY_CRISIS_INITIAL_CELLULAR }),
  }),
  'the-broken-membrane': createSpaciousBlueprint({
    id: 'the-broken-membrane',
    title: { en: 'The Broken Membrane', es: 'La Membrana Rota' },
    shortTitle: { en: 'Membrane Repair', es: 'Reparar Membrana' },
    subtitle: {
      en: 'Smooth ER & Plasma Membrane · Ca²⁺/Annexin → Phospholipids → Patch Fusion → ESCRT-III → Cortical Actin',
      es: 'RE Liso y Membrana · Ca²⁺/Anexina → Fosfolípidos → Parche Lipídico → ESCRT-III → Actina Cortical',
    },
    completionSummary: {
      en: 'You detected the emergency Ca²⁺ influx with Annexins, replenished replacement phospholipids in the Smooth ER, rushed and fused lysosomal/endosomal lipid patches via Synaptotagmin VII, shed the damaged pore rim with ESCRT-III spirals, and re-anchored cortical actin.',
      es: 'Detectaste la entrada urgente de Ca²⁺ con Anexinas, repusiste fosfolípidos en el RE liso, fusionaste parches vesiculares lisosomales/endosomales con Sinaptotagmina VII, recortaste el borde dañado con ESCRT-III y reanclaste la actina cortical.',
    },
    organelleIds: ['plasma_membrane', 'smooth_er'],
    biome: 'membrane_signaling',
    accentColor: '#e8a26a',
    rawStages: BROKEN_MEMBRANE_STAGES,
    createRawEntities: createBrokenMembraneEntities,
    createInitialCellular: () => ({ ...BROKEN_MEMBRANE_INITIAL_CELLULAR }),
  }),
  'should-we-divide': createSpaciousBlueprint({
    id: 'should-we-divide',
    title: { en: 'Should We Divide?', es: '¿Debemos Dividirnos?' },
    shortTitle: { en: 'p53 Checkpoint', es: 'Control p53' },
    subtitle: {
      en: 'Nucleus · ATM DNA-Break Sensor → Chk2/p53 → p21 G1/S Arrest → NHEJ Ligase IV Repair → MDM2 → Spindle',
      es: 'Núcleo · Sensor ATM → Chk2/p53 → Arresto p21 → Reparación NHEJ → MDM2 → Huso Mitótico',
    },
    completionSummary: {
      en: 'You detected double-strand chromosome breaks via MRN/ATM, stabilized p53 through Chk2, induced p21 to halt G1/S progression, ligated the broken DNA strands via NHEJ (Ku70/80–Ligase IV), turned over excess p53 via MDM2, and cleared the mitotic spindle checkpoint.',
      es: 'Detectaste roturas de doble cadena vía MRN/ATM, estabilizaste p53 con Chk2, indujiste arresto G1/S con p21, reparaste el ADN por NHEJ (Ku70/80–Ligasa IV), degradaste el exceso de p53 vía MDM2 y aprobaste el huso mitótico.',
    },
    organelleIds: ['nucleus'],
    biome: 'nucleus_chromatin',
    accentColor: '#c084fc',
    rawStages: DIVIDE_STAGES,
    createRawEntities: createDivideEntities,
    createInitialCellular: () => ({ ...DIVIDE_INITIAL_CELLULAR }),
  }),
};

export const PLAYABLE_MISSION_LIST: PlayableMissionBlueprint[] = [
  PLAYABLE_MISSIONS['from-gene-to-signal'],
  PLAYABLE_MISSIONS['the-silent-gene'],
  PLAYABLE_MISSIONS['the-unfinished-message'],
  PLAYABLE_MISSIONS['build-the-machine'],
  PLAYABLE_MISSIONS['the-protein-that-got-lost'],
  PLAYABLE_MISSIONS['folding-under-pressure'],
  PLAYABLE_MISSIONS['package-outside-world'],
  PLAYABLE_MISSIONS['the-message-from-outside'],
  PLAYABLE_MISSIONS['the-disappearing-receptor'],
  PLAYABLE_MISSIONS['take-out-the-garbage'],
  PLAYABLE_MISSIONS['energy-crisis'],
  PLAYABLE_MISSIONS['the-broken-membrane'],
  PLAYABLE_MISSIONS['should-we-divide'],
];

export function getMissionBlueprint(missionId: string): PlayableMissionBlueprint {
  return PLAYABLE_MISSIONS[missionId] ?? PLAYABLE_MISSIONS['from-gene-to-signal'];
}

export function isPlayableMissionId(missionId: string): boolean {
  return missionId in PLAYABLE_MISSIONS;
}
