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
import { createMissionChallengeEntities } from './missionChallenges';
import {
  createTutorialEntities,
  TUTORIAL_INITIAL_CELLULAR,
  TUTORIAL_MISSION_ID,
  TUTORIAL_STAGES,
} from './missionTutorial';
import {
  createOxidationRunEntities,
  OXIDATION_RUN_INITIAL_CELLULAR,
  OXIDATION_RUN_MISSION_ID,
  OXIDATION_RUN_STAGES,
} from './missionOxidationRun';
import { applyMissionModeCopy } from './missionModeCopy';
import { applyEntityModeCopy } from './entitySupplyModeCopy';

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
  const tiered = applyMissionModeCopy(input.id, {
    shortTitle: input.shortTitle,
    subtitle: input.subtitle,
    completionSummary: input.completionSummary,
    stages: layout.stages,
  });
  return {
    id: input.id,
    title: input.title,
    shortTitle: tiered.shortTitle,
    subtitle: tiered.subtitle,
    completionSummary: tiered.completionSummary,
    organelleIds: input.organelleIds,
    biome: input.biome,
    accentColor: input.accentColor,
    stages: tiered.stages,
    zones: layout.zones,
    pathProfile: layout.pathProfile,
    createEntities: () =>
      applyEntityModeCopy([
        ...layout.applyToEntities(input.createRawEntities()),
        ...createMissionSideQuestEntities(input.id, layout.pathProfile.outerRing),
        ...createMissionChallengeEntities(input.id, tiered.stages, layout.zones),
      ]),
    createInitialCellular: input.createInitialCellular,
  };
}

