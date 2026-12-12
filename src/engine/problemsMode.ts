import type { LocalizedText, ProblemScenarioId, Vec3 } from '../types/game';

export type ProblemActorKind =
  | 'virion'
  | 'radiation_beam'
  | 'dna_break'
  | 'mito_pore'
  | 'cytochrome_orb'
  | 'caspase_node'
  | 'disassembly_node';

export interface ProblemActor {
  id: string;
  kind: ProblemActorKind;
  label: LocalizedText;
  position: Vec3;
  targetPosition: Vec3;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  color: string;
  /** Used for radiation beams / pulsing timers */
  lifeSec: number;
  active: boolean;
}

export interface ProblemScenarioMeta {
  id: ProblemScenarioId;
  order: number;
  accentColor: string;
  spawnPos: Vec3;
  spawnYaw: number;
  title: LocalizedText;
  shortTitle: LocalizedText;
  briefing: LocalizedText;
  objectiveHint: LocalizedText;
  victoryMessage: LocalizedText;
  defeatMessage: LocalizedText;
}

export interface ProblemsSimulationState {
  scenarioId: ProblemScenarioId;
  status: 'active' | 'victory' | 'defeat';
  elapsedSec: number;
  /** Primary objective counter (e.g., neutralized virions, repaired breaks, apoptosis steps) */
  score: number;
  targetScore: number;
  /** Danger meter 0..100 (colonization %, mutation load %, or uncontrolled cancer risk %) */
  threatPct: number;
  /** Cell stability / safety integrity 0..100 */
  integrityPct: number;
  /** Current sub-phase index (used heavily in apoptosis_protocol: 0=pores, 1=caspases, 2=dismantle) */
  subPhase: number;
  /** Shield pulse remaining active duration (s) */
  shieldActiveSec: number;
  /** Shield pulse cooldown remaining (s) */
  shieldCooldownSec: number;
  /** Spawn timer accumulator */
  spawnTimerSec: number;
  nextActorSeq: number;
  actors: ProblemActor[];
  statusBanner: LocalizedText;
}

// Anchors synchronized with the 10x expanded Living Cell Lobby coordinates
export const PROBLEM_NUCLEUS_POS: Vec3 = { x: 0, y: 9.2, z: -44.2 };
export const PROBLEM_RIBOSOMES_POS: Vec3 = { x: 56.9, y: 6.4, z: 45.8 };
export const PROBLEM_MITO_POS: Vec3 = { x: -98.0, y: 14.5, z: 26.9 };

