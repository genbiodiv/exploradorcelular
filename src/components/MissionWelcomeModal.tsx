import React, { useEffect, useState } from 'react';
import {
  Play,
  ArrowLeft,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  Zap,
  Sparkles,
} from 'lucide-react';
import type { Language, LocalizedText } from '../types/game';
import type { MissionWelcomeBriefing, ProteinPortraitKind } from '../data/missionWelcomes';
import type { MissionSideQuestMeta } from '../data/missionSideQuests';
import {
  getMissionChallengePreviews,
  SIDE_QUEST_CATEGORY_COLORS,
  SIDE_QUEST_CATEGORY_LABELS,
} from '../data/missionChallenges';
import { POWERUP_SPECS } from '../engine/powerUps';
import { UI_STRINGS, t } from '../i18n/translations';

interface MissionWelcomeModalProps {
  open: boolean;
  lang: Language;
  missionTitle: LocalizedText;
  stageCount: number;
  briefing: MissionWelcomeBriefing;
  sideQuestMeta: MissionSideQuestMeta;
  isRevisit: boolean;
  webglUnavailable?: boolean;
  onDialogueAdvance?: () => void;
  onBegin: () => void;
  onReturnToLobby: () => void;
}

function renderFallbackProteinEmblem(kind: ProteinPortraitKind, color: string) {
  switch (kind) {
    case 'polymerase':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M12 22 C24 14, 40 30, 52 22" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 42 C24 50, 40 34, 52 42" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="32" r="14" fill={`${color}26`} stroke={color} strokeWidth="2.4" />
          <path d="M32 32 C38 26, 46 28, 54 14" fill="none" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="32" cy="32" r="4.2" fill={color} />
        </svg>
      );
    case 'remodeler':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="24" cy="34" r="10" fill={`${color}22`} stroke={color} strokeWidth="2.2" />
          <circle cx="42" cy="34" r="10" fill={`${color}22`} stroke={color} strokeWidth="2.2" />
          <path d="M10 34 C14 20, 20 20, 24 24 C30 28, 36 28, 42 24 C48 20, 52 22, 56 34" fill="none" stroke="#e2e8f0" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="18" r="3.5" fill="#fbbf24" />
          <circle cx="42" cy="18" r="3.5" fill="#fbbf24" />
        </svg>
      );
    case 'export_gate':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <polygon points="32,8 49,15 56,32 49,49 32,56 15,49 8,32 15,15" fill={`${color}18`} stroke={color} strokeWidth="2.2" />
          <circle cx="32" cy="32" r="11" fill="#071620" stroke={color} strokeWidth="1.6" strokeDasharray="3 2" />
          <path d="M18 32 H44 M38 26 L45 32 L38 38" fill="none" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'synthetase':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M32 14 V28 M22 28 C14 28, 14 38, 22 38 H28 V48 M42 28 C50 28, 50 38, 42 38 H36 V48" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="32" cy="13" r="5.5" fill="#fbbf24" stroke="#081a26" strokeWidth="1.5" />
          <rect x="23" y="47" width="18" height="6" rx="3" fill={`${color}35`} stroke={color} strokeWidth="1.8" />
        </svg>
      );
    case 'importin':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M16 40 C12 24, 24 12, 38 14 C50 16, 54 30, 46 42 C39 51, 26 50, 24 41 C22 33, 30 27, 36 30" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="34" cy="33" r="5" fill="#fbbf24" />
        </svg>
      );
    case 'chaperone':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M18 22 C18 12, 46 12, 46 22 V44 C46 52, 18 52, 18 44 Z" fill={`${color}1e`} stroke={color} strokeWidth="2.4" />
          <path d="M26 36 C26 28, 38 38, 38 30" fill="none" stroke="#e2e8f0" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="32" cy="14" r="3" fill="#fbbf24" />
        </svg>
      );
    case 'kinesin':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <line x1="8" y1="50" x2="56" y2="50" stroke="#94a3b8" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="18" r="10" fill={`${color}28`} stroke={color} strokeWidth="2.2" />
          <path d="M32 28 V36 L22 47 M32 36 L42 47" fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="21" cy="48" r="3.5" fill="#fbbf24" />
          <circle cx="43" cy="48" r="3.5" fill={color} />
        </svg>
      );
    case 'g_protein':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M20 14 V34 M28 14 V34 M36 14 V34" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="30" cy="45" r="8.5" fill={`${color}2c`} stroke={color} strokeWidth="2.2" />
          <circle cx="46" cy="42" r="5" fill="#fbbf24" />
        </svg>
      );
    case 'arrestin':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="34" r="17" fill={`${color}1c`} stroke={color} strokeWidth="2.2" strokeDasharray="6 3" />
          <path d="M22 30 C24 22, 40 22, 42 30 C42 38, 36 42, 32 42 C28 42, 22 38, 22 30 Z" fill={`${color}35`} stroke="#e2e8f0" strokeWidth="2" />
        </svg>
      );
    case 'ubiquitin':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M18 46 L26 36 L38 30 L46 18" fill="none" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="18" cy="46" r="6" fill={`${color}30`} stroke={color} strokeWidth="2.2" />
          <circle cx="26" cy="36" r="6" fill={`${color}30`} stroke={color} strokeWidth="2.2" />
          <circle cx="38" cy="30" r="6" fill={`${color}30`} stroke={color} strokeWidth="2.2" />
          <circle cx="46" cy="18" r="6" fill={`${color}40`} stroke="#fbbf24" strokeWidth="2.2" />
        </svg>
      );
    case 'atp_turbine':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect x="20" y="42" width="24" height="10" rx="4" fill={`${color}26`} stroke={color} strokeWidth="2.2" />
          <line x1="32" y1="28" x2="32" y2="42" stroke="#e2e8f0" strokeWidth="3" />
          <circle cx="32" cy="21" r="10.5" fill={`${color}2e`} stroke={color} strokeWidth="2.4" />
          <circle cx="32" cy="21" r="3.5" fill="#fef3c7" />
        </svg>
      );
    case 'annexin':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M8 28 H23 M41 28 H56 M8 36 H23 M41 36 H56" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 24 C27 18, 37 18, 42 24 V40 C37 46, 27 46, 22 40 Z" fill={`${color}32`} stroke={color} strokeWidth="2.4" />
          <circle cx="32" cy="32" r="4" fill="#fbbf24" />
        </svg>
      );
    case 'p53_guardian':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M32 10 L50 18 V32 C50 44, 41 51, 32 55 C23 51, 14 44, 14 32 V18 Z" fill={`${color}22`} stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="26" cy="28" r="4.5" fill={`${color}55`} stroke="#e2e8f0" strokeWidth="1.6" />
          <circle cx="38" cy="28" r="4.5" fill={`${color}55`} stroke="#e2e8f0" strokeWidth="1.6" />
          <circle cx="26" cy="39" r="4.5" fill={`${color}55`} stroke="#e2e8f0" strokeWidth="1.6" />
          <circle cx="38" cy="39" r="4.5" fill={`${color}55`} stroke="#e2e8f0" strokeWidth="1.6" />
        </svg>
      );
  }
}

