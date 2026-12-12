import type { LocalizedText } from '../types/game';

export type OxidationStepId =
  | 'oxidize_fuel'
  | 'transfer_electrons'
  | 'pump_protons'
  | 'spin_turbine';

export interface OxidationStepDef {
  id: OxidationStepId;
  order: number;
  accentColor: string;
  buttonLabel: LocalizedText;
  shortTitle: LocalizedText;
  explanation: LocalizedText;
  reactionTag: LocalizedText;
}

export interface OxidationMinigameState {
  /** Current step index within the 4-step oxidation cycle (0..3) */
  stepIndex: number;
  /** Completed full oxidation cycles (target = totalCycles) */
  cyclesCompleted: number;
  totalCycles: number;
  /** Normalized metrics (0..100) for the live mitochondrial chamber diagram */
  fuelOxidized: number;
  electronCarriers: number;
  oxygenConsumed: number;
  protonGradient: number;
  energyChargePct: number;
  /** Counts mistakes to give friendly coaching feedback without blocking completion */
  mistakes: number;
  lastFeedback: LocalizedText;
  lastActionWasCorrect: boolean;
  isComplete: boolean;
}

export const OXIDATION_STEPS: OxidationStepDef[] = [
  {
    id: 'oxidize_fuel',
    order: 0,
    accentColor: '#fbbf24',
    buttonLabel: {
      en: '1. Oxidize Fuel (Strip Electrons)',
      es: '1. Oxidar combustible (liberar electrones)',
      simple: {
        en: '1. Break Down Sugar Fuel',
        es: '1. Descomponer el azúcar',
      },
      process: {
        en: '1. Oxidize Cellular Fuel',
        es: '1. Oxidar el combustible celular',
      },
    },
    shortTitle: {
      en: 'Matrix Oxidation (Pyruvate & TCA)',
      es: 'Oxidación en la matriz (piruvato y Krebs)',
      simple: {
        en: 'Opening the Fuel Packets',
        es: 'Abrir los paquetes de combustible',
      },
      process: {
        en: 'Fuel Oxidation Stage',
        es: 'Fase de oxidación del combustible',
      },
    },
    explanation: {
      en: 'Oxidation strips high-energy electrons from pyruvate inside the mitochondrial matrix, loading NADH and FADH₂ carriers while releasing CO₂.',
      es: 'La oxidación arranca electrones de alta energía del piruvato en la matriz mitocondrial, cargando NADH y FADH₂ mientras libera CO₂.',
      simple: {
        en: 'First, the power plant breaks sugar fuel apart to pull out tiny sparks of energy and load them onto delivery shuttles.',
        es: 'Primero, la central energética rompe el combustible de azúcar para sacar chispas de energía y cargarlas en pequeñas lanzaderas.',
      },
      process: {
        en: 'Mitochondrial enzymes oxidize broken-down sugar molecules, extracting high-energy electrons onto carrier shuttles.',
        es: 'Las enzimas mitocondriales oxidan los restos de azúcar y transfieren electrones energéticos a moléculas transportadoras.',
      },
    },
    reactionTag: {
      en: 'Pyruvate → NADH + FADH₂ + CO₂',
      es: 'Piruvato → NADH + FADH₂ + CO₂',
      simple: { en: 'Fuel → Loaded Sparks', es: 'Azúcar → Chispas cargadas' },
      process: { en: 'Fuel oxidation → Electron carriers', es: 'Oxidación → Transportadores' },
    },
  },
  {
    id: 'transfer_electrons',
    order: 1,
    accentColor: '#38bdf8',
    buttonLabel: {
      en: '2. Run Electron Chain + O₂',
      es: '2. Impulsar cadena de electrones + O₂',
      simple: {
        en: '2. Pass Sparks to Oxygen',
        es: '2. Pasar chispas hacia el oxígeno',
      },
      process: {
        en: '2. Transfer Electrons to Oxygen',
        es: '2. Transferir electrones al oxígeno',
      },
    },
    shortTitle: {
      en: 'Respiratory Chain & Oxygen Reduction',
      es: 'Cadena respiratoria y reducción del oxígeno',
      simple: {
        en: 'The Spark Relay Line',
        es: 'La línea de relevo de chispas',
      },
      process: {
        en: 'Electron Transport & Oxygen Pull',
        es: 'Transporte de electrones y oxígeno',
      },
    },
    explanation: {
      en: 'Complexes I, III, and IV pass electrons from NADH down to O₂ (forming H₂O), releasing energy at each redox step along the inner cristae.',
      es: 'Los complejos I, III y IV pasan electrones desde el NADH hasta el O₂ (formando H₂O), liberando energía en cada salto redox por las crestas internas.',
      simple: {
        en: 'The shuttles pass their sparks down a relay line until oxygen catches them at the end, turning safely into water.',
        es: 'Las lanzaderas pasan sus chispas por una fila de relevo hasta que el oxígeno las recibe al final y forma agua.',
      },
      process: {
        en: 'Electrons flow through inner-membrane stations toward oxygen, releasing controlled energy at every step.',
        es: 'Los electrones fluyen por estaciones de la membrana interna hacia el oxígeno, liberando energía controlada en cada paso.',
      },
    },
    reactionTag: {
      en: 'e⁻ + O₂ → H₂O (Complexes I–IV)',
      es: 'e⁻ + O₂ → H₂O (Complejos I–IV)',
      simple: { en: 'Sparks + Oxygen → Water', es: 'Chispas + Oxígeno → Agua' },
      process: { en: 'Electron chain + Oxygen → Water', es: 'Cadena + Oxígeno → Agua' },
    },
  },
  {
    id: 'pump_protons',
    order: 2,
    accentColor: '#c084fc',
    buttonLabel: {
      en: '3. Build Proton Gradient (H⁺)',
      es: '3. Cargar gradiente de protones (H⁺)',
      simple: {
        en: '3. Fill the Pressure Dam',
        es: '3. Llenar la represa de presión',
      },
      process: {
        en: '3. Build Membrane Charge Gradient',
        es: '3. Crear el gradiente de presión',
      },
    },
    shortTitle: {
      en: 'Proton-Motive Force Across Cristae',
      es: 'Fuerza protón-motriz en las crestas',
      simple: {
        en: 'Storing Pressure Behind the Wall',
        es: 'Acumular presión tras la compuerta',
      },
      process: {
        en: 'Electrochemical Gradient Buildup',
        es: 'Acumulación del gradiente eléctrico',
      },
    },
    explanation: {
      en: 'Redox energy pumps H⁺ protons across the inner mitochondrial membrane, charging an electrochemical gradient like water stored behind a dam.',
      es: 'La energía redox bombea protones H⁺ al espacio intermembrana, cargando un gradiente electroquímico como agua acumulada tras una presa.',
      simple: {
        en: 'Each spark jump pushes positive beads to one side of the inner wall, building up pressure just like water behind a dam.',
        es: 'Cada salto de energía empuja partículas hacia un lado de la pared interna, acumulando presión como el agua en una represa.',
      },
      process: {
        en: 'Energy from electron transfer pumps charged particles across the inner membrane, storing pressure across the barrier.',
        es: 'La energía del transporte de electrones bombea cargas a través de la membrana interna, almacenando presión.',
      },
    },
    reactionTag: {
      en: 'H⁺ Matrix → Intermembrane Space',
      es: 'H⁺ Matriz → Espacio intermembrana',
      simple: { en: 'Pressure Dam Charged', es: 'Represa de presión cargada' },
      process: { en: 'Gradient stored across inner wall', es: 'Gradiente listo en la pared interna' },
    },
  },
  {
    id: 'spin_turbine',
    order: 3,
    accentColor: '#34d399',
    buttonLabel: {
      en: '4. Spin ATP Synthase Turbine',
      es: '4. Girar turbina ATP sintasa',
      simple: {
        en: '4. Spin the Energy Wheel',
        es: '4. Hacer girar la rueda de energía',
      },
      process: {
        en: '4. Harvest Cellular Energy Packets',
        es: '4. Cosechar paquetes de energía',
      },
    },
    shortTitle: {
      en: 'Oxidative Phosphorylation (F₀F₁)',
      es: 'Fosforilación oxidativa (F₀F₁)',
      simple: {
        en: 'Packing Ready-to-Use Energy',
        es: 'Empacar energía lista para usar',
      },
      process: {
        en: 'Turbine-Driven Energy Synthesis',
        es: 'Síntesis de energía en la turbina',
      },
    },
    explanation: {
      en: 'Protons rush back through the rotary F₀F₁ ATP synthase turbine, stamping ADP + Pi into fresh ATP molecules ready to power your next mission.',
      es: 'Los protones regresan a través de la turbina rotatoria F₀F₁ ATP sintasa, convirtiendo ADP + Pi en moléculas frescas de ATP para tu siguiente misión.',
      simple: {
        en: 'The stored pressure rushes back through a spinning wheel that snaps together fresh rechargeable batteries to power your next mission!',
        es: 'La presión acumulada vuelve por una rueda giratoria que ensambla baterías recargadas listas para tu próxima misión.',
      },
      process: {
        en: 'The stored gradient flows back through a rotary membrane turbine, assembling usable energy packets for the upcoming cellular pathway.',
        es: 'El gradiente acumulado regresa por una turbina rotatoria de membrana y ensambla paquetes de energía útiles para la siguiente ruta.',
      },
    },
    reactionTag: {
      en: 'ADP + Pi → ATP (+50% Mission Charge)',
      es: 'ADP + Pi → ATP (+50 % carga de misión)',
      simple: { en: 'Fresh Batteries Ready (+50%)', es: 'Baterías listas (+50 %)' },
      process: { en: 'Energy Packets Synthesized (+50%)', es: 'Energía sintetizada (+50 %)' },
    },
  },
];

