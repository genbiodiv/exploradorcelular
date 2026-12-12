import React, { useEffect, useState } from 'react';
import { X, Award, BookMarked, Lock, CheckCircle2, Sparkles } from 'lucide-react';
import type { Language } from '../types/game';
import {
  MISSION_REWARDS,
  type MissionRewardBundle,
  type RelicShapeKind,
} from '../data/rewardsTrove';
import { MISSION_CATALOG } from '../data/organelles';
import { UI_STRINGS, t } from '../i18n/translations';

export type TroveTab = 'inventory' | 'concepts';

interface TroveModalProps {
  open: boolean;
  lang: Language;
  collectedRelicIds: string[];
  unlockedConceptIds: string[];
  allCollected?: boolean;
  initialTab?: TroveTab;
  focusMissionId?: string | null;
  onTriggerCellDivision?: () => void;
  onClose: () => void;
}

function renderRelicGlyph(shape: RelicShapeKind, color: string, unlocked: boolean) {
  const stroke = unlocked ? color : '#557582';
  const fill = unlocked ? `${color}28` : 'rgba(40,65,78,0.22)';
  switch (shape) {
    case 'crystal':
      return (
        <svg viewBox="0 0 36 36" width="32" height="32" fill="none">
          <polygon points="18,3 29,18 18,33 7,18" fill={fill} stroke={stroke} strokeWidth="2" />
          <polygon points="18,9 24,18 18,27 12,18" stroke={stroke} strokeWidth="1.2" opacity="0.8" />
        </svg>
      );
    case 'helix':
      return (
        <svg viewBox="0 0 36 36" width="32" height="32" fill="none">
          <path d="M10 6c10 4 16 8 16 12s-6 8-16 12" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M26 6c-10 4-16 8-16 12s6 8 16 12" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <line x1="13" y1="12" x2="23" y2="12" stroke={stroke} strokeWidth="1.4" />
          <line x1="12" y1="18" x2="24" y2="18" stroke={stroke} strokeWidth="1.4" />
          <line x1="13" y1="24" x2="23" y2="24" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'ring':
      return (
        <svg viewBox="0 0 36 36" width="32" height="32" fill="none">
          <circle cx="18" cy="18" r="11" fill={fill} stroke={stroke} strokeWidth="2.2" />
          <circle cx="18" cy="18" r="5" stroke={stroke} strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="18" cy="7" r="2.2" fill={stroke} />
          <circle cx="29" cy="18" r="2.2" fill={stroke} />
          <circle cx="18" cy="29" r="2.2" fill={stroke} />
          <circle cx="7" cy="18" r="2.2" fill={stroke} />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 36 36" width="32" height="32" fill="none">
          <polygon points="18,4 31,12 27,29 9,29 5,12" fill={fill} stroke={stroke} strokeWidth="2" />
          <path d="M18 4v25M5 12l13 6 13-6" stroke={stroke} strokeWidth="1.2" opacity="0.75" />
        </svg>
      );
    case 'cage':
      return (
        <svg viewBox="0 0 36 36" width="32" height="32" fill="none">
          <polygon points="18,4 30,11 30,25 18,32 6,25 6,11" fill={fill} stroke={stroke} strokeWidth="2" />
          <polygon points="18,10 25,14 25,22 18,26 11,22 11,14" stroke={stroke} strokeWidth="1.3" />
          <circle cx="18" cy="18" r="2.4" fill={stroke} />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 36 36" width="32" height="32" fill="none">
          <circle cx="18" cy="18" r="10" fill={fill} stroke={stroke} strokeWidth="2" />
          <path d="M18 4v6M18 26v6M4 18h6M26 18h6M8 8l4 4M24 24l4 4M28 8l-4 4M12 24l-4 4" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="18" cy="18" r="3.5" fill={stroke} />
        </svg>
      );
  }
}

export const TroveModal: React.FC<TroveModalProps> = ({
  open,
  lang,
  collectedRelicIds,
  unlockedConceptIds,
  allCollected = false,
  initialTab = 'inventory',
  focusMissionId = null,
  onTriggerCellDivision,
  onClose,
}) => {
  const [tab, setTab] = useState<TroveTab>(initialTab);
  const [selectedMissionId, setSelectedMissionId] = useState<string>(
    focusMissionId ?? MISSION_REWARDS[0].missionId
  );

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    if (focusMissionId) {
      setSelectedMissionId(focusMissionId);
    } else if (collectedRelicIds.length > 0) {
      const firstEarned = MISSION_REWARDS.find((r) =>
        collectedRelicIds.includes(r.relic.id)
      );
      if (firstEarned) setSelectedMissionId(firstEarned.missionId);
    }
  }, [open, initialTab, focusMissionId, collectedRelicIds]);

  if (!open) return null;

  const selectedBundle: MissionRewardBundle =
    MISSION_REWARDS.find((r) => r.missionId === selectedMissionId) ?? MISSION_REWARDS[0];
  const selectedRelicUnlocked = collectedRelicIds.includes(selectedBundle.relic.id);
  const selectedConceptUnlocked = unlockedConceptIds.includes(selectedBundle.concept.id);
  const missionMeta = MISSION_CATALOG.find((m) => m.id === selectedBundle.missionId);

  return (
    <div
      role="dialog"
      data-testid="trove-modal"
      aria-label={t(UI_STRINGS.trove, lang)}
      className="fixed inset-0 z-40 bg-[#040e16]/86 flex items-center justify-center p-3 sm:p-5 pointer-events-auto"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl bg-[#081a26] border border-[#5cd6c8]/32 overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="shrink-0 px-5 py-4 border-b border-[#5cd6c8]/20 flex flex-wrap items-center justify-between gap-3 bg-[#0a2130]">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-[#fbbf24]" />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
                {t(UI_STRINGS.trove, lang)}
              </h2>
              <p className="text-xs text-[#8dc7d2]">
                {lang === 'en'
                  ? 'Molecular artifacts earned in 3D missions and university-level biology principles unlocked along the way.'
                  : 'Artefactos moleculares obtenidos en tus misiones 3D y conceptos de biología celular que has ido desbloqueando.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(UI_STRINGS.close, lang)}
            className="w-9 h-9 rounded-lg bg-[#0f2938] hover:bg-[#194157] border border-[#5cd6c8]/25 text-[#d4ecf0] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="shrink-0 px-5 pt-3 pb-2 border-b border-[#5cd6c8]/15 flex flex-wrap items-center gap-2 bg-[#071722]">
          <button
            type="button"
            data-testid="trove-tab-inventory"
            onClick={() => setTab('inventory')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 cursor-pointer border transition-colors ${
              tab === 'inventory'
                ? 'bg-[#12384a] border-[#fbbf24]/60 text-white'
                : 'bg-[#0b2230] border-[#5cd6c8]/18 text-[#9ec4ce] hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#fbbf24]" />
            <span>{t(UI_STRINGS.inventoryTab, lang)}</span>
            <span className="font-mono-num text-[11px] text-[#fbbf24]">
              {collectedRelicIds.length}/{MISSION_REWARDS.length}
            </span>
          </button>

          <button
            type="button"
            data-testid="trove-tab-concepts"
            onClick={() => setTab('concepts')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 cursor-pointer border transition-colors ${
              tab === 'concepts'
                ? 'bg-[#12384a] border-[#5cd6c8]/70 text-white'
                : 'bg-[#0b2230] border-[#5cd6c8]/18 text-[#9ec4ce] hover:text-white'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5 text-[#5cd6c8]" />
            <span>{t(UI_STRINGS.conceptsTab, lang)}</span>
            <span className="font-mono-num text-[11px] text-[#5cd6c8]">
              {unlockedConceptIds.length}/{MISSION_REWARDS.length}
            </span>
          </button>

          {allCollected && onTriggerCellDivision && (
            <button
              type="button"
              data-testid="trove-trigger-division-btn"
              onClick={onTriggerCellDivision}
              className="ml-auto px-3.5 py-2 rounded-lg text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer bg-[#6d28d9] hover:bg-[#7c3aed] border border-[#c4b5fd]/50 text-white transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#fde047]" />
              <span>{t(UI_STRINGS.watchCellDivision, lang)}</span>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 overflow-y-auto md:overflow-hidden bio-scroll">
          {/* Left selector grid / list */}
          <div className="md:col-span-7 md:min-h-0 shrink-0 md:shrink overflow-y-auto bio-scroll p-4 border-b md:border-b-0 md:border-r border-[#5cd6c8]/16">
            {tab === 'inventory' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {MISSION_REWARDS.map((bundle) => {
                  const unlocked = collectedRelicIds.includes(bundle.relic.id);
                  const active = selectedMissionId === bundle.missionId;
                  return (
                    <button
                      key={bundle.relic.id}
                      type="button"
                      onClick={() => setSelectedMissionId(bundle.missionId)}
                      className={`p-3 rounded-xl text-left border transition-colors cursor-pointer flex flex-col gap-2 ${
                        active
                          ? 'bg-[#113142] border-[#5cd6c8]/70'
                          : unlocked
                            ? 'bg-[#0c2331] border-[#5cd6c8]/22 hover:border-[#5cd6c8]/45'
                            : 'bg-[#081924] border-[#5cd6c8]/10 opacity-75 hover:opacity-95'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-10 h-10 rounded-lg bg-[#071620] border border-[#5cd6c8]/18 flex items-center justify-center">
                          {renderRelicGlyph(bundle.relic.shape, bundle.relic.accentColor, unlocked)}
                        </div>
                        {unlocked ? (
                          <span
                            className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded"
                            style={{
                              backgroundColor: `${bundle.relic.accentColor}22`,
                              color: bundle.relic.accentColor,
                            }}
                          >
                            {bundle.relic.symbol}
                          </span>
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-[#5c7c8a]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {unlocked
                            ? t(bundle.relic.name, lang)
                            : lang === 'en'
                              ? 'Undiscovered Relic'
                              : 'Reliquia sin descubrir'}
                        </div>
                        <div className="text-[10px] text-[#84b2be] truncate mt-0.5">
                          {t(bundle.relic.category, lang)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                {MISSION_REWARDS.map((bundle, idx) => {
                  const unlocked = unlockedConceptIds.includes(bundle.concept.id);
                  const active = selectedMissionId === bundle.missionId;
                  const meta = MISSION_CATALOG.find((m) => m.id === bundle.missionId);
                  return (
                    <button
                      key={bundle.concept.id}
                      type="button"
                      onClick={() => setSelectedMissionId(bundle.missionId)}
                      className={`w-full p-3 rounded-lg text-left border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                        active
                          ? 'bg-[#113142] border-[#5cd6c8]/70'
                          : unlocked
                            ? 'bg-[#0c2331] border-[#5cd6c8]/20 hover:border-[#5cd6c8]/45'
                            : 'bg-[#081924] border-[#5cd6c8]/10 opacity-75 hover:opacity-95'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-[10px] text-[#7ddcd1]">
                          <span className="font-mono-num">#{String(idx + 1).padStart(2, '0')}</span>
                          {meta && <span className="truncate">{t(meta.title, lang)}</span>}
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-white truncate mt-0.5">
                          {unlocked
                            ? t(bundle.concept.title, lang)
                            : lang === 'en'
                              ? 'Locked Concept — Complete Mission to Unlock'
                              : 'Concepto bloqueado — Completa la misión'}
                        </div>
                      </div>
                      {unlocked ? (
                        <CheckCircle2 className="w-4 h-4 text-[#34d399] shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 text-[#5c7c8a] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right detail panel */}
          <div className="md:col-span-5 md:min-h-0 overflow-y-auto bio-scroll p-5 bg-[#071620]/70 space-y-4">
            {tab === 'inventory' ? (
              selectedRelicUnlocked ? (
                <>
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center border shrink-0"
                      style={{
                        backgroundColor: `${selectedBundle.relic.accentColor}1c`,
                        borderColor: `${selectedBundle.relic.accentColor}66`,
                      }}
                    >
                      {renderRelicGlyph(
                        selectedBundle.relic.shape,
                        selectedBundle.relic.accentColor,
                        true
                      )}
                    </div>
                    <div className="min-w-0">
                      <div
                        className="text-[11px] font-semibold uppercase tracking-wide"
                        style={{ color: selectedBundle.relic.accentColor }}
                      >
                        {t(selectedBundle.relic.category, lang)}
                      </div>
                      <h3 className="font-display text-lg font-bold text-white leading-tight mt-0.5">
                        {t(selectedBundle.relic.name, lang)}
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#d4ecf0] leading-relaxed">
                    {t(selectedBundle.relic.description, lang)}
                  </p>

                  <div className="p-3.5 rounded-lg bg-[#0c2433] border border-[#5cd6c8]/20 space-y-1">
                    <div className="text-[11px] font-semibold text-[#fbbf24]">
                      {lang === 'en' ? 'Biological Mastery Resonance' : 'Efecto biológico'}
                    </div>
                    <p className="text-xs text-[#d4ecf0] leading-relaxed">
                      {t(selectedBundle.relic.biologicalPower, lang)}
                    </p>
                  </div>

                  {missionMeta && (
                    <div className="text-[11px] text-[#8dc7d2] pt-2 border-t border-[#5cd6c8]/15">
                      {lang === 'en' ? 'Earned in mission:' : 'Obtenida en la misión:'}{' '}
                      <strong className="text-white">{t(missionMeta.title, lang)}</strong>
                    </div>
                  )}
                </>
              ) : (
                <div className="py-8 text-center space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-xl bg-[#0c2230] border border-[#5cd6c8]/18 flex items-center justify-center">
                    <Lock className="w-6 h-6 text-[#698e9c]" />
                  </div>
                  <div className="font-display text-base font-bold text-white">
                    {lang === 'en' ? 'Relic Not Yet Acquired' : 'Aún sin descubrir'}
                  </div>
                  <p className="text-xs text-[#9ec4ce] leading-relaxed">
                    {missionMeta
                      ? lang === 'en'
                        ? `Complete "${t(missionMeta.title, lang)}" to materialize this 3D molecular artifact and add it to your inventory.`
                        : `Completa «${t(missionMeta.title, lang)}» para conseguir este artefacto molecular 3D y añadirlo a tu colección.`
                      : ''}
                  </p>
                </div>
              )
            ) : selectedConceptUnlocked ? (
              <>
                <div>
                  <div
                    className="text-[11px] font-semibold uppercase tracking-wide"
                    style={{ color: selectedBundle.concept.accentColor }}
                  >
                    {missionMeta ? t(missionMeta.title, lang) : ''}
                  </div>
                  <h3 className="font-display text-lg font-bold text-white leading-snug mt-0.5">
                    {t(selectedBundle.concept.title, lang)}
                  </h3>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#7ddcd1]">
                    {lang === 'en' ? 'Core Principle' : 'Principio fundamental'}
                  </div>
                  <p className="text-xs sm:text-sm text-[#e3f4f7] leading-relaxed">
                    {t(selectedBundle.concept.corePrinciple, lang)}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-[#0c2433] border border-[#5cd6c8]/22 space-y-1">
                  <div className="text-[11px] font-semibold text-[#fbbf24]">
                    {lang === 'en' ? 'Molecular Pathway Logic' : 'Cómo funciona el proceso'}
                  </div>
                  <p className="text-xs text-[#d4ecf0] leading-relaxed">
                    {t(selectedBundle.concept.keyMechanism, lang)}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-[#0b212e] border border-[#34d399]/22 space-y-1">
                  <div className="text-[11px] font-semibold text-[#34d399]">
                    {lang === 'en' ? 'Biomedical & Real-World Significance' : 'Importancia biomédica'}
                  </div>
                  <p className="text-xs text-[#d4ecf0] leading-relaxed">
                    {t(selectedBundle.concept.realWorldConnection, lang)}
                  </p>
                </div>
              </>
            ) : (
              <div className="py-8 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-xl bg-[#0c2230] border border-[#5cd6c8]/18 flex items-center justify-center">
                  <Lock className="w-6 h-6 text-[#698e9c]" />
                </div>
                <div className="font-display text-base font-bold text-white">
                  {lang === 'en' ? 'Concept Locked' : 'Concepto bloqueado'}
                </div>
                <p className="text-xs text-[#9ec4ce] leading-relaxed">
                  {missionMeta
                    ? lang === 'en'
                      ? `Complete "${t(missionMeta.title, lang)}" to unlock this university cell biology entry in your Concept Trove.`
                      : `Completa «${t(missionMeta.title, lang)}» para desbloquear esta ficha en tu guía de conceptos.`
                    : ''}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
