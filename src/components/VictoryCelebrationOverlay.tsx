import React from 'react';
import { Sparkles, Award, BookMarked, FastForward, GitBranch, ArrowRight } from 'lucide-react';
import type { Language, LocalizedText, MissionStageDef, VisualAestheticMode } from '../types/game';
import type { MissionRewardBundle } from '../data/rewardsTrove';
import type { VictoryCelebrationPhase } from '../engine/victoryCinematics';
import { UI_STRINGS, t } from '../i18n/translations';
import { RelicEmblem } from './RelicEmblem';

export interface VictoryCelebrationHudState {
  phase: VictoryCelebrationPhase;
  progress: number;
  isHolding360?: boolean;
  activeRecapStageIndex: number;
}

interface VictoryCelebrationOverlayProps {
  visible: boolean;
  lang: Language;
  visualAesthetic?: VisualAestheticMode;
  missionTitle: LocalizedText;
  stages: MissionStageDef[];
  reward: MissionRewardBundle;
  state: VictoryCelebrationHudState;
  onSkipToSummary: () => void;
}

export const VictoryCelebrationOverlay: React.FC<VictoryCelebrationOverlayProps> = ({
  visible,
  lang,
  visualAesthetic = 'ink_paper',
  missionTitle,
  stages,
  reward,
  state,
  onSkipToSummary,
}) => {
  if (!visible) return null;

  const activeStage = stages[state.activeRecapStageIndex] ?? stages[stages.length - 1];
  const isCascade = state.phase === 'cascade';
  const isOrbit = state.phase === 'orbit';
  const isInk = visualAesthetic === 'ink_paper';

  const bannerBorder = isOrbit
    ? `${reward.relic.accentColor}99`
    : isCascade
      ? 'rgba(56, 189, 248, 0.65)'
      : 'rgba(52, 211, 153, 0.55)';
  const bannerColor = isOrbit ? reward.relic.accentColor : isCascade ? '#7dd3fc' : '#6ee7b7';

  return (
    <div
      data-testid="victory-celebration-overlay"
      data-victory-phase={state.phase}
      className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between p-4 sm:p-6"
    >
      {/* TOP-CENTER: Clean non-blocking cinematic triumph banner */}
      <div className="flex flex-col items-center text-center">
        <div
          className="px-4 py-1.5 rounded-full bg-[#061824]/90 border flex items-center gap-2 text-xs font-semibold tracking-wide uppercase shadow-lg"
          style={{
            borderColor: bannerBorder,
            color: bannerColor,
          }}
        >
          {isOrbit ? (
            <Award className="w-4 h-4" />
          ) : isCascade ? (
            <GitBranch className="w-4 h-4" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          <span>
            {isOrbit
              ? state.isHolding360
                ? lang === 'en'
                  ? 'Molecular Relic Acquired · 360° Showcase'
                  : '¡Reliquia obtenida! · Paneo 360°'
                : lang === 'en'
                  ? 'Molecular Relic Acquired!'
                  : '¡Nueva reliquia obtenida!'
              : isCascade
                ? t(UI_STRINGS.cascadePhaseBanner, lang)
                : lang === 'en'
                  ? 'Pathway Complete · 3D Recap'
                  : 'Proceso completado · Repaso 3D'}
          </span>
        </div>

        <h2
          className={`font-display text-2xl sm:text-3xl font-extrabold mt-2 ${
            isInk
              ? 'text-[#111113] px-4 py-1 rounded-lg bg-[#fbf9f3]/94 border-2 border-[#111113] shadow-[3px_3px_0_#111113]'
              : 'text-white hud-text-shadow'
          }`}
        >
          {t(missionTitle, lang)}
        </h2>
      </div>

      {/* BOTTOM BAR: Stage-by-stage 3D recap -> 3D Schematic Cascade coupling -> Relic & Concept Trove */}
      <div className="flex flex-col items-center gap-3 w-full max-w-2xl mx-auto">
        {!isOrbit ? (
          <div className="w-full rounded-xl bg-[#061722]/92 border border-[#5cd6c8]/32 px-4 py-3.5 shadow-2xl">
            <div className="flex items-center justify-between gap-2 text-[11px] font-medium mb-1.5">
              <span className={isCascade ? 'text-[#7dd3fc]' : 'text-[#7ddcd1]'}>
                {isCascade
                  ? t(UI_STRINGS.cascadeAssemblingLabel, lang)
                  : lang === 'en'
                    ? 'Recapitulating Mechanism'
                    : 'Repasando el proceso'}{' '}
                ·{' '}
                <span className="font-mono-num text-[#fbbf24]">
                  {state.activeRecapStageIndex + 1} / {stages.length}
                </span>
              </span>
              {activeStage && (
                <span className="text-[#9ec4ce] truncate">{t(activeStage.compartment, lang)}</span>
              )}
            </div>

            {activeStage && (
              <>
                <div className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                  {t(activeStage.title, lang)}
                </div>
                <p className="text-xs text-[#c7e5eb] mt-0.5 leading-snug">
                  {t(activeStage.biologyNote, lang)}
                </p>
              </>
            )}

            {/* Schematic linked pathway nodes (shows explicit coupling arrows during Cascade phase) */}
            {isCascade ? (
              <div className="flex items-center flex-wrap gap-1 mt-3">
                {stages.map((st, i) => {
                  const coupled = i <= state.activeRecapStageIndex;
                  const active = i === state.activeRecapStageIndex;
                  return (
                    <React.Fragment key={st.index}>
                      <div
                        className={`px-2 py-0.5 rounded text-[10px] font-mono-num font-bold border transition-all ${
                          active
                            ? 'bg-[#fbbf24] text-[#05151e] border-[#fef08a] scale-105'
                            : coupled
                              ? 'bg-[#0ea5e9]/25 text-[#7dd3fc] border-[#38bdf8]/55'
                              : 'bg-[#0a1e2c] text-[#6a93a0] border-[#5cd6c8]/20'
                        }`}
                      >
                        {i + 1}
                      </div>
                      {i < stages.length - 1 && (
                        <ArrowRight
                          className={`w-3 h-3 shrink-0 ${
                            i < state.activeRecapStageIndex
                              ? 'text-[#fbbf24]'
                              : 'text-[#396170]'
                          }`}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 mt-3">
                {stages.map((st, i) => {
                  const reached = i <= state.activeRecapStageIndex;
                  const current = i === state.activeRecapStageIndex;
                  return (
                    <div
                      key={st.index}
                      className="h-1.5 flex-1 rounded-full transition-colors duration-200"
                      style={{
                        backgroundColor: current
                          ? '#fbbf24'
                          : reached
                            ? '#34d399'
                            : 'rgba(92,214,200,0.2)',
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div
            className="w-full rounded-xl bg-[#071a26]/92 border px-4 py-3.5 shadow-2xl grid grid-cols-1 sm:grid-cols-2 gap-3"
            style={{ borderColor: `${reward.relic.accentColor}77` }}
          >
            <div className="flex items-start gap-3">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 border shadow-md"
                style={{
                  backgroundColor: `${reward.relic.accentColor}18`,
                  borderColor: `${reward.relic.accentColor}77`,
                }}
              >
                <RelicEmblem relic={reward.relic} size={48} unlocked={true} />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-[#fbbf24] font-semibold">
                  {lang === 'en' ? '+ Added to Inventory' : '+ Añadido a tu colección'}
                </div>
                <div className="font-display text-base font-bold text-white truncate">
                  {t(reward.relic.name, lang)}
                </div>
                <div className="text-[11px] text-[#bfe3eb] leading-snug line-clamp-2">
                  {t(reward.relic.biologicalPower, lang)}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 sm:border-l sm:border-[#5cd6c8]/20 sm:pl-3">
              <BookMarked className="w-4 h-4 text-[#5cd6c8] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-[#7ddcd1] font-semibold">
                  {lang === 'en' ? '+ Added to Concept Trove' : '+ Añadido a conceptos clave'}
                </div>
                <div className="font-display text-sm font-bold text-white leading-snug">
                  {t(reward.concept.title, lang)}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="pointer-events-auto">
          <button
            type="button"
            data-testid="skip-victory-celebration"
            onClick={onSkipToSummary}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0d2a3a]/90 hover:bg-[#16425a] border border-[#5cd6c8]/40 text-xs font-semibold text-[#e6f7fa] cursor-pointer shadow-lg"
          >
            <FastForward className="w-3.5 h-3.5 text-[#5cd6c8]" />
            <span>
              {isOrbit
                ? lang === 'en'
                  ? 'Continue to Mission Summary'
                  : 'Ver resumen de la misión'
                : lang === 'en'
                  ? 'Skip Animation → Summary'
                  : 'Saltar animación → Resumen'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
