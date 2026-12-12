import React from 'react';
import { X, Compass, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { GameSettings, SensorNavigationMode } from '../types/game';
import type { SensorCalibration, SmoothedSensorLook } from '../engine/sensorNav';
import { UI_STRINGS, t } from '../i18n/translations';

interface SensorCalibrationModalProps {
  open: boolean;
  settings: GameSettings;
  sensorAvailable: boolean;
  permissionState: 'idle' | 'granted' | 'denied' | 'unsupported';
  calibration: SensorCalibration;
  liveLook: SmoothedSensorLook;
  onRequestPermission: () => void;
  onCalibrateNeutral: () => void;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onClose: () => void;
}

export const SensorCalibrationModal: React.FC<SensorCalibrationModalProps> = ({
  open,
  settings,
  sensorAvailable,
  permissionState,
  calibration,
  liveLook,
  onRequestPermission,
  onCalibrateNeutral,
  onUpdateSettings,
  onClose,
}) => {
  if (!open) return null;
  const lang = settings.language;

  const yawDeg = Math.round((liveLook.yawRad * 180) / Math.PI);
  const pitchDeg = Math.round((liveLook.pitchRad * 180) / Math.PI);

  return (
    <div
      role="dialog"
      aria-label={t(UI_STRINGS.sensorCalibration, lang)}
      className="fixed inset-0 z-40 bg-[#040e16]/86 flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-xl bg-[#081a26] border border-[#5cd6c8]/30 overflow-hidden">
        <div className="shrink-0 px-6 py-4 border-b border-[#5cd6c8]/18 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#fbbf24]" />
            <h2 className="font-display text-lg font-bold text-white">
              {t(UI_STRINGS.sensorCalibration, lang)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(UI_STRINGS.close, lang)}
            className="p-1.5 rounded-lg text-[#9ec4ce] hover:text-white hover:bg-[#133245] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto bio-scroll p-6 space-y-5 text-sm text-[#dff4f7]">
          {/* Live Orientation Visualizer */}
          <div className="p-4 rounded-xl bg-[#06131c] border border-[#5cd6c8]/20 flex flex-col items-center">
            <svg viewBox="-60 -60 120 120" width="132" height="132">
              <circle cx="0" cy="0" r="52" fill="none" stroke="rgba(92,214,200,0.28)" strokeWidth="1.5" />
              <line x1="-52" y1="0" x2="52" y2="0" stroke="rgba(92,214,200,0.16)" />
              <line x1="0" y1="-52" x2="0" y2="52" stroke="rgba(92,214,200,0.16)" />
              <circle
                cx={Math.max(-42, Math.min(42, yawDeg * 0.8))}
                cy={Math.max(-42, Math.min(42, -pitchDeg * 0.8))}
                r="8"
                fill="#2db5a3"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            </svg>
            <div className="mt-2 font-mono-num text-xs text-[#8dc7d2]">
              {lang === 'en'
                ? `Yaw ${yawDeg}° · Pitch ${pitchDeg}°`
                : `Giro ${yawDeg}° · Inclinación ${pitchDeg}°`}{' '}
              ·{' '}
              {calibration.calibrated
                ? lang === 'en'
                  ? 'Neutral Pose Set'
                  : 'Posición neutra calibrada'
                : lang === 'en'
                  ? 'Default Neutral'
                  : 'Posición neutra por defecto'}
            </div>
          </div>

          {/* Sensor Status & Permission */}
          <div className="p-3 rounded-lg bg-[#0d2433] border border-[#5cd6c8]/18 text-xs flex items-start gap-2.5">
            {sensorAvailable && permissionState === 'granted' ? (
              <CheckCircle2 className="w-4 h-4 text-[#34d399] shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[#fbbf24] shrink-0 mt-0.5" />
            )}
            <p className="text-[#bddae0] leading-relaxed">
              {sensorAvailable && permissionState === 'granted'
                ? t(UI_STRINGS.sensorReady, lang)
                : t(UI_STRINGS.sensorUnavailable, lang)}
            </p>
          </div>

          {/* Navigation Mode Selection */}
          <div className="grid grid-cols-1 gap-2">
            {(
              [
                { id: 'touch_only', label: UI_STRINGS.navModeTouch },
                { id: 'touch_assisted', label: UI_STRINGS.navModeAssisted },
                { id: 'gyro_immersive', label: UI_STRINGS.navModeGyro },
              ] as Array<{ id: SensorNavigationMode; label: { en: string; es: string } }>
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onUpdateSettings({ sensorMode: m.id })}
                className={`px-3.5 py-2.5 rounded-lg text-xs font-medium text-left cursor-pointer border ${
                  settings.sensorMode === m.id
                    ? 'bg-[#12384a] border-[#5cd6c8] text-white'
                    : 'bg-[#0d2433] border-[#5cd6c8]/15 text-[#9ec4ce]'
                }`}
              >
                {t(m.label, lang)}
              </button>
            ))}
          </div>

          {/* Smoothing & Sensitivity */}
          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between gap-3">
              <span>
                {lang === 'en' ? 'Sensor Sensitivity' : 'Sensibilidad del sensor'}{' '}
                <span className="font-mono-num text-[#7ddcd1]">
                  {settings.sensorSensitivity.toFixed(1)}×
                </span>
              </span>
              <input
                type="range"
                min={0.4}
                max={2.0}
                step={0.1}
                value={settings.sensorSensitivity}
                onChange={(e) => onUpdateSettings({ sensorSensitivity: Number(e.target.value) })}
                className="w-40 accent-[#2db5a3]"
              />
            </label>
            <label className="flex items-center justify-between gap-3">
              <span>
                {lang === 'en' ? 'Motion Smoothing' : 'Suavizado del movimiento'}{' '}
                <span className="font-mono-num text-[#7ddcd1]">
                  {Math.round(settings.sensorSmoothing * 100)}%
                </span>
              </span>
              <input
                type="range"
                min={0.05}
                max={0.5}
                step={0.05}
                value={settings.sensorSmoothing}
                onChange={(e) => onUpdateSettings({ sensorSmoothing: Number(e.target.value) })}
                className="w-40 accent-[#2db5a3]"
              />
            </label>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={onRequestPermission}
              className="px-4 py-2.5 rounded-lg bg-[#113042] hover:bg-[#19445c] border border-[#5cd6c8]/30 text-xs font-medium text-[#dff4f7] cursor-pointer"
            >
              {t(UI_STRINGS.requestSensorPerm, lang)}
            </button>
            <button
              type="button"
              onClick={onCalibrateNeutral}
              className="px-4 py-2.5 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-[#04171d] font-bold text-xs cursor-pointer"
            >
              {t(UI_STRINGS.calibrateNeutral, lang)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
