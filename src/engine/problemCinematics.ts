import type { LocalizedText, ProblemScenarioId } from '../types/game';

export type ProblemCinematicOutcome = 'victory' | 'defeat';

export interface ProblemCinematicBeat {
  id: string;
  startFrac: number;
  endFrac: number;
  title: LocalizedText;
  caption: LocalizedText;
}

export interface ProblemCinematicFrame {
  scenarioId: ProblemScenarioId;
  outcome: ProblemCinematicOutcome;
  /** Overall normalized progress 0..1 across action beats + post-finale suspended 360° hold */
  progress: number;
  /** Normalized progress 0..1 across the 3 biological narrative beats (holds at 1.0 during the 360° pan) */
  actionProgress: number;
  /** Normalized progress 0..1 across the suspended post-finale 360° camera pan */
  holdProgress: number;
  /** True while holding the completed final tableau suspended during the slow 360° orbital pan */
  isHolding360: boolean;
  beatIndex: number;
  beat: ProblemCinematicBeat;
  /** 0..1 intensity of dramatic finale effect (shield wave, viral lysis, DNA shatter, apoptotic bodies, tumor growth) */
  climaxFactor: number;
  /** Whether the animation finished and should display the summary/retry card */
  showResultCard: boolean;
}

/** Slow, readable 3-beat finale (14s) followed by a 6s suspended 360° orbital pan before the summary card appears */
export const PROBLEM_CINEMATIC_ACTION_SEC = 14.0;
export const PROBLEM_CINEMATIC_HOLD_SEC = 6.0;
export const PROBLEM_CINEMATIC_DURATION_SEC =
  PROBLEM_CINEMATIC_ACTION_SEC + PROBLEM_CINEMATIC_HOLD_SEC; // 20.0s
export const PROBLEM_CINEMATIC_REDUCED_ACTION_SEC = 6.0;
export const PROBLEM_CINEMATIC_REDUCED_HOLD_SEC = 3.0;
export const PROBLEM_CINEMATIC_REDUCED_SEC =
  PROBLEM_CINEMATIC_REDUCED_ACTION_SEC + PROBLEM_CINEMATIC_REDUCED_HOLD_SEC; // 9.0s

export const PROBLEM_CINEMATIC_BEATS: Record<
  ProblemScenarioId,
  Record<ProblemCinematicOutcome, ProblemCinematicBeat[]>
