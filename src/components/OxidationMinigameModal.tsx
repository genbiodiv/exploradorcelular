import React, { useEffect, useState } from 'react';
import { X, Zap, CheckCircle2, Flame, Wind, Gauge, Play, RotateCcw } from 'lucide-react';
import type { Language, LocalizedText } from '../types/game';
import {
  OXIDATION_MODAL_COPY,
  OXIDATION_STEPS,
  advanceOxidationMinigame,
  createOxidationMinigameState,
  type OxidationMinigameState,
  type OxidationStepId,
} from '../engine/oxidationMinigame';
import { UI_STRINGS, t } from '../i18n/translations';
import { bioAudio } from '../engine/audio';

interface OxidationMinigameModalProps {
  open: boolean;
  lang: Language;
  pendingMissionTitle?: LocalizedText | null;
  onComplete: () => void;
  onClose: () => void;
}

const METER_LABELS: Record<'fuel' | 'carriers' | 'oxygen' | 'gradient', LocalizedText> = {
  fuel: {
    en: 'Fuel Oxidized',
    es: 'Combustible oxidado',
    simple: { en: 'Sugar Broken Down', es: 'Azúcar descompuesto' },
    process: { en: 'Fuel Oxidation', es: 'Oxidación de combustible' },
  },
  carriers: {
    en: 'NADH / FADH₂ Load',
    es: 'Carga NADH / FADH₂',
    simple: { en: 'Loaded Spark Shuttles', es: 'Lanzaderas de chispas' },
    process: { en: 'Electron Carriers', es: 'Transportadores activos' },
  },
  oxygen: {
    en: 'O₂ Reduced to H₂O',
    es: 'O₂ reducido a H₂O',
    simple: { en: 'Oxygen Relay Active', es: 'Relevo con oxígeno' },
    process: { en: 'Oxygen Consumption', es: 'Consumo de oxígeno' },
  },
  gradient: {
    en: 'H⁺ Proton Gradient',
    es: 'Gradiente de protones H⁺',
    simple: { en: 'Pressure Dam Level', es: 'Presión en la represa' },
    process: { en: 'Membrane Gradient', es: 'Gradiente de membrana' },
  },
};

