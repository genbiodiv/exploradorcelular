import React from 'react';
import { Play, ArrowLeft, AlertTriangle } from 'lucide-react';
import type { Language, LocalizedText } from '../types/game';
import type { MissionWelcomeBriefing, ProteinPortraitKind } from '../data/missionWelcomes';
import { UI_STRINGS, t } from '../i18n/translations';

interface MissionWelcomeModalProps {
  open: boolean;
  lang: Language;
  missionTitle: LocalizedText;
  stageCount: number;
  briefing: MissionWelcomeBriefing;
  isRevisit: boolean;
  onBegin: () => void;
  onReturnToLobby: () => void;
}

function renderProteinPortrait(kind: ProteinPortraitKind, color: string) {
  switch (kind) {
    case 'polymerase':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M12 22 C24 14, 40 30, 52 22" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 42 C24 50, 40 34, 52 42" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M20 20 L20 44 M44 20 L44 44" stroke="#64748b" strokeWidth="1.5" strokeDasharray="2 2" />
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
          <path d="M24 21.5 L24 24 M42 21.5 L42 24" stroke="#fbbf24" strokeWidth="2" />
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
          <path d="M46 16 L54 12 L50 21" fill="none" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'chaperone':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M18 22 C18 12, 46 12, 46 22 V44 C46 52, 18 52, 18 44 Z" fill={`${color}1e`} stroke={color} strokeWidth="2.4" />
          <path d="M18 24 H46 M18 42 H46" stroke={color} strokeWidth="1.8" strokeDasharray="3 2" />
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
          <path d="M10 24 H54" stroke="#64748b" strokeWidth="2" strokeDasharray="3 3" />
          <path d="M20 14 V34 M28 14 V34 M36 14 V34" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="30" cy="45" r="8.5" fill={`${color}2c`} stroke={color} strokeWidth="2.2" />
          <circle cx="46" cy="42" r="5" fill="#fbbf24" />
          <path d="M38.5 44 H41" stroke="#fbbf24" strokeWidth="2.2" />
        </svg>
      );
    case 'arrestin':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="34" r="17" fill={`${color}1c`} stroke={color} strokeWidth="2.2" strokeDasharray="6 3" />
          <path d="M22 30 C24 22, 40 22, 42 30 C42 38, 36 42, 32 42 C28 42, 22 38, 22 30 Z" fill={`${color}35`} stroke="#e2e8f0" strokeWidth="2" />
          <path d="M32 10 V17 M28 13 L32 17 L36 13" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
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
          <path d="M14 21 A18 18 0 0 1 24 8" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
          <path d="M50 21 A18 18 0 0 1 40 34" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'annexin':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M8 28 H23 M41 28 H56" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
          <path d="M8 36 H23 M41 36 H56" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 24 C27 18, 37 18, 42 24 V40 C37 46, 27 46, 22 40 Z" fill={`${color}32`} stroke={color} strokeWidth="2.4" />
          <circle cx="32" cy="14" r="3.2" fill="#38bdf8" />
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
  isRevisit,
  onBegin,
  onReturnToLobby,
}) => {
  if (!open) return null;

  const headingId = `mission-welcome-heading-${briefing.missionId}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      data-testid="mission-welcome-modal"
      className="fixed inset-0 z-40 bg-[#040e16]/86 flex items-center justify-center p-3 sm:p-4 pointer-events-auto"
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden rounded-xl bg-[#081a26] border shadow-2xl"
        style={{ borderColor: `${briefing.accentColor}55` }}
      >
        <div className="flex-1 min-h-0 overflow-y-auto bio-scroll p-4 sm:p-7 space-y-4 sm:space-y-5">
          {/* Top Protein Host Intro */}
          <div className="flex items-center gap-3.5 sm:gap-4">
            <div
              className="w-14 h-14 sm:w-20 sm:h-20 rounded-xl bg-[#0b2332] border shrink-0 p-1.5 sm:p-2 flex items-center justify-center"
              style={{ borderColor: `${briefing.accentColor}55` }}
            >
              {renderProteinPortrait(briefing.portraitKind, briefing.accentColor)}
            </div>

            <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9ec4ce]">
                <span className="font-medium text-[#eaf6f8]">{t(missionTitle, lang)}</span>
                <span aria-hidden="true">·</span>
                <span>{t(UI_STRINGS.welcomeProteinHost, lang)}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">
                  {stageCount} {lang === 'en' ? 'Steps' : 'Pasos'}
                </span>
              </div>

              <h2
                id={headingId}
                className="font-display text-xl sm:text-[26px] font-bold text-white leading-tight text-balance"
              >
                {t(briefing.proteinName, lang)}
              </h2>

              <div className="text-xs sm:text-sm font-medium" style={{ color: briefing.accentColor }}>
                {t(briefing.proteinRole, lang)}
              </div>
            </div>
          </div>

          {/* Spoken First-Person Welcome */}
          <p className="text-sm sm:text-[15px] text-[#e8f6f8] leading-relaxed pt-3 border-t border-[#5cd6c8]/18">
            “{t(briefing.greeting, lang)}”
          </p>

          {/* Three Clear, Plain-Language Story Beats (No nested cards, clean hairline dividers) */}
          <div className="space-y-3.5 sm:space-y-4 pt-3 border-t border-[#5cd6c8]/15">
            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-[#7ddcd1]">
                {t(UI_STRINGS.welcomeProblemHeading, lang)}
              </h3>
              <p className="text-sm text-[#d4ecf0] leading-relaxed">
                {t(briefing.problem, lang)}
              </p>
            </div>

            <div className="space-y-1 pt-3 border-t border-[#5cd6c8]/12">
              <h3 className="text-xs font-semibold text-[#7ddcd1]">
                {t(UI_STRINGS.welcomeWhyHeading, lang)}
              </h3>
              <p className="text-sm text-[#d4ecf0] leading-relaxed">
                {t(briefing.whyItMatters, lang)}
              </p>
            </div>

            <div className="space-y-1 pt-3 border-t border-[#5cd6c8]/12">
              <h3 className="text-xs font-semibold text-[#fbbf24] inline-flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t(UI_STRINGS.welcomeConsequenceHeading, lang)}</span>
              </h3>
              <p className="text-sm text-[#fde68a] leading-relaxed">
                {t(briefing.ifItFails, lang)}
              </p>
            </div>
          </div>
        </div>

        {/* Pinned Actions Footer */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-7 sm:py-4 border-t border-[#5cd6c8]/18 bg-[#071620]">
          <button
            type="button"
            onClick={onReturnToLobby}
            className="min-h-[44px] px-3.5 sm:px-4 py-2 rounded-lg bg-transparent hover:bg-[#0f2938] border border-[#5cd6c8]/20 text-xs sm:text-sm text-[#9ec4ce] hover:text-white inline-flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5cd6c8] whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{t(UI_STRINGS.returnToLobby, lang)}</span>
          </button>

          <button
            type="button"
            data-testid="begin-mission-button"
            onClick={(e) => {
              e.currentTarget.blur();
              onBegin();
            }}
            className="min-h-[44px] px-5 sm:px-6 py-2 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ddcd1] whitespace-nowrap"
          >
            <Play className="w-4 h-4 shrink-0" />
            <span>
              {isRevisit
                ? t(UI_STRINGS.continueMission, lang)
                : t(UI_STRINGS.beginMission, lang)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