> = {
  viral_invasion: {
    victory: [
      {
        id: 'viral_win_1',
        startFrac: 0,
        endFrac: 0.36,
        title: {
          en: 'Antiviral Neutralization',
          es: 'Neutralización antiviral',
          simple: { en: 'Invaders Stopped!', es: '¡Invasores frenados!' },
          process: { en: 'Virion Clearance', es: 'Eliminación viral' },
        },
        caption: {
          en: 'The final viral capsids shatter before they can inject genetic material into the Nucleus or hijack cytosolic Ribosomes.',
          es: 'Las últimas cápsides virales se desintegran antes de inyectar su material en el núcleo o secuestrar los ribosomas.',
          simple: {
            en: 'The last spiky invaders break apart before reaching the control center or the protein factories.',
            es: 'Los últimos invasores se deshacen antes de llegar al centro de control o a las fábricas.',
          },
          process: {
            en: 'Every incoming virus is dismantled before hijacking the nucleus or ribosomes.',
            es: 'Todos los virus entrantes se desmantelan antes de secuestrar el núcleo o los ribosomas.',
          },
        },
      },
      {
        id: 'viral_win_2',
        startFrac: 0.36,
        endFrac: 0.72,
        title: {
          en: 'Interferon Defense Wave',
          es: 'Onda defensiva celular',
          simple: { en: 'Protective Wave', es: 'Onda protectora' },
          process: { en: 'Cellular Alert Pulse', es: 'Pulso de alerta celular' },
        },
        caption: {
          en: 'An antiviral wave sweeps from the Nucleus to the plasma membrane, reinforcing receptor gates and clearing remaining debris.',
          es: 'Una onda antiviral recorre la célula desde el núcleo hasta la membrana, reforzando los accesos y limpiando restos.',
          simple: {
            en: 'A bright wave sweeps across the whole cell, locking the outer doors and sweeping away the leftover pieces.',
            es: 'Una onda brillante recorre toda la célula, refuerza las puertas exteriores y limpia los restos.',
          },
          process: {
            en: 'Defense signals radiate from the nucleus to the membrane, fortifying the cell against repeat invasion.',
            es: 'Las señales defensivas viajan del núcleo a la membrana y fortalecen a la célula.',
          },
        },
      },
      {
        id: 'viral_win_3',
        startFrac: 0.72,
        endFrac: 1.0,
        title: {
          en: 'Cell Integrity Restored',
          es: 'Integridad celular restaurada',
          simple: { en: 'Safe and Thriving', es: 'Sana y a salvo' },
          process: { en: 'Homeostasis Restored', es: 'Equilibrio restaurado' },
        },
        caption: {
          en: 'Both the genome and protein synthesis machinery remain completely intact — the cell resumes healthy metabolism.',
          es: 'Tanto el genoma como la maquinaria de síntesis siguen intactos: la célula retoma su vida normal.',
          simple: {
            en: 'The control center and factories are completely safe — the cell goes right back to healthy work!',
            es: 'El centro de control y las fábricas están intactos: ¡la célula vuelve a trabajar normalmente!',
          },
          process: {
            en: 'Nucleus and ribosomes remain uncompromised, allowing normal cellular life to continue.',
            es: 'El núcleo y los ribosomas siguen intactos y la célula recupera su funcionamiento normal.',
          },
        },
      },
    ],
    defeat: [
      {
        id: 'viral_fail_1',
        startFrac: 0,
        endFrac: 0.35,
        title: {
          en: 'Organelle Hijacking',
          es: 'Secuestro de organelos',
          simple: { en: 'Factories Taken Over!', es: '¡Fábricas tomadas!' },
          process: { en: 'Viral Colonization', es: 'Colonización viral' },
        },
        caption: {
          en: 'Virions breach the Nucleus and Ribosomes, reprogramming the cell’s own enzymes to mass-produce viral copies.',
          es: 'Los viriones invaden el núcleo y los ribosomas, reprogramando a la célula para fabricar copias del virus sin parar.',
          simple: {
            en: 'The invaders reach the control center and force the cell’s factories to build dozens of new viruses.',
            es: 'Los invasores toman el centro de control y obligan a las fábricas a construir decenas de nuevos virus.',
          },
          process: {
            en: 'Viruses hijack the nucleus and ribosomes, turning normal protein production into viral replication.',
            es: 'Los virus secuestran núcleo y ribosomas, convirtiendo la célula en una fábrica de virus.',
          },
        },
      },
      {
        id: 'viral_fail_2',
        startFrac: 0.35,
        endFrac: 0.72,
        title: {
          en: 'Explosive Viral Replication',
          es: 'Replicación viral explosiva',
          simple: { en: 'Swarm Multiplying', es: 'Enjambre desbordado' },
          process: { en: 'Virion Accumulation', es: 'Acumulación de copias' },
        },
        caption: {
          en: 'Swarms of newly assembled virions crowd the cytoplasm, draining ATP and stretching the outer plasma membrane.',
          es: 'Enjambres de nuevos viriones saturan el citoplasma, agotan la energía y tensan al límite la membrana plasmática.',
          simple: {
            en: 'A dense swarm of new viruses fills the whole cell and pushes against the outer wall until it strains.',
            es: 'Un enjambre de virus llena toda la célula y empuja la pared exterior hasta ponerla al límite.',
          },
          process: {
            en: 'Newly assembled viruses flood the cytoplasm and press outward against the plasma membrane.',
            es: 'Las copias virales llenan el citoplasma y presionan hacia afuera contra la membrana.',
          },
        },
      },
      {
        id: 'viral_fail_3',
        startFrac: 0.72,
        endFrac: 1.0,
        title: {
          en: 'Cellular Lysis & Spread',
          es: 'Lisis celular y propagación',
          simple: { en: 'Cell Burst!', es: '¡La célula colapsó!' },
          process: { en: 'Lytic Rupture', es: 'Ruptura celular (lisis)' },
        },
        caption: {
          en: 'The plasma membrane ruptures (lysis), releasing newly minted virions into neighboring tissue. Regroup and stop them sooner!',
          es: 'La membrana se rompe (lisis) y libera cientos de viriones hacia las células vecinas. ¡Reintenta detenerlos a tiempo!',
          simple: {
            en: 'The outer wall bursts open and the new viruses escape toward neighboring cells. Try again and intercept them faster!',
            es: 'La pared exterior se rompe y los virus escapan hacia células vecinas. ¡Vuelve a intentarlo más rápido!',
          },
          process: {
            en: 'The cell bursts open, releasing fresh viral particles to infect surrounding cells. Retry with faster interceptions!',
            es: 'La célula se rompe y libera nuevos virus al tejido cercano. ¡Reintenta interceptarlos antes!',
          },
        },
      },
    ],
  },
  radiation_attack: {
    victory: [
      {
        id: 'rad_win_1',
        startFrac: 0,
        endFrac: 0.36,
        title: {
          en: 'Ionizing Rays Deflected',
          es: 'Rayos ionizantes desviados',
          simple: { en: 'Rays Blocked!', es: '¡Rayos bloqueados!' },
          process: { en: 'Radiation Shielding', es: 'Escudo frente a radiación' },
        },
        caption: {
          en: 'The external radiation storm subsides as your antioxidant barrier dissipates the final high-energy rays.',
          es: 'La tormenta de radiación cede mientras tu barrera antioxidante disipa los últimos rayos de alta energía.',
          simple: {
            en: 'The harsh outside rays fade away while your protective shield bounces the last flashes harmlessly aside.',
            es: 'Los rayos externos se apagan mientras tu escudo desvía los últimos destellos sin causar daño.',
          },
          process: {
            en: 'Incoming radiation beams deflect off the cellular shield and fade out.',
            es: 'Los rayos entrantes rebotan en el escudo celular y se desvanecen.',
          },
        },
      },
      {
        id: 'rad_win_2',
        startFrac: 0.36,
        endFrac: 0.72,
        title: {
          en: 'Double-Strand DNA Ligation',
          es: 'Sellado de doble hélice',
          simple: { en: 'Manual Stitched Whole', es: 'Manual reconstruido' },
          process: { en: 'Genome Repair Complete', es: 'Reparación del ADN completa' },
        },
        caption: {
          en: 'Every fractured DNA helix around the Nucleus re-zips cleanly, restoring faithful base-pair matching.',
          es: 'Cada hélice fracturada alrededor del núcleo vuelve a sellarse con precisión, restaurando sus pares de bases.',
          simple: {
            en: 'Every torn genetic ribbon around the center zips smoothly back together with zero missing letters.',
            es: 'Todas las cintas genéticas rasgadas vuelven a unirse con limpieza y sin perder instrucciones.',
          },
          process: {
            en: 'Repaired DNA strands seal smoothly around the nucleus, eliminating mutation hotspots.',
            es: 'Las hebras de ADN reparadas se sellan alrededor del núcleo, eliminando focos de mutación.',
          },
        },
      },
      {
        id: 'rad_win_3',
        startFrac: 0.72,
        endFrac: 1.0,
        title: {
          en: 'Stable Genome Preserved',
          es: 'Genoma estable preservado',
          simple: { en: 'Genetic Blueprint Safe', es: 'Plano genético a salvo' },
          process: { en: 'Zero Critical Mutations', es: 'Sin mutaciones críticas' },
        },
        caption: {
          en: 'With chromosomal integrity preserved, the cell avoids mutagenic damage and stays on a healthy trajectory.',
          es: 'Con los cromosomas intactos, la célula evita mutaciones peligrosas y mantiene su curso saludable.',
          simple: {
            en: 'With every page intact, the cell stays healthy and ready for normal life.',
            es: 'Con todas las páginas intactas, la célula sigue sana y lista para vivir normalmente.',
          },
          process: {
            en: 'Chromosomal stability is restored and the cell remains protected from permanent mutations.',
            es: 'La estabilidad genética se mantiene y la célula queda libre de mutaciones permanentes.',
          },
        },
      },
    ],
    defeat: [
      {
        id: 'rad_fail_1',
        startFrac: 0,
        endFrac: 0.36,
        title: {
          en: 'Relentless Ionizing Barrage',
          es: 'Bombardeo ionizante sin freno',
          simple: { en: 'Rays Break Through!', es: '¡Los rayos atravesaron el escudo!' },
          process: { en: 'Radiation Overload', es: 'Sobrecarga de radiación' },
        },
        caption: {
          en: 'High-energy rays pierce deep into the Nucleus faster than repair enzymes can stitch the shattered strands.',
          es: 'Rayos de alta energía atraviesan el núcleo más rápido de lo que las enzimas pueden coser las hebras rotas.',
          simple: {
            en: 'Too many harsh rays strike the central vault before the torn genetic pages can be patched.',
            es: 'Demasiados rayos golpean la bóveda central antes de poder reparar las páginas rasgadas.',
          },
          process: {
            en: 'Continuous ionizing beams strike the nucleus faster than DNA repair pathways can keep up.',
            es: 'Los haces continuos golpean el núcleo más rápido de lo que las rutas de reparación pueden sellar.',
          },
        },
      },
      {
        id: 'rad_fail_2',
        startFrac: 0.36,
        endFrac: 0.72,
        title: {
          en: 'Chromosomal Shattering',
          es: 'Fragmentación cromosómica',
          simple: { en: 'Broken Instructions', es: 'Instrucciones destrozadas' },
          process: { en: 'Severe DNA Fragmentation', es: 'Fragmentación severa del ADN' },
        },
        caption: {
          en: 'Double-strand breaks misjoin into tangled rearrangements, scrambling tumor-suppressor and growth-control genes.',
          es: 'Las roturas se unen de forma errónea y desordenan los genes que frenan el crecimiento descontrolado.',
          simple: {
            en: 'The torn manual pieces glue back in the wrong order, scrambling the safety brakes of the cell.',
            es: 'Los fragmentos del manual se pegan en desorden y estropean los frenos de seguridad de la célula.',
          },
          process: {
            en: 'Shattered DNA pieces mis-rejoin, creating severe mutations in cell-cycle control.',
            es: 'Los fragmentos de ADN se unen mal y generan mutaciones graves en el control del ciclo celular.',
          },
        },
      },
      {
        id: 'rad_fail_3',
        startFrac: 0.72,
        endFrac: 1.0,
        title: {
          en: 'Genomic Instability & Oncogenic Drift',
          es: 'Inestabilidad genómica y riesgo tumoral',
          simple: { en: 'Cell Damaged Beyond Control', es: 'Célula desestabilizada' },
          process: { en: 'Critical Mutation Threshold', es: 'Umbral crítico de mutación' },
        },
        caption: {
          en: 'Mutation load crosses the point of no return — erratic malignant nodules begin sprouting. Retry before time runs out!',
          es: 'La carga de mutaciones cruza el punto crítico y brotan crecimientos anómalos. ¡Reintenta antes de que se agote el tiempo!',
          simple: {
            en: 'Too many broken rules push the cell into messy, unstable growth. Try again with quicker shields and repairs!',
            es: 'Con demasiadas reglas rotas, la célula empieza a crecer de forma desordenada. ¡Vuelve a intentarlo más rápido!',
          },
          process: {
            en: 'Mutation load surpasses the safe limit, triggering genomic instability. Retry and mend breaks faster!',
            es: 'La carga de mutaciones supera el límite seguro y desestabiliza la célula. ¡Reintenta reparar antes!',
          },
        },
      },
    ],
  },
  apoptosis_protocol: {
    victory: [
      {
        id: 'apop_win_1',
        startFrac: 0,
        endFrac: 0.35,
        title: {
          en: 'Mitochondrial Release & Caspase Cascade',
          es: 'Apertura mitocondrial y cascada de caspasas',
          simple: { en: 'Dismantling Crews Active', es: 'Equipos de desmontaje activos' },
          process: { en: 'Apoptotic Signal Amplification', es: 'Amplificación de la señal apoptótica' },
        },
        caption: {
          en: 'Opened mitochondrial pores flood the cytosol with cytochrome c, spinning up 7-spoke apoptosomes and executioner caspases.',
          es: 'Los poros mitocondriales liberan citocromo c al citosol, activando apoptosomas y caspasas ejecutoras en cadena.',
          simple: {
            en: 'Signals pour out of the power plant and activate tidy dismantling crews across the whole cell.',
            es: 'Las señales salen de la mitocondria y activan a los equipos de desmontaje en toda la célula.',
          },
          process: {
            en: 'Mitochondrial signals ignite the dismantling enzyme cascade throughout the cell.',
            es: 'Las señales mitocondriales activan la cascada desmontadora por toda la célula.',
          },
        },
      },
      {
        id: 'apop_win_2',
        startFrac: 0.35,
        endFrac: 0.72,
        title: {
          en: 'Orderly Cytoskeletal Packaging',
          es: 'Empaquetado ordenado en cuerpos apoptóticos',
          simple: { en: 'Neatly Packed Away', es: 'Empaquetado limpio y seguro' },
          process: { en: 'Apoptotic Body Formation', es: 'Formación de cuerpos apoptóticos' },
        },
        caption: {
          en: 'Caspases fold chromatin and pinch the shrinking cell into sealed apoptotic vesicles without spilling toxic contents.',
          es: 'Las caspasas compactan el material interno y dividen la célula en cápsulas cerradas sin derramar contenido inflamatorio.',
          simple: {
            en: 'The cell shrinks calmly and packs every piece into neat sealed bubbles so nothing spills out.',
            es: 'La célula se encoge con calma y guarda cada parte en cápsulas selladas sin derramar nada.',
          },
          process: {
            en: 'Internal structures condense and package cleanly into sealed vesicles ready for recycling.',
            es: 'Las estructuras internas se compactan y se encierran en vesículas listas para reciclarse.',
          },
        },
      },
      {
        id: 'apop_win_3',
        startFrac: 0.72,
        endFrac: 1.0,
        title: {
          en: 'Cancer Prevented · Tissue Protected',
          es: 'Cáncer evitado · Tejido protegido',
          simple: { en: 'Body Kept Safe!', es: '¡Organismo protegido!' },
          process: { en: 'Clean Apoptosis Complete', es: 'Apoptosis completada con éxito' },
        },
        caption: {
          en: 'Neighboring phagocytes clear the sealed packages cleanly — one cell’s disciplined sacrifice kept the whole organism cancer-free.',
          es: 'Las células limpiadoras recogen los paquetes sin inflamación: el sacrificio ordenado de una célula protegió a todo el organismo del cáncer.',
          simple: {
            en: 'Cleanup cells carry the sealed bubbles away safely — this tidy shutdown stopped cancer before it could ever start!',
            es: 'Las células limpiadoras recogen los paquetes con seguridad: ¡este desmontaje evitó el cáncer antes de empezar!',
          },
          process: {
            en: 'Programmed self-destruction finishes cleanly, preventing mutated cells from multiplying into a tumor.',
            es: 'La autodestrucción ordenada termina limpiamente y evita que las mutaciones formen un tumor.',
          },
        },
      },
    ],
    defeat: [
      {
        id: 'apop_fail_1',
        startFrac: 0,
        endFrac: 0.35,
        title: {
          en: 'Apoptosis Evaded',
          es: 'Apoptosis evadida',
          simple: { en: 'Safety Shutdown Failed!', es: '¡Falló el apagado de seguridad!' },
          process: { en: 'Checkpoint Escape', es: 'Escape del punto de control' },
        },
        caption: {
          en: 'The damaged cell silences mitochondrial shutdown signals before the caspase cascade can complete.',
          es: 'La célula dañada bloquea las señales de apagado mitocondrial antes de que se completen las caspasas.',
          simple: {
            en: 'The damaged cell ignores the shutdown alarm before the dismantling crews can finish their job.',
            es: 'La célula dañada ignora la alarma de desmontaje antes de que los equipos puedan terminar.',
          },
          process: {
            en: 'Mitochondrial shutdown signals fail to lock in, allowing the compromised cell to escape apoptosis.',
            es: 'Las señales mitocondriales no llegan a consolidarse y la célula dañada evade la apoptosis.',
          },
        },
      },
      {
        id: 'apop_fail_2',
        startFrac: 0.35,
        endFrac: 0.72,
        title: {
          en: 'Uncontrolled Oncogenic Division',
          es: 'División oncogénica sin control',
          simple: { en: 'Multiplying Out of Control', es: 'Multiplicación descontrolada' },
          process: { en: 'Runaway Proliferation', es: 'Proliferación descontrolada' },
        },
        caption: {
          en: 'Mutated daughter buds erupt rapidly in irregular clusters, ignoring contact inhibition and stealing local nutrients.',
          es: 'Brotes mutados se multiplican en racimos irregulares, ignorando las señales de freno y acaparando recursos.',
          simple: {
            en: 'Messy, damaged copies sprout in rapid clusters, crowding everything around them without stopping.',
            es: 'Copias dañadas y desordenadas brotan en racimos rápidos que invaden todo el espacio sin frenar.',
          },
          process: {
            en: 'Mutated cells divide chaotically in dense clusters, overriding normal tissue boundaries.',
            es: 'Las células mutadas se dividen sin freno en racimos densos e ignoran los límites normales.',
          },
        },
      },
      {
        id: 'apop_fail_3',
        startFrac: 0.72,
        endFrac: 1.0,
        title: {
          en: 'Tumor Mass Emerging',
          es: 'Masa tumoral en expansión',
          simple: { en: 'Cancerous Cluster Formed', es: 'Brote canceroso formado' },
          process: { en: 'Oncogenic Growth Established', es: 'Crecimiento tumoral establecido' },
        },
        caption: {
          en: 'Without timely apoptosis, a disorganized tumor cluster takes hold. Retry and open the mitochondrial pores before time expires!',
          es: 'Sin una apoptosis a tiempo, se consolida una masa tumoral desorganizada. ¡Reintenta abrir los poros mitocondriales antes de que acabe el tiempo!',
          simple: {
            en: 'Without a quick shutdown, a messy tumor cluster forms. Try again and complete the 3 steps before the timer hits zero!',
            es: 'Sin un desmontaje a tiempo, se forma un racimo tumoral. ¡Reintenta completar los 3 pasos antes de que el reloj llegue a cero!',
          },
          process: {
            en: 'Unchecked division forms a cancerous mass. Retry and finish the apoptosis sequence before the countdown ends!',
            es: 'La división sin freno forma una masa cancerosa. ¡Reintenta completar la apoptosis antes de que termine el tiempo!',
          },
        },
      },
    ],
  },
};

