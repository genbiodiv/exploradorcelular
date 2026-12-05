import React from 'react';
import { Sliders, Globe, Compass } from 'lucide-react';
import type { Language } from '../types/game';
import { UI_STRINGS, t } from '../i18n/translations';

interface TitleScreenProps {
  lang: Language;
  hasProgress: boolean;
  completedCount: number;
  onStart: () => void;
  onOpenSettings: () => void;
  onOpenCalibration: () => void;
  onToggleLanguage: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  lang,
  hasProgress,
  completedCount,
  onStart,
  onOpenSettings,
  onOpenCalibration,
  onToggleLanguage,
}) => {
  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-12 pointer-events-none"
      style={{
        background:
          'linear-gradient(90deg, rgba(5,16,24,0.84) 0%, rgba(5,16,24,0.52) 44%, rgba(5,16,24,0.08) 100%)',
      }}
    >
      {/* Top minimal language toggle */}
      <div className="flex items-center justify-between pointer-events-auto">
        <div className="text-xs font-mono-num tracking-wider text-[#8dc7d2]">
          {completedCount > 0
            ? lang === 'en'
              ? `${completedCount} / 1 Campaign Active · Living Animal Cell`
              : `${completedCount} / 1 Campaña Activa · Célula Animal Viva`
            : lang === 'en'
              ? '3D Cellular Biology Exploration'
              : 'Exploración 3D de Biología Celular'}
        </div>

        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label={lang === 'en' ? 'Switch language to Spanish' : 'Cambiar idioma a Inglés'}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#d8f1f5] bg-[#0b202e]/90 border border-[#5cd6c8]/25 rounded-lg hover:bg-[#133245] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-[#5cd6c8]" />
          <span>{lang === 'en' ? 'English / Español' : 'Español / English'}</span>
        </button>
      </div>

      {/* Left-third negative-space Title Lockup & Primary Start CTA */}
      <div className="max-w-lg pointer-events-auto my-auto">
        {/* Bespoke inline SVG biological cell & helix title emblem */}
        <div className="mb-5 flex items-center gap-4">
          <svg
            viewBox="0 0 72 72"
            width="64"
            height="64"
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

        <p className="text-sm md:text-base text-[#bddae0] leading-relaxed mb-7 max-w-md hud-text-shadow">
          {lang === 'en'
            ? 'Navigate a living eukaryotic cell in first person, manipulate molecular machinery, and guide a silent receptor gene all the way to a cellular signaling response.'
            : 'Explora una célula eucariota viva en primera persona, opera maquinaria molecular y guía un gen receptor silencioso hasta activar una respuesta celular completa.'}
        </p>

        {/* <= 3 focused menu actions */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="px-7 py-3.5 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] font-display font-bold text-base tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-lg"
          >
            {hasProgress ? t(UI_STRINGS.continueCell, lang) : t(UI_STRINGS.enterCell, lang)}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 px-4 py-3.5 rounded-lg bg-[#0d2433]/92 hover:bg-[#153549] text-[#dff4f7] border border-[#5cd6c8]/25 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sliders className="w-4 h-4 text-[#5cd6c8]" />
            <span>{t(UI_STRINGS.settings, lang)}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCalibration}
            className="inline-flex items-center gap-2 px-4 py-3.5 rounded-lg bg-[#0d2433]/92 hover:bg-[#153549] text-[#dff4f7] border border-[#5cd6c8]/25 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4 text-[#f5b942]" />
            <span>{t(UI_STRINGS.sensorCalibration, lang)}</span>
          </button>
        </div>
      </div>

      {/* Bottom single flat borderless control hint */}
      <div className="text-xs text-[#9ac4ce] hud-text-shadow tracking-wide">
        <span className="hidden md:inline">{t(UI_STRINGS.controlsHintDesktop, lang)}</span>
        <span className="md:hidden">{t(UI_STRINGS.controlsHintMobile, lang)}</span>
      </div>
    </div>
  );
};
