import React from 'react';
import { Film, Pause, Play, SkipBack, SkipForward, Square, FastForward } from 'lucide-react';
import type { Language, LocalizedText, VisualAestheticMode } from '../types/game';
import { t } from '../i18n/translations';
import { VIDEO_MODE_PLAYLIST, type VideoModeState } from '../engine/videoMode';

interface VideoModeOverlayProps {
  state: VideoModeState;
  lang: Language;
  visualAesthetic: VisualAestheticMode;
  missionTitle: LocalizedText;
  stageIndex: number;
  stageCount: number;
  stageTitle?: LocalizedText;
  stageNote?: LocalizedText;
  onTogglePause: () => void;
  onPrevMission: () => void;
  onNextMission: () => void;
  onToggleSpeed: () => void;
  onExit: () => void;
}

export const VideoModeOverlay: React.FC<VideoModeOverlayProps> = ({
  state,
  lang,
  visualAesthetic,
  missionTitle,
  stageIndex,
  stageCount,
  stageTitle,
  stageNote,
  onTogglePause,
  onPrevMission,
  onNextMission,
  onToggleSpeed,
  onExit,
}) => {
  if (!state.active) return null;

  const isInk = visualAesthetic === 'ink_paper';
  const totalMissions = VIDEO_MODE_PLAYLIST.length;
  const isFinale = state.phase === 'cell_division_finale';
  const isVictory = state.phase === 'mission_victory';

  const cardSurface = isInk
    ? 'bg-[#fbf9f3]/95 border-2 border-[#111113] text-[#111113] shadow-[4px_4px_0_#111113]'
    : 'bg-[#061722]/94 border border-[#5cd6c8]/40 text-[#eef8fa] shadow-2xl';

  const btnSurface = isInk
    ? 'bg-[#f1ece0] hover:bg-[#e5decb] border border-[#111113] text-[#111113]'
    : 'bg-[#0d2838] hover:bg-[#174158] border border-[#5cd6c8]/30 text-[#d9f3f7]';

  const mutedText = isInk ? 'text-[#3c3c42]' : 'text-[#9ac6d1]';

  const phaseLabel = isFinale
    ? lang === 'en'
      ? 'Grand Finale · Cell Division'
      : 'Gran Final · División celular'
    : isVictory
      ? lang === 'en'
        ? 'Mission Accomplished · Trophy Forged'
        : 'Misión completada · Trofeo obtenido'
      : state.phase === 'intro_card'
        ? lang === 'en'
          ? 'Entering Compartment'
          : 'Entrando al entorno'
        : state.phase === 'gliding_to_station'
          ? lang === 'en'
            ? 'Navigating to Station'
            : 'Navegando a la estación'
          : state.phase === 'inspecting_station'
            ? lang === 'en'
              ? 'Engaging Molecular Tool'
              : 'Activando herramienta molecular'
            : lang === 'en'
              ? 'Reaction Complete'
              : 'Reacción completada';

  return (
    <div
      data-testid="video-mode-overlay"
      className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between p-3 sm:p-4"
    >
      {/* TOP CENTER: Unobtrusive documentary status ribbon */}
      <div className="flex justify-center">
        <div
          className={`pointer-events-auto rounded-xl px-4 py-2 flex items-center gap-3 max-w-xl ${cardSurface}`}
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider shrink-0">
            <Film className={`w-4 h-4 ${isInk ? 'text-[#111113]' : 'text-[#fbbf24]'}`} />
            <span>{lang === 'en' ? 'Video Mode' : 'Modo Video'}</span>
          </div>
          <span className={`text-xs font-mono-num font-bold shrink-0 ${isInk ? 'text-[#5b21b6]' : 'text-[#7ddcd1]'}`}>
            {isFinale
              ? `${totalMissions}/${totalMissions}`
              : `${lang === 'en' ? 'Mission' : 'Misión'} ${state.missionIndex + 1}/${totalMissions}`}
          </span>
          <span className="text-xs font-semibold truncate">{t(missionTitle, lang)}</span>
          {!isFinale && !isVictory && stageCount > 0 && (
            <span className={`hidden sm:inline font-mono-num text-[11px] shrink-0 ${mutedText}`}>
              ({Math.min(stageCount, stageIndex + 1)}/{stageCount})
            </span>
          )}
        </div>
      </div>

      {/* BOTTOM CENTER: Documentary subtitle + compact playback controls */}
      <div className="flex justify-center">
        <div
          className={`pointer-events-auto w-full max-w-2xl rounded-xl px-4 py-3 space-y-2.5 ${cardSurface}`}
        >
          {!isVictory && !isFinale && stageTitle && (
            <div className="space-y-0.5">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                <span className={isInk ? 'text-[#92400e]' : 'text-[#fbbf24]'}>{phaseLabel}</span>
                <span className={`font-mono-num ${mutedText}`}>
                  {lang === 'en' ? 'Station' : 'Estación'} {Math.min(stageCount, stageIndex + 1)} / {stageCount}
                </span>
              </div>
              <div className="font-display text-sm sm:text-base font-bold leading-snug">
                {t(stageTitle, lang)}
              </div>
              {stageNote && (
                <p className={`text-xs leading-snug line-clamp-2 ${mutedText}`}>
                  {t(stageNote, lang)}
                </p>
              )}
            </div>
          )}

          {/* Playback Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="video-prev-btn"
                onClick={onPrevMission}
                title={lang === 'en' ? 'Previous mission' : 'Misión anterior'}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${btnSurface}`}
              >
                <SkipBack className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'en' ? 'Prev' : 'Ant.'}</span>
              </button>

              <button
                type="button"
                data-testid="video-play-pause-btn"
                onClick={onTogglePause}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isInk
                    ? 'bg-[#111113] hover:bg-[#2a2a30] text-[#fbf9f3]'
                    : 'bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d]'
                }`}
              >
                {state.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>
                  {state.paused
                    ? lang === 'en'
                      ? 'Resume'
                      : 'Reanudar'
                    : lang === 'en'
                      ? 'Pause'
                      : 'Pausar'}
                </span>
              </button>

              <button
                type="button"
                data-testid="video-next-btn"
                onClick={onNextMission}
                title={lang === 'en' ? 'Next mission' : 'Siguiente misión'}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${btnSurface}`}
              >
                <span className="hidden sm:inline">{lang === 'en' ? 'Next' : 'Sig.'}</span>
                <SkipForward className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                data-testid="video-speed-btn"
                onClick={onToggleSpeed}
                title={lang === 'en' ? 'Playback speed' : 'Velocidad'}
                className={`px-2.5 py-1.5 rounded-lg font-mono-num text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${btnSurface}`}
              >
                <FastForward className="w-3.5 h-3.5" />
                <span>{state.speedMultiplier}×</span>
              </button>
            </div>

            <button
              type="button"
              data-testid="video-exit-btn"
              onClick={onExit}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                isInk
                  ? 'bg-[#e11d48] hover:bg-[#be123c] text-white border border-[#111113]'
                  : 'bg-[#1b1218] hover:bg-[#2e1a24] border border-[#f87171]/50 text-[#fecaca]'
              }`}
            >
              <Square className="w-3 h-3 fill-current" />
              <span>{lang === 'en' ? 'Take Control' : 'Tomar el control'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
