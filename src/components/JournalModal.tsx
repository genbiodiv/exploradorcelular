import React, { useState } from 'react';
import { X, CheckCircle2, Circle, Lock } from 'lucide-react';
import type { Language } from '../types/game';
import { GENE_TO_SIGNAL_STAGES } from '../data/missionGeneToSignal';
import { MISSION_CATALOG } from '../data/organelles';
import { UI_STRINGS, t } from '../i18n/translations';

interface JournalModalProps {
  open: boolean;
  lang: Language;
  currentStageIndex: number;
  completedMissions: string[];
  onClose: () => void;
}

export const JournalModal: React.FC<JournalModalProps> = ({
  open,
  lang,
  currentStageIndex,
  completedMissions,
  onClose,
}) => {
  const [tab, setTab] = useState<'campaign' | 'curriculum'>('campaign');
  if (!open) return null;

  const campaignDone = completedMissions.includes('from-gene-to-signal');

  return (
    <div
      role="dialog"
      aria-label={t(UI_STRINGS.journal, lang)}
      className="fixed inset-0 z-30 bg-[#040e16]/85 flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-3xl max-h-[88vh] rounded-xl bg-[#081a26] border border-[#5cd6c8]/30 flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#5cd6c8]/18 flex items-center justify-between gap-4">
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

        {/* Clean segmented tabs */}
        <div className="px-6 pt-3 pb-2 border-b border-[#5cd6c8]/15 flex gap-2">
          <button
            type="button"
            onClick={() => setTab('campaign')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              tab === 'campaign'
                ? 'bg-[#12384a] text-white border border-[#5cd6c8]/40'
                : 'text-[#8dc7d2] hover:text-white'
            }`}
          >
            {lang === 'en' ? 'From Gene to Signal (13 Stages)' : 'Del Gen a la Señal (13 Etapas)'}
          </button>
          <button
            type="button"
            onClick={() => setTab('curriculum')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              tab === 'curriculum'
                ? 'bg-[#12384a] text-white border border-[#5cd6c8]/40'
                : 'text-[#8dc7d2] hover:text-white'
            }`}
          >
            {lang === 'en' ? 'Cell Curriculum Missions' : 'Misiones del Currículo Celular'}
          </button>
        </div>

        <div className="p-6 overflow-y-auto bio-scroll space-y-3">
          {tab === 'campaign'
            ? GENE_TO_SIGNAL_STAGES.map((stage) => {
                const done = campaignDone || stage.index < currentStageIndex;
                const active = !campaignDone && stage.index === currentStageIndex;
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
                  <div
                    key={m.id}
                    className="p-3.5 rounded-lg bg-[#0a1e2b] border border-[#5cd6c8]/16 text-xs"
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
                            : t(UI_STRINGS.playable, lang)
                          : t(UI_STRINGS.comingSoon, lang)}
                      </span>
                    </div>
                    <div className="text-[#7ddcd1] mt-1">{t(m.concepts, lang)}</div>
                    <p className="text-[#a9ccd5] mt-1.5 leading-relaxed">{t(m.summary, lang)}</p>
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
};
