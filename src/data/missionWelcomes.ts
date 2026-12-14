import type { LocalizedText } from '../types/game';
import { TUTORIAL_MISSION_ID, TUTORIAL_WELCOME } from './missionTutorial';
import { OXIDATION_RUN_MISSION_ID, OXIDATION_RUN_WELCOME } from './missionOxidationRun';
import { applyWelcomeModeCopy } from './missionModeCopy';

export type ProteinPortraitKind =
  | 'polymerase'
  | 'remodeler'
  | 'export_gate'
  | 'synthetase'
  | 'importin'
  | 'chaperone'
  | 'kinesin'
  | 'g_protein'
  | 'arrestin'
  | 'ubiquitin'
  | 'atp_turbine'
  | 'annexin'
  | 'p53_guardian';

export interface MissionWelcomeBriefing {
  missionId: string;
  proteinName: LocalizedText;
  proteinRole: LocalizedText;
  greeting: LocalizedText;
  problem: LocalizedText;
  whyItMatters: LocalizedText;
  ifItFails: LocalizedText;
  accentColor: string;
  portraitKind: ProteinPortraitKind;
  symbol: string;
}

const RAW_MISSION_WELCOMES: MissionWelcomeBriefing[] = [
  {
    missionId: 'from-gene-to-signal',
    proteinName: { en: 'RNA Polymerase II', es: 'ARN polimerasa II' },
    proteinRole: { en: 'DNA Blueprint Reader', es: 'Lectora del código del ADN' },
    greeting: {
      en: 'Welcome! I am RNA Polymerase II—my job is to read recipes stored in the cell’s DNA and copy them into working instructions.',
      es: '¡Hola! Soy la ARN polimerasa II. Mi trabajo es leer las recetas guardadas en el ADN y copiarlas en instrucciones listas para usarse.',
    },
    problem: {
      en: 'Right now, an important message is arriving outside the cell, but the cell is completely blind to it because the gene for its surface sensor is locked away and switched off.',
      es: 'Ahora mismo está llegando un mensaje importante desde fuera de la célula, pero la célula no puede detectarlo porque el gen de su sensor de superficie está guardado y apagado.',
    },
    whyItMatters: {
      en: 'We are going to unpack that recipe, build the new sensor protein, fold and finish it, install it on the outer wall, and carry the outside signal all the way back to the nucleus.',
      es: 'Vamos a abrir esa receta, fabricar la nueva proteína sensora, plegarla y prepararla, instalarla en la membrana externa y llevar la señal del exterior hasta el núcleo.',
    },
    ifItFails: {
      en: 'If this doesn’t happen, the cell stays deaf to its neighbors—it cannot respond to growth cues, repair tissue, or coordinate with the rest of the body.',
      es: 'Si no lo hacemos, la célula quedará sorda a su entorno: no podrá responder a señales de crecimiento, reparar tejidos ni coordinarse con el resto del organismo.',
    },
    accentColor: '#38bdf8',
    portraitKind: 'polymerase',
    symbol: 'Pol II',
  },
  {
    missionId: 'the-silent-gene',
    proteinName: { en: 'HAT (Histone Acetyltransferase)', es: 'HAT (acetiltransferasa de histonas)' },
    proteinRole: { en: 'DNA Library Unpacker', es: 'Encargada de abrir el ADN' },
    greeting: {
      en: 'Hello! I am HAT, one of the cell’s DNA unpackers. I loosen tightly wound DNA spools so hidden genes can be read.',
      es: '¡Hola! Soy HAT, una de las encargadas de abrir el ADN. Aflojo los carretes donde el ADN está guardado a presión para que los genes ocultos puedan leerse.',
    },
    problem: {
      en: 'A vital metabolic gene is wrapped up so tightly in storage that the cell’s reading machinery cannot even reach it to start making copies.',
      es: 'Un gen metabólico esencial está tan apretado que la maquinaria lectora de la célula ni siquiera puede alcanzarlo para hacer copias.',
    },
    whyItMatters: {
      en: 'By clearing off the "do not open" locks and loosening the DNA spools, we let the cell turn on the exact genes it needs at the right moment.',
      es: 'Al retirar los bloqueos y aflojar los carretes del ADN, dejamos que la célula encienda justo los genes que necesita en el momento oportuno.',
    },
    ifItFails: {
      en: 'If the gene stays locked shut, the cell cannot adapt to changing nutrients or stress—essential enzymes never get made and metabolism stalls.',
      es: 'Si ese gen sigue bloqueado, la célula no podrá adaptarse a cambios de nutrientes ni al estrés: dejará de fabricar enzimas esenciales y su metabolismo se frenará.',
    },
    accentColor: '#a78bfa',
    portraitKind: 'remodeler',
    symbol: 'HAT',
  },
  {
    missionId: 'the-unfinished-message',
    proteinName: { en: 'NXF1 Export Protein', es: 'Proteína de exportación NXF1' },
    proteinRole: { en: 'Nuclear Mail Gatekeeper', es: 'Guardiana del correo nuclear' },
    greeting: {
      en: 'Glad you are here! I am NXF1, the gatekeeper who escorts finished genetic messages safely out of the nucleus.',
      es: '¡Qué alegría verte! Soy NXF1, la guardiana que escolta los mensajes genéticos terminados para que salgan del núcleo sin dañarse.',
    },
    problem: {
      en: 'A fresh RNA message was just copied from DNA, but it is still raw, fragile, and cluttered with extra non-coding filler pieces—so the nuclear gates will not let it leave.',
      es: 'Se acaba de copiar un mensaje de ARN del ADN, pero todavía es frágil y trae tramos sobrantes sin información, así que las puertas del núcleo no le dejan salir.',
    },
    whyItMatters: {
      en: 'We need to protect both ends of the message, trim out the filler pieces, stitch the real instructions together, and escort the finished message out to the protein builders.',
      es: 'Tenemos que proteger ambos extremos del mensaje, recortar los tramos sobrantes, empalmar las instrucciones útiles y escoltar el mensaje listo hasta la zona donde se fabrican proteínas.',
    },
    ifItFails: {
      en: 'If an unfinished message escapes or falls apart, the cell either builds broken, useless proteins or gets no protein at all.',
      es: 'Si un mensaje sin terminar se escapa o se rompe antes de tiempo, la célula fabricará proteínas defectuosas o se quedará sin ellas.',
    },
    accentColor: '#60a5fa',
    portraitKind: 'export_gate',
    symbol: 'NXF1',
  },
  {
    missionId: 'build-the-machine',
    proteinName: { en: 'Aminoacyl-tRNA Synthetase', es: 'Aminoacil-ARNt sintetasa' },
    proteinRole: { en: 'Building-Block Matchmaker', es: 'Encargada de acoplar aminoácidos' },
    greeting: {
      en: 'Welcome to the workshop! I am a tRNA Synthetase—I make sure every single amino-acid building block is matched to the right carrier before assembly starts.',
      es: '¡Bienvenido al taller! Soy una aminoacil-ARNt sintetasa: me encargo de emparejar cada aminoácido con el transportador correcto antes de iniciar el montaje.',
    },
    problem: {
      en: 'Raw building blocks are running low, and the cell needs a new working enzyme built from its RNA blueprint without a single slip in the code.',
      es: 'Quedan pocos bloques básicos y la célula necesita construir una nueva enzima a partir de su plano de ARN sin cometer un solo error de lectura.',
    },
    whyItMatters: {
      en: 'You will charge the carriers, lock the assembly machine onto the true starting point, stitch amino acids into a chain, and fold the finished enzyme into shape.',
      es: 'Cargarás los transportadores, colocarás la máquina ensambladora justo en el punto de inicio, unirás los aminoácidos en cadena y plegarás la enzima hasta darle su forma activa.',
    },
    ifItFails: {
      en: 'If translation stalls or slips off-frame, the cell produces garbled chains instead of enzymes—causing essential chemical reactions to grind to a halt.',
      es: 'Si el ensamblaje se frena o pierde el marco de lectura, la célula fabricará cadenas inservibles en lugar de enzimas y sus reacciones vitales se detendrán.',
    },
    accentColor: '#2dd4bf',
    portraitKind: 'synthetase',
    symbol: 'aaRS',
  },
  {
    missionId: 'the-protein-that-got-lost',
    proteinName: { en: 'Importin', es: 'Importina' },
    proteinRole: { en: 'Cellular Mail Carrier', es: 'Mensajera celular' },
    greeting: {
      en: 'Hi there! I am Importin—I read the tiny address tags attached to newly made proteins and guide them into the right rooms of the cell.',
      es: '¡Hola! Soy Importina: leo las pequeñas etiquetas de destino que llevan las proteínas recién fabricadas y las guío hasta el compartimento adecuado.',
    },
    problem: {
      en: 'Several newly built proteins have damaged address tags and have drifted into the wrong compartments, while an important helper protein escaped from its workshop.',
      es: 'Varias proteínas nuevas tienen sus etiquetas de destino dañadas y han acabado en zonas equivocadas, mientras otra proteína de apoyo se escapó de su taller.',
    },
    whyItMatters: {
      en: 'Every organelle needs its own specialized workers. We will repair the address labels and deliver each protein back to the exact station where it belongs.',
      es: 'Cada orgánulo necesita a su propio equipo especializado. Repararemos las etiquetas de destino y devolveremos cada proteína al lugar exacto donde debe trabajar.',
    },
    ifItFails: {
      en: 'If proteins end up in the wrong places, key stations run short of workers while lost proteins clog up compartments and cause cellular diseases.',
      es: 'Si las proteínas terminan donde no corresponden, las zonas clave se quedan sin personal mientras las proteínas extraviadas atascan otros compartimentos y provocan fallos celulares.',
    },
    accentColor: '#fb923c',
    portraitKind: 'importin',
    symbol: 'Imp',
  },
  {
    missionId: 'folding-under-pressure',
    proteinName: { en: 'BiP Chaperone', es: 'Chaperona BiP' },
    proteinRole: { en: 'Protein-Folding Helper', es: 'Asistente de plegamiento' },
    greeting: {
      en: 'Whew, thank goodness you are here! I am BiP, a folding helper inside the cell’s protein workshop—I keep new proteins from tangling into sticky knots.',
      es: '¡Menos mal que llegaste! Soy BiP, una asistente del taller de proteínas: evito que las proteínas recién hechas se enreden formando grumos pegajosos.',
    },
    problem: {
      en: 'A sudden burst of heat stress has warped freshly made proteins faster than we can fold them, flooding the workshop with tangled, sticky clumps.',
      es: 'Un pico repentino de calor ha deformado las proteínas nuevas más rápido de lo que podemos plegarlas, y el taller se está llenando de cúmulos enredados.',
    },
    whyItMatters: {
      en: 'We will trigger the emergency backup plan: temporarily slow down new arrivals, make more folding helpers, untangle salvageable proteins, and clear out the ruined ones.',
      es: 'Activaremos el protocolo de emergencia: frenaremos un momento la llegada de proteínas nuevas, fabricaremos más asistentes, desenredaremos las que aún se puedan salvar y retiraremos las dañadas.',
    },
    ifItFails: {
      en: 'If tangled clumps keep piling up, the workshop jams completely and the overwhelmed cell triggers programmed self-destruction.',
      es: 'Si los grumos siguen acumulándose, el taller se atasca por completo y la célula, desbordada, activa su propia autodestrucción.',
    },
    accentColor: '#f59e0b',
    portraitKind: 'chaperone',
    symbol: 'BiP',
  },
  {
    missionId: 'package-outside-world',
    proteinName: { en: 'Kinesin-1', es: 'Quinesina-1' },
    proteinRole: { en: 'Cargo Delivery Motor', es: 'Motor de transporte celular' },
    greeting: {
      en: 'Ready to move? I am Kinesin-1! I literally walk step-by-step along internal tracks, hauling bubble-wrapped cargo toward the cell’s outer edge.',
      es: '¿Listo para moverte? ¡Soy Quinesina-1! Camino paso a paso sobre los rieles internos de la célula llevando paquetes envueltos en membrana hacia el borde exterior.',
    },
    problem: {
      en: 'Freshly made chemical signals need to be shipped out of the cell right now, but the packaging, sorting, and delivery chain from the workshops to the outer wall is stalled.',
      es: 'Unas señales químicas recién fabricadas deben enviarse fuera de la célula cuanto antes, pero la cadena de empaquetado, clasificación y reparto está detenida.',
    },
    whyItMatters: {
      en: 'We will pack the cargo into transport bubbles, return stray workshop enzymes, add finishing sugar tags, haul the parcel along tracks, and release it outside the cell.',
      es: 'Empaquetaremos la carga en vesículas, devolveremos al taller las enzimas que se escaparon, añadiremos las marcas de acabado, llevaremos el envío por los rieles y lo liberaremos al exterior.',
    },
    ifItFails: {
      en: 'If cells cannot ship hormones, enzymes, or chemical signals outward, tissues lose communication and vital body processes—like blood-sugar control or nerve signaling—fail.',
      es: 'Si las células no pueden enviar hormonas, enzimas ni señales al exterior, los tejidos pierden la comunicación y fallan funciones vitales como el control hormonal o la señalización nerviosa.',
    },
    accentColor: '#34d399',
    portraitKind: 'kinesin',
    symbol: 'Kin',
  },
  {
    missionId: 'the-message-from-outside',
    proteinName: { en: 'G-Protein (Gαs)', es: 'Proteína G (Gαs)' },
    proteinRole: { en: 'Signal Relay Runner', es: 'Relevo de señales' },
    greeting: {
      en: 'Welcome to the outer wall! I am G-Protein, a relay runner who picks up messages arriving at the cell’s skin and races them inward.',
      es: '¡Bienvenido al borde celular! Soy una proteína G: recojo los mensajes que llegan a la membrana externa y los llevo a toda velocidad hacia el interior.',
    },
    problem: {
      en: 'Two different outside signals—a fast hormone cue and a growth signal—just knocked on the cell at the same time, and they need to be amplified and balanced together.',
      es: 'Acaban de llegar dos señales externas al mismo tiempo —una hormona rápida y una señal de crecimiento— y hay que amplificarlas y coordinarlas juntas.',
    },
    whyItMatters: {
      en: 'By amplifying the faint outside cue into clear internal messenger waves and blending both pathways, we send one accurate instruction into the nucleus.',
      es: 'Al amplificar el aviso externo en oleadas internas claras y combinar ambas rutas, llevaremos una única instrucción precisa hasta el núcleo.',
    },
    ifItFails: {
      en: 'If outside signals are dropped or misbalanced, the cell either ignores urgent instructions or grows out of control at the wrong time.',
      es: 'Si las señales del exterior se pierden o se desequilibran, la célula ignora avisos urgentes o empieza a crecer sin control cuando no debe.',
    },
    accentColor: '#38bdf8',
    portraitKind: 'g_protein',
    symbol: 'Gαs',
  },
  {
    missionId: 'the-disappearing-receptor',
    proteinName: { en: 'β-Arrestin', es: 'β-Arrestina' },
    proteinRole: { en: 'Sensor Reset Specialist', es: 'Especialista en reiniciar sensores' },
    greeting: {
      en: 'Hey there! I am β-Arrestin. Whenever a surface sensor has been ringing nonstop, I step in to quiet it down and guide it inside for a refresh.',
      es: '¡Hola! Soy β-Arrestina. Cuando un sensor de la superficie lleva demasiado tiempo sonando sin parar, intervengo para silenciarlo y llevarlo al interior a renovarse.',
    },
    problem: {
      en: 'A receptor on the cell’s outer wall has been bombarded with signals and is burned out—it needs to be pulled inward, cleaned up, and recycled back to the surface.',
      es: 'Un receptor de la membrana externa ha recibido demasiadas señales seguidas y está saturado: hay que retirarlo en una vesícula, limpiarlo y devolverlo renovado a la superficie.',
    },
    whyItMatters: {
      en: 'Pulling tired receptors inside, unsticking old signals, and sending fresh sensors back out keeps the cell’s senses sharp and balanced.',
      es: 'Retirar los receptores cansados, soltar las señales viejas y devolver sensores listos a la superficie mantiene afinada y equilibrada la sensibilidad de la célula.',
    },
    ifItFails: {
      en: 'If receptors never turn off or recycle, the cell goes numb to real changes outside—or gets stuck permanently over-activated.',
      es: 'Si los receptores nunca se apagan ni se reciclan, la célula se vuelve insensible a los cambios reales del entorno o queda atrapada en una alarma constante.',
    },
    accentColor: '#60a5fa',
    portraitKind: 'arrestin',
    symbol: 'βArr',
  },
  {
    missionId: 'take-out-the-garbage',
    proteinName: { en: 'Ubiquitin', es: 'Ubiquitina' },
    proteinRole: { en: 'Recycling Tag Protein', es: 'Etiqueta de reciclaje celular' },
    greeting: {
      en: 'Welcome to cleanup duty! I am Ubiquitin—a tiny tag protein that sticks onto broken, worn-out proteins to mark them for recycling.',
      es: '¡Bienvenido al equipo de limpieza! Soy Ubiquitina: una pequeña proteína que se adhiere a las piezas estropeadas para marcarlas y enviarlas a reciclaje.',
    },
    problem: {
      en: 'Broken proteins are clogging the folding workshop, and an old, damaged power plant is leaking harmful sparks inside the cell.',
      es: 'Las proteínas dañadas están atascando el taller de plegamiento y una vieja central energética averiada está soltando chispas dañinas dentro de la célula.',
    },
    whyItMatters: {
      en: 'We will tag broken proteins for the shredder and wrap the leaking power plant for acid recycling—turning toxic trash back into clean raw materials.',
      es: 'Etiquetaremos las proteínas rotas para triturarlas y envolveremos la central averiada para reciclarla en el compartimento ácido, convirtiendo los desechos tóxicos en materia prima limpia.',
    },
    ifItFails: {
      en: 'If cellular garbage is not cleared, toxic clumps and leaking organelles poison the cell—a key driver of aging and neurodegenerative disease.',
      es: 'Si no retiramos los desechos celulares, los grumos tóxicos y los orgánulos dañados acaban intoxicando la célula, algo clave en el envejecimiento y en enfermedades neurodegenerativas.',
    },
    accentColor: '#e85d75',
    portraitKind: 'ubiquitin',
    symbol: 'Ub',
  },
  {
    missionId: 'energy-crisis',
    proteinName: { en: 'ATP Synthase', es: 'ATP sintasa' },
    proteinRole: { en: 'Cellular Power Turbine', es: 'Turbina energética celular' },
    greeting: {
      en: 'Quick, step inside! I am ATP Synthase, a spinning molecular turbine that recharges the cell’s ATP batteries.',
      es: '¡Rápido, entra! Soy la ATP sintasa, una turbina molecular giratoria que recarga las baterías de ATP de toda la célula.',
    },
    problem: {
      en: 'The cell’s power supply has nearly hit zero! Fuel intake and the proton-pumping chain inside our mitochondria have slowed to a crawl, leaving my rotor stalled.',
      es: '¡La energía de la célula está casi agotada! La entrada de combustible y el bombeo de protones en la mitocondria se han frenado y mi rotor se ha detenido.',
    },
    whyItMatters: {
      en: 'We will bring fuel inside, restart the electron relay to build up proton pressure, spin my turbine to recharge ATP, and ship fresh energy out to the whole cell.',
      es: 'Haremos entrar combustible, reactivaremos el flujo de electrones para levantar la presión de protones, pondremos a girar mi turbina para fabricar ATP y enviaremos energía fresca a toda la célula.',
    },
    ifItFails: {
      en: 'Without ATP energy, virtually every living machine inside the cell—building, transporting, signaling, and repairing—freezes within moments, and the cell dies.',
      es: 'Sin ATP, prácticamente toda la maquinaria viva de la célula —construcción, transporte, señalización y reparación— se para en cuestión de instantes y la célula muere.',
    },
    accentColor: '#f5b942',
    portraitKind: 'atp_turbine',
    symbol: 'F₀F₁',
  },
  {
    missionId: 'the-broken-membrane',
    proteinName: { en: 'Annexin', es: 'Anexina' },
    proteinRole: { en: 'Emergency Wound Responder', es: 'Especialista en reparar la membrana' },
    greeting: {
      en: 'Emergency! I am Annexin—whenever the cell’s outer skin tears open, rushing calcium triggers me to race to the rip and hold the edges steady.',
      es: '¡Emergencia! Soy Anexina: cada vez que se rasga la membrana externa de la célula, el calcio que entra de golpe me activa para acudir a la brecha y sujetar los bordes.',
    },
    problem: {
      en: 'A mechanical tear just punctured the cell’s protective outer membrane! Outside calcium is flooding in, and vital interior contents are at risk of spilling out.',
      es: 'Un desgarro mecánico acaba de perforar la membrana protectora de la célula. El calcio exterior entra a borbotones y el contenido interno corre peligro de escaparse.',
    },
    whyItMatters: {
      en: 'We must replenish membrane lipids, rush repair bubbles to fuse a patch across the hole, trim away the scarred rim, and reinforce the inner support mesh.',
      es: 'Tenemos que reponer lípidos de membrana, acercar vesículas de reparación para sellar la abertura, recortar el borde dañado y reforzar la malla de soporte interna.',
    },
    ifItFails: {
      en: 'If a membrane tear is not sealed within seconds, calcium overload and leaking contents cause the cell to swell, rupture, and die immediately.',
      es: 'Si un desgarro de la membrana no se sella en pocos segundos, la entrada masiva de calcio y la fuga del interior hacen que la célula se hinche, reviente y muera.',
    },
    accentColor: '#e8a26a',
    portraitKind: 'annexin',
    symbol: 'Anx',
  },
  {
    missionId: 'should-we-divide',
    proteinName: { en: 'p53 Protein', es: 'Proteína p53' },
    proteinRole: { en: 'Guardian of the DNA', es: 'Guardiana del ADN' },
    greeting: {
      en: 'Hold everything! I am p53, the cell’s DNA guardian. My job is to stop the cell from dividing whenever its genetic blueprint is damaged.',
      es: '¡Alto ahí! Soy p53, la guardiana del ADN celular. Mi labor es impedir que la célula se divida siempre que su material genético esté dañado.',
    },
    problem: {
      en: 'The cell is getting ready to copy itself and divide into two, but one of its chromosomes has just snapped right down the middle!',
      es: 'La célula está a punto de copiarse y dividirse en dos, pero uno de sus cromosomas acaba de partirse justo por la mitad.',
    },
    whyItMatters: {
      en: 'We will sound the alarm, hit the brakes on division, repair the broken DNA cleanly, reset the brake once the genome is whole, and only then approve safe division.',
      es: 'Daremos la voz de alarma, frenaremos la división, repararemos con precisión el ADN roto, soltaremos el freno cuando el genoma vuelva a estar intacto y solo entonces daremos luz verde a la división.',
    },
    ifItFails: {
      en: 'If the cell divides with broken chromosomes, daughter cells inherit scrambled or missing DNA—leading to cell death or uncontrolled cancerous growth.',
      es: 'Si la célula se divide con cromosomas rotos, las células hijas heredan un ADN incompleto o alterado, lo que lleva a la muerte celular o a un crecimiento descontrolado como el del cáncer.',
    },
    accentColor: '#c084fc',
    portraitKind: 'p53_guardian',
    symbol: 'p53',
  },
];

export const MISSION_WELCOMES: MissionWelcomeBriefing[] = RAW_MISSION_WELCOMES.map(
  applyWelcomeModeCopy
);

const TIERED_TUTORIAL_WELCOME: MissionWelcomeBriefing =
  applyWelcomeModeCopy(TUTORIAL_WELCOME);

const TIERED_OXIDATION_WELCOME: MissionWelcomeBriefing =
  applyWelcomeModeCopy(OXIDATION_RUN_WELCOME);

export function getMissionWelcome(missionId: string): MissionWelcomeBriefing {
  if (missionId === TUTORIAL_MISSION_ID) {
    return TIERED_TUTORIAL_WELCOME;
  }
  if (missionId === OXIDATION_RUN_MISSION_ID) {
    return TIERED_OXIDATION_WELCOME;
  }
  return (
    MISSION_WELCOMES.find((w) => w.missionId === missionId) ?? MISSION_WELCOMES[0]
  );
}
