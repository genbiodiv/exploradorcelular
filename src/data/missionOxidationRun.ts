import type {
  CellularDynamicsState,
  MissionStageDef,
  MoleculeEntity,
} from '../types/game';
import type { MissionWelcomeBriefing } from './missionWelcomes';
import type { MissionRewardBundle } from './rewardsTrove';
import type { MissionSideQuestMeta } from './missionSideQuests';

/**
 * Playable 3D Mitochondrial Oxidation Run used by Energy-Aware mode before each mission.
 * Uses the exact same 3D first-person swimming, molecular tools [1-6], side quests, power-ups,
 * guide thread, and 3D cascade mechanics as every main campaign mission—while remaining cleanly
 * isolated from the 13-mission Cell Division counter.
 */
export const OXIDATION_RUN_MISSION_ID = 'mitochondrial-oxidation-run';

export const OXIDATION_RUN_INITIAL_CELLULAR: CellularDynamicsState = {
  atp: 26,
  resources: 84,
  proteinAbundance: 64,
  foldingCapacity: 84,
  membraneIntegrity: 88,
  signalingActivity: 38,
  cellularStress: 24,
};

export const OXIDATION_RUN_STAGES: MissionStageDef[] = [
  {
    index: 0,
    title: {
      en: 'Step 1: Import Sugar Fuel into the Matrix',
      es: 'Paso 1: Introducir combustible en la matriz',
      simple: {
        en: 'Step 1: Bring Sugar Fuel Inside the Power Plant',
        es: 'Paso 1: Meter el combustible de azúcar en la central',
      },
      process: {
        en: 'Step 1: Pyruvate Import Across the Mitochondrial Membrane',
        es: 'Paso 1: Entrada del piruvato a la matriz mitocondrial',
      },
    },
    objective: {
      en: 'Swim to the Mitochondrial Pyruvate Carrier, equip Transport / Dock [5], and ferry pyruvate into the matrix to start oxidation.',
      es: 'Acércate al transportador de piruvato, equipa Transportar / Acoplar [5] y lleva el piruvato hacia la matriz para iniciar la oxidación.',
      simple: {
        en: 'Walk up to the Fuel Gate ahead, equip Move / Deliver [5], and bring the broken-down sugar pieces inside.',
        es: 'Acércate a la compuerta de combustible de enfrente, equipa Mover / entregar [5] y mete las piezas de azúcar dentro.',
      },
      process: {
        en: 'Move to the fuel import gate, equip Transport / Dock [5], and import pyruvate from sugar breakdown into the mitochondrial matrix.',
        es: 'Ve a la compuerta de entrada, equipa Transportar / Acoplar [5] e introduce el piruvato hacia la matriz mitocondrial.',
      },
    },
    compartment: {
      en: 'Mitochondrial Entry Gate',
      es: 'Compuerta mitocondrial',
      simple: { en: 'Power Plant Entry', es: 'Entrada de la central' },
      process: { en: 'Inner Membrane Fuel Gate', es: 'Compuerta de la membrana interna' },
    },
    hint: {
      en: 'Equip Transport / Dock [5], aim at the glowing Fuel Gate, and press [E] or Click.',
      es: 'Equipa Transportar / Acoplar [5], apunta a la compuerta luminosa y pulsa [E] o haz clic.',
      simple: {
        en: 'Select Move / Deliver [5], look at the glowing Fuel Gate, and press [E] or Click!',
        es: 'Selecciona Mover / entregar [5], mira la compuerta luminosa y pulsa [E] o haz clic.',
      },
      process: {
        en: 'Use Transport / Dock [5] on the fuel gate to move pyruvate into the oxidation chamber.',
        es: 'Usa Transportar / Acoplar [5] en la compuerta para llevar el piruvato a la cámara de oxidación.',
      },
    },
    biologyNote: {
      en: 'Cellular oxidation begins when pyruvate from cytosolic glycolysis crosses into the mitochondrial matrix via MPC1/MPC2.',
      es: 'La oxidación celular comienza cuando el piruvato de la glucólisis cruza hacia la matriz mitocondrial mediante MPC1/MPC2.',
      simple: {
        en: 'Before the power plant can charge energy batteries, sugar fuel has to cross through its entry gate.',
        es: 'Antes de cargar las baterías de energía, el combustible de azúcar debe entrar por la compuerta de la central.',
      },
      process: {
        en: 'Transporting pyruvate into the mitochondrial interior feeds the oxidation reactions that release chemical energy.',
        es: 'Transportar piruvato hacia el interior mitocondrial alimenta las reacciones de oxidación que liberan energía química.',
      },
    },
    targetEntityId: 'ox-fuel-import',
    checkpointPosition: { x: 0, y: 2.4, z: 8 },
    checkpointYaw: 0,
    isCheckpoint: true,
  },
  {
    index: 1,
    title: {
      en: 'Step 2: Oxidize Fuel & Strip High-Energy Electrons',
      es: 'Paso 2: Oxidar el combustible y liberar electrones',
      simple: {
        en: 'Step 2: Release Energy Sparks from the Fuel',
        es: 'Paso 2: Liberar chispas de energía del combustible',
      },
      process: {
        en: 'Step 2: Fuel Oxidation & Electron Carrier Loading',
        es: 'Paso 2: Oxidación del combustible y carga de portadores',
      },
    },
    objective: {
      en: 'Advance to the Oxidation Reactor (PDH / TCA hub), equip Catalyze / Modify [3], and oxidize acetyl fuel to charge NADH electron carriers.',
      es: 'Avanza al reactor de oxidación (PDH / ciclo de Krebs), equipa Catalizar / Modificar [3] y oxida el combustible para cargar NADH.',
      simple: {
        en: 'Move to the Fuel Burner ahead, equip Activate / Switch [3], and break the fuel apart to fill the energy-spark shuttles.',
        es: 'Avanza al quemador de combustible, equipa Activar / cambiar [3] y rompe el combustible para llenar los carros de chispas.',
      },
      process: {
        en: 'Reach the oxidation hub, equip Catalyze / Modify [3], and oxidize fuel fragments so carrier molecules pick up high-energy electrons.',
        es: 'Llega al centro de oxidación, equipa Catalizar / Modificar [3] y oxida el combustible para cargar electrones en sus portadores.',
      },
    },
    compartment: {
      en: 'Mitochondrial Matrix · Oxidation Core',
      es: 'Matriz mitocondrial · Núcleo de oxidación',
      simple: { en: 'Power Plant Core', es: 'Centro de la central' },
      process: { en: 'Matrix Oxidation Cycle', es: 'Ciclo de oxidación en la matriz' },
    },
    hint: {
      en: 'Equip Catalyze / Modify [3] to oxidize the carbon fuel and load high-energy electrons onto NADH.',
      es: 'Equipa Catalizar / Modificar [3] para oxidar el combustible de carbono y cargar electrones en NADH.',
      simple: {
        en: 'Press [3] (Activate / Switch) on the glowing reactor to shake loose energy sparks from the sugar fuel!',
        es: 'Pulsa [3] (Activar / cambiar) en el reactor luminoso para liberar chispas de energía del combustible.',
      },
      process: {
        en: 'Use Catalyze / Modify [3] to drive fuel oxidation and charge the electron-carrying shuttles.',
        es: 'Usa Catalizar / Modificar [3] para impulsar la oxidación y cargar los transportadores de electrones.',
      },
    },
    biologyNote: {
      en: 'Oxidation means stripping electrons: pyruvate dehydrogenase and the TCA cycle release CO₂ while loading high-energy electrons onto NADH and FADH₂.',
      es: 'Oxidar significa extraer electrones: la piruvato deshidrogenasa y el ciclo de Krebs liberan CO₂ mientras cargan electrones en NADH y FADH₂.',
      simple: {
        en: 'Oxidation pulls tiny energy sparks out of food fuel, releasing harmless exhaust gas while loading shuttle carriers.',
        es: 'La oxidación extrae chispas de energía del combustible, libera aire de escape y carga los carros transportadores.',
      },
      process: {
        en: 'During oxidation, fuel molecules lose electrons to carrier molecules while carbon dioxide exits as a byproduct.',
        es: 'Durante la oxidación, el combustible cede electrones a moléculas portadoras mientras el dióxido de carbono sale como residuo.',
      },
    },
    targetEntityId: 'ox-redox-extract',
    checkpointPosition: { x: 0, y: 2.4, z: -4 },
    checkpointYaw: 0,
  },
  {
    index: 2,
    title: {
      en: 'Step 3: Channel Electrons onto Oxygen & Pump Protons',
      es: 'Paso 3: Pasar electrones al oxígeno y bombear protones',
      simple: {
        en: 'Step 3: Pass Sparks to Oxygen & Fill the Energy Dam',
        es: 'Paso 3: Pasar chispas al oxígeno y llenar la presa',
      },
      process: {
        en: 'Step 3: Electron Chain Transfer to Oxygen & Proton Pumping',
        es: 'Paso 3: Cadena de electrones al oxígeno y bombeo de protones',
      },
    },
    objective: {
      en: 'Reach the Cristae Electron Chain (Complexes I–IV), equip Recruit / Bind [2], and pass electrons onto O₂ (forming H₂O) to build the proton gradient.',
      es: 'Llega a la cadena de electrones (complejos I–IV), equipa Reclutar / Unir [2] y entrega los electrones al O₂ (formando H₂O) para bombear protones.',
      simple: {
        en: 'Walk to the Spark Chain ahead, equip Connect [2], and hand the sparks to Oxygen so they pump pressure behind the dam.',
        es: 'Camina hacia la cadena de chispas, equipa Conectar [2] y entrega las chispas al oxígeno para acumular presión en la presa.',
      },
      process: {
        en: 'Move to the respiratory chain, equip Recruit / Bind [2], and pass electrons to oxygen to form water and build proton pressure across the membrane.',
        es: 'Ve a la cadena respiratoria, equipa Reclutar / Unir [2] y pasa electrones al oxígeno para formar agua y acumular protones.',
      },
    },
    compartment: {
      en: 'Inner Cristae · Electron Transport Chain',
      es: 'Crestas internas · Cadena de electrones',
      simple: { en: 'Spark Relay & Dam Wall', es: 'Cadena de chispas y presa' },
      process: { en: 'Cristae Respiratory Chain', es: 'Cadena respiratoria en crestas' },
    },
    hint: {
      en: 'Equip Recruit / Bind [2] to couple NADH electrons with Oxygen (O₂ → H₂O) and pump protons across the cristae!',
      es: 'Equipa Reclutar / Unir [2] para acoplar los electrones con el oxígeno (O₂ → H₂O) y bombear protones.',
      simple: {
        en: 'Press [2] (Connect) to hand the energy sparks to Oxygen—turning them into clean water while filling the pressure dam!',
        es: 'Pulsa [2] (Conectar) para entregar las chispas al oxígeno, formando agua limpia mientras se llena la presa.',
      },
      process: {
        en: 'Use Recruit / Bind [2] to link electron transfer to oxygen with proton pumping across the inner membrane.',
        es: 'Usa Reclutar / Unir [2] para acoplar el paso de electrones al oxígeno con el bombeo de protones.',
      },
    },
    biologyNote: {
      en: 'This is why we breathe oxygen: O₂ accepts the spent electrons at Complex IV to form water, powering proton pumps that store voltage across the membrane.',
      es: 'Por esto respiramos oxígeno: el O₂ acepta los electrones al final del complejo IV para formar agua, impulsando bombas de protones que cargan la membrana.',
      simple: {
        en: 'That is why living cells need oxygen—it catches the sparks at the end of the line so the energy dam keeps filling up.',
        es: 'Por eso las células necesitan oxígeno: atrapa las chispas al final del recorrido para que la presa siga llenándose.',
      },
      process: {
        en: 'Oxygen acts as the final electron acceptor, forming water and sustaining the proton gradient that powers energy production.',
        es: 'El oxígeno actúa como aceptor final de electrones, formando agua y manteniendo el gradiente de protones.',
      },
    },
    targetEntityId: 'ox-etc-oxygen',
    checkpointPosition: { x: 0, y: 2.4, z: -16 },
    checkpointYaw: 0,
    isCheckpoint: true,
  },
  {
    index: 3,
    title: {
      en: 'Step 4: Spin the ATP Turbine to Full Charge',
      es: 'Paso 4: Girar la turbina de ATP hasta carga completa',
      simple: {
        en: 'Step 4: Spin the Energy Wheel to Charge 100% Batteries!',
        es: 'Paso 4: ¡Girar la rueda de energía al 100 %!',
      },
      process: {
        en: 'Step 4: Rotary Energy Synthesis to 100% Reserve',
        es: 'Paso 4: Síntesis rotatoria de energía hasta el 100 %',
      },
    },
    objective: {
      en: 'Swim to F₀F₁ ATP Synthase, equip Fold / Chaperone [4], and let the proton flow spin the rotor to synthesize a full 100% ATP reserve!',
      es: 'Acércate a la ATP sintasa F₀F₁, equipa Plegar / Chaperona [4] y aprovecha el flujo de protones para generar una carga completa de ATP.',
      simple: {
        en: 'Walk to the golden Energy Wheel, equip Shape [4], and spin it with the dam flow to fill your batteries to 100%!',
        es: 'Camina hacia la rueda dorada de energía, equipa Dar forma [4] y hazla girar para llenar tus baterías al 100 %.',
      },
      process: {
        en: 'Approach the rotary turbine, equip Fold / Chaperone [4], and harness the returning proton flow to synthesize a full ATP energy charge.',
        es: 'Acércate a la turbina rotatoria, equipa Plegar / Chaperona [4] y aprovecha el flujo de protones para cargar energía al 100 %.',
      },
    },
    compartment: {
      en: 'Inner Cristae · Rotary ATP Turbine',
      es: 'Crestas internas · Turbina rotatoria de ATP',
      simple: { en: 'Golden Energy Wheel', es: 'Rueda dorada de energía' },
      process: { en: 'Rotary Synthesis Turbine', es: 'Turbina de síntesis energética' },
    },
    hint: {
      en: 'Equip Fold / Chaperone [4] and interact with the spinning ATP Synthase rotor to reach 100% mission energy!',
      es: 'Equipa Plegar / Chaperona [4] e interactúa con la turbina giratoria de ATP sintasa para cargar al 100 %.',
      simple: {
        en: 'Press [4] (Shape) on the golden wheel to spin out fresh energy batteries for your next mission!',
        es: 'Pulsa [4] (Dar forma) en la rueda dorada para cargar baterías frescas para tu próxima misión.',
      },
      process: {
        en: 'Use Fold / Chaperone [4] on the rotary turbine to convert proton flow into fresh ATP energy.',
        es: 'Usa Plegar / Chaperona [4] en la turbina para transformar el flujo de protones en energía ATP fresca.',
      },
    },
    biologyNote: {
      en: 'Protons rush back through F₀F₁ ATP Synthase like water turning a hydroelectric turbine, mechanically pressing ADP + Pi into fresh ATP!',
      es: 'Los protones regresan por la ATP sintasa F₀F₁ como agua moviendo una turbina hidroeléctrica, uniendo ADP y fosfato en ATP fresco.',
      simple: {
        en: 'Just like water rushing through a hydroelectric wheel, the dam pressure spins this molecular rotor to recharge every battery!',
        es: 'Igual que el agua que mueve una turbina hidroeléctrica, la presión de la presa hace girar este rotor para recargar todas tus baterías.',
      },
      process: {
        en: 'Returning protons spin the rotary turbine, mechanically driving the assembly of charged energy molecules ready for any cellular process.',
        es: 'El retorno de protones hace girar la turbina rotatoria, impulsando la recarga de moléculas energéticas listas para cualquier proceso celular.',
      },
    },
    targetEntityId: 'ox-atp-turbine',
    checkpointPosition: { x: 0, y: 2.4, z: -28 },
    checkpointYaw: 0,
  },
];

