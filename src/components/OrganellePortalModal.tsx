import React from 'react';
import { X, Play, RotateCcw, Lock, CheckCircle2, Zap, Navigation } from 'lucide-react';
import type { GameMode, Language, OrganelleId } from '../types/game';
import { MISSION_CATALOG, getOrganelleById } from '../data/organelles';
import { UI_STRINGS, t } from '../i18n/translations';

interface OrganellePortalModalProps {
  organelleId: OrganelleId | null;
  lang: Language;
  gameMode: GameMode;
  energyAwareCharged: boolean;
  completedMissions: string[];
  missionCheckpoints: Record<string, number>;
  onStartMission: (missionId: string, fromCheckpoint: boolean) => void;
  onStartOxidationMinigame: (pendingMissionId?: string) => void;
  onNavigateToMitochondria: () => void;
  onClose: () => void;
}

export const OrganellePortalModal: React.FC<OrganellePortalModalProps> = ({
  organelleId,
  lang,
  gameMode,
  energyAwareCharged,
  completedMissions,
  missionCheckpoints,
  onStartMission,
  onStartOxidationMinigame,
  onNavigateToMitochondria,
  onClose,
}) => {
  if (!organelleId) return null;
  const org = getOrganelleById(organelleId);
  if (!org) return null;

  const missions = MISSION_CATALOG.filter((m) => org.missionIds.includes(m.id));

  return (
    <div
      role="dialog"
      aria-label={t(org.name, lang)}
      className="fixed inset-0 z-30 bg-[#040e16]/85 flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-2xl max-h-[88vh] rounded-xl bg-[#081a26] border border-[#5cd6c8]/30 flex flex-col overflow-hidden">
        <div className="shrink-0 px-6 py-4 border-b border-[#5cd6c8]/18 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium" style={{ color: org.accentColor }}>
              {t(org.subtitle, lang)}
            </div>
            <h2 className="font-display text-2xl font-bold text-white mt-0.5">
              {t(org.name, lang)}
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

        <div className="flex-1 min-h-0 p-6 overflow-y-auto bio-scroll space-y-5">
          <p className="text-sm text-[#bddae0] leading-relaxed">
            {t(org.description, lang)}
          </p>

          {/* Energy-Aware Mode: Mitochondrial Oxidation Chamber or Navigation Prompt */}
          {gameMode === 'energy_aware' && (
            <div
              data-testid="energy-aware-portal-banner"
              className={`rounded-xl p-4 border space-y-2.5 ${
                energyAwareCharged
                  ? 'bg-[#072a23] border-[#34d399]/50'
                  : 'bg-[#261c0a] border-[#fbbf24]/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 font-display font-bold text-sm text-white">
                  <Zap
                    className={`w-4 h-4 ${
                      energyAwareCharged ? 'text-[#34d399]' : 'text-[#fbbf24]'
                    }`}
                  />
                  <span>
                    {energyAwareCharged
                      ? lang === 'en'
                        ? 'Energy-Aware Reserve: 100% Charged!'
                        : 'Reserva consciente de energía: ¡100 % cargada!'
                      : lang === 'en'
                        ? 'Energy-Aware Mode: Charge at the Mitochondria First'
                        : 'Modo consciente de energía: recarga primero en la mitocondria'}
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#d7e9ee] leading-relaxed">
                {organelleId === 'mitochondria'
                  ? energyAwareCharged
                    ? lang === 'en'
                      ? 'Your 3D oxidation run is complete! You can now launch any cellular mission—or run the 3D mitochondrial oxidation chamber again anytime.'
                      : '¡Completaste el recorrido 3D de oxidación! Ya puedes iniciar cualquier misión celular o volver a entrar en la cámara de oxidación.'
                    : lang === 'en'
                      ? 'You are at the Mitochondria! Enter the 3D Mitochondrial Oxidation Chamber and use your tools [2–5] across 4 stations to charge 100% mission energy.'
                      : '¡Estás en la mitocondria! Entra en la cámara 3D de oxidación y usa tus herramientas [2–5] en 4 estaciones para cargar al 100 % tu energía.'
                  : energyAwareCharged
                    ? lang === 'en'
                      ? 'Mitochondrial oxidation complete — you have enough energy to launch a mission here.'
                      : 'Oxidación mitocondrial lista: tienes energía suficiente para iniciar una misión aquí.'
                    : lang === 'en'
                      ? 'Every mission needs fresh energy from oxidation. Travel to the Mitochondria and run the 3D oxidation chamber before starting.'
                      : 'Cada misión necesita energía fresca producida por oxidación. Ve a la mitocondria y recorre la cámara 3D de oxidación antes de empezar.'}
              </p>
              <div className="flex flex-wrap gap-2">
                {organelleId === 'mitochondria' ? (
                  <button
                    type="button"
                    data-testid="open-oxidation-minigame-btn"
                    onClick={() => onStartOxidationMinigame()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#fbbf24] hover:bg-[#fcd34d] text-[#04171d] font-display font-bold text-xs cursor-pointer shadow-md"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>
                      {energyAwareCharged
                        ? lang === 'en'
                          ? 'Replay 3D Oxidation Run'
                          : 'Repetir recorrido 3D de oxidación'
                        : lang === 'en'
                          ? 'Enter 3D Oxidation Chamber'
                          : 'Entrar a la cámara 3D de oxidación'}
                    </span>
                  </button>
                ) : !energyAwareCharged ? (
                  <button
                    type="button"
                    data-testid="goto-mitochondria-btn"
                    onClick={onNavigateToMitochondria}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#fbbf24] hover:bg-[#fcd34d] text-[#04171d] font-display font-bold text-xs cursor-pointer shadow-md"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'en' ? 'Go to Mitochondria' : 'Ir a la mitocondria'}
                    </span>
                  </button>
                ) : null}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {missions.map((mission) => {
              const isPlayable = mission.status === 'playable';
              const isCompleted = completedMissions.includes(mission.id);
              const totalStages = mission.stageCount ?? 7;
              const savedCheckpoint = missionCheckpoints[mission.id] ?? 0;
              const hasCheckpoint = isPlayable && savedCheckpoint > 0 && !isCompleted;

              return (
                <div
                  key={mission.id}
                  className={`p-4 rounded-xl border ${
                    isPlayable
                      ? 'bg-[#0c2535] border-[#5cd6c8]/40'
                      : 'bg-[#091822] border-[#5cd6c8]/12 opacity-80'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-white">
                      {t(mission.title, lang)}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs font-medium">
                      {isPlayable ? (
                        isCompleted ? (
                          <span className="inline-flex items-center gap-1 text-[#34d399]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t(UI_STRINGS.completed, lang)}
                          </span>
                        ) : (
                          <span className="text-[#fbbf24]">
                            {t(UI_STRINGS.playable, lang)} · {totalStages} {lang === 'en' ? 'stages' : 'etapas'}
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#7ea4b0]">
                          <Lock className="w-3.5 h-3.5" />
                          {t(UI_STRINGS.comingSoon, lang)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-xs text-[#7ddcd1] mt-1">
                    {t(mission.concepts, lang)}
                  </div>
                  <p className="text-xs text-[#bddae0] mt-2 leading-relaxed">
                    {t(mission.summary, lang)}
                  </p>

                  {isPlayable ? (
                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      {gameMode === 'energy_aware' && !energyAwareCharged ? (
                        <button
                          type="button"
                          onClick={() =>
                            organelleId === 'mitochondria'
                              ? onStartOxidationMinigame(mission.id)
                              : onNavigateToMitochondria()
                          }
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#fbbf24] hover:bg-[#fcd34d] text-[#04171d] font-bold text-xs cursor-pointer whitespace-nowrap"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>
                            {organelleId === 'mitochondria'
                              ? lang === 'en'
                                ? 'Charge Energy via Oxidation First'
                                : 'Recargar energía con oxidación primero'
                              : lang === 'en'
                                ? 'Visit Mitochondria to Charge Energy'
                                : 'Ir a la mitocondria para cargar energía'}
                          </span>
                        </button>
                      ) : (
                        <>
                          {hasCheckpoint && (
                            <button
                              type="button"
                              onClick={() => onStartMission(mission.id, true)}
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] font-bold text-xs cursor-pointer whitespace-nowrap"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>
                                {t(UI_STRINGS.resumeCheckpoint, lang)} ({savedCheckpoint + 1}/{totalStages})
                              </span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onStartMission(mission.id, false)}
                            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-bold text-xs cursor-pointer whitespace-nowrap ${
                              hasCheckpoint
                                ? 'bg-[#123244] hover:bg-[#19445c] text-[#dff4f7] border border-[#5cd6c8]/25'
                                : 'bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d]'
                            }`}
                          >
                            {hasCheckpoint ? (
                              <RotateCcw className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {hasCheckpoint
                                ? t(UI_STRINGS.restartMission, lang)
                                : t(UI_STRINGS.launchMission, lang)}
                            </span>
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="mt-3 text-[11px] text-[#7ea4b0]">
                      {t(UI_STRINGS.notImplementedNote, lang)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