/**
 * Pure evaluator for the 3-beat 3D ending animation (victory OR defeat) of every Problems Mode crisis,
 * followed by a suspended post-finale 360° orbital pan before the result summary card appears.
 */
export function computeProblemCinematicFrame(
  scenarioId: ProblemScenarioId,
  outcome: ProblemCinematicOutcome,
  elapsedSec: number,
  reducedMotion = false
): ProblemCinematicFrame {
  const actionDur = reducedMotion
    ? PROBLEM_CINEMATIC_REDUCED_ACTION_SEC
    : PROBLEM_CINEMATIC_ACTION_SEC;
  const holdDur = reducedMotion
    ? PROBLEM_CINEMATIC_REDUCED_HOLD_SEC
    : PROBLEM_CINEMATIC_HOLD_SEC;
  const duration = actionDur + holdDur;

  const clampedElapsed = Math.max(0, Math.min(duration, elapsedSec));
  const progress = clampedElapsed / Math.max(0.1, duration);
  const actionProgress = Math.max(0, Math.min(1, clampedElapsed / Math.max(0.1, actionDur)));
  const holdProgress =
    clampedElapsed > actionDur
      ? Math.max(0, Math.min(1, (clampedElapsed - actionDur) / Math.max(0.1, holdDur)))
      : 0;
  const showResultCard = progress >= 0.995;
  const isHolding360 = holdProgress > 0 && !showResultCard;

  const beats = PROBLEM_CINEMATIC_BEATS[scenarioId][outcome];

  let beatIndex = beats.length - 1;
  for (let i = 0; i < beats.length; i++) {
    if (actionProgress < beats[i].endFrac || i === beats.length - 1) {
      beatIndex = i;
      break;
    }
  }

  // Smooth dramatic intensity curve peaking cleanly in beats 2-3 and remaining suspended at 1.0 during the 360° pan
  const climaxFactor = Math.min(1, Math.pow(actionProgress, 0.78));
  return {
    scenarioId,
    outcome,
    progress,
    actionProgress,
    holdProgress,
    isHolding360,
    beatIndex,
    beat: beats[beatIndex],
    climaxFactor,
    showResultCard,
  };
}
