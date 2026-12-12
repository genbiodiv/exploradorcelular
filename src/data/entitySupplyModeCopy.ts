import type {
  LimitingFactorKind,
  LocalizedText,
  MolecularToolId,
  MoleculeEntity,
} from '../types/game';
import type { MissionSideQuestMeta } from './missionSideQuests';

type Bi = { en: string; es: string };

interface EntityCopySpec {
  name: { simple: Bi; process: Bi };
  compartment?: { simple: Bi; process: Bi };
  functionDesc: { simple: Bi; process: Bi };
  partners?: { simple: Bi; process: Bi };
  successMessage: { simple: Bi; process: Bi };
}

interface SupplyCopySpec {
  name: { simple: Bi; process: Bi };
  functionDesc: { simple: Bi; process: Bi };
  why: { simple: Bi; process: Bi };
}

function mergeBi(base: LocalizedText, simple: Bi, process: Bi): LocalizedText {
  return {
    ...base,
    simple: { ...simple },
    process: { ...process },
  };
}

const TOOL_LABEL_SIMPLE: Record<MolecularToolId, Bi> = {
  scanner: { en: 'Look Closer [1]', es: 'Ver de cerca [1]' },
  binder: { en: 'Connect [2]', es: 'Conectar [2]' },
  catalyst: { en: 'Switch / Activate [3]', es: 'Activar / cambiar [3]' },
  chaperone: { en: 'Shape / Fold [4]', es: 'Dar forma [4]' },
  transporter: { en: 'Move / Deliver [5]', es: 'Mover / entregar [5]' },
  degrader: { en: 'Clean & Recycle [6]', es: 'Limpiar y reciclar [6]' },
};

const TOOL_LABEL_PROCESS: Record<MolecularToolId, Bi> = {
  scanner: { en: 'Process Inspector [1]', es: 'Inspector de proceso [1]' },
  binder: { en: 'Assemble / Dock [2]', es: 'Ensamblar / unir [2]' },
  catalyst: { en: 'Run Reaction [3]', es: 'Ejecutar paso [3]' },
  chaperone: { en: 'Guide Folding [4]', es: 'Guiar plegado [4]' },
  transporter: { en: 'Transport Cargo [5]', es: 'Transportar carga [5]' },
  degrader: { en: 'Break Down / Clear [6]', es: 'Desmontar y reciclar [6]' },
};

const SUPPLY_COMPARTMENT: Record<LimitingFactorKind, { simple: Bi; process: Bi }> = {
  atp: {
    simple: { en: 'Outer Ring · Fuel Station', es: 'Circuito exterior · Combustible' },
    process: { en: 'Outer Supply Loop · Cell Energy', es: 'Circuito de suministros · Energía celular' },
  },
  materials: {
    simple: { en: 'Outer Ring · Parts Depot', es: 'Circuito exterior · Bloques' },
    process: { en: 'Outer Supply Loop · Raw Supplies', es: 'Circuito de suministros · Suministros' },
  },
  folding: {
    simple: { en: 'Outer Ring · Folding Support', es: 'Circuito exterior · Plegado' },
    process: { en: 'Outer Supply Loop · Folding Capacity', es: 'Circuito de suministros · Plegado' },
  },
  membrane: {
    simple: { en: 'Outer Ring · Wrapper Supply', es: 'Circuito exterior · Envoltura' },
    process: { en: 'Outer Supply Loop · Membrane Lipids', es: 'Circuito de suministros · Frontera' },
  },
  redox_stress: {
    simple: { en: 'Outer Ring · Calm & Reset', es: 'Circuito exterior · Calma' },
    process: { en: 'Outer Supply Loop · Balance & Relief', es: 'Circuito de suministros · Equilibrio' },
  },
};

function buildWrongToolHint(
  tool: MolecularToolId,
  simpleName: Bi,
  processName: Bi
): { simple: Bi; process: Bi } {
  return {
    simple: {
      en: `Use ${TOOL_LABEL_SIMPLE[tool].en} to work on ${simpleName.en}.`,
      es: `Usa ${TOOL_LABEL_SIMPLE[tool].es} para actuar sobre ${simpleName.es}.`,
    },
    process: {
      en: `Use ${TOOL_LABEL_PROCESS[tool].en} to advance ${processName.en}.`,
      es: `Usa ${TOOL_LABEL_PROCESS[tool].es} para completar ${processName.es}.`,
    },
  };
}

function buildSupplySuccess(entity: MoleculeEntity, simpleName: Bi, processName: Bi): { simple: Bi; process: Bi } {
  const sEn: string[] = [];
  const sEs: string[] = [];
  const pEn: string[] = [];
  const pEs: string[] = [];

  if (entity.atpReward && entity.atpReward > 0) {
    sEn.push(`+${entity.atpReward} Fuel`);
    sEs.push(`+${entity.atpReward} combustible`);
    pEn.push(`+${entity.atpReward} Cell Energy`);
    pEs.push(`+${entity.atpReward} energía celular`);
  }
  if (entity.resourceReward && entity.resourceReward > 0) {
    sEn.push(`+${entity.resourceReward} Parts`);
    sEs.push(`+${entity.resourceReward} bloques`);
    pEn.push(`+${entity.resourceReward} Supplies`);
    pEs.push(`+${entity.resourceReward} suministros`);
  }
  if (entity.foldingLoadDelta && entity.foldingLoadDelta < 0) {
    const val = Math.abs(entity.foldingLoadDelta);
    sEn.push(`+${val} Folding`);
    sEs.push(`+${val} plegado`);
    pEn.push(`+${val} Folding Cap.`);
    pEs.push(`+${val} capacidad de plegado`);
  }
  if (entity.membraneDelta && entity.membraneDelta > 0) {
    sEn.push(`+${entity.membraneDelta} Wrapper`);
    sEs.push(`+${entity.membraneDelta} envoltura`);
    pEn.push(`+${entity.membraneDelta} Membrane`);
    pEs.push(`+${entity.membraneDelta} membrana`);
  }
  if (entity.stressDelta && entity.stressDelta < 0) {
    const val = Math.abs(entity.stressDelta);
    sEn.push(`-${val} Jam`);
    sEs.push(`-${val} atasco`);
    pEn.push(`-${val} Overload`);
    pEs.push(`-${val} sobrecarga`);
  }

  const sTailEn = sEn.length > 0 ? ` (${sEn.join(', ')})` : '';
  const sTailEs = sEs.length > 0 ? ` (${sEs.join(', ')})` : '';
  const pTailEn = pEn.length > 0 ? ` (${pEn.join(', ')})` : '';
  const pTailEs = pEs.length > 0 ? ` (${pEs.join(', ')})` : '';

  return {
    simple: {
      en: `${simpleName.en} refilled your reserves${sTailEn}!`,
      es: `¡${simpleName.es} recargó tus reservas${sTailEs}!`,
    },
    process: {
      en: `${processName.en} replenished cellular reserves${pTailEn}!`,
      es: `¡${processName.es} repuso las reservas celulares${pTailEs}!`,
    },
  };
}

const ATP_RELAY_SPEC: EntityCopySpec = {
  name: {
    simple: { en: 'Nearby Fuel Relay', es: 'Estación cercana de combustible' },
    process: { en: 'Cellular Energy Relay', es: 'Estación de recarga energética' },
  },
  compartment: {
    simple: { en: 'Powerhouse Side Bay', es: 'Bahía de la central de energía' },
    process: { en: 'Energy Supply Branch', es: 'Rama de suministro energético' },
  },
  functionDesc: {
    simple: {
      en: 'An optional fuel booster that quickly refills your cell fuel whenever you run low.',
      es: 'Estación opcional que recarga rápido tu combustible celular cuando te estás quedando sin energía.',
    },
    process: {
      en: 'Auxiliary energy-generation station that replenishes cellular energy reserves between pathway steps.',
      es: 'Estación auxiliar de producción energética que repone reservas de energía entre pasos del proceso.',
    },
  },
  partners: {
    simple: { en: 'Optional fuel recharge station', es: 'Estación opcional de recarga de combustible' },
    process: { en: 'Energy supply relay for active pathways', es: 'Relevo energético para procesos activos' },
  },
  successMessage: {
    simple: { en: 'Fuel tank refilled! Ready to keep going.', es: '¡Combustible recargado! Listo para seguir.' },
    process: { en: 'Cellular energy reserve replenished.', es: 'Reserva de energía celular repuesta.' },
  },
};