export const MissionWelcomeModal: React.FC<MissionWelcomeModalProps> = ({
  open,
  lang,
  missionTitle,
  stageCount,
  briefing,
  sideQuestMeta,
  isRevisit,
  webglUnavailable = false,
  onDialogueAdvance,
  onBegin,
  onReturnToLobby,
}) => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open, briefing.missionId]);

  const totalSteps = 4;

  const goToStep = (next: number) => {
    const clamped = Math.max(0, Math.min(totalSteps - 1, next));
    setStepIndex(clamped);
    onDialogueAdvance?.();
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight') {
        e.preventDefault();
        if (stepIndex < totalSteps - 1) {
          goToStep(stepIndex + 1);
        }
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        if (stepIndex > 0) {
          goToStep(stepIndex - 1);
        }
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (stepIndex < totalSteps - 1) {
          goToStep(stepIndex + 1);
        } else {
          onBegin();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, stepIndex, onBegin]);

  if (!open) return null;

  const headingId = `mission-welcome-heading-${briefing.missionId}`;
  const isLastStep = stepIndex === totalSteps - 1;
  const challengePreviews = getMissionChallengePreviews(briefing.missionId);

  const stepMeta = [
    {
      heading: t(UI_STRINGS.welcomeProteinHost, lang),
      tone: briefing.accentColor,
      body: `“${t(briefing.greeting, lang)}”`,
      extra: null as null | { title: string; text: string; color: string; isWarn?: boolean },
    },
    {
      heading: t(UI_STRINGS.welcomeProblemHeading, lang),
      tone: '#7ddcd1',
      body: t(briefing.problem, lang),
      extra: null,
    },
    {
      heading: t(UI_STRINGS.welcomeWhyHeading, lang),
      tone: '#7ddcd1',
      body: t(briefing.whyItMatters, lang),
      extra: {
        title: t(UI_STRINGS.energyDemandHeading, lang),
        text: `${t(sideQuestMeta.demandSummary, lang)} ${t(sideQuestMeta.energyNote, lang)}`,
        color: '#34d399',
      },
    },
    {
      heading: t(UI_STRINGS.welcomeConsequenceHeading, lang),
      tone: '#fbbf24',
      body: t(briefing.ifItFails, lang),
      extra: {
        title: t(sideQuestMeta.title, lang),
        text: t(sideQuestMeta.energyNote, lang),
        color: '#fbbf24',
        isWarn: true,
      },
    },
  ][stepIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      data-testid="mission-welcome-modal"
      className="fixed inset-0 z-40 flex flex-col justify-between p-3 sm:p-6 pointer-events-auto bg-gradient-to-b from-[#040e16]/62 via-transparent to-[#040e16]/88"
    >
      {/* Top Floating Mission Title (leaves center viewport 100% open for the live 3D Protein NPC!) */}
      <div className="flex flex-col items-center text-center pt-1 sm:pt-2 pointer-events-none">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#bfe3eb] hud-text-shadow">
          <Sparkles className="w-3.5 h-3.5" style={{ color: briefing.accentColor }} aria-hidden="true" />
          <span className="font-display font-semibold text-white tracking-wide">
            {t(missionTitle, lang)}
          </span>
          <span aria-hidden="true" className="text-[#5d8b98]">
            ·
          </span>
          <span className="font-mono-num text-[#8dc7d2]">
            {stageCount} {lang === 'en' ? 'Steps' : 'pasos'}
          </span>
        </div>
      </div>

      {/* Fallback emblem only when WebGL2 cannot render the live 3D protein host */}
      {webglUnavailable && (
        <div className="my-auto flex items-center justify-center pointer-events-none">
          <div
            className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl bg-[#081a26]/92 border p-4 shadow-2xl"
            style={{ borderColor: `${briefing.accentColor}66` }}
          >
            {renderFallbackProteinEmblem(briefing.portraitKind, briefing.accentColor)}
          </div>
        </div>
      )}

      {/* Bottom-Anchored RPG Character Dialogue Box */}
      <div className="w-full max-w-2xl mx-auto">
        <div
          className="max-h-[78vh] flex flex-col rounded-xl bg-[#071620]/95 border shadow-2xl overflow-hidden"
          style={{ borderColor: `${briefing.accentColor}66` }}
        >
          {/* RPG Speaker Nameplate Header */}
          <div className="shrink-0 px-4 sm:px-6 pt-3.5 sm:pt-4 pb-2.5 border-b border-[#5cd6c8]/15 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h2
                  id={headingId}
                  className="font-display text-lg sm:text-2xl font-bold text-white leading-tight"
                >
                  {t(briefing.proteinName, lang)}
                </h2>
                <span
                  className="text-xs sm:text-sm font-medium"
                  style={{ color: briefing.accentColor }}
                >
                  {t(briefing.proteinRole, lang)}
                </span>
              </div>
            </div>

            {/* Dialogue Progress Pips */}
            <div
              className="flex items-center gap-1.5 shrink-0"
              role="tablist"
              aria-label={lang === 'en' ? 'Dialogue steps' : 'Pasos del diálogo'}
            >
              {Array.from({ length: totalSteps }).map((_, idx) => {
                const active = idx === stepIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`${idx + 1} / ${totalSteps}`}
                    onClick={() => goToStep(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      active ? 'w-6' : 'w-2 bg-[#1c4254] hover:bg-[#2c627a]'
                    }`}
                    style={active ? { backgroundColor: briefing.accentColor } : undefined}
                  />
                );
              })}
              <span className="ml-1.5 font-mono-num text-[11px] text-[#8dc7d2]">
                {stepIndex + 1}/{totalSteps}
              </span>
            </div>
          </div>

          {/* Active Spoken RPG Dialogue Beat */}
          <div
            data-testid="rpg-dialogue-body"
            className="flex-1 min-h-0 overflow-y-auto bio-scroll px-4 sm:px-6 py-3.5 sm:py-4 space-y-2.5"
          >
            <div
              className="text-xs font-semibold inline-flex items-center gap-1.5"
              style={{ color: stepMeta.tone }}
            >
              {isLastStep && <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              <span>{stepMeta.heading}</span>
            </div>

            <p
              className={`text-sm sm:text-[15px] leading-relaxed ${
                isLastStep ? 'text-[#fde68a]' : 'text-[#eaf6f8]'
              }`}
            >
              {stepMeta.body}
            </p>

            {stepMeta.extra && (
              <div className="pt-2 border-t border-[#5cd6c8]/15 flex items-start gap-2 text-xs sm:text-[13px] leading-snug">
                <Zap
                  className="w-3.5 h-3.5 mt-0.5 shrink-0"
                  style={{ color: stepMeta.extra.color }}
                  aria-hidden="true"
                />
                <div>
                  <span className="font-semibold mr-1.5" style={{ color: stepMeta.extra.color }}>
                    {stepMeta.extra.title}:
                  </span>
                  <span className="text-[#c6e5ec]">{stepMeta.extra.text}</span>
                </div>
              </div>
            )}

            {/* Contextual Side Quests & Power-Up Rewards preview on Mission Start screen */}
            {challengePreviews.length > 0 && (
              <div
                data-testid="mission-welcome-sidequests"
                className="pt-2.5 border-t border-[#5cd6c8]/18 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#fbbf24]">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t(UI_STRINGS.sideQuestsAndPowerUps, lang)}</span>
                  </span>
                  <span className="text-[10px] font-mono-num text-[#9ec4ce]">
                    {challengePreviews.length}{' '}
                    {lang === 'en' ? 'optional' : 'opcionales'}
                  </span>
                </div>
                <div
                  className={`grid grid-cols-1 ${
                    challengePreviews.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
                  } gap-1.5`}
                >
                  {challengePreviews.map((sq) => {
                    const catColor = SIDE_QUEST_CATEGORY_COLORS[sq.category];
                    const pwr = POWERUP_SPECS[sq.powerUpReward];
                    return (
                      <div
                        key={sq.id}
                        className="rounded-lg bg-[#0b202e]/90 border border-[#5cd6c8]/20 px-2.5 py-1.5 space-y-0.5"
                      >
                        <div
                          className="text-[10px] font-bold uppercase tracking-wide truncate"
                          style={{ color: catColor }}
                        >
                          {t(SIDE_QUEST_CATEGORY_LABELS[sq.category], lang)}
                        </div>
                        <div className="text-[11px] font-semibold text-[#eef8fa] leading-tight line-clamp-1">
                          {t(sq.name, lang)}
                        </div>
                        <div
                          className="text-[10px] font-semibold inline-flex items-center gap-1 pt-0.5"
                          style={{ color: pwr.accentColor }}
                        >
                          <Zap className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{t(pwr.badgeText, lang)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RPG Dialogue Actions Footer */}
          <div className="shrink-0 px-4 sm:px-6 py-3 border-t border-[#5cd6c8]/15 bg-[#05111a] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onReturnToLobby}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-transparent hover:bg-[#0f2938] border border-[#5cd6c8]/20 text-xs text-[#9ec4ce] hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t(UI_STRINGS.returnToLobby, lang)}</span>
                <span className="sm:hidden">{lang === 'en' ? 'Lobby' : 'Célula'}</span>
              </button>

              {stepIndex > 0 && (
                <button
                  type="button"
                  data-testid="dialogue-back-button"
                  onClick={() => goToStep(stepIndex - 1)}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#0d2433] hover:bg-[#15394f] border border-[#5cd6c8]/25 text-xs text-[#d6eff3] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                  <span>{t(UI_STRINGS.dialogueBack, lang)}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!isLastStep ? (
                <>
                  <button
                    type="button"
                    data-testid="begin-mission-button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onBegin();
                    }}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-transparent hover:bg-[#0f2938] border border-[#5cd6c8]/25 text-xs font-medium text-[#9ec4ce] hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    {isRevisit
                      ? t(UI_STRINGS.continueMission, lang)
                      : t(UI_STRINGS.dialogueSkip, lang)}
                  </button>
                  <button
                    type="button"
                    data-testid="dialogue-next-button"
                    onClick={() => goToStep(stepIndex + 1)}
                    className="min-h-[40px] px-5 py-1.5 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>{t(UI_STRINGS.dialogueNext, lang)}</span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  data-testid="begin-mission-button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onBegin();
                  }}
                  className="min-h-[40px] px-5 sm:px-6 py-1.5 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 shrink-0" />
                  <span>
                    {isRevisit
                      ? t(UI_STRINGS.continueMission, lang)
                      : t(UI_STRINGS.beginMission, lang)}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
