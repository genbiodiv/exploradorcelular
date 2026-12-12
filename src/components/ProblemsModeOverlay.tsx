import React from 'react';
import {
  X,
  Shield,
  Crosshair,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
  Biohazard,
  Radiation,
  Flame,
} from 'lucide-react';
import type { Language, ProblemScenarioId } from '../types/game';
import {
  PROBLEM_SCENARIOS,
  PROBLEM_SCENARIO_LIST,
  type ProblemsSimulationState,
} from '../engine/problemsMode';
import { UI_STRINGS, t } from '../i18n/translations';

interface ProblemsModeOverlayProps {
  selectorOpen: boolean;
  activeState: ProblemsSimulationState | null;
  lang: Language;
  completedProblemIds: ProblemScenarioId[];
  onStartScenario: (id: ProblemScenarioId) => void;
  onCloseSelector: () => void;
  onFireAction: () => void;
  onTriggerShield: () => void;
  onExitScenario: () => void;
}

function renderScenarioIcon(id: ProblemScenarioId, color: string) {
  if (id === 'viral_invasion') {
    return <Biohazard className="w-5 h-5 shrink-0" style={{ color }} />;
  }
  if (id === 'radiation_attack') {
    return <Radiation className="w-5 h-5 shrink-0" style={{ color }} />;
  }
  return <Flame className="w-5 h-5 shrink-0" style={{ color }} />;
}

