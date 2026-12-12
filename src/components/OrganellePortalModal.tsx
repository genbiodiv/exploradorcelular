import React from 'react';
import { X, Play, RotateCcw, Lock, CheckCircle2 } from 'lucide-react';
import type { Language, OrganelleId } from '../types/game';
import { MISSION_CATALOG, getOrganelleById } from '../data/organelles';
import { UI_STRINGS, t } from '../i18n/translations';

interface OrganellePortalModalProps {
  organelleId: OrganelleId | null;
  lang: Language;
  completedMissions: string[];
  missionCheckpoints: Record<string, number>;
  onStartMission: (missionId: string, fromCheckpoint: boolean) => void;
  onClose: () => void;
}

export const OrganellePortalModal: React.FC<OrganellePortalModalProps> = ({
  organelleId,
  lang,
  completedMissions,
  missionCheckpoints,
  onStartMission,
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