const ENTITY_COPY: Record<string, EntityCopySpec> = {
  // === TUTORIAL ===
  'tut-atp-starter': {
    name: {
      simple: { en: 'Practice Fuel Generator', es: 'Generador de combustible de práctica' },
      process: { en: 'Starter Energy Station', es: 'Estación inicial de energía celular' },
    },
    compartment: {
      simple: { en: 'Practice Room · Step 1', es: 'Sala de práctica · Paso 1' },
      process: { en: 'Training Zone · Energy Generation', es: 'Zona de práctica · Producción energética' },
    },
    functionDesc: {
      simple: {
        en: 'Creates fresh fuel packets so every builder and helper in the cell has energy to work.',
        es: 'Fabrica paquetes de combustible fresco para que todos los constructores y asistentes puedan trabajar.',
      },
      process: {
        en: 'Generates usable cellular energy to power downstream assembly, folding, and transport steps.',
        es: 'Produce energía celular utilizable que alimenta el ensamblaje, el plegamiento y el transporte.',
      },
    },
    successMessage: {
      simple: { en: 'Fresh fuel generated! Now head to the builder workbench.', es: '¡Combustible fresco listo! Ahora ve a la mesa de armado.' },
      process: { en: 'Energy production active—ready to power protein assembly.', es: 'Producción energética activa: lista para impulsar el ensamblaje.' },
    },
  },
  'tut-ribosome-bind': {
    name: {
      simple: { en: 'Practice Builder Workbench', es: 'Mesa constructora de práctica' },
      process: { en: 'Training Protein Assembly Station', es: 'Estación de síntesis proteica' },
    },
    compartment: {
      simple: { en: 'Practice Room · Step 2', es: 'Sala de práctica · Paso 2' },
      process: { en: 'Training Zone · Protein Synthesis', es: 'Zona de práctica · Síntesis proteica' },
    },
    functionDesc: {
      simple: {
        en: 'Snaps building blocks together into a new protein chain following an instruction strip.',
        es: 'Une bloques de construcción en cadena para armar una proteína nueva siguiendo una receta.',
      },
      process: {
        en: 'Assembles building blocks into a new polypeptide chain during protein synthesis.',
        es: 'Ensambla bloques constructivos en una nueva cadena proteica durante la síntesis.',
      },
    },
    successMessage: {
      simple: { en: 'New protein chain assembled! Next, give it its right 3D shape.', es: '¡Cadena armada! Ahora dale su forma tridimensional correcta.' },
      process: { en: 'Protein synthesis complete—transferring chain to folding support.', es: 'Síntesis proteica completada: pasando la cadena al plegamiento.' },
    },
  },
  'tut-chaperone-fold': {
    name: {
      simple: { en: 'Practice Shaping Cradle', es: 'Cuna de plegado de práctica' },
      process: { en: 'Training Protein Folding Station', es: 'Estación de plegamiento asistido' },
    },
    compartment: {
      simple: { en: 'Practice Room · Step 3', es: 'Sala de práctica · Paso 3' },
      process: { en: 'Training Zone · Assisted Folding', es: 'Zona de práctica · Plegamiento asistido' },
    },
    functionDesc: {
      simple: {
        en: 'Helps a floppy new chain curl cleanly into a sturdy, working 3D tool.',
        es: 'Ayuda a que una cadena recién hecha tome su forma tridimensional firme para poder trabajar.',
      },
      process: {
        en: 'Guides nascent protein chains into their stable functional three-dimensional structure.',
        es: 'Guía las cadenas recién fabricadas hasta alcanzar su estructura funcional estable.',
      },
    },
    successMessage: {
      simple: { en: 'Perfect 3D shape locked in! Time to pack and deliver it.', es: '¡Forma 3D perfecta! Hora de empacarla y enviarla.' },
      process: { en: 'Protein folded into functional state—ready for vesicular delivery.', es: 'Proteína plegada en estado funcional: lista para el envío.' },
    },
  },
  'tut-vesicle-dock': {
    name: {
      simple: { en: 'Practice Delivery Bubble', es: 'Burbuja de entrega de práctica' },
      process: { en: 'Training Transport Carrier', es: 'Vesícula de transporte celular' },
    },
    compartment: {
      simple: { en: 'Practice Room · Step 4', es: 'Sala de práctica · Paso 4' },
      process: { en: 'Training Zone · Cargo Delivery', es: 'Zona de práctica · Entrega de carga' },
    },
    functionDesc: {
      simple: {
        en: 'Wraps the finished protein inside a travel bubble and carries it to its final spot.',
        es: 'Envuelve la proteína terminada en una burbuja viajera y la lleva hasta su destino final.',
      },
      process: {
        en: 'Packages mature cargo into a transport carrier and docks it at its destination compartment.',
        es: 'Empaqueta la carga madura en una vesícula de transporte y la acopla en su destino.',
      },
    },
    successMessage: {
      simple: { en: 'Delivery complete! You mastered the four steps of cell life.', es: '¡Entrega completada! Ya dominas los cuatro pasos básicos de la célula.' },
      process: { en: 'Transport complete—the four-step training pathway is now coupled!', es: 'Transporte completado: ¡la ruta de cuatro pasos quedó conectada!' },
    },
  },

  // === MISSION 1: FROM GENE TO SIGNAL ===
  'g2s_chromatin': {
    name: {
      simple: { en: 'Locked DNA Recipe Page', es: 'Página cerrada del manual de ADN' },
      process: { en: 'Compacted DNA Region (Gene Access)', es: 'Región compactada de ADN (acceso al gen)' },
    },
    compartment: {
      simple: { en: 'Control Center', es: 'Centro de control' },
      process: { en: 'Gene Control Center · Chromatin', es: 'Centro de control · Cromatina' },
    },
    functionDesc: {
      simple: {
        en: 'Holds the hidden instructions to build a surface antenna, tightly rolled up until unlocked.',
        es: 'Guarda las instrucciones para fabricar una antena de superficie, enrolladas hasta que las abras.',
      },
      process: {
        en: 'Tightly compacted DNA region storing the receptor recipe until chromatin opening makes it accessible.',
        es: 'Región de ADN compactada que almacena la receta del receptor hasta que la apertura permite leerla.',
      },
    },
    successMessage: {
      simple: { en: 'Recipe page opened! Now the copier can read it.', es: '¡Página abierta! Ahora la copiadora puede leer las instrucciones.' },
      process: { en: 'Chromatin opened—the gene region is now accessible for copying.', es: 'Cromatina abierta: la región genética ya es accesible para copiarse.' },
    },
  },
  'g2s_rnapol': {
    name: {
      simple: { en: 'Recipe Copier Station', es: 'Estación copiadora de recetas' },
      process: { en: 'Gene Copying Dock (Transcription)', es: 'Punto de inicio de la transcripción' },
    },
    compartment: {
      simple: { en: 'Control Center', es: 'Centro de control' },
      process: { en: 'Gene Control Center · Transcription', es: 'Centro de control · Transcripción' },
    },
    functionDesc: {
      simple: {
        en: 'Reads the open DNA recipe and prints a portable copy that can travel out of the control center.',
        es: 'Lee la receta abierta del ADN y saca una copia portátil que puede salir del centro de control.',
      },
      process: {
        en: 'Initiates transcription, copying the exposed DNA blueprint into a portable genetic message.',
        es: 'Inicia la transcripción, copiando el plano de ADN abierto en un mensaje genético portátil.',
      },
    },
    successMessage: {
      simple: { en: 'Copier attached! A fresh draft message is rolling out.', es: '¡Copiadora acoplada! Ya está saliendo un borrador del mensaje.' },
      process: { en: 'Transcription launched—a draft genetic message is being synthesized.', es: 'Transcripción iniciada: se está sintetizando el borrador del mensaje.' },
    },
  },
  'g2s_premrna': {
    name: {
      simple: { en: 'Draft Message Strip', es: 'Borrador del mensaje genético' },
      process: { en: 'Unedited Genetic Message (Editing)', es: 'Mensaje genético sin editar (maduración)' },
    },
    compartment: {
      simple: { en: 'Control Center · Editing Desk', es: 'Centro de control · Mesa de edición' },
      process: { en: 'Gene Control Center · Message Editing', es: 'Centro de control · Edición del mensaje' },
    },
    functionDesc: {
      simple: {
        en: 'A raw copy with extra filler pieces that must be trimmed and sealed before leaving safely.',
        es: 'Una copia en borrador con tramos sobrantes que deben recortarse y protegerse antes de salir.',
      },
      process: {
        en: 'Raw genetic transcript requiring end protection and splicing before nuclear export.',
        es: 'Transcrito genético en bruto que requiere protección de extremos y empalme antes de salir.',
      },
    },
    successMessage: {
      simple: { en: 'Draft trimmed and sealed! Ready for the exit door.', es: '¡Borrador recortado y protegido! Listo para cruzar la puerta.' },
      process: { en: 'Message maturation complete—ready for selective nuclear export.', es: 'Maduración del mensaje completada: listo para exportación nuclear.' },
    },
  },
  'g2s_npc': {
    name: {
      simple: { en: 'Control Center Exit Doorway', es: 'Puerta de salida del centro de control' },
      process: { en: 'Nuclear Export Gate', es: 'Compuerta de exportación nuclear' },
    },
    compartment: {
      simple: { en: 'Control Center Border', es: 'Borde del centro de control' },
      process: { en: 'Nuclear Boundary · Export', es: 'Frontera nuclear · Exportación' },
    },
    functionDesc: {
      simple: {
        en: 'Checks finished messages and lets them pass out into the main cell floor.',
        es: 'Revisa los mensajes terminados y los deja salir hacia el interior de la célula.',
      },
      process: {
        en: 'Regulated gateway transferring mature genetic messages from the nucleus into the cell interior.',
        es: 'Compuerta regulada que transfiere mensajes maduros desde el núcleo hacia el interior celular.',
      },
    },
    successMessage: {
      simple: { en: 'Message delivered outside! Next, hand it to a protein builder.', es: '¡Mensaje entregado afuera! Ahora llévalo a un constructor.' },
      process: { en: 'Nuclear export complete—message delivered to protein assembly units.', es: 'Exportación nuclear completada: mensaje entregado a síntesis proteica.' },
    },
  },
  'g2s_ribosome': {
    name: {
      simple: { en: 'Protein Builder Workbench', es: 'Constructor de proteínas' },
      process: { en: 'Protein Assembly Unit (Translation)', es: 'Unidad de síntesis proteica (traducción)' },
    },
    compartment: {
      simple: { en: 'Main Cell Floor', es: 'Interior celular' },
      process: { en: 'Cell Interior · Translation', es: 'Interior celular · Traducción' },
    },
    functionDesc: {
      simple: {
        en: 'Reads the delivered message and begins snapping building blocks into a new antenna chain.',
        es: 'Lee el mensaje recién llegado y empieza a unir piezas para formar la nueva antena.',
      },
      process: {
        en: 'Decodes the exported genetic message and initiates protein synthesis of the new receptor chain.',
        es: 'Decodifica el mensaje exportado e inicia la síntesis proteica de la nueva cadena receptora.',
      },
    },
    successMessage: {
      simple: { en: 'Building started! An address tag is poking out of the new chain.', es: '¡Construcción iniciada! Ya asoma una etiqueta de dirección.' },
      process: { en: 'Translation underway—the emerging chain reveals its workshop targeting tag.', es: 'Traducción en marcha: la cadena naciente expone su etiqueta de destino.' },
    },
  },
  'g2s_srp': {
    name: {
      simple: { en: 'Workshop Address Tag & Guide', es: 'Etiqueta de dirección al taller' },
      process: { en: 'Workshop Targeting Guide', es: 'Guía de direccionamiento al taller' },
    },
    compartment: {
      simple: { en: 'Main Cell Floor → Workshop', es: 'Interior celular → Taller' },
      process: { en: 'Protein Sorting · Workshop Route', es: 'Direccionamiento · Ruta al taller' },
    },
    functionDesc: {
      simple: {
        en: 'Spots the front address label on the growing chain and steers the whole builder to the workshop.',
        es: 'Detecta la etiqueta frontal de la cadena naciente y guía al constructor hasta el taller de proteínas.',
      },
      process: {
        en: 'Recognizes the workshop routing signal on the growing chain and directs docking to the membrane channel.',
        es: 'Reconoce la señal de ruta en la cadena naciente y la dirige hacia el canal de entrada del taller.',
      },
    },
    successMessage: {
      simple: { en: 'Address tag grabbed! Steering straight to the workshop doorway.', es: '¡Etiqueta enganchada! Guiando hacia la entrada del taller.' },
      process: { en: 'Targeting guide coupled—protein chain steered to the workshop entry channel.', es: 'Guía acoplada: la cadena se dirige al canal de entrada del taller.' },
    },
  },
  'g2s_sec61': {
    name: {
      simple: { en: 'Workshop Entry Tunnel', es: 'Túnel de entrada al taller' },
      process: { en: 'Protein Entry Channel (Translocation)', es: 'Canal de entrada al taller (translocación)' },
    },
    compartment: {
      simple: { en: 'Protein Workshop Entrance', es: 'Entrada del taller de proteínas' },
      process: { en: 'Protein Labyrinth · Membrane Entry', es: 'Laberinto proteico · Entrada' },
    },
    functionDesc: {
      simple: {
        en: 'Opens a narrow doorway so the newly built chain can thread safely inside the workshop.',
        es: 'Abre una compuerta estrecha para que la cadena recién hecha entre al taller sin enredarse.',
      },
      process: {
        en: 'Membrane channel threading the newly synthesized chain across the boundary into the folding compartment.',
        es: 'Canal de membrana que introduce la cadena recién sintetizada hacia el interior del compartimento de plegamiento.',
      },
    },
    successMessage: {
      simple: { en: 'Chain threaded into the workshop! Time to shape it.', es: '¡Cadena dentro del taller! Ahora hay que darle forma.' },
      process: { en: 'Translocation complete—protein chain entered the assisted folding space.', es: 'Translocación completada: la cadena ingresó al espacio de plegamiento.' },
    },
  },
  'g2s_chaperone': {
    name: {
      simple: { en: 'Workshop Shaping Station', es: 'Estación de plegado del taller' },
      process: { en: 'Assisted Protein Folding Station', es: 'Estación de plegamiento asistido' },
    },
    compartment: {
      simple: { en: 'Protein Workshop Interior', es: 'Interior del taller de proteínas' },
      process: { en: 'Protein Labyrinth · Assisted Folding', es: 'Laberinto proteico · Plegamiento' },
    },
    functionDesc: {
      simple: {
        en: 'Folding helpers untangle knots and curve the antenna into its sturdy 3D shape.',
        es: 'Asistentes de plegado desenredan nudos y moldean la antena hasta fijar su forma 3D.',
      },
      process: {
        en: 'Quality-control folding station guiding the polypeptide into its stable three-dimensional conformation.',
        es: 'Estación de control de calidad que guía el plegamiento hasta lograr una estructura estable.',
      },
    },
    successMessage: {
      simple: { en: 'Antenna folded cleanly! Ready for final finishing and shipping.', es: '¡Antena bien plegada! Lista para el acabado y envío.' },
      process: { en: 'Assisted folding passed—protein cleared for sorting and maturation.', es: 'Plegamiento asistido aprobado: proteína lista para maduración.' },
    },
  },
  'g2s_golgi': {
    name: {
      simple: { en: 'Finishing & Labeling Hub', es: 'Centro de acabado y etiquetado' },
      process: { en: 'Sorting & Maturation Center (Golgi)', es: 'Centro de maduración y clasificación (Golgi)' },
    },
    compartment: {
      simple: { en: 'Packing & Shipping Hub', es: 'Centro de empaque y envíos' },
      process: { en: 'Sorting & Packaging Center', es: 'Centro de clasificación y empaque' },
    },
    functionDesc: {
      simple: {
        en: 'Adds protective sugar tags and sorts the finished antenna into an outbound delivery bubble.',
        es: 'Añade etiquetas protectoras de azúcar y guarda la antena terminada en una burbuja de envío.',
      },
      process: {
        en: 'Modifies surface tags and sorts mature membrane proteins into outbound transport carriers.',
        es: 'Modifica las marcas superficiales y clasifica las proteínas maduras hacia vesículas de salida.',
      },
    },
    successMessage: {
      simple: { en: 'Finished and labeled! Ready to ride the cell highway.', es: '¡Acabada y etiquetada! Lista para viajar por las autopistas celulares.' },
      process: { en: 'Maturation and sorting complete—loaded for vesicular transport.', es: 'Maduración y clasificación listas: cargada para transporte vesicular.' },
    },
  },
  'g2s_vesicle': {
    name: {
      simple: { en: 'Delivery Bubble on Cell Road', es: 'Burbuja de envío en la autopista' },
      process: { en: 'Outbound Transport Vesicle', es: 'Vesícula de transporte hacia la frontera' },
    },
    compartment: {
      simple: { en: 'Internal Highways', es: 'Autopistas internas' },
      process: { en: 'Structural Transport Tracks', es: 'Rutas de transporte interno' },
    },
    functionDesc: {
      simple: {
        en: 'Carries the new antenna along internal tracks straight to the outer skin of the cell.',
        es: 'Transporta la antena nueva por los rieles internos hasta la envoltura exterior de la célula.',
      },
      process: {
        en: 'Motor-driven transport carrier moving packaged membrane cargo along structural tracks to the cell boundary.',
        es: 'Vesícula impulsada sobre rieles internos que lleva la carga empaquetada hasta la frontera celular.',
      },
    },
    successMessage: {
      simple: { en: 'Bubble merged with the outer skin! The new antenna is installed.', es: '¡Burbuja fusionada con la envoltura! La antena ya está instalada.' },
      process: { en: 'Vesicle fused with the cell boundary—receptor installed on the surface.', es: 'Vesícula fusionada con la frontera: receptor instalado en la superficie.' },
    },
  },
  'g2s_receptor': {
    name: {
      simple: { en: 'New Outer Surface Antenna', es: 'Nueva antena en la envoltura exterior' },
      process: { en: 'Installed Surface Signal Receptor', es: 'Receptor de señales en la superficie' },
    },
    compartment: {
      simple: { en: 'Outer Cell Skin', es: 'Envoltura exterior' },
      process: { en: 'Cell Boundary · Signal Reception', es: 'Frontera celular · Recepción' },
    },
    functionDesc: {
      simple: {
        en: 'Catches an incoming message from outside the cell and flips on an inside alert.',
        es: 'Capta un mensaje llegado del exterior y enciende una alerta hacia el interior de la célula.',
      },
      process: {
        en: 'Surface sensor binding an external signal molecule to initiate intracellular signal relay.',
        es: 'Sensor superficial que capta una señal externa para iniciar la transmisión hacia el interior.',
      },
    },
    successMessage: {
      simple: { en: 'Outside message caught! Now send the alert wave inward.', es: '¡Mensaje exterior captado! Ahora envía la ola de aviso hacia adentro.' },
      process: { en: 'External signal received—triggering internal signal amplification.', es: 'Señal externa recibida: activando la amplificación interna.' },
    },
  },
  'g2s_kinase': {
    name: {
      simple: { en: 'Inside Alert Domino Chain', es: 'Cadena interna de avisos' },
      process: { en: 'Intracellular Signal Relay Cascade', es: 'Cascada de amplificación de señales' },
    },
    compartment: {
      simple: { en: 'Main Cell Floor', es: 'Interior celular' },
      process: { en: 'Cell Interior · Signal Relay', es: 'Interior celular · Transducción' },
    },
    functionDesc: {
      simple: {
        en: 'Passes the alert quickly from one helper to the next all the way back to the control center.',
        es: 'Pasa el aviso rápido de un relevo al siguiente hasta llegar de vuelta al centro de control.',
      },
      process: {
        en: 'Sequential signaling relay amplifying the surface message and routing it toward the nucleus.',
        es: 'Relevo secuencial que amplifica el mensaje superficial y lo dirige hacia el núcleo.',
      },
    },
    successMessage: {
      simple: { en: 'Alert wave reached the control center! One last switch to flip.', es: '¡La ola de aviso llegó al centro de control! Queda activar la respuesta.' },
      process: { en: 'Signal cascade delivered to the nucleus—ready to trigger gene response.', es: 'Cascada entregada al núcleo: lista para activar la respuesta genética.' },
    },
  },
  'g2s_response_gene': {
    name: {
      simple: { en: 'Response Recipe Switch', es: 'Interruptor de receta de respuesta' },
      process: { en: 'Target Response Gene Switch', es: 'Interruptor de respuesta genética' },
    },
    compartment: {
      simple: { en: 'Control Center', es: 'Centro de control' },
      process: { en: 'Gene Control Center · Feedback', es: 'Centro de control · Retroalimentación' },
    },
    functionDesc: {
      simple: {
        en: 'Turns on the cell’s answer to the outside message, closing the full loop from recipe to response.',
        es: 'Enciende la respuesta de la célula al mensaje exterior, cerrando el ciclo completo de principio a fin.',
      },
      process: {
        en: 'Final transcriptional feedback target that adapts cellular gene activity to the received external signal.',
        es: 'Objetivo final de retroalimentación genética que adapta la actividad celular a la señal recibida.',
      },
    },
    successMessage: {
      simple: { en: 'Full loop complete! From hidden recipe to outer antenna and back.', es: '¡Ciclo completo! De una receta guardada a la antena exterior y de vuelta.' },
      process: { en: 'Transcriptional feedback activated—the full gene-to-signal circuit is complete!', es: 'Retroalimentación genética activada: ¡el circuito completo está cerrado!' },
    },
  },
  'g2s_atp_1': ATP_RELAY_SPEC,
  'g2s_atp_2': ATP_RELAY_SPEC,
  'g2s_misfolded_er': {
    name: {
      simple: { en: 'Tangled Protein Clump', es: 'Grumo de proteínas enredadas' },
      process: { en: 'Misfolded Protein Aggregate', es: 'Acumulación de proteínas mal plegadas' },
    },
    compartment: {
      simple: { en: 'Protein Workshop Side Bay', es: 'Taller de proteínas · Limpieza' },
      process: { en: 'Protein Labyrinth · Quality Control', es: 'Laberinto proteico · Control de calidad' },
    },
    functionDesc: {
      simple: {
        en: 'Broken, tangled pieces clogging the workshop—clear them out to lower stress and reclaim parts.',
        es: 'Piezas torcidas y enredadas que atascan el taller: límpialas para bajar el estrés y recuperar bloques.',
      },
      process: {
        en: 'Irreparably misfolded proteins creating folding overload; clearing them restores capacity and recycles materials.',
        es: 'Proteínas mal plegadas que saturan el plegamiento; retirarlas alivia la carga y recicla suministros.',
      },
    },
    successMessage: {
      simple: { en: 'Clump cleared! Workshop stress dropped and parts recovered.', es: '¡Grumo limpiado! Bajó el atasco y recuperaste bloques.' },
      process: { en: 'Aggregate cleared—folding overload reduced and supplies reclaimed.', es: 'Acumulación retirada: bajó la sobrecarga y se recuperaron suministros.' },
    },
  },

  // === MISSION 2: THE SILENT GENE ===
  'sg_heterochromatin': {
    name: {
      simple: { en: 'Locked DNA Book', es: 'Manual de ADN con candados' },
      process: { en: 'Silenced DNA Region (Repressive Marks)', es: 'ADN silenciado (marcas de cierre)' },
    },
    compartment: {
      simple: { en: 'Control Center · Locked Shelf', es: 'Centro de control · Zona cerrada' },
      process: { en: 'Gene Control Center · Gene Silencing', es: 'Centro de control · Silenciamiento' },
    },
    functionDesc: {
      simple: {
        en: 'Chemical padlocks hold this recipe page shut tight. Remove the locks so the spools can loosen.',
        es: 'Candados químicos mantienen cerrada esta página de recetas. Quítalos para poder aflojar los carretes.',
      },
      process: {
        en: 'Compacted DNA carrying silencing marks that block access until enzymatic removal clears the way.',
        es: 'ADN compactado con marcas de cierre que impiden el acceso hasta ser retiradas.',
      },
    },
    successMessage: {
      simple: { en: 'Padlocks removed! Now you can loosen the DNA spools.', es: '¡Candados retirados! Ahora ya puedes aflojar los carretes.' },
      process: { en: 'Silencing marks erased—ready to open the chromatin region.', es: 'Marcas de cierre retiradas: listo para abrir la cromatina.' },
    },
  },
  'sg_hat': {
    name: {
      simple: { en: 'Tightly Wound DNA Spools', es: 'Carretes apretados de ADN' },
      process: { en: 'Chromatin Opening Station', es: 'Estación de apertura de cromatina' },
    },
    compartment: {
      simple: { en: 'Control Center · Unpacking Desk', es: 'Centro de control · Desempaque' },
      process: { en: 'Gene Control Center · DNA Accessibility', es: 'Centro de control · Acceso al gen' },
    },
    functionDesc: {
      simple: {
        en: 'Slides the DNA spools apart so the hidden starting line of the recipe lies flat and readable.',
        es: 'Separa y afloja los carretes del ADN para dejar a la vista el inicio de la receta.',
      },
      process: {
        en: 'Relaxes and slides DNA packaging spools open so regulatory signals can reach the gene start.',
        es: 'Afloja y desplaza el empaquetado del ADN para dejar accesible el inicio del gen.',
      },
    },
    successMessage: {
      simple: { en: 'DNA spools loosened! The recipe page is wide open.', es: '¡Carretes flojos! La página de la receta quedó bien abierta.' },
      process: { en: 'Chromatin opened—the gene start site is now exposed.', es: 'Cromatina abierta: el inicio del gen quedó expuesto.' },
    },
  },
  'sg_enhancer': {
    name: {
      simple: { en: 'Distant Power Booster', es: 'Interruptor de refuerzo lejano' },
      process: { en: 'Long-Range Activation Bridge', es: 'Puente de activación genética a distancia' },
    },
    compartment: {
      simple: { en: 'Control Center · Booster Loop', es: 'Centro de control · Bucle de refuerzo' },
      process: { en: 'Gene Control Center · Activation Loop', es: 'Centro de control · Bucle activador' },
    },
    functionDesc: {
      simple: {
        en: 'Bends a faraway boost switch right onto the starting page to signal full-speed copying.',
        es: 'Dobla un interruptor lejano hasta acercarlo al inicio para dar la señal de copiar a toda marcha.',
      },
      process: {
        en: 'Loops a distant regulatory region into contact with the gene start to amplify activation.',
        es: 'Acerca una región reguladora lejana hasta el inicio del gen para potenciar su activación.',
      },
    },
    successMessage: {
      simple: { en: 'Booster bridged! Now line up the recipe copier.', es: '¡Interruptor acercado! Ahora alinea la copiadora de recetas.' },
      process: { en: 'Long-range activation loop formed—ready to dock the copying machinery.', es: 'Bucle de activación formado: listo para acoplar la maquinaria de copia.' },
    },
  },
  'sg_pic': {
    name: {
      simple: { en: 'Recipe Copier Starting Line', es: 'Línea de salida de la copiadora' },
      process: { en: 'Transcription Start Assembly', es: 'Ensamblaje de inicio de transcripción' },
    },
    compartment: {
      simple: { en: 'Control Center · Start Line', es: 'Centro de control · Inicio' },
      process: { en: 'Gene Control Center · Initiation', es: 'Centro de control · Inicio' },
    },
    functionDesc: {
      simple: {
        en: 'Snaps the recipe copier right onto the exact first letter of the open instruction page.',
        es: 'Coloca la copiadora justo sobre la primera letra de la página recién abierta.',
      },
      process: {
        en: 'Positions and aligns the gene-copying machinery precisely at the transcription start site.',
        es: 'Posiciona y alinea la maquinaria de copia exactamente sobre el inicio del gen.',
      },
    },
    successMessage: {
      simple: { en: 'Copier lined up! Next, release its parking brake.', es: '¡Copiadora alineada! Ahora suelta el freno de arranque.' },
      process: { en: 'Transcription machinery docked—ready for launch release.', es: 'Maquinaria acoplada: lista para recibir la señal de arranque.' },
    },
  },
  'sg_tfiih': {
    name: {
      simple: { en: 'Copier Launch Switch', es: 'Freno y encendido de la copiadora' },
      process: { en: 'Transcription Launch Gate', es: 'Activación y despegue de la copia' },
    },
    compartment: {
      simple: { en: 'Control Center · Launch Gate', es: 'Centro de control · Despegue' },
      process: { en: 'Gene Control Center · Launch Control', es: 'Centro de control · Despegue' },
    },
    functionDesc: {
      simple: {
        en: 'Unzips the DNA zipper slightly and flips the release latch so the copier can roll forward.',
        es: 'Abre un poco la cremallera del ADN y suelta el seguro para que la copiadora avance.',
      },
      process: {
        en: 'Separates the DNA strands locally and triggers release from the start site into active copying.',
        es: 'Separa localmente las hebras de ADN y libera la maquinaria para pasar a la copia activa.',
      },
    },
    successMessage: {
      simple: { en: 'Brake released! Guide the copier down the track.', es: '¡Freno liberado! Guía la copiadora a lo largo de la pista.' },
      process: { en: 'Launch cleared—entering active gene-copying elongation.', es: 'Despegue liberado: iniciando la elongación de la copia.' },
    },
  },
  'sg_elongation': {
    name: {
      simple: { en: 'Active Recipe Copying Track', es: 'Pista de copia de la receta' },
      process: { en: 'Active Transcription Track', es: 'Pista de elongación genética' },
    },
    compartment: {
      simple: { en: 'Control Center · Copying Track', es: 'Centro de control · Pista de copia' },
      process: { en: 'Gene Control Center · Elongation', es: 'Centro de control · Elongación' },
    },
    functionDesc: {
      simple: {
        en: 'Glides smoothly down the unlocked page, printing a fresh copy of the cell’s energy recipe.',
        es: 'Avanza por la página abierta imprimiendo una copia nueva de la receta de energía.',
      },
      process: {
        en: 'Sustains steady gene copying along the open DNA strand to produce a full genetic message.',
        es: 'Mantiene el avance continuo de la transcripción a lo largo del ADN para generar el mensaje completo.',
      },
    },
    successMessage: {
      simple: { en: 'Recipe awakened and copied! The silent gene is active again.', es: '¡Receta despierta y copiada! El gen silencioso volvió a trabajar.' },
      process: { en: 'Active transcription sustained—the silenced gene is now expressed!', es: 'Transcripción activa en marcha: ¡el gen silencioso quedó reactivado!' },
    },
  },
  'sg_atp_node': ATP_RELAY_SPEC,

  // === MISSION 3: THE UNFINISHED MESSAGE ===
  'um_cap': {
    name: {
      simple: { en: 'Unprotected Front of Message', es: 'Frente sin protección del mensaje' },
      process: { en: 'Message Front End (End-Protection)', es: 'Extremo inicial del mensaje (protección)' },
    },
    compartment: {
      simple: { en: 'Control Center · Front Cap', es: 'Centro de control · Tapa frontal' },
      process: { en: 'Gene Control Center · Front Protection', es: 'Centro de control · Protección frontal' },
    },
    functionDesc: {
      simple: {
        en: 'Snaps a sturdy safety helmet onto the front tip of the fresh message so it will not shred.',
        es: 'Coloca una tapa protectora en la punta del mensaje recién copiado para que no se deshaga.',
      },
      process: {
        en: 'Adds a protective front cap that shields the nascent genetic message from breakdown and aids recognition.',
        es: 'Añade una cubierta protectora frontal que evita la degradación del mensaje y facilita su lectura.',
      },
    },
    successMessage: {
      simple: { en: 'Front safety helmet locked on! Now mark the filler sections.', es: '¡Tapa protectora puesta! Ahora marca los tramos sobrantes.' },
      process: { en: 'Front end protected—ready to mark non-coding stretches for editing.', es: 'Extremo inicial protegido: listo para marcar los tramos de edición.' },
    },
  },
  'um_snrnps': {
    name: {
      simple: { en: 'Filler-Cut Guide Markers', es: 'Marcadores de recorte del mensaje' },
      process: { en: 'Editing Boundary Recognition', es: 'Reconocimiento de límites de corte' },
    },
    compartment: {
      simple: { en: 'Control Center · Editing Markers', es: 'Centro de control · Marcadores' },
      process: { en: 'Gene Control Center · Splice Marking', es: 'Centro de control · Marcado de corte' },
    },
    functionDesc: {
      simple: {
        en: 'Pins clear markers at both ends of every filler stretch so the scissors cut in the exact spot.',
        es: 'Coloca marcas exactas al inicio y al final de cada tramo sobrante para cortar sin fallar.',
      },
      process: {
        en: 'Identifies exact boundaries between coding and non-coding stretches before message editing begins.',
        es: 'Identifica los límites exactos entre tramos útiles y sobrantes antes de iniciar el corte y empalme.',
      },
    },
    successMessage: {
      simple: { en: 'Cut lines marked cleanly! Bring in the editing scissors.', es: '¡Líneas de corte marcadas! Ahora recorta y pega el mensaje.' },
      process: { en: 'Editing boundaries aligned—ready to execute splicing.', es: 'Límites de edición alineados: listo para ejecutar el empalme.' },
    },
  },
  'um_splice': {
    name: {
      simple: { en: 'Message Scissors & Tape Station', es: 'Tijeras y cinta de edición' },
      process: { en: 'Message Editing Core (Splicing)', es: 'Núcleo de corte y empalme' },
    },
    compartment: {
      simple: { en: 'Control Center · Editing Core', es: 'Centro de control · Edición' },
      process: { en: 'Gene Control Center · Splicing', es: 'Centro de control · Corte y empalme' },
    },
    functionDesc: {
      simple: {
        en: 'Snips out filler pieces and tapes the useful instructions together into one smooth message.',
        es: 'Recorta las partes sobrantes y pega las instrucciones útiles en un solo mensaje continuo.',
      },
      process: {
        en: 'Removes non-coding stretches and joins the coding segments into a coherent, readable message.',
        es: 'Elimina los tramos sobrantes y une los segmentos codificantes en un mensaje coherente.',
      },
    },
    successMessage: {
      simple: { en: 'Filler removed and pages taped cleanly! Now shield the back end.', es: '¡Sobrantes recortados y páginas unidas! Ahora protege el final.' },
      process: { en: 'Splicing complete—proceeding to back-end stabilization.', es: 'Corte y empalme completados: pasando a estabilizar el final.' },
    },
  },
  'um_polya': {
    name: {
      simple: { en: 'Back-End Shield Builder', es: 'Escudo protector del final' },
      process: { en: 'Back-End Stabilization Station', es: 'Estabilización del extremo final' },
    },
    compartment: {
      simple: { en: 'Control Center · Back Shield', es: 'Centro de control · Escudo final' },
      process: { en: 'Gene Control Center · Stabilization', es: 'Centro de control · Estabilización' },
    },
    functionDesc: {
      simple: {
        en: 'Adds a long protective tail at the end of the message so it lasts long enough to be read many times.',
        es: 'Añade una cola protectora al final del mensaje para que aguante intacto durante el viaje.',
      },
      process: {
        en: 'Cleaves and seals the back end with a stabilizing tail that extends message lifespan.',
        es: 'Recorta y sella el extremo final con una cola estabilizadora que prolonga la vida del mensaje.',
      },
    },
    successMessage: {
      simple: { en: 'Back shield attached! Now stamp its exit pass.', es: '¡Escudo final añadido! Ahora sella su pase de salida.' },
      process: { en: 'Back end stabilized—ready to attach the nuclear export pass.', es: 'Extremo final estabilizado: listo para el pase de exportación.' },
    },
  },
  'um_nxf1': {
    name: {
      simple: { en: 'Exit-Pass Stamping Desk', es: 'Mesa de pase de salida' },
      process: { en: 'Nuclear Export Tagging', es: 'Etiquetado de exportación nuclear' },
    },
    compartment: {
      simple: { en: 'Control Center · Exit Check', es: 'Centro de control · Control de salida' },
      process: { en: 'Gene Control Center · Export Licensing', es: 'Centro de control · Autorización' },
    },
    functionDesc: {
      simple: {
        en: 'Checks that both ends are sealed and filler is gone, then stamps the pass to cross the doorway.',
        es: 'Comprueba que ambos extremos estén protegidos y sin sobrantes, y sella el pase para salir.',
      },
      process: {
        en: 'Attaches export adaptors only to fully edited messages so incomplete drafts stay inside.',
        es: 'Acopla guías de salida solo a los mensajes bien editados para impedir fugas de borradores.',
      },
    },
    successMessage: {
      simple: { en: 'Exit pass stamped! Escort the finished message through the doorway.', es: '¡Pase sellado! Acompaña el mensaje terminado por la puerta.' },
      process: { en: 'Export pass loaded—ready to cross the nuclear boundary gate.', es: 'Pase de exportación cargado: listo para cruzar la compuerta nuclear.' },
    },
  },
  'um_npc': {
    name: {
      simple: { en: 'Control Center Exit Doorway', es: 'Puerta de salida del centro de control' },
      process: { en: 'Selective Nuclear Export Gate', es: 'Compuerta de exportación nuclear' },
    },
    compartment: {
      simple: { en: 'Control Center Border', es: 'Borde del centro de control' },
      process: { en: 'Nuclear Boundary · Export', es: 'Frontera nuclear · Exportación' },
    },
    functionDesc: {
      simple: {
        en: 'Pulls the finished message cleanly into the main cell floor so protein builders can read it.',
        es: 'Deja pasar el mensaje terminado al interior de la célula para que los constructores lo lean.',
      },
      process: {
        en: 'Transports the verified, mature message across the nuclear envelope into the cell interior.',
        es: 'Transporta el mensaje maduro y verificado a través de la frontera nuclear hacia el citosol.',
      },
    },
    successMessage: {
      simple: { en: 'Message delivered outside! Ready for protein building.', es: '¡Mensaje entregado afuera! Listo para fabricar proteínas.' },
      process: { en: 'Nuclear export complete—mature genetic message reached the cell interior.', es: 'Exportación completada: el mensaje maduro llegó al interior celular.' },
    },
  },
  'um_atp_node': ATP_RELAY_SPEC,

  // === MISSION 4: BUILD THE MACHINE ===
  'bm_trna': {
    name: {
      simple: { en: 'Building-Block Loading Station', es: 'Estación de carga de piezas' },
      process: { en: 'Building-Block Carrier Charging', es: 'Carga de transportadores de bloques' },
    },
    compartment: {
      simple: { en: 'Builder Floor · Supply Dock', es: 'Zona de construcción · Carga' },
      process: { en: 'Protein Synthesis · Block Charging', es: 'Síntesis proteica · Carga previa' },
    },
    functionDesc: {
      simple: {
        en: 'Matches each building block with its right delivery carrier so zero wrong parts enter the machine.',
        es: 'Empareja cada pieza con su portador correcto para que no entre ningún bloque equivocado.',
      },
      process: {
        en: 'Loads each amino acid onto its matching carrier molecule with strict accuracy before assembly.',
        es: 'Carga cada bloque constructivo sobre su portador exacto para asegurar fidelidad en la síntesis.',
      },
    },
    successMessage: {
      simple: { en: 'Carriers loaded with matching blocks! Now find the start mark.', es: '¡Portadores cargados con sus piezas! Ahora busca la marca de inicio.' },
      process: { en: 'Carriers charged—proceeding to scan for the message start signal.', es: 'Portadores cargados: avanzando a localizar el inicio del mensaje.' },
    },
  },
  'bm_43s': {
    name: {
      simple: { en: 'Start-Line Scanner Unit', es: 'Escáner de la marca de inicio' },
      process: { en: 'Start-Signal Scanning Unit', es: 'Unidad de rastreo del punto de inicio' },
    },
    compartment: {
      simple: { en: 'Builder Floor · Start Scan', es: 'Zona de construcción · Inicio' },
      process: { en: 'Protein Synthesis · Initiation Scan', es: 'Síntesis proteica · Rastreo inicial' },
    },
    functionDesc: {
      simple: {
        en: 'Slides along the message strip until it locks onto the exact starting word.',
        es: 'Recorre la tira del mensaje hasta detenerse justo en la palabra exacta de inicio.',
      },
      process: {
        en: 'Scans the genetic message from the front until it aligns with the exact translation start signal.',
        es: 'Recorre el mensaje desde su extremo frontal hasta alinearse con la señal exacta de inicio.',
      },
    },
    successMessage: {
      simple: { en: 'Start mark locked! Now snap on the top half of the builder.', es: '¡Inicio fijado! Ahora acopla la mitad superior del constructor.' },
      process: { en: 'Start signal aligned—ready to assemble the full protein builder.', es: 'Señal de inicio alineada: listo para ensamblar la unidad completa.' },
    },
  },
  'bm_80s': {
    name: {
      simple: { en: 'Full Protein Builder Assembly', es: 'Ensamblaje completo del constructor' },
      process: { en: 'Complete Assembly Unit Join', es: 'Acoplamiento de la unidad de síntesis' },
    },
    compartment: {
      simple: { en: 'Builder Floor · Assembly', es: 'Zona de construcción · Ensamblaje' },
      process: { en: 'Protein Synthesis · Unit Assembly', es: 'Síntesis proteica · Ensamblaje' },
    },
    functionDesc: {
      simple: {
        en: 'Clicks the lower and upper halves of the builder together so linking blocks can begin.',
        es: 'Encaja las dos mitades del constructor para empezar a unir las piezas de la proteína.',
      },
      process: {
        en: 'Joins the two assembly halves around the genetic message to form the active synthesis machine.',
        es: 'Une las dos mitades sobre el mensaje genético para activar la síntesis de la cadena.',
      },
    },
    successMessage: {
      simple: { en: 'Builder snapped together! Ready to link the blocks.', es: '¡Constructor ensamblado! Listo para unir los bloques.' },
      process: { en: 'Synthesis unit assembled—ready to forge links between building blocks.', es: 'Unidad de síntesis ensamblada: lista para enlazar bloques.' },
    },
  },
  'bm_peptidyl': {
    name: {
      simple: { en: 'Block-Linking Core', es: 'Núcleo de unión de piezas' },
      process: { en: 'Chain-Linking Catalytic Core', es: 'Centro de unión de la cadena proteica' },
    },
    compartment: {
      simple: { en: 'Builder Floor · Linking Core', es: 'Zona de construcción · Unión' },
      process: { en: 'Protein Synthesis · Chain Linking', es: 'Síntesis proteica · Enlace' },
    },
    functionDesc: {
      simple: {
        en: 'Welds each newly delivered building block tightly onto the growing protein chain.',
        es: 'Une firmemente cada bloque recién llegado con el resto de la cadena proteica.',
      },
      process: {
        en: 'Catalyzes strong chemical bonds between consecutive building blocks to extend the protein chain.',
        es: 'Cataliza los enlaces entre bloques consecutivos para alargar la cadena en crecimiento.',
      },
    },
    successMessage: {
      simple: { en: 'Blocks snapped together! Now step forward to the next word.', es: '¡Bloques unidos! Ahora avanza al siguiente paso del mensaje.' },
      process: { en: 'Chain bond forged—ready to step forward along the message.', es: 'Enlace formado: listo para avanzar al siguiente bloque del mensaje.' },
    },
  },
  'bm_eef2': {
    name: {
      simple: { en: 'Step-Forward Ratchet', es: 'Mecanismo de avance paso a paso' },
      process: { en: 'Message Stepping Mechanism', es: 'Avance paso a paso sobre el mensaje' },
    },
    compartment: {
      simple: { en: 'Builder Floor · Step Advance', es: 'Zona de construcción · Avance' },
      process: { en: 'Protein Synthesis · Elongation Step', es: 'Síntesis proteica · Avance' },
    },
    functionDesc: {
      simple: {
        en: 'Clicks the message strip forward by one instruction so the next block can slot in cleanly.',
        es: 'Avanza la tira del mensaje exactamente un paso para dejar espacio a la siguiente pieza.',
      },
      process: {
        en: 'Advances the genetic message precisely one step at a time to keep the reading order intact.',
        es: 'Desplaza el mensaje exactamente una posición por ciclo para mantener el orden de lectura.',
      },
    },
    successMessage: {
      simple: { en: 'Stepped cleanly to the end! Time to release and shape the chain.', es: '¡Avance completado hasta el final! Hora de soltar y dar forma.' },
      process: { en: 'Elongation stepping completed—ready for chain release and folding.', es: 'Avance completado: listo para liberar y plegar la nueva cadena.' },
    },
  },
  'bm_release': {
    name: {
      simple: { en: 'Release & Shaping Cradle', es: 'Estación de liberación y plegado' },
      process: { en: 'Chain Release & Initial Folding', es: 'Liberación y plegamiento inicial' },
    },
    compartment: {
      simple: { en: 'Builder Floor · Finishing', es: 'Zona de construcción · Acabado' },
      process: { en: 'Protein Synthesis · Termination & Folding', es: 'Síntesis proteica · Cierre y plegado' },
    },
    functionDesc: {
      simple: {
        en: 'Detaches the finished chain at the stop sign and helps it fold into a working 3D machine.',
        es: 'Suelta la cadena al llegar a la señal de parada y la moldea hasta darle su forma funcional.',
      },
      process: {
        en: 'Releases the completed polypeptide at the stop signal and guides its initial functional folding.',
        es: 'Libera la cadena terminada en la señal de parada y guía su plegamiento funcional inicial.',
      },
    },
    successMessage: {
      simple: { en: 'New protein machine built and shaped! Ready to work.', es: '¡Nueva máquina proteica armada y moldeada! Ya puede trabajar.' },
      process: { en: 'Translation terminated and protein folded—functional enzyme complete!', es: 'Traducción cerrada y proteína plegada: ¡máquina funcional lista!' },
    },
  },
  'bm_atp_node': ATP_RELAY_SPEC,

  // === MISSION 5: THE PROTEIN THAT GOT LOST ===
  'lp_mutant': {
    name: {
      simple: { en: 'Tangled Protein with Bad Label', es: 'Proteína enredada con etiqueta rota' },
      process: { en: 'Misrouted Protein Clump', es: 'Acumulación por etiqueta defectuosa' },
    },
    compartment: {
      simple: { en: 'Sorting Crossroads · Cleanup', es: 'Cruce de envíos · Limpieza' },
      process: { en: 'Protein Sorting · Quality Clearance', es: 'Direccionamiento · Limpieza' },
    },
    functionDesc: {
      simple: {
        en: 'A clumped protein carrying a garbled address label that keeps jamming the wrong doors.',
        es: 'Una proteína apelotonada con una dirección borrosa que atasca las puertas equivocadas.',
      },
      process: {
        en: 'Misrouted aggregate carrying a damaged targeting tag that must be cleared before restoring sorting.',
        es: 'Agregado mal dirigido por una señal dañada que debe retirarse para despejar el tráfico.',
      },
    },
    successMessage: {
      simple: { en: 'Broken label cleared! Now match the good nuclear pass.', es: '¡Etiqueta rota retirada! Ahora une el pase correcto hacia el núcleo.' },
      process: { en: 'Misrouted aggregate cleared—ready to restore nuclear import sorting.', es: 'Agregado retirado: listo para restablecer la importación nuclear.' },
    },
  },
  'lp_nls': {
    name: {
      simple: { en: 'Control-Center Pass & Escort', es: 'Pase del centro de control y escolta' },
      process: { en: 'Nuclear Import Tag & Escort', es: 'Etiqueta y escolta de importación nuclear' },
    },
    compartment: {
      simple: { en: 'Sorting Crossroads · Control Pass', es: 'Cruce de envíos · Pase al núcleo' },
      process: { en: 'Protein Sorting · Nuclear Route', es: 'Direccionamiento · Ruta nuclear' },
    },
    functionDesc: {
      simple: {
        en: 'Pairs a protein carrying the control-center address tag with its dedicated mail carrier.',
        es: 'Une la proteína que lleva etiqueta del centro de control con su mensajero especializado.',
      },
      process: {
        en: 'Binds the nuclear destination tag to its import carrier so the protein can cross the nuclear boundary.',
        es: 'Une la etiqueta de destino nuclear con su transportador para cruzar hacia el centro de control.',
      },
    },
    successMessage: {
      simple: { en: 'Carrier linked! Escort it through the control-center door.', es: '¡Mensajero unido! Llévalo por la puerta del centro de control.' },
      process: { en: 'Nuclear import complex paired—ready to cross the import gate.', es: 'Escolta acoplada: lista para cruzar la compuerta nuclear.' },
    },
  },
  'lp_npc': {
    name: {
      simple: { en: 'Control-Center Entry Doorway', es: 'Puerta de entrada al centro de control' },
      process: { en: 'Nuclear Import Gateway', es: 'Compuerta de importación nuclear' },
    },
    compartment: {
      simple: { en: 'Control Center Border', es: 'Borde del centro de control' },
      process: { en: 'Nuclear Boundary · Import', es: 'Frontera nuclear · Importación' },
    },
    functionDesc: {
      simple: {
        en: 'Lets escorted proteins pass inside the control center and drops them off cleanly.',
        es: 'Deja entrar las proteínas con escolta al centro de control y las libera en su puesto.',
      },
      process: {
        en: 'Selective gateway transferring tagged cargo into the nucleus and releasing it inside.',
        es: 'Compuerta selectiva que introduce la carga etiquetada al núcleo y la libera en su interior.',
      },
    },
    successMessage: {
      simple: { en: 'Safely inside the control center! Next, route the powerhouse worker.', es: '¡Entregada en el centro de control! Ahora guía la pieza de la central.' },
      process: { en: 'Nuclear import complete—moving to powerhouse targeting.', es: 'Importación nuclear lista: pasando al direccionamiento energético.' },
    },
  },
  'lp_mts': {
    name: {
      simple: { en: 'Powerhouse Entry Door', es: 'Puerta de entrada a la central' },
      process: { en: 'Powerhouse Import Receptor', es: 'Receptor de importación a la central' },
    },
    compartment: {
      simple: { en: 'Powerhouse Entrance', es: 'Entrada de la central de energía' },
      process: { en: 'Energy Generator · Import Gate', es: 'Central energética · Entrada' },
    },
    functionDesc: {
      simple: {
        en: 'Reads the powerhouse address tag and welcomes the unfolded helper through the double door.',
        es: 'Lee la etiqueta de la central de energía y deja pasar la proteína por la doble puerta.',
      },
      process: {
        en: 'Recognizes the powerhouse targeting sequence and threads the protein across the dual boundary.',
        es: 'Reconoce la señal de destino energético e introduce la proteína a través de la doble membrana.',
      },
    },
    successMessage: {
      simple: { en: 'Docked at the powerhouse door! Now pull it inside and fold it.', es: '¡Acoplada en la puerta de la central! Ahora jálala y dale forma.' },
      process: { en: 'Powerhouse import receptor engaged—ready for internal refolding.', es: 'Receptor acoplado: listo para el replegamiento interno.' },
    },
  },
  'lp_mthsp': {
    name: {
      simple: { en: 'Powerhouse Puller & Shaper', es: 'Asistente de entrada y plegado' },
      process: { en: 'Powerhouse Pulling & Refolding Unit', es: 'Unidad de tracción y replegamiento' },
    },
    compartment: {
      simple: { en: 'Powerhouse Interior', es: 'Interior de la central de energía' },
      process: { en: 'Energy Generator · Refolding', es: 'Central energética · Replegamiento' },
    },
    functionDesc: {
      simple: {
        en: 'Pulls the arriving chain all the way inside and folds it back into a working powerhouse part.',
        es: 'Jala la cadena recién llegada hasta adentro y la moldea en una pieza activa de la central.',
      },
      process: {
        en: 'Draws imported chains into the inner compartment and refolds them into functional enzymes.',
        es: 'Introduce por completo las cadenas importadas y las repliega hasta dejarlas funcionales.',
      },
    },
    successMessage: {
      simple: { en: 'Powerhouse worker folded and ready! One escaped workshop helper left.', es: '¡Trabajadora de la central lista! Queda devolver una ayudante extraviada.' },
      process: { en: 'Powerhouse refolding complete—proceeding to workshop retrieval.', es: 'Replegamiento completado: pasando a la recuperación hacia el taller.' },
    },
  },
  'lp_kdel': {
    name: {
      simple: { en: 'Return-to-Workshop Mail Slot', es: 'Estación de retorno al taller' },
      process: { en: 'Workshop Resident Retrieval Station', es: 'Estación de recuperación al taller' },
    },
    compartment: {
      simple: { en: 'Packing Hub → Workshop Return', es: 'Empaque → Regreso al taller' },
      process: { en: 'Retrograde Sorting · Retrieval', es: 'Clasificación retrógrada · Retorno' },
    },
    functionDesc: {
      simple: {
        en: 'Catches a workshop helper that drifted too far and sends it right back home in a return bubble.',
        es: 'Atrapa a una ayudante del taller que se alejó demasiado y la devuelve a casa en una burbuja.',
      },
      process: {
        en: 'Captures escaped workshop-resident helpers via their return tag and routes them back.',
        es: 'Captura asistentes del taller escapadas gracias a su etiqueta de retorno y las devuelve.',
      },
    },
    successMessage: {
      simple: { en: 'Every protein is back in its right room!', es: '¡Cada proteína volvió a su habitación correcta!' },
      process: { en: 'Retrieval complete—all cellular sorting addresses are restored!', es: 'Recuperación completada: ¡todas las rutas de direccionamiento funcionan!' },
    },
  },
  'lp_atp_node': ATP_RELAY_SPEC,

  // === MISSION 6: FOLDING UNDER PRESSURE ===
  'fp_ire1': {
    name: {
      simple: { en: 'Workshop Overload Alarm', es: 'Alarma de taller saturado' },
      process: { en: 'Folding-Overload Stress Sensor', es: 'Sensor de sobrecarga de plegamiento' },
    },
    compartment: {
      simple: { en: 'Protein Workshop Wall', es: 'Pared del taller de proteínas' },
      process: { en: 'Protein Labyrinth · Stress Detection', es: 'Laberinto proteico · Detección' },
    },
    functionDesc: {
      simple: {
        en: 'Feels when unfolded chains pile up during heat stress and rings the alarm for extra helpers.',
        es: 'Detecta cuando se acumulan cadenas sin plegar por el calor y activa la alarma de refuerzos.',
      },
      process: {
        en: 'Detects unfolded-protein accumulation and pairs up to launch the folding-stress response.',
        es: 'Detecta la acumulación de proteínas sin plegar y dispara la respuesta al estrés de plegamiento.',
      },
    },
    successMessage: {
      simple: { en: 'Alarm triggered! Now send out the emergency call for helpers.', es: '¡Alarma encendida! Ahora envía el pedido de refuerzos.' },
      process: { en: 'Stress sensor activated—ready to edit the helper-expansion message.', es: 'Sensor activado: listo para activar el mensaje de refuerzo.' },
    },
  },
  'fp_xbp1': {
    name: {
      simple: { en: 'Emergency Helper Order', es: 'Pedido urgente de asistentes' },
      process: { en: 'Stress-Response Message Switch', es: 'Activador de respuesta de refuerzo' },
    },
    compartment: {
      simple: { en: 'Protein Workshop · Dispatch', es: 'Taller de proteínas · Aviso' },
      process: { en: 'Protein Labyrinth · Helper Expansion', es: 'Laberinto proteico · Expansión' },
    },
    functionDesc: {
      simple: {
        en: 'Trims a special standby note so the control center starts building more folding helpers right away.',
        es: 'Activa una nota de emergencia para que el centro de control fabrique más asistentes de plegado.',
      },
      process: {
        en: 'Processes a standby stress message that signals the nucleus to expand folding capacity.',
        es: 'Edita un mensaje de emergencia que indica al núcleo ampliar la capacidad de plegamiento.',
      },
    },
    successMessage: {
      simple: { en: 'Backup helpers ordered! Now slow down new arrivals.', es: '¡Refuerzos pedidos! Ahora frena un poco la llegada de piezas nuevas.' },
      process: { en: 'Capacity expansion triggered—now applying the protein-influx brake.', es: 'Expansión solicitada: aplicando ahora el freno de llegada.' },
    },
  },
  'fp_perk': {
    name: {
      simple: { en: 'New-Arrival Pause Brake', es: 'Freno temporal de llegadas' },
      process: { en: 'Translation Influx Brake', es: 'Freno temporal de síntesis proteica' },
    },
    compartment: {
      simple: { en: 'Protein Workshop · Entry Gate', es: 'Taller de proteínas · Control de flujo' },
      process: { en: 'Protein Labyrinth · Flow Control', es: 'Laberinto proteico · Control de flujo' },
    },
    functionDesc: {
      simple: {
        en: 'Briefly slows new protein deliveries so the workshop can catch up instead of overflowing.',
        es: 'Reduce un momento la entrada de cadenas nuevas para que el taller pueda ponerse al día.',
      },
      process: {
        en: 'Temporarily attenuates overall protein synthesis to prevent further crowding during stress recovery.',
        es: 'Atenúa temporalmente la síntesis general para evitar que aumente la congestión durante el rescate.',
      },
    },
    successMessage: {
      simple: { en: 'Arrivals slowed! Now untangle the heat-stressed chains.', es: '¡Llegadas frenadas! Ahora desenreda las cadenas atascadas.' },
      process: { en: 'Influx brake engaged—proceeding to chaperone-assisted rescue.', es: 'Freno aplicado: pasando al rescate de cadenas mal plegadas.' },
    },
  },
  'fp_bip': {
    name: {
      simple: { en: 'Heat-Rescue Folding Helpers', es: 'Asistentes de rescate por calor' },
      process: { en: 'Chaperone Refolding Rescue Station', es: 'Rescate y replegamiento asistido' },
    },
    compartment: {
      simple: { en: 'Protein Workshop Core', es: 'Centro del taller de proteínas' },
      process: { en: 'Protein Labyrinth · Refolding', es: 'Laberinto proteico · Replegamiento' },
    },
    functionDesc: {
      simple: {
        en: 'Pulls stuck chains apart before they clump together and guides them back toward their proper shape.',
        es: 'Separa las cadenas pegadas antes de que formen grumos y las vuelve a moldear con cuidado.',
      },
      process: {
        en: 'Dissolves early misfolded clumps and gives damaged polypeptides a fresh folding cycle.',
        es: 'Deshace los agregados iniciales y ofrece a las cadenas dañadas un nuevo ciclo de plegamiento.',
      },
    },
    successMessage: {
      simple: { en: 'Tangles loosened! Next, lock their inner safety clasps.', es: '¡Nudos desenredados! Ahora ajusta sus broches internos.' },
      process: { en: 'Rescue refolding succeeded—ready to stabilize internal structural bridges.', es: 'Replegamiento completado: listo para fijar los puentes internos.' },
    },
  },
  'fp_pdi': {
    name: {
      simple: { en: 'Inner Clasp & Shape Locker', es: 'Ajustador de broches internos' },
      process: { en: 'Internal Bridge Stabilization Station', es: 'Estabilización de puentes estructurales' },
    },
    compartment: {
      simple: { en: 'Protein Workshop · Finishing', es: 'Taller de proteínas · Fijación' },
      process: { en: 'Protein Labyrinth · Stabilization', es: 'Laberinto proteico · Estabilización' },
    },
    functionDesc: {
      simple: {
        en: 'Fixes twisted inner clasps and snaps the right ones shut so folded proteins stay sturdy.',
        es: 'Corrige los broches internos torcidos y fija los correctos para que la forma 3D quede firme.',
      },
      process: {
        en: 'Reshuffles incorrect internal cross-links and locks native stabilizing bridges into place.',
        es: 'Corrige enlaces internos mal emparejados y fija los puentes que dan estabilidad estructural.',
      },
    },
    successMessage: {
      simple: { en: 'Shapes locked firm! Now clear out the few pieces beyond saving.', es: '¡Formas aseguradas! Ahora retira las piezas que no tienen arreglo.' },
      process: { en: 'Structural bridges stabilized—clearing irreparable remnants next.', es: 'Puentes estabilizados: retirando los restos irreparables.' },
    },
  },
  'fp_erad': {
    name: {
      simple: { en: 'Broken-Parts Exit Chute', es: 'Compuerta de retiro de piezas rotas' },
      process: { en: 'Irreparable Protein Clearance Gate', es: 'Compuerta de retirada de desechos' },
    },
    compartment: {
      simple: { en: 'Protein Workshop · Recycling Exit', es: 'Taller de proteínas · Salida de reciclaje' },
      process: { en: 'Protein Labyrinth · Quality Clearance', es: 'Laberinto proteico · Retirada' },
    },
    functionDesc: {
      simple: {
        en: 'Pushes badly damaged chains out to the shredder so the workshop stays calm and clear.',
        es: 'Saca del taller las piezas irreparables hacia el reciclaje para dejar el espacio limpio.',
      },
      process: {
        en: 'Exports terminally misfolded proteins out of the folding compartment for targeted breakdown.',
        es: 'Exporta las proteínas irreparables fuera del compartimento de plegamiento para su degradación.',
      },
    },
    successMessage: {
      simple: { en: 'Workshop saved! Calm and folding balance restored.', es: '¡Taller rescatado! Volvió la calma y el equilibrio de plegado.' },
      process: { en: 'Folding-stress response completed—workshop homeostasis restored!', es: 'Respuesta al estrés completada: ¡equilibrio de plegamiento restaurado!' },
    },
  },
  'fp_atp_node': ATP_RELAY_SPEC,

  // === MISSION 7: A PACKAGE FOR THE OUTSIDE WORLD ===
  'pw_copii': {
    name: {
      simple: { en: 'Outbound Bubble Packer', es: 'Empacadora de burbujas de salida' },
      process: { en: 'Outbound Vesicle Budding Site', es: 'Sitio de empaquetado de salida' },
    },
    compartment: {
      simple: { en: 'Workshop Exit Dock', es: 'Muelle de salida del taller' },
      process: { en: 'Secretory Route · Outbound Budding', es: 'Ruta secretora · Brotación de salida' },
    },
    functionDesc: {
      simple: {
        en: 'Wraps finished packages in a travel bubble ready to head toward the packing hub.',
        es: 'Envuelve las cargas terminadas en una burbuja viajera rumbo al centro de empaque.',
      },
      process: {
        en: 'Coats and buds outbound transport vesicles carrying mature cargo toward the sorting center.',
        es: 'Recubre y libera vesículas de salida que llevan carga madura hacia el centro de clasificación.',
      },
    },
    successMessage: {
      simple: { en: 'Outbound bubble packed! Now send back any runaway workshop helpers.', es: '¡Burbuja de salida lista! Ahora devuelve a las ayudantes que se escaparon.' },
      process: { en: 'Outbound vesicles budded—checking return traffic next.', es: 'Vesículas de salida formadas: revisando el tráfico de retorno.' },
    },
  },
  'pw_copi': {
    name: {
      simple: { en: 'Return-Mail Bubble Gate', es: 'Compuerta de burbujas de regreso' },
      process: { en: 'Retrograde Retrieval Gate', es: 'Compuerta de transporte de retorno' },
    },
    compartment: {
      simple: { en: 'Workshop ↔ Packing Hub', es: 'Taller ↔ Centro de empaque' },
      process: { en: 'Secretory Route · Return Traffic', es: 'Ruta secretora · Tráfico retrógrado' },
    },
    functionDesc: {
      simple: {
        en: 'Sends escaped workshop tools back home so the shipping hub only forwards true cargo.',
        es: 'Devuelve a casa las herramientas que se colaron del taller para que solo siga la carga real.',
      },
      process: {
        en: 'Routes misplaced workshop enzymes back from the sorting center to keep compartments distinct.',
        es: 'Devuelve las enzimas extraviadas del taller para mantener cada compartimento en equilibrio.',
      },
    },
    successMessage: {
      simple: { en: 'Tools returned home! Now finish and label the shipment.', es: '¡Herramientas devueltas! Ahora termina y etiqueta el envío.' },
      process: { en: 'Return retrieval balanced—proceeding to cargo maturation.', es: 'Retorno equilibrado: pasando a la maduración de la carga.' },
    },
  },
  'pw_golgi': {
    name: {
      simple: { en: 'Labeling & Sugar-Finishing Stack', es: 'Estación de acabado y etiquetas' },
      process: { en: 'Golgi Maturation & Sorting Stack', es: 'Pila de maduración y clasificación' },
    },
    compartment: {
      simple: { en: 'Packing & Shipping Hub', es: 'Centro de empaque y envíos' },
      process: { en: 'Sorting & Packaging Center', es: 'Centro de clasificación y empaque' },
    },
    functionDesc: {
      simple: {
        en: 'Adds final protective coatings and destination stickers to each package before dispatch.',
        es: 'Pone los recubrimientos finales y las etiquetas de destino a cada paquete antes de enviarlo.',
      },
      process: {
        en: 'Modifies surface coatings and sorts mature secretory cargo into dedicated delivery carriers.',
        es: 'Completa las modificaciones superficiales y clasifica la carga en vesículas de entrega.',
      },
    },
    successMessage: {
      simple: { en: 'Packages finished and sorted! Put them on the cell highway.', es: '¡Paquetes terminados y clasificados! Súbelos a la autopista.' },
      process: { en: 'Cargo matured and sorted—ready for track-guided transport.', es: 'Carga madurada y clasificada: lista para viajar por los rieles.' },
    },
  },
  'pw_kinesin': {
    name: {
      simple: { en: 'Walking Carrier on Cell Road', es: 'Cargador sobre la autopista interna' },
      process: { en: 'Track-Guided Motor Transport', es: 'Transporte motor sobre rieles internos' },
    },
    compartment: {
      simple: { en: 'Internal Highways', es: 'Autopistas internas' },
      process: { en: 'Structural Transport Tracks', es: 'Rutas de transporte interno' },
    },
    functionDesc: {
      simple: {
        en: 'Walks step by step along an internal track, hauling the delivery bubble to the outer wall.',
        es: 'Camina paso a paso por un riel interno arrastrando la burbuja hasta la envoltura exterior.',
      },
      process: {
        en: 'Motor protein hauling secretory vesicles directionally along internal tracks toward the cell boundary.',
        es: 'Transporte impulsado por motores que desplaza las vesículas por los rieles hasta la frontera celular.',
      },
    },
    successMessage: {
      simple: { en: 'Shipment arrived at the outer wall! Now zip the bubble onto the rim.', es: '¡Envío llegado a la envoltura! Ahora abrocha la burbuja al borde.' },
      process: { en: 'Vesicle delivered to boundary—ready for membrane docking.', es: 'Vesícula entregada en la frontera: lista para acoplarse.' },
    },
  },
  'pw_snare': {
    name: {
      simple: { en: 'Bubble-to-Wall Zipper Dock', es: 'Cierre de acoplamiento en el borde' },
      process: { en: 'Membrane Docking Zippers', es: 'Acoplamiento de membranas para fusión' },
    },
    compartment: {
      simple: { en: 'Outer Cell Skin · Dock', es: 'Envoltura exterior · Muelle' },
      process: { en: 'Cell Boundary · Vesicle Docking', es: 'Frontera celular · Acoplamiento' },
    },
    functionDesc: {
      simple: {
        en: 'Pulls the bubble skin tight against the outer wall like a zipper so they are ready to merge.',
        es: 'Acerca la piel de la burbuja contra la envoltura exterior como una cremallera lista para abrirse.',
      },
      process: {
        en: 'Interlocks complementary docking fibers to pull the vesicle membrane tight against the cell boundary.',
        es: 'Entrelaza fibras de acoplamiento que acercan la vesícula contra la frontera celular para fundirlas.',
      },
    },
    successMessage: {
      simple: { en: 'Bubble zipped tight! Open the exit pore to release the package.', es: '¡Burbuja bien sujeta! Abre el poro para liberar el paquete afuera.' },
      process: { en: 'Membranes docked—ready to trigger regulated secretion.', es: 'Membranas acopladas: listas para activar la secreción regulada.' },
    },
  },
  'pw_exocytosis': {
    name: {
      simple: { en: 'Outer Release Doorway', es: 'Compuerta de envío al exterior' },
      process: { en: 'Regulated Secretion Pore (Exocytosis)', es: 'Poro de secreción regulada (exocitosis)' },
    },
    compartment: {
      simple: { en: 'Outer Cell Skin · Release', es: 'Envoltura exterior · Salida' },
      process: { en: 'Cell Boundary · Exocytosis', es: 'Frontera celular · Exocitosis' },
    },
    functionDesc: {
      simple: {
        en: 'Blends the bubble into the outer skin so the finished cargo pops cleanly into the outside world.',
        es: 'Funde la burbuja con la envoltura exterior para liberar la carga hacia afuera sin romper la pared.',
      },
      process: {
        en: 'Fuses the docked vesicle with the plasma boundary, releasing secretory cargo outside the cell.',
        es: 'Fusiona la vesícula con la frontera celular para liberar el envío hacia el entorno exterior.',
      },
    },
    successMessage: {
      simple: { en: 'Package delivered to the outside world!', es: '¡Envío liberado con éxito al mundo exterior!' },
      process: { en: 'Regulated exocytosis complete—secretory pathway fulfilled!', es: 'Exocitosis regulada completada: ¡ruta secretora finalizada!' },
    },
  },
  'pw_atp_node': ATP_RELAY_SPEC,

  // === MISSION 8: THE MESSAGE FROM OUTSIDE ===
  'mo_gpcr': {
    name: {
      simple: { en: 'Fast-Alert Surface Antenna', es: 'Antena de alerta rápida' },
      process: { en: 'Fast-Signal Surface Receptor', es: 'Receptor de respuesta rápida' },
    },
    compartment: {
      simple: { en: 'Outer Cell Skin · Fast Lane', es: 'Envoltura exterior · Vía rápida' },
      process: { en: 'Cell Boundary · Fast Signaling', es: 'Frontera celular · Señal rápida' },
    },
    functionDesc: {
      simple: {
        en: 'Catches an urgent outside signal and flips an inner relay switch to spread the news fast.',
        es: 'Capta una señal urgente del exterior y acciona un relevo interno para difundir el aviso rápido.',
      },
      process: {
        en: 'Detects an external hormone signal and activates an internal relay switch on the inner boundary.',
        es: 'Detecta una señal hormonal externa y activa un relevo interno en la cara interior de la membrana.',
      },
    },
    successMessage: {
      simple: { en: 'Fast antenna switched on! Now multiply the signal inside.', es: '¡Antena rápida encendida! Ahora multiplica la señal adentro.' },
      process: { en: 'Fast receptor activated—ready to generate internal messenger pulses.', es: 'Receptor rápido activado: listo para generar mensajeros internos.' },
    },
  },
  'mo_ac': {
    name: {
      simple: { en: 'Fast-Signal Megaphone', es: 'Amplificador de avisos internos' },
      process: { en: 'Internal Messenger Generator', es: 'Generador de segundos mensajeros' },
    },
    compartment: {
      simple: { en: 'Inner Wall · Signal Boost', es: 'Pared interior · Amplificación' },
      process: { en: 'Cell Boundary · Signal Amplification', es: 'Frontera celular · Amplificación' },
    },
    functionDesc: {
      simple: {
        en: 'Turns one outside knock into a whole wave of tiny messenger sparks racing through the cell.',
        es: 'Convierte un solo toque exterior en una ola de pequeños mensajeros que recorren la célula.',
      },
      process: {
        en: 'Amplifies the receptor signal by rapidly producing diffusible internal messenger molecules.',
        es: 'Amplifica la señal del receptor produciendo rápidamente pequeños mensajeros internos.',
      },
    },
    successMessage: {
      simple: { en: 'Messenger wave launched! Now wake up the fast relay responder.', es: '¡Ola de mensajeros lanzada! Ahora despierta al relevo interno.' },
      process: { en: 'Internal messengers surged—ready to activate the fast responder.', es: 'Mensajeros internos generados: listos para activar el relevo.' },
    },
  },
  'mo_pka': {
    name: {
      simple: { en: 'Fast Relay Responder', es: 'Relevo activador rápido' },
      process: { en: 'Messenger-Activated Signaling Relay', es: 'Relevo activado por mensajeros' },
    },
    compartment: {
      simple: { en: 'Main Cell Floor · Fast Relay', es: 'Interior celular · Relevo rápido' },
      process: { en: 'Cell Interior · Fast Relay Branch', es: 'Interior celular · Rama rápida' },
    },
    functionDesc: {
      simple: {
        en: 'Catches the tiny messenger sparks and releases active messengers that switch cell tools on.',
        es: 'Recibe los pequeños mensajeros y libera unidades activas que ponen en marcha la respuesta.',
      },
      process: {
        en: 'Responds to the internal messenger surge by releasing active signaling units toward cellular targets.',
        es: 'Responde al pulso de mensajeros liberando unidades señalizadoras activas hacia sus objetivos.',
      },
    },
    successMessage: {
      simple: { en: 'Fast branch awake! Now check the second growth antenna.', es: '¡Rama rápida despierta! Ahora activa la segunda antena de crecimiento.' },
      process: { en: 'Fast branch active—switching to the parallel growth-signal receptor.', es: 'Rama rápida activa: pasando ahora al receptor paralelo de crecimiento.' },
    },
  },
  'mo_rtk': {
    name: {
      simple: { en: 'Twin Growth Antenna', es: 'Antena doble de crecimiento' },
      process: { en: 'Growth-Signal Surface Receptor', es: 'Receptor de señales de crecimiento' },
    },
    compartment: {
      simple: { en: 'Outer Cell Skin · Growth Lane', es: 'Envoltura exterior · Vía de crecimiento' },
      process: { en: 'Cell Boundary · Growth Signaling', es: 'Frontera celular · Crecimiento' },
    },
    functionDesc: {
      simple: {
        en: 'Pairs two neighboring antennas when a growth message lands, starting a second relay lane.',
        es: 'Une dos antenas vecinas al recibir un mensaje de crecimiento y abre una segunda vía de aviso.',
      },
      process: {
        en: 'Pairs two surface sensors upon growth-signal binding to recruit a parallel intracellular relay.',
        es: 'Empareja dos receptores al captar una señal de crecimiento para lanzar una cascada paralela.',
      },
    },
    successMessage: {
      simple: { en: 'Twin antenna paired! Now blend both signal lanes together.', es: '¡Antena doble acoplada! Ahora coordina ambas vías de señal.' },
      process: { en: 'Growth receptor paired—ready to integrate both signaling pathways.', es: 'Receptor emparejado: listo para coordinar ambas rutas de señal.' },
    },
  },
  'mo_crosstalk': {
    name: {
      simple: { en: 'Two-Lane Signal Mixer', es: 'Centro de coordinación de señales' },
      process: { en: 'Dual-Pathway Signal Integrator', es: 'Integrador de vías de señalización' },
    },
    compartment: {
      simple: { en: 'Main Cell Floor · Signal Hub', es: 'Interior celular · Coordinación' },
      process: { en: 'Cell Interior · Pathway Crosstalk', es: 'Interior celular · Integración' },
    },
    functionDesc: {
      simple: {
        en: 'Combines the fast alert and the growth wave into one clear, balanced order for the control center.',
        es: 'Combina el aviso rápido y la señal de crecimiento en una sola orden clara para el centro de control.',
      },
      process: {
        en: 'Coordinates the fast and growth cascades so both branches produce a unified nuclear instruction.',
        es: 'Coordina la cascada rápida y la de crecimiento para emitir una instrucción unificada al núcleo.',
      },
    },
    successMessage: {
      simple: { en: 'Both signals synced! Carry the order into the control center.', es: '¡Ambas señales sincronizadas! Lleva la orden al centro de control.' },
      process: { en: 'Pathways integrated—ready to import the signal into the nucleus.', es: 'Vías integradas: listas para entrar al centro de control.' },
    },
  },
  'mo_nuclear': {
    name: {
      simple: { en: 'Control-Center Message Door', es: 'Puerta de entrada de señales' },
      process: { en: 'Nuclear Signal Entry Gate', es: 'Compuerta nuclear de señales' },
    },
    compartment: {
      simple: { en: 'Control Center Border', es: 'Borde del centro de control' },
      process: { en: 'Nuclear Boundary · Signal Entry', es: 'Frontera nuclear · Entrada de señal' },
    },
    functionDesc: {
      simple: {
        en: 'Delivers the coordinated message inside so the cell switches on the right DNA recipes.',
        es: 'Introduce el mensaje coordinado para que la célula active exactamente las recetas adecuadas.',
      },
      process: {
        en: 'Imports activated signaling relays into the nucleus to update gene expression accurately.',
        es: 'Introduce los relevos activos en el núcleo para ajustar la expresión genética con precisión.',
      },
    },
    successMessage: {
      simple: { en: 'Outside messages delivered and understood!', es: '¡Mensajes del exterior entregados y comprendidos!' },
      process: { en: 'Nuclear signal delivery complete—dual-pathway coordination succeeded!', es: 'Entrega nuclear completada: ¡coordinación de ambas vías lograda!' },
    },
  },
  'mo_atp_node': ATP_RELAY_SPEC,

  // === MISSION 9: THE DISAPPEARING RECEPTOR ===
  'dr_arrestin': {
    name: {
      simple: { en: 'Overworked Surface Antenna', es: 'Antena sobrecargada de la superficie' },
      process: { en: 'Overstimulated Receptor Brake', es: 'Freno del receptor sobreestimulado' },
    },
    compartment: {
      simple: { en: 'Outer Cell Skin · Rest Check', es: 'Envoltura exterior · Pausa' },
      process: { en: 'Cell Boundary · Desensitization', es: 'Frontera celular · Desensibilización' },
    },
    functionDesc: {
      simple: {
        en: 'Sticks a pause cover on an antenna that has been ringing nonstop so the cell stops getting flooded.',
        es: 'Coloca un freno sobre una antena que no para de sonar para evitar que la célula se sature.',
      },
      process: {
        en: 'Halts nonstop signaling from an overstimulated surface receptor and marks it for internal uptake.',
        es: 'Detiene la señalización excesiva de un receptor saturado y lo marca para retirarlo hacia adentro.',
      },
    },
    successMessage: {
      simple: { en: 'Tired antenna paused! Now build a basket to pull it inside.', es: '¡Antena pausada! Ahora arma una canasta para meterla adentro.' },
      process: { en: 'Receptor desensitized—ready to form an uptake pocket.', es: 'Receptor frenado: listo para formar la bolsa de entrada.' },
    },
  },
  'dr_clathrin': {
    name: {
      simple: { en: 'Woven Uptake Basket', es: 'Canasta tejida de captura' },
      process: { en: 'Coated Uptake Pocket (Endocytosis)', es: 'Bolsa recubierta de entrada (endocitosis)' },
    },
    compartment: {
      simple: { en: 'Outer Cell Skin · Basket', es: 'Envoltura exterior · Canasta' },
      process: { en: 'Cell Boundary · Pocket Formation', es: 'Frontera celular · Formación de bolsa' },
    },
    functionDesc: {
      simple: {
        en: 'Curves the outer skin inward around the paused antenna to form a neat carry basket.',
        es: 'Curva la envoltura hacia adentro alrededor de la antena pausada formando una canasta.',
      },
      process: {
        en: 'Builds a structured coat that bends the boundary inward around the tagged surface receptor.',
        es: 'Forma un recubrimiento curvo que hunde la membrana hacia adentro rodeando el receptor marcado.',
      },
    },
    successMessage: {
      simple: { en: 'Basket shaped! Now pinch its neck so it can float inside.', es: '¡Canasta formada! Ahora corta su cuello para soltarla adentro.' },
      process: { en: 'Uptake pocket shaped—ready for vesicle pinch-off.', es: 'Bolsa formada: lista para separarse de la frontera.' },
    },
  },
  'dr_dynamin': {
    name: {
      simple: { en: 'Pinch-Off Neck Ring', es: 'Anillo cortador del cuello' },
      process: { en: 'Vesicle Pinch-Off Ring', es: 'Anillo de separación vesicular' },
    },
    compartment: {
      simple: { en: 'Outer Cell Skin · Pinch-Off', es: 'Envoltura exterior · Separación' },
      process: { en: 'Cell Boundary · Scission', es: 'Frontera celular · Escisión' },
    },
    functionDesc: {
      simple: {
        en: 'Squeezes the narrow neck of the basket until the bubble snaps free without tearing the outer wall.',
        es: 'Aprieta el cuello estrecho de la canasta hasta liberar la burbuja sin romper la envoltura.',
      },
      process: {
        en: 'Constricts the membrane neck cleanly so the inward vesicle detaches intact into the cell.',
        es: 'Cierra y separa el cuello de membrana para que la vesícula entre intacta en la célula.',
      },
    },
    successMessage: {
      simple: { en: 'Bubble pinched free! Guide it to the incoming sorting room.', es: '¡Burbuja liberada! Llévala a la sala de clasificación.' },
      process: { en: 'Vesicle detached—delivering it to the early sorting station.', es: 'Vesícula separada: llevándola a la estación de clasificación.' },
    },
  },
  'dr_endosome': {
    name: {
      simple: { en: 'Incoming Mailroom', es: 'Sala de clasificación interna' },
      process: { en: 'Early Cargo Sorting Station', es: 'Estación temprana de clasificación' },
    },
    compartment: {
      simple: { en: 'Sorting Zone · Intake', es: 'Zona de clasificación · Entrada' },
      process: { en: 'Endosomal Sorting · Intake', es: 'Clasificación endosómica · Entrada' },
    },
    functionDesc: {
      simple: {
        en: 'Receives the bubble, gently unhooks the old signal, and decides whether to recycle or scrap it.',
        es: 'Recibe la burbuja, suelta la señal vieja y decide si la antena se recicla o se descarta.',
      },
      process: {
        en: 'Fuses incoming vesicles in a mildly acidic chamber to unbind old signals and sort cargo.',
        es: 'Recibe las vesículas entrantes en un entorno suave que despega la señal vieja para clasificarlas.',
      },
    },
    successMessage: {
      simple: { en: 'Sorted for reuse! Now wipe it clean at the reset desk.', es: '¡Clasificada para reutilizar! Ahora límpiala en la estación de reinicio.' },
      process: { en: 'Cargo sorted for recycling—ready for receptor reset.', es: 'Carga clasificada para reciclaje: lista para reiniciarse.' },
    },
  },
  'dr_resensitize': {
    name: {
      simple: { en: 'Antenna Cleaning & Reset Desk', es: 'Estación de limpieza y reinicio' },
      process: { en: 'Receptor Resensitization Station', es: 'Estación de reinicio del receptor' },
    },
    compartment: {
      simple: { en: 'Sorting Zone · Reset', es: 'Zona de clasificación · Reinicio' },
      process: { en: 'Endosomal Sorting · Resensitization', es: 'Clasificación endosómica · Reinicio' },
    },
    functionDesc: {
      simple: {
        en: 'Wipes away the tired tags and refreshes the antenna so it can hear new messages clearly again.',
        es: 'Limpia las marcas de cansancio y deja la antena como nueva para captar futuros avisos.',
      },
      process: {
        en: 'Strips desensitizing tags and restores the receptor’s native sensitivity for another cycle.',
        es: 'Retira las marcas de freno y devuelve al receptor su sensibilidad original para volver a operar.',
      },
    },
    successMessage: {
      simple: { en: 'Antenna refreshed! Send it back up to the outer wall.', es: '¡Antena renovada! Devuélvela a la envoltura exterior.' },
      process: { en: 'Receptor resensitized—ready for return recycling to the surface.', es: 'Receptor reiniciado: listo para regresar a la superficie.' },
    },
  },
  'dr_rab11': {
    name: {
      simple: { en: 'Return-to-Surface Bubble', es: 'Burbuja de regreso a la superficie' },
      process: { en: 'Surface Recycling Carrier', es: 'Vesícula de reciclaje superficial' },
    },
    compartment: {
      simple: { en: 'Sorting Zone → Outer Skin', es: 'Clasificación → Envoltura exterior' },
      process: { en: 'Endosomal Recycling · Return', es: 'Reciclaje endosómico · Retorno' },
    },
    functionDesc: {
      simple: {
        en: 'Carries the freshly cleaned antenna straight back to the outer skin so it is back on duty.',
        es: 'Lleva la antena recién renovada de vuelta a la envoltura exterior para volver a escuchar.',
      },
      process: {
        en: 'Returns resensitized receptors to the cell boundary, completing the recycling loop.',
        es: 'Devuelve los receptores reiniciados a la frontera celular, cerrando el ciclo de reciclaje.',
      },
    },
    successMessage: {
      simple: { en: 'Antenna back on the surface, fresh and ready!', es: '¡Antena de vuelta en la superficie, renovada y lista!' },
      process: { en: 'Surface recycling complete—endocytic reset loop restored!', es: 'Reciclaje superficial completado: ¡ciclo de reinicio cerrado!' },
    },
  },
  'dr_atp_node': ATP_RELAY_SPEC,

  // === MISSION 10: TAKE OUT THE GARBAGE ===
  'gar_erad': {
    name: {
      simple: { en: 'Broken-Parts Sorting Gate', es: 'Mesa de separación de piezas rotas' },
      process: { en: 'Quality-Control Protein Triage', es: 'Selección de proteínas defectuosas' },
    },
    compartment: {
      simple: { en: 'Cleanup Bay · Triage', es: 'Zona de reciclaje · Selección' },
      process: { en: 'Quality Control · Protein Triage', es: 'Control de calidad · Selección' },
    },
    functionDesc: {
      simple: {
        en: 'Pulls badly broken proteins out of the workshop so they can be tagged for recycling.',
        es: 'Aparta del taller las proteínas que ya no tienen arreglo para etiquetarlas y reciclarlas.',
      },
      process: {
        en: 'Extracts irreparably misfolded chains from the folding compartment for targeted breakdown.',
        es: 'Extrae las proteínas irreparables del compartimento de plegamiento para enviarlas a degradación.',
      },
    },
    successMessage: {
      simple: { en: 'Broken pieces pulled aside! Now stick recycle tags on them.', es: '¡Piezas rotas separadas! Ahora ponles etiquetas de reciclaje.' },
      process: { en: 'Defective proteins triaged—ready for breakdown tagging.', es: 'Proteínas defectuosas separadas: listas para etiquetarse.' },
    },
  },
  'gar_e3': {
    name: {
      simple: { en: 'Recycle-Tag Stamper', es: 'Etiquetadora de reciclaje' },
      process: { en: 'Targeted Breakdown Tagging', es: 'Etiquetado para degradación proteica' },
    },
    compartment: {
      simple: { en: 'Cleanup Bay · Tagging', es: 'Zona de reciclaje · Etiquetado' },
      process: { en: 'Quality Control · Breakdown Tagging', es: 'Control de calidad · Etiquetado' },
    },
    functionDesc: {
      simple: {
        en: 'Clips a bright chain of recycle tags onto broken proteins so only damaged ones get shredded.',
        es: 'Coloca una cadena de etiquetas de reciclaje sobre las piezas rotas para no tocar las sanas.',
      },
      process: {
        en: 'Attaches targeted breakdown chains exclusively to damaged proteins destined for recycling.',
        es: 'Añade cadenas de marcaje exclusivamente a las proteínas dañadas destinadas a desmontarse.',
      },
    },
    successMessage: {
      simple: { en: 'Recycle tags clipped on! Feed them into the shredder barrel.', es: '¡Etiquetas puestas! Llévalas al barril triturador.' },
      process: { en: 'Breakdown tags attached—ready for proteasomal dismantling.', es: 'Etiquetas colocadas: listas para el desmontaje en el triturador.' },
    },
  },
  'gar_proteasome': {
    name: {
      simple: { en: 'Protein Shredder Barrel', es: 'Barril triturador de proteínas' },
      process: { en: 'Protein Breakdown Chamber', es: 'Cámara de degradación proteica' },
    },
    compartment: {
      simple: { en: 'Cleanup Bay · Shredder', es: 'Zona de reciclaje · Triturador' },
      process: { en: 'Quality Control · Breakdown', es: 'Control de calidad · Degradación' },
    },
    functionDesc: {
      simple: {
        en: 'Unrolls tagged junk proteins and chops them back into clean building blocks the cell can reuse.',
        es: 'Desenrolla las proteínas etiquetadas y las corta en bloques limpios que la célula vuelve a usar.',
      },
      process: {
        en: 'Unfolds tagged proteins and dismantles them into reusable amino-acid building blocks.',
        es: 'Despliega las proteínas marcadas y las descompone en bloques reutilizables para nueva síntesis.',
      },
    },
    successMessage: {
      simple: { en: 'Shredded into fresh blocks! Now flag the leaking old powerhouse.', es: '¡Trituradas en bloques nuevos! Ahora marca la central vieja que gotea.' },
      process: { en: 'Protein breakdown complete—next, flag the damaged energy generator.', es: 'Degradación proteica lista: ahora marca la central dañada.' },
    },
  },
  'gar_mito_sensor': {
    name: {
      simple: { en: 'Sparking Old Powerhouse', es: 'Central vieja con fugas' },
      process: { en: 'Damaged Powerhouse Flagging', es: 'Marcaje de central energética dañada' },
    },
    compartment: {
      simple: { en: 'Cleanup Bay · Heavy Recycling', es: 'Zona de reciclaje · Piezas grandes' },
      process: { en: 'Organelle Autophagy · Damage Flag', es: 'Autofagia celular · Señal de daño' },
    },
    functionDesc: {
      simple: {
        en: 'A worn-out powerhouse leaking harmful sparks—mark its surface so the cleanup crew can wrap it.',
        es: 'Una central gastada que suelta chispas dañinas: márcala para que el equipo de limpieza la envuelva.',
      },
      process: {
        en: 'Failing energy generator leaking reactive waste; marking it initiates whole-organelle autophagy.',
        es: 'Central energética agotada con fugas dañinas; marcarla inicia la autofagia del orgánulo completo.',
      },
    },
    successMessage: {
      simple: { en: 'Old powerhouse marked! Wrap it up in a double-walled bag.', es: '¡Central vieja marcada! Envuélvela en una bolsa de doble capa.' },
      process: { en: 'Damaged organelle flagged—ready to seal the autophagy pouch.', es: 'Orgánulo dañado marcado: listo para envolverlo en autofagia.' },
    },
  },
  'gar_autophagosome': {
    name: {
      simple: { en: 'Double-Walled Cleanup Bag', es: 'Bolsa sellada de doble capa' },
      process: { en: 'Double-Membrane Autophagy Pouch', es: 'Bolsa de doble membrana (autofagia)' },
    },
    compartment: {
      simple: { en: 'Cleanup Bay · Sealing', es: 'Zona de reciclaje · Sellado' },
      process: { en: 'Organelle Autophagy · Enclosure', es: 'Autofagia celular · Envoltura' },
    },
    functionDesc: {
      simple: {
        en: 'Wraps the leaking powerhouse completely so its sparks cannot hurt the rest of the cell.',
        es: 'Envuelve por completo la central dañada para que sus chispas no afecten al resto de la célula.',
      },
      process: {
        en: 'Seals the flagged organelle inside a protective double membrane for safe transport to recycling.',
        es: 'Encierra el orgánulo marcado en una doble membrana protectora para llevarlo a reciclaje.',
      },
    },
    successMessage: {
      simple: { en: 'Safely bagged! Now warm up the acid recycling chamber.', es: '¡Bien sellada! Ahora activa la cámara ácida de reciclaje.' },
      process: { en: 'Autophagy pouch sealed—preparing the acidic digestion chamber next.', es: 'Bolsa de autofagia sellada: activando ahora la cámara de digestión.' },
    },
  },
  'gar_vatpase': {
    name: {
      simple: { en: 'Acid-Bath Pump', es: 'Bomba del baño ácido' },
      process: { en: 'Digestion Chamber Acidification', es: 'Acidificación de la cámara digestiva' },
    },
    compartment: {
      simple: { en: 'Recycling Center · Acid Pump', es: 'Centro de reciclaje · Bomba ácida' },
      process: { en: 'Digestion Chamber · Activation', es: 'Cámara digestiva · Activación' },
    },
    functionDesc: {
      simple: {
        en: 'Fills the recycling vat with gentle acid so its breakdown tools switch on at full strength.',
        es: 'Activa la acidez del tanque de reciclaje para que sus herramientas deshagan la carga vieja.',
      },
      process: {
        en: 'Acidifies the digestion chamber to the optimal level required to activate recycling enzymes.',
        es: 'Acidifica la cámara de digestión al nivel óptimo necesario para activar las enzimas recicladoras.',
      },
    },
    successMessage: {
      simple: { en: 'Acid bath active! Merge the sealed bag inside to recycle it.', es: '¡Baño ácido listo! Fusiona la bolsa sellada para reciclarla.' },
      process: { en: 'Chamber acidified—ready for final fusion and organelle recycling.', es: 'Cámara acidificada: lista para la fusión y el reciclaje final.' },
    },
  },
  'gar_autolysosome': {
    name: {
      simple: { en: 'Full-Parts Recycling Vat', es: 'Cámara final de reciclaje' },
      process: { en: 'Autophagy Fusion & Recycling Chamber', es: 'Fusión y reciclaje de orgánulos' },
    },
    compartment: {
      simple: { en: 'Recycling Center · Fusion', es: 'Centro de reciclaje · Fusión' },
      process: { en: 'Digestion Chamber · Recycling', es: 'Cámara digestiva · Reciclaje' },
    },
    functionDesc: {
      simple: {
        en: 'Melts down the bagged powerhouse into clean building materials the cell can use to build anew.',
        es: 'Desarma la central dañada en materiales limpios que la célula vuelve a usar para construir.',
      },
      process: {
        en: 'Fuses the sealed pouch with the acidic chamber, recovering raw materials and restoring cell cleanliness.',
        es: 'Fusiona la bolsa sellada con la cámara ácida, recuperando suministros y despejando la célula.',
      },
    },
    successMessage: {
      simple: { en: 'All garbage recycled into fresh parts! The cell is spotless.', es: '¡Todo reciclado en materiales limpios! La célula quedó reluciente.' },
      process: { en: 'Autophagy recycling complete—cellular quality control restored!', es: 'Autofagia completada: ¡control de calidad y limpieza restaurados!' },
    },
  },
  'gar_atp_1': ATP_RELAY_SPEC,

  // === MISSION 11: ENERGY CRISIS ===
  'ec_pyruvate': {
    name: {
      simple: { en: 'Powerhouse Fuel Intake Door', es: 'Puerta de combustible de la central' },
      process: { en: 'Fuel Import Gate (Cellular Respiration)', es: 'Compuerta de entrada de combustible' },
    },
    compartment: {
      simple: { en: 'Powerhouse Entrance', es: 'Entrada de la central de energía' },
      process: { en: 'Energy Generator · Fuel Import', es: 'Central energética · Entrada' },
    },
    functionDesc: {
      simple: {
        en: 'Brings broken-down sugar fuel inside the powerhouse so the main energy engine can start.',
        es: 'Introduce el combustible sacado del azúcar dentro de la central para arrancar el motor.',
      },
      process: {
        en: 'Imports sugar-derived fuel across the inner powerhouse boundary to feed cellular respiration.',
        es: 'Importa el combustible derivado del azúcar hacia el núcleo energético para iniciar la respiración.',
      },
    },
    successMessage: {
      simple: { en: 'Fuel loaded into the powerhouse! Spin up the charging wheel.', es: '¡Combustible dentro de la central! Enciende la rueda cargadora.' },
      process: { en: 'Fuel imported—ready to spin the central energy-extraction cycle.', es: 'Combustible importado: listo para activar el ciclo central de energía.' },
    },
  },
  'ec_tca': {
    name: {
      simple: { en: 'Battery-Charging Wheel', es: 'Rueda cargadora de baterías' },
      process: { en: 'Central Energy-Extraction Cycle', es: 'Ciclo central de extracción energética' },
    },
    compartment: {
      simple: { en: 'Powerhouse Core', es: 'Núcleo de la central de energía' },
      process: { en: 'Energy Generator · Core Cycle', es: 'Central energética · Ciclo central' },
    },
    functionDesc: {
      simple: {
        en: 'Breaks fuel apart step by step to fill tiny rechargeable batteries with high-energy charges.',
        es: 'Extrae la energía del combustible paso a paso para cargar pequeñas baterías recargables.',
      },
      process: {
        en: 'Oxidizes imported fuel through a cyclic pathway, loading high-energy carriers for the transfer chain.',
        es: 'Extrae energía del combustible en un ciclo continuo, cargando portadores para la cadena respiratoria.',
      },
    },
    successMessage: {
      simple: { en: 'Batteries charged! Plug them into the first pressure pump.', es: '¡Baterías cargadas! Conéctalas a la primera bomba de presión.' },
      process: { en: 'Energy carriers charged—ready to enter the respiratory transfer chain.', es: 'Portadores cargados: listos para alimentar la cadena respiratoria.' },
    },
  },
  'ec_complex1': {
    name: {
      simple: { en: 'Pressure Pump 1', es: 'Bomba de presión 1' },
      process: { en: 'Respiratory Chain · Station 1', es: 'Cadena respiratoria · Estación 1' },
    },
    compartment: {
      simple: { en: 'Powerhouse Inner Wall · Pump 1', es: 'Pared interna · Bomba 1' },
      process: { en: 'Energy Generator · Transfer Chain', es: 'Central energética · Cadena respiratoria' },
    },
    functionDesc: {
      simple: {
        en: 'Takes charge from full batteries and starts pumping pressure across the powerhouse wall.',
        es: 'Toma la carga de las baterías llenas y empieza a acumular presión al otro lado de la pared.',
      },
      process: {
        en: 'Accepts high-energy electrons from loaded carriers and pumps charges to begin building membrane pressure.',
        es: 'Recibe la carga de los portadores energéticos y bombea cargas para empezar a crear presión.',
      },
    },
    successMessage: {
      simple: { en: 'Pump 1 running! Pass the charge to Pressure Pump 2.', es: '¡Bomba 1 en marcha! Pasa la corriente hacia la bomba 2.' },
      process: { en: 'Station 1 active—passing energy along the respiratory chain.', es: 'Estación 1 activa: pasando el flujo hacia el siguiente relevo.' },
    },
  },
  'ec_complex3': {
    name: {
      simple: { en: 'Pressure Pump 2', es: 'Bomba de presión 2' },
      process: { en: 'Respiratory Chain · Relay Station', es: 'Cadena respiratoria · Estación intermedia' },
    },
    compartment: {
      simple: { en: 'Powerhouse Inner Wall · Pump 2', es: 'Pared interna · Bomba 2' },
      process: { en: 'Energy Generator · Transfer Chain', es: 'Central energética · Cadena respiratoria' },
    },
    functionDesc: {
      simple: {
        en: 'Relays the flowing energy forward while boosting the pressure behind the powerhouse dam.',
        es: 'Pasa la energía al siguiente tramo mientras sube aún más la presión detrás de la presa.',
      },
      process: {
        en: 'Transfers energy along the inner boundary and adds a second surge to the electrochemical pressure gradient.',
        es: 'Transfiere la energía por la membrana interna y refuerza el gradiente de presión energética.',
      },
    },
    successMessage: {
      simple: { en: 'Pressure climbing fast! Connect the final oxygen exhaust pump.', es: '¡La presión sube rápido! Conecta la bomba final con oxígeno.' },
      process: { en: 'Relay station active—advancing to the final oxygen-driven step.', es: 'Estación intermedia activa: avanzando al paso final con oxígeno.' },
    },
  },
  'ec_complex4': {
    name: {
      simple: { en: 'Final Oxygen Pump', es: 'Bomba final con oxígeno' },
      process: { en: 'Respiratory Chain · Oxygen Finisher', es: 'Cadena respiratoria · Estación final' },
    },
    compartment: {
      simple: { en: 'Powerhouse Inner Wall · Pump 3', es: 'Pared interna · Bomba 3' },
      process: { en: 'Energy Generator · Oxygen Step', es: 'Central energética · Paso final' },
    },
    functionDesc: {
      simple: {
        en: 'Hands finished charges cleanly to oxygen to make harmless water and top off the pressure dam.',
        es: 'Entrega la carga final al oxígeno formando agua limpia y llena al máximo la presa de presión.',
      },
      process: {
        en: 'Completes the respiratory chain by transferring electrons to oxygen to form water and peak the gradient.',
        es: 'Cierra la cadena respiratoria entregando la carga al oxígeno para formar agua y maximizar la presión.',
      },
    },
    successMessage: {
      simple: { en: 'Pressure dam full! Now spin the main energy turbine.', es: '¡Presa de presión llena! Ahora haz girar la turbina de energía.' },
      process: { en: 'Gradient maximized—ready to drive the rotary energy turbine.', es: 'Gradiente al máximo: listo para hacer girar la turbina energética.' },
    },
  },
  'ec_atp_synthase': {
    name: {
      simple: { en: 'Spinning Energy Turbine', es: 'Turbina giratoria de energía' },
      process: { en: 'Rotary Cellular Energy Turbine', es: 'Turbina rotatoria de síntesis energética' },
    },
    compartment: {
      simple: { en: 'Powerhouse Inner Wall · Turbine', es: 'Pared interna · Turbina' },
      process: { en: 'Energy Generator · Rotary Synthesis', es: 'Central energética · Síntesis' },
    },
    functionDesc: {
      simple: {
        en: 'Lets stored pressure rush through like water in a dam, spinning out fresh packets of cell fuel.',
        es: 'Deja pasar la presión acumulada como el agua en una presa para fabricar combustible fresco.',
      },
      process: {
        en: 'Channels the stored membrane gradient through a rotary engine to synthesize usable cellular energy.',
        es: 'Aprovecha la presión acumulada para girar una turbina y sintetizar energía celular utilizable.',
      },
    },
    successMessage: {
      simple: { en: 'Turbine spinning out fresh fuel! Ship it out to the cell.', es: '¡Turbina fabricando combustible fresco! Envíalo al resto de la célula.' },
      process: { en: 'Energy synthesis surging—ready to export fresh energy outward.', es: 'Síntesis energética a pleno rendimiento: lista para exportarse.' },
    },
  },
  'ec_ant': {
    name: {
      simple: { en: 'Fuel Delivery Doorway', es: 'Compuerta de entrega de combustible' },
      process: { en: 'Cellular Energy Export Gate', es: 'Compuerta de exportación energética' },
    },
    compartment: {
      simple: { en: 'Powerhouse Exit', es: 'Salida de la central de energía' },
      process: { en: 'Energy Generator · Export', es: 'Central energética · Exportación' },
    },
    functionDesc: {
      simple: {
        en: 'Ships full fuel packets out into the cell while trading empty ones back in for recharging.',
        es: 'Envía paquetes llenos de combustible a la célula y trae los vacíos de vuelta para recargarlos.',
      },
      process: {
        en: 'Exchanges freshly synthesized energy out to the cell interior while returning spent units for recharge.',
        es: 'Exporta la energía recién fabricada hacia el interior celular mientras devuelve las gastadas para recarga.',
      },
    },
    successMessage: {
      simple: { en: 'Power restored across the whole cell! Crisis averted.', es: '¡Energía restaurada en toda la célula! Crisis superada.' },
      process: { en: 'Energy export restored—cellular respiration rescued the cell!', es: 'Exportación energética restaurada: ¡respiración celular recuperada!' },
    },
  },
  'ec_ros_aggregate': {
    name: {
      simple: { en: 'Spark-Damaged Clump', es: 'Grumo dañado por chispas' },
      process: { en: 'Oxidatively Damaged Protein Clump', es: 'Acumulación dañada por estrés oxidativo' },
    },
    compartment: {
      simple: { en: 'Powerhouse Side Bay', es: 'Central de energía · Limpieza' },
      process: { en: 'Energy Generator · Cleanup', es: 'Central energética · Limpieza' },
    },
    functionDesc: {
      simple: {
        en: 'Worn parts scorched during the power outage—clean them up to calm the powerhouse.',
        es: 'Piezas chamuscadas por el fallo de energía: límpialas para calmar la central.',
      },
      process: {
        en: 'Proteins damaged by reactive oxygen leaks; clearing them lowers stress and reclaims supplies.',
        es: 'Proteínas dañadas por fugas oxidativas; limpiarlas reduce la sobrecarga y recupera suministros.',
      },
    },
    successMessage: {
      simple: { en: 'Scorched clump cleared! Powerhouse stress dropped.', es: '¡Grumo limpiado! Bajó el estrés en la central.' },
      process: { en: 'Oxidative aggregate cleared—cellular balance improved.', es: 'Acumulación oxidativa retirada: mejoró el equilibrio celular.' },
    },
  },

  // === MISSION 12: THE BROKEN MEMBRANE ===
  'bmr_ca2': {
    name: {
      simple: { en: 'Wall-Tear Alarm & Emergency Crew', es: 'Alarma de rotura y equipo de emergencia' },
      process: { en: 'Calcium Tear-Detection Sensor', es: 'Sensor de rotura por entrada de calcio' },
    },
    compartment: {
      simple: { en: 'Outer Cell Skin · Tear Site', es: 'Envoltura exterior · Grieta' },
      process: { en: 'Cell Boundary · Wound Detection', es: 'Frontera celular · Detección de daño' },
    },
    functionDesc: {
      simple: {
        en: 'Senses the sudden rush of outside calcium through the tear and marks the exact spot to seal.',
        es: 'Detecta la entrada repentina de calcio por la grieta y marca el punto exacto que hay que sellar.',
      },
      process: {
        en: 'Detects localized calcium influx at the torn boundary and initiates emergency membrane repair.',
        es: 'Detecta la entrada brusca de calcio en la grieta e inicia la respuesta de reparación de membrana.',
      },
    },
    successMessage: {
      simple: { en: 'Tear flagged! Now make fresh repair lipids.', es: '¡Grieta ubicada! Ahora fabrica lípidos de repuesto.' },
      process: { en: 'Breach detected—activating fresh membrane lipid synthesis.', es: 'Brecha detectada: activando la síntesis de lípidos de repuesto.' },
    },
  },
  'bmr_lipids': {
    name: {
      simple: { en: 'Fresh Wrapper-Material Maker', es: 'Fábrica de material de envoltura' },
      process: { en: 'Replacement Lipid Synthesis Hub', es: 'Estación de síntesis de lípidos de repuesto' },
    },
    compartment: {
      simple: { en: 'Lipid & Supply Maker', es: 'Fábrica de lípidos y suministros' },
      process: { en: 'Lipid Synthesis Network', es: 'Red de síntesis de lípidos' },
    },
    functionDesc: {
      simple: {
        en: 'Produces fresh oily patch sheets so the cell has plenty of spare skin to close the hole.',
        es: 'Fabrica láminas frescas de lípidos para que la célula tenga material de sobra para tapar el hueco.',
      },
      process: {
        en: 'Synthesizes replacement membrane lipids needed to assemble emergency patch vesicles.',
        es: 'Sintetiza lípidos de membrana de repuesto necesarios para armar las vesículas parche.',
      },
    },
    successMessage: {
      simple: { en: 'Patch sheets ready! Rush the repair bubbles to the tear.', es: '¡Láminas listas! Lleva rápido las burbujas parche a la grieta.' },
      process: { en: 'Replacement lipids synthesized—mobilizing repair vesicles to the breach.', es: 'Lípidos de repuesto sintetizados: enviando vesículas parche a la brecha.' },
    },
  },
  'bmr_vesicles': {
    name: {
      simple: { en: 'Emergency Patch Bubbles', es: 'Burbujas parche de emergencia' },
      process: { en: 'Emergency Lipid Repair Vesicles', es: 'Vesículas de reparación de membrana' },
    },
    compartment: {
      simple: { en: 'Repair Lane → Outer Skin', es: 'Ruta de emergencia → Envoltura' },
      process: { en: 'Membrane Repair · Patch Delivery', es: 'Reparación de membrana · Envío' },
    },
    functionDesc: {
      simple: {
        en: 'Rushes spare membrane bubbles straight up to the torn gap before the cell loses its contents.',
        es: 'Lleva burbujas de repuesto a toda prisa hasta la grieta antes de que se escape el interior.',
      },
      process: {
        en: 'Delivers lipid-rich repair vesicles rapidly to the wound edge for emergency patch fusion.',
        es: 'Transporta vesículas ricas en lípidos hasta el borde roto para fusionarlas como parche.',
      },
    },
    successMessage: {
      simple: { en: 'Patch bubbles arrived! Fuse them across the opening.', es: '¡Burbujas parche en el lugar! Fusiónalas sobre la abertura.' },
      process: { en: 'Repair vesicles on site—ready for calcium-triggered patch fusion.', es: 'Vesículas en posición: listas para fusionar el parche.' },
    },
  },
  'bmr_patch': {
    name: {
      simple: { en: 'Emergency Patch Sealer', es: 'Sellador de parche de emergencia' },
      process: { en: 'Calcium-Triggered Patch Fusion', es: 'Fusión del parche de membrana' },
    },
    compartment: {
      simple: { en: 'Outer Cell Skin · Patch Seal', es: 'Envoltura exterior · Sellado' },
      process: { en: 'Cell Boundary · Patch Fusion', es: 'Frontera celular · Fusión' },
    },
    functionDesc: {
      simple: {
        en: 'Melts the patch bubbles together right over the hole, stopping the leak right away.',
        es: 'Funde las burbujas parche entre sí sobre el agujero, frenando la fuga al instante.',
      },
      process: {
        en: 'Fuses docked repair vesicles across the tear to seal the open breach and stop ion leakage.',
        es: 'Fusiona las vesículas sobre la rotura para cerrar la brecha y frenar la fuga de inmediato.',
      },
    },
    successMessage: {
      simple: { en: 'Leak plugged! Now trim away the jagged torn edge.', es: '¡Fuga tapada! Ahora recorta los bordes desgarrados.' },
      process: { en: 'Breach sealed—proceeding to damaged-rim trimming.', es: 'Brecha sellada: pasando al recorte del borde dañado.' },
    },
  },
  'bmr_escrt': {
    name: {
      simple: { en: 'Spiral Edge Trimmer', es: 'Recortador en espiral del borde' },
      process: { en: 'Damaged-Rim Trimming & Resealing', es: 'Recorte y sellado del borde dañado' },
    },
    compartment: {
      simple: { en: 'Outer Cell Skin · Trimming', es: 'Envoltura exterior · Recorte' },
      process: { en: 'Cell Boundary · Rim Shedding', es: 'Frontera celular · Recorte' },
    },
    functionDesc: {
      simple: {
        en: 'Curls around the frayed rim and snips the damaged bit off cleanly so the new skin lies smooth.',
        es: 'Se enrolla alrededor del borde roto y recorta el trozo dañado para dejar la envoltura lisa.',
      },
      process: {
        en: 'Constricts around the damaged wound rim to shed injured membrane and finish resealing.',
        es: 'Rodea el borde lesionado para desprender el fragmento roto y completar el sellado limpio.',
      },
    },
    successMessage: {
      simple: { en: 'Rough edge trimmed smooth! Now brace the wall from inside.', es: '¡Borde alisado! Ahora refuerza la pared desde adentro.' },
      process: { en: 'Damaged rim shed—ready to rebuild inner structural bracing.', es: 'Borde dañado recortado: listo para reforzar el soporte interno.' },
    },
  },
  'bmr_actin': {
    name: {
      simple: { en: 'Inner Wall Support Frame', es: 'Soporte interno de la envoltura' },
      process: { en: 'Inner Boundary Structural Bracing', es: 'Refuerzo estructural de la frontera' },
    },
    compartment: {
      simple: { en: 'Inner Wall · Support Frame', es: 'Pared interior · Refuerzo' },
      process: { en: 'Cell Boundary · Structural Restoration', es: 'Frontera celular · Refuerzo' },
    },
    functionDesc: {
      simple: {
        en: 'Rebuilds the criss-cross support frame beneath the patched skin so it stays strong under pressure.',
        es: 'Reconstruye el armazón de soporte bajo el parche para que la envoltura vuelva a resistir.',
      },
      process: {
        en: 'Re-anchors the structural mesh beneath the repaired patch, restoring full mechanical strength.',
        es: 'Reconstruye la malla estructural bajo la zona reparada devolviendo su resistencia mecánica.',
      },
    },
    successMessage: {
      simple: { en: 'Outer skin patched, smoothed, and braced strong!', es: '¡Envoltura parcheada, alisada y reforzada!' },
      process: { en: 'Structural bracing restored—membrane repair complete!', es: 'Soporte estructural restaurado: ¡reparación de membrana completa!' },
    },
  },
  'bmr_atp_node': ATP_RELAY_SPEC,

  // === MISSION 13: SHOULD WE DIVIDE? ===
  'dv_atm': {
    name: {
      simple: { en: 'DNA-Break Alarm Sensor', es: 'Sensor de rotura del ADN' },
      process: { en: 'DNA-Damage Detection Sensor', es: 'Sensor de detección de daño al ADN' },
    },
    compartment: {
      simple: { en: 'Control Center · Safety Check', es: 'Centro de control · Inspección' },
      process: { en: 'Gene Control Center · Damage Sensing', es: 'Centro de control · Detección' },
    },
    functionDesc: {
      simple: {
        en: 'Spots a snapped DNA strand right away and sounds the alarm before the cell tries to copy it.',
        es: 'Detecta al instante una hebra de ADN partida y da la alerta antes de intentar dividir la célula.',
      },
      process: {
        en: 'Detects double-strand DNA breaks and initiates the cell-cycle safety checkpoint.',
        es: 'Detecta roturas en ambas hebras del ADN e inicia el punto de control del ciclo celular.',
      },
    },
    successMessage: {
      simple: { en: 'Break spotted! Wake up the main DNA safety guard.', es: '¡Rotura detectada! Despierta al guardián de seguridad del ADN.' },
      process: { en: 'DNA damage sensed—activating the central checkpoint guardian.', es: 'Daño al ADN detectado: activando el guardián del punto de control.' },
    },
  },
  'dv_p53': {
    name: {
      simple: { en: 'DNA Safety Guardian', es: 'Guardián de seguridad del ADN' },
      process: { en: 'Cell-Cycle Checkpoint Guardian', es: 'Guardián del punto de control celular' },
    },
    compartment: {
      simple: { en: 'Control Center · Safety Guard', es: 'Centro de control · Guardián' },
      process: { en: 'Gene Control Center · Checkpoint Relay', es: 'Centro de control · Punto de control' },
    },
    functionDesc: {
      simple: {
        en: 'Steps in as the safety boss, deciding to pause cell division until every snapped DNA piece is fixed.',
        es: 'Toma el mando de seguridad para pausar la división hasta que el ADN roto quede reparado.',
      },
      process: {
        en: 'Stabilizes in response to DNA damage to coordinate cell-cycle arrest and repair activation.',
        es: 'Se activa frente al daño del ADN para coordinar la pausa del ciclo y la reparación.',
      },
    },
    successMessage: {
      simple: { en: 'Safety guard awake! Pull the division pause brake.', es: '¡Guardián despierto! Acciona el freno de división.' },
      process: { en: 'Checkpoint guardian stabilized—ready to engage division arrest.', es: 'Guardián activo: listo para accionar la pausa del ciclo celular.' },
    },
  },
  'dv_p21': {
    name: {
      simple: { en: 'Division Pause Brake', es: 'Freno de pausa de la división' },
      process: { en: 'Cell-Cycle Arrest Brake', es: 'Freno del punto de control del ciclo' },
    },
    compartment: {
      simple: { en: 'Control Center · Pause Gate', es: 'Centro de control · Freno' },
      process: { en: 'Gene Control Center · Cycle Arrest', es: 'Centro de control · Pausa' },
    },
    functionDesc: {
      simple: {
        en: 'Holds cell division safely on pause so no broken DNA recipes get copied into a daughter cell.',
        es: 'Mantiene en pausa la división para que ninguna receta rota pase a la nueva célula.',
      },
      process: {
        en: 'Halts entry into DNA copying and cell division until the damaged strands are fully mended.',
        es: 'Detiene el avance hacia la copia del ADN y la división hasta reparar las roturas.',
      },
    },
    successMessage: {
      simple: { en: 'Division safely paused! Now mend the snapped DNA strands.', es: '¡División en pausa segura! Ahora repara el ADN partido.' },
      process: { en: 'Cell-cycle arrest engaged—proceeding to DNA break repair.', es: 'Pausa del ciclo activada: pasando a la reparación del ADN.' },
    },
  },
  'dv_repair': {
    name: {
      simple: { en: 'DNA Mending Crew', es: 'Equipo reparador del ADN' },
      process: { en: 'DNA Break-Repair Station', es: 'Estación de reparación de roturas del ADN' },
    },
    compartment: {
      simple: { en: 'Control Center · Repair Bench', es: 'Centro de control · Reparación' },
      process: { en: 'Gene Control Center · DNA Repair', es: 'Centro de control · Reparación' },
    },
    functionDesc: {
      simple: {
        en: 'Brings the two snapped DNA ends back together and seals them cleanly into one whole strand.',
        es: 'Junta los dos extremos rotos del ADN y los vuelve a sellar en una sola hebra intacta.',
      },
      process: {
        en: 'Bridges and reseals broken double-strand DNA backbones to restore genome integrity.',
        es: 'Une y sella las hebras partidas del ADN para devolverle su integridad completa.',
      },
    },
    successMessage: {
      simple: { en: 'DNA mended whole! Now stand down the safety pause.', es: '¡ADN reparado por completo! Ahora levanta la pausa de seguridad.' },
      process: { en: 'DNA repair complete—ready to reset the checkpoint brake.', es: 'Reparación del ADN completa: listo para liberar el punto de control.' },
    },
  },
  'dv_mdm2': {
    name: {
      simple: { en: 'Brake-Release Reset Station', es: 'Estación de liberación del freno' },
      process: { en: 'Checkpoint Reset & Release', es: 'Reinicio y liberación del punto de control' },
    },
    compartment: {
      simple: { en: 'Control Center · Brake Reset', es: 'Centro de control · Reinicio' },
      process: { en: 'Gene Control Center · Checkpoint Reset', es: 'Centro de control · Reinicio' },
    },
    functionDesc: {
      simple: {
        en: 'Clears the temporary pause guard once the DNA is whole again so the cell can move forward.',
        es: 'Retira la señal de pausa temporal ahora que el ADN está sano para reanudar la marcha.',
      },
      process: {
        en: 'Turns down the checkpoint guardian after successful repair so the cell cycle can resume.',
        es: 'Desactiva el guardián de pausa tras comprobar la reparación para reanudar el ciclo celular.',
      },
    },
    successMessage: {
      simple: { en: 'Pause lifted! Give the green light for safe division.', es: '¡Pausa levantada! Da luz verde a la división segura.' },
      process: { en: 'Checkpoint reset—ready to clear the final division gate.', es: 'Punto de control reiniciado: listo para aprobar la división final.' },
    },
  },
  'dv_spindle': {
    name: {
      simple: { en: 'Safe Cell-Division Gate', es: 'Compuerta de división segura' },
      process: { en: 'Safe Chromosome-Splitting Checkpoint', es: 'Punto de control de reparto cromosómico' },
    },
    compartment: {
      simple: { en: 'Control Center · Division Gate', es: 'Centro de control · División' },
      process: { en: 'Gene Control Center · Cell Division', es: 'Centro de control · División celular' },
    },
    functionDesc: {
      simple: {
        en: 'Checks that every DNA copy is lined up evenly so both new cells receive a complete manual.',
        es: 'Verifica que cada copia del ADN esté bien alineada para que ambas células hijas reciban el manual completo.',
      },
      process: {
        en: 'Confirms balanced chromosome alignment before authorizing clean, equal cell division.',
        es: 'Confirma la alineación equilibrada de los cromosomas antes de autorizar una división exacta.',
      },
    },
    successMessage: {
      simple: { en: 'All clear! The cell is ready to divide safely and make new life.', es: '¡Luz verde! La célula está lista para dividirse y crear nueva vida.' },
      process: { en: 'Division checkpoint passed—safe cell division authorized!', es: 'Control de división aprobado: ¡división celular segura autorizada!' },
    },
  },
  'dv_atp_node': ATP_RELAY_SPEC,
};