export const OxidationMinigameModal: React.FC<OxidationMinigameModalProps> = ({
  open,
  lang,
  pendingMissionTitle,
  onComplete,
  onClose,
}) => {
  const [state, setState] = useState<OxidationMinigameState>(() => createOxidationMinigameState(2));

  useEffect(() => {
    if (open) {
      setState(createOxidationMinigameState(2));
    }
  }, [open]);

  if (!open) return null;

  const handleStep = (stepId: OxidationStepId) => {
    const next = advanceOxidationMinigame(state, stepId);
    setState(next);
    if (next.lastActionWasCorrect) {
      if (next.isComplete) {
        bioAudio.playMissionComplete();
      } else {
        bioAudio.playSuccess(next.stepIndex);
      }
    } else {
      bioAudio.playError();
    }
  };

  const meters = [
    { key: 'fuel' as const, value: state.fuelOxidized, color: '#fbbf24', icon: Flame },
    { key: 'carriers' as const, value: state.electronCarriers, color: '#38bdf8', icon: Zap },
    { key: 'oxygen' as const, value: state.oxygenConsumed, color: '#60a5fa', icon: Wind },
    { key: 'gradient' as const, value: state.protonGradient, color: '#c084fc', icon: Gauge },
  ];

  return (
    <div
      role="dialog"
      data-testid="oxidation-minigame-modal"
      aria-label={t(OXIDATION_MODAL_COPY.title, lang)}
      className="fixed inset-0 z-40 bg-[#040e16]/88 flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-2xl max-h-[90vh] rounded-xl bg-[#081a26] border border-[#fbbf24]/40 flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="shrink-0 px-5 py-4 border-b border-[#fbbf24]/20 flex items-start justify-between gap-4 bg-[#0b212e]">
          <div>
            <div className="text-[11px] font-mono-num uppercase tracking-wider text-[#fbbf24]">
              {t(OXIDATION_MODAL_COPY.eyebrow, lang)}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
              {t(OXIDATION_MODAL_COPY.title, lang)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(UI_STRINGS.close, lang)}
            className="p-2 rounded-lg text-[#9ec4ce] hover:text-white hover:bg-[#133245] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 min-h-0 p-5 overflow-y-auto bio-scroll space-y-4">
          <p className="text-xs sm:text-sm text-[#cce4ea] leading-relaxed">
            {t(OXIDATION_MODAL_COPY.intro, lang)}
          </p>

          {/* Overall Mission Energy Charge Bar */}
          <div className="rounded-xl bg-[#06141e] border border-[#34d399]/30 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#e6f7fa] flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#34d399]" />
                <span>
                  {lang === 'en' ? 'Mission Energy Reserve' : 'Reserva de energía para la misión'}
                </span>
              </span>
              <span
                data-testid="oxidation-charge-pct"
                className="font-mono-num font-bold text-[#34d399]"
              >
                {state.energyChargePct}% ·{' '}
                {lang === 'en'
                  ? `Cycle ${Math.min(state.cyclesCompleted + (state.isComplete ? 0 : 1), state.totalCycles)}/${state.totalCycles}`
                  : `Ciclo ${Math.min(state.cyclesCompleted + (state.isComplete ? 0 : 1), state.totalCycles)}/${state.totalCycles}`}
              </span>
            </div>
            <div className="h-3 rounded-full bg-[#0d2736] overflow-hidden border border-[#5cd6c8]/20">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${Math.max(4, state.energyChargePct)}%`,
                  background: 'linear-gradient(90deg, #fbbf24 0%, #34d399 100%)',
                }}
              />
            </div>

            {/* 4 Live Mitochondrial Chamber Meters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              {meters.map((m) => {
                const Icon = m.icon;
                return (
                  <div
                    key={m.key}
                    className="rounded-lg bg-[#0b1f2c] border border-[#5cd6c8]/15 p-2 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] text-[#bfe3eb]">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Icon className="w-3 h-3 shrink-0" style={{ color: m.color }} />
                        <span className="truncate">{t(METER_LABELS[m.key], lang)}</span>
                      </span>
                      <span className="font-mono-num font-semibold text-white shrink-0">
                        {m.value}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#071620] overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${Math.max(2, m.value)}%`,
                          backgroundColor: m.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Coaching Feedback Banner */}
          <div
            data-testid="oxidation-feedback"
            className="rounded-lg px-3.5 py-2.5 text-xs sm:text-sm leading-snug border"
            style={{
              backgroundColor: state.isComplete
                ? 'rgba(6, 52, 42, 0.9)'
                : state.lastActionWasCorrect
                  ? 'rgba(11, 37, 52, 0.9)'
                  : 'rgba(62, 20, 28, 0.9)',
              borderColor: state.isComplete
                ? 'rgba(52, 211, 153, 0.65)'
                : state.lastActionWasCorrect
                  ? 'rgba(92, 214, 200, 0.35)'
                  : 'rgba(248, 113, 113, 0.6)',
              color: state.isComplete
                ? '#d1fae5'
                : state.lastActionWasCorrect
                  ? '#dff4f7'
                  : '#fee2e2',
            }}
          >
            {t(state.lastFeedback, lang)}
          </div>

          {/* 4 Interactive Oxidation Chamber Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {OXIDATION_STEPS.map((step) => {
              const isExpected = !state.isComplete && state.stepIndex === step.order;
              const isPastInCycle = !state.isComplete && step.order < state.stepIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  data-testid={`oxidation-step-${step.id}`}
                  disabled={state.isComplete}
                  onClick={() => handleStep(step.id)}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer disabled:opacity-65 disabled:cursor-default ${
                    isExpected
                      ? 'bg-[#123346] shadow-lg'
                      : isPastInCycle
                        ? 'bg-[#09202d] opacity-80'
                        : 'bg-[#0a1d2a] hover:bg-[#102a3b]'
                  }`}
                  style={{
                    borderColor: isExpected
                      ? step.accentColor
                      : isPastInCycle
                        ? 'rgba(52, 211, 153, 0.45)'
                        : 'rgba(92, 214, 200, 0.2)',
                    boxShadow: isExpected ? `0 0 0 1px ${step.accentColor}88` : undefined,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-display font-bold text-xs sm:text-sm"
                      style={{ color: isExpected ? step.accentColor : '#ffffff' }}
                    >
                      {t(step.buttonLabel, lang)}
                    </span>
                    {isExpected ? (
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-bold text-[#04171d] shrink-0"
                        style={{ backgroundColor: step.accentColor }}
                      >
                        {lang === 'en' ? 'NEXT' : 'SIGUIENTE'}
                      </span>
                    ) : isPastInCycle || state.isComplete ? (
                      <CheckCircle2 className="w-4 h-4 text-[#34d399] shrink-0" />
                    ) : null}
                  </div>
                  <div className="text-[11px] text-[#8dc7d2] mt-1">
                    {t(step.shortTitle, lang)}
                  </div>
                  <div
                    className="text-[10.5px] font-mono-num mt-1.5"
                    style={{ color: step.accentColor }}
                  >
                    {t(step.reactionTag, lang)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 px-5 py-3.5 border-t border-[#5cd6c8]/18 bg-[#06141e] flex flex-wrap items-center justify-between gap-3">
          {state.isComplete ? (
            <>
              <button
                type="button"
                onClick={() => setState(createOxidationMinigameState(2))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0f2938] hover:bg-[#183f56] border border-[#5cd6c8]/25 text-xs font-medium text-[#d8f1f5] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#5cd6c8]" />
                <span>{lang === 'en' ? 'Play Again' : 'Volver a practicar'}</span>
              </button>
              <button
                type="button"
                data-testid="oxidation-complete-cta"
                onClick={onComplete}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#34d399] hover:bg-[#4ade80] text-[#04171d] font-display font-bold text-xs sm:text-sm cursor-pointer shadow-lg"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {pendingMissionTitle
                    ? lang === 'en'
                      ? `Launch: ${t(pendingMissionTitle, lang)}`
                      : `Iniciar: ${t(pendingMissionTitle, lang)}`
                    : lang === 'en'
                      ? 'Energy Ready — Return to Cell'
                      : 'Energía lista — Volver a la célula'}
                </span>
              </button>
            </>
          ) : (
            <>
              <span className="text-[11px] text-[#8dc7d2]">
                {lang === 'en'
                  ? 'Activate steps 1 → 2 → 3 → 4 twice to reach 100% mission charge.'
                  : 'Activa los pasos 1 → 2 → 3 → 4 dos veces para alcanzar el 100 % de carga.'}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg bg-[#0f2938] hover:bg-[#183f56] border border-[#5cd6c8]/25 text-xs font-medium text-[#d8f1f5] cursor-pointer"
              >
                {t(UI_STRINGS.close, lang)}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
