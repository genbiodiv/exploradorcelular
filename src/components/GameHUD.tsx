import React, { useState } from 'react';
import {
  Map as MapIcon,
  BookOpen,
  Dna,
  Sliders,
  Pause,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Compass,
  DoorOpen,
  Eye,
  Orbit,
  Award,
  X,
  MessageCircle,
  ZoomIn,
  Zap,
  CheckCircle2,
  Sparkles,
  Maximize2,
  Wand2,
  Gauge,
  ShieldAlert,
} from 'lucide-react';
import type {
  ActivePowerUps,
  BiologicalZoomLevel,
  CameraMode,
  CellularDynamicsState,
  GameSettings,
  InspectedTarget,
  InteractionFeedback,
  LimitingFactorKind,
  LocalizedText,
  MissionStageDef,
  MolecularToolId,
  MoleculeEntity,
  OrganelleId,
  Vec3,
  WorldMode,
} from '../types/game';
import type { ProjectedLabel } from '../three/CellWorldRenderer';
import type { GuideThreadAlertState } from '../engine/guideThread';
import {
  LIMITING_FACTOR_COLORS,
  LIMITING_FACTOR_LABELS,
  type MissionSideQuestMeta,
} from '../data/missionSideQuests';
import { getOuterSupplyRingForZones, type CorridorZone } from '../engine/collision';
import { MOLECULAR_TOOLS, UI_STRINGS, t } from '../i18n/translations';
import { ORGANELLES } from '../data/organelles';
import {
  computeMissionStepGuidance,
  computeRelativeBearing,
  evaluateReticleCue,
  formatDistanceLabel,
} from '../engine/guidance';
import { BIOLOGICAL_ZOOM_ORDER, getZoomSpec } from '../engine/zoomScale';
import { getNonMissionStructureById } from '../engine/colorAwakening';
import { PLAYABLE_MISSION_LIST } from '../data/missionRegistry';
import { getNarrativeProgressBeat } from '../data/narrative';
import { POWERUP_ORDER, POWERUP_SPECS, isOmniToolActive } from '../engine/powerUps';
import { SIDE_QUEST_CATEGORY_COLORS, SIDE_QUEST_CATEGORY_LABELS } from '../data/missionChallenges';

interface GameHUDProps {
  worldMode: WorldMode;
  settings: GameSettings;
  cellular: CellularDynamicsState;
  selectedTool: MolecularToolId;
  reticleTarget: InspectedTarget | null;
  nearbyPortalOrganelle: OrganelleId | null;
  organelleLabels: ProjectedLabel[];
  playerPos: Vec3;
  playerYaw: number;
  fps: number;
  effectiveScale: number;
  pointerLocked: boolean;
  missionTitle: LocalizedText;
  missionStages: MissionStageDef[];
  missionStageIndex: number;
  missionEntities: MoleculeEntity[];
  missionZones?: CorridorZone[];
  missionCompleted: boolean;
  waypointOrganelleId: OrganelleId | null;
  feedback: InteractionFeedback | null;
  transitionBanner: string | null;
  cameraMode: CameraMode;
  showMobileControls: boolean;
  hudDrawerOpen: boolean;
  onToggleHudDrawer: () => void;
  onToggleCameraMode: () => void;
  onSelectTool: (tool: MolecularToolId) => void;
  onOpenMap: () => void;
  onOpenJournal: () => void;
  onOpenAtlas: () => void;
  onOpenTrove: () => void;
  collectedRelicCount: number;
  completedMissionCount: number;
  allCollected: boolean;
  onOpenStory: () => void;
  onTriggerCellDivision: () => void;
  onOpenSettings: () => void;
  onOpenPause: () => void;
  onRecenter: () => void;
  onOpenPortal: (id: OrganelleId) => void;
  onTriggerInteract: () => void;
  onTriggerInspect: () => void;
  onJumpCheckpoint: () => void;
  onOpenBriefing: () => void;
  zoomLevel: BiologicalZoomLevel;
  onSetZoomLevel: (level: BiologicalZoomLevel) => void;
  sideQuestMeta: MissionSideQuestMeta | null;
  activePowerUps: ActivePowerUps;
  guideThreadAlert?: GuideThreadAlertState;
  energyAwareCharged?: boolean;
  problemsUnlocked?: boolean;
  inProblemsMode?: boolean;
  onOpenProblemsHub?: () => void;
  onNavigateToMitochondria?: () => void;
}

