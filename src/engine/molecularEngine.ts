import type {
  ActivePowerUps,
  CellularDynamicsState,
  InteractionFeedback,
  MolecularToolId,
  MoleculeEntity,
  TargetingSignal,
} from '../types/game';
import {
  applyAtpSynthaseBoost,
  applyMolecularActionEffect,
  applyProteasomeClearance,
} from './cellularSimulation';
import { isOmniToolActive } from './powerUps';

export interface MissionRuntimeState {
  missionId: string;
  currentStageIndex: number;
  totalStages: number;
  entities: MoleculeEntity[];
  acquiredSignals: TargetingSignal[];
  cellular: CellularDynamicsState;
  completed: boolean;
  totalAttempts: number;
  validAttempts: number;
}

export interface InteractionEvaluation {
  nextState: MissionRuntimeState;
  feedback: InteractionFeedback;
}

const SIGNAL_MISSING_MESSAGES: Record<TargetingSignal, { en: string; es: string }> = {
  none: { en: '', es: '' },
  NLS: {
    en: 'This molecule lacks a Nuclear Localization Signal (NLS) required for nuclear import.',
    es: 'Esta molécula carece de señal de localización nuclear (NLS) para entrar al núcleo.',
  },
  NES_mRNA_Cap_PolyA: {
    en: 'Nuclear Pore blocked export! Pre-mRNA must first be spliced, 5′-capped, and polyadenylated to gain export competence.',
    es: '¡El Poro Nuclear bloqueó la salida! El pre-ARNm debe ser empalmado y recibir caperuza 5′ y cola poli-A primero.',
  },
  ER_Signal_Peptide: {
    en: 'Cannot target the Rough ER without an emerging hydrophobic ER Signal Peptide bound by SRP.',
    es: 'No puede dirigirse al RE rugoso sin un péptido señal hidrofóbico del RE unido a SRP.',
  },
  COPII_Export: {
    en: 'ER quality control holds this receptor back—it must fold natively with ER chaperones to expose its COPII export signal.',
    es: 'El control de calidad del RE retiene el receptor: debe plegarse con chaperonas para exponer su señal COPII.',
  },
  Plasma_Membrane_Sorting: {
    en: 'Receptor lacks its mature Golgi glycosylation and Plasma Membrane sorting tag for exocytic delivery.',
    es: 'El receptor carece de glicosilación madura del Golgi y etiqueta de clasificación hacia la membrana plasmática.',
  },
  Nuclear_Translocation: {
    en: 'Target promoter cannot activate yet—the MAPK kinase cascade must phosphorylate ERK to trigger nuclear translocation.',
    es: 'El promotor diana no puede activarse aún: la cascada MAPK debe fosforilar ERK para su translocación nuclear.',
  },
  // Energy Crisis signals
  Matrix_Pyruvate: {
    en: 'The TCA Cycle Hub is starved of carbon fuel! Import pyruvate across the Mitochondrial Pyruvate Carrier first.',
    es: '¡El ciclo de Krebs no tiene combustible de carbono! Importa piruvato primero por el transportador mitocondrial MPC.',
  },
  NADH_Electrons: {
    en: 'Complex I has no electron donors yet—run the TCA cycle to generate high-energy NADH inside the matrix.',
    es: 'El Complejo I aún no tiene donadores de electrones: activa el ciclo de Krebs para generar NADH en la matriz.',
  },
  Ubiquinol_QH2: {
    en: 'Complex III awaits reduced ubiquinol (QH₂). Oxidize NADH at Complex I first to load the membrane CoQ pool.',
    es: 'El Complejo III espera ubiquinol reducido (QH₂). Oxida NADH en el Complejo I primero para cargar la reserva CoQ.',
  },
  Reduced_CytC: {
    en: 'Complex IV cannot reduce O₂ without electrons delivered by reduced Cytochrome c from Complex III.',
    es: 'El Complejo IV no puede reducir O₂ sin electrones entregados por el Citocromo c reducido desde el Complejo III.',
  },
  Proton_Motive_Force: {
    en: 'ATP Synthase rotor is stalled—complete electron transport through Complex IV to establish the proton-motive force (Δp).',
    es: 'El rotor de la ATP Sintasa está detenido: completa la cadena de electrones en el Complejo IV para crear la fuerza protón-motriz (Δp).',
  },
  Matrix_ATP_Pool: {
    en: 'No fresh matrix ATP is ready for export—spin F₀F₁ ATP Synthase first to synthesize ATP from ADP + Pi.',
    es: 'No hay ATP fresco en la matriz para exportar: haz girar la ATP Sintasa F₀F₁ primero para sintetizar ATP.',
  },
  // Take Out the Garbage signals
  ERAD_Marked: {
    en: 'E3 Ubiquitin Ligase cannot tag this protein until ER chaperones triage and retrotranslocate it as an ERAD substrate.',
    es: 'La E3 Ubiquitina Ligasa no puede marcar esta proteína hasta que las chaperonas del RE la clasifiquen como sustrato ERAD.',
  },
  K48_PolyUbiquitin: {
    en: 'The 26S Proteasome rejects untagged proteins! Attach a K48-linked poly-ubiquitin chain with the E3 Ligase first.',
    es: '¡El Proteasoma 26S rechaza proteínas sin etiqueta! Une primero una cadena de poli-ubiquitina K48 con la E3 Ligasa.',
  },
  Mitophagy_Tagged: {
    en: 'Phagophore membranes only engulf organelles flagged by PINK1/Parkin mitophagy beacons—tag the damaged mitochondrion first.',
    es: 'El fagóforo solo envuelve orgánulos marcados por PINK1/Parkin: etiqueta primero la mitocondria dañada.',
  },
  Autophagosome_Sealed: {
    en: 'Lysosome fusion requires a completely sealed double-membrane autophagosome carrying LC3-II markers.',
    es: 'La fusión lisosomal requiere un autofagosoma de doble membrana sellado con marcadores LC3-II.',
  },
  Lysosome_Acidified: {
    en: 'Acid hydrolases are inactive at neutral pH! Pump protons with the lysosomal V-ATPase to acidify the lumen to pH 4.5 first.',
    es: '¡Las hidrolasas ácidas están inactivas a pH neutro! Bombea protones con la V-ATPasa para acidificar el lisosoma a pH 4.5.',
  },
  // The Silent Gene
  Heterochromatin_Cleared: {
    en: 'Histone acetyltransferases are blocked by repressive H3K9me3 methyl marks! Demethylate heterochromatin first.',
    es: '¡Las acetiltransferasas están bloqueadas por marcas represivas H3K9me3! Desmetila la heterocromatina primero.',
  },
  Euchromatin_Open: {
    en: 'DNA remains wrapped too tightly around histones for enhancer looping—acetylate histone tails first.',
    es: 'El ADN sigue demasiado enrollado en histonas para formar el bucle potenciador: acetila las colas de histonas primero.',
  },
  Enhancer_Looped: {
    en: 'General transcription factors need the distal enhancer-Mediator bridge before docking at the promoter.',
    es: 'Los factores generales necesitan el puente potenciador-Mediador antes de acoplarse al promotor.',
  },
  PIC_Assembled: {
    en: 'TFIIH cannot phosphorylate RNA Pol II until the Pre-Initiation Complex (TFIID/TFII) docks at the promoter.',
    es: 'TFIIH no puede fosforilar la ARN Pol II hasta que el Complejo de Preiniciación se acople al promotor.',
  },
  PolII_Released: {
    en: 'RNA Pol II is still paused at the promoter! Phosphorylate its CTD tail with TFIIH to trigger productive elongation.',
    es: '¡La ARN Pol II sigue pausada en el promotor! Fosforila su cola CTD con TFIIH para iniciar la elongación.',
  },
  // The Unfinished Message
  Cap5_Protected: {
    en: 'Uncapped pre-mRNA is vulnerable to nuclear exonucleases! Add the 5′ m7G protective cap before spliceosome assembly.',
    es: '¡El pre-ARNm sin caperuza es vulnerable a exonucleasas! Añade la caperuza 5′ m7G antes de ensamblar el espliceosoma.',
  },
  Spliceosome_Docked: {
    en: 'Cannot excise introns yet—U1/U2 snRNPs must recognize and mark the 5′ and 3′ splice junctions first.',
    es: 'Aún no pueden cortarse los intrones: los snRNP U1/U2 deben reconocer primero las uniones de empalme 5′ y 3′.',
  },
  Exons_Spliced: {
    en: 'Polyadenylation waits for intron removal and proper exon ligation at the spliceosome.',
    es: 'La poliadenilación espera la eliminación de intrones y la ligadura correcta de exones en el espliceosoma.',
  },
  PolyA_Stabilized: {
    en: 'Export receptors reject unstable transcripts lacking a 3′ poly-A tail—polyadenylate the spliced mRNA first.',
    es: 'Los receptores de exportación rechazan transcritos sin cola poli-A 3′: poliadenila el ARNm primero.',
  },
  Export_Competent_mRNP: {
    en: 'Nuclear Pore FG-nucleoporins block naked mRNA! Load NXF1/NXT1 export receptors onto the mature mRNP first.',
    es: '¡Las nucleoporinas FG bloquean el ARNm desnudo! Carga los receptores de exportación NXF1/NXT1 primero.',
  },
  // Build the Machine
  Charged_tRNA_Pool: {
    en: 'Initiation requires aminoacylated tRNAs! Charge initiator Met-tRNA via aminoacyl-tRNA synthetase first.',
    es: '¡La iniciación requiere ARNt cargados! Carga el Met-ARNt iniciador mediante la aminoacil-ARNt sintetasa primero.',
  },
  Start_Codon_Scanned: {
    en: 'The 60S large subunit cannot join until the 43S pre-initiation complex locates the AUG start codon.',
    es: 'La subunidad mayor 60S no puede unirse hasta que el complejo 43S localice el codón de inicio AUG.',
  },
  Ribosome_80S_Active: {
    en: 'Peptide bond formation requires an intact 80S ribosome with P-site Met-tRNA aligned at the peptidyl transferase center.',
    es: 'La formación del enlace peptídico requiere un ribosoma 80S completo alineado en el centro peptidil transferasa.',
  },
  Polypeptide_Elongating: {
    en: 'Ribosomal translocation cannot step forward until a peptide bond transfers the nascent chain onto the A-site tRNA.',
    es: 'La translocación ribosómica no puede avanzar hasta catalizar el enlace peptídico hacia el ARNt del sitio A.',
  },
  Stop_Codon_Reached: {
    en: 'Release factors and cytosolic chaperones cannot terminate synthesis until elongation translocates to the stop codon.',
    es: 'Los factores de liberación y chaperonas no pueden terminar la síntesis hasta llegar al codón de terminación.',
  },
  // Should We Divide?
  Damage_Detected: {
    en: 'Checkpoint kinases remain silent until ATM/ATR sensors bind the double-strand DNA break.',
    es: 'Las quinasas de control siguen inactivas hasta que los sensores ATM/ATR detecten la rotura de doble cadena.',
  },
  p53_Stabilized: {
    en: 'Cannot arrest the cell cycle yet—Chk2 must phosphorylate and stabilize p53 against rapid degradation.',
    es: 'Aún no puede detenerse el ciclo celular: Chk2 debe fosforilar y estabilizar p53 primero.',
  },
  Cell_Cycle_Arrested: {
    en: 'DNA repair cannot finish safely while S-phase replication runs! Induce p21 CDK inhibitor to pause the cell cycle first.',
    es: '¡La reparación del ADN no puede completarse mientras corre la fase S! Induce p21 para pausar el ciclo primero.',
  },
  DNA_Repaired: {
    en: 'Never clear p53 while double-strand breaks remain! Complete NHEJ double-strand break repair and ligation first.',
    es: '¡Nunca elimines p53 mientras persistan roturas en el ADN! Completa primero la reparación y ligadura NHEJ.',
  },
  Checkpoint_Cleared: {
    en: 'Mitosis remains locked by stabilized p53—turn over excess p53 via MDM2 ubiquitination before entering division.',
    es: 'La mitosis sigue bloqueada por p53: degrada el exceso de p53 vía MDM2 antes de dividir la célula.',
  },
  // The Protein That Got Lost
  Mutant_Tag_Cleared: {
    en: 'The corrupted hydrophobic patch is still trapping this enzyme in the cytosol! Excise the mutant misrouting tag first.',
    es: '¡El parche mutado aún atrapa la enzima en el citosol! Elimina primero la etiqueta defectuosa.',
  },
  NLS_Restored: {
    en: 'The Nuclear Pore rejects this enzyme because it lacks a functional basic NLS bound by Importin-α/β.',
    es: 'El Poro Nuclear rechaza esta enzima porque carece de una señal NLS básica unida a Importina-α/β.',
  },
  Nuclear_Cargo_Delivered: {
    en: 'Finish routing the nuclear enzyme through the NPC before correcting the mitochondrial precursor peptide.',
    es: 'Termina de entregar la enzima nuclear por el NPC antes de corregir el precursor mitocondrial.',
  },
  MTS_Targeted: {
    en: 'Matrix mtHsp70 cannot fold this enzyme until its N-terminal Mitochondrial Targeting Sequence (MTS) docks at TOM/TIM.',
    es: 'La chaperona mtHsp70 no puede plegar esta enzima hasta que su secuencia MTS se acople al complejo TOM/TIM.',
  },
  Mito_Cargo_Folded: {
    en: 'Stabilize the imported mitochondrial enzyme before retrieving the ER-resident KDEL chaperone.',
    es: 'Estabiliza la enzima mitocondrial importada antes de recuperar la chaperona residente del RE (KDEL).',
  },
  // Folding Under Pressure
  UPR_Triggered: {
    en: 'XBP1 splicing stays off until ER stress sensor IRE1 releases BiP and senses unfolded lumen load.',
    es: 'El empalme de XBP1 permanece apagado hasta que el sensor IRE1 detecte el estrés del lumen del RE.',
  },
  Chaperones_Upregulated: {
    en: 'Attenuating translation works best once IRE1/XBP1 boosts ER folding gene expression—splice XBP1 first.',
    es: 'Empalma XBP1 primero mediante IRE1 para potenciar la síntesis de chaperonas del RE.',
  },
  Load_Attenuated: {
    en: 'New nascent chains are still flooding the ER! Phosphorylate eIF2α via PERK to pause global protein influx first.',
    es: '¡Siguen entrando cadenas nuevas al RE! Fosforila eIF2α mediante PERK para pausar la carga primero.',
  },
  Aggregates_Resolved: {
    en: 'Protein Disulfide Isomerase cannot lock native bridges while hydrophobic clumps persist—unravel aggregates with BiP first.',
    es: 'La disulfuro isomerasa no puede fijar puentes nativos mientras haya agregados: deshazlos con BiP primero.',
  },
  Native_Structure_Restored: {
    en: 'Finish restoring native disulfide folds before disposing of terminally damaged ERAD remnants.',
    es: 'Termina de restaurar el plegamiento nativo antes de eliminar los restos terminales por ERAD.',
  },
  // A Package for the Outside World
  COPII_Budded: {
    en: 'Golgi sorting cannot begin until ER exit cargo buds inside a COPII-coated vesicle.',
    es: 'La clasificación en el Golgi no inicia hasta que la carga brote del RE en una vesícula COPII.',
  },
  COPI_Retrieved: {
    en: 'Escaped ER-resident enzymes are clogging cis-Golgi cisternae! Return them via COPI retrograde transport first.',
    es: '¡Enzimas residentes del RE obstruyen el cis-Golgi! Devuélvelas mediante transporte retrógrado COPI primero.',
  },
  Golgi_Sorted: {
    en: 'Kinesin motors only haul cargo carrying mature trans-Golgi secretory sorting tags—process glycans first.',
    es: 'La quinesina solo transporta carga con etiquetas maduras del trans-Golgi: procesa primero los glicanos.',
  },
  Kinesin_Hauling: {
    en: 'The secretory vesicle has not reached the plasma membrane yet! Haul it along microtubules with Kinesin first.',
    es: '¡La vesícula secretora aún no llega a la membrana plasmática! Transpórtala por microtúbulos con Quinesina primero.',
  },
  SNARE_Docked: {
    en: 'Membrane fusion cannot occur without tight v-SNARE / t-SNARE zippering—dock the SNARE complex first.',
    es: 'La fusión de membranas requiere el cierre v-SNARE / t-SNARE: acopla primero el complejo SNARE.',
  },
  // The Message from Outside
  Gas_Activated: {
    en: 'Adenylyl Cyclase remains dormant until the ligand-bound GPCR activates Gαs-GTP.',
    es: 'La adenilil ciclasa sigue inactiva hasta que el GPCR unido al ligando active Gαs-GTP.',
  },
  cAMP_Surge: {
    en: 'Protein Kinase A regulatory subunits remain locked until Adenylyl Cyclase generates second-messenger cAMP.',
    es: 'Las subunidades reguladoras de PKA siguen bloqueadas hasta que la adenilil ciclasa produzca AMPc.',
  },
  PKA_Active: {
    en: 'Coordinate the GPCR-PKA priming arm before integrating the parallel RTK growth receptor branch.',
    es: 'Activa primero la vía GPCR-PKA antes de integrar la rama paralela del receptor RTK.',
  },
  RTK_CrossTalk: {
    en: 'MAPK/CREB integration requires both PKA priming and dimerized RTK Grb2/SOS recruitment first.',
    es: 'La integración MAPK/CREB requiere primero el reclutamiento de Grb2/SOS en el RTK dimerizado.',
  },
  Balanced_Signal: {
    en: 'Nuclear transcription factors (CREB, Elk-1) await nuclear import of active PKA catalytic subunits and phospho-ERK through the NPC.',
    es: 'Los factores nucleares (CREB, Elk-1) esperan la importación nuclear de PKA activa y fosfo-ERK a través del poro nuclear.',
  },
  // The Disappearing Receptor
  Arrestin_Tagged: {
    en: 'Clathrin adaptors (AP2) cannot capture the receptor until GRK phosphorylation recruits β-Arrestin.',
    es: 'Los adaptadores de clatrina (AP2) no capturan el receptor hasta que β-Arrestina se una tras su fosforilación.',
  },
  Clathrin_Pit_Formed: {
    en: 'Dynamin cannot pinch off a vesicle until the clathrin triskelion coat invaginates the membrane pit.',
    es: 'La dinamina no puede cortar la vesícula hasta que la cubierta de clatrina invagine la membrana.',
  },
  Vesicle_Scissioned: {
    en: 'The endocytic vesicle is still tethered to the plasma membrane! Scission its neck with Dynamin GTPase first.',
    es: '¡La vesícula endocítica sigue atada a la membrana! Corta su cuello con la GTPasa Dinamina primero.',
  },
  Endosome_Sorted: {
    en: 'Ligand dissociation and resensitization happen inside the mildly acidic Rab5 Early Endosome—deliver the vesicle there first.',
    es: 'La disociación del ligando y resensibilización ocurren en el Endosoma Temprano Rab5: entrega la vesícula primero.',
  },
  Receptor_Resensitized: {
    en: 'Never recycle a still-desensitized receptor! Dephosphorylate and strip β-Arrestin inside the sorting endosome first.',
    es: '¡No recicles un receptor aún desensibilizado! Desfosforílalo y libera β-Arrestina en el endosoma primero.',
  },
  // The Broken Membrane
  Ca2_Alarm_Sensed: {
    en: 'Smooth ER lipid replenishment requires detecting the emergency extracellular Ca²⁺ influx alarm at the lesion site first.',
    es: 'La reposición lipídica del RE liso requiere detectar primero la entrada de emergencia de Ca²⁺ en la lesión.',
  },
  Patch_Lipids_Ready: {
    en: 'Replenish emergency phospholipids and cholesterol in the Smooth ER before mobilizing patch vesicles to the wound.',
    es: 'Repone fosfolípidos y colesterol de emergencia en el RE liso antes de movilizar las vesículas de parche.',
  },
  Patch_Vesicles_Arrived: {
    en: 'Synaptotagmin VII / SNAREs have no vesicle patch at the breach yet—rush lysosomal/endosomal patch vesicles to the tear first.',
    es: 'Sinaptotagmina VII y los SNARE aún no tienen parche en la brecha: lleva primero las vesículas lisosomales/endosomales.',
  },
  Patch_Fused: {
    en: 'ESCRT-III can only shed the scarred pore rim after lipid patch vesicles fuse over the breach.',
    es: 'ESCRT-III solo puede recortar el borde dañado después de fusionar el parche lipídico sobre la brecha.',
  },
  Lesion_Excised: {
    en: 'Cortical actin remodeling waits for ESCRT-III to excise the damaged membrane rim first.',
    es: 'La remodelación de actina cortical espera a que ESCRT-III elimine primero el borde dañado de la membrana.',
  },
};

