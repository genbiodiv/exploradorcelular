import React, { useState } from 'react';
import {
  Sliders,
  Globe,
  Compass,
  RotateCcw,
  Play,
  Sparkles,
  BookOpen,
  GraduationCap,
  Zap,
  ShieldAlert,
  Lock,
  Film,
} from 'lucide-react';
import type { GameMode, Language, TerminologyMode, VisualAestheticMode } from '../types/game';
import { UI_STRINGS, t } from '../i18n/translations';
import { TERMINOLOGY_MODES, TERMINOLOGY_MODE_ORDER } from '../i18n/terminology';
import { PLAYABLE_MISSION_LIST } from '../data/missionRegistry';
import { MISSION_REWARDS } from '../data/rewardsTrove';
import { NARRATIVE_TITLE_HOOK } from '../data/narrative';

interface TitleScreenProps {
  lang: Language;
  terminologyMode: TerminologyMode;
  visualAesthetic: VisualAestheticMode;
  gameMode: GameMode;
  problemsUnlocked: boolean;
  hasProgress: boolean;
  completedCount: number;
  collectedRelicCount: number;
  allCollected: boolean;
  onStart: () => void;
  onStartVideoMode: () => void;
  onStartTutorial: () => void;
  onStartOver: () => void;
  onWatchCellDivision: () => void;
  onOpenProblemsMode: () => void;
  onOpenStory: () => void;
  onChangeTerminologyMode: (mode: TerminologyMode) => void;
  onChangeGameMode: (mode: GameMode) => void;
  onOpenSettings: () => void;
  onOpenCalibration: () => void;
  onToggleLanguage: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  lang,
  terminologyMode,
  visualAesthetic,
  gameMode,
  problemsUnlocked,
  hasProgress,
  completedCount,
  collectedRelicCount,
  allCollected,
  onStart,
  onStartVideoMode,
  onStartTutorial,
  onStartOver,
  onWatchCellDivision,
  onOpenProblemsMode,
  onOpenStory,
  onChangeTerminologyMode,
  onChangeGameMode,
  onOpenSettings,
  onOpenCalibration,
  onToggleLanguage,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const activeModeMeta = TERMINOLOGY_MODES[terminologyMode];
  const isInk = visualAesthetic === 'ink_paper';
  const isCosmic = visualAesthetic === 'cosmic_space';

  const scrimBg = isInk
    ? 'linear-gradient(90deg, rgba(246,243,234,0.95) 0%, rgba(246,243,234,0.74) 48%, rgba(246,243,234,0.08) 100%)'
    : isCosmic
      ? 'linear-gradient(90deg, rgba(6,2,24,0.92) 0%, rgba(12,4,40,0.64) 48%, rgba(6,2,24,0.10) 100%)'
      : 'linear-gradient(90deg, rgba(5,16,24,0.90) 0%, rgba(5,16,24,0.62) 48%, rgba(5,16,24,0.10) 100%)';