export function createOxidationRunEntities(): MoleculeEntity[] {
  return [
    {
      id: 'ox-fuel-import',
      atlasId: 'pyruvate_carrier',
      stageIndex: 0,
      name: {
        en: 'Mitochondrial Pyruvate Carrier (MPC)',
        es: 'Transportador mitocondrial de piruvato (MPC)',
        simple: { en: 'Sugar Fuel Entry Gate', es: 'Compuerta de combustible de azúcar' },
        process: { en: 'Pyruvate Entry Channel', es: 'Canal de entrada de piruvato' },
      },
      compartment: {
        en: 'Inner Mitochondrial Membrane',
        es: 'Membrana mitocondrial interna',
        simple: { en: 'Power Plant Entry', es: 'Entrada de la central' },
        process: { en: 'Mitochondrial Entry Membrane', es: 'Membrana de entrada mitocondrial' },
      },
      functionDesc: {
        en: 'Imports cytosolic pyruvate generated by glycolysis into the mitochondrial matrix so oxidative respiration can begin.',
        es: 'Introduce el piruvato del citosol hacia la matriz mitocondrial para iniciar la respiración oxidativa.',
        simple: {
          en: 'Lets broken-down sugar fuel cross inside the power plant so the cell can extract its energy.',
          es: 'Deja entrar el combustible de azúcar dentro de la central para que la célula pueda extraer su energía.',
        },
        process: {
          en: 'Transports pyruvate fuel across the inner membrane to feed the mitochondrial oxidation pathway.',
          es: 'Transporta piruvato a través de la membrana interna para alimentar la vía de oxidación mitocondrial.',
        },
      },
      position: { x: 0, y: 2.5, z: 2 },
      visualKind: 'pyruvate_carrier',
      state: 'inactive',
      targetingSignal: 'none',
      partners: {
        en: 'Pyruvate · H⁺ symport · Matrix PDH',
        es: 'Piruvato · Simporte H⁺ · PDH de la matriz',
        simple: { en: 'Sugar fuel · Entry gate', es: 'Combustible de azúcar · Compuerta' },
        process: { en: 'Pyruvate · Oxidation enzymes', es: 'Piruvato · Enzimas de oxidación' },
      },
      requiredTool: 'transporter',
      atpCost: 0,
      resourceCost: 0,
      foldingLoadDelta: 0,
      atpReward: 14,
      nextState: 'active',
      wrongToolHint: {
        en: 'Equip Transport / Dock [5] to ferry pyruvate fuel through this entry channel!',
        es: '¡Equipa Transportar / Acoplar [5] para introducir el piruvato por este canal!',
        simple: {
          en: 'Use Move / Deliver [5] to bring the sugar fuel through the gate!',
          es: '¡Usa Mover / entregar [5] para meter el combustible de azúcar por la compuerta!',
        },
        process: {
          en: 'Equip Transport / Dock [5] to move pyruvate across the membrane into the matrix.',
          es: 'Equipa Transportar / Acoplar [5] para transportar el piruvato hacia la matriz.',
        },
      },
      successMessage: {
        en: 'Pyruvate imported into the matrix! Follow the glowing guide thread to oxidize the fuel.',
        es: '¡Piruvato importado a la matriz! Sigue el hilo luminoso para oxidar el combustible.',
        simple: {
          en: 'Sugar fuel is inside! Follow the path ahead to release its energy sparks.',
          es: '¡El combustible ya entró! Sigue el camino de enfrente para liberar sus chispas de energía.',
        },
        process: {
          en: 'Fuel delivered to the matrix! Head forward to the oxidation hub.',
          es: '¡Combustible entregado a la matriz! Avanza al centro de oxidación.',
        },
      },
      completed: false,
    },
    {
      id: 'ox-redox-extract',
      atlasId: 'etc_complexes',
      stageIndex: 1,
      name: {
        en: 'PDH & TCA Oxidation Reactor',
        es: 'Reactor de oxidación PDH y ciclo de Krebs',
        simple: { en: 'Fuel Spark Extractor', es: 'Extractor de chispas del combustible' },
        process: { en: 'Matrix Oxidation Cycle Hub', es: 'Centro del ciclo de oxidación' },
      },
      compartment: {
        en: 'Mitochondrial Matrix',
        es: 'Matriz mitocondrial',
        simple: { en: 'Power Plant Core', es: 'Centro de la central' },
        process: { en: 'Matrix Oxidation Zone', es: 'Zona de oxidación de la matriz' },
      },
      functionDesc: {
        en: 'Strips high-energy electrons from acetyl-CoA during oxidation, releasing CO₂ and charging NADH and FADH₂ electron carriers.',
        es: 'Extrae electrones de alta energía durante la oxidación, libera CO₂ y carga los portadores NADH y FADH₂.',
        simple: {
          en: 'Breaks down the sugar fuel to shake loose tiny sparks of energy onto fast shuttle carriers.',
          es: 'Descompone el combustible de azúcar para soltar chispas de energía sobre carros transportadores.',
        },
        process: {
          en: 'Oxidizes fuel molecules step by step, releasing carbon dioxide while loading electrons onto energy shuttles.',
          es: 'Oxida el combustible paso a paso, liberando dióxido de carbono mientras carga electrones en portadores.',
        },
      },
      position: { x: 0, y: 2.5, z: -10 },
      visualKind: 'tca_hub',
      state: 'inactive',
      targetingSignal: 'none',
      partners: {
        en: 'Acetyl-CoA · NAD⁺ → NADH · CO₂',
        es: 'Acetil-CoA · NAD⁺ → NADH · CO₂',
        simple: { en: 'Sugar fuel · Spark shuttles', es: 'Combustible · Carros de chispas' },
        process: { en: 'Fuel fragments · Electron carriers · CO₂', es: 'Combustible · Portadores de electrones · CO₂' },
      },
      requiredTool: 'catalyst',
      atpCost: 0,
      resourceCost: 0,
      foldingLoadDelta: 0,
      atpReward: 18,
      nextState: 'active',
      wrongToolHint: {
        en: 'Equip Catalyze / Modify [3] to oxidize the fuel and charge NADH carriers!',
        es: '¡Equipa Catalizar / Modificar [3] para oxidar el combustible y cargar NADH!',
        simple: {
          en: 'Use Activate / Switch [3] to break the fuel and release its energy sparks!',
          es: '¡Usa Activar / cambiar [3] para romper el combustible y soltar sus chispas!',
        },
        process: {
          en: 'Equip Catalyze / Modify [3] to drive fuel oxidation and charge electron carriers.',
          es: 'Equipa Catalizar / Modificar [3] para activar la oxidación y cargar los portadores.',
        },
      },
      successMessage: {
        en: 'Oxidation fired! NADH shuttles are packed with electrons—carry them to the Cristae chain!',
        es: '¡Oxidación activada! Los portadores NADH rebosan de electrones; llévalos a la cadena respiratoria.',
        simple: {
          en: 'Sparks released! Your shuttle carriers are full—follow the thread to the Oxygen relay!',
          es: '¡Chispas liberadas! Los carros están llenos; sigue el hilo hacia la cadena de oxígeno.',
        },
        process: {
          en: 'Fuel oxidized and electron carriers charged! Proceed to the respiratory chain.',
          es: '¡Combustible oxidado y portadores cargados! Avanza a la cadena respiratoria.',
        },
      },
      completed: false,
    },
    {
      id: 'ox-etc-oxygen',
      atlasId: 'etc_complexes',
      stageIndex: 2,
      name: {
        en: 'Electron Transport Chain (Complexes I–IV & O₂)',
        es: 'Cadena de electrones (Complejos I–IV y O₂)',
        simple: { en: 'Oxygen Spark Relay & Dam Pump', es: 'Cadena de oxígeno y bomba de presión' },
        process: { en: 'Respiratory Electron Chain & Proton Pump', es: 'Cadena respiratoria y bomba de protones' },
      },
      compartment: {
        en: 'Mitochondrial Cristae Fold',
        es: 'Pliegue de crestas mitocondriales',
        simple: { en: 'Energy Dam Wall', es: 'Muro de la presa de energía' },
        process: { en: 'Inner Membrane Cristae', es: 'Crestas de la membrana interna' },
      },
      functionDesc: {
        en: 'Transfers NADH electrons across Complexes I, III, and IV onto O₂ (forming H₂O), pumping H⁺ ions across the inner membrane to build chemiosmotic voltage.',
        es: 'Transfiere electrones por los complejos I, III y IV hasta el O₂ (formando H₂O), bombeando protones para cargar la membrana.',
        simple: {
          en: 'Hands energy sparks down the line to Oxygen to make clean water while pumping high pressure behind the energy dam.',
          es: 'Pasa las chispas hasta el oxígeno para formar agua limpia mientras acumula presión detrás de la presa.',
        },
        process: {
          en: 'Channels high-energy electrons onto oxygen to produce water while pumping protons across the membrane into a stored gradient.',
          es: 'Canaliza electrones hacia el oxígeno para producir agua mientras bombea protones formando un gradiente de energía.',
        },
      },
      position: { x: 0, y: 2.5, z: -22 },
      visualKind: 'etc_complex_iv',
      state: 'inactive',
      targetingSignal: 'none',
      partners: {
        en: 'NADH · Cytochrome c · O₂ → H₂O · H⁺ gradient',
        es: 'NADH · Citocromo c · O₂ → H₂O · Gradiente H⁺',
        simple: { en: 'Oxygen · Clean water · Dam pressure', es: 'Oxígeno · Agua limpia · Presión en la presa' },
        process: { en: 'Electron carriers · Oxygen · Water · Protons', es: 'Portadores · Oxígeno · Agua · Protones' },
      },
      requiredTool: 'binder',
      atpCost: 0,
      resourceCost: 0,
      foldingLoadDelta: 0,
      atpReward: 22,
      nextState: 'active',
      wrongToolHint: {
        en: 'Equip Recruit / Bind [2] to pass electrons onto Oxygen and pump protons across the cristae!',
        es: '¡Equipa Reclutar / Unir [2] para pasar electrones al oxígeno y bombear protones!',
        simple: {
          en: 'Use Connect [2] to link the sparks with Oxygen and fill the energy dam!',
          es: '¡Usa Conectar [2] para unir las chispas con el oxígeno y llenar la presa!',
        },
        process: {
          en: 'Equip Recruit / Bind [2] to couple electron delivery to oxygen with proton pumping.',
          es: 'Equipa Reclutar / Unir [2] para acoplar la entrega de electrones al oxígeno con el bombeo.',
        },
      },
      successMessage: {
        en: 'O₂ reduced to H₂O and proton gradient at peak voltage! Spin the ATP Turbine ahead!',
        es: '¡O₂ convertido en H₂O y gradiente de protones al máximo! ¡Haz girar la turbina de ATP!',
        simple: {
          en: 'Oxygen caught the sparks and the energy dam is full! Spin the golden wheel ahead!',
          es: '¡El oxígeno atrapó las chispas y la presa está llena! ¡Gira la rueda dorada de enfrente!',
        },
        process: {
          en: 'Water formed and proton gradient charged! Advance to the rotary turbine.',
          es: '¡Agua formada y gradiente cargado! Avanza a la turbina rotatoria.',
        },
      },
      completed: false,
    },
    {
      id: 'ox-atp-turbine',
      atlasId: 'atp_synthase',
      stageIndex: 3,
      name: {
        en: 'F₀F₁ ATP Synthase Rotary Turbine',
        es: 'Turbina rotatoria ATP sintasa F₀F₁',
        simple: { en: 'Golden Energy Battery Wheel', es: 'Rueda dorada cargadora de energía' },
        process: { en: 'Rotary Energy Synthesis Turbine', es: 'Turbina rotatoria de síntesis de energía' },
      },
      compartment: {
        en: 'Cristae Energy Core',
        es: 'Núcleo energético de las crestas',
        simple: { en: 'Battery Charging Station', es: 'Estación de recarga' },
        process: { en: 'Mitochondrial Synthesis Chamber', es: 'Cámara de síntesis mitocondrial' },
      },
      functionDesc: {
        en: 'Harnesses the returning proton-motive force to rotate its molecular shaft, mechanically phosphorylating ADP + Pi into fresh cellular ATP.',
        es: 'Aprovecha la fuerza protón-motriz para girar su eje molecular y unir ADP con fosfato en ATP fresco.',
        simple: {
          en: 'Spins like a water wheel when the dam opens, churning out 100% charged energy batteries for your next cellular mission!',
          es: 'Gira como un molino de agua cuando se abre la presa, cargando al 100 % las baterías para tu próxima misión.',
        },
        process: {
          en: 'Uses the returning proton flow to spin its mechanical rotor, synthesizing a full energy reserve ready to power any mission.',
          es: 'Aprovecha el retorno de protones para girar su rotor y sintetizar una reserva energética completa para cualquier misión.',
        },
      },
      position: { x: 0, y: 2.5, z: -34 },
      visualKind: 'atp_node',
      state: 'inactive',
      targetingSignal: 'none',
      partners: {
        en: 'Proton gradient · ADP + Pi → ATP',
        es: 'Gradiente de protones · ADP + Pi → ATP',
        simple: { en: 'Dam flow · Charged energy batteries', es: 'Flujo de la presa · Baterías cargadas' },
        process: { en: 'Proton flow · Energy synthesis', es: 'Flujo de protones · Síntesis de energía' },
      },
      requiredTool: 'chaperone',
      atpCost: 0,
      resourceCost: 0,
      foldingLoadDelta: -6,
      atpReward: 40,
      stressDelta: -10,
      nextState: 'active',
      wrongToolHint: {
        en: 'Equip Fold / Chaperone [4] to engage the rotary conformation of ATP Synthase!',
        es: '¡Equipa Plegar / Chaperona [4] para acoplar el giro conformacional de la ATP sintasa!',
        simple: {
          en: 'Use Shape [4] to spin the golden energy wheel and charge to 100%!',
          es: '¡Usa Dar forma [4] para hacer girar la rueda dorada y cargar al 100 %!',
        },
        process: {
          en: 'Equip Fold / Chaperone [4] to drive the rotary turbine and complete ATP charging.',
          es: 'Equipa Plegar / Chaperona [4] para accionar la turbina y completar la carga de energía.',
        },
      },
      successMessage: {
        en: '100% Mitochondrial Energy Charged! Watch your oxidation pathway lock into a 3D cascade!',
        es: '¡Energía mitocondrial cargada al 100 %! Mira cómo tu vía de oxidación se acopla en cascada 3D.',
        simple: {
          en: '100% Energy Charged! Your cell is fueled and ready for your next mission!',
          es: '¡Energía cargada al 100 %! Tu célula ya tiene fuerza de sobra para la siguiente misión.',
        },
        process: {
          en: 'Oxidation complete — 100% energy charged and ready to power your next cellular pathway!',
          es: '¡Oxidación completada! Energía cargada al 100 % y lista para impulsar tu próxima misión.',
        },
      },
      completed: false,
    },
  ];
}

