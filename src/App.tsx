import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ActivePowerUps,
  BiologicalZoomLevel,
  CellularDynamicsState,
  GameMode,
  GameScreenState,
  GameSettings,
  InspectedTarget,
  InteractionFeedback,
  MolecularToolId,
  OrganelleId,
  ProblemScenarioId,
  SaveData,
  Vec3,
  WorldMode,
} from './types/game';
import { MOLECULAR_TOOLS, UI_STRINGS, t } from './i18n/translations';
import { setActiveTerminologyMode } from './i18n/terminology';
import { ORGANELLES } from './data/organelles';
import {
  getMissionBlueprint,
  isPlayableMissionId,
} from './data/missionRegistry';
import {
  createInitialCellularState,
  tickCellularDynamics,
} from './engine/cellularSimulation';
import {
  createMissionRuntime,
  evaluateMolecularInteraction,
  type MissionRuntimeState,
} from './engine/molecularEngine';
import {
  computeCalibratedSensorLook,
  createNeutralCalibration,
  type RawOrientationSample,
  type SensorCalibration,
  type SmoothedSensorLook,
} from './engine/sensorNav';
import {
  hasCompletedAllMissions,
  hasCompletedAllMissionsAndArtifacts,
  isProblemsModeUnlocked,
  loadSaveData,
  loadSettings,
  resetSaveData,
  saveProgressData,
  saveSettings,
} from './engine/storage';
import { bioAudio, type AmbientEnvironmentId } from './engine/audio';
import {
  VIDEO_MODE_PLAYLIST,
  VIDEO_PHASE_TIMINGS,
  createInitialVideoModeState,
  getNextVideoMissionTarget,
  getPrevVideoMissionIndex,
  getVideoMissionId,
  type VideoModeState,
} from './engine/videoMode';
import { LOBBY_SPAWN_POS } from './engine/topology';
import {
  PROBLEM_SCENARIOS,
  createProblemsState,
  interactWithProblemActor,
  stepProblemsSimulation,
  triggerProblemShield,
  type ProblemsSimulationState,
} from './engine/problemsMode';
import {
  computeProblemCinematicFrame,
  PROBLEM_CINEMATIC_DURATION_SEC,
  type ProblemCinematicFrame,
  type ProblemCinematicOutcome,
} from './engine/problemCinematics';
import {
  CellWorldRenderer,
  type RendererHudSnapshot,
} from './three/CellWorldRenderer';
import { TitleScreen } from './components/TitleScreen';
import { GameHUD } from './components/GameHUD';
import { MobileControls } from './components/MobileControls';
import { ScannerPanel } from './components/ScannerPanel';
import { CellMapModal } from './components/CellMapModal';
import { OrganellePortalModal } from './components/OrganellePortalModal';
import { SettingsModal } from './components/SettingsModal';
import { SensorCalibrationModal } from './components/SensorCalibrationModal';
import { JournalModal } from './components/JournalModal';
import { AtlasModal } from './components/AtlasModal';
import { TroveModal, type TroveTab } from './components/TroveModal';
import {
  VictoryCelebrationOverlay,
  type VictoryCelebrationHudState,
} from './components/VictoryCelebrationOverlay';
import {
  CellDivisionOverlay,
  type CellDivisionHudState,
} from './components/CellDivisionOverlay';
import { MissionCompleteModal, PauseModal } from './components/StatusModals';
import { MissionWelcomeModal } from './components/MissionWelcomeModal';
import { NarrativePrologueModal } from './components/NarrativePrologueModal';
import { ZoomTransitionOverlay } from './components/ZoomTransitionOverlay';
import { OxidationMinigameModal } from './components/OxidationMinigameModal';
import { ProblemsModeOverlay } from './components/ProblemsModeOverlay';
import { VideoModeOverlay } from './components/VideoModeOverlay';
import { getMissionReward } from './data/rewardsTrove';
import { getMissionWelcome } from './data/missionWelcomes';
import { getMissionSideQuestMeta } from './data/missionSideQuests';
import {
  BIOLOGICAL_ZOOM_ORDER,
  getZoomDirection,
  stepZoomLevel,
} from './engine/zoomScale';
import {
  createEmptyPowerUps,
  getPlayerPowerUpMultipliers,
  grantPowerUp,
  tickPowerUps,
} from './engine/powerUps';
import { TUTORIAL_MISSION_ID } from './data/missionTutorial';
import { OXIDATION_RUN_MISSION_ID } from './data/missionOxidationRun';

type ActiveOverlay =
  | 'none'
  | 'prologue'
  | 'welcome'
  | 'map'
  | 'journal'
  | 'atlas'
  | 'trove'
  | 'settings'
  | 'calibration'
  | 'portal'
  | 'oxidation'
  | 'problems';

