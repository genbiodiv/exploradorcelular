export type Language = 'en' | 'es';

export type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type WorldMode = 'lobby' | 'mission';

export type OrganelleId =
  | 'nucleus'
  | 'rough_er'
  | 'smooth_er'
  | 'golgi'
  | 'ribosomes'
  | 'mitochondria'
  | 'lysosomes'
  | 'proteasomes'
  | 'endosomes'
  | 'cytoskeleton'
  | 'plasma_membrane';

export type MolecularToolId =
  | 'scanner'
  | 'binder'
  | 'catalyst'
  | 'chaperone'
  | 'transporter'
  | 'degrader';

export type GraphicsPreset = 'low' | 'medium' | 'high' | 'ultra';

export type ResolutionScale = 0.5 | 0.75 | 1.0 | 1.25 | 1.5;

export type SensorNavigationMode = 'touch_only' | 'touch_assisted' | 'gyro_immersive';

export type LocalizedText = {
  en: string;
  es: string;
};

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface OrganelleDef {
  id: OrganelleId;
  name: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  position: Vec3;
  radius: number;
  accentColor: string;
  hexColor: number;
  missionIds: string[];
  atlasMolecules: string[];
}

export type MissionStatus = 'playable' | 'coming_soon';

export interface MissionCatalogItem {
  id: string;
  title: LocalizedText;
  concepts: LocalizedText;
  summary: LocalizedText;
  organelleId: OrganelleId;
  status: MissionStatus;
  stageCount?: number;
}

export type MoleculeActivationState =
  | 'condensed'
  | 'accessible'
  | 'inactive'
  | 'active'
  | 'precursor'
  | 'mature'
  | 'exported'
  | 'translating'
  | 'targeted'
  | 'unfolded'
  | 'folded'
  | 'glycosylated'
  | 'packaged'
  | 'inserted'
  | 'ligand_bound'
  | 'phosphorylated'
  | 'transcribed';

export type TargetingSignal =
  | 'none'
  | 'NLS'
  | 'NES_mRNA_Cap_PolyA'
  | 'ER_Signal_Peptide'
  | 'COPII_Export'
  | 'Plasma_Membrane_Sorting'
  | 'Nuclear_Translocation';

export type MolecularVisualKind =
  | 'chromatin_gene'
  | 'rna_polymerase'
  | 'pre_mrna'
  | 'nuclear_pore'
  | 'ribosome_complex'
  | 'srp_particle'
  | 'sec61_translocon'
  | 'er_chaperone'
  | 'golgi_stack'
  | 'secretory_vesicle'
  | 'membrane_receptor'
  | 'kinase_cascade'
  | 'target_promoter'
  | 'atp_node'
  | 'misfolded_protein';

export interface MoleculeEntity {
  id: string;
  atlasId: string;
  stageIndex: number; // -1 for ambient/utility stations (e.g. ATP synthase / misfolded cleanup)
  name: LocalizedText;
  compartment: LocalizedText;
  functionDesc: LocalizedText;
  position: Vec3;
  visualKind: MolecularVisualKind;
  state: MoleculeActivationState;
  targetingSignal: TargetingSignal;
  partners: LocalizedText;
  requiredTool: MolecularToolId;
  requiredState?: MoleculeActivationState;
  requiredSignal?: TargetingSignal;
  atpCost: number;
  resourceCost: number;
  foldingLoadDelta: number;
  nextState: MoleculeActivationState;
  grantsSignal?: TargetingSignal;
  wrongToolHint: LocalizedText;
  successMessage: LocalizedText;
  completed: boolean;
}

export interface MissionStageDef {
  index: number;
  title: LocalizedText;
  objective: LocalizedText;
  compartment: LocalizedText;
  hint: LocalizedText;
  biologyNote: LocalizedText;
  targetEntityId: string;
  checkpointPosition: Vec3;
  checkpointYaw: number;
  isCheckpoint?: boolean;
}

export interface CellularDynamicsState {
  atp: number; // 0 - 100
  resources: number; // 0 - 100 (nucleotides, amino acids, lipids)
  proteinAbundance: number; // 0 - 100
  foldingCapacity: number; // 0 - 100 (available chaperone bandwidth)
  membraneIntegrity: number; // 0 - 100
  signalingActivity: number; // 0 - 100
  cellularStress: number; // 0 - 100
}

export interface InteractionFeedback {
  ok: boolean;
  message: LocalizedText;
  biologyReason?: LocalizedText;
  entityId: string;
  stageAdvanced?: boolean;
  missionCompleted?: boolean;
  atpDelta?: number;
}

export interface AtlasEntry {
  id: string;
  name: LocalizedText;
  category: LocalizedText;
  compartment: LocalizedText;
  summary: LocalizedText;
  mechanism: LocalizedText;
  partners: LocalizedText;
  accentColor: string;
  symbol: string;
}

export interface GameSettings {
  graphicsPreset: GraphicsPreset;
  resolutionScale: ResolutionScale;
  autoResolution: boolean;
  cameraSensitivity: number; // 0.3 - 2.5
  fov: number; // 55 - 100
  showFps: boolean;
  fpsLimit: 0 | 30 | 60;
  brightness: number; // 0.7 - 1.4
  uiScale: number; // 0.85 - 1.25
  masterVolume: number; // 0 - 1
  muted: boolean;
  reducedMotion: boolean;
  language: Language;
  showMinimap: boolean;
  showOrganelleLabels: boolean;
  showNavAssist: boolean;
  sensorMode: SensorNavigationMode;
  sensorSmoothing: number; // 0.05 - 0.5
  sensorSensitivity: number; // 0.4 - 2.0
  touchControlSize: number; // 0.8 - 1.35
  touchControlOpacity: number; // 0.35 - 1.0
  touchLookSensitivity: number; // 0.4 - 2.0
}

export interface SaveData {
  completedMissions: string[];
  discoveredAtlasIds: string[];
  geneToSignalCheckpoint: number; // highest reached stage index (0-12)
  totalInteractions: number;
  validInteractions: number;
  lastPlayedAt: number;
}

export interface InspectedTarget {
  kind: 'organelle' | 'molecule';
  id: string;
  name: LocalizedText;
  compartment: LocalizedText;
  functionDesc: LocalizedText;
  stateLabel: LocalizedText;
  targetingSignal?: string;
  partners?: LocalizedText;
  actionHint: LocalizedText;
  distance: number;
  accentColor: string;
  portalOrganelleId?: OrganelleId;
  entityRef?: MoleculeEntity;
}
