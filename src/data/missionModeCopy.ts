import type {
  LocalizedText,
  MissionCatalogItem,
  MissionStageDef,
} from '../types/game';
import type { MissionWelcomeBriefing } from './missionWelcomes';
import {
  MISSION_MODE_COPY_PART_1,
  type BilingualTierText,
  type MissionModeCopy,
} from './missionModeCopyPart1';
import { MISSION_MODE_COPY_PART_2 } from './missionModeCopyPart2';

export const MISSION_MODE_COPY: Record<string, MissionModeCopy> = {
  ...MISSION_MODE_COPY_PART_1,
  ...MISSION_MODE_COPY_PART_2,
};

interface WelcomeModeCopy {
  proteinName: BilingualTierText;
  proteinRole: BilingualTierText;
  greeting: BilingualTierText;
  problem: BilingualTierText;
  whyItMatters: BilingualTierText;
  ifItFails: BilingualTierText;
}

interface CatalogModeCopy {
  concepts: BilingualTierText;
  summary: BilingualTierText;
}

const SHORT_TITLE_MODE_COPY: Record<string, BilingualTierText> = {
  'build-the-machine': {
    simple: { en: 'Build Protein', es: 'Armar proteína' },
    process: { en: 'Protein Synthesis', es: 'Síntesis proteica' },
  },
  'folding-under-pressure': {
    simple: { en: 'Workshop Stress', es: 'Atasco en taller' },
    process: { en: 'Folding Stress', es: 'Estrés de plegado' },
  },
  'the-message-from-outside': {
    simple: { en: 'Outside Signals', es: 'Señales externas' },
    process: { en: 'Signal Relay', es: 'Relevo de señales' },
  },
  'take-out-the-garbage': {
    simple: { en: 'Cleanup Duty', es: 'Limpieza celular' },
    process: { en: 'Cell Recycling', es: 'Reciclaje celular' },
  },
  'should-we-divide': {
    simple: { en: 'Safe Division', es: 'División segura' },
    process: { en: 'Division Check', es: 'Control de división' },
  },
};