export const PROBLEM_SCENARIOS: Record<ProblemScenarioId, ProblemScenarioMeta> = {
  viral_invasion: {
    id: 'viral_invasion',
    order: 1,
    accentColor: '#f43f5e',
    spawnPos: { x: 18, y: 10.5, z: 42 },
    spawnYaw: Math.PI * 0.88,
    title: {
      en: 'Crisis 1: Viral Invasion',
      es: 'Crisis 1: Invasión viral',
      simple: { en: 'Crisis 1: Stop the Invading Viruses', es: 'Crisis 1: Frena la invasión viral' },
      process: { en: 'Crisis 1: Intercepting Viral Colonization', es: 'Crisis 1: Interceptar la invasión viral' },
    },
    shortTitle: {
      en: 'Viral Invasion',
      es: 'Invasión viral',
    },
    briefing: {
      en: 'Enveloped virions are breaching the plasma membrane to hijack the Nucleus and cytosolic Ribosomes for viral replication. Aim and fire antiviral pulses before they colonize the cell!',
      es: 'Viriones invasores atraviesan la membrana plasmática para secuestrar el núcleo y los ribosomas y fabricar copias virales. ¡Apunta y dispara pulsos antivirales antes de que colonicen la célula!',
      simple: {
        en: 'Spiky invaders are swimming in from the outer wall to take over the control center and protein factories. Shoot them down before they reach the center!',
        es: 'Invasores con púas entran desde la pared exterior para apoderarse del centro de control y de las fábricas. ¡Dispárales antes de que lleguen!',
      },
      process: {
        en: 'Incoming viruses are racing toward the Nucleus and Ribosomes to hijack replication. Fire defense pulses to neutralize every wave before colonization hits 100%.',
        es: 'Virus entrantes avanzan hacia el núcleo y los ribosomas para secuestrar la maquinaria celular. Dispara pulsos de defensa para neutralizarlos antes de que colonicen la célula.',
      },
    },
    objectiveHint: {
      en: 'Shoot 10 incoming virions before they colonize the Nucleus or Ribosomes.',
      es: 'Dispara a 10 viriones entrantes antes de que colonicen el núcleo o los ribosomas.',
      simple: {
        en: 'Blast 10 invading viruses before they take over the cell!',
        es: '¡Neutraliza 10 virus invasores antes de que se apoderen de la célula!',
      },
      process: {
        en: 'Neutralize 10 viruses before viral colonization reaches 100%.',
        es: 'Neutraliza 10 virus antes de que la colonización llegue al 100 %.',
      },
    },
    victoryMessage: {
      en: 'Invasion repelled! Every virion was neutralized before hijacking the Nucleus or Ribosomes.',
      es: '¡Invasión contenida! Neutralizaste todos los viriones antes de que secuestraran el núcleo o los ribosomas.',
      simple: {
        en: 'The cell is safe! You stopped every invader before it could hijack your factories.',
        es: '¡La célula está a salvo! Detuviste a todos los invasores antes de que tomaran el control.',
      },
      process: {
        en: 'Viral threat cleared! Both the genetic core and protein factories remain uncompromised.',
        es: '¡Amenaza viral despejada! Tanto el núcleo como los ribosomas siguen intactos.',
      },
    },
    defeatMessage: {
      en: 'Virions colonized the Nucleus and Ribosomes. Regroup and launch another defense wave!',
      es: 'Los viriones colonizaron el núcleo y los ribosomas. ¡Reagrúpate e intenta defender la célula de nuevo!',
      simple: {
        en: 'Too many viruses reached the center. Try again and shoot the closest ones first!',
        es: 'Demasiados virus llegaron al centro. ¡Inténtalo de nuevo y dispara primero a los más cercanos!',
      },
      process: {
        en: 'Viral colonization overwhelmed the cell. Retry and prioritize virions closing on the Nucleus.',
        es: 'La colonización viral superó a la célula. Reintenta dando prioridad a los virus cerca del núcleo.',
      },
    },
  },
  radiation_attack: {
    id: 'radiation_attack',
    order: 2,
    accentColor: '#f59e0b',
    spawnPos: { x: 0, y: 11.5, z: 22 },
    spawnYaw: 0,
    title: {
      en: 'Crisis 2: External Radiation & DNA Repair',
      es: 'Crisis 2: Radiación externa y reparación del ADN',
      simple: { en: 'Crisis 2: Shield & Mend the Genetic Manuals', es: 'Crisis 2: Protege y repara el manual genético' },
      process: { en: 'Crisis 2: Deflect Radiation & Repair DNA Breaks', es: 'Crisis 2: Bloquea la radiación y repara el ADN' },
    },
    shortTitle: {
      en: 'Radiation & DNA',
      es: 'Radiación y ADN',
    },
    briefing: {
      en: 'Ionizing radiation beams from outside the cell are striking the Nucleus and fracturing double-stranded DNA. Trigger your Antioxidant Shield [F] to deflect waves and repair 8 DNA breaks before mutation load turns critical!',
      es: 'Haces de radiación ionizante llegan desde el exterior, golpean el núcleo y fracturan el ADN. Activa el escudo antioxidante [F] para frenar las ráfagas y repara 8 roturas de ADN antes de que las mutaciones sean críticas.',
      simple: {
        en: 'Harsh rays from outside are hitting the central vault and tearing pages of the genetic manual! Raise your protective shield [F] and patch 8 glowing tears around the center.',
        es: 'Rayos externos están golpeando la bóveda central y rasgando el manual genético. ¡Activa tu escudo [F] y repara 8 grietas luminosas alrededor del núcleo!',
      },
      process: {
        en: 'External radiation waves are breaking genetic strands inside the Nucleus. Raise the defense shield [F] against incoming beams and repair 8 damaged sites before mutation load reaches 100%.',
        es: 'Ondas de radiación externa están rompiendo hebras en el núcleo. Activa el escudo [F] contra los rayos entrantes y repara 8 puntos dañados antes de que las mutaciones lleguen al 100 %.',
      },
    },
    objectiveHint: {
      en: 'Trigger Shield [F] against incoming rays and repair 8 DNA break sites around the Nucleus.',
      es: 'Activa el escudo [F] ante los rayos entrantes y repara 8 roturas de ADN alrededor del núcleo.',
      simple: {
        en: 'Use Shield [F] to block rays and patch 8 glowing cracks around the central vault!',
        es: '¡Usa el escudo [F] para frenar los rayos y repara 8 grietas luminosas en la bóveda!',
      },
      process: {
        en: 'Deflect radiation waves [F] and mend 8 DNA breaks before mutation load reaches 100%.',
        es: 'Desvía las ondas de radiación [F] y repara 8 roturas antes de que el daño llegue al 100 %.',
      },
    },
    victoryMessage: {
      en: 'Genome stabilized! Your shields and rapid DNA repair prevented permanent mutations.',
      es: '¡Genoma estabilizado! Tus escudos y la rápida reparación del ADN evitaron mutaciones permanentes.',
      simple: {
        en: 'Every tear is mended! The genetic manual is whole and safe again.',
        es: '¡Todas las grietas quedaron reparadas! El manual genético vuelve a estar intacto.',
      },
      process: {
        en: 'Radiation storm survived and all critical DNA breaks have been cleanly stitched back together.',
        es: 'Superaste la tormenta de radiación y todas las roturas críticas del ADN quedaron reparadas.',
      },
    },
    defeatMessage: {
      en: 'Unrepaired radiation breaks pushed mutation load past the safe threshold. Try again with faster shield pulses!',
      es: 'Las roturas sin reparar elevaron demasiado las mutaciones. ¡Inténtalo de nuevo combinando escudo y reparación rápida!',
      simple: {
        en: 'Too many pages tore before they could be patched. Try again and use the shield when rays flash!',
        es: 'Se acumularon demasiadas grietas antes de repararlas. ¡Vuelve a intentarlo usando el escudo ante cada ráfaga!',
      },
      process: {
        en: 'Mutation load reached critical levels. Retry by shielding incoming rays and sealing breaks promptly.',
        es: 'La carga de mutaciones alcanzó el nivel crítico. Reintenta bloqueando los rayos y sellando las roturas rápido.',
      },
    },
  },
  apoptosis_protocol: {
    id: 'apoptosis_protocol',
    order: 3,
    accentColor: '#a855f7',
    spawnPos: { x: -58, y: 12.5, z: 30 },
    spawnYaw: Math.PI * 0.48,
    title: {
      en: 'Crisis 3: Programmed Apoptosis (Prevent Cancer)',
      es: 'Crisis 3: Apoptosis programada (evitar cáncer)',
      simple: { en: 'Crisis 3: Safe Self-Dismantle to Protect the Body', es: 'Crisis 3: Desmontaje seguro para evitar cáncer' },
      process: { en: 'Crisis 3: Trigger Programmed Cell Death (Apoptosis)', es: 'Crisis 3: Activar la muerte celular programada' },
    },
    shortTitle: {
      en: 'Apoptosis vs. Cancer',
      es: 'Apoptosis vs. cáncer',
    },
    briefing: {
      en: 'Irreparable oncogenic mutations threaten uncontrolled cancerous growth. Execute clean apoptosis in 3 stages: (1) Open 4 outer mitochondrial pores to release cytochrome c, (2) Assemble 4 caspase complexes, and (3) Dismantle 4 core structures cleanly!',
      es: 'Mutaciones oncogénicas irreparables amenazan con desatar un crecimiento canceroso sin control. Ejecuta una apoptosis ordenada en 3 pasos: (1) Abre 4 poros en la mitocondria para liberar citocromo c, (2) Ensambla 4 complejos de caspasas y (3) Desmonta 4 estructuras clave.',
      simple: {
        en: 'This cell is too damaged to divide safely—if it keeps growing, it could harm the whole body! Help it shut down cleanly in 3 steps: (1) Open 4 release gates at the power plant, (2) Build 4 tidy recycling crews, and (3) Dismantle 4 cell frames safely.',
        es: 'Esta célula está demasiado dañada para dividirse sin peligro: ¡podría convertirse en cáncer! Ayúdala a desmontarse con orden en 3 pasos: (1) Abre 4 compuertas en la mitocondria, (2) Ensambla 4 equipos de desmontaje y (3) Desarma 4 estructuras de forma segura.',
      },
      process: {
        en: 'Severe damage risks cancerous proliferation. Carry out programmed self-destruction in 3 phases: (1) Open 4 mitochondrial release pores, (2) Assemble 4 demolition enzyme complexes, and (3) Dismantle 4 cellular targets cleanly.',
        es: 'El daño severo amenaza con una división descontrolada. Ejecuta la autodestrucción ordenada en 3 fases: (1) Abre 4 poros mitocondriales de señal, (2) Ensambla 4 complejos desmontadores y (3) Desarma 4 objetivos internos.',
      },
    },
    objectiveHint: {
      en: 'Phase 1: Open mitochondrial pores → Phase 2: Assemble caspases → Phase 3: Cleanly dismantle the cell.',
      es: 'Fase 1: Abrir poros mitocondriales → Fase 2: Ensamblar caspasas → Fase 3: Desmontar la célula.',
      simple: {
        en: '1. Open power-plant gates → 2. Build dismantling crews → 3. Tidy up the cell safely.',
        es: '1. Abrir compuertas de la mitocondria → 2. Armar equipos de desmontaje → 3. Desarmar con orden.',
      },
      process: {
        en: '1. Open mitochondrial pores → 2. Assemble demolition complexes → 3. Dismantle internal targets.',
        es: '1. Abrir poros mitocondriales → 2. Ensamblar complejos desmontadores → 3. Desmontar objetivos.',
      },
    },
    victoryMessage: {
      en: 'Clean apoptosis completed! Mitochondrial pore opening and caspase disassembly packaged the damaged cell safely, preventing cancer.',
      es: '¡Apoptosis completada con limpieza! La apertura mitocondrial y las caspasas empaquetaron la célula dañada sin inflamar el tejido, evitando el cáncer.',
      simple: {
        en: 'Safe shutdown complete! The damaged cell packed itself away neatly so the rest of the body stays healthy and free of cancer.',
        es: '¡Desmontaje seguro completado! La célula dañada se empaquetó con orden para proteger al resto del organismo frente al cáncer.',
      },
      process: {
        en: 'Programmed self-destruction succeeded: mitochondrial signals assembled the dismantling cascade and prevented uncontrolled cancerous growth.',
        es: 'La autodestrucción programada tuvo éxito: las señales mitocondriales activaron la cascada de desmontaje y evitaron un crecimiento canceroso.',
      },
    },
    defeatMessage: {
      en: 'The damaged cell escaped into uncontrolled division! Restart the apoptosis protocol and open the mitochondrial pores faster.',
      es: '¡La célula dañada escapó hacia una división descontrolada! Reinicia el protocolo de apoptosis y abre antes los poros mitocondriales.',
      simple: {
        en: 'The damaged cell began multiplying out of control! Try again and open the power-plant gates quickly.',
        es: '¡La célula dañada empezó a multiplicarse sin control! Inténtalo de nuevo abriendo rápido las compuertas.',
      },
      process: {
        en: 'Uncontrolled proliferation overtook the cell. Retry and trigger the mitochondrial release pores sooner.',
        es: 'La proliferación descontrolada ganó terreno. Reintenta activando antes los poros de liberación mitocondrial.',
      },
    },
  },
};

