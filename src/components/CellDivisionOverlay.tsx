import React from 'react';
import { RotateCcw, RefreshCw, Compass, FastForward, Sparkles, ShieldAlert } from 'lucide-react';
import type { Language, TerminologyMode } from '../types/game';
import {
  CELL_DIVISION_PHASES,
  type CellDivisionPhase,
} from '../engine/cellDivisionCinematics';
import { UI_STRINGS, t } from '../i18n/translations';
import { PLAYABLE_MISSION_LIST } from '../data/missionRegistry';
import { MISSION_REWARDS } from '../data/rewardsTrove';
import { NARRATIVE_DIVISION_CLOSURE } from '../data/narrative';

export interface CellDivisionHudState {
  phase: CellDivisionPhase;
  progress: number;
  isHolding360?: boolean;
  showCompletionCard: boolean;
}

interface CellDivisionOverlayProps {
  visible: boolean;
  lang: Language;
  terminologyMode: TerminologyMode;
  state: CellDivisionHudState;
  completedMissionCount: number;
  collectedRelicCount: number;
  unlockedConceptCount: number;
  onSkip: () => void;
  onReplay: () => void;
  onStartOver: () => void;
  onKeepExploring: () => void;
  onOpenProblemsMode?: () => void;
}

const PHASE_ORDER: CellDivisionPhase[] = [
  'prophase',
  'metaphase',
  'anaphase',
  'cytokinesis',
  'complete',
];