export const WELCOME_MODE_COPY: Record<string, WelcomeModeCopy> = {
  'from-gene-to-signal': {
    proteinName: {
      simple: { en: 'DNA Recipe Copier', es: 'Copiadora de recetas' },
      process: { en: 'Gene Copying Engine', es: 'Unidad copiadora de genes' },
    },
    proteinRole: {
      simple: { en: 'Reader of the Cell’s Recipe Book', es: 'Lectora del manual de la célula' },
      process: { en: 'Transcription Guide', es: 'Guía del flujo de transcripción' },
    },
    greeting: {
      simple: {
        en: 'Welcome! I am the cell’s Recipe Copier—my job is to read instructions stored in the DNA book and copy them onto portable notes.',
        es: '¡Hola! Soy la copiadora de recetas de la célula: leo las instrucciones guardadas en el manual del ADN y las copio en notas listas para usar.',
      },
      process: {
        en: 'Welcome! I lead the gene-copying step—reading stored DNA instructions and sending fresh messages into the protein-building pipeline.',
        es: '¡Hola! Dirijo la fase de copia genética: leo las instrucciones guardadas en el ADN y envío mensajes nuevos hacia toda la cadena de fabricación.',
      },
    },
    problem: {
      simple: {
        en: 'An important message is knocking outside the cell right now, but the cell cannot hear it because the recipe for its surface antenna is locked away.',
        es: 'Ahora mismo alguien llama desde fuera de la célula, pero la célula no puede escucharlo porque la receta de su antena exterior está guardada bajo llave.',
      },
      process: {
        en: 'An external signal is arriving, yet the cell cannot detect it because the gene for its surface receptor remains compacted and silent.',
        es: 'Está llegando una señal externa, pero la célula no puede captarla porque el gen de su receptor de superficie permanece cerrado y silencioso.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'Step by step, we will open that recipe, copy and trim it, build and fold a brand-new antenna, pack it, install it on the outer skin, and carry the outside message back inside!',
        es: 'Paso a paso abriremos esa receta, la copiaremos y limpiaremos, fabricaremos y doblaremos una antena nueva, la instalaremos en la envoltura exterior y llevaremos el aviso de vuelta adentro.',
      },
      process: {
        en: 'We will link every major cellular process in order: gene opening, copying, editing, export, workshop folding, sorting, secretion, and signal transduction back to the control center.',
        es: 'Conectaremos en orden cada proceso celular clave: apertura genética, transcripción, edición, exportación, plegado en el taller, clasificación, secreción y relevo de señal de vuelta al centro de control.',
      },
    },
    ifItFails: {
      simple: {
        en: 'If this chain breaks, the cell stays deaf to its neighbors—unable to grow at the right time, heal tissue, or work as a team.',
        es: 'Si esta cadena se interrumpe, la célula queda sorda a su entorno: no podrá crecer a tiempo, ayudar a sanar tejidos ni trabajar en equipo.',
      },
      process: {
        en: 'If any stage stalls, the link between gene expression and external sensing fails—leaving the cell unable to coordinate with surrounding tissue.',
        es: 'Si alguna etapa falla, se rompe el puente entre la expresión génica y la respuesta al entorno, aislando a la célula del resto del tejido.',
      },
    },
  },
  'the-silent-gene': {
    proteinName: {
      simple: { en: 'DNA Library Unpacker', es: 'Desempaquetadora del ADN' },
      process: { en: 'Chromatin-Opening Guide', es: 'Guía de apertura genética' },
    },
    proteinRole: {
      simple: { en: 'Keeper of the Locked Pages', es: 'Encargada de abrir páginas guardadas' },
      process: { en: 'DNA Accessibility Specialist', es: 'Especialista en acceso al ADN' },
    },
    greeting: {
      simple: {
        en: 'Hello! I help unpack tightly rolled DNA spools so hidden recipes can open up and be read.',
        es: '¡Hola! Mi trabajo es aflojar los carretes donde el ADN está guardado a presión para que las recetas ocultas puedan leerse.',
      },
      process: {
        en: 'Hello! I guide the chromatin-opening process—loosening tightly compacted DNA so silent genes can transition into active copying.',
        es: '¡Hola! Guío el proceso de apertura de la cromatina: aflojo el ADN compactado para que los genes silenciosos pasen a transcribirse.',
      },
    },
    problem: {
      simple: {
        en: 'A helpful everyday recipe is locked and wound up so tightly in storage that the cell’s copier cannot even reach the first word.',
        es: 'Una receta esencial está cerrada con candados y tan apretada en el archivo que la copiadora ni siquiera puede alcanzar la primera palabra.',
      },
      process: {
        en: 'An essential metabolic gene is sealed under silencing marks and tight compaction, blocking transcription initiation from starting.',
        es: 'Un gen metabólico clave está bloqueado por marcas de silenciamiento y fuerte compactación, impidiendo que comience la transcripción.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'First we take off the padlocks, then loosen the spools, bring over the booster switch, line up the copier, and start making fresh copies!',
        es: 'Primero quitaremos los candados, luego aflojaremos los carretes, acercaremos el refuerzo, alinearemos la copiadora y empezaremos a sacar copias nuevas.',
      },
      process: {
        en: 'Each step unlocks the next: removing silencing marks permits DNA opening, DNA opening enables regulatory looping, and looping recruits and launches the copying complex.',
        es: 'Cada etapa habilita la siguiente: retirar el silenciamiento permite abrir el ADN, abrirlo habilita el bucle activador y este acopla y lanza la transcripción.',
      },
    },
    ifItFails: {
      simple: {
        en: 'If the recipe stays shut, the cell cannot make the tools it needs when food or surroundings change.',
        es: 'Si esa receta sigue cerrada, la célula no puede fabricar las herramientas que necesita cuando cambian los nutrientes o el entorno.',
      },
      process: {
        en: 'If gene accessibility fails, the cell cannot switch on metabolic enzymes on demand and energy balance stalls.',
        es: 'Si falla el acceso al gen, la célula no puede activar sus enzimas metabólicas a tiempo y su metabolismo se frena.',
      },
    },
  },
  'the-unfinished-message': {
    proteinName: {
      simple: { en: 'Control Center Gatekeeper', es: 'Guardiana de la puerta nuclear' },
      process: { en: 'Nuclear Export Escort', es: 'Escolta de exportación nuclear' },
    },
    proteinRole: {
      simple: { en: 'Inspector of Outgoing Notes', es: 'Inspectora de mensajes de salida' },
      process: { en: 'Message-Maturation & Export Guide', es: 'Guía de maduración y salida' },
    },
    greeting: {
      simple: {
        en: 'Glad you are here! I guard the doorways of the Control Center and only let finished, protected recipe notes head out into the cell.',
        es: '¡Qué alegría verte! Vigilo las puertas del centro de control y solo dejo salir hacia la célula las notas de recetas completas y bien protegidas.',
      },
      process: {
        en: 'Glad you are here! I oversee message export—making sure every transcript completes end-protection and editing before crossing the nuclear gate.',
        es: '¡Qué alegría verte! Superviso la exportación nuclear y verifico que cada mensaje complete su protección y edición antes de cruzar la compuerta.',
      },
    },
    problem: {
      simple: {
        en: 'A brand-new instruction ribbon was just copied, but both ends are unprotected and extra filler stretches are still stuck in the middle.',
        es: 'Acaba de salir una cinta de instrucciones nueva, pero sus extremos están sin protección y todavía trae tramos sobrantes en medio.',
      },
      process: {
        en: 'A freshly transcribed message is still raw, fragile, and full of non-coding stretches—so the nuclear boundary gate blocks its exit.',
        es: 'Un mensaje recién transcrito sigue crudo, frágil y lleno de tramos sin código, por lo que la compuerta nuclear bloquea su salida.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'We will put a helmet on the front, snip out the filler pieces, tape the useful parts together, add a back shield, stamp an exit pass, and send it out!',
        es: 'Pondremos una tapa protectora al frente, recortaremos los sobrantes, uniremos las instrucciones útiles, añadiremos un escudo atrás, sellaremos el pase y lo sacaremos por la puerta.',
      },
      process: {
        en: 'We will connect every stage of message maturation—front capping, splice marking, splicing, tail shielding, and export licensing—to deliver a clean blueprint to protein synthesis.',
        es: 'Conectaremos toda la maduración del mensaje —protección frontal, marcado, corte y empalme, cola protectora y pase de salida— para entregar un plano limpio a la síntesis proteica.',
      },
    },
    ifItFails: {
      simple: {
        en: 'If a messy or torn note escapes, builders either make broken junk or cannot build anything at all.',
        es: 'Si se escapa una nota incompleta o rota, los constructores arman piezas defectuosas o se quedan sin poder fabricar nada.',
      },
      process: {
        en: 'If unfinished transcripts escape or degrade, translation stalls or produces defective proteins that stress the cell.',
        es: 'Si salen mensajes sin editar o se degradan antes de tiempo, la traducción se frena o produce proteínas defectuosas.',
      },
    },
  },
  'build-the-machine': {
    proteinName: {
      simple: { en: 'Building-Block Matcher', es: 'Clasificadora de piezas' },
      process: { en: 'Translation Supply Guide', es: 'Guía de carga y traducción' },
    },
    proteinRole: {
      simple: { en: 'Keeper of Exact Parts', es: 'Encargada de emparejar bloques' },
      process: { en: 'Protein-Synthesis Coordinator', es: 'Coordinadora de síntesis proteica' },
    },
    greeting: {
      simple: {
        en: 'Welcome to the building floor! My job is making sure every tiny building block rides on the exact right carrier before construction starts.',
        es: '¡Bienvenido a la zona de montaje! Mi trabajo es asegurarme de que cada bloque viaje en el transportador correcto antes de empezar a construir.',
      },
      process: {
        en: 'Welcome to protein synthesis! I coordinate carrier charging so every amino acid matches the genetic code during translation.',
        es: '¡Bienvenido a la síntesis proteica! Coordino la carga de transportadores para que cada aminoácido coincida con el mensaje durante la traducción.',
      },
    },
    problem: {
      simple: {
        en: 'Building blocks are running low, and the cell urgently needs a brand-new working tool built from its recipe without skipping a single letter.',
        es: 'Quedan pocos bloques disponibles y la célula necesita fabricar con urgencia una herramienta nueva siguiendo la receta sin saltarse una sola letra.',
      },
      process: {
        en: 'Amino-acid supplies are tight, and the cell must run accurate start-site scanning, unit assembly, chain elongation, and folding without losing the reading frame.',
        es: 'Los suministros de aminoácidos escasean y la célula debe ejecutar con precisión el rastreo del inicio, el montaje, la elongación y el plegado sin perder el marco de lectura.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'You will load the carriers, find the exact START word, snap both builder halves together, link blocks into a chain, step cleanly ahead, and fold the new tool!',
        es: 'Cargarás los transportadores, buscarás la palabra exacta de INICIO, unirás ambas mitades del constructor, encadenarás las piezas, avanzarás paso a paso y doblarás la nueva herramienta.',
      },
      process: {
        en: 'Every stage feeds the next: carrier charging supplies accurate blocks, start scanning locks the frame, elongation grows the chain step by step, and assisted folding activates the finished enzyme.',
        es: 'Cada fase alimenta a la siguiente: cargar los transportadores asegura piezas exactas, el inicio fija el marco, la elongación arma la cadena paso a paso y el plegado activa la enzima.',
      },
    },
    ifItFails: {
      simple: {
        en: 'If the builder slips off rhythm or grabs the wrong blocks, the finished tool will not work and the cell’s chemistry slows down.',
        es: 'Si el constructor pierde el ritmo o toma bloques equivocados, la herramienta final no sirve y la química de la célula se frena.',
      },
      process: {
        en: 'If translation stalls or shifts out of frame, garbled chains replace working enzymes and vital reactions grind to a halt.',
        es: 'Si la traducción se detiene o pierde el marco de lectura, se fabrican cadenas inservibles y se paralizan reacciones vitales.',
      },
    },
  },
  'the-protein-that-got-lost': {
    proteinName: {
      simple: { en: 'Cell Mail Carrier', es: 'Mensajera celular' },
      process: { en: 'Protein-Sorting Escort', es: 'Escolta de direccionamiento' },
    },
    proteinRole: {
      simple: { en: 'Reader of Address Stickers', es: 'Lectora de etiquetas de dirección' },
      process: { en: 'Compartment Delivery Coordinator', es: 'Coordinadora de entregas entre compartimentos' },
    },
    greeting: {
      simple: {
        en: 'Hi there! I am a cellular mail carrier—I read the tiny address stickers on brand-new proteins and escort them to the exact room where they belong.',
        es: '¡Hola! Soy una mensajera celular: leo las pequeñas etiquetas de dirección que llevan las proteínas nuevas y las llevo justo a la sala donde deben trabajar.',
      },
      process: {
        en: 'Hi there! I guide protein sorting—reading destination tags to direct nuclear import, energy-plant entry, and workshop retrieval.',
        es: '¡Hola! Guío el direccionamiento proteico: leo etiquetas de ruta para dirigir la importación nuclear, la entrada al generador de energía y el retorno al taller.',
      },
    },
    problem: {
      simple: {
        en: 'A few brand-new workers got smudged address stickers and wandered into the wrong rooms, while a folding helper accidentally drifted out of her workshop!',
        es: 'Varias trabajadoras nuevas tienen etiquetas borrosas y acabaron en zonas equivocadas, mientras una ayudante de plegado se salió por descuido de su taller.',
      },
      process: {
        en: 'A corrupted routing tag is misdirecting a newly made protein, an energy enzyme needs double-membrane import, and a workshop resident escaped downstream.',
        es: 'Una señal de ruta dañada está desviando una proteína nueva, una enzima energética necesita cruzar doble membrana y una guía del taller se escapó de su zona.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'Every room in the cell needs its own special team. We will fix the address stickers and deliver each worker right back to its proper station.',
        es: 'Cada zona de la célula necesita a su propio equipo. Corregiremos las etiquetas y devolveremos cada pieza al puesto exacto donde debe trabajar.',
      },
      process: {
        en: 'By clearing faulty tags, coupling import escorts, guiding double-membrane pull-in, and running retrograde retrieval, every compartment keeps its specialized machinery.',
        es: 'Al limpiar etiquetas dañadas, acoplar escoltas de entrada, guiar la tracción interna y activar el retorno, cada compartimento conserva su maquinaria especializada.',
      },
    },
    ifItFails: {
      simple: {
        en: 'When workers end up in the wrong rooms, busy stations run short of help while lost proteins get in everyone’s way.',
        es: 'Si las trabajadoras acaban en zonas equivocadas, las estaciones clave se quedan sin personal mientras las piezas perdidas estorban en otro sitio.',
      },
      process: {
        en: 'Mislocalized proteins starve target compartments of essential enzymes while clogging unrelated pathways.',
        es: 'Las proteínas mal ubicadas dejan sin enzimas a sus compartimentos de destino y atascan rutas ajenas.',
      },
    },
  },
  'folding-under-pressure': {
    proteinName: {
      simple: { en: 'Workshop Folding Helper', es: 'Asistente de plegado' },
      process: { en: 'Folding Quality-Control Guide', es: 'Guía de control de plegado' },
    },
    proteinRole: {
      simple: { en: 'Keeper of Smooth 3D Shapes', es: 'Encargada de evitar enredos' },
      process: { en: 'Stress-Response Coordinator', es: 'Coordinadora de respuesta al estrés' },
    },
    greeting: {
      simple: {
        en: 'Whew, thank goodness you came! I am a folding helper in the Protein Workshop—my job is keeping brand-new chains from tangling into sticky knots.',
        es: '¡Menos mal que llegaste! Soy una asistente del taller de proteínas: evito que las cadenas nuevas se enreden formando grumos pegajosos.',
      },
      process: {
        en: 'Glad you arrived! I guide assisted protein folding inside the workshop and help balance the stress response whenever misfolded chains pile up.',
        es: '¡Qué alivio verte! Guío el plegado asistido dentro del taller y ayudo a equilibrar la respuesta al estrés cuando se acumulan cadenas mal plegadas.',
      },
    },
    problem: {
      simple: {
        en: 'A sudden wave of heat warped fresh proteins faster than we could fold them, and sticky tangled clumps are jamming up the whole workshop!',
        es: 'Una ola repentina de calor deformó las proteínas nuevas más rápido de lo que podíamos doblarlas, ¡y los grumos enredados están atascando todo el taller!',
      },
      process: {
        en: 'Heat stress has overwhelmed workshop folding capacity, triggering misfolded aggregation that requires sensing, capacity expansion, influx braking, refolding, and clearance.',
        es: 'El golpe de calor superó la capacidad de plegado del taller y formó cúmulos que exigen detección, refuerzos, pausa temporal de llegadas, replegado y despeje.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'We will sound the overload alarm, call in more folding helpers, pause new arrivals for a moment, untangle the salvageable ones, and clear out the ruined clumps.',
        es: 'Encenderemos la alarma de atasco, pediremos más asistentes, pausaremos un momento las llegadas, desenredaremos las piezas salvables y limpiaremos los restos irreparables.',
      },
      process: {
        en: 'Coordinating stress sensing, temporary synthesis braking, chaperone refolding, internal bridge locking, and waste export restores full workshop balance.',
        es: 'Coordinar la detección de sobrecarga, el freno temporal, el replegado guiado, la fijación de puentes y el despeje devuelve el equilibrio completo al taller.',
      },
    },
    ifItFails: {
      simple: {
        en: 'If sticky knots keep piling up, the workshop jams completely and the overwhelmed cell has to shut itself down.',
        es: 'Si los grumos siguen acumulándose, el taller se atasca por completo y la célula, desbordada, termina apagándose.',
      },
      process: {
        en: 'Unresolved folding stress halts protein export and eventually triggers programmed cell death to protect the tissue.',
        es: 'Si el estrés de plegado no se resuelve, se frena toda la exportación proteica y la célula acaba activando su autodestrucción.',
      },
    },
  },
  'package-outside-world': {
    proteinName: {
      simple: { en: 'Highway Delivery Walker', es: 'Caminante de entregas' },
      process: { en: 'Track Transport Motor', es: 'Motor de transporte interno' },
    },
    proteinRole: {
      simple: { en: 'Cargo Hauler on Cell Roads', es: 'Portador de paquetes por los rieles' },
      process: { en: 'Secretory-Traffic Coordinator', es: 'Coordinador del tráfico secretor' },
    },
    greeting: {
      simple: {
        en: 'Ready to roll? I walk step-by-step along the cell’s internal highways, hauling bubble-wrapped parcels right up to the outer skin!',
        es: '¿Listo para avanzar? Camino paso a paso por las autopistas internas de la célula llevando paquetes envueltos en burbujas hasta la envoltura exterior.',
      },
      process: {
        en: 'Ready to move? I power directional transport along structural tracks, linking cargo maturation in the sorting center to regulated secretion at the boundary.',
        es: '¿Listo para empezar? Impulso el transporte dirigido por rieles internos, conectando la maduración del centro de empaque con la secreción en la frontera celular.',
      },
    },
    problem: {
      simple: {
        en: 'Important chemical messages need to ship outside right now, but the packing, labeling, and delivery line from the workshop to the outer wall has stalled.',
        es: 'Hay mensajes químicos importantes que deben salir cuanto antes, pero la cadena de empaque, etiquetado y reparto desde el taller hasta la pared exterior está detenida.',
      },
      process: {
        en: 'Fresh secretory cargo is waiting inside the workshop while forward budding, retrograde balance, surface maturation, track transport, and boundary docking sit paused.',
        es: 'La carga secretora espera en el taller mientras el empaquetado de salida, el retorno de residentes, el etiquetado, el transporte por rieles y el acoplamiento están detenidos.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'We will pack the cargo into a bubble, send stray helpers home, add sugar shipping labels, walk along the highway, latch the hooks, and release it outside!',
        es: 'Empacaremos la carga en una burbuja, devolveremos a las ayudantes escapadas, pondremos etiquetas de azúcar, recorreremos el riel, engancharemos los cierres y la liberaremos afuera.',
      },
      process: {
        en: 'Each secretory stage feeds the next: forward packaging, retrograde recycling, layered maturation, motor hauling, docking, and calcium-gated exocytosis.',
        es: 'Cada fase secretora alimenta a la siguiente: empaquetado de ida, tráfico de retorno, maduración por capas, transporte motorizado, acoplamiento y exocitosis regulada.',
      },
    },
    ifItFails: {
      simple: {
        en: 'If cells cannot mail out signals and helpers, neighboring cells lose touch and the whole body falls out of sync.',
        es: 'Si las células no pueden enviar señales ni sustancias al exterior, pierden la comunicación y el organismo entero se descoordina.',
      },
      process: {
        en: 'Without regulated secretion, cells cannot release hormones, enzymes, or signals needed for tissue communication.',
        es: 'Sin secreción regulada, las células no pueden liberar hormonas, enzimas ni señales esenciales para coordinar los tejidos.',
      },
    },
  },
  'the-message-from-outside': {
    proteinName: {
      simple: { en: 'Signal Relay Runner', es: 'Corredor de avisos' },
      process: { en: 'Membrane Signal Relay', es: 'Relevo de señal de membrana' },
    },
    proteinRole: {
      simple: { en: 'Fast Messenger Under the Skin', es: 'Mensajero veloz bajo la envoltura' },
      process: { en: 'Signal-Transduction Guide', es: 'Guía de transducción de señales' },
    },
    greeting: {
      simple: {
        en: 'Welcome to the outer wall! I wait right under the cell’s skin to grab incoming messages and sprint them inward.',
        es: '¡Bienvenido al borde de la célula! Espero justo debajo de la envoltura exterior para recoger los avisos que llegan y llevarlos corriendo hacia adentro.',
      },
      process: {
        en: 'Welcome to the cell boundary! I bridge external signal reception with internal amplification and multi-pathway coordination.',
        es: '¡Bienvenido a la frontera celular! Conecto la recepción de señales externas con la amplificación interna y la coordinación entre rutas.',
      },
    },
    problem: {
      simple: {
        en: 'Two different messages just knocked at the same time—a fast alert and a growth cue—and we need to boost and blend both cleanly!',
        es: 'Acaban de llegar dos avisos distintos a la vez —una alerta rápida y una señal de crecimiento— y debemos amplificarlos y combinarlos sin confusión.',
      },
      process: {
        en: 'Two parallel external cues—a rapid hormone signal and a growth cue—have arrived simultaneously and must be amplified, integrated, and delivered to the control center.',
        es: 'Dos señales externas paralelas —un aviso rápido y una señal de crecimiento— llegaron al mismo tiempo y deben amplificarse, integrarse y entregarse al centro de control.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'We will turn the faint knock into a bright wave of inner messengers, pair the growth antennas, blend both signals into one clear order, and bring it to the DNA!',
        es: 'Convertiremos el toque externo en una gran ola de mensajeros internos, emparejaremos las antenas de crecimiento, uniremos ambas señales y llevaremos la orden clara al ADN.',
      },
      process: {
        en: 'Signal transduction turns surface events into coordinated internal waves, blending parallel cascades before updating gene expression in the control center.',
        es: 'La transducción transforma eventos externos en oleadas internas coordinadas, combinando cascadas paralelas antes de ajustar los genes en el centro de control.',
      },
    },
    ifItFails: {
      simple: {
        en: 'If outside messages get dropped or mixed up, the cell either misses urgent warnings or grows when it should wait.',
        es: 'Si los avisos del exterior se pierden o se mezclan mal, la célula ignora alertas urgentes o crece cuando debería esperar.',
      },
      process: {
        en: 'Broken or unbalanced signal integration causes cells to ignore vital cues or trigger uncontrolled growth.',
        es: 'Si la integración de señales falla o se desequilibra, la célula ignora avisos críticos o se activa sin control.',
      },
    },
  },
  'the-disappearing-receptor': {
    proteinName: {
      simple: { en: 'Antenna Reset Helper', es: 'Asistente de renovación' },
      process: { en: 'Desensitization & Recycling Guide', es: 'Guía de reinicio y reciclaje' },
    },
    proteinRole: {
      simple: { en: 'Caretaker of Tired Antennas', es: 'Cuidadora de antenas cansadas' },
      process: { en: 'Endocytic-Traffic Coordinator', es: 'Coordinadora de tráfico endosomal' },
    },
    greeting: {
      simple: {
        en: 'Hey there! Whenever an outside antenna has been ringing nonstop, I step in to quiet it down and guide it indoors for a fresh clean-up.',
        es: '¡Hola! Cada vez que una antena exterior lleva demasiado tiempo sonando sin parar, la calmo y la guío adentro para renovarla.',
      },
      process: {
        en: 'Hello! I coordinate receptor desensitization and endocytic recycling—pulling overworked surface sensors inward to reset and restore them.',
        es: '¡Hola! Coordino la desensibilización y el reciclaje por endocitosis: retiro sensores saturados hacia el interior para limpiarlos y devolverlos activos.',
      },
    },
    problem: {
      simple: {
        en: 'A surface antenna has been bombarded with messages and is worn out—it needs to be scooped inside, washed clean, and sent back out like new.',
        es: 'Una antena de la superficie recibió demasiados mensajes seguidos y está saturada: hay que recogerla en una burbuja, lavarla y devolverla como nueva.',
      },
      process: {
        en: 'Overstimulation has desensitized a key boundary receptor; without coated uptake, endosomal reset, and surface recycling, the cell loses responsiveness.',
        es: 'La sobreestimulación saturó un receptor clave; sin captura cubierta, reinicio en la estación de clasificación y retorno, la célula pierde sensibilidad.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'We will quiet the antenna, weave a pickup basket around it, snip it inside, rinse off old signals in the sorting room, and return it to the surface!',
        es: 'Calmaremos la antena, tejeremos una canasta a su alrededor, la soltaremos adentro, limpiaremos las señales viejas y la devolveremos lista a la superficie.',
      },
      process: {
        en: 'Each step forms one continuous recycling loop: signal shutoff triggers coated uptake and scission, early sorting resets the receptor, and recycling returns it ready to sense.',
        es: 'Cada paso forma un ciclo continuo: el apagado dispara la captura y el corte, la clasificación temprana reinicia el receptor y el reciclaje lo devuelve listo.',
      },
    },
    ifItFails: {
      simple: {
        en: 'If worn-out antennas never get refreshed, the cell either goes numb to new messages or stays stuck ringing forever.',
        es: 'Si las antenas cansadas nunca se renuevan, la célula se vuelve insensible a avisos nuevos o queda atrapada en una alarma eterna.',
      },
      process: {
        en: 'Without endocytic turnover and recycling, cells lose sensitivity to real environmental changes or suffer chronic over-activation.',
        es: 'Sin renovación ni reciclaje endosomal, la célula deja de percibir cambios reales o queda bloqueada en sobreestimulación.',
      },
    },
  },
  'take-out-the-garbage': {
    proteinName: {
      simple: { en: 'Recycle Tag Helper', es: 'Etiqueta de reciclaje' },
      process: { en: 'Quality-Control Tag Guide', es: 'Guía de control y reciclaje' },
    },
    proteinRole: {
      simple: { en: 'Marker of Worn-Out Parts', es: 'Marcadora de piezas gastadas' },
      process: { en: 'Protein & Organelle Recycling Lead', es: 'Responsable de reciclaje celular' },
    },
    greeting: {
      simple: {
        en: 'Welcome to cleanup duty! I stick bright recycle tags onto worn-out parts so the cell knows exactly what to break down and reuse.',
        es: '¡Bienvenido al equipo de limpieza! Pego etiquetas llamativas de reciclaje en las piezas gastadas para que la célula sepa exactamente qué desmontar y reutilizar.',
      },
      process: {
        en: 'Welcome to cellular cleanup! I oversee targeted disposal tagging and selective organelle recycling to keep the cell interior clean and supplied.',
        es: '¡Bienvenido a la limpieza celular! Superviso el etiquetado de desecho y la autofagia selectiva para mantener la célula limpia y bien abastecida.',
      },
    },
    problem: {
      simple: {
        en: 'Broken proteins are clogging the workshop, and an old, worn-out powerhouse is leaking harmful sparks inside the cell!',
        es: 'Las proteínas rotas están atascando el taller y una vieja central de energía averiada está soltando chispas dañinas dentro de la célula.',
      },
      process: {
        en: 'Irreparably misfolded proteins are backing up the workshop while a failing energy generator leaks damaging byproducts into the cell.',
        es: 'Proteínas irreparables atascan el taller mientras un generador de energía averiado libera chispas dañinas hacia el interior celular.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'We will tag ruined proteins for the barrel shredder and wrap the sparking powerhouse for the acid recycling bath—turning junk back into fresh supplies!',
        es: 'Etiquetaremos las proteínas rotas para la trituradora y envolveremos la central dañada para el baño ácido, convirtiendo los desechos en materiales nuevos.',
      },
      process: {
        en: 'Combining targeted protein breakdown with selective organelle autophagy removes both small and large hazards while recovering raw building blocks.',
        es: 'Combinar el desmontaje proteico selectivo con la autofagia de orgánulos elimina riesgos pequeños y grandes mientras recupera materia prima.',
      },
    },
    ifItFails: {
      simple: {
        en: 'If broken parts and leaky powerhouses pile up, toxic clutter poisons the whole cell from the inside.',
        es: 'Si las piezas rotas y las centrales averiadas se acumulan, los desechos tóxicos acaban intoxicando toda la célula desde dentro.',
      },
      process: {
        en: 'When quality control and autophagy fail, toxic aggregates and damaged organelles accumulate—driving cell decline and disease.',
        es: 'Cuando fallan el reciclaje y la autofagia, se acumulan agregados tóxicos y orgánulos dañados que deterioran la célula.',
      },
    },
  },
  'energy-crisis': {
    proteinName: {
      simple: { en: 'Spinning Energy Turbine', es: 'Turbina de energía' },
      process: { en: 'Rotary Energy Generator', es: 'Turbina rotatoria de energía' },
    },
    proteinRole: {
      simple: { en: 'Recharger of Cell Fuel', es: 'Recargadora del combustible celular' },
      process: { en: 'Cellular-Respiration Guide', es: 'Guía de respiración celular' },
    },
    greeting: {
      simple: {
        en: 'Quick, come on in! I am a real spinning turbine inside the Powerhouse—I recharge the tiny fuel batteries that keep the entire cell alive.',
        es: '¡Rápido, entra! Soy una auténtica turbina giratoria dentro de la central de energía: recargo las baterías de combustible que mantienen viva toda la célula.',
      },
      process: {
        en: 'Step inside quickly! I drive rotary energy synthesis inside the energy generator, converting membrane proton pressure into freshly charged cellular fuel.',
        es: '¡Entra rápido! Impulso la síntesis rotatoria dentro del generador energético, convirtiendo la presión de protones en energía celular recargada.',
      },
    },
    problem: {
      simple: {
        en: 'The cell’s fuel tank is nearly empty! Fuel deliveries and the pressure pumps inside our Powerhouse slowed to a crawl, and my spinning wheel stopped.',
        es: '¡El tanque de combustible de la célula está casi vacío! La entrada de combustible y las bombas de presión se frenaron y mi turbina dejó de girar.',
      },
      process: {
        en: 'Cellular energy reserves have plunged: fuel import, the central oxidation cycle, and the membrane electron relay have stalled, collapsing the pressure driving rotary synthesis.',
        es: 'Las reservas de energía cayeron al mínimo: la entrada de combustible, el ciclo central y la cadena respiratoria se detuvieron, hundiendo la presión que mueve la turbina.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'We will bring fuel inside, charge up energy sparks, build pressure behind the dam using oxygen, spin my wheel, and ship fresh fuel back out!',
        es: 'Meteremos combustible, cargaremos chispas de energía, acumularemos presión detrás de la presa usando oxígeno, haremos girar mi turbina y enviaremos combustible fresco afuera.',
      },
      process: {
        en: 'Every stage powers the next: fuel import feeds the central cycle, sequential relays use oxygen to build proton pressure, rotary synthesis recharges energy, and exchange exports it cell-wide.',
        es: 'Cada etapa impulsa la siguiente: el combustible alimenta el ciclo central, la cadena con oxígeno crea presión, la turbina recarga la energía y el intercambio la reparte a toda la célula.',
      },
    },
    ifItFails: {
      simple: {
        en: 'Without energy fuel, every single helper in the cell—builders, walkers, cleaners, and repair crews—freezes in seconds.',
        es: 'Sin combustible energético, cada ayudante de la célula —constructores, caminantes, limpieza y reparación— se detiene en cuestión de segundos.',
      },
      process: {
        en: 'Without continuous cellular respiration and energy export, biosynthesis, transport, signaling, and repair collapse immediately.',
        es: 'Sin respiración celular continua ni exportación de energía, la síntesis, el transporte, la señalización y la reparación colapsan al instante.',
      },
    },
  },
  'the-broken-membrane': {
    proteinName: {
      simple: { en: 'Wall-Rescue Responder', es: 'Especialista en rescates' },
      process: { en: 'Emergency Wound Responder', es: 'Guía de reparación de frontera' },
    },
    proteinRole: {
      simple: { en: 'First Helper at Any Rip', es: 'Primera ayuda ante desgarros' },
      process: { en: 'Membrane-Repair Coordinator', es: 'Coordinadora de reparación de membrana' },
    },
    greeting: {
      simple: {
        en: 'Emergency! Whenever the cell’s outer skin rips open, rushing outside calcium alerts me to race straight to the hole and hold the edges steady.',
        es: '¡Emergencia! Cada vez que se rasga la envoltura exterior, el calcio que entra de golpe me avisa para correr a la brecha y sujetar los bordes.',
      },
      process: {
        en: 'Emergency alert! I respond immediately to calcium influx at a boundary tear, coordinating rapid lipid patching and structural recovery.',
        es: '¡Alerta de emergencia! Respondo al instante a la entrada de calcio ante una rotura de frontera y coordino el parcheo lipídico y el refuerzo interno.',
      },
    },
    problem: {
      simple: {
        en: 'A tear just punched right through the cell’s outer skin! Outside calcium is rushing in and precious inner supplies could spill out any second.',
        es: 'Un desgarro acaba de abrir un hueco en la envoltura protectora de la célula. El calcio exterior entra a toda velocidad y el contenido interno podría escaparse.',
      },
      process: {
        en: 'A mechanical tear breached the cell boundary, causing rapid calcium influx that demands immediate wound bracing, lipid synthesis, vesicle fusion, rim trimming, and scaffold rebuild.',
        es: 'Una rotura mecánica perforó la frontera celular, provocando una entrada brusca de calcio que exige contención, lípidos nuevos, fusión de parches, recorte y refuerzo.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'We will hold the edges, cook up fresh skin patches, rush repair bubbles to fuse across the rip, trim the rough edge, and brace the wall from inside!',
        es: 'Sujetaremos los bordes, fabricaremos parches nuevos, acercaremos burbujas para sellar el hueco, recortaremos el borde dañado y reforzaremos la pared por dentro.',
      },
      process: {
        en: 'Emergency repair links rapid sensing directly to lipid supply, calcium-triggered patch fusion, scarred-rim shedding, and internal support reconstruction.',
        es: 'La reparación urgente conecta la detección rápida con la síntesis lipídica, la fusión de parches, el recorte del borde dañado y el soporte interno.',
      },
    },
    ifItFails: {
      simple: {
        en: 'If a hole in the outer skin stays open for long, the cell swells up, leaks out, and cannot survive.',
        es: 'Si una rotura de la envoltura queda abierta demasiado tiempo, la célula se hincha, pierde su interior y no sobrevive.',
      },
      process: {
        en: 'Unsealed boundary breaches trigger calcium overload and loss of internal contents, causing rapid cell rupture.',
        es: 'Una brecha sin sellar provoca sobrecarga de calcio y fuga del interior celular, llevando a la ruptura inmediata.',
      },
    },
  },
  'should-we-divide': {
    proteinName: {
      simple: { en: 'DNA Safety Guardian', es: 'Guardiana del ADN' },
      process: { en: 'Cell-Cycle Safety Guardian', es: 'Guardián del ciclo celular' },
    },
    proteinRole: {
      simple: { en: 'Protector Before Cell Division', es: 'Protectora antes de dividirse' },
      process: { en: 'DNA-Damage Checkpoint Lead', es: 'Responsable del punto de control' },
    },
    greeting: {
      simple: {
        en: 'Hold everything! I am the DNA Safety Guardian—my job is pausing cell division whenever the cell’s master recipe book has a torn page.',
        es: '¡Alto ahí! Soy la guardiana del ADN: mi trabajo es frenar la división celular siempre que el manual maestro tenga una página rota.',
      },
      process: {
        en: 'Hold everything! I oversee the DNA-damage checkpoint—pausing the cell cycle whenever broken chromosomes must be repaired before division.',
        es: '¡Alto ahí! Superviso el punto de control del daño genético: detengo el ciclo celular siempre que haya cromosomas rotos que reparar antes de dividirse.',
      },
    },
    problem: {
      simple: {
        en: 'The cell is almost ready to fulfill life’s big goal—making a brand-new cell—but one of its DNA strands just snapped right in two!',
        es: 'La célula está a punto de cumplir su gran meta —crear otra célula viva— ¡pero una de sus hebras de ADN acaba de partirse justo por la mitad!',
      },
      process: {
        en: 'As the cell prepares to copy its genome and divide into two daughter cells, a double-strand chromosome break has triggered the safety checkpoint.',
        es: 'Justo cuando la célula se prepara para copiar su genoma y dividirse en dos células hijas, una rotura de doble cadena activó el punto de control.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'We will sound the alarm, hit the pause brake, stitch the snapped DNA cleanly whole again, lift the brake, and then approve safe cell division!',
        es: 'Daremos la alarma, pisaremos el freno, repararemos el ADN roto hasta dejarlo entero, soltaremos el freno y solo entonces daremos luz verde a una división segura.',
      },
      process: {
        en: 'Each checkpoint step protects the next generation: break sensing stabilizes the guardian, cycle arrest opens a safe repair window, repair seals the DNA, brake reset resumes progression, and alignment clearance approves division.',
        es: 'Cada paso protege a las futuras células: la detección activa al guardián, la pausa abre una ventana de reparación, la sutura une el ADN, el reinicio suelta el freno y la alineación aprueba la división.',
      },
    },
    ifItFails: {
      simple: {
        en: 'If a cell splits with broken DNA, the new daughter cells inherit missing or scrambled recipes—which can harm the whole body.',
        es: 'Si la célula se divide con el ADN roto, las células hijas heredan recetas rotas o incompletas, lo que puede dañar todo el organismo.',
      },
      process: {
        en: 'Dividing with unrepaired chromosome breaks passes genetic damage to daughter cells, leading to cell death or uncontrolled cancerous growth.',
        es: 'Dividirse con roturas sin reparar transmite daño genético a las células hijas, provocando muerte celular o crecimiento descontrolado.',
      },
    },
  },
  'tutorial-first-steps': {
    proteinName: {
      simple: { en: 'Friendly Cell Guide', es: 'Guía de primeros pasos' },
      process: { en: 'Cellular Training Guide', es: 'Guía de práctica celular' },
    },
    proteinRole: {
      simple: { en: 'Your Coach Inside the Cell', es: 'Tu acompañante dentro de la célula' },
      process: { en: 'Pathway Practice Coordinator', es: 'Coordinadora de práctica de procesos' },
    },
    greeting: {
      simple: {
        en: 'Welcome! Shrink down to molecule size and try out moving around, switching tools, and seeing how four simple jobs connect together.',
        es: '¡Bienvenido! Hazte del tamaño de una molécula y practica cómo nadar, cambiar de herramienta y ver cómo cuatro tareas sencillas se conectan entre sí.',
      },
      process: {
        en: 'Welcome to training! Practice moving in 3D, selecting process tools, clearing side quests for bonuses, and linking four connected biological stages.',
        es: '¡Bienvenido a la práctica! Aprende a moverte en 3D, elegir herramientas de proceso, aprovechar misiones secundarias y enlazar cuatro etapas biológicas conectadas.',
      },
    },
    problem: {
      simple: {
        en: 'Before exploring the big missions across the cell, let’s warm up with four quick, friendly steps: spark energy, build a piece, fold it, and deliver it!',
        es: 'Antes de entrar en las grandes misiones de la célula, calentemos con cuatro pasos rápidos: conseguir energía, armar una pieza, darle forma y entregarla.',
      },
      process: {
        en: 'Before launching full organelle pathways, run a compact 4-stage practice loop linking energy activation, protein assembly, assisted folding, and vesicular delivery.',
        es: 'Antes de recorrer las rutas completas, practica un circuito breve de cuatro etapas: activación energética, ensamblaje proteico, plegado asistido y entrega vesicular.',
      },
    },
    whyItMatters: {
      simple: {
        en: 'At the end of these four steps, you will watch all four parts click together in a 3D animated chain—showing how every cell job works as a team!',
        es: 'Al terminar estos cuatro pasos verás cómo todas las piezas se acoplan en una cadena animada en 3D que muestra cómo cada parte de la célula trabaja en equipo.',
      },
      process: {
        en: 'Completing this practice pathway unlocks your first 3D schematic cascade, showing how energy, synthesis, folding, and transport connect causally.',
        es: 'Al terminar verás tu primera cascada esquemática 3D, donde se aprecia cómo se conectan causalmente la energía, la síntesis, el plegado y el transporte.',
      },
    },
    ifItFails: {
      simple: {
        en: 'No pressure at all—you can take your time, try out the side quests for fun speed and tool boosts, and replay anytime!',
        es: 'Sin prisa ni presión: puedes tomarte tu tiempo, probar las misiones secundarias con mejoras divertidas y repetir esta práctica cuando quieras.',
      },
      process: {
        en: 'Take your time—experiment with tools, try side-quest power-ups, and replay this training pathway anytime from the main screen.',
        es: 'Tómate tu tiempo: prueba cada herramienta, aprovecha las mejoras secundarias y repite esta práctica cuando lo desees.',
      },
    },
  },
};

