import type {
  CellularDynamicsState,
  MissionStageDef,
  MoleculeEntity,
} from '../types/game';
import type { MissionWelcomeBriefing } from './missionWelcomes';
import type { MissionRewardBundle } from './rewardsTrove';
import type { MissionSideQuestMeta } from './missionSideQuests';

export const TUTORIAL_MISSION_ID = 'tutorial-first-steps';

export const TUTORIAL_INITIAL_CELLULAR: CellularDynamicsState = {
  atp: 82,
  resources: 78,
  proteinAbundance: 48,
  foldingCapacity: 86,
  membraneIntegrity: 88,
  signalingActivity: 24,
  cellularStress: 14,
};

export const TUTORIAL_STAGES: MissionStageDef[] = [
  {
    index: 0,
    title: {
      en: 'Step 1: Catalyze Energy from Sugar & ATP',
      es: 'Paso 1: Catalizar energía desde azúcares y ATP',
    },
    objective: {
      en: 'Swim forward, equip Catalyze / Modify [3], aim at the glowing ATP Node, and press [E] or Click.',
      es: 'Nada hacia adelante, equipa Catalizar / Modificar [3], apunta al nodo de ATP luminoso y pulsa [E] o haz clic.',
    },
    compartment: {
      en: 'Tutorial · Energy Basics',
      es: 'Tutorial · Energía básica',
    },
    hint: {
      en: 'Use WASD / Arrows (or the left navigation stick) to swim, and drag (or the right navigation stick) to look. Press [3] then [E]!',
      es: 'Usa WASD / Flechas (o el control izquierdo) para nadar y arrastra (o usa el control derecho) para mirar. ¡Pulsa [3] y luego [E]!',
    },
    biologyNote: {
      en: 'Every reaction inside a living cell runs on chemical energy carried by ATP molecules.',
      es: 'Cada reacción dentro de una célula viva funciona gracias a la energía química del ATP.',
    },
    targetEntityId: 'tut-atp-starter',
    checkpointPosition: { x: 0, y: 2.3, z: 7 },
    checkpointYaw: 0,
    isCheckpoint: true,
  },
  {
    index: 1,
    title: {
      en: 'Step 2: Assemble & Bind a New Protein',
      es: 'Paso 2: Unir y ensamblar una proteína nueva',
    },
    objective: {
      en: 'Move to the Ribosome station ahead, equip Recruit / Bind [2], and assemble the starter protein.',
      es: 'Avanza al ribosoma de enfrente, equipa Reclutar / Unir [2] y ensambla la proteína inicial.',
    },
    compartment: {
      en: 'Tutorial · Building Parts',
      es: 'Tutorial · Ensamblar piezas',
    },
    hint: {
      en: 'Press [2] for Recruit / Bind, or complete a nearby Side Quest pod first to try a Power-Up like Universal Omni-Tool!',
      es: 'Pulsa [2] para Reclutar / Unir, o completa una misión secundaria cercana para probar una mejora como la Herramienta universal.',
    },
    biologyNote: {
      en: 'Cells constantly build molecular machines by joining amino acids into chains on ribosomes.',
      es: 'Las células fabrican continuamente máquinas moleculares uniendo aminoácidos en los ribosomas.',
    },
    targetEntityId: 'tut-ribosome-bind',
    checkpointPosition: { x: 0, y: 2.3, z: -2 },
    checkpointYaw: 0,
  },
  {
    index: 2,
    title: {
      en: 'Step 3: Fold the Protein into 3D Shape',
      es: 'Paso 3: Plegar la proteína en su forma 3D',
    },
    objective: {
      en: 'Approach the Chaperone station, equip Fold / Chaperone [4], and guide the chain into its working 3D shape.',
      es: 'Acércate a la chaperona, equipa Plegar / Chaperona [4] y guía la cadena hacia su forma funcional en 3D.',
    },
    compartment: {
      en: 'Tutorial · Protein Folding',
      es: 'Tutorial · Plegamiento',
    },
    hint: {
      en: 'Press [4] to equip Fold / Chaperone. Notice the side-quest pods nearby—clearing misfolded proteins lowers stress and grants Power-Ups!',
      es: 'Pulsa [4] para equipar Plegar / Chaperona. Fíjate en las misiones secundarias cercanas: limpiar proteínas mal plegadas reduce el estrés y te da mejoras.',
    },
    biologyNote: {
      en: 'A protein only works once it folds cleanly into its precise three-dimensional shape.',
      es: 'Una proteína solo cumple su función cuando se pliega con precisión en tres dimensiones.',
    },
    targetEntityId: 'tut-chaperone-fold',
    checkpointPosition: { x: 0, y: 2.3, z: -12 },
    checkpointYaw: 0,
    isCheckpoint: true,
  },
  {
    index: 3,
    title: {
      en: 'Step 4: Transport Cargo & Complete the Cascade',
      es: 'Paso 4: Transportar la carga y completar la cascada',
    },
    objective: {
      en: 'Equip Transport / Dock [5] and dock the finished vesicle to launch your first 3D Schematic Pathway Cascade!',
      es: 'Equipa Transportar / Acoplar [5] y acopla la vesícula lista para ver tu primera cascada esquemática en 3D.',
    },
    compartment: {
      en: 'Tutorial · Transport & Delivery',
      es: 'Tutorial · Transporte y entrega',
    },
    hint: {
      en: 'Press [5] for Transport / Dock and interact with the glowing Secretory Vesicle to finish the tutorial!',
      es: 'Pulsa [5] para Transportar / Acoplar e interactúa con la vesícula luminosa para completar el tutorial.',
    },
    biologyNote: {
      en: 'Every cellular pathway links energy, synthesis, folding, and transport into one coupled cascade of events.',
      es: 'Cada proceso celular enlaza energía, síntesis, plegamiento y transporte en una misma cascada de eventos.',
    },
    targetEntityId: 'tut-vesicle-dock',
    checkpointPosition: { x: 0, y: 2.3, z: -22 },
    checkpointYaw: 0,
  },
];

