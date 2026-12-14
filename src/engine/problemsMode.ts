import type { LocalizedText, ProblemScenarioId, Vec3 } from '../types/game';

export type ProblemActorKind =
  | 'virion'
  | 'radiation_beam'
  | 'dna_break'
  | 'mito_pore'
  | 'cytochrome_orb'
  | 'caspase_node'
  | 'caspase_escort'
  | 'caspase_worker'
  | 'cell_debris'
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
  /** Initial lifetime for rays/beams so 3D visuals can animate travel progress 0..1 */
  maxLifeSec?: number;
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
  defeatReason?: 'timeout' | 'threat';
  elapsedSec: number;
  /** Total time limit in seconds for this crisis (default 60s = 1 minute) */
  timeLimitSec: number;
  /** Countdown seconds remaining before crisis failure animation triggers */
  timeRemainingSec: number;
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

/** Default 1-minute countdown limit for Problems Mode crises */
export const PROBLEM_DEFAULT_TIME_LIMIT_SEC = 60;

// Anchors synchronized with the 10x expanded Living Cell Lobby coordinates
export const PROBLEM_NUCLEUS_POS: Vec3 = { x: 0, y: 9.2, z: -44.2 };
export const PROBLEM_RIBOSOMES_POS: Vec3 = { x: 56.9, y: 6.4, z: 45.8 };
export const PROBLEM_MITO_POS: Vec3 = { x: -98.0, y: 14.5, z: 26.9 };
export const PROBLEM_CYTOSKELETON_POS: Vec3 = { x: -30.0, y: 7.8, z: 44.2 };
export const PROBLEM_ROUGH_ER_POS: Vec3 = { x: 80.6, y: 8.6, z: -42.7 };
export const PROBLEM_LYSOSOME_POS: Vec3 = { x: -96.4, y: 7.2, z: -71.1 };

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
    spawnPos: { x: -58, y: 13.0, z: 34 },
    spawnYaw: Math.PI * 0.44,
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
      en: 'Irreparable mutations threaten cancerous growth. Go to the Mitochondria and open 7 outer-membrane pores so massive waves of cytochrome c flood the cytoplasm and activate executioner caspases. Watch the caspases dismantle the cell, accompany the vanguard to the Nucleus, and dismantle all 5 nuclear targets!',
      es: 'Mutaciones irreparables amenazan con provocar cáncer. Ve a la mitocondria y abre 7 poros en su membrana externa para liberar grandes cantidades de citocromo c y activar las caspasas. Observa cómo desmantelan la célula, acompaña a las caspasas hasta el núcleo y desmantela sus 5 objetivos.',
      simple: {
        en: 'This cell is too damaged to divide safely—if it keeps growing, it could harm the body! Go to the power plant and open 7 release gates to flood the cell with alarm sparks, awaken the dismantling crews, follow them to the control center, and pack away all 5 vault frames safely!',
        es: 'Esta célula está demasiado dañada para dividirse sin peligro: ¡podría convertirse en cáncer! Ve a la mitocondria y abre 7 compuertas para inundar la célula de señales, despertar a los equipos de desmontaje, acompañarlos al centro de control y desarmar sus 5 estructuras.',
      },
      process: {
        en: 'Severe damage risks cancerous proliferation. Open 7 mitochondrial release pores to unleash a massive wave of alarm signals that activates dismantling caspases across the cell, then accompany the vanguard to the Nucleus and dismantle its 5 core structures.',
        es: 'El daño severo amenaza con una división cancerosa. Abre 7 poros en la mitocondria para liberar una oleada masiva de señales que activa las caspasas por toda la célula, luego acompáñalas al núcleo y desmantela sus 5 estructuras.',
      },
    },
    objectiveHint: {
      en: '1. Open 7 mitochondrial pores → Massive cytochrome c flood & caspases → 2. Accompany caspases & dismantle the Nucleus (5).',
      es: '1. Abre 7 poros mitocondriales → Oleada de citocromo c y caspasas → 2. Acompáñalas y desmantela el núcleo (5).',
      simple: {
        en: '1. Open 7 power-plant gates → 2. Follow the dismantling crews to the control center and pack it away!',
        es: '1. Abre 7 compuertas en la mitocondria → 2. Acompaña a los equipos al centro de control y desármalo.',
      },
      process: {
        en: '1. Open 7 mitochondrial pores → 2. Follow the active caspases to the Nucleus and dismantle all 5 targets.',
        es: '1. Abre 7 poros mitocondriales → 2. Acompaña a las caspasas al núcleo y desmantela los 5 objetivos.',
      },
    },
    victoryMessage: {
      en: 'Clean apoptosis completed! Opening the mitochondrial pores unleashed cytochrome c, activated executioner caspases across the cell, and safely dismantled the Nucleus to prevent cancer.',
      es: '¡Apoptosis completada con limpieza! La apertura de los poros liberó citocromo c, activó las caspasas que desmantelaron la célula y desmontó el núcleo con seguridad para evitar el cáncer.',
      simple: {
        en: 'Safe shutdown complete! The power-plant gates sounded the alarm, the crews dismantled the damaged cell and control center neatly, and the body stays safe from cancer.',
        es: '¡Desmontaje seguro completado! Las compuertas lanzaron la señal, los equipos desarmaron la célula y el centro de control con orden y protegieron al cuerpo del cáncer.',
      },
      process: {
        en: 'Programmed self-destruction succeeded: mitochondrial release activated the dismantling caspases, broke down organelles, and cleanly dismantled the Nucleus.',
        es: 'La autodestrucción programada tuvo éxito: la liberación mitocondrial activó las caspasas, desmanteló los orgánulos y desmontó el núcleo con orden.',
      },
    },
    defeatMessage: {
      en: 'The damaged cell escaped into uncontrolled division! Restart the apoptosis protocol and open all 7 mitochondrial pores faster.',
      es: '¡La célula dañada escapó hacia una división descontrolada! Reinicia el protocolo de apoptosis y abre más rápido los 7 poros mitocondriales.',
      simple: {
        en: 'The damaged cell began multiplying out of control! Try again and open all 7 power-plant gates quickly.',
        es: '¡La célula dañada empezó a multiplicarse sin control! Inténtalo de nuevo abriendo rápido las 7 compuertas.',
      },
      process: {
        en: 'Uncontrolled proliferation overtook the cell. Retry and open all 7 mitochondrial release pores sooner.',
        es: 'La proliferación descontrolada ganó terreno. Reintenta abriendo antes los 7 poros mitocondriales.',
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

function createRadiationBeamActor(seq: number, impactPos?: Vec3): ProblemActor {
  const angle = ((seq * 0.6180339887) % 1) * Math.PI * 2;
  const startR = 228;
  const startPos: Vec3 = {
    x: PROBLEM_NUCLEUS_POS.x + Math.cos(angle) * startR,
    y: 52 + (seq % 4) * 11,
    z: PROBLEM_NUCLEUS_POS.z + Math.sin(angle) * startR,
  };
  const target: Vec3 = impactPos
    ? { ...impactPos }
    : {
        x: PROBLEM_NUCLEUS_POS.x + Math.cos(angle) * 14,
        y: PROBLEM_NUCLEUS_POS.y + (seq % 3) * 2.2,
        z: PROBLEM_NUCLEUS_POS.z + Math.sin(angle) * 14,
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
    targetPosition: target,
    radius: 3.5,
    hp: 1,
    maxHp: 1,
    speed: 0,
    color: '#fde047',
    lifeSec: 3.2,
    maxLifeSec: 3.2,
    active: true,
  };
}

function createApoptosisMitoPores(): ProblemActor[] {
  // 7 BAX/BAK outer-membrane pores ringing the Mitochondria so the player clearly opens multiple gates
  const offsets: Vec3[] = [
    { x: 15.5, y: 1.5, z: -2.0 },
    { x: 13.0, y: 4.8, z: 9.5 },
    { x: 3.5, y: 6.2, z: 14.5 },
    { x: -10.5, y: 3.5, z: 12.0 },
    { x: -15.5, y: 1.8, z: -1.5 },
    { x: -9.5, y: 4.5, z: -13.0 },
    { x: 6.5, y: 5.0, z: -13.5 },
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
      radius: 5.0,
      hp: 1,
      maxHp: 1,
      speed: 0,
      color: '#fb923c',
      lifeSec: 0,
      active: true,
    };
  });
}