export const PROBLEM_SCENARIO_LIST: ProblemScenarioMeta[] = [
  PROBLEM_SCENARIOS.viral_invasion,
  PROBLEM_SCENARIOS.radiation_attack,
  PROBLEM_SCENARIOS.apoptosis_protocol,
];

function createVirionActor(seq: number, closerInitial = false): ProblemActor {
  const angle = ((seq * 1.6180339) % 1) * Math.PI * 2;
  const dist = closerInitial ? 78 + (seq % 3) * 14 : 138 + (seq % 4) * 16;
  const targetNucleus = seq % 2 === 0;
  const target = targetNucleus ? PROBLEM_NUCLEUS_POS : PROBLEM_RIBOSOMES_POS;
  const y = 9 + (seq % 4) * 3.8;
  return {
    id: `virion-${seq}`,
    kind: 'virion',
    label: {
      en: targetNucleus ? 'Invading Virion → Nucleus' : 'Invading Virion → Ribosomes',
      es: targetNucleus ? 'Virión invasor → Núcleo' : 'Virión invasor → Ribosomas',
      simple: {
        en: targetNucleus ? 'Invading Virus → Control Center' : 'Invading Virus → Factories',
        es: targetNucleus ? 'Virus invasor → Centro de control' : 'Virus invasor → Fábricas',
      },
      process: {
        en: targetNucleus ? 'Virus targeting Nucleus' : 'Virus targeting Ribosomes',
        es: targetNucleus ? 'Virus rumbo al núcleo' : 'Virus rumbo a ribosomas',
      },
    },
    position: {
      x: target.x + Math.cos(angle) * dist,
      y,
      z: target.z + Math.sin(angle) * dist,
    },
    targetPosition: { ...target },
    radius: 4.8,
    hp: 1,
    maxHp: 1,
    speed: 6.4 + (seq % 3) * 1.1,
    color: '#f43f5e',
    lifeSec: 0,
    active: true,
  };
}