export function createTutorialEntities(): MoleculeEntity[] {
  return [
    {
      id: 'tut-atp-starter',
      atlasId: 'atp_synthase',
      stageIndex: 0,
      name: {
        en: 'Starter ATP Synthase Hub',
        es: 'Centro inicial de ATP',
      },
      compartment: {
        en: 'Tutorial · Zone 1',
        es: 'Tutorial · Zona 1',
      },
      functionDesc: {
        en: 'Practice hub that turns raw sugar energy into usable ATP so your molecular tools can run.',
        es: 'Estación de práctica que convierte la energía de los azúcares en ATP listo para tus herramientas.',
      },
      position: { x: 0, y: 2.4, z: 2.2 },
      visualKind: 'atp_node',
      state: 'inactive',
      targetingSignal: 'none',
      partners: {
        en: 'Glucose fuel & cellular enzymes',
        es: 'Azúcares y enzimas celulares',
      },
      requiredTool: 'catalyst',
      atpCost: 0,
      resourceCost: 0,
      foldingLoadDelta: 0,
      atpReward: 16,
      nextState: 'active',
      wrongToolHint: {
        en: 'Equip Catalyze / Modify [3] to ignite this starter ATP energy hub!',
        es: '¡Equipa Catalizar / Modificar [3] para activar este centro de energía ATP!',
      },
      successMessage: {
        en: 'Great! You catalyzed fresh ATP energy (+16 ATP). Swim ahead to Step 2!',
        es: '¡Genial! Catalizaste energía ATP fresca (+16 ATP). ¡Avanza al paso 2!',
      },
      completed: false,
    },
    {
      id: 'tut-ribosome-bind',
      atlasId: 'ribosome_80s',
      stageIndex: 1,
      name: {
        en: 'Practice Ribosome Workbench',
        es: 'Ribosoma de práctica',
      },
      compartment: {
        en: 'Tutorial · Zone 2',
        es: 'Tutorial · Zona 2',
      },
      functionDesc: {
        en: 'Assembles fresh polypeptide chains from amino acid building blocks.',
        es: 'Ensambla cadenas de proteínas nuevas a partir de aminoácidos.',
      },
      position: { x: 0, y: 2.4, z: -7.5 },
      visualKind: 'ribosome_complex',
      state: 'inactive',
      targetingSignal: 'none',
      partners: {
        en: 'mRNA blueprint & amino acids',
        es: 'Instrucciones de ARNm y aminoácidos',
      },
      requiredTool: 'binder',
      atpCost: 4,
      resourceCost: 4,
      foldingLoadDelta: 3,
      proteinDelta: 14,
      nextState: 'active',
      wrongToolHint: {
        en: 'Equip Recruit / Bind [2] to join the amino acids into a new protein!',
        es: '¡Equipa Reclutar / Unir [2] para unir los aminoácidos en una proteína nueva!',
      },
      successMessage: {
        en: 'Awesome! New protein chain assembled (+14 Proteins). Head to the Chaperone in Step 3!',
        es: '¡Excelente! Nueva proteína ensamblada (+14 proteínas). ¡Ve a la chaperona del paso 3!',
      },
      completed: false,
    },
    {
      id: 'tut-chaperone-fold',
      atlasId: 'bip_chaperone',
      stageIndex: 2,
      name: {
        en: 'Practice Chaperone Cradle',
        es: 'Chaperona de práctica',
      },
      compartment: {
        en: 'Tutorial · Zone 3',
        es: 'Tutorial · Zona 3',
      },
      functionDesc: {
        en: 'Guides newly synthesized proteins safely into their active 3D structure.',
        es: 'Guía las proteínas recién hechas hacia su forma funcional en 3D sin enredos.',
      },
      position: { x: 0, y: 2.4, z: -17.5 },
      visualKind: 'er_chaperone',
      state: 'unfolded',
      targetingSignal: 'none',
      partners: {
        en: 'Nascent protein & ATP',
        es: 'Proteína nueva y ATP',
      },
      requiredTool: 'chaperone',
      atpCost: 4,
      resourceCost: 2,
      foldingLoadDelta: -8,
      stressDelta: -6,
      nextState: 'folded',
      wrongToolHint: {
        en: 'Equip Fold / Chaperone [4] to fold this protein cleanly into its 3D shape!',
        es: '¡Equipa Plegar / Chaperona [4] para plegar esta proteína en su forma 3D!',
      },
      successMessage: {
        en: 'Perfect fold! Now swim to the final vesicle in Step 4 to complete the tutorial.',
        es: '¡Plegamiento perfecto! Ahora nada a la vesícula final del paso 4 para terminar el tutorial.',
      },
      completed: false,
    },
    {
      id: 'tut-vesicle-dock',
      atlasId: 'secretory_vesicle',
      stageIndex: 3,
      name: {
        en: 'Training Delivery Vesicle',
        es: 'Vesícula de entrega',
      },
      compartment: {
        en: 'Tutorial · Zone 4',
        es: 'Tutorial · Zona 4',
      },
      functionDesc: {
        en: 'Carries folded proteins safely to their cellular destination.',
        es: 'Transporta las proteínas ya plegadas hasta su destino dentro o fuera de la célula.',
      },
      position: { x: 0, y: 2.4, z: -27.5 },
      visualKind: 'secretory_vesicle',
      state: 'packaged',
      targetingSignal: 'none',
      partners: {
        en: 'Cytoskeletal tracks & target membrane',
        es: 'Rieles celulares y membrana destino',
      },
      requiredTool: 'transporter',
      atpCost: 4,
      resourceCost: 2,
      foldingLoadDelta: 0,
      signalingDelta: 24,
      nextState: 'active',
      wrongToolHint: {
        en: 'Equip Transport / Dock [5] to deliver this vesicle and finish training!',
        es: '¡Equipa Transportar / Acoplar [5] para entregar esta vesícula y terminar el entrenamiento!',
      },
      successMessage: {
        en: 'Tutorial Complete! Watch your steps couple into a 3D Schematic Pathway Cascade!',
        es: '¡Tutorial completado! Mira cómo tus pasos se acoplan en una cascada esquemática en 3D.',
      },
      completed: false,
    },
  ];
}

