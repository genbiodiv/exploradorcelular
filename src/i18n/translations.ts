import type { Language, MolecularToolId, TerminologyMode } from '../types/game';
import { adaptTextForMode, getActiveTerminologyMode } from './terminology';

export const UI_STRINGS = {
  title: {
    en: 'The Inner Life of the Cell',
    es: 'La vida interna de la célula',
  },
  subtitle: {
    en: '',
    es: '',
  },
  enterCell: {
    en: 'Enter the Cell',
    es: 'Entrar en la célula',
  },
  continueCell: {
    en: 'Resume Last Save',
    es: 'Continuar partida',
  },
  startOver: {
    en: 'Start Over',
    es: 'Empezar de cero',
  },
  confirmStartOver: {
    en: 'Reset all saved missions & artifacts and start fresh?',
    es: '¿Seguro que quieres borrar todo tu progreso y empezar desde cero?',
  },
  confirmResetBtn: {
    en: 'Yes, Start Over',
    es: 'Sí, empezar de cero',
  },
  cancel: {
    en: 'Cancel',
    es: 'Cancelar',
  },
  languageStyleLabel: {
    en: 'Explanation Style',
    es: 'Nivel de lenguaje',
  },
  visualStyleLabel: {
    en: 'Visual Aesthetic',
    es: 'Estilo visual',
  },
  cycleVisualStyle: {
    en: 'Switch Visual Style',
    es: 'Cambiar estilo visual',
  },
  watchCellDivision: {
    en: 'Watch Cell Division',
    es: 'Ver división celular',
  },
  beginCellDivision: {
    en: 'Trigger Cell Division (Mitosis)',
    es: 'Iniciar división celular (mitosis)',
  },
  startNewCellCycle: {
    en: 'Start Over (New Cell Cycle)',
    es: 'Empezar un nuevo ciclo',
  },
  replayDivision: {
    en: 'Replay Division',
    es: 'Volver a ver la división',
  },
  replayAnimation: {
    en: 'Replay Animation',
    es: 'Volver a ver la animación',
  },
  keepExploring: {
    en: 'Keep Exploring Cell',
    es: 'Seguir explorando',
  },
  skipToFinale: {
    en: 'Skip to Daughter Cells',
    es: 'Ir al final',
  },
  cellDivisionCompleteTitle: {
    en: 'Cell Division Complete — Two Living Cells!',
    es: '¡División celular completada: dos células vivas!',
  },
  settings: {
    en: 'Settings',
    es: 'Ajustes',
  },
  sensorCalibration: {
    en: 'Sensor Calibration',
    es: 'Calibrar sensores',
  },
  controlsHintDesktop: {
    en: 'Space + Arrows/WASD Swim · Shift + Arrows/WASD Rotate · Mouse Drag Look · E / Click Interact · V Camera · I Trove · M Map · Esc Pause',
    es: 'Espacio + Flechas/WASD: nadar · Shift + Flechas/WASD: girar · Arrastrar: mirar · E / Clic: interactuar · V: cámara · I: colección · M: mapa · Esc: pausa',
  },
  controlsHintMobile: {
    en: 'Left Stick Swim · Up/Down Dive · Right Stick Look · Action Buttons to Interact & Scan',
    es: 'Control izq.: nadar · Subir/Bajar · Control der.: mirar · Botones: interactuar y escanear',
  },
  cellLobby: {
    en: 'Living Cell Lobby',
    es: 'Interior de la célula',
  },
  activeMission: {
    en: 'Active Mission',
    es: 'Misión activa',
  },
  objective: {
    en: 'Objective',
    es: 'Objetivo',
  },
  stage: {
    en: 'Stage',
    es: 'Etapa',
  },
  lobbyObjectiveIdle: {
    en: 'Explore the organelles in first person. Approach the Nucleus or open the Map [M] to enter "From Gene to Signal".',
    es: 'Explora los orgánulos en primera persona. Acércate al núcleo o abre el mapa [M] para iniciar «Del gen a la señal».',
  },
  lobbyObjectiveDone: {
    en: 'Cell receptor pathway active! Continue exploring the living cell or replay "From Gene to Signal".',
    es: '¡La vía del receptor ya está activa! Sigue explorando la célula o vuelve a jugar «Del gen a la señal».',
  },
  interactPrompt: {
    en: 'Interact',
    es: 'Interactuar',
  },
  inspectPrompt: {
    en: 'Scan',
    es: 'Escanear',
  },
  enterPortal: {
    en: 'Open Mission Portal',
    es: 'Ver misiones',
  },
  clickToLock: {
    en: 'Shift + Arrows/WASD to rotate · Space + Arrows/WASD to swim · Drag also looks',
    es: 'Shift + Flechas/WASD para girar · Espacio + Flechas/WASD para nadar · También puedes arrastrar para mirar',
  },
  map: {
    en: 'Cell Map',
    es: 'Mapa celular',
  },
  journal: {
    en: 'Journal',
    es: 'Diario',
  },
  atlas: {
    en: 'Molecular Atlas',
    es: 'Atlas molecular',
  },
  trove: {
    en: 'Inventory & Concept Trove',
    es: 'Colección y conceptos',
  },
  inventoryTab: {
    en: 'Molecular Inventory',
    es: 'Colección molecular',
  },
  conceptsTab: {
    en: 'Concept Trove',
    es: 'Conceptos clave',
  },
  rewardsAcquired: {
    en: 'Mission Rewards Acquired',
    es: 'Recompensas obtenidas',
  },
  openTrove: {
    en: 'Open Inventory & Trove',
    es: 'Ver colección y conceptos',
  },
  swimElevation: {
    en: 'Depth',
    es: 'Altura',
  },
  pause: {
    en: 'Pause',
    es: 'Pausa',
  },
  resume: {
    en: 'Resume',
    es: 'Reanudar',
  },
  recenter: {
    en: 'Recenter',
    es: 'Centrar',
  },
  cameraView: {
    en: 'Camera View',
    es: 'Cámara',
  },
  cameraFirstPerson: {
    en: '1st Person',
    es: '1.ª persona',
  },
  cameraAerial: {
    en: 'Aerial View',
    es: 'Vista aérea',
  },
  returnToLobby: {
    en: 'Return to Cell Lobby',
    es: 'Volver al interior celular',
  },
  returnToTitle: {
    en: 'Title Screen',
    es: 'Menú principal',
  },
  restartMission: {
    en: 'Restart Mission',
    es: 'Reiniciar misión',
  },
  jumpToCheckpoint: {
    en: 'Return to Checkpoint',
    es: 'Volver al punto de control',
  },
  close: {
    en: 'Close',
    es: 'Cerrar',
  },
  playable: {
    en: 'Playable Campaign',
    es: 'Disponible',
  },
  comingSoon: {
    en: 'Planned Expansion',
    es: 'Próximamente',
  },
  completed: {
    en: 'Completed',
    es: 'Completada',
  },
  launchMission: {
    en: 'Enter Molecular Labyrinth',
    es: 'Iniciar misión',
  },
  resumeCheckpoint: {
    en: 'Resume from Checkpoint',
    es: 'Continuar desde el punto de control',
  },
  notImplementedNote: {
    en: 'Portal architecture prepared for future curriculum module.',
    es: 'Este portal estará disponible en una futura expansión.',
  },
  showHint: {
    en: 'Biology Guide',
    es: 'Pista biológica',
  },
  missionBriefing: {
    en: 'Mission Intro',
    es: 'Introducción',
  },
  welcomeProteinHost: {
    en: 'Your Protein Guide',
    es: 'Tu proteína guía',
  },
  welcomeProblemHeading: {
    en: 'What is happening right now',
    es: '¿Qué está ocurriendo ahora?',
  },
  welcomeWhyHeading: {
    en: 'Why this job matters to the cell',
    es: '¿Por qué es vital para la célula?',
  },
  welcomeConsequenceHeading: {
    en: 'What happens to the cell if this fails',
    es: '¿Qué pasa si este proceso falla?',
  },
  beginMission: {
    en: 'Start Mission',
    es: 'Comenzar misión',
  },
  continueMission: {
    en: 'Continue Mission',
    es: 'Continuar misión',
  },
  dialogueNext: {
    en: 'Next',
    es: 'Siguiente',
  },
  dialogueBack: {
    en: 'Back',
    es: 'Atrás',
  },
  dialogueSkip: {
    en: 'Skip Intro',
    es: 'Saltar intro',
  },
  energyDemandHeading: {
    en: 'Energy & Raw Materials Needed',
    es: 'Energía y recursos necesarios',
  },
  zoomScaleLabel: {
    en: 'Zoom Scale',
    es: 'Escala de zoom',
  },
  zoomShortcutHint: {
    en: 'Wheel or [ / ] / Z',
    es: 'Rueda o [ / ] / Z',
  },
  supplySideQuest: {
    en: 'Outer Supply Circle',
    es: 'Circuito de suministros',
  },
  outerCircleLapHint: {
    en: 'Visit any outer station to refill · 4/4 refreshes loop',
    es: 'Visita cualquier estación exterior para recargar · 4/4 renueva el circuito',
  },
  reserveLowAlert: {
    en: 'Low Reserve',
    es: 'Reserva baja',
  },
  supplyComplete: {
    en: 'All Reserves Balanced',
    es: 'Reservas equilibradas',
  },
  materialsLabel: {
    en: 'Materials',
    es: 'Materiales',
  },
  howToAdvance: {
    en: 'How to Advance',
    es: 'Cómo avanzar',
  },
  targetStation: {
    en: 'Target',
    es: 'Objetivo',
  },
  requiredToolLabel: {
    en: 'Tool',
    es: 'Herramienta',
  },
  equippedCheck: {
    en: 'Equipped',
    es: 'Equipada',
  },
  equipNow: {
    en: 'Equip',
    es: 'Equipar',
  },
  faceTarget: {
    en: 'Face Target [R]',
    es: 'Mirar al objetivo [R]',
  },
  whyItMatters: {
    en: 'Biological Mechanism',
    es: 'Mecanismo biológico',
  },
  lobbyNextStepIdle: {
    en: 'Approach the Nucleus ahead (or open Cell Map [M]) and press [E] to launch "From Gene to Signal".',
    es: 'Acércate al núcleo que tienes delante (o abre el mapa [M]) y pulsa [E] para empezar «Del gen a la señal».',
  },
  lobbyNextStepNear: {
    en: 'Press [E] or click the button below to inspect this organelle and open its mission portal.',
    es: 'Pulsa [E] o el botón de abajo para inspeccionar este orgánulo y ver sus misiones.',
  },
  hideTools: {
    en: 'Hide Tools',
    es: 'Ocultar herramientas',
  },
  showTools: {
    en: 'Show Tools',
    es: 'Mostrar herramientas',
  },
  guideTab: {
    en: 'Guide',
    es: 'Guía',
  },
  hideGuidePanel: {
    en: 'Close Guide Panel [H]',
    es: 'Ocultar guía [H]',
  },
  showGuidePanel: {
    en: 'Open Guide Panel [H]',
    es: 'Mostrar guía [H]',
  },
  magnifyEnter: {
    en: 'Magnifying to Molecular Scale (×100,000)...',
    es: 'Acercándonos a escala molecular (×100.000)...',
  },
  magnifyExit: {
    en: 'Returning to Cellular Scale...',
    es: 'Volviendo a escala celular...',
  },
  cellularDynamics: {
    en: 'Cellular Dynamics',
    es: 'Estado celular',
  },
  atp: {
    en: 'ATP',
    es: 'ATP',
  },
  resources: {
    en: 'Substrates',
    es: 'Sustratos',
  },
  foldingCap: {
    en: 'Folding Cap.',
    es: 'Plegado',
  },
  signaling: {
    en: 'Signaling',
    es: 'Señalización',
  },
  stress: {
    en: 'ER Stress',
    es: 'Estrés RE',
  },
  membrane: {
    en: 'Membrane',
    es: 'Membrana',
  },
  proteins: {
    en: 'Proteins',
    es: 'Proteínas',
  },
  scannerTitle: {
    en: 'Molecular Scanner',
    es: 'Escáner molecular',
  },
  compartmentLabel: {
    en: 'Compartment',
    es: 'Compartimento',
  },
  stateLabel: {
    en: 'Current State',
    es: 'Estado actual',
  },
  signalLabel: {
    en: 'Targeting Signal',
    es: 'Señal de destino',
  },
  partnersLabel: {
    en: 'Interaction Partners',
    es: 'Interactúa con',
  },
  functionLabel: {
    en: 'Biological Role',
    es: 'Función biológica',
  },
  missionCompleteTitle: {
    en: 'Signaling Loop Established',
    es: 'Circuito de señalización completado',
  },
  missionCompleteSubtitle: {
    en: 'From Gene to Signal — Campaign Complete',
    es: 'Del gen a la señal — Misión completada',
  },
  synthesisHeading: {
    en: 'Biological Relationships Demonstrated',
    es: 'Qué acabas de demostrar',
  },
  synthesisBody: {
    en: 'You traced the complete central dogma and secretory pathway in living 3D space: chromatin remodeling unlocked a silent receptor gene, transcription and RNA processing created an export-competent mRNA, SRP recognized its nascent ER signal peptide to dock translation onto the rough ER, chaperones folded the transmembrane protein, the Golgi glycosylated and sorted it into secretory vesicles, and plasma membrane insertion finally let the cell detect an extracellular ligand—triggering a kinase cascade that returned to the nucleus to regulate new downstream genes.',
    es: 'Recorriste en 3D todo el dogma central y la vía secretora: al remodelar la cromatina activaste un gen receptor silencioso; la transcripción y la maduración del ARN generaron un ARNm listo para salir del núcleo; la SRP reconoció su péptido señal para acoplar la traducción al RE rugoso; las chaperonas plegaron la proteína transmembrana; el aparato de Golgi la glicosiló y la empaquetó en vesículas secretoras; y al insertarse en la membrana plasmática permitió detectar un ligando externo, desencadenando una cascada de quinasas que regresó al núcleo para regular nuevos genes.',
  },
  accuracyMetric: {
    en: 'Mechanism Precision',
    es: 'Precisión biológica',
  },
  stagesMetric: {
    en: 'Pathway Stages',
    es: 'Etapas completadas',
  },
  atlasMetric: {
    en: 'Molecules Cataloged',
    es: 'Moléculas descubiertas',
  },
  setWaypoint: {
    en: 'Guide to Organelle',
    es: 'Marcar ruta',
  },
  clearWaypoint: {
    en: 'Clear Guidance',
    es: 'Quitar ruta',
  },
  teleportNear: {
    en: 'Navigate to Organelle',
    es: 'Ir hasta aquí',
  },
  dragToRotateMap: {
    en: 'Drag to rotate 3D cell map · Click an organelle to inspect or set guidance',
    es: 'Arrastra para girar el mapa 3D · Haz clic en un orgánulo para verlo o marcar la ruta',
  },
  navModeTouch: {
    en: 'Touch Only',
    es: 'Solo controles táctiles',
  },
  navModeAssisted: {
    en: 'Touch + Orientation Assisted',
    es: 'Táctil con orientación asistida',
  },
  navModeGyro: {
    en: 'Immersive Gyroscope + Joystick',
    es: 'Giroscopio y joystick',
  },
  calibrateNeutral: {
    en: 'Set Current Pose as Neutral',
    es: 'Usar posición actual como neutra',
  },
  requestSensorPerm: {
    en: 'Enable Motion Sensors',
    es: 'Activar sensores de movimiento',
  },
  sensorUnavailable: {
    en: 'Motion sensors unavailable on this device or browser — touch controls remain active.',
    es: 'Este dispositivo o navegador no dispone de sensores de movimiento; los controles táctiles siguen activos.',
  },
  sensorReady: {
    en: 'Motion sensors active. Hold device comfortably and tap Calibrate.',
    es: 'Sensores listos. Sostén el dispositivo con comodidad y pulsa para calibrar.',
  },
  discoveredCount: {
    en: 'Discovered',
    es: 'Descubiertas',
  },
  undiscoveredMolecule: {
    en: 'Undiscovered Molecule — Scan or interact during exploration to catalog.',
    es: 'Molécula aún sin descubrir — Escanéala o interactúa con ella al explorar para registrarla.',
  },
  storyPrologue: {
    en: 'Story',
    es: 'Historia',
  },
  replayStory: {
    en: 'Story & Purpose',
    es: 'Historia y propósito',
  },
  skipStory: {
    en: 'Skip Intro',
    es: 'Saltar intro',
  },
  shrinkAndEnter: {
    en: 'Shrink Down & Enter the Cell',
    es: 'Hacerte pequeño y entrar',
  },
  continueStory: {
    en: 'Next Chapter',
    es: 'Siguiente',
  },
  previousChapter: {
    en: 'Back',
    es: 'Atrás',
  },
  finalMissionLabel: {
    en: 'Final Mission: Cell Division',
    es: 'Misión final: División celular',
  },
  startTutorial: {
    en: 'Play Tutorial',
    es: 'Jugar tutorial',
  },
  tutorialBadge: {
    en: 'Training Level',
    es: 'Nivel de práctica',
  },
  navControlsOpacity: {
    en: 'Navigation Controls Opacity',
    es: 'Transparencia de controles de navegación',
  },
  sideQuestsAndPowerUps: {
    en: 'Side Quests & Power-Ups in This Mission',
    es: 'Misiones secundarias y mejoras en esta misión',
  },
  activePowerUpsLabel: {
    en: 'Active Power-Ups',
    es: 'Mejoras activas',
  },
  cascadePhaseBanner: {
    en: '3D Schematic Cascade · Coupling Pathway',
    es: 'Cascada esquemática 3D · Acoplando la vía',
  },
  cascadeAssemblingLabel: {
    en: 'Coupling complexes into 3D schematic pathway',
    es: 'Acoplando complejos en una vía esquemática tridimensional',
  },
} as const;