export const CATALOG_MODE_COPY: Record<string, CatalogModeCopy> = {
  'from-gene-to-signal': {
    concepts: {
      simple: {
        en: '13-step full adventure: Open DNA → Copy & Trim → Build & Fold Antenna → Pack & Ship → Catch Outside Message → Report Back',
        es: 'Recorrido completo de 13 pasos: abrir ADN → copiar y editar → armar y doblar antena → empacar y entregar → captar aviso → responder',
      },
      process: {
        en: '13-stage workflow: Gene Opening → Transcription → Editing → Export → Synthesis → Folding → Sorting → Secretion → Signal Relay',
        es: 'Flujo completo de 13 etapas: apertura genética → transcripción → edición → exportación → síntesis → plegado → empaque → secreción → señalización',
      },
    },
    summary: {
      simple: {
        en: 'The cell cannot hear an outside message because its surface antenna is missing. Follow the whole journey from opening the DNA recipe to answering the outside world.',
        es: 'La célula no puede oír un aviso externo porque le falta su antena de superficie. Recorre todo el camino, desde abrir la receta del ADN hasta enviar la respuesta.',
      },
      process: {
        en: 'Connect the entire gene-to-signal pathway: open a silent receptor gene, build and deliver the new surface sensor, and relay an outside cue back to control-center genes.',
        es: 'Conecta toda la ruta del gen a la señal: abre un gen silencioso, fabrica y entrega el nuevo receptor de superficie y transmite un aviso externo de vuelta al control genético.',
      },
    },
  },
  'the-silent-gene': {
    concepts: {
      simple: {
        en: 'Unlocking closed DNA pages and starting to copy a recipe',
        es: 'Abrir páginas guardadas del ADN y empezar a copiar una receta',
      },
      process: {
        en: 'Gene accessibility, activation looping, and transcription launch',
        es: 'Apertura genética, bucle activador e inicio de la transcripción',
      },
    },
    summary: {
      simple: {
        en: 'Take off the locks, loosen tight DNA spools, bring over the booster switch, and help the copier start reading a hidden recipe.',
        es: 'Quita los candados, afloja los carretes de ADN, acerca el interruptor de refuerzo y pon en marcha la copia de una receta oculta.',
      },
      process: {
        en: 'Clear silencing marks, open compacted DNA, form a long-range activation loop, and launch transcription of a repressed metabolic gene.',
        es: 'Retira las marcas de silenciamiento, abre el ADN compactado, forma el bucle activador y pon en marcha la transcripción de un gen metabólico.',
      },
    },
  },
  'the-unfinished-message': {
    concepts: {
      simple: {
        en: 'Protecting, trimming, and mailing recipe notes out of the Control Center',
        es: 'Proteger, recortar y enviar notas de recetas fuera del centro de control',
      },
      process: {
        en: 'Message protection, editing (splicing), and selective nuclear export',
        es: 'Protección, corte y empalme del mensaje y exportación nuclear selectiva',
      },
    },
    summary: {
      simple: {
        en: 'Put safety shields on both ends of a fresh copy, cut out extra filler pieces, stamp its exit pass, and escort it out the doorway.',
        es: 'Protege ambos extremos de una copia nueva, recorta los tramos sobrantes, sella su pase de salida y acompáñala al cruzar la puerta.',
      },
      process: {
        en: 'Stabilize both transcript ends, splice out non-coding stretches accurately, and license the mature message for export through the nuclear gate.',
        es: 'Estabiliza ambos extremos del mensaje, recorta con precisión los tramos sin código y autoriza su exportación por la compuerta nuclear.',
      },
    },
  },
  'build-the-machine': {
    concepts: {
      simple: {
        en: 'Reading a recipe note and snapping building blocks into a new tool',
        es: 'Leer una receta y unir piezas para fabricar una herramienta nueva',
      },
      process: {
        en: 'Protein synthesis (translation), frame alignment, and enzyme folding',
        es: 'Síntesis proteica (traducción), marco de lectura y plegado enzimático',
      },
    },
    summary: {
      simple: {
        en: 'Load building blocks onto carriers, find the exact START word, snap the builder together, link a new chain, and fold it into shape.',
        es: 'Carga bloques en sus transportadores, busca la palabra de INICIO, arma el constructor, une la cadena nueva y dóblala en su forma útil.',
      },
      process: {
        en: 'Coordinate carrier charging, start-site scanning, stepwise chain elongation, and assisted folding to build a functional enzyme under tight supplies.',
        es: 'Coordina la carga de suministros, el rastreo de inicio, la elongación paso a paso y el plegado asistido para producir una enzima funcional.',
      },
    },
  },
  'the-protein-that-got-lost': {
    concepts: {
      simple: {
        en: 'Address stickers and mail routes inside the cell',
        es: 'Etiquetas de dirección y rutas de correo dentro de la célula',
      },
      process: {
        en: 'Protein sorting, organelle import, and retrograde retrieval',
        es: 'Direccionamiento proteico, importación a orgánulos y retorno',
      },
    },
    summary: {
      simple: {
        en: 'Fix smudged address stickers so lost proteins reach the Control Center, enter the Powerhouse, and return stray helpers to the workshop.',
        es: 'Corrige etiquetas dañadas para llevar proteínas al centro de control, guiarlas a la central de energía y devolver al taller a las ayudantes escapadas.',
      },
      process: {
        en: 'Clear misrouting defects and coordinate gated nuclear entry, double-membrane energy-plant import, and backward retrieval to the protein workshop.',
        es: 'Corrige señales desviadas y coordina la importación nuclear, la entrada por doble membrana al generador energético y la recuperación hacia el taller.',
      },
    },
  },
  'folding-under-pressure': {
    concepts: {
      simple: {
        en: 'Untangling crowded protein knots and calming a stressed workshop',
        es: 'Desenredar grumos de proteínas y calmar un taller saturado',
      },
      process: {
        en: 'Assisted folding, folding-stress response, and quality clearance',
        es: 'Plegado asistido, respuesta al estrés de plegado y control de calidad',
      },
    },
    summary: {
      simple: {
        en: 'Heat has tangled brand-new proteins! Sound the workshop alarm, call extra helpers, pause arrivals, rescue salvageable knots, and clear the jam.',
        es: '¡El calor enredó las proteínas nuevas! Activa la alarma del taller, pide más asistentes, pausa las llegadas, rescata los grumos salvables y despeja el atasco.',
      },
      process: {
        en: 'Balance the folding-stress response during heat shock by expanding folding capacity, slowing synthesis influx, refolding viable proteins, and clearing damaged clumps.',
        es: 'Equilibra la respuesta al estrés de plegado durante un golpe de calor ampliando capacidad, frenando llegadas, replegando piezas salvables y retirando desechos.',
      },
    },
  },
  'package-outside-world': {
    concepts: {
      simple: {
        en: 'Packing bubbles, adding sugar labels, walking highways, and shipping outside',
        es: 'Empacar burbujas, poner etiquetas de azúcar, recorrer autopistas y enviar afuera',
      },
      process: {
        en: 'Vesicular transport, layered sorting, track hauling, and regulated secretion',
        es: 'Transporte vesicular, clasificación por capas, traslado por rieles y secreción',
      },
    },
    summary: {
      simple: {
        en: 'Pack freshly folded messages into bubbles, send stray workshop helpers home, add sugar tags, walk them to the outer wall, and release them outside.',
        es: 'Empaca mensajes recién hechos en burbujas, devuelve a las ayudantes del taller, pon etiquetas de azúcar, llévalos por los rieles y libéralos al exterior.',
      },
      process: {
        en: 'Coordinate forward vesicular budding, return recycling, surface maturation, motor transport along internal tracks, docking, and regulated exocytosis.',
        es: 'Coordina el empaquetado de salida, el retorno equilibrado, la maduración de etiquetas, el transporte motorizado, el acoplamiento y la exocitosis regulada.',
      },
    },
  },
  'the-message-from-outside': {
    concepts: {
      simple: {
        en: 'Surface antennas, indoor message waves, and blending two alerts together',
        es: 'Antenas externas, olas de aviso internas y combinación de señales',
      },
      process: {
        en: 'Signal reception, amplification, pathway crosstalk, and nuclear delivery',
        es: 'Recepción, amplificación, integración entre rutas y entrega nuclear',
      },
    },
    summary: {
      simple: {
        en: 'Catch two different outside signals at once, turn faint knocks into bright indoor waves, blend them cleanly, and carry the final order to the DNA.',
        es: 'Capta dos señales externas al mismo tiempo, amplifica los avisos en olas internas, combínalos sin conflictos y lleva la orden final al ADN.',
      },
      process: {
        en: 'Coordinate fast second-messenger amplification alongside parallel growth-receptor signaling, integrating both cascades before updating control-center genes.',
        es: 'Coordina la amplificación rápida por mensajeros internos junto con la cascada paralela de crecimiento e integra ambas rutas antes de activar genes.',
      },
    },
  },
  'the-disappearing-receptor': {
    concepts: {
      simple: {
        en: 'Pulling tired antennas inside, washing them clean, and sending them back out',
        es: 'Retirar antenas cansadas, limpiarlas y devolverlas renovadas a la superficie',
      },
      process: {
        en: 'Receptor desensitization, coated uptake (endocytosis), sorting, and recycling',
        es: 'Desensibilización, endocitosis cubierta, clasificación y reciclaje de receptores',
      },
    },
    summary: {
      simple: {
        en: 'Quiet a buzzing overworked antenna, scoop it inside in a woven basket, wash off old messages in the mailroom, and return it sharp and ready.',
        es: 'Calma una antena saturada, recógela en una canasta, limpia sus señales viejas en la estación postal y devuélvela renovada a la superficie.',
      },
      process: {
        en: 'Halt overstimulation, guide coated vesicle uptake and scission into the early sorting station, reset the receptor, and recycle it back to the boundary.',
        es: 'Detén la saturación, guía la captura cubierta y el corte hacia la estación temprana, reinicia el receptor y recíclalo de vuelta a la frontera.',
      },
    },
  },
  'take-out-the-garbage': {
    concepts: {
      simple: {
        en: '7-step cleanup: Sort Broken Parts → Stick Recycle Tags → Shred → Wrap Old Powerhouse → Acid Bath → Reuse',
        es: 'Limpieza en 7 pasos: separar rotos → etiquetar → triturar → envolver central dañada → baño ácido → reutilizar',
      },
      process: {
        en: '7-stage recycling: Quality Triage → Disposal Tagging → Protein Breakdown → Organelle Flagging → Autophagy → Acidification → Recovery',
        es: 'Reciclaje en 7 etapas: selección → etiquetado → desmontaje proteico → marcado → autofagia → acidificación → recuperación',
      },
    },
    summary: {
      simple: {
        en: 'Clear workshop clutter by tagging ruined proteins for the shredder and wrapping a sparking old powerhouse for the acid recycling bath.',
        es: 'Despeja el taller marcando proteínas rotas para la trituradora y envolviendo una central energética averiada para reciclarla en el baño ácido.',
      },
      process: {
        en: 'Relieve severe cellular clutter through targeted protein breakdown and selective organelle autophagy, turning toxic waste back into fresh raw materials.',
        es: 'Alivia la sobrecarga celular combinando degradación proteica selectiva y autofagia de orgánulos para recuperar materiales limpios.',
      },
    },
  },
  'energy-crisis': {
    concepts: {
      simple: {
        en: '7-step power rescue: Bring Fuel → Charge Sparks → Build Pressure → Use Oxygen → Spin Turbine → Ship Energy',
        es: 'Rescate energético en 7 pasos: meter combustible → cargar chispas → subir presión → usar oxígeno → girar turbina → repartir',
      },
      process: {
        en: '7-stage cellular respiration: Fuel Import → Central Cycle → Energy Relay Chain → Oxygen Capture → Rotary Synthesis → Energy Export',
        es: 'Respiración celular en 7 etapas: entrada de combustible → ciclo central → cadena energética → uso de oxígeno → turbina → exportación',
      },
    },
    summary: {
      simple: {
        en: 'The cell’s fuel is almost gone! Step inside the Powerhouse to bring in fuel, build pressure using oxygen, spin the turbine, and ship out fresh energy.',
        es: '¡Casi no queda combustible! Entra a la central de energía para meter combustible, acumular presión con oxígeno, girar la turbina y repartir energía fresca.',
      },
      process: {
        en: 'Cellular energy has collapsed! Restart fuel import, drive the central cycle and respiratory chain onto oxygen, spin the rotary turbine, and export recharged fuel.',
        es: '¡La energía celular se desplomó! Reactiva la entrada de combustible, el ciclo central y la cadena respiratoria con oxígeno para girar la turbina y exportar energía.',
      },
    },
  },
  'the-broken-membrane': {
    concepts: {
      simple: {
        en: 'Spotting tears with calcium alarms, patching holes, and bracing the outer skin',
        es: 'Detectar roturas con calcio, parchear huecos y reforzar la envoltura exterior',
      },
      process: {
        en: 'Emergency membrane repair, lipid replenishment, patch fusion, and support rebuild',
        es: 'Reparación urgente de frontera, síntesis lipídica, fusión de parches y soporte',
      },
    },
    summary: {
      simple: {
        en: 'A rip opened the cell’s outer skin! Catch the calcium alarm, make fresh patches, seal the hole with bubbles, trim the rough edge, and brace the wall.',
        es: '¡Se rasgó la envoltura de la célula! Detecta la alarma de calcio, fabrica parches nuevos, sella el hueco con burbujas, recorta el borde y refuerza la pared.',
      },
      process: {
        en: 'Detect emergency calcium influx at a boundary tear, synthesize replacement lipids, fuse repair vesicles across the breach, shed the scarred rim, and rebuild internal support.',
        es: 'Detecta la entrada urgente de calcio en una rotura, repone lípidos, fusiona vesículas de parcheo, recorta el borde lesionado y reconstruye el soporte interno.',
      },
    },
  },
  'should-we-divide': {
    concepts: {
      simple: {
        en: 'Checking for broken DNA, pausing division to mend it, and approving a safe split',
        es: 'Revisar si el ADN está roto, pausar para repararlo y aprobar una división segura',
      },
      process: {
        en: 'Cell-cycle checkpoint, damage arrest, double-strand DNA repair, and safe division',
        es: 'Punto de control del ciclo celular, pausa, reparación del ADN y división segura',
      },
    },
    summary: {
      simple: {
        en: 'One DNA strand snapped right before cell division! Pause the split, mend the broken DNA cleanly, lift the brake, and approve safe cell division.',
        es: '¡Se rompió una hebra de ADN justo antes de dividirse! Pausa la división, repara el ADN con precisión, suelta el freno y aprueba una división segura.',
      },
      process: {
        en: 'Navigate the DNA-damage checkpoint: detect the chromosome break, trigger cycle arrest, seal the double-strand break, reset the guardian brake, and clear safe mitosis.',
        es: 'Supera el punto de control genético: detecta la rotura, activa la pausa del ciclo, sella el cromosoma, reinicia el freno y autoriza una división segura.',
      },
    },
  },
};