export const CellDivisionOverlay: React.FC<CellDivisionOverlayProps> = ({
  visible,
  lang,
  terminologyMode,
  state,
  completedMissionCount,
  collectedRelicCount,
  unlockedConceptCount,
  onSkip,
  onReplay,
  onStartOver,
  onKeepExploring,
  onOpenProblemsMode,
}) => {
  if (!visible) return null;

  const info = CELL_DIVISION_PHASES[state.phase];
  const currentIdx = PHASE_ORDER.indexOf(state.phase);
  const pct = Math.round(Math.max(0, Math.min(1, state.progress)) * 100);

  return (
    <div
      data-testid="cell-division-overlay"
      className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between p-4 sm:p-6 md:p-8"
    >
      {/* Top phase bar & live narration — leaves center 3D cell division completely unobstructed */}
      <div className="w-full max-w-3xl mx-auto pointer-events-auto">
        <div className="rounded-xl bg-[#061622]/90 border border-[#5cd6c8]/30 px-4 py-3 sm:px-5 sm:py-3.5 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles
                className="w-4 h-4 shrink-0"
                style={{ color: info.accentColor }}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-mono-num uppercase tracking-wider text-[#8dc7d2]">
                  <span>
                    {state.isHolding360
                      ? lang === 'en'
                        ? 'Cell Division · 360° Final Pan'
                        : 'División celular · Paneo 360°'
                      : lang === 'en'
                        ? `Cell Division · Phase ${info.stepNumber} / 5`
                        : `División celular · Fase ${info.stepNumber} / 5`}
                  </span>
                  <span className="text-[#5cd6c8]">{pct}%</span>
                </div>
                <h2
                  data-testid="cell-division-phase-title"
                  className="font-display text-base sm:text-lg font-bold text-white leading-tight truncate"
                >
                  {t(info.title, lang)}
                </h2>
              </div>
            </div>

            {!state.showCompletionCard && (
              <button
                type="button"
                data-testid="skip-cell-division-btn"
                onClick={onSkip}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d2838] hover:bg-[#153c52] border border-[#5cd6c8]/25 text-xs font-medium text-[#d8f1f5] transition-colors cursor-pointer shrink-0"
              >
                <FastForward className="w-3.5 h-3.5 text-[#5cd6c8]" />
                <span>{t(UI_STRINGS.skipToFinale, lang)}</span>
              </button>
            )}
          </div>

          {/* 5-phase progress bar */}
          <div className="grid grid-cols-5 gap-1.5">
            {PHASE_ORDER.map((ph, idx) => {
              const reached = idx <= currentIdx;
              const phaseAccent = CELL_DIVISION_PHASES[ph].accentColor;
              return (
                <div
                  key={ph}
                  className="h-1.5 rounded-full overflow-hidden bg-[#0e2a3b]"
                >
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: reached ? '100%' : '0%',
                      backgroundColor: phaseAccent,
                    }}
                  />
                </div>
              );
            })}
          </div>

          <p className="text-xs sm:text-sm text-[#cde6ec] leading-relaxed">
            {t(info.caption, lang)}
          </p>
        </div>
      </div>

      {/* Bottom finale card once cleavage finishes — showcases the two live daughter cells above */}
      {state.showCompletionCard ? (
        <div
          data-testid="cell-division-complete-card"
          className="w-full max-w-2xl max-h-[54vh] overflow-y-auto bio-scroll mx-auto pointer-events-auto rounded-xl bg-[#061724]/92 border border-[#34d399]/45 px-5 py-4 sm:px-6 sm:py-5 shadow-2xl space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono-num uppercase tracking-wider text-[#34d399]">
                {lang === 'en' ? 'Full Cell Cycle Mastered' : 'Ciclo celular completado'}
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                {t(UI_STRINGS.cellDivisionCompleteTitle, lang)}
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono-num text-[#bfe3eb] bg-[#0a2232] border border-[#5cd6c8]/20 rounded-lg px-3 py-2">
              <span>
                <strong className="text-[#34d399]">
                  {completedMissionCount}/{PLAYABLE_MISSION_LIST.length}
                </strong>{' '}
                {lang === 'en' ? 'Missions' : 'misiones'}
              </span>
              <span className="text-[#5cd6c8]/40">·</span>
              <span>
                <strong className="text-[#fbbf24]">
                  {collectedRelicCount}/{MISSION_REWARDS.length}
                </strong>{' '}
                {lang === 'en' ? 'Artifacts' : 'artefactos'}
              </span>
              <span className="text-[#5cd6c8]/40">·</span>
              <span>
                <strong className="text-[#38bdf8]">
                  {unlockedConceptCount}/{MISSION_REWARDS.length}
                </strong>{' '}
                {lang === 'en' ? 'Concepts' : 'conceptos'}
              </span>
            </div>
          </div>

          <p
            data-testid="division-narrative-closure"
            className="text-xs sm:text-sm text-[#d4ecf0] leading-relaxed"
          >
            {NARRATIVE_DIVISION_CLOSURE[terminologyMode][lang]}
          </p>

          <div className="rounded-lg bg-[#240e1d]/90 border border-[#f43f5e]/45 px-3.5 py-2.5 text-xs text-[#ffe4e6] flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-[#fb7185] shrink-0" />
            <span>
              {lang === 'en'
                ? 'Crisis Mode Unlocked! Defend your cell from viral invasion, external radiation DNA damage, and execute apoptosis to prevent cancer.'
                : '¡Modo Problemas desbloqueado! Defiende la célula de invasiones virales, ataques de radiación al ADN y coordina la apoptosis para evitar cáncer.'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onOpenProblemsMode && (
              <button
                type="button"
                data-testid="division-problems-mode-btn"
                onClick={onOpenProblemsMode}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#e11d48] hover:bg-[#f43f5e] text-white font-display font-bold text-sm transition-colors cursor-pointer shadow-lg"
              >
                <ShieldAlert className="w-4 h-4 text-[#fde047]" />
                <span>{lang === 'en' ? 'Enter Crisis Mode' : 'Entrar al Modo Problemas'}</span>
              </button>
            )}

            <button
              type="button"
              data-testid="division-start-over-btn"
              onClick={onStartOver}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] font-display font-bold text-sm transition-colors cursor-pointer shadow-lg"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t(UI_STRINGS.startNewCellCycle, lang)}</span>
            </button>

            <button
              type="button"
              data-testid="division-replay-btn"
              onClick={onReplay}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0f2b3c] hover:bg-[#173e56] border border-[#5cd6c8]/30 text-xs sm:text-sm font-semibold text-[#e6f7f9] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-[#5cd6c8]" />
              <span>{t(UI_STRINGS.replayDivision, lang)}</span>
            </button>

            <button
              type="button"
              data-testid="division-keep-exploring-btn"
              onClick={onKeepExploring}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-transparent hover:bg-[#0e2636] border border-[#5cd6c8]/20 text-xs sm:text-sm font-medium text-[#b8dbe2] hover:text-white transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#fbbf24]" />
              <span>{t(UI_STRINGS.keepExploring, lang)}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center text-xs text-[#9ec4ce] hud-text-shadow">
          {lang === 'en'
            ? 'Press Space or Enter to jump to the newly divided daughter cells'
            : 'Pulsa Espacio o Enter para avanzar a las dos células hijas'}
        </div>
      )}
    </div>
  );
};