export const TUTORIAL_WELCOME: MissionWelcomeBriefing = {
  missionId: TUTORIAL_MISSION_ID,
  proteinName: {
    en: 'Cyto-Guide Chaperone',
    es: 'Chaperona Guía',
  },
  proteinRole: {
    en: 'Training Companion',
    es: 'Compañera de entrenamiento',
  },
  greeting: {
    en: 'Welcome inside! Before diving into the full living cell, let’s practice swimming, switching molecular tools, clearing side quests, and grabbing Power-Ups together.',
    es: '¡Te doy la bienvenida! Antes de lanzarte a recorrer toda la célula, practiquemos juntos cómo nadar, cambiar de herramienta, resolver misiones secundarias y aprovechar las mejoras.',
  },
  problem: {
    en: 'You have just shrunk down to molecular size. Four practice stations ahead will teach you how to energize ATP, build a protein, fold it cleanly, and transport it to its destination.',
    es: 'Acabas de encogerte a escala molecular. Cuatro estaciones de práctica te enseñarán a activar ATP, fabricar una proteína, plegarla bien y transportarla a su destino.',
  },
  whyItMatters: {
    en: 'You will also spot optional Side Quest pods right alongside the path—completing them refills reserves and grants timed Power-Ups like Growth, Speed Boost, or Universal Omni-Tool!',
    es: 'También verás misiones secundarias junto al recorrido: al completarlas recargas reservas y obtienes mejoras temporales como crecer de tamaño, más velocidad o la herramienta universal.',
  },
  ifItFails: {
    en: 'No pressure here—this is a safe training space! Experiment freely with both navigation sticks or keyboard controls, try the Scanner [1], and watch the 3D cascade assemble at the end.',
    es: 'Aquí no hay presión: es un espacio seguro de práctica. Prueba con calma los controles de navegación o el teclado, usa el Escáner [1] y disfruta de la cascada 3D al terminar.',
  },
  accentColor: '#34d399',
  portraitKind: 'chaperone',
  symbol: 'TUT',
};