export const OXIDATION_RUN_WELCOME: MissionWelcomeBriefing = {
  missionId: OXIDATION_RUN_MISSION_ID,
  proteinName: {
    en: 'Mito-Spark Turbine Guide',
    es: 'Guía de la turbina mitocondrial',
    simple: { en: 'Power Plant Spark Guide', es: 'Guía de la central de energía' },
    process: { en: 'Oxidation Pathway Guide', es: 'Guía de oxidación celular' },
  },
  proteinRole: {
    en: 'Mitochondrial Oxidation Host',
    es: 'Anfitriona de oxidación mitocondrial',
    simple: { en: 'Energy Station Host', es: 'Anfitriona de recarga' },
    process: { en: 'Bioenergetic Charging Specialist', es: 'Especialista en recarga energética' },
  },
  greeting: {
    en: 'Welcome inside the Mitochondrion! In Energy-Aware mode, every cellular mission runs on real chemical energy you oxidize right here in 3D.',
    es: '¡Bienvenido al interior de la mitocondria! En el modo Energía, cada misión celular funciona con la energía que oxidas aquí mismo en 3D.',
    simple: {
      en: 'Welcome inside the cell’s power plant! Before each mission, run this quick 4-step course to turn food fuel and oxygen into 100% energy batteries.',
      es: '¡Bienvenido a la central de energía de la célula! Antes de cada misión, recorre estas 4 estaciones para convertir combustible y oxígeno en baterías al 100 %.',
    },
    process: {
      en: 'Welcome inside the mitochondrial cristae! Complete these 4 linked oxidation steps to convert pyruvate and oxygen into a full mission energy charge.',
      es: '¡Bienvenido a las crestas mitocondriales! Completa estos 4 pasos encadenados de oxidación para transformar piruvato y oxígeno en una carga energética completa.',
    },
  },
  problem: {
    en: 'Your cell’s ATP battery is too low to sustain another pathway. Four glowing stations ahead walk you through Fuel Import, Oxidation, Electron Chain with O₂, and the Rotary ATP Turbine.',
    es: 'La reserva de ATP está baja para sostener otra misión. Cuatro estaciones luminosas te guían por la entrada de piruvato, la oxidación, la cadena con O₂ y la turbina de ATP.',
    simple: {
      en: 'Your cell needs fresh fuel before tackling the next mission. Swim through 4 quick stations using your regular tools [2–5] to charge up to 100%.',
      es: 'Tu célula necesita energía fresca antes de la siguiente misión. Recorre 4 estaciones rápidas usando tus herramientas habituales [2–5] para cargar al 100 %.',
    },
    process: {
      en: 'Energy reserves are depleted. Move through the 4 oxidation stations—fuel import, electron stripping, oxygen relay, and rotary synthesis—to recharge to 100%.',
      es: 'Las reservas de energía están bajas. Recorre las 4 estaciones de oxidación —entrada de combustible, extracción de electrones, relevo al oxígeno y turbina— para recargar al 100 %.',
    },
  },
  whyItMatters: {
    en: 'Life obeys thermodynamics: nothing in the cell folds, transports, or divides for free. Side-quest pods along the outer ring also grant quick Speed, Growth, or Omni-Tool boosts!',
    es: 'La vida obedece la termodinámica: nada en la célula se pliega, transporta ni divide gratis. ¡Las estaciones laterales también te dan potenciadores rápidos!',
    simple: {
      en: 'Every living job costs energy! Grab optional glowing pods along the outer ring if you want a quick Speed Boost or Universal Tool along the way.',
      es: '¡Cada tarea viva cuesta energía! Si quieres, recoge las cápsulas luminosas del anillo exterior para ganar velocidad o la herramienta universal.',
    },
    process: {
      en: 'Cellular oxidation couples fuel breakdown with oxygen reduction to power every downstream pathway. Optional supply pods around the ring grant timed power-ups.',
      es: 'La oxidación celular acopla la ruptura del combustible con el oxígeno para impulsar cada ruta posterior. Las cápsulas del anillo exterior otorgan mejoras temporales.',
    },
  },
  ifItFails: {
    en: 'Follow the glowing guide thread on the floor—if you ever wander off-track, it turns pulsing red to guide you right to the next oxidation station.',
    es: 'Sigue el hilo conductor luminoso sobre el suelo: si te desvías o tardas, cambiará a rojo pulsante para llevarte directo a la siguiente estación.',
    simple: {
      en: 'Follow the glowing thread on the floor—if you wander off, it turns bright red to point you straight to the next station!',
      es: 'Sigue el hilo luminoso del suelo: si te desvías, se pondrá rojo brillante para mostrarte enseguida la siguiente estación.',
    },
    process: {
      en: 'Use the floor guide thread and your molecular tools [2–5] just like in main missions—the guide turns red if you stray off route.',
      es: 'Usa el hilo guía del suelo y tus herramientas [2–5] igual que en las misiones principales; el hilo se pondrá rojo si te apartas.',
    },
  },
  accentColor: '#f5b942',
  portraitKind: 'atp_turbine',
  symbol: 'OX',
};

