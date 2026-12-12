import React, { useState } from 'react';
import { X, Lock } from 'lucide-react';
import type { Language } from '../types/game';
import { MOLECULAR_ATLAS } from '../data/molecules';
import { UI_STRINGS, t } from '../i18n/translations';

interface AtlasModalProps {
  open: boolean;
  lang: Language;
  discoveredIds: string[];
  onClose: () => void;
}

export const AtlasModal: React.FC<AtlasModalProps> = ({
  open,
  lang,
  discoveredIds,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string>(MOLECULAR_ATLAS[0].id);
  if (!open) return null;

  const entry = MOLECULAR_ATLAS.find((m) => m.id === selectedId) ?? MOLECULAR_ATLAS[0];
  const isDiscovered = discoveredIds.includes(entry.id);

  return (
    <div
      role="dialog"
      aria-label={t(UI_STRINGS.atlas, lang)}
      className="fixed inset-0 z-30 bg-[#040e16]/85 flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-4xl max-h-[88vh] rounded-xl bg-[#081a26] border border-[#5cd6c8]/30 flex flex-col overflow-hidden">
        <div className="shrink-0 px-6 py-4 border-b border-[#5cd6c8]/18 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              {t(UI_STRINGS.atlas, lang)}
            </h2>
            <div className="text-xs text-[#8dc7d2] font-mono-num mt-0.5">
              {t(UI_STRINGS.discoveredCount, lang)}: {discoveredIds.length} / {MOLECULAR_ATLAS.length}
            </div>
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

        <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 overflow-y-auto md:overflow-hidden bio-scroll">
          <div className="md:col-span-5 md:min-h-0 shrink-0 md:shrink border-b md:border-b-0 md:border-r border-[#5cd6c8]/15 overflow-y-auto bio-scroll p-3 space-y-1.5 max-h-56 md:max-h-none">
            {MOLECULAR_ATLAS.map((item) => {
              const unlocked = discoveredIds.includes(item.id);
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full px-3 py-2.5 rounded-lg text-left flex items-center justify-between gap-2 cursor-pointer border text-xs ${
                    active
                      ? 'bg-[#12384a] border-[#5cd6c8]/50 text-white'
                      : 'bg-transparent border-transparent text-[#a9ccd5] hover:bg-[#0d2433]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-8 h-6 rounded font-mono-num text-[10px] font-bold flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: unlocked ? `${item.accentColor}26` : 'rgba(100,116,139,0.2)',
                        color: unlocked ? item.accentColor : '#64748b',
                      }}
                    >
                      {unlocked ? item.symbol : '?'}
                    </span>
                    <span className="truncate font-medium">
                      {unlocked ? t(item.name, lang) : '???'}
                    </span>
                  </div>
                  {!unlocked && <Lock className="w-3.5 h-3.5 text-[#5c7c88] shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="md:col-span-7 md:min-h-0 p-6 overflow-y-auto bio-scroll">
            {isDiscovered ? (
              <div className="space-y-4">
                <div className="text-xs font-medium" style={{ color: entry.accentColor }}>
                  {t(entry.category, lang)} · {t(entry.compartment, lang)}
                </div>
                <h3 className="font-display text-2xl font-bold text-white">
                  {t(entry.name, lang)}
                </h3>
                <p className="text-sm text-[#d1eaef] leading-relaxed">
                  {t(entry.summary, lang)}
                </p>

                <div className="pt-4 border-t border-[#5cd6c8]/15 space-y-3 text-xs">
                  <div>
                    <div className="text-[#7ddcd1] font-semibold mb-1">
                      {lang === 'en' ? 'Molecular Mechanism' : 'Mecanismo molecular'}
                    </div>
                    <p className="text-[#bddae0] leading-relaxed">{t(entry.mechanism, lang)}</p>
                  </div>
                  <div>
                    <div className="text-[#7ddcd1] font-semibold mb-1">
                      {t(UI_STRINGS.partnersLabel, lang)}
                    </div>
                    <p className="text-[#eff9fb]">{t(entry.partners, lang)}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-10 text-[#8dc7d2]">
                <Lock className="w-8 h-8 mb-3 opacity-60" />
                <p className="text-sm max-w-xs">{t(UI_STRINGS.undiscoveredMolecule, lang)}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
