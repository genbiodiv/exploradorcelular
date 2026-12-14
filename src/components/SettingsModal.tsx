import React from 'react';
import { X, Maximize2, Compass, Lock } from 'lucide-react';
import type {
  GameMode,
  GameSettings,
  GraphicsPreset,
  ResolutionScale,
  SensorNavigationMode,
} from '../types/game';
import { UI_STRINGS, t } from '../i18n/translations';
import { TERMINOLOGY_MODES, TERMINOLOGY_MODE_ORDER } from '../i18n/terminology';
import { VISUAL_AESTHETICS, VISUAL_AESTHETIC_ORDER } from '../three/aestheticConfig';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  problemsUnlocked: boolean;
  forceShowTouch: boolean;
  onUpdate: (partial: Partial<GameSettings>) => void;
  onToggleForceTouch: (val: boolean) => void;
  onOpenCalibration: () => void;
  onClose: () => void;
}

const PRESETS: GraphicsPreset[] = ['low', 'medium', 'high', 'ultra'];
const PRESET_LABELS: Record<GraphicsPreset, { en: string; es: string }> = {
  low: { en: 'Low', es: 'Baja' },
  medium: { en: 'Medium', es: 'Media' },
  high: { en: 'High', es: 'Alta' },
  ultra: { en: 'Ultra', es: 'Ultra' },
};
const RES_SCALES: ResolutionScale[] = [0.5, 0.75, 1.0, 1.25, 1.5];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  problemsUnlocked,
  forceShowTouch,
  onUpdate,
  onToggleForceTouch,
  onOpenCalibration,
  onClose,
}) => {
  if (!open) return null;
  const lang = settings.language;

  const canFullscreen =
    typeof document !== 'undefined' && Boolean(document.documentElement.requestFullscreen);

  const toggleFullscreen = () => {
    if (!canFullscreen) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen?.();
    } else {
      void document.documentElement.requestFullscreen?.();
    }
  };

  return (
    <div
      role="dialog"
      aria-label={t(UI_STRINGS.settings, lang)}
      className="fixed inset-0 z-40 bg-[#040e16]/86 flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-2xl max-h-[88vh] rounded-xl bg-[#081a26] border border-[#5cd6c8]/30 flex flex-col overflow-hidden">
        <div className="shrink-0 px-6 py-4 border-b border-[#5cd6c8]/18 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-white">
            {t(UI_STRINGS.settings, lang)}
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

        <div className="flex-1 min-h-0 p-6 overflow-y-auto bio-scroll space-y-6 text-sm text-[#dff4f7]">
          {/* Language & Display */}
          <section className="space-y-3">
            <h3 className="font-display text-base font-semibold text-[#7ddcd1]">
              {lang === 'en' ? 'Language & Interface' : 'Idioma e interfaz'}
            </h3>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>{lang === 'en' ? 'Language' : 'Idioma'}</span>
              <div className="flex gap-1.5">
                {(['en', 'es'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onUpdate({ language: code })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
                      settings.language === code
                        ? 'bg-[#2db5a3] text-[#04171d] border-[#2db5a3]'
                        : 'bg-[#0e2635] text-[#bddae0] border-[#5cd6c8]/20'
                    }`}
                  >
                    {code === 'en' ? 'English' : 'Español'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>{t(UI_STRINGS.languageStyleLabel, lang)}</span>
                <div className="flex gap-1.5">
                  {TERMINOLOGY_MODE_ORDER.map((modeId) => {
                    const meta = TERMINOLOGY_MODES[modeId];
                    const active = settings.terminologyMode === modeId;
                    return (
                      <button
                        key={modeId}
                        type="button"
                        onClick={() => onUpdate({ terminologyMode: modeId })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                          active
                            ? 'text-[#04171d]'
                            : 'bg-[#0e2635] text-[#bddae0] border-[#5cd6c8]/20'
                        }`}
                        style={
                          active
                            ? {
                                backgroundColor: meta.accentColor,
                                borderColor: meta.accentColor,
                              }
                            : undefined
                        }
                      >
                        {meta.shortLabel[lang]}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="text-xs text-[#95bec9]">
                {TERMINOLOGY_MODES[settings.terminologyMode].description[lang]}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>{t(UI_STRINGS.visualStyleLabel, lang)}</span>
                <div className="flex gap-1.5">
                  {VISUAL_AESTHETIC_ORDER.map((aestheticId) => {
                    const meta = VISUAL_AESTHETICS[aestheticId];
                    const active = (settings.visualAesthetic ?? 'ink_paper') === aestheticId;
                    return (
                      <button
                        key={aestheticId}
                        type="button"
                        data-testid={`settings-aesthetic-${aestheticId}`}
                        onClick={() => onUpdate({ visualAesthetic: aestheticId })}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                          active
                            ? 'bg-[#2db5a3] text-[#04171d] border-[#2db5a3]'
                            : 'bg-[#0e2635] text-[#bddae0] border-[#5cd6c8]/20 hover:border-[#5cd6c8]/45'
                        }`}
                      >
                        <span className="flex items-center gap-0.5" aria-hidden="true">
                          {meta.swatchColors.slice(0, 2).map((hex, i) => (
                            <span
                              key={i}
                              className="w-2 h-2 rounded-full border border-white/40"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                        <span>{meta.shortLabel[lang]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="text-xs text-[#95bec9]">
                {VISUAL_AESTHETICS[settings.visualAesthetic ?? 'ink_paper'].description[lang]}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>{lang === 'en' ? 'Game Mode' : 'Modo de juego'}</span>
                <div className="flex gap-1.5">
                  {(
                    [
                      { id: 'standard' as GameMode, label: { en: 'Standard', es: 'Estándar' }, locked: false },
                      { id: 'energy_aware' as GameMode, label: { en: 'Energy-Aware', es: 'Energía' }, locked: false },
                      { id: 'problems' as GameMode, label: { en: 'Crisis Mode', es: 'Problemas' }, locked: !problemsUnlocked },
                    ] as const
                  ).map((opt) => {
                    const active = (settings.gameMode ?? 'standard') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={opt.locked}
                        data-testid={`settings-gamemode-${opt.id}`}
                        onClick={() => !opt.locked && onUpdate({ gameMode: opt.id })}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                          opt.locked
                            ? 'bg-[#091822] text-[#5e7f8c] border-[#5cd6c8]/15 cursor-not-allowed'
                            : active
                              ? opt.id === 'problems'
                                ? 'bg-[#f43f5e] text-white border-[#fda4af] cursor-pointer'
                                : opt.id === 'energy_aware'
                                  ? 'bg-[#fbbf24] text-[#04171d] border-[#fde68a] cursor-pointer'
                                  : 'bg-[#2db5a3] text-[#04171d] border-[#2db5a3] cursor-pointer'
                              : 'bg-[#0e2635] text-[#bddae0] border-[#5cd6c8]/20 hover:border-[#5cd6c8]/45 cursor-pointer'
                        }`}
                      >
                        {opt.locked && <Lock className="w-3 h-3" />}
                        <span>{opt.label[lang]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="text-xs text-[#95bec9]">
                {(settings.gameMode ?? 'standard') === 'energy_aware'
                  ? lang === 'en'
                    ? 'Before each mission, enter the 3D Mitochondria oxidation chamber and use your tools to charge 100% energy.'
                    : 'Antes de cada misión entra en la cámara 3D de oxidación mitocondrial y usa tus herramientas para cargar el 100 % de energía.'
                  : !problemsUnlocked
                    ? lang === 'en'
                      ? 'Complete one Cell Division to unlock Crisis Mode (viral invasion, radiation DNA repair, apoptosis).'
                      : 'Completa una división celular para desbloquear el Modo Problemas (virus, radiación al ADN y apoptosis).'
                    : lang === 'en'
                      ? 'Switch freely between Standard, Energy-Aware, and Crisis Mode.'
                      : 'Cambia libremente entre Estándar, Consciente de energía y Modo Problemas.'}
              </p>
            </div>

            <label className="flex items-center justify-between gap-4">
              <span>
                {lang === 'en' ? 'Interface Scale' : 'Tamaño de la interfaz'}{' '}
                <span className="font-mono-num text-xs text-[#7ddcd1]">
                  {Math.round(settings.uiScale * 100)}%
                </span>
              </span>
              <input
                type="range"
                min={0.85}
                max={1.25}
                step={0.05}
                value={settings.uiScale}
                onChange={(e) => onUpdate({ uiScale: Number(e.target.value) })}
                className="w-40 accent-[#2db5a3]"
              />
            </label>

            <label className="flex items-center justify-between gap-4">
              <span>
                {lang === 'en' ? 'Brightness' : 'Brillo'}{' '}
                <span className="font-mono-num text-xs text-[#7ddcd1]">
                  {Math.round(settings.brightness * 100)}%
                </span>
              </span>
              <input
                type="range"
                min={0.7}
                max={1.4}
                step={0.05}
                value={settings.brightness}
                onChange={(e) => onUpdate({ brightness: Number(e.target.value) })}
                className="w-40 accent-[#2db5a3]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
              {[
                { key: 'showMinimap' as const, label: lang === 'en' ? 'Show Minimap' : 'Mostrar minimapa' },
                { key: 'showOrganelleLabels' as const, label: lang === 'en' ? 'Show Organelle Labels' : 'Etiquetas de orgánulos' },
                { key: 'showNavAssist' as const, label: lang === 'en' ? 'Navigation Guidance Beams' : 'Guías de navegación' },
                { key: 'reducedMotion' as const, label: lang === 'en' ? 'Reduced Motion Mode' : 'Reducir movimiento' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#0d2433] border border-[#5cd6c8]/15 cursor-pointer"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={settings[item.key]}
                    onChange={(e) => onUpdate({ [item.key]: e.target.checked })}
                    className="accent-[#2db5a3] w-4 h-4"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Graphics & Performance */}
          <section className="space-y-3 pt-4 border-t border-[#5cd6c8]/15">
            <h3 className="font-display text-base font-semibold text-[#7ddcd1]">
              {lang === 'en' ? 'Graphics & Performance' : 'Gráficos y rendimiento'}
            </h3>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>{lang === 'en' ? 'Quality Preset' : 'Calidad gráfica'}</span>
              <div className="flex gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onUpdate({ graphicsPreset: p })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
                      settings.graphicsPreset === p
                        ? 'bg-[#2db5a3] text-[#04171d] border-[#2db5a3]'
                        : 'bg-[#0e2635] text-[#bddae0] border-[#5cd6c8]/20'
                    }`}
                  >
                    {PRESET_LABELS[p][lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>{lang === 'en' ? '3D Resolution Scale' : 'Resolución 3D'}</span>
              <div className="flex gap-1.5">
                {RES_SCALES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onUpdate({ resolutionScale: s })}
                    className={`px-2.5 py-1.5 rounded-lg font-mono-num text-xs cursor-pointer border ${
                      settings.resolutionScale === s
                        ? 'bg-[#2db5a3] text-[#04171d] border-[#2db5a3] font-bold'
                        : 'bg-[#0e2635] text-[#bddae0] border-[#5cd6c8]/20'
                    }`}
                  >
                    {Math.round(s * 100)}%
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <label className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#0d2433] border border-[#5cd6c8]/15 cursor-pointer">
                <span>{lang === 'en' ? 'Auto Resolution Scaling' : 'Resolución automática'}</span>
                <input
                  type="checkbox"
                  checked={settings.autoResolution}
                  onChange={(e) => onUpdate({ autoResolution: e.target.checked })}
                  className="accent-[#2db5a3] w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#0d2433] border border-[#5cd6c8]/15 cursor-pointer">
                <span>{lang === 'en' ? 'Show FPS Counter' : 'Mostrar contador de FPS'}</span>
                <input
                  type="checkbox"
                  checked={settings.showFps}
                  onChange={(e) => onUpdate({ showFps: e.target.checked })}
                  className="accent-[#2db5a3] w-4 h-4"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>{lang === 'en' ? 'Frame-Rate Limit' : 'Límite de FPS'}</span>
              <div className="flex gap-1.5">
                {([0, 60, 30] as const).map((limit) => (
                  <button
                    key={limit}
                    type="button"
                    onClick={() => onUpdate({ fpsLimit: limit })}
                    className={`px-3 py-1.5 rounded-lg font-mono-num text-xs cursor-pointer border ${
                      settings.fpsLimit === limit
                        ? 'bg-[#2db5a3] text-[#04171d] border-[#2db5a3] font-bold'
                        : 'bg-[#0e2635] text-[#bddae0] border-[#5cd6c8]/20'
                    }`}
                  >
                    {limit === 0 ? (lang === 'en' ? 'Uncapped' : 'Sin límite') : `${limit} FPS`}
                  </button>
                ))}
              </div>
            </div>

            {canFullscreen && (
              <div className="flex items-center justify-between">
                <span>{lang === 'en' ? 'Display Mode' : 'Modo de pantalla'}</span>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#113042] hover:bg-[#19445c] text-xs font-medium cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#5cd6c8]" />
                  <span>{lang === 'en' ? 'Toggle Fullscreen' : 'Pantalla completa'}</span>
                </button>
              </div>
            )}
          </section>

          {/* Camera, Touch & Motion Sensors */}
          <section className="space-y-3 pt-4 border-t border-[#5cd6c8]/15">
            <h3 className="font-display text-base font-semibold text-[#7ddcd1]">
              {lang === 'en' ? 'Camera, Touch & Motion Sensors' : 'Cámara, controles táctiles y sensores'}
            </h3>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>{t(UI_STRINGS.cameraView, lang)} [V]</span>
              <div className="flex gap-1.5">
                {(['first_person', 'aerial'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onUpdate({ cameraMode: mode })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
                      settings.cameraMode === mode
                        ? 'bg-[#2db5a3] text-[#04171d] border-[#2db5a3]'
                        : 'bg-[#0e2635] text-[#bddae0] border-[#5cd6c8]/20'
                    }`}
                  >
                    {mode === 'aerial'
                      ? t(UI_STRINGS.cameraAerial, lang)
                      : t(UI_STRINGS.cameraFirstPerson, lang)}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between gap-4">
              <span>
                {lang === 'en' ? 'Field of View (FOV)' : 'Campo de visión (FOV)'}{' '}
                <span className="font-mono-num text-xs text-[#7ddcd1]">{settings.fov}°</span>
              </span>
              <input
                type="range"
                min={55}
                max={100}
                step={1}
                value={settings.fov}
                onChange={(e) => onUpdate({ fov: Number(e.target.value) })}
                className="w-40 accent-[#2db5a3]"
              />
            </label>

            <label className="flex items-center justify-between gap-4">
              <span>
                {lang === 'en' ? 'Camera Sensitivity' : 'Sensibilidad de la cámara'}{' '}
                <span className="font-mono-num text-xs text-[#7ddcd1]">
                  {settings.cameraSensitivity.toFixed(2)}×
                </span>
              </span>
              <input
                type="range"
                min={0.2}
                max={2.0}
                step={0.05}
                value={settings.cameraSensitivity}
                onChange={(e) => onUpdate({ cameraSensitivity: Number(e.target.value) })}
                className="w-40 accent-[#2db5a3]"
              />
            </label>

            <div className="space-y-2">
              <div className="text-xs text-[#9ec4ce]">
                {lang === 'en' ? 'Mobile Motion Sensor Mode' : 'Sensores de movimiento (móvil)'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(
                  [
                    { id: 'touch_only', label: UI_STRINGS.navModeTouch },
                    { id: 'touch_assisted', label: UI_STRINGS.navModeAssisted },
                    { id: 'gyro_immersive', label: UI_STRINGS.navModeGyro },
                  ] as Array<{ id: SensorNavigationMode; label: { en: string; es: string } }>
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onUpdate({ sensorMode: mode.id })}
                    className={`px-3 py-2 rounded-lg text-xs font-medium cursor-pointer border text-left ${
                      settings.sensorMode === mode.id
                        ? 'bg-[#12384a] border-[#5cd6c8] text-white'
                        : 'bg-[#0d2433] border-[#5cd6c8]/15 text-[#9ec4ce]'
                    }`}
                  >
                    {t(mode.label, lang)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  data-testid="settings-show-touch-checkbox"
                  checked={forceShowTouch}
                  onChange={(e) => onToggleForceTouch(e.target.checked)}
                  className="accent-[#2db5a3] w-4 h-4"
                />
                <span>
                  {lang === 'en'
                    ? 'Show On-Screen Navigation Controls'
                    : 'Mostrar controles de navegación en pantalla'}
                </span>
              </label>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCalibration();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#113042] hover:bg-[#19445c] text-xs font-medium text-[#fbbf24] cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{t(UI_STRINGS.sensorCalibration, lang)}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
              <label className="flex items-center justify-between gap-2">
                <span>
                  {lang === 'en' ? 'Controls Size' : 'Tamaño de controles'}{' '}
                  <span className="font-mono-num text-[#7ddcd1]">
                    {Math.round(settings.touchControlSize * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0.8}
                  max={1.35}
                  step={0.05}
                  value={settings.touchControlSize}
                  onChange={(e) => onUpdate({ touchControlSize: Number(e.target.value) })}
                  className="w-28 accent-[#2db5a3]"
                />
              </label>
              <label className="flex items-center justify-between gap-2">
                <span>
                  {t(UI_STRINGS.navControlsOpacity, lang)}{' '}
                  <span className="font-mono-num text-[#7ddcd1]" data-testid="settings-nav-opacity-value">
                    {Math.round(settings.touchControlOpacity * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  data-testid="settings-nav-opacity-slider"
                  min={0.15}
                  max={1.0}
                  step={0.05}
                  value={settings.touchControlOpacity}
                  onChange={(e) => onUpdate({ touchControlOpacity: Number(e.target.value) })}
                  className="w-28 accent-[#2db5a3]"
                />
              </label>
            </div>
          </section>

          {/* Audio */}
          <section className="space-y-3 pt-4 border-t border-[#5cd6c8]/15">
            <h3 className="font-display text-base font-semibold text-[#7ddcd1]">
              {lang === 'en' ? 'Audio & Ambient Music' : 'Sonido y música de ambiente'}
            </h3>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  data-testid="settings-music-enabled"
                  checked={settings.musicEnabled ?? true}
                  onChange={(e) => onUpdate({ musicEnabled: e.target.checked })}
                  className="accent-[#2db5a3] w-4 h-4"
                />
                <span>{lang === 'en' ? 'Ambient Environment Music' : 'Música de ambiente por entorno'}</span>
              </label>
              <label className="flex items-center gap-2 text-xs">
                <span>
                  {lang === 'en' ? 'Music' : 'Música'}{' '}
                  <span className="font-mono-num text-[#7ddcd1]">
                    {Math.round((settings.musicVolume ?? 0.55) * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.musicVolume ?? 0.55}
                  disabled={!(settings.musicEnabled ?? true) || settings.muted}
                  onChange={(e) => onUpdate({ musicVolume: Number(e.target.value) })}
                  className="w-36 accent-[#2db5a3] disabled:opacity-40"
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.muted}
                  onChange={(e) => onUpdate({ muted: e.target.checked })}
                  className="accent-[#2db5a3] w-4 h-4"
                />
                <span>{lang === 'en' ? 'Mute All Audio' : 'Silenciar todo el sonido'}</span>
              </label>
              <label className="flex items-center gap-2 text-xs">
                <span>
                  {lang === 'en' ? 'Master' : 'General'}{' '}
                  <span className="font-mono-num text-[#7ddcd1]">
                    {Math.round(settings.masterVolume * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.masterVolume}
                  onChange={(e) => onUpdate({ masterVolume: Number(e.target.value) })}
                  className="w-36 accent-[#2db5a3]"
                />
              </label>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
