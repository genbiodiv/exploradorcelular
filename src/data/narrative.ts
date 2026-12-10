import type { Language, LocalizedText, TerminologyMode } from '../types/game';

export type NarrativeVisualKind =
  | 'life_purpose'
  | 'shrink_molecule'
  | 'cell_world'
  | 'final_division';

export interface NarrativePrologueBeat {
  id: string;
  visualKind: NarrativeVisualKind;
  scaleTag: LocalizedText;
  eyebrow: LocalizedText;
  title: LocalizedText;
  body: Record<TerminologyMode, LocalizedText>;
  highlight: Record<TerminologyMode, LocalizedText>;
}

/**
 * Overarching 4-beat story prologue framing the entire game:
 * Life's purpose (making more life -> making another cell), shrinking down to live
 * like molecules searching for energy, assembling parts, and breaking things down,
 * getting familiar with the living cell environment, and working toward the final mission: cell division.
 */
export const NARRATIVE_PROLOGUE_BEATS: NarrativePrologueBeat[] = [
  {
    id: 'purpose',
    visualKind: 'life_purpose',
    scaleTag: {
      en: 'Chapter I · 1 Living Cell',
      es: 'Capítulo I · Una célula viva',
    },
    eyebrow: {
      en: 'The Purpose of Life',
      es: 'El propósito de la vida',
    },
    title: {
      en: 'Make More Life',
      es: 'Crear más vida',
    },
    body: {
      simple: {
        en: 'You are here to fulfill the oldest purpose of life: making more life. For a single living cell, that means one extraordinary goal—growing, preparing, and creating another living cell.',
        es: 'Estás aquí para cumplir el propósito más antiguo de la vida: crear más vida. Para una célula, eso significa una meta extraordinaria: prepararse y llegar a formar otra célula viva.',
      },
      process: {
        en: 'You are here to fulfill the core purpose of life: creating more life. Inside a living cell, that means preparing every vital system so this single cell can eventually build another complete cell.',
        es: 'Estás aquí para cumplir el propósito esencial de la vida: crear más vida. En una célula, eso implica coordinar cada proceso vital hasta ser capaz de formar otra célula completa.',
      },
      molecular: {
        en: 'You are here to fulfill the fundamental imperative of life: making more life. For a eukaryotic cell, that means sustaining metabolism, signaling, and genome integrity until it can give rise to a new daughter cell.',
        es: 'Estás aquí para cumplir el imperativo fundamental de la vida: generar más vida. Para una célula eucariota, eso significa sostener su metabolismo, su señalización y su genoma hasta dar origen a otra célula hija.',
      },
    },
    highlight: {
      simple: {
        en: 'Your ultimate goal: turn one living cell into two.',
        es: 'Tu gran meta: lograr que una célula viva dé origen a dos.',
      },
      process: {
        en: 'Every workflow you master brings this cell one step closer to creating a new cell.',
        es: 'Cada proceso que domines acerca a esta célula a crear una nueva célula.',
      },
      molecular: {
        en: 'Every molecular pathway converges on a single triumph: reproducing a living cell.',
        es: 'Cada ruta molecular converge en un mismo logro: reproducir una célula viva.',
      },
    },
  },
  {
    id: 'shrink',
    visualKind: 'shrink_molecule',
    scaleTag: {
      en: 'Chapter II · ×100,000 Shrink',
      es: 'Capítulo II · Escala ×100.000',
    },
    eyebrow: {
      en: 'Shrink Down Inside',
      es: 'Hazte pequeño',
    },
    title: {
      en: 'Live Like Molecules in a Cell',
      es: 'Vive como una molécula',
    },
    body: {
      simple: {
        en: 'To understand how a cell pulls this off, you are about to shrink millions of times smaller. Down here, you will live the busy daily life of tiny molecules—hunting for energy, snapping parts together, and breaking down old pieces so nothing goes to waste.',
        es: 'Para entender cómo lo logra, vas a encogerte millones de veces. Aquí dentro vivirás el día a día de las moléculas: buscando energía, juntando piezas y rompiendo lo que sobra para volver a aprovecharlo.',
      },
      process: {
        en: 'To master the cell from the inside, you will shrink to microscopic scale and live among its molecules—searching for energy, assembling working parts, shipping cargo, and breaking down worn-out structures.',
        es: 'Para dominar la célula desde dentro, te harás diminuto y vivirás entre sus moléculas: buscando energía, ensamblando piezas, moviendo cargas y desmontando estructuras dañadas.',
      },
      molecular: {
        en: 'To grasp cellular life firsthand, you will shrink to the nanometer scale and operate like the molecules themselves—foraging for ATP and substrates, assembling macromolecular complexes, and breaking down damaged components for recycling.',
        es: 'Para comprender la vida celular en primera persona, te encogerás hasta la escala nanométrica y actuarás como las propias moléculas: buscando ATP y sustratos, ensamblando complejos y degradando piezas dañadas para reciclarlas.',
      },
    },
    highlight: {
      simple: {
        en: 'Search for energy, put parts together, and break things apart when they wear out.',
        es: 'Busca energía, junta piezas y rompe lo desgastado para darle una nueva vida.',
      },
      process: {
        en: 'Balance energy, raw materials, assembly, and cleanup at every turn.',
        es: 'Equilibra energía, materiales, ensamblaje y reciclaje en cada paso.',
      },
      molecular: {
        en: 'Bioenergetics, macromolecular assembly, and proteostasis—lived from the inside.',
        es: 'Bioenergética, ensamblaje macromolecular y proteostasis vividos desde dentro.',
      },
    },
  },
  {
    id: 'explore',
    visualKind: 'cell_world',
    scaleTag: {
      en: 'Chapter III · 13 Vital Processes',
      es: 'Capítulo III · 13 procesos vitales',
    },
    eyebrow: {
      en: 'Know Your Environment',
      es: 'Familiarízate con el entorno',
    },
    title: {
      en: 'Explore Every Corner of the Cell',
      es: 'Conoce tu nuevo hogar',
    },
    body: {
      simple: {
        en: 'Take time to swim around and get comfortable in this living world. Visit every room, inspect curious structures along the way to bring them to life in color, and talk with the guides waiting at each stop.',
        es: 'Tómate tu tiempo para nadar por aquí y familiarizarte con el entorno. Recorre cada zona, inspecciona las estructuras que encuentres para llenarlas de color y conversa con los guías que te esperan en cada parada.',
      },
      process: {
        en: 'Before the cell can divide, you need to know its interior inside out. Swim freely through the cell, inspect surrounding structures to awaken their color, and learn how all 13 essential processes connect.',
        es: 'Antes de dividir la célula, necesitas conocer bien su interior. Nada con libertad por el entorno, inspecciona las estructuras para devolverles el color y descubre cómo se conectan los 13 procesos esenciales.',
      },
      molecular: {
        en: 'First, orient yourself inside the eukaryotic landscape. Navigate between organelles, inspect non-mission structures like lipid rafts and transport channels to awaken their color, and master all 13 interconnected pathways.',
        es: 'Primero, orienta tu recorrido por el interior eucariota. Navega entre orgánulos, inspecciona estructuras como balsas lipídicas o canales para despertar su color y domina las 13 rutas interconectadas.',
      },
    },
    highlight: {
      simple: {
        en: 'Every room you explore and every job you complete wakes up another part of the cell.',
        es: 'Cada zona que explores y cada tarea que completes despierta una parte nueva de la célula.',
      },
      process: {
        en: 'Explore freely: every structure has a story, and every organelle holds key processes.',
        es: 'Explora sin prisa: cada estructura cuenta una historia y cada orgánulo guarda procesos clave.',
      },
      molecular: {
        en: 'From chromatin to the plasma membrane, every compartment depends on the others.',
        es: 'De la cromatina a la membrana plasmática, ningún compartimento funciona aislado.',
      },
    },
  },
  {
    id: 'division',
    visualKind: 'final_division',
    scaleTag: {
      en: 'Final Mission · 1 → 2 Cells',
      es: 'Misión final · 1 → 2 células',
    },
    eyebrow: {
      en: 'The Final Mission',
      es: 'La misión final',
    },
    title: {
      en: 'Divide and Begin Again',
      es: 'Dividirse para crear otra célula',
    },
    body: {
      simple: {
        en: 'A cell cannot split safely until every system knows its job—making fuel, building parts, fixing leaks, and cleaning up clutter. Once you complete all 13 missions and gather their 13 keepsakes, you will unlock the final mission: dividing into two brand-new living cells.',
        es: 'Una célula no puede dividirse hasta que todo funcione bien: producir energía, construir piezas, reparar fallos y mantener el orden. Cuando completes las 13 misiones y reúnas sus 13 artefactos, desbloquearás la misión final: dividirla en dos células vivas.',
      },
      process: {
        en: 'Cell division is the grand finale—it only succeeds once every supporting process is mastered. Complete all 13 missions and collect all 13 artifacts to trigger the final mission: dividing this cell into two living daughter cells.',
        es: 'La división celular es la gran prueba final: solo funciona cuando dominas todos los procesos que la sostienen. Completa las 13 misiones y reúne los 13 artefactos para activar la misión final: dividir la célula en dos células hijas.',
      },
      molecular: {
        en: 'Mitosis and cytokinesis are the culmination of every cellular pathway. Master all 13 molecular missions—including the genome checkpoint—and collect all 13 relics to launch the final mission: full 3D cell division into two viable daughter cells.',
        es: 'La mitosis y la citocinesis culminan todo el trabajo celular. Domina las 13 misiones moleculares —incluido el control del genoma— y reúne los 13 artefactos para desencadenar la misión final: la división celular en 3D.',
      },
    },
    highlight: {
      simple: {
        en: 'Master all 13 rooms → unlock Cell Division → fulfill life’s purpose.',
        es: 'Domina las 13 misiones → activa la división celular → cumple el propósito de la vida.',
      },
      process: {
        en: '13 processes + 13 artifacts → Final Mission: Cell Division.',
        es: '13 procesos + 13 artefactos → Misión final: División celular.',
      },
      molecular: {
        en: '13 pathways + 13 relics → Final Mission: Mitosis & Cytokinesis.',
        es: '13 rutas + 13 artefactos → Misión final: Mitosis y citocinesis.',
      },
    },
  },
];

