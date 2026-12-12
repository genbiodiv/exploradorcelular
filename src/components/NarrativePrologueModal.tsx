import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, FastForward } from 'lucide-react';
import type { Language, TerminologyMode, VisualAestheticMode } from '../types/game';
import {
  NARRATIVE_PROLOGUE_BEATS,
  getPrologueBeatCopy,
  type NarrativeVisualKind,
} from '../data/narrative';
import { UI_STRINGS, t } from '../i18n/translations';

interface NarrativePrologueModalProps {
  open: boolean;
  lang: Language;
  terminologyMode: TerminologyMode;
  visualAesthetic: VisualAestheticMode;
  isRevisit?: boolean;
  onComplete: () => void;
}

function renderNarrativeArtwork(
  kind: NarrativeVisualKind,
  aesthetic: VisualAestheticMode
) {
  const isInk = aesthetic === 'ink_paper';
  const isCosmic = aesthetic === 'cosmic_space';

  const strokeMain = isInk ? '#111113' : isCosmic ? '#38f2ff' : '#5cd6c8';
  const strokeAccent = isInk ? '#111113' : isCosmic ? '#f472ff' : '#fbbf24';
  const strokeSoft = isInk ? 'rgba(17,17,19,0.28)' : isCosmic ? 'rgba(217,70,239,0.34)' : 'rgba(92,214,200,0.28)';
  const fillSoft = isInk ? '#ebe6d9' : isCosmic ? 'rgba(30,12,77,0.75)' : 'rgba(13,44,62,0.72)';
  const fillSolid = isInk ? '#111113' : isCosmic ? '#d946ef' : '#2db5a3';
  const fillHighlight = isInk ? '#fbf9f3' : isCosmic ? '#fde047' : '#fbbf24';

  switch (kind) {
    case 'life_purpose':
      return (
        <svg viewBox="0 0 220 220" className="w-44 h-44 sm:w-52 sm:h-52" aria-hidden="true">
          <circle cx="110" cy="110" r="88" fill="none" stroke={strokeSoft} strokeWidth="1.5" strokeDasharray="5 5" />
          <circle cx="110" cy="110" r="62" fill={fillSoft} stroke={strokeMain} strokeWidth={isInk ? '3' : '2.4'} />
          <circle cx="110" cy="110" r="24" fill={fillSolid} stroke={strokeMain} strokeWidth="2" />
          <path
            d="M96 110 C102 98, 118 122, 124 110"
            fill="none"
            stroke={fillHighlight}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M96 110 C102 122, 118 98, 124 110"
            fill="none"
            stroke={isInk ? '#d6d2c6' : '#38bdf8'}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Dotted future daughter cell silhouette */}
          <circle cx="164" cy="64" r="24" fill="none" stroke={strokeAccent} strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="164" cy="64" r="8" fill={strokeAccent} opacity="0.6" />
          <path d="M138 86 L151 75" stroke={strokeAccent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'shrink_molecule':
      return (
        <svg viewBox="0 0 220 220" className="w-44 h-44 sm:w-52 sm:h-52" aria-hidden="true">
          {/* Concentric scale-shrink rings */}
          <circle cx="110" cy="110" r="90" fill="none" stroke={strokeSoft} strokeWidth="1.4" strokeDasharray="7 5" />
          <circle cx="110" cy="110" r="64" fill="none" stroke={strokeMain} strokeWidth="1.8" strokeDasharray="4 4" />
          <circle cx="110" cy="110" r="38" fill={fillSoft} stroke={strokeMain} strokeWidth={isInk ? '2.8' : '2.2'} />
          {/* Three everyday molecular actions: energy bolt, interlocking parts, recycling arcs */}
          <g transform="translate(52, 62)">
            <circle cx="0" cy="0" r="18" fill={fillSoft} stroke={strokeAccent} strokeWidth="2" />
            <path d="M2 -9 L-6 1 H0 L-2 9 L6 -1 H0 Z" fill={strokeAccent} />
          </g>
          <g transform="translate(168, 68)">
            <circle cx="0" cy="0" r="18" fill={fillSoft} stroke={strokeMain} strokeWidth="2" />
            <circle cx="-5" cy="0" r="5" fill={fillSolid} />
            <circle cx="5" cy="0" r="5" fill="none" stroke={strokeMain} strokeWidth="2.2" />
          </g>
          <g transform="translate(110, 174)">
            <circle cx="0" cy="0" r="18" fill={fillSoft} stroke={strokeMain} strokeWidth="2" />
            <path
              d="M-6 -3 A7 7 0 0 1 6 -3 M6 3 A7 7 0 0 1 -6 3"
              fill="none"
              stroke={strokeMain}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
          {/* Central explorer molecule */}
          <polygon
            points="110,88 127,100 121,122 99,122 93,100"
            fill={fillSolid}
            stroke={strokeMain}
            strokeWidth="2.2"
          />
          <circle cx="110" cy="107" r="6" fill={fillHighlight} />
        </svg>
      );

    case 'cell_world':
      return (
        <svg viewBox="0 0 220 220" className="w-44 h-44 sm:w-52 sm:h-52" aria-hidden="true">
          <circle cx="110" cy="110" r="88" fill={fillSoft} stroke={strokeMain} strokeWidth={isInk ? '3' : '2.4'} />
          {/* Connected organelles inside the cell */}
          <path
            d="M110 110 L62 76 M110 110 L160 80 M110 110 L152 150 M110 110 L66 148 M110 110 L110 46"
            stroke={strokeSoft}
            strokeWidth="2"
            strokeDasharray="3 3"
          />
          <circle cx="110" cy="110" r="22" fill={fillSolid} stroke={strokeMain} strokeWidth="2.2" />
          <ellipse cx="62" cy="76" rx="16" ry="10" transform="rotate(-24 62 76)" fill={fillHighlight} stroke={strokeMain} strokeWidth="2" />
          <rect x="145" y="68" width="28" height="18" rx="9" fill={fillSoft} stroke={strokeAccent} strokeWidth="2.2" />
          <circle cx="152" cy="150" r="13" fill={fillSolid} opacity="0.85" stroke={strokeMain} strokeWidth="2" />
          <circle cx="66" cy="148" r="12" fill={fillSoft} stroke={strokeMain} strokeWidth="2.2" />
          <circle cx="110" cy="46" r="10" fill={strokeAccent} stroke={strokeMain} strokeWidth="1.8" />
        </svg>
      );

    case 'final_division':
      return (
        <svg viewBox="0 0 220 220" className="w-44 h-44 sm:w-52 sm:h-52" aria-hidden="true">
          {/* Two dividing daughter cells with contractile furrow */}
          <circle cx="72" cy="110" r="50" fill={fillSoft} stroke={strokeMain} strokeWidth={isInk ? '3' : '2.4'} />
          <circle cx="148" cy="110" r="50" fill={fillSoft} stroke={strokeMain} strokeWidth={isInk ? '3' : '2.4'} />
          {/* Cleavage ring glow */}
          <line x1="110" y1="54" x2="110" y2="166" stroke={strokeAccent} strokeWidth="3.2" strokeDasharray="6 4" />
          {/* Two daughter nuclei */}
          <circle cx="68" cy="110" r="18" fill={fillSolid} stroke={strokeMain} strokeWidth="2" />
          <circle cx="152" cy="110" r="18" fill={fillSolid} stroke={strokeMain} strokeWidth="2" />
          {/* Separated chromatids */}
          <path d="M62 103 L74 117 M74 103 L62 117" stroke={fillHighlight} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M146 103 L158 117 M158 103 L146 117" stroke={fillHighlight} strokeWidth="2.4" strokeLinecap="round" />
          {/* Outward growth arrows */}
          <path d="M26 110 H10 M16 104 L10 110 L16 116" fill="none" stroke={strokeAccent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M194 110 H210 M204 104 L210 110 L204 116" fill="none" stroke={strokeAccent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export const NarrativePrologueModal: React.FC<NarrativePrologueModalProps> = ({
  open,
  lang,
  terminologyMode,
  visualAesthetic,
  isRevisit = false,
  onComplete,
}) => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight' || e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        e.stopPropagation();
        if (stepIndex < NARRATIVE_PROLOGUE_BEATS.length - 1) {
          setStepIndex((i) => i + 1);
        } else {
          onComplete();
        }
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        setStepIndex((i) => Math.max(0, i - 1));
      } else if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, stepIndex, onComplete]);

  if (!open) return null;

  const beat = NARRATIVE_PROLOGUE_BEATS[stepIndex] ?? NARRATIVE_PROLOGUE_BEATS[0];
  const copy = getPrologueBeatCopy(beat, terminologyMode, lang);
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === NARRATIVE_PROLOGUE_BEATS.length - 1;
  const isInk = visualAesthetic === 'ink_paper';
  const isCosmic = visualAesthetic === 'cosmic_space';

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="narrative-prologue-modal"
      aria-label={copy.title}
      className={`fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 pointer-events-auto ${
        isInk
          ? 'bg-[#f6f3ea]/88'
          : isCosmic
            ? 'bg-[#050116]/88'
            : 'bg-[#041019]/88'
      }`}
    >
      <div
        className={`w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden shadow-2xl ${
          isInk
            ? 'bg-[#fbf9f3] border-2 border-[#111113] text-[#111113] shadow-[6px_6px_0_#111113]'
            : isCosmic
              ? 'bg-[#0b0424] border border-[#d946ef]/45 text-[#f5f3ff]'
              : 'bg-[#071925] border border-[#5cd6c8]/35 text-[#eff9fb]'
        }`}
      >
        {/* Top chapter progress bar & skip */}
        <div
          className={`shrink-0 px-5 sm:px-7 py-3.5 flex items-center justify-between gap-3 border-b ${
            isInk
              ? 'border-[#111113]/20 bg-[#f4f0e4]'
              : isCosmic
                ? 'border-[#d946ef]/25 bg-[#120735]'
                : 'border-[#5cd6c8]/20 bg-[#0a2130]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles
              className={`w-4 h-4 shrink-0 ${
                isInk ? 'text-[#111113]' : isCosmic ? 'text-[#38f2ff]' : 'text-[#5cd6c8]'
              }`}
              aria-hidden="true"
            />
            <span
              data-testid="prologue-scale-tag"
              className={`text-xs font-mono-num font-semibold uppercase tracking-wider truncate ${
                isInk ? 'text-[#111113]' : isCosmic ? 'text-[#67e8f9]' : 'text-[#7ddcd1]'
              }`}
            >
              {copy.scaleTag}
            </span>
          </div>

          <button
            type="button"
            data-testid="prologue-skip-btn"
            onClick={onComplete}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              isInk
                ? 'bg-[#fbf9f3] hover:bg-[#111113] text-[#111113] hover:text-[#fbf9f3] border border-[#111113]'
                : isCosmic
                  ? 'bg-[#1a0b47] hover:bg-[#2a126d] text-[#e9d5ff] border border-[#d946ef]/35'
                  : 'bg-[#0f2b3c] hover:bg-[#174159] text-[#cde6ec] border border-[#5cd6c8]/25'
            }`}
          >
            <FastForward className="w-3.5 h-3.5" />
            <span>{isRevisit ? t(UI_STRINGS.close, lang) : t(UI_STRINGS.skipStory, lang)}</span>
          </button>
        </div>

        {/* Main 2-column narrative stage */}
        <div className="flex-1 min-h-0 overflow-y-auto bio-scroll grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 sm:gap-7 p-5 sm:p-8 items-center">
          <div
            className={`flex flex-col items-center justify-center rounded-xl p-4 border ${
              isInk
                ? 'bg-[#f6f3ea] border-[#111113]/25'
                : isCosmic
                  ? 'bg-[#120735]/80 border-[#38f2ff]/25'
                  : 'bg-[#09202e]/85 border-[#5cd6c8]/20'
            }`}
          >
            {renderNarrativeArtwork(beat.visualKind, visualAesthetic)}
            <div className="flex items-center gap-1.5 mt-3" aria-hidden="true">
              {NARRATIVE_PROLOGUE_BEATS.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setStepIndex(idx)}
                  aria-label={`${idx + 1} / ${NARRATIVE_PROLOGUE_BEATS.length}`}
                  className="h-2 rounded-full transition-all cursor-pointer"
                  style={{
                    width: idx === stepIndex ? '24px' : '8px',
                    backgroundColor:
                      idx === stepIndex
                        ? isInk
                          ? '#111113'
                          : isCosmic
                            ? '#38f2ff'
                            : '#5cd6c8'
                        : idx < stepIndex
                          ? isInk
                            ? '#4b4b52'
                            : '#34d399'
                          : isInk
                            ? 'rgba(17,17,19,0.2)'
                            : 'rgba(255,255,255,0.2)',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div
                className={`text-xs font-semibold uppercase tracking-wider ${
                  isInk ? 'text-[#44444a]' : isCosmic ? 'text-[#f472ff]' : 'text-[#fbbf24]'
                }`}
              >
                {copy.eyebrow}
              </div>
              <h2
                data-testid="prologue-beat-title"
                className={`font-display text-2xl sm:text-3xl font-extrabold mt-1 leading-tight ${
                  isInk ? 'text-[#111113]' : 'text-white'
                }`}
              >
                {copy.title}
              </h2>
            </div>

            <p
              data-testid="prologue-beat-body"
              className={`text-sm sm:text-[15px] leading-relaxed ${
                isInk ? 'text-[#242429]' : isCosmic ? 'text-[#e9d5ff]' : 'text-[#d4ecf0]'
              }`}
            >
              {copy.body}
            </p>

            <div
              className={`rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-medium border ${
                isInk
                  ? 'bg-[#f4f0e4] border-[#111113] text-[#111113]'
                  : isCosmic
                    ? 'bg-[#190a45] border-[#38f2ff]/40 text-[#a5f3fc]'
                    : 'bg-[#0c2737] border-[#5cd6c8]/35 text-[#8ce6db]'
              }`}
            >
              {copy.highlight}
            </div>
          </div>
        </div>

        {/* Footer step navigation */}
        <div
          className={`shrink-0 px-5 sm:px-7 py-4 border-t flex items-center justify-between gap-3 ${
            isInk
              ? 'border-[#111113]/20 bg-[#f4f0e4]'
              : isCosmic
                ? 'border-[#d946ef]/25 bg-[#120735]'
                : 'border-[#5cd6c8]/20 bg-[#0a2130]'
          }`}
        >
          <div className="flex items-center gap-3">
            {!isFirst && (
              <button
                type="button"
                data-testid="prologue-back-btn"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  isInk
                    ? 'bg-[#fbf9f3] hover:bg-[#e7e2d4] text-[#111113] border border-[#111113]'
                    : isCosmic
                      ? 'bg-[#1b0b4a] hover:bg-[#2a126e] text-[#e9d5ff] border border-[#d946ef]/35'
                      : 'bg-[#0f2c3d] hover:bg-[#174159] text-[#d8f1f5] border border-[#5cd6c8]/25'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t(UI_STRINGS.previousChapter, lang)}</span>
              </button>
            )}
            <span
              className={`text-xs font-mono-num ${
                isInk ? 'text-[#44444a]' : 'text-[#8dc7d2]'
              }`}
            >
              {stepIndex + 1} / {NARRATIVE_PROLOGUE_BEATS.length}
            </span>
          </div>

          <button
            type="button"
            data-testid={isLast ? 'prologue-begin-btn' : 'prologue-next-btn'}
            onClick={() => {
              if (isLast) {
                onComplete();
              } else {
                setStepIndex((i) => i + 1);
              }
            }}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-display font-bold text-sm transition-colors cursor-pointer ${
              isInk
                ? 'bg-[#111113] hover:bg-[#2a2a30] text-[#fbf9f3] border-2 border-[#111113]'
                : isCosmic
                  ? 'bg-[#d946ef] hover:bg-[#e879f9] text-[#08021c]'
                  : 'bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d]'
            }`}
          >
            <span>
              {isLast
                ? isRevisit
                  ? t(UI_STRINGS.close, lang)
                  : t(UI_STRINGS.shrinkAndEnter, lang)
                : t(UI_STRINGS.continueStory, lang)}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
