import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  CellularDynamicsState,
  GameScreenState,
  GameSettings,
  InspectedTarget,
  InteractionFeedback,
  MolecularToolId,
  OrganelleId,
  SaveData,
  WorldMode,
} from './types/game';
import { MOLECULAR_TOOLS, UI_STRINGS, t } from './i18n/translations';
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
  loadSaveData,
  loadSettings,
  saveProgressData,
  saveSettings,
} from './engine/storage';
import { bioAudio } from './engine/audio';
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
import { MissionCompleteModal, PauseModal } from './components/StatusModals';
import { getMissionReward } from './data/rewardsTrove';

type ActiveOverlay =
  | 'none'
  | 'map'
  | 'journal'
  | 'atlas'
  | 'trove'
  | 'settings'
  | 'calibration'
  | 'portal';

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
  const [troveInitialTab, setTroveInitialTab] = useState<TroveTab>('inventory');
  const [troveFocusMissionId, setTroveFocusMissionId] = useState<string | null>(null);

  const [cellular, setCellular] = useState<CellularDynamicsState>(() =>
    createInitialCellularState(initialSave.completedMissions.length > 0)
  );

  const [hudSnap, setHudSnap] = useState<RendererHudSnapshot>({
    fps: 60,
    effectiveScale: initialSettings.resolutionScale,
    playerPos: { x: 0, y: 3.1, z: 18.5 },
    playerYaw: 0,
    reticleTarget: null,
    nearbyPortalOrganelle: null,
    organelleLabels: [],
    pointerLocked: false,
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
  const nearbyPortalRef = useRef<OrganelleId | null>(null);
  const feedbackTimerRef = useRef<number>(0);
  const cellularSyncAccumRef = useRef<number>(0);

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
  calibrationRef.current = calibration;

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
      saveSettings(next);
      bioAudio.configure(next.masterVolume, next.muted);
      rendererRef.current?.updateSettings(next);
      document.documentElement.style.setProperty('--ui-scale', String(next.uiScale));
      return next;
    });
  }, []);

  // Sync UI scale, audio, and body state dataset
  useEffect(() => {
    document.body.dataset.state = screenState;
    const rendererState: GameScreenState =
      screenState === 'victory_celebration'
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
    bioAudio.configure(settings.masterVolume, settings.muted);
  }, [settings.uiScale, settings.masterVolume, settings.muted]);

  useEffect(() => {
    rendererRef.current?.setSelectedTool(selectedTool);
  }, [selectedTool]);

  const handleToggleCameraMode = useCallback(() => {
    const nextMode = settingsRef.current.cameraMode === 'aerial' ? 'first_person' : 'aerial';
    handleUpdateSettings({ cameraMode: nextMode });
    rendererRef.current?.setCameraMode(nextMode);
  }, [handleUpdateSettings]);

  // Watch viewport size for responsive touch controls
  useEffect(() => {
    const onResize = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
      setIsTouchViewport(window.innerWidth < 768 || (coarse && window.innerWidth < 1024));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Handle inspect (Right-Click / Scanner)
  const handleInspectTarget = useCallback(
    (target: InspectedTarget | null) => {
      if (!target) return;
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
    [unlockAtlasMolecules]
  );

  // Handle interact (E / Left-Click / Mobile Hand)
  const handleInteractTarget = useCallback(
    (target: InspectedTarget | null) => {
      if (worldModeRef.current === 'lobby') {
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
            es: 'Apunta el retículo central a un complejo molecular y pulsa [E] o Clic para interactuar.',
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
      const result = evaluateMolecularInteraction(runtime, target.id, activeTool);
      missionRuntimeRef.current = result.nextState;
      setCellular(result.nextState.cellular);
      setMissionStageIndex(result.nextState.currentStageIndex);
      setMissionEntities(result.nextState.entities);
      showTransientFeedback(result.feedback);

      if (target.entityRef) {
        unlockAtlasMolecules([target.entityRef.atlasId]);
        rendererRef.current?.spawnInteractionBurst(
          target.entityRef.position,
          result.feedback.ok,
          activeTool,
          target.entityRef.id
        );
      }

      if (result.feedback.ok) {
        bioAudio.playSuccess(result.nextState.currentStageIndex);
        rendererRef.current?.syncMissionEntities(
          result.nextState.entities,
          result.nextState.currentStageIndex
        );

        // Persist per-mission checkpoint, mastery stats, Inventory Relic, and Concept Trove entry
        const curMissionId = result.nextState.missionId;
        const rewardBundle = result.feedback.missionCompleted
          ? getMissionReward(curMissionId)
          : null;
        setSaveData((prev) => {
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

        // Mission victory! Launch in-place 3D Pathway Recap & Super Mario 64–style 360° Hero Orbit
        if (result.feedback.missionCompleted && rewardBundle) {
          bioAudio.playMissionComplete();
          const nextCompletedList = Array.from(
            new Set([...saveRef.current.completedMissions, curMissionId])
          );
          setCompletionSnapshot({
            missionId: curMissionId,
            validAttempts: result.nextState.validAttempts,
            totalAttempts: result.nextState.totalAttempts,
            discoveredCount: saveRef.current.discoveredAtlasIds.length,
          });
          rendererRef.current?.setCompletedMissions(nextCompletedList);
          setFeedback(null);
          setScannedTarget(null);
          setActiveOverlay('none');
          setVictoryCelebrationState({
            phase: 'recap',
            progress: 0,
            activeRecapStageIndex: 0,
          });
          setScreenState('victory_celebration');
          rendererRef.current?.startVictoryCelebration(
            rewardBundle.relic,
            (snap) => {
              setVictoryCelebrationState(snap);
            },
            () => {
              setScreenState('gameover');
              setActiveOverlay('none');
            }
          );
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
    [handleInspectTarget, showTransientFeedback, unlockAtlasMolecules]
  );

  // Mount Three.js CellWorldRenderer ONCE
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const renderer = new CellWorldRenderer(
      mount,
      settingsRef.current,
      saveRef.current.completedMissions,
      {
        onHudUpdate: (snap) => {
          nearbyPortalRef.current = snap.nearbyPortalOrganelle;
          setHudSnap(snap);
        },
        onInteractRequest: (target) => {
          handleInteractTarget(target);
        },
        onInspectRequest: (target) => {
          handleInspectTarget(target);
        },
        onCellularTick: (dt) => {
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
          cellularSyncAccumRef.current += dt;
          if (cellularSyncAccumRef.current >= 0.45) {
            cellularSyncAccumRef.current = 0;
            setCellular(nextCell);
          }
        },
      }
    );

    renderer.setWaypointOrganelle('nucleus');
    renderer.setSelectedTool(toolRef.current);
    renderer.setScreenState(autostart ? 'playing' : 'title');
    rendererRef.current = renderer;

    return () => {
      renderer.dispose();
      rendererRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  // Start Game from Title Screen (t = 0ms state transition)
  const handleStartGame = useCallback(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    document.body.dataset.state = 'playing';
    setActiveOverlay('none');
    setScreenState('playing');
    rendererRef.current?.setScreenState('playing');
  }, []);

  // Enter any playable Molecular Labyrinth mission with magnification transition
  const handleStartMission = useCallback(
    (missionId: string, fromCheckpoint: boolean) => {
      if (!isPlayableMissionId(missionId)) return;
      const blueprint = getMissionBlueprint(missionId);
      const savedCp =
        saveRef.current.missionCheckpoints?.[missionId] ??
        (missionId === 'from-gene-to-signal' ? saveRef.current.geneToSignalCheckpoint : 0);
      const startIdx = fromCheckpoint
        ? Math.min(savedCp, blueprint.stages.length - 1)
        : 0;
      const stageDef = blueprint.stages[startIdx];

      setActiveOverlay('none');
      setScannedTarget(null);
      setFeedback(null);
      setActiveMissionId(missionId);
      bioAudio.playMagnifyWarp(true);
      setTransitionBanner(
        `${t(blueprint.title, settingsRef.current.language)} · ${t(UI_STRINGS.magnifyEnter, settingsRef.current.language)}`
      );

      const freshCellular = blueprint.createInitialCellular(false);
      const runtime = createMissionRuntime(
        missionId,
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
        }, settingsRef.current.reducedMotion ? 80 : 320);
      }, settingsRef.current.reducedMotion ? 60 : 420);
    },
    []
  );

  // Return to Living Cell Lobby
  const handleReturnToLobby = useCallback(() => {
    setActiveOverlay('none');
    setScannedTarget(null);
    setFeedback(null);
    bioAudio.playMagnifyWarp(false);
    setTransitionBanner(t(UI_STRINGS.magnifyExit, settingsRef.current.language));

    const anyCompleted = saveRef.current.completedMissions.length > 0;
    const lobbyCell = createInitialCellularState(anyCompleted);
    setCellular(lobbyCell);

    window.setTimeout(() => {
      rendererRef.current?.setCompletedMissions(saveRef.current.completedMissions);
      rendererRef.current?.setWorldMode('lobby', { x: 0, y: 3.1, z: 13.5 }, 0);
      setWorldMode('lobby');
      setScreenState('playing');
      window.setTimeout(() => {
        setTransitionBanner(null);
      }, settingsRef.current.reducedMotion ? 80 : 280);
    }, settingsRef.current.reducedMotion ? 60 : 360);
  }, []);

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

      if (screenStateRef.current === 'victory_celebration') {
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
          e.preventDefault();
          rendererRef.current?.skipVictoryCelebration();
        }
        return;
      }

      if (e.code === 'Escape') {
        e.preventDefault();
        if (overlayRef.current !== 'none') {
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

      // Molecular Tool selection 1-6
      if (overlayRef.current === 'none' && e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        const tool = MOLECULAR_TOOLS[idx];
        if (tool) setSelectedTool(tool.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStartGame, handleToggleCameraMode, scannedTarget]);

  const lang = settings.language;
  const activeBlueprint = getMissionBlueprint(activeMissionId);
  const anyMissionDone = saveData.completedMissions.length > 0;
  const hasAnyCheckpoint =
    saveData.geneToSignalCheckpoint > 0 ||
    Object.values(saveData.missionCheckpoints ?? {}).some((cp) => cp > 0);
  const showMobileControls =
    screenState === 'playing' &&
    activeOverlay === 'none' &&
    (isTouchViewport || forceShowTouch);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#07141d]">
      {/* Isolated WebGL Canvas Container (never unmounted by HUD re-renders) */}
      <div ref={canvasMountRef} className="fixed inset-0 z-0" />

      {/* TITLE SCREEN */}
      {screenState === 'title' && activeOverlay === 'none' && (
        <TitleScreen
          lang={lang}
          hasProgress={hasAnyCheckpoint || anyMissionDone}
          completedCount={saveData.completedMissions.length}
          onStart={handleStartGame}
          onOpenSettings={() => setActiveOverlay('settings')}
          onOpenCalibration={() => setActiveOverlay('calibration')}
          onToggleLanguage={() =>
            handleUpdateSettings({ language: lang === 'en' ? 'es' : 'en' })
          }
        />
      )}

      {/* ACTIVE GAMEPLAY HUD */}
      {screenState === 'playing' && (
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
          cameraMode={settings.cameraMode}
          showMobileControls={showMobileControls}
          hudDrawerOpen={hudDrawerOpen}
          onToggleHudDrawer={() => setHudDrawerOpen((open) => !open)}
          onToggleCameraMode={handleToggleCameraMode}
        />
      )}

      {/* IN-PLACE 3D MISSION VICTORY RECAP & SUPER MARIO 64–STYLE 360° ORBIT */}
      <VictoryCelebrationOverlay
        visible={screenState === 'victory_celebration'}
        lang={lang}
        missionTitle={getMissionBlueprint(completionSnapshot.missionId).title}
        stages={getMissionBlueprint(completionSnapshot.missionId).stages}
        reward={getMissionReward(completionSnapshot.missionId)}
        state={victoryCelebrationState}
        onSkipToSummary={() => rendererRef.current?.skipVictoryCelebration()}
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

      {/* MOLECULAR SCANNER INSPECTOR */}
      {screenState === 'playing' && activeOverlay === 'none' && (
        <ScannerPanel
          target={scannedTarget}
          lang={lang}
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
        completedMissions={saveData.completedMissions}
        missionCheckpoints={saveData.missionCheckpoints ?? {}}
        onStartMission={handleStartMission}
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
        initialTab={troveInitialTab}
        focusMissionId={troveFocusMissionId}
        onClose={() => setActiveOverlay('none')}
      />

      {/* SETTINGS MODAL */}
      <SettingsModal
        open={activeOverlay === 'settings'}
        settings={settings}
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
        onReturnToLobby={handleReturnToLobby}
        onReturnToTitle={() => {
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
        onReturnToLobby={handleReturnToLobby}
        onReplay={() => handleStartMission(completionSnapshot.missionId, false)}
        onOpenTrove={(tab = 'inventory') => {
          setTroveInitialTab(tab);
          setTroveFocusMissionId(completionSnapshot.missionId);
          setActiveOverlay('trove');
        }}
      />
    </div>
  );
}