function createCytochromeBurst(
  origin: Vec3,
  count: number,
  idPrefix: string,
  wideFlood = false
): ProblemActor[] {
  const orbs: ProblemActor[] = [];
  for (let k = 0; k < count; k++) {
    const goldenAngle = ((k * 0.6180339887 + (wideFlood ? 0.13 : 0.05)) % 1) * Math.PI * 2;
    const dist = wideFlood ? 32 + (k % 6) * 20 : 18 + (k % 4) * 10;
    // Bias a rich golden river toward the cell interior & Nucleus while spraying all around the Mitochondria
    const biasToNucleus = wideFlood ? (k % 3 === 0 ? 0.62 : 0.25) : 0.3;
    const rawTargetX = origin.x + Math.cos(goldenAngle) * dist;
    const rawTargetZ = origin.z + Math.sin(goldenAngle) * dist;
    const targetX = rawTargetX * (1 - biasToNucleus) + PROBLEM_NUCLEUS_POS.x * biasToNucleus;
    const targetZ = rawTargetZ * (1 - biasToNucleus) + PROBLEM_NUCLEUS_POS.z * biasToNucleus;
    const targetY = 7.5 + (k % 5) * 3.8;
    orbs.push({
      id: `${idPrefix}-${k}`,
      kind: 'cytochrome_orb',
      label: {
        en: 'Released Cytochrome c Wave',
        es: 'Oleada de citocromo c',
        simple: { en: 'Shutdown Alarm Spark', es: 'Chispa de aviso de desmontaje' },
        process: { en: 'Mitochondrial Release Signal', es: 'Señal liberada por mitocondria' },
      },
      position: {
        x: origin.x + Math.cos(goldenAngle) * 2.2,
        y: origin.y + ((k % 3) - 1) * 1.4,
        z: origin.z + Math.sin(goldenAngle) * 2.2,
      },
      targetPosition: { x: targetX, y: targetY, z: targetZ },
      radius: 1.8,
      hp: 1,
      maxHp: 1,
      speed: wideFlood ? 16 + (k % 5) * 3.2 : 12 + (k % 3) * 2.5,
      color: '#fde047',
      lifeSec: k * 0.27,
      active: true,
    });
  }
  return orbs;
}

