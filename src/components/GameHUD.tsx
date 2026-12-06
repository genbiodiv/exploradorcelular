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
  HelpCircle,
  Compass,
  DoorOpen,
} from 'lucide-react';
import type {
  CellularDynamicsState,
  GameSettings,
  InspectedTarget,
  InteractionFeedback,
  LocalizedText,
  MissionStageDef,
  MolecularToolId,
  MoleculeEntity,
  OrganelleId,
  Vec3,
  WorldMode,
} from '../types/game';
import type { ProjectedLabel } from '../three/CellWorldRenderer';
import { MOLECULAR_TOOLS, UI_STRINGS, t } from '../i18n/translations';
import { ORGANELLES } from '../data/organelles';
import {
  computeMissionStepGuidance,
  computeRelativeBearing,
  evaluateReticleCue,
  formatDistanceLabel,
} from '../engine/guidance';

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
  missionCompleted: boolean;
  waypointOrganelleId: OrganelleId | null;
  feedback: InteractionFeedback | null;
  transitionBanner: string | null;
  onSelectTool: (tool: MolecularToolId) => void;
  onOpenMap: () => void;
  onOpenJournal: () => void;
  onOpenAtlas: () => void;
  onOpenSettings: () => void;
  onOpenPause: () => void;
  onRecenter: () => void;
  onOpenPortal: (id: OrganelleId) => void;
  onTriggerInteract: () => void;
  onTriggerInspect: () => void;
  onJumpCheckpoint: () => void;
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
  missionCompleted,
  waypointOrganelleId,
  feedback,
  transitionBanner,
  onSelectTool,
  onOpenMap,
  onOpenJournal,
  onOpenAtlas,
  onOpenSettings,
  onOpenPause,
  onRecenter,
  onOpenPortal,
  onTriggerInteract,
  onTriggerInspect,
  onJumpCheckpoint,
}) => {
  const lang = settings.language;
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
          activeStageEntity?.name
        )
      : null;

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

  return (
    <div className="fixed inset-0 z-10 pointer-events-none ui-scaled">
      {/* World-projected Organelle Labels in Cell Lobby */}
      {worldMode === 'lobby' &&
        settings.showOrganelleLabels &&
        organelleLabels.map((lbl) => {
          if (!lbl.visible) return null;
          const org = ORGANELLES.find((o) => o.id === lbl.id);
          if (!org) return null;
          return (
            <div
              key={lbl.id}
              className="fixed -translate-x-1/2 -translate-y-full pointer-events-none"
              style={{
                left: `${Math.round(lbl.x)}px`,
                top: `${Math.round(lbl.y)}px`,
              }}
            >
              <div className="text-[11px] font-medium text-[#e6f7fa] hud-text-shadow whitespace-nowrap flex items-center gap-1.5">
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: org.accentColor }}
                />
                <span>{t(org.name, lang)}</span>
                <span className="font-mono-num text-[10px] text-[#8dc7d2]">
                  {Math.round(lbl.distance)}µm
                </span>
              </div>
            </div>
          );
        })}

      {/* TOP-LEFT: Minimal Mission Objective, Step-by-Step Advancement Guide & Cellular Dynamics */}
      <div className="fixed top-13 left-2.5 right-2.5 sm:top-4 sm:left-4 sm:right-auto sm:max-w-[390px] flex flex-col gap-1.5 sm:gap-2 pointer-events-auto">
        <div
          className="px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-lg bg-[#071620]/90 border border-[#5cd6c8]/24"
          data-testid="mission-guide-card"
        >
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#7ddcd1] font-medium">
            <span className="whitespace-nowrap">
              {worldMode === 'lobby'
                ? t(UI_STRINGS.cellLobby, lang)
                : `${t(missionTitle, lang)} · ${t(UI_STRINGS.stage, lang)} ${missionStageIndex + 1} / ${missionStages.length}`}
            </span>
            {worldMode === 'mission' && activeStage && (
              <span className="text-[#a9d1da] truncate">{t(activeStage.compartment, lang)}</span>
            )}
            {worldMode === 'lobby' && lobbyGuideOrg && lobbyBearing && (
              <span className="text-[#a9d1da] font-mono-num whitespace-nowrap">
                {lobbyBearing.arrow} {t(lobbyGuideOrg.name, lang)} · {formatDistanceLabel(lobbyBearing.distance, lang)}
              </span>
            )}
          </div>

          <div className="text-xs sm:text-sm font-semibold text-[#eff9fb] mt-1 leading-snug">
            {worldMode === 'lobby'
              ? missionCompleted
                ? t(UI_STRINGS.lobbyObjectiveDone, lang)
                : t(UI_STRINGS.lobbyObjectiveIdle, lang)
              : activeStage
                ? t(activeStage.title, lang)
                : ''}
          </div>

          {/* Lobby actionable next-step cue */}
          {worldMode === 'lobby' && (
            <div className="mt-1.5 pt-1.5 border-t border-[#5cd6c8]/14 text-[11px] text-[#bfe3eb] leading-snug">
              <span className="text-[#f5b942] font-medium mr-1">
                {t(UI_STRINGS.howToAdvance, lang)}:
              </span>
              {nearbyOrg
                ? t(UI_STRINGS.lobbyNextStepNear, lang)
                : t(UI_STRINGS.lobbyNextStepIdle, lang)}
            </div>
          )}

          {/* Mission actionable step-by-step advancement panel */}
          {worldMode === 'mission' && activeStage && stepGuidance && (
            <div className="mt-1.5 pt-1.5 border-t border-[#5cd6c8]/15 space-y-1.5 text-[11px]">
              {/* Live Target Location + Required Tool Status Row */}
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <div className="text-[#cbe9ef] min-w-0 truncate">
                  <span className="text-[#7daab5] mr-1">{t(UI_STRINGS.targetStation, lang)}:</span>
                  <span className="font-mono-num text-[#fbbf24] mr-1">
                    {stepGuidance.bearing.arrow} {formatDistanceLabel(stepGuidance.bearing.distance, lang)}
                  </span>
                  <span className="text-[#eff9fb] font-medium">
                    {t(stepGuidance.targetName, lang)}
                  </span>
                </div>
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
                    · {stepGuidance.atpCost} ATP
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

              {/* Plain-language immediate action instruction */}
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

              {/* Quick utility actions: Biology Guide, Face Target [R], Checkpoint */}
              <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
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
                    onRecenter();
                  }}
                  className="text-[#7ddcd1] hover:text-white cursor-pointer whitespace-nowrap"
                >
                  {t(UI_STRINGS.faceTarget, lang)}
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
            <div className="mt-2 pt-2 border-t border-[#5cd6c8]/15 space-y-1.5 text-xs leading-snug">
              <p className="text-[#fde68a]">{t(activeStage.hint, lang)}</p>
              <p className="text-[#a9d1da]">
                <span className="text-[#5cd6c8] font-medium mr-1">
                  {t(UI_STRINGS.whyItMatters, lang)}:
                </span>
                {t(activeStage.biologyNote, lang)}
              </p>
            </div>
          )}
        </div>

        {/* Compact Cellular Dynamics Strip (ATP, Folding, Signaling, Stress) */}
        <div
          className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg bg-[#071620]/84 border border-[#5cd6c8]/18 grid grid-cols-4 gap-2 text-[11px]"
          data-testid="cellular-status-strip"
        >
          {[
            { label: t(UI_STRINGS.atp, lang), val: cellular.atp, color: '#fbbf24' },
            { label: t(UI_STRINGS.foldingCap, lang), val: cellular.foldingCapacity, color: '#a78bfa' },
            { label: t(UI_STRINGS.signaling, lang), val: cellular.signalingActivity, color: '#38bdf8' },
            { label: t(UI_STRINGS.stress, lang), val: cellular.cellularStress, color: cellular.cellularStress > 55 ? '#f87171' : '#34d399' },
          ].map((m) => (
            <div key={m.label} className="min-w-0">
              <div className="flex items-center justify-between gap-1 text-[10px] text-[#9ec4ce]">
                <span className="truncate">{m.label}</span>
                <span className="font-mono-num text-[#eff9fb] shrink-0">{Math.round(m.val)}</span>
              </div>
              <div className="h-1.5 mt-1 rounded-full bg-[#0f2938] overflow-hidden">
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

      {/* TOP-RIGHT: Compact Utility Buttons + Optional FPS + Optional Minimap */}
      <div className="fixed top-2 right-2.5 sm:top-4 sm:right-4 flex flex-col items-end gap-2 pointer-events-auto">
        <div className="flex items-center gap-1 sm:gap-1.5">
          {settings.showFps && (
            <div className="px-2 py-1 rounded-md bg-[#071620]/88 border border-[#5cd6c8]/20 font-mono-num text-[11px] text-[#7ddcd1]">
              {fps} FPS · {Math.round(effectiveScale * 100)}%
            </div>
          )}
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
                className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-lg bg-[#071620]/88 hover:bg-[#133245] border border-[#5cd6c8]/22 flex items-center justify-center text-[#d8f1f5] transition-colors cursor-pointer"
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        {/* Optional Radar Minimap */}
        {settings.showMinimap && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={t(UI_STRINGS.map, lang)}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenMap();
            }}
            className="hidden sm:block w-28 h-28 rounded-full bg-[#071620]/86 border border-[#5cd6c8]/28 relative overflow-hidden cursor-pointer hover:border-[#5cd6c8]/60 transition-colors"
          >
            <svg viewBox="-50 -50 100 100" className="w-full h-full">
              <circle cx="0" cy="0" r="46" fill="none" stroke="rgba(92,214,200,0.22)" strokeWidth="1" />
              <circle cx="0" cy="0" r="24" fill="none" stroke="rgba(92,214,200,0.12)" strokeWidth="0.7" />
              {worldMode === 'lobby' ? (
                <>
                  {ORGANELLES.map((org) => (
                    <circle
                      key={org.id}
                      cx={org.position.x * 1.02}
                      cy={org.position.z * 1.02}
                      r={Math.max(2.4, org.radius * 0.6)}
                      fill={org.accentColor}
                      opacity={org.id === 'nucleus' ? 0.95 : 0.72}
                    />
                  ))}
                  <g
                    transform={`translate(${playerPos.x * 1.02}, ${playerPos.z * 1.02}) rotate(${(-playerYaw * 180) / Math.PI})`}
                  >
                    <polygon points="0,-5 3.5,4 -3.5,4" fill="#ffffff" />
                  </g>
                </>
              ) : (
                <>
                  {(() => {
                    const maxIdx = Math.max(1, missionStages.length - 1);
                    const minZ = Math.min(...missionEntities.map((e) => e.position.z), -60);
                    const zSpan = Math.max(40, 12 - minZ);
                    return (
                      <>
                        {missionStages.map((st, idx) => {
                          const ent = missionEntities.find((e) => e.id === st.targetEntityId);
                          const y = ent
                            ? Math.max(-38, Math.min(38, 38 - ((10 - ent.position.z) / zSpan) * 76))
                            : 38 - (idx / maxIdx) * 76;
                          const x = ent
                            ? Math.max(-34, Math.min(34, ent.position.x * 1.45))
                            : idx % 2 === 0
                              ? 4
                              : -4;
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
                              r={idx === missionStageIndex ? 4 : 2.6}
                              fill={fill}
                            />
                          );
                        })}
                        <circle
                          cx={Math.max(-34, Math.min(34, playerPos.x * 1.45))}
                          cy={Math.max(-38, Math.min(38, 38 - ((10 - playerPos.z) / zSpan) * 76))}
                          r="3.2"
                          fill="#ffffff"
                        />
                      </>
                    );
                  })()}
                </>
              )}
            </svg>
          </button>
        )}
      </div>

      {/* CENTER EXACT (0, 0) INTERACTION CROSSHAIR & SMART CONTEXT TOOLTIP */}
      <div
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center"
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width="28" height="28">
          <circle
            cx="16"
            cy="16"
            r={reticleTarget ? '11' : '7'}
            fill="none"
            stroke={
              reticleCue
                ? reticleCue.accentColor
                : reticleTarget
                  ? reticleTarget.accentColor
                  : 'rgba(218, 245, 248, 0.62)'
            }
            strokeWidth={reticleTarget ? '1.8' : '1.2'}
            strokeDasharray={reticleTarget ? '6 3' : 'none'}
          />
          <circle
            cx="16"
            cy="16"
            r="2"
            fill={
              reticleCue
                ? reticleCue.accentColor
                : reticleTarget
                  ? reticleTarget.accentColor
                  : '#ffffff'
            }
          />
        </svg>

        {reticleTarget && (
          <div
            className="mt-2 px-3 py-1.5 rounded-md bg-[#071620]/94 border text-center max-w-xs"
            style={{
              borderColor: reticleCue ? `${reticleCue.accentColor}66` : 'rgba(92,214,200,0.28)',
            }}
          >
            <div className="text-xs font-semibold text-[#f0fafb] whitespace-nowrap">
              {t(reticleTarget.name, lang)}
            </div>
            {reticleCue ? (
              <>
                <div
                  className="text-[11px] font-semibold mt-0.5"
                  style={{ color: reticleCue.accentColor }}
                >
                  {t(reticleCue.badge, lang)}
                </div>
                <div className="text-[10px] text-[#cbe9ef] mt-0.5 leading-snug">
                  {t(reticleCue.detail, lang)}
                </div>
              </>
            ) : (
              <>
                <div className="text-[11px] text-[#8dc7d2] mt-0.5">
                  {t(reticleTarget.stateLabel, lang)}
                  {reticleTarget.targetingSignal && reticleTarget.targetingSignal !== 'none'
                    ? ` · ${reticleTarget.targetingSignal.replace(/_/g, ' ')}`
                    : ''}
                </div>
                <div className="text-[10px] text-[#f5b942] mt-0.5">
                  {t(reticleTarget.actionHint, lang)}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* TRANSIENT BIOLOGICAL FEEDBACK TOAST (Clears mobile thumb controls by anchoring in upper-mid on <md) */}
      {feedback && (
        <div
          role="status"
          data-testid="biological-feedback"
          className="fixed left-1/2 -translate-x-1/2 top-64 md:top-auto md:bottom-28 max-w-lg w-[92vw] px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm leading-snug pointer-events-none"
          style={{
            backgroundColor: feedback.ok ? 'rgba(6, 36, 36, 0.94)' : 'rgba(46, 16, 22, 0.94)',
            borderColor: feedback.ok ? 'rgba(52, 211, 153, 0.5)' : 'rgba(248, 113, 113, 0.55)',
            color: feedback.ok ? '#d1fae5' : '#fee2e2',
          }}
        >
          <div className="font-medium">{t(feedback.message, lang)}</div>
          {feedback.biologyReason && (
            <div className="text-xs opacity-85 mt-1">{t(feedback.biologyReason, lang)}</div>
          )}
        </div>
      )}

      {/* NEARBY ORGANELLE PORTAL ACTION PROMPT (Lobby Only) */}
      {worldMode === 'lobby' && nearbyOrg && (
        <div className="fixed left-1/2 -translate-x-1/2 bottom-24 md:bottom-24 pointer-events-auto">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenPortal(nearbyOrg.id);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0d2a38]/94 hover:bg-[#154155] border border-[#5cd6c8]/45 text-xs sm:text-sm font-medium text-[#eff9fb] cursor-pointer whitespace-nowrap shadow-lg"
          >
            <DoorOpen className="w-4 h-4 text-[#5cd6c8]" />
            <span>
              {t(nearbyOrg.name, lang)} · {t(UI_STRINGS.enterPortal, lang)} [E]
            </span>
          </button>
        </div>
      )}

      {/* BOTTOM-CENTER COLLAPSIBLE MOLECULAR TOOL DOCK (Zero horizontal clipping on desktop & 390px mobile) */}
      <div className="fixed bottom-2.5 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-auto max-w-[97vw]">
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            setDockCollapsed((c) => !c);
          }}
          className="mb-1 px-2.5 py-0.5 rounded-t-md bg-[#071620]/84 border border-b-0 border-[#5cd6c8]/22 text-[10px] text-[#8dc7d2] hover:text-white inline-flex items-center gap-1 cursor-pointer"
        >
          {dockCollapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          <span>{dockCollapsed ? t(UI_STRINGS.showTools, lang) : t(UI_STRINGS.hideTools, lang)}</span>
        </button>

        {!dockCollapsed && (
          <div className="px-1.5 sm:px-2 py-1.5 rounded-xl bg-[#071620]/90 border border-[#5cd6c8]/24 flex items-center gap-1 sm:gap-1.5">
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
                    active
                      ? 'bg-[#12384a] border-[#5cd6c8]/75 text-white'
                      : isStageRecommended
                        ? 'bg-[#1c2b26] border-[#f5b942]/75 text-[#fde68a] hover:bg-[#243832]'
                        : 'bg-transparent border-transparent text-[#9ec4ce] hover:bg-[#0d2635] hover:text-white'
                  }`}
                >
                  <span
                    className={`font-mono-num text-[10px] ${
                      isStageRecommended && !active ? 'text-[#fbbf24] font-semibold' : 'text-[#7ddcd1]'
                    }`}
                  >
                    {tool.keyHint}
                  </span>
                  {renderToolIcon(tool.id, tool.color)}
                  <span className="text-xs font-medium leading-tight whitespace-nowrap hidden xl:inline">
                    {t(tool.name, lang)}
                  </span>
                </button>
              );
            })}

            {/* Quick desktop interact/scan buttons for click-and-drag players */}
            <div className="hidden md:flex items-center gap-1.5 pl-2 ml-1 border-l border-[#5cd6c8]/20">
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onTriggerInteract();
                }}
                className="px-3 py-1.5 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] font-semibold text-xs whitespace-nowrap cursor-pointer"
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
                className="px-2.5 py-1.5 rounded-lg bg-[#0f2938] hover:bg-[#173c51] text-[#d8f1f5] text-xs whitespace-nowrap cursor-pointer border border-[#5cd6c8]/25"
              >
                {t(UI_STRINGS.inspectPrompt, lang)}
              </button>
            </div>
          </div>
        )}

        {!dockCollapsed && (
          <div className="hidden sm:flex items-center gap-2 mt-1 text-[11px] text-[#9ec4ce] hud-text-shadow">
            {(() => {
              const cur = MOLECULAR_TOOLS.find((m) => m.id === selectedTool);
              return cur ? (
                <span>
                  <strong className="text-[#eff9fb] font-medium">{t(cur.name, lang)}</strong> ·{' '}
                  {t(cur.role, lang)}
                </span>
              ) : null;
            })()}
            {!pointerLocked && (
              <>
                <span className="text-[#4a7482]">·</span>
                <span className="inline-flex items-center gap-1 text-[#8ab4be]">
                  <Compass className="w-3 h-3 text-[#5cd6c8]" />
                  {t(UI_STRINGS.clickToLock, lang)}
                </span>
              </>
            )}
          </div>
        )}
      </div>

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