const SUPPLY_COPY: Record<string, SupplyCopySpec> = {
  // Mission 1: from-gene-to-signal
  'from-gene-to-signal-ring-glut-atp': {
    name: {
      simple: { en: 'Sugar Intake & Fuel Station', es: 'Entrada de azúcar y combustible' },
      process: { en: 'Glucose Intake & Energy Respiration', es: 'Entrada de glucosa y respiración energética' },
    },
    functionDesc: {
      simple: { en: 'Brings sugar inside and turns it into fresh fuel packets for your mission.', es: 'Trae azúcar del exterior y la convierte en combustible fresco para tu recorrido.' },
      process: { en: 'Imports glucose across the boundary and routes it to cellular respiration to replenish energy.', es: 'Importa glucosa por la frontera y la dirige a la respiración celular para reponer energía.' },
    },
    why: {
      simple: { en: 'Needs fuel: every copier, builder, and carrier runs on fresh cell fuel.', es: 'Necesita combustible: cada copiadora, constructor y cargador gasta combustible.' },
      process: { en: 'Limiting factor: cellular energy fuels copying, folding, transport, and signaling steps.', es: 'Factor limitante: la energía celular impulsa la transcripción, el transporte y las señales.' },
    },
  },
  'from-gene-to-signal-ring-amino-ntp': {
    name: {
      simple: { en: 'Building-Block Importer', es: 'Entrada de bloques de construcción' },
      process: { en: 'Raw Building-Block Supply Gate', es: 'Compuerta de suministros constructivos' },
    },
    functionDesc: {
      simple: { en: 'Brings in fresh bricks needed to print genetic messages and build new proteins.', es: 'Introduce los bloques necesarios para imprimir mensajes y armar nuevas proteínas.' },
      process: { en: 'Imports essential raw precursors required for genetic copying and protein synthesis.', es: 'Importa precursores esenciales necesarios para la transcripción y la síntesis proteica.' },
    },
    why: {
      simple: { en: 'Needs blocks: builders stop if there are no spare pieces to link.', es: 'Necesita bloques: los constructores se detienen si se quedan sin piezas.' },
      process: { en: 'Limiting factor: raw building supplies are required to sustain transcription and translation.', es: 'Factor limitante: los suministros base son indispensables para transcribir y traducir.' },
    },
  },
  'from-gene-to-signal-ring-er-redox': {
    name: {
      simple: { en: 'Folding Helper Refresh Bay', es: 'Recarga de asistentes de plegado' },
      process: { en: 'Workshop Folding-Balance Station', es: 'Estación de equilibrio del plegamiento' },
    },
    functionDesc: {
      simple: { en: 'Refreshes tired folding helpers and calms the protein workshop.', es: 'Renueva los asistentes de plegado cansados y devuelve la calma al taller.' },
      process: { en: 'Restores workshop chemical balance and recycles folding helpers to relieve overload.', es: 'Restaura el equilibrio químico del taller y renueva los asistentes de plegamiento.' },
    },
    why: {
      simple: { en: 'Needs folding space: busy helpers get overwhelmed if the workshop crowds up.', es: 'Necesita plegado: si el taller se llena demasiado, los asistentes se saturan.' },
      process: { en: 'Limiting factor: assisted folding capacity drops when the workshop becomes congested.', es: 'Factor limitante: la capacidad de plegamiento cae cuando el taller se congestiona.' },
    },
  },
  'from-gene-to-signal-ring-ser-lipids': {
    name: {
      simple: { en: 'Spare Bubble-Wrapper Maker', es: 'Reserva de material de envoltura' },
      process: { en: 'Membrane Lipid Replenishment', es: 'Reposición de lípidos de membrana' },
    },
    functionDesc: {
      simple: { en: 'Makes fresh wrapper sheets so delivery bubbles never run out of material.', es: 'Fabrica láminas frescas para que nunca falte material al armar burbujas de envío.' },
      process: { en: 'Synthesizes fresh membrane lipids so continuous vesicle budding never depletes boundaries.', es: 'Sintetiza lípidos de membrana frescos para sostener el tráfico vesicular continuo.' },
    },
    why: {
      simple: { en: 'Needs wrapper material: every delivery bubble uses up a real piece of skin.', es: 'Necesita envoltura: cada burbuja de envío consume un trozo real de membrana.' },
      process: { en: 'Limiting factor: vesicular transport and fusion consume membrane lipids continuously.', es: 'Factor limitante: el transporte vesicular y la fusión consumen lípidos de membrana.' },
    },
  },

  // Mission 2: the-silent-gene
  'the-silent-gene-ring-acetyl-coa': {
    name: {
      simple: { en: 'Spool-Loosening Tag Supply', es: 'Suministro de etiquetas para abrir ADN' },
      process: { en: 'Chromatin-Opening Chemical Donor', es: 'Suministro químico para apertura del ADN' },
    },
    functionDesc: {
      simple: { en: 'Supplies the tiny release tags that help loosen tightly wound DNA spools.', es: 'Aporta las pequeñas etiquetas que permiten aflojar los carretes apretados de ADN.' },
      process: { en: 'Provides the chemical donor tags needed to relax compacted chromatin and open gene access.', es: 'Aporta los grupos químicos necesarios para relajar la cromatina y abrir el acceso al gen.' },
    },
    why: {
      simple: { en: 'Needs blocks: without release tags, locked DNA spools cannot open.', es: 'Necesita bloques: sin etiquetas de apertura, los carretes de ADN siguen cerrados.' },
      process: { en: 'Limiting factor: chromatin opening depends on chemical donor availability.', es: 'Factor limitante: la apertura de la cromatina depende de donadores químicos disponibles.' },
    },
  },
  'the-silent-gene-ring-akg-cofactor': {
    name: {
      simple: { en: 'Padlock-Remover Helper Supply', es: 'Recarga para quitar candados del ADN' },
      process: { en: 'Gene-Unlocking Cofactor Supply', es: 'Suministro para borrar marcas de cierre' },
    },
    functionDesc: {
      simple: { en: 'Brings in fresh helper ingredients so chemical padlocks can be wiped off cleanly.', es: 'Aporta ingredientes de apoyo para borrar los candados químicos que cerraban el manual.' },
      process: { en: 'Supplies metabolic cofactors required to erase silencing marks from compacted DNA.', es: 'Aporta los cofactores metabólicos necesarios para retirar las marcas de silenciamiento.' },
    },
    why: {
      simple: { en: 'Needs calm & helpers: removing DNA padlocks relies on steady support supplies.', es: 'Necesita calma y apoyo: retirar los candados del ADN exige suministros equilibrados.' },
      process: { en: 'Limiting factor: erasing repressive DNA marks depends on balanced metabolic cofactors.', es: 'Factor limitante: borrar las marcas de cierre depende del equilibrio metabólico.' },
    },
  },
  'the-silent-gene-ring-nuc-ntp': {
    name: {
      simple: { en: 'DNA Spool Organizer & Bricks', es: 'Organizador de carretes y bloques' },
      process: { en: 'Chromatin Organization & Supply Gate', es: 'Organización de cromatina y suministros' },
    },
    functionDesc: {
      simple: { en: 'Keeps opened DNA spools neat and untangled while copying is underway.', es: 'Mantiene los carretes abiertos bien ordenados y sin enredos mientras se copia la receta.' },
      process: { en: 'Maintains organized DNA packaging ahead of active transcription without tangling.', es: 'Mantiene ordenado el empaquetado del ADN durante la transcripción para evitar enredos.' },
    },
    why: {
      simple: { en: 'Needs order: opened DNA pages tangle if nobody holds the spools neat.', es: 'Necesita orden: las páginas abiertas del ADN se enredan si nadie sujeta los carretes.' },
      process: { en: 'Limiting factor: packaging helpers keep opened chromatin organized during copying.', es: 'Factor limitante: los asistentes de empaquetado mantienen ordenada la cromatina abierta.' },
    },
  },
  'the-silent-gene-ring-swisnf-atp': {
    name: {
      simple: { en: 'Control-Center Fuel Station', es: 'Estación de combustible del núcleo' },
      process: { en: 'Nuclear Chromatin-Remodeling Energy', es: 'Energía nuclear para apertura del ADN' },
    },
    functionDesc: {
      simple: { en: 'Pumps steady fuel to push heavy DNA spools open and launch the copier.', es: 'Aporta combustible constante para empujar los carretes de ADN y lanzar la copiadora.' },
      process: { en: 'Supplies continuous cellular energy to slide DNA packaging open and launch transcription.', es: 'Suministra energía celular continua para desplazar el empaquetado e iniciar la copia.' },
    },
    why: {
      simple: { en: 'Needs fuel: sliding heavy DNA spools takes real energy.', es: 'Necesita combustible: mover los carretes pesados del ADN requiere energía.' },
      process: { en: 'Limiting factor: cellular energy powers physical chromatin opening and launch.', es: 'Factor limitante: la energía celular impulsa el desplazamiento físico de la cromatina.' },
    },
  },

  // Mission 3: the-unfinished-message
  'the-unfinished-message-ring-sam-methyl': {
    name: {
      simple: { en: 'Front-Helmet Seal Supply', es: 'Reserva de piezas para tapa frontal' },
      process: { en: 'Message Front-Cap Donor Supply', es: 'Suministro para protección frontal' },
    },
    functionDesc: {
      simple: { en: 'Supplies the sealing pieces that finish the protective helmet on each new message.', es: 'Aporta las piezas de sellado que terminan la tapa protectora de cada mensaje nuevo.' },
      process: { en: 'Provides the chemical sealing groups required to finish protective front caps on messages.', es: 'Aporta los grupos químicos que completan la protección frontal de los mensajes.' },
    },
    why: {
      simple: { en: 'Needs blocks: without sealing parts, new messages stay exposed at the front.', es: 'Necesita bloques: sin piezas de sellado, los mensajes nuevos quedan sin protección.' },
      process: { en: 'Limiting factor: front-end message protection depends on chemical sealing donors.', es: 'Factor limitante: la protección frontal del mensaje depende de donadores de sellado.' },
    },
  },
  'the-unfinished-message-ring-snrnp-recycle': {
    name: {
      simple: { en: 'Editing-Scissors Reset Bay', es: 'Recarga de tijeras de edición' },
      process: { en: 'Splicing-Machinery Recycling Bay', es: 'Reciclaje del equipo de corte y empalme' },
    },
    functionDesc: {
      simple: { en: 'Resets the cutting guides after each edit so the next message gets trimmed cleanly.', es: 'Limpia y reordena las guías de corte tras cada edición para el siguiente mensaje.' },
      process: { en: 'Recycles and reassembles message-editing components after each non-coding stretch is removed.', es: 'Recicla y reensambla los componentes de edición tras retirar cada tramo sobrante.' },
    },
    why: {
      simple: { en: 'Needs fresh tools: editing scissors must be reset after every cut.', es: 'Necesita herramientas listas: las guías de edición se reciclan tras cada corte.' },
      process: { en: 'Limiting factor: message editing stalls unless splicing components are recycled.', es: 'Factor limitante: la edición se detiene si no se reciclan los componentes de empalme.' },
    },
  },
  'the-unfinished-message-ring-npc-integrity': {
    name: {
      simple: { en: 'Exit-Doorway Seal Maintainer', es: 'Mantenimiento de la puerta de salida' },
      process: { en: 'Nuclear Gate Selectivity Maintainer', es: 'Mantenimiento selectivo de la compuerta' },
    },
    functionDesc: {
      simple: { en: 'Keeps the doorway filter snug so only finished messages slip out of the control center.', es: 'Mantiene firme el filtro de la puerta para que solo salgan los mensajes terminados.' },
      process: { en: 'Maintains the selective barrier inside the nuclear gateway to block unedited drafts.', es: 'Mantiene intacta la barrera selectiva de la compuerta para impedir fugas de borradores.' },
    },
    why: {
      simple: { en: 'Needs tight gates: a leaky door would let half-edited messages escape.', es: 'Necesita puertas firmes: una puerta floja dejaría escapar mensajes sin terminar.' },
      process: { en: 'Limiting factor: selective nuclear gateways prevent unedited messages from escaping.', es: 'Factor limitante: la selectividad nuclear evita la fuga de mensajes sin editar.' },
    },
  },
  'the-unfinished-message-ring-helicase-atp': {
    name: {
      simple: { en: 'Editing & Exit Fuel Supply', es: 'Combustible para edición y salida' },
      process: { en: 'Message Editing & Export Energy', es: 'Energía para edición y exportación' },
    },
    functionDesc: {
      simple: { en: 'Powers the editing scissors and pushes finished messages out into the cell.', es: 'Da energía a las tijeras de edición y empuja los mensajes terminados hacia afuera.' },
      process: { en: 'Provides cellular energy for directional message editing, tail addition, and nuclear export.', es: 'Aporta energía celular para dirigir la edición, el sellado final y la exportación.' },
    },
    why: {
      simple: { en: 'Needs fuel: editing and shipping every message takes steady energy.', es: 'Necesita combustible: editar y enviar cada mensaje consume energía constante.' },
      process: { en: 'Limiting factor: cellular energy drives one-way remodeling and export into the cell.', es: 'Factor limitante: la energía impulsa el remodelado direccional y la salida al citosol.' },
    },
  },

  // Mission 4: build-the-machine
  'build-the-machine-ring-lat1-aa': {
    name: {
      simple: { en: 'Fresh Building-Block Door', es: 'Entrada de bloques de proteínas' },
      process: { en: 'Essential Building-Block Importer', es: 'Importador de bloques proteicos' },
    },
    functionDesc: {
      simple: { en: 'Brings in fresh building blocks so protein builders never run dry mid-chain.', es: 'Trae piezas frescas para que los constructores nunca se queden a medias.' },
      process: { en: 'Imports essential amino-acid building blocks required to sustain uninterrupted protein synthesis.', es: 'Importa los bloques esenciales necesarios para sostener la síntesis proteica sin pausas.' },
    },
    why: {
      simple: { en: 'Needs blocks: missing even one kind of piece pauses the whole assembly line.', es: 'Necesita bloques: si falta un solo tipo de pieza, la cadena entera se detiene.' },
      process: { en: 'Limiting factor: protein synthesis stalls immediately if any essential building block runs short.', es: 'Factor limitante: la síntesis proteica se detiene si falta algún bloque esencial.' },
    },
  },
  'build-the-machine-ring-mg2-stabilizer': {
    name: {
      simple: { en: 'Builder-Stability Helper Gate', es: 'Estabilizador del constructor' },
      process: { en: 'Assembly-Unit Structural Stabilizer', es: 'Estabilizador de la unidad de síntesis' },
    },
    functionDesc: {
      simple: { en: 'Supplies balancing minerals that hold the two halves of each protein builder snugly together.', es: 'Aporta minerales de equilibrio que mantienen bien unidas las dos mitades del constructor.' },
      process: { en: 'Maintains mineral balance needed to keep both halves of the protein assembly unit stable.', es: 'Mantiene el equilibrio mineral que conserva unidas y estables las mitades de síntesis.' },
    },
    why: {
      simple: { en: 'Needs stability: without helper minerals, builders come apart while working.', es: 'Necesita estabilidad: sin este equilibrio, el constructor se desensambla en pleno trabajo.' },
      process: { en: 'Limiting factor: ionic balance holds the protein-assembly halves together during translation.', es: 'Factor limitante: el equilibrio mineral mantiene unida la unidad durante la traducción.' },
    },
  },
  'build-the-machine-ring-hsp70-pool': {
    name: {
      simple: { en: 'Exit-Tunnel Shaping Helpers', es: 'Asistentes de plegado a la salida' },
      process: { en: 'Cytosolic Folding-Helper Reserve', es: 'Reserva de asistentes de plegado' },
    },
    functionDesc: {
      simple: { en: 'Waits right outside the builder to catch fresh chains before they knot up.', es: 'Espera justo a la salida del constructor para sostener las cadenas nuevas sin que se enreden.' },
      process: { en: 'Replenishes cytosolic folding helpers that protect emerging chains from clumping.', es: 'Repone asistentes de plegado que protegen a las cadenas nacientes contra agregados.' },
    },
    why: {
      simple: { en: 'Needs folding help: newly made chains clump easily if left unguarded.', es: 'Necesita plegado: las cadenas recién hechas se apelotonan si nadie las guía.' },
      process: { en: 'Limiting factor: folding assistance at the exit tunnel prevents nascent chains from aggregating.', es: 'Factor limitante: la guía de plegado a la salida evita que las cadenas nuevas se agrupen.' },
    },
  },
  'build-the-machine-ring-gtp-translation': {
    name: {
      simple: { en: 'Protein-Building Fuel Hub', es: 'Central de combustible para construir' },
      process: { en: 'Protein-Synthesis Energy Hub', es: 'Centro energético de síntesis proteica' },
    },
    functionDesc: {
      simple: { en: 'Feeds high-speed fuel into every block-loading and stepping cycle.', es: 'Entrega combustible constante para cargar piezas y avanzar paso a paso.' },
      process: { en: 'Replenishes cellular energy reserves heavily consumed by carrier loading and stepping.', es: 'Repone la energía celular consumida intensamente al cargar bloques y avanzar la síntesis.' },
    },
    why: {
      simple: { en: 'Needs fuel: building proteins uses up nearly half of the cell’s energy budget.', es: 'Necesita combustible: fabricar proteínas consume casi la mitad de la energía celular.' },
      process: { en: 'Limiting factor: protein synthesis is one of the largest energy consumers in the cell.', es: 'Factor limitante: la traducción consume gran parte del presupuesto energético celular.' },
    },
  },

  // Mission 5: the-protein-that-got-lost
  'the-protein-that-got-lost-ring-rangtp-grad': {
    name: {
      simple: { en: 'One-Way Traffic Compass', es: 'Brújula de dirección en las puertas' },
      process: { en: 'Directional Nuclear-Import Gradient', es: 'Gradiente direccional de importación' },
    },
    functionDesc: {
      simple: { en: 'Refreshes the inside-vs-outside signal so deliveries enter the control center and stay there.', es: 'Renueva la señal que indica adentro y afuera para que las entregas entren sin devolverse.' },
      process: { en: 'Maintains the directional gradient that drives one-way protein import into the nucleus.', es: 'Mantiene el gradiente direccional que asegura la importación unidireccional hacia el núcleo.' },
    },
    why: {
      simple: { en: 'Needs direction: without a clear compass, packages drift right back out the door.', es: 'Necesita dirección: sin una brújula clara, las cargas se devuelven por la misma puerta.' },
      process: { en: 'Limiting factor: directional gradients ensure imported proteins are released inside the nucleus.', es: 'Factor limitante: sin gradiente direccional, la importación nuclear pierde rumbo.' },
    },
  },
  'the-protein-that-got-lost-ring-hsp70-unfold': {
    name: {
      simple: { en: 'Pre-Doorway Unfolding Helpers', es: 'Asistentes para pasar por puertas estrechas' },
      process: { en: 'Pre-Import Unfolding Support', es: 'Soporte de desplegado previo a la entrada' },
    },
    functionDesc: {
      simple: { en: 'Keeps incoming powerhouse workers slender enough to slip cleanly through narrow entry doors.', es: 'Mantiene flexibles las cadenas que van a la central para que crucen puertas estrechas sin trabarse.' },
      process: { en: 'Keeps destined proteins unfolded and flexible so they thread cleanly through narrow import pores.', es: 'Mantiene flexibles las proteínas destinadas a importación para que no atasquen los poros.' },
    },
    why: {
      simple: { en: 'Needs flexibility: proteins folded too early get stuck at the narrow doorway.', es: 'Necesita flexibilidad: si se pliegan antes de tiempo, se atascan en la entrada.' },
      process: { en: 'Limiting factor: prematurely folded proteins jam narrow organelle import channels.', es: 'Factor limitante: las proteínas plegadas antes de tiempo atascan los canales de entrada.' },
    },
  },
  'the-protein-that-got-lost-ring-copi-lipids': {
    name: {
      simple: { en: 'Return-Bubble Wrapper Pool', es: 'Reserva para burbujas de retorno' },
      process: { en: 'Retrograde Retrieval Membrane Pool', es: 'Reserva de membrana para retorno' },
    },
    functionDesc: {
      simple: { en: 'Supplies fresh wrapper material for return bubbles carrying escaped helpers back to the workshop.', es: 'Aporta material fresco para las burbujas que devuelven ayudantes extraviadas al taller.' },
      process: { en: 'Replenishes membrane lipids consumed by continuous return-retrieval traffic back to the workshop.', es: 'Repone los lípidos consumidos por el tráfico retrógrado de vuelta hacia el taller.' },
    },
    why: {
      simple: { en: 'Needs return bubbles: without return trips, the workshop loses its own helpers.', es: 'Necesita burbujas de vuelta: sin viajes de regreso, el taller pierde sus herramientas.' },
      process: { en: 'Limiting factor: continuous retrograde retrieval keeps resident helpers inside the workshop.', es: 'Factor limitante: sin tráfico de retorno, el taller pierde sus herramientas residentes.' },
    },
  },
  'the-protein-that-got-lost-ring-mito-psi': {
    name: {
      simple: { en: 'Powerhouse Pull & Fuel Charge', es: 'Carga de empuje de la central' },
      process: { en: 'Powerhouse Import Charge & Energy', es: 'Potencial y energía de importación' },
    },
    functionDesc: {
      simple: { en: 'Recharges the gentle electrical pull that draws tagged workers into the powerhouse.', es: 'Recarga el empuje eléctrico que atrae las piezas etiquetadas hacia el interior de la central.' },
      process: { en: 'Restores inner-membrane charge and energy required to pull and refold imported proteins.', es: 'Restaura la carga eléctrica interna y la energía que introducen y repliegan las proteínas.' },
    },
    why: {
      simple: { en: 'Needs fuel & charge: pulling proteins into the powerhouse takes electric pull and fuel.', es: 'Necesita combustible y empuje: introducir proteínas en la central requiere carga y energía.' },
      process: { en: 'Limiting factor: membrane electrical potential and energy power powerhouse protein import.', es: 'Factor limitante: el potencial de membrana y la energía impulsan la entrada a la central.' },
    },
  },

  // Mission 6: folding-under-pressure
  'folding-under-pressure-ring-serca-ca2': {
    name: {
      simple: { en: 'Workshop Calcium Balance Pump', es: 'Bomba de equilibrio del taller' },
      process: { en: 'Workshop Calcium-Balance Pump', es: 'Bomba de calcio del compartimento' },
    },
    functionDesc: {
      simple: { en: 'Pumps calming minerals back into the workshop so folding helpers stay alert and active.', es: 'Devuelve minerales clave al taller para que los asistentes de plegado trabajen sin fallar.' },
      process: { en: 'Restores internal calcium reserves required by folding helpers inside the protein workshop.', es: 'Repone el calcio interno que necesitan los asistentes de plegado del taller.' },
    },
    why: {
      simple: { en: 'Needs balance: losing workshop minerals quickly sets off folding overload.', es: 'Necesita equilibrio: si el taller pierde sus minerales, el plegado se descontrola.' },
      process: { en: 'Limiting factor: internal calcium levels sustain folding helpers and prevent stress.', es: 'Factor limitante: el equilibrio interno de calcio sostiene el plegamiento y evita sobrecarga.' },
    },
  },
  'folding-under-pressure-ring-gsh-redox': {
    name: {
      simple: { en: 'Inner-Clasp Balance Station', es: 'Estación de calma química del taller' },
      process: { en: 'Workshop Chemical-Balance Buffer', es: 'Regulador del equilibrio de plegamiento' },
    },
    functionDesc: {
      simple: { en: 'Keeps the workshop chemistry balanced so inner protein clasps snap shut neatly without jamming.', es: 'Mantiene equilibrado el ambiente del taller para que los broches internos cierren bien.' },
      process: { en: 'Balances oxidizing conditions inside the folding compartment so structural bridges form cleanly.', es: 'Equilibra el entorno químico del taller para que los puentes estructurales se formen sin trabas.' },
    },
    why: {
      simple: { en: 'Needs calm chemistry: an unbalanced workshop freezes proteins in twisted shapes.', es: 'Necesita calma química: un taller desequilibrado deja las proteínas torcidas y atascadas.' },
      process: { en: 'Limiting factor: chemical balance allows misfolded structural bridges to be corrected.', es: 'Factor limitante: el equilibrio químico permite corregir puentes mal formados.' },
    },
  },
  'folding-under-pressure-ring-bip-regen': {
    name: {
      simple: { en: 'Folding-Helper Recharge Bay', es: 'Estación de descanso para asistentes' },
      process: { en: 'Folding-Helper Reset Station', es: 'Estación de reactivación de plegado' },
    },
    functionDesc: {
      simple: { en: 'Swaps spent fuel for fresh fuel on tired folding helpers so they can jump right back in.', es: 'Cambia la energía gastada de los asistentes cansados por energía nueva para que sigan ayudando.' },
      process: { en: 'Resets spent folding helpers back into their active state for another rescue cycle.', es: 'Reinicia los asistentes de plegado gastados para que inicien un nuevo ciclo de rescate.' },
    },
    why: {
      simple: { en: 'Needs fresh helpers: stuck helpers cannot grab new tangled chains.', es: 'Necesita asistentes libres: si todos están ocupados, el plegado se frena.' },
      process: { en: 'Limiting factor: recycling spent folding helpers restores workshop folding throughput.', es: 'Factor limitante: renovar los asistentes de plegado mantiene fluido el rescate.' },
    },
  },
  'folding-under-pressure-ring-upr-atp': {
    name: {
      simple: { en: 'Direct Powerhouse-to-Workshop Bridge', es: 'Puente directo de combustible al taller' },
      process: { en: 'Powerhouse-to-Workshop Energy Bridge', es: 'Puente energético directo al taller' },
    },
    functionDesc: {
      simple: { en: 'Pipes fresh fuel straight from a neighboring powerhouse into the busy folding workshop.', es: 'Pasa combustible fresco directo desde una central vecina hacia el taller de plegado.' },
      process: { en: 'Channels cellular energy directly from nearby generators to sustain intense folding cycles.', es: 'Canaliza energía celular directa desde centrales vecinas para sostener el plegamiento.' },
    },
    why: {
      simple: { en: 'Needs fuel: rescuing heat-stressed chains takes continuous energy.', es: 'Necesita combustible: rescatar cadenas atascadas por el calor exige energía continua.' },
      process: { en: 'Limiting factor: repeated assisted-folding cycles demand steady cellular energy.', es: 'Factor limitante: los ciclos de plegamiento asistido requieren suministro energético continuo.' },
    },
  },

  // Mission 7: package-outside-world
  'package-outside-world-ring-udp-sugars': {
    name: {
      simple: { en: 'Sugar-Label Supply Station', es: 'Suministro de etiquetas de azúcar' },
      process: { en: 'Surface-Tag Sugar Supply Gate', es: 'Suministro de azúcares para maduración' },
    },
    functionDesc: {
      simple: { en: 'Brings in ready-to-stick sugar tags for the finishing hub to decorate outbound cargo.', es: 'Aporta etiquetas de azúcar listas para que el centro de empaque termine los envíos.' },
      process: { en: 'Imports activated sugar building blocks needed for cargo maturation in the sorting center.', es: 'Importa azúcares activados necesarios para completar la maduración en el centro de clasificación.' },
    },
    why: {
      simple: { en: 'Needs blocks: outbound packages cannot get their finishing labels without sugars.', es: 'Necesita bloques: sin etiquetas de azúcar, los paquetes no quedan listos para salir.' },
      process: { en: 'Limiting factor: surface maturation relies on activated sugar donors in the sorting center.', es: 'Factor limitante: la maduración de la carga depende de azúcares activados disponibles.' },
    },
  },
  'package-outside-world-ring-vesicle-lipids': {
    name: {
      simple: { en: 'Shipping-Bubble Wrapper Forge', es: 'Fábrica de burbujas de envío' },
      process: { en: 'Secretory Membrane Lipid Forge', es: 'Síntesis de lípidos para secreción' },
    },
    functionDesc: {
      simple: { en: 'Makes extra wrapper sheets so outgoing bubbles keep flowing without shrinking the hub.', es: 'Fabrica láminas extra para que salgan burbujas sin agotar la membrana del centro.' },
      process: { en: 'Synthesizes replacement membrane lipids consumed by heavy secretory bubble release.', es: 'Sintetiza lípidos de membrana de repuesto para sostener la secreción continua.' },
    },
    why: {
      simple: { en: 'Needs wrapper material: constant shipping uses up lots of bubble skin.', es: 'Necesita envoltura: enviar paquetes sin parar consume mucha membrana.' },
      process: { en: 'Limiting factor: continuous exocytosis consumes real membrane area that must be replaced.', es: 'Factor limitante: la exocitosis continua consume área de membrana que debe reponerse.' },
    },
  },
  'package-outside-world-ring-tubulin-cap': {
    name: {
      simple: { en: 'Cell-Highway Track Stabilizer', es: 'Estabilizador de autopistas internas' },
      process: { en: 'Internal Transport-Track Stabilizer', es: 'Estabilizador de rieles de transporte' },
    },
    functionDesc: {
      simple: { en: 'Locks the tips of the internal highways so delivery roads stay sturdy and unbroken.', es: 'Asegura las puntas de los rieles internos para que las rutas de envío no se desarmen.' },
      process: { en: 'Stabilizes growing ends of internal transport tracks so motor carriers travel smoothly.', es: 'Estabiliza los extremos de los rieles internos para evitar que las rutas se desensamblen.' },
    },
    why: {
      simple: { en: 'Needs sturdy roads: uncapped cell tracks unravel right beneath delivery bubbles.', es: 'Necesita caminos firmes: sin estabilizar las puntas, los rieles se deshacen.' },
      process: { en: 'Limiting factor: stable internal tracks are essential for long-distance vesicular transport.', es: 'Factor limitante: los rieles internos estables sostienen el transporte a larga distancia.' },
    },
  },
  'package-outside-world-ring-kinesin-atp': {
    name: {
      simple: { en: 'Highway-Carrier Fuel Dock', es: 'Combustible para cargadores de autopista' },
      process: { en: 'Motor-Transport Energy Dock', es: 'Estación energética para motores internos' },
    },
    functionDesc: {
      simple: { en: 'Supplies fresh fuel to the tiny walking carriers hauling bubbles out to the cell wall.', es: 'Entrega combustible a los pequeños cargadores que llevan burbujas por la autopista.' },
      process: { en: 'Provides cellular energy consumed step by step by motor proteins along internal tracks.', es: 'Aporta la energía celular que consumen los motores en cada paso sobre los rieles.' },
    },
    why: {
      simple: { en: 'Needs fuel: every single step a carrier takes costs one packet of fuel.', es: 'Necesita combustible: cada paso que da un cargador gasta combustible celular.' },
      process: { en: 'Limiting factor: motor-driven transport spends cellular energy on every step along the track.', es: 'Factor limitante: el transporte por motores consume energía en cada paso del recorrido.' },
    },
  },

  // Mission 8: the-message-from-outside
  'the-message-from-outside-ring-raft-chol': {
    name: {
      simple: { en: 'Surface Antenna Platform', es: 'Plataforma firme para antenas' },
      process: { en: 'Signal-Platform Membrane Organizer', es: 'Organizador de plataformas de señal' },
    },
    functionDesc: {
      simple: { en: 'Groups antennas and relay switches close together on the outer skin so signals fire quickly.', es: 'Mantiene juntas las antenas y sus relevos en la envoltura para responder al instante.' },
      process: { en: 'Organizes fluid membrane patches that keep surface receptors close to their internal relays.', es: 'Organiza zonas de membrana que mantienen cerca los receptores y sus relevos internos.' },
    },
    why: {
      simple: { en: 'Needs sturdy platforms: antennas pass messages much faster when kept side by side.', es: 'Necesita plataformas firmes: las antenas pasan avisos mucho más rápido si trabajan juntas.' },
      process: { en: 'Limiting factor: spatial clustering on the cell boundary speeds up signal relay.', es: 'Factor limitante: la proximidad en la frontera acelera el encendido de las cascadas.' },
    },
  },
  'the-message-from-outside-ring-gtp-switch': {
    name: {
      simple: { en: 'Relay-Switch Spark Reserve', es: 'Reserva de chispa para interruptores' },
      process: { en: 'Signaling-Switch Activation Pool', es: 'Reserva de activación para relevos' },
    },
    functionDesc: {
      simple: { en: 'Refills the tiny activation sparks that flip inner relay switches from off to on.', es: 'Recarga las pequeñas chispas que cambian los relevos internos de apagado a encendido.' },
      process: { en: 'Replenishes high-energy switch tokens needed to turn on membrane signaling relays.', es: 'Repone las fichas energéticas necesarias para encender los interruptores de señalización.' },
    },
    why: {
      simple: { en: 'Needs switch sparks: without them, antennas catch messages but cannot pass them on.', es: 'Necesita fichas de encendido: sin ellas, las antenas oyen pero no pueden pasar el aviso.' },
      process: { en: 'Limiting factor: switch-activation molecules are required to trigger internal signal cascades.', es: 'Factor limitante: las moléculas activadoras son esenciales para encender los relevos internos.' },
    },
  },
  'the-message-from-outside-ring-pp2a-noise': {
    name: {
      simple: { en: 'Background-Noise Quiet Switch', es: 'Limpiador de ruido en las señales' },
      process: { en: 'Signal-Noise Reset Station', es: 'Estación de limpieza de ruido de señal' },
    },
    functionDesc: {
      simple: { en: 'Clears leftover echoes from old alerts so the cell hears fresh outside messages clearly.', es: 'Borra ecos de avisos viejos para que la célula escuche con claridad cada mensaje nuevo.' },
      process: { en: 'Clears lingering messenger buildup to preserve crisp signal-to-noise clarity across pathways.', es: 'Limpia el exceso de señales antiguas para conservar una comunicación nítida y precisa.' },
    },
    why: {
      simple: { en: 'Needs quiet lines: a noisy cell cannot tell an urgent new alert from an old echo.', es: 'Necesita líneas limpias: un circuito saturado de ecos deja de oír avisos nuevos.' },
      process: { en: 'Limiting factor: clearing background signaling noise keeps receptors sensitive to new inputs.', es: 'Factor limitante: mantener limpia la relación señal-ruido evita saturar el circuito.' },
    },
  },
  'the-message-from-outside-ring-camp-atp': {
    name: {
      simple: { en: 'Signal-Wave Fuel Station', es: 'Combustible para olas de señales' },
      process: { en: 'Signaling-Cascade Energy Supply', es: 'Suministro energético de señalización' },
    },
    functionDesc: {
      simple: { en: 'Supplies fresh fuel to build messenger waves and flip relay switches all the way to the core.', es: 'Aporta combustible para multiplicar mensajeros y activar cada relevo hasta el centro.' },
      process: { en: 'Supplies cellular energy used both to build internal messengers and power relay steps.', es: 'Aporta energía celular tanto para fabricar mensajeros internos como para activar relevos.' },
    },
    why: {
      simple: { en: 'Needs fuel: amplifying a message across the cell burns fuel at every relay.', es: 'Necesita combustible: amplificar una señal por toda la célula gasta combustible en cada paso.' },
      process: { en: 'Limiting factor: cellular energy powers both messenger generation and signaling relays.', es: 'Factor limitante: la energía celular impulsa la amplificación y transmisión de señales.' },
    },
  },

  // Mission 9: the-disappearing-receptor
  'the-disappearing-receptor-ring-pip2-lipid': {
    name: {
      simple: { en: 'Basket-Building Wall Supply', es: 'Material para curvar canastas' },
      process: { en: 'Uptake-Pocket Lipid Synthesizer', es: 'Síntesis de lípidos para bolsas de entrada' },
    },
    functionDesc: {
      simple: { en: 'Makes special curved-wall patches where uptake baskets can latch on and pull antennas inside.', es: 'Fabrica parches especiales de envoltura donde las canastas se agarran para meter antenas.' },
      process: { en: 'Synthesizes specialized boundary lipids that recruit coat proteins to form uptake pockets.', es: 'Sintetiza lípidos de frontera especializados que atraen el recubrimiento de entrada.' },
    },
    why: {
      simple: { en: 'Needs wrapper lipids: without special patches, uptake baskets cannot form on the wall.', es: 'Necesita envoltura: sin estos lípidos guía, no se forman las canastas de entrada.' },
      process: { en: 'Limiting factor: specialized boundary lipids are required to initiate endocytic pockets.', es: 'Factor limitante: los lípidos guía de frontera son indispensables para iniciar la endocitosis.' },
    },
  },
  'the-disappearing-receptor-ring-hsc70-uncoat': {
    name: {
      simple: { en: 'Basket-Unwrapper Helper Bay', es: 'Desempacadora de canastas de entrada' },
      process: { en: 'Vesicle Uncoating & Coat Recycler', es: 'Reciclaje del recubrimiento vesicular' },
    },
    functionDesc: {
      simple: { en: 'Peels the woven basket off each arriving bubble so it can open up inside the mailroom.', es: 'Quita la canasta tejida a cada burbuja recién llegada para que pueda abrirse al clasificar.' },
      process: { en: 'Strips the outer coat from newly internalized vesicles so they can fuse with sorting stations.', es: 'Retira el recubrimiento de las vesículas recién entradas para que se fusionen al clasificar.' },
    },
    why: {
      simple: { en: 'Needs unwrapping: a bubble still wrapped in its basket cannot dock in the mailroom.', es: 'Necesita desempacar: una burbuja aún cubierta no puede fusionarse en la sala de entrada.' },
      process: { en: 'Limiting factor: vesicles must shed their outer coat before fusing with sorting stations.', es: 'Factor limitante: las vesículas deben retirar su recubrimiento antes de fusionarse.' },
    },
  },
  'the-disappearing-receptor-ring-endo-ph': {
    name: {
      simple: { en: 'Gentle Wash Balance Station', es: 'Regulador del lavado suave interno' },
      process: { en: 'Sorting-Chamber Acidity Regulator', es: 'Regulador de acidez de clasificación' },
    },
    functionDesc: {
      simple: { en: 'Keeps the sorting chamber mildly tart—just right to release old signals without harming antennas.', es: 'Mantiene una acidez suave que despega la señal vieja sin dañar la antena reciclable.' },
      process: { en: 'Maintains gentle sorting-chamber acidity to separate recyclable receptors from waste.', es: 'Mantiene la acidez exacta que separa los receptores reciclables de los que se descartan.' },
    },
    why: {
      simple: { en: 'Needs gentle balance: too harsh ruins good antennas, too weak leaves old signals stuck.', es: 'Necesita equilibrio justo: la acidez exacta distingue el reciclaje limpio de la destrucción.' },
      process: { en: 'Limiting factor: precise endosomal acidity separates clean recycling from digestion.', es: 'Factor limitante: la acidez exacta separa el reciclaje limpio de la degradación.' },
    },
  },
  'the-disappearing-receptor-ring-dynamin-gtp': {
    name: {
      simple: { en: 'Pinch-Off & Return Fuel Station', es: 'Combustible para cortar y reciclar' },
      process: { en: 'Scission & Recycling Energy Station', es: 'Energía para separación y reciclaje' },
    },
    functionDesc: {
      simple: { en: 'Powers the pinch-off ring and fuels return bubbles carrying clean antennas back up.', es: 'Da energía al anillo cortador y a las burbujas que devuelven antenas limpias a la superficie.' },
      process: { en: 'Supplies cellular energy required for vesicle pinch-off and surface recycling transport.', es: 'Aporta energía celular para separar las vesículas y devolverlas a la superficie.' },
    },
    why: {
      simple: { en: 'Needs fuel: pinching bubbles free and sending them back up costs steady energy.', es: 'Necesita combustible: soltar burbujas y devolverlas a la superficie consume energía.' },
      process: { en: 'Limiting factor: vesicle scission and surface return require continuous energy.', es: 'Factor limitante: la separación vesicular y el retorno superficial exigen energía continua.' },
    },
  },

  // Mission 10: take-out-the-garbage
  'take-out-the-garbage-ring-dub-ub': {
    name: {
      simple: { en: 'Recycle-Tag Collector', es: 'Recolector de etiquetas de reciclaje' },
      process: { en: 'Breakdown-Tag Recycling Station', es: 'Estación recicladora de etiquetas' },
    },
    functionDesc: {
      simple: { en: 'Pops reusable recycle tags off just before shredding so the cell never runs short of tags.', es: 'Recupera las etiquetas antes de triturar cada pieza para volver a usarlas con otra basura.' },
      process: { en: 'Reclaims breakdown tags at the shredder entrance to keep the tagging supply stocked.', es: 'Recupera las etiquetas de degradación antes del desmontaje para mantenerlas disponibles.' },
    },
    why: {
      simple: { en: 'Needs spare tags: without reusing tags, broken pieces pile up unmarked.', es: 'Necesita etiquetas libres: sin reciclarlas, se detiene el marcado de piezas dañadas.' },
      process: { en: 'Limiting factor: recycling breakdown tags sustains continuous protein quality control.', es: 'Factor limitante: reciclar las etiquetas mantiene activo el control de calidad proteico.' },
    },
  },
  'take-out-the-garbage-ring-ros-sod': {
    name: {
      simple: { en: 'Spark-Sweeper Safety Station', es: 'Limpiador de chispas dañinas' },
      process: { en: 'Antioxidant Waste Neutralizer', es: 'Estación neutralizadora de estrés oxidativo' },
    },
    functionDesc: {
      simple: { en: 'Catches runaway sparks leaking from old powerhouses before they scorch healthy tools.', es: 'Atrapa las chispas que escapan de centrales gastadas antes de que dañen piezas sanas.' },
      process: { en: 'Neutralizes reactive oxygen waste leaking from failing organelles to protect healthy parts.', es: 'Neutraliza los residuos oxidativos de orgánulos dañados para proteger piezas sanas.' },
    },
    why: {
      simple: { en: 'Needs calm: unchecked sparks break healthy proteins faster than you can clean.', es: 'Necesita calma: las chispas dañinas estropean proteínas sanas si no se neutralizan.' },
      process: { en: 'Limiting factor: antioxidant defense prevents oxidative load from damaging healthy structures.', es: 'Factor limitante: la defensa antioxidante impide que el estrés dañe estructuras sanas.' },
    },
  },
  'take-out-the-garbage-ring-atg9-mem': {
    name: {
      simple: { en: 'Cleanup-Bag Sheet Supplier', es: 'Material para bolsas de reciclaje' },
      process: { en: 'Autophagy-Pouch Membrane Donor', es: 'Suministro de membrana para autofagia' },
    },
    functionDesc: {
      simple: { en: 'Delivers wide double-layer sheets needed to seal bulky broken parts safely inside bags.', es: 'Aporta láminas de doble capa para envolver y sellar piezas grandes estropeadas.' },
      process: { en: 'Supplies membrane sheets required to wrap and seal damaged organelles during autophagy.', es: 'Aporta láminas de membrana necesarias para envolver orgánulos dañados en autofagia.' },
    },
    why: {
      simple: { en: 'Needs wrapper material: sealing a whole worn powerhouse takes extra bag sheets.', es: 'Necesita envoltura: sellar una central dañada exige láminas de doble membrana.' },
      process: { en: 'Limiting factor: enclosing whole organelles requires dedicated membrane-sheet supply.', es: 'Factor limitante: cerrar bolsas de autofagia exige suministro continuo de lípidos.' },
    },
  },
  'take-out-the-garbage-ring-clean-atp': {
    name: {
      simple: { en: 'Healthy Powerhouse Fuel Dock', es: 'Combustible de central sana' },
      process: { en: 'Cleanup & Recycling Energy Hub', es: 'Centro energético para reciclaje' },
    },
    functionDesc: {
      simple: { en: 'Borrows steady fuel from a healthy powerhouse to run the shredder and acid bath.', es: 'Toma combustible de una central sana para impulsar el triturador y el baño ácido.' },
      process: { en: 'Supplies cellular energy required to unfold broken proteins and acidify digestion chambers.', es: 'Aporta energía celular para desplegar proteínas rotas y acidificar las cámaras digestivas.' },
    },
    why: {
      simple: { en: 'Needs fuel: taking out the cell’s garbage actually spends energy to stay clean.', es: 'Necesita combustible: mantener limpia la célula requiere energía para triturar y bombear.' },
      process: { en: 'Limiting factor: both proteasomal unfolding and chamber acidification consume energy.', es: 'Factor limitante: tanto el desmontaje proteico como la acidificación consumen energía.' },
    },
  },

  // Mission 11: energy-crisis
  'energy-crisis-ring-ec-glut': {
    name: {
      simple: { en: 'Outer Sugar-Intake Door', es: 'Puerta de entrada de azúcar' },
      process: { en: 'Surface Glucose-Import Channel', es: 'Canal de entrada de glucosa' },
    },
    functionDesc: {
      simple: { en: 'Opens the outer wall to pull in fresh sugar fuel so the powerhouse can start back up.', es: 'Abre el paso exterior para meter azúcar fresca y volver a encender la central.' },
      process: { en: 'Imports extracellular glucose that feeds fuel production for cellular respiration.', es: 'Importa glucosa del exterior para abastecer el combustible de la respiración celular.' },
    },
    why: {
      simple: { en: 'Needs fuel blocks: without fresh sugar coming in, the powerhouse cannot spin.', es: 'Necesita combustible: sin azúcar entrando a la célula, la central no puede arrancar.' },
      process: { en: 'Limiting factor: carbon fuel from glucose is required to drive cellular respiration.', es: 'Factor limitante: el combustible derivado de la glucosa es necesario para la respiración.' },
    },
  },
  'energy-crisis-ring-ec-o2': {
    name: {
      simple: { en: 'Fresh Oxygen Supply Vent', es: 'Entrada de oxígeno fresco' },
      process: { en: 'Oxygen Supply & Chain Support', es: 'Suministro de oxígeno para la cadena' },
    },
    functionDesc: {
      simple: { en: 'Delivers fresh oxygen to the end of the pressure pumps so energy keeps flowing smoothly.', es: 'Aporta oxígeno fresco al final de las bombas para que la corriente no se atasque.' },
      process: { en: 'Supplies molecular oxygen to the terminal respiratory station so electron flow never stalls.', es: 'Aporta oxígeno al tramo final de la cadena respiratoria para evitar bloqueos.' },
    },
    why: {
      simple: { en: 'Needs oxygen: without oxygen at the finish line, all the pressure pumps jam up.', es: 'Necesita oxígeno: sin oxígeno al final, toda la fila de bombas se atasca.' },
      process: { en: 'Limiting factor: without oxygen as the final acceptor, the entire respiratory chain stalls.', es: 'Factor limitante: sin oxígeno al final, toda la cadena respiratoria se detiene.' },
    },
  },
  'energy-crisis-ring-ec-nad': {
    name: {
      simple: { en: 'Battery & Dam-Seal Maintainer', es: 'Mantenimiento de baterías y presa' },
      process: { en: 'Carrier & Inner-Wall Stabilizer', es: 'Estabilizador de portadores y pared interna' },
    },
    functionDesc: {
      simple: { en: 'Keeps rechargeable batteries fresh and seals tiny leaks in the powerhouse pressure wall.', es: 'Renueva las baterías recargables y sella pequeñas fugas en la pared de presión.' },
      process: { en: 'Replenishes energy carriers and reinforces the inner boundary so membrane pressure does not leak.', es: 'Repone portadores energéticos y sella la membrana interna para no perder presión.' },
    },
    why: {
      simple: { en: 'Needs tight seals: leaks in the pressure wall waste all the energy pumped up.', es: 'Necesita paredes firmes: cualquier fuga en la pared desperdicia la presión acumulada.' },
      process: { en: 'Limiting factor: leaks across the inner boundary dissipate the electrochemical gradient.', es: 'Factor limitante: las fugas en la membrana interna desperdician el gradiente de presión.' },
    },
  },
  'energy-crisis-ring-ec-pi': {
    name: {
      simple: { en: 'Fuel-Recharge Cap Supply', es: 'Suministro para recargar combustible' },
      process: { en: 'Phosphate Import & Energy Reserve', es: 'Entrada de fosfato y reserva energética' },
    },
    functionDesc: {
      simple: { en: 'Brings in the final snap-on piece the spinning turbine needs to recharge empty fuel packets.', es: 'Trae la pieza final que necesita la turbina para recargar los paquetes vacíos de combustible.' },
      process: { en: 'Imports phosphate units required by the rotary turbine to recharge spent energy carriers.', es: 'Importa los grupos de recarga que la turbina rotatoria une para fabricar energía nueva.' },
    },
    why: {
      simple: { en: 'Needs recharge parts: empty fuel packets cannot refill without their snap-on piece.', es: 'Necesita piezas de recarga: sin este complemento, la turbina no puede recargar combustible.' },
      process: { en: 'Limiting factor: phosphate availability is essential to convert spent carriers into fresh energy.', es: 'Factor limitante: sin grupos de recarga disponibles, no se puede regenerar energía celular.' },
    },
  },

  // Mission 12: the-broken-membrane
  'the-broken-membrane-ring-bm-lipids': {
    name: {
      simple: { en: 'Spare Patch-Sheet Forge', es: 'Forja de parches de envoltura' },
      process: { en: 'Replacement Membrane-Lipid Forge', es: 'Forja de lípidos de membrana' },
    },
    functionDesc: {
      simple: { en: 'Turns out fresh flexible patch sheets to replenish the outer skin during emergency repair.', es: 'Produce láminas flexibles nuevas para reponer la envoltura durante una reparación urgente.' },
      process: { en: 'Synthesizes fresh membrane lipids to supply rapid emergency patch sealing.', es: 'Sintetiza lípidos de membrana frescos para abastecer el sellado de emergencia.' },
    },
    why: {
      simple: { en: 'Needs wrapper sheets: plugging holes consumes real replacement skin.', es: 'Necesita envoltura: tapar una rotura consume láminas reales de repuesto.' },
      process: { en: 'Limiting factor: sealing membrane breaches consumes substantial replacement lipids.', es: 'Factor limitante: cerrar brechas consume lípidos de membrana de repuesto.' },
    },
  },
  'the-broken-membrane-ring-bm-actin': {
    name: {
      simple: { en: 'Wall-Brace Beam Depot', es: 'Depósito de vigas de refuerzo' },
      process: { en: 'Structural Bracing-Fiber Depot', es: 'Depósito de fibras de refuerzo interno' },
    },
    functionDesc: {
      simple: { en: 'Stocks strong support beams ready to reinforce the freshly patched outer wall from inside.', es: 'Almacena vigas resistentes listas para apuntalar el parche nuevo desde el interior.' },
      process: { en: 'Supplies structural fiber monomers to rebuild the supportive cortex beneath repaired patches.', es: 'Aporta unidades estructurales para reconstruir el soporte interno bajo la zona reparada.' },
    },
    why: {
      simple: { en: 'Needs support beams: without inner bracing, a fresh patch easily tears open again.', es: 'Necesita refuerzo: sin soporte interno que sujete el parche, la pared vuelve a rasgarse.' },
      process: { en: 'Limiting factor: inner structural bracing prevents patched membranes from re-tearing.', es: 'Factor limitante: sin refuerzo interno bajo el parche, la membrana vuelve a romperse.' },
    },
  },
  'the-broken-membrane-ring-bm-ca-buf': {
    name: {
      simple: { en: 'Excess-Calcium Relief Pump', es: 'Bomba de alivio de exceso de calcio' },
      process: { en: 'Calcium-Overload Clearing Pump', es: 'Bomba reguladora de exceso de calcio' },
    },
    functionDesc: {
      simple: { en: 'Pumps extra outside calcium back out once the tear is spotted so the alarm does not overwhelm the cell.', es: 'Saca el exceso de calcio después de la alarma para que no sobrecargue el interior celular.' },
      process: { en: 'Clears sustained calcium buildup after repair starts so emergency signals do not become toxic.', es: 'Retira el exceso sostenido de calcio tras iniciar la reparación para evitar daño interno.' },
    },
    why: {
      simple: { en: 'Needs calm: a quick calcium flash triggers repair, but too much for too long hurts the cell.', es: 'Necesita calma: un aviso breve de calcio activa la reparación, pero demasiado daña la célula.' },
      process: { en: 'Limiting factor: brief calcium pulses trigger repair, whereas prolonged overload causes stress.', es: 'Factor limitante: un pulso breve de calcio repara, pero el exceso prolongado daña la célula.' },
    },
  },
  'the-broken-membrane-ring-bm-atp': {
    name: {
      simple: { en: 'Trimming & Bracing Fuel Station', es: 'Combustible para recortar y reforzar' },
      process: { en: 'Rim-Trimming & Repair Energy Hub', es: 'Energía para recorte y sellado final' },
    },
    functionDesc: {
      simple: { en: 'Powers the spiral edge trimmer and keeps repair bubbles moving at full speed.', es: 'Da energía al recortador en espiral y mueve las burbujas de reparación a toda velocidad.' },
      process: { en: 'Supplies cellular energy required to close trimming spirals and recycle repair machinery.', es: 'Aporta la energía necesaria para cerrar el recorte del borde y reciclar las piezas.' },
    },
    why: {
      simple: { en: 'Needs fuel: trimming the torn edge and rebuilding support takes bursts of energy.', es: 'Necesita combustible: recortar el borde dañado y reforzar el parche consume energía.' },
      process: { en: 'Limiting factor: final rim-trimming and spiral recycling depend on cellular energy.', es: 'Factor limitante: el recorte final del borde y su reciclaje dependen de energía celular.' },
    },
  },

  // Mission 13: should-we-divide
  'should-we-divide-ring-div-dntp': {
    name: {
      simple: { en: 'DNA-Repair Letter Supply', es: 'Reserva de letras para reparar ADN' },
      process: { en: 'DNA-Building Block Supply Station', es: 'Suministro de bloques de reparación del ADN' },
    },
    functionDesc: {
      simple: { en: 'Provides balanced replacement letters so snapped DNA pages get patched with zero typos.', es: 'Aporta letras de repuesto equilibradas para enmendar el ADN roto sin errores.' },
      process: { en: 'Maintains balanced DNA-building blocks so break repair and copying stay error-free.', es: 'Mantiene equilibrados los bloques del ADN para reparar y copiar sin introducir errores.' },
    },
    why: {
      simple: { en: 'Needs balanced letters: missing repair letters causes typos when fixing broken DNA.', es: 'Necesita letras equilibradas: un desajuste provoca errores al reparar el manual.' },
      process: { en: 'Limiting factor: balanced DNA building blocks prevent mutations during break repair.', es: 'Factor limitante: el equilibrio de bloques del ADN evita mutaciones al reparar roturas.' },
    },
  },
  'should-we-divide-ring-div-gsh': {
    name: {
      simple: { en: 'DNA Protective Shield', es: 'Escudo protector del ADN' },
      process: { en: 'Nuclear Antioxidant DNA Shield', es: 'Escudo antioxidante del centro de control' },
    },
    functionDesc: {
      simple: { en: 'Blocks harmful sparks inside the control center so no new breaks appear while you repair.', es: 'Detiene las chispas dañinas dentro del centro de control para evitar nuevas roturas.' },
      process: { en: 'Neutralizes reactive radicals in the nucleus so DNA stops breaking faster than repair works.', es: 'Neutraliza radicales dañinos en el núcleo para que el ADN no siga rompiéndose.' },
    },
    why: {
      simple: { en: 'Needs protection: unchecked sparks snap DNA faster than the repair crew can mend it.', es: 'Necesita protección: sin escudo, las chispas rompen el ADN más rápido de lo que se repara.' },
      process: { en: 'Limiting factor: oxidative radicals damage DNA faster than checkpoint repair can keep up.', es: 'Factor limitante: el estrés oxidativo rompe el ADN más rápido de lo que puede repararse.' },
    },
  },
  'should-we-divide-ring-div-histone': {
    name: {
      simple: { en: 'DNA Spool Re-Winding Helpers', es: 'Asistentes para re-enrollar el ADN' },
      process: { en: 'Post-Repair Chromatin Packaging Pool', es: 'Reserva de reempaquetado del ADN' },
    },
    functionDesc: {
      simple: { en: 'Helps neatly wind newly repaired DNA back onto tidy spools before division starts.', es: 'Ayuda a enrollar con cuidado el ADN recién reparado antes de comenzar la división.' },
      process: { en: 'Repackages freshly mended DNA back onto protective spools before chromosome separation.', es: 'Reempaqueta el ADN recién reparado en estructuras ordenadas antes de la división celular.' },
    },
    why: {
      simple: { en: 'Needs tidy spools: repaired DNA must be wound neatly before splitting into two cells.', es: 'Necesita orden: el ADN reparado debe re-enrollarse bien antes de repartirse entre dos células.' },
      process: { en: 'Limiting factor: repaired DNA must be repackaged neatly before cell division begins.', es: 'Factor limitante: el ADN reparado debe reempaquetarse antes de iniciar la mitosis.' },
    },
  },
  'should-we-divide-ring-div-atp': {
    name: {
      simple: { en: 'DNA-Repair & Safety Fuel Hub', es: 'Combustible para reparar el ADN' },
      process: { en: 'Checkpoint & DNA-Repair Energy Hub', es: 'Centro energético de reparación del ADN' },
    },
    functionDesc: {
      simple: { en: 'Supplies steady fuel so the mending crew can weld snapped DNA ends back together.', es: 'Aporta combustible constante para que el equipo reparador selle por completo el ADN roto.' },
      process: { en: 'Provides cellular energy required by checkpoint sensors and DNA-backbone sealing enzymes.', es: 'Aporta energía celular para los sensores del punto de control y el sellado del ADN.' },
    },
    why: {
      simple: { en: 'Needs fuel: sealing a snapped DNA strand shut takes real cellular energy.', es: 'Necesita combustible: sellar un tramo partido de ADN requiere energía celular.' },
      process: { en: 'Limiting factor: sealing broken DNA backbones strictly requires cellular energy.', es: 'Factor limitante: sellar el esqueleto del ADN roto requiere energía celular.' },
    },
  },
};

