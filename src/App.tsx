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
  createGeneToSignalEntities,
  GENE_TO_SIGNAL_STAGES,
} from './data/missionGeneToSignal';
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
import { MissionCompleteModal, PauseModal } from './components/StatusModals';

type ActiveOverlay =
  | 'none'
  | 'map'
  | 'journal'
  | 'atlas'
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
  const [missionStageIndex, setMissionStageIndex] = useState<number>(0);
  const [completionSnapshot, setCompletionSnapshot] = useState({
    validAttempts: 13,
    totalAttempts: 13,
    discoveredCount: initialSave.discoveredAtlasIds.length,
  });

  const [cellular, setCellular] = useState<CellularDynamicsState>(() =>
    createInitialCellularState(initialSave.completedMissions.includes('from-gene-to-signal'))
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
  const [isTouchViewport, setIsTouchViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  });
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

  const missionRuntimeRef = useRef<MissionRuntimeState>(
    createMissionRuntime(
      'from-gene-to-signal',
      createGeneToSignalEntities(),
      GENE_TO_SIGNAL_STAGES.length,
      createInitialCellularState(initialSave.completedMissions.includes('from-gene-to-signal')),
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
    rendererRef.current?.setScreenState(
      screenState === 'playing' && activeOverlay === 'none' ? 'playing' : screenState === 'title' ? 'title' : 'paused'
    );
  }, [screenState, activeOverlay]);

  useEffect(() => {
    document.documentElement.style.setProperty('--ui-scale', String(settings.uiScale));
    bioAudio.configure(settings.masterVolume, settings.muted);
  }, [settings.uiScale, settings.masterVolume, settings.muted]);

  // Watch viewport size for responsive touch controls
  useEffect(() => {
    const onResize = () => {
      setIsTouchViewport(
        window.innerWidth < 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0
      );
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
      showTransientFeedback(result.feedback);

      if (target.entityRef) {
        unlockAtlasMolecules([target.entityRef.atlasId]);
        rendererRef.current?.spawnInteractionBurst(target.entityRef.position, result.feedback.ok);
      }

      if (result.feedback.ok) {
        bioAudio.playSuccess(result.nextState.currentStageIndex);
        rendererRef.current?.syncMissionEntities(
          result.nextState.entities,
          result.nextState.currentStageIndex
        );

        // Persist checkpoint & mastery stats
        setSaveData((prev) => {
          const nextCheckpoint = Math.max(
            prev.geneToSignalCheckpoint,
            result.nextState.currentStageIndex
          );
          const nextCompleted = result.feedback.missionCompleted
            ? Array.from(new Set([...prev.completedMissions, 'from-gene-to-signal']))
            : prev.completedMissions;
          const nextSave: SaveData = {
            ...prev,
            geneToSignalCheckpoint: nextCheckpoint,
            completedMissions: nextCompleted,
            totalInteractions: prev.totalInteractions + 1,
            validInteractions: prev.validInteractions + 1,
          };
          saveProgressData(nextSave);
          return nextSave;
        });

        // Mission victory!
        if (result.feedback.missionCompleted) {
          bioAudio.playMissionComplete();
          setCompletionSnapshot({
            validAttempts: result.nextState.validAttempts,
            totalAttempts: result.nextState.totalAttempts,
            discoveredCount: Math.max(saveRef.current.discoveredAtlasIds.length, 13),
          });
          rendererRef.current?.setMissionCompletedInLobby(true);
          window.setTimeout(() => {
            setScreenState('gameover');
            setActiveOverlay('none');
          }, 550);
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
      saveRef.current.completedMissions.includes('from-gene-to-signal'),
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

  // Enter "From Gene to Signal" Molecular Labyrinth with magnification transition
  const handleStartMission = useCallback(
    (missionId: string, fromCheckpoint: boolean) => {
      if (missionId !== 'from-gene-to-signal') return;
      const startIdx = fromCheckpoint
        ? Math.min(saveRef.current.geneToSignalCheckpoint, GENE_TO_SIGNAL_STAGES.length - 1)
        : 0;
      const stageDef = GENE_TO_SIGNAL_STAGES[startIdx];

      setActiveOverlay('none');
      setScannedTarget(null);
      setFeedback(null);
      bioAudio.playMagnifyWarp(true);
      setTransitionBanner(t(UI_STRINGS.magnifyEnter, settingsRef.current.language));

      const freshCellular = createInitialCellularState(false);
      const runtime = createMissionRuntime(
        missionId,
        createGeneToSignalEntities(),
        GENE_TO_SIGNAL_STAGES.length,
        freshCellular,
        startIdx
      );
      missionRuntimeRef.current = runtime;
      setCellular(freshCellular);
      setMissionStageIndex(startIdx);
      setSelectedTool(
        runtime.entities.find((e) => e.id === stageDef.targetEntityId)?.requiredTool ?? 'catalyst'
      );

      window.setTimeout(() => {
        rendererRef.current?.loadMolecularLabyrinth(runtime.entities, startIdx);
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

    const completed = saveRef.current.completedMissions.includes('from-gene-to-signal');
    const lobbyCell = createInitialCellularState(completed);
    setCellular(lobbyCell);

    window.setTimeout(() => {
      rendererRef.current?.setMissionCompletedInLobby(completed);
      rendererRef.current?.setWorldMode('lobby', { x: 0, y: 3.1, z: 13.5 }, 0);
      setWorldMode('lobby');
      setScreenState('playing');
      window.setTimeout(() => {
        setTransitionBanner(null);
      }, settingsRef.current.reducedMotion ? 80 : 280);
    }, settingsRef.current.reducedMotion ? 60 : 360);
  }, []);

  const handleJumpToCheckpoint = useCallback(() => {
    const stageDef = GENE_TO_SIGNAL_STAGES[missionRuntimeRef.current.currentStageIndex];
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

      // Molecular Tool selection 1-6
      if (overlayRef.current === 'none' && e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        const tool = MOLECULAR_TOOLS[idx];
        if (tool) setSelectedTool(tool.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStartGame, scannedTarget]);

  const lang = settings.language;
  const missionDone = saveData.completedMissions.includes('from-gene-to-signal');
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
          hasProgress={saveData.geneToSignalCheckpoint > 0 || missionDone}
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
          missionStageIndex={missionStageIndex}
          missionCompleted={missionDone}
          feedback={feedback}
          transitionBanner={transitionBanner}
          onSelectTool={setSelectedTool}
          onOpenMap={() => setActiveOverlay('map')}
          onOpenJournal={() => setActiveOverlay('journal')}
          onOpenAtlas={() => setActiveOverlay('atlas')}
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
        />
      )}

      {/* MULTITOUCH MOBILE CONTROLS */}
      <MobileControls
        settings={settings}
        visible={showMobileControls}
        onMoveVector={(vx, vz) => rendererRef.current?.setTouchMove(vx, vz)}
        onLookDelta={(dx, dy) => rendererRef.current?.addTouchLook(dx, dy)}
        onInteract={() => rendererRef.current?.triggerInteract()}
        onInspect={() => rendererRef.current?.triggerInspect()}
        onOpenMap={() => setActiveOverlay('map')}
        onRecenter={() => rendererRef.current?.recenterView()}
        onPause={() => setScreenState('paused')}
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
        geneToSignalCheckpoint={saveData.geneToSignalCheckpoint}
        onStartMission={handleStartMission}
        onClose={() => setActiveOverlay('none')}
      />

      {/* MISSION JOURNAL */}
      <JournalModal
        open={activeOverlay === 'journal'}
        lang={lang}
        currentStageIndex={missionStageIndex}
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
        onRestartMission={() => handleStartMission('from-gene-to-signal', false)}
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
        open={screenState === 'gameover'}
        lang={lang}
        validAttempts={completionSnapshot.validAttempts}
        totalAttempts={completionSnapshot.totalAttempts}
        discoveredCount={completionSnapshot.discoveredCount}
        onReturnToLobby={handleReturnToLobby}
        onReplay={() => handleStartMission('from-gene-to-signal', false)}
      />
    </div>
  );
}