export const NARRATIVE_TITLE_HOOK: Record<TerminologyMode, LocalizedText> = {
  simple: {
    en: 'You are here to fulfill life’s purpose: making more life. Shrink down inside a living cell, live like its tiny molecules—hunting for energy, snapping parts together, and breaking things down—until you are ready for the final mission: making another cell.',
    es: 'Estás aquí para cumplir el propósito de la vida: crear más vida. Hazte pequeño y vive dentro de una célula como sus moléculas —buscando energía, juntando piezas y rompiendo lo que sobra— hasta dominar todo para la misión final: formar otra célula.',
  },
  process: {
    en: 'Fulfill life’s core purpose: creating another living cell. Shrink to microscopic scale, explore the cell from within, and master all 13 processes—gathering energy, building parts, and recycling waste—to unlock the final mission: cell division.',
    es: 'Cumple el propósito esencial de la vida: formar otra célula viva. Encógete a escala microscópica, conoce el entorno y domina los 13 procesos —buscando energía, ensamblando piezas y reciclando— para desbloquear la misión final: la división celular.',
  },
  molecular: {
    en: 'Fulfill the fundamental purpose of life: making more life. Shrink to molecular scale inside a living eukaryotic cell—foraging for energy, assembling complexes, and breaking down waste across 13 pathways—until you unlock the final mission: cell division.',
    es: 'Cumple el propósito fundamental de la vida: crear más vida. Encógete a escala molecular dentro de una célula eucariota —buscando energía, ensamblando complejos y reciclando piezas en 13 rutas— hasta desbloquear la misión final: la división celular.',
  },
};