function createDnaBreakActor(seq: number): ProblemActor {
  const angle = (seq / 8) * Math.PI * 2 + 0.35;
  const ringR = 16.5 + (seq % 2) * 5.0;
  const pos: Vec3 = {
    x: PROBLEM_NUCLEUS_POS.x + Math.cos(angle) * ringR,
    y: PROBLEM_NUCLEUS_POS.y + 1.5 + (seq % 3) * 2.4,
    z: PROBLEM_NUCLEUS_POS.z + Math.sin(angle) * ringR,
  };
  return {
    id: `dna-break-${seq}`,
    kind: 'dna_break',
    label: {
      en: 'Radiation DNA Double-Strand Break',
      es: 'Rotura de ADN por radiación',
      simple: { en: 'Glowing Genetic Tear', es: 'Grieta luminosa del manual' },
      process: { en: 'Damaged DNA Site', es: 'Punto dañado de ADN' },
    },
    position: pos,
    targetPosition: { ...pos },
    radius: 4.6,
    hp: 1,
    maxHp: 1,
    speed: 0,
    color: '#f59e0b',
    lifeSec: 0,
    active: true,
  };
}

function createRadiationBeamActor(seq: number): ProblemActor {
  const angle = ((seq * 1.17) % 1) * Math.PI * 2;
  const startR = 195;
  const startPos: Vec3 = {
    x: PROBLEM_NUCLEUS_POS.x + Math.cos(angle) * startR,
    y: 42 + (seq % 3) * 10,
    z: PROBLEM_NUCLEUS_POS.z + Math.sin(angle) * startR,
  };
  return {
    id: `rad-beam-${seq}`,
    kind: 'radiation_beam',
    label: {
      en: 'Incoming Ionizing Radiation Ray',
      es: 'Rayo de radiación ionizante',
      simple: { en: 'Harsh External Ray', es: 'Rayo externo dañino' },
      process: { en: 'External Radiation Beam', es: 'Haz de radiación externa' },
    },
    position: startPos,
    targetPosition: { ...PROBLEM_NUCLEUS_POS },
    radius: 3.5,
    hp: 1,
    maxHp: 1,
    speed: 0,
    color: '#fde047',
    lifeSec: 2.8,
    active: true,
  };
}

