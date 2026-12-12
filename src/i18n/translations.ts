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
  obj: { en: string; es: string },
  lang: Language,
  modeOverride?: TerminologyMode
): string {
  const mode = modeOverride ?? getActiveTerminologyMode();
  return adaptTextForMode(obj[lang], mode, lang);
}