  const utilityBtnClass = isInk
    ? 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#111113] bg-[#fbf9f3] border border-[#111113] rounded-lg hover:bg-[#111113] hover:text-[#fbf9f3] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[2px_2px_0_#111113]'
    : isCosmic
      ? 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#f3e8ff] bg-[#100630]/90 border border-[#d946ef]/40 rounded-lg hover:bg-[#1e0c4d] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
      : 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#d8f1f5] bg-[#0b202e]/90 border border-[#5cd6c8]/25 rounded-lg hover:bg-[#133245] transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  const selectorCardClass = isInk
    ? 'rounded-xl bg-[#fbf9f3]/96 border-2 border-[#111113] p-3 max-w-lg space-y-2 shadow-[3px_3px_0_#111113]'
    : isCosmic
      ? 'rounded-xl bg-[#0c0528]/92 border border-[#38f2ff]/32 p-3 max-w-lg space-y-2'
      : 'rounded-xl bg-[#071a27]/90 border border-[#5cd6c8]/26 p-3 max-w-lg space-y-2';

  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-7 md:p-10 pointer-events-auto overflow-y-auto bio-scroll"
      style={{ background: scrimBg }}
    >
      {/* Top bar: progress readout & compact utility controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
        <div
          data-testid="title-progress-readout"
          className={`text-xs font-mono-num tracking-wider hud-text-shadow ${
            isInk ? 'text-[#111113] font-semibold' : isCosmic ? 'text-[#67e8f9]' : 'text-[#8dc7d2]'
          }`}
        >
          {hasProgress
            ? lang === 'en'
              ? `${completedCount} / ${PLAYABLE_MISSION_LIST.length} Missions · ${collectedRelicCount} / ${MISSION_REWARDS.length} Artifacts`
              : `${completedCount} / ${PLAYABLE_MISSION_LIST.length} misiones · ${collectedRelicCount} / ${MISSION_REWARDS.length} artefactos`
            : lang === 'en'
              ? '3D Cellular Biology Adventure'
              : 'Aventura de biología celular en 3D'}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="title-story-btn"
            onClick={onOpenStory}
            className={utilityBtnClass}
          >
            <BookOpen
              className={`w-3.5 h-3.5 ${
                isInk ? 'text-current' : isCosmic ? 'text-[#f472ff]' : 'text-[#f5b942]'
              }`}
            />
            <span>{t(UI_STRINGS.storyPrologue, lang)}</span>
          </button>

          <button type="button" onClick={onOpenSettings} className={utilityBtnClass}>
            <Sliders
              className={`w-3.5 h-3.5 ${
                isInk ? 'text-current' : isCosmic ? 'text-[#38f2ff]' : 'text-[#5cd6c8]'
              }`}
            />
            <span>{t(UI_STRINGS.settings, lang)}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCalibration}
            className={`hidden sm:inline-flex ${utilityBtnClass}`}
          >
            <Compass
              className={`w-3.5 h-3.5 ${
                isInk ? 'text-current' : isCosmic ? 'text-[#fde047]' : 'text-[#f5b942]'
              }`}
            />
            <span>{t(UI_STRINGS.sensorCalibration, lang)}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={lang === 'en' ? 'Switch language to Spanish' : 'Cambiar idioma a inglés'}
            className={utilityBtnClass}
          >
            <Globe
              className={`w-3.5 h-3.5 ${
                isInk ? 'text-current' : isCosmic ? 'text-[#f472ff]' : 'text-[#5cd6c8]'
              }`}
            />
            <span>{lang === 'en' ? 'EN / ES' : 'ES / EN'}</span>
          </button>
        </div>
      </div>

      {/* Left-third negative-space Title Lockup, Aesthetic & Language Selectors, & Save Actions */}
      <div className="max-w-xl pointer-events-auto my-auto py-3">
        {/* Bespoke inline SVG biological cell & helix title emblem */}
        <div className="mb-3.5 flex items-center gap-4">
          <svg
            viewBox="0 0 72 72"
            width="58"
            height="58"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle
              cx="36"
              cy="36"
              r="32"
              fill={
                isInk
                  ? '#fbf9f3'
                  : isCosmic
                    ? 'rgba(26, 8, 66, 0.85)'
                    : 'rgba(16, 44, 62, 0.72)'
              }
              stroke={isInk ? '#111113' : isCosmic ? '#38f2ff' : '#5cd6c8'}
              strokeWidth={isInk ? '3.0' : '2.2'}
              strokeDasharray="6 3"
            />
            <circle
              cx="36"
              cy="36"
              r="24"
              fill={
                isInk
                  ? '#111113'
                  : isCosmic
                    ? 'rgba(217, 70, 239, 0.34)'
                    : 'rgba(75, 54, 153, 0.35)'
              }
              stroke={isInk ? '#111113' : isCosmic ? '#f472ff' : '#8b7cf6'}
              strokeWidth={isInk ? '1.4' : '1.8'}
            />
            <path
              d="M22 36 C28 24, 44 48, 50 36"
              fill="none"
              stroke={isInk ? '#fbf9f3' : isCosmic ? '#fde047' : '#f5b942'}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M22 36 C28 48, 44 24, 50 36"
              fill="none"
              stroke={isInk ? '#d6d2c6' : isCosmic ? '#38f2ff' : '#5cd6c8'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle
              cx="36"
              cy="36"
              r="4.5"
              fill={isInk ? '#fbf9f3' : isCosmic ? '#fde047' : '#fbbf24'}
            />
          </svg>
          <div>
            <h1
              className={`font-display text-3xl sm:text-4xl md:text-[44px] font-extrabold tracking-tight leading-[1.08] hud-text-shadow ${
                isInk ? 'text-[#111113]' : 'text-[#f0fafb]'
              }`}
            >
              {t(UI_STRINGS.title, lang)}
            </h1>
            {t(UI_STRINGS.subtitle, lang).trim() && (
              <p
                className={`font-display text-xl md:text-2xl font-medium tracking-wide mt-1 hud-text-shadow ${
                  isInk ? 'text-[#2c2c30]' : isCosmic ? 'text-[#38f2ff]' : 'text-[#7ddcd1]'
                }`}
              >
                {t(UI_STRINGS.subtitle, lang)}
              </p>
            )}
          </div>
        </div>

        <p
          data-testid="title-mode-blurb"
          className={`text-sm md:text-[15px] leading-relaxed mb-5 max-w-lg hud-text-shadow ${
            isInk ? 'text-[#222226] font-medium' : isCosmic ? 'text-[#e9d5ff]' : 'text-[#cde6ec]'
          }`}
        >
          {NARRATIVE_TITLE_HOOK[terminologyMode][lang]}
        </p>

        {/* 3-Mode Language Depth Selector */}
        <div
          data-testid="terminology-mode-selector"
          className={`mb-5 ${selectorCardClass}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${
                isInk ? 'text-[#111113]' : isCosmic ? 'text-[#67e8f9]' : 'text-[#8dc7d2]'
              }`}
            >
              <BookOpen
                className={`w-3.5 h-3.5 ${
                  isInk ? 'text-[#111113]' : isCosmic ? 'text-[#f472ff]' : 'text-[#5cd6c8]'
                }`}
              />
              <span>{t(UI_STRINGS.languageStyleLabel, lang)}</span>
            </div>
            <span
              className="text-[11px] font-semibold"
              style={{ color: isInk ? '#111113' : activeModeMeta.accentColor }}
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
                  className={`px-2.5 py-2 rounded-lg text-xs font-display font-bold transition-colors cursor-pointer text-center ${
                    isInk
                      ? active
                        ? 'bg-[#111113] text-[#fbf9f3] border-2 border-[#111113]'
                        : 'bg-[#f4f0e4] text-[#111113] border border-[#111113] hover:bg-[#e7e2d3]'
                      : active
                        ? 'text-[#04171d] border shadow-md'
                        : isCosmic
                          ? 'bg-[#130838] text-[#e9d5ff] border border-[#d946ef]/30 hover:border-[#38f2ff]/60 hover:text-white'
                          : 'bg-[#0b2333] text-[#c7e2e8] border border-[#5cd6c8]/20 hover:border-[#5cd6c8]/45 hover:text-white'
                  }`}
                  style={
                    active && !isInk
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

          <p
            className={`text-xs leading-snug ${
              isInk ? 'text-[#35353a]' : isCosmic ? 'text-[#d8b4fe]' : 'text-[#a9cfd8]'
            }`}
          >
            {activeModeMeta.description[lang]}
          </p>
        </div>

        {/* Game Mode Selector (Standard · Energy-Aware · Problems Mode) */}
        <div
          data-testid="game-mode-selector"
          className={`mb-5 ${selectorCardClass}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${
                isInk ? 'text-[#111113]' : isCosmic ? 'text-[#fde047]' : 'text-[#fbbf24]'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Game Mode' : 'Modo de juego'}</span>
            </div>
            <span
              className={`text-[11px] font-semibold ${
                isInk ? 'text-[#2c2c30]' : 'text-[#7ddcd1]'
              }`}
            >
              {gameMode === 'energy_aware'
                ? lang === 'en'
                  ? 'Energy-Aware'
                  : 'Consciente de energía'
                : gameMode === 'problems'
                  ? lang === 'en'
                    ? 'Crisis Mode'
                    : 'Modo Problemas'
                  : lang === 'en'
                    ? 'Standard'
                    : 'Estándar'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                {
                  id: 'standard' as GameMode,
                  label: { en: 'Standard', es: 'Estándar' },
                  locked: false,
                },
                {
                  id: 'energy_aware' as GameMode,
                  label: { en: 'Energy-Aware', es: 'Energía' },
                  locked: false,
                },
                {
                  id: 'problems' as GameMode,
                  label: { en: 'Crisis Mode', es: 'Problemas' },
                  locked: !problemsUnlocked,
                },
              ] as const
            ).map((opt) => {
              const active = gameMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`game-mode-btn-${opt.id}`}
                  disabled={opt.locked}
                  aria-pressed={active}
                  title={
                    opt.locked
                      ? lang === 'en'
                        ? 'Complete one Cell Division to unlock Crisis Mode'
                        : 'Completa una división celular para desbloquear el Modo Problemas'
                      : undefined
                  }
                  onClick={() => {
                    if (opt.locked) return;
                    onChangeGameMode(opt.id);
                    if (opt.id === 'problems') {
                      onOpenProblemsMode();
                    }
                  }}
                  className={`px-2 py-2 rounded-lg text-xs font-display font-bold transition-colors text-center inline-flex items-center justify-center gap-1 ${
                    opt.locked
                      ? isInk
                        ? 'bg-[#ece8dc] text-[#7a7a82] border border-[#111113]/35 cursor-not-allowed'
                        : 'bg-[#091722] text-[#5e7f8c] border border-[#5cd6c8]/15 cursor-not-allowed'
                      : isInk
                        ? active
                          ? 'bg-[#111113] text-[#fbf9f3] border-2 border-[#111113] cursor-pointer'
                          : 'bg-[#f4f0e4] text-[#111113] border border-[#111113] hover:bg-[#e7e2d3] cursor-pointer'
                        : active
                          ? opt.id === 'problems'
                            ? 'bg-[#f43f5e] text-white border border-[#fda4af] cursor-pointer'
                            : opt.id === 'energy_aware'
                              ? 'bg-[#fbbf24] text-[#04171d] border border-[#fde68a] cursor-pointer'
                              : 'bg-[#2db5a3] text-[#04171d] border border-[#5cd6c8] cursor-pointer'
                          : isCosmic
                            ? 'bg-[#130838] text-[#e9d5ff] border border-[#d946ef]/30 hover:border-[#38f2ff]/60 cursor-pointer'
                            : 'bg-[#0b2333] text-[#c7e2e8] border border-[#5cd6c8]/20 hover:border-[#5cd6c8]/45 cursor-pointer'
                  }`}
                >
                  {opt.locked && <Lock className="w-3 h-3 shrink-0" />}
                  <span>{opt.label[lang]}</span>
                </button>
              );
            })}
          </div>

          <p
            className={`text-[11px] leading-snug ${
              isInk ? 'text-[#35353a]' : isCosmic ? 'text-[#d8b4fe]' : 'text-[#a9cfd8]'
            }`}
          >
            {gameMode === 'energy_aware'
              ? lang === 'en'
                ? 'Before each mission, enter the 3D Mitochondria chamber and run a 4-step oxidation course to charge 100% energy.'
                : 'Antes de cada misión entra en la mitocondria en 3D y completa 4 estaciones de oxidación para cargar el 100 % de energía.'
              : gameMode === 'problems'
                ? lang === 'en'
                  ? 'Defend the cell against viral invasion, external radiation DNA breaks, and trigger apoptosis to stop cancer.'
                  : 'Defiende la célula ante invasión viral, ataques de radiación al ADN y coordina la apoptosis para evitar cáncer.'
                : !problemsUnlocked
                  ? lang === 'en'
                    ? 'Explore freely and launch missions directly. Complete one Cell Division to unlock Crisis Mode.'
                    : 'Explora libremente e inicia misiones al instante. Completa una división celular para desbloquear el Modo Problemas.'
                  : lang === 'en'
                    ? 'Explore freely and launch missions directly, or switch to Energy-Aware or Crisis Mode anytime.'
                    : 'Explora libremente o cambia al modo Consciente de energía o Modo Problemas cuando quieras.'}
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
              className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-lg font-display font-bold text-base tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isInk
                  ? 'bg-[#111113] hover:bg-[#2a2a2f] text-[#fbf9f3] border-2 border-[#111113] shadow-[4px_4px_0_#757268]'
                  : isCosmic
                    ? 'bg-[#d946ef] hover:bg-[#e879f9] text-[#08021c] border border-[#38f2ff]/70 shadow-lg'
                    : 'bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] shadow-lg'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {hasProgress ? t(UI_STRINGS.continueCell, lang) : t(UI_STRINGS.enterCell, lang)}
              </span>
            </button>

            {allCollected && (
              <button
                type="button"
                data-testid="title-watch-division-btn"
                onClick={onWatchCellDivision}
                className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-lg font-display font-bold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-lg ${
                  isInk
                    ? 'bg-[#6d28d9] hover:bg-[#5b21b6] text-white border-2 border-[#111113] shadow-[4px_4px_0_#111113]'
                    : isCosmic
                      ? 'bg-[#38f2ff] hover:bg-[#67f6ff] text-[#08021c] border border-white/60'
                      : 'bg-[#6d28d9] hover:bg-[#7c3aed] text-white border border-[#c4b5fd]/55'
                }`}
              >
                <Sparkles className={`w-4 h-4 ${isCosmic ? 'text-[#08021c]' : 'text-[#fde047]'}`} />
                <span>{t(UI_STRINGS.watchCellDivision, lang)}</span>
              </button>
            )}