function renderToolIcon(toolId: MolecularToolId, color: string) {
  switch (toolId) {
    case 'scanner':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke={color} strokeWidth="2">
          <circle cx="11" cy="11" r="6" />
          <path d="M16 16l4 4M11 8v6M8 11h6" strokeLinecap="round" />
        </svg>
      );
    case 'binder':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke={color} strokeWidth="2">
          <circle cx="7" cy="12" r="3.5" />
          <circle cx="17" cy="12" r="3.5" />
          <path d="M10.5 12h3" strokeLinecap="round" />
        </svg>
      );
    case 'catalyst':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke={color} strokeWidth="2">
          <path d="M13 3L5 14h6l-1 7 9-11h-6l0-7z" strokeLinejoin="round" />
        </svg>
      );
    case 'chaperone':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke={color} strokeWidth="2">
          <path d="M5 12c0-4 3-7 7-7s7 3 7 7-3 7-7 7" strokeLinecap="round" />
          <path d="M9 12c0-2 1.5-3.5 3-3.5s3 1.5 3 3.5-1.5 3.5-3 3.5" strokeLinecap="round" />
        </svg>
      );
    case 'transporter':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke={color} strokeWidth="2">
          <circle cx="12" cy="12" r="7" strokeDasharray="4 2" />
          <path d="M9 12h6m-2-2l2 2-2 2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'degrader':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke={color} strokeWidth="2">
          <path d="M7 7h10l-1 12H8L7 7zM9 4h6M10 11v5M14 11v5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export const GameHUD: React.FC<GameHUDProps> = ({
  worldMode,
  settings,
  cellular,
  selectedTool,
  reticleTarget,
  nearbyPortalOrganelle,
  organelleLabels,
  playerPos,
  playerYaw,
  fps,
  effectiveScale,
  pointerLocked,
  missionTitle,
  missionStages,
  missionStageIndex,
  missionEntities,
  missionZones,
  missionCompleted,
  waypointOrganelleId,
  feedback,
  transitionBanner,
  cameraMode,
  showMobileControls,
  hudDrawerOpen,
  onToggleHudDrawer,
  onToggleCameraMode,
  onSelectTool,
  onOpenMap,
  onOpenJournal,
  onOpenAtlas,
  onOpenTrove,
  collectedRelicCount,
  completedMissionCount,
  allCollected,
  onOpenStory,
  onTriggerCellDivision,
  onOpenSettings,
  onOpenPause,
  onRecenter,
  onOpenPortal,
  onTriggerInteract,
  onTriggerInspect,
  onJumpCheckpoint,
  onOpenBriefing,
  zoomLevel,
  onSetZoomLevel,
  sideQuestMeta,
  activePowerUps,
  guideThreadAlert,
  energyAwareCharged = false,
  problemsUnlocked = false,
  inProblemsMode = false,
  onOpenProblemsHub,
  onNavigateToMitochondria,
}) => {
  const lang = settings.language;
  const aesthetic = settings.visualAesthetic ?? 'ink_paper';
  const isInk = aesthetic === 'ink_paper';
  const isCosmic = aesthetic === 'cosmic_space';
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const activeStage = missionStages[missionStageIndex];
  const activeStageEntity =
    worldMode === 'mission' && activeStage
      ? missionEntities.find((e) => e.id === activeStage.targetEntityId) ?? null
      : null;

  const stepGuidance =
    worldMode === 'mission' && activeStageEntity
      ? computeMissionStepGuidance(
          activeStageEntity,
          playerPos,
          playerYaw,
          selectedTool,
          cellular,
          reticleTarget?.kind === 'molecule' ? reticleTarget.id : null
        )
      : null;

  const reticleCue =
    worldMode === 'mission' && reticleTarget?.kind === 'molecule' && reticleTarget.entityRef
      ? evaluateReticleCue(
          reticleTarget.entityRef,
          selectedTool,
          missionStageIndex,
          cellular,
          activeStageEntity?.name,
          isOmniToolActive(activePowerUps)
        )
      : null;

  const sideQuestEntities =
    worldMode === 'mission'
      ? missionEntities
          .filter((e) => e.stageIndex === -2)
          .sort((a, b) => (a.sideQuestStepIndex ?? 0) - (b.sideQuestStepIndex ?? 0))
      : [];
  const sideQuestCompletedCount = sideQuestEntities.filter((e) => e.completed).length;

  const challengeSideQuests =
    worldMode === 'mission' ? missionEntities.filter((e) => e.stageIndex === -3) : [];
  const challengeCompletedCount = challengeSideQuests.filter((e) => e.completed).length;
  const nearestChallenge = (() => {
    const remaining = challengeSideQuests.filter((e) => !e.completed);
    if (remaining.length === 0) return null;
    return remaining.reduce((best, cur) => {
      const db = Math.hypot(best.position.x - playerPos.x, best.position.z - playerPos.z);
      const dc = Math.hypot(cur.position.x - playerPos.x, cur.position.z - playerPos.z);
      return dc < db ? cur : best;
    }, remaining[0]);
  })();
  const nearestChallengeBearing = nearestChallenge
    ? computeRelativeBearing(playerPos, playerYaw, nearestChallenge.position, 2.2)
    : null;
  const activePowerUpEntries = POWERUP_ORDER.filter((k) => (activePowerUps[k] ?? 0) > 0).map((k) => ({
    kind: k,
    remainingSec: activePowerUps[k],
    spec: POWERUP_SPECS[k],
  }));
  const omniActive = isOmniToolActive(activePowerUps);

  // Rank cellular reserves from lowest to highest to steer the player to whichever Outer Supply Circle station helps most
  const reserveScores: Array<{ factor: LimitingFactorKind; score: number }> = [
    { factor: 'atp', score: cellular.atp },
    { factor: 'materials', score: cellular.resources },
    { factor: 'folding', score: cellular.foldingCapacity },
    { factor: 'membrane', score: cellular.membraneIntegrity },
    { factor: 'redox_stress', score: 100 - cellular.cellularStress },
  ];
  reserveScores.sort((a, b) => a.score - b.score);

  const lowestReserve = reserveScores[0];
  const anyReserveLow = lowestReserve.score < 35;

  const activeSideQuestEntity = (() => {
    if (sideQuestEntities.length === 0) return null;
    const uncompleted = sideQuestEntities.filter((e) => !e.completed);
    const pool = uncompleted.length > 0 ? uncompleted : sideQuestEntities;
    for (const r of reserveScores) {
      const match = pool.find((e) => e.limitingFactor === r.factor);
      if (match) return match;
    }
    return pool.reduce((best, cur) => {
      const db = Math.hypot(best.position.x - playerPos.x, best.position.z - playerPos.z);
      const dc = Math.hypot(cur.position.x - playerPos.x, cur.position.z - playerPos.z);
      return dc < db ? cur : best;
    }, pool[0]);
  })();

  const activeSideQuestBearing = activeSideQuestEntity
    ? computeRelativeBearing(playerPos, playerYaw, activeSideQuestEntity.position, 2.4)
    : null;
  const activeSideQuestTool = activeSideQuestEntity
    ? MOLECULAR_TOOLS.find((m) => m.id === activeSideQuestEntity.requiredTool) ?? null
    : null;
  const activeSideQuestFactor: LimitingFactorKind = activeSideQuestEntity?.limitingFactor ?? 'atp';
  const activeSideQuestFactorColor = LIMITING_FACTOR_COLORS[activeSideQuestFactor];
  const outerSupplyRing =
    worldMode === 'mission' && missionZones ? getOuterSupplyRingForZones(missionZones) : null;

  const activeZoomSpec = getZoomSpec(zoomLevel);

  const nearbyOrg = nearbyPortalOrganelle
    ? ORGANELLES.find((o) => o.id === nearbyPortalOrganelle)
    : null;

  const lobbyGuideOrg =
    worldMode === 'lobby'
      ? ORGANELLES.find((o) => o.id === (waypointOrganelleId ?? 'nucleus')) ?? ORGANELLES[0]
      : null;
  const lobbyBearing = lobbyGuideOrg
    ? computeRelativeBearing(playerPos, playerYaw, lobbyGuideOrg.position, lobbyGuideOrg.radius + 4.2)
    : null;
  const lobbyNarrativeBeat =
    worldMode === 'lobby'
      ? getNarrativeProgressBeat(completedMissionCount, PLAYABLE_MISSION_LIST.length, allCollected)
      : null;

  // Avoid showing both a nearby portal prompt AND a reticle target prompt for the same organelle
  const showNearbyPortalBtn =
    worldMode === 'lobby' &&
    Boolean(nearbyOrg) &&
    !(reticleTarget?.kind === 'organelle' && reticleTarget.portalOrganelleId === nearbyOrg?.id);

  return (
    <div className="fixed inset-0 z-20 pointer-events-none ui-scaled">
      {/* World-projected Organelle & Non-Mission Structure Labels in Cell Lobby */}
      {worldMode === 'lobby' &&
        settings.showOrganelleLabels &&
        organelleLabels.map((lbl) => {
          if (!lbl.visible) return null;
          const org = ORGANELLES.find((o) => o.id === lbl.id);
          const nm = org ? null : getNonMissionStructureById(lbl.id);
          const item = org ?? nm;
          if (!item) return null;
          const isAwakenedColor = isInk && Boolean(lbl.awakened);
          return (
            <div
              key={lbl.id}
              className="fixed -translate-x-1/2 -translate-y-full pointer-events-none"
              style={{
                left: `${Math.round(lbl.x)}px`,
                top: `${Math.round(lbl.y)}px`,
              }}
            >
              <div
                className={`text-[11px] font-medium hud-text-shadow whitespace-nowrap flex items-center gap-1.5 ${
                  isInk
                    ? 'px-1.5 py-0.5 rounded bg-[#fbf9f3]/94 border border-[#111113] text-[#111113] font-semibold'
                    : isCosmic
                      ? 'text-[#f3e8ff]'
                      : 'text-[#e6f7fa]'
                }`}
              >
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{
                    background: isAwakenedColor
                      ? 'conic-gradient(#ec4899, #f59e0b, #10b981, #06b6d4, #8b5cf6, #ec4899)'
                      : isInk
                        ? '#111113'
                        : item.accentColor,
                  }}
                />
                <span>{t(item.name, lang)}</span>
                <span
                  className={`font-mono-num text-[10px] ${
                    isInk ? 'text-[#3a3a40]' : isCosmic ? 'text-[#67e8f9]' : 'text-[#8dc7d2]'
                  }`}
                >
                  {Math.round(lbl.distance)}µm
                </span>
              </div>
            </div>
          );
        })}

      {/* LEFT COLLAPSIBLE SIDE DRAWER: Mission Guide & Cellular Dynamics (opens/closes cleanly from the left edge) */}
      <aside
        aria-label={t(UI_STRINGS.guideTab, lang)}
        className="fixed left-0 top-14 sm:top-4 z-20 flex items-start pointer-events-none"
      >
        <div
          data-testid="mission-guide-card"
          className={`transition-transform duration-200 ease-out pointer-events-auto flex items-start ${
            hudDrawerOpen ? 'translate-x-0' : '-translate-x-[calc(100%-34px)]'
          }`}
        >
          {/* Drawer Body */}
          <div
            aria-hidden={!hudDrawerOpen}
            className={`w-[min(340px,82vw)] max-h-[calc(100vh-8rem)] overflow-y-auto bio-scroll flex flex-col gap-1.5 sm:gap-2 p-2.5 sm:p-3 rounded-r-xl shadow-xl ${
              isInk
                ? 'bg-[#141418]/96 border-2 border-l-0 border-[#111113] text-[#f6f3ea] shadow-[4px_4px_0_rgba(17,17,19,0.28)]'
                : isCosmic
                  ? 'bg-[#0a0424]/92 border border-l-0 border-[#d946ef]/42'
                  : 'bg-[#071620]/92 border border-l-0 border-[#5cd6c8]/26'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#7ddcd1] font-medium">
              <span className="whitespace-nowrap truncate">
                {worldMode === 'lobby'
                  ? t(UI_STRINGS.cellLobby, lang)
                  : `${t(missionTitle, lang)} · ${t(UI_STRINGS.stage, lang)} ${missionStageIndex + 1} / ${missionStages.length}`}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {worldMode === 'mission' && activeStage && (
                  <span className="text-[#a9d1da] truncate max-w-[115px]">{t(activeStage.compartment, lang)}</span>
                )}
                {worldMode === 'lobby' && lobbyGuideOrg && lobbyBearing && (
                  <span className="text-[#a9d1da] font-mono-num whitespace-nowrap">
                    {lobbyBearing.arrow} {formatDistanceLabel(lobbyBearing.distance, lang)} · Y {playerPos.y.toFixed(1)}µm
                  </span>
                )}
                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="close-hud-drawer"
                  aria-label={t(UI_STRINGS.hideGuidePanel, lang)}
                  title={t(UI_STRINGS.hideGuidePanel, lang)}
                  onClick={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    onToggleHudDrawer();
                  }}
                  className="w-6 h-6 rounded-md bg-[#0f2938]/90 hover:bg-[#19445b] border border-[#5cd6c8]/25 text-[#9ec4ce] hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div
              className={`text-xs sm:text-sm font-semibold leading-snug ${
                isInk ? 'text-[#fbf9f3]' : 'text-[#eff9fb]'
              }`}
            >
              {worldMode === 'lobby'
                ? missionCompleted
                  ? t(UI_STRINGS.lobbyObjectiveDone, lang)
                  : t(UI_STRINGS.lobbyObjectiveIdle, lang)
                : activeStage
                  ? t(activeStage.title, lang)
                  : ''}
            </div>

            {/* Guide Thread ("Hilo conductor") progressive hint: 15s idle -> green, 25s idle or lost -> red */}
            {guideThreadAlert?.isGreenHint && !guideThreadAlert.isRedAlert && !inProblemsMode && (
              <div
                data-testid="guide-thread-green-hint"
                className="px-2.5 py-1.5 rounded-lg bg-[#082e1e]/92 border border-[#22c55e]/65 text-[11px] font-semibold text-[#bbf7d0] flex items-center gap-1.5"
              >
                <span className="inline-block w-2 h-2 rounded-full bg-[#22c55e] animate-pulse shrink-0" />
                <span>
                  {lang === 'en'
                    ? 'Follow the green guide thread toward your next station.'
                    : 'Sigue el hilo verde hacia tu siguiente estación.'}
                </span>
              </div>
            )}
            {guideThreadAlert?.isRedAlert && !inProblemsMode && (
              <div
                data-testid="guide-thread-red-alert"
                className="px-2.5 py-1.5 rounded-lg bg-[#3b1019]/92 border border-[#ef4444]/70 text-[11px] font-semibold text-[#fecaca] flex items-center gap-1.5"
              >
                <span className="inline-block w-2 h-2 rounded-full bg-[#ef4444] animate-pulse shrink-0" />
                <span>
                  {lang === 'en'
                    ? 'Follow the red guide thread toward your next station!'
                    : '¡Sigue el hilo rojo hacia tu siguiente estación!'}
                </span>
              </div>
            )}

            {/* Lobby actionable next-step cue & overarching cell-life narrative tracker */}
            {worldMode === 'lobby' && (
              <>
                {settings.gameMode === 'energy_aware' && !inProblemsMode && (
                  <div
                    data-testid="hud-energy-aware-status"
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] flex items-center justify-between gap-2 ${
                      energyAwareCharged
                        ? 'bg-[#072a23]/92 border-[#34d399]/50 text-[#a7f3d0]'
                        : 'bg-[#2a1d08]/92 border-[#fbbf24]/55 text-[#fde68a]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 font-medium min-w-0 truncate">
                      <Zap className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {energyAwareCharged
                          ? lang === 'en'
                            ? 'Mission Energy: 100% Ready'
                            : 'Energía de misión: 100 % lista'
                          : lang === 'en'
                            ? 'Charge at Mitochondria first'
                            : 'Recarga en la mitocondria'}
                      </span>
                    </span>
                    {!energyAwareCharged && onNavigateToMitochondria && (
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onNavigateToMitochondria();
                        }}
                        className="px-2 py-0.5 rounded bg-[#fbbf24] text-[#04171d] font-bold text-[10px] cursor-pointer shrink-0"
                      >
                        {lang === 'en' ? 'Go' : 'Ir'}
                      </button>
                    )}
                  </div>
                )}

                <div className="pt-1.5 border-t border-[#5cd6c8]/14 text-[11px] text-[#bfe3eb] leading-snug">
                  <span className="text-[#f5b942] font-medium mr-1">
                    {t(UI_STRINGS.howToAdvance, lang)}:
                  </span>
                  {nearbyOrg
                    ? t(UI_STRINGS.lobbyNextStepNear, lang)
                    : t(UI_STRINGS.lobbyNextStepIdle, lang)}
                </div>

                {lobbyNarrativeBeat && (
                  <div
                    data-testid="lobby-narrative-tracker"
                    className="pt-2 border-t border-[#5cd6c8]/16 space-y-1.5 text-[11px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#fbbf24] truncate">
                        {lobbyNarrativeBeat.phaseLabel[lang]}
                      </span>
                      <span className="font-mono-num text-[10px] text-[#7ddcd1] shrink-0">
                        {lobbyNarrativeBeat.completedCount}/{lobbyNarrativeBeat.totalMissions}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#0f2938] overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${Math.max(4, lobbyNarrativeBeat.progressPct)}%`,
                          backgroundColor: lobbyNarrativeBeat.readyForFinalMission
                            ? '#34d399'
                            : '#fbbf24',
                        }}
                      />
                    </div>
                    <div className="text-[11px] font-medium text-[#eff9fb] leading-snug">
                      {lobbyNarrativeBeat.headline[lang]}
                    </div>
                    <p className="text-[10.5px] text-[#a9d1da] leading-snug">
                      {lobbyNarrativeBeat.detail[lang]}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-testid="lobby-open-story-btn"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onOpenStory();
                        }}
                        className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#7ddcd1] hover:text-white cursor-pointer"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>{t(UI_STRINGS.replayStory, lang)}</span>
                      </button>

                      {problemsUnlocked && !inProblemsMode && onOpenProblemsHub && (
                        <button
                          type="button"
                          tabIndex={-1}
                          data-testid="lobby-open-problems-btn"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            onOpenProblemsHub();
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#e11d48] hover:bg-[#f43f5e] text-[10.5px] font-bold text-white cursor-pointer"
                        >
                          <ShieldAlert className="w-3 h-3 text-[#fde047]" />
                          <span>{lang === 'en' ? 'Crisis Mode' : 'Modo Problemas'}</span>
                        </button>
                      )}

                      {allCollected && (
                        <button
                          type="button"
                          tabIndex={-1}
                          data-testid="lobby-trigger-division-btn"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            onTriggerCellDivision();
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#6d28d9] hover:bg-[#7c3aed] text-[10.5px] font-bold text-white cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-[#fde047]" />
                          <span>{t(UI_STRINGS.beginCellDivision, lang)}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Mission actionable step-by-step advancement panel */}
            {worldMode === 'mission' && activeStage && stepGuidance && (
              <div className="pt-1.5 border-t border-[#5cd6c8]/15 space-y-1.5 text-[11px]">
                <div className="text-[#cbe9ef] min-w-0 truncate">
                  <span className="text-[#7daab5] mr-1">{t(UI_STRINGS.targetStation, lang)}:</span>
                  <span className="font-mono-num text-[#fbbf24] mr-1">
                    {stepGuidance.bearing.arrow} {formatDistanceLabel(stepGuidance.bearing.distance, lang)}
                  </span>
                  <span className="text-[#eff9fb] font-medium">
                    {t(stepGuidance.targetName, lang)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="text-[#cbe9ef] flex items-center gap-1.5 min-w-0">
                    <span className="text-[#7daab5] shrink-0">{t(UI_STRINGS.requiredToolLabel, lang)}:</span>
                    <span
                      className="font-medium truncate"
                      style={{ color: stepGuidance.requiredToolColor }}
                    >
                      {t(stepGuidance.requiredToolName, lang)} [{stepGuidance.requiredToolKey}]
                    </span>
                    <span className="text-[#6e99a6] font-mono-num shrink-0">
                      · {stepGuidance.atpCost} {t(UI_STRINGS.atp, lang)}
                    </span>
                  </div>
                  {stepGuidance.toolEquipped ? (
                    <span className="text-[10px] font-semibold text-[#34d399] whitespace-nowrap shrink-0">
                      ✓ {t(UI_STRINGS.equippedCheck, lang)}
                    </span>
                  ) : (
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onSelectTool(stepGuidance.requiredTool);
                      }}
                      className="px-2 py-0.5 rounded bg-[#163d4f] hover:bg-[#1d526a] border border-[#f5b942]/55 text-[10px] font-semibold text-[#fde68a] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {t(UI_STRINGS.equipNow, lang)} [{stepGuidance.requiredToolKey}]
                    </button>
                  )}
                </div>

                <div
                  className="text-[11px] leading-snug font-medium"
                  style={{
                    color:
                      !stepGuidance.hasEnoughAtp
                        ? '#fca5a5'
                        : stepGuidance.isAimingAtTarget && stepGuidance.toolEquipped
                          ? '#6ee7b7'
                          : '#fde68a',
                  }}
                >
                  {t(stepGuidance.primaryCallout, lang)}
                </div>

                <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid="reopen-welcome-briefing"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onOpenBriefing();
                    }}
                    className="inline-flex items-center gap-1 text-[#7ddcd1] hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{t(UI_STRINGS.missionBriefing, lang)}</span>
                  </button>
                  <span className="text-[#3e6b78]">·</span>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setShowHint((v) => !v);
                    }}
                    className="inline-flex items-center gap-1 text-[#f5b942] hover:text-[#fde68a] cursor-pointer whitespace-nowrap"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{t(UI_STRINGS.showHint, lang)}</span>
                  </button>
                  <span className="text-[#3e6b78]">·</span>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onJumpCheckpoint();
                    }}
                    className="text-[#8dc7d2] hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    {t(UI_STRINGS.jumpToCheckpoint, lang)}
                  </button>
                </div>
              </div>
            )}

            {worldMode === 'mission' && showHint && activeStage && (
              <div className="pt-2 border-t border-[#5cd6c8]/15 space-y-1.5 text-xs leading-snug">
                <p className="text-[#fde68a]">{t(activeStage.hint, lang)}</p>
                <p className="text-[#a9d1da]">
                  <span className="text-[#5cd6c8] font-medium mr-1">
                    {t(UI_STRINGS.whyItMatters, lang)}:
                  </span>
                  {t(activeStage.biologyNote, lang)}
                </p>
              </div>
            )}

            {/* Outer Supply Circle Tracker (Multi-Limiting-Factor Replenishment Loop) */}
            {worldMode === 'mission' && sideQuestMeta && sideQuestEntities.length > 0 && (
              <div
                data-testid="supply-side-quest-panel"
                className="pt-2 border-t border-[#34d399]/26 space-y-1.5 text-[11px]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#5eead4] min-w-0 truncate">
                    <Zap
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: anyReserveLow ? '#fb7185' : '#34d399' }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{t(UI_STRINGS.supplySideQuest, lang)}</span>
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {anyReserveLow && (
                      <span className="text-[10px] font-semibold text-[#fca5a5] whitespace-nowrap">
                        ! {t(UI_STRINGS.reserveLowAlert, lang)}
                      </span>
                    )}
                    <span className="font-mono-num text-[10px] text-[#a7f3d0]">
                      {sideQuestCompletedCount}/{sideQuestEntities.length}
                    </span>
                  </div>
                </div>

                {/* Compact 4-Station Limiting-Factor Ring Strip */}
                <div className="grid grid-cols-4 gap-1">
                  {sideQuestEntities.map((st) => {
                    const fKind = st.limitingFactor ?? 'atp';
                    const fColor = LIMITING_FACTOR_COLORS[fKind];
                    const isRec = activeSideQuestEntity?.id === st.id;
                    return (
                      <div
                        key={st.id}
                        title={`${t(st.name, lang)} — ${t(LIMITING_FACTOR_LABELS[fKind], lang)}`}
                        className="px-1 py-0.5 rounded bg-[#0a212e] border text-[9px] font-medium truncate flex items-center gap-1"
                        style={{
                          borderColor: st.completed
                            ? 'rgba(52,211,153,0.45)'
                            : isRec
                              ? `${fColor}cc`
                              : 'rgba(92,214,200,0.18)',
                          opacity: st.completed ? 0.65 : 1,
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: st.completed ? '#34d399' : fColor }}
                        />
                        <span className="truncate text-[#d9f3f7]">
                          {t(LIMITING_FACTOR_LABELS[fKind], lang).split(' ')[0]}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {activeSideQuestEntity && activeSideQuestBearing ? (
                  <>
                    <div className="text-[#d7f1ec] min-w-0 truncate">
                      <span
                        className="font-mono-num mr-1 font-semibold"
                        style={{ color: activeSideQuestFactorColor }}
                      >
                        {activeSideQuestBearing.arrow}{' '}
                        {formatDistanceLabel(activeSideQuestBearing.distance, lang)}
                      </span>
                      <span className="font-medium text-white">
                        {t(activeSideQuestEntity.name, lang)}
                      </span>
                    </div>
                    {activeSideQuestTool && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-[#9ec4ce] truncate">
                          <span style={{ color: activeSideQuestFactorColor }} className="font-medium">
                            {t(LIMITING_FACTOR_LABELS[activeSideQuestFactor], lang)}
                          </span>
                          {' · '}
                          {t(activeSideQuestTool.name, lang)} [{activeSideQuestTool.keyHint}]
                        </span>
                        {selectedTool !== activeSideQuestTool.id && (
                          <button
                            type="button"
                            tabIndex={-1}
                            onClick={(e) => {
                              e.currentTarget.blur();
                              onSelectTool(activeSideQuestTool.id);
                            }}
                            className="px-1.5 py-0.5 rounded bg-[#143734] hover:bg-[#1b4d48] border border-[#34d399]/50 text-[10px] font-semibold text-[#6ee7b7] cursor-pointer whitespace-nowrap shrink-0"
                          >
                            {t(UI_STRINGS.equipNow, lang)} [{activeSideQuestTool.keyHint}]
                          </button>
                        )}
                      </div>
                    )}
                    {activeSideQuestEntity.sideQuestWhy && (
                      <p className="text-[10px] text-[#bfe3eb] leading-snug">
                        {t(activeSideQuestEntity.sideQuestWhy, lang)}
                      </p>
                    )}
                    <p className="text-[9.5px] text-[#78adb8] leading-tight">
                      {t(UI_STRINGS.outerCircleLapHint, lang)}
                    </p>
                  </>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6ee7b7]">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t(UI_STRINGS.supplyComplete, lang)}</span>
                  </div>
                )}
              </div>
            )}

            {/* In-path Contextual Side Quests & Power-Up Pods (misfolded proteins, repair, sugar/ATP, protein synthesis) */}
            {worldMode === 'mission' && challengeSideQuests.length > 0 && (
              <div
                data-testid="challenge-sidequest-card"
                className="pt-2 border-t border-[#fbbf24]/20 space-y-1 text-[11px]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#fbbf24]">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {lang === 'en' ? 'Side Quests & Power-Ups' : 'Secundarias y mejoras'}
                    </span>
                  </span>
                  <span className="font-mono-num text-[10px] text-[#fde68a]">
                    {challengeCompletedCount}/{challengeSideQuests.length}
                  </span>
                </div>
                {nearestChallenge && nearestChallengeBearing ? (
                  <div className="text-[10.5px] leading-snug text-[#d7f1ec]">
                    <span
                      className="font-mono-num font-semibold mr-1"
                      style={{
                        color: nearestChallenge.challengeCategory
                          ? SIDE_QUEST_CATEGORY_COLORS[nearestChallenge.challengeCategory]
                          : '#fbbf24',
                      }}
                    >
                      {nearestChallengeBearing.arrow}{' '}
                      {formatDistanceLabel(nearestChallengeBearing.distance, lang)}
                    </span>
                    <span className="font-medium text-white">
                      {t(nearestChallenge.name, lang)}
                    </span>
                    {nearestChallenge.powerUpReward && (
                      <span
                        className="ml-1.5 font-semibold"
                        style={{ color: POWERUP_SPECS[nearestChallenge.powerUpReward].accentColor }}
                      >
                        · {t(POWERUP_SPECS[nearestChallenge.powerUpReward].badgeText, lang)}
                      </span>
                    )}
                    {nearestChallenge.challengeCategory && (
                      <div className="text-[9.5px] text-[#9ec4ce]">
                        {t(SIDE_QUEST_CATEGORY_LABELS[nearestChallenge.challengeCategory], lang)}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1 text-[10.5px] text-[#6ee7b7] font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {lang === 'en'
                        ? 'All mission side quests cleared!'
                        : '¡Todas las misiones secundarias completadas!'}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Compact Cellular Reserves & Homeostasis Strip (6 live metrics across two balanced rows) */}
            <div
              className="pt-2 border-t border-[#5cd6c8]/15 space-y-1.5 text-[11px]"
              data-testid="cellular-status-strip"
            >
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    label: t(UI_STRINGS.atp, lang),
                    val: cellular.atp,
                    color: cellular.atp < 25 ? '#f87171' : '#fbbf24',
                    warn: cellular.atp < 35,
                  },
                  {
                    label: t(UI_STRINGS.materialsLabel, lang),
                    val: cellular.resources,
                    color: cellular.resources < 25 ? '#f87171' : '#34d399',
                    warn: cellular.resources < 35,
                  },
                  {
                    label: t(UI_STRINGS.membrane, lang),
                    val: cellular.membraneIntegrity,
                    color: cellular.membraneIntegrity < 28 ? '#f87171' : '#38bdf8',
                    warn: cellular.membraneIntegrity < 35,
                  },
                ].map((m) => (
                  <div key={m.label} className="min-w-0">
                    <div className="flex items-center justify-between gap-1 text-[10px] text-[#bfe3eb]">
                      <span className="truncate font-medium">{m.label}</span>
                      <span
                        className={`font-mono-num shrink-0 ${
                          m.warn ? 'text-[#fca5a5] font-semibold' : 'text-[#eff9fb]'
                        }`}
                      >
                        {Math.round(m.val)}
                      </span>
                    </div>
                    <div className="h-1.5 mt-0.5 rounded-full bg-[#0f2938] overflow-hidden">
                      <div
                        className="h-full transition-transform duration-150 origin-left"
                        style={{
                          backgroundColor: m.color,
                          transform: `scaleX(${Math.max(0.02, m.val / 100)})`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    label: t(UI_STRINGS.foldingCap, lang),
                    val: cellular.foldingCapacity,
                    color: cellular.foldingCapacity < 28 ? '#f87171' : '#a78bfa',
                    warn: cellular.foldingCapacity < 35,
                  },
                  {
                    label: t(UI_STRINGS.signaling, lang),
                    val: cellular.signalingActivity,
                    color: '#60a5fa',
                    warn: false,
                  },
                  {
                    label: t(UI_STRINGS.stress, lang),
                    val: cellular.cellularStress,
                    color: cellular.cellularStress > 55 ? '#f87171' : '#34d399',
                    warn: cellular.cellularStress > 60,
                  },
                ].map((m) => (
                  <div key={m.label} className="min-w-0">
                    <div className="flex items-center justify-between gap-1 text-[10px] text-[#9ec4ce]">
                      <span className="truncate">{m.label}</span>
                      <span
                        className={`font-mono-num shrink-0 ${
                          m.warn ? 'text-[#fca5a5] font-semibold' : 'text-[#eff9fb]'
                        }`}
                      >
                        {Math.round(m.val)}
                      </span>
                    </div>
                    <div className="h-1.5 mt-0.5 rounded-full bg-[#0f2938] overflow-hidden">
                      <div
                        className="h-full transition-transform duration-150 origin-left"
                        style={{
                          backgroundColor: m.color,
                          transform: `scaleX(${Math.max(0.02, m.val / 100)})`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Attached Side Edge Pull-Tab to Open / Close from the Left Side */}
          <button
            type="button"
            tabIndex={-1}
            data-testid="toggle-hud-drawer"
            aria-expanded={hudDrawerOpen}
            aria-label={
              hudDrawerOpen
                ? t(UI_STRINGS.hideGuidePanel, lang)
                : t(UI_STRINGS.showGuidePanel, lang)
            }
            title={
              hudDrawerOpen
                ? t(UI_STRINGS.hideGuidePanel, lang)
                : t(UI_STRINGS.showGuidePanel, lang)
            }
            onClick={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onToggleHudDrawer();
            }}
            className={`mt-2 w-[34px] py-3 rounded-r-lg border-l-0 flex flex-col items-center justify-center gap-1.5 cursor-pointer shadow-lg shrink-0 ${
              isInk
                ? 'bg-[#fbf9f3] hover:bg-[#111113] border-2 border-[#111113] text-[#111113] hover:text-[#fbf9f3]'
                : isCosmic
                  ? 'bg-[#0c0528]/92 hover:bg-[#1f0b4f] border border-[#d946ef]/45 text-[#67e8f9] hover:text-white'
                  : 'bg-[#071620]/92 hover:bg-[#133245] border border-[#5cd6c8]/32 text-[#7ddcd1] hover:text-white'
            }`}
          >
            {hudDrawerOpen ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
            <span className="text-[9px] font-semibold uppercase tracking-wider [writing-mode:vertical-rl] rotate-180">
              {worldMode === 'mission'
                ? `${missionStageIndex + 1}/${missionStages.length}`
                : t(UI_STRINGS.guideTab, lang)}
            </span>
          </button>
        </div>
      </aside>

      {/* TOP-RIGHT: Single Unified Utility Bar (Zero Duplicates) + Optional FPS + Optional Radar */}
      <div className="fixed top-2 right-2.5 sm:top-4 sm:right-4 flex flex-col items-end gap-2 pointer-events-none">
        <div className="flex items-center gap-1 sm:gap-1.5 pointer-events-auto">
          {settings.showFps && (
            <div className="px-2 py-1 rounded-md bg-[#071620]/88 border border-[#5cd6c8]/20 font-mono-num text-[11px] text-[#7ddcd1]">
              {fps} FPS · {Math.round(effectiveScale * 100)}%
            </div>
          )}
          <button
            type="button"
            tabIndex={-1}
            data-testid="camera-mode-toggle"
            aria-label={`${t(UI_STRINGS.cameraView, lang)}: ${
              cameraMode === 'aerial'
                ? t(UI_STRINGS.cameraAerial, lang)
                : t(UI_STRINGS.cameraFirstPerson, lang)
            } [V]`}
            title={`${t(UI_STRINGS.cameraView, lang)} [V]`}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleCameraMode();
            }}
            className={`h-8 sm:h-9 md:h-10 px-2 sm:px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              isInk
                ? cameraMode === 'aerial'
                  ? 'bg-[#111113] border-2 border-[#111113] text-[#fbf9f3]'
                  : 'bg-[#fbf9f3] hover:bg-[#ebe6d9] border border-[#111113] text-[#111113]'
                : isCosmic
                  ? cameraMode === 'aerial'
                    ? 'bg-[#2a0e68] border border-[#38f2ff]/80 text-white'
                    : 'bg-[#0c0528]/90 hover:bg-[#1c0b4a] border border-[#d946ef]/38 text-[#f3e8ff]'
                  : cameraMode === 'aerial'
                    ? 'bg-[#12384a] border border-[#5cd6c8]/75 text-[#eaf9fb]'
                    : 'bg-[#071620]/88 hover:bg-[#133245] border border-[#5cd6c8]/22 text-[#d8f1f5]'
            }`}
          >
            {cameraMode === 'aerial' ? (
              <Orbit className={`w-4 h-4 shrink-0 ${isInk ? 'text-current' : isCosmic ? 'text-[#38f2ff]' : 'text-[#5cd6c8]'}`} />
            ) : (
              <Eye className={`w-4 h-4 shrink-0 ${isInk ? 'text-current' : isCosmic ? 'text-[#38f2ff]' : 'text-[#5cd6c8]'}`} />
            )}
            <span className="hidden md:inline">
              {cameraMode === 'aerial'
                ? t(UI_STRINGS.cameraAerial, lang)
                : t(UI_STRINGS.cameraFirstPerson, lang)}
            </span>
            <span className={`hidden lg:inline font-mono-num text-[10px] ${isInk ? 'opacity-75' : isCosmic ? 'text-[#67e8f9]' : 'text-[#7ddcd1]'}`}>[V]</span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            data-testid="open-trove-button"
            aria-label={`${t(UI_STRINGS.trove, lang)} [I]`}
            title={`${t(UI_STRINGS.trove, lang)} [I]`}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenTrove();
            }}
            className={`h-8 sm:h-9 md:h-10 px-2 sm:px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              isInk
                ? 'bg-[#fbf9f3] hover:bg-[#111113] border border-[#111113] text-[#111113] hover:text-[#fbf9f3]'
                : isCosmic
                  ? 'bg-[#0c0528]/90 hover:bg-[#1c0b4a] border border-[#fde047]/48 text-[#fef08a]'
                  : 'bg-[#071620]/88 hover:bg-[#133245] border border-[#fbbf24]/35 text-[#fef3c7]'
            }`}
          >
            <Award className={`w-4 h-4 shrink-0 ${isInk ? 'text-current' : 'text-[#fbbf24]'}`} />
            <span className={`font-mono-num text-[11px] ${isInk ? 'text-current font-semibold' : 'text-[#fbbf24]'}`}>{collectedRelicCount}/13</span>
          </button>
          {[
            { label: `${t(UI_STRINGS.map, lang)} [M]`, icon: MapIcon, onClick: onOpenMap },
            { label: `${t(UI_STRINGS.journal, lang)} [J]`, icon: BookOpen, onClick: onOpenJournal },
            { label: `${t(UI_STRINGS.atlas, lang)} [B]`, icon: Dna, onClick: onOpenAtlas },
            { label: `${t(UI_STRINGS.recenter, lang)} [R]`, icon: RotateCcw, onClick: onRecenter },
            { label: t(UI_STRINGS.settings, lang), icon: Sliders, onClick: onOpenSettings },
            { label: `${t(UI_STRINGS.pause, lang)} [Esc]`, icon: Pause, onClick: onOpenPause },
          ].map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.label}
                type="button"
                tabIndex={-1}
                aria-label={btn.label}
                title={btn.label}
                onClick={(e) => {
                  e.currentTarget.blur();
                  btn.onClick();
                }}
                className={`w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  isInk
                    ? 'bg-[#fbf9f3] hover:bg-[#111113] border border-[#111113] text-[#111113] hover:text-[#fbf9f3]'
                    : isCosmic
                      ? 'bg-[#0c0528]/90 hover:bg-[#1c0b4a] border border-[#d946ef]/38 text-[#f3e8ff]'
                      : 'bg-[#071620]/88 hover:bg-[#133245] border border-[#5cd6c8]/22 text-[#d8f1f5]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        {/* Multi-Scale Biological Zoom Bar (Whole Cell · Organelle · Complex · Molecule) */}
        <div
          role="group"
          aria-label={t(UI_STRINGS.zoomScaleLabel, lang)}
          data-testid="biological-zoom-bar"
          className={`flex items-center gap-0.5 p-1 rounded-lg shadow-lg pointer-events-auto ${
            isInk
              ? 'bg-[#fbf9f3]/96 border-2 border-[#111113]'
              : isCosmic
                ? 'bg-[#0c0528]/92 border border-[#d946ef]/40'
                : 'bg-[#071620]/90 border border-[#5cd6c8]/24'
          }`}
        >
          <span
            className="hidden sm:inline-flex items-center gap-1 px-1.5 text-[10px] font-mono-num whitespace-nowrap"
            title={t(UI_STRINGS.zoomShortcutHint, lang)}
          >
            <ZoomIn
              className="w-3.5 h-3.5"
              style={{ color: isInk ? '#111113' : activeZoomSpec.accentColor }}
              aria-hidden="true"
            />
            <span style={{ color: isInk ? '#111113' : activeZoomSpec.accentColor }}>
              {activeZoomSpec.scaleBarText}
            </span>
          </span>
          {BIOLOGICAL_ZOOM_ORDER.map((lvl) => {
            const spec = getZoomSpec(lvl);
            const active = zoomLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                tabIndex={-1}
                aria-pressed={active}
                data-testid={`zoom-level-${lvl}`}
                title={`${t(spec.label, lang)} (${spec.scaleBarText} · ${spec.magnificationText}) — ${t(UI_STRINGS.zoomShortcutHint, lang)}`}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSetZoomLevel(lvl);
                }}
                className={`px-2 py-1 rounded-md text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap border ${
                  isInk
                    ? active
                      ? 'bg-[#111113] text-[#fbf9f3] border-[#111113]'
                      : 'bg-transparent border-transparent text-[#242429] hover:bg-[#e8e3d5]'
                    : active
                      ? isCosmic
                        ? 'bg-[#2a0e68] text-white'
                        : 'bg-[#12384a] text-white'
                      : 'bg-transparent border-transparent text-[#9ec4ce] hover:bg-[#0d2635] hover:text-white'
                }`}
                style={active && !isInk ? { borderColor: `${spec.accentColor}99` } : undefined}
              >
                {t(spec.shortLabel, lang)}
              </button>
            );
          })}
        </div>

        {/* Optional Radar Minimap (non-redundant passive spatial radar on desktop) */}
        {settings.showMinimap && (
          <div
            aria-hidden="true"
            className={`hidden sm:block w-24 h-24 rounded-full relative overflow-hidden pointer-events-none ${
              isInk
                ? 'bg-[#fbf9f3]/95 border-2 border-[#111113] shadow-[2px_2px_0_#111113]'
                : isCosmic
                  ? 'bg-[#080320]/90 border border-[#38f2ff]/42'
                  : 'bg-[#071620]/84 border border-[#5cd6c8]/26'
            }`}
          >
            <svg viewBox="-50 -50 100 100" className="w-full h-full">
              <circle
                cx="0"
                cy="0"
                r="46"
                fill="none"
                stroke={isInk ? 'rgba(17,17,19,0.55)' : isCosmic ? 'rgba(56,242,255,0.34)' : 'rgba(92,214,200,0.22)'}
                strokeWidth={isInk ? '1.3' : '1'}
              />
              <circle
                cx="0"
                cy="0"
                r="24"
                fill="none"
                stroke={isInk ? 'rgba(17,17,19,0.28)' : isCosmic ? 'rgba(217,70,239,0.25)' : 'rgba(92,214,200,0.12)'}
                strokeWidth="0.7"
              />
              {worldMode === 'lobby' ? (
                <>
                  {ORGANELLES.map((org, idx) => (
                    <circle
                      key={org.id}
                      cx={org.position.x * 0.195}
                      cy={org.position.z * 0.195}
                      r={Math.max(2.0, org.radius * 0.36)}
                      fill={isInk ? (idx % 2 === 0 ? '#111113' : '#fbf9f3') : org.accentColor}
                      stroke={isInk ? '#111113' : 'none'}
                      strokeWidth={isInk ? '1.0' : '0'}
                      opacity={org.id === 'nucleus' ? 0.95 : 0.82}
                    />
                  ))}
                  <g
                    transform={`translate(${Math.max(-44, Math.min(44, playerPos.x * 0.195))}, ${Math.max(-44, Math.min(44, playerPos.z * 0.195))}) rotate(${(-playerYaw * 180) / Math.PI})`}
                  >
                    <polygon points="0,-5 3.5,4 -3.5,4" fill={isInk ? '#111113' : '#ffffff'} />
                  </g>
                </>
              ) : (
                <>
                  {(() => {
                    const cxWorld = outerSupplyRing ? outerSupplyRing.cx : 0;
                    const czWorld = outerSupplyRing ? outerSupplyRing.cz : -26;
                    const rxWorld = outerSupplyRing ? outerSupplyRing.rx : 22;
                    const rzWorld = outerSupplyRing ? outerSupplyRing.rz : 40;
                    const mapX = (wx: number) =>
                      Math.max(-41, Math.min(41, ((wx - cxWorld) / (rxWorld + 8)) * 38));
                    const mapY = (wz: number) =>
                      Math.max(-41, Math.min(41, ((wz - czWorld) / (rzWorld + 8)) * 40));

                    const stagePolyline = missionStages
                      .map((st) => {
                        const ent = missionEntities.find((e) => e.id === st.targetEntityId);
                        return ent ? `${mapX(ent.position.x).toFixed(1)},${mapY(ent.position.z).toFixed(1)}` : null;
                      })
                      .filter(Boolean)
                      .join(' ');

                    return (
                      <>
                        {/* Glowing elliptical Outer Supply Circle track */}
                        {outerSupplyRing && (
                          <ellipse
                            cx="0"
                            cy="0"
                            rx={(rxWorld / (rxWorld + 8)) * 38}
                            ry={(rzWorld / (rzWorld + 8)) * 40}
                            fill="none"
                            stroke="rgba(52, 211, 153, 0.52)"
                            strokeWidth="1.6"
                            strokeDasharray="3 2"
                          />
                        )}
                        {/* Winding central molecular pathway trace */}
                        {stagePolyline && (
                          <polyline
                            points={stagePolyline}
                            fill="none"
                            stroke="rgba(92, 214, 200, 0.55)"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                        {/* 4 Outer Supply Circle Stations colored by Limiting Factor */}
                        {sideQuestEntities.map((st) => {
                          const fColor = LIMITING_FACTOR_COLORS[st.limitingFactor ?? 'atp'];
                          return (
                            <circle
                              key={st.id}
                              cx={mapX(st.position.x)}
                              cy={mapY(st.position.z)}
                              r={st.completed ? 2.4 : 3.5}
                              fill={st.completed ? '#34d399' : fColor}
                              opacity={st.completed ? 0.55 : 0.96}
                            />
                          );
                        })}
                        {/* Central Mission Pathway Stages */}
                        {missionStages.map((st, idx) => {
                          const ent = missionEntities.find((e) => e.id === st.targetEntityId);
                          const x = ent ? mapX(ent.position.x) : idx % 2 === 0 ? 3 : -3;
                          const y = ent
                            ? mapY(ent.position.z)
                            : 34 - (idx / Math.max(1, missionStages.length - 1)) * 68;
                          const fill =
                            idx < missionStageIndex
                              ? '#34d399'
                              : idx === missionStageIndex
                                ? '#fbbf24'
                                : '#475569';
                          return (
                            <circle
                              key={st.index}
                              cx={x}
                              cy={y}
                              r={idx === missionStageIndex ? 3.8 : 2.3}
                              fill={fill}
                            />
                          );
                        })}
                        {/* Player Arrow / Dot */}
                        <g
                          transform={`translate(${mapX(playerPos.x)}, ${mapY(playerPos.z)}) rotate(${(-playerYaw * 180) / Math.PI})`}
                        >
                          <polygon points="0,-4.5 3,3.5 -3,3.5" fill="#ffffff" />
                        </g>
                      </>
                    );
                  })()}
                </>
              )}
            </svg>
          </div>
        )}

        {/* STATION PROXIMITY READOUT / BIOLOGICAL FEEDBACK / PORTAL PROMPT — tucked cleanly on the right edge below the radar so the center panorama stays 100% unobstructed */}
        {(feedback || reticleTarget || (showNearbyPortalBtn && nearbyOrg)) && (
          <div
            data-testid="station-proximity-stack"
            className="flex flex-col items-end gap-1.5 pointer-events-none max-w-[min(330px,calc(100vw-24px))]"
          >
            {feedback ? (
              <div
                role="status"
                data-testid="biological-feedback"
                className="w-full px-3 py-2 rounded-lg border text-xs leading-snug text-left shadow-lg pointer-events-none"
                style={{
                  backgroundColor: feedback.ok ? 'rgba(6, 36, 36, 0.94)' : 'rgba(46, 16, 22, 0.94)',
                  borderColor: feedback.ok ? 'rgba(52, 211, 153, 0.5)' : 'rgba(248, 113, 113, 0.55)',
                  color: feedback.ok ? '#d1fae5' : '#fee2e2',
                }}
              >
                <div className="font-medium">{t(feedback.message, lang)}</div>
                {feedback.biologyReason && (
                  <div className="text-[11px] opacity-85 mt-0.5">{t(feedback.biologyReason, lang)}</div>
                )}
              </div>
            ) : reticleTarget ? (
              <div
                data-testid="target-readout-bar"
                className={`w-full px-3 py-1.5 rounded-lg text-left shadow-lg pointer-events-none ${
                  isInk
                    ? 'bg-[#fbf9f3]/96 border-2 border-[#111113] shadow-[3px_3px_0_#111113]'
                    : isCosmic
                      ? 'bg-[#0b0426]/92 border'
                      : 'bg-[#071620]/90 border'
                }`}
                style={
                  isInk
                    ? undefined
                    : {
                        borderColor: reticleCue
                          ? `${reticleCue.accentColor}77`
                          : isCosmic
                            ? 'rgba(56,242,255,0.42)'
                            : 'rgba(92,214,200,0.32)',
                      }
                }
              >
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
                  <span className={`font-semibold ${isInk ? 'text-[#111113]' : 'text-[#f0fafb]'}`}>
                    {t(reticleTarget.name, lang)}
                  </span>
                  <span className={isInk ? 'text-[#66666d]' : 'text-[#4a7482]'}>·</span>
                  <span
                    className="font-medium text-[11px]"
                    style={{
                      color: isInk
                        ? '#111113'
                        : reticleCue
                          ? reticleCue.accentColor
                          : isCosmic
                            ? '#67e8f9'
                            : '#8dc7d2',
                    }}
                  >
                    {reticleCue ? t(reticleCue.badge, lang) : t(reticleTarget.stateLabel, lang)}
                  </span>
                </div>
                {!showMobileControls ? (
                  <div className={`text-[10px] mt-0.5 leading-snug ${isInk ? 'text-[#3c3c44]' : isCosmic ? 'text-[#d8b4fe]' : 'text-[#a9d1da]'}`}>
                    {reticleCue ? t(reticleCue.detail, lang) : t(reticleTarget.actionHint, lang)}
                  </div>
                ) : reticleCue ? (
                  <div className={`text-[10px] mt-0.5 leading-snug ${isInk ? 'text-[#3c3c44]' : isCosmic ? 'text-[#d8b4fe]' : 'text-[#a9d1da]'}`}>
                    {t(reticleCue.detail, lang)}
                  </div>
                ) : null}
              </div>
            ) : showNearbyPortalBtn && nearbyOrg ? (
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenPortal(nearbyOrg.id);
                }}
                className={`pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap shadow-lg ${
                  isInk
                    ? 'bg-[#111113] hover:bg-[#27272e] border-2 border-[#111113] text-[#fbf9f3] shadow-[3px_3px_0_#111113]'
                    : isCosmic
                      ? 'bg-[#1a0948]/95 hover:bg-[#2a106e] border border-[#f472ff]/55 text-[#f5f3ff]'
                      : 'bg-[#0d2a38]/94 hover:bg-[#154155] border border-[#5cd6c8]/45 text-[#eff9fb]'
                }`}
              >
                <DoorOpen className={`w-4 h-4 ${isInk ? 'text-[#fbf9f3]' : isCosmic ? 'text-[#38f2ff]' : 'text-[#5cd6c8]'}`} />
                <span>
                  {t(nearbyOrg.name, lang)} · {t(UI_STRINGS.enterPortal, lang)}
                  {!showMobileControls ? ' [E]' : ''}
                </span>
              </button>
            ) : null}
          </div>
        )}
      </div>

      {/* CENTER EXACT (0, 0) MINIMAL RETICLE ONLY — Zero opaque text boxes over the 3D scene */}
      <div
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width="24" height="24">
          <circle
            cx="16"
            cy="16"
            r={reticleTarget ? '10' : '6.5'}
            fill="none"
            stroke={
              reticleCue
                ? reticleCue.accentColor
                : reticleTarget
                  ? reticleTarget.accentColor
                  : 'rgba(218, 245, 248, 0.52)'
            }
            strokeWidth={reticleTarget ? '1.8' : '1.1'}
            strokeDasharray={reticleTarget ? '5 3' : 'none'}
          />
          <circle
            cx="16"
            cy="16"
            r="1.8"
            fill={
              reticleCue
                ? reticleCue.accentColor
                : reticleTarget
                  ? reticleTarget.accentColor
                  : '#ffffff'
            }
          />
        </svg>
      </div>

      {/* BOTTOM-CENTER: Non-overlapping Active Power-Ups Bar + Collapsible Molecular Tool Dock */}
      {!inProblemsMode && (
        <div className="fixed bottom-2.5 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none max-w-[97vw]">
          {activePowerUpEntries.length > 0 && (
            <div
              data-testid="active-powerups-bar"
              className="mb-1.5 flex flex-wrap items-center justify-center gap-1.5 pointer-events-none max-w-[92vw]"
            >
              {activePowerUpEntries.map(({ kind, remainingSec, spec }) => (
                <div
                  key={kind}
                  data-testid={`active-powerup-${kind}`}
                  className="px-2.5 py-0.5 rounded-md bg-[#061824]/94 border shadow-md flex items-center gap-1.5 text-[11px] font-semibold text-white"
                  style={{ borderColor: `${spec.accentColor}aa` }}
                >
                  {kind === 'growth' ? (
                    <Maximize2 className="w-3 h-3 shrink-0" style={{ color: spec.accentColor }} />
                  ) : kind === 'omni_tool' ? (
                    <Wand2 className="w-3 h-3 shrink-0" style={{ color: spec.accentColor }} />
                  ) : (
                    <Gauge className="w-3 h-3 shrink-0" style={{ color: spec.accentColor }} />
                  )}
                  <span style={{ color: spec.accentColor }}>{t(spec.shortLabel, lang)}</span>
                  <span className="font-mono-num text-[10.5px] text-[#e6f7fa] bg-white/10 px-1.5 py-0.25 rounded">
                    {Math.ceil(remainingSec)}s
                  </span>
                </div>
              ))}
            </div>
          )}
          {omniActive && (
            <div className="mb-1 px-2.5 py-0.5 rounded-md bg-[#fbbf24] text-[#05141c] font-display font-bold text-[10px] shadow-md flex items-center gap-1">
              <Wand2 className="w-3 h-3" />
              <span>
                {lang === 'en'
                  ? 'Universal Omni-Tool Active — Any Work Tool [2–6] Succeeds!'
                  : 'Herramienta universal activa — ¡Cualquier herramienta [2–6] sirve!'}
              </span>
            </div>
          )}
          {/* Collapsible Molecular Tool Dock */}
          <div className="flex flex-col items-center pointer-events-auto">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setDockCollapsed((c) => !c);
            }}
            className={`mb-1 px-2.5 py-0.5 rounded-t-md border border-b-0 text-[10px] inline-flex items-center gap-1 cursor-pointer ${
              isInk
                ? 'bg-[#fbf9f3] border-[#111113] text-[#111113] font-semibold hover:bg-[#111113] hover:text-[#fbf9f3]'
                : isCosmic
                  ? 'bg-[#0c0528]/90 border-[#d946ef]/38 text-[#67e8f9] hover:text-white'
                  : 'bg-[#071620]/84 border-[#5cd6c8]/22 text-[#8dc7d2] hover:text-white'
            }`}
          >
            {dockCollapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            <span>{dockCollapsed ? t(UI_STRINGS.showTools, lang) : t(UI_STRINGS.hideTools, lang)}</span>
          </button>

          {!dockCollapsed && (
            <div
              className={`px-1.5 sm:px-2 py-1.5 rounded-xl flex items-center gap-1 sm:gap-1.5 ${
                isInk
                  ? 'bg-[#141418]/96 border-2 border-[#111113] shadow-[3px_3px_0_rgba(17,17,19,0.28)]'
                  : isCosmic
                    ? 'bg-[#0a0424]/92 border border-[#38f2ff]/38'
                    : 'bg-[#071620]/90 border border-[#5cd6c8]/24'
              }`}
            >
              {MOLECULAR_TOOLS.map((tool) => {
                const active = selectedTool === tool.id;
                const isStageRecommended =
                  settings.showNavAssist &&
                  worldMode === 'mission' &&
                  stepGuidance?.requiredTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    tabIndex={-1}
                    aria-pressed={active}
                    aria-label={`[${tool.keyHint}] ${t(tool.name, lang)} — ${t(tool.role, lang)}`}
                    title={`${t(tool.name, lang)} — ${t(tool.role, lang)}`}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSelectTool(tool.id);
                    }}
                    className={`px-2 sm:px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 border ${
                      isInk
                        ? active
                          ? 'bg-[#fbf9f3] border-[#fbf9f3] text-[#111113] font-semibold'
                          : isStageRecommended
                            ? 'bg-[#2a2a30] border-[#fbf9f3]/80 text-[#fbf9f3]'
                            : 'bg-transparent border-transparent text-[#d6d2c6] hover:bg-[#26262c] hover:text-white'
                        : active
                          ? isCosmic
                            ? 'bg-[#2a0e68] border-[#38f2ff]/80 text-white'
                            : 'bg-[#12384a] border-[#5cd6c8]/75 text-white'
                          : isStageRecommended
                            ? 'bg-[#1c2b26] border-[#f5b942]/75 text-[#fde68a] hover:bg-[#243832]'
                            : 'bg-transparent border-transparent text-[#9ec4ce] hover:bg-[#0d2635] hover:text-white'
                    }`}
                  >
                    <span
                      className={`font-mono-num text-[10px] ${
                        isInk
                          ? active
                            ? 'text-[#111113] font-bold'
                            : 'text-[#d6d2c6]'
                          : isStageRecommended && !active
                            ? 'text-[#fbbf24] font-semibold'
                            : isCosmic
                              ? 'text-[#38f2ff]'
                              : 'text-[#7ddcd1]'
                      }`}
                    >
                      {tool.keyHint}
                    </span>
                    {renderToolIcon(tool.id, isInk ? (active ? '#111113' : '#f6f3ea') : tool.color)}
                    <span className="text-xs font-medium leading-tight whitespace-nowrap hidden xl:inline">
                      {t(tool.name, lang)}
                    </span>
                  </button>
                );
              })}

              {/* Desktop Interact / Scan buttons — hidden when mobile touch buttons are active so controls never duplicate */}
              {!showMobileControls && (
                <div
                  className={`hidden md:flex items-center gap-1.5 pl-2 ml-1 border-l ${
                    isInk ? 'border-[#fbf9f3]/30' : isCosmic ? 'border-[#d946ef]/35' : 'border-[#5cd6c8]/20'
                  }`}
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onTriggerInteract();
                    }}
                    className={`px-3 py-1.5 rounded-lg font-semibold text-xs whitespace-nowrap cursor-pointer ${
                      isInk
                        ? 'bg-[#fbf9f3] hover:bg-[#e7e2d4] text-[#111113]'
                        : isCosmic
                          ? 'bg-[#d946ef] hover:bg-[#e879f9] text-[#08021c]'
                          : 'bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d]'
                    }`}
                  >
                    {t(UI_STRINGS.interactPrompt, lang)} [E]
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onTriggerInspect();
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs whitespace-nowrap cursor-pointer border ${
                      isInk
                        ? 'bg-[#222228] hover:bg-[#32323a] text-[#fbf9f3] border-[#fbf9f3]/40'
                        : isCosmic
                          ? 'bg-[#17093e] hover:bg-[#271066] text-[#f3e8ff] border-[#38f2ff]/38'
                          : 'bg-[#0f2938] hover:bg-[#173c51] text-[#d8f1f5] border-[#5cd6c8]/25'
                    }`}
                  >
                    {t(UI_STRINGS.inspectPrompt, lang)}
                  </button>
                </div>
              )}
            </div>
          )}

          {!dockCollapsed && !showMobileControls && (
            <div
              className={`hidden sm:flex items-center gap-2 mt-1 text-[11px] hud-text-shadow ${
                isInk ? 'text-[#1c1c20] font-medium' : isCosmic ? 'text-[#d8b4fe]' : 'text-[#9ec4ce]'
              }`}
            >
              {(() => {
                const cur = MOLECULAR_TOOLS.find((m) => m.id === selectedTool);
                return cur ? (
                  <span>
                    <strong className={`font-semibold ${isInk ? 'text-[#111113]' : 'text-[#eff9fb]'}`}>
                      {t(cur.name, lang)}
                    </strong>{' '}
                    · {t(cur.role, lang)}
                  </span>
                ) : null;
              })()}
              {!pointerLocked && (
                <>
                  <span className={isInk ? 'text-[#55555c]' : 'text-[#4a7482]'}>·</span>
                  <span className={`inline-flex items-center gap-1 ${isInk ? 'text-[#28282e]' : isCosmic ? 'text-[#a5f3fc]' : 'text-[#8ab4be]'}`}>
                    <Compass className={`w-3 h-3 ${isInk ? 'text-[#111113]' : isCosmic ? 'text-[#38f2ff]' : 'text-[#5cd6c8]'}`} />
                    {t(UI_STRINGS.clickToLock, lang)}
                  </span>
                </>
              )}
            </div>
          )}
        </div>
        </div>
      )}

      {/* MAGNIFICATION WARP TRANSITION OVERLAY */}
      {transitionBanner && (
        <div
          className="fixed inset-0 z-40 flex flex-col items-center justify-center pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at center, rgba(45,181,163,0.28) 0%, rgba(5,16,24,0.96) 70%)',
          }}
        >
          <div className="w-16 h-16 rounded-full border-2 border-[#5cd6c8] mb-4 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border border-[#f5b942]" />
          </div>
          <p className="font-display text-lg md:text-2xl font-semibold text-[#eaf6f8] tracking-wide">
            {transitionBanner}
          </p>
        </div>
      )}
    </div>
  );
};