function createApoptosisMitoPores(): ProblemActor[] {
  const offsets: Vec3[] = [
    { x: 14, y: 1.5, z: -6 },
    { x: 14, y: 4.5, z: 8 },
    { x: -13, y: 2.5, z: 10 },
    { x: -12, y: 3.5, z: -11 },
  ];
  return offsets.map((off, idx) => {
    const pos = {
      x: PROBLEM_MITO_POS.x + off.x,
      y: PROBLEM_MITO_POS.y + off.y,
      z: PROBLEM_MITO_POS.z + off.z,
    };
    return {
      id: `mito-pore-${idx + 1}`,
      kind: 'mito_pore',
      label: {
        en: `Mitochondrial Outer-Membrane Pore #${idx + 1}`,
        es: `Poro mitocondrial externo n.º ${idx + 1}`,
        simple: {
          en: `Power-Plant Release Gate #${idx + 1}`,
          es: `Compuerta de aviso en la mitocondria #${idx + 1}`,
        },
        process: {
          en: `Mitochondrial Release Pore #${idx + 1}`,
          es: `Poro de liberación mitocondrial #${idx + 1}`,
        },
      },
      position: pos,
      targetPosition: { ...pos },
      radius: 5.2,
      hp: 1,
      maxHp: 1,
      speed: 0,
      color: '#fb923c',
      lifeSec: 0,
      active: true,
    };
  });
}

function createApoptosisCaspaseNodes(): ProblemActor[] {
  const positions: Vec3[] = [
    { x: -64, y: 11.5, z: 14 },
    { x: -48, y: 13.0, z: -8 },
    { x: -34, y: 10.5, z: 24 },
    { x: -24, y: 12.0, z: -20 },
  ];
  return positions.map((pos, idx) => ({
    id: `caspase-node-${idx + 1}`,
    kind: 'caspase_node',
    label: {
      en: `Apoptosome & Caspase Complex #${idx + 1}`,
      es: `Apoptosoma y complejo de caspasas n.º ${idx + 1}`,
      simple: {
        en: `Safe Dismantling Crew #${idx + 1}`,
        es: `Equipo de desmontaje seguro #${idx + 1}`,
      },
      process: {
        en: `Demolition Enzyme Complex #${idx + 1}`,
        es: `Complejo desmontador #${idx + 1}`,
      },
    },
    position: { ...pos },
    targetPosition: { ...pos },
    radius: 5.5,
    hp: 1,
    maxHp: 1,
    speed: 0,
    color: '#c084fc',
    lifeSec: 0,
    active: true,
  }));
}

function createApoptosisDisassemblyNodes(): ProblemActor[] {
  const positions: Vec3[] = [
    { x: -12, y: 11.5, z: -30 },
    { x: 16, y: 12.0, z: -32 },
    { x: 0, y: 13.5, z: -16 },
    { x: 24, y: 10.0, z: 18 },
  ];
  return positions.map((pos, idx) => ({
    id: `disassembly-node-${idx + 1}`,
    kind: 'disassembly_node',
    label: {
      en: `Controlled Caspase Disassembly Target #${idx + 1}`,
      es: `Objetivo de desmontaje por caspasas n.º ${idx + 1}`,
      simple: {
        en: `Cell Frame to Pack Away #${idx + 1}`,
        es: `Estructura celular para empaquetar #${idx + 1}`,
      },
      process: {
        en: `Apoptotic Disassembly Target #${idx + 1}`,
        es: `Objetivo de desmontaje ordenado #${idx + 1}`,
      },
    },
    position: { ...pos },
    targetPosition: { ...pos },
    radius: 5.8,
    hp: 1,
    maxHp: 1,
    speed: 0,
    color: '#38bdf8',
    lifeSec: 0,
    active: true,
  }));
}