export const OXIDATION_MODAL_COPY = {
  eyebrow: {
    en: 'Energy-Aware Mode · Mitochondrial Oxidation',
    es: 'Modo consciente de energía · Oxidación mitocondrial',
    simple: {
      en: 'Energy-Aware Mode · Power Plant Prep',
      es: 'Modo consciente de energía · Preparación energética',
    },
    process: {
      en: 'Energy-Aware Mode · Cellular Oxidation',
      es: 'Modo consciente de energía · Oxidación celular',
    },
  } satisfies LocalizedText,
  title: {
    en: 'Charge the Cell by Cellular Oxidation',
    es: 'Recarga la célula mediante oxidación celular',
    simple: {
      en: 'Recharge the Cell Before Your Mission',
      es: 'Recarga la célula antes de tu misión',
    },
    process: {
      en: 'Run Mitochondrial Oxidation to Power Your Mission',
      es: 'Activa la oxidación mitocondrial para impulsar tu misión',
    },
  } satisfies LocalizedText,
  intro: {
    en: 'Every cellular pathway consumes ATP. Complete two oxidation cycles in the Mitochondria—stripping electrons from fuel, passing them to O₂, building the H⁺ gradient, and spinning F₀F₁ synthase—to charge enough energy for your next mission.',
    es: 'Cada ruta celular consume ATP. Completa dos ciclos de oxidación en la mitocondria —extraer electrones del combustible, pasarlos al O₂, cargar el gradiente H⁺ y girar la sintasa F₀F₁— para reunir energía suficiente.',
    simple: {
      en: 'Nothing inside a living cell happens for free! Complete two quick power cycles here: break fuel, pass sparks to oxygen, build pressure, and spin the energy wheel to recharge before starting.',
      es: '¡Nada dentro de una célula viva ocurre sin combustible! Completa dos ciclos rápidos aquí: descompón azúcar, pasa las chispas al oxígeno, junta presión y gira la rueda de energía.',
    },
    process: {
      en: 'Cellular work depends on continuous oxidation. Complete two full cycles—fuel oxidation, electron relay to oxygen, gradient charging, and rotary energy harvest—to unlock full mission power.',
      es: 'El trabajo celular depende de la oxidación continua. Completa dos ciclos —oxidación del combustible, relevo hacia el oxígeno, carga del gradiente y cosecha rotatoria— para reunir toda la energía.',
    },
  } satisfies LocalizedText,
};

