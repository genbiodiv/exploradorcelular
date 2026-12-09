import type { Language, MolecularToolId, TerminologyMode } from '../types/game';
import { adaptTextForMode, getActiveTerminologyMode } from './terminology';

export const UI_STRINGS = {
  title: {
    en: 'CELL',
    es: 'CÉLULA',
  },
  subtitle: {
    en: 'The Living Labyrinth',
    es: 'El Laberinto Vivo',
  },
  enterCell: {
    en: 'Enter the Cell',
    es: 'Entrar a la Célula',
  },
  continueCell: {
    en: 'Resume Last Save',
    es: 'Reanudar Última Partida',
  },
  startOver: {
    en: 'Start Over',
    es: 'Empezar de Nuevo',
  },
  confirmStartOver: {
    en: 'Reset all saved missions & artifacts and start fresh?',
    es: '¿Reiniciar todas las misiones y artefactos guardados y empezar de cero?',
  },
  confirmResetBtn: {
    en: 'Yes, Start Over',
    es: 'Sí, Empezar de Nuevo',
  },
  cancel: {
    en: 'Cancel',
    es: 'Cancelar',
  },
  languageStyleLabel: {
    en: 'Explanation Style',
    es: 'Nivel de Lenguaje',
  },
  visualStyleLabel: {
    en: 'Visual Aesthetic',
    es: 'Estética Visual',
  },
  cycleVisualStyle: {
    en: 'Switch Visual Style',
    es: 'Cambiar Estética Visual',
  },
  watchCellDivision: {
    en: 'Watch Cell Division',
    es: 'Ver División Celular',
  },
  beginCellDivision: {
    en: 'Trigger Cell Division (Mitosis)',
    es: 'Iniciar División Celular (Mitosis)',
  },
  startNewCellCycle: {
    en: 'Start Over (New Cell Cycle)',
    es: 'Empezar de Nuevo (Nuevo Ciclo)',
  },
  replayDivision: {
    en: 'Replay Division',
    es: 'Repetir División',
  },
  keepExploring: {
    en: 'Keep Exploring Cell',
    es: 'Seguir Explorando',
  },
  skipToFinale: {
    en: 'Skip to Daughter Cells',
    es: 'Saltar al Final',
  },
  cellDivisionCompleteTitle: {
    en: 'Cell Division Complete — Two Living Cells!',
    es: '¡División Celular Completa — Dos Células Vivas!',
  },
  settings: {
    en: 'Settings',
    es: 'Configuración',
  },
  sensorCalibration: {
    en: 'Sensor Calibration',
    es: 'Calibración de Sensores',
  },
  controlsHintDesktop: {
    en: 'Space + Arrows/WASD Swim · Shift + Arrows/WASD Rotate · Mouse Drag Look · E / Click Interact · V Camera · I Trove · M Map · Esc Pause',
    es: 'Espacio + Flechas/WASD Nadar · Shift + Flechas/WASD Girar · Ratón Mirar · E / Clic Interactuar · V Cámara · I Tesoro · M Mapa · Esc Pausa',
  },
  controlsHintMobile: {
    en: 'Left Stick Swim · Up/Down Dive · Right Drag Look · Action Buttons to Interact & Scan',
    es: 'Joystick Nadar · Subir/Bajar · Arrastrar Der. Mirar · Botones para Interactuar y Escanear',
  },
  cellLobby: {
    en: 'Living Cell Lobby',
    es: 'Vestíbulo Celular Vivo',
  },
  activeMission: {
    en: 'Active Mission',
    es: 'Misión Activa',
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
    es: 'Explora los orgánulos en primera persona. Acércate al Núcleo o abre el Mapa [M] para entrar en "Del Gen a la Señal".',
  },
  lobbyObjectiveDone: {
    en: 'Cell receptor pathway active! Continue exploring the living cell or replay "From Gene to Signal".',
    es: '¡Vía del receptor activa! Sigue explorando la célula viva o repite "Del Gen a la Señal".',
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
    es: 'Abrir Portal de Misión',
  },
  clickToLock: {
    en: 'Shift + Arrows/WASD to rotate · Space + Arrows/WASD to swim · Drag also looks',
    es: 'Shift + Flechas/WASD para girar · Espacio + Flechas/WASD para nadar · Arrastrar también mira',
  },
  map: {
    en: 'Cell Map',
    es: 'Mapa Celular',
  },
  journal: {
    en: 'Journal',
    es: 'Diario',
  },
  atlas: {
    en: 'Molecular Atlas',
    es: 'Atlas Molecular',
  },
  trove: {
    en: 'Inventory & Concept Trove',
    es: 'Inventario y Tesoro Conceptual',
  },
  inventoryTab: {
    en: 'Molecular Inventory',
    es: 'Inventario Molecular',
  },
  conceptsTab: {
    en: 'Concept Trove',
    es: 'Tesoro Conceptual',
  },
  rewardsAcquired: {
    en: 'Mission Rewards Acquired',
    es: 'Recompensas de Misión Obtenidas',
  },
  openTrove: {
    en: 'Open Inventory & Trove',
    es: 'Abrir Inventario y Tesoro',
  },
  swimElevation: {
    en: 'Depth',
    es: 'Altitud',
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
    es: 'Vista de Cámara',
  },
  cameraFirstPerson: {
    en: '1st Person',
    es: '1ª Persona',
  },
  cameraAerial: {
    en: 'Aerial View',
    es: 'Vista Aérea',
  },
  returnToLobby: {
    en: 'Return to Cell Lobby',
    es: 'Volver al Vestíbulo Celular',
  },
  returnToTitle: {
    en: 'Title Screen',
    es: 'Pantalla Inicial',
  },
  restartMission: {
    en: 'Restart Mission',
    es: 'Reiniciar Misión',
  },
  jumpToCheckpoint: {
    en: 'Return to Checkpoint',
    es: 'Volver al Punto de Control',
  },
  close: {
    en: 'Close',
    es: 'Cerrar',
  },
  playable: {
    en: 'Playable Campaign',
    es: 'Campaña Jugable',
  },
  comingSoon: {
    en: 'Planned Expansion',
    es: 'Expansión Planificada',
  },
  completed: {
    en: 'Completed',
    es: 'Completada',
  },
  launchMission: {
    en: 'Enter Molecular Labyrinth',
    es: 'Entrar al Laberinto Molecular',
  },
  resumeCheckpoint: {
    en: 'Resume from Checkpoint',
    es: 'Reanudar desde Punto de Control',
  },
  notImplementedNote: {
    en: 'Portal architecture prepared for future curriculum module.',
    es: 'Portal preparado para futuro módulo curricular.',
  },
  showHint: {
    en: 'Biology Guide',
    es: 'Guía Biológica',
  },
  missionBriefing: {
    en: 'Mission Intro',
    es: 'Introducción',
  },
  welcomeProteinHost: {
    en: 'Your Protein Guide',
    es: 'Tu Proteína Guía',
  },
  welcomeProblemHeading: {
    en: 'What is happening right now',
    es: 'Qué está pasando ahora mismo',
  },
  welcomeWhyHeading: {
    en: 'Why this job matters to the cell',
    es: 'Por qué este trabajo importa a la célula',
  },
  welcomeConsequenceHeading: {
    en: 'What happens to the cell if this fails',
    es: 'Qué le pasa a la célula si esto falla',
  },
  beginMission: {
    en: 'Start Mission',
    es: 'Comenzar Misión',
  },
  continueMission: {
    en: 'Continue Mission',
    es: 'Continuar Misión',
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
    es: 'Saltar Intro',
  },
  energyDemandHeading: {
    en: 'Energy & Raw Materials Needed',
    es: 'Energía y Materiales Necesarios',
  },
  zoomScaleLabel: {
    en: 'Zoom Scale',
    es: 'Escala de Zoom',
  },
  zoomShortcutHint: {
    en: 'Wheel or [ / ] / Z',
    es: 'Rueda o [ / ] / Z',
  },
  supplySideQuest: {
    en: 'Outer Supply Circle',
    es: 'Círculo de Suministro',
  },
  outerCircleLapHint: {
    en: 'Visit any outer station to refill · 4/4 refreshes loop',
    es: 'Visita cualquier estación exterior · 4/4 renueva bucle',
  },
  reserveLowAlert: {
    en: 'Low Reserve',
    es: 'Reserva Baja',
  },
  supplyComplete: {
    en: 'All Reserves Balanced',
    es: 'Reservas Equilibradas',
  },
  materialsLabel: {
    en: 'Materials',
    es: 'Materiales',
  },
  howToAdvance: {
    en: 'How to Advance',
    es: 'Cómo Avanzar',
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
    es: 'Mirar Objetivo [R]',
  },
  whyItMatters: {
    en: 'Biological Mechanism',
    es: 'Mecanismo Biológico',
  },
  lobbyNextStepIdle: {
    en: 'Approach the Nucleus ahead (or open Cell Map [M]) and press [E] to launch "From Gene to Signal".',
    es: 'Acércate al Núcleo adelante (o abre el Mapa [M]) y pulsa [E] para iniciar "Del Gen a la Señal".',
  },
  lobbyNextStepNear: {
    en: 'Press [E] or click the button below to inspect this organelle and open its mission portal.',
    es: 'Pulsa [E] o el botón inferior para inspeccionar este orgánulo y abrir su portal de misión.',
  },
  hideTools: {
    en: 'Hide Tools',
    es: 'Ocultar Herramientas',
  },
  showTools: {
    en: 'Show Tools',
    es: 'Mostrar Herramientas',
  },
  guideTab: {
    en: 'Guide',
    es: 'Guía',
  },
  hideGuidePanel: {
    en: 'Close Guide Panel [H]',
    es: 'Cerrar Panel Guía [H]',
  },
  showGuidePanel: {
    en: 'Open Guide Panel [H]',
    es: 'Abrir Panel Guía [H]',
  },
  magnifyEnter: {
    en: 'Magnifying to Molecular Scale (×100,000)...',
    es: 'Ampliando a Escala Molecular (×100.000)...',
  },
  magnifyExit: {
    en: 'Returning to Cellular Scale...',
    es: 'Regresando a Escala Celular...',
  },
  cellularDynamics: {
    en: 'Cellular Dynamics',
    es: 'Dinámica Celular',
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
    es: 'Cap. Plegado',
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
    es: 'Escáner Molecular',
  },
  compartmentLabel: {
    en: 'Compartment',
    es: 'Compartimento',
  },
  stateLabel: {
    en: 'Current State',
    es: 'Estado Actual',
  },
  signalLabel: {
    en: 'Targeting Signal',
    es: 'Señal de Destino',
  },
  partnersLabel: {
    en: 'Interaction Partners',
    es: 'Socios de Interacción',
  },
  functionLabel: {
    en: 'Biological Role',
    es: 'Función Biológica',
  },
  missionCompleteTitle: {
    en: 'Signaling Loop Established',
    es: 'Circuito de Señalización Establecido',
  },
  missionCompleteSubtitle: {
    en: 'From Gene to Signal — Campaign Complete',
    es: 'Del Gen a la Señal — Campaña Completada',
  },
  synthesisHeading: {
    en: 'Biological Relationships Demonstrated',
    es: 'Relaciones Biológicas Demostradas',
  },
  synthesisBody: {
    en: 'You traced the complete central dogma and secretory pathway in living 3D space: chromatin remodeling unlocked a silent receptor gene, transcription and RNA processing created an export-competent mRNA, SRP recognized its nascent ER signal peptide to dock translation onto the rough ER, chaperones folded the transmembrane protein, the Golgi glycosylated and sorted it into secretory vesicles, and plasma membrane insertion finally let the cell detect an extracellular ligand—triggering a kinase cascade that returned to the nucleus to regulate new downstream genes.',
    es: 'Trazaste el dogma central y la vía secretora completos en espacio 3D vivo: la remodelación de la cromatina desbloqueó un gen receptor silencioso, la transcripción y el procesamiento del ARN crearon un ARNm exportable, la SRP reconoció su péptido señal del RE para acoplar la traducción al RE rugoso, las chaperonas plegaron la proteína transmembrana, el Golgi la glicosiló y clasificó en vesículas secretoras, y su inserción en la membrana plasmática permitió detectar un ligando extracelular, activando una cascada de quinasas que regresó al núcleo para regular nuevos genes.',
  },
  accuracyMetric: {
    en: 'Mechanism Precision',
    es: 'Precisión Mecanística',
  },
  stagesMetric: {
    en: 'Pathway Stages',
    es: 'Etapas de la Vía',
  },
  atlasMetric: {
    en: 'Molecules Cataloged',
    es: 'Moléculas Catalogadas',
  },
  setWaypoint: {
    en: 'Guide to Organelle',
    es: 'Guiar al Orgánulo',
  },
  clearWaypoint: {
    en: 'Clear Guidance',
    es: 'Quitar Guía',
  },
  teleportNear: {
    en: 'Navigate to Organelle',
    es: 'Navegar al Orgánulo',
  },
  dragToRotateMap: {
    en: 'Drag to rotate 3D cell map · Click an organelle to inspect or set guidance',
    es: 'Arrastra para girar el mapa celular 3D · Haz clic en un orgánulo para inspeccionar o guiar',
  },
  navModeTouch: {
    en: 'Touch Only',
    es: 'Solo Táctil',
  },
  navModeAssisted: {
    en: 'Touch + Orientation Assisted',
    es: 'Táctil + Orientación Asistida',
  },
  navModeGyro: {
    en: 'Immersive Gyroscope + Joystick',
    es: 'Giroscopio Inmersivo + Joystick',
  },
  calibrateNeutral: {
    en: 'Set Current Pose as Neutral',
    es: 'Fijar Posición Actual como Neutra',
  },
  requestSensorPerm: {
    en: 'Enable Motion Sensors',
    es: 'Activar Sensores de Movimiento',
  },
  sensorUnavailable: {
    en: 'Motion sensors unavailable on this device or browser — touch controls remain active.',
    es: 'Sensores de movimiento no disponibles en este dispositivo — los controles táctiles permanecen activos.',
  },
  sensorReady: {
    en: 'Motion sensors active. Hold device comfortably and tap Calibrate.',
    es: 'Sensores activos. Sostén el dispositivo cómodamente y pulsa Calibrar.',
  },
  discoveredCount: {
    en: 'Discovered',
    es: 'Descubiertas',
  },
  undiscoveredMolecule: {
    en: 'Undiscovered Molecule — Scan or interact during exploration to catalog.',
    es: 'Molécula sin descubrir — Escanea o interactúa durante la exploración para catalogarla.',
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
    role: { en: 'Assemble complexes & bind partners', es: 'Ensambla complejos y une socios' },
    color: '#60a5fa',
  },
  {
    id: 'catalyst',
    keyHint: '3',
    name: { en: 'Catalyze / Modify', es: 'Catalizar / Modificar' },
    role: { en: 'Remodel, splice, glycosylate, phosphorylate', es: 'Remodela, empalma, glicosila, fosforila' },
    color: '#f5b942',
  },
  {
    id: 'chaperone',
    keyHint: '4',
    name: { en: 'Fold / Chaperone', es: 'Plegar / Chaperona' },
    role: { en: 'Guide native 3D protein folding', es: 'Guía el plegamiento 3D proteico' },
    color: '#a78bfa',
  },
  {
    id: 'transporter',
    keyHint: '5',
    name: { en: 'Transport / Dock', es: 'Transportar / Acoplar' },
    role: { en: 'Export pores, translocons & vesicles', es: 'Exportación nuclear, translocón y vesículas' },
    color: '#34d399',
  },
  {
    id: 'degrader',
    keyHint: '6',
    name: { en: 'Degrade / Recycle', es: 'Degradar / Reciclar' },
    role: { en: 'Clear misfolded proteins & relieve stress', es: 'Elimina proteínas mal plegadas y reduce estrés' },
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