export function createProblemsState(scenarioId: ProblemScenarioId): ProblemsSimulationState {
  if (scenarioId === 'viral_invasion') {
    const initialVirions = [
      createVirionActor(1, true),
      createVirionActor(2, true),
      createVirionActor(3, true),
      createVirionActor(4, false),
    ];
    return {
      scenarioId,
      status: 'active',
      elapsedSec: 0,
      score: 0,
      targetScore: 10,
      threatPct: 0,
      integrityPct: 100,
      subPhase: 0,
      shieldActiveSec: 0,
      shieldCooldownSec: 0,
      spawnTimerSec: 0,
      nextActorSeq: 5,
      actors: initialVirions,
      statusBanner: PROBLEM_SCENARIOS.viral_invasion.objectiveHint,
    };
  }

  if (scenarioId === 'radiation_attack') {
    return {
      scenarioId,
      status: 'active',
      elapsedSec: 0,
      score: 0,
      targetScore: 8,
      threatPct: 12,
      integrityPct: 88,
      subPhase: 0,
      shieldActiveSec: 0,
      shieldCooldownSec: 0,
      spawnTimerSec: 1.5,
      nextActorSeq: 4,
      actors: [
        createDnaBreakActor(1),
        createDnaBreakActor(2),
        createRadiationBeamActor(1),
      ],
      statusBanner: PROBLEM_SCENARIOS.radiation_attack.objectiveHint,
    };
  }

  // apoptosis_protocol: 3 stages x 4 nodes = 12 actions total
  return {
    scenarioId,
    status: 'active',
    elapsedSec: 0,
    score: 0,
    targetScore: 12,
    threatPct: 10,
    integrityPct: 90,
    subPhase: 0,
    shieldActiveSec: 0,
    shieldCooldownSec: 0,
    spawnTimerSec: 0,
    nextActorSeq: 5,
    actors: createApoptosisMitoPores(),
    statusBanner: {
      en: 'Stage 1/3: Open all 4 mitochondrial outer-membrane pores to release cytochrome c signals!',
      es: 'Fase 1/3: ¡Abre los 4 poros de la membrana mitocondrial para liberar las señales de citocromo c!',
      simple: {
        en: 'Step 1/3: Open all 4 release gates around the power plant to sound the safe-shutdown alarm!',
        es: 'Paso 1/3: ¡Abre las 4 compuertas de la mitocondria para lanzar la señal de desmontaje seguro!',
      },
      process: {
        en: 'Phase 1/3: Open all 4 mitochondrial pores to release the internal self-destruction signals!',
        es: 'Fase 1/3: ¡Abre los 4 poros mitocondriales para liberar las señales de autodestrucción!',
      },
    },
  };
}

/**
 * Advances the active Problems Mode simulation by `dt` seconds.
 */
export function stepProblemsSimulation(
  state: ProblemsSimulationState,
  rawDt: number
): ProblemsSimulationState {
  if (state.status !== 'active') return state;
  const dt = Math.min(0.1, Math.max(0, rawDt));

  const elapsedSec = state.elapsedSec + dt;
  const shieldActiveSec = Math.max(0, state.shieldActiveSec - dt);
  const shieldCooldownSec = Math.max(0, state.shieldCooldownSec - dt);
  let threatPct = state.threatPct;
  let spawnTimerSec = state.spawnTimerSec + dt;
  let nextActorSeq = state.nextActorSeq;
  let actors = state.actors.map((a) => ({
    ...a,
    position: { ...a.position },
    targetPosition: { ...a.targetPosition },
  }));

  if (state.scenarioId === 'viral_invasion') {
    for (const actor of actors) {
      if (!actor.active || actor.kind !== 'virion') continue;
      actor.lifeSec += dt;
      const dx = actor.targetPosition.x - actor.position.x;
      const dy = actor.targetPosition.y - actor.position.y;
      const dz = actor.targetPosition.z - actor.position.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist <= 9.5) {
        // Virion reached Nucleus or Ribosomes -> colonization surge!
        actor.active = false;
        const dmg = shieldActiveSec > 0 ? 7 : 22;
        threatPct = Math.min(100, threatPct + dmg);
      } else {
        const moveDist = Math.min(dist, actor.speed * dt);
        actor.position.x += (dx / dist) * moveDist;
        actor.position.y += (dy / dist) * moveDist;
        actor.position.z += (dz / dist) * moveDist;
      }
    }
    actors = actors.filter((a) => a.active);
    const activeVirions = actors.filter((a) => a.kind === 'virion').length;
    const remainingNeeded = state.targetScore - state.score;
    if (spawnTimerSec >= 3.2 && activeVirions < Math.min(5, remainingNeeded + 1)) {
      spawnTimerSec = 0;
      actors.push(createVirionActor(nextActorSeq++, false));
    }
  } else if (state.scenarioId === 'radiation_attack') {
    // Active breaks slowly accumulate mutation load over time
    const activeBreaks = actors.filter((a) => a.active && a.kind === 'dna_break');
    const shieldFactor = shieldActiveSec > 0 ? 0.25 : 1.0;
    threatPct = Math.min(100, threatPct + activeBreaks.length * 1.15 * shieldFactor * dt);

    // Expire visual radiation beams
    for (const actor of actors) {
      if (actor.kind === 'radiation_beam') {
        actor.lifeSec -= dt;
        if (actor.lifeSec <= 0) actor.active = false;
      }
    }
    actors = actors.filter((a) => a.active);

    // Periodically fire a fresh external radiation beam that creates a new DNA break if unshielded
    if (spawnTimerSec >= 4.4) {
      spawnTimerSec = 0;
      actors.push(createRadiationBeamActor(nextActorSeq++));
      if (shieldActiveSec > 0) {
        // Shield deflected the radiation wave!
        threatPct = Math.max(0, threatPct - 6);
      } else {
        threatPct = Math.min(100, threatPct + 7.5);
        if (activeBreaks.length < 4) {
          actors.push(createDnaBreakActor(nextActorSeq++));
        }
      }
    }
    // Guarantee at least one break exists while under targetScore so player can always finish
    if (
      actors.filter((a) => a.kind === 'dna_break').length === 0 &&
      state.score < state.targetScore
    ) {
      actors.push(createDnaBreakActor(nextActorSeq++));
    }
  } else if (state.scenarioId === 'apoptosis_protocol') {
    // Uncontrolled oncogenic proliferation risk ticks up gradually until apoptosis completes
    const riskRate = state.subPhase === 0 ? 1.5 : state.subPhase === 1 ? 1.3 : 1.1;
    const shieldFactor = shieldActiveSec > 0 ? 0.35 : 1.0;
    threatPct = Math.min(100, threatPct + riskRate * shieldFactor * dt);

    // Gently float cytochrome c release orbs outward from Mitochondria toward the center
    for (const actor of actors) {
      if (actor.kind === 'cytochrome_orb' && actor.active) {
        actor.lifeSec += dt;
        const dx = actor.targetPosition.x - actor.position.x;
        const dy = actor.targetPosition.y - actor.position.y;
        const dz = actor.targetPosition.z - actor.position.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > 1.5) {
          const step = Math.min(dist, actor.speed * dt);
          actor.position.x += (dx / dist) * step;
          actor.position.y += (dy / dist) * step;
          actor.position.z += (dz / dist) * step;
        }
      }
    }
  }

  const integrityPct = Math.max(0, Math.round(100 - threatPct));
  const status: ProblemsSimulationState['status'] =
    threatPct >= 100 ? 'defeat' : state.status;

  return {
    ...state,
    status,
    elapsedSec,
    threatPct,
    integrityPct,
    shieldActiveSec,
    shieldCooldownSec,
    spawnTimerSec,
    nextActorSeq,
    actors,
  };
}

