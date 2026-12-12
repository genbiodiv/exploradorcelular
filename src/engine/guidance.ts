import type {
  CellularDynamicsState,
  Language,
  LocalizedText,
  MolecularToolId,
  MoleculeEntity,
  Vec3,
} from '../types/game';
import { MOLECULAR_TOOLS, t } from '../i18n/translations';

export type RelativeDirection = 'ahead' | 'ahead_left' | 'ahead_right' | 'left' | 'right' | 'behind';

export interface SpatialBearing {
  distance: number;
  direction: RelativeDirection;
  arrow: string;
  label: { en: string; es: string };
  inInteractRange: boolean;
}

export interface MissionStepGuidance {
  targetName: LocalizedText;
  requiredTool: MolecularToolId;
  requiredToolName: LocalizedText;
  requiredToolKey: string;
  requiredToolColor: string;
  toolEquipped: boolean;
  atpCost: number;
  hasEnoughAtp: boolean;
  bearing: SpatialBearing;
  isAimingAtTarget: boolean;
  primaryCallout: LocalizedText;
}

export interface ReticleCue {
  status: 'ready' | 'wrong_tool' | 'locked' | 'completed' | 'low_atp' | 'utility' | 'scanner';
  badge: LocalizedText;
  detail: LocalizedText;
  accentColor: string;
}

/**
 * Computes horizontal distance and player-relative direction to a 3D target.
 * Camera forward vector in Three.js YXZ is (-sin(yaw), 0, -cos(yaw)).
 */
export function computeRelativeBearing(
  playerPos: Vec3,
  playerYaw: number,
  targetPos: Vec3,
  interactRange = 17.5
): SpatialBearing {
  const dx = targetPos.x - playerPos.x;
  const dz = targetPos.z - playerPos.z;
  const distance = Math.hypot(dx, dz);

  // Camera forward & right vectors in XZ plane
  const fwdX = -Math.sin(playerYaw);
  const fwdZ = -Math.cos(playerYaw);
  const rightX = Math.cos(playerYaw);
  const rightZ = -Math.sin(playerYaw);

  const forwardDot = dx * fwdX + dz * fwdZ;
  const rightDot = dx * rightX + dz * rightZ;
  const angleRad = Math.atan2(rightDot, forwardDot); // 0 = straight ahead, +pi/2 = right, -pi/2 = left
  const absDeg = Math.abs((angleRad * 180) / Math.PI);

  let direction: RelativeDirection;
  let arrow: string;
  let label: { en: string; es: string };

  if (absDeg <= 28) {
    direction = 'ahead';
    arrow = '↑';
    label = { en: 'Straight ahead', es: 'De frente' };
  } else if (absDeg <= 70) {
    if (angleRad > 0) {
      direction = 'ahead_right';
      arrow = '↗';
      label = { en: 'Ahead right', es: 'Delante a la derecha' };
    } else {
      direction = 'ahead_left';
      arrow = '↖';
      label = { en: 'Ahead left', es: 'Delante a la izquierda' };
    }
  } else if (absDeg <= 130) {
    if (angleRad > 0) {
      direction = 'right';
      arrow = '→';
      label = { en: 'Turn right', es: 'Gira a la derecha' };
    } else {
      direction = 'left';
      arrow = '←';
      label = { en: 'Turn left', es: 'Gira a la izquierda' };
    }
  } else {
    direction = 'behind';
    arrow = '↓';
    label = { en: 'Behind you', es: 'Detrás de ti' };
  }

  return {
    distance,
    direction,
    arrow,
    label,
    inInteractRange: distance <= interactRange,
  };
}

/**
 * Computes actionable, step-by-step advancement guidance for the active mission stage.
 */