export const OXIDATION_RUN_SIDE_QUEST_META: MissionSideQuestMeta = {
  missionId: OXIDATION_RUN_MISSION_ID,
  title: {
    en: 'Cristae Energy Boost Pods',
    es: 'Cápsulas de impulso en las crestas',
    simple: { en: 'Bonus Energy & Speed Pods', es: 'Cápsulas extra de energía y velocidad' },
    process: { en: 'Optional Bioenergetic Supply Pods', es: 'Cápsulas opcionales de suministro energético' },
  },
  demandSummary: {
    en: 'Clear optional oxidized clumps or scoop extra glucose crystals along the outer ring for timed Speed Boost, Growth, or Universal Omni-Tool!',
    es: 'Limpia cúmulos oxidados o recoge cristales de glucosa extra en el anillo exterior para ganar velocidad, tamaño o la herramienta universal.',
    simple: {
      en: 'Grab bonus sugar crystals or clear stray clumps along the outer circle for quick speed or universal tool boosts!',
      es: '¡Recoge cristales de azúcar extra o limpia cúmulos en el círculo exterior para ganar velocidad o cualquier herramienta!',
    },
    process: {
      en: 'Optional supply pods along the outer ring refill reserves and activate short Speed, Growth, or Omni-Tool power-ups.',
      es: 'Las cápsulas opcionales del anillo exterior recargan reservas y activan potenciadores breves de velocidad, tamaño o herramienta universal.',
    },
  },
  energyNote: {
    en: 'Completing all 4 oxidation stations unlocks 100% Energy-Aware charge for your next mission!',
    es: '¡Completar las 4 estaciones de oxidación desbloquea el 100 % de energía para tu próxima misión!',
    simple: {
      en: 'Finishing all 4 stations fills your energy reserve to 100% for your next mission!',
      es: '¡Terminar las 4 estaciones llena tu reserva de energía al 100 % para la siguiente misión!',
    },
    process: {
      en: 'Finishing all 4 oxidation steps charges your Energy-Aware reserve to 100% for the next cellular mission.',
      es: 'Completar los 4 pasos de oxidación carga tu reserva energética al 100 % para la siguiente misión celular.',
    },
  },
};