function createActivatedCaspases(): ProblemActor[] {
  const caspases: ProblemActor[] = [];

  // 3 Nuclear Escort Caspases: form right outside the Mitochondria and march visibly toward the Nucleus so the player accompanies them!
  const escortStartOffsets: Vec3[] = [
    { x: 16, y: 2.0, z: -10 },
    { x: 22, y: 4.5, z: -2 },
    { x: 14, y: 0.5, z: -18 },
  ];
  const escortNucleusSlots: Vec3[] = [
    { x: PROBLEM_NUCLEUS_POS.x - 14, y: PROBLEM_NUCLEUS_POS.y + 3.5, z: PROBLEM_NUCLEUS_POS.z + 10 },
    { x: PROBLEM_NUCLEUS_POS.x + 14, y: PROBLEM_NUCLEUS_POS.y + 5.0, z: PROBLEM_NUCLEUS_POS.z + 8 },
    { x: PROBLEM_NUCLEUS_POS.x, y: PROBLEM_NUCLEUS_POS.y + 9.0, z: PROBLEM_NUCLEUS_POS.z - 12 },
  ];
  escortStartOffsets.forEach((off, idx) => {
    caspases.push({
      id: `caspase-escort-${idx + 1}`,
      kind: 'caspase_escort',
      label: {
        en: `Active Executioner Caspase → Nucleus #${idx + 1}`,
        es: `Caspasa ejecutora activa → Núcleo n.º ${idx + 1}`,
        simple: {
          en: `Dismantling Crew → Control Center #${idx + 1}`,
          es: `Equipo de desmontaje → Centro de control #${idx + 1}`,
        },
        process: {
          en: `Active Caspase Marching to Nucleus #${idx + 1}`,
          es: `Caspasa activa rumbo al núcleo n.º ${idx + 1}`,
        },
      },
      position: {
        x: PROBLEM_MITO_POS.x + off.x,
        y: PROBLEM_MITO_POS.y + off.y,
        z: PROBLEM_MITO_POS.z + off.z,
      },
      targetPosition: { ...escortNucleusSlots[idx] },
      radius: 3.8,
      hp: 1,
      maxHp: 1,
      speed: 16.5 + idx * 1.4,
      color: '#c084fc',
      lifeSec: idx * 0.9,
      active: true,
    });
  });

  // 4 Cytosolic Demolition Caspases: fan out to visible organelles (Cytoskeleton, Ribosomes, Rough ER, Lysosomes) and visibly dismantle the cell!
  const workerTargets: Array<{ key: string; pos: Vec3 }> = [
    { key: 'cytoskeleton', pos: PROBLEM_CYTOSKELETON_POS },
    { key: 'ribosomes', pos: PROBLEM_RIBOSOMES_POS },
    { key: 'rough_er', pos: PROBLEM_ROUGH_ER_POS },
    { key: 'lysosomes', pos: PROBLEM_LYSOSOME_POS },
  ];
  workerTargets.forEach((wt, idx) => {
    const startAngle = (idx / workerTargets.length) * Math.PI * 2;
    caspases.push({
      id: `caspase-worker-${wt.key}`,
      kind: 'caspase_worker',
      label: {
        en: 'Active Caspase Dismantling Cytoplasm',
        es: 'Caspasa activa desmantelando la célula',
        simple: {
          en: 'Dismantling Crew Packing Cell Frames',
          es: 'Equipo desarmando la célula',
        },
        process: {
          en: 'Active Caspase Breaking Down Organelles',
          es: 'Caspasa desmontando orgánulos celulares',
        },
      },
      position: {
        x: PROBLEM_MITO_POS.x + Math.cos(startAngle) * 18,
        y: PROBLEM_MITO_POS.y + 3 + (idx % 2) * 3,
        z: PROBLEM_MITO_POS.z + Math.sin(startAngle) * 18,
      },
      targetPosition: { ...wt.pos },
      radius: 3.6,
      hp: 1,
      maxHp: 1,
      speed: 24 + idx * 2.5,
      color: '#e879f9',
      lifeSec: idx * 0.7,
      active: true,
    });
  });

  return caspases;
}

