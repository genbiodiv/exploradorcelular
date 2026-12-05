import type {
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
  tool: MolecularToolId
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

  // Ambient homeostasis stations (stageIndex === -1)
  if (entity.stageIndex === -1) {
    if (entity.visualKind === 'atp_node') {
      if (tool !== 'catalyst') {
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
      if (tool !== 'degrader') {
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
        },
      };
    }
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

  // Check missing targeting signal BEFORE stage order if applicable (biological targeting rule!)
  if (
    entity.requiredSignal &&
    entity.requiredSignal !== 'none' &&
    !runtime.acquiredSignals.includes(entity.requiredSignal)
  ) {
    return {
      nextState: {
        ...runtime,
        totalAttempts: runtime.totalAttempts + 1,
      },
      feedback: {
        ok: false,
        entityId,
        message: SIGNAL_MISSING_MESSAGES[entity.requiredSignal],
      },
    };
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

  // Check cellular ATP availability
  if (runtime.cellular.atp < entity.atpCost) {
    return {
      nextState: {
        ...runtime,
        totalAttempts: runtime.totalAttempts + 1,
      },
      feedback: {
        ok: false,
        entityId,
        message: {
          en: `Insufficient ATP (${Math.round(runtime.cellular.atp)}/${entity.atpCost}). Energize a nearby Mitochondrial ATP Synthase with Catalyze [3] or wait for ATP recovery.`,
          es: `ATP insuficiente (${Math.round(runtime.cellular.atp)}/${entity.atpCost}). Energiza una ATP Sintasa Mitocondrial cercana con Catalizar [3] o espera la recuperación.`,
        },
      },
    };
  }

  // Check ER folding capacity if this stage adds folding burden
  if (entity.foldingLoadDelta > 0 && runtime.cellular.foldingCapacity < 18) {
    return {
      nextState: {
        ...runtime,
        totalAttempts: runtime.totalAttempts + 1,
      },
      feedback: {
        ok: false,
        entityId,
        message: {
          en: 'ER folding capacity is overwhelmed! Clear misfolded aggregates with Degrade/Recycle [6] to relieve ER stress.',
          es: '¡Capacidad de plegamiento del RE saturada! Elimina agregados mal plegados con Degradar/Reciclar [6].',
        },
      },
    };
  }

  // Check compatible molecular tool
  if (tool !== entity.requiredTool) {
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

  const proteinDelta = entity.stageIndex >= 4 && entity.stageIndex <= 10 ? 7 : 2;
  const signalingDelta = entity.stageIndex >= 10 ? 28 : entity.stageIndex >= 8 ? 4 : 0;
  const stressDelta = entity.stageIndex === 7 ? -8 : entity.stageIndex === 12 ? -10 : 0;

  const nextCellular = applyMolecularActionEffect(runtime.cellular, {
    atpCost: entity.atpCost,
    resourceCost: entity.resourceCost,
    foldingLoadDelta: entity.foldingLoadDelta,
    proteinDelta,
    signalingDelta,
    stressDelta,
    membraneDelta: entity.stageIndex === 9 ? 4 : 0,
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
      atpDelta: -entity.atpCost,
    },
  };
}