export const PLAYABLE_MISSIONS: Record<string, PlayableMissionBlueprint> = {
  'from-gene-to-signal': createSpaciousBlueprint({
    id: 'from-gene-to-signal',
    title: { en: 'From Gene to Signal', es: 'Del gen a la señal' },
    shortTitle: { en: 'Gene to Signal', es: 'Gen a señal' },
    subtitle: {
      en: 'Nucleus → Rough ER → Golgi → Plasma Membrane → Transcriptional Feedback',
      es: 'Núcleo → RE rugoso → Golgi → Membrana plasmática → Retroalimentación',
    },
    completionSummary: {
      en: 'You awakened a silenced chromatin locus, guided mRNA export and co-translational Rough ER folding, matured the receptor in the Golgi, fused it into the plasma membrane, and relayed an extracellular ligand back into a new transcriptional response.',
      es: 'Activaste un gen silenciado en la cromatina, guiaste la salida del ARNm y su plegamiento en el RE rugoso, maduraste el receptor en el Golgi, lo insertaste en la membrana plasmática y transmitiste la señal exterior hasta activar una nueva respuesta genética.',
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
    title: { en: 'The Silent Gene', es: 'El gen silencioso' },
    shortTitle: { en: 'Silent Gene', es: 'Gen silencioso' },
    subtitle: {
      en: 'Nucleus · H3K9me3 Demethylation → HAT → Enhancer-Mediator Loop → TFIIH → Elongation',
      es: 'Núcleo · Desmetilación H3K9me3 → HAT → Bucle Mediador → TFIIH → Elongación',
    },
    completionSummary: {
      en: 'You erased repressive H3K9me3 heterochromatin marks, acetylated histone tails into open euchromatin, looped the distal enhancer via Mediator, docked TFIID/Pol II, phosphorylated CTD Ser5 with TFIIH, and launched active metabolic transcription.',
      es: 'Borraste las marcas represivas H3K9me3, acetilaste las histonas para abrir la cromatina, acercaste el potenciador mediante el complejo Mediador, acoplaste TFIID y Pol II, fosforilaste la cola CTD con TFIIH e iniciaste una transcripción metabólica activa.',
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
    title: { en: 'The Unfinished Message', es: 'El mensaje incompleto' },
    shortTitle: { en: 'Unfinished RNA', es: 'ARN incompleto' },
    subtitle: {
      en: 'Nucleus · 5′ Cap → U1/U2 snRNPs → Alternative Splicing → 3′ Poly-A → NXF1 → NPC Export',
      es: 'Núcleo · Caperuza 5′ → snRNP U1/U2 → Empalme alternativo → Poli-A → NXF1 → Salida por poro nuclear',
    },
    completionSummary: {
      en: 'You shielded nascent pre-mRNA with a 5′ m7G cap, assembled U1/U2 snRNPs, excised introns into the functional exon isoform, stabilized the 3′ poly-A tail, loaded NXF1/NXT1 export receptors, and delivered mature mRNA through the Nuclear Pore.',
      es: 'Protegiste el pre-ARNm con su caperuza 5′ m7G, ensamblaste los complejos snRNP U1/U2, recortaste los intrones para obtener la isoforma funcional, estabilizaste la cola poli-A, cargaste los receptores NXF1/NXT1 y exportaste el ARNm maduro a través del poro nuclear.',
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
    title: { en: 'Build the Machine', es: 'Construye la máquina' },
    shortTitle: { en: 'Build Machine', es: 'Traducción 80S' },
    subtitle: {
      en: 'Cytosolic Ribosomes · tRNA Charging → 43S AUG Scan → 80S Assembly → Peptide Bond → eEF2 → Hsp70',
      es: 'Ribosomas · Carga de ARNt → Rastreo 43S → Ensamblaje 80S → Enlace peptídico → eEF2 → Hsp70',
    },
    completionSummary: {
      en: 'You charged cognate aminoacyl-tRNAs, locked the 43S complex onto the AUG start codon, joined the 60S subunit into an 80S ribosome, fired the 28S rRNA peptidyl transferase, ratcheted codons via eEF2, and folded the newly synthesized enzyme with Hsp70.',
      es: 'Cargaste los aminoacil-ARNt, fijaste el complejo 43S en el codón de inicio AUG, ensamblaste el ribosoma 80S, activaste la peptidil transferasa, desplazaste los codones con eEF2 y plegaste la nueva enzima con ayuda de Hsp70.',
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
    title: { en: 'The Protein That Got Lost', es: 'La proteína extraviada' },
    shortTitle: { en: 'Lost Protein', es: 'Proteína extraviada' },
    subtitle: {
      en: 'Targeting Zip Codes · Mutant Tag Clearance → NLS/Importin → NPC → MTS/TOM-TIM → mtHsp70 → KDEL',
      es: 'Etiquetas de destino · Retirar mutación → NLS/Importina → Poro nuclear → MTS/TOM-TIM → mtHsp70 → KDEL',
    },
    completionSummary: {
      en: 'You excised a corrupted misrouting patch, restored nuclear import via NLS and Importin-α/β/Ran-GTP, targeted a mitochondrial enzyme via its amphipathic MTS and mtHsp70, and retrieved an escaped KDEL chaperone back to the Rough ER.',
      es: 'Retiraste la señal defectuosa, restauraste la importación al núcleo mediante NLS e Importina, dirigiste una enzima mitocondrial con su secuencia MTS y mtHsp70, y devolviste al RE rugoso la chaperona KDEL que se había escapado.',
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
    title: { en: 'Folding Under Pressure', es: 'Plegamiento bajo presión' },
    shortTitle: { en: 'ER UPR Stress', es: 'Estrés UPR' },
    subtitle: {
      en: 'Rough ER · IRE1 Stress Sensor → XBP1s Splicing → PERK-eIF2α Brake → BiP/Calnexin → PDI → ERAD',
      es: 'RE rugoso · Sensor IRE1 → Empalme XBP1s → Freno PERK-eIF2α → BiP/Calnexina → PDI → ERAD',
    },
    completionSummary: {
      en: 'You balanced the Unfolded Protein Response during heat shock—activating IRE1/XBP1s chaperone induction, braking protein influx with PERK-eIF2α, dissolving aggregates with BiP/Calnexin, locking native disulfides via PDI, and clearing irreparable remnants via ERAD.',
      es: 'Equilibraste la respuesta UPR durante el golpe de calor activando IRE1/XBP1s para producir más chaperonas, frenando la llegada de cadenas con PERK-eIF2α, disolviendo agregados con BiP/Calnexina, corrigiendo puentes disulfuro con PDI y retirando los restos irreparables por la vía ERAD.',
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
    title: { en: 'A Package for the Outside World', es: 'Un envío al exterior' },
    shortTitle: { en: 'Secretory Pack', es: 'Secreción Golgi' },
    subtitle: {
      en: 'Golgi & Cytoskeleton · COPII Budding → COPI Retrieval → Golgi Glycans → Kinesin → SNAREs → Exocytosis',
      es: 'Golgi y citoesqueleto · COPII → Retorno COPI → Glicanos del Golgi → Quinesina → SNARE → Exocitosis',
    },
    completionSummary: {
      en: 'You orchestrated the full vesicular secretory highway—budding ER cargo in COPII coats, recycling escaped enzymes via COPI, maturing glycans in the Golgi, walking granules along microtubules via Kinesin, zippering v/t-SNAREs, and triggering regulated exocytosis.',
      es: 'Coordinaste toda la ruta de secreción vesicular: empaquetaste la carga del RE en vesículas COPII, devolviste las enzimas extraviadas con COPI, maduraste los glicanos en el Golgi, transportaste los gránulos con Quinesina, acoplaste los complejos v/t-SNARE y completaste la exocitosis regulada.',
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
    title: { en: 'The Message from Outside', es: 'El mensaje del exterior' },
    shortTitle: { en: 'GPCR & RTK', es: 'GPCR y RTK' },
    subtitle: {
      en: 'Plasma Membrane · GPCR/Gαs → Adenylyl Cyclase cAMP → PKA + RTK/Grb2 → MAPK/CREB → Nucleus',
      es: 'Membrana plasmática · GPCR/Gαs → Adenilil ciclasa y AMPc → PKA + RTK/Grb2 → MAPK/CREB → Núcleo',
    },
    completionSummary: {
      en: 'You untangled dual-receptor crosstalk—switching on GPCR-Gαs, cAMP amplification, and PKA alongside RTK dimerization and Grb2/SOS recruitment, harmonizing MAPK/ERK signaling, and importing PKA and phospho-ERK into the nucleus to activate nuclear CREB.',
      es: 'Coordinaste ambas vías de señalización: activaste GPCR-Gαs, el pulso de AMPc y PKA junto con la dimerización de RTK y Grb2/SOS, integraste la cascada MAPK/ERK y llevaste PKA y fosfo-ERK hasta el núcleo para activar CREB.',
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
    title: { en: 'The Disappearing Receptor', es: 'El receptor desaparecido' },
    shortTitle: { en: 'Endocytosis', es: 'Endocitosis' },
    subtitle: {
      en: 'Endosomes · β-Arrestin → AP2/Clathrin Pit → Dynamin Scission → Rab5 Endosome → Reset → Rab11 Recycle',
      es: 'Endosomas · β-Arrestina → Fosa de clatrina AP2 → Dinamina → Endosoma Rab5 → Reinicio → Reciclaje Rab11',
    },
    completionSummary: {
      en: 'You halted receptor burnout with β-Arrestin, assembled a clathrin-coated pit, severed it cleanly with Dynamin GTPase, delivered it to the Rab5 Early Endosome, resensitized the receptor via endosomal phosphatases, and recycled it via Rab11.',
      es: 'Frenaste la saturación del receptor con β-Arrestina, formaste la fosa recubierta de clatrina, la separaste con Dinamina, la llevaste al endosoma temprano Rab5, reiniciaste el receptor y lo devolviste a la superficie mediante Rab11.',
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
    title: { en: 'Take Out the Garbage', es: 'Sacar la basura' },
    shortTitle: { en: 'Garbage Cleanup', es: 'Proteostasis' },
    subtitle: {
      en: 'Proteostasis Vault · ERAD → K48 Ubiquitin → 26S Proteasome → PINK1/Parkin Mitophagy → Autolysosome',
      es: 'Zona de reciclaje · ERAD → Ubiquitina K48 → Proteasoma 26S → Mitofagia → Autolisosoma',
    },
    completionSummary: {
      en: 'You triaged misfolded ER polypeptides for ERAD, tagged them with K48 poly-ubiquitin for 26S proteasomal shredding, flagged a ROS-leaking mitochondrion with PINK1/Parkin, sealed an LC3-II autophagosome, acidified the lysosome via V-ATPase, and recycled the organelle in an autolysosome.',
      es: 'Separaste las proteínas mal plegadas para ERAD, las marcaste con poli-ubiquitina K48 para el proteasoma 26S, señalizaste la mitocondria dañada con PINK1/Parkin, sellaste el autofagosoma LC3-II, acidificaste el lisosoma con V-ATPasa y reciclaste el orgánulo completo.',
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
    title: { en: 'Energy Crisis', es: 'Crisis energética' },
    shortTitle: { en: 'Energy Crisis', es: 'Crisis energética' },
    subtitle: {
      en: 'Mitochondrial Cristae · Pyruvate → TCA → ETC Complexes I–IV → F₀F₁ ATP Synthase → ANT',
      es: 'Crestas mitocondriales · Piruvato → Ciclo de Krebs → Complejos I–IV → ATP sintasa F₀F₁ → ANT',
    },
    completionSummary: {
      en: 'You imported pyruvate across the inner membrane, spun the TCA cycle to charge NADH, propelled electrons through Complexes I, III, and IV onto O₂ to rebuild the proton-motive force, turned the F₀F₁ rotary turbine, and exported fresh ATP through ANT to rescue the cell.',
      es: 'Introdujiste piruvato en la matriz, reactivaste el ciclo de Krebs para cargar NADH, impulsaste electrones por los complejos I, III y IV hasta el O₂ para recuperar la fuerza protón-motriz, hiciste girar la turbina F₀F₁ y exportaste ATP fresco mediante ANT para rescatar la célula.',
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
    title: { en: 'The Broken Membrane', es: 'La membrana desgarrada' },
    shortTitle: { en: 'Membrane Repair', es: 'Reparar membrana' },
    subtitle: {
      en: 'Smooth ER & Plasma Membrane · Ca²⁺/Annexin → Phospholipids → Patch Fusion → ESCRT-III → Cortical Actin',
      es: 'RE liso y membrana · Ca²⁺/Anexina → Fosfolípidos → Parche lipídico → ESCRT-III → Actina cortical',
    },
    completionSummary: {
      en: 'You detected the emergency Ca²⁺ influx with Annexins, replenished replacement phospholipids in the Smooth ER, rushed and fused lysosomal/endosomal lipid patches via Synaptotagmin VII, shed the damaged pore rim with ESCRT-III spirals, and re-anchored cortical actin.',
      es: 'Detectaste la entrada de emergencia de Ca²⁺ con anexinas, repusiste fosfolípidos en el RE liso, fusionaste vesículas de reparación con sinaptotagmina VII, recortaste el borde dañado con espirales ESCRT-III y volviste a anclar la actina cortical.',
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
    title: { en: 'Should We Divide?', es: '¿Es momento de dividirse?' },
    shortTitle: { en: 'p53 Checkpoint', es: 'Control p53' },
    subtitle: {
      en: 'Nucleus · ATM DNA-Break Sensor → Chk2/p53 → p21 G1/S Arrest → NHEJ Ligase IV Repair → MDM2 → Spindle',
      es: 'Núcleo · Sensor ATM → Chk2/p53 → Freno p21 → Reparación NHEJ → MDM2 → Huso mitótico',
    },
    completionSummary: {
      en: 'You detected double-strand chromosome breaks via MRN/ATM, stabilized p53 through Chk2, induced p21 to halt G1/S progression, ligated the broken DNA strands via NHEJ (Ku70/80–Ligase IV), turned over excess p53 via MDM2, and cleared the mitotic spindle checkpoint.',
      es: 'Detectaste las roturas de doble cadena con MRN/ATM, estabilizaste p53 mediante Chk2, frenaste el paso G1/S con p21, reparaste el ADN por la vía NHEJ (Ku70/80–Ligasa IV), retiraste el exceso de p53 con MDM2 y aprobaste el punto de control del huso mitótico.',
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

export const TUTORIAL_MISSION_BLUEPRINT: PlayableMissionBlueprint = createSpaciousBlueprint({
  id: TUTORIAL_MISSION_ID,
  title: {
    en: 'Tutorial: First Steps in the Cell',
    es: 'Tutorial: Primeros pasos en la célula',
  },
  shortTitle: {
    en: 'Tutorial',
    es: 'Tutorial',
  },
  subtitle: {
    en: 'Training Chamber · Energy (ATP) → Assembly → Folding → Delivery & Power-Ups',
    es: 'Cámara de práctica · Energía (ATP) → Ensamblaje → Plegamiento → Entrega y mejoras',
  },
  completionSummary: {
    en: 'You practiced swimming, switching molecular tools, clearing side quests for timed Power-Ups, and coupling a four-step cellular pathway into a 3D schematic cascade. Now you are ready to explore the whole living cell!',
    es: 'Practicaste cómo moverte, cambiar de herramienta molecular, aprovechar misiones secundarias con mejoras temporales y acoplar una vía de cuatro pasos en una cascada esquemática 3D. ¡Ya estás listo para explorar toda la célula!',
  },
  organelleIds: ['ribosomes'],
  biome: 'ribosome_cytosol',
  accentColor: '#34d399',
  rawStages: TUTORIAL_STAGES,
  createRawEntities: createTutorialEntities,
  createInitialCellular: () => ({ ...TUTORIAL_INITIAL_CELLULAR }),
});

export const OXIDATION_RUN_BLUEPRINT: PlayableMissionBlueprint = createSpaciousBlueprint({
  id: OXIDATION_RUN_MISSION_ID,
  title: {
    en: 'Mitochondrial Oxidation Run',
    es: 'Recorrido de oxidación mitocondrial',
    simple: {
      en: 'Power Plant Charge Run',
      es: 'Recorrido de recarga en la central',
    },
    process: {
      en: 'Cellular Oxidation Charge Run',
      es: 'Recorrido de oxidación celular',
    },
  },
  shortTitle: {
    en: 'Oxidation Run',
    es: 'Oxidación 3D',
    simple: { en: 'Energy Charge', es: 'Recarga' },
    process: { en: 'Oxidation Run', es: 'Oxidación' },
  },
  subtitle: {
    en: 'Mitochondrial Cristae · Pyruvate Import → Fuel Oxidation → O₂ Electron Chain → ATP Synthase',
    es: 'Crestas mitocondriales · Entrada de piruvato → Oxidación → Cadena con O₂ → ATP sintasa',
    simple: {
      en: 'Power Plant · Sugar In → Release Sparks → Oxygen & Dam → Spin Energy Wheel',
      es: 'Central de energía · Entra azúcar → Salen chispas → Oxígeno y presa → Rueda de energía',
    },
    process: {
      en: 'Mitochondria · Fuel Import → Fuel Oxidation → Oxygen Electron Relay → Rotary Energy Synthesis',
      es: 'Mitocondria · Entrada de combustible → Oxidación → Relevo al oxígeno → Síntesis rotatoria',
    },
  },
  completionSummary: {
    en: 'You imported pyruvate fuel into the mitochondrial matrix, oxidized it to load high-energy NADH carriers, channeled electrons onto O₂ to pump protons across the cristae, and spun F₀F₁ ATP Synthase to reach 100% mission energy!',
    es: 'Introdujiste piruvato en la matriz mitocondrial, lo oxidaste para cargar portadores NADH, canalizaste electrones hasta el O₂ para bombear protones y giraste la ATP sintasa F₀F₁ hasta alcanzar el 100 % de energía.',
    simple: {
      en: 'You brought sugar fuel into the power plant, shook loose energy sparks, handed them to oxygen to fill the energy dam, and spun the golden wheel to charge your cell to 100%!',
      es: 'Metiste el combustible de azúcar en la central, liberaste chispas de energía, las entregaste al oxígeno para llenar la presa y giraste la rueda dorada hasta cargar la célula al 100 %.',
    },
    process: {
      en: 'You guided pyruvate into the matrix, drove fuel oxidation to load electron carriers, passed electrons onto oxygen to build proton pressure, and spun the rotary turbine to charge 100% mission energy.',
      es: 'Llevaste piruvato a la matriz, impulsaste su oxidación para cargar electrones, entregaste electrones al oxígeno para acumular protones y giraste la turbina rotatoria hasta el 100 % de energía.',
    },
  },
  organelleIds: ['mitochondria'],
  biome: 'mitochondria_cristae',
  accentColor: '#f5b942',
  rawStages: OXIDATION_RUN_STAGES,
  createRawEntities: createOxidationRunEntities,
  createInitialCellular: () => ({ ...OXIDATION_RUN_INITIAL_CELLULAR }),
});

export function getMissionBlueprint(missionId: string): PlayableMissionBlueprint {
  if (missionId === TUTORIAL_MISSION_ID) {
    return TUTORIAL_MISSION_BLUEPRINT;
  }
  if (missionId === OXIDATION_RUN_MISSION_ID) {
    return OXIDATION_RUN_BLUEPRINT;
  }
  return PLAYABLE_MISSIONS[missionId] ?? PLAYABLE_MISSIONS['from-gene-to-signal'];
}

export function isPlayableMissionId(missionId: string): boolean {
  return (
    missionId === TUTORIAL_MISSION_ID ||
    missionId === OXIDATION_RUN_MISSION_ID ||
    missionId in PLAYABLE_MISSIONS
  );
}