/**
 * Activates the defensive Shield / Antioxidant / Stabilizer pulse (4s active, 7s cooldown).
 */
export function triggerProblemShield(
  state: ProblemsSimulationState
): ProblemsSimulationState {
  if (state.status !== 'active' || state.shieldCooldownSec > 0) return state;
  return {
    ...state,
    shieldActiveSec: 4.0,
    shieldCooldownSec: 7.0,
    threatPct: Math.max(0, state.threatPct - 4),
    integrityPct: Math.min(100, Math.round(100 - Math.max(0, state.threatPct - 4))),
    statusBanner: {
      en: 'Defense shield active! Incoming cellular damage reduced for 4 seconds.',
      es: '¡Escudo de defensa activo! Daño celular reducido durante 4 segundos.',
      simple: {
        en: 'Protective barrier up! Incoming hits are weakened for 4 seconds.',
        es: '¡Barrera protectora arriba! Los golpes entrantes se debilitan durante 4 segundos.',
      },
      process: {
        en: 'Cellular defense pulse active — incoming threat dampened for 4 seconds.',
        es: 'Pulso de defensa activo: amenaza reducida durante 4 segundos.',
      },
    },
  };
}

/**
 * Interacts with / shoots a specific target actor (or, if actorId is omitted, the nearest interactive target to playerPos).
 */