function createApoptosisNuclearTargets(): ProblemActor[] {
  // 5 Nuclear Dismantling Targets surrounding and crowning the Nucleus (4 Nuclear Lamina segments + 1 Chromatin Core)
  const specs: Array<{ off: Vec3; nameEn: string; nameEs: string; simpleEn: string; simpleEs: string }> = [
    {
      off: { x: -14.5, y: 2.5, z: 6.0 },
      nameEn: 'Nuclear Lamina Envelope — West',
      nameEs: 'Lámina nuclear — Oeste',
      simpleEn: 'Control Vault Wall — West',
      simpleEs: 'Pared del centro de control — Oeste',
    },
    {
      off: { x: 14.5, y: 3.0, z: 6.0 },
      nameEn: 'Nuclear Lamina Envelope — East',
      nameEs: 'Lámina nuclear — Este',
      simpleEn: 'Control Vault Wall — East',
      simpleEs: 'Pared del centro de control — Este',
    },
    {
      off: { x: 0.0, y: 3.5, z: 15.0 },
      nameEn: 'Nuclear Lamina Envelope — Front',
      nameEs: 'Lámina nuclear — Frente',
      simpleEn: 'Control Vault Gate — Front',
      simpleEs: 'Compuerta del centro de control — Frente',
    },
    {
      off: { x: 0.0, y: 3.0, z: -15.0 },
      nameEn: 'Nuclear Lamina Envelope — Rear',
      nameEs: 'Lámina nuclear — Fondo',
      simpleEn: 'Control Vault Wall — Rear',
      simpleEs: 'Pared del centro de control — Fondo',
    },
    {
      off: { x: 0.0, y: 12.0, z: 0.0 },
      nameEn: 'Nuclear Chromatin Core (Condensation)',
      nameEs: 'Núcleo de cromatina (condensación)',
      simpleEn: 'Central Genetic Core to Pack Away',
      simpleEs: 'Centro genético por empaquetar',
    },
  ];
  return specs.map((sp, idx) => {
    const pos = {
      x: PROBLEM_NUCLEUS_POS.x + sp.off.x,
      y: PROBLEM_NUCLEUS_POS.y + sp.off.y,
      z: PROBLEM_NUCLEUS_POS.z + sp.off.z,
    };
    return {
      id: `disassembly-node-${idx + 1}`,
      kind: 'disassembly_node',
      label: {
        en: sp.nameEn,
        es: sp.nameEs,
        simple: { en: sp.simpleEn, es: sp.simpleEs },
        process: {
          en: `Nuclear Dismantling Target #${idx + 1}`,
          es: `Objetivo nuclear a desmantelar n.º ${idx + 1}`,
        },
      },
      position: pos,
      targetPosition: { ...pos },
      radius: 5.5,
      hp: 1,
      maxHp: 1,
      speed: 0,
      color: '#38bdf8',
      lifeSec: 0,
      active: true,
    };
  });
}

