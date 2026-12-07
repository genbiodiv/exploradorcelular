import React from 'react';
import type { BiologicalZoomLevel, Language } from '../types/game';
import { getZoomSpec } from '../engine/zoomScale';
import { t } from '../i18n/translations';

interface ZoomTransitionOverlayProps {
  zoomLevel: BiologicalZoomLevel;
  direction: 'in' | 'out';
  triggerKey: number;
  lang: Language;
  reducedMotion: boolean;
}

export const ZoomTransitionOverlay: React.FC<ZoomTransitionOverlayProps> = ({
  zoomLevel,
  direction,
  triggerKey,
  lang,
  reducedMotion,
}) => {
  if (triggerKey <= 0) return null;

  const spec = getZoomSpec(zoomLevel);
  const ringAnimClass = reducedMotion
    ? 'opacity-0'
    : direction === 'in'
      ? 'animate-zoom-ring-in'
      : 'animate-zoom-ring-out';

  return (
    <div
      key={triggerKey}
      aria-live="polite"
      data-testid="zoom-transition-overlay"
      className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center overflow-hidden"
    >
      {/* Concentric optical focus ring */}
      {!reducedMotion && (
        <div
          className={`absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full border-2 ${ringAnimClass}`}
          style={{
            borderColor: `${spec.accentColor}99`,
            boxShadow: `0 0 36px ${spec.accentColor}33`,
          }}
        >
          <div
            className="absolute inset-5 rounded-full border border-dashed"
            style={{ borderColor: `${spec.accentColor}66` }}
          />
          <div
            className="absolute inset-12 rounded-full border"
            style={{ borderColor: `${spec.accentColor}44` }}
          />
        </div>
      )}

      {/* Brief optical scale readout */}
      <div
        className={`relative mt-44 sm:mt-52 px-4 py-2 rounded-lg bg-[#071620]/92 border text-center shadow-xl ${
          reducedMotion ? '' : 'animate-zoom-badge'
        }`}
        style={{ borderColor: `${spec.accentColor}66` }}
      >
        <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-display font-bold text-white">
          <span style={{ color: spec.accentColor }}>{t(spec.label, lang)}</span>
          <span className="text-[#4a7482]" aria-hidden="true">
            ·
          </span>
          <span className="font-mono-num text-[#eaf6f8]">{spec.scaleBarText}</span>
          <span className="font-mono-num text-[11px] text-[#9ec4ce]">
            ({spec.magnificationText})
          </span>
        </div>
        <div className="mt-1 flex items-center justify-center gap-2">
          <span
            className="inline-block h-[2px] w-14 rounded-full"
            style={{ backgroundColor: spec.accentColor }}
          />
          <span className="text-[11px] text-[#bfe3eb] max-w-xs truncate">
            {t(spec.description, lang)}
          </span>
        </div>
      </div>
    </div>
  );
};