export function computeMissionStepGuidance(
  targetEntity: MoleculeEntity,
  playerPos: Vec3,
  playerYaw: number,
  selectedTool: MolecularToolId,
  cellular: CellularDynamicsState,
  aimedEntityId: string | null
): MissionStepGuidance {
  const toolMeta =
    MOLECULAR_TOOLS.find((m) => m.id === targetEntity.requiredTool) ?? MOLECULAR_TOOLS[1];
  const bearing = computeRelativeBearing(playerPos, playerYaw, targetEntity.position, 17.5);
  const toolEquipped = selectedTool === targetEntity.requiredTool;
  const hasEnoughAtp = cellular.atp >= targetEntity.atpCost;
  const isAimingAtTarget = aimedEntityId === targetEntity.id;

  const tNameSimpleEn = t(targetEntity.name, 'en', 'simple');
  const tNameSimpleEs = t(targetEntity.name, 'es', 'simple');
  const tNameProcessEn = t(targetEntity.name, 'en', 'process');
  const tNameProcessEs = t(targetEntity.name, 'es', 'process');

  const toolSimpleEn = t(toolMeta.name, 'en', 'simple');
  const toolSimpleEs = t(toolMeta.name, 'es', 'simple');
  const toolProcessEn = t(toolMeta.name, 'en', 'process');
  const toolProcessEs = t(toolMeta.name, 'es', 'process');

  let primaryCallout: LocalizedText;

  if (!hasEnoughAtp) {
    const cur = Math.round(cellular.atp);
    const need = targetEntity.atpCost;
    primaryCallout = {
      en: `Low ATP (${cur}/${need}). Recharge at a golden ATP Synthase with Catalyze [3].`,
      es: `ATP bajo (${cur}/${need}). Recarga en una ATP sintasa dorada con Catalizar [3].`,
      simple: {
        en: `Low fuel (${cur}/${need}). Recharge at a golden fuel station with Switch / Activate [3].`,
        es: `Combustible bajo (${cur}/${need}). Recarga en una estación dorada con Activar / cambiar [3].`,
      },
      process: {
        en: `Low cellular energy (${cur}/${need}). Recharge at an energy station with Run Reaction [3].`,
        es: `Energía celular baja (${cur}/${need}). Recarga en una estación energética con Ejecutar paso [3].`,
      },
    };
  } else if (!bearing.inInteractRange) {
    const dist = Math.round(bearing.distance);
    primaryCallout = {
      en: `Move ${bearing.label.en.toLowerCase()} (${dist}m) toward the golden beacon, or press [R] to face it.`,
      es: `Avanza (${bearing.label.es.toLowerCase()}, ${dist} m) hacia el faro dorado, o pulsa [R] para orientarte.`,
    };
  } else if (!toolEquipped) {
    primaryCallout = {
      en: `Press [${toolMeta.keyHint}] to equip ${toolMeta.name.en}, then aim & press [E] or Click.`,
      es: `Pulsa [${toolMeta.keyHint}] para elegir ${toolMeta.name.es}, luego apunta y pulsa [E] o haz clic.`,
      simple: {
        en: `Press [${toolMeta.keyHint}] to pick ${toolSimpleEn}, then aim & press [E] or Click.`,
        es: `Pulsa [${toolMeta.keyHint}] para elegir ${toolSimpleEs}, luego apunta y pulsa [E] o haz clic.`,
      },
      process: {
        en: `Press [${toolMeta.keyHint}] to equip ${toolProcessEn}, then aim & press [E] or Click.`,
        es: `Pulsa [${toolMeta.keyHint}] para elegir ${toolProcessEs}, luego apunta y pulsa [E] o haz clic.`,
      },
    };
  } else if (!isAimingAtTarget) {
    primaryCallout = {
      en: `Aim the center crosshair at ${targetEntity.name.en} (${bearing.arrow} ${bearing.label.en}) and press [E] or Click.`,
      es: `Apunta la mira central hacia ${targetEntity.name.es} (${bearing.arrow} ${bearing.label.es}) y pulsa [E] o haz clic.`,
      simple: {
        en: `Aim the center crosshair at ${tNameSimpleEn} (${bearing.arrow} ${bearing.label.en}) and press [E] or Click.`,
        es: `Apunta la mira central hacia ${tNameSimpleEs} (${bearing.arrow} ${bearing.label.es}) y pulsa [E] o haz clic.`,
      },
      process: {
        en: `Aim the center crosshair at ${tNameProcessEn} (${bearing.arrow} ${bearing.label.en}) and press [E] or Click.`,
        es: `Apunta la mira central hacia ${tNameProcessEs} (${bearing.arrow} ${bearing.label.es}) y pulsa [E] o haz clic.`,
      },
    };
  } else {
    primaryCallout = {
      en: `Target locked with ${toolMeta.name.en} — press [E] or Click now to advance!`,
      es: `Objetivo fijado con ${toolMeta.name.es}: ¡pulsa [E] o haz clic ahora para avanzar!`,
      simple: {
        en: `Target locked with ${toolSimpleEn} — press [E] or Click now to advance!`,
        es: `Objetivo fijado con ${toolSimpleEs}: ¡pulsa [E] o haz clic ahora para avanzar!`,
      },
      process: {
        en: `Target locked with ${toolProcessEn} — press [E] or Click now to advance!`,
        es: `Objetivo fijado con ${toolProcessEs}: ¡pulsa [E] o haz clic ahora para avanzar!`,
      },
    };
  }

  return {
    targetName: targetEntity.name,
    requiredTool: targetEntity.requiredTool,
    requiredToolName: toolMeta.name,
    requiredToolKey: toolMeta.keyHint,
    requiredToolColor: toolMeta.color,
    toolEquipped,
    atpCost: targetEntity.atpCost,
    hasEnoughAtp,
    bearing,
    isAimingAtTarget,
    primaryCallout,
  };
}

