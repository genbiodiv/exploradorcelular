export type Language = 'en' | 'es';

export type TerminologyMode = 'simple' | 'process' | 'molecular';

export type VisualAestheticMode = 'scientific' | 'ink_paper' | 'cosmic_space';

export type GameScreenState =
  | 'title'
  | 'playing'
  | 'paused'
  | 'victory_celebration'
  | 'cell_division'
  | 'gameover';

export type WorldMode = 'lobby' | 'mission';

export type CameraMode = 'first_person' | 'aerial';

export type BiologicalZoomLevel = 'whole_cell' | 'organelle' | 'complex' | 'molecule';

export type LimitingFactorKind = 'atp' | 'materials' | 'folding' | 'membrane' | 'redox_stress';

export type PowerUpKind = 'growth' | 'omni_tool' | 'speed_boost';

export type ActivePowerUps = Record<PowerUpKind, number>;

export type SideQuestCategory =
  | 'misfolded_protein'
  | 'component_repair'
  | 'sugar_atp'
  | 'protein_synthesis';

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
  simple?: { en: string; es: string };
  process?: { en: string; es: string };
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

export type MissionBiome =
  | 'gene_to_signal'
  | 'mitochondria_cristae'
  | 'proteostasis_vault'
  | 'nucleus_chromatin'
  | 'ribosome_cytosol'
  | 'er_labyrinth'
  | 'golgi_secretory'
  | 'membrane_signaling'
  | 'endosome_trafficking';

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
  | 'transcribed'
  | 'imported'
  | 'oxidized'
  | 'pumping'
  | 'reduced'
  | 'ubiquitinated'
  | 'degraded'
  | 'engulfed'
  | 'acidified'
  | 'recycled';