export default function App() {
  const initialSettings = useRef<GameSettings>(loadSettings()).current;
  const initialSave = useRef<SaveData>(loadSaveData()).current;
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [settings, setSettings] = useState<GameSettings>(initialSettings);
  const [saveData, setSaveData] = useState<SaveData>(initialSave);
  const [screenState, setScreenState] = useState<GameScreenState>(
    autostart ? 'playing' : 'title'
  );
  const [worldMode, setWorldMode] = useState<WorldMode>('lobby');
  const [activeOverlay, setActiveOverlay] = useState<ActiveOverlay>('none');
  const [portalOrganelleId, setPortalOrganelleId] = useState<OrganelleId | null>(null);
  const [waypointOrganelleId, setWaypointOrganelleId] = useState<OrganelleId | null>('nucleus');
  const [selectedTool, setSelectedTool] = useState<MolecularToolId>('catalyst');
  const [scannedTarget, setScannedTarget] = useState<InspectedTarget | null>(null);
  const [feedback, setFeedback] = useState<InteractionFeedback | null>(null);
  const [transitionBanner, setTransitionBanner] = useState<string | null>(null);
  const [activeMissionId, setActiveMissionId] = useState<string>('from-gene-to-signal');
  const [missionStageIndex, setMissionStageIndex] = useState<number>(0);
  const [missionEntities, setMissionEntities] = useState(() =>
    getMissionBlueprint('from-gene-to-signal').createEntities()
  );
  const [completionSnapshot, setCompletionSnapshot] = useState({
    missionId: 'from-gene-to-signal',
    validAttempts: 13,
    totalAttempts: 13,
    discoveredCount: initialSave.discoveredAtlasIds.length,
  });
  const [victoryCelebrationState, setVictoryCelebrationState] =
    useState<VictoryCelebrationHudState>({
      phase: 'recap',
      progress: 0,
      activeRecapStageIndex: 0,
    });
  const [cellDivisionState, setCellDivisionState] = useState<CellDivisionHudState>({
    phase: 'prophase',
    progress: 0,
    showCompletionCard: false,
  });
  const [troveInitialTab, setTroveInitialTab] = useState<TroveTab>('inventory');
  const [troveFocusMissionId, setTroveFocusMissionId] = useState<string | null>(null);
  const [welcomeIsRevisit, setWelcomeIsRevisit] = useState<boolean>(false);
  const [prologueIsRevisit, setPrologueIsRevisit] = useState<boolean>(false);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const [rendererRetryCount, setRendererRetryCount] = useState<number>(0);
  const [zoomLevel, setZoomLevel] = useState<BiologicalZoomLevel>('organelle');
  const [zoomTransition, setZoomTransition] = useState<{
    key: number;
    direction: 'in' | 'out';
  }>({ key: 0, direction: 'in' });

  const [cellular, setCellular] = useState<CellularDynamicsState>(() =>
    createInitialCellularState(initialSave.completedMissions.length > 0)
  );
  const [activePowerUps, setActivePowerUps] = useState<ActivePowerUps>(() => createEmptyPowerUps());
  const [energyAwareCharged, setEnergyAwareCharged] = useState<boolean>(false);
  const [pendingEnergyMissionId, setPendingEnergyMissionId] = useState<string | null>(null);
  const [problemsState, setProblemsState] = useState<ProblemsSimulationState | null>(null);
  const [problemCinematicFrame, setProblemCinematicFrame] =
    useState<ProblemCinematicFrame | null>(null);

  const [hudSnap, setHudSnap] = useState<RendererHudSnapshot>({
    fps: 60,
    effectiveScale: initialSettings.resolutionScale,
    playerPos: { ...LOBBY_SPAWN_POS },
    playerYaw: 0,
    reticleTarget: null,
    nearbyPortalOrganelle: null,
    organelleLabels: [],
    pointerLocked: false,
    guideThreadAlert: {
      stage: 'gray',
      isGreenHint: false,
      isRedAlert: false,
      urgency: 0,
      reason: 'normal',
      distanceToTarget: 0,
    },
  });

  // Mobile touch & sensor state
  const detectTouchViewport = () => {
    if (typeof window === 'undefined') return false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    return window.innerWidth < 768 || (coarse && window.innerWidth < 1024);
  };
  const [isTouchViewport, setIsTouchViewport] = useState<boolean>(detectTouchViewport);
  const [hudDrawerOpen, setHudDrawerOpen] = useState<boolean>(() => !detectTouchViewport());
  const [forceShowTouch, setForceShowTouch] = useState<boolean>(false);
  const [sensorAvailable, setSensorAvailable] = useState<boolean>(false);
  const [sensorPermission, setSensorPermission] = useState<
    'idle' | 'granted' | 'denied' | 'unsupported'
  >('idle');
  const [calibration, setCalibration] = useState<SensorCalibration>({
    neutralYawRad: 0,
    neutralPitchRad: 0,
    calibrated: false,
  });
  const [liveSensorLook, setLiveSensorLook] = useState<SmoothedSensorLook>({
    yawRad: 0,
    pitchRad: 0,
  });

  // Stable refs for 60Hz Three.js renderer callbacks (prevents canvas remounts!)
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<CellWorldRenderer | null>(null);
  const settingsRef = useRef(settings);
  const saveRef = useRef(saveData);
  const screenStateRef = useRef(screenState);
  const worldModeRef = useRef(worldMode);
  const overlayRef = useRef(activeOverlay);
  const toolRef = useRef(selectedTool);
  const cellularRef = useRef(cellular);
  const activePowerUpsRef = useRef<ActivePowerUps>(activePowerUps);
  const energyAwareChargedRef = useRef<boolean>(energyAwareCharged);
  const problemsStateRef = useRef<ProblemsSimulationState | null>(problemsState);
  const playerPosRef = useRef<Vec3>({ ...LOBBY_SPAWN_POS });
  const zoomLevelRef = useRef<BiologicalZoomLevel>(zoomLevel);
  const nearbyPortalRef = useRef<OrganelleId | null>(null);
  const feedbackTimerRef = useRef<number>(0);
  const cellularSyncAccumRef = useRef<number>(0);
  const problemsSyncAccumRef = useRef<number>(0);
  const victoryCompleteFnRef = useRef<(() => void) | null>(null);
  const victoryFallbackTimerRef = useRef<number>(0);

  // Autonomous Video Mode state (plays mission-by-mission automatically)
  const [videoMode, setVideoMode] = useState<VideoModeState>(() =>
    createInitialVideoModeState(false, 0)
  );
  const videoModeRef = useRef<VideoModeState>(videoMode);
  const videoPhaseElapsedRef = useRef<number>(0);
  const videoInteractFnRef = useRef<((target: InspectedTarget | null) => void) | null>(null);
  const videoStartMissionFnRef = useRef<((missionId: string, fromCheckpoint: boolean) => void) | null>(null);
  const videoStartDivisionFnRef = useRef<(() => void) | null>(null);
  const videoStageTargetRef = useRef<Vec3 | null>(null);

  const defaultBp = getMissionBlueprint('from-gene-to-signal');
  const missionRuntimeRef = useRef<MissionRuntimeState>(
    createMissionRuntime(
      defaultBp.id,
      defaultBp.createEntities(),
      defaultBp.stages.length,
      defaultBp.createInitialCellular(initialSave.completedMissions.includes(defaultBp.id)),
      0
    )
  );

  // Sensor refs
  const latestOrientationRef = useRef<RawOrientationSample | null>(null);
  const calibrationRef = useRef(calibration);
  const sensorLookRef = useRef<SmoothedSensorLook>({ yawRad: 0, pitchRad: 0 });

  settingsRef.current = settings;
  saveRef.current = saveData;
  screenStateRef.current = screenState;
  worldModeRef.current = worldMode;
  overlayRef.current = activeOverlay;
  toolRef.current = selectedTool;
  cellularRef.current = cellular;
  activePowerUpsRef.current = activePowerUps;
  energyAwareChargedRef.current = energyAwareCharged;
  problemsStateRef.current = problemsState;
  zoomLevelRef.current = zoomLevel;
  calibrationRef.current = calibration;

  // Keep global terminology adapter synchronously aligned with current React render
  setActiveTerminologyMode(settings.terminologyMode);

  const showTransientFeedback = useCallback((fb: InteractionFeedback) => {
    setFeedback(fb);
    window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
    }, 5200);
  }, []);

  const unlockAtlasMolecules = useCallback((ids: string[]) => {
    setSaveData((prev) => {
      const nextSet = new Set(prev.discoveredAtlasIds);
      let changed = false;
      for (const id of ids) {
        if (id && !nextSet.has(id)) {
          nextSet.add(id);
          changed = true;
        }
      }
      if (!changed) return prev;
      const updated: SaveData = { ...prev, discoveredAtlasIds: Array.from(nextSet) };
      saveProgressData(updated);
      return updated;
    });
  }, []);

  const handleUpdateSettings = useCallback((partial: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      setActiveTerminologyMode(next.terminologyMode);
      saveSettings(next);
      bioAudio.configure(next.masterVolume, next.muted);
      rendererRef.current?.updateSettings(next);
      document.documentElement.style.setProperty('--ui-scale', String(next.uiScale));
      if (partial.gameMode === 'energy_aware' && !energyAwareChargedRef.current) {
        setWaypointOrganelleId('mitochondria');
        rendererRef.current?.setWaypointOrganelle('mitochondria');
      }
      return next;
    });
  }, []);

  const markCellDivisionCompleted = useCallback(() => {
    setSaveData((prev) => {
      if (prev.hasCompletedDivision) return prev;
      const updated: SaveData = { ...prev, hasCompletedDivision: true };
      saveProgressData(updated);
      return updated;
    });
  }, []);

  const recordCompletedProblemScenario = useCallback((scenarioId: ProblemScenarioId) => {
    setSaveData((prev) => {
      const existing = prev.completedProblemIds ?? [];
      if (existing.includes(scenarioId)) return prev;
      const updated: SaveData = {
        ...prev,
        completedProblemIds: [...existing, scenarioId],
      };
      saveProgressData(updated);
      return updated;
    });
  }, []);

  // Sync UI scale, audio, and body state dataset
  useEffect(() => {
    document.body.dataset.state = screenState;
    const rendererState: GameScreenState =
      screenState === 'cell_division'
        ? 'cell_division'
        : screenState === 'victory_celebration'
          ? 'victory_celebration'
          : screenState === 'playing' && activeOverlay === 'none'
            ? 'playing'
            : screenState === 'title'
              ? 'title'
              : 'paused';
    rendererRef.current?.setScreenState(rendererState);
  }, [screenState, activeOverlay]);

  useEffect(() => {
    document.documentElement.style.setProperty('--ui-scale', String(settings.uiScale));
    document.documentElement.dataset.aesthetic = settings.visualAesthetic ?? 'ink_paper';
    bioAudio.configure(
      settings.masterVolume,
      settings.muted,
      settings.musicEnabled ?? true,
      settings.musicVolume ?? 0.55
    );
  }, [
    settings.uiScale,
    settings.visualAesthetic,
    settings.masterVolume,
    settings.muted,
    settings.musicEnabled,
    settings.musicVolume,
  ]);

  // Unlock procedural Web Audio ambient music on the very first user gesture and pause softly when tab is hidden
  useEffect(() => {
    const unlock = () => {
      bioAudio.unlockFromGesture();
    };
    const onVisibility = () => {
      bioAudio.setTabHidden(document.hidden);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Automatically crossfade ambient background music to match every cellular environment
  useEffect(() => {
    let targetEnv: AmbientEnvironmentId = 'lobby';
    if (screenState === 'cell_division') {
      targetEnv = 'cell_division';
    } else if (problemsState) {
      targetEnv = 'problems';
    } else if (worldMode === 'mission') {
      targetEnv = getMissionBlueprint(activeMissionId).biome;
    } else {
      targetEnv = 'lobby';
    }
    bioAudio.setEnvironment(targetEnv);
  }, [screenState, worldMode, activeMissionId, problemsState]);

  // Dynamically translate browser tab title when switching between English and Spanish
  useEffect(() => {
    document.title = t(UI_STRINGS.title, settings.language);
  }, [settings.language]);

  useEffect(() => {
    rendererRef.current?.setSelectedTool(selectedTool);
  }, [selectedTool]);

  const handleToggleCameraMode = useCallback(() => {
    const nextMode = settingsRef.current.cameraMode === 'aerial' ? 'first_person' : 'aerial';
    handleUpdateSettings({ cameraMode: nextMode });
    rendererRef.current?.setCameraMode(nextMode);
  }, [handleUpdateSettings]);

  const handleSetZoomLevel = useCallback((next: BiologicalZoomLevel) => {
    const prev = zoomLevelRef.current;
    const dir = getZoomDirection(prev, next);
    if (dir === 'same') return;
    zoomLevelRef.current = next;
    setZoomLevel(next);
    rendererRef.current?.setZoomLevel(next);
    bioAudio.playScan();
    setZoomTransition((cur) => ({
      key: cur.key + 1,
      direction: dir,
    }));
  }, []);

  // Mount/unmount the live 3D Protein NPC in front of the player during Mission Welcome RPG dialogue
  useEffect(() => {
    const showWelcomeNpc =
      screenState === 'playing' &&
      worldMode === 'mission' &&
      activeOverlay === 'welcome';
    if (showWelcomeNpc) {
      const welcome = getMissionWelcome(activeMissionId);
      rendererRef.current?.setWelcomeNpc(welcome.portraitKind, welcome.accentColor);
    } else {
      rendererRef.current?.setWelcomeNpc(null);
    }
  }, [screenState, worldMode, activeOverlay, activeMissionId, rendererRetryCount]);

  // Watch viewport size for responsive touch controls
  useEffect(() => {
    const onResize = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
      setIsTouchViewport(window.innerWidth < 768 || (coarse && window.innerWidth < 1024));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const awakenNonMissionStructure = useCallback((structureId: string): boolean => {
    const existing = saveRef.current.inspectedStructures ?? [];
    if (existing.includes(structureId)) {
      return false;
    }
    const nextList = [...existing, structureId];
    setSaveData((prev) => {
      const merged = Array.from(new Set([...(prev.inspectedStructures ?? []), structureId]));
      const nextSave: SaveData = {
        ...prev,
        inspectedStructures: merged,
      };
      saveProgressData(nextSave);
      return nextSave;
    });
    rendererRef.current?.setInspectedStructures(nextList);
    rendererRef.current?.triggerStructureColorBurst(structureId);
    bioAudio.playSuccess(2);
    return true;
  }, []);

  // Handle inspect (Right-Click / Scanner / Non-Mission Structure Reading)
  const handleInspectTarget = useCallback(
    (target: InspectedTarget | null) => {
      if (!target) return;
      if (target.kind === 'structure' || target.isNonMissionStructure) {
        const newlyAwakened = awakenNonMissionStructure(target.id);
        if (!newlyAwakened) {
          bioAudio.playScan();
        }
        setScannedTarget({
          ...target,
          isNonMissionStructure: true,
          colorAwakened: true,
        });
        return;
      }

      bioAudio.playScan();
      setScannedTarget(target);
      if (target.kind === 'organelle' && target.portalOrganelleId) {
        const org = ORGANELLES.find((o) => o.id === target.portalOrganelleId);
        if (org) unlockAtlasMolecules(org.atlasMolecules);
      } else if (target.kind === 'molecule' && target.entityRef) {
        unlockAtlasMolecules([target.entityRef.atlasId]);
        rendererRef.current?.spawnInteractionBurst(
          target.entityRef.position,
          true,
          'scanner',
          target.entityRef.id
        );
      }
    },
    [awakenNonMissionStructure, unlockAtlasMolecules]
  );

  // Handle interact (E / Left-Click / Mobile Hand)
  const handleInteractTarget = useCallback(
    (target: InspectedTarget | null) => {
      // Active Problems Mode 3D Crisis Interaction (shoot viruses / mend DNA / trigger apoptosis)
      if (problemsStateRef.current?.status === 'active') {
        const curProb = problemsStateRef.current;
        const targetActorId = target?.kind === 'problem_actor' ? target.id : null;
        const { nextState, hitActor } = interactWithProblemActor(
          curProb,
          targetActorId,
          playerPosRef.current
        );
        if (hitActor) {
          problemsStateRef.current = nextState;
          setProblemsState(nextState);
          rendererRef.current?.syncProblemsState(nextState);
          rendererRef.current?.spawnCrisisBeam(hitActor.position, hitActor.color);
          rendererRef.current?.spawnInteractionBurst(hitActor.position, true, 'catalyst');
          if (nextState.status === 'victory') {
            bioAudio.playMissionComplete();
            recordCompletedProblemScenario(nextState.scenarioId);
            if (rendererRef.current) {
              rendererRef.current.startProblemCinematic(
                nextState.scenarioId,
                'victory',
                (frame) => setProblemCinematicFrame(frame)
              );
            } else {
              setProblemCinematicFrame(
                computeProblemCinematicFrame(
                  nextState.scenarioId,
                  'victory',
                  PROBLEM_CINEMATIC_DURATION_SEC,
                  settingsRef.current.reducedMotion
                )
              );
            }
          } else {
            bioAudio.playSuccess(nextState.score);
          }
        } else {
          bioAudio.playError();
        }
        return;
      }

      if (worldModeRef.current === 'lobby') {
        if (target && (target.kind === 'structure' || target.isNonMissionStructure)) {
          handleInspectTarget(target);
          return;
        }
        const portalId = target?.portalOrganelleId ?? nearbyPortalRef.current;
        if (portalId) {
          const org = ORGANELLES.find((o) => o.id === portalId);
          if (org) unlockAtlasMolecules(org.atlasMolecules);
          setPortalOrganelleId(portalId);
          setActiveOverlay('portal');
          bioAudio.playScan();
        }
        return;
      }

      // Molecular Labyrinth Interaction Engine
      if (!target || target.kind !== 'molecule') {
        showTransientFeedback({
          ok: false,
          entityId: '',
          message: {
            en: 'Aim the center reticle at a molecular complex and press [E] or Click to interact.',
            es: 'Apunta la mira central a un complejo molecular y pulsa [E] o haz clic para interactuar.',
          },
        });
        return;
      }

      const activeTool = toolRef.current;
      if (activeTool === 'scanner') {
        handleInspectTarget(target);
        return;
      }

      const runtime = missionRuntimeRef.current;
      const result = evaluateMolecularInteraction(
        runtime,
        target.id,
        activeTool,
        activePowerUpsRef.current
      );
      missionRuntimeRef.current = result.nextState;
      setCellular(result.nextState.cellular);
      setMissionStageIndex(result.nextState.currentStageIndex);
      setMissionEntities(result.nextState.entities);
      showTransientFeedback(result.feedback);

      if (result.feedback.ok && result.feedback.grantedPowerUp) {
        const nextPowerUps = grantPowerUp(
          activePowerUpsRef.current,
          result.feedback.grantedPowerUp
        );
        activePowerUpsRef.current = nextPowerUps;
        setActivePowerUps(nextPowerUps);
        rendererRef.current?.setPowerUpMultipliers(getPlayerPowerUpMultipliers(nextPowerUps));
      }

      if (target.entityRef) {
        unlockAtlasMolecules([target.entityRef.atlasId]);
        try {
          rendererRef.current?.spawnInteractionBurst(
            target.entityRef.position,
            result.feedback.ok,
            activeTool,
            target.entityRef.id
          );
        } catch (err) {
          console.warn('Interaction burst visual failed:', err);
        }
      }

      if (result.feedback.ok) {
        bioAudio.playSuccess(result.nextState.currentStageIndex);

        // Persist per-mission checkpoint, mastery stats, Inventory Relic, and Concept Trove entry FIRST
        // so visual hiccups can never block saving or mission completion.
        // Tutorial & 3D Oxidation runs stay cleanly separate from the 13 core campaign missions & artifacts!
        const curMissionId = result.nextState.missionId;
        const isTutorialMission = curMissionId === TUTORIAL_MISSION_ID;
        const isOxidationRun = curMissionId === OXIDATION_RUN_MISSION_ID;
        const isNonCampaignRun = isTutorialMission || isOxidationRun;
        const rewardBundle = result.feedback.missionCompleted
          ? getMissionReward(curMissionId)
          : null;
        if (isOxidationRun && result.feedback.missionCompleted) {
          energyAwareChargedRef.current = true;
          setEnergyAwareCharged(true);
        }
        setSaveData((prev) => {
          if (isNonCampaignRun) {
            const nextSave: SaveData = {
              ...prev,
              totalInteractions: prev.totalInteractions + 1,
              validInteractions: prev.validInteractions + 1,
            };
            saveProgressData(nextSave);
            return nextSave;
          }
          const prevCp = prev.missionCheckpoints?.[curMissionId] ?? 0;
          const nextMissionCp = Math.max(prevCp, result.nextState.currentStageIndex);
          const nextCheckpoints = {
            ...(prev.missionCheckpoints ?? {}),
            [curMissionId]: nextMissionCp,
          };
          const nextG2sCp =
            curMissionId === 'from-gene-to-signal'
              ? Math.max(prev.geneToSignalCheckpoint, nextMissionCp)
              : prev.geneToSignalCheckpoint;
          const nextCompleted = result.feedback.missionCompleted
            ? Array.from(new Set([...prev.completedMissions, curMissionId]))
            : prev.completedMissions;
          const nextRelics = rewardBundle
            ? Array.from(new Set([...(prev.collectedRelicIds ?? []), rewardBundle.relic.id]))
            : prev.collectedRelicIds ?? [];
          const nextConcepts = rewardBundle
            ? Array.from(new Set([...(prev.unlockedConceptIds ?? []), rewardBundle.concept.id]))
            : prev.unlockedConceptIds ?? [];
          const nextSave: SaveData = {
            ...prev,
            geneToSignalCheckpoint: nextG2sCp,
            missionCheckpoints: nextCheckpoints,
            completedMissions: nextCompleted,
            collectedRelicIds: nextRelics,
            unlockedConceptIds: nextConcepts,
            totalInteractions: prev.totalInteractions + 1,
            validInteractions: prev.validInteractions + 1,
          };
          saveProgressData(nextSave);
          return nextSave;
        });

        try {
          rendererRef.current?.syncMissionEntities(
            result.nextState.entities,
            result.nextState.currentStageIndex
          );
        } catch (err) {
          console.warn('Mission entity visual sync failed:', err);
        }

        // Mission victory! Launch 3-Act 3D Pathway Recap, 3D Schematic Cascade & 360° Hero Orbit
        if (result.feedback.missionCompleted && rewardBundle) {
          bioAudio.playMissionComplete();
          const nextCompletedList = isNonCampaignRun
            ? saveRef.current.completedMissions
            : Array.from(new Set([...saveRef.current.completedMissions, curMissionId]));
          const nextRelicsList = isNonCampaignRun
            ? saveRef.current.collectedRelicIds ?? []
            : Array.from(
                new Set([...(saveRef.current.collectedRelicIds ?? []), rewardBundle.relic.id])
              );
          const projectedSave: SaveData = {
            ...saveRef.current,
            completedMissions: nextCompletedList,
            collectedRelicIds: nextRelicsList,
          };
          const completedAllNow =
            !isNonCampaignRun && hasCompletedAllMissionsAndArtifacts(projectedSave);

          setCompletionSnapshot({
            missionId: curMissionId,
            validAttempts: result.nextState.validAttempts,
            totalAttempts: result.nextState.totalAttempts,
            discoveredCount: saveRef.current.discoveredAtlasIds.length,
          });
          if (!isNonCampaignRun) {
            try {
              rendererRef.current?.setCompletedMissions(nextCompletedList);
            } catch (err) {
              console.warn('Completed missions lobby color sync failed:', err);
            }
          }
          setFeedback(null);
          setScannedTarget(null);
          setActiveOverlay('none');

          let victoryFinished = false;
          const finishVictoryCelebration = () => {
            if (victoryFinished) return;
            victoryFinished = true;
            window.clearTimeout(victoryFallbackTimerRef.current);
            victoryCompleteFnRef.current = null;

            // In Autonomous Video Mode, flow seamlessly to the next mission (or Cell Division after Mission 13)!
            if (videoModeRef.current.active) {
              const nextTarget = getNextVideoMissionTarget(videoModeRef.current.missionIndex);
              if (nextTarget === 'cell_division') {
                const finaleState: VideoModeState = {
                  ...videoModeRef.current,
                  phase: 'cell_division_finale',
                  phaseElapsed: 0,
                };
                videoPhaseElapsedRef.current = 0;
                videoModeRef.current = finaleState;
                setVideoMode(finaleState);
                rendererRef.current?.setVideoAutopilotActive(false);
                videoStartDivisionFnRef.current?.();
              } else {
                const nextVidState: VideoModeState = {
                  ...videoModeRef.current,
                  missionIndex: nextTarget,
                  phase: 'intro_card',
                  phaseElapsed: 0,
                };
                videoPhaseElapsedRef.current = 0;
                videoModeRef.current = nextVidState;
                setVideoMode(nextVidState);
                videoStartMissionFnRef.current?.(getVideoMissionId(nextTarget), false);
              }
              return;
            }

            if (completedAllNow) {
              setActiveOverlay('none');
              setCellDivisionState({
                phase: 'prophase',
                progress: 0,
                showCompletionCard: !rendererRef.current,
              });
              setScreenState('cell_division');
              bioAudio.playMissionComplete();
              if (rendererRef.current) {
                rendererRef.current.startCellDivisionAnimation((divSnap) => {
                  setCellDivisionState(divSnap);
                  if (divSnap.showCompletionCard) {
                    markCellDivisionCompleted();
                  }
                });
              } else {
                markCellDivisionCompleted();
              }
            } else {
              setScreenState('gameover');
              setActiveOverlay('none');
            }
          };

          if (videoModeRef.current.active) {
            const vicState: VideoModeState = {
              ...videoModeRef.current,
              phase: 'mission_victory',
              phaseElapsed: 0,
            };
            videoPhaseElapsedRef.current = 0;
            videoModeRef.current = vicState;
            setVideoMode(vicState);
          }

          window.clearTimeout(victoryFallbackTimerRef.current);
          victoryCompleteFnRef.current = finishVictoryCelebration;

          if (!rendererRef.current) {
            finishVictoryCelebration();
          } else {
            setVictoryCelebrationState({
              phase: 'recap',
              progress: 0,
              activeRecapStageIndex: 0,
            });
            setScreenState('victory_celebration');
            victoryFallbackTimerRef.current = window.setTimeout(
              finishVictoryCelebration,
              36000
            );
            try {
              rendererRef.current.startVictoryCelebration(
                rewardBundle.relic,
                (snap) => {
                  setVictoryCelebrationState(snap);
                },
                finishVictoryCelebration
              );
            } catch (err) {
              console.warn('Victory celebration animation fallback:', err);
              finishVictoryCelebration();
            }
          }
        }
      } else {
        bioAudio.playError();
        setSaveData((prev) => {
          const nextSave: SaveData = {
            ...prev,
            totalInteractions: prev.totalInteractions + 1,
          };
          saveProgressData(nextSave);
          return nextSave;
        });
      }
    },
    [
      handleInspectTarget,
      markCellDivisionCompleted,
      recordCompletedProblemScenario,
      showTransientFeedback,
      unlockAtlasMolecules,
    ]
  );

  // Mount Three.js CellWorldRenderer ONCE (or when user clicks Retry after a WebGL failure)
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    let renderer: CellWorldRenderer | null = null;
    try {
      renderer = new CellWorldRenderer(
        mount,
        settingsRef.current,
        saveRef.current.completedMissions,
        {
          onHudUpdate: (snap) => {
            nearbyPortalRef.current = snap.nearbyPortalOrganelle;
            playerPosRef.current = snap.playerPos;
            setHudSnap(snap);
          },
          onInteractRequest: (target) => {
            handleInteractTarget(target);
          },
          onInspectRequest: (target) => {
            handleInspectTarget(target);
          },
          onZoomWheelRequest: (direction) => {
            const next = stepZoomLevel(zoomLevelRef.current, direction);
            handleSetZoomLevel(next);
          },
          onCellularTick: (dt, wallDt) => {
            const isMission = worldModeRef.current === 'mission';
            const nextCell = tickCellularDynamics(
              isMission ? missionRuntimeRef.current.cellular : cellularRef.current,
              dt,
              isMission
            );
            if (isMission) {
              missionRuntimeRef.current.cellular = nextCell;
            }
            cellularRef.current = nextCell;

            const nextPwr = tickPowerUps(activePowerUpsRef.current, dt);
            const pwrChanged = nextPwr !== activePowerUpsRef.current;
            if (pwrChanged) {
              activePowerUpsRef.current = nextPwr;
              rendererRef.current?.setPowerUpMultipliers(getPlayerPowerUpMultipliers(nextPwr));
            }

            // Advance active Problems Mode simulation in true wall-clock seconds (sub-stepped <= 0.1s)
            if (problemsStateRef.current && problemsStateRef.current.status === 'active') {
              let nextProb = problemsStateRef.current;
              let remWall = Math.min(1.0, wallDt ?? dt);
              while (remWall > 0.0005 && nextProb.status === 'active') {
                const step = Math.min(0.1, remWall);
                nextProb = stepProblemsSimulation(nextProb, step);
                remWall -= step;
              }
              problemsStateRef.current = nextProb;
              rendererRef.current?.syncProblemsState(nextProb);
              problemsSyncAccumRef.current += wallDt ?? dt;
              if (nextProb.status !== 'active' || problemsSyncAccumRef.current >= 0.12) {
                problemsSyncAccumRef.current = 0;
                setProblemsState(nextProb);
                if (nextProb.status === 'defeat') {
                  bioAudio.playError();
                  if (rendererRef.current) {
                    rendererRef.current.startProblemCinematic(
                      nextProb.scenarioId,
                      'defeat',
                      (frame) => setProblemCinematicFrame(frame)
                    );
                  } else {
                    setProblemCinematicFrame(
                      computeProblemCinematicFrame(
                        nextProb.scenarioId,
                        'defeat',
                        PROBLEM_CINEMATIC_DURATION_SEC,
                        settingsRef.current.reducedMotion
                      )
                    );
                  }
                }
              }
            }

            // Autonomous Video Mode choreographer: glides station-to-station, selects the right molecular tool, and triggers reactions
            if (
              videoModeRef.current.active &&
              !videoModeRef.current.paused &&
              screenStateRef.current === 'playing' &&
              worldModeRef.current === 'mission' &&
              overlayRef.current === 'none'
            ) {
              const vm = videoModeRef.current;
              const vDt = Math.min(1.0, Math.max(0.001, wallDt ?? dt));
              const speed = vm.speedMultiplier;
              const runtime = missionRuntimeRef.current;
              // Keep cellular energy topped up so documentary playback flows smoothly
              if (runtime.cellular.atp < 75) runtime.cellular.atp = 88;
              if (runtime.cellular.resources < 75) runtime.cellular.resources = 88;

              const bp = getMissionBlueprint(runtime.missionId);
              const stageIdx = Math.min(runtime.currentStageIndex, bp.stages.length - 1);
              const stageDef = bp.stages[stageIdx];
              const targetEnt = stageDef
                ? runtime.entities.find((e) => e.id === stageDef.targetEntityId)
                : undefined;

              const stepAutopilot = (pos: Vec3, totalDt: number) => {
                if (!rendererRef.current) return { arrived: true, distance: 0 };
                let rem = totalDt;
                let last = { arrived: false, distance: 999 };
                while (rem > 0.0005) {
                  const chunk = Math.min(0.08, rem);
                  last = rendererRef.current.stepVideoAutopilot(pos, chunk, speed);
                  rem -= chunk;
                  if (last.arrived) break;
                }
                return last;
              };

              if (targetEnt) {
                if (toolRef.current !== targetEnt.requiredTool) {
                  toolRef.current = targetEnt.requiredTool;
                  setSelectedTool(targetEnt.requiredTool);
                }
                const nextElapsed = videoPhaseElapsedRef.current + vDt * speed;
                if (vm.phase === 'intro_card') {
                  stepAutopilot(targetEnt.position, vDt * 0.45);
                  if (nextElapsed >= VIDEO_PHASE_TIMINGS.introCardSec) {
                    const nextVm: VideoModeState = {
                      ...vm,
                      phase: 'gliding_to_station',
                      phaseElapsed: 0,
                    };
                    videoPhaseElapsedRef.current = 0;
                    videoModeRef.current = nextVm;
                    setVideoMode(nextVm);
                  } else {
                    videoPhaseElapsedRef.current = nextElapsed;
                  }
                } else if (vm.phase === 'gliding_to_station') {
                  const nav = rendererRef.current
                    ? stepAutopilot(targetEnt.position, vDt)
                    : { arrived: nextElapsed >= 1.2, distance: 0 };
                  videoStageTargetRef.current = targetEnt.position;
                  if (nav.arrived || nextElapsed >= 9.0) {
                    const nextVm: VideoModeState = {
                      ...vm,
                      phase: 'inspecting_station',
                      phaseElapsed: 0,
                    };
                    videoPhaseElapsedRef.current = 0;
                    videoModeRef.current = nextVm;
                    setVideoMode(nextVm);
                  } else {
                    videoPhaseElapsedRef.current = nextElapsed;
                  }
                } else if (vm.phase === 'inspecting_station') {
                  stepAutopilot(targetEnt.position, vDt * 0.65);
                  if (nextElapsed >= VIDEO_PHASE_TIMINGS.inspectHoldSec) {
                    const syntheticTarget: InspectedTarget = {
                      kind: 'molecule',
                      id: targetEnt.id,
                      name: targetEnt.name,
                      compartment: targetEnt.compartment,
                      functionDesc: targetEnt.functionDesc,
                      stateLabel: { en: targetEnt.state, es: targetEnt.state },
                      actionHint: { en: '', es: '' },
                      distance: 5.5,
                      accentColor: '#5cd6c8',
                      entityRef: targetEnt,
                    };
                    videoInteractFnRef.current?.(syntheticTarget);
                    if (videoModeRef.current.active && videoModeRef.current.phase !== 'mission_victory') {
                      const nextVm: VideoModeState = {
                        ...videoModeRef.current,
                        phase: 'admiring_result',
                        phaseElapsed: 0,
                      };
                      videoPhaseElapsedRef.current = 0;
                      videoModeRef.current = nextVm;
                      setVideoMode(nextVm);
                    }
                  } else {
                    videoPhaseElapsedRef.current = nextElapsed;
                  }
                } else if (vm.phase === 'admiring_result') {
                  const lookPt = videoStageTargetRef.current ?? targetEnt.position;
                  stepAutopilot(lookPt, vDt * 0.45);
                  if (nextElapsed >= VIDEO_PHASE_TIMINGS.admireResultSec) {
                    const nextVm: VideoModeState = {
                      ...vm,
                      phase: 'gliding_to_station',
                      phaseElapsed: 0,
                    };
                    videoPhaseElapsedRef.current = 0;
                    videoModeRef.current = nextVm;
                    setVideoMode(nextVm);
                  } else {
                    videoPhaseElapsedRef.current = nextElapsed;
                  }
                }
              }
            }

            cellularSyncAccumRef.current += dt;
            if (cellularSyncAccumRef.current >= 0.45) {
              cellularSyncAccumRef.current = 0;
              setCellular(nextCell);
              setActivePowerUps({ ...activePowerUpsRef.current });
            }
          },
        },
        saveRef.current.inspectedStructures ?? []
      );

      renderer.setWaypointOrganelle(
        settingsRef.current.gameMode === 'energy_aware' ? 'mitochondria' : 'nucleus'
      );
      renderer.setSelectedTool(toolRef.current);
      renderer.setZoomLevel(zoomLevelRef.current);
      renderer.setScreenState(screenStateRef.current);
      if (worldModeRef.current === 'mission') {
        const bp = getMissionBlueprint(missionRuntimeRef.current.missionId);
        const stageIdx = missionRuntimeRef.current.currentStageIndex;
        const stageDef = bp.stages[Math.min(stageIdx, bp.stages.length - 1)];
        renderer.loadMolecularLabyrinth(bp, missionRuntimeRef.current.entities, stageIdx);
        renderer.setWorldMode(
          'mission',
          stageDef?.checkpointPosition,
          stageDef?.checkpointYaw
        );
      }
      rendererRef.current = renderer;
      setWebglUnavailable(false);
    } catch (err) {
      console.warn('WebGL2 3D renderer unavailable; activating graceful fallback view.', err);
      rendererRef.current = null;
      setWebglUnavailable(true);
    }

    return () => {
      window.clearTimeout(victoryFallbackTimerRef.current);
      renderer?.dispose();
      rendererRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rendererRetryCount]);

  // Device orientation listener for mobile gyroscope / assisted mode
  useEffect(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setSensorPermission('unsupported');
      return;
    }

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha === null || e.beta === null || e.gamma === null) return;
      setSensorAvailable(true);
      if (sensorPermission === 'idle') setSensorPermission('granted');

      const screenAngle =
        typeof window.screen?.orientation?.angle === 'number'
          ? window.screen.orientation.angle
          : 0;
      const sample: RawOrientationSample = {
        alpha: e.alpha,
        beta: e.beta,
        gamma: e.gamma,
        screenAngle,
      };
      latestOrientationRef.current = sample;

      if (!calibrationRef.current.calibrated) {
        const autoCal = createNeutralCalibration(sample);
        calibrationRef.current = autoCal;
        setCalibration(autoCal);
      }

      const nextLook = computeCalibratedSensorLook(
        sample,
        calibrationRef.current,
        sensorLookRef.current,
        settingsRef.current.sensorSensitivity,
        settingsRef.current.sensorSmoothing
      );
      sensorLookRef.current = nextLook;
      setLiveSensorLook(nextLook);
      rendererRef.current?.applySensorLook(
        nextLook.yawRad,
        nextLook.pitchRad,
        settingsRef.current.sensorMode
      );
    };

    window.addEventListener('deviceorientation', onOrientation);
    return () => window.removeEventListener('deviceorientation', onOrientation);
  }, [sensorPermission]);

  const handleRequestSensorPermission = useCallback(async () => {
    try {
      const DevOrient = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (DevOrient && typeof DevOrient.requestPermission === 'function') {
        const res = await DevOrient.requestPermission();
        if (res === 'granted') {
          setSensorPermission('granted');
          setSensorAvailable(true);
        } else {
          setSensorPermission('denied');
          handleUpdateSettings({ sensorMode: 'touch_only' });
        }
      } else if ('DeviceOrientationEvent' in window) {
        setSensorPermission(sensorAvailable ? 'granted' : 'unsupported');
      } else {
        setSensorPermission('unsupported');
        handleUpdateSettings({ sensorMode: 'touch_only' });
      }
    } catch {
      setSensorPermission('denied');
      handleUpdateSettings({ sensorMode: 'touch_only' });
    }
  }, [handleUpdateSettings, sensorAvailable]);

  const handleCalibrateNeutral = useCallback(() => {
    if (latestOrientationRef.current) {
      const cal = createNeutralCalibration(latestOrientationRef.current);
      calibrationRef.current = cal;
      setCalibration(cal);
      sensorLookRef.current = { yawRad: 0, pitchRad: 0 };
      setLiveSensorLook({ yawRad: 0, pitchRad: 0 });
    } else {
      const fallbackCal: SensorCalibration = {
        neutralYawRad: 0,
        neutralPitchRad: 0,
        calibrated: true,
      };
      calibrationRef.current = fallbackCal;
      setCalibration(fallbackCal);
      sensorLookRef.current = { yawRad: 0, pitchRad: 0 };
      setLiveSensorLook({ yawRad: 0, pitchRad: 0 });
    }
    rendererRef.current?.recenterView();
  }, []);

  const handleCompletePrologue = useCallback(() => {
    const wasFirstIntro = !prologueIsRevisit && screenStateRef.current === 'playing';
    setActiveOverlay('none');
    if (!saveRef.current.hasSeenPrologue) {
      setSaveData((prev) => {
        const updated: SaveData = { ...prev, hasSeenPrologue: true };
        saveProgressData(updated);
        return updated;
      });
    }
    if (wasFirstIntro) {
      bioAudio.playMagnifyWarp(true);
      rendererRef.current?.setScreenState('playing');
    }
  }, [prologueIsRevisit]);

  const handleOpenStory = useCallback(() => {
    setPrologueIsRevisit(true);
    setActiveOverlay('prologue');
  }, []);

  // Start / Resume Game from Title Screen (t = 0ms state transition)
  const handleStartGame = useCallback(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    document.body.dataset.state = 'playing';
    if (!saveRef.current.hasSeenPrologue) {
      setPrologueIsRevisit(false);
      setActiveOverlay('prologue');
      setScreenState('playing');
      rendererRef.current?.setScreenState('paused');
    } else {
      setActiveOverlay('none');
      setScreenState('playing');
      rendererRef.current?.setScreenState('playing');
    }
  }, []);

  // Reset all saved progress and begin a fresh cell cycle from the Lobby (replays narrative intro)
  const handleStartOver = useCallback(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    window.clearTimeout(victoryFallbackTimerRef.current);
    victoryCompleteFnRef.current = null;
    const freshSave = resetSaveData(true);
    saveRef.current = freshSave;
    setSaveData(freshSave);
    setPrologueIsRevisit(false);
    setActiveOverlay('prologue');
    setScannedTarget(null);
    setFeedback(null);
    setTransitionBanner(null);
    setEnergyAwareCharged(false);
    setPendingEnergyMissionId(null);
    problemsStateRef.current = null;
    setProblemsState(null);
    setProblemCinematicFrame(null);
    rendererRef.current?.clearProblemCinematic();
    rendererRef.current?.syncProblemsState(null);
    const defaultWp: OrganelleId =
      settingsRef.current.gameMode === 'energy_aware' ? 'mitochondria' : 'nucleus';
    setWaypointOrganelleId(defaultWp);

    const bp = getMissionBlueprint('from-gene-to-signal');
    const freshLobbyCell = createInitialCellularState(false);
    missionRuntimeRef.current = createMissionRuntime(
      bp.id,
      bp.createEntities(),
      bp.stages.length,
      bp.createInitialCellular(false),
      0
    );
    setActiveMissionId(bp.id);
    setMissionStageIndex(0);
    setMissionEntities(missionRuntimeRef.current.entities);
    setCellular(freshLobbyCell);
    cellularRef.current = freshLobbyCell;

    rendererRef.current?.clearCellDivisionVisuals();
    rendererRef.current?.setCompletedMissions([]);
    rendererRef.current?.setInspectedStructures([]);
    rendererRef.current?.setWaypointOrganelle(defaultWp);
    rendererRef.current?.setWorldMode('lobby', { ...LOBBY_SPAWN_POS }, 0);
    setWorldMode('lobby');
    document.body.dataset.state = 'playing';
    setScreenState('playing');
    rendererRef.current?.setScreenState('paused');
  }, []);

  // Launch the Grand Finale 3D Cell Division (Mitosis & Cytokinesis) animation
  const handleStartCellDivision = useCallback(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    problemsStateRef.current = null;
    setProblemsState(null);
    rendererRef.current?.syncProblemsState(null);
    setActiveOverlay('none');
    setScannedTarget(null);
    setFeedback(null);
    setTransitionBanner(null);
    setCellDivisionState({
      phase: 'prophase',
      progress: 0,
      showCompletionCard: !rendererRef.current,
    });
    document.body.dataset.state = 'cell_division';
    setScreenState('cell_division');
    bioAudio.playMissionComplete();
    if (rendererRef.current) {
      rendererRef.current.startCellDivisionAnimation((snap) => {
        setCellDivisionState(snap);
        if (snap.showCompletionCard) {
          markCellDivisionCompleted();
        }
      });
    } else {
      markCellDivisionCompleted();
    }
  }, [markCellDivisionCompleted]);

  const handleOpenProblemsHub = useCallback(() => {
    rendererRef.current?.clearCellDivisionVisuals();
    rendererRef.current?.clearProblemCinematic();
    problemsStateRef.current = null;
    setProblemsState(null);
    setProblemCinematicFrame(null);
    rendererRef.current?.syncProblemsState(null);
    setWorldMode('lobby');
    rendererRef.current?.setWorldMode('lobby', { ...LOBBY_SPAWN_POS }, 0);
    setScreenState('playing');
    setActiveOverlay('problems');
  }, []);

  const handleStartProblemScenario = useCallback((scenarioId: ProblemScenarioId) => {
    const meta = PROBLEM_SCENARIOS[scenarioId];
    const nextState = createProblemsState(scenarioId);
    problemsStateRef.current = nextState;
    setProblemsState(nextState);
    setProblemCinematicFrame(null);
    setActiveOverlay('none');
    setScannedTarget(null);
    setFeedback(null);
    setHudDrawerOpen(false);
    setWorldMode('lobby');
    setScreenState('playing');
    rendererRef.current?.clearCellDivisionVisuals();
    rendererRef.current?.clearProblemCinematic();
    rendererRef.current?.setWorldMode('lobby', { ...meta.spawnPos }, meta.spawnYaw);
    rendererRef.current?.syncProblemsState(nextState);
    rendererRef.current?.setScreenState('playing');
    bioAudio.playScan();
  }, []);

  const handleExitProblemScenario = useCallback(() => {
    rendererRef.current?.clearProblemCinematic();
    problemsStateRef.current = null;
    setProblemsState(null);
    setProblemCinematicFrame(null);
    rendererRef.current?.syncProblemsState(null);
    setActiveOverlay('none');
    if (!detectTouchViewport()) {
      setHudDrawerOpen(true);
    }
    rendererRef.current?.setWorldMode('lobby', { ...LOBBY_SPAWN_POS }, 0);
  }, []);

  const handleSkipProblemCinematic = useCallback(() => {
    if (rendererRef.current) {
      rendererRef.current.skipProblemCinematic();
    } else if (problemsStateRef.current && problemsStateRef.current.status !== 'active') {
      const outcome: ProblemCinematicOutcome =
        problemsStateRef.current.status === 'victory' ? 'victory' : 'defeat';
      setProblemCinematicFrame(
        computeProblemCinematicFrame(
          problemsStateRef.current.scenarioId,
          outcome,
          PROBLEM_CINEMATIC_DURATION_SEC,
          settingsRef.current.reducedMotion
        )
      );
    }
  }, []);

  const handleReplayProblemCinematic = useCallback(() => {
    const cur = problemsStateRef.current;
    if (!cur || cur.status === 'active') return;
    const outcome: ProblemCinematicOutcome = cur.status === 'victory' ? 'victory' : 'defeat';
    if (rendererRef.current) {
      rendererRef.current.startProblemCinematic(cur.scenarioId, outcome, (frame) =>
        setProblemCinematicFrame(frame)
      );
    }
  }, []);

  const handleTriggerProblemShield = useCallback(() => {
    if (!problemsStateRef.current || problemsStateRef.current.status !== 'active') return;
    const nextState = triggerProblemShield(problemsStateRef.current);
    if (nextState !== problemsStateRef.current) {
      problemsStateRef.current = nextState;
      setProblemsState(nextState);
      rendererRef.current?.syncProblemsState(nextState);
      bioAudio.playScan();
    }
  }, []);

  const handleNavigateToMitochondria = useCallback(() => {
    setWaypointOrganelleId('mitochondria');
    rendererRef.current?.setWaypointOrganelle('mitochondria');
    rendererRef.current?.navigateNearOrganelle('mitochondria');
    setActiveOverlay('none');
    bioAudio.playScan();
  }, []);

  // Replay the 3-Act 3D Mission Victory Celebration from the Mission Summary modal
  const handleReplayVictoryAnimation = useCallback(() => {
    const missionId = completionSnapshot.missionId;
    const rewardBundle = getMissionReward(missionId);
    if (!rewardBundle) return;

    let replayFinished = false;
    let fallbackInterval: number | null = null;
    const finishReplay = () => {
      if (replayFinished) return;
      replayFinished = true;
      window.clearTimeout(victoryFallbackTimerRef.current);
      if (fallbackInterval !== null) {
        window.clearInterval(fallbackInterval);
        fallbackInterval = null;
      }
      victoryCompleteFnRef.current = null;
      setScreenState('gameover');
      setActiveOverlay('none');
    };

    window.clearTimeout(victoryFallbackTimerRef.current);
    victoryCompleteFnRef.current = finishReplay;
    setActiveOverlay('none');
    setFeedback(null);
    setScannedTarget(null);
    setVictoryCelebrationState({
      phase: 'recap',
      progress: 0,
      activeRecapStageIndex: 0,
    });
    setScreenState('victory_celebration');
    bioAudio.playMissionComplete();

    if (!rendererRef.current) {
      const stagesLen = Math.max(1, getMissionBlueprint(missionId).stages.length);
      const startMs = performance.now();
      const totalMs = 6000;
      fallbackInterval = window.setInterval(() => {
        const p = Math.min(1, (performance.now() - startMs) / totalMs);
        const phase = p < 0.44 ? 'recap' : p < 0.76 ? 'cascade' : 'orbit';
        const activeRecapStageIndex = Math.min(
          stagesLen - 1,
          Math.floor((Math.min(p, 0.44) / 0.44) * stagesLen)
        );
        setVictoryCelebrationState({ phase, progress: p, activeRecapStageIndex });
        if (p >= 1) finishReplay();
      }, 100);
      victoryFallbackTimerRef.current = window.setTimeout(finishReplay, totalMs + 300);
      return;
    }

    victoryFallbackTimerRef.current = window.setTimeout(finishReplay, 36000);
    try {
      rendererRef.current.startVictoryCelebration(
        rewardBundle.relic,
        (snap) => {
          setVictoryCelebrationState(snap);
        },
        finishReplay
      );
    } catch (err) {
      console.warn('Victory celebration replay fallback:', err);
      finishReplay();
    }
  }, [completionSnapshot.missionId]);

  // Enter any playable Molecular Labyrinth mission with magnification transition
  const handleStartMission = useCallback(
    (missionId: string, fromCheckpoint: boolean) => {
      if (!isPlayableMissionId(missionId)) return;

      const isSpecialRun =
        missionId === TUTORIAL_MISSION_ID || missionId === OXIDATION_RUN_MISSION_ID;
      let effectiveMissionId = missionId;
      let effectiveFromCheckpoint = fromCheckpoint;

      if (!isSpecialRun && !videoModeRef.current.active && settingsRef.current.gameMode === 'energy_aware') {
        if (!energyAwareChargedRef.current) {
          // Queue the requested mission and enter the playable 3D Mitochondrial Oxidation Run!
          setPendingEnergyMissionId(missionId);
          setWaypointOrganelleId('mitochondria');
          rendererRef.current?.setWaypointOrganelle('mitochondria');
          effectiveMissionId = OXIDATION_RUN_MISSION_ID;
          effectiveFromCheckpoint = false;
        } else {
          // Consume the mitochondrial energy charge for this mission so the next mission requires recharging
          energyAwareChargedRef.current = false;
          setEnergyAwareCharged(false);
          setPendingEnergyMissionId(null);
        }
      }

      const blueprint = getMissionBlueprint(effectiveMissionId);
      const savedCp =
        saveRef.current.missionCheckpoints?.[effectiveMissionId] ??
        (effectiveMissionId === 'from-gene-to-signal'
          ? saveRef.current.geneToSignalCheckpoint
          : 0);
      const startIdx = effectiveFromCheckpoint
        ? Math.min(savedCp, blueprint.stages.length - 1)
        : 0;
      const stageDef = blueprint.stages[startIdx];

      setActiveOverlay('none');
      setScannedTarget(null);
      setFeedback(null);
      setActiveMissionId(effectiveMissionId);
      bioAudio.playMagnifyWarp(true);
      setTransitionBanner(
        `${t(blueprint.title, settingsRef.current.language)} · ${t(UI_STRINGS.magnifyEnter, settingsRef.current.language)}`
      );

      const emptyPwr = createEmptyPowerUps();
      activePowerUpsRef.current = emptyPwr;
      setActivePowerUps(emptyPwr);
      rendererRef.current?.setPowerUpMultipliers(getPlayerPowerUpMultipliers(emptyPwr));

      const freshCellular = blueprint.createInitialCellular(false);
      const runtime = createMissionRuntime(
        effectiveMissionId,
        blueprint.createEntities(),
        blueprint.stages.length,
        freshCellular,
        startIdx
      );
      missionRuntimeRef.current = runtime;
      setCellular(freshCellular);
      setMissionStageIndex(startIdx);
      setMissionEntities(runtime.entities);
      setSelectedTool(
        runtime.entities.find((e) => e.id === stageDef.targetEntityId)?.requiredTool ?? 'catalyst'
      );

      window.setTimeout(() => {
        rendererRef.current?.loadMolecularLabyrinth(blueprint, runtime.entities, startIdx);
        rendererRef.current?.setWorldMode(
          'mission',
          stageDef.checkpointPosition,
          stageDef.checkpointYaw
        );
        setWorldMode('mission');
        setScreenState('playing');
        window.setTimeout(() => {
          setTransitionBanner(null);
          if (!effectiveFromCheckpoint && !videoModeRef.current.active) {
            setWelcomeIsRevisit(false);
            setActiveOverlay('welcome');
          }
        }, settingsRef.current.reducedMotion ? 80 : 320);
      }, settingsRef.current.reducedMotion ? 60 : 420);
    },
    []
  );

  // Sync latest callbacks into stable refs for autonomous Video Mode
  videoInteractFnRef.current = handleInteractTarget;
  videoStartMissionFnRef.current = handleStartMission;
  videoStartDivisionFnRef.current = handleStartCellDivision;

  // Launch Autonomous Video Mode (advances mission-by-mission through all 13 campaign missions + Cell Division)
  const handleStartVideoMode = useCallback(
    (startIndex = 0) => {
      (document.activeElement as HTMLElement | null)?.blur?.();
      bioAudio.unlockFromGesture();
      window.clearTimeout(victoryFallbackTimerRef.current);
      victoryCompleteFnRef.current = null;
      rendererRef.current?.clearCellDivisionVisuals();
      rendererRef.current?.clearProblemCinematic();
      problemsStateRef.current = null;
      setProblemsState(null);
      setProblemCinematicFrame(null);
      rendererRef.current?.syncProblemsState(null);

      const safeIdx = Math.max(0, Math.min(VIDEO_MODE_PLAYLIST.length - 1, startIndex));
      const nextVm = createInitialVideoModeState(true, safeIdx);
      videoPhaseElapsedRef.current = 0;
      videoModeRef.current = nextVm;
      setVideoMode(nextVm);
      setActiveOverlay('none');
      rendererRef.current?.setVideoAutopilotActive(true);
      handleStartMission(getVideoMissionId(safeIdx), false);
    },
    [handleStartMission]
  );

  const handleExitVideoMode = useCallback(() => {
    const offState = createInitialVideoModeState(false, videoModeRef.current.missionIndex);
    videoPhaseElapsedRef.current = 0;
    videoModeRef.current = offState;
    setVideoMode(offState);
    rendererRef.current?.setVideoAutopilotActive(false);
  }, []);

  const handleToggleVideoPause = useCallback(() => {
    setVideoMode((prev) => {
      const next = { ...prev, paused: !prev.paused };
      videoModeRef.current = next;
      return next;
    });
  }, []);

  const handleToggleVideoSpeed = useCallback(() => {
    setVideoMode((prev) => {
      const next: VideoModeState = {
        ...prev,
        speedMultiplier: prev.speedMultiplier === 1 ? 1.5 : 1,
      };
      videoModeRef.current = next;
      return next;
    });
  }, []);

  const handleVideoJumpMission = useCallback(
    (direction: 'prev' | 'next') => {
      window.clearTimeout(victoryFallbackTimerRef.current);
      victoryCompleteFnRef.current = null;
      rendererRef.current?.clearCellDivisionVisuals();
      if (direction === 'prev') {
        const prevIdx = getPrevVideoMissionIndex(videoModeRef.current.missionIndex);
        const nextVm: VideoModeState = {
          ...videoModeRef.current,
          active: true,
          paused: false,
          missionIndex: prevIdx,
          phase: 'intro_card',
          phaseElapsed: 0,
        };
        videoPhaseElapsedRef.current = 0;
        videoModeRef.current = nextVm;
        setVideoMode(nextVm);
        rendererRef.current?.setVideoAutopilotActive(true);
        handleStartMission(getVideoMissionId(prevIdx), false);
      } else {
        const nextTarget = getNextVideoMissionTarget(videoModeRef.current.missionIndex);
        if (nextTarget === 'cell_division') {
          const nextVm: VideoModeState = {
            ...videoModeRef.current,
            active: true,
            paused: false,
            phase: 'cell_division_finale',
            phaseElapsed: 0,
          };
          videoPhaseElapsedRef.current = 0;
          videoModeRef.current = nextVm;
          setVideoMode(nextVm);
          rendererRef.current?.setVideoAutopilotActive(false);
          handleStartCellDivision();
        } else {
          const nextVm: VideoModeState = {
            ...videoModeRef.current,
            active: true,
            paused: false,
            missionIndex: nextTarget,
            phase: 'intro_card',
            phaseElapsed: 0,
          };
          videoPhaseElapsedRef.current = 0;
          videoModeRef.current = nextVm;
          setVideoMode(nextVm);
          rendererRef.current?.setVideoAutopilotActive(true);
          handleStartMission(getVideoMissionId(nextTarget), false);
        }
      }
    },
    [handleStartCellDivision, handleStartMission]
  );

  // Return to Living Cell Lobby
  const handleReturnToLobby = useCallback(() => {
    problemsStateRef.current = null;
    setProblemsState(null);
    rendererRef.current?.syncProblemsState(null);
    setActiveOverlay('none');
    setScannedTarget(null);
    setFeedback(null);
    bioAudio.playMagnifyWarp(false);
    setTransitionBanner(t(UI_STRINGS.magnifyExit, settingsRef.current.language));

    const emptyPwr = createEmptyPowerUps();
    activePowerUpsRef.current = emptyPwr;
    setActivePowerUps(emptyPwr);
    rendererRef.current?.setPowerUpMultipliers(getPlayerPowerUpMultipliers(emptyPwr));

    const anyCompleted = saveRef.current.completedMissions.length > 0;
    const lobbyCell = createInitialCellularState(anyCompleted);
    setCellular(lobbyCell);

    const nextWp: OrganelleId =
      settingsRef.current.gameMode === 'energy_aware' && !energyAwareChargedRef.current
        ? 'mitochondria'
        : waypointOrganelleId ?? 'nucleus';
    setWaypointOrganelleId(nextWp);

    window.setTimeout(() => {
      rendererRef.current?.setCompletedMissions(saveRef.current.completedMissions);
      rendererRef.current?.setWaypointOrganelle(nextWp);
      rendererRef.current?.setWorldMode('lobby', { ...LOBBY_SPAWN_POS }, 0);
      setWorldMode('lobby');
      setScreenState('playing');
      window.setTimeout(() => {
        setTransitionBanner(null);
      }, settingsRef.current.reducedMotion ? 80 : 280);
    }, settingsRef.current.reducedMotion ? 60 : 360);
  }, [waypointOrganelleId]);

  const handleJumpToCheckpoint = useCallback(() => {
    const bp = getMissionBlueprint(missionRuntimeRef.current.missionId);
    const stageDef = bp.stages[missionRuntimeRef.current.currentStageIndex];
    if (stageDef) {
      rendererRef.current?.teleportToLabyrinthPosition(
        stageDef.checkpointPosition,
        stageDef.checkpointYaw
      );
    }
  }, []);

  // Global keyboard shortcuts (Title Enter/Space, 1-6 tools, E interact, M map, J journal, A atlas, R recenter, Esc/P pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (screenStateRef.current === 'title' && overlayRef.current === 'none') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          handleStartGame();
        }
        return;
      }

      if (screenStateRef.current === 'cell_division') {
        if (!e.repeat && (e.code === 'Enter' || e.code === 'Space')) {
          e.preventDefault();
          rendererRef.current?.skipCellDivisionAnimation();
        }
        return;
      }

      if (screenStateRef.current === 'victory_celebration') {
        if (!e.repeat && (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape')) {
          e.preventDefault();
          if (rendererRef.current) {
            rendererRef.current.skipVictoryCelebration();
          } else {
            victoryCompleteFnRef.current?.();
          }
        }
        return;
      }

      // RPG Welcome & Narrative Prologue dialogues manage their own Enter/Space/Arrow/Escape stepping
      if (
        (overlayRef.current === 'welcome' || overlayRef.current === 'prologue') &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        return;
      }

      if (e.code === 'Escape') {
        e.preventDefault();
        if (overlayRef.current === 'prologue') {
          handleCompletePrologue();
        } else if (overlayRef.current !== 'none') {
          setActiveOverlay('none');
        } else if (scannedTarget) {
          setScannedTarget(null);
        } else if (screenStateRef.current === 'playing') {
          setScreenState('paused');
        } else if (screenStateRef.current === 'paused') {
          setScreenState('playing');
        }
        return;
      }

      if (screenStateRef.current !== 'playing') return;

      if (e.code === 'KeyP') {
        e.preventDefault();
        setActiveOverlay('none');
        setScreenState('paused');
        return;
      }
      if (e.code === 'KeyM') {
        e.preventDefault();
        setActiveOverlay((prev) => (prev === 'map' ? 'none' : 'map'));
        return;
      }
      if (e.code === 'KeyJ') {
        e.preventDefault();
        setActiveOverlay((prev) => (prev === 'journal' ? 'none' : 'journal'));
        return;
      }
      if (e.code === 'KeyB') {
        e.preventDefault();
        setActiveOverlay((prev) => (prev === 'atlas' ? 'none' : 'atlas'));
        return;
      }
      if (e.code === 'KeyI') {
        e.preventDefault();
        setTroveFocusMissionId(null);
        setActiveOverlay((prev) => (prev === 'trove' ? 'none' : 'trove'));
        return;
      }
      if (e.code === 'KeyR' && overlayRef.current === 'none') {
        e.preventDefault();
        rendererRef.current?.recenterView();
        return;
      }
      if (e.code === 'KeyE' && overlayRef.current === 'none') {
        e.preventDefault();
        rendererRef.current?.triggerInteract();
        return;
      }
      if (e.code === 'KeyF' && overlayRef.current === 'none' && problemsStateRef.current?.status === 'active') {
        e.preventDefault();
        handleTriggerProblemShield();
        return;
      }
      if (e.code === 'KeyV' && overlayRef.current === 'none') {
        e.preventDefault();
        handleToggleCameraMode();
        return;
      }
      if (e.code === 'KeyH' && overlayRef.current === 'none') {
        e.preventDefault();
        setHudDrawerOpen((open) => !open);
        return;
      }
      if ((e.code === 'BracketRight' || e.code === 'Equal') && overlayRef.current === 'none') {
        e.preventDefault();
        handleSetZoomLevel(stepZoomLevel(zoomLevelRef.current, 1));
        return;
      }
      if ((e.code === 'BracketLeft' || e.code === 'Minus') && overlayRef.current === 'none') {
        e.preventDefault();
        handleSetZoomLevel(stepZoomLevel(zoomLevelRef.current, -1));
        return;
      }
      if (e.code === 'KeyZ' && overlayRef.current === 'none') {
        e.preventDefault();
        const curIdx = BIOLOGICAL_ZOOM_ORDER.indexOf(zoomLevelRef.current);
        const nextLevel = BIOLOGICAL_ZOOM_ORDER[(curIdx + 1) % BIOLOGICAL_ZOOM_ORDER.length];
        handleSetZoomLevel(nextLevel);
        return;
      }

      // Molecular Tool selection 1-6
      if (overlayRef.current === 'none' && e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        const tool = MOLECULAR_TOOLS[idx];
        if (tool) setSelectedTool(tool.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleCompletePrologue,
    handleSetZoomLevel,
    handleStartGame,
    handleToggleCameraMode,
    handleTriggerProblemShield,
    scannedTarget,
  ]);

  const lang = settings.language;
  const activeBlueprint = getMissionBlueprint(activeMissionId);
  const anyMissionDone = saveData.completedMissions.length > 0;
  const allMissionsCompleted = hasCompletedAllMissions(saveData);
  const allCollected = hasCompletedAllMissionsAndArtifacts(saveData) || allMissionsCompleted;
  const problemsUnlocked = isProblemsModeUnlocked(saveData);
  const gameMode: GameMode = settings.gameMode ?? 'standard';
  const hasAnyCheckpoint =
    saveData.geneToSignalCheckpoint > 0 ||
    Object.values(saveData.missionCheckpoints ?? {}).some((cp) => cp > 0) ||
    (saveData.collectedRelicIds ?? []).length > 0;
  const showMobileControls =
    screenState === 'playing' &&
    activeOverlay === 'none' &&
    (isTouchViewport || forceShowTouch);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#07141d]">
      {/* Isolated WebGL Canvas Container (never unmounted by HUD re-renders) */}
      <div ref={canvasMountRef} className="fixed inset-0 z-0" />

      {/* Graceful fallback backdrop & recovery controls if the browser cannot allocate WebGL2 */}
      {webglUnavailable && (
        <div
          className="fixed inset-0 z-[5] pointer-events-none flex items-center justify-center p-4 bg-[radial-gradient(circle_at_50%_42%,rgba(28,108,128,0.34)_0%,rgba(10,31,46,0.85)_52%,#06121b_100%)]"
        >
          {screenState === 'playing' && activeOverlay === 'none' && (
            <div
              role="status"
              data-testid="webgl-fallback-card"
              className="pointer-events-auto w-full max-w-md rounded-xl bg-[#081a26]/95 border border-[#5cd6c8]/35 p-5 sm:p-6 shadow-2xl space-y-4 text-center"
            >
              <div className="space-y-1.5">
                <h2 className="font-display text-lg font-bold text-white">
                  {lang === 'en'
                    ? '3D Graphics Context Unavailable'
                    : 'Vista 3D no disponible'}
                </h2>
                <p className="text-xs sm:text-sm text-[#c4e3ea] leading-relaxed">
                  {lang === 'en'
                    ? 'Your browser could not start a WebGL2 3D view right now. You can retry starting 3D mode, enable hardware acceleration in your browser settings, or explore the Cell Map, Molecular Atlas, and Concept Trove below.'
                    : 'Tu navegador no pudo iniciar la vista 3D (WebGL2) en este momento. Puedes volver a intentarlo, activar la aceleración por hardware en tu navegador o explorar el mapa celular, el atlas molecular y tu colección.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setRendererRetryCount((n) => n + 1)}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] font-display font-bold text-xs sm:text-sm cursor-pointer"
                >
                  {lang === 'en' ? 'Retry 3D View' : 'Reintentar vista 3D'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveOverlay('map')}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#0f2938] hover:bg-[#173b4f] border border-[#5cd6c8]/25 text-xs sm:text-sm text-[#e4f6f8] cursor-pointer"
                >
                  {t(UI_STRINGS.map, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveOverlay('atlas')}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#0f2938] hover:bg-[#173b4f] border border-[#5cd6c8]/25 text-xs sm:text-sm text-[#e4f6f8] cursor-pointer"
                >
                  {t(UI_STRINGS.atlas, lang)}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TITLE SCREEN */}
      {screenState === 'title' && activeOverlay === 'none' && (
        <TitleScreen
          lang={lang}
          terminologyMode={settings.terminologyMode}
          visualAesthetic={settings.visualAesthetic ?? 'ink_paper'}
          gameMode={gameMode}
          problemsUnlocked={problemsUnlocked}
          hasProgress={hasAnyCheckpoint || anyMissionDone}
          completedCount={saveData.completedMissions.length}
          collectedRelicCount={(saveData.collectedRelicIds ?? []).length}
          allCollected={allCollected}
          onStart={handleStartGame}
          onStartVideoMode={() => handleStartVideoMode(0)}
          onStartTutorial={() => handleStartMission(TUTORIAL_MISSION_ID, false)}
          onStartOver={handleStartOver}
          onWatchCellDivision={handleStartCellDivision}
          onOpenProblemsMode={handleOpenProblemsHub}
          onOpenStory={handleOpenStory}
          onChangeTerminologyMode={(mode) => handleUpdateSettings({ terminologyMode: mode })}
          onChangeGameMode={(mode) => handleUpdateSettings({ gameMode: mode })}
          onOpenSettings={() => setActiveOverlay('settings')}
          onOpenCalibration={() => setActiveOverlay('calibration')}
          onToggleLanguage={() =>
            handleUpdateSettings({ language: lang === 'en' ? 'es' : 'en' })
          }
        />
      )}

      {/* ACTIVE GAMEPLAY HUD (hidden cleanly while Autonomous Video Mode presents the documentary view) */}
      {screenState === 'playing' && !videoMode.active && (
        <GameHUD
          worldMode={worldMode}
          settings={settings}
          cellular={cellular}
          selectedTool={selectedTool}
          reticleTarget={activeOverlay === 'none' ? hudSnap.reticleTarget : null}
          nearbyPortalOrganelle={activeOverlay === 'none' ? hudSnap.nearbyPortalOrganelle : null}
          organelleLabels={activeOverlay === 'none' ? hudSnap.organelleLabels : []}
          playerPos={hudSnap.playerPos}
          playerYaw={hudSnap.playerYaw}
          fps={hudSnap.fps}
          effectiveScale={hudSnap.effectiveScale}
          pointerLocked={hudSnap.pointerLocked}
          missionTitle={activeBlueprint.title}
          missionStages={activeBlueprint.stages}
          missionStageIndex={missionStageIndex}
          missionEntities={missionEntities}
          missionZones={activeBlueprint.zones}
          missionCompleted={anyMissionDone}
          waypointOrganelleId={waypointOrganelleId}
          feedback={feedback}
          transitionBanner={transitionBanner}
          onSelectTool={setSelectedTool}
          onOpenMap={() => setActiveOverlay('map')}
          onOpenJournal={() => setActiveOverlay('journal')}
          onOpenAtlas={() => setActiveOverlay('atlas')}
          onOpenTrove={() => {
            setTroveInitialTab('inventory');
            setTroveFocusMissionId(null);
            setActiveOverlay('trove');
          }}
          collectedRelicCount={(saveData.collectedRelicIds ?? []).length}
          completedMissionCount={saveData.completedMissions.length}
          allCollected={allCollected}
          onOpenStory={handleOpenStory}
          onTriggerCellDivision={handleStartCellDivision}
          onOpenSettings={() => setActiveOverlay('settings')}
          onOpenPause={() => setScreenState('paused')}
          onRecenter={() => rendererRef.current?.recenterView()}
          onOpenPortal={(id) => {
            setPortalOrganelleId(id);
            setActiveOverlay('portal');
          }}
          onTriggerInteract={() => rendererRef.current?.triggerInteract()}
          onTriggerInspect={() => rendererRef.current?.triggerInspect()}
          onJumpCheckpoint={handleJumpToCheckpoint}
          onOpenBriefing={() => {
            setWelcomeIsRevisit(true);
            setActiveOverlay('welcome');
          }}
          cameraMode={settings.cameraMode}
          showMobileControls={showMobileControls}
          hudDrawerOpen={hudDrawerOpen}
          onToggleHudDrawer={() => setHudDrawerOpen((open) => !open)}
          onToggleCameraMode={handleToggleCameraMode}
          zoomLevel={zoomLevel}
          onSetZoomLevel={handleSetZoomLevel}
          sideQuestMeta={worldMode === 'mission' ? getMissionSideQuestMeta(activeMissionId) : null}
          activePowerUps={activePowerUps}
          guideThreadAlert={hudSnap.guideThreadAlert}
          energyAwareCharged={energyAwareCharged}
          problemsUnlocked={problemsUnlocked}
          inProblemsMode={Boolean(problemsState)}
          onOpenProblemsHub={handleOpenProblemsHub}
          onNavigateToMitochondria={handleNavigateToMitochondria}
        />
      )}

      {/* AUTONOMOUS VIDEO MODE DOCUMENTARY OVERLAY */}
      <VideoModeOverlay
        state={videoMode}
        lang={lang}
        visualAesthetic={settings.visualAesthetic ?? 'ink_paper'}
        missionTitle={activeBlueprint.title}
        stageIndex={missionStageIndex}
        stageCount={activeBlueprint.stages.length}
        stageTitle={activeBlueprint.stages[Math.min(missionStageIndex, activeBlueprint.stages.length - 1)]?.title}
        stageNote={activeBlueprint.stages[Math.min(missionStageIndex, activeBlueprint.stages.length - 1)]?.biologyNote}
        onTogglePause={handleToggleVideoPause}
        onPrevMission={() => handleVideoJumpMission('prev')}
        onNextMission={() => handleVideoJumpMission('next')}
        onToggleSpeed={handleToggleVideoSpeed}
        onExit={handleExitVideoMode}
      />

      {/* OPTICAL MAGNIFICATION ZOOM TRANSITION OVERLAY */}
      {screenState === 'playing' && activeOverlay === 'none' && zoomTransition.key > 0 && (
        <ZoomTransitionOverlay
          zoomLevel={zoomLevel}
          direction={zoomTransition.direction}
          triggerKey={zoomTransition.key}
          lang={lang}
          reducedMotion={settings.reducedMotion}
        />
      )}

      {/* MISSION START 3D PROTEIN RPG WELCOME DIALOGUE */}
      <MissionWelcomeModal
        open={screenState === 'playing' && worldMode === 'mission' && activeOverlay === 'welcome'}
        lang={lang}
        missionTitle={activeBlueprint.title}
        stageCount={activeBlueprint.stages.length}
        briefing={getMissionWelcome(activeMissionId)}
        sideQuestMeta={getMissionSideQuestMeta(activeMissionId)}
        isRevisit={welcomeIsRevisit}
        webglUnavailable={webglUnavailable}
        onDialogueAdvance={() => rendererRef.current?.pulseWelcomeNpc()}
        onBegin={() => setActiveOverlay('none')}
        onReturnToLobby={handleReturnToLobby}
      />

      {/* OVERARCHING NARRATIVE PROLOGUE (Purpose of Life -> Molecular Scale -> Cell World -> Final Division) */}
      <NarrativePrologueModal
        open={activeOverlay === 'prologue'}
        lang={lang}
        terminologyMode={settings.terminologyMode}
        visualAesthetic={settings.visualAesthetic ?? 'ink_paper'}
        isRevisit={prologueIsRevisit}
        onComplete={handleCompletePrologue}
      />

      {/* IN-PLACE 3D MISSION VICTORY RECAP & SUPER MARIO 64–STYLE 360° ORBIT */}
      <VictoryCelebrationOverlay
        visible={screenState === 'victory_celebration'}
        lang={lang}
        visualAesthetic={settings.visualAesthetic ?? 'ink_paper'}
        missionTitle={getMissionBlueprint(completionSnapshot.missionId).title}
        stages={getMissionBlueprint(completionSnapshot.missionId).stages}
        reward={getMissionReward(completionSnapshot.missionId)}
        state={victoryCelebrationState}
        onSkipToSummary={() => {
          if (rendererRef.current) {
            rendererRef.current.skipVictoryCelebration();
          } else {
            victoryCompleteFnRef.current?.();
          }
        }}
      />

      {/* GRAND FINALE 3D CELL DIVISION (MITOSIS & CYTOKINESIS) */}
      <CellDivisionOverlay
        visible={screenState === 'cell_division'}
        lang={lang}
        terminologyMode={settings.terminologyMode}
        state={cellDivisionState}
        completedMissionCount={saveData.completedMissions.length}
        collectedRelicCount={(saveData.collectedRelicIds ?? []).length}
        unlockedConceptCount={(saveData.unlockedConceptIds ?? []).length}
        onSkip={() => rendererRef.current?.skipCellDivisionAnimation()}
        onReplay={handleStartCellDivision}
        onStartOver={handleStartOver}
        onKeepExploring={() => {
          rendererRef.current?.clearCellDivisionVisuals();
          handleReturnToLobby();
        }}
        onOpenProblemsMode={handleOpenProblemsHub}
      />

      {/* ENERGY-AWARE MODE: MITOCHONDRIAL OXIDATION MINI-GAME */}
      <OxidationMinigameModal
        open={activeOverlay === 'oxidation'}
        lang={lang}
        pendingMissionTitle={
          pendingEnergyMissionId && isPlayableMissionId(pendingEnergyMissionId)
            ? getMissionBlueprint(pendingEnergyMissionId).title
            : null
        }
        onComplete={() => {
          energyAwareChargedRef.current = true;
          setEnergyAwareCharged(true);
          setActiveOverlay('none');
          if (pendingEnergyMissionId && isPlayableMissionId(pendingEnergyMissionId)) {
            const targetMission = pendingEnergyMissionId;
            setPendingEnergyMissionId(null);
            handleStartMission(targetMission, false);
          }
        }}
        onClose={() => {
          setPendingEnergyMissionId(null);
          setActiveOverlay('none');
        }}
      />

      {/* PROBLEMS / CRISIS MODE: SCENARIO SELECTOR, LIVE 3D CRISIS HUD & ENDING CINEMATICS */}
      <ProblemsModeOverlay
        selectorOpen={activeOverlay === 'problems'}
        activeState={screenState === 'playing' && activeOverlay === 'none' ? problemsState : null}
        cinematicFrame={problemCinematicFrame}
        lang={lang}
        completedProblemIds={saveData.completedProblemIds ?? []}
        onStartScenario={handleStartProblemScenario}
        onCloseSelector={() => setActiveOverlay('none')}
        onFireAction={() => rendererRef.current?.triggerInteract()}
        onTriggerShield={handleTriggerProblemShield}
        onSkipCinematic={handleSkipProblemCinematic}
        onReplayCinematic={handleReplayProblemCinematic}
        onExitScenario={handleExitProblemScenario}
      />

      {/* MULTITOUCH MOBILE CONTROLS */}
      <MobileControls
        settings={settings}
        visible={showMobileControls}
        onMoveVector={(vx, vz) => rendererRef.current?.setTouchMove(vx, vz)}
        onSwimVertical={(vy) => rendererRef.current?.setTouchVertical(vy)}
        onLookDelta={(dx, dy) => rendererRef.current?.addTouchLook(dx, dy)}
        onInteract={() => rendererRef.current?.triggerInteract()}
        onInspect={() => rendererRef.current?.triggerInspect()}
      />

      {/* MOLECULAR SCANNER & STRUCTURE READER */}
      {screenState === 'playing' && activeOverlay === 'none' && (
        <ScannerPanel
          target={scannedTarget}
          lang={lang}
          visualAesthetic={settings.visualAesthetic ?? 'ink_paper'}
          onClose={() => setScannedTarget(null)}
        />
      )}

      {/* ROTATABLE 3D CELL MAP */}
      <CellMapModal
        open={activeOverlay === 'map'}
        lang={lang}
        worldMode={worldMode}
        playerPos={hudSnap.playerPos}
        waypointOrganelleId={waypointOrganelleId}
        completedMissions={saveData.completedMissions}
        onSetWaypoint={(id) => {
          setWaypointOrganelleId(id);
          rendererRef.current?.setWaypointOrganelle(id);
        }}
        onNavigateNear={(id) => rendererRef.current?.navigateNearOrganelle(id)}
        onOpenPortal={(id) => {
          setPortalOrganelleId(id);
          setActiveOverlay('portal');
        }}
        onClose={() => setActiveOverlay('none')}
      />

      {/* ORGANELLE PORTAL MISSION SELECTOR */}
      <OrganellePortalModal
        organelleId={activeOverlay === 'portal' ? portalOrganelleId : null}
        lang={lang}
        gameMode={gameMode}
        energyAwareCharged={energyAwareCharged}
        completedMissions={saveData.completedMissions}
        missionCheckpoints={saveData.missionCheckpoints ?? {}}
        onStartMission={handleStartMission}
        onStartOxidationMinigame={(pendingMissionId) => {
          setPendingEnergyMissionId(pendingMissionId ?? null);
          handleStartMission(OXIDATION_RUN_MISSION_ID, false);
        }}
        onNavigateToMitochondria={handleNavigateToMitochondria}
        onClose={() => setActiveOverlay('none')}
      />

      {/* MISSION JOURNAL */}
      <JournalModal
        open={activeOverlay === 'journal'}
        lang={lang}
        activeMissionId={activeMissionId}
        worldMode={worldMode}
        currentStageIndex={missionStageIndex}
        missionCheckpoints={saveData.missionCheckpoints ?? {}}
        completedMissions={saveData.completedMissions}
        onClose={() => setActiveOverlay('none')}
      />

      {/* MOLECULAR ATLAS */}
      <AtlasModal
        open={activeOverlay === 'atlas'}
        lang={lang}
        discoveredIds={saveData.discoveredAtlasIds}
        onClose={() => setActiveOverlay('none')}
      />

      {/* INVENTORY & CONCEPT TROVE */}
      <TroveModal
        open={activeOverlay === 'trove'}
        lang={lang}
        collectedRelicIds={saveData.collectedRelicIds ?? []}
        unlockedConceptIds={saveData.unlockedConceptIds ?? []}
        allCollected={allCollected}
        initialTab={troveInitialTab}
        focusMissionId={troveFocusMissionId}
        onTriggerCellDivision={handleStartCellDivision}
        onClose={() => setActiveOverlay('none')}
      />

      {/* SETTINGS MODAL */}
      <SettingsModal
        open={activeOverlay === 'settings'}
        settings={settings}
        problemsUnlocked={problemsUnlocked}
        forceShowTouch={forceShowTouch}
        onUpdate={handleUpdateSettings}
        onToggleForceTouch={setForceShowTouch}
        onOpenCalibration={() => setActiveOverlay('calibration')}
        onClose={() => setActiveOverlay('none')}
      />

      {/* SENSOR CALIBRATION MODAL */}
      <SensorCalibrationModal
        open={activeOverlay === 'calibration'}
        settings={settings}
        sensorAvailable={sensorAvailable}
        permissionState={sensorPermission}
        calibration={calibration}
        liveLook={liveSensorLook}
        onRequestPermission={handleRequestSensorPermission}
        onCalibrateNeutral={handleCalibrateNeutral}
        onUpdateSettings={handleUpdateSettings}
        onClose={() => setActiveOverlay('none')}
      />

      {/* PAUSE MODAL */}
      <PauseModal
        open={screenState === 'paused' && activeOverlay === 'none'}
        lang={lang}
        worldMode={worldMode}
        onResume={() => setScreenState('playing')}
        onOpenSettings={() => setActiveOverlay('settings')}
        onOpenCalibration={() => setActiveOverlay('calibration')}
        onRestartMission={() => handleStartMission(activeMissionId, false)}
        onStartTutorial={() => handleStartMission(TUTORIAL_MISSION_ID, false)}
        onStartVideoMode={() => {
          const curIdx = VIDEO_MODE_PLAYLIST.indexOf(activeMissionId);
          handleStartVideoMode(curIdx >= 0 ? curIdx : 0);
        }}
        onReturnToLobby={() => {
          handleExitVideoMode();
          handleReturnToLobby();
        }}
        onReturnToTitle={() => {
          handleExitVideoMode();
          setActiveOverlay('none');
          setWorldMode('lobby');
          rendererRef.current?.setWorldMode('lobby');
          setScreenState('title');
        }}
      />

      {/* MISSION COMPLETE MODAL */}
      <MissionCompleteModal
        open={screenState === 'gameover' && activeOverlay === 'none'}
        lang={lang}
        missionId={completionSnapshot.missionId}
        validAttempts={completionSnapshot.validAttempts}
        totalAttempts={completionSnapshot.totalAttempts}
        discoveredCount={completionSnapshot.discoveredCount}
        completedMissionCount={saveData.completedMissions.length}
        allCollected={allCollected}
        pendingMissionTitle={
          completionSnapshot.missionId === OXIDATION_RUN_MISSION_ID &&
          pendingEnergyMissionId &&
          isPlayableMissionId(pendingEnergyMissionId)
            ? getMissionBlueprint(pendingEnergyMissionId).title
            : null
        }
        onContinuePendingMission={
          completionSnapshot.missionId === OXIDATION_RUN_MISSION_ID &&
          pendingEnergyMissionId &&
          isPlayableMissionId(pendingEnergyMissionId)
            ? () => {
                const targetMission = pendingEnergyMissionId;
                setPendingEnergyMissionId(null);
                handleStartMission(targetMission, false);
              }
            : undefined
        }
        onReturnToLobby={handleReturnToLobby}
        onReplay={() => handleStartMission(completionSnapshot.missionId, false)}
        onReplayAnimation={handleReplayVictoryAnimation}
        onOpenTrove={(tab = 'inventory') => {
          setTroveInitialTab(tab);
          setTroveFocusMissionId(completionSnapshot.missionId);
          setActiveOverlay('trove');
        }}
        onTriggerCellDivision={handleStartCellDivision}
      />
    </div>
  );
}