export const TUTORIAL_SIDE_QUEST_META: MissionSideQuestMeta = {
  missionId: TUTORIAL_MISSION_ID,
  title: {
    en: 'Training Side Quests & Power-Ups',
    es: 'Práctica de misiones secundarias y mejoras',
  },
  demandSummary: {
    en: 'Try grabbing the floating Sugar & ATP pod for a Speed Boost or clearing the Misfolded Protein cluster for Universal Omni-Tool!',
    es: 'Prueba a recoger la reserva de azúcares y ATP para ganar velocidad, o limpia el cúmulo mal plegado para activar la Herramienta universal.',
  },
  energyNote: {
    en: 'Every real mission also includes an Outer Supply Circle so you can always top up ATP, materials, folding, and membrane reserves.',
    es: 'Todas las misiones también tienen un circuito exterior de suministros para recargar ATP, materiales, plegado y membrana cuando lo necesites.',
  },
};

export const TUTORIAL_REWARD: MissionRewardBundle = {
  missionId: TUTORIAL_MISSION_ID,
  relic: {
    id: 'relic_tutorial_badge',
    missionId: TUTORIAL_MISSION_ID,
    name: { en: 'Molecular Explorer Crest', es: 'Insignia de exploración molecular' },
    category: { en: 'Training Certificate', es: 'Certificado de entrenamiento' },
    description: {
      en: 'Awarded for mastering movement, molecular tools, side quests, and power-ups inside the training chamber.',
      es: 'Otorgada por dominar el desplazamiento, las herramientas moleculares, las misiones secundarias y las mejoras.',
    },
    biologicalPower: {
      en: 'Ready to explore all 13 living pathways and unlock the Final Cell Division!',
      es: '¡Todo listo para explorar las 13 misiones celulares y alcanzar la división celular!',
    },
    accentColor: '#34d399',
    hexColor: 0x34d399,
    shape: 'prism',
    symbol: 'BIO',
  },
  concept: {
    id: 'concept_tutorial_basics',
    missionId: TUTORIAL_MISSION_ID,
    title: {
      en: 'Energy, Synthesis, Folding & Transport',
      es: 'Energía, síntesis, plegamiento y transporte',
    },
    corePrinciple: {
      en: 'Living cells link energy capture (ATP), macromolecule assembly, 3D folding, quality control, and directed transport into continuous cascades.',
      es: 'Las células vivas enlazan la obtención de energía (ATP), el ensamblaje molecular, el plegamiento en 3D, el control de calidad y el transporte dirigido en cascadas continuas.',
    },
    keyMechanism: {
      en: 'ATP catalysis → Ribosomal synthesis → Chaperone folding → Vesicular transport + side-quest homeostasis.',
      es: 'Catálisis de ATP → síntesis ribosómica → plegamiento con chaperonas → transporte vesicular y equilibrio celular.',
    },
    realWorldConnection: {
      en: 'These four core pillars operate simultaneously inside every cell in your body, millions of times per second.',
      es: 'Estos cuatro pilares funcionan al mismo tiempo dentro de cada célula de tu cuerpo, millones de veces por segundo.',
    },
    accentColor: '#34d399',
  },
};
