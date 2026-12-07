import React, { useRef, useState } from 'react';
import { Scan, Hand, ArrowUp, ArrowDown } from 'lucide-react';
import type { GameSettings } from '../types/game';
import { UI_STRINGS, t } from '../i18n/translations';

interface MobileControlsProps {
  settings: GameSettings;
  visible: boolean;
  onMoveVector: (vx: number, vz: number) => void;
  onSwimVertical: (vy: number) => void;
  onLookDelta: (dx: number, dy: number) => void;
  onInteract: () => void;
  onInspect: () => void;
}

/**
 * Independent multitouch controls for smartphones and tablets:
 * - Left thumb virtual joystick for 3D swimming forward/strafe.
 * - Right-side touch drag surface for simultaneous smooth camera rotation.
 * - Compact vertical buoyancy Ascend/Dive buttons + Interact & Scan buttons.
 */
export const MobileControls: React.FC<MobileControlsProps> = ({
  settings,
  visible,
  onMoveVector,
  onSwimVertical,
  onLookDelta,
  onInteract,
  onInspect,
}) => {
  const lang = settings.language;
  const joyTouchId = useRef<number | null>(null);
  const joyCenter = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lookTouchId = useRef<number | null>(null);
  const lookPrev = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  if (!visible) return null;

  const scale = settings.touchControlSize;
  const opacity = settings.touchControlOpacity;
  const maxRadius = 42 * scale;
  const baseSize = Math.round(112 * scale);
  const knobSize = Math.round(44 * scale);

  const handleJoyStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (joyTouchId.current !== null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    joyTouchId.current = touch.identifier;
    joyCenter.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateJoy(touch.clientX, touch.clientY);
  };

  const updateJoy = (clientX: number, clientY: number) => {
    const dx = clientX - joyCenter.current.x;
    const dy = clientY - joyCenter.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const ox = Math.cos(angle) * clamped;
    const oy = Math.sin(angle) * clamped;
    setKnobOffset({ x: ox, y: oy });
    onMoveVector(ox / maxRadius, -oy / maxRadius);
  };

  const handleJoyMove = (e: React.TouchEvent<HTMLDivElement>) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === joyTouchId.current) {
        updateJoy(touch.clientX, touch.clientY);
        break;
      }
    }
  };

  const handleJoyEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joyTouchId.current) {
        joyTouchId.current = null;
        setKnobOffset({ x: 0, y: 0 });
        onMoveVector(0, 0);
        break;
      }
    }
  };

  const handleLookStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchId.current !== null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    lookTouchId.current = touch.identifier;
    lookPrev.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleLookMove = (e: React.TouchEvent<HTMLDivElement>) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === lookTouchId.current) {
        const dx = touch.clientX - lookPrev.current.x;
        const dy = touch.clientY - lookPrev.current.y;
        lookPrev.current = { x: touch.clientX, y: touch.clientY };
        onLookDelta(dx, dy);
        break;
      }
    }
  };

  const handleLookEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === lookTouchId.current) {
        lookTouchId.current = null;
        break;
      }
    }
  };

  return (
    <div className="fixed inset-0 z-10 pointer-events-none" style={{ opacity }}>
      {/* Right-half transparent multitouch drag-to-look zone */}
      <div
        className="fixed top-16 right-0 bottom-24 left-1/2 pointer-events-auto"
        aria-label="Camera rotation touch zone"
        onTouchStart={handleLookStart}
        onTouchMove={handleLookMove}
        onTouchEnd={handleLookEnd}
        onTouchCancel={handleLookEnd}
      />

      {/* Left virtual joystick + vertical buoyancy buttons */}
      <div className="fixed left-3.5 bottom-22 flex items-end gap-2.5 pointer-events-none">
        <div
          className="pointer-events-auto rounded-full border-2 border-[#5cd6c8]/40 bg-[#071620]/65 flex items-center justify-center"
          style={{ width: `${baseSize}px`, height: `${baseSize}px` }}
          aria-label="Movement joystick"
          onTouchStart={handleJoyStart}
          onTouchMove={handleJoyMove}
          onTouchEnd={handleJoyEnd}
          onTouchCancel={handleJoyEnd}
        >
          <div
            className="rounded-full bg-[#5cd6c8]/75 border border-white/40 pointer-events-none"
            style={{
              width: `${knobSize}px`,
              height: `${knobSize}px`,
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
          />
        </div>
        <div className="flex flex-col gap-1.5 pointer-events-auto">
          <button
            type="button"
            aria-label={lang === 'en' ? 'Swim Up' : 'Subir'}
            onTouchStart={() => onSwimVertical(1)}
            onTouchEnd={() => onSwimVertical(0)}
            onTouchCancel={() => onSwimVertical(0)}
            onMouseDown={() => onSwimVertical(1)}
            onMouseUp={() => onSwimVertical(0)}
            onMouseLeave={() => onSwimVertical(0)}
            className="w-10 h-10 rounded-full bg-[#0d2635]/88 border border-[#5cd6c8]/40 text-[#7ddcd1] flex items-center justify-center active:scale-95"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label={lang === 'en' ? 'Dive Down' : 'Bajar'}
            onTouchStart={() => onSwimVertical(-1)}
            onTouchEnd={() => onSwimVertical(0)}
            onTouchCancel={() => onSwimVertical(0)}
            onMouseDown={() => onSwimVertical(-1)}
            onMouseUp={() => onSwimVertical(0)}
            onMouseLeave={() => onSwimVertical(0)}
            className="w-10 h-10 rounded-full bg-[#0d2635]/88 border border-[#5cd6c8]/40 text-[#7ddcd1] flex items-center justify-center active:scale-95"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Right-thumb tactile Interact & Scan controls (single source on touch devices) */}
      <div className="fixed right-3.5 bottom-22 flex items-center gap-2 pointer-events-auto">
        <button
          type="button"
          aria-label={t(UI_STRINGS.inspectPrompt, lang)}
          onClick={onInspect}
          className="w-12 h-12 rounded-full bg-[#0d2635]/90 border border-[#5cd6c8]/40 text-[#5cd6c8] flex items-center justify-center active:scale-95"
        >
          <Scan className="w-5 h-5" />
        </button>
        <button
          type="button"
          aria-label={t(UI_STRINGS.interactPrompt, lang)}
          onClick={onInteract}
          className="w-14 h-14 rounded-full bg-[#2db5a3] text-[#04171d] font-bold flex items-center justify-center shadow-lg active:scale-95"
        >
          <Hand className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