export function interactWithProblemActor(
  state: ProblemsSimulationState,
  actorId: string | null,
  playerPos?: Vec3
): { nextState: ProblemsSimulationState; hitActor: ProblemActor | null } {
  if (state.status !== 'active') return { nextState: state, hitActor: null };

  const interactiveKinds: ProblemActorKind[] = [
    'virion',
    'dna_break',
    'mito_pore',
    'caspase_node',
    'disassembly_node',
  ];

  let targetIdx = -1;
  if (actorId) {
    targetIdx = state.actors.findIndex(
      (a) => a.id === actorId && a.active && interactiveKinds.includes(a.kind)
    );
  }
  if (targetIdx < 0 && playerPos) {
    let bestDist = Infinity;
    state.actors.forEach((a, idx) => {
      if (!a.active || !interactiveKinds.includes(a.kind)) return;
      const d = Math.hypot(
        a.position.x - playerPos.x,
        a.position.y - playerPos.y,
        a.position.z - playerPos.z
      );
      if (d < bestDist) {
        bestDist = d;
        targetIdx = idx;
      }
    });
  }
  if (targetIdx < 0) return { nextState: state, hitActor: null };

  const hitActor = state.actors[targetIdx];
  const remainingActors = state.actors.filter((_, idx) => idx !== targetIdx);
  const nextScore = state.score + 1;
  let nextSubPhase = state.subPhase;
  let nextActors = remainingActors;
  let nextThreat = Math.max(0, state.threatPct - 4.5);
  let statusBanner = state.statusBanner;

  if (state.scenarioId === 'apoptosis_protocol') {
    if (hitActor.kind === 'mito_pore') {
      // Opening a mitochondrial pore releases glowing cytochrome c alarm orbs into the cytosol!
      for (let k = 0; k < 2; k++) {
        nextActors.push({
          id: `cyto-orb-${hitActor.id}-${k}`,
          kind: 'cytochrome_orb',
          label: {
            en: 'Released Cytochrome c Signal',
            es: 'Señal liberada de citocromo c',
            simple: { en: 'Shutdown Alarm Spark', es: 'Chispa de aviso de desmontaje' },
            process: { en: 'Mitochondrial Release Signal', es: 'Señal liberada por mitocondria' },
          },
          position: { ...hitActor.position },
          targetPosition: {
            x: -46 + k * 14,
            y: 12 + k * 2,
            z: 8 - k * 14,
          },
          radius: 2.2,
          hp: 1,
          maxHp: 1,
          speed: 14,
          color: '#fbbf24',
          lifeSec: 0,
          active: true,
        });
      }
      const poresLeft = nextActors.filter((a) => a.kind === 'mito_pore').length;
      if (poresLeft === 0) {
        nextSubPhase = 1;
        nextActors = [...nextActors, ...createApoptosisCaspaseNodes()];
        statusBanner = {
          en: 'Stage 2/3: Cytochrome c released! Assemble all 4 caspase disassembly complexes toward the cell center.',
          es: 'Fase 2/3: ¡Citocromo c liberado! Ensambla los 4 complejos de caspasas rumbo al centro celular.',
          simple: {
            en: 'Step 2/3: Alarm sparks are out! Now activate all 4 safe dismantling crews floating nearby.',
            es: 'Paso 2/3: ¡Lanzaste la señal! Ahora activa los 4 equipos de desmontaje que flotan cerca.',
          },
          process: {
            en: 'Phase 2/3: Mitochondrial signals released! Assemble all 4 demolition complexes.',
            es: 'Fase 2/3: ¡Señales liberadas! Ensambla los 4 complejos desmontadores.',
          },
        };
      }
    } else if (hitActor.kind === 'caspase_node') {
      const caspasesLeft = nextActors.filter((a) => a.kind === 'caspase_node').length;
      if (caspasesLeft === 0) {
        nextSubPhase = 2;
        nextActors = [...nextActors, ...createApoptosisDisassemblyNodes()];
        statusBanner = {
          en: 'Stage 3/3: Caspase cascade active! Dismantle the final 4 compromised targets cleanly to prevent cancer.',
          es: 'Fase 3/3: ¡Cascada de caspasas activa! Desmonta los 4 objetivos finales con orden para evitar cáncer.',
          simple: {
            en: 'Step 3/3: Crews ready! Dismantle the final 4 cell frames safely so the body stays protected.',
            es: 'Paso 3/3: ¡Equipos listos! Desarma las 4 estructuras finales con seguridad para proteger al cuerpo.',
          },
          process: {
            en: 'Phase 3/3: Disassembly cascade active! Clear the final 4 targets cleanly.',
            es: 'Fase 3/3: ¡Cascada activa! Desmonta con orden los 4 objetivos finales.',
          },
        };
      }
    }
  } else if (state.scenarioId === 'viral_invasion') {
    statusBanner = {
      en: `Virion neutralized! (${nextScore}/${state.targetScore}) Keep guarding the Nucleus and Ribosomes.`,
      es: `¡Virión neutralizado! (${nextScore}/${state.targetScore}) Sigue defendiendo el núcleo y los ribosomas.`,
      simple: {
        en: `Virus blasted! (${nextScore}/${state.targetScore}) Keep protecting the cell center!`,
        es: `¡Virus frenado! (${nextScore}/${state.targetScore}) ¡Sigue protegiendo el centro celular!`,
      },
      process: {
        en: `Virus neutralized (${nextScore}/${state.targetScore}). Intercept the remaining invaders.`,
        es: `Virus neutralizado (${nextScore}/${state.targetScore}). Intercepta a los invasores restantes.`,
      },
    };
  } else if (state.scenarioId === 'radiation_attack') {
    nextThreat = Math.max(0, state.threatPct - 6.5);
    statusBanner = {
      en: `DNA break repaired! (${nextScore}/${state.targetScore}) Stay alert for external radiation waves.`,
      es: `¡Rotura de ADN reparada! (${nextScore}/${state.targetScore}) Atento a nuevas ráfagas de radiación.`,
      simple: {
        en: `Genetic tear mended! (${nextScore}/${state.targetScore}) Keep watching for incoming rays.`,
        es: `¡Grieta reparada! (${nextScore}/${state.targetScore}) Atento a los próximos rayos.`,
      },
      process: {
        en: `DNA site stitched cleanly (${nextScore}/${state.targetScore}). Shield incoming radiation waves.`,
        es: `Rotura sellada (${nextScore}/${state.targetScore}). Bloquea las ondas de radiación entrantes.`,
      },
    };
  }

  const won = nextScore >= state.targetScore;
  const nextState: ProblemsSimulationState = {
    ...state,
    status: won ? 'victory' : 'active',
    score: nextScore,
    subPhase: nextSubPhase,
    threatPct: won ? 0 : nextThreat,
    integrityPct: won ? 100 : Math.max(0, Math.round(100 - nextThreat)),
    actors: won ? [] : nextActors,
    statusBanner: won ? PROBLEM_SCENARIOS[state.scenarioId].victoryMessage : statusBanner,
  };

  return { nextState, hitActor };
}
