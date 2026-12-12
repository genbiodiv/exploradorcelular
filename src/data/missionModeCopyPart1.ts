import type { LocalizedText } from '../types/game';

export interface BilingualTierText {
  simple: { en: string; es: string };
  process: { en: string; es: string };
}

export interface StageModeCopy {
  title: BilingualTierText;
  objective: BilingualTierText;
  compartment: BilingualTierText;
  hint: BilingualTierText;
  biologyNote: BilingualTierText;
}

export interface MissionModeCopy {
  subtitle: BilingualTierText;
  completionSummary: BilingualTierText;
  stages: StageModeCopy[];
}

export const MISSION_MODE_COPY_PART_1: Record<string, MissionModeCopy> = {
  'from-gene-to-signal': {
    subtitle: {
      simple: {
        en: 'Control Center → Protein Workshop → Packing Hub → Outer Skin → Back to Control',
        es: 'Centro de control → Taller de proteínas → Centro de envíos → Envoltura exterior → Respuesta',
      },
      process: {
        en: 'Gene Opening → Copying & Editing → Workshop Folding → Sorting & Secretion → Signal Relay',
        es: 'Apertura genética → Copia y edición → Plegado → Empaque y secreción → Relevo de señal',
      },
    },
    completionSummary: {
      simple: {
        en: 'You opened a locked DNA recipe, copied and edited the instructions, built and folded a new surface antenna, packed it with delivery tags, placed it on the outer skin, caught an outside message, and carried the alert all the way back to the Control Center.',
        es: 'Abriste una receta guardada en el ADN, copiaste y editaste sus instrucciones, fabricaste y doblaste una antena nueva, la etiquetaste en el centro de envíos, la instalaste en la envoltura exterior, captaste un mensaje de fuera y llevaste el aviso hasta el centro de control.',
      },
      process: {
        en: 'You connected the full cellular workflow from start to finish: gene accessibility enabled copying and message editing, nuclear export fed workshop protein synthesis and folding, surface maturation prepared vesicular delivery, and signal transduction closed the feedback loop back in the control center.',
        es: 'Conectaste toda la ruta celular de principio a fin: la apertura del gen permitió copiar y editar el mensaje, la exportación nuclear alimentó la síntesis y el plegado en el taller, la maduración preparó el envío vesicular y la transducción cerró el circuito devolviendo la señal al centro de control.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Unlock the Recipe Book', es: '1. Abrir el manual cerrado' },
          process: { en: '1. Gene Accessibility (Opening DNA)', es: '1. Apertura genética (acceso al ADN)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] on the tightly packed DNA to loosen it so the cell can read the sensor recipe.',
            es: 'Usa Activar / cambiar [3] en el ADN cerrado para aflojarlo y que la célula pueda leer la receta del sensor.',
          },
          process: {
            en: 'Process: chromatin opening. Use Trigger Step [3] to loosen packed DNA so the next step can dock the copying machinery onto the gene.',
            es: 'Proceso: apertura de la cromatina. Usa Ejecutar paso [3] para aflojar el ADN compactado y permitir que el siguiente paso acople la maquinaria de copia.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · DNA Library', es: 'Centro de control · Archivo del ADN' },
          process: { en: 'Gene Control Center · DNA Access', es: 'Centro de control · Acceso al ADN' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to open the locked DNA page.',
            es: 'Pulsa [3] para Activar / cambiar y abrir la página guardada del ADN.',
          },
          process: {
            en: 'Use Trigger Step [3] first—copying cannot begin until the gene region is physically exposed.',
            es: 'Usa Ejecutar paso [3] primero: la copia del gen no puede iniciar mientras el ADN siga cerrado.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Cells keep unused recipes folded shut. Opening a DNA spool lets the cell read only the instructions it needs right now.',
            es: 'La célula mantiene guardadas las recetas que no usa. Aflojar ese tramo de ADN le permite leer justo lo que necesita ahora.',
          },
          process: {
            en: 'Opening condensed DNA is the gateway step of gene expression: by exposing the gene, it directly enables transcription initiation.',
            es: 'Abrir el ADN compacto es la puerta de entrada de la expresión génica: al exponer el gen, habilita directamente el inicio de la transcripción.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Copy the Sensor Recipe', es: '2. Copiar la receta del sensor' },
          process: { en: '2. Transcription (Copying the Gene)', es: '2. Transcripción (copia del gen)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to line up the recipe copier on the open DNA and make a working copy of the instructions.',
            es: 'Usa Conectar [2] para acoplar la copiadora en el ADN abierto y sacar una copia de las instrucciones.',
          },
          process: {
            en: 'Process: transcription. Use Assemble / Link [2] to assemble the copying unit on the newly opened gene so it produces a raw genetic message for editing.',
            es: 'Proceso: transcripción. Usa Ensamblar / unir [2] para acoplar la unidad copiadora al gen recién abierto y generar el mensaje inicial que luego se editará.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Copying Desk', es: 'Centro de control · Mesa de copias' },
          process: { en: 'Gene Control Center · Transcription', es: 'Centro de control · Transcripción' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to bring the copier onto the open DNA.',
            es: 'Pulsa [2] para Conectar y acoplar la copiadora sobre el ADN abierto.',
          },
          process: {
            en: 'Use Assemble / Link [2] to start transcription from the exposed gene into a fresh RNA copy.',
            es: 'Usa Ensamblar / unir [2] para iniciar la transcripción y convertir la información del gen en una copia de ARN.',
          },
        },
        biologyNote: {
          simple: {
            en: 'The master DNA book never leaves the Control Center. Instead, the cell copies one recipe at a time onto a portable ribbon.',
            es: 'El manual original del ADN nunca sale del centro de control; la célula copia una receta cada vez en una cinta portátil.',
          },
          process: {
            en: 'Transcription bridges stored DNA and protein building by creating a portable genetic message that moves next to editing.',
            es: 'La transcripción conecta el ADN almacenado con la fabricación de proteínas al crear un mensaje portátil que pasa enseguida a edición.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Edit & Trim the Copy', es: '3. Editar y limpiar la copia' },
          process: { en: '3. Message Processing (Splicing & Protection)', es: '3. Procesamiento del mensaje (edición y protección)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to cut out extra filler pieces and seal both ends of the instruction ribbon.',
            es: 'Usa Activar / cambiar [3] para recortar los tramos sobrantes y proteger ambos extremos de la cinta.',
          },
          process: {
            en: 'Process: message maturation. Use Trigger Step [3] to remove non-coding stretches and seal both ends so the message qualifies for nuclear export.',
            es: 'Proceso: maduración del mensaje. Usa Ejecutar paso [3] para quitar los tramos sin instrucciones y sellar ambos extremos, requisito clave para salir del núcleo.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Editing Table', es: 'Centro de control · Mesa de edición' },
          process: { en: 'Gene Control Center · Message Editing', es: 'Centro de control · Edición del mensaje' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to trim the copy and get it ready to leave.',
            es: 'Pulsa [3] para Activar / cambiar y dejar la copia limpia y lista para salir.',
          },
          process: {
            en: 'Trigger Step [3] completes message processing so the next step’s doorway accepts it for export.',
            es: 'Ejecutar paso [3] completa la maduración del mensaje para que la compuerta del siguiente paso apruebe su salida.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Before leaving, every fresh copy gets trimmed down to just the useful steps and sealed so it will not fray along the way.',
            es: 'Antes de salir, cada copia se recorta para dejar solo las instrucciones útiles y se sella para que no se rompa por el camino.',
          },
          process: {
            en: 'Editing and end-sealing act as a quality gate: only fully processed messages earn permission to cross out of the control center.',
            es: 'La edición y la protección de extremos actúan como control de calidad: solo los mensajes completos obtienen permiso para salir del núcleo.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Cross the Control Center Doorway', es: '4. Cruzar la puerta del centro de control' },
          process: { en: '4. Nuclear Export (Delivering the Message)', es: '4. Exportación nuclear (salida del mensaje)' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to carry the finished instruction ribbon out through the Control Center doorway.',
            es: 'Usa Mover / entregar [5] para llevar la cinta de instrucciones terminada a través de la puerta del centro de control.',
          },
          process: {
            en: 'Process: nuclear export. Use Route / Deliver [5] to pass the mature message through the boundary gate so cytosolic assembly units can read it next.',
            es: 'Proceso: exportación nuclear. Usa Transportar carga [5] para cruzar el mensaje maduro por la compuerta y entregarlo a las unidades de ensamblaje del exterior.',
          },
        },
        compartment: {
          simple: { en: 'Control Center Doorway', es: 'Puerta del centro de control' },
          process: { en: 'Control Boundary · Export Gate', es: 'Frontera nuclear · Compuerta de salida' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to send the ribbon through the doorway.',
            es: 'Pulsa [5] para Mover / entregar y sacar la cinta por la compuerta.',
          },
          process: {
            en: 'Route / Deliver [5] links nuclear editing with protein assembly outside the control center.',
            es: 'Transportar carga [5] conecta la edición en el núcleo con el ensamblaje de proteínas en el interior celular.',
          },
        },
        biologyNote: {
          simple: {
            en: 'The Control Center doorway checks every package—only finished, protected copies are allowed out into the cell.',
            es: 'La compuerta revisa cada envío: solo deja salir hacia la célula las copias completas y protegidas.',
          },
          process: {
            en: 'Regulated export separates genetic storage from protein synthesis, handing the verified message straight to the next assembly stage.',
            es: 'La exportación regulada separa el resguardo genético de la síntesis proteica y entrega el mensaje verificado directo a la siguiente etapa.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Start Building the Sensor', es: '5. Empezar a fabricar el sensor' },
          process: { en: '5. Translation Initiation (Reading the Message)', es: '5. Inicio de la traducción (lectura del mensaje)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] on the Protein Builder to read the ribbon and start snapping building blocks into a new chain.',
            es: 'Usa Conectar [2] en el constructor de proteínas para leer la cinta y empezar a unir piezas en una cadena nueva.',
          },
          process: {
            en: 'Process: protein synthesis (translation). Use Assemble / Link [2] to couple the exported message to an assembly unit and start building the emerging chain.',
            es: 'Proceso: síntesis proteica (traducción). Usa Ensamblar / unir [2] para acoplar el mensaje recién exportado a una unidad de ensamblaje y comenzar la cadena.',
          },
        },
        compartment: {
          simple: { en: 'Cell Interior · Protein Builders', es: 'Interior celular · Constructores' },
          process: { en: 'Cytosol · Protein Synthesis', es: 'Citosol · Síntesis proteica' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to snap the builder onto the instruction ribbon.',
            es: 'Pulsa [2] para Conectar y enganchar el constructor a la cinta de instrucciones.',
          },
          process: {
            en: 'Assemble / Link [2] starts translation, generating the first segment that reveals the protein’s destination tag.',
            es: 'Ensamblar / unir [2] inicia la traducción y genera el primer tramo donde aparece la etiqueta de destino.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Protein builders read the instruction ribbon three letters at a time and snap matching building blocks into a growing string.',
            es: 'Los constructores leen la cinta paso a paso y encajan cada bloque en orden para formar una cadena nueva.',
          },
          process: {
            en: 'Translation converts genetic code into a physical protein chain whose opening segment immediately guides where it must go next.',
            es: 'La traducción convierte el código del mensaje en una cadena física cuyo primer tramo indica enseguida hacia dónde debe viajar.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Read the Workshop Address Tag', es: '6. Leer la etiqueta hacia el taller' },
          process: { en: '6. Co-Translational Targeting (Routing Pause)', es: '6. Direccionamiento al taller (pausa de ruta)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to grab the new chain’s address tag and guide the builder straight to the Protein Workshop.',
            es: 'Usa Conectar [2] para atrapar la etiqueta de dirección de la cadena nueva y guiar al constructor hacia el taller de proteínas.',
          },
          process: {
            en: 'Process: protein targeting. Use Assemble / Link [2] to recognize the emerging routing tag, briefly pause synthesis, and steer the unit to the workshop channel.',
            es: 'Proceso: direccionamiento proteico. Usa Ensamblar / unir [2] para reconocer la etiqueta emergente, pausar un instante la síntesis y dirigir el conjunto al canal del taller.',
          },
        },
        compartment: {
          simple: { en: 'Route to Protein Workshop', es: 'Camino al taller de proteínas' },
          process: { en: 'Cytosol · Workshop Routing', es: 'Citosol · Ruta al taller' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to latch onto the address tag.',
            es: 'Pulsa [2] para Conectar y sujetar la etiqueta de dirección.',
          },
          process: {
            en: 'Assemble / Link [2] couples targeting to the next step so the chain enters the workshop before folding prematurely.',
            es: 'Ensamblar / unir [2] conecta el direccionamiento con la entrada al taller para evitar que la cadena se pliegue fuera de sitio.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Proteins meant for the outer skin carry a built-in address tag at their very tip so a guide can escort them to the right workshop.',
            es: 'Las proteínas destinadas a la envoltura exterior llevan una dirección desde el principio para que un guía las lleve al taller adecuado.',
          },
          process: {
            en: 'Pausing synthesis during routing prevents misfolding in the open cell and links assembly directly to membrane entry.',
            es: 'Pausar brevemente la síntesis durante el traslado evita que la cadena se enrede afuera y enlaza el montaje directo con la entrada al taller.',
          },
        },
      },
      {
        title: {
          simple: { en: '7. Thread the Chain Into the Workshop', es: '7. Pasar la cadena al taller' },
          process: { en: '7. Membrane Translocation (Workshop Entry)', es: '7. Translocación (entrada al taller)' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to thread the growing sensor chain through the wall tunnel into the Protein Workshop.',
            es: 'Usa Mover / entregar [5] para pasar la cadena en crecimiento por el túnel hacia el interior del taller de proteínas.',
          },
          process: {
            en: 'Process: translocation. Use Route / Deliver [5] to pass the growing protein through the workshop membrane channel so folding helpers can receive it inside.',
            es: 'Proceso: translocación. Usa Transportar carga [5] para introducir la cadena en crecimiento por el canal de membrana y entregarla al plegado interno.',
          },
        },
        compartment: {
          simple: { en: 'Protein Workshop Entrance', es: 'Entrada del taller de proteínas' },
          process: { en: 'Protein Assembly Labyrinth · Entry Channel', es: 'Taller de ensamblaje · Canal de entrada' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to push the chain safely inside the workshop.',
            es: 'Pulsa [5] para Mover / entregar y pasar la cadena al interior del taller.',
          },
          process: {
            en: 'Route / Deliver [5] completes entry across the workshop boundary, feeding the chain directly into assisted folding.',
            es: 'Transportar carga [5] completa el cruce hacia el interior del taller y entrega la cadena al plegado asistido.',
          },
        },
        biologyNote: {
          simple: {
            en: 'A snug membrane tunnel lets the new chain slide right into the workshop without leaking anything out.',
            es: 'Un túnel ajustado deja entrar la cadena nueva al taller sin que se escape nada del interior.',
          },
          process: {
            en: 'Translocation threads proteins straight across the membrane as they are built, seamlessly connecting synthesis to internal folding.',
            es: 'La translocación introduce la proteína a medida que se fabrica, enlazando sin cortes la síntesis con el plegado interno.',
          },
        },
      },
      {
        title: {
          simple: { en: '8. Fold the Sensor Into Shape', es: '8. Doblar el sensor en su forma 3D' },
          process: { en: '8. Assisted Folding & Quality Check', es: '8. Plegado asistido y control de calidad' },
        },
        objective: {
          simple: {
            en: 'Use Shape Helper [4] to untangle the new protein and fold it into its crisp working 3D shape.',
            es: 'Usa Dar forma [4] para desenredar la proteína nueva y doblarla hasta que tenga su forma 3D funcional.',
          },
          process: {
            en: 'Process: assisted protein folding. Use Guide Folding [4] to stabilize the 3D structure so it passes quality control and can ship to the sorting center next.',
            es: 'Proceso: plegado asistido. Usa Guiar plegado [4] para estabilizar su forma 3D, superar el control de calidad y pasar al centro de clasificación.',
          },
        },
        compartment: {
          simple: { en: 'Protein Workshop · Folding Room', es: 'Taller de proteínas · Sala de plegado' },
          process: { en: 'Protein Assembly Labyrinth · Folding', es: 'Taller de ensamblaje · Plegado' },
        },
        hint: {
          simple: {
            en: 'Press [4] for Shape Helper to fold the protein cleanly.',
            es: 'Pulsa [4] para Dar forma y doblar bien la proteína.',
          },
          process: {
            en: 'Guide Folding [4] ensures native 3D structure—misfolded proteins are blocked from advancing to the sorting center.',
            es: 'Guiar plegado [4] asegura la forma funcional; las proteínas mal plegadas no pueden avanzar al empaque.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Shape is everything in a cell! Just like a folded paper airplane flies while a crumpled ball drops, a protein only works when folded right.',
            es: 'En la célula la forma lo es todo: igual que un avión de papel vuela solo si está bien doblado, una proteína funciona solo con su forma exacta.',
          },
          process: {
            en: 'Folding helpers prevent sticky tangles and act as a checkpoint linking protein synthesis to export packaging.',
            es: 'Las guías de plegado evitan enredos y actúan como filtro que conecta la fabricación con el envío al centro de clasificación.',
          },
        },
      },
      {
        title: {
          simple: { en: '9. Add Sugar Shipping Labels', es: '9. Poner etiquetas de envío' },
          process: { en: '9. Surface Maturation & Sorting', es: '9. Maduración y clasificación en el centro de empaque' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] in the Packing Hub to attach finishing sugar tags and stamp the outer-skin destination.',
            es: 'Usa Activar / cambiar [3] en el centro de envíos para colocar etiquetas de azúcar y marcar su destino hacia la envoltura exterior.',
          },
          process: {
            en: 'Process: surface maturation and sorting. Use Trigger Step [3] to add finishing tags and route the receptor into an outgoing carrier for delivery.',
            es: 'Proceso: maduración y clasificación. Usa Ejecutar paso [3] para completar sus marcas de superficie y enviarlo a un paquete con destino a la frontera celular.',
          },
        },
        compartment: {
          simple: { en: 'Packing & Shipping Hub', es: 'Centro de envíos' },
          process: { en: 'Sorting & Packaging Center', es: 'Centro de empaque y clasificación' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to tag and prepare the sensor for shipping.',
            es: 'Pulsa [3] para Activar / cambiar y etiquetar el sensor antes de enviarlo.',
          },
          process: {
            en: 'Trigger Step [3] finishes modification and sorts the cargo into the next vesicular delivery stage.',
            es: 'Ejecutar paso [3] completa las modificaciones finales y clasifica la carga para la entrega vesicular siguiente.',
          },
        },
        biologyNote: {
          simple: {
            en: 'The Packing Hub adds protective sugar tags that help the finished antenna survive outside and point it to the exact spot on the cell wall.',
            es: 'El centro de envíos añade etiquetas de azúcar que protegen la antena y señalan exactamente en qué parte de la envoltura debe colocarse.',
          },
          process: {
            en: 'Maturation and sorting connect workshop folding with targeted secretion, ensuring each protein reaches its exact membrane destination.',
            es: 'La maduración y la clasificación unen el plegado con la secreción dirigida para que cada proteína llegue a su destino exacto.',
          },
        },
      },
      {
        title: {
          simple: { en: '10. Deliver & Install on the Outer Skin', es: '10. Llevar e instalar en la envoltura' },
          process: { en: '10. Vesicular Delivery & Membrane Insertion', es: '10. Entrega vesicular e inserción en la frontera' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to carry the bubble to the outer skin and merge it so the new antenna faces outside.',
            es: 'Usa Mover / entregar [5] para llevar la burbuja hasta la envoltura exterior y fusionarla para que la nueva antena mire hacia afuera.',
          },
          process: {
            en: 'Process: vesicular secretion and membrane fusion. Use Route / Deliver [5] to fuse the transport carrier with the cell boundary, placing the receptor in position to sense outside cues.',
            es: 'Proceso: secreción vesicular y fusión de membrana. Usa Transportar carga [5] para fusionar el paquete con la frontera celular y dejar el receptor listo para captar señales.',
          },
        },
        compartment: {
          simple: { en: 'Outer Cell Skin · Delivery Dock', es: 'Envoltura exterior · Muelle de entrega' },
          process: { en: 'Cell Boundary · Secretion', es: 'Frontera celular · Secreción' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to merge the delivery bubble with the outer skin.',
            es: 'Pulsa [5] para Mover / entregar y unir la burbuja con la envoltura exterior.',
          },
          process: {
            en: 'Route / Deliver [5] completes secretion and directly enables signal reception in the next stage.',
            es: 'Transportar carga [5] completa la secreción y hace posible la recepción de señales en la siguiente etapa.',
          },
        },
        biologyNote: {
          simple: {
            en: 'When a delivery bubble blends smoothly into the outer skin, the antenna pops right onto the surface facing the outside world.',
            es: 'Cuando la burbuja se funde con la envoltura exterior, la antena queda instalada mirando hacia fuera.',
          },
          process: {
            en: 'Membrane fusion installs surface receptors in the exact orientation needed to connect internal production with external sensing.',
            es: 'La fusión de membranas coloca el receptor en la orientación exacta para conectar la fabricación interna con la detección externa.',
          },
        },
      },
      {
        title: {
          simple: { en: '11. Catch the Outside Message', es: '11. Captar el mensaje del exterior' },
          process: { en: '11. Signal Reception (External Detection)', es: '11. Recepción de señal (detección externa)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to let the outside messenger click into your newly installed surface antenna.',
            es: 'Usa Conectar [2] para que el mensajero que llega de fuera encaje en la nueva antena de la superficie.',
          },
          process: {
            en: 'Process: signal reception. Use Assemble / Link [2] to bind the external signal to the newly installed receptor, changing its inner shape to trigger the relay.',
            es: 'Proceso: recepción de señal. Usa Ensamblar / unir [2] para unir el mensajero externo al receptor recién instalado y cambiar su forma interna para iniciar el relevo.',
          },
        },
        compartment: {
          simple: { en: 'Outer Cell Skin · Surface Antenna', es: 'Envoltura exterior · Antena' },
          process: { en: 'Cell Boundary · Signal Reception', es: 'Frontera celular · Recepción' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to dock the outside signal onto the antenna.',
            es: 'Pulsa [2] para Conectar y encajar el mensaje externo en la antena.',
          },
          process: {
            en: 'Assemble / Link [2] converts an external message into an internal structural change that kicks off the relay cascade.',
            es: 'Ensamblar / unir [2] transforma un aviso externo en un cambio interno que enciende la cascada de relevo.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Many outside messages never even step inside the cell—they just press the antenna button like a doorbell on the outside wall.',
            es: 'Muchos mensajes externos ni siquiera entran en la célula: solo tocan la antena como un timbre en la pared exterior.',
          },
          process: {
            en: 'Receptor binding translates outside chemistry into an internal signal without letting the external molecule cross the boundary.',
            es: 'La unión al receptor traduce un aviso externo en una señal interna sin necesidad de que la molécula externa cruce la frontera.',
          },
        },
      },
      {
        title: {
          simple: { en: '12. Pass the Alert Wave Inward', es: '12. Pasar la ola de aviso hacia dentro' },
          process: { en: '12. Signal Amplification (Relay Cascade)', es: '12. Amplificación de señal (cascada de relevo)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to spark a chain reaction that carries the urgent alert rapidly toward the Control Center.',
            es: 'Usa Activar / cambiar [3] para encender un relevo en cadena que lleve el aviso rápido hacia el centro de control.',
          },
          process: {
            en: 'Process: signal transduction cascade. Use Trigger Step [3] to amplify the receptor signal through sequential relay switches heading to the control center.',
            es: 'Proceso: cascada de transducción. Usa Ejecutar paso [3] para amplificar la señal del receptor mediante relevos en cadena dirigidos al centro de control.',
          },
        },
        compartment: {
          simple: { en: 'Cell Interior · Signal Relay', es: 'Interior celular · Relevo de avisos' },
          process: { en: 'Cytosol · Signal Amplification', es: 'Citosol · Amplificación de señal' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to fire the relay wave inward.',
            es: 'Pulsa [3] para Activar / cambiar y lanzar la ola de aviso hacia el interior.',
          },
          process: {
            en: 'Trigger Step [3] multiplies a single surface event into a clear internal wave strong enough to trigger gene response next.',
            es: 'Ejecutar paso [3] multiplica un solo contacto en la superficie en una señal intensa capaz de activar la respuesta genética final.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Like dominoes triggering more dominoes, one tiny knock at the wall grows into a loud, clear message inside.',
            es: 'Como fichas de dominó que activan a otras, un pequeño toque en la envoltura se convierte en un aviso claro por toda la célula.',
          },
          process: {
            en: 'Multi-step relay cascades amplify faint external signals and carry information accurately from the cell boundary to the DNA.',
            es: 'Las cascadas de relevo amplifican señales externas débiles y transportan la información con precisión desde la frontera hasta el ADN.',
          },
        },
      },
      {
        title: {
          simple: { en: '13. Turn On the Response Recipe', es: '13. Encender la receta de respuesta' },
          process: { en: '13. Transcriptional Feedback (Closing the Loop)', es: '13. Retroalimentación genética (cierre del circuito)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] back in the Control Center to switch on a new response gene and complete the full loop!',
            es: 'Usa Conectar [2] de vuelta en el centro de control para encender un gen de respuesta y cerrar todo el circuito.',
          },
          process: {
            en: 'Process: transcriptional feedback. Use Assemble / Link [2] to turn the arriving relay signal into new gene activation, closing the gene-to-signal loop.',
            es: 'Proceso: retroalimentación transcripcional. Usa Ensamblar / unir [2] para convertir la señal entrante en nueva activación génica y cerrar el ciclo completo.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Response Switch', es: 'Centro de control · Interruptor final' },
          process: { en: 'Gene Control Center · Feedback', es: 'Centro de control · Retroalimentación' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to flip on the new response recipe!',
            es: 'Pulsa [2] para Conectar y encender la nueva receta de respuesta.',
          },
          process: {
            en: 'Assemble / Link [2] connects the arriving signal directly to DNA regulation, completing the full cellular loop.',
            es: 'Ensamblar / unir [2] conecta la señal recibida con la regulación del ADN y completa el ciclo celular.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Full circle! The antenna built from one DNA recipe caught an outside message and turned on the next set of instructions.',
            es: '¡Círculo completo! La antena fabricada con una receta del ADN captó un mensaje exterior y encendió el siguiente grupo de instrucciones.',
          },
          process: {
            en: 'Feedback loops allow cells to adjust which genes are active in direct response to what happens outside their boundary.',
            es: 'Los circuitos de retroalimentación permiten a la célula adaptar qué genes enciende según lo que ocurre fuera de su frontera.',
          },
        },
      },
    ],
  },

  'the-silent-gene': {
    subtitle: {
      simple: {
        en: 'Control Center · Remove Locks → Loosen Spools → Bring Booster → Line Up Copier → Start Reading',
        es: 'Centro de control · Quitar candados → Aflojar carretes → Acercar refuerzo → Alinear copiadora → Copiar',
      },
      process: {
        en: 'Gene Control · Unlock Silencing → Open DNA → Activation Loop → Dock Copier → Launch Transcription',
        es: 'Control genético · Retirar silenciamiento → Abrir ADN → Bucle activador → Acoplar copia → Transcribir',
      },
    },
    completionSummary: {
      simple: {
        en: 'You removed the locks keeping a vital recipe closed, loosened the tight DNA spools, folded a booster switch right onto the starting line, lined up the copier, unlocked its brake, and started steady copying!',
        es: 'Quitaste los candados que mantenían cerrada una receta vital, aflojaste los carretes de ADN, acercaste el interruptor de refuerzo al inicio, alineaste la copiadora, soltaste su freno y pusiste en marcha la copia continua.',
      },
      process: {
        en: 'You completed the entire gene-activation workflow: erasing silencing marks opened the path to DNA loosening, folding a long-range activation loop anchored the copying complex, releasing the initiation pause launched continuous transcription.',
        es: 'Completaste toda la secuencia de activación génica: retirar las marcas de silenciamiento abrió paso a la apertura del ADN, el bucle activador fijó el conjunto de copia y liberar la pausa inicial puso en marcha la transcripción continua.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Remove the "Keep Closed" Locks', es: '1. Quitar los candados del manual' },
          process: { en: '1. Clearing Silencing Marks', es: '1. Retiro de marcas de silenciamiento' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to clear the tight locks holding this DNA section shut.',
            es: 'Usa Activar / cambiar [3] para retirar los candados que mantienen cerrada esta parte del ADN.',
          },
          process: {
            en: 'Process: epigenetic unlocking. Use Trigger Step [3] to erase repressive silencing marks so the next step can loosen the compacted DNA.',
            es: 'Proceso: desbloqueo epigenético. Usa Ejecutar paso [3] para borrar las marcas represivas y permitir que el siguiente paso afloje el ADN.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Locked Archive', es: 'Centro de control · Archivo cerrado' },
          process: { en: 'Gene Control · Repressed Region', es: 'Control genético · Región silenciada' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to unlock the closed DNA section.',
            es: 'Pulsa [3] para Activar / cambiar y quitar los candados del ADN.',
          },
          process: {
            en: 'Trigger Step [3] removes the silencing barrier that prevents DNA opening in step 2.',
            es: 'Ejecutar paso [3] elimina el bloqueo represivo que impide abrir el ADN en el paso 2.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Cells put chemical padlocks on recipes they do not need. Removing those locks is always step one before reading.',
            es: 'La célula pone candados químicos a las recetas que no necesita. Quitarlos es siempre el primer paso para poder leerlas.',
          },
          process: {
            en: 'Silencing marks keep genes tightly compacted; removing them directly unlocks the chromatin-opening process that follows.',
            es: 'Las marcas de silenciamiento mantienen los genes comprimidos; retirarlas habilita directamente la apertura del ADN que sigue.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Loosen the Tight DNA Spools', es: '2. Aflojar los carretes de ADN' },
          process: { en: '2. Chromatin Opening (DNA Loosening)', es: '2. Apertura del ADN (acceso al gen)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to relax the tightly wound spools so the hidden recipe opens wide.',
            es: 'Usa Activar / cambiar [3] para aflojar los carretes enrollados y dejar a la vista la receta oculta.',
          },
          process: {
            en: 'Process: chromatin opening. Use Trigger Step [3] to loosen DNA wrapping around its spools, exposing the gene so regulatory switches can reach it next.',
            es: 'Proceso: apertura de la cromatina. Usa Ejecutar paso [3] para aflojar el enrollado del ADN y exponer el gen para los activadores del siguiente paso.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Unpacking Spools', es: 'Centro de control · Carretes abiertos' },
          process: { en: 'Gene Control · Chromatin Opening', es: 'Control genético · Apertura del ADN' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to loosen the wound-up DNA.',
            es: 'Pulsa [3] para Activar / cambiar y aflojar el ADN enrollado.',
          },
          process: {
            en: 'Trigger Step [3] opens the DNA fiber so the activation loop in step 3 can connect cleanly.',
            es: 'Ejecutar paso [3] abre la fibra de ADN para que el bucle activador del paso 3 pueda acoplarse.',
          },
        },
        biologyNote: {
          simple: {
            en: 'DNA is wrapped around tiny spools like thread on bobbins. Loosening the grip lets the cell’s readers reach the letters.',
            es: 'El ADN está enrollado en carretes diminutos como hilo en bobinas. Aflojarlo permite que las lectoras alcancen el texto.',
          },
          process: {
            en: 'Loosening DNA-spool contact turns closed storage into accessible active regions, connecting directly to regulatory docking.',
            es: 'Aflojar el contacto entre el ADN y sus carretes convierte zonas cerradas en regiones activas listas para los interruptores reguladores.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Fold the Booster Switch Into Place', es: '3. Acercar el interruptor de refuerzo' },
          process: { en: '3. Long-Range Activation Loop', es: '3. Bucle de activación a distancia' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to bend the distant booster switch right up to the recipe’s starting line.',
            es: 'Usa Conectar [2] para doblar el ADN y acercar el interruptor de refuerzo justo al principio de la receta.',
          },
          process: {
            en: 'Process: regulatory looping. Use Assemble / Link [2] to bring a distant activation region into contact with the gene’s start site so the copying unit gets recruited next.',
            es: 'Proceso: formación de bucle regulador. Usa Ensamblar / unir [2] para acercar una región activadora lejana al inicio del gen y atraer así la maquinaria de copia.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Booster Bridge', es: 'Centro de control · Puente de refuerzo' },
          process: { en: 'Gene Control · Activation Loop', es: 'Control genético · Bucle activador' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to link the booster switch to the starting page.',
            es: 'Pulsa [2] para Conectar y unir el refuerzo con el inicio de la receta.',
          },
          process: {
            en: 'Assemble / Link [2] forms the physical DNA loop that signals where the copying complex must assemble in step 4.',
            es: 'Ensamblar / unir [2] forma el bucle físico que indica dónde debe montarse la copiadora en el paso 4.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Even if a booster switch sits far down the DNA strand, folding the strand into a loop brings it right next to the start.',
            es: 'Aunque un interruptor de refuerzo esté lejos en la cadena de ADN, doblar el hilo en un bucle lo acerca justo al inicio.',
          },
          process: {
            en: 'Three-dimensional DNA looping links distant regulatory signals directly to the gene start site, preparing complex assembly.',
            es: 'El plegamiento tridimensional del ADN conecta señales reguladoras lejanas con el inicio del gen y prepara el ensamblaje de la copia.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Line Up the Recipe Copier', es: '4. Alinear la copiadora al inicio' },
          process: { en: '4. Pre-Initiation Assembly (Docking)', es: '4. Ensamblaje de inicio (acoplamiento)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to snap the recipe copier onto the exact starting mark of the open gene.',
            es: 'Usa Conectar [2] para colocar la copiadora justo sobre la marca de inicio del gen abierto.',
          },
          process: {
            en: 'Process: transcription docking. Use Assemble / Link [2] to anchor the copying complex at the gene’s starting line so the launch signal in step 5 can release it.',
            es: 'Proceso: acoplamiento de transcripción. Usa Ensamblar / unir [2] para fijar la unidad copiadora en la línea de salida del gen antes de la señal de arranque.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Starting Line', es: 'Centro de control · Línea de inicio' },
          process: { en: 'Gene Control · Gene Start Site', es: 'Control genético · Inicio del gen' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to dock the copier onto the starting mark.',
            es: 'Pulsa [2] para Conectar y fijar la copiadora en la marca de inicio.',
          },
          process: {
            en: 'Assemble / Link [2] positions the copying engine accurately so transcription starts at the exact first letter.',
            es: 'Ensamblar / unir [2] alinea la copiadora con precisión para que la lectura comience en la letra exacta.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Helper guides point out the exact starting word so the copier does not begin halfway through a recipe.',
            es: 'Unas guías señalan la palabra exacta de inicio para que la copiadora no empiece a mitad de la receta.',
          },
          process: {
            en: 'Pre-initiation assembly connects the activation loop to accurate positioning at the start of the gene.',
            es: 'El ensamblaje de inicio conecta el bucle activador con la posición exacta de partida del gen.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Release the Start Brake', es: '5. Soltar el freno de arranque' },
          process: { en: '5. Promoter Clearance (Launch Signal)', es: '5. Señal de arranque (liberación inicial)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to flip the launch switch and let the copier leave the starting line.',
            es: 'Usa Activar / cambiar [3] para activar el interruptor de arranque y dejar que la copiadora salga del punto de inicio.',
          },
          process: {
            en: 'Process: initiation release. Use Trigger Step [3] to unlock the docked copying unit with an energy tag so it breaks free into full elongation next.',
            es: 'Proceso: liberación de inicio. Usa Ejecutar paso [3] para activar con una marca química la unidad acoplada y permitir que avance a la fase de elongación.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Launch Gate', es: 'Centro de control · Compuerta de salida' },
          process: { en: 'Gene Control · Launch Switch', es: 'Control genético · Arranque' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to release the copier from the start gate.',
            es: 'Pulsa [3] para Activar / cambiar y soltar la copiadora de la salida.',
          },
          process: {
            en: 'Trigger Step [3] flips the start switch, bridging stationary docking to active strand copying.',
            es: 'Ejecutar paso [3] activa el arranque y une el acoplamiento quieto con el avance activo sobre el gen.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Even when lined up, the copier waits for a final "go" signal so genes never fire by accident.',
            es: 'Aunque ya esté alineada, la copiadora espera una señal final de «adelante» para que ningún gen se encienda por accidente.',
          },
          process: {
            en: 'A dedicated launch signal releases the copying engine from the start site and simultaneously cues message-editing helpers for later.',
            es: 'Una señal de arranque libera la copiadora del punto inicial y prepara a los equipos que editarán el mensaje.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Copy the Full Recipe Smoothly', es: '6. Copiar la receta completa sin trabas' },
          process: { en: '6. Productive Elongation (Full Gene Copying)', es: '6. Elongación productiva (copia completa)' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to glide the copier smoothly along the DNA and finish the fresh copy.',
            es: 'Usa Mover / entregar [5] para deslizar la copiadora a lo largo del ADN y completar la copia nueva.',
          },
          process: {
            en: 'Process: transcription elongation. Use Route / Deliver [5] to move the copying complex smoothly across the gene, producing the raw message ready for editing.',
            es: 'Proceso: elongación de la transcripción. Usa Transportar carga [5] para avanzar a lo largo del gen y generar el mensaje completo que pasará a edición.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Reading Track', es: 'Centro de control · Pista de lectura' },
          process: { en: 'Gene Control · Elongation Track', es: 'Control genético · Tramo de copia' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to glide all the way down the recipe!',
            es: 'Pulsa [5] para Mover / entregar y recorrer toda la receta sin trabas.',
          },
          process: {
            en: 'Route / Deliver [5] finishes active copying, handing the newborn message onward to RNA processing.',
            es: 'Transportar carga [5] completa la copia del gen y entrega el mensaje recién creado al procesamiento siguiente.',
          },
        },
        biologyNote: {
          simple: {
            en: 'As the copier moves along, spools ahead briefly step aside and snap back behind it—keeping the DNA tidy.',
            es: 'Mientras la copiadora avanza, los carretes de delante se apartan un momento y se vuelven a colocar detrás para mantener ordenado el ADN.',
          },
          process: {
            en: 'Elongation produces a complete raw transcript, directly feeding the next mission’s message-editing and export workflow.',
            es: 'La elongación produce un mensaje completo sin editar, alimentando directamente el flujo de edición y salida de la siguiente misión.',
          },
        },
      },
    ],
  },

  'the-unfinished-message': {
    subtitle: {
      simple: {
        en: 'Control Center · Front Cap → Find Filler → Cut & Tape → Back Shield → Exit Pass → Leave Doorway',
        es: 'Centro de control · Tapa frontal → Ubicar sobrantes → Recortar y pegar → Escudo final → Pase → Salir',
      },
      process: {
        en: 'Message Maturation · Front Protection → Splice Marking → Editing → Tail Shield → Export Tag → Gate Exit',
        es: 'Maduración del mensaje · Protección frontal → Marcado → Corte y empalme → Cola protectora → Pase → Salida',
      },
    },
    completionSummary: {
      simple: {
        en: 'You put a protective helmet on the front of the fresh message, spotted the non-coding filler pieces, snipped them out and taped the useful parts together, added a back shield, stamped an exit pass, and sent it safely out the doorway!',
        es: 'Pusiste una tapa protectora al frente del mensaje nuevo, localizaste los tramos sobrantes, los recortaste para unir las instrucciones útiles, añadiste un escudo al final, sellaste el pase de salida y lo enviaste sano y salvo por la compuerta.',
      },
      process: {
        en: 'You connected every step of message maturation: front and rear end-protection stabilized the transcript, splice marking guided precise removal of non-coding stretches, and export tagging cleared the finished message through the nuclear gate toward protein synthesis.',
        es: 'Conectaste cada paso de la maduración del mensaje: la protección de ambos extremos dio estabilidad al texto, el marcado guió el corte y empalme exacto de los tramos sobrantes, y la etiqueta de exportación aprobó su paso por la compuerta hacia la síntesis de proteínas.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Put a Safety Helmet on the Front', es: '1. Poner una tapa protectora al frente' },
          process: { en: '1. Front-End Protection (Message Capping)', es: '1. Protección del extremo inicial' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to snap a safety cap onto the front tip of the fresh ribbon so it does not fray.',
            es: 'Usa Activar / cambiar [3] para poner una tapa protectora en la punta delantera de la cinta y evitar que se deshaga.',
          },
          process: {
            en: 'Process: front-end capping. Use Trigger Step [3] to seal the leading end of the raw message, protecting it from breakdown while preparing it for editing and later reading.',
            es: 'Proceso: protección inicial. Usa Ejecutar paso [3] para sellar el extremo delantero del mensaje, evitar que se degrade y prepararlo para la edición y lectura posterior.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Front Sealing', es: 'Centro de control · Sellado frontal' },
          process: { en: 'Gene Control · Front Protection', es: 'Control genético · Protección frontal' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to cap the front end right away.',
            es: 'Pulsa [3] para Activar / cambiar y proteger la punta delantera enseguida.',
          },
          process: {
            en: 'Trigger Step [3] shields the front tip immediately so the message survives long enough to be edited in steps 2 and 3.',
            es: 'Ejecutar paso [3] blinda el inicio del mensaje para que resista intacto durante la edición de los pasos 2 y 3.',
          },
        },
        biologyNote: {
          simple: {
            en: 'The front cap works like the plastic tip on a shoelace—it stops the ribbon from unraveling and helps builders grab the start later.',
            es: 'La tapa frontal funciona como el borde plástico de un cordón: evita que la cinta se deshilache y luego ayuda a los constructores a sujetarla.',
          },
          process: {
            en: 'Capping protects the transcript from rapid degradation and later serves as a docking handle during export and translation.',
            es: 'El sellado frontal impide que el mensaje se destruya y luego sirve como punto de agarre durante la salida y la traducción.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Mark the Extra Filler Pieces', es: '2. Marcar los tramos sobrantes' },
          process: { en: '2. Splice-Site Recognition (Marking Cuts)', es: '2. Reconocimiento de bordes de corte' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to place cutting markers at the edges of the filler stretches inside the message.',
            es: 'Usa Conectar [2] para poner marcas justo en los bordes de los tramos sobrantes que hay en medio del mensaje.',
          },
          process: {
            en: 'Process: splice-site recognition. Use Assemble / Link [2] to mark the exact boundaries between non-coding stretches and useful segments so the next step cuts cleanly.',
            es: 'Proceso: reconocimiento de corte. Usa Ensamblar / unir [2] para señalar los límites exactos entre tramos sobrantes e instrucciones útiles antes del recorte.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Marking Desk', es: 'Centro de control · Mesa de marcado' },
          process: { en: 'Gene Control · Splice Recognition', es: 'Control genético · Marcado de corte' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to mark exactly where the filler begins and ends.',
            es: 'Pulsa [2] para Conectar y señalar dónde empieza y termina cada tramo sobrante.',
          },
          process: {
            en: 'Assemble / Link [2] positions the editing machinery accurately before cutting happens in step 3.',
            es: 'Ensamblar / unir [2] alinea el equipo de edición con precisión antes de realizar el corte en el paso 3.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Raw genetic copies include extra pause sections mixed in with the recipe. Spotting their exact edges keeps the real text safe.',
            es: 'Las copias recién salidas traen tramos extra intercalados con la receta. Señalar sus bordes exactos evita cortar el texto útil.',
          },
          process: {
            en: 'Precise boundary recognition connects raw transcription to accurate editing—even a single-letter shift would scramble the final protein.',
            es: 'Reconocer los bordes con exactitud conecta la copia con la edición precisa: un error de una sola letra arruinaría la proteína final.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Snip Out Filler & Tape Instructions Together', es: '3. Recortar sobrantes y unir las partes útiles' },
          process: { en: '3. Message Splicing (Editing & Joining)', es: '3. Corte y empalme (edición del mensaje)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to snip away the marked filler loops and tape the real instructions cleanly together.',
            es: 'Usa Activar / cambiar [3] para recortar los tramos sobrantes marcados y unir sin huecos las instrucciones reales.',
          },
          process: {
            en: 'Process: message splicing. Use Trigger Step [3] to excise the marked non-coding loops and join the coding segments into one continuous instruction ready for tail sealing.',
            es: 'Proceso: corte y empalme. Usa Ejecutar paso [3] para eliminar los tramos sin código y empalmar los útiles en una instrucción continua lista para sellar su extremo final.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Cutting & Taping', es: 'Centro de control · Corte y unión' },
          process: { en: 'Gene Control · Message Splicing', es: 'Control genético · Corte y empalme' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to cut out the filler and join the useful parts.',
            es: 'Pulsa [3] para Activar / cambiar, quitar lo que sobra y pegar lo útil.',
          },
          process: {
            en: 'Trigger Step [3] completes splicing, turning a rough draft into a clean readable message.',
            es: 'Ejecutar paso [3] completa el corte y empalme y convierte el borrador en un mensaje legible.',
          },
        },
        biologyNote: {
          simple: {
            en: 'By choosing which pieces to keep and tape together, one single DNA recipe can even produce different versions of a tool!',
            es: 'Según qué partes se elijan para unir, ¡una sola receta del ADN puede servir para fabricar distintas versiones de una herramienta!',
          },
          process: {
            en: 'Alternative splicing lets cells build multiple specialized proteins from one gene while leaving quality stamps that aid later export.',
            es: 'El empalme alternativo permite crear varias proteínas distintas desde un mismo gen y deja marcas de calidad que facilitan la exportación.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Add a Protective Shield at the Back', es: '4. Añadir un escudo al final del mensaje' },
          process: { en: '4. Tail Stabilization (Rear-End Protection)', es: '4. Estabilización del extremo final' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to attach a long protective tail to the back of the message so it lasts longer.',
            es: 'Usa Activar / cambiar [3] para añadir una cola protectora al final del mensaje y lograr que dure mucho más.',
          },
          process: {
            en: 'Process: rear-end stabilization. Use Trigger Step [3] to seal the back end with a protective tail, guarding against decay and signaling readiness for export tagging.',
            es: 'Proceso: estabilización final. Usa Ejecutar paso [3] para sellar el final con una cola protectora que evita su desgaste y avisa que está listo para la etiqueta de salida.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Back Shielding', es: 'Centro de control · Escudo final' },
          process: { en: 'Gene Control · Tail Stabilization', es: 'Control genético · Cola protectora' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to attach the protective tail.',
            es: 'Pulsa [3] para Activar / cambiar y poner el escudo protector al final.',
          },
          process: {
            en: 'Trigger Step [3] finishes stabilizing both ends so export carriers can safely bind in step 5.',
            es: 'Ejecutar paso [3] deja ambos extremos protegidos para que el pase de exportación se acople en el paso 5.',
          },
        },
        biologyNote: {
          simple: {
            en: 'The protective tail acts like a fuse—the longer it is, the longer the recipe survives outside so builders can reuse it.',
            es: 'La cola final funciona como una mecha protectora: cuanto más larga es, más tiempo dura la receta afuera para fabricar proteínas.',
          },
          process: {
            en: 'Tail length controls message lifespan and works with the front cap to boost translation efficiency once the message exits.',
            es: 'Esta cola regula cuánto tiempo vive el mensaje y colabora con la protección frontal para acelerar la síntesis una vez afuera.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Stamp the Exit Pass', es: '5. Sellar el pase de salida' },
          process: { en: '5. Export Licensing (Quality Clearance)', es: '5. Autorización de exportación (pase de salida)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to attach an official exit escort onto the finished message so the doorway lets it through.',
            es: 'Usa Conectar [2] para acoplar un escolta con pase de salida al mensaje terminado y que la puerta lo deje pasar.',
          },
          process: {
            en: 'Process: export licensing. Use Assemble / Link [2] to attach export carriers onto the verified message, linking finished editing directly to passage through the gate.',
            es: 'Proceso: autorización de salida. Usa Ensamblar / unir [2] para acoplar los escoltas de exportación al mensaje verificado, enlazando la edición con el cruce de la compuerta.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Exit Check', es: 'Centro de control · Control de salida' },
          process: { en: 'Gene Control · Export Licensing', es: 'Control genético · Pase de salida' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to attach the exit escort to the finished message.',
            es: 'Pulsa [2] para Conectar y poner el escolta de salida en el mensaje.',
          },
          process: {
            en: 'Assemble / Link [2] grants the export pass required by the control-center gate in step 6.',
            es: 'Ensamblar / unir [2] otorga el pase de salida que exige la compuerta en el paso 6.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Only messages that passed every single editing step earn an exit escort—unfinished drafts stay locked inside.',
            es: 'Solo los mensajes que pasaron cada paso de edición reciben escolta de salida; los borradores incompletos se quedan dentro.',
          },
          process: {
            en: 'Export licensing enforces quality control: it links completed splicing and end-protection directly to safe nuclear transit.',
            es: 'La autorización de salida garantiza control de calidad: une la edición completa directamente con el paso seguro hacia afuera.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Deliver the Finished Message Outside', es: '6. Sacar el mensaje listo al exterior' },
          process: { en: '6. Directional Nuclear Export', es: '6. Exportación nuclear direccional' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to carry the escorted message out through the doorway toward the Protein Builders!',
            es: 'Usa Mover / entregar [5] para llevar el mensaje escoltado a través de la puerta rumbo a los constructores de proteínas.',
          },
          process: {
            en: 'Process: directional export. Use Route / Deliver [5] to pass the licensed message through the gate and release it on the outer side so protein synthesis can begin.',
            es: 'Proceso: exportación direccional. Usa Transportar carga [5] para cruzar el mensaje autorizado por la compuerta y soltarlo afuera para iniciar la síntesis proteica.',
          },
        },
        compartment: {
          simple: { en: 'Control Center Doorway · Exit', es: 'Puerta del centro de control · Salida' },
          process: { en: 'Control Boundary · Nuclear Export', es: 'Frontera nuclear · Exportación' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to send the finished message out into the cell!',
            es: 'Pulsa [5] para Mover / entregar y sacar el mensaje listo hacia la célula.',
          },
          process: {
            en: 'Route / Deliver [5] completes one-way export, delivering the mature message to the protein-building workflow.',
            es: 'Transportar carga [5] completa la salida en un solo sentido y entrega el mensaje maduro a la fase de construcción.',
          },
        },
        biologyNote: {
          simple: {
            en: 'On the outside edge of the doorway, a helper removes the exit pass so the message cannot accidentally slip back inside.',
            es: 'Justo al cruzar la puerta, un ayudante retira el pase de salida para que el mensaje no vuelva a meterse por error.',
          },
          process: {
            en: 'Unidirectional release keeps mature messages in the cell interior, connecting nuclear maturation directly to cytosolic translation.',
            es: 'La liberación en un solo sentido mantiene el mensaje afuera y conecta la maduración nuclear directo con la traducción.',
          },
        },
      },
    ],
  },

  'build-the-machine': {
    subtitle: {
      simple: {
        en: 'Protein Builders · Load Blocks → Find Start → Snap Builder → Join Chain → Slide Forward → Fold Enzyme',
        es: 'Constructores · Cargar piezas → Buscar inicio → Armar constructor → Unir cadena → Avanzar → Dar forma',
      },
      process: {
        en: 'Protein Synthesis · Carrier Loading → Start Scan → Unit Assembly → Chain Linking → Step Advance → Folding',
        es: 'Síntesis proteica · Carga de piezas → Búsqueda de inicio → Montaje → Enlace → Avance → Plegado',
      },
    },
    completionSummary: {
      simple: {
        en: 'You matched building blocks onto their carriers, found the exact starting word on the recipe, snapped the two builder halves together, linked pieces into a new chain, stepped cleanly along the ribbon, and folded the brand-new helper into working shape!',
        es: 'Cargaste las piezas en sus transportadores, encontraste la palabra exacta de inicio en la receta, uniste las dos mitades del constructor, encadenaste los bloques, avanzaste paso a paso por la cinta y doblaste la nueva herramienta hasta darle su forma funcional.',
      },
      process: {
        en: 'You drove the full translation workflow: loading amino-acid carriers supplied accurate building blocks, start-site scanning aligned the reading frame, full assembly enabled chain elongation and rhythmic stepping, and assisted folding finished the active enzyme.',
        es: 'Completaste todo el flujo de la traducción: cargar los transportadores aseguró piezas exactas, la búsqueda del inicio fijó el marco de lectura, el montaje completo permitió unir la cadena y avanzar paso a paso, y el plegado asistido terminó la enzima activa.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Load Building Blocks Onto Carriers', es: '1. Cargar bloques en sus transportadores' },
          process: { en: '1. Carrier Charging (Matching Building Blocks)', es: '1. Carga de transportadores (emparejamiento)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to match each amino-acid building block onto its exact carrier tray.',
            es: 'Usa Activar / cambiar [3] para colocar cada bloque de construcción en su transportador correspondiente.',
          },
          process: {
            en: 'Process: amino-acid charging. Use Trigger Step [3] to pair each amino acid with its matching carrier using cell energy so translation has accurate supplies ready.',
            es: 'Proceso: carga de aminoácidos. Usa Ejecutar paso [3] para emparejar cada aminoácido con su transportador exacto usando energía, preparando los suministros para la traducción.',
          },
        },
        compartment: {
          simple: { en: 'Workshop Floor · Supply Trays', es: 'Zona de montaje · Bandejas de piezas' },
          process: { en: 'Cytosol · Amino-Acid Charging', es: 'Citosol · Carga de suministros' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to load building blocks onto their carriers.',
            es: 'Pulsa [3] para Activar / cambiar y cargar las piezas en los transportadores.',
          },
          process: {
            en: 'Trigger Step [3] ensures every carrier holds the right building block before reading begins in step 2.',
            es: 'Ejecutar paso [3] garantiza que cada transportador lleve el aminoácido correcto antes de leer el mensaje en el paso 2.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Matching each block to its exact carrier is like labeling spice jars correctly—if a jar is mislabeled, every dish goes wrong!',
            es: 'Emparejar cada bloque con su transportador es como etiquetar bien los frascos de cocina: si uno se confunde, toda la receta sale mal.',
          },
          process: {
            en: 'Accurate carrier charging establishes the genetic code’s fidelity, directly feeding the assembly steps that follow.',
            es: 'La carga precisa asegura la fidelidad del código genético y abastece directamente los pasos de ensamblaje siguientes.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Find the Exact Starting Word', es: '2. Buscar la palabra exacta de inicio' },
          process: { en: '2. Start-Signal Scanning (Frame Alignment)', es: '2. Búsqueda de la señal de inicio' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to slide the bottom builder half along the ribbon until it locks onto the exact START mark.',
            es: 'Usa Conectar [2] para deslizar la mitad inferior del constructor por la cinta hasta encajar en la marca exacta de INICIO.',
          },
          process: {
            en: 'Process: start-site scanning. Use Assemble / Link [2] to scan the message and lock onto the start signal, setting the exact reading frame for full unit assembly next.',
            es: 'Proceso: rastreo de inicio. Usa Ensamblar / unir [2] para recorrer el mensaje y fijar la señal de partida, estableciendo el marco exacto antes del montaje completo.',
          },
        },
        compartment: {
          simple: { en: 'Protein Builder · Start Search', es: 'Constructor · Búsqueda del inicio' },
          process: { en: 'Cytosol · Start-Site Scanning', es: 'Citosol · Rastreo de inicio' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to lock onto the starting mark on the ribbon.',
            es: 'Pulsa [2] para Conectar y fijar el punto exacto donde empieza la receta.',
          },
          process: {
            en: 'Assemble / Link [2] aligns the first carrier at the start mark so the full assembly unit can lock together in step 3.',
            es: 'Ensamblar / unir [2] fija la primera pieza en el inicio para que la unidad completa pueda acoplarse en el paso 3.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Reading three-letter words from the wrong starting letter turns a clear sentence into gibberish, so finding START is crucial.',
            es: 'Si empiezas a leer palabras desde la letra equivocada el mensaje pierde todo sentido, por eso hallar el inicio es esencial.',
          },
          process: {
            en: 'Locking onto the start signal establishes the reading frame that connects message scanning to accurate chain assembly.',
            es: 'Fijar la señal de inicio establece el marco de lectura que une el rastreo del mensaje con la construcción precisa de la cadena.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Snap the Full Builder Together', es: '3. Encajar las dos mitades del constructor' },
          process: { en: '3. Full Assembly-Unit Locking', es: '3. Montaje de la unidad completa' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to snap the larger top half onto the bottom half so the protein builder is ready to work.',
            es: 'Usa Conectar [2] para acoplar la mitad superior sobre la inferior y dejar listo el constructor de proteínas.',
          },
          process: {
            en: 'Process: translation initiation completion. Use Assemble / Link [2] to join both assembly halves into one active unit so chain-building bonds can form in step 4.',
            es: 'Proceso: cierre del inicio de traducción. Usa Ensamblar / unir [2] para acoplar ambas mitades en una unidad activa capaz de unir piezas en el paso 4.',
          },
        },
        compartment: {
          simple: { en: 'Protein Builder · Full Setup', es: 'Constructor · Montaje completo' },
          process: { en: 'Cytosol · Full Unit Assembly', es: 'Citosol · Unidad ensamblada' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to snap both halves of the builder together.',
            es: 'Pulsa [2] para Conectar y unir las dos mitades del constructor.',
          },
          process: {
            en: 'Assemble / Link [2] completes the working workbench needed to forge links between building blocks next.',
            es: 'Ensamblar / unir [2] completa el banco de trabajo necesario para formar enlaces entre bloques en la siguiente etapa.',
          },
        },
        biologyNote: {
          simple: {
            en: 'A protein builder has two halves—one reads the recipe while the other snaps the building blocks together.',
            es: 'El constructor tiene dos mitades: una lee las instrucciones mientras la otra va encajando las piezas entre sí.',
          },
          process: {
            en: 'Joining both halves aligns the reading slot with the joining chamber, transitioning directly from initiation to elongation.',
            es: 'Unir ambas mitades alinea la lectura con la cámara de enlace y marca el paso directo del inicio a la elongación.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Snap Building Blocks Into a Chain', es: '4. Unir los bloques en una cadena' },
          process: { en: '4. Chain Elongation (Linking Amino Acids)', es: '4. Elongación de la cadena (unión de aminoácidos)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to link each incoming building block solidly onto the growing protein string.',
            es: 'Usa Activar / cambiar [3] para unir firmemente cada bloque nuevo a la cadena de proteína que está creciendo.',
          },
          process: {
            en: 'Process: peptide-bond formation. Use Trigger Step [3] to chemically link adjacent amino acids inside the assembly unit so the chain grows before stepping forward.',
            es: 'Proceso: formación de enlaces proteicos. Usa Ejecutar paso [3] para unir químicamente cada aminoácido nuevo a la cadena antes de avanzar al siguiente paso.',
          },
        },
        compartment: {
          simple: { en: 'Protein Builder · Linking Core', es: 'Constructor · Centro de unión' },
          process: { en: 'Cytosol · Chain Elongation', es: 'Citosol · Enlace de cadena' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to snap the new block onto the chain.',
            es: 'Pulsa [3] para Activar / cambiar y unir la nueva pieza a la cadena.',
          },
          process: {
            en: 'Trigger Step [3] adds the next link in the protein chain, setting up the forward shift in step 5.',
            es: 'Ejecutar paso [3] añade un nuevo eslabón a la cadena y deja todo listo para avanzar en el paso 5.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Each click adds one strong link to the string, building an entire working cell tool piece by piece.',
            es: 'Cada unión añade un eslabón fuerte a la cadena, construyendo pieza a pieza una herramienta celular completa.',
          },
          process: {
            en: 'Link formation transfers the growing chain onto the new amino acid, immediately requiring a shift along the message.',
            es: 'Cada enlace transfiere la cadena en crecimiento al nuevo aminoácido y exige enseguida avanzar un tramo sobre el mensaje.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Slide Forward to Read the Next Word', es: '5. Avanzar para leer la siguiente instrucción' },
          process: { en: '5. Stepwise Translocation (Advancing the Frame)', es: '5. Avance paso a paso (translocación)' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to advance the builder one exact step along the ribbon until the STOP sign appears.',
            es: 'Usa Mover / entregar [5] para hacer avanzar el constructor un paso exacto por la cinta hasta llegar a la señal de FIN.',
          },
          process: {
            en: 'Process: rhythmic advancement. Use Route / Deliver [5] to shift the assembly unit exactly one coding triplet forward, clearing space for the next block until release.',
            es: 'Proceso: avance rítmico. Usa Transportar carga [5] para desplazar la unidad exactamente un tramo adelante y liberar espacio hasta completar y soltar la cadena.',
          },
        },
        compartment: {
          simple: { en: 'Protein Builder · Reading Step', es: 'Constructor · Avance en la cinta' },
          process: { en: 'Cytosol · Message Advancement', es: 'Citosol · Avance sobre el mensaje' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to step forward and release the finished chain.',
            es: 'Pulsa [5] para Mover / entregar, avanzar por la cinta y soltar la cadena lista.',
          },
          process: {
            en: 'Route / Deliver [5] advances cleanly by one step at a time, delivering the finished chain to folding in step 6.',
            es: 'Transportar carga [5] avanza con precisión paso a paso y entrega la cadena terminada al plegado del paso 6.',
          },
        },
        biologyNote: {
          simple: {
            en: 'A steady click-click ratchet moves the ribbon forward one word at a time so the builder never skips a beat.',
            es: 'Un avance rítmico corre la cinta exactamente una instrucción cada vez para que el constructor nunca pierda el compás.',
          },
          process: {
            en: 'Exact step-by-step shifting preserves the reading frame and ends with chain release into the folding stage.',
            es: 'El desplazamiento exacto conserva el marco de lectura y culmina al liberar la cadena hacia la etapa de plegado.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Fold the Finished Chain Into a Working Tool', es: '6. Doblar la cadena en una herramienta útil' },
          process: { en: '6. Post-Synthesis Folding (Enzyme Activation)', es: '6. Plegado posterior a la síntesis' },
        },
        objective: {
          simple: {
            en: 'Use Shape Helper [4] to guide the floppy new string into its crisp, active 3D tool shape!',
            es: 'Usa Dar forma [4] para guiar la cadena recién salida hasta que adopte su forma 3D funcional.',
          },
          process: {
            en: 'Process: assisted cytosolic folding. Use Guide Folding [4] to shield exposed regions and fold the newly released chain into an active functional enzyme.',
            es: 'Proceso: plegado asistido. Usa Guiar plegado [4] para proteger las zonas inestables y doblar la cadena recién liberada en una enzima funcional.',
          },
        },
        compartment: {
          simple: { en: 'Workshop · Folding Cradle', es: 'Zona de montaje · Cuna de plegado' },
          process: { en: 'Cytosol · Enzyme Folding', es: 'Citosol · Plegado enzimático' },
        },
        hint: {
          simple: {
            en: 'Press [4] for Shape Helper to fold the brand-new protein into working shape!',
            es: 'Pulsa [4] para Dar forma y terminar de doblar la nueva proteína.',
          },
          process: {
            en: 'Guide Folding [4] completes the pathway from genetic message to active working protein.',
            es: 'Guiar plegado [4] cierra el recorrido desde el mensaje genético hasta la proteína activa.',
          },
        },
        biologyNote: {
          simple: {
            en: 'A freshly made string is just raw yarn until a folding helper shapes it into an active enzyme ready to help the cell.',
            es: 'Una cadena recién hecha es solo un hilo suelto hasta que una asistente le da forma de herramienta lista para trabajar.',
          },
          process: {
            en: 'Guided folding prevents newly translated chains from clumping, turning linear amino-acid sequences into living cellular machinery.',
            es: 'El plegado guiado evita que las cadenas nuevas se apelmacen y transforma secuencias lineales en maquinaria celular activa.',
          },
        },
      },
    ],
  },

  'the-protein-that-got-lost': {
    subtitle: {
      simple: {
        en: 'Address Tags · Remove Bad Tag → Pair Mail Carrier → Enter Control → Enter Powerhouse → Return Escapee',
        es: 'Etiquetas · Quitar error → Unir mensajero → Entrar al control → Entrar a la central → Devolver al taller',
      },
      process: {
        en: 'Protein Sorting · Clear Defect → Control Import → Gate Release → Energy-Plant Import → Workshop Retrieval',
        es: 'Direccionamiento · Limpiar error → Importación al control → Liberación → Entrada a energía → Retorno al taller',
      },
    },
    completionSummary: {
      simple: {
        en: 'You cleared away a garbled address sticker, paired a lost worker with its Control Center mail carrier, delivered it safely inside, guided a powerhouse helper through its double wall, and returned an escaped workshop helper home!',
        es: 'Quitaste una etiqueta defectuosa, emparejaste a una trabajadora perdida con su mensajero hacia el centro de control, la entregaste adentro, guiaste a otra hacia la central de energía y devolviste al taller a la ayudante que se había escapado.',
      },
      process: {
        en: 'You restored full cellular sorting: clearing a corrupted routing signal prevented misdelivery, nuclear import and gated release restored control-center workers, double-membrane import stocked the energy generator, and retrograde retrieval returned escaped workshop helpers.',
        es: 'Restauraste todo el sistema de clasificación: eliminar la señal dañada evitó desvíos, la importación nuclear repuso personal en el centro de control, la entrada de doble membrana abasteció al generador de energía y el retorno devolvió al taller a la guía extraviada.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Scrape Off the Broken Address Tag', es: '1. Quitar la etiqueta de dirección dañada' },
          process: { en: '1. Clearing Corrupted Routing Signals', es: '1. Retiro de la señal de ruta defectuosa' },
        },
        objective: {
          simple: {
            en: 'Use Clean & Recycle [6] to remove the garbled tag sending this protein to the wrong room.',
            es: 'Usa Limpiar y reciclar [6] para retirar la etiqueta dañada que estaba mandando esta proteína al lugar equivocado.',
          },
          process: {
            en: 'Process: quality sorting. Use Break Down & Recycle [6] to strip away the misrouting defect so the true destination label becomes readable in step 2.',
            es: 'Proceso: depuración de rutas. Usa Desmontar y reciclar [6] para eliminar el fragmento defectuoso y dejar visible la etiqueta real para el paso 2.',
          },
        },
        compartment: {
          simple: { en: 'Cell Hallway · Wrong Address', es: 'Pasillo celular · Dirección errónea' },
          process: { en: 'Cytosol · Misrouted Protein', es: 'Citosol · Proteína desviada' },
        },
        hint: {
          simple: {
            en: 'Press [6] for Clean & Recycle to remove the broken address patch.',
            es: 'Pulsa [6] para Limpiar y reciclar y quitar la etiqueta estropeada.',
          },
          process: {
            en: 'Break Down & Recycle [6] clears the false routing cue so the genuine mail carrier can recognize the protein next.',
            es: 'Desmontar y reciclar [6] elimina la señal falsa para que el transportador adecuado la reconozca a continuación.',
          },
        },
        biologyNote: {
          simple: {
            en: 'A single smudged letter on a shipping label can send a package across town to the wrong building.',
            es: 'Una sola letra borrosa en una etiqueta de envío puede mandar un paquete al edificio equivocado.',
          },
          process: {
            en: 'Protein sorting depends on short readable address segments; removing faulty cues restores accurate organelle delivery.',
            es: 'La clasificación celular depende de etiquetas legibles; retirar señales defectuosas devuelve la precisión al reparto.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Pair With the Control Center Mail Carrier', es: '2. Emparejar con el mensajero del centro de control' },
          process: { en: '2. Nuclear Import Recognition', es: '2. Reconocimiento para importación nuclear' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to match the protein’s Control Center label with its mail-carrier escort.',
            es: 'Usa Conectar [2] para unir la etiqueta del centro de control con el mensajero que puede llevarla adentro.',
          },
          process: {
            en: 'Process: nuclear import targeting. Use Assemble / Link [2] to bind the nuclear address tag to its import escort so it can cross the control-center gate next.',
            es: 'Proceso: direccionamiento nuclear. Usa Ensamblar / unir [2] para acoplar la etiqueta nuclear con su escolta de entrada y preparar el cruce por la compuerta.',
          },
        },
        compartment: {
          simple: { en: 'Outside Control Center · Mail Pickup', es: 'Fuera del centro de control · Recogida' },
          process: { en: 'Cytosol · Nuclear Import Tagging', es: 'Citosol · Etiqueta de entrada nuclear' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to link the protein with its mail carrier.',
            es: 'Pulsa [2] para Conectar y emparejar la proteína con su mensajero.',
          },
          process: {
            en: 'Assemble / Link [2] forms the escorted import complex needed to pass through the doorway in step 3.',
            es: 'Ensamblar / unir [2] forma el conjunto escoltado necesario para cruzar la compuerta en el paso 3.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Workers heading into the Control Center carry a special "VIP pass" tag that their escort reads right away.',
            es: 'Las trabajadoras que van al centro de control llevan un pase especial que su mensajero reconoce al instante.',
          },
          process: {
            en: 'Import escorts bridge cytosolic proteins and nuclear gates, ensuring only authorized personnel enter the DNA zone.',
            es: 'Los escoltas de importación conectan el exterior con las compuertas nucleares para que solo entre personal autorizado.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Carry Inside & Release at the Desk', es: '3. Cruzar la puerta y soltarla adentro' },
          process: { en: '3. Gated Nuclear Entry & Cargo Release', es: '3. Cruce de compuerta y liberación interna' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to pass through the Control Center doorway and drop off the worker inside.',
            es: 'Usa Mover / entregar [5] para cruzar la puerta del centro de control y dejar a la trabajadora en su puesto.',
          },
          process: {
            en: 'Process: directional nuclear import. Use Route / Deliver [5] to pass the escorted cargo through the gate and trigger one-way release inside the control center.',
            es: 'Proceso: importación nuclear direccional. Usa Transportar carga [5] para cruzar el paquete por la compuerta y soltarlo dentro sin que pueda volver atrás.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Inside Drop-Off', es: 'Centro de control · Entrega interna' },
          process: { en: 'Gene Control · Nuclear Entry', es: 'Control genético · Entrada nuclear' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to bring the worker inside and release it.',
            es: 'Pulsa [5] para Mover / entregar y soltar la proteína dentro del centro de control.',
          },
          process: {
            en: 'Route / Deliver [5] completes directional nuclear import so the carrier can recycle back outside.',
            es: 'Transportar carga [5] completa la entrada en un sentido y permite que el mensajero vuelva afuera a buscar más cargas.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Once inside, a helper taps the mail carrier so it lets go of the package and heads back out for the next delivery.',
            es: 'Al entrar, un aviso le indica al mensajero que suelte el paquete y vuelva afuera a recoger la siguiente entrega.',
          },
          process: {
            en: 'Energy-driven release inside the control center enforces one-way delivery and recycles import carriers efficiently.',
            es: 'La liberación impulsada por energía dentro del núcleo asegura entregas de un solo sentido y recicla los mensajeros.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Match the Powerhouse Entry Ticket', es: '4. Leer el boleto hacia la central de energía' },
          process: { en: '4. Energy-Generator Targeting & Docking', es: '4. Direccionamiento al generador de energía' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to dock the energy worker’s ticket onto the Powerhouse’s outer entry gate.',
            es: 'Usa Conectar [2] para encajar el boleto de la trabajadora energética en la puerta de entrada de la central.',
          },
          process: {
            en: 'Process: organelle entry docking. Use Assemble / Link [2] to recognize the energy-plant routing tag and align the protein across its outer and inner gates for pull-through next.',
            es: 'Proceso: acoplamiento al generador. Usa Ensamblar / unir [2] para reconocer la etiqueta de destino energético y alinear la proteína frente a las compuertas de entrada.',
          },
        },
        compartment: {
          simple: { en: 'Powerhouse · Outer Gate', es: 'Central de energía · Puerta exterior' },
          process: { en: 'Energy Generator · Import Gate', es: 'Generador de energía · Compuerta' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to dock the ticket at the Powerhouse door.',
            es: 'Pulsa [2] para Conectar y presentar el boleto en la puerta de la central.',
          },
          process: {
            en: 'Assemble / Link [2] aligns both membrane gates so step 5 can pull the chain inside and fold it.',
            es: 'Ensamblar / unir [2] alinea ambas puertas de membrana para que el paso 5 tire de la cadena adentro y la pliegue.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Powerhouses have two protective walls, so incoming workers slide in unfolded like thread through a needle.',
            es: 'Las centrales de energía tienen doble pared, así que las trabajadoras entran estiradas como un hilo pasando por una aguja.',
          },
          process: {
            en: 'Double-membrane import aligns outer and inner channels simultaneously, preparing powered entry into the core.',
            es: 'La entrada por doble membrana alinea ambos canales a la vez y prepara el paso motorizado hacia el centro del orgánulo.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Pull Inside & Fold the Powerhouse Helper', es: '5. Jalar adentro y plegar a la ayudante' },
          process: { en: '5. Powered Pull-In & Core Folding', es: '5. Tracción interna y plegado en el núcleo energético' },
        },
        objective: {
          simple: {
            en: 'Use Shape Helper [4] to pull the stretched chain all the way inside the Powerhouse and fold it into shape.',
            es: 'Usa Dar forma [4] para jalar la cadena estirada hasta el interior de la central y darle su forma funcional.',
          },
          process: {
            en: 'Process: import pull-in and folding. Use Guide Folding [4] to reel the protein across the inner boundary and fold it into its active form inside the energy core.',
            es: 'Proceso: tracción y plegado interno. Usa Guiar plegado [4] para introducir por completo la proteína a través de la pared interna y plegarla en su forma activa.',
          },
        },
        compartment: {
          simple: { en: 'Powerhouse · Inside Chamber', es: 'Central de energía · Cámara interior' },
          process: { en: 'Energy Generator · Core Folding', es: 'Generador de energía · Plegado interno' },
        },
        hint: {
          simple: {
            en: 'Press [4] for Shape Helper to pull the protein inside and fold it neatly.',
            es: 'Pulsa [4] para Dar forma, jalar la proteína adentro y doblarla bien.',
          },
          process: {
            en: 'Guide Folding [4] powers both inward import and functional folding inside the generator.',
            es: 'Guiar plegado [4] impulsa tanto la entrada definitiva como el plegado funcional dentro del generador.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Inside helpers act like a gentle winch—pulling the thread inside and folding it right away so it stays put.',
            es: 'Las asistentes del interior actúan como una polea suave: jalan el hilo hacia adentro y lo doblan enseguida para que no se salga.',
          },
          process: {
            en: 'Coupling inward pulling with immediate folding traps the protein inside its target compartment and restores catalytic work.',
            es: 'Combinar la tracción con el plegado inmediato asegura que la proteína quede en su destino y empiece a trabajar.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Send the Escaped Helper Back to the Workshop', es: '6. Devolver al taller a la ayudante escapada' },
          process: { en: '6. Retrograde Retrieval (Return-to-Sender)', es: '6. Recuperación retrógrada (devolución al taller)' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to spot the "Return to Workshop" tag and ship the stray helper back home!',
            es: 'Usa Mover / entregar [5] para leer la etiqueta «Devolver al taller» y mandar de regreso a la ayudante extraviada.',
          },
          process: {
            en: 'Process: retrograde retrieval. Use Route / Deliver [5] to capture the escaped workshop chaperone via its return tag and ship it backward from the sorting center to the workshop.',
            es: 'Proceso: recuperación retrógrada. Usa Transportar carga [5] para atrapar a la guía escapada mediante su etiqueta de retorno y devolverla desde el centro de empaque al taller.',
          },
        },
        compartment: {
          simple: { en: 'Return Route · Back to Workshop', es: 'Ruta de regreso · Hacia el taller' },
          process: { en: 'Sorting Center → Assembly Labyrinth', es: 'Centro de empaque → Taller' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to return the escaped helper home!',
            es: 'Pulsa [5] para Mover / entregar y devolver al taller a la ayudante escapada.',
          },
          process: {
            en: 'Route / Deliver [5] closes the retrieval loop so the protein workshop never runs out of folding guides.',
            es: 'Transportar carga [5] cierra el ciclo de retorno para que el taller nunca se quede sin guías de plegado.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Workshop helpers wear a special "Return to Sender" badge—if they drift out by accident, a return shuttle brings them right back.',
            es: 'Las ayudantes del taller llevan una etiqueta de «Devolver al remitente»: si salen por descuido, un envío de regreso las trae de vuelta.',
          },
          process: {
            en: 'Two-way vesicular traffic balances forward shipping with backward retrieval, keeping every compartment stocked with its own residents.',
            es: 'El tráfico vesicular en ambos sentidos equilibra los envíos hacia afuera con las devoluciones para que cada zona conserve su equipo.',
          },
        },
      },
    ],
  },

  'folding-under-pressure': {
    subtitle: {
      simple: {
        en: 'Protein Workshop · Overload Alarm → Call Helpers → Pause Arrivals → Untangle → Lock Shape → Clear Ruined',
        es: 'Taller de proteínas · Alarma → Pedir refuerzos → Pausar llegadas → Desenredar → Fijar forma → Limpiar',
      },
      process: {
        en: 'Folding-Stress Response · Stress Sensing → Boost Capacity → Slow Influx → Guided Folding → Bond Locking → Clearance',
        es: 'Respuesta al estrés · Detección → Más capacidad → Frenar llegadas → Plegado guiado → Enlaces → Despeje',
      },
    },
    completionSummary: {
      simple: {
        en: 'You sounded the workshop overload alarm, ordered extra folding helpers, tapped the brake on new incoming chains, untangled salvageable knots, locked their sturdy shape, and cleared away the ruined clumps before the workshop jammed!',
        es: 'Activaste la alarma de sobrecarga del taller, pediste más asistentes de plegado, frenaste un momento la llegada de cadenas nuevas, desenredaste los grumos salvables, fijaste su forma estable y retiraste los restos irreparables a tiempo.',
      },
      process: {
        en: 'You balanced the full folding-stress response: detecting unfolded overload triggered both extra chaperone production and a temporary synthesis brake, giving folding guides and bridge-locking enzymes room to restore native proteins while disposal cleared irreparable aggregates.',
        es: 'Equilibraste toda la respuesta al estrés de plegado: detectar el atasco activó tanto refuerzos de plegado como una pausa temporal en las llegadas, dando margen para rescatar las proteínas salvables, fijar sus puentes internos y retirar los restos irreparables.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Sound the Workshop Overload Alarm', es: '1. Activar la alarma de taller saturado' },
          process: { en: '1. Folding-Stress Sensing (Overload Detection)', es: '1. Detección de estrés de plegamiento' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to pair the overload sensors on the workshop wall so the emergency plan starts.',
            es: 'Usa Conectar [2] para activar los sensores de sobrecarga en la pared del taller e iniciar el plan de emergencia.',
          },
          process: {
            en: 'Process: stress sensing. Use Assemble / Link [2] to pair the workshop’s overload sensors as folding helpers get pulled onto clumps, kicking off the capacity-expansion signal next.',
            es: 'Proceso: detección de sobrecarga. Usa Ensamblar / unir [2] para acoplar los sensores del taller al quedar libres por el atasco y disparar así el pedido de refuerzos.',
          },
        },
        compartment: {
          simple: { en: 'Protein Workshop · Alarm Panel', es: 'Taller de proteínas · Panel de alarma' },
          process: { en: 'Assembly Labyrinth · Stress Sensor', es: 'Taller de ensamblaje · Sensor de estrés' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to wake up the workshop overload alarm.',
            es: 'Pulsa [2] para Conectar y encender la alarma de sobrecarga del taller.',
          },
          process: {
            en: 'Assemble / Link [2] senses unfolded crowding and connects directly to the reinforcement signal in step 2.',
            es: 'Ensamblar / unir [2] detecta la acumulación de cadenas mal plegadas y activa la llamada de refuerzos del paso 2.',
          },
        },
        biologyNote: {
          simple: {
            en: 'When folding helpers get too busy rescuing tangled clumps, wall sensors automatically notice they are alone and ring the alarm.',
            es: 'Cuando las asistentes se ocupan rescatando grumos, los sensores de la pared notan que quedaron solos y hacen sonar la alarma.',
          },
          process: {
            en: 'Stress sensors continuously monitor free folding capacity, initiating adaptive responses before toxic clumps overwhelm the cell.',
            es: 'Los sensores vigilan en todo momento la capacidad disponible para activar una respuesta antes de que el atasco dañe la célula.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Call For Extra Folding Helpers', es: '2. Pedir más asistentes de plegado' },
          process: { en: '2. Capacity Expansion Signal (Calling Reinforcements)', es: '2. Señal de refuerzo (ampliar capacidad)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to edit and send the rush order asking the Control Center for more folding helpers.',
            es: 'Usa Activar / cambiar [3] para preparar y enviar el pedido urgente al centro de control pidiendo más asistentes de plegado.',
          },
          process: {
            en: 'Process: adaptive capacity boost. Use Trigger Step [3] to activate the emergency message that expands folding-helper production, pairing with the arrival brake in step 3.',
            es: 'Proceso: ampliación de capacidad. Usa Ejecutar paso [3] para activar el aviso urgente que pide más guías de plegado, en coordinación con el freno del paso 3.',
          },
        },
        compartment: {
          simple: { en: 'Protein Workshop · Rush Order', es: 'Taller de proteínas · Pedido urgente' },
          process: { en: 'Assembly Labyrinth · Reinforcement Signal', es: 'Taller · Señal de refuerzos' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to send out the rush order for more helpers.',
            es: 'Pulsa [3] para Activar / cambiar y mandar el pedido de más asistentes.',
          },
          process: {
            en: 'Trigger Step [3] boosts long-term folding capacity while step 3 buys immediate breathing room.',
            es: 'Ejecutar paso [3] aumenta la capacidad de plegado mientras el paso 3 da un respiro inmediato.',
          },
        },
        biologyNote: {
          simple: {
            en: 'The workshop keeps a ready-to-go emergency memo right on hand so it can call for reinforcements in seconds.',
            es: 'El taller tiene siempre a mano un mensaje de emergencia listo para activarse en segundos y pedir refuerzos.',
          },
          process: {
            en: 'Local message activation rapidly instructs the control center to manufacture more folding guides and expand workshop space.',
            es: 'Activar este aviso rápido ordena al centro de control fabricar más guías de plegado y ampliar el taller.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Hit Pause on New Arrivals', es: '3. Pausar un momento las llegadas nuevas' },
          process: { en: '3. Temporary Synthesis Brake (Slowing Influx)', es: '3. Freno temporal de llegadas (pausa de síntesis)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to tap the traffic brake and slow down new chains pouring into the crowded workshop.',
            es: 'Usa Activar / cambiar [3] para activar el freno y reducir la entrada de cadenas nuevas mientras se despeja el taller.',
          },
          process: {
            en: 'Process: influx braking. Use Trigger Step [3] to temporarily slow general protein synthesis so folding helpers can catch up on the backlog in step 4.',
            es: 'Proceso: freno de entrada. Usa Ejecutar paso [3] para desacelerar temporalmente la síntesis general y dar margen para resolver el atasco en el paso 4.',
          },
        },
        compartment: {
          simple: { en: 'Protein Workshop · Traffic Brake', es: 'Taller de proteínas · Freno de entrada' },
          process: { en: 'Assembly Labyrinth · Influx Brake', es: 'Taller · Control de flujo' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to slow new arrivals until the jam clears.',
            es: 'Pulsa [3] para Activar / cambiar y frenar la llegada de piezas nuevas.',
          },
          process: {
            en: 'Trigger Step [3] cuts incoming load immediately so untangling in step 4 can succeed without fresh crowding.',
            es: 'Ejecutar paso [3] reduce de golpe la carga entrante para que el rescate del paso 4 funcione sin nuevos atascos.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Just like closing an entry ramp during a traffic jam, pausing new arrivals lets workers clear the pileup first.',
            es: 'Igual que cerrar el acceso a una autopista atascada, pausar nuevas entradas permite despejar primero el embotellamiento.',
          },
          process: {
            en: 'Temporary synthesis slowdown protects workshop capacity while still allowing emergency stress-response helpers to be made.',
            es: 'Frenar temporalmente la síntesis general protege el taller sin impedir que se fabriquen las guías de emergencia.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Untangle the Sticky Protein Knots', es: '4. Desenredar los grumos salvables' },
          process: { en: '4. Assisted Refolding & Disaggregation', es: '4. Replegado asistido y rescate' },
        },
        objective: {
          simple: {
            en: 'Use Shape Helper [4] to gently pull apart the tangled proteins and guide them back into clean folds.',
            es: 'Usa Dar forma [4] para separar con cuidado las proteínas enredadas y volver a plegarlas bien.',
          },
          process: {
            en: 'Process: chaperone refolding. Use Guide Folding [4] to shield exposed sticky patches and restore proper 3D folding so internal bridges can lock in step 5.',
            es: 'Proceso: replegado asistido. Usa Guiar plegado [4] para cubrir zonas pegajosas y recuperar la forma 3D antes de fijar sus puentes internos en el paso 5.',
          },
        },
        compartment: {
          simple: { en: 'Protein Workshop · Rescue Bench', es: 'Taller de proteínas · Mesa de rescate' },
          process: { en: 'Assembly Labyrinth · Refolding', es: 'Taller · Replegado guiado' },
        },
        hint: {
          simple: {
            en: 'Press [4] for Shape Helper to untangle and refold the clumped proteins.',
            es: 'Pulsa [4] para Dar forma y desenredar las proteínas salvables.',
          },
          process: {
            en: 'Guide Folding [4] rescues salvageable chains now that the arrival brake lowered workshop pressure.',
            es: 'Guiar plegado [4] rescata las cadenas salvables aprovechando el respiro que dio el freno anterior.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Heat makes proteins unfold and stick together like overcooked noodles—folding helpers keep them apart until they fold right.',
            es: 'El calor hace que las proteínas se desplieguen y se peguen entre sí; las asistentes las separan hasta que recuperan su forma.',
          },
          process: {
            en: 'Refolding cycles use energy to loosen misfolded traps and give proteins another chance to reach their stable native state.',
            es: 'Los ciclos de replegado usan energía para deshacer enredos y dar a las proteínas otra oportunidad de alcanzar su forma estable.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Lock the Sturdy Shape With Fasteners', es: '5. Fijar la forma con broches internos' },
          process: { en: '5. Internal Bridge Stabilization', es: '5. Estabilización mediante puentes internos' },
        },
        objective: {
          simple: {
            en: 'Use Shape Helper [4] to undo crooked fasteners and snap the right internal bridges to lock the 3D shape.',
            es: 'Usa Dar forma [4] para corregir los broches torcidos y fijar los puentes internos que sostienen la forma 3D.',
          },
          process: {
            en: 'Process: structural bridge locking. Use Guide Folding [4] to reshuffle mismatched internal bonds into correct stabilizing links so finished proteins can leave safely.',
            es: 'Proceso: corrección de puentes internos. Usa Guiar plegado [4] para reordenar los enlaces mal cerrados y dejar firme la estructura antes de despejar los desechos.',
          },
        },
        compartment: {
          simple: { en: 'Protein Workshop · Finishing Station', es: 'Taller de proteínas · Estación de acabado' },
          process: { en: 'Assembly Labyrinth · Bond Locking', es: 'Taller · Estabilización estructural' },
        },
        hint: {
          simple: {
            en: 'Press [4] for Shape Helper to lock the internal bridges cleanly.',
            es: 'Pulsa [4] para Dar forma y cerrar bien los broches internos.',
          },
          process: {
            en: 'Guide Folding [4] stabilizes rescued proteins so only truly broken remnants remain for clearance in step 6.',
            es: 'Guiar plegado [4] estabiliza las proteínas rescatadas para que en el paso 6 solo queden los restos irreparables.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Strong internal bridges act like safety pins holding a folded jacket in shape even in harsh conditions outside the cell.',
            es: 'Los puentes internos actúan como broches firmes que mantienen estable la proteína incluso fuera de la célula.',
          },
          process: {
            en: 'Correcting mismatched chemical bridges locks native 3D architecture and completes folding quality control.',
            es: 'Corregir los puentes químicos mal conectados fija la arquitectura 3D y completa el control de calidad del plegado.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Clear Out the Ruined Clumps', es: '6. Retirar los restos que ya no sirven' },
          process: { en: '6. Quality-Control Clearance (Export to Disposal)', es: '6. Despeje por control de calidad' },
        },
        objective: {
          simple: {
            en: 'Use Clean & Recycle [6] to send hopelessly broken clumps out of the workshop for recycling!',
            es: 'Usa Limpiar y reciclar [6] para sacar del taller los grumos irreparables y mandarlos a reciclaje.',
          },
          process: {
            en: 'Process: workshop-associated disposal. Use Break Down & Recycle [6] to eject irreparably misfolded proteins out for breakdown, restoring healthy workshop balance.',
            es: 'Proceso: eliminación desde el taller. Usa Desmontar y reciclar [6] para expulsar hacia el reciclaje las proteínas irreparables y devolver el equilibrio al taller.',
          },
        },
        compartment: {
          simple: { en: 'Protein Workshop · Cleanup Chute', es: 'Taller de proteínas · Salida de limpieza' },
          process: { en: 'Assembly Labyrinth · Quality Clearance', es: 'Taller · Despeje de calidad' },
        },
        hint: {
          simple: {
            en: 'Press [6] for Clean & Recycle to clear the ruined clumps out of the workshop!',
            es: 'Pulsa [6] para Limpiar y reciclar y despejar los restos dañados.',
          },
          process: {
            en: 'Break Down & Recycle [6] completes stress recovery by removing clogs that cannot be refolded.',
            es: 'Desmontar y reciclar [6] cierra la recuperación retirando las piezas que ya no admiten replegado.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Knowing when to stop fixing and recycle a ruined part keeps the whole workshop moving smoothly.',
            es: 'Saber cuándo dejar de reparar una pieza y reciclarla mantiene todo el taller funcionando sin atascos.',
          },
          process: {
            en: 'Targeted clearance links folding quality control directly to protein recycling, preventing stress from turning fatal.',
            es: 'La eliminación selectiva enlaza el control de calidad del plegado con el reciclaje y evita que el estrés se vuelva letal.',
          },
        },
      },
    ],
  },

  'package-outside-world': {
    subtitle: {
      simple: {
        en: 'Shipping Route · Pack Bubble → Return Strays → Add Sugar Tags → Walk Highway → Latch Hooks → Release Outside',
        es: 'Ruta de envíos · Empacar → Devolver guías → Etiquetar → Caminar por rieles → Enganchar → Liberar fuera',
      },
      process: {
        en: 'Secretory Pathway · Export Packaging → Return Traffic → Surface Tagging → Track Transport → Docking → Secretion',
        es: 'Vía secretora · Empaquetado → Retorno → Etiquetado → Transporte por rieles → Acoplamiento → Secreción',
      },
    },
    completionSummary: {
      simple: {
        en: 'You packed fresh cargo into a bubble at the workshop, sent stray helpers back home, added finishing sugar tags at the Packing Hub, walked the parcel along internal highways, latched onto the outer skin, and released the message outside!',
        es: 'Empacaste la carga en una burbuja de envío, devolviste al taller a las ayudantes extraviadas, añadiste etiquetas de azúcar en el centro de envíos, llevaste el paquete por las autopistas internas, lo enganchaste en la envoltura y liberaste el mensaje al exterior.',
      },
      process: {
        en: 'You coordinated the entire secretory transport chain: forward vesicular budding moved cargo to the sorting center while return traffic preserved workshop residents, maturation labeled the cargo, motor transport hauled it along internal tracks, and docking drove regulated secretion.',
        es: 'Coordinaste toda la cadena secretora: el empaquetado vesicular llevó la carga al centro de clasificación mientras el tráfico de retorno conservó el equipo del taller, la maduración etiquetó el envío, los motores lo desplazaron por los rieles y el acoplamiento culminó en la secreción regulada.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Pack the Cargo Into a Delivery Bubble', es: '1. Empacar la carga en una burbuja de envío' },
          process: { en: '1. Forward Vesicular Packaging (Export Budding)', es: '1. Empaquetado vesicular de salida' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to wrap the finished cargo in a sturdy outgoing coat and pinch off a delivery bubble.',
            es: 'Usa Conectar [2] para envolver la carga lista en una cubierta resistente y formar una burbuja de envío.',
          },
          process: {
            en: 'Process: forward vesicular budding. Use Assemble / Link [2] to assemble an export coat around workshop cargo so it buds off toward the sorting center.',
            es: 'Proceso: gemación vesicular de salida. Usa Ensamblar / unir [2] para cubrir la carga con su envoltura de exportación y enviarla hacia el centro de clasificación.',
          },
        },
        compartment: {
          simple: { en: 'Protein Workshop · Packing Bay', es: 'Taller de proteínas · Zona de empaque' },
          process: { en: 'Assembly Labyrinth · Export Site', es: 'Taller · Zona de salida' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to coat and pack the outgoing bubble.',
            es: 'Pulsa [2] para Conectar y formar la burbuja de envío.',
          },
          process: {
            en: 'Assemble / Link [2] buds export carriers from the workshop, starting the forward leg of vesicular traffic.',
            es: 'Ensamblar / unir [2] desprende los paquetes de salida del taller e inicia el tramo de ida del tráfico vesicular.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Instead of floating loose, proteins travel inside tiny membrane bubbles so they stay safe and sorted.',
            es: 'En lugar de flotar sueltas, las proteínas viajan dentro de pequeñas burbujas de membrana para mantenerse seguras y ordenadas.',
          },
          process: {
            en: 'Coated budding selects only folded cargo for forward shipment, connecting workshop production directly to the sorting center.',
            es: 'El empaquetado con cubierta selecciona solo carga bien plegada y enlaza el taller directamente con el centro de clasificación.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Return Stray Workshop Helpers', es: '2. Devolver al taller a las ayudantes escapadas' },
          process: { en: '2. Retrograde Recycling (Balanced Return Traffic)', es: '2. Tráfico de retorno (equilibrio del taller)' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to send a return bubble carrying escaped workshop workers back home.',
            es: 'Usa Mover / entregar [5] para mandar una burbuja de regreso con las ayudantes del taller que se colaron en el envío.',
          },
          process: {
            en: 'Process: retrograde vesicular transport. Use Route / Deliver [5] to recycle escaped workshop enzymes back from the sorting entry so both compartments keep their own tools.',
            es: 'Proceso: transporte vesicular de retorno. Usa Transportar carga [5] para devolver al taller las enzimas escapadas y mantener equilibrados ambos compartimentos.',
          },
        },
        compartment: {
          simple: { en: 'Packing Hub · Return Lane', es: 'Centro de envíos · Carril de retorno' },
          process: { en: 'Sorting Center · Retrograde Lane', es: 'Centro de empaque · Ruta de retorno' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to send the return bubble back to the workshop.',
            es: 'Pulsa [5] para Mover / entregar y devolver las ayudantes al taller.',
          },
          process: {
            en: 'Route / Deliver [5] balances forward shipping with backward retrieval before surface maturation in step 3.',
            es: 'Transportar carga [5] compensa el flujo de ida devolviendo residentes del taller antes de la maduración del paso 3.',
          },
        },
        biologyNote: {
          simple: {
            en: 'A good delivery network always has return trucks—otherwise the workshop would soon run out of its own helpers and wrapping!',
            es: 'Una buena red de envíos siempre tiene viajes de regreso; si no, el taller se quedaría pronto sin herramientas ni envoltura.',
          },
          process: {
            en: 'Return vesicles recycle membranes and resident enzymes, sustaining continuous forward traffic through the sorting stacks.',
            es: 'Las vesículas de retorno reciclan membrana y enzimas residentes, sosteniendo el tráfico continuo hacia afuera.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Stamp Sugar Shipping Tags', es: '3. Colocar etiquetas de azúcar al envío' },
          process: { en: '3. Cargo Maturation & Sorting', es: '3. Maduración y clasificación de la carga' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to add finishing sugar branches and sort the package for outside delivery.',
            es: 'Usa Activar / cambiar [3] para añadir las ramas de azúcar finales y clasificar el paquete para salir de la célula.',
          },
          process: {
            en: 'Process: surface glycosylation and sorting. Use Trigger Step [3] to finish surface tags across the sorting layers and route the cargo into an outward secretory carrier.',
            es: 'Proceso: maduración de etiquetas y clasificación. Usa Ejecutar paso [3] para completar los marcadores de superficie y dirigir la carga a un paquete de secreción.',
          },
        },
        compartment: {
          simple: { en: 'Packing Hub · Tagging Trays', es: 'Centro de envíos · Bandejas de etiquetado' },
          process: { en: 'Sorting Center · Maturation Stacks', es: 'Centro de empaque · Capas de maduración' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to finish the sugar tags on the cargo.',
            es: 'Pulsa [3] para Activar / cambiar y terminar las etiquetas de envío.',
          },
          process: {
            en: 'Trigger Step [3] matures and sorts the cargo so highway motors can pick it up in step 4.',
            es: 'Ejecutar paso [3] completa la maduración y clasifica el paquete para que el motor de transporte lo recoja en el paso 4.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Each tray in the Packing Hub adds a different finishing touch—just like stops along a real assembly line.',
            es: 'Cada bandeja del centro de envíos da un acabado distinto, igual que las estaciones de una línea de empaque.',
          },
          process: {
            en: 'Layered sorting chambers sequentially refine cargo modifications and assign final shipping routes toward the cell boundary.',
            es: 'Las cámaras en capas refinan paso a paso las etiquetas y asignan la ruta final hacia la frontera celular.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Walk the Parcel Along the Highway', es: '4. Llevar el paquete por la autopista interna' },
          process: { en: '4. Directional Track Transport (Motor Hauling)', es: '4. Transporte dirigido por rieles internos' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to walk the loaded bubble swiftly along the cell’s internal track toward the outer skin.',
            es: 'Usa Mover / entregar [5] para llevar la burbuja cargada a paso firme por el riel interno hacia la envoltura exterior.',
          },
          process: {
            en: 'Process: motor-driven transport. Use Route / Deliver [5] to power a walking carrier along directional structural tracks, delivering the secretory parcel to the cell boundary.',
            es: 'Proceso: transporte motorizado. Usa Transportar carga [5] para impulsar el motor caminante por los rieles internos y acercar el paquete a la frontera celular.',
          },
        },
        compartment: {
          simple: { en: 'Internal Highway · Fast Lane', es: 'Autopista interna · Carril rápido' },
          process: { en: 'Structural Tracks · Outward Haul', es: 'Rutas internas · Traslado exterior' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to walk the parcel all the way to the outer skin.',
            es: 'Pulsa [5] para Mover / entregar y llevar el paquete hasta la envoltura exterior.',
          },
          process: {
            en: 'Route / Deliver [5] bridges the sorting center and the outer boundary where docking happens in step 5.',
            es: 'Transportar carga [5] conecta el centro de empaque con la frontera celular donde ocurrirá el acoplamiento del paso 5.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Tiny walking motors spend a puff of energy with every single footstep, carrying packages much faster than drifting.',
            es: 'Los motores caminantes gastan una chispa de energía en cada paso y llevan paquetes mucho más rápido que flotando a la deriva.',
          },
          process: {
            en: 'Directional tracks give vesicular transport speed and precision, guiding cargo straight to dedicated docking zones.',
            es: 'Los rieles direccionales dan velocidad y puntería al transporte vesicular para llegar justo a las zonas de acoplamiento.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Latch Onto the Outer Skin Hooks', es: '5. Enganchar los cierres en la envoltura' },
          process: { en: '5. Vesicle Docking & Priming', es: '5. Acoplamiento y preparación de fusión' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to zip together the matching hooks on the bubble and the outer skin so it is ready to open.',
            es: 'Usa Conectar [2] para enlazar los ganchos de la burbuja con los de la envoltura exterior y dejarla lista para abrirse.',
          },
          process: {
            en: 'Process: membrane docking. Use Assemble / Link [2] to interlock matching tethers between the carrier and cell boundary, pulling both membranes tightly together for release next.',
            es: 'Proceso: acoplamiento de membrana. Usa Ensamblar / unir [2] para entrelazar los anclajes del paquete con la frontera celular y acercar ambas capas antes de liberar la carga.',
          },
        },
        compartment: {
          simple: { en: 'Outer Skin · Docking Hooks', es: 'Envoltura exterior · Ganchos de amarre' },
          process: { en: 'Cell Boundary · Docking Zone', es: 'Frontera celular · Zona de acoplamiento' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to latch the delivery bubble tightly onto the outer wall.',
            es: 'Pulsa [2] para Conectar y enganchar firme la burbuja a la pared exterior.',
          },
          process: {
            en: 'Assemble / Link [2] primes the docked carrier so the fusion trigger in step 6 opens it cleanly.',
            es: 'Ensamblar / unir [2] deja preparado el paquete para que la señal de fusión del paso 6 lo abra sin fugas.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Matching zippers make sure each bubble only opens at the exact right door—never in the wrong room!',
            es: 'Unos cierres que encajan entre sí aseguran que cada burbuja se abra solo en la puerta correcta y nunca en otra zona.',
          },
          process: {
            en: 'Docking and priming store mechanical tension right at the membrane, linking transport arrival directly to rapid secretion.',
            es: 'El acoplamiento acumula tensión justo en la frontera y conecta la llegada del transporte con una secreción rápida.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Open the Bubble & Release Outside', es: '6. Abrir la burbuja y liberar el envío afuera' },
          process: { en: '6. Regulated Secretion (Exocytosis)', es: '6. Secreción regulada (exocitosis)' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to trigger the quick burst that merges the bubble and releases the message outside the cell!',
            es: 'Usa Mover / entregar [5] para activar el pulso que funde la burbuja con la envoltura y libera el mensaje al exterior.',
          },
          process: {
            en: 'Process: regulated exocytosis. Use Route / Deliver [5] to trigger calcium-gated membrane fusion, releasing the mature cargo outside to communicate with neighboring cells.',
            es: 'Proceso: exocitosis regulada. Usa Transportar carga [5] para activar la fusión disparada por calcio y liberar la carga madura al exterior para avisar a otras células.',
          },
        },
        compartment: {
          simple: { en: 'Outer Skin · Release Point', es: 'Envoltura exterior · Punto de salida' },
          process: { en: 'Cell Boundary · Regulated Secretion', es: 'Frontera celular · Secreción regulada' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to open the bubble and ship the message out!',
            es: 'Pulsa [5] para Mover / entregar y liberar el mensaje fuera de la célula.',
          },
          process: {
            en: 'Route / Deliver [5] completes the secretory pathway by fusing the docked vesicle with the outer boundary.',
            es: 'Transportar carga [5] cierra la vía secretora al fusionar el paquete acoplado con la frontera celular.',
          },
        },
        biologyNote: {
          simple: {
            en: 'When the bubble fuses outward, its cargo spills safely outside without ever punching a hole in the cell’s skin.',
            es: 'Cuando la burbuja se abre hacia fuera, su contenido sale sin dejar jamás un agujero abierto en la envoltura de la célula.',
          },
          process: {
            en: 'Regulated exocytosis releases hormones, enzymes, and signals on demand while preserving boundary integrity.',
            es: 'La exocitosis regulada libera hormonas, enzimas y señales justo cuando se necesitan sin romper la frontera celular.',
          },
        },
      },
    ],
  },
};
