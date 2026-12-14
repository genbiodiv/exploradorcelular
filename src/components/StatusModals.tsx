import React from 'react';
import { Play, Sliders, Compass, Home, RotateCcw, ArrowLeft, Award, BookMarked, Sparkles, GraduationCap, Film, Zap } from 'lucide-react';
import type { Language, LocalizedText, WorldMode } from '../types/game';
import { UI_STRINGS, t } from '../i18n/translations';
import { MOLECULAR_ATLAS } from '../data/molecules';
import { getMissionBlueprint, PLAYABLE_MISSION_LIST } from '../data/missionRegistry';
import { getMissionReward } from '../data/rewardsTrove';
import { getNarrativeProgressBeat } from '../data/narrative';
import { TUTORIAL_MISSION_ID } from '../data/missionTutorial';
import { OXIDATION_RUN_MISSION_ID } from '../data/missionOxidationRun';
import { RelicEmblem } from './RelicEmblem';

interface PauseModalProps {
  open: boolean;
  lang: Language;
  worldMode: WorldMode;
  onResume: () => void;
  onOpenSettings: () => void;
  onOpenCalibration: () => void;
  onRestartMission: () => void;
  onStartTutorial?: () => void;
  onStartVideoMode?: () => void;
  onReturnToLobby: () => void;
  onReturnToTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  open,
  lang,
  worldMode,
  onResume,
  onOpenSettings,
  onOpenCalibration,
  onRestartMission,
  onStartTutorial,
  onStartVideoMode,
  onReturnToLobby,
  onReturnToTitle,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label={t(UI_STRINGS.pause, lang)}
      className="fixed inset-0 z-30 bg-[#040e16]/85 flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bio-scroll rounded-xl bg-[#081a26] border border-[#5cd6c8]/30 p-6 space-y-5">
        <div>
          <div className="text-xs text-[#7ddcd1] font-medium">
            {worldMode === 'lobby' ? t(UI_STRINGS.cellLobby, lang) : t(UI_STRINGS.activeMission, lang)}
          </div>
          <h2 className="font-display text-2xl font-bold text-white mt-0.5">
            {t(UI_STRINGS.pause, lang)}
          </h2>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3 px-4 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>{t(UI_STRINGS.resume, lang)}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full py-2.5 px-4 rounded-lg bg-[#0f2938] hover:bg-[#173c51] border border-[#5cd6c8]/20 text-sm font-medium text-[#eaf6f8] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sliders className="w-4 h-4 text-[#5cd6c8]" />
            <span>{t(UI_STRINGS.settings, lang)}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCalibration}
            className="w-full py-2.5 px-4 rounded-lg bg-[#0f2938] hover:bg-[#173c51] border border-[#5cd6c8]/20 text-sm font-medium text-[#eaf6f8] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-[#fbbf24]" />
            <span>{t(UI_STRINGS.sensorCalibration, lang)}</span>
          </button>