export function createMissionRuntime(
  missionId: string,
  entities: MoleculeEntity[],
  totalStages: number,
  initialCellular: CellularDynamicsState,
  startStageIndex = 0
): MissionRuntimeState {
  const cloned = entities.map((e) => ({ ...e }));
  const acquiredSignals: TargetingSignal[] = [];

  for (const e of cloned) {
    if (e.stageIndex >= 0 && e.stageIndex < startStageIndex) {
      e.completed = true;
      e.state = e.nextState;
      if (e.grantsSignal && !acquiredSignals.includes(e.grantsSignal)) {
        acquiredSignals.push(e.grantsSignal);
      }
    }
  }

  return {
    missionId,
    currentStageIndex: Math.min(startStageIndex, totalStages - 1),
    totalStages,
    entities: cloned,
    acquiredSignals,
    cellular: { ...initialCellular },
    completed: startStageIndex >= totalStages,
    totalAttempts: 0,
    validAttempts: 0,
  };
}

/**
 * Core reusable molecular interaction rule evaluator.
 * Enforces biological order, targeting signals, cellular energy/folding constraints, and compatible tool mechanisms.
 */
export function evaluateMolecularInteraction(
  runtime: MissionRuntimeState,
  entityId: string,
  tool: MolecularToolId,
  activePowerUps?: ActivePowerUps
): InteractionEvaluation {
  const entityIndex = runtime.entities.findIndex((e) => e.id === entityId);
  if (entityIndex === -1) {
    return {
      nextState: runtime,
      feedback: {
        ok: false,
        entityId,
        message: {
          en: 'No compatible molecular complex targeted.',
          es: 'No se seleccionó ningún complejo molecular compatible.',
        },
      },
    };
  }

  const entity = runtime.entities[entityIndex];
  const omniActive = isOmniToolActive(activePowerUps);
  const toolMatches = (required: MolecularToolId): boolean =>
    tool === required || (omniActive && tool !== 'scanner');

  // Scanner inspects without changing molecular state or costing ATP
  if (tool === 'scanner') {
    return {
      nextState: runtime,
      feedback: {
        ok: true,
        entityId,
        message: {
          en: `Scanned ${entity.name.en} (${entity.compartment.en}).`,
          es: `Escaneado: ${entity.name.es} (${entity.compartment.es}).`,
        },
        biologyReason: entity.functionDesc,
      },
    };
  }

  // Contextual Difficulty & Power-Up Side Quests (stageIndex === -3: misfolded proteins, component repair, sugar/ATP, protein synthesis)
  if (entity.stageIndex === -3) {
    if (entity.completed) {
      return {
        nextState: runtime,
        feedback: {
          ok: true,
          entityId,
          message: {
            en: `${entity.name.en} has already been completed. Continue along the pathway!`,
            es: `Ya completaste «${entity.name.es}». ¡Sigue adelante por el recorrido!`,
          },
        },
      };
    }

    if (!toolMatches(entity.requiredTool)) {
      return {
        nextState: {
          ...runtime,
          totalAttempts: runtime.totalAttempts + 1,
        },
        feedback: {
          ok: false,
          entityId,
          message: entity.wrongToolHint,
        },
      };
    }

    const nextEntities = runtime.entities.map((e, idx) =>
      idx === entityIndex ? { ...e, completed: true, state: e.nextState } : e
    );
    const nextCellular = applyMolecularActionEffect(runtime.cellular, {
      atpCost: 0,
      resourceCost: 0,
      foldingLoadDelta: entity.foldingLoadDelta ?? 0,
      atpReward: entity.atpReward ?? 0,
      resourceReward: entity.resourceReward ?? 0,
      stressDelta: entity.stressDelta ?? 0,
      membraneDelta: entity.membraneDelta ?? 0,
      proteinDelta: entity.proteinDelta ?? 0,
    });

    return {
      nextState: {
        ...runtime,
        entities: nextEntities,
        cellular: nextCellular,
        totalAttempts: runtime.totalAttempts + 1,
        validAttempts: runtime.validAttempts + 1,
      },
      feedback: {
        ok: true,
        entityId,
        message: entity.successMessage,
        atpDelta: entity.atpReward ?? 0,
        grantedPowerUp: entity.powerUpReward,
      },
    };
  }

  // Ambient homeostasis stations (stageIndex === -1)
  if (entity.stageIndex === -1) {
    if (entity.visualKind === 'atp_node') {
      if (!toolMatches('catalyst')) {
        return {
          nextState: runtime,
          feedback: {
            ok: false,
            entityId,
            message: entity.wrongToolHint,
          },
        };
      }
      const nextCellular = applyAtpSynthaseBoost(runtime.cellular);
      return {
        nextState: {
          ...runtime,
          cellular: nextCellular,
          totalAttempts: runtime.totalAttempts + 1,
          validAttempts: runtime.validAttempts + 1,
        },
        feedback: {
          ok: true,
          entityId,
          message: entity.successMessage,
          atpDelta: 34,
          grantedPowerUp: 'speed_boost',
        },
      };
    }

    if (entity.visualKind === 'misfolded_protein') {
      if (entity.completed) {
        return {
          nextState: runtime,
          feedback: {
            ok: true,
            entityId,
            message: {
              en: 'This ER quality-control site is already clear of misfolded aggregates.',
              es: 'Este sitio de control de calidad del RE ya está libre de agregados mal plegados.',
            },
          },
        };
      }
      if (!toolMatches('degrader')) {
        return {
          nextState: runtime,
          feedback: {
            ok: false,
            entityId,
            message: entity.wrongToolHint,
          },
        };
      }
      const nextEntities = runtime.entities.map((e, idx) =>
        idx === entityIndex ? { ...e, completed: true, state: 'active' as const } : e
      );
      const nextCellular = applyProteasomeClearance(runtime.cellular);
      return {
        nextState: {
          ...runtime,
          entities: nextEntities,
          cellular: nextCellular,
          totalAttempts: runtime.totalAttempts + 1,
          validAttempts: runtime.validAttempts + 1,
        },
        feedback: {
          ok: true,
          entityId,
          message: entity.successMessage,
          atpDelta: -4,
          grantedPowerUp: 'omni_tool',
        },
      };
    }
  }

  // Outer Supply Circle Stations (stageIndex === -2) — playable in any order whenever reserves dip,
  // and automatically reset with a Full-Circle Homeostasis Bonus upon completing all 4 stations!
  if (entity.stageIndex === -2) {
    if (!toolMatches(entity.requiredTool)) {
      return {
        nextState: {
          ...runtime,
          totalAttempts: runtime.totalAttempts + 1,
        },
        feedback: {
          ok: false,
          entityId,
          message: entity.wrongToolHint,
        },
      };
    }

    // If this station was already harvested in the current lap:
    // Allow emergency half-refill if its reserve is critically low so the player can never softlock,
    // otherwise invite them to continue along the Outer Supply Circle to refresh the entire loop.
    if (entity.completed) {
      const factor = entity.limitingFactor ?? 'atp';
      const isCriticallyLow =
        (factor === 'atp' && runtime.cellular.atp < 30) ||
        (factor === 'materials' && runtime.cellular.resources < 30) ||
        (factor === 'folding' && runtime.cellular.foldingCapacity < 30) ||
        (factor === 'membrane' && runtime.cellular.membraneIntegrity < 30) ||
        (factor === 'redox_stress' && runtime.cellular.cellularStress > 68);

      if (isCriticallyLow) {
        const emergencyCellular = applyMolecularActionEffect(runtime.cellular, {
          atpCost: 0,
          resourceCost: 0,
          foldingLoadDelta: Math.round((entity.foldingLoadDelta ?? 0) * 0.55),
          atpReward: Math.round((entity.atpReward ?? 0) * 0.55),
          resourceReward: Math.round((entity.resourceReward ?? 0) * 0.55),
          stressDelta: Math.round((entity.stressDelta ?? 0) * 0.55),
          membraneDelta: Math.round((entity.membraneDelta ?? 0) * 0.55),
        });
        return {
          nextState: {
            ...runtime,
            cellular: emergencyCellular,
            totalAttempts: runtime.totalAttempts + 1,
            validAttempts: runtime.validAttempts + 1,
          },
          feedback: {
            ok: true,
            entityId,
            message: {
              en: `Emergency reserve pulse from ${entity.name.en}! Complete the remaining Outer Supply Circle stations to reset the loop for full capacity.`,
              es: `¡Recarga de emergencia en ${entity.name.es}! Completa las demás estaciones del circuito exterior para reiniciar el recorrido al 100 %.`,
            },
            atpDelta: Math.round((entity.atpReward ?? 0) * 0.55),
          },
        };
      }

      const nextRingStation = runtime.entities.find(
        (e) => e.stageIndex === -2 && !e.completed
      );
      return {
        nextState: runtime,
        feedback: {
          ok: true,
          entityId,
          message: {
            en: nextRingStation
              ? `${entity.name.en} already pulsed this lap. Follow the Outer Supply Circle to "${nextRingStation.name.en}" to complete the loop bonus, or return to the main pathway!`
              : `${entity.name.en} is active. Return to the main pathway!`,
            es: nextRingStation
              ? `${entity.name.es} ya recargó en esta vuelta. Sigue por el circuito exterior hasta «${nextRingStation.name.es}» para conseguir la bonificación de vuelta completa, o regresa al recorrido principal.`
              : `${entity.name.es} ya está activo. ¡Vuelve al recorrido principal!`,
          },
        },
      };
    }

    let nextEntities = runtime.entities.map((e, idx) =>
      idx === entityIndex ? { ...e, completed: true, state: e.nextState } : e
    );

    const ringStations = nextEntities.filter((e) => e.stageIndex === -2);
    const completedFullCircle =
      ringStations.length > 0 && ringStations.every((e) => e.completed);

    let nextCellular = applyMolecularActionEffect(runtime.cellular, {
      atpCost: 0,
      resourceCost: 0,
      foldingLoadDelta: entity.foldingLoadDelta ?? 0,
      atpReward: entity.atpReward ?? 0,
      resourceReward: entity.resourceReward ?? 0,
      stressDelta: entity.stressDelta ?? 0,
      membraneDelta: entity.membraneDelta ?? 0,
    });

    let feedbackMessage = entity.successMessage;

    if (completedFullCircle) {
      // Full 360° Outer Supply Circle Lap Bonus + automatically refresh the circle for future laps!
      nextCellular = applyMolecularActionEffect(nextCellular, {
        atpCost: 0,
        resourceCost: 0,
        foldingLoadDelta: -12,
        atpReward: 12,
        resourceReward: 14,
        stressDelta: -12,
        membraneDelta: 12,
      });
      nextEntities = nextEntities.map((e) =>
        e.stageIndex === -2 ? { ...e, completed: false, state: 'inactive' as const } : e
      );
      feedbackMessage = {
        en: `${entity.successMessage.en} Full Outer Supply Circle complete (+12 ATP, +14 Materials, +12 Folding & Membrane, -12 Stress) — the ring has refreshed for another lap anytime!`,
        es: `${entity.successMessage.es} ¡Vuelta completa al circuito exterior! (+12 ATP, +14 materiales, +12 plegado y membrana, -12 estrés). El circuito queda listo para otra vuelta cuando lo necesites.`,
      };
    }

    return {
      nextState: {
        ...runtime,
        entities: nextEntities,
        cellular: nextCellular,
        totalAttempts: runtime.totalAttempts + 1,
        validAttempts: runtime.validAttempts + 1,
      },
      feedback: {
        ok: true,
        entityId,
        message: feedbackMessage,
        atpDelta: (entity.atpReward ?? 0) + (completedFullCircle ? 12 : 0),
        grantedPowerUp: entity.powerUpReward,
      },
    };
  }

  // Already completed mission stage entity
  if (entity.completed) {
    return {
      nextState: runtime,
      feedback: {
        ok: true,
        entityId,
        message: {
          en: `${entity.name.en} is already active in this pathway. Follow the glowing molecular guide to the next stage.`,
          es: `${entity.name.es} ya está activo en esta vía. Sigue la guía molecular luminosa hacia la siguiente etapa.`,
        },
      },
    };
  }

  // Check missing targeting signal(s) BEFORE stage order if applicable (biological targeting rule!)
  const signalsToVerify: TargetingSignal[] = [];
  if (entity.requiredSignal && entity.requiredSignal !== 'none') {
    signalsToVerify.push(entity.requiredSignal);
  }
  if (entity.requiredSignals && entity.requiredSignals.length > 0) {
    for (const sig of entity.requiredSignals) {
      if (sig !== 'none' && !signalsToVerify.includes(sig)) {
        signalsToVerify.push(sig);
      }
    }
  }

  for (const sig of signalsToVerify) {
    if (!runtime.acquiredSignals.includes(sig)) {
      return {
        nextState: {
          ...runtime,
          totalAttempts: runtime.totalAttempts + 1,
        },
        feedback: {
          ok: false,
          entityId,
          message: SIGNAL_MISSING_MESSAGES[sig],
        },
      };
    }
  }

  // Check biological pathway prerequisite stage
  if (entity.stageIndex > runtime.currentStageIndex) {
    const activeStageEntity = runtime.entities.find(
      (e) => e.stageIndex === runtime.currentStageIndex
    );
    return {
      nextState: {
        ...runtime,
        totalAttempts: runtime.totalAttempts + 1,
      },
      feedback: {
        ok: false,
        entityId,
        message: {
          en: activeStageEntity
            ? `Biological prerequisite missing: complete "${activeStageEntity.name.en}" before this compartment can act.`
            : 'An earlier molecular step must be completed first.',
          es: activeStageEntity
            ? `Falta un requisito biológico previo: completa "${activeStageEntity.name.es}" antes de operar aquí.`
            : 'Debes completar primero una etapa molecular anterior.',
        },
      },
    };
  }

  // Every main pathway step depletes authentic limiting reserves (energy, substrates, folding, membrane).
  const isRescueReliefStep =
    (entity.atpReward ?? 0) > 0 ||
    (entity.stressDelta ?? 0) < 0 ||
    (entity.membraneDelta ?? 0) > 0;
  const effectiveResourceCost =
    entity.resourceCost > 0 ? entity.resourceCost : isRescueReliefStep ? 2 : 5;
  const effectiveFoldingLoad =
    entity.foldingLoadDelta !== 0
      ? entity.foldingLoadDelta
      : isRescueReliefStep
        ? 0
        : entity.requiredTool === 'binder' || entity.requiredTool === 'chaperone'
          ? 4
          : 2;
  const effectiveMembraneCost =
    entity.membraneCost ??
    ((entity.membraneDelta ?? 0) > 0
      ? 0
      : entity.requiredTool === 'transporter'
        ? 6
        : isRescueReliefStep
          ? 0
          : 3);

  // Check cellular ATP availability (zero-cost steps always allowed so ATP recovery missions never deadlock)
  if (entity.atpCost > 0 && runtime.cellular.atp < entity.atpCost) {
    return {
      nextState: {
        ...runtime,
        totalAttempts: runtime.totalAttempts + 1,
      },
      feedback: {
        ok: false,
        entityId,
        message: {
          en: `Insufficient ATP (${Math.round(runtime.cellular.atp)}/${entity.atpCost}). Swim out to the Outer Supply Circle's Energy station or energize an ATP Synthase with Catalyze [3].`,
          es: `ATP insuficiente (${Math.round(runtime.cellular.atp)}/${entity.atpCost}). Nada hacia la estación de energía del circuito exterior o activa una ATP sintasa con Catalizar [3].`,
        },
      },
    };
  }

  // Check molecular building-block materials availability
  if (effectiveResourceCost > 0 && runtime.cellular.resources < effectiveResourceCost) {
    return {
      nextState: {
        ...runtime,
        totalAttempts: runtime.totalAttempts + 1,
      },
      feedback: {
        ok: false,
        entityId,
        message: {
          en: `Not enough raw molecular materials (${Math.round(runtime.cellular.resources)}/${effectiveResourceCost}). Swim onto the Outer Supply Circle to replenish building blocks (amino acids, nucleotides, sugars, or donors)!`,
          es: `Faltan materiales básicos (${Math.round(runtime.cellular.resources)}/${effectiveResourceCost}). ¡Nada hacia el circuito exterior para reponer suministros (aminoácidos, nucleótidos, azúcares o cofactores)!`,
        },
      },
    };
  }

  // Check ER folding capacity if this stage adds folding burden
  if (effectiveFoldingLoad > 0 && runtime.cellular.foldingCapacity < 18) {
    return {
      nextState: {
        ...runtime,
        totalAttempts: runtime.totalAttempts + 1,
      },
      feedback: {
        ok: false,
        entityId,
        message: {
          en: 'Folding capacity is depleted! Swim to the Outer Supply Circle’s Chaperone/Folding station or clear misfolded aggregates with Degrade/Recycle [6].',
          es: '¡Capacidad de plegamiento agotada! Nada a la estación de chaperonas del circuito exterior o limpia los agregados con Degradar / Reciclar [6].',
        },
      },
    };
  }

  // Check membrane lipid reserve if this stage consumes membrane bilayer
  if (effectiveMembraneCost > 0 && runtime.cellular.membraneIntegrity < 18) {
    return {
      nextState: {
        ...runtime,
        totalAttempts: runtime.totalAttempts + 1,
      },
      feedback: {
        ok: false,
        entityId,
        message: {
          en: 'Membrane lipid reserves are critically low! Swim onto the Outer Supply Circle to replenish phospholipids, Ca²⁺, or lipid rafts.',
          es: '¡Las reservas de lípidos de membrana están muy bajas! Nada hacia el circuito exterior para reponer fosfolípidos, Ca²⁺ o balsas lipídicas.',
        },
      },
    };
  }

  // Check compatible molecular tool (Universal Omni-Tool allows any work tool!)
  if (!toolMatches(entity.requiredTool)) {
    return {
      nextState: {
        ...runtime,
        totalAttempts: runtime.totalAttempts + 1,
        cellular: {
          ...runtime.cellular,
          cellularStress: Math.min(100, runtime.cellular.cellularStress + 3),
        },
      },
      feedback: {
        ok: false,
        entityId,
        message: entity.wrongToolHint,
      },
    };
  }

  // Valid biological interaction!
  const nextEntities = runtime.entities.map((e, idx) =>
    idx === entityIndex ? { ...e, completed: true, state: e.nextState } : e
  );

  const nextSignals = [...runtime.acquiredSignals];
  if (entity.grantsSignal && !nextSignals.includes(entity.grantsSignal)) {
    nextSignals.push(entity.grantsSignal);
  }

  // Unresolved misfolded-protein challenge pods add realistic mild stress overhead on non-tutorial missions
  const unresolvedMisfolded =
    runtime.missionId !== 'tutorial-first-steps'
      ? runtime.entities.filter(
          (e) =>
            e.stageIndex === -3 &&
            !e.completed &&
            e.challengeCategory === 'misfolded_protein'
        ).length
      : 0;
  const challengeStressPenalty = unresolvedMisfolded > 0 ? Math.min(4, unresolvedMisfolded * 2) : 0;

  const isGeneToSignal = runtime.missionId === 'from-gene-to-signal';
  const proteinDelta =
    entity.proteinDelta ??
    (isGeneToSignal ? (entity.stageIndex >= 4 && entity.stageIndex <= 10 ? 7 : 2) : 0);
  const signalingDelta =
    entity.signalingDelta ??
    (isGeneToSignal ? (entity.stageIndex >= 10 ? 28 : entity.stageIndex >= 8 ? 4 : 0) : 0);
  const stressDelta =
    (entity.stressDelta ??
      (isGeneToSignal
        ? entity.stageIndex === 7
          ? -8
          : entity.stageIndex === 12
            ? -10
            : 2
        : isRescueReliefStep
          ? 0
          : 2)) + challengeStressPenalty;
  const membraneDelta =
    entity.membraneDelta !== undefined
      ? entity.membraneDelta
      : isGeneToSignal && entity.stageIndex === 9
        ? 4
        : -effectiveMembraneCost;
  const atpReward = entity.atpReward ?? 0;
  const resourceReward = entity.resourceReward ?? 0;

  const nextCellular = applyMolecularActionEffect(runtime.cellular, {
    atpCost: entity.atpCost,
    resourceCost: effectiveResourceCost,
    foldingLoadDelta: effectiveFoldingLoad,
    atpReward,
    resourceReward,
    proteinDelta,
    signalingDelta,
    stressDelta,
    membraneDelta,
  });

  const nextStageIndex = Math.min(runtime.totalStages, runtime.currentStageIndex + 1);
  const missionCompleted = nextStageIndex >= runtime.totalStages;

  return {
    nextState: {
      ...runtime,
      entities: nextEntities,
      acquiredSignals: nextSignals,
      cellular: nextCellular,
      currentStageIndex: missionCompleted ? runtime.totalStages - 1 : nextStageIndex,
      completed: missionCompleted,
      totalAttempts: runtime.totalAttempts + 1,
      validAttempts: runtime.validAttempts + 1,
    },
    feedback: {
      ok: true,
      entityId,
      message: entity.successMessage,
      stageAdvanced: true,
      missionCompleted,
      atpDelta: atpReward - entity.atpCost,
    },
  };
}