export const ProblemsModeOverlay: React.FC<ProblemsModeOverlayProps> = ({
  selectorOpen,
  activeState,
  lang,
  completedProblemIds,
  onStartScenario,
  onCloseSelector,
  onFireAction,
  onTriggerShield,
  onExitScenario,
}) => {
  // 1) Crisis Scenario Hub Selector Modal
  if (selectorOpen && !activeState) {
    return (
      <div
        role="dialog"
        data-testid="problems-selector-modal"
        aria-label={lang === 'en' ? 'Crisis Mode — Cellular Emergencies' : 'Modo Problemas — Emergencias celulares'}
        className="fixed inset-0 z-40 bg-[#040e16]/88 flex items-center justify-center p-4 pointer-events-auto"
      >
        <div className="w-full max-w-3xl max-h-[90vh] rounded-xl bg-[#0b1520] border border-[#f43f5e]/45 flex flex-col overflow-hidden shadow-2xl">
          <div className="shrink-0 px-6 py-4 border-b border-[#f43f5e]/22 bg-[#160e1a] flex items-start justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono-num uppercase tracking-wider text-[#fb7185] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>
                  {lang === 'en'
                    ? 'Unlocked After Cell Division · Crisis Mode'
                    : 'Desbloqueado tras la división celular · Modo Problemas'}
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                {lang === 'en'
                  ? 'Cellular Emergencies & Survival Protocols'
                  : 'Emergencias celulares y protocolos de defensa'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onCloseSelector}
              aria-label={t(UI_STRINGS.close, lang)}
              className="p-2 rounded-lg text-[#b4c6d4] hover:text-white hover:bg-[#23192b] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 min-h-0 p-6 overflow-y-auto bio-scroll space-y-4">
            <p className="text-xs sm:text-sm text-[#d4e3ec] leading-relaxed">
              {lang === 'en'
                ? 'Now that you have divided a cell and mastered its daily life, defend it against real cellular crises inside the expanded 3D cell: shoot down invading viruses, shield and repair DNA under external radiation, and execute clean apoptosis to prevent cancer.'
                : 'Ahora que lograste dividir una célula y conoces su vida interna, defiéndela ante crisis reales dentro del espacio 3D: dispara a virus invasores, protege y repara el ADN bajo radiación externa, y coordina la apoptosis para evitar el cáncer.'}
            </p>

            <div className="space-y-3">
              {PROBLEM_SCENARIO_LIST.map((sc) => {
                const isDone = completedProblemIds.includes(sc.id);
                return (
                  <div
                    key={sc.id}
                    className="rounded-xl p-4 bg-[#101c2a] border transition-colors"
                    style={{ borderColor: `${sc.accentColor}55` }}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        {renderScenarioIcon(sc.id, sc.accentColor)}
                        <div>
                          <h3 className="font-display text-base sm:text-lg font-bold text-white">
                            {t(sc.title, lang)}
                          </h3>
                          <div className="text-[11px] font-medium" style={{ color: sc.accentColor }}>
                            {t(sc.objectiveHint, lang)}
                          </div>
                        </div>
                      </div>

                      {isDone && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#06382b] border border-[#34d399]/50 text-[11px] font-semibold text-[#6ee7b7]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{t(UI_STRINGS.completed, lang)}</span>
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#c3d9e4] leading-relaxed mt-2.5">
                      {t(sc.briefing, lang)}
                    </p>

                    <div className="mt-3.5 flex items-center justify-end">
                      <button
                        type="button"
                        data-testid={`start-problem-${sc.id}`}
                        onClick={() => onStartScenario(sc.id)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-display font-bold text-xs sm:text-sm text-[#07111a] cursor-pointer shadow-md transition-opacity hover:opacity-90"
                        style={{ backgroundColor: sc.accentColor }}
                      >
                        <Crosshair className="w-4 h-4" />
                        <span>
                          {lang === 'en' ? 'Start Crisis Protocol' : 'Iniciar protocolo de crisis'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2) Active 3D Crisis HUD Overlay
  if (!activeState) return null;

  const meta = PROBLEM_SCENARIOS[activeState.scenarioId];
  const nextScenario = PROBLEM_SCENARIO_LIST.find((s) => s.order === meta.order + 1) ?? null;
  const threatRounded = Math.min(100, Math.round(activeState.threatPct));
  const threatColor =
    threatRounded >= 70 ? '#ef4444' : threatRounded >= 40 ? '#f59e0b' : '#34d399';

  const fireBtnLabel =
    activeState.scenarioId === 'viral_invasion'
      ? lang === 'en'
        ? 'Fire Pulse [E / Click]'
        : 'Disparar pulso [E / Clic]'
      : activeState.scenarioId === 'radiation_attack'
        ? lang === 'en'
          ? 'Repair DNA [E / Click]'
          : 'Reparar ADN [E / Clic]'
        : activeState.subPhase === 0
          ? lang === 'en'
            ? 'Open Mito Pore [E]'
            : 'Abrir poro [E]'
          : activeState.subPhase === 1
            ? lang === 'en'
              ? 'Assemble Caspase [E]'
              : 'Ensamblar caspasa [E]'
            : lang === 'en'
              ? 'Dismantle Target [E]'
              : 'Desmontar objetivo [E]';

  return (
    <div
      data-testid="problems-active-hud"
      className="fixed inset-0 z-25 pointer-events-none"
    >
      {/* Top-left-aligned Crisis Status Strip (cleanly clear of collapsed 34px left tab AND top-right utility bar) */}
      <div className="fixed top-2.5 left-12 w-[min(410px,calc(100vw-60px))] pointer-events-auto">
        <div
          className="rounded-xl bg-[#0d1420]/94 border px-3.5 py-2.5 shadow-xl space-y-1.5"
          style={{ borderColor: `${meta.accentColor}77` }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {renderScenarioIcon(activeState.scenarioId, meta.accentColor)}
              <span className="font-display font-bold text-xs sm:text-sm text-white truncate">
                {t(meta.title, lang)}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span
                data-testid="problem-score-readout"
                className="font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-white/10 text-[#fde68a]"
              >
                {activeState.score}/{activeState.targetScore}
              </span>
              <button
                type="button"
                data-testid="problem-exit-btn"
                onClick={onExitScenario}
                aria-label={t(UI_STRINGS.close, lang)}
                title={lang === 'en' ? 'Exit Crisis Mode' : 'Salir de Modo Problemas'}
                className="p-1 rounded-md bg-white/8 hover:bg-white/15 text-[#c7d9e4] hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Threat Danger Meter */}
          <div className="space-y-0.5">
            <div className="flex items-center justify-between text-[10px] font-mono-num">
              <span className="text-[#c7d9e4]">
                {activeState.scenarioId === 'viral_invasion'
                  ? lang === 'en'
                    ? 'Viral Colonization'
                    : 'Colonización viral'
                  : activeState.scenarioId === 'radiation_attack'
                    ? lang === 'en'
                      ? 'Mutation Load'
                      : 'Carga de mutaciones'
                    : lang === 'en'
                      ? 'Uncontrolled Cancer Risk'
                      : 'Riesgo de crecimiento canceroso'}
              </span>
              <span style={{ color: threatColor }} className="font-bold">
                {threatRounded}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[#1a2434] overflow-hidden">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${Math.max(2, threatRounded)}%`,
                  backgroundColor: threatColor,
                }}
              />
            </div>
          </div>

          <p className="text-[11px] text-[#e0eef5] leading-snug">
            {t(activeState.statusBanner, lang)}
          </p>
        </div>
      </div>

      {/* Bottom-center Crisis Action Controls (Fire / Shield) while active */}
      {activeState.status === 'active' && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2.5 pointer-events-auto">
          <button
            type="button"
            data-testid="problem-fire-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onFireAction();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-display font-bold text-xs sm:text-sm text-[#07111a] shadow-lg cursor-pointer"
            style={{ backgroundColor: meta.accentColor }}
          >
            <Crosshair className="w-4 h-4" />
            <span>{fireBtnLabel}</span>
          </button>

          <button
            type="button"
            data-testid="problem-shield-btn"
            disabled={activeState.shieldCooldownSec > 0}
            onClick={(e) => {
              e.currentTarget.blur();
              onTriggerShield();
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-display font-bold text-xs sm:text-sm border shadow-lg cursor-pointer transition-colors ${
              activeState.shieldActiveSec > 0
                ? 'bg-[#0ea5e9] text-[#04171d] border-[#7dd3fc]'
                : activeState.shieldCooldownSec > 0
                  ? 'bg-[#0e1c2a]/90 text-[#7ea1b5] border-[#38bdf8]/20 cursor-not-allowed'
                  : 'bg-[#0e2a3c]/95 hover:bg-[#16415c] text-[#7dd3fc] border-[#38bdf8]/60'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>
              {activeState.shieldActiveSec > 0
                ? `${lang === 'en' ? 'Shield Active' : 'Escudo activo'} (${Math.ceil(activeState.shieldActiveSec)}s)`
                : activeState.shieldCooldownSec > 0
                  ? `${lang === 'en' ? 'Recharging' : 'Recargando'} (${Math.ceil(activeState.shieldCooldownSec)}s)`
                  : lang === 'en'
                    ? 'Defense Shield [F]'
                    : 'Escudo protector [F]'}
            </span>
          </button>
        </div>
      )}

      {/* Victory / Defeat Result Modal */}
      {activeState.status !== 'active' && (
        <div
          data-testid="problem-result-modal"
          className="fixed inset-0 bg-[#040c14]/78 flex items-center justify-center p-4 pointer-events-auto"
        >
          <div
            className="w-full max-w-lg rounded-xl bg-[#0a1622] border p-6 shadow-2xl space-y-4 text-center"
            style={{
              borderColor:
                activeState.status === 'victory'
                  ? 'rgba(52, 211, 153, 0.65)'
                  : 'rgba(248, 113, 113, 0.65)',
            }}
          >
            <div
              className="text-xs font-mono-num uppercase tracking-wider font-bold"
              style={{
                color: activeState.status === 'victory' ? '#34d399' : '#fb7185',
              }}
            >
              {activeState.status === 'victory'
                ? lang === 'en'
                  ? 'Crisis Resolved'
                  : 'Crisis resuelta'
                : lang === 'en'
                  ? 'Cellular Threshold Exceeded'
                  : 'Límite celular superado'}
            </div>
            <h3 className="font-display text-2xl font-extrabold text-white">
              {t(meta.title, lang)}
            </h3>
            <p className="text-sm text-[#d0e5ee] leading-relaxed">
              {activeState.status === 'victory'
                ? t(meta.victoryMessage, lang)
                : t(meta.defeatMessage, lang)}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onStartScenario(activeState.scenarioId)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#132c3e] hover:bg-[#1b3e57] border border-[#5cd6c8]/30 text-xs sm:text-sm font-semibold text-white cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#5cd6c8]" />
                <span>{lang === 'en' ? 'Retry Crisis' : 'Reintentar'}</span>
              </button>

              {activeState.status === 'victory' && nextScenario && (
                <button
                  type="button"
                  onClick={() => onStartScenario(nextScenario.id)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#34d399] hover:bg-[#4ade80] text-[#04171d] font-display font-bold text-xs sm:text-sm cursor-pointer shadow-lg"
                >
                  <span>{t(nextScenario.shortTitle, lang)}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onExitScenario}
                className="px-4 py-2.5 rounded-lg bg-transparent hover:bg-[#102433] border border-[#5cd6c8]/25 text-xs sm:text-sm text-[#b9dbe4] hover:text-white cursor-pointer"
              >
                {lang === 'en' ? 'Return to Cell' : 'Volver a la célula'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