          {onStartVideoMode && (
            <button
              type="button"
              data-testid="pause-video-mode-btn"
              onClick={onStartVideoMode}
              className="w-full py-2.5 px-4 rounded-lg bg-[#102e42] hover:bg-[#19445f] border border-[#fbbf24]/40 text-sm font-medium text-[#fef3c7] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Film className="w-4 h-4 text-[#fbbf24]" />
              <span>{lang === 'en' ? 'Autonomous Video Mode' : 'Modo Video automático'}</span>
            </button>
          )}

          {worldMode === 'lobby' && onStartTutorial && (
            <button
              type="button"
              data-testid="pause-tutorial-btn"
              onClick={onStartTutorial}
              className="w-full py-2.5 px-4 rounded-lg bg-[#0f2938] hover:bg-[#173c51] border border-[#34d399]/35 text-sm font-medium text-[#eaf6f8] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-[#34d399]" />
              <span>{t(UI_STRINGS.startTutorial, lang)}</span>
            </button>
          )}

          {worldMode === 'mission' && (
            <>
              <button
                type="button"
                onClick={onRestartMission}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0f2938] hover:bg-[#173c51] border border-[#5cd6c8]/20 text-sm font-medium text-[#eaf6f8] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#8dc7d2]" />
                <span>{t(UI_STRINGS.restartMission, lang)}</span>
              </button>
              <button
                type="button"
                onClick={onReturnToLobby}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0f2938] hover:bg-[#173c51] border border-[#5cd6c8]/20 text-sm font-medium text-[#eaf6f8] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#5cd6c8]" />
                <span>{t(UI_STRINGS.returnToLobby, lang)}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onReturnToTitle}
            className="w-full py-2.5 px-4 rounded-lg bg-transparent hover:bg-[#0f2938] border border-[#5cd6c8]/15 text-sm text-[#9ec4ce] hover:text-white inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>{t(UI_STRINGS.returnToTitle, lang)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface MissionCompleteModalProps {
  open: boolean;
  lang: Language;
  missionId: string;
  validAttempts: number;
  totalAttempts: number;
  discoveredCount: number;
  completedMissionCount?: number;
  allCollected?: boolean;
  pendingMissionTitle?: LocalizedText | null;
  onContinuePendingMission?: () => void;
  onReturnToLobby: () => void;
  onReplay: () => void;
  onReplayAnimation?: () => void;
  onOpenTrove: (tab?: 'inventory' | 'concepts') => void;
  onTriggerCellDivision?: () => void;
}

export const MissionCompleteModal: React.FC<MissionCompleteModalProps> = ({
  open,
  lang,
  missionId,
  validAttempts,
  totalAttempts,
  discoveredCount,
  completedMissionCount = 1,
  allCollected = false,
  pendingMissionTitle = null,
  onContinuePendingMission,
  onReturnToLobby,
  onReplay,
  onReplayAnimation,
  onOpenTrove,
  onTriggerCellDivision,
}) => {
  if (!open) return null;
  const isTutorial = missionId === TUTORIAL_MISSION_ID;
  const isOxidationRun = missionId === OXIDATION_RUN_MISSION_ID;
  const blueprint = getMissionBlueprint(missionId);
  const reward = getMissionReward(missionId);
  const totalStages = blueprint.stages.length;
  const accuracy = totalAttempts > 0 ? Math.round((validAttempts / totalAttempts) * 100) : 100;
  const narrativeBeat = getNarrativeProgressBeat(
    completedMissionCount,
    PLAYABLE_MISSION_LIST.length,
    allCollected
  );

  return (
    <div
      role="dialog"
      data-testid="mission-complete-modal"
      aria-label={t(blueprint.title, lang)}
      className="fixed inset-0 z-40 bg-[#040e16]/88 flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bio-scroll rounded-xl bg-[#081a26] border border-[#34d399]/45 p-6 md:p-8 space-y-5">
        <div>
          <div className="text-xs font-medium text-[#34d399]">
            {isTutorial
              ? t(UI_STRINGS.tutorialBadge, lang)
              : isOxidationRun
                ? lang === 'en'
                  ? 'Energy-Aware Mode · 100% Mitochondrial Charge Complete'
                  : 'Modo Energía · Carga mitocondrial al 100 % completada'
                : t(blueprint.subtitle, lang)}
          </div>
          <h2 className="font-display text-3xl font-extrabold text-white mt-1">
            {t(blueprint.title, lang)} — {t(UI_STRINGS.completed, lang)}
          </h2>
        </div>

        {isOxidationRun && (
          <div
            data-testid="oxidation-charged-banner"
            className="rounded-lg bg-[#231b09] border border-[#fbbf24]/55 px-4 py-3 flex items-center gap-3 text-xs text-[#fef3c7]"
          >
            <Zap className="w-5 h-5 text-[#fbbf24] shrink-0" />
            <div className="leading-relaxed">
              <strong className="text-white block">
                {lang === 'en'
                  ? 'Cellular Energy Reserve: 100% Charged!'
                  : '¡Reserva de energía celular cargada al 100 %!'}
              </strong>
              <span>
                {pendingMissionTitle
                  ? lang === 'en'
                    ? `You are ready to launch "${t(pendingMissionTitle, lang)}" right now, or return to the Cell Lobby.`
                    : `Ya puedes iniciar «${t(pendingMissionTitle, lang)}» ahora mismo o volver al interior de la célula.`
                  : lang === 'en'
                    ? 'Return to the Cell Lobby and launch any cellular mission with full energy.'
                    : 'Vuelve al interior de la célula e inicia cualquier misión con energía completa.'}
              </span>
            </div>
          </div>
        )}

        {/* Acquired Inventory Relic & Concept Trove Addition */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wide text-[#fbbf24]">
            {t(UI_STRINGS.rewardsAcquired, lang)}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              className="p-3.5 rounded-lg bg-[#0b2332] border flex items-start gap-3"
              style={{ borderColor: `${reward.relic.accentColor}55` }}
            >
              <div
                className="w-13 h-13 rounded-xl flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: `${reward.relic.accentColor}1a`,
                  borderColor: `${reward.relic.accentColor}66`,
                }}
              >
                <RelicEmblem relic={reward.relic} size={44} unlocked={true} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase text-[#fbbf24]">
                  <Award className="w-3 h-3" />
                  <span>{lang === 'en' ? 'Added to Inventory' : 'Añadido a tu colección'}</span>
                </div>
                <div className="font-display text-sm font-bold text-white mt-0.5">
                  {t(reward.relic.name, lang)}
                </div>
                <p className="text-[11px] text-[#bfe3eb] leading-snug mt-0.5">
                  {t(reward.relic.biologicalPower, lang)}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#0b2332] border border-[#5cd6c8]/35 flex items-start gap-2.5">
              <BookMarked className="w-4 h-4 text-[#5cd6c8] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase text-[#7ddcd1]">
                  {lang === 'en' ? 'Added to Concept Trove' : 'Añadido a conceptos clave'}
                </div>
                <div className="font-display text-sm font-bold text-white mt-0.5">
                  {t(reward.concept.title, lang)}
                </div>
                <p className="text-[11px] text-[#bfe3eb] leading-snug mt-0.5 line-clamp-3">
                  {t(reward.concept.corePrinciple, lang)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Mastery metrics (rewards biological understanding rather than speed) */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3.5 rounded-lg bg-[#0c2433] border border-[#5cd6c8]/18">
            <div className="text-[11px] text-[#8dc7d2]">{t(UI_STRINGS.stagesMetric, lang)}</div>
            <div className="font-display font-mono-num text-2xl font-bold text-[#34d399] mt-1">
              {totalStages} / {totalStages}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#0c2433] border border-[#5cd6c8]/18">
            <div className="text-[11px] text-[#8dc7d2]">{t(UI_STRINGS.accuracyMetric, lang)}</div>
            <div className="font-display font-mono-num text-2xl font-bold text-[#fbbf24] mt-1">
              {accuracy}%
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#0c2433] border border-[#5cd6c8]/18">
            <div className="text-[11px] text-[#8dc7d2]">{t(UI_STRINGS.atlasMetric, lang)}</div>
            <div className="font-display font-mono-num text-2xl font-bold text-[#38bdf8] mt-1">
              {discoveredCount} / {MOLECULAR_ATLAS.length}
            </div>
          </div>
        </div>

        {/* Biological relationships explanation */}
        <div className="pt-4 border-t border-[#5cd6c8]/18 space-y-2">
          <h3 className="font-display text-base font-semibold text-[#7ddcd1]">
            {t(UI_STRINGS.synthesisHeading, lang)}
          </h3>
          <p className="text-sm text-[#d4ecf0] leading-relaxed">
            {t(blueprint.completionSummary, lang)}
          </p>
        </div>

        {/* Overarching Cell-Life Narrative Progress toward Final Mission: Cell Division */}
        <div
          data-testid="complete-narrative-progress"
          className="rounded-lg bg-[#0b2333] border border-[#fbbf24]/35 px-4 py-3 space-y-2"
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#fbbf24] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{narrativeBeat.phaseLabel[lang]}</span>
            </span>
            <span className="font-mono-num text-[#7ddcd1]">
              {narrativeBeat.completedCount} / {narrativeBeat.totalMissions}{' '}
              {lang === 'en' ? 'toward Cell Division' : 'hacia la división celular'}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[#071620] overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${Math.max(5, narrativeBeat.progressPct)}%`,
                backgroundColor: narrativeBeat.readyForFinalMission ? '#34d399' : '#fbbf24',
              }}
            />
          </div>
          <p className="text-xs text-[#d4ecf0] leading-relaxed">
            <strong className="text-white">{narrativeBeat.headline[lang]}</strong>{' '}
            {narrativeBeat.detail[lang]}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          {isOxidationRun && pendingMissionTitle && onContinuePendingMission && (
            <button
              type="button"
              data-testid="complete-launch-pending-mission-btn"
              onClick={onContinuePendingMission}
              className="px-6 py-3 rounded-lg bg-[#fbbf24] hover:bg-[#fcd34d] text-[#04171d] font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <Zap className="w-4 h-4" />
              <span>
                {lang === 'en'
                  ? `Launch: ${t(pendingMissionTitle, lang)}`
                  : `Iniciar: ${t(pendingMissionTitle, lang)}`}
              </span>
            </button>
          )}
          {allCollected && onTriggerCellDivision && (
            <button
              type="button"
              data-testid="complete-trigger-division-btn"
              onClick={onTriggerCellDivision}
              className="px-6 py-3 rounded-lg bg-[#6d28d9] hover:bg-[#7c3aed] border border-[#c4b5fd]/50 text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <Sparkles className="w-4 h-4 text-[#fde047]" />
              <span>{t(UI_STRINGS.beginCellDivision, lang)}</span>
            </button>
          )}
          <button
            type="button"
            data-start="true"
            onClick={onReturnToLobby}
            className="px-6 py-3 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] font-display font-bold text-sm cursor-pointer"
          >
            {t(UI_STRINGS.returnToLobby, lang)}
          </button>
          <button
            type="button"
            data-testid="open-trove-from-complete"
            onClick={() => onOpenTrove('inventory')}
            className="px-5 py-3 rounded-lg bg-[#153447] hover:bg-[#1e4963] border border-[#fbbf24]/50 text-sm font-semibold text-[#fef3c7] inline-flex items-center gap-2 cursor-pointer"
          >
            <Award className="w-4 h-4 text-[#fbbf24]" />
            <span>{t(UI_STRINGS.openTrove, lang)}</span>
          </button>
          {onReplayAnimation && (
            <button
              type="button"
              data-testid="replay-victory-animation-btn"
              onClick={onReplayAnimation}
              className="px-5 py-3 rounded-lg bg-[#102e42] hover:bg-[#19445f] border border-[#38bdf8]/45 text-sm font-semibold text-[#e0f2fe] inline-flex items-center gap-2 cursor-pointer"
            >
              <Film className="w-4 h-4 text-[#38bdf8]" />
              <span>{t(UI_STRINGS.replayAnimation, lang)}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onReplay}
            className="px-5 py-3 rounded-lg bg-[#102d3e] hover:bg-[#184158] border border-[#5cd6c8]/25 text-sm font-medium text-[#eaf6f8] cursor-pointer"
          >
            {t(UI_STRINGS.restartMission, lang)}
          </button>
        </div>
      </div>
    </div>
  );
};