function mergeTierText(base: LocalizedText, tiers?: BilingualTierText): LocalizedText {
  if (!tiers) return base;
  return {
    ...base,
    simple: tiers.simple,
    process: tiers.process,
  };
}

export function applyMissionModeCopy(
  missionId: string,
  fields: {
    shortTitle: LocalizedText;
    subtitle: LocalizedText;
    completionSummary: LocalizedText;
    stages: MissionStageDef[];
  }
): {
  shortTitle: LocalizedText;
  subtitle: LocalizedText;
  completionSummary: LocalizedText;
  stages: MissionStageDef[];
} {
  const copy = MISSION_MODE_COPY[missionId];
  const shortTitleTiers = SHORT_TITLE_MODE_COPY[missionId];
  if (!copy) {
    return {
      ...fields,
      shortTitle: mergeTierText(fields.shortTitle, shortTitleTiers),
    };
  }
  return {
    shortTitle: mergeTierText(fields.shortTitle, shortTitleTiers),
    subtitle: mergeTierText(fields.subtitle, copy.subtitle),
    completionSummary: mergeTierText(fields.completionSummary, copy.completionSummary),
    stages: fields.stages.map((stage, idx) => {
      const stageCopy = copy.stages[idx];
      if (!stageCopy) return stage;
      return {
        ...stage,
        title: mergeTierText(stage.title, stageCopy.title),
        objective: mergeTierText(stage.objective, stageCopy.objective),
        compartment: mergeTierText(stage.compartment, stageCopy.compartment),
        hint: mergeTierText(stage.hint, stageCopy.hint),
        biologyNote: mergeTierText(stage.biologyNote, stageCopy.biologyNote),
      };
    }),
  };
}

export function applyWelcomeModeCopy(welcome: MissionWelcomeBriefing): MissionWelcomeBriefing {
  const copy = WELCOME_MODE_COPY[welcome.missionId];
  if (!copy) return welcome;
  return {
    ...welcome,
    proteinName: mergeTierText(welcome.proteinName, copy.proteinName),
    proteinRole: mergeTierText(welcome.proteinRole, copy.proteinRole),
    greeting: mergeTierText(welcome.greeting, copy.greeting),
    problem: mergeTierText(welcome.problem, copy.problem),
    whyItMatters: mergeTierText(welcome.whyItMatters, copy.whyItMatters),
    ifItFails: mergeTierText(welcome.ifItFails, copy.ifItFails),
  };
}

export function applyCatalogModeCopy(item: MissionCatalogItem): MissionCatalogItem {
  const copy = CATALOG_MODE_COPY[item.id];
  if (!copy) return item;
  return {
    ...item,
    concepts: mergeTierText(item.concepts, copy.concepts),
    summary: mergeTierText(item.summary, copy.summary),
  };
}
