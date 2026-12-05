import React from 'react';
import { X, Scan } from 'lucide-react';
import type { InspectedTarget, Language } from '../types/game';
import { UI_STRINGS, t } from '../i18n/translations';

interface ScannerPanelProps {
  target: InspectedTarget | null;
  lang: Language;
  onClose: () => void;
}

export const ScannerPanel: React.FC<ScannerPanelProps> = ({ target, lang, onClose }) => {
  if (!target) return null;

  return (
    <div
      role="dialog"
      aria-label={t(UI_STRINGS.scannerTitle, lang)}
      className="fixed bottom-28 right-4 z-30 w-[min(360px,92vw)] rounded-xl bg-[#081a26]/95 border border-[#5cd6c8]/40 p-4 text-[#eaf6f8] shadow-2xl pointer-events-auto"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Scan className="w-4 h-4 text-[#5cd6c8] shrink-0" />
          <span className="text-xs font-medium text-[#7ddcd1]">
            {t(UI_STRINGS.scannerTitle, lang)}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t(UI_STRINGS.close, lang)}
          className="p-1 rounded-md text-[#8dc7d2] hover:text-white hover:bg-[#133245] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <h3 className="font-display text-lg font-bold mt-2 text-white">
        {t(target.name, lang)}
      </h3>

      <div className="mt-1 text-xs text-[#8dc7d2]">
        <span>{t(UI_STRINGS.compartmentLabel, lang)}: </span>
        <span className="text-[#dff4f7]">{t(target.compartment, lang)}</span>
        <span className="mx-1.5 text-[#3e6b78]">·</span>
        <span className="font-mono-num">{Math.round(target.distance)} µm</span>
      </div>

      <div className="mt-3 pt-3 border-t border-[#5cd6c8]/18 space-y-2 text-xs">
        <div>
          <span className="text-[#7ddcd1] font-medium">{t(UI_STRINGS.stateLabel, lang)}: </span>
          <span className="text-[#f0fafb]">{t(target.stateLabel, lang)}</span>
        </div>

        {target.targetingSignal && (
          <div>
            <span className="text-[#7ddcd1] font-medium">{t(UI_STRINGS.signalLabel, lang)}: </span>
            <span className="font-mono-num text-[#fbbf24]">
              {target.targetingSignal === 'none'
                ? lang === 'en'
                  ? 'None attached'
                  : 'Sin señal adjunta'
                : target.targetingSignal.replace(/_/g, ' ')}
            </span>
          </div>
        )}

        {target.partners && (
          <div>
            <span className="text-[#7ddcd1] font-medium">{t(UI_STRINGS.partnersLabel, lang)}: </span>
            <span className="text-[#dff4f7]">{t(target.partners, lang)}</span>
          </div>
        )}

        <p className="text-[#bddae0] leading-relaxed pt-1">
          {t(target.functionDesc, lang)}
        </p>
      </div>
    </div>
  );
};
