import React, { useState } from 'react';
import { Sliders, Globe, Compass, RotateCcw, Play, Sparkles, BookOpen } from 'lucide-react';
import type { Language, TerminologyMode } from '../types/game';
import { UI_STRINGS, t } from '../i18n/translations';
import { TERMINOLOGY_MODES, TERMINOLOGY_MODE_ORDER } from '../i18n/terminology';
import { PLAYABLE_MISSION_LIST } from '../data/missionRegistry';
import { MISSION_REWARDS } from '../data/rewardsTrove';

interface TitleScreenProps {
  lang: Language;
  terminologyMode: TerminologyMode;
  hasProgress: boolean;
  completedCount: number;
  collectedRelicCount: number;
  allCollected: boolean;
  onStart: () => void;
  onStartOver: () => void;
  onWatchCellDivision: () => void;
  onChangeTerminologyMode: (mode: TerminologyMode) => void;
  onOpenSettings: () => void;
  onOpenCalibration: () => void;
  onToggleLanguage: () => void;
}

const MODE_INTRO_BLURB: Record<TerminologyMode, { en: string; es: string }> = {
  simple: {
    en: 'Swim inside a living cell, meet friendly protein guides, and help every tiny room do its job—explained in plain everyday language with zero jargon.',
    es: 'Nada dentro de una célula viva, conoce a guías amigables y ayuda a cada sala celular a cumplir su trabajo, explicado con lenguaje sencillo y sin tecnicismos.',
  },
  process: {
    en: 'Explore a living cell in 3D and guide each cellular workflow—from unlocking genes to shipping proteins and generating energy—using clear process-focused language.',
    es: 'Explora una célula viva en 3D y dirige cada flujo de trabajo celular—desde activar genes hasta enviar proteínas y producir energía—con lenguaje claro orientado a procesos.',
  },
  molecular: {
    en: 'Navigate a living eukaryotic cell in first person, operate molecular complexes across 13 pathways, and unlock full cell division once every mission and artifact is complete.',
    es: 'Explora una célula eucariota viva en primera persona, opera complejos moleculares en 13 vías y desbloquea la división celular completa al reunir todas las misiones y artefactos.',
  },
};

