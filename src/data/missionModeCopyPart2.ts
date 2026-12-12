import type { MissionModeCopy } from './missionModeCopyPart1';

export const MISSION_MODE_COPY_PART_2: Record<string, MissionModeCopy> = {
  'the-message-from-outside': {
    subtitle: {
      simple: {
        en: 'Outer Skin · Fast Antenna → Internal Wave → Wake Switch + Growth Antenna → Blend Signals → Control Center',
        es: 'Envoltura exterior · Antena rápida → Ola interna → Encender relevo + Antena de crecimiento → Unir avisos → Control',
      },
      process: {
        en: 'Signal Transduction · Fast Relay → Signal Amplification → Growth Pathway → Crosstalk Integration → Gene Response',
        es: 'Transducción de señales · Relevo rápido → Amplificación → Ruta de crecimiento → Integración → Respuesta genética',
      },
    },
    completionSummary: {
      simple: {
        en: 'You woke up the fast surface antenna, turned one outside knock into a big wave of inner messengers, fired up the growth antenna beside it, blended both messages into one clear signal, and carried the final order into the Control Center!',
        es: 'Activaste la antena rápida de la superficie, convertiste un toque externo en una gran ola de mensajeros internos, encendiste la antena de crecimiento a su lado, combinaste ambos avisos en una sola señal clara y llevaste la orden final al centro de control.',
      },
      process: {
        en: 'You integrated two parallel signal-transduction pathways: fast receptor activation amplified internal messenger waves while growth-receptor pairing launched a sequential relay cascade; both routes converged before nuclear entry to coordinate gene regulation.',
        es: 'Integraste dos rutas paralelas de transducción: la recepción rápida amplificó olas de mensajeros internos mientras el receptor de crecimiento activó una cascada de relevos; ambas vías convergieron antes de entrar al centro de control para coordinar la respuesta génica.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Catch the Fast Hormone Knock', es: '1. Captar el aviso rápido en la superficie' },
          process: { en: '1. Fast Receptor Activation (Signal Coupling)', es: '1. Activación del receptor rápido (acoplamiento)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to latch the fast outside signal onto the surface antenna and wake its indoor runner.',
            es: 'Usa Conectar [2] para encajar la señal rápida del exterior en la antena y despertar a su mensajero interno.',
          },
          process: {
            en: 'Process: signal reception and relay coupling. Use Assemble / Link [2] to bind the outside hormone to its surface receptor and switch on its internal relay partner for amplification next.',
            es: 'Proceso: recepción y acoplamiento de señal. Usa Ensamblar / unir [2] para unir la señal externa al receptor y activar a su relevo interno antes de la amplificación.',
          },
        },
        compartment: {
          simple: { en: 'Outer Skin · Fast Antenna', es: 'Envoltura exterior · Antena rápida' },
          process: { en: 'Cell Boundary · Fast Reception', es: 'Frontera celular · Recepción rápida' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to switch on the fast antenna and its indoor runner.',
            es: 'Pulsa [2] para Conectar y activar la antena rápida junto a su corredor interno.',
          },
          process: {
            en: 'Assemble / Link [2] passes the outside cue across the boundary to trigger messenger amplification in step 2.',
            es: 'Ensamblar / unir [2] cruza el aviso externo hacia adentro para disparar la amplificación del paso 2.',
          },
        },
        biologyNote: {
          simple: {
            en: 'When an outside signal taps the antenna, it twists on the inside—waking up a relay runner waiting right below the skin.',
            es: 'Cuando la señal toca la antena, esta cambia de forma por dentro y despierta al relevo que esperaba bajo la envoltura.',
          },
          process: {
            en: 'Receptor activation translates external binding into an internal switch, directly linking reception to signal amplification.',
            es: 'La activación del receptor convierte una unión externa en un interruptor interno que enlaza recepción y amplificación.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Turn One Knock Into a Big Wave', es: '2. Multiplicar el aviso en una gran ola' },
          process: { en: '2. Second-Messenger Amplification', es: '2. Amplificación mediante mensajeros internos' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to fire off a burst of tiny indoor messengers spreading the alert fast.',
            es: 'Usa Activar / cambiar [3] para lanzar una oleada de pequeños mensajeros que extiendan el aviso por toda la zona.',
          },
          process: {
            en: 'Process: signal amplification. Use Trigger Step [3] to generate a rapid pulse of small internal messengers, multiplying one surface event to power downstream switches in step 3.',
            es: 'Proceso: amplificación de señal. Usa Ejecutar paso [3] para generar un pulso rápido de mensajeros internos que multiplique el aviso y active los relevos del paso 3.',
          },
        },
        compartment: {
          simple: { en: 'Just Inside Skin · Wave Generator', es: 'Bajo la envoltura · Generador de olas' },
          process: { en: 'Cell Boundary · Signal Amplification', es: 'Frontera celular · Amplificación' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to unleash the wave of indoor messengers.',
            es: 'Pulsa [3] para Activar / cambiar y lanzar la oleada de mensajeros internos.',
          },
          process: {
            en: 'Trigger Step [3] creates the internal messenger surge that unlocks the relay switch in step 3.',
            es: 'Ejecutar paso [3] produce el pulso interno que desbloquea el relevo del paso 3.',
          },
        },
        biologyNote: {
          simple: {
            en: 'One single message outside can spark hundreds of tiny sparks inside, so the whole cell hears the alert right away.',
            es: 'Un solo toque afuera puede encender cientos de chispas adentro para que toda la célula reciba el aviso de inmediato.',
          },
          process: {
            en: 'Amplification converts tiny external concentration changes into clear, rapid waves that spread throughout the cell interior.',
            es: 'La amplificación convierte cambios externos diminutos en oleadas claras y veloces que recorren el interior celular.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Wake the Indoor Signal Switch', es: '3. Despertar el interruptor de respuesta' },
          process: { en: '3. Relay-Switch Activation', es: '3. Activación del interruptor de relevo' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] so the messenger wave unlocks the indoor switch and gets it moving inward.',
            es: 'Usa Activar / cambiar [3] para que la ola de mensajeros libere el interruptor interno y lo ponga en marcha hacia adentro.',
          },
          process: {
            en: 'Process: effector activation. Use Trigger Step [3] to let the internal messenger wave release the active relay enzyme so it can coordinate with the parallel pathway ahead.',
            es: 'Proceso: activación del efector. Usa Ejecutar paso [3] para que los mensajeros liberen la enzima de relevo y la preparen para coordinarse con la ruta paralela.',
          },
        },
        compartment: {
          simple: { en: 'Cell Interior · Signal Switch', es: 'Interior celular · Interruptor de señal' },
          process: { en: 'Cytosol · Relay Activation', es: 'Citosol · Activación del relevo' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to unlock the indoor switch.',
            es: 'Pulsa [3] para Activar / cambiar y liberar el interruptor de respuesta.',
          },
          process: {
            en: 'Trigger Step [3] converts the brief messenger pulse into an active relay heading toward the control center.',
            es: 'Ejecutar paso [3] transforma el pulso pasajero en un relevo activo listo para coordinarse con la segunda vía.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Cleanup helpers soon sweep away the wave so the switch turns back off once the message is delivered.',
            es: 'Pronto unas limpiadoras barren la ola de mensajeros para que el interruptor vuelva a apagarse tras cumplir su aviso.',
          },
          process: {
            en: 'Activating downstream effectors while clearing excess messengers keeps signaling sharp, timed, and reversible.',
            es: 'Activar los efectores mientras se regula el pulso mantiene las señales nítidas, puntuales y reversibles.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Pair Up the Growth Antenna', es: '4. Emparejar la antena de crecimiento' },
          process: { en: '4. Parallel Growth-Receptor Pairing', es: '4. Emparejamiento del receptor de crecimiento' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to bring the twin growth antennas together and snap on their indoor relay helpers.',
            es: 'Usa Conectar [2] para juntar las dos antenas de crecimiento y acoplar a sus ayudantes de relevo por dentro.',
          },
          process: {
            en: 'Process: growth-receptor pairing. Use Assemble / Link [2] to pair the second surface receptor upon signal binding and recruit adaptor links that launch the parallel relay cascade next.',
            es: 'Proceso: emparejamiento del receptor de crecimiento. Usa Ensamblar / unir [2] para unir ambas piezas del receptor y reclutar los enlaces que encienden la segunda cascada.',
          },
        },
        compartment: {
          simple: { en: 'Outer Skin · Growth Antenna', es: 'Envoltura exterior · Antena de crecimiento' },
          process: { en: 'Cell Boundary · Growth Reception', es: 'Frontera celular · Señal de crecimiento' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to pair the twin growth antennas together.',
            es: 'Pulsa [2] para Conectar y emparejar las antenas de crecimiento.',
          },
          process: {
            en: 'Assemble / Link [2] starts the parallel growth pathway that merges with the fast pathway in step 5.',
            es: 'Ensamblar / unir [2] inicia la ruta paralela de crecimiento que se integrará con la ruta rápida en el paso 5.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Growth antennas work in pairs—when an outside signal bridges two of them together, they tag each other and light up!',
            es: 'Las antenas de crecimiento trabajan en pareja: cuando la señal externa las junta, se activan mutuamente y dan aviso hacia dentro.',
          },
          process: {
            en: 'Receptor pairing creates fresh docking tags inside the membrane, connecting growth cues to multi-step relay chains.',
            es: 'El emparejamiento genera marcas internas que conectan las señales de crecimiento con cascadas de varios pasos.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Blend Both Signals Into One Clear Order', es: '5. Combinar ambos avisos en una sola señal' },
          process: { en: '5. Pathway Integration (Signal Crosstalk)', es: '5. Integración de rutas (cruce de señales)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to run the step-by-step relay and blend both outside messages smoothly together.',
            es: 'Usa Activar / cambiar [3] para pasar el relevo en cadena y combinar ambos avisos externos sin contradicciones.',
          },
          process: {
            en: 'Process: signal crosstalk and cascade relay. Use Trigger Step [3] to balance both parallel cascades so they merge into one coordinated decision heading to the control center.',
            es: 'Proceso: integración de cascadas. Usa Ejecutar paso [3] para equilibrar ambas vías paralelas y fundirlas en una única señal coherente rumbo al centro de control.',
          },
        },
        compartment: {
          simple: { en: 'Cell Interior · Signal Crossroads', es: 'Interior celular · Cruce de avisos' },
          process: { en: 'Cytosol · Pathway Crosstalk', es: 'Citosol · Integración de señales' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to blend both incoming waves cleanly.',
            es: 'Pulsa [3] para Activar / cambiar y coordinar ambas señales juntas.',
          },
          process: {
            en: 'Trigger Step [3] synchronizes the two pathways so step 6 delivers one unified instruction into the control center.',
            es: 'Ejecutar paso [3] sincroniza ambas rutas para que el paso 6 lleve una instrucción unificada al centro de control.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Cells rarely listen to just one voice—they weigh multiple signals at once before deciding what to do.',
            es: 'Una célula rara vez escucha un solo aviso: combina varias señales a la vez antes de decidir qué hacer.',
          },
          process: {
            en: 'Crosstalk lets separate signaling cascades tune one another, preventing conflicting responses inside the same cell.',
            es: 'El cruce entre rutas permite que distintas cascadas se ajusten entre sí y evita respuestas contradictorias.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Deliver the Final Order to the Control Center', es: '6. Llevar la orden final al centro de control' },
          process: { en: '6. Nuclear Signal Delivery & Gene Switch', es: '6. Entrega nuclear y activación de respuesta' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to carry the combined alert into the Control Center and flip on the matching recipes!',
            es: 'Usa Mover / entregar [5] para llevar el aviso combinado al centro de control y encender las recetas correspondientes.',
          },
          process: {
            en: 'Process: nuclear signal delivery. Use Route / Deliver [5] to import the activated relay messengers into the control center and switch on the target gene response.',
            es: 'Proceso: entrega nuclear de señal. Usa Transportar carga [5] para introducir los relevos activos en el centro de control y activar los genes de respuesta.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Order Desk', es: 'Centro de control · Recepción de órdenes' },
          process: { en: 'Gene Control · Transcriptional Response', es: 'Control genético · Respuesta final' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to bring the final message inside the Control Center!',
            es: 'Pulsa [5] para Mover / entregar y llevar el mensaje al centro de control.',
          },
          process: {
            en: 'Route / Deliver [5] finishes signal transduction by connecting external cues directly to gene regulation.',
            es: 'Transportar carga [5] cierra la transducción al conectar directamente los avisos externos con la regulación del ADN.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Once the combined message reaches the DNA library, the cell switches on the exact tools needed to answer its neighbors.',
            es: 'Al llegar el aviso combinado al archivo del ADN, la célula enciende justo las recetas necesarias para responder a su entorno.',
          },
          process: {
            en: 'Nuclear import of activated relay messengers closes the link between surface sensing and long-term cellular adaptation.',
            es: 'La entrada al núcleo de los relevos activos cierra el puente entre la detección externa y la adaptación duradera de la célula.',
          },
        },
      },
    ],
  },

  'the-disappearing-receptor': {
    subtitle: {
      simple: {
        en: 'Recycling Antennas · Quiet Alarm → Weave Basket → Snip Bubble → Enter Sorting Room → Clean Off → Return to Surface',
        es: 'Renovar antenas · Calmar aviso → Tejer canasta → Cortar burbuja → Clasificar → Limpiar → Volver a la superficie',
      },
      process: {
        en: 'Receptor Recycling · Signal Shutoff → Coated Uptake → Vesicle Pinching → Sorting Station → Reset → Surface Return',
        es: 'Reciclaje de receptores · Apagado → Captura cubierta → Corte → Estación de clasificación → Reinicio → Retorno',
      },
    },
    completionSummary: {
      simple: {
        en: 'You quieted down the overworked antenna, wove a neat basket around it, snipped the bubble cleanly off the outer skin, delivered it to the sorting room, washed off the old tags, and returned a fresh, sharp antenna back to the surface!',
        es: 'Calmaste la antena saturada, tejiste una canasta alrededor de ella, separaste la burbuja de la envoltura exterior, la llevaste a la estación de clasificación, limpiaste las marcas viejas y devolviste una antena fresca y lista a la superficie.',
      },
      process: {
        en: 'You completed the entire receptor-recycling cycle: desensitization halted overstimulation, coated endocytosis and vesicle scission brought the receptor inward, endosomal sorting stripped old signals and tags, and recycling traffic restored surface sensitivity.',
        es: 'Completaste todo el ciclo de reciclaje del receptor: la desensibilización frenó la sobrecarga, la endocitosis y el corte lo llevaron hacia adentro, el endosoma limpió las señales viejas y el tráfico de retorno restauró la sensibilidad en la superficie.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Quiet the Overworked Antenna', es: '1. Calmar la antena saturada' },
          process: { en: '1. Receptor Desensitization (Signal Shutoff)', es: '1. Desensibilización del receptor (apagado)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to cap the overworked antenna so it stops ringing nonstop and prepares to head indoors.',
            es: 'Usa Conectar [2] para cubrir la antena saturada, detener su alarma continua y prepararla para entrar a renovarse.',
          },
          process: {
            en: 'Process: receptor desensitization. Use Assemble / Link [2] to silence the overstimulated receptor and mark it for coated uptake in step 2.',
            es: 'Proceso: desensibilización. Usa Ensamblar / unir [2] para silenciar el receptor saturado y marcarlo para su captura en el paso 2.',
          },
        },
        compartment: {
          simple: { en: 'Outer Skin · Tired Antenna', es: 'Envoltura exterior · Antena cansada' },
          process: { en: 'Cell Boundary · Desensitization', es: 'Frontera celular · Apagado de señal' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to quiet the buzzing antenna and flag it for pickup.',
            es: 'Pulsa [2] para Conectar, calmar la antena y marcarla para recogerla.',
          },
          process: {
            en: 'Assemble / Link [2] halts excess signaling and recruits the uptake basket in the next step.',
            es: 'Ensamblar / unir [2] frena el exceso de señal y atrae la cubierta de captura del siguiente paso.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Just like your nose gets used to a strong smell, cells temporarily quiet antennas that have been ringing nonstop.',
            es: 'Igual que el olfato se acostumbra a un olor muy fuerte, la célula silencia temporalmente las antenas que suenan sin parar.',
          },
          process: {
            en: 'Desensitization disconnects the receptor from internal relays while simultaneously flagging it for endocytic pickup.',
            es: 'La desensibilización desconecta el receptor de los relevos internos y a la vez lo marca para ser recogido hacia adentro.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Weave a Pickup Basket Around It', es: '2. Tejer una canasta alrededor de la antena' },
          process: { en: '2. Coated-Pit Assembly (Membrane Indentation)', es: '2. Formación de la fosa cubierta (captura)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to weave a curved cage on the inside of the skin that pulls the antenna into a neat pocket.',
            es: 'Usa Conectar [2] para tejer una canasta curva por dentro de la envoltura que envuelva la antena en un bolsillo.',
          },
          process: {
            en: 'Process: coated endocytosis. Use Assemble / Link [2] to build a curved protein cage around the silenced receptor, bending the boundary inward for scission in step 3.',
            es: 'Proceso: endocitosis recubierta. Usa Ensamblar / unir [2] para armar una cubierta curva alrededor del receptor silenciado y hundir la frontera antes del corte.',
          },
        },
        compartment: {
          simple: { en: 'Outer Skin · Basket Weaving', es: 'Envoltura exterior · Canasta de entrada' },
          process: { en: 'Cell Boundary · Coated Pit', es: 'Frontera celular · Fosa cubierta' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to weave the curved pickup basket.',
            es: 'Pulsa [2] para Conectar y tejer la canasta de recogida.',
          },
          process: {
            en: 'Assemble / Link [2] curves the membrane into a deep pocket ready to be pinched off in step 3.',
            es: 'Ensamblar / unir [2] curva la membrana formando un bolsillo listo para desprenderse en el paso 3.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Interlocking protein triangles curve naturally like the panels of a soccer ball, gently scooping the antenna inward.',
            es: 'Unas piezas que encajan como los paneles de un balón se curvan de forma natural y envuelven la antena hacia adentro.',
          },
          process: {
            en: 'Coat assembly links silenced receptors to inward membrane curvature, forming the neck that scission cuts next.',
            es: 'El ensamblaje de la cubierta une el receptor con la curvatura interna y forma el cuello que se cortará enseguida.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Snip the Bubble Cleanly Free', es: '3. Cortar la burbuja sin dejar fugas' },
          process: { en: '3. Vesicle Scission (Neck Pinching)', es: '3. Separación de la vesícula (corte del cuello)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to tighten a collar around the bubble’s neck and pop it cleanly inside the cell.',
            es: 'Usa Activar / cambiar [3] para apretar el anillo en el cuello de la burbuja y soltarla limpiamente hacia adentro.',
          },
          process: {
            en: 'Process: membrane scission. Use Trigger Step [3] to constrict the pocket neck and sever the incoming vesicle cleanly, freeing it to enter the sorting station next.',
            es: 'Proceso: escisión vesicular. Usa Ejecutar paso [3] para estrangular el cuello del bolsillo y liberar la vesícula hacia la estación de clasificación.',
          },
        },
        compartment: {
          simple: { en: 'Outer Skin · Bubble Release', es: 'Envoltura exterior · Corte del cuello' },
          process: { en: 'Cell Boundary · Vesicle Scission', es: 'Frontera celular · Escisión' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to pinch the bubble free from the skin.',
            es: 'Pulsa [3] para Activar / cambiar y desprender la burbuja hacia adentro.',
          },
          process: {
            en: 'Trigger Step [3] pinches off the vesicle so step 4 can deliver it into the sorting compartment.',
            es: 'Ejecutar paso [3] desprende la vesícula para que el paso 4 la lleve a la estación de clasificación.',
          },
        },
        biologyNote: {
          simple: {
            en: 'A tightening ring twists around the narrow neck until the skin seals smoothly behind it and the bubble floats inside.',
            es: 'Un anillo se aprieta alrededor del cuello estrecho hasta sellar la envoltura por detrás y dejar libre la burbuja adentro.',
          },
          process: {
            en: 'Powered neck scission completes uptake while resealing the cell boundary, directly feeding endosomal sorting.',
            es: 'El corte motorizado completa la entrada sellando al instante la frontera celular y alimentando la clasificación interna.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Deliver to the Sorting Mailroom', es: '4. Llevar la burbuja a la estación postal' },
          process: { en: '4. Delivery to the Early Sorting Station', es: '4. Entrega a la estación temprana de clasificación' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to drop the coat and guide the bubble into the indoor sorting room.',
            es: 'Usa Mover / entregar [5] para quitar la canasta y llevar la burbuja hasta la estación de clasificación interna.',
          },
          process: {
            en: 'Process: endosomal delivery. Use Route / Deliver [5] to uncoat the incoming vesicle and fuse it with the early sorting compartment where the receptor gets cleaned next.',
            es: 'Proceso: entrega endosomal. Usa Transportar carga [5] para retirar la cubierta y fusionar la vesícula con la estación de clasificación donde se limpiará el receptor.',
          },
        },
        compartment: {
          simple: { en: 'Incoming Mailroom · Drop-Off', es: 'Estación postal · Recepción' },
          process: { en: 'Sorting Station · Early Endosome', es: 'Estación de clasificación · Entrada' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to merge the bubble into the sorting room.',
            es: 'Pulsa [5] para Mover / entregar y meter la burbuja en la estación postal.',
          },
          process: {
            en: 'Route / Deliver [5] hands the internalized receptor over to the mildly acidic sorting hub for step 5’s reset.',
            es: 'Transportar carga [5] entrega el receptor a la cámara de clasificación para reiniciarlo en el paso 5.',
          },
        },
        biologyNote: {
          simple: {
            en: 'As soon as the bubble gets inside, the basket pieces come off to be reused while the bubble merges into the mailroom.',
            es: 'Apenas entra la burbuja, la canasta se desmonta para reutilizarse mientras el contenido se une a la estación postal.',
          },
          process: {
            en: 'The early sorting hub acts as a traffic crossroads, deciding whether internalized cargo returns to work or goes to recycling.',
            es: 'La estación temprana actúa como cruce de caminos que decide si cada receptor vuelve al servicio o se recicla.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Wash Off Old Signals & Reset the Antenna', es: '5. Limpiar señales viejas y reiniciar la antena' },
          process: { en: '5. Endosomal Resensitization (Receptor Reset)', es: '5. Reinicio y resensibilización en la estación' },
        },
        objective: {
          simple: {
            en: 'Use Shape Helper [4] to rinse off the old stuck message and reset the antenna so it works like new.',
            es: 'Usa Dar forma [4] para soltar el mensaje viejo pegado y dejar la antena limpia y lista como nueva.',
          },
          process: {
            en: 'Process: receptor resensitization. Use Guide Folding [4] inside the mildly acidic sorting room to release old bound signals and strip off silencing tags so the receptor can return next.',
            es: 'Proceso: resensibilización. Usa Guiar plegado [4] dentro del ambiente levemente ácido para desprender la señal vieja y quitar las marcas de apagado antes del retorno.',
          },
        },
        compartment: {
          simple: { en: 'Incoming Mailroom · Refresh Wash', es: 'Estación postal · Limpieza' },
          process: { en: 'Sorting Station · Receptor Reset', es: 'Estación de clasificación · Reinicio' },
        },
        hint: {
          simple: {
            en: 'Press [4] for Shape Helper to clean and reset the antenna.',
            es: 'Pulsa [4] para Dar forma y dejar renovada la antena.',
          },
          process: {
            en: 'Guide Folding [4] restores full responsiveness so step 6 can recycle a ready-to-use receptor to the surface.',
            es: 'Guiar plegado [4] devuelve la sensibilidad al receptor para que el paso 6 lo regrese listo a la superficie.',
          },
        },
        biologyNote: {
          simple: {
            en: 'A gentle sour rinse inside the sorting room loosens old messages without hurting the antenna itself.',
            es: 'Un baño suavemente ácido dentro de la estación despega el mensaje viejo sin dañar la antena.',
          },
          process: {
            en: 'Mild acidity dissociates spent signals while reset enzymes clear silencing marks, linking sorting directly to surface recycling.',
            es: 'La acidez suave suelta las señales gastadas mientras las enzimas de reinicio borran el bloqueo y preparan el regreso.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Send the Fresh Antenna Back to the Surface', es: '6. Devolver la antena renovada a la superficie' },
          process: { en: '6. Surface Recycling (Restoring Sensitivity)', es: '6. Reciclaje a la superficie (retorno activo)' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to carry the refreshed antenna back out to the outer skin so the cell can sense clearly again!',
            es: 'Usa Mover / entregar [5] para devolver la antena renovada a la envoltura exterior y recuperar toda la sensibilidad.',
          },
          process: {
            en: 'Process: receptor recycling. Use Route / Deliver [5] to bud a recycling carrier back to the cell boundary, restoring fresh surface sensing without building a new protein from scratch.',
            es: 'Proceso: reciclaje vesicular. Usa Transportar carga [5] para llevar el receptor renovado de vuelta a la frontera celular sin tener que fabricarlo de cero.',
          },
        },
        compartment: {
          simple: { en: 'Return Route · Outer Skin', es: 'Camino de vuelta · Envoltura exterior' },
          process: { en: 'Recycling Route → Cell Boundary', es: 'Ruta de reciclaje → Frontera celular' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to put the fresh antenna back on the outer skin!',
            es: 'Pulsa [5] para Mover / entregar y reinstalar la antena en la superficie.',
          },
          process: {
            en: 'Route / Deliver [5] completes the endocytic recycling loop and keeps the cell responsive to new signals.',
            es: 'Transportar carga [5] cierra el ciclo de reciclaje y mantiene a la célula atenta a nuevos avisos.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Reusing clean antennas saves huge amounts of energy compared to making brand-new ones every time!',
            es: 'Reutilizar antenas limpias ahorra muchísima energía comparado con fabricar una nueva cada vez.',
          },
          process: {
            en: 'Recycling loops rapidly fine-tune how many active receptors sit on the surface, maintaining balanced sensitivity over time.',
            es: 'El reciclaje ajusta rápidamente cuántos receptores activos hay en la superficie y conserva el equilibrio sensorial.',
          },
        },
      },
    ],
  },

  'take-out-the-garbage': {
    subtitle: {
      simple: {
        en: 'Cleanup · Sort Broken Parts → Stick Recycle Tags → Shred → Flag Leaky Plant → Wrap Bubble → Fill Acid → Recycle',
        es: 'Limpieza · Separar rotos → Etiquetar → Triturar → Marcar central → Envolver → Activar ácido → Reciclar',
      },
      process: {
        en: 'Cellular Cleanup · Quality Triage → Disposal Tagging → Protein Breakdown → Organelle Flagging → Autophagy → Acidification → Digestion',
        es: 'Limpieza celular · Selección → Etiquetado → Desmontaje → Marcado de orgánulo → Autofagia → Acidificación → Digestión',
      },
    },
    completionSummary: {
      simple: {
        en: 'You sorted out ruined proteins, stuck recycle tags on them for the barrel shredder, flagged a sparking worn-out powerhouse, wrapped it in a double bubble, powered up the acid bath, and turned all the trash back into clean building blocks!',
        es: 'Separaste las proteínas dañadas, les pusiste etiquetas de reciclaje para la trituradora, marcaste la central energética averiada, la envolviste en una burbuja doble, activaste el baño ácido y convertiste todos los desechos en bloques limpios para reutilizar.',
      },
      process: {
        en: 'You orchestrated both arms of cellular cleanup: quality triage and disposal tagging fed damaged proteins into targeted breakdown, while damage flagging, double-membrane engulfment, and chamber acidification recycled the failing energy generator into reusable supplies.',
        es: 'Coordinaste las dos ramas de la limpieza celular: la selección y el etiquetado enviaron las proteínas dañadas al desmontaje, mientras el marcado de daño, la autofagia y la acidificación reciclaron el generador averiado en suministros reutilizables.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Pull Out the Ruined Proteins', es: '1. Separar las proteínas irreparables' },
          process: { en: '1. Quality Triage (Export From Workshop)', es: '1. Selección de calidad (retiro del taller)' },
        },
        objective: {
          simple: {
            en: 'Use Shape Helper [4] to separate broken proteins that cannot be saved and push them out for recycling.',
            es: 'Usa Dar forma [4] para apartar las proteínas rotas que ya no se pueden reparar y sacarlas del taller hacia reciclaje.',
          },
          process: {
            en: 'Process: quality-control triage. Use Guide Folding [4] to identify irreversibly misfolded proteins and route them out of the workshop so disposal tagging can mark them next.',
            es: 'Proceso: selección de calidad. Usa Guiar plegado [4] para detectar proteínas con daño irreversible y sacarlas del taller para su etiquetado de desecho.',
          },
        },
        compartment: {
          simple: { en: 'Protein Workshop · Triage Door', es: 'Taller de proteínas · Selección' },
          process: { en: 'Assembly Labyrinth · Quality Triage', es: 'Taller · Control de calidad' },
        },
        hint: {
          simple: {
            en: 'Press [4] for Shape Helper to separate the ruined pieces for disposal.',
            es: 'Pulsa [4] para Dar forma y apartar las piezas irreparables.',
          },
          process: {
            en: 'Guide Folding [4] separates salvageable chains from ruined ones, feeding step 2’s disposal tagging.',
            es: 'Guiar plegado [4] separa lo rescatable de lo dañado y alimenta el etiquetado del paso 2.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Folding helpers also act as inspectors—when a piece fails too many times, they gently send it out so it does not clog the room.',
            es: 'Las asistentes de plegado también vigilan la calidad: cuando una pieza falla demasiadas veces, la apartan para no atascar el taller.',
          },
          process: {
            en: 'Quality triage bridges protein folding and degradation, preventing toxic aggregates from choking workshop operations.',
            es: 'La selección de calidad une el plegado con el reciclaje y evita que los restos tóxicos bloqueen el taller.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Stick Recycle Tags Onto Broken Proteins', es: '2. Pegar etiquetas de reciclaje' },
          process: { en: '2. Disposal Tagging (Chain Marking)', es: '2. Etiquetado de desecho (marcado en cadena)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to clip a bright chain of recycle tags onto the broken protein.',
            es: 'Usa Activar / cambiar [3] para pegar una cadena de etiquetas de reciclaje sobre la proteína estropeada.',
          },
          process: {
            en: 'Process: targeted disposal tagging. Use Trigger Step [3] to build a multi-tag disposal chain on the rejected protein, marking it clearly for the breakdown barrel in step 3.',
            es: 'Proceso: etiquetado de degradación. Usa Ejecutar paso [3] para colocar una cadena de etiquetas de desecho sobre la proteína rechazada y enviarla a la unidad de desmontaje.',
          },
        },
        compartment: {
          simple: { en: 'Cleanup Zone · Tagging Desk', es: 'Zona de limpieza · Etiquetado' },
          process: { en: 'Cleanup Pathway · Disposal Tagging', es: 'Ruta de limpieza · Etiquetado' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to stick the recycle tags onto the broken protein.',
            es: 'Pulsa [3] para Activar / cambiar y poner las etiquetas de reciclaje.',
          },
          process: {
            en: 'Trigger Step [3] creates the specific disposal barcode recognized by the shredder in step 3.',
            es: 'Ejecutar paso [3] genera la marca exacta que reconoce la unidad de desmontaje del paso 3.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Without a clear recycle tag, the shredder will never touch a protein—that keeps healthy workers completely safe!',
            es: 'Sin una etiqueta clara de reciclaje, la trituradora nunca toca una proteína; así las piezas sanas están siempre a salvo.',
          },
          process: {
            en: 'Multi-step tagging gives protein breakdown extreme selectivity, connecting quality triage directly to safe disassembly.',
            es: 'El etiquetado en cadena da gran precisión al reciclaje y conecta la selección de calidad con el desmontaje seguro.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Shred Tagged Waste Into Fresh Blocks', es: '3. Triturar desechos en bloques nuevos' },
          process: { en: '3. Targeted Protein Breakdown', es: '3. Desmontaje proteico selectivo' },
        },
        objective: {
          simple: {
            en: 'Use Clean & Recycle [6] to feed the tagged protein into the barrel shredder and recover clean building blocks.',
            es: 'Usa Limpiar y reciclar [6] para pasar la proteína etiquetada por la trituradora y recuperar bloques limpios.',
          },
          process: {
            en: 'Process: barrel-guided protein degradation. Use Break Down & Recycle [6] to unfold and chop the tagged protein into short reusable amino-acid supplies.',
            es: 'Proceso: degradación proteica regulada. Usa Desmontar y reciclar [6] para desplegar y fragmentar la proteína marcada en suministros reutilizables.',
          },
        },
        compartment: {
          simple: { en: 'Waste Shredder Barrel', es: 'Trituradora de proteínas' },
          process: { en: 'Protein Breakdown Unit', es: 'Unidad de desmontaje proteico' },
        },
        hint: {
          simple: {
            en: 'Press [6] for Clean & Recycle to shred the tagged protein into reusable parts.',
            es: 'Pulsa [6] para Limpiar y reciclar y convertir la pieza rota en bloques reutilizables.',
          },
          process: {
            en: 'Break Down & Recycle [6] clears broken proteins and refills raw building supplies before tackling the damaged organelle next.',
            es: 'Desmontar y reciclar [6] elimina las proteínas dañadas y repone suministros antes de atender el orgánulo averiado.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Nothing goes to waste! The shredder chops broken proteins back into loose blocks that builders can reuse right away.',
            es: '¡Aquí no se desperdicia nada! La trituradora devuelve las piezas rotas a bloques sueltos listos para volver a construirse.',
          },
          process: {
            en: 'Controlled breakdown recycles damaged proteins while peeling off disposal tags so they too can be reused.',
            es: 'El desmontaje controlado recicla los bloques y además recupera las etiquetas de desecho para usarlas de nuevo.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Flag the Sparking Powerhouse', es: '4. Marcar la central energética averiada' },
          process: { en: '4. Damaged-Organelle Flagging (Autophagy Cue)', es: '4. Marcado del orgánulo dañado (señal de autofagia)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to put bright warning flags onto the old, leaky powerhouse so cleanup crews spot it.',
            es: 'Usa Conectar [2] para poner señales de aviso sobre la central vieja que suelta chispas y llamar al equipo de limpieza.',
          },
          process: {
            en: 'Process: selective organelle flagging. Use Assemble / Link [2] to coat the failing energy generator with warning markers so the engulfment membrane wraps it in step 5.',
            es: 'Proceso: marcado selectivo de orgánulos. Usa Ensamblar / unir [2] para cubrir el generador averiado con señales de retiro y guiar la membrana de envoltura del paso 5.',
          },
        },
        compartment: {
          simple: { en: 'Leaky Powerhouse · Warning Flag', es: 'Central averiada · Señal de aviso' },
          process: { en: 'Cleanup Zone · Organelle Flagging', es: 'Zona de limpieza · Marcado de daño' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to flag the damaged powerhouse for safe removal.',
            es: 'Pulsa [2] para Conectar y marcar la central averiada para retirarla.',
          },
          process: {
            en: 'Assemble / Link [2] distinguishes a failing generator from healthy ones so step 5 wraps only the damaged unit.',
            es: 'Ensamblar / unir [2] distingue el generador dañado de los sanos para que el paso 5 envuelva solo el averiado.',
          },
        },
        biologyNote: {
          simple: {
            en: 'A whole powerhouse is far too big for the protein shredder—the cell needs a special wrap-and-recycle crew for big parts.',
            es: 'Una central completa es demasiado grande para la trituradora: la célula necesita un equipo especial para envolver piezas grandes.',
          },
          process: {
            en: 'Damage sensors accumulate specifically on failing generators, triggering selective organelle recycling while sparing healthy ones.',
            es: 'Los sensores de daño se acumulan solo en los generadores averiados, activando un reciclaje selectivo que respeta los sanos.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Wrap the Old Powerhouse in a Double Bubble', es: '5. Envolver la central dañada en una burbuja doble' },
          process: { en: '5. Autophagic Engulfment (Double-Wall Isolation)', es: '5. Autofagia (aislamiento en doble membrana)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to wrap a protective double bubble all the way around the flagged powerhouse to trap its sparks.',
            es: 'Usa Conectar [2] para rodear por completo la central marcada con una burbuja doble y encerrar sus chispas dañinas.',
          },
          process: {
            en: 'Process: autophagy (organelle engulfment). Use Assemble / Link [2] to seal a double-walled isolation sac around the flagged generator, isolating harm before acid digestion.',
            es: 'Proceso: autofagia (aislamiento). Usa Ensamblar / unir [2] para cerrar una bolsa de doble membrana alrededor del generador marcado y contener el daño antes de digerirlo.',
          },
        },
        compartment: {
          simple: { en: 'Cleanup Zone · Isolation Bubble', es: 'Zona de limpieza · Burbuja aislante' },
          process: { en: 'Cleanup Pathway · Autophagy Sac', es: 'Ruta de limpieza · Bolsa de autofagia' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to seal the protective double bubble around the old powerhouse.',
            es: 'Pulsa [2] para Conectar y cerrar la burbuja doble sobre la central averiada.',
          },
          process: {
            en: 'Assemble / Link [2] seals the damaged organelle safely so it can fuse with the acidified recycling chamber after step 6.',
            es: 'Ensamblar / unir [2] aísla el orgánulo averiado para fusionarlo luego con la cámara ácida preparada en el paso 6.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Bagging a leaking battery before carrying it out keeps harmful sparks from damaging the rest of the room.',
            es: 'Meter una batería dañada en una bolsa cerrada antes de moverla evita que sus chispas estropeen el resto de la célula.',
          },
          process: {
            en: 'Double-membrane engulfment safely isolates whole damaged organelles and links selective flagging to acidic recycling.',
            es: 'La envoltura de doble membrana aísla orgánulos enteros dañados y une el marcado selectivo con la cámara ácida.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Power Up the Acid Recycling Bath', es: '6. Encender el baño ácido de reciclaje' },
          process: { en: '6. Chamber Acidification (Activating Digestion)', es: '6. Acidificación de la cámara recicladora' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to pump acid into the Recycling Center so its breakdown helpers wake up.',
            es: 'Usa Activar / cambiar [3] para llenar de acidez el centro de reciclaje y despertar a sus ayudantes de desmontaje.',
          },
          process: {
            en: 'Process: chamber acidification. Use Trigger Step [3] to pump protons into the recycling chamber, lowering its pH so digestive enzymes activate for step 7’s fusion.',
            es: 'Proceso: acidificación de la cámara. Usa Ejecutar paso [3] para bombear protones al interior reciclador y alcanzar la acidez que activa sus enzimas digestivas.',
          },
        },
        compartment: {
          simple: { en: 'Recycling Center · Acid Pump', es: 'Centro de reciclaje · Bomba ácida' },
          process: { en: 'Digestion Chamber · Acidification', es: 'Cámara de reciclaje · Acidificación' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to switch on the acid bath inside the Recycling Center.',
            es: 'Pulsa [3] para Activar / cambiar y encender el baño ácido de reciclaje.',
          },
          process: {
            en: 'Trigger Step [3] activates digestive enzymes safely inside the chamber before final fusion in step 7.',
            es: 'Ejecutar paso [3] despierta las enzimas digestivas dentro de la cámara antes de la fusión final del paso 7.',
          },
        },
        biologyNote: {
          simple: {
            en: 'The Recycling Center’s breakdown helpers ONLY work in acid—so if one ever leaked outside, it would harmlessly switch off!',
            es: 'Las ayudantes de limpieza solo trabajan en medio ácido: si alguna se escapara afuera, se apagaría al instante sin dañar nada.',
          },
          process: {
            en: 'Acid-dependent activation acts as a built-in safety lock, confining strong digestion strictly inside the recycling chamber.',
            es: 'La activación por acidez funciona como un seguro natural que mantiene la digestión confinada dentro de la cámara.',
          },
        },
      },
      {
        title: {
          simple: { en: '7. Merge & Recycle Into Clean Supplies', es: '7. Fusionar y reciclar en materiales limpios' },
          process: { en: '7. Chamber Fusion & Nutrient Recovery', es: '7. Fusión digestiva y recuperación de materiales' },
        },
        objective: {
          simple: {
            en: 'Use Clean & Recycle [6] to merge the wrapped powerhouse with the acid bath and recover fresh raw materials!',
            es: 'Usa Limpiar y reciclar [6] para unir la burbuja con el baño ácido y transformar los restos en materiales nuevos.',
          },
          process: {
            en: 'Process: autophagic digestion and recovery. Use Break Down & Recycle [6] to fuse the isolation sac with the acidified chamber, breaking down worn parts into fresh cellular supplies.',
            es: 'Proceso: digestión autofágica y recuperación. Usa Desmontar y reciclar [6] para fusionar la bolsa aislada con la cámara ácida y devolver materiales limpios a la célula.',
          },
        },
        compartment: {
          simple: { en: 'Recycling Center · Full Recovery', es: 'Centro de reciclaje · Recuperación' },
          process: { en: 'Digestion Chamber · Fusion & Recovery', es: 'Cámara de reciclaje · Fusión final' },
        },
        hint: {
          simple: {
            en: 'Press [6] for Clean & Recycle to finish recycling the damaged powerhouse!',
            es: 'Pulsa [6] para Limpiar y reciclar y completar la recuperación de materiales.',
          },
          process: {
            en: 'Break Down & Recycle [6] closes the autophagy cycle, turning cellular hazards into raw building blocks.',
            es: 'Desmontar y reciclar [6] cierra el ciclo de autofagia y convierte el daño en materia prima fresca.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Even an old powerhouse gets broken down cleanly into fats, sugars, and blocks to build brand-new healthy parts!',
            es: 'Hasta una central vieja se recicla por completo en lípidos, azúcares y bloques para fabricar piezas nuevas y sanas.',
          },
          process: {
            en: 'Autophagic recycling restores energy quality and raw-material reserves, closing the loop between cleanup and growth.',
            es: 'El reciclaje por autofagia renueva la calidad energética y repone reservas, cerrando el vínculo entre limpieza y crecimiento.',
          },
        },
      },
    ],
  },

  'energy-crisis': {
    subtitle: {
      simple: {
        en: 'Powerhouse · Bring Fuel → Charge Batteries → First Pump → Mid Relay → Use Oxygen → Spin Turbine → Ship Energy',
        es: 'Central de energía · Meter combustible → Cargar chispas → Bomba 1 → Relevo → Usar oxígeno → Girar turbina → Enviar',
      },
      process: {
        en: 'Cellular Respiration · Fuel Import → Central Cycle → Energy Relay I → Relay II → Oxygen Capture → Rotary Synthesis → Export',
        es: 'Respiración celular · Entrada de combustible → Ciclo central → Relevo I → Relevo II → Uso de oxígeno → Turbina → Envío',
      },
    },
    completionSummary: {
      simple: {
        en: 'You brought fuel into the Powerhouse, charged up energy carriers, pushed pressure behind the dam using oxygen, spun the giant energy turbine, and shipped fresh fuel packets out to rescue the whole cell!',
        es: 'Metiste combustible en la central de energía, cargaste portadores de energía, acumulaste presión detrás de la presa usando oxígeno, pusiste a girar la gran turbina energética y enviaste combustible fresco a toda la célula para rescatarla.',
      },
      process: {
        en: 'You restored full cellular respiration: importing fuel fed the central oxidation cycle, sequential energy relays pumped a proton gradient across the inner membrane using oxygen as the final acceptor, rotary synthesis turned that pressure into fresh energy, and membrane export resupplied the entire cell.',
        es: 'Restauraste toda la respiración celular: la entrada de combustible alimentó el ciclo central, la cadena energética bombeó presión de protones usando oxígeno como destino final, la turbina rotatoria transformó esa presión en energía útil y la exportación reabasteció toda la célula.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Bring Fuel Into the Powerhouse', es: '1. Meter combustible en la central' },
          process: { en: '1. Fuel Import Into the Energy Core', es: '1. Entrada de combustible al centro energético' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to carry broken-down sugar fuel inside the Powerhouse so the furnace can restart.',
            es: 'Usa Mover / entregar [5] para introducir el combustible derivado del azúcar dentro de la central y encender el motor.',
          },
          process: {
            en: 'Process: mitochondrial fuel import. Use Route / Deliver [5] to move sugar-derived fuel across the inner boundary so the central energy cycle can extract high-energy electrons next.',
            es: 'Proceso: importación de combustible. Usa Transportar carga [5] para cruzar el combustible derivado de azúcares hacia el centro y alimentar el ciclo energético del paso 2.',
          },
        },
        compartment: {
          simple: { en: 'Powerhouse · Fuel Gate', es: 'Central de energía · Entrada de combustible' },
          process: { en: 'Energy Generator · Fuel Import', es: 'Generador de energía · Entrada' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to carry fuel through the Powerhouse gate.',
            es: 'Pulsa [5] para Mover / entregar y meter el combustible en la central.',
          },
          process: {
            en: 'Route / Deliver [5] supplies the raw carbon fuel that powers step 2’s central cycle.',
            es: 'Transportar carga [5] aporta el combustible necesario para poner en marcha el ciclo del paso 2.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Sugars get split into smaller fuel chunks outside first, then delivered inside the Powerhouse for the big energy payoff.',
            es: 'Los azúcares se parten primero afuera en trozos pequeños y luego entran a la central para extraer su gran reserva de energía.',
          },
          process: {
            en: 'Fuel import bridges cytosolic sugar breakdown with high-yield respiration inside the energy generator.',
            es: 'La entrada de combustible conecta la descomposición inicial de azúcares con la respiración de alto rendimiento.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Charge Up the Energy Carriers', es: '2. Cargar los portadores de energía' },
          process: { en: '2. Central Oxidation Cycle (Charging Carriers)', es: '2. Ciclo energético central (carga de portadores)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to spin the fuel cycle and load tiny energy sparks onto rechargeable carriers.',
            es: 'Usa Activar / cambiar [3] para girar el ciclo de combustible y cargar pequeñas chispas de energía en los portadores.',
          },
          process: {
            en: 'Process: central respiration cycle. Use Trigger Step [3] to break down imported fuel and load high-energy electron carriers that feed the membrane relay chain next.',
            es: 'Proceso: ciclo respiratorio central. Usa Ejecutar paso [3] para descomponer el combustible y cargar portadores de electrones de alta energía para la cadena siguiente.',
          },
        },
        compartment: {
          simple: { en: 'Powerhouse · Fuel Furnace', es: 'Central de energía · Cámara de combustible' },
          process: { en: 'Energy Generator · Central Cycle', es: 'Generador de energía · Ciclo central' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to charge up the energy carriers.',
            es: 'Pulsa [3] para Activar / cambiar y cargar los portadores de energía.',
          },
          process: {
            en: 'Trigger Step [3] fills electron carriers so the first pumping station in step 3 can start building pressure.',
            es: 'Ejecutar paso [3] carga los portadores que alimentan la primera estación de bombeo del paso 3.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Instead of burning fuel all at once like a fire, the Powerhouse harvests energy gently in neat steps using tiny carriers.',
            es: 'En lugar de quemar el combustible de golpe como un fuego, la central extrae su energía paso a paso en portadores seguros.',
          },
          process: {
            en: 'The central cycle extracts energy from fuel step by step, directly feeding the membrane electron-transfer chain.',
            es: 'El ciclo central extrae energía de forma escalonada y abastece directamente la cadena de transporte en la membrana.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Start the First Pressure Pump', es: '3. Encender la primera bomba de presión' },
          process: { en: '3. Electron Chain Entry & First Proton Pump', es: '3. Entrada a la cadena respiratoria y primer bombeo' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to unload the charged carriers and pump pressure across the inner wall.',
            es: 'Usa Activar / cambiar [3] para descargar los portadores y bombear presión hacia el otro lado de la pared interna.',
          },
          process: {
            en: 'Process: respiratory-chain entry. Use Trigger Step [3] to pass electrons into the first pump, driving protons across the inner wall while forwarding electrons along the chain.',
            es: 'Proceso: inicio de la cadena respiratoria. Usa Ejecutar paso [3] para entregar electrones a la primera bomba, impulsar protones al otro lado y pasar la carga a la estación siguiente.',
          },
        },
        compartment: {
          simple: { en: 'Powerhouse Wall · Pump 1', es: 'Pared de la central · Bomba 1' },
          process: { en: 'Energy Generator · Relay Station 1', es: 'Generador · Estación de relevo 1' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to start pumping pressure behind the wall.',
            es: 'Pulsa [3] para Activar / cambiar y empezar a acumular presión tras la pared.',
          },
          process: {
            en: 'Trigger Step [3] launches the proton gradient and passes electrons onward to the middle relay in step 4.',
            es: 'Ejecutar paso [3] inicia el gradiente de protones y entrega los electrones al relevo intermedio del paso 4.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Think of a hydroelectric dam: pumping water uphill stores power so it can spin a turbine on the way back down!',
            es: 'Piensa en una presa de agua: bombear presión hacia un lado acumula fuerza para luego hacer girar una gran turbina.',
          },
          process: {
            en: 'Electron energy drives directional proton pumping, beginning the electrochemical pressure that powers fuel synthesis.',
            es: 'La energía de los electrones impulsa el bombeo de protones y construye la presión que luego moverá la turbina.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Pass Sparks Through the Middle Relay', es: '4. Pasar la energía por el relevo central' },
          process: { en: '4. Mid-Chain Relay & Second Proton Pump', es: '4. Relevo intermedio y segundo bombeo' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to ferry the energy sparks through the middle station and build even more pressure.',
            es: 'Usa Mover / entregar [5] para pasar las chispas por la estación central y subir todavía más la presión.',
          },
          process: {
            en: 'Process: mid-chain energy transfer. Use Route / Deliver [5] to shuttle electrons through the middle pump, boosting the proton gradient and handing electrons toward oxygen next.',
            es: 'Proceso: transferencia intermedia. Usa Transportar carga [5] para llevar electrones por la bomba intermedia, reforzar la presión de protones y acercarlos al paso del oxígeno.',
          },
        },
        compartment: {
          simple: { en: 'Powerhouse Wall · Mid Relay', es: 'Pared de la central · Relevo central' },
          process: { en: 'Energy Generator · Relay Station 2', es: 'Generador · Estación de relevo 2' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to pass the sparks forward along the wall.',
            es: 'Pulsa [5] para Mover / entregar y pasar la energía a la siguiente estación.',
          },
          process: {
            en: 'Route / Deliver [5] keeps electrons flowing through the chain toward the oxygen-consuming final pump in step 5.',
            es: 'Transportar carga [5] mantiene el flujo de electrones hacia la estación final con oxígeno del paso 5.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Each relay station along the folded wall adds extra pressure behind the dam so the turbine spins at full power.',
            es: 'Cada estación a lo largo de la pared plegada suma más presión detrás de la presa para que la turbina gire con toda su fuerza.',
          },
          process: {
            en: 'Sequential membrane pumps harvest energy in controlled drops rather than losing it all as wasted heat.',
            es: 'Las bombas encadenadas aprovechan la energía en saltos controlados en lugar de desperdiciarla en forma de calor.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Use Oxygen to Finish the Relay', es: '5. Usar oxígeno para cerrar la cadena' },
          process: { en: '5. Oxygen Capture & Final Proton Pump', es: '5. Captura de oxígeno y bombeo final' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to hand the spent sparks safely to oxygen, making harmless water and maxing out the pressure!',
            es: 'Usa Conectar [2] para entregar la energía gastada al oxígeno, formar agua limpia y llevar la presión al máximo.',
          },
          process: {
            en: 'Process: terminal oxidation. Use Assemble / Link [2] to transfer electrons onto oxygen—forming clean water—and complete the full proton pressure needed to turn the turbine in step 6.',
            es: 'Proceso: oxidación terminal. Usa Ensamblar / unir [2] para entregar los electrones al oxígeno, formar agua limpia y completar la presión que hará girar la turbina.',
          },
        },
        compartment: {
          simple: { en: 'Powerhouse Wall · Oxygen Gate', es: 'Pared de la central · Estación de oxígeno' },
          process: { en: 'Energy Generator · Terminal Station', es: 'Generador · Estación con oxígeno' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to pair oxygen at the end of the relay chain.',
            es: 'Pulsa [2] para Conectar y recibir el oxígeno al final de la cadena.',
          },
          process: {
            en: 'Assemble / Link [2] clears the end of the electron chain so pressure peaks for rotary synthesis in step 6.',
            es: 'Ensamblar / unir [2] despeja el final de la cadena para que la presión alcance el nivel que impulsa la turbina.',
          },
        },
        biologyNote: {
          simple: {
            en: 'This is the exact reason you breathe oxygen! Without oxygen catching the last sparks, the entire Powerhouse stalls.',
            es: '¡Esta es la razón exacta por la que respiramos oxígeno! Sin oxígeno recibiendo el tramo final, toda la central se detiene.',
          },
          process: {
            en: 'Oxygen acts as the final electron sink, keeping the entire respiratory chain flowing and sustaining peak proton pressure.',
            es: 'El oxígeno actúa como destino final de los electrones, manteniendo viva la cadena respiratoria y la presión máxima.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Spin the Energy Turbine', es: '6. Hacer girar la turbina de energía' },
          process: { en: '6. Rotary Energy Synthesis (Chemiosmosis)', es: '6. Síntesis rotatoria de energía (quimiosmosis)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to let the pent-up pressure rush through the spinning turbine and recharge fresh fuel!',
            es: 'Usa Activar / cambiar [3] para dejar pasar la presión por la turbina giratoria y recargar combustible fresco.',
          },
          process: {
            en: 'Process: rotary fuel synthesis. Use Trigger Step [3] to channel proton flow back through the spinning turbine, converting stored pressure into freshly recharged cellular energy.',
            es: 'Proceso: síntesis rotatoria. Usa Ejecutar paso [3] para canalizar el regreso de protones por la turbina y transformar la presión acumulada en energía celular recargada.',
          },
        },
        compartment: {
          simple: { en: 'Powerhouse · Spinning Turbine', es: 'Central de energía · Turbina giratoria' },
          process: { en: 'Energy Generator · Rotary Turbine', es: 'Generador de energía · Turbina' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to spin the turbine and recharge the batteries!',
            es: 'Pulsa [3] para Activar / cambiar y girar la turbina para recargar combustible.',
          },
          process: {
            en: 'Trigger Step [3] converts electrochemical pressure into usable energy packets ready for export in step 7.',
            es: 'Ejecutar paso [3] convierte la presión acumulada en energía utilizable lista para exportarse en el paso 7.',
          },
        },
        biologyNote: {
          simple: {
            en: 'This real biological turbine spins thousands of times every minute—squeezing spent batteries back into full charge!',
            es: 'Esta turbina viva gira miles de veces por minuto recargando las baterías gastadas hasta dejarlas llenas de nuevo.',
          },
          process: {
            en: 'Chemiosmotic coupling links the membrane proton gradient directly to mechanical rotation and high-efficiency energy recharge.',
            es: 'El acoplamiento quimiosmótico une la presión de membrana con el giro mecánico para recargar energía a gran velocidad.',
          },
        },
      },
      {
        title: {
          simple: { en: '7. Ship Fresh Fuel Out to the Whole Cell', es: '7. Enviar combustible fresco a toda la célula' },
          process: { en: '7. Energy Export & Spent-Fuel Exchange', es: '7. Exportación de energía e intercambio' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to trade freshly charged fuel outward while bringing spent batteries back in to recharge!',
            es: 'Usa Mover / entregar [5] para sacar el combustible recién cargado hacia la célula y traer baterías gastadas para recargar.',
          },
          process: {
            en: 'Process: energy exchange and export. Use Route / Deliver [5] to swap fresh energy outward for spent precursors inward, rescuing every energy-hungry pathway across the cell.',
            es: 'Proceso: intercambio energético. Usa Transportar carga [5] para enviar energía fresca hacia afuera a cambio de unidades gastadas y rescatar todas las funciones celulares.',
          },
        },
        compartment: {
          simple: { en: 'Powerhouse · Energy Exit Gate', es: 'Central de energía · Salida de combustible' },
          process: { en: 'Energy Generator · Energy Exchange', es: 'Generador · Intercambio energético' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to send fresh fuel out across the cell!',
            es: 'Pulsa [5] para Mover / entregar y repartir combustible fresco por toda la célula.',
          },
          process: {
            en: 'Route / Deliver [5] closes the bioenergetic cycle by supplying fresh fuel outside and feeding spent units back to the turbine.',
            es: 'Transportar carga [5] cierra el ciclo energético enviando energía afuera y trayendo piezas gastadas a la turbina.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Every full battery shipped out swaps places one-for-one with an empty one coming in, keeping the Powerhouse balanced!',
            es: 'Cada batería llena que sale cambia de lugar uno a uno con una vacía que entra, manteniendo equilibrada la central.',
          },
          process: {
            en: 'One-to-one exchange links internal energy production directly to demand across the entire cell.',
            es: 'El intercambio uno a uno conecta la producción interna directamente con la demanda energética de toda la célula.',
          },
        },
      },
    ],
  },

  'the-broken-membrane': {
    subtitle: {
      simple: {
        en: 'Wall Rescue · Calcium Alarm → Make Patches → Rush Bubbles → Fuse Patch → Trim Edge → Brace Inner Wall',
        es: 'Rescate de envoltura · Alarma de calcio → Hacer parches → Traer burbujas → Sellar → Recortar borde → Reforzar',
      },
      process: {
        en: 'Membrane Repair · Calcium Sensing → Lipid Supply → Vesicle Recruitment → Patch Fusion → Rim Shedding → Support Rebuild',
        es: 'Reparación de frontera · Alerta de calcio → Lípidos nuevos → Envío de parches → Fusión → Recorte → Refuerzo interno',
      },
    },
    completionSummary: {
      simple: {
        en: 'You caught the rushing calcium alarm at the tear, cooked up fresh skin patches in the Lipid Maker, rushed repair bubbles to the hole, sealed the rip cleanly, trimmed off the frayed edge, and braced the inner wall back to full strength!',
        es: 'Detectaste la alarma del calcio en la brecha, fabricaste parches nuevos en la fábrica de lípidos, acercaste burbujas de reparación al hueco, sellaste el desgarro, recortaste el borde dañado y reforzaste la malla interior hasta dejar la envoltura firme.',
      },
      process: {
        en: 'You executed emergency membrane repair from alarm to reinforcement: rapid calcium influx alerted wound sensors, lipid synthesis stocked repair carriers, calcium-triggered fusion patched the breach, spiral constriction shed the scarred rim, and inner mesh remodeling restored mechanical strength.',
        es: 'Completaste la reparación de emergencia de principio a fin: la entrada de calcio activó los sensores de rotura, la síntesis lipídica abasteció los parches, la fusión selló la brecha, el recorte eliminó el borde dañado y el refuerzo interno devolvió la resistencia mecánica.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Catch the Calcium Tear Alarm', es: '1. Detectar la alarma del calcio en la brecha' },
          process: { en: '1. Emergency Calcium Sensing & Wound Bracing', es: '1. Detección de emergencia por calcio' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to hold the torn skin edges steady as rushing outside calcium sounds the wound alarm.',
            es: 'Usa Conectar [2] para sujetar los bordes rasgados mientras el calcio que entra de fuera activa la alarma de rotura.',
          },
          process: {
            en: 'Process: wound sensing. Use Assemble / Link [2] to detect sudden calcium influx at the tear and stabilize the open rim so repair supplies can mobilize next.',
            es: 'Proceso: detección de rotura. Usa Ensamblar / unir [2] para captar la entrada brusca de calcio, contener los bordes abiertos y movilizar el suministro de parches.',
          },
        },
        compartment: {
          simple: { en: 'Outer Skin · Open Tear', es: 'Envoltura exterior · Brecha abierta' },
          process: { en: 'Cell Boundary · Wound Site', es: 'Frontera celular · Zona rasgada' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to grab and hold the torn edges right away.',
            es: 'Pulsa [2] para Conectar y sujetar cuanto antes los bordes del desgarro.',
          },
          process: {
            en: 'Assemble / Link [2] translates the calcium surge into immediate wound containment before lipid replenishment in step 2.',
            es: 'Ensamblar / unir [2] transforma la entrada de calcio en contención inmediata antes de reponer lípidos en el paso 2.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Calcium is much higher outside than inside—so a sudden splash of calcium works like an instant break-in alarm!',
            es: 'Hay mucho más calcio fuera que dentro; por eso una entrada brusca funciona como una alarma instantánea de rotura.',
          },
          process: {
            en: 'Calcium influx turns a physical puncture into a localized biochemical alert, preventing the tear from widening.',
            es: 'La entrada de calcio convierte una rotura física en una alerta localizada que frena la expansión de la grieta.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Make Fresh Skin Patches', es: '2. Fabricar parches nuevos para la envoltura' },
          process: { en: '2. Emergency Lipid Synthesis', es: '2. Síntesis urgente de lípidos de membrana' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] in the Lipid Maker to cook up fresh patching material for the torn outer skin.',
            es: 'Usa Activar / cambiar [3] en la fábrica de lípidos para producir material de parcheo nuevo para la envoltura.',
          },
          process: {
            en: 'Process: boundary-lipid biosynthesis. Use Trigger Step [3] in the smooth lipid network to generate replacement membrane lipids that supply repair vesicles in step 3.',
            es: 'Proceso: biosíntesis de lípidos de frontera. Usa Ejecutar paso [3] en la red lipídica para fabricar repuestos que abastezcan las vesículas de parcheo del paso 3.',
          },
        },
        compartment: {
          simple: { en: 'Lipid & Supply Maker', es: 'Fábrica de lípidos' },
          process: { en: 'Lipid Synthesis Network', es: 'Red de síntesis de lípidos' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to make fresh patches for the skin.',
            es: 'Pulsa [3] para Activar / cambiar y fabricar los parches nuevos.',
          },
          process: {
            en: 'Trigger Step [3] replenishes membrane building blocks so repair bubbles can mobilize in step 3.',
            es: 'Ejecutar paso [3] repone lípidos de membrana para abastecer las vesículas de reparación del paso 3.',
          },
        },
        biologyNote: {
          simple: {
            en: 'The cell’s skin is built of flexible fat-like tiles—the Lipid Maker keeps fresh tiles ready for repairs and growth.',
            es: 'La envoltura está hecha de piezas flexibles de lípidos; la fábrica mantiene repuestos listos para reparar o crecer.',
          },
          process: {
            en: 'Rapid lipid synthesis links internal supply networks directly to emergency boundary patching.',
            es: 'La síntesis rápida de lípidos conecta la red interna de suministros con el parcheo urgente de la frontera.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Rush Repair Bubbles to the Hole', es: '3. Acercar burbujas de reparación al hueco' },
          process: { en: '3. Rapid Vesicle Recruitment to the Breach', es: '3. Movilización urgente de vesículas de parcheo' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to rush emergency patch bubbles straight to the open rip in the outer skin.',
            es: 'Usa Mover / entregar [5] para llevar a toda velocidad las burbujas de reparación justo hasta el hueco abierto.',
          },
          process: {
            en: 'Process: targeted repair trafficking. Use Route / Deliver [5] to mobilize nearby internal vesicles right beneath the tear so they can fuse a patch in step 4.',
            es: 'Proceso: tráfico de reparación dirigida. Usa Transportar carga [5] para reunir vesículas internas bajo la brecha y preparar la fusión del paso 4.',
          },
        },
        compartment: {
          simple: { en: 'Rescue Route · Toward Tear', es: 'Ruta de rescate · Hacia la brecha' },
          process: { en: 'Repair Traffic · Breach Approach', es: 'Tráfico de reparación · Acercamiento' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to bring the patch bubbles right up to the hole.',
            es: 'Pulsa [5] para Mover / entregar y acercar las burbujas al desgarro.',
          },
          process: {
            en: 'Route / Deliver [5] concentrates reserve vesicles at the lesion site for immediate sealing in step 4.',
            es: 'Transportar carga [5] concentra vesículas de reserva justo bajo la lesión para sellarla en el paso 4.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Cells keep nearby bubbles on standby so repair material arrives at a rip in mere seconds.',
            es: 'La célula mantiene burbujas cerca de la pared para que los parches lleguen a una rotura en cuestión de segundos.',
          },
          process: {
            en: 'Localized vesicle recruitment turns internal membrane reserves into an instant emergency patch supply.',
            es: 'La movilización local convierte las reservas internas de membrana en un parche de respuesta inmediata.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Seal the Rip With a Lipid Patch', es: '4. Sellar la brecha con el parche' },
          process: { en: '4. Calcium-Triggered Patch Fusion', es: '4. Fusión del parche activada por calcio' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to fuse the repair bubbles across the tear and stop the leak right away!',
            es: 'Usa Conectar [2] para fusionar las burbujas sobre el hueco y detener la fuga al instante.',
          },
          process: {
            en: 'Process: emergency patch fusion. Use Assemble / Link [2] to fuse recruited vesicles across the breach in response to calcium, restoring a watertight seal before rim trimming.',
            es: 'Proceso: fusión de parcheo. Usa Ensamblar / unir [2] para fusionar las vesículas reunidas sobre la abertura y cerrar la fuga antes de recortar el borde.',
          },
        },
        compartment: {
          simple: { en: 'Outer Skin · Patch Sealing', es: 'Envoltura exterior · Sellado' },
          process: { en: 'Cell Boundary · Patch Fusion', es: 'Frontera celular · Fusión del parche' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to fuse the repair patch tightly across the hole.',
            es: 'Pulsa [2] para Conectar y sellar el parche sobre el hueco.',
          },
          process: {
            en: 'Assemble / Link [2] seals the open wound immediately, stopping calcium overload before cleanup in step 5.',
            es: 'Ensamblar / unir [2] cierra la herida al instante y detiene la entrada de calcio antes del recorte del paso 5.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Multiple bubbles blend into one smooth bandage that plugs the hole before the cell loses what is inside.',
            es: 'Varias burbujas se funden formando un parche continuo que tapa el hueco antes de que se escape el interior celular.',
          },
          process: {
            en: 'Calcium-gated fusion patches large wounds rapidly, connecting vesicle recruitment directly to barrier restoration.',
            es: 'La fusión activada por calcio sella heridas grandes en segundos y enlaza la llegada de vesículas con la recuperación de la barrera.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Trim Away the Scarred Edge', es: '5. Recortar el borde dañado' },
          process: { en: '5. Spiral Pinching & Damaged-Rim Shedding', es: '5. Recorte en espiral del borde lesionado' },
        },
        objective: {
          simple: {
            en: 'Use Clean & Recycle [6] to tighten a tiny spiral around the rough scarred patch and snip it cleanly outward.',
            es: 'Usa Limpiar y reciclar [6] para cerrar una espiral alrededor del borde dañado y desprenderlo hacia fuera sin fugas.',
          },
          process: {
            en: 'Process: membrane-rim shedding. Use Break Down & Recycle [6] to pinch off and shed the scarred membrane segment outward, leaving a smooth boundary ready for inner reinforcement.',
            es: 'Proceso: recorte del borde lesionado. Usa Desmontar y reciclar [6] para desprender hacia el exterior el tramo dañado y dejar lisa la frontera antes del refuerzo interno.',
          },
        },
        compartment: {
          simple: { en: 'Outer Skin · Smooth Trim', es: 'Envoltura exterior · Recorte limpio' },
          process: { en: 'Cell Boundary · Rim Shedding', es: 'Frontera celular · Recorte en espiral' },
        },
        hint: {
          simple: {
            en: 'Press [6] for Clean & Recycle to shed the scarred bit cleanly outward.',
            es: 'Pulsa [6] para Limpiar y reciclar y quitar el borde estropeado.',
          },
          process: {
            en: 'Break Down & Recycle [6] removes the damaged pore rim so step 6 can re-anchor the internal support mesh cleanly.',
            es: 'Desmontar y reciclar [6] retira el borde dañado para que el paso 6 pueda volver a sujetar la malla de soporte.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Squeezing a spiral ring pinches off the damaged scrap like tying off a balloon—leaving the skin smooth again.',
            es: 'Una espiral que se cierra va desprendiendo el trozo dañado como al atar un globo, dejando otra vez lisa la envoltura.',
          },
          process: {
            en: 'Outward shedding clears scarred membrane patches while preserving seal integrity, preparing the site for structural rebuild.',
            es: 'El desprendimiento hacia afuera elimina zonas dañadas sin abrir fugas y prepara el sitio para el refuerzo estructural.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Brace the Inner Support Mesh', es: '6. Reforzar la malla de soporte interior' },
          process: { en: '6. Structural Support Restoration', es: '6. Reconstrucción del soporte estructural interno' },
        },
        objective: {
          simple: {
            en: 'Use Shape Helper [4] to re-weave the support cables right under the fresh patch so the wall stays strong!',
            es: 'Usa Dar forma [4] para volver a tejer los cables de soporte bajo el parche nuevo y devolver toda la firmeza a la pared.',
          },
          process: {
            en: 'Process: cortical-mesh remodeling. Use Guide Folding [4] to rebuild and anchor the inner filament scaffold beneath the repaired boundary, completing full mechanical recovery.',
            es: 'Proceso: remodelación de la malla interna. Usa Guiar plegado [4] para reconstruir y anclar el entramado de soporte bajo la frontera reparada y completar la recuperación.',
          },
        },
        compartment: {
          simple: { en: 'Inner Wall · Support Cables', es: 'Pared interna · Cables de soporte' },
          process: { en: 'Cell Boundary · Support Scaffold', es: 'Frontera celular · Soporte interno' },
        },
        hint: {
          simple: {
            en: 'Press [4] for Shape Helper to re-anchor the support cables under the patch!',
            es: 'Pulsa [4] para Dar forma y volver a sujetar los cables de soporte.',
          },
          process: {
            en: 'Guide Folding [4] restores mechanical toughness so the repaired boundary resists future stress.',
            es: 'Guiar plegado [4] devuelve la resistencia mecánica para que la zona reparada aguante nuevas tensiones.',
          },
        },
        biologyNote: {
          simple: {
            en: 'A woven net of inner cables backs up the outer skin like steel rods inside concrete, keeping the cell tough and springy.',
            es: 'Una red tejida de cables internos respalda la envoltura como vigas bajo una pared, dándole fuerza y elasticidad.',
          },
          process: {
            en: 'Re-anchoring the structural scaffold completes membrane repair, restoring both watertightness and physical resilience.',
            es: 'Volver a anclar la malla interna cierra la reparación y devuelve tanto el sellado como la resistencia física.',
          },
        },
      },
    ],
  },

  'should-we-divide': {
    subtitle: {
      simple: {
        en: 'Safe Division · Spot Break → Wake Guardian → Hit Pause Brake → Mend DNA → Release Brake → Approve Split',
        es: 'División segura · Detectar rotura → Despertar guardiana → Frenar división → Reparar ADN → Soltar freno → Aprobar',
      },
      process: {
        en: 'Division Checkpoint · Damage Detection → Guardian Activation → Cycle Pause → DNA Repair → Brake Reset → Safe Division',
        es: 'Control de división · Detección de daño → Activación del guardián → Pausa del ciclo → Reparación → Reinicio → División',
      },
    },
    completionSummary: {
      simple: {
        en: 'You spotted the snapped DNA strand before division started, woke up the DNA Guardian, hit the safety brake to buy time, mended the broken DNA cleanly back into one piece, released the brake, and gave the green light for safe cell division!',
        es: 'Detectaste la hebra de ADN partida antes de que empezara la división, despertaste a la guardiana del ADN, pisaste el freno de seguridad para ganar tiempo, reparaste limpiamente el ADN roto, soltaste el freno y diste luz verde a una división celular segura.',
      },
      process: {
        en: 'You navigated the complete cell-cycle safety checkpoint: damage sensing activated the DNA guardian, checkpoint arrest paused copying to create a repair window, double-strand repair mended the chromosome, guardian reset lifted the brake, and alignment verification cleared safe cell division.',
        es: 'Superaste todo el punto de control del ciclo celular: la detección del daño activó al guardián genético, el freno pausó la copia para abrir una ventana de reparación, la sutura unió el cromosoma roto, el reinicio soltó el freno y la verificación de alineación aprobó la división segura.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: '1. Spot the Snapped DNA Strand', es: '1. Detectar la hebra de ADN rota' },
          process: { en: '1. DNA-Break Sensing (Checkpoint Alarm)', es: '1. Detección de rotura del ADN (alarma de control)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to lock onto the snapped DNA ends and trigger the safety alarm right away.',
            es: 'Usa Conectar [2] para sujetar los extremos rotos del ADN y disparar enseguida la alarma de seguridad.',
          },
          process: {
            en: 'Process: DNA-damage sensing. Use Assemble / Link [2] to detect the broken chromosome ends and fire the checkpoint alarm that activates the DNA guardian in step 2.',
            es: 'Proceso: detección de daño genético. Usa Ensamblar / unir [2] para reconocer los extremos rotos del cromosoma y activar la alarma que despierta al guardián del paso 2.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Broken DNA', es: 'Centro de control · ADN roto' },
          process: { en: 'Gene Control · Break Detection', es: 'Control genético · Detección de rotura' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to grab the broken DNA ends and sound the alarm.',
            es: 'Pulsa [2] para Conectar, sujetar los extremos rotos y dar la alarma.',
          },
          process: {
            en: 'Assemble / Link [2] senses the double-strand break and sends the emergency cue to step 2.',
            es: 'Ensamblar / unir [2] detecta la rotura y envía la señal de emergencia hacia el paso 2.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Before a cell splits into two, patrol scouts check every single DNA book to make sure no pages are torn in half.',
            es: 'Antes de dividirse en dos, unos centinelas revisan cada manual de ADN para asegurarse de que no haya páginas partidas.',
          },
          process: {
            en: 'Damage sensors rapidly detect broken chromosomes, initiating the checkpoint cascade before faulty DNA can be copied.',
            es: 'Los sensores detectan al instante las roturas cromosómicas e inician el punto de control antes de copiar ADN dañado.',
          },
        },
      },
      {
        title: {
          simple: { en: '2. Wake Up the DNA Guardian', es: '2. Despertar a la guardiana del ADN' },
          process: { en: '2. Guardian Stabilization (Checkpoint Relay)', es: '2. Activación del guardián del ciclo celular' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to protect and wake up the DNA Guardian so it takes charge of the emergency.',
            es: 'Usa Activar / cambiar [3] para activar a la guardiana del ADN y dejar que tome el mando de la emergencia.',
          },
          process: {
            en: 'Process: checkpoint guardian activation. Use Trigger Step [3] to stabilize the master safety guardian so it can command a division pause in step 3.',
            es: 'Proceso: estabilización del guardián. Usa Ejecutar paso [3] para activar al guardián central de seguridad y permitirle frenar la división en el paso 3.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Guardian Post', es: 'Centro de control · Puesto de guardia' },
          process: { en: 'Gene Control · Guardian Activation', es: 'Control genético · Activación del guardián' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to wake and steady the DNA Guardian.',
            es: 'Pulsa [3] para Activar / cambiar y despertar a la guardiana del ADN.',
          },
          process: {
            en: 'Trigger Step [3] shields the guardian from normal turnover so it builds up and triggers the safety brake next.',
            es: 'Ejecutar paso [3] evita que el guardián se retire antes de tiempo y le permite activar el freno en el paso 3.',
          },
        },
        biologyNote: {
          simple: {
            en: 'In calm times the guardian stays quiet—when danger hits, an alarm tag protects it so it springs straight into action!',
            es: 'En tiempos tranquilos la guardiana permanece quieta; cuando surge un daño, la alarma la activa de inmediato para tomar el control.',
          },
          process: {
            en: 'Guardian stabilization links break detection directly to transcriptional control of cell-cycle arrest.',
            es: 'La estabilización del guardián conecta la detección del daño con el control genético que detiene la división.',
          },
        },
      },
      {
        title: {
          simple: { en: '3. Hit the Division Safety Brake', es: '3. Pisar el freno de la división' },
          process: { en: '3. Cell-Cycle Arrest (Pausing Before Copying)', es: '3. Detención del ciclo celular (pausa segura)' },
        },
        objective: {
          simple: {
            en: 'Use Connect [2] to engage the safety brake so the cell pauses division until the snapped DNA is fixed.',
            es: 'Usa Conectar [2] para activar el freno de seguridad y pausar la división hasta que el ADN vuelva a estar entero.',
          },
          process: {
            en: 'Process: checkpoint arrest. Use Assemble / Link [2] to lock down the cycle-advancing engine, holding the cell in pause mode so DNA repair can work safely in step 4.',
            es: 'Proceso: freno de control. Usa Ensamblar / unir [2] para bloquear el motor del ciclo celular y abrir una pausa segura donde reparar el ADN en el paso 4.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Safety Brake', es: 'Centro de control · Freno de seguridad' },
          process: { en: 'Gene Control · Cycle Arrest', es: 'Control genético · Pausa del ciclo' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect to lock on the safety brake and pause division.',
            es: 'Pulsa [2] para Conectar y poner el freno antes de reparar el ADN.',
          },
          process: {
            en: 'Assemble / Link [2] halts progression into DNA copying, giving step 4’s repair crew time to mend the break.',
            es: 'Ensamblar / unir [2] frena el avance hacia la copia del ADN y da margen al equipo de reparación del paso 4.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Stopping the clock buys precious time—if the cell rushed ahead right now, daughter cells would inherit broken recipes.',
            es: 'Detener el reloj gana un tiempo valioso: si la célula siguiera adelante, las células hijas heredarían recetas rotas.',
          },
          process: {
            en: 'Temporary cycle arrest prevents damaged chromosomes from entering replication, protecting genome integrity across generations.',
            es: 'La pausa temporal impide copiar cromosomas rotos y protege la integridad del genoma en las nuevas células.',
          },
        },
      },
      {
        title: {
          simple: { en: '4. Mend the Broken DNA Back Together', es: '4. Reparar y volver a unir el ADN roto' },
          process: { en: '4. Double-Strand DNA Repair (End Joining)', es: '4. Reparación de doble cadena (sutura del ADN)' },
        },
        objective: {
          simple: {
            en: 'Use Activate / Change [3] to pull both broken DNA ends neatly together and stitch the strand whole again.',
            es: 'Usa Activar / cambiar [3] para juntar ambos extremos rotos del ADN y coser la hebra hasta dejarla entera otra vez.',
          },
          process: {
            en: 'Process: double-strand break repair. Use Trigger Step [3] to bridge and reseal both severed chromosome ends, restoring intact DNA so the checkpoint brake can lift in step 5.',
            es: 'Proceso: reparación de rotura de doble cadena. Usa Ejecutar paso [3] para acercar y sellar ambos extremos del cromosoma, restaurando el ADN antes de soltar el freno.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · DNA Mending', es: 'Centro de control · Reparación del ADN' },
          process: { en: 'Gene Control · DNA Repair', es: 'Control genético · Sutura del ADN' },
        },
        hint: {
          simple: {
            en: 'Press [3] for Activate / Change to stitch the snapped DNA back into one strand.',
            es: 'Pulsa [3] para Activar / cambiar y coser el ADN roto.',
          },
          process: {
            en: 'Trigger Step [3] seals the chromosome break, turning off the damage alarm so step 5 can release the brake.',
            es: 'Ejecutar paso [3] sella la rotura cromosómica y apaga la alarma de daño para poder soltar el freno en el paso 5.',
          },
        },
        biologyNote: {
          simple: {
            en: 'DNA repair teams act like careful bookbinders—lining up the torn edges and sealing them back into one continuous strand.',
            es: 'Los equipos de reparación actúan como encuadernadores cuidadosos: alinean los bordes rotos y dejan la cadena continua otra vez.',
          },
          process: {
            en: 'Resealing double-strand breaks removes the checkpoint trigger, linking successful repair directly to recovery.',
            es: 'Sellar la rotura elimina la señal de alarma y enlaza directamente la reparación exitosa con la reanudación del ciclo.',
          },
        },
      },
      {
        title: {
          simple: { en: '5. Release the Safety Brake Now That DNA Is Safe', es: '5. Soltar el freno cuando el ADN está sano' },
          process: { en: '5. Checkpoint Reset (Lifting the Brake)', es: '5. Reinicio del punto de control (soltar el freno)' },
        },
        objective: {
          simple: {
            en: 'Use Clean & Recycle [6] to stand down the extra guardian alerts now that the DNA is completely healed.',
            es: 'Usa Limpiar y reciclar [6] para retirar las alertas extra de la guardiana ahora que el ADN está completamente sano.',
          },
          process: {
            en: 'Process: checkpoint recovery. Use Break Down & Recycle [6] to clear excess guardian proteins once repair is verified, lifting the pause brake for final division approval.',
            es: 'Proceso: recuperación del control. Usa Desmontar y reciclar [6] para retirar el exceso de guardián tras confirmar la reparación y levantar la pausa hacia la división.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Brake Release', es: 'Centro de control · Liberación del freno' },
          process: { en: 'Gene Control · Checkpoint Reset', es: 'Control genético · Reinicio' },
        },
        hint: {
          simple: {
            en: 'Press [6] for Clean & Recycle to release the emergency brake now that repairs are done.',
            es: 'Pulsa [6] para Limpiar y reciclar y soltar el freno tras completar la reparación.',
          },
          process: {
            en: 'Break Down & Recycle [6] resets the guardian loop so the cell can advance to the final division check in step 6.',
            es: 'Desmontar y reciclar [6] reinicia el circuito del guardián para avanzar hacia la comprobación final del paso 6.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Knowing when to turn OFF an emergency alarm is just as important as turning it on—otherwise the cell stays frozen forever.',
            es: 'Saber cuándo apagar una alarma de emergencia es tan importante como encenderla; de lo contrario la célula quedaría frenada para siempre.',
          },
          process: {
            en: 'Negative feedback clears the guardian once damage disappears, reconnecting repair completion to orderly cycle progression.',
            es: 'La retroalimentación negativa retira el freno al desaparecer el daño y devuelve la célula al avance ordenado del ciclo.',
          },
        },
      },
      {
        title: {
          simple: { en: '6. Verify Alignment & Approve Safe Division', es: '6. Confirmar el orden y aprobar la división' },
          process: { en: '6. Division Alignment Check (Final Clearance)', es: '6. Control de alineación (aprobación de división)' },
        },
        objective: {
          simple: {
            en: 'Use Move / Deliver [5] to check that every twin DNA bundle is lined up evenly and give the green light to divide!',
            es: 'Usa Mover / entregar [5] para comprobar que todas las copias gemelas de ADN estén bien alineadas y dar luz verde a la división.',
          },
          process: {
            en: 'Process: mitotic alignment checkpoint. Use Route / Deliver [5] to verify that every paired chromosome is attached evenly to both poles before clearing balanced cell division.',
            es: 'Proceso: punto de control del reparto. Usa Transportar carga [5] para confirmar que cada par de copias esté bien sujeto hacia ambos polos antes de autorizar la división equilibrada.',
          },
        },
        compartment: {
          simple: { en: 'Control Center · Division Green Light', es: 'Centro de control · Luz verde' },
          process: { en: 'Gene Control · Final Division Check', es: 'Control genético · Control final' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver to approve clean, balanced cell division!',
            es: 'Pulsa [5] para Mover / entregar y aprobar una división limpia y equilibrada.',
          },
          process: {
            en: 'Route / Deliver [5] passes the final alignment checkpoint, allowing one complete cell to divide safely into two.',
            es: 'Transportar carga [5] supera el último filtro de seguridad y permite que la célula se divida en dos células completas.',
          },
        },
        biologyNote: {
          simple: {
            en: 'One final check ensures both new daughter cells get an exact, complete copy of the DNA library—the true purpose of life making more life!',
            es: 'Una última comprobación asegura que ambas células hijas reciban una copia exacta y completa del ADN: así la vida crea más vida.',
          },
          process: {
            en: 'The alignment checkpoint guarantees equal chromosome inheritance, crowning every cellular process with safe reproduction.',
            es: 'El control de alineación garantiza un reparto exacto de los cromosomas y corona todos los procesos celulares con una división segura.',
          },
        },
      },
    ],
  },

  'tutorial-first-steps': {
    subtitle: {
      simple: {
        en: 'Practice Room · Make Energy → Build a Piece → Fold Into Shape → Deliver & Try Power-Ups',
        es: 'Sala de práctica · Conseguir energía → Armar una pieza → Darle forma → Entregar y probar mejoras',
      },
      process: {
        en: 'Training Pathway · Energy Activation → Protein Assembly → Assisted Folding → Vesicular Delivery',
        es: 'Ruta de práctica · Activación energética → Ensamblaje → Plegado asistido → Entrega vesicular',
      },
    },
    completionSummary: {
      simple: {
        en: 'You practiced swimming around, switching tools, grabbing side-quest bonuses, and linking four simple steps into a 3D event chain. Now you are ready to explore the whole living cell!',
        es: 'Practicaste cómo moverte, cambiar de herramienta, aprovechar las misiones secundarias con mejoras y enlazar cuatro pasos sencillos en una cadena 3D. ¡Ya estás listo para explorar toda la célula viva!',
      },
      process: {
        en: 'You practiced navigation, process tools, side-quest bonuses, and connecting four linked biological stages—energy activation, protein assembly, guided folding, and vesicular delivery—into one 3D schematic cascade.',
        es: 'Practicaste la navegación, las herramientas de proceso, las mejoras secundarias y cómo enlazar cuatro etapas —activación energética, ensamblaje, plegado guiado y entrega vesicular— en una cascada 3D.',
      },
    },
    stages: [
      {
        title: {
          simple: { en: 'Step 1: Spark Fresh Energy Fuel', es: 'Paso 1: Encender combustible de energía' },
          process: { en: 'Step 1: Activate Cellular Energy Supply', es: 'Paso 1: Activar el suministro de energía' },
        },
        objective: {
          simple: {
            en: 'Swim forward, pick Activate / Change [3], aim at the glowing energy orb, and press [E] or Click.',
            es: 'Nada hacia adelante, elige Activar / cambiar [3], apunta a la esfera luminosa de energía y pulsa [E] o haz clic.',
          },
          process: {
            en: 'Process: energy activation. Swim forward, equip Trigger Step [3], aim at the glowing energy station, and press [E] or Click to fuel the assembly step ahead.',
            es: 'Proceso: activación energética. Avanza, equipa Ejecutar paso [3], apunta a la estación de energía luminosa y pulsa [E] o haz clic para alimentar el paso siguiente.',
          },
        },
        compartment: {
          simple: { en: 'Practice · Getting Energy', es: 'Práctica · Conseguir energía' },
          process: { en: 'Training · Energy Activation', es: 'Práctica · Activación energética' },
        },
        hint: {
          simple: {
            en: 'Use WASD / Arrows (or the left stick) to swim, and drag (or use the right stick) to look. Press [3] then [E]!',
            es: 'Usa WASD / Flechas (o el control izquierdo) para nadar y arrastra (o usa el control derecho) para mirar. ¡Pulsa [3] y luego [E]!',
          },
          process: {
            en: 'Swim with WASD / Arrows (left stick) and look with mouse drag (right stick). Equip Trigger Step [3] and press [E] to fuel the workflow.',
            es: 'Nada con WASD / Flechas (control izquierdo) y mira arrastrando (control derecho). Equipa Ejecutar paso [3] y pulsa [E].',
          },
        },
        biologyNote: {
          simple: {
            en: 'Every single job inside a living cell runs on tiny sparks of chemical fuel.',
            es: 'Cada tarea dentro de una célula viva funciona gracias a pequeñas chispas de combustible químico.',
          },
          process: {
            en: 'Energy activation powers every subsequent process—without fuel, assembly, folding, and transport cannot run.',
            es: 'La activación energética impulsa todos los procesos posteriores: sin energía no pueden avanzar el montaje, el plegado ni el transporte.',
          },
        },
      },
      {
        title: {
          simple: { en: 'Step 2: Snap Parts Into a New Protein', es: 'Paso 2: Unir piezas en una proteína nueva' },
          process: { en: 'Step 2: Assemble a New Protein Chain', es: 'Paso 2: Ensamblar una nueva cadena proteica' },
        },
        objective: {
          simple: {
            en: 'Swim to the Protein Builder ahead, pick Connect [2], and join building blocks into a starter protein.',
            es: 'Avanza al constructor de enfrente, elige Conectar [2] y une bloques para armar tu primera proteína.',
          },
          process: {
            en: 'Process: protein assembly. Move to the assembly unit ahead, equip Assemble / Link [2], and link amino acids into a fresh chain ready for folding next.',
            es: 'Proceso: ensamblaje proteico. Avanza a la unidad de ensamblaje, equipa Ensamblar / unir [2] y une aminoácidos en una cadena lista para plegarse después.',
          },
        },
        compartment: {
          simple: { en: 'Practice · Putting Parts Together', es: 'Práctica · Unir piezas' },
          process: { en: 'Training · Protein Assembly', es: 'Práctica · Ensamblaje proteico' },
        },
        hint: {
          simple: {
            en: 'Press [2] for Connect—or try a glowing Side Quest pod nearby to get a fun bonus Power-Up!',
            es: 'Pulsa [2] para Conectar, o prueba una cápsula de misión secundaria cercana para ganar una mejora temporal.',
          },
          process: {
            en: 'Press [2] for Assemble / Link to build the chain, or clear a nearby side quest first to earn a timed Power-Up.',
            es: 'Pulsa [2] para Ensamblar / unir, o completa primero una misión secundaria cercana para probar una mejora.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Cells are always snapping small building blocks into chains to make the tools they need.',
            es: 'Las células están uniendo bloques pequeños todo el tiempo para fabricar las herramientas que necesitan.',
          },
          process: {
            en: 'Protein assembly spends cellular energy to connect raw building blocks into chains that must fold next to become active.',
            es: 'El ensamblaje consume energía para unir bloques en cadenas que enseguida deberán plegarse para funcionar.',
          },
        },
      },
      {
        title: {
          simple: { en: 'Step 3: Fold the Protein Into 3D Shape', es: 'Paso 3: Doblar la proteína en su forma 3D' },
          process: { en: 'Step 3: Guide Assisted 3D Folding', es: 'Paso 3: Guiar el plegado asistido en 3D' },
        },
        objective: {
          simple: {
            en: 'Swim up to the folding helper, pick Shape Helper [4], and fold the new chain into its crisp 3D shape.',
            es: 'Acércate a la estación de plegado, elige Dar forma [4] y dobla la cadena nueva hasta darle su forma 3D.',
          },
          process: {
            en: 'Process: assisted protein folding. Approach the folding station, equip Guide Folding [4], and shape the newly assembled chain so it qualifies for vesicular delivery next.',
            es: 'Proceso: plegado asistido. Acércate a la estación de plegado, equipa Guiar plegado [4] y da forma 3D a la cadena para habilitar la entrega del último paso.',
          },
        },
        compartment: {
          simple: { en: 'Practice · Shaping the Tool', es: 'Práctica · Dar forma' },
          process: { en: 'Training · Assisted Folding', es: 'Práctica · Plegado asistido' },
        },
        hint: {
          simple: {
            en: 'Press [4] for Shape Helper. Clearing tangled side-quest pods nearby also lowers backlog and rewards Power-Ups!',
            es: 'Pulsa [4] para Dar forma. Limpiar las piezas enredadas de las misiones secundarias reduce el atasco y da mejoras.',
          },
          process: {
            en: 'Equip Guide Folding [4] to complete 3D shaping and unlock the final transport stage.',
            es: 'Equipa Guiar plegado [4] para terminar la forma 3D y desbloquear el paso de transporte final.',
          },
        },
        biologyNote: {
          simple: {
            en: 'A protein only starts working once it folds neatly into its exact 3D shape.',
            es: 'Una proteína solo empieza a funcionar cuando queda bien doblada en su forma tridimensional exacta.',
          },
          process: {
            en: 'Guided folding links synthesis to transport: only properly shaped proteins pass inspection for delivery.',
            es: 'El plegado guiado conecta la síntesis con el transporte: solo las proteínas bien formadas pasan a entrega.',
          },
        },
      },
      {
        title: {
          simple: { en: 'Step 4: Deliver the Bubble & Watch the Chain!', es: 'Paso 4: Entregar la burbuja y ver la cadena' },
          process: { en: 'Step 4: Complete Vesicular Delivery & Cascade', es: 'Paso 4: Completar la entrega y ver la cascada' },
        },
        objective: {
          simple: {
            en: 'Pick Move / Deliver [5] and guide the glowing bubble home to watch your first 3D event chain!',
            es: 'Elige Mover / entregar [5] y entrega la burbuja luminosa para ver tu primera cadena animada en 3D.',
          },
          process: {
            en: 'Process: vesicular delivery. Equip Route / Deliver [5] and dock the finished carrier to connect all four stages into a 3D schematic process cascade!',
            es: 'Proceso: entrega vesicular. Equipa Transportar carga [5] y acopla el paquete listo para ver las cuatro etapas conectadas en una cascada esquemática 3D.',
          },
        },
        compartment: {
          simple: { en: 'Practice · Delivery Finish', es: 'Práctica · Entrega final' },
          process: { en: 'Training · Vesicular Delivery', es: 'Práctica · Entrega vesicular' },
        },
        hint: {
          simple: {
            en: 'Press [5] for Move / Deliver and interact with the glowing bubble to finish the tutorial!',
            es: 'Pulsa [5] para Mover / entregar e interactúa con la burbuja luminosa para terminar el tutorial.',
          },
          process: {
            en: 'Equip Route / Deliver [5] and dock the vesicle to finish training and watch the linked 3D cascade.',
            es: 'Equipa Transportar carga [5] y acopla la vesícula para finalizar la práctica y ver la cascada 3D.',
          },
        },
        biologyNote: {
          simple: {
            en: 'Inside a living cell, every job connects to the next—energy, building, shaping, and delivering all work as one team!',
            es: 'En una célula viva cada tarea se enlaza con la siguiente: energía, montaje, plegado y entrega trabajan en equipo.',
          },
          process: {
            en: 'Every cellular pathway links energy, synthesis, folding, and transport into one coupled causal cascade.',
            es: 'Cada vía celular enlaza energía, síntesis, plegado y transporte en una sola cascada causal conectada.',
          },
        },
      },
    ],
  },
};
