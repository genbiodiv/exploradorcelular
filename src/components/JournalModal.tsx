import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, Circle, Lock } from 'lucide-react';
import type { Language, WorldMode } from '../types/game';
import { PLAYABLE_MISSION_LIST, getMissionBlueprint } from '../data/missionRegistry';
import { MISSION_CATALOG } from '../data/organelles';
import { UI_STRINGS, t } from '../i18n/translations';

interface JournalModalProps {
  open: boolean;
  lang: Language;
  activeMissionId: string;
  worldMode: WorldMode;
  currentStageIndex: number;
  missionCheckpoints: Record<string, number>;
  completedMissions: string[];
  onClose: () => void;
}

export const JournalModal: React.FC<JournalModalProps> = ({
  open,
  lang,
  activeMissionId,
  worldMode,
  currentStageIndex,
  missionCheckpoints,
  completedMissions,
  onClose,
}) => {
  const [tab, setTab] = useState<string>(activeMissionId);

  useEffect(() => {
    if (open) {
      setTab(worldMode === 'mission' ? activeMissionId : 'from-gene-to-signal');
    }
  }, [open, activeMissionId, worldMode]);

  if (!open) return null;

  const isCurriculum = tab === 'curriculum';
  const selectedBp = !isCurriculum ? getMissionBlueprint(tab) : null;
  const selectedDone = selectedBp ? completedMissions.includes(selectedBp.id) : false;
  const selectedProgressIdx = selectedBp
    ? worldMode === 'mission' && selectedBp.id === activeMissionId
      ? currentStageIndex
      : missionCheckpoints[selectedBp.id] ?? 0
    : 0;

  return (
    <div
      role="dialog"
      aria-label={t(UI_STRINGS.journal, lang)}
      className="fixed inset-0 z-30 bg-[#040e16]/85 flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-3xl max-h-[88vh] rounded-xl bg-[#081a26] border border-[#5cd6c8]/30 flex flex-col overflow-hidden">
        <div className="shrink-0 px-6 py-4 border-b border-[#5cd6c8]/18 flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-white">
            {t(UI_STRINGS.journal, lang)}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(UI_STRINGS.close, lang)}
            className="p-2 rounded-lg text-[#9ec4ce] hover:text-white hover:bg-[#133245] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Compact Single-Row Scrollable Mission Selector + All 13 Missions Overview */}
        <div className="shrink-0 px-6 py-2.5 border-b border-[#5cd6c8]/15 flex items-center gap-2 overflow-x-auto bio-scroll">
          <button
            type="button"
            onClick={() => setTab('curriculum')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer shrink-0 whitespace-nowrap ${
              isCurriculum
                ? 'bg-[#12384a] text-white border border-[#5cd6c8]/40'
                : 'text-[#8dc7d2] hover:text-white'
            }`}
          >
            {lang === 'en'
              ? `All Missions (${MISSION_CATALOG.length})`
              : `Todas (${MISSION_CATALOG.length})`}
          </button>
          {PLAYABLE_MISSION_LIST.map((bp) => {
            const done = completedMissions.includes(bp.id);
            const activeTab = tab === bp.id;
            return (
              <button
                key={bp.id}
                type="button"
                onClick={() => setTab(bp.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                  activeTab
                    ? 'bg-[#12384a] text-white border border-[#5cd6c8]/40'
                    : 'text-[#8dc7d2] hover:text-white'
                }`}
              >
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: done ? '#34d399' : bp.accentColor }}
                />
                <span>
                  {t(bp.shortTitle, lang)} ({bp.stages.length})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 min-h-0 p-6 overflow-y-auto bio-scroll space-y-3">
          {selectedBp
            ? selectedBp.stages.map((stage) => {
                const done = selectedDone || stage.index < selectedProgressIdx;
                const active = !selectedDone && stage.index === selectedProgressIdx;
                return (
                  <div
                    key={stage.index}
                    className={`p-3.5 rounded-lg border text-xs ${
                      active
                        ? 'bg-[#102e40] border-[#fbbf24]/50'
                        : done
                          ? 'bg-[#092128] border-[#34d399]/30'
                          : 'bg-[#071620] border-[#5cd6c8]/12 opacity-75'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 font-semibold text-sm text-white">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-[#34d399] shrink-0" />
                        ) : (
                          <Circle
                            className={`w-4 h-4 shrink-0 ${
                              active ? 'text-[#fbbf24]' : 'text-[#4c7280]'
                            }`}
                          />
                        )}
                        <span>{t(stage.title, lang)}</span>
                      </div>
                      <span className="text-[#7ddcd1] whitespace-nowrap">
                        {t(stage.compartment, lang)}
                      </span>
                    </div>
                    <p className="text-[#cde6ec] mt-1.5 pl-6">{t(stage.objective, lang)}</p>
                    {(done || active) && (
                      <p className="text-[#8dc7d2] mt-1.5 pl-6 leading-relaxed">
                        {t(stage.biologyNote, lang)}
                      </p>
                    )}
                  </div>
                );
              })
            : MISSION_CATALOG.map((m) => {
                const done = completedMissions.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setTab(m.id)}
                    className="w-full text-left p-3.5 rounded-lg bg-[#0a1e2b] hover:bg-[#102c3d] border border-[#5cd6c8]/16 hover:border-[#5cd6c8]/40 text-xs transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-white">
                        {t(m.title, lang)}
                      </span>
                      <span
                        className={
                          m.status === 'playable'
                            ? done
                              ? 'text-[#34d399]'
                              : 'text-[#fbbf24]'
                            : 'text-[#7ea4b0] inline-flex items-center gap-1'
                        }
                      >
                        {m.status === 'coming_soon' && <Lock className="w-3 h-3" />}
                        {m.status === 'playable'
                          ? done
                            ? t(UI_STRINGS.completed, lang)
                            : `${t(UI_STRINGS.playable, lang)} · ${m.stageCount ?? 6}`
                          : t(UI_STRINGS.comingSoon, lang)}
                      </span>
                    </div>
                    <div className="text-[#7ddcd1] mt-1">{t(m.concepts, lang)}</div>
                    <p className="text-[#a9ccd5] mt-1.5 leading-relaxed">{t(m.summary, lang)}</p>
                  </button>
                );
              })}
        </div>
      </div>
    </div>
  );
};