/**
 * Evaluates a targeted molecule in the Molecular Labyrinth to show smart, instant reticle instructions.
 */
export function evaluateReticleCue(
  entity: MoleculeEntity,
  selectedTool: MolecularToolId,
  currentStageIndex: number,
  cellular: CellularDynamicsState,
  activeTargetName?: LocalizedText,
  omniToolActive = false
): ReticleCue {
  const reqTool =
    MOLECULAR_TOOLS.find((m) => m.id === entity.requiredTool) ?? MOLECULAR_TOOLS[1];
  const toolMatches = selectedTool === entity.requiredTool || (omniToolActive && selectedTool !== 'scanner');

  if (selectedTool === 'scanner') {
    return {
      status: 'scanner',
      badge: { en: 'Scanner Equipped', es: 'Escáner equipado' },
      detail: {
        en: `[E / Click] Inspect biological data · Needs ${reqTool.name.en} [${reqTool.keyHint}] to act`,
        es: `[E / Clic] Ver ficha · Necesita ${reqTool.name.es} [${reqTool.keyHint}] para actuar`,
      },
      accentColor: '#5cd6c8',
    };
  }

  // Contextual Side-Quest Challenge Pods (stageIndex === -3) & Outer Supply Circle (stageIndex === -2)
  if (entity.stageIndex === -3 || entity.stageIndex === -2) {
    if (entity.completed && entity.stageIndex === -3) {
      return {
        status: 'completed',
        badge: { en: 'Side Quest Completed', es: 'Misión secundaria completada' },
        detail: {
          en: 'Reward & power-up collected. Continue along the main pathway!',
          es: 'Recompensa y mejora recogidas. ¡Continúa por el recorrido principal!',
        },
        accentColor: '#34d399',
      };
    }
    if (toolMatches) {
      return {
        status: 'utility',
        badge: {
          en:
            entity.stageIndex === -3
              ? omniToolActive
                ? 'Side Quest Ready · Omni-Tool Power-Up'
                : 'Side Quest Ready · Grants Power-Up'
              : 'Supply Station Ready · +Power-Up',
          es:
            entity.stageIndex === -3
              ? omniToolActive
                ? 'Secundaria lista · Herramienta universal'
                : 'Secundaria lista · Otorga mejora'
              : 'Estación lista · +Mejora',
        },
        detail: {
          en: `[E / Click] Activate with ${omniToolActive ? 'any work tool' : reqTool.name.en} · [RMB] Scan`,
          es: `[E / Clic] Activar con ${omniToolActive ? 'cualquier herramienta' : reqTool.name.es} · [Clic der.] Ver detalles`,
        },
        accentColor: '#fbbf24',
      };
    }
    return {
      status: 'wrong_tool',
      badge: {
        en: `Side Quest · Switch to ${reqTool.name.en} [${reqTool.keyHint}]`,
        es: `Secundaria · Cambia a ${reqTool.name.es} [${reqTool.keyHint}]`,
      },
      detail: {
        en: `Press [${reqTool.keyHint}] then [E] or Click to refill reserves & unlock a Power-Up!`,
        es: `Pulsa [${reqTool.keyHint}] y luego [E] o clic para recargar reservas y activar una mejora.`,
      },
      accentColor: '#fbbf24',
    };
  }

  // Ambient utility stations (ATP Synthase & Misfolded Protein)
  if (entity.stageIndex === -1) {
    if (entity.completed) {
      return {
        status: 'completed',
        badge: { en: 'Cleared', es: 'Despejado' },
        detail: {
          en: 'Misfolded aggregate already recycled into amino acids.',
          es: 'Agregado mal plegado ya reciclado en aminoácidos.',
        },
        accentColor: '#34d399',
      };
    }
    if (toolMatches) {
      return {
        status: 'utility',
        badge: {
          en: entity.visualKind === 'atp_node' ? 'Ready · +28 ATP' : 'Ready · Clear ER Stress',
          es: entity.visualKind === 'atp_node' ? 'Listo · +28 ATP' : 'Listo · Aliviar estrés del RE',
        },
        detail: {
          en: `[E / Click] Execute with ${reqTool.name.en} · [RMB] Scan`,
          es: `[E / Clic] Usar ${reqTool.name.es} · [Clic der.] Ver detalles`,
        },
        accentColor: '#34d399',
      };
    }
    return {
      status: 'wrong_tool',
      badge: {
        en: `Switch to ${reqTool.name.en} [${reqTool.keyHint}]`,
        es: `Cambia a ${reqTool.name.es} [${reqTool.keyHint}]`,
      },
      detail: {
        en:
          entity.visualKind === 'atp_node'
            ? `Press [${reqTool.keyHint}] to spin ATP Synthase (+28 ATP)`
            : `Press [${reqTool.keyHint}] to degrade misfolded protein`,
        es:
          entity.visualKind === 'atp_node'
            ? `Pulsa [${reqTool.keyHint}] para activar la ATP sintasa (+28 ATP)`
            : `Pulsa [${reqTool.keyHint}] para degradar la proteína mal plegada`,
      },
      accentColor: '#fbbf24',
    };
  }

  const activeSimpleEn = activeTargetName ? t(activeTargetName, 'en', 'simple') : null;
  const activeSimpleEs = activeTargetName ? t(activeTargetName, 'es', 'simple') : null;
  const activeProcessEn = activeTargetName ? t(activeTargetName, 'en', 'process') : null;
  const activeProcessEs = activeTargetName ? t(activeTargetName, 'es', 'process') : null;

  if (entity.completed) {
    return {
      status: 'completed',
      badge: { en: 'Stage Completed', es: 'Etapa completada' },
      detail: {
        en: activeTargetName
          ? `Next: Follow the golden beacon to ${activeTargetName.en}`
          : 'Follow the golden beacon to the next pathway stage.',
        es: activeTargetName
          ? `Siguiente paso: sigue el faro dorado hacia ${activeTargetName.es}`
          : 'Sigue el faro dorado hasta la siguiente etapa.',
        simple: {
          en: activeSimpleEn
            ? `Next: Follow the golden beacon to ${activeSimpleEn}`
            : 'Follow the golden beacon to the next step.',
          es: activeSimpleEs
            ? `Siguiente paso: sigue el faro dorado hacia ${activeSimpleEs}`
            : 'Sigue el faro dorado hasta el siguiente paso.',
        },
        process: {
          en: activeProcessEn
            ? `Next step: Follow the golden beacon to ${activeProcessEn}`
            : 'Follow the golden beacon to the next process step.',
          es: activeProcessEs
            ? `Siguiente paso: sigue el faro dorado hacia ${activeProcessEs}`
            : 'Sigue el faro dorado hasta el siguiente paso del proceso.',
        },
      },
      accentColor: '#34d399',
    };
  }

  if (entity.stageIndex > currentStageIndex) {
    return {
      status: 'locked',
      badge: {
        en: `Locked · Complete Stage ${currentStageIndex + 1} First`,
        es: `Bloqueado · Completa primero la etapa ${currentStageIndex + 1}`,
      },
      detail: {
        en: activeTargetName
          ? `Upstream step required: ${activeTargetName.en} (press [R] to face it)`
          : 'Complete the earlier biological step in the pathway first.',
        es: activeTargetName
          ? `Paso previo necesario: ${activeTargetName.es} (pulsa [R] para verlo)`
          : 'Completa primero el paso anterior del proceso.',
        simple: {
          en: activeSimpleEn
            ? `First complete: ${activeSimpleEn} (press [R] to face it)`
            : 'Complete the earlier step first.',
          es: activeSimpleEs
            ? `Primero completa: ${activeSimpleEs} (pulsa [R] para verlo)`
            : 'Completa primero el paso anterior.',
        },
        process: {
          en: activeProcessEn
            ? `Earlier process step required: ${activeProcessEn} (press [R] to face it)`
            : 'Complete the earlier step in the biological flow first.',
          es: activeProcessEs
            ? `Paso previo del proceso: ${activeProcessEs} (pulsa [R] para verlo)`
            : 'Completa primero el paso anterior del proceso.',
        },
      },
      accentColor: '#f87171',
    };
  }

  if (cellular.atp < entity.atpCost) {
    return {
      status: 'low_atp',
      badge: {
        en: `Needs ${entity.atpCost} ATP (Have ${Math.round(cellular.atp)})`,
        es: `Necesita ${entity.atpCost} ATP (tienes ${Math.round(cellular.atp)})`,
      },
      detail: {
        en: 'Use Catalyze [3] on a golden ATP Synthase station to recharge.',
        es: 'Usa Catalizar [3] en una estación dorada de ATP sintasa para recargar.',
      },
      accentColor: '#f87171',
    };
  }

  if (!toolMatches) {
    return {
      status: 'wrong_tool',
      badge: {
        en: `Requires ${reqTool.name.en} [${reqTool.keyHint}]`,
        es: `Requiere ${reqTool.name.es} [${reqTool.keyHint}]`,
      },
      detail: {
        en: `Press [${reqTool.keyHint}] to switch tools, then [E] or Click · [RMB] Scan`,
        es: `Pulsa [${reqTool.keyHint}] para cambiar de herramienta y luego [E] o clic · [Clic der.] Ver detalles`,
      },
      accentColor: '#fbbf24',
    };
  }

  return {
    status: 'ready',
    badge: {
      en: omniToolActive
        ? `Ready · Universal Omni-Tool (${entity.atpCost} ATP)`
        : `Ready · ${reqTool.name.en} (${entity.atpCost} ATP)`,
      es: omniToolActive
        ? `Listo · Herramienta universal (${entity.atpCost} ATP)`
        : `Listo · ${reqTool.name.es} (${entity.atpCost} ATP)`,
    },
    detail: {
      en: '[E / Click] Execute Molecular Action · [RMB] Deep Scan',
      es: '[E / Clic] Ejecutar acción molecular · [Clic der.] Ver detalles',
      simple: {
        en: '[E / Click] Do this step · [RMB] Look closer',
        es: '[E / Clic] Hacer este paso · [Clic der.] Ver de cerca',
      },
      process: {
        en: '[E / Click] Run process step · [RMB] Inspect process',
        es: '[E / Clic] Ejecutar paso del proceso · [Clic der.] Inspeccionar',
      },
    },
    accentColor: '#34d399',
  };
}

export function formatDistanceLabel(distance: number, lang: Language): string {
  const rounded = Math.max(1, Math.round(distance));
  return lang === 'es' ? `${rounded} m` : `${rounded}m`;
}