export const TitleScreen: React.FC<TitleScreenProps> = ({
  lang,
  terminologyMode,
  hasProgress,
  completedCount,
  collectedRelicCount,
  allCollected,
  onStart,
  onStartOver,
  onWatchCellDivision,
  onChangeTerminologyMode,
  onOpenSettings,
  onOpenCalibration,
  onToggleLanguage,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const activeModeMeta = TERMINOLOGY_MODES[terminologyMode];

  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-8 md:p-12 pointer-events-none overflow-y-auto"
      style={{
        background:
          'linear-gradient(90deg, rgba(5,16,24,0.90) 0%, rgba(5,16,24,0.62) 48%, rgba(5,16,24,0.10) 100%)',
      }}
    >
      {/* Top bar: progress readout & compact utility controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
        <div
          data-testid="title-progress-readout"
          className="text-xs font-mono-num tracking-wider text-[#8dc7d2] hud-text-shadow"
        >
          {hasProgress
            ? lang === 'en'
              ? `${completedCount} / ${PLAYABLE_MISSION_LIST.length} Missions · ${collectedRelicCount} / ${MISSION_REWARDS.length} Artifacts`
              : `${completedCount} / ${PLAYABLE_MISSION_LIST.length} Misiones · ${collectedRelicCount} / ${MISSION_REWARDS.length} Artefactos`
            : lang === 'en'
              ? '3D Cellular Biology Adventure'
              : 'Aventura 3D de Biología Celular'}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#d8f1f5] bg-[#0b202e]/90 border border-[#5cd6c8]/25 rounded-lg hover:bg-[#133245] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-[#5cd6c8]" />
            <span>{t(UI_STRINGS.settings, lang)}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCalibration}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#d8f1f5] bg-[#0b202e]/90 border border-[#5cd6c8]/25 rounded-lg hover:bg-[#133245] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-[#f5b942]" />
            <span>{t(UI_STRINGS.sensorCalibration, lang)}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={lang === 'en' ? 'Switch language to Spanish' : 'Cambiar idioma a Inglés'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#d8f1f5] bg-[#0b202e]/90 border border-[#5cd6c8]/25 rounded-lg hover:bg-[#133245] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#5cd6c8]" />
            <span>{lang === 'en' ? 'EN / ES' : 'ES / EN'}</span>
          </button>
        </div>
      </div>

      {/* Left-third negative-space Title Lockup, Language Mode Selector & Save Actions */}
      <div className="max-w-xl pointer-events-auto my-auto py-4">
        {/* Bespoke inline SVG biological cell & helix title emblem */}
        <div className="mb-4 flex items-center gap-4">
          <svg
            viewBox="0 0 72 72"
            width="60"
            height="60"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle
              cx="36"
              cy="36"
              r="32"
              fill="rgba(16, 44, 62, 0.72)"
              stroke="#5cd6c8"
              strokeWidth="2.2"
              strokeDasharray="6 3"
            />
            <circle
              cx="36"
              cy="36"
              r="24"
              fill="rgba(75, 54, 153, 0.35)"
              stroke="#8b7cf6"
              strokeWidth="1.8"
            />
            <path
              d="M22 36 C28 24, 44 48, 50 36"
              fill="none"
              stroke="#f5b942"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M22 36 C28 48, 44 24, 50 36"
              fill="none"
              stroke="#5cd6c8"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle cx="36" cy="36" r="4.5" fill="#fbbf24" />
          </svg>
          <div>
            <h1 className="font-display text-5xl md:text-6xl font-extrabold tracking-tight text-[#f0fafb] leading-none hud-text-shadow">
              {t(UI_STRINGS.title, lang)}
            </h1>
            <p className="font-display text-xl md:text-2xl font-medium text-[#7ddcd1] tracking-wide mt-1 hud-text-shadow">
              {t(UI_STRINGS.subtitle, lang)}
            </p>
          </div>
        </div>

        <p
          data-testid="title-mode-blurb"
          className="text-sm md:text-[15px] text-[#cde6ec] leading-relaxed mb-5 max-w-lg hud-text-shadow"
        >
          {MODE_INTRO_BLURB[terminologyMode][lang]}
        </p>

        {/* 3-Mode Language Depth Selector */}
        <div
          data-testid="terminology-mode-selector"
          className="mb-6 rounded-xl bg-[#071a27]/90 border border-[#5cd6c8]/26 p-3.5 max-w-lg space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8dc7d2]">
              <BookOpen className="w-3.5 h-3.5 text-[#5cd6c8]" />
              <span>{t(UI_STRINGS.languageStyleLabel, lang)}</span>
            </div>
            <span
              className="text-[11px] font-medium"
              style={{ color: activeModeMeta.accentColor }}
            >
              {activeModeMeta.label[lang]}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {TERMINOLOGY_MODE_ORDER.map((modeId) => {
              const meta = TERMINOLOGY_MODES[modeId];
              const active = terminologyMode === modeId;
              return (
                <button
                  key={modeId}
                  type="button"
                  data-testid={`mode-btn-${modeId}`}
                  aria-pressed={active}
                  onClick={() => onChangeTerminologyMode(modeId)}
                  className={`px-2.5 py-2 rounded-lg text-xs font-display font-bold transition-colors cursor-pointer border text-center ${
                    active
                      ? 'text-[#04171d] shadow-md'
                      : 'bg-[#0b2333] text-[#c7e2e8] border-[#5cd6c8]/20 hover:border-[#5cd6c8]/45 hover:text-white'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: meta.accentColor,
                          borderColor: meta.accentColor,
                        }
                      : undefined
                  }
                >
                  {meta.label[lang]}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#a9cfd8] leading-snug">
            {activeModeMeta.description[lang]}
          </p>
        </div>

        {/* Primary Play / Resume / Start Over / Cell Division Actions */}
        {!confirmingReset ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-start="true"
              data-testid="title-primary-cta"
              onClick={onStart}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] font-display font-bold text-base tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-lg"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {hasProgress ? t(UI_STRINGS.continueCell, lang) : t(UI_STRINGS.enterCell, lang)}
              </span>
            </button>

            {hasProgress && (
              <button
                type="button"
                data-testid="title-start-over-btn"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-lg bg-[#0d2433]/92 hover:bg-[#19384c] text-[#f4d7c8] border border-[#f59e0b]/35 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4 text-[#fbbf24]" />
                <span>{t(UI_STRINGS.startOver, lang)}</span>
              </button>
            )}

            {allCollected && (
              <button
                type="button"
                data-testid="title-watch-division-btn"
                onClick={onWatchCellDivision}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-[#6d28d9] hover:bg-[#7c3aed] text-white border border-[#c4b5fd]/50 font-display font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-lg"
              >
                <Sparkles className="w-4 h-4 text-[#fde047]" />
                <span>{t(UI_STRINGS.watchCellDivision, lang)}</span>
              </button>
            )}
          </div>
        ) : (
          <div
            data-testid="title-reset-confirm"
            className="rounded-xl bg-[#1b1218]/95 border border-[#f87171]/45 p-4 max-w-md space-y-3"
          >
            <p className="text-xs sm:text-sm text-[#fde2e2] leading-snug">
              {t(UI_STRINGS.confirmStartOver, lang)}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-testid="title-confirm-start-over-btn"
                onClick={() => {
                  setConfirmingReset(false);
                  onStartOver();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#ef4444] hover:bg-[#f87171] text-white font-display font-bold text-xs sm:text-sm cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t(UI_STRINGS.confirmResetBtn, lang)}</span>
              </button>
              <button
                type="button"
                data-testid="title-cancel-start-over-btn"
                onClick={() => setConfirmingReset(false)}
                className="px-4 py-2 rounded-lg bg-[#0e2635] hover:bg-[#16394e] border border-[#5cd6c8]/25 text-xs sm:text-sm font-medium text-[#d8f1f5] cursor-pointer"
              >
                {t(UI_STRINGS.cancel, lang)}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom single flat borderless control hint */}
      <div className="text-xs text-[#9ac4ce] hud-text-shadow tracking-wide">
        <span className="hidden md:inline">{t(UI_STRINGS.controlsHintDesktop, lang)}</span>
        <span className="md:hidden">{t(UI_STRINGS.controlsHintMobile, lang)}</span>
      </div>
    </div>
  );
};