const SIDE_QUEST_META_GENERIC: {
  title: { simple: Bi; process: Bi };
  demandSummary: { simple: Bi; process: Bi };
  energyNote: { simple: Bi; process: Bi };
} = {
  title: {
    simple: { en: 'Outer Supply Ring: Refill & Balance', es: 'Circuito exterior: recarga y equilibrio' },
    process: { en: 'Outer Supply Loop: Cellular Homeostasis', es: 'Circuito de suministros: equilibrio celular' },
  },
  demandSummary: {
    simple: {
      en: 'Each step uses different supplies: fuel to power tools, blocks to build parts, folding room to avoid knots, and wrapper sheets for bubbles.',
      es: 'Cada paso gasta reservas distintas: combustible para las herramientas, bloques para construir, espacio de plegado y material de envoltura.',
    },
    process: {
      en: 'Each process stage draws on cellular reserves—energy, raw supplies, folding capacity, membrane lipids, and chemical balance.',
      es: 'Cada etapa del proceso consume reservas celulares: energía, suministros base, capacidad de plegado, lípidos de membrana y equilibrio.',
    },
  },
  energyNote: {
    simple: {
      en: 'Swim out to the glowing outer ring anytime a bar gets low—clearing all 4 stations grants a full Balance Bonus!',
      es: 'Acércate al circuito exterior brillante cuando baje alguna barra: ¡completar las 4 estaciones te da una bonificación completa!',
    },
    process: {
      en: 'Visit any glowing station on the outer supply loop to replenish limiting reserves—completing all 4 restores full homeostasis.',
      es: 'Visita cualquier estación del circuito exterior para reponer reservas limitantes: completar las 4 restaura el equilibrio completo.',
    },
  },
};