export interface ToolMetadata {
  id: MolecularToolId;
  keyHint: string;
  name: { en: string; es: string };
  role: { en: string; es: string };
  color: string;
}

export const MOLECULAR_TOOLS: ToolMetadata[] = [
  {
    id: 'scanner',
    keyHint: '1',
    name: { en: 'Scanner', es: 'Escáner' },
    role: { en: 'Inspect identity, state & signals', es: 'Inspecciona identidad, estado y señales' },
    color: '#5cd6c8',
  },
  {
    id: 'binder',
    keyHint: '2',
    name: { en: 'Recruit / Bind', es: 'Reclutar / Unir' },
    role: { en: 'Assemble complexes & bind partners', es: 'Ensambla complejos y acopla moléculas' },
    color: '#60a5fa',
  },
  {
    id: 'catalyst',
    keyHint: '3',
    name: { en: 'Catalyze / Modify', es: 'Catalizar / Modificar' },
    role: { en: 'Remodel, splice, glycosylate, phosphorylate', es: 'Remodela, empalma, glicosila o fosforila' },
    color: '#f5b942',
  },
  {
    id: 'chaperone',
    keyHint: '4',
    name: { en: 'Fold / Chaperone', es: 'Plegar / Chaperona' },
    role: { en: 'Guide native 3D protein folding', es: 'Guía el plegamiento correcto en 3D' },
    color: '#a78bfa',
  },
  {
    id: 'transporter',
    keyHint: '5',
    name: { en: 'Transport / Dock', es: 'Transportar / Acoplar' },
    role: { en: 'Export pores, translocons & vesicles', es: 'Mueve cargas por poros, canales y vesículas' },
    color: '#34d399',
  },
  {
    id: 'degrader',
    keyHint: '6',
    name: { en: 'Degrade / Recycle', es: 'Degradar / Reciclar' },
    role: { en: 'Clear misfolded proteins & relieve stress', es: 'Elimina proteínas dañadas y alivia el estrés' },
    color: '#f87171',
  },
];