export interface NarrativeProgressSummary {
  phaseLabel: LocalizedText;
  headline: LocalizedText;
  detail: LocalizedText;
  completedCount: number;
  totalMissions: number;
  remainingCount: number;
  progressPct: number;
  readyForFinalMission: boolean;
}

/**
 * Pure narrative arc evaluator connecting mission mastery directly to the overarching goal:
 * preparing the cell to divide and create another living cell.
 */
export function getNarrativeProgressBeat(
  completedCount: number,
  totalMissions: number,
  allCollected: boolean
): NarrativeProgressSummary {
  const safeTotal = Math.max(1, totalMissions);
  const clamped = Math.max(0, Math.min(safeTotal, completedCount));
  const remainingCount = Math.max(0, safeTotal - clamped);
  const progressPct = Math.round((clamped / safeTotal) * 100);

  if (allCollected) {
    return {
      phaseLabel: {
        en: 'Final Mission Ready',
        es: 'Misión final desbloqueada',
      },
      headline: {
        en: 'Ready to divide and make new life!',
        es: '¡Lista para dividirse y crear nueva vida!',
      },
      detail: {
        en: 'You mastered every process in the cell. Trigger Cell Division to split into two living daughter cells.',
        es: 'Ya dominas todos los procesos de la célula. Inicia la división celular para dar origen a dos células hijas.',
      },
      completedCount: clamped,
      totalMissions: safeTotal,
      remainingCount: 0,
      progressPct: 100,
      readyForFinalMission: true,
    };
  }

  if (clamped === 0) {
    return {
      phaseLabel: {
        en: 'Act I · Familiarize Yourself',
        es: 'Acto I · Conoce el entorno',
      },
      headline: {
        en: 'Explore the cell and learn how life works inside.',
        es: 'Explora la célula y descubre cómo funciona la vida por dentro.',
      },
      detail: {
        en: `Swim around to get your bearings, inspect structures, and complete ${safeTotal} processes to unlock the final mission: Cell Division.`,
        es: `Nada para familiarizarte con el entorno, inspecciona estructuras y domina los ${safeTotal} procesos para llegar a la misión final: dividirse.`,
      },
      completedCount: 0,
      totalMissions: safeTotal,
      remainingCount: safeTotal,
      progressPct: 0,
      readyForFinalMission: false,
    };
  }

  if (clamped <= 4) {
    return {
      phaseLabel: {
        en: 'Act II · Molecular Life',
        es: 'Acto II · Vida de molécula',
      },
      headline: {
        en: 'Energy, assembly, and renewal are waking up.',
        es: 'La célula despierta: energía, piezas y reciclaje en marcha.',
      },
      detail: {
        en: `${remainingCount} more processes to understand before this cell is ready to create another cell.`,
        es: `Te faltan ${remainingCount} procesos por dominar antes de que la célula pueda formar otra célula.`,
      },
      completedCount: clamped,
      totalMissions: safeTotal,
      remainingCount,
      progressPct,
      readyForFinalMission: false,
    };
  }

  if (clamped <= 9) {
    return {
      phaseLabel: {
        en: 'Act III · Preparing to Grow',
        es: 'Acto III · Preparando la célula',
      },
      headline: {
        en: 'The cell is thriving—keep connecting every system.',
        es: 'La célula cobra fuerza: sigue conectando cada proceso.',
      },
      detail: {
        en: `Only ${remainingCount} processes remain before you unlock the final mission: Cell Division.`,
        es: `Solo quedan ${remainingCount} procesos para desbloquear la misión final: la división celular.`,
      },
      completedCount: clamped,
      totalMissions: safeTotal,
      remainingCount,
      progressPct,
      readyForFinalMission: false,
    };
  }

  return {
    phaseLabel: {
      en: 'Act IV · Threshold of Division',
      es: 'Acto IV · A punto de dividirse',
    },
    headline: {
      en: 'Almost ready to make another living cell!',
      es: '¡Casi lista para crear otra célula viva!',
    },
    detail: {
      en: `Finish the final ${remainingCount} ${remainingCount === 1 ? 'process' : 'processes'} to unlock Cell Division and fulfill life’s purpose.`,
      es: `Completa ${remainingCount === 1 ? 'el último proceso' : `los últimos ${remainingCount} procesos`} para activar la división celular y cumplir el propósito de la vida.`,
    },
    completedCount: clamped,
    totalMissions: safeTotal,
    remainingCount,
    progressPct,
    readyForFinalMission: false,
  };
}