            {problemsUnlocked && (
              <button
                type="button"
                data-testid="title-problems-mode-btn"
                onClick={onOpenProblemsMode}
                className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-lg font-display font-bold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-lg ${
                  isInk
                    ? 'bg-[#e11d48] hover:bg-[#be123c] text-white border-2 border-[#111113] shadow-[4px_4px_0_#111113]'
                    : 'bg-[#e11d48] hover:bg-[#f43f5e] text-white border border-[#fda4af]/55'
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-[#fde047]" />
                <span>{lang === 'en' ? 'Crisis Mode' : 'Modo Problemas'}</span>
              </button>
            )}

            <button
              type="button"
              data-testid="title-video-mode-btn"
              onClick={onStartVideoMode}
              className={`inline-flex items-center gap-2 px-4 py-3.5 rounded-lg text-sm font-display font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isInk
                  ? 'bg-[#fef3c7] hover:bg-[#fde68a] text-[#111113] border-2 border-[#111113] shadow-[3px_3px_0_#111113]'
                  : isCosmic
                    ? 'bg-[#2a0c58]/92 hover:bg-[#3f1480] text-[#fde047] border border-[#fde047]/55'
                    : 'bg-[#102d40]/92 hover:bg-[#19435e] text-[#fde68a] border border-[#fbbf24]/55'
              }`}
            >
              <Film className={`w-4 h-4 ${isInk ? 'text-[#111113]' : 'text-[#fbbf24]'}`} />
              <span>{lang === 'en' ? 'Video Mode' : 'Modo Video'}</span>
            </button>

            <button
              type="button"
              data-testid="title-tutorial-btn"
              onClick={onStartTutorial}
              className={`inline-flex items-center gap-2 px-4 py-3.5 rounded-lg text-sm font-display font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isInk
                  ? 'bg-[#fbf9f3] hover:bg-[#e7e2d3] text-[#111113] border-2 border-[#111113] shadow-[3px_3px_0_#111113]'
                  : isCosmic
                    ? 'bg-[#17093e]/92 hover:bg-[#261062] text-[#67e8f9] border border-[#38f2ff]/55'
                    : 'bg-[#0d2738]/92 hover:bg-[#143a52] text-[#7ddcd1] border border-[#34d399]/50'
              }`}
            >
              <GraduationCap className={`w-4 h-4 ${isInk ? 'text-[#111113]' : isCosmic ? 'text-[#38f2ff]' : 'text-[#34d399]'}`} />
              <span>{t(UI_STRINGS.startTutorial, lang)}</span>
            </button>

            {hasProgress && (
              <button
                type="button"
                data-testid="title-start-over-btn"
                onClick={() => setConfirmingReset(true)}
                className={`inline-flex items-center gap-2 px-4 py-3.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isInk
                    ? 'bg-[#fbf9f3] hover:bg-[#ebe6d9] text-[#111113] border-2 border-[#111113] shadow-[3px_3px_0_#111113]'
                    : isCosmic
                      ? 'bg-[#17093e]/92 hover:bg-[#261062] text-[#fde047] border border-[#fde047]/45'
                      : 'bg-[#0d2433]/92 hover:bg-[#19384c] text-[#f4d7c8] border border-[#f59e0b]/35'
                }`}
              >
                <RotateCcw className={`w-4 h-4 ${isInk ? 'text-[#111113]' : 'text-[#fbbf24]'}`} />
                <span>{t(UI_STRINGS.startOver, lang)}</span>
              </button>
            )}
          </div>
        ) : (
          <div
            data-testid="title-reset-confirm"
            className={`rounded-xl p-4 max-w-md space-y-3 ${
              isInk
                ? 'bg-[#fbf9f3] border-2 border-[#111113] shadow-[4px_4px_0_#111113]'
                : 'bg-[#1b1218]/95 border border-[#f87171]/45'
            }`}
          >
            <p className={`text-xs sm:text-sm leading-snug ${isInk ? 'text-[#111113] font-medium' : 'text-[#fde2e2]'}`}>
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
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium cursor-pointer ${
                  isInk
                    ? 'bg-[#f4f0e4] hover:bg-[#e5dfd0] border border-[#111113] text-[#111113]'
                    : 'bg-[#0e2635] hover:bg-[#16394e] border border-[#5cd6c8]/25 text-[#d8f1f5]'
                }`}
              >
                {t(UI_STRINGS.cancel, lang)}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom single flat borderless control hint */}
      <div
        className={`text-xs hud-text-shadow tracking-wide ${
          isInk ? 'text-[#1d1d21] font-medium' : isCosmic ? 'text-[#c4b5fd]' : 'text-[#9ac4ce]'
        }`}
      >
        <span className="hidden md:inline">{t(UI_STRINGS.controlsHintDesktop, lang)}</span>
        <span className="md:hidden">{t(UI_STRINGS.controlsHintMobile, lang)}</span>
      </div>
    </div>
  );
};