export function t(
  obj: {
    en: string;
    es: string;
    simple?: { en: string; es: string };
    process?: { en: string; es: string };
  },
  lang: Language,
  modeOverride?: TerminologyMode
): string {
  const mode = modeOverride ?? getActiveTerminologyMode();
  if (mode === 'simple' && obj.simple) {
    return obj.simple[lang];
  }
  if (mode === 'process' && obj.process) {
    return obj.process[lang];
  }
  return adaptTextForMode(obj[lang], mode, lang);
}

const TARGETING_SIGNAL_LABELS: Record<
  string,
  {
    simple: { en: string; es: string };
    process: { en: string; es: string };
    molecular: { en: string; es: string };
  }
> = {
  ER_Signal_Peptide: {
    simple: { en: 'Workshop delivery tag', es: 'Etiqueta de destino al taller' },
    process: { en: 'Workshop-routing address tag', es: 'Señal de direccionamiento al retículo' },
    molecular: { en: 'ER Signal Peptide', es: 'Péptido señal del RE' },
  },
  Plasma_Membrane_Tag: {
    simple: { en: 'Outer-wall shipping tag', es: 'Etiqueta hacia la envoltura exterior' },
    process: { en: 'Cell-surface sorting tag', es: 'Señal de destino a la membrana externa' },
    molecular: { en: 'Plasma Membrane Tag', es: 'Etiqueta de membrana plasmática' },
  },
  Heterochromatin_Cleared: {
    simple: { en: 'Locks removed', es: 'Candados retirados' },
    process: { en: 'Repressive chromatin marks cleared', es: 'Marcas represivas retiradas' },
    molecular: { en: 'Heterochromatin Cleared (H3K9me3⁻)', es: 'Heterocromatina despejada (H3K9me3⁻)' },
  },
  Euchromatin_Open: {
    simple: { en: 'Recipe book open', es: 'Manual abierto' },
    process: { en: 'Accessible DNA region open', es: 'Región genética abierta para lectura' },
    molecular: { en: 'Euchromatin Open (Acetylated)', es: 'Eucromatina abierta (acetilada)' },
  },
  Enhancer_Looped: {
    simple: { en: 'Power booster connected', es: 'Refuerzo de lectura conectado' },
    process: { en: 'Regulatory loop linked to start site', es: 'Bucle regulador conectado al punto de inicio' },
    molecular: { en: 'Enhancer Looped (Mediator)', es: 'Potenciador acoplado (Mediador)' },
  },
  PIC_Assembled: {
    simple: { en: 'Reading team ready', es: 'Equipo lector listo' },
    process: { en: 'Transcription start team assembled', es: 'Equipo de inicio de transcripción listo' },
    molecular: { en: 'Pre-Initiation Complex (TFIID/Pol II)', es: 'Complejo de preiniciación (TFIID/Pol II)' },
  },
  PolII_Released: {
    simple: { en: 'Copier unlocked and moving', es: 'Copiadora liberada y en marcha' },
    process: { en: 'Copying complex released into elongation', es: 'Complejo copiador liberado para avanzar' },
    molecular: { en: 'Pol II CTD Phosphorylated (TFIIH)', es: 'Pol II liberada (CTD fosforilada por TFIIH)' },
  },
  Cap5_Protected: {
    simple: { en: 'Front safety cap on', es: 'Tapa protectora puesta' },
    process: { en: 'Leading end protected against breakdown', es: 'Extremo inicial protegido contra degradación' },
    molecular: { en: '5′ m7G Cap Protected', es: 'Caperuza protectora 5′ m7G' },
  },
  Spliceosome_Docked: {
    simple: { en: 'Cut marks placed', es: 'Marcas de recorte colocadas' },
    process: { en: 'Message-editing borders marked', es: 'Bordes de corte y empalme identificados' },
    molecular: { en: 'U1/U2 snRNPs Docked', es: 'snRNP U1/U2 acoplados' },
  },
  Exons_Spliced: {
    simple: { en: 'Extra parts cut out', es: 'Partes sobrantes recortadas' },
    process: { en: 'Useful message segments stitched together', es: 'Tramos útiles unidos tras el empalme' },
    molecular: { en: 'Introns Excised / Exons Spliced', es: 'Intrones cortados y exones empalmados' },
  },
  PolyA_Stabilized: {
    simple: { en: 'Back shield added', es: 'Escudo trasero añadido' },
    process: { en: 'Trailing end stabilized for travel', es: 'Extremo final estabilizado para el viaje' },
    molecular: { en: '3′ Poly-A Tail Stabilized', es: 'Cola 3′ poli-A estabilizada' },
  },
  Export_Competent_mRNP: {
    simple: { en: 'Exit pass approved', es: 'Pase de salida aprobado' },
    process: { en: 'Export clearance granted for nuclear gate', es: 'Permiso de exportación nuclear activado' },
    molecular: { en: 'NXF1/NXT1 Export-Competent mRNP', es: 'ARNm con permiso NXF1/NXT1' },
  },
  Charged_tRNA_Pool: {
    simple: { en: 'Carriers loaded with parts', es: 'Portadores cargados con piezas' },
    process: { en: 'Amino-acid carriers loaded for synthesis', es: 'Transportadores cargados con aminoácidos' },
    molecular: { en: 'Charged Aminoacyl-tRNA Pool', es: 'Reserva de aminoacil-ARNt cargados' },
  },
  Start_Codon_Scanned: {
    simple: { en: 'Start line found', es: 'Línea de inicio encontrada' },
    process: { en: 'Reading frame locked onto start point', es: 'Marco de lectura fijado en el inicio' },
    molecular: { en: '43S Locked on AUG Start Codon', es: 'Complejo 43S fijado en el codón AUG' },
  },
  Ribosome_80S_Active: {
    simple: { en: 'Builder fully assembled', es: 'Máquina constructora ensamblada' },
    process: { en: 'Full protein-assembly unit active', es: 'Unidad completa de traducción activa' },
    molecular: { en: '80S Ribosome Active', es: 'Ribosoma 80S activo' },
  },
  Polypeptide_Elongating: {
    simple: { en: 'Protein chain growing', es: 'Cadena de proteína creciendo' },
    process: { en: 'Peptide bonds forming along the chain', es: 'Enlaces proteicos en alargamiento' },
    molecular: { en: 'Polypeptide Elongating (28S rRNA)', es: 'Elongación polipeptídica (ARNr 28S)' },
  },
  Stop_Codon_Reached: {
    simple: { en: 'End of recipe reached', es: 'Final de la receta alcanzado' },
    process: { en: 'End signal reached — ready for release', es: 'Señal de finalización alcanzada' },
    molecular: { en: 'UGA Stop Codon Reached (eEF2)', es: 'Codón de parada alcanzado (eEF2)' },
  },
  Mutant_Tag_Cleared: {
    simple: { en: 'Broken address label removed', es: 'Etiqueta dañada retirada' },
    process: { en: 'Faulty localization tag excised', es: 'Etiqueta de destino defectuosa eliminada' },
    molecular: { en: 'Mutant Misrouting Patch Cleared', es: 'Parche hidrofóbico mutado eliminado' },
  },
  NLS_Restored: {
    simple: { en: 'Control-center address restored', es: 'Dirección al centro de control restaurada' },
    process: { en: 'Nuclear import address tag restored', es: 'Señal de importación nuclear restaurada' },
    molecular: { en: 'NLS Restored (Importin-α/β)', es: 'Señal NLS restaurada (Importina-α/β)' },
  },
  Nuclear_Cargo_Delivered: {
    simple: { en: 'Delivered inside control center', es: 'Entregada en el centro de control' },
    process: { en: 'Nuclear protein delivered through gate', es: 'Proteína nuclear entregada por la compuerta' },
    molecular: { en: 'Nuclear Cargo Delivered (Ran-GTP)', es: 'Carga nuclear entregada (Ran-GTP)' },
  },
  MTS_Targeted: {
    simple: { en: 'Powerhouse address matched', es: 'Dirección a la central de energía reconocida' },
    process: { en: 'Mitochondrial import channel docked', es: 'Acoplada al canal de entrada energética' },
    molecular: { en: 'MTS Targeted (TOM/TIM23)', es: 'Secuencia MTS acoplada (TOM/TIM23)' },
  },
  Mito_Cargo_Folded: {
    simple: { en: 'Shaped inside powerhouse', es: 'Con forma lista en la central de energía' },
    process: { en: 'Imported enzyme refolded in matrix', es: 'Enzima importada replegada en la matriz' },
    molecular: { en: 'Mitochondrial Cargo Folded (mtHsp70)', es: 'Carga mitocondrial plegada (mtHsp70)' },
  },
  UPR_Triggered: {
    simple: { en: 'Overload alarm on', es: 'Alarma de sobrecarga encendida' },
    process: { en: 'Folding-stress response activated', es: 'Respuesta al estrés de plegamiento activada' },
    molecular: { en: 'UPR Triggered (IRE1 Dimer)', es: 'UPR activada (dímero IRE1)' },
  },
  Chaperones_Upregulated: {
    simple: { en: 'More helpers on the way', es: 'Más asistentes en camino' },
    process: { en: 'Folding-helper production boosted', es: 'Producción de guías de plegado aumentada' },
    molecular: { en: 'Chaperones Upregulated (XBP1s)', es: 'Chaperonas aumentadas (XBP1s)' },
  },
  Load_Attenuated: {
    simple: { en: 'New arrivals paused', es: 'Llegada de piezas pausada' },
    process: { en: 'Incoming protein load slowed down', es: 'Flujo de proteínas nuevas frenado' },
    molecular: { en: 'Influx Attenuated (PERK/eIF2α)', es: 'Carga frenada (PERK/eIF2α)' },
  },
  Aggregates_Resolved: {
    simple: { en: 'Tangled clumps freed', es: 'Grumos desenredados' },
    process: { en: 'Misfolded clumps untangled for refolding', es: 'Agregados disueltos para replegado' },
    molecular: { en: 'Aggregates Resolved (BiP/Calnexin)', es: 'Agregados disueltos (BiP/Calnexina)' },
  },
  Native_Structure_Restored: {
    simple: { en: 'Final shape locked in', es: 'Forma final asegurada' },
    process: { en: 'Internal structural bridges stabilized', es: 'Puentes estructurales estabilizados' },
    molecular: { en: 'Native Disulfides Restored (PDI)', es: 'Puentes disulfuro nativos (PDI)' },
  },
  COPII_Budded: {
    simple: { en: 'Packed in export bubble', es: 'Empacada en burbuja de salida' },
    process: { en: 'Forward transport vesicle budded', es: 'Vesícula de envío anterógrado formada' },
    molecular: { en: 'COPII Vesicle Budded', es: 'Vesícula COPII formada' },
  },
  COPI_Retrieved: {
    simple: { en: 'Stray helpers returned', es: 'Asistentes extraviados devueltos' },
    process: { en: 'Retrograde return vesicle dispatched', es: 'Vesícula de retorno retrógrado enviada' },
    molecular: { en: 'COPI Retrograde Retrieval', es: 'Retorno retrógrado COPI' },
  },
  Golgi_Sorted: {
    simple: { en: 'Shipping labels finished', es: 'Etiquetas de envío terminadas' },
    process: { en: 'Secretory cargo matured and sorted', es: 'Carga secretora madurada y clasificada' },
    molecular: { en: 'Golgi Glycans Matured & Sorted', es: 'Glicanos madurados y clasificados en Golgi' },
  },
  Kinesin_Hauling: {
    simple: { en: 'Carried along cell road', es: 'Llevada por la autopista celular' },
    process: { en: 'Transported along structural tracks', es: 'Transportada por rieles internos' },
    molecular: { en: 'Kinesin-1 Microtubule Hauling', es: 'Transporte por Quinesina-1 en microtúbulo' },
  },
  SNARE_Docked: {
    simple: { en: 'Delivery latches locked', es: 'Cierres de entrega acoplados' },
    process: { en: 'Membrane-fusion latches docked', es: 'Anclajes de fusión de membrana acoplados' },
    molecular: { en: 'v/t-SNARE Complex Docked', es: 'Complejo v/t-SNARE acoplado' },
  },
  NES_mRNA_Cap_PolyA: {
    simple: { en: 'Protected recipe with exit pass', es: 'Receta protegida con pase de salida' },
    process: { en: 'Mature message licensed for nuclear export', es: 'Mensaje maduro autorizado para salida nuclear' },
    molecular: { en: '5′ Cap / 3′ Poly-A / NES Export Signal', es: 'Caperuza 5′ / Poli-A 3′ / Señal NES' },
  },
  COPII_Export: {
    simple: { en: 'Packed for shipping hub', es: 'Empacada hacia el centro de envíos' },
    process: { en: 'Packaged for forward secretory export', es: 'Empaquetada para envío hacia clasificación' },
    molecular: { en: 'COPII ER-to-Golgi Export', es: 'Exportación COPII del RE al Golgi' },
  },
  Plasma_Membrane_Sorting: {
    simple: { en: 'Addressed to outer cell skin', es: 'Dirigida a la envoltura exterior' },
    process: { en: 'Sorted for outer-boundary delivery', es: 'Clasificada hacia la frontera celular' },
    molecular: { en: 'Plasma Membrane Sorting Signal', es: 'Señal de destino a membrana plasmática' },
  },
  Nuclear_Translocation: {
    simple: { en: 'Heading back to control center', es: 'Rumbo al centro de control' },
    process: { en: 'Routed into the control center to update genes', es: 'Dirigida al centro de control para regular genes' },
    molecular: { en: 'Nuclear Translocation Signal', es: 'Señal de translocación nuclear' },
  },
  Gas_Activated: {
    simple: { en: 'First relay runner off', es: 'Primer relevo en marcha' },
    process: { en: 'Surface receptor signal switched on', es: 'Señal del receptor de superficie activada' },
    molecular: { en: 'Gαs-GTP Activated', es: 'Gαs-GTP activada' },
  },
  cAMP_Surge: {
    simple: { en: 'Fast alert wave spreading', es: 'Ola de aviso extendiéndose' },
    process: { en: 'Internal messenger wave amplified', es: 'Oleada de mensajero interno amplificada' },
    molecular: { en: 'cAMP Second-Messenger Surge', es: 'Pulso de segundo mensajero AMPc' },
  },
  PKA_Active: {
    simple: { en: 'Signal activators awake', es: 'Activadores de señal despiertos' },
    process: { en: 'Primary signal-relay pathway active', es: 'Primera ruta de relevo activada' },
    molecular: { en: 'PKA Catalytic Subunits Active', es: 'Subunidades catalíticas de PKA activas' },
  },
  RTK_CrossTalk: {
    simple: { en: 'Second message joined in', es: 'Segunda señal acoplada' },
    process: { en: 'Parallel growth pathway linked in', es: 'Ruta paralela de crecimiento integrada' },
    molecular: { en: 'RTK / Grb2-SOS Crosstalk', es: 'Cruce RTK / Grb2-SOS' },
  },
  Balanced_Signal: {
    simple: { en: 'Both alerts combined', es: 'Ambas alertas combinadas' },
    process: { en: 'Dual pathways harmonized for control center', es: 'Ambas vías coordinadas hacia el centro de control' },
    molecular: { en: 'MAPK / CREB Signal Harmonized', es: 'Señal MAPK / CREB armonizada' },
  },
  Arrestin_Tagged: {
    simple: { en: 'Rest tag placed on antenna', es: 'Etiqueta de descanso puesta' },
    process: { en: 'Overstimulated receptor silenced', es: 'Receptor saturado silenciado' },
    molecular: { en: 'β-Arrestin Tagged', es: 'Marcado por β-Arrestina' },
  },
  Clathrin_Pit_Formed: {
    simple: { en: 'Pickup basket built', es: 'Canasta de entrada formada' },
    process: { en: 'Intake coat pocket curved inward', es: 'Bolsillo endocítico invaginado' },
    molecular: { en: 'AP2 / Clathrin Pit Formed', es: 'Fosa AP2 / Clatrina formada' },
  },
  Vesicle_Scissioned: {
    simple: { en: 'Bubble pinched free', es: 'Burbuja separada limpiamente' },
    process: { en: 'Internalized vesicle released inside', es: 'Vesícula endocítica separada hacia el interior' },
    molecular: { en: 'Dynamin-Scissioned Vesicle', es: 'Vesícula escindida por Dinamina' },
  },
  Endosome_Sorted: {
    simple: { en: 'Sorted for reuse', es: 'Clasificada para reutilizar' },
    process: { en: 'Routed to recycling compartment', es: 'Clasificada hacia la ruta de reciclaje' },
    molecular: { en: 'Rab5 Early Endosome Sorted', es: 'Clasificada en endosoma Rab5' },
  },
  Receptor_Resensitized: {
    simple: { en: 'Antenna cleaned and refreshed', es: 'Antena limpia y renovada' },
    process: { en: 'Old signal cleared — receptor reset', es: 'Señal antigua liberada y receptor reiniciado' },
    molecular: { en: 'Receptor Dephosphorylated & Reset', es: 'Receptor desfosforilado y reiniciado' },
  },
  ERAD_Marked: {
    simple: { en: 'Marked as irreparable waste', es: 'Separada como pieza sin arreglo' },
    process: { en: 'Committed to quality-control removal', es: 'Separada para retiro por control de calidad' },
    molecular: { en: 'ERAD Retrotranslocation Marked', es: 'Marcada para extracción ERAD' },
  },
  K48_PolyUbiquitin: {
    simple: { en: 'Shredder recycle tag attached', es: 'Etiqueta de trituración puesta' },
    process: { en: 'Tagged for protein-shredder breakdown', es: 'Marcada para degradación proteica' },
    molecular: { en: 'K48 Poly-Ubiquitin Chain', es: 'Cadena poli-ubiquitina K48' },
  },
  Mitophagy_Tagged: {
    simple: { en: 'Failing powerhouse flagged', es: 'Central averiada marcada' },
    process: { en: 'Damaged energy generator flagged for recycling', es: 'Generador energético dañado marcado para autofagia' },
    molecular: { en: 'PINK1 / Parkin Mitophagy Flag', es: 'Señal de mitofagia PINK1 / Parkin' },
  },
  Lysosome_Acidified: {
    simple: { en: 'Recycling bath turned acidic', es: 'Baño de reciclaje activado con ácido' },
    process: { en: 'Digestive chamber acidified to active pH', es: 'Cámara digestiva acidificada para reciclaje' },
    molecular: { en: 'V-ATPase Lysosome pH 4.5', es: 'Lisosoma acidificado por V-ATPasa (pH 4,5)' },
  },
  Matrix_Pyruvate: {
    simple: { en: 'Fuel packet brought inside', es: 'Paquete de combustible dentro' },
    process: { en: 'Sugar-derived fuel imported to core', es: 'Combustible importado al núcleo energético' },
    molecular: { en: 'Matrix Pyruvate (MPC)', es: 'Piruvato en matriz (MPC)' },
  },
  NADH_Electrons: {
    simple: { en: 'Energy carriers charged up', es: 'Portadores de energía cargados' },
    process: { en: 'High-energy electron carriers loaded', es: 'Portadores de electrones cargados en el ciclo' },
    molecular: { en: 'NADH / FADH₂ Electrons (TCA)', es: 'Electrones NADH / FADH₂ (Ciclo de Krebs)' },
  },
  Ubiquinol_QH2: {
    simple: { en: 'First energy push done', es: 'Primer impulso de energía listo' },
    process: { en: 'First respiratory stage pumping pressure', es: 'Primera estación bombeando presión interna' },
    molecular: { en: 'Ubiquinol QH₂ Reduced (Complex I)', es: 'Ubiquinol QH₂ reducido (Complejo I)' },
  },
  Reduced_CytC: {
    simple: { en: 'Energy passed down the line', es: 'Energía pasada al siguiente tramo' },
    process: { en: 'Energy relay shifted toward final stage', es: 'Relevo energético transferido a la estación final' },
    molecular: { en: 'Reduced Cytochrome c (Complex III)', es: 'Citocromo c reducido (Complejo III)' },
  },
  Proton_Motive_Force: {
    simple: { en: 'Power pressure full', es: 'Presión de energía al máximo' },
    process: { en: 'Electrochemical gradient ready to drive turbine', es: 'Gradiente electroquímico listo para la turbina' },
    molecular: { en: 'Proton-Motive Force Δp (Complex IV)', es: 'Fuerza protón-motriz Δp (Complejo IV)' },
  },
  Matrix_ATP_Pool: {
    simple: { en: 'Fresh fuel made', es: 'Combustible fresco fabricado' },
    process: { en: 'Cell energy synthesized by rotary turbine', es: 'Energía celular sintetizada en la turbina' },
    molecular: { en: 'Matrix ATP Pool (F₀F₁)', es: 'Reserva de ATP en matriz (F₀F₁)' },
  },
  Ca2_Alarm_Sensed: {
    simple: { en: 'Tear alarm triggered', es: 'Alarma de rotura encendida' },
    process: { en: 'Calcium breach alarm detected at boundary', es: 'Alarma de calcio detectada en la rotura' },
    molecular: { en: 'Ca²⁺ / Annexin Alarm Sensed', es: 'Alarma Ca²⁺ / Anexina detectada' },
  },
  Patch_Lipids_Ready: {
    simple: { en: 'Fresh patch material ready', es: 'Material de parche listo' },
    process: { en: 'Replacement boundary lipids synthesized', es: 'Lípidos de reposición sintetizados' },
    molecular: { en: 'Smooth ER Phospholipids Ready', es: 'Fosfolípidos del RE liso listos' },
  },
  Patch_Vesicles_Arrived: {
    simple: { en: 'Repair bubbles at the rip', es: 'Burbujas de parche en la grieta' },
    process: { en: 'Emergency repair vesicles clustered at tear', es: 'Vesículas de reparación reunidas en la brecha' },
    molecular: { en: 'Patch Vesicles Arrived', es: 'Vesículas de parche reunidas' },
  },
  Patch_Fused: {
    simple: { en: 'Hole plugged tight', es: 'Agujero sellado' },
    process: { en: 'Lipid patch fused across boundary breach', es: 'Parche lipídico fusionado sobre la rotura' },
    molecular: { en: 'Patch Fused (Synaptotagmin VII)', es: 'Parche fusionado (Sinaptotagmina VII)' },
  },
  Lesion_Excised: {
    simple: { en: 'Torn edge trimmed clean', es: 'Borde rasgado recortado' },
    process: { en: 'Damaged rim trimmed and shed cleanly', es: 'Borde lesionado recortado y eliminado' },
    molecular: { en: 'Scarred Rim Excised (ESCRT-III)', es: 'Borde lesionado cortado (ESCRT-III)' },
  },
  Damage_Detected: {
    simple: { en: 'Snapped DNA spotted', es: 'Rotura del ADN detectada' },
    process: { en: 'Chromosome break detected by damage sensor', es: 'Rotura cromosómica detectada por el sensor' },
    molecular: { en: 'DSB Detected (MRN / ATM)', es: 'Rotura doble detectada (MRN / ATM)' },
  },
  p53_Stabilized: {
    simple: { en: 'Safety guard alerted', es: 'Guardián de seguridad en alerta' },
    process: { en: 'DNA-damage checkpoint guardian stabilized', es: 'Guardián del punto de control estabilizado' },
    molecular: { en: 'p53 Stabilized (Chk2)', es: 'p53 estabilizado (Chk2)' },
  },
  Cell_Cycle_Arrested: {
    simple: { en: 'Division paused for safety', es: 'División pausada por seguridad' },
    process: { en: 'Cell cycle paused before copying DNA', es: 'Ciclo celular pausado antes de replicar ADN' },
    molecular: { en: 'G1/S Arrested (p21 / CDK2)', es: 'Freno G1/S activado (p21 / CDK2)' },
  },
  DNA_Repaired: {
    simple: { en: 'DNA mended whole', es: 'ADN reparado por completo' },
    process: { en: 'Broken DNA strands rejoined cleanly', es: 'Hebras de ADN reparadas y selladas' },
    molecular: { en: 'DNA Repaired (NHEJ Ligase IV)', es: 'ADN reparado (NHEJ Ligasa IV)' },
  },
  Checkpoint_Cleared: {
    simple: { en: 'Safety brake lifted', es: 'Freno de seguridad levantado' },
    process: { en: 'Checkpoint brake reset after repair', es: 'Freno del ciclo celular retirado tras reparar' },
    molecular: { en: 'Checkpoint Cleared (MDM2 Feedback)', es: 'Control liberado (retroalimentación MDM2)' },
  },
};

export function formatTargetingSignal(
  signal: string,
  lang: Language,
  modeOverride?: TerminologyMode
): string {
  if (!signal || signal === 'none') {
    return lang === 'en' ? 'None attached' : 'Sin señal asignada';
  }
  const mode = modeOverride ?? getActiveTerminologyMode();
  const entry = TARGETING_SIGNAL_LABELS[signal];
  if (entry) {
    return entry[mode][lang];
  }
  return adaptTextForMode(signal.replace(/_/g, ' '), mode, lang);
}