export const NARRATIVE_DIVISION_CLOSURE: Record<TerminologyMode, LocalizedText> = {
  simple: {
    en: 'You did it—you fulfilled the purpose of life. From living tiny inside one cell—hunting for energy, joining parts, and breaking down old pieces—you brought two healthy new cells into the world.',
    es: 'Lo lograste: cumpliste el propósito de la vida. Después de vivir como una molécula buscando energía, juntando piezas y reciclando lo gastado, diste origen a dos células vivas listas para empezar de nuevo.',
  },
  process: {
    en: 'Purpose fulfilled: life has created more life. Every process you mastered—energy production, building, transport, repair, and recycling—came together so one cell could divide into two complete daughter cells.',
    es: 'Propósito cumplido: la vida ha creado más vida. Cada proceso que dominaste —energía, construcción, transporte, reparación y reciclaje— se unió para que una célula se dividiera en dos células hijas completas.',
  },
  molecular: {
    en: 'Life’s fundamental purpose is fulfilled. By mastering bioenergetics, gene expression, protein folding, trafficking, signaling, proteostasis, and checkpoint fidelity across all 13 pathways, one living cell has faithfully divided into two viable daughter cells.',
    es: 'Has cumplido el propósito fundamental de la vida. Tras dominar la bioenergética, la expresión génica, el plegamiento, el tráfico vesicular, la señalización, la proteostasis y el control del ciclo en las 13 rutas, una célula viva se ha dividido con éxito en dos células hijas.',
  },
};

export function getPrologueBeatCopy(
  beat: NarrativePrologueBeat,
  mode: TerminologyMode,
  lang: Language
): { scaleTag: string; eyebrow: string; title: string; body: string; highlight: string } {
  return {
    scaleTag: beat.scaleTag[lang],
    eyebrow: beat.eyebrow[lang],
    title: beat.title[lang],
    body: beat.body[mode][lang],
    highlight: beat.highlight[mode][lang],
  };
}