function createApoptoticDebrisBurst(origin: Vec3, count: number, idPrefix: string): ProblemActor[] {
  const debris: ProblemActor[] = [];
  for (let i = 0; i < count; i++) {
    const a = ((i * 2.39996 + origin.x * 0.13) % (Math.PI * 2));
    const r = 10 + (i % 3) * 6;
    debris.push({
      id: `${idPrefix}-${i}`,
      kind: 'cell_debris',
      label: {
        en: 'Sealed Apoptotic Fragment',
        es: 'Fragmento apoptótico sellado',
        simple: { en: 'Packed Cell Parcel', es: 'Paquete celular seguro' },
        process: { en: 'Packaged Cellular Debris', es: 'Fragmento celular empaquetado' },
      },
      position: { ...origin },
      targetPosition: {
        x: origin.x + Math.cos(a) * r,
        y: origin.y + 4.5 + (i % 3) * 3.5,
        z: origin.z + Math.sin(a) * r,
      },
      radius: 1.9,
      hp: 1,
      maxHp: 1,
      speed: 5.2 + (i % 3) * 1.4,
      color: '#38bdf8',
      lifeSec: 7.5,
      maxLifeSec: 7.5,
      active: true,
    });
  }
  return debris;
}

export function createProblemsState(
  scenarioId: ProblemScenarioId,
  timeLimitSec = PROBLEM_DEFAULT_TIME_LIMIT_SEC
): ProblemsSimulationState {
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
      timeLimitSec,
      timeRemainingSec: timeLimitSec,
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
    const break1 = createDnaBreakActor(1);
    const break2 = createDnaBreakActor(2);
    return {
      scenarioId,
      status: 'active',
      elapsedSec: 0,
      timeLimitSec,
      timeRemainingSec: timeLimitSec,
      score: 0,
      targetScore: 8,
      threatPct: 12,
      integrityPct: 88,
      subPhase: 0,
      shieldActiveSec: 0,
      shieldCooldownSec: 0,
      spawnTimerSec: 0.6,
      nextActorSeq: 6,
      actors: [
        break1,
        break2,
        createRadiationBeamActor(1, break1.position),
        createRadiationBeamActor(2, break2.position),
        createRadiationBeamActor(3),
      ],
      statusBanner: PROBLEM_SCENARIOS.radiation_attack.objectiveHint,
    };
  }

  // apoptosis_protocol: 7 mitochondrial pores -> massive cytochrome c flood + active caspases -> 5 nuclear dismantling targets (12 actions total)
  return {
    scenarioId,
    status: 'active',
    elapsedSec: 0,
    timeLimitSec,
    timeRemainingSec: timeLimitSec,
    score: 0,
    targetScore: 12,
    threatPct: 10,
    integrityPct: 90,
    subPhase: 0,
    shieldActiveSec: 0,
    shieldCooldownSec: 0,
    spawnTimerSec: 0,
    nextActorSeq: 8,
    actors: createApoptosisMitoPores(),
    statusBanner: {
      en: 'Phase 1/2: Go to the Mitochondria and open all 7 outer-membrane pores to flood the cell with cytochrome c!',
      es: 'Fase 1/2: ¡Ve a la mitocondria y abre los 7 poros externos para liberar citocromo c en grandes cantidades!',
      simple: {
        en: 'Step 1/2: Go to the power plant and open all 7 release gates to flood the cell with shutdown sparks!',
        es: 'Paso 1/2: ¡Ve a la mitocondria y abre las 7 compuertas para inundar la célula de chispas de desmontaje!',
      },
      process: {
        en: 'Phase 1/2: Open all 7 mitochondrial pores to flood the cytoplasm with activation signals!',
        es: 'Fase 1/2: ¡Abre los 7 poros mitocondriales para inundar el citoplasma de señales de activación!',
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
  const timeRemainingSec = Math.max(0, state.timeRemainingSec - dt);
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

    // Expire visual radiation rays
    for (const actor of actors) {
      if (actor.kind === 'radiation_beam') {
        actor.lifeSec -= dt;
        if (actor.lifeSec <= 0) actor.active = false;
      }
    }
    actors = actors.filter((a) => a.active);

    // Fire dramatic multi-ray ionizing volleys from outside the plasma membrane into the Nucleus!
    if (spawnTimerSec >= 2.6) {
      spawnTimerSec = 0;
      let newBreak: ProblemActor | null = null;
      if (shieldActiveSec > 0) {
        // Shield deflected the radiation volley!
        threatPct = Math.max(0, threatPct - 6);
      } else {
        threatPct = Math.min(100, threatPct + 6.5);
        if (activeBreaks.length < 4) {
          newBreak = createDnaBreakActor(nextActorSeq++);
          actors.push(newBreak);
        }
      }
      // Spawn a visible volley of 2-3 piercing external gamma/UV rays hitting the Nucleus & break site
      const volleyCount = 3;
      for (let v = 0; v < volleyCount; v++) {
        const impact =
          v === 0 && newBreak
            ? newBreak.position
            : activeBreaks[v % Math.max(1, activeBreaks.length)]?.position;
        actors.push(createRadiationBeamActor(nextActorSeq++, impact));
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
    const riskRate = state.subPhase === 0 ? 1.15 : 0.95;
    const shieldFactor = shieldActiveSec > 0 ? 0.35 : 1.0;
    threatPct = Math.min(100, threatPct + riskRate * shieldFactor * dt);

    const newlySpawnedDebris: ProblemActor[] = [];
    let currentDebrisCount = actors.filter((a) => a.active && a.kind === 'cell_debris').length;

    for (const actor of actors) {
      if (!actor.active) continue;

      if (actor.kind === 'cytochrome_orb') {
        // Massive cytochrome c wave floods rapidly out of Mitochondria, then swirls gently in the cytoplasm
        actor.lifeSec += dt;
        const dx = actor.targetPosition.x - actor.position.x;
        const dy = actor.targetPosition.y - actor.position.y;
        const dz = actor.targetPosition.z - actor.position.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > 1.8) {
          const step = Math.min(dist, actor.speed * dt);
          actor.position.x += (dx / dist) * step;
          actor.position.y += (dy / dist) * step + Math.sin(actor.lifeSec * 3.2) * dt * 1.4;
          actor.position.z += (dz / dist) * step;
        } else {
          actor.position.x += Math.cos(actor.lifeSec * 1.4) * dt * 1.6;
          actor.position.y += Math.sin(actor.lifeSec * 1.9) * dt * 0.9;
          actor.position.z += Math.sin(actor.lifeSec * 1.4) * dt * 1.6;
        }
      } else if (actor.kind === 'caspase_escort') {
        // Escort caspases visibly march from the Mitochondria straight to the Nucleus, then orbit & cleave the nuclear envelope!
        actor.lifeSec += dt;
        const dx = actor.targetPosition.x - actor.position.x;
        const dy = actor.targetPosition.y - actor.position.y;
        const dz = actor.targetPosition.z - actor.position.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > 3.5) {
          const step = Math.min(dist, actor.speed * dt);
          actor.position.x += (dx / dist) * step;
          actor.position.y += (dy / dist) * step + Math.sin(actor.lifeSec * 3.8) * dt * 1.1;
          actor.position.z += (dz / dist) * step;
        } else {
          // Arrived at Nucleus: orbit tightly around the nuclear envelope slicing lamina!
          const orbitAngle = actor.lifeSec * 1.35;
          const orbitR = 16.5;
          actor.position.x = PROBLEM_NUCLEUS_POS.x + Math.cos(orbitAngle) * orbitR;
          actor.position.y = PROBLEM_NUCLEUS_POS.y + 4.5 + Math.sin(orbitAngle * 1.7) * 3.5;
          actor.position.z = PROBLEM_NUCLEUS_POS.z + Math.sin(orbitAngle) * orbitR;
        }
      } else if (actor.kind === 'caspase_worker') {
        // Cytosolic demolition caspases fly to organelles (ER, Ribosomes, Cytoskeleton, Lysosomes), orbit them, and shed apoptotic debris!
        actor.lifeSec += dt;
        const dx = actor.targetPosition.x - actor.position.x;
        const dy = actor.targetPosition.y - actor.position.y;
        const dz = actor.targetPosition.z - actor.position.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > 14.0) {
          const step = Math.min(dist, actor.speed * dt);
          actor.position.x += (dx / dist) * step;
          actor.position.y += (dy / dist) * step;
          actor.position.z += (dz / dist) * step;
        } else {
          const orbitAngle = actor.lifeSec * 2.1;
          const orbitR = 11.5;
          actor.position.x = actor.targetPosition.x + Math.cos(orbitAngle) * orbitR;
          actor.position.y = actor.targetPosition.y + 3.5 + Math.sin(orbitAngle * 2.0) * 2.5;
          actor.position.z = actor.targetPosition.z + Math.sin(orbitAngle) * orbitR;
        }
      } else if (actor.kind === 'cell_debris') {
        // Sealed apoptotic bleb fragments drift gently outward & fade
        actor.lifeSec -= dt;
        if (actor.lifeSec <= 0) {
          actor.active = false;
        } else {
          const dx = actor.targetPosition.x - actor.position.x;
          const dy = actor.targetPosition.y - actor.position.y;
          const dz = actor.targetPosition.z - actor.position.z;
          const dist = Math.hypot(dx, dy, dz);
          if (dist > 0.8) {
            const step = Math.min(dist, actor.speed * dt);
            actor.position.x += (dx / dist) * step;
            actor.position.y += (dy / dist) * step;
            actor.position.z += (dz / dist) * step;
          }
        }
      }
    }

    // Periodically shed visible apoptotic debris from active cytosolic demolition caspases
    if (state.subPhase >= 1 && spawnTimerSec >= 1.35 && currentDebrisCount < 24) {
      spawnTimerSec = 0;
      const workers = actors.filter((a) => a.active && a.kind === 'caspase_worker');
      if (workers.length > 0) {
        const w = workers[nextActorSeq % workers.length];
        newlySpawnedDebris.push(
          ...createApoptoticDebrisBurst(w.position, 2, `debris-w-${nextActorSeq++}`)
        );
        currentDebrisCount += 2;
      }
    }

    actors = [...actors.filter((a) => a.active), ...newlySpawnedDebris];
  }

  const integrityPct = Math.max(0, Math.round(100 - threatPct));
  const timedOut = timeRemainingSec <= 0;
  const threatOverwhelmed = threatPct >= 100;
  const status: ProblemsSimulationState['status'] =
    timedOut || threatOverwhelmed ? 'defeat' : state.status;
  const defeatReason: ProblemsSimulationState['defeatReason'] = timedOut
    ? 'timeout'
    : threatOverwhelmed
      ? 'threat'
      : state.defeatReason;

  return {
    ...state,
    status,
    defeatReason,
    elapsedSec,
    timeRemainingSec,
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
      // Opening each mitochondrial pore blasts 4 glowing golden cytochrome c orbs out into the cytosol!
      nextActors = [
        ...nextActors,
        ...createCytochromeBurst(hitActor.position, 4, `cyto-pore-${hitActor.id}`, false),
      ];
      const poresLeft = nextActors.filter((a) => a.kind === 'mito_pore').length;
      const poresOpened = 7 - poresLeft;
      if (poresLeft === 0) {
        // Final pore opens -> MASSIVE cytochrome c flood (+18 orbs = 46 total!) + automatic caspase activation + escort to Nucleus!
        nextSubPhase = 1;
        nextActors = [
          ...nextActors,
          ...createCytochromeBurst(PROBLEM_MITO_POS, 18, `cyto-flood-${state.nextActorSeq}`, true),
          ...createActivatedCaspases(),
          ...createApoptosisNuclearTargets(),
        ];
        statusBanner = {
          en: 'Phase 2/2: Massive cytochrome c flood! Caspases are active and dismantling the cell — accompany them to the Nucleus and dismantle all 5 nuclear targets!',
          es: 'Fase 2/2: ¡Sale citocromo c en grandes cantidades y se activan las caspasas! Mira cómo desmantelan la célula: acompáñalas al núcleo y desmantela sus 5 objetivos.',
          simple: {
            en: 'Step 2/2: Alarm sparks flood the cell and the dismantling crews wake up! Follow them to the control center and pack away all 5 vault frames!',
            es: 'Paso 2/2: ¡Las chispas inundan la célula y despiertan los equipos de desmontaje! Acompáñalos al centro de control y desarma sus 5 estructuras.',
          },
          process: {
            en: 'Phase 2/2: Massive release wave activated dismantling caspases across the cell! Follow the vanguard to the Nucleus and dismantle all 5 targets.',
            es: 'Fase 2/2: ¡La oleada masiva activó las caspasas por toda la célula! Acompáñalas hasta el núcleo y desmantela los 5 objetivos.',
          },
        };
      } else {
        statusBanner = {
          en: `Mitochondrial pore opened! (${poresOpened}/7) Cytochrome c pouring out — open ${poresLeft} more pore${poresLeft === 1 ? '' : 's'}!`,
          es: `¡Poro mitocondrial abierto! (${poresOpened}/7) Sale citocromo c: abre ${poresLeft} poro${poresLeft === 1 ? '' : 's'} más.`,
          simple: {
            en: `Power-plant gate opened! (${poresOpened}/7) Alarm sparks pouring out — open ${poresLeft} more!`,
            es: `¡Compuerta abierta! (${poresOpened}/7) Salen chispas de aviso: abre ${poresLeft} más.`,
          },
          process: {
            en: `Mitochondrial pore opened (${poresOpened}/7). Release signals pouring out — ${poresLeft} left!`,
            es: `Poro mitocondrial abierto (${poresOpened}/7). Señales saliendo: faltan ${poresLeft}.`,
          },
        };
      }
    } else if (hitActor.kind === 'disassembly_node') {
      // Dismantling each nuclear target bursts sealed nuclear apoptotic fragments!
      nextActors = [
        ...nextActors,
        ...createApoptoticDebrisBurst(
          hitActor.position,
          3,
          `debris-nuc-${hitActor.id}`
        ),
      ];
      const nuclearLeft = nextActors.filter((a) => a.kind === 'disassembly_node').length;
      const nuclearDone = 5 - nuclearLeft;
      statusBanner = {
        en: `Nuclear structure dismantled! (${nuclearDone}/5) Stay with the caspases to finish dismantling the Nucleus.`,
        es: `¡Estructura nuclear desmantelada! (${nuclearDone}/5) Sigue con las caspasas hasta desmantelar todo el núcleo.`,
        simple: {
          en: `Control-center frame packed safely! (${nuclearDone}/5) Stay with the crews to finish the vault.`,
          es: `¡Estructura del centro de control empaquetada! (${nuclearDone}/5) Termina el desmontaje con los equipos.`,
        },
        process: {
          en: `Nuclear target cleaved cleanly (${nuclearDone}/5). Complete nuclear dismantling with the caspases.`,
          es: `Objetivo nuclear desmontado (${nuclearDone}/5). Completa el desmontaje del núcleo con las caspasas.`,
        },
      };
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
    const remainingBreaks = nextActors.filter((a) => a.kind === 'dna_break').length;
    if (remainingBreaks === 0 && nextScore < state.targetScore) {
      const freshBreak = createDnaBreakActor(state.nextActorSeq + nextScore);
      nextActors = [
        ...nextActors,
        freshBreak,
        createRadiationBeamActor(state.nextActorSeq + nextScore + 100, freshBreak.position),
      ];
    }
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
