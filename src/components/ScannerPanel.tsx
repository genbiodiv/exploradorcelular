import React from 'react';
import { X, Scan, Sparkles } from 'lucide-react';
import type { InspectedTarget, Language, VisualAestheticMode } from '../types/game';
import { UI_STRINGS, t } from '../i18n/translations';

interface ScannerPanelProps {
  target: InspectedTarget | null;
  lang: Language;
  visualAesthetic?: VisualAestheticMode;
  onClose: () => void;
}

export const ScannerPanel: React.FC<ScannerPanelProps> = ({
  target,
  lang,
  visualAesthetic = 'ink_paper',
  onClose,
}) => {
  if (!target) return null;

  const isInk = visualAesthetic === 'ink_paper';
  const isCosmic = visualAesthetic === 'cosmic_space';
  const showColorAwakened = Boolean(target.isNonMissionStructure && target.colorAwakened);

  return (
    <div
      role="dialog"
      data-testid="structure-reader-panel"
      aria-label={t(UI_STRINGS.scannerTitle, lang)}
      className={`fixed bottom-28 right-4 z-30 w-[min(370px,92vw)] max-h-[calc(100vh-10rem)] flex flex-col rounded-xl overflow-hidden shadow-2xl pointer-events-auto ${
        isInk
          ? 'bg-[#fbf9f3] border-2 border-[#111113] text-[#111113] shadow-[4px_4px_0_#111113]'
          : isCosmic
            ? 'bg-[#0b0426]/95 border border-[#38f2ff]/45 text-[#f3e8ff]'
            : 'bg-[#081a26]/95 border border-[#5cd6c8]/40 text-[#eaf6f8]'
      }`}
    >
      {showColorAwakened && (
        <div
          className="shrink-0 h-1.5 w-full"
          style={{
            background:
              'linear-gradient(90deg, #ec4899 0%, #f59e0b 25%, #10b981 50%, #06b6d4 75%, #8b5cf6 100%)',
          }}
        />
      )}
      <div className="flex-1 min-h-0 overflow-y-auto bio-scroll p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Scan
              className={`w-4 h-4 shrink-0 ${
                isInk ? 'text-[#111113]' : isCosmic ? 'text-[#38f2ff]' : 'text-[#5cd6c8]'
              }`}
            />
            <span
              className={`text-xs font-semibold ${
                isInk ? 'text-[#111113]' : isCosmic ? 'text-[#67e8f9]' : 'text-[#7ddcd1]'
              }`}
            >
              {t(UI_STRINGS.scannerTitle, lang)}
            </span>
            {showColorAwakened && (
              <span
                data-testid="color-awakened-badge"
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  isInk
                    ? 'bg-[#111113] text-[#fbf9f3]'
                    : 'bg-[#2a0e68] text-[#fde047] border border-[#f472ff]/50'
                }`}
              >
                <Sparkles className="w-3 h-3 text-[#fbbf24]" />
                <span>{lang === 'en' ? 'Color Awakened' : '¡A todo color!'}</span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(UI_STRINGS.close, lang)}
            className={`p-1 rounded-md cursor-pointer ${
              isInk
                ? 'text-[#111113] hover:bg-[#111113] hover:text-[#fbf9f3]'
                : isCosmic
                  ? 'text-[#d8b4fe] hover:text-white hover:bg-[#1e0b4f]'
                  : 'text-[#8dc7d2] hover:text-white hover:bg-[#133245]'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3
          className={`font-display text-lg font-bold mt-2 ${
            isInk ? 'text-[#111113]' : 'text-white'
          }`}
        >
          {t(target.name, lang)}
        </h3>

        <div
          className={`mt-1 text-xs ${
            isInk ? 'text-[#42424a]' : isCosmic ? 'text-[#c4b5fd]' : 'text-[#8dc7d2]'
          }`}
        >
          <span>{t(UI_STRINGS.compartmentLabel, lang)}: </span>
          <span className={isInk ? 'text-[#111113] font-medium' : 'text-[#dff4f7]'}>
            {t(target.compartment, lang)}
          </span>
          <span className="mx-1.5 opacity-50">·</span>
          <span className="font-mono-num">{Math.round(target.distance)} µm</span>
        </div>

        <div
          className={`mt-3 pt-3 border-t space-y-2 text-xs ${
            isInk
              ? 'border-[#111113]/20'
              : isCosmic
                ? 'border-[#38f2ff]/20'
                : 'border-[#5cd6c8]/18'
          }`}
        >
          <div>
            <span
              className={`font-semibold ${
                isInk ? 'text-[#111113]' : isCosmic ? 'text-[#67e8f9]' : 'text-[#7ddcd1]'
              }`}
            >
              {t(UI_STRINGS.stateLabel, lang)}:{' '}
            </span>
            <span className={isInk ? 'text-[#242429]' : 'text-[#f0fafb]'}>
              {t(target.stateLabel, lang)}
            </span>
          </div>

          {target.targetingSignal && (
            <div>
              <span
                className={`font-semibold ${
                  isInk ? 'text-[#111113]' : isCosmic ? 'text-[#67e8f9]' : 'text-[#7ddcd1]'
                }`}
              >
                {t(UI_STRINGS.signalLabel, lang)}:{' '}
              </span>
              <span
                className={`font-mono-num ${isInk ? 'text-[#92400e] font-semibold' : 'text-[#fbbf24]'}`}
              >
                {target.targetingSignal === 'none'
                  ? lang === 'en'
                    ? 'None attached'
                    : 'Sin señal asignada'
                  : target.targetingSignal.replace(/_/g, ' ')}
              </span>
            </div>
          )}

          {target.partners && (
            <div>
              <span
                className={`font-semibold ${
                  isInk ? 'text-[#111113]' : isCosmic ? 'text-[#67e8f9]' : 'text-[#7ddcd1]'
                }`}
              >
                {t(UI_STRINGS.partnersLabel, lang)}:{' '}
              </span>
              <span className={isInk ? 'text-[#242429]' : 'text-[#dff4f7]'}>
                {t(target.partners, lang)}
              </span>
            </div>
          )}

          <p
            className={`leading-relaxed pt-1 ${
              isInk ? 'text-[#2b2b30]' : isCosmic ? 'text-[#e9d5ff]' : 'text-[#bddae0]'
            }`}
          >
            {t(target.functionDesc, lang)}
          </p>
        </div>
      </div>
    </div>
  );
};