export type TargetingSignal =
  | 'none'
  | 'NLS'
  | 'NES_mRNA_Cap_PolyA'
  | 'ER_Signal_Peptide'
  | 'COPII_Export'
  | 'Plasma_Membrane_Sorting'
  | 'Nuclear_Translocation'
  // Expansion 1: Energy Crisis (Mitochondrial Bioenergetics)
  | 'Matrix_Pyruvate'
  | 'NADH_Electrons'
  | 'Ubiquinol_QH2'
  | 'Reduced_CytC'
  | 'Proton_Motive_Force'
  | 'Matrix_ATP_Pool'
  // Expansion 2: Take Out the Garbage (Proteostasis & Autophagy)
  | 'ERAD_Marked'
  | 'K48_PolyUbiquitin'
  | 'Mitophagy_Tagged'
  | 'Autophagosome_Sealed'
  | 'Lysosome_Acidified'
  // The Silent Gene
  | 'Heterochromatin_Cleared'
  | 'Euchromatin_Open'
  | 'Enhancer_Looped'
  | 'PIC_Assembled'
  | 'PolII_Released'
  // The Unfinished Message
  | 'Cap5_Protected'
  | 'Spliceosome_Docked'
  | 'Exons_Spliced'
  | 'PolyA_Stabilized'
  | 'Export_Competent_mRNP'
  // Build the Machine
  | 'Charged_tRNA_Pool'
  | 'Start_Codon_Scanned'
  | 'Ribosome_80S_Active'
  | 'Polypeptide_Elongating'
  | 'Stop_Codon_Reached'
  // Should We Divide?
  | 'Damage_Detected'
  | 'p53_Stabilized'
  | 'Cell_Cycle_Arrested'
  | 'DNA_Repaired'
  | 'Checkpoint_Cleared'
  // The Protein That Got Lost
  | 'Mutant_Tag_Cleared'
  | 'NLS_Restored'
  | 'Nuclear_Cargo_Delivered'
  | 'MTS_Targeted'
  | 'Mito_Cargo_Folded'
  // Folding Under Pressure
  | 'UPR_Triggered'
  | 'Chaperones_Upregulated'
  | 'Load_Attenuated'
  | 'Aggregates_Resolved'
  | 'Native_Structure_Restored'
  // A Package for the Outside World
  | 'COPII_Budded'
  | 'COPI_Retrieved'
  | 'Golgi_Sorted'
  | 'Kinesin_Hauling'
  | 'SNARE_Docked'
  // The Message from Outside
  | 'Gas_Activated'
  | 'cAMP_Surge'
  | 'PKA_Active'
  | 'RTK_CrossTalk'
  | 'Balanced_Signal'
  // The Disappearing Receptor
  | 'Arrestin_Tagged'
  | 'Clathrin_Pit_Formed'
  | 'Vesicle_Scissioned'
  | 'Endosome_Sorted'
  | 'Receptor_Resensitized'
  // The Broken Membrane
  | 'Ca2_Alarm_Sensed'
  | 'Patch_Lipids_Ready'
  | 'Patch_Vesicles_Arrived'
  | 'Patch_Fused'
  | 'Lesion_Excised';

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
  | 'misfolded_protein'
  // Expansion 1: Energy Crisis
  | 'pyruvate_carrier'
  | 'tca_hub'
  | 'etc_complex_i'
  | 'etc_complex_iii'
  | 'etc_complex_iv'
  | 'ant_transporter'
  // Expansion 2: Take Out the Garbage
  | 'ubiquitin_ligase'
  | 'proteasome_barrel'
  | 'damaged_mito_sensor'
  | 'autophagosome_cup'
  | 'vatpase_pump'
  | 'autolysosome_fusion'
  // Side-Quest Supply & Membrane Bioenergetics Stations
  | 'glut_transporter'
  | 'glucose_shuttle'
  | 'respiration_hub'
  | 'nutrient_importer';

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
  requiredSignals?: TargetingSignal[];
  atpCost: number;
  resourceCost: number;
  foldingLoadDelta: number;
  membraneCost?: number;
  atpReward?: number;
  resourceReward?: number;
  stressDelta?: number;
  proteinDelta?: number;
  signalingDelta?: number;
  membraneDelta?: number;
  nextState: MoleculeActivationState;
  grantsSignal?: TargetingSignal;
  wrongToolHint: LocalizedText;
  successMessage: LocalizedText;
  completed: boolean;
  /** Optional multi-station Outer Supply Circle metadata (stageIndex === -2) */
  sideQuestStepIndex?: number;
  sideQuestTotalSteps?: number;
  sideQuestTitle?: LocalizedText;
  sideQuestWhy?: LocalizedText;
  limitingFactor?: LimitingFactorKind;
  /** Optional timed gameplay power-up granted on completion */
  powerUpReward?: PowerUpKind;
  /** Optional contextual side-quest category (stageIndex === -3) */
  challengeCategory?: SideQuestCategory;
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
  grantedPowerUp?: PowerUpKind;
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

export type GameMode = 'standard' | 'energy_aware' | 'problems';

export type ProblemScenarioId =
  | 'viral_invasion'
  | 'radiation_attack'
  | 'apoptosis_protocol';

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
  musicEnabled: boolean;
  musicVolume: number; // 0 - 1
  reducedMotion: boolean;
  language: Language;
  terminologyMode: TerminologyMode;
  visualAesthetic: VisualAestheticMode;
  gameMode: GameMode;
  showMinimap: boolean;
  showOrganelleLabels: boolean;
  showNavAssist: boolean;
  cameraMode: CameraMode;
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
  collectedRelicIds: string[];
  unlockedConceptIds: string[];
  inspectedStructures: string[];
  geneToSignalCheckpoint: number; // highest reached stage index (0-12)
  missionCheckpoints: Record<string, number>; // missionId -> highest reached stage index
  totalInteractions: number;
  validInteractions: number;
  lastPlayedAt: number;
  hasSeenPrologue?: boolean;
  hasCompletedDivision?: boolean;
  completedProblemIds?: ProblemScenarioId[];
}

export interface InspectedTarget {
  kind: 'organelle' | 'molecule' | 'structure' | 'problem_actor';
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
  isNonMissionStructure?: boolean;
  colorAwakened?: boolean;
}