export function applySideQuestMetaModeCopy(meta: MissionSideQuestMeta): MissionSideQuestMeta {
  return {
    ...meta,
    title: mergeBi(meta.title, SIDE_QUEST_META_GENERIC.title.simple, SIDE_QUEST_META_GENERIC.title.process),
    demandSummary: mergeBi(
      meta.demandSummary,
      SIDE_QUEST_META_GENERIC.demandSummary.simple,
      SIDE_QUEST_META_GENERIC.demandSummary.process
    ),
    energyNote: mergeBi(
      meta.energyNote,
      SIDE_QUEST_META_GENERIC.energyNote.simple,
      SIDE_QUEST_META_GENERIC.energyNote.process
    ),
  };
}

export function applyEntityModeCopy(entities: MoleculeEntity[]): MoleculeEntity[] {
  return entities.map((entity) => {
    // 1. Curated stage & bonus entities
    const eSpec = ENTITY_COPY[entity.id];
    if (eSpec) {
      const hints = buildWrongToolHint(entity.requiredTool, eSpec.name.simple, eSpec.name.process);
      const partnersSimple: Bi = eSpec.partners?.simple ?? {
        en: 'Connected step in this mission path',
        es: 'Paso conectado dentro de esta misión',
      };
      const partnersProcess: Bi = eSpec.partners?.process ?? {
        en: 'Coupled step in the active biological process',
        es: 'Paso acoplado dentro del proceso biológico activo',
      };
      return {
        ...entity,
        name: mergeBi(entity.name, eSpec.name.simple, eSpec.name.process),
        compartment: eSpec.compartment
          ? mergeBi(entity.compartment, eSpec.compartment.simple, eSpec.compartment.process)
          : entity.compartment,
        functionDesc: mergeBi(entity.functionDesc, eSpec.functionDesc.simple, eSpec.functionDesc.process),
        partners: mergeBi(entity.partners, partnersSimple, partnersProcess),
        wrongToolHint: mergeBi(entity.wrongToolHint, hints.simple, hints.process),
        successMessage: mergeBi(entity.successMessage, eSpec.successMessage.simple, eSpec.successMessage.process),
      };
    }

    // 2. Curated outer supply circle stations
    const normalizedSupplyId = entity.id.startsWith('tutorial-first-steps-ring-')
      ? entity.id.replace('tutorial-first-steps-ring-', 'from-gene-to-signal-ring-')
      : entity.id;
    const sSpec = SUPPLY_COPY[normalizedSupplyId];
    if (sSpec) {
      const factor: LimitingFactorKind = entity.limitingFactor ?? 'atp';
      const comp = SUPPLY_COMPARTMENT[factor];
      const hints = buildWrongToolHint(entity.requiredTool, sSpec.name.simple, sSpec.name.process);
      const success = buildSupplySuccess(entity, sSpec.name.simple, sSpec.name.process);
      return {
        ...entity,
        name: mergeBi(entity.name, sSpec.name.simple, sSpec.name.process),
        compartment: mergeBi(entity.compartment, comp.simple, comp.process),
        functionDesc: mergeBi(entity.functionDesc, sSpec.functionDesc.simple, sSpec.functionDesc.process),
        partners: mergeBi(
          entity.partners,
          { en: 'Outer Supply Ring · Refill Anytime', es: 'Circuito exterior · Recarga cuando quieras' },
          { en: 'Outer Supply Loop · Limiting-Reserve Balance', es: 'Circuito de suministros · Equilibrio de reservas' }
        ),
        wrongToolHint: mergeBi(entity.wrongToolHint, hints.simple, hints.process),
        successMessage: mergeBi(entity.successMessage, success.simple, success.process),
        sideQuestTitle: entity.sideQuestTitle
          ? mergeBi(
              entity.sideQuestTitle,
              SIDE_QUEST_META_GENERIC.title.simple,
              SIDE_QUEST_META_GENERIC.title.process
            )
          : undefined,
        sideQuestWhy: entity.sideQuestWhy
          ? mergeBi(entity.sideQuestWhy, sSpec.why.simple, sSpec.why.process)
          : undefined,
      };
    }

    return entity;
  });
}