export function createOxidationMinigameState(totalCycles = 2): OxidationMinigameState {
  return {
    stepIndex: 0,
    cyclesCompleted: 0,
    totalCycles,
    fuelOxidized: 0,
    electronCarriers: 0,
    oxygenConsumed: 0,
    protonGradient: 0,
    energyChargePct: 0,
    mistakes: 0,
    lastFeedback: {
      en: 'Start by oxidizing fuel inside the mitochondrial matrix to strip high-energy electrons.',
      es: 'Empieza oxidando el combustible en la matriz mitocondrial para liberar electrones de alta energía.',
      simple: {
        en: 'Start with Step 1: break down the sugar fuel to release energy sparks.',
        es: 'Empieza con el paso 1: descompón el azúcar para liberar chispas de energía.',
      },
      process: {
        en: 'Begin with Step 1: oxidize cellular fuel to load the electron carriers.',
        es: 'Empieza con el paso 1: oxida el combustible celular para cargar los transportadores.',
      },
    },
    lastActionWasCorrect: true,
    isComplete: false,
  };
}

/**
 * Pure state transition when the player activates one of the 4 oxidation chamber stations.
 */
export function advanceOxidationMinigame(
  state: OxidationMinigameState,
  chosenStepId: OxidationStepId
): OxidationMinigameState {
  if (state.isComplete) return state;

  const expected = OXIDATION_STEPS[state.stepIndex];
  if (!expected || chosenStepId !== expected.id) {
    return {
      ...state,
      mistakes: state.mistakes + 1,
      lastActionWasCorrect: false,
      lastFeedback: {
        en: `Follow the oxidation sequence! Next needed step: ${expected.buttonLabel.en}.`,
        es: `¡Sigue el orden de la oxidación! El siguiente paso necesario es: ${expected.buttonLabel.es}.`,
        simple: {
          en: `Not quite yet — try "${expected.buttonLabel.simple?.en ?? expected.buttonLabel.en}" first so the energy flows in order.`,
          es: `Todavía no — activa primero «${expected.buttonLabel.simple?.es ?? expected.buttonLabel.es}» para que la energía fluya en orden.`,
        },
        process: {
          en: `Keep the pathway in order: complete "${expected.buttonLabel.process?.en ?? expected.buttonLabel.en}" next.`,
          es: `Sigue el flujo del proceso: completa primero «${expected.buttonLabel.process?.es ?? expected.buttonLabel.es}».`,
        },
      },
    };
  }

  let fuelOxidized = state.fuelOxidized;
  let electronCarriers = state.electronCarriers;
  let oxygenConsumed = state.oxygenConsumed;
  let protonGradient = state.protonGradient;
  let cyclesCompleted = state.cyclesCompleted;
  let energyChargePct = state.energyChargePct;
  let nextStepIndex = state.stepIndex + 1;

  if (chosenStepId === 'oxidize_fuel') {
    fuelOxidized = Math.min(100, fuelOxidized + 50);
    electronCarriers = 100;
  } else if (chosenStepId === 'transfer_electrons') {
    electronCarriers = 35;
    oxygenConsumed = Math.min(100, oxygenConsumed + 50);
    protonGradient = Math.min(100, protonGradient + 45);
  } else if (chosenStepId === 'pump_protons') {
    electronCarriers = 10;
    protonGradient = 100;
  } else if (chosenStepId === 'spin_turbine') {
    protonGradient = 20;
    cyclesCompleted += 1;
    energyChargePct = Math.min(100, Math.round((cyclesCompleted / state.totalCycles) * 100));
    nextStepIndex = 0;
  }

  const isComplete = cyclesCompleted >= state.totalCycles;
  const feedback: LocalizedText = isComplete
    ? {
        en: 'Oxidation complete! Mitochondrial ATP reserves are 100% charged for your next cellular mission.',
        es: '¡Oxidación completada! Las reservas mitocondriales de ATP están al 100 % para tu próxima misión celular.',
        simple: {
          en: 'Fully charged! The power plant packed all the batteries your next mission needs.',
          es: '¡Carga completa! La central energética llenó todas las baterías para tu próxima misión.',
        },
        process: {
          en: '100% cellular energy charged! Your mitochondria are ready to power the next mission.',
          es: '¡Energía celular al 100 %! Tus mitocondrias están listas para impulsar la siguiente misión.',
        },
      }
    : expected.explanation;

  return {
    ...state,
    stepIndex: isComplete ? OXIDATION_STEPS.length - 1 : nextStepIndex,
    cyclesCompleted,
    fuelOxidized,
    electronCarriers,
    oxygenConsumed,
    protonGradient,
    energyChargePct,
    lastFeedback: feedback,
    lastActionWasCorrect: true,
    isComplete,
  };
}