export const OXIDATION_RUN_REWARD: MissionRewardBundle = {
  missionId: OXIDATION_RUN_MISSION_ID,
  relic: {
    id: 'relic_oxidation_spark',
    missionId: OXIDATION_RUN_MISSION_ID,
    name: {
      en: 'Charged ATP Battery Cell',
      es: 'Batería de ATP al 100 %',
      simple: { en: 'Full Energy Battery', es: 'Batería de energía llena' },
      process: { en: '100% Oxidative Energy Charge', es: 'Carga energética oxidativa al 100 %' },
    },
    category: {
      en: 'Mitochondrial Charge',
      es: 'Carga mitocondrial',
      simple: { en: 'Energy Charge', es: 'Recarga de energía' },
      process: { en: 'Bioenergetic Reserve', es: 'Reserva bioenergética' },
    },
    description: {
      en: 'Synthesized through 3D mitochondrial oxidation across fuel import, electron stripping, oxygen reduction, and rotary ATP synthesis.',
      es: 'Sintetizada mediante oxidación mitocondrial en 3D pasando por entrada de combustible, extracción de electrones, reducción de oxígeno y turbina de ATP.',
      simple: {
        en: 'Earned by running through the cell’s power plant and turning sugar fuel and oxygen into 100% charged energy.',
        es: 'Obtenida al recorrer la central de energía y transformar combustible y oxígeno en energía al 100 %.',
      },
      process: {
        en: 'Generated by completing all four steps of mitochondrial oxidation from pyruvate import to rotary energy synthesis.',
        es: 'Generada al completar los cuatro pasos de la oxidación mitocondrial desde la entrada de piruvato hasta la síntesis rotatoria.',
      },
    },
    biologicalPower: {
      en: 'Unlocks full 100% energy to launch your next cellular mission in Energy-Aware mode!',
      es: '¡Desbloquea el 100 % de energía para iniciar tu próxima misión en el modo Energía!',
      simple: {
        en: 'Your cell is 100% fueled and ready to launch your next mission!',
        es: '¡Tu célula está cargada al 100 % y lista para tu siguiente misión!',
      },
      process: {
        en: 'Energy-Aware reserve charged to 100% — launch any cellular mission now!',
        es: 'Reserva del modo Energía al 100 %: ¡ya puedes iniciar cualquier misión celular!',
      },
    },
    accentColor: '#fbbf24',
    hexColor: 0xfbbf24,
    shape: 'crown',
    symbol: 'ATP',
  },
  concept: {
    id: 'concept_cellular_oxidation',
    missionId: OXIDATION_RUN_MISSION_ID,
    title: {
      en: 'Cellular Oxidation & Chemiosmotic Power',
      es: 'Oxidación celular y energía quimiosmótica',
      simple: { en: 'How Cells Turn Food & Oxygen into Energy', es: 'Cómo la célula convierte comida y oxígeno en energía' },
      process: { en: 'Oxidation, Electron Flow & Rotary Energy Synthesis', es: 'Oxidación, flujo de electrones y síntesis energética' },
    },
    corePrinciple: {
      en: 'Controlled oxidation extracts high-energy electrons from nutrients onto oxygen in steps, pumping protons to spin ATP synthase without burning the cell.',
      es: 'La oxidación controlada extrae electrones de los nutrientes paso a paso hasta el oxígeno, bombeando protones para girar la ATP sintasa sin dañar la célula.',
      simple: {
        en: 'Instead of burning fuel in one hot flash, the cell releases energy sparks gently in steps and stores them behind an energy dam to charge batteries safely.',
        es: 'En lugar de quemar el combustible de golpe, la célula libera chispas de energía poco a poco y las usa para cargar baterías de forma segura.',
      },
      process: {
        en: 'Stepped fuel oxidation feeds electrons onto oxygen to build a proton gradient that mechanically turns the rotary synthesis turbine.',
        es: 'La oxidación escalonada entrega electrones al oxígeno para crear un gradiente de protones que impulsa mecánicamente la turbina energética.',
      },
    },
    keyMechanism: {
      en: 'Pyruvate Import → Oxidation (NADH + CO₂) → Electron Chain + O₂ → H₂O + H⁺ Gradient → F₀F₁ ATP Synthase.',
      es: 'Entrada de piruvato → Oxidación (NADH + CO₂) → Cadena de electrones + O₂ → H₂O + gradiente H⁺ → ATP sintasa F₀F₁.',
      simple: {
        en: 'Sugar Fuel In → Sparks Released → Oxygen Catches Sparks & Fills Dam → Energy Wheel Spins!',
        es: 'Entra azúcar → salen chispas → el oxígeno llena la presa → ¡gira la rueda de energía!',
      },
      process: {
        en: 'Fuel Import → Oxidation & Electron Carriers → Oxygen Relay & Proton Pumping → Rotary Energy Synthesis.',
        es: 'Entrada de combustible → oxidación y portadores → relevo al oxígeno y protones → síntesis rotatoria.',
      },
    },
    realWorldConnection: {
      en: 'Every breath you take supplies the oxygen waiting at Station 3 so your mitochondria can recycle your body weight in ATP every single day.',
      es: 'Cada respiración aporta el oxígeno que espera en la estación 3 para que tus mitocondrias reciclen cada día el equivalente a tu peso corporal en ATP.',
      simple: {
        en: 'Every single breath you take brings fresh oxygen to Station 3 so your trillions of cells never run out of energy.',
        es: 'Cada vez que respiras llevas oxígeno fresco a la estación 3 para que tus millones de células nunca se queden sin energía.',
      },
      process: {
        en: 'Breathing continuously feeds oxygen to the mitochondrial respiratory chain so cells can sustain constant energy renewal.',
        es: 'Respirar aporta oxígeno de forma continua a la cadena respiratoria para sostener la renovación constante de energía.',
      },
    },
    accentColor: '#fbbf24',
  },
};
