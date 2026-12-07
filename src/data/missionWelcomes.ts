import type { LocalizedText } from '../types/game';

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

export const MISSION_WELCOMES: MissionWelcomeBriefing[] = [
  {
    missionId: 'from-gene-to-signal',
    proteinName: { en: 'RNA Polymerase II', es: 'ARN Polimerasa II' },
    proteinRole: { en: 'DNA Blueprint Reader', es: 'Lectora de Planos del ADN' },
    greeting: {
      en: 'Welcome! I am RNA Polymerase II—my job is to read recipes stored in the cell’s DNA and copy them into working instructions.',
      es: '¡Bienvenido! Soy la ARN Polimerasa II: mi trabajo es leer recetas guardadas en el ADN celular y copiarlas en instrucciones activas.',
    },
    problem: {
      en: 'Right now, an important message is arriving outside the cell, but the cell is completely blind to it because the gene for its surface sensor is locked away and switched off.',
      es: 'Ahora mismo llega un mensaje importante desde fuera de la célula, pero la célula no puede sentirlo porque el gen de su sensor de superficie está guardado y apagado.',
    },
    whyItMatters: {
      en: 'We are going to unpack that recipe, build the new sensor protein, fold and finish it, install it on the outer wall, and carry the outside signal all the way back to the nucleus.',
      es: 'Vamos a desempacar esa receta, fabricar la nueva proteína sensora, plegarla y terminarla, instalarla en la membrana externa y llevar la señal hasta el núcleo.',
    },
    ifItFails: {
      en: 'If this doesn’t happen, the cell stays deaf to its neighbors—it cannot respond to growth cues, repair tissue, or coordinate with the rest of the body.',
      es: 'Si esto no ocurre, la célula queda sorda ante sus vecinas: no puede responder a señales de crecimiento, reparar tejidos ni coordinarse con el resto del cuerpo.',
    },
    accentColor: '#38bdf8',
    portraitKind: 'polymerase',
    symbol: 'Pol II',
  },
  {
    missionId: 'the-silent-gene',
    proteinName: { en: 'HAT (Histone Acetyltransferase)', es: 'HAT (Acetiltransferasa de Histonas)' },
    proteinRole: { en: 'DNA Library Unpacker', es: 'Desempacadora de la Biblioteca del ADN' },
    greeting: {
      en: 'Hello! I am HAT, one of the cell’s DNA unpackers. I loosen tightly wound DNA spools so hidden genes can be read.',
      es: '¡Hola! Soy HAT, una de las desempacadoras del ADN. Aflojo los carretes apretados del ADN para que los genes ocultos puedan leerse.',
    },
    problem: {
      en: 'A vital metabolic gene is wrapped up so tightly in storage that the cell’s reading machinery cannot even reach it to start making copies.',
      es: 'Un gen metabólico esencial está enrollado con tanta fuerza que la maquinaria lectora de la célula ni siquiera puede alcanzarlo para copiarlo.',
    },
    whyItMatters: {
      en: 'By clearing off the "do not open" locks and loosening the DNA spools, we let the cell turn on the exact genes it needs at the right moment.',
      es: 'Al quitar los candados de "no abrir" y relajar los carretes de ADN, permitimos que la célula encienda justo los genes que necesita en el momento adecuado.',
    },
    ifItFails: {
      en: 'If the gene stays locked shut, the cell cannot adapt to changing nutrients or stress—essential enzymes never get made and metabolism stalls.',
      es: 'Si el gen permanece cerrado, la célula no puede adaptarse a cambios de nutrientes ni al estrés: nunca fabrica las enzimas necesarias y su metabolismo se detiene.',
    },
    accentColor: '#a78bfa',
    portraitKind: 'remodeler',
    symbol: 'HAT',
  },
  {
    missionId: 'the-unfinished-message',
    proteinName: { en: 'NXF1 Export Protein', es: 'Proteína de Exportación NXF1' },
    proteinRole: { en: 'Nuclear Mail Gatekeeper', es: 'Guardiana del Correo Nuclear' },
    greeting: {
      en: 'Glad you are here! I am NXF1, the gatekeeper who escorts finished genetic messages safely out of the nucleus.',
      es: '¡Qué bueno verte! Soy NXF1, la guardiana que escolta los mensajes genéticos terminados hacia fuera del núcleo con seguridad.',
    },
    problem: {
      en: 'A fresh RNA message was just copied from DNA, but it is still raw, fragile, and cluttered with extra non-coding filler pieces—so the nuclear gates will not let it leave.',
      es: 'Se acaba de copiar un mensaje de ARN desde el ADN, pero aún es frágil y está lleno de fragmentos de relleno sobrantes, así que las puertas nucleares no lo dejan salir.',
    },
    whyItMatters: {
      en: 'We need to protect both ends of the message, trim out the filler pieces, stitch the real instructions together, and escort the finished message out to the protein builders.',
      es: 'Debemos proteger ambos extremos del mensaje, recortar los fragmentos de relleno, unir las instrucciones reales y escoltar el mensaje listo hasta los constructores de proteínas.',
    },
    ifItFails: {
      en: 'If an unfinished message escapes or falls apart, the cell either builds broken, useless proteins or gets no protein at all.',
      es: 'Si un mensaje incompleto escapa o se degrada, la célula fabrica proteínas defectuosas e inservibles o se queda sin ninguna proteína.',
    },
    accentColor: '#60a5fa',
    portraitKind: 'export_gate',
    symbol: 'NXF1',
  },
  {
    missionId: 'build-the-machine',
    proteinName: { en: 'Aminoacyl-tRNA Synthetase', es: 'Aminoacil-ARNt Sintetasa' },
    proteinRole: { en: 'Building-Block Matchmaker', es: 'Emparejadora de Piezas Proteicas' },
    greeting: {
      en: 'Welcome to the workshop! I am a tRNA Synthetase—I make sure every single amino-acid building block is matched to the right carrier before assembly starts.',
      es: '¡Bienvenido al taller! Soy una ARNt Sintetasa: me aseguro de que cada aminoácido se acople al portador exacto antes de comenzar el ensamblaje.',
    },
    problem: {
      en: 'Raw building blocks are running low, and the cell needs a new working enzyme built from its RNA blueprint without a single slip in the code.',
      es: 'Los bloques de construcción escasean y la célula necesita fabricar una nueva enzima a partir de su plano de ARN sin cometer un solo error en el código.',
    },
    whyItMatters: {
      en: 'You will charge the carriers, lock the assembly machine onto the true starting point, stitch amino acids into a chain, and fold the finished enzyme into shape.',
      es: 'Cargarás los portadores, fijarás la máquina ensambladora en el punto de inicio exacto, unirás los aminoácidos en cadena y plegarás la enzima terminada.',
    },
    ifItFails: {
      en: 'If translation stalls or slips off-frame, the cell produces garbled chains instead of enzymes—causing essential chemical reactions to grind to a halt.',
      es: 'Si la traducción se frena o pierde el ritmo de lectura, la célula produce cadenas sin sentido en lugar de enzimas y sus reacciones vitales se detienen.',
    },
    accentColor: '#2dd4bf',
    portraitKind: 'synthetase',
    symbol: 'aaRS',
  },
  {
    missionId: 'the-protein-that-got-lost',
    proteinName: { en: 'Importin', es: 'Importina' },
    proteinRole: { en: 'Cellular Mail Carrier', es: 'Cartera de Envíos Celulares' },
    greeting: {
      en: 'Hi there! I am Importin—I read the tiny address tags attached to newly made proteins and guide them into the right rooms of the cell.',
      es: '¡Hola! Soy Importina: leo las pequeñas etiquetas de dirección en las proteínas nuevas y las guío hacia la habitación correcta de la célula.',
    },
    problem: {
      en: 'Several newly built proteins have damaged address tags and have drifted into the wrong compartments, while an important helper protein escaped from its workshop.',
      es: 'Varias proteínas nuevas tienen etiquetas de dirección dañadas y han terminado en compartimentos equivocados, mientras una ayudante escapó de su taller.',
    },
    whyItMatters: {
      en: 'Every organelle needs its own specialized workers. We will repair the address labels and deliver each protein back to the exact station where it belongs.',
      es: 'Cada orgánulo necesita sus propios trabajadores especializados. Repararemos las etiquetas y llevaremos cada proteína a la estación exacta donde corresponde.',
    },
    ifItFails: {
      en: 'If proteins end up in the wrong places, key stations run short of workers while lost proteins clog up compartments and cause cellular diseases.',
      es: 'Si las proteínas acaban en lugares equivocados, estaciones vitales se quedan sin personal mientras las proteínas perdidas atascan compartimentos y causan enfermedades.',
    },
    accentColor: '#fb923c',
    portraitKind: 'importin',
    symbol: 'Imp',
  },
  {
    missionId: 'folding-under-pressure',
    proteinName: { en: 'BiP Chaperone', es: 'Chaperona BiP' },
    proteinRole: { en: 'Protein-Folding Helper', es: 'Asistente de Plegamiento Proteico' },
    greeting: {
      en: 'Whew, thank goodness you are here! I am BiP, a folding helper inside the cell’s protein workshop—I keep new proteins from tangling into sticky knots.',
      es: '¡Uff, menos mal que llegaste! Soy BiP, una chaperona del taller de proteínas: evito que las proteínas nuevas se enreden formando nudos pegajosos.',
    },
    problem: {
      en: 'A sudden burst of heat stress has warped freshly made proteins faster than we can fold them, flooding the workshop with tangled, sticky clumps.',
      es: 'Un golpe repentino de estrés térmico ha deformado las proteínas recién hechas más rápido de lo que podemos plegarlas, llenando el taller de grumos enredados.',
    },
    whyItMatters: {
      en: 'We will trigger the emergency backup plan: temporarily slow down new arrivals, make more folding helpers, untangle salvageable proteins, and clear out the ruined ones.',
      es: 'Activaremos el plan de emergencia: frenar temporalmente las llegadas nuevas, fabricar más ayudantes, desenredar las proteínas rescatables y retirar las dañadas.',
    },
    ifItFails: {
      en: 'If tangled clumps keep piling up, the workshop jams completely and the overwhelmed cell triggers programmed self-destruction.',
      es: 'Si los grumos enredados siguen acumulándose, el taller se bloquea por completo y la célula abrumada activa su propia autodestrucción.',
    },
    accentColor: '#f59e0b',
    portraitKind: 'chaperone',
    symbol: 'BiP',
  },
  {
    missionId: 'package-outside-world',
    proteinName: { en: 'Kinesin-1', es: 'Quinesina-1' },
    proteinRole: { en: 'Cargo Delivery Motor', es: 'Motor de Entregas Celulares' },
    greeting: {
      en: 'Ready to move? I am Kinesin-1! I literally walk step-by-step along internal tracks, hauling bubble-wrapped cargo toward the cell’s outer edge.',
      es: '¿Listo para moverte? ¡Soy Quinesina-1! Camino paso a paso sobre rieles internos cargando paquetes envueltos en membrana hacia el borde de la célula.',
    },
    problem: {
      en: 'Freshly made chemical signals need to be shipped out of the cell right now, but the packaging, sorting, and delivery chain from the workshops to the outer wall is stalled.',
      es: 'Señales químicas recién fabricadas deben enviarse fuera de la célula ahora mismo, pero la cadena de empaquetado, clasificación y entrega está detenida.',
    },
    whyItMatters: {
      en: 'We will pack the cargo into transport bubbles, return stray workshop enzymes, add finishing sugar tags, haul the parcel along tracks, and release it outside the cell.',
      es: 'Empaquetaremos la carga en burbujas de transporte, devolveremos enzimas extraviadas, añadiremos etiquetas de acabado, llevaremos el paquete por rieles y lo liberaremos al exterior.',
    },
    ifItFails: {
      en: 'If cells cannot ship hormones, enzymes, or chemical signals outward, tissues lose communication and vital body processes—like blood-sugar control or nerve signaling—fail.',
      es: 'Si las células no pueden exportar hormonas, enzimas o señales químicas, los tejidos pierden comunicación y fallan funciones vitales como el control hormonal o nervioso.',
    },
    accentColor: '#34d399',
    portraitKind: 'kinesin',
    symbol: 'Kin',
  },
  {
    missionId: 'the-message-from-outside',
    proteinName: { en: 'G-Protein (Gαs)', es: 'Proteína G (Gαs)' },
    proteinRole: { en: 'Signal Relay Runner', es: 'Corredora de Relevos de Señal' },
    greeting: {
      en: 'Welcome to the outer wall! I am G-Protein, a relay runner who picks up messages arriving at the cell’s skin and races them inward.',
      es: '¡Bienvenido a la frontera celular! Soy una Proteína G, corredora de relevos que recoge mensajes en la piel de la célula y los lleva hacia el interior.',
    },
    problem: {
      en: 'Two different outside signals—a fast hormone cue and a growth signal—just knocked on the cell at the same time, and they need to be amplified and balanced together.',
      es: 'Dos señales externas distintas —una hormona rápida y una señal de crecimiento— acaban de llamar a la puerta a la vez y necesitan amplificarse y coordinarse juntas.',
    },
    whyItMatters: {
      en: 'By amplifying the faint outside cue into clear internal messenger waves and blending both pathways, we send one accurate instruction into the nucleus.',
      es: 'Al amplificar el aviso externo en ondas internas claras y combinar ambas rutas, enviamos una sola instrucción precisa hasta el núcleo.',
    },
    ifItFails: {
      en: 'If outside signals are dropped or misbalanced, the cell either ignores urgent instructions or grows out of control at the wrong time.',
      es: 'Si las señales externas se pierden o desequilibran, la célula ignora avisos urgentes o crece sin control en el momento equivocado.',
    },
    accentColor: '#38bdf8',
    portraitKind: 'g_protein',
    symbol: 'Gαs',
  },
  {
    missionId: 'the-disappearing-receptor',
    proteinName: { en: 'β-Arrestin', es: 'β-Arrestina' },
    proteinRole: { en: 'Sensor Reset Specialist', es: 'Especialista en Reinicio de Sensores' },
    greeting: {
      en: 'Hey there! I am β-Arrestin. Whenever a surface sensor has been ringing nonstop, I step in to quiet it down and guide it inside for a refresh.',
      es: '¡Hola! Soy β-Arrestina. Cuando un sensor de superficie lleva demasiado tiempo sonando sin parar, intervengo para calmarlo y llevarlo adentro a renovarse.',
    },
    problem: {
      en: 'A receptor on the cell’s outer wall has been bombarded with signals and is burned out—it needs to be pulled inward, cleaned up, and recycled back to the surface.',
      es: 'Un receptor en la pared externa ha recibido demasiadas señales y está agotado: necesita entrar en una burbuja, limpiarse y volver renovado a la superficie.',
    },
    whyItMatters: {
      en: 'Pulling tired receptors inside, unsticking old signals, and sending fresh sensors back out keeps the cell’s senses sharp and balanced.',
      es: 'Retirar receptores cansados, soltar señales viejas y devolver sensores frescos a la superficie mantiene los sentidos de la célula ágiles y equilibrados.',
    },
    ifItFails: {
      en: 'If receptors never turn off or recycle, the cell goes numb to real changes outside—or gets stuck permanently over-activated.',
      es: 'Si los receptores nunca se apagan ni se reciclan, la célula se vuelve insensible a cambios reales o queda atrapada en una alarma permanente.',
    },
    accentColor: '#60a5fa',
    portraitKind: 'arrestin',
    symbol: 'βArr',
  },
  {
    missionId: 'take-out-the-garbage',
    proteinName: { en: 'Ubiquitin', es: 'Ubiquitina' },
    proteinRole: { en: 'Recycling Tag Protein', es: 'Proteína de Etiquetado de Reciclaje' },
    greeting: {
      en: 'Welcome to cleanup duty! I am Ubiquitin—a tiny tag protein that sticks onto broken, worn-out proteins to mark them for recycling.',
      es: '¡Bienvenido al equipo de limpieza! Soy Ubiquitina: una pequeña proteína etiqueta que se pega a proteínas rotas para marcarlas para reciclaje.',
    },
    problem: {
      en: 'Broken proteins are clogging the folding workshop, and an old, damaged power plant is leaking harmful sparks inside the cell.',
      es: 'Proteínas rotas están atascando el taller de plegado y una vieja central energética dañada está soltando chispas nocivas dentro de la célula.',
    },
    whyItMatters: {
      en: 'We will tag broken proteins for the shredder and wrap the leaking power plant for acid recycling—turning toxic trash back into clean raw materials.',
      es: 'Etiquetaremos las proteínas rotas para la trituradora y envolveremos la central dañada para reciclarla en ácido, convirtiendo desechos tóxicos en materia prima limpia.',
    },
    ifItFails: {
      en: 'If cellular garbage is not cleared, toxic clumps and leaking organelles poison the cell—a key driver of aging and neurodegenerative disease.',
      es: 'Si la basura celular no se limpia, los grumos tóxicos y orgánulos dañados envenenan la célula, un motor clave del envejecimiento y enfermedades neurodegenerativas.',
    },
    accentColor: '#e85d75',
    portraitKind: 'ubiquitin',
    symbol: 'Ub',
  },
  {
    missionId: 'energy-crisis',
    proteinName: { en: 'ATP Synthase', es: 'ATP Sintasa' },
    proteinRole: { en: 'Cellular Power Turbine', es: 'Turbina Energética Celular' },
    greeting: {
      en: 'Quick, step inside! I am ATP Synthase, a spinning molecular turbine that recharges the cell’s ATP batteries.',
      es: '¡Rápido, entra! Soy la ATP Sintasa, una turbina molecular giratoria que recarga las baterías de ATP de toda la célula.',
    },
    problem: {
      en: 'The cell’s power supply has nearly hit zero! Fuel intake and the proton-pumping chain inside our mitochondria have slowed to a crawl, leaving my rotor stalled.',
      es: '¡El suministro de energía de la célula está casi en cero! La entrada de combustible y la cadena que bombea protones en la mitocondria se frenaron, dejando mi rotor parado.',
    },
    whyItMatters: {
      en: 'We will bring fuel inside, restart the electron relay to build up proton pressure, spin my turbine to recharge ATP, and ship fresh energy out to the whole cell.',
      es: 'Introduciremos combustible, reiniciaremos el flujo de electrones para crear presión de protones, haremos girar mi turbina para fabricar ATP y enviaremos energía a toda la célula.',
    },
    ifItFails: {
      en: 'Without ATP energy, virtually every living machine inside the cell—building, transporting, signaling, and repairing—freezes within moments, and the cell dies.',
      es: 'Sin energía ATP, casi todas las máquinas vivas de la célula —construcción, transporte, señalización y reparación— se detienen en instantes y la célula muere.',
    },
    accentColor: '#f5b942',
    portraitKind: 'atp_turbine',
    symbol: 'F₀F₁',
  },
  {
    missionId: 'the-broken-membrane',
    proteinName: { en: 'Annexin', es: 'Anexina' },
    proteinRole: { en: 'Emergency Wound Responder', es: 'Rescatista de Heridas de Membrana' },
    greeting: {
      en: 'Emergency! I am Annexin—whenever the cell’s outer skin tears open, rushing calcium triggers me to race to the rip and hold the edges steady.',
      es: '¡Emergencia! Soy Anexina: cuando la piel externa de la célula se rasga, la entrada repentina de calcio me activa para correr a la brecha y sujetar los bordes.',
    },
    problem: {
      en: 'A mechanical tear just punctured the cell’s protective outer membrane! Outside calcium is flooding in, and vital interior contents are at risk of spilling out.',
      es: '¡Una rasgadura mecánica acaba de perforar la membrana protectora de la célula! El calcio exterior está entrando a chorros y el contenido interno corre peligro de fugarse.',
    },
    whyItMatters: {
      en: 'We must replenish membrane lipids, rush repair bubbles to fuse a patch across the hole, trim away the scarred rim, and reinforce the inner support mesh.',
      es: 'Debemos reponer lípidos de membrana, llevar vesículas de parche para sellar la abertura, recortar el borde dañado y reforzar la malla de soporte interna.',
    },
    ifItFails: {
      en: 'If a membrane tear is not sealed within seconds, calcium overload and leaking contents cause the cell to swell, rupture, and die immediately.',
      es: 'Si una rotura de membrana no se sella en segundos, la sobrecarga de calcio y la fuga de contenido hacen que la célula se rompa y muera al instante.',
    },
    accentColor: '#e8a26a',
    portraitKind: 'annexin',
    symbol: 'Anx',
  },
  {
    missionId: 'should-we-divide',
    proteinName: { en: 'p53 Protein', es: 'Proteína p53' },
    proteinRole: { en: 'Guardian of the DNA', es: 'Guardián del ADN' },
    greeting: {
      en: 'Hold everything! I am p53, the cell’s DNA guardian. My job is to stop the cell from dividing whenever its genetic blueprint is damaged.',
      es: '¡Detén todo! Soy p53, el guardián del ADN celular. Mi trabajo es impedir que la célula se divida siempre que su plano genético esté dañado.',
    },
    problem: {
      en: 'The cell is getting ready to copy itself and divide into two, but one of its chromosomes has just snapped right down the middle!',
      es: 'La célula está a punto de copiarse y dividirse en dos, pero uno de sus cromosomas acaba de partirse justo por la mitad.',
    },
    whyItMatters: {
      en: 'We will sound the alarm, hit the brakes on division, repair the broken DNA cleanly, reset the brake once the genome is whole, and only then approve safe division.',
      es: 'Activaremos la alarma, frenaremos la división, repararemos limpiamente el ADN roto, soltaremos el freno cuando el genoma esté sano y solo entonces aprobaremos la división.',
    },
    ifItFails: {
      en: 'If the cell divides with broken chromosomes, daughter cells inherit scrambled or missing DNA—leading to cell death or uncontrolled cancerous growth.',
      es: 'Si la célula se divide con cromosomas rotos, las células hijas heredan ADN incompleto o alterado, causando muerte celular o crecimiento canceroso descontrolado.',
    },
    accentColor: '#c084fc',
    portraitKind: 'p53_guardian',
    symbol: 'p53',
  },
];

export function getMissionWelcome(missionId: string): MissionWelcomeBriefing {
  return (
    MISSION_WELCOMES.find((w) => w.missionId === missionId) ?? MISSION_WELCOMES[0]
  );
}
