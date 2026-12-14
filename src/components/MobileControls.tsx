import React, { useEffect, useRef, useState } from 'react';
import { Scan, Hand, ArrowUp, ArrowDown, Move, Eye } from 'lucide-react';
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
 * Symmetric dual-stick on-screen navigation controls:
 * - Left circular thumbstick for 3D swimming (forward/back/strafe) + Ascend/Dive buttons.
 * - Right circular thumbstick matching the left control for smooth camera look + Interact/Scan buttons.
 * - Also preserves drag-to-look across the open right half of the screen.
 * - Supports both multitouch and mouse/pointer drag, with live opacity controlled from Settings.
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

  // Left movement joystick state
  const joyPointerId = useRef<number | null>(null);
  const joyCenter = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Right camera/look joystick state (continuous smooth turn proportional to thumbstick offset)
  const rightStickPointerId = useRef<number | null>(null);
  const rightStickCenter = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rightStickVec = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rightKnobOffset, setRightKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Open right-half touch drag-to-look state
  const lookTouchId = useRef<number | null>(null);
  const lookPrev = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const onLookDeltaRef = useRef(onLookDelta);
  onLookDeltaRef.current = onLookDelta;
  const onMoveVectorRef = useRef(onMoveVector);
  onMoveVectorRef.current = onMoveVector;

  // Drive continuous smooth look turning while the right circular control is deflected
  useEffect(() => {
    if (!visible) return;
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const vx = rightStickVec.current.x;
      const vy = rightStickVec.current.y;
      if (Math.abs(vx) > 0.04 || Math.abs(vy) > 0.04) {
        // Equivalent smooth pixels/sec feed into addTouchLook
        const pxPerSec = 320;
        onLookDeltaRef.current(vx * pxPerSec * dt, vy * pxPerSec * dt);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      joyPointerId.current = null;
      rightStickPointerId.current = null;
      rightStickVec.current = { x: 0, y: 0 };
      setKnobOffset({ x: 0, y: 0 });
      setRightKnobOffset({ x: 0, y: 0 });
      onMoveVectorRef.current(0, 0);
    };
  }, [visible]);

  // Safety fallback if a browser rejects setPointerCapture (e.g., iOS/iframe InvalidStateError)
  useEffect(() => {
    if (!visible) return;
    const handleWindowPointerEnd = (e: PointerEvent) => {
      if (e.pointerId === joyPointerId.current) {
        joyPointerId.current = null;
        setKnobOffset({ x: 0, y: 0 });
        onMoveVectorRef.current(0, 0);
      }
      if (e.pointerId === rightStickPointerId.current) {
        rightStickPointerId.current = null;
        rightStickVec.current = { x: 0, y: 0 };
        setRightKnobOffset({ x: 0, y: 0 });
      }
    };
    window.addEventListener('pointerup', handleWindowPointerEnd);
    window.addEventListener('pointercancel', handleWindowPointerEnd);
    return () => {
      window.removeEventListener('pointerup', handleWindowPointerEnd);
      window.removeEventListener('pointercancel', handleWindowPointerEnd);
    };
  }, [visible]);

  if (!visible) return null;

  const safeSetPointerCapture = (el: HTMLElement, pointerId: number) => {
    try {
      if (typeof el.setPointerCapture === 'function' && el.isConnected) {
        el.setPointerCapture(pointerId);
      }
    } catch {
      // Ignore InvalidStateError / NotFoundError when pointer is synthetic, already inactive, or blocked by iframe/browser
    }
  };

  const safeReleasePointerCapture = (el: HTMLElement, pointerId: number) => {
    try {
      if (
        typeof el.releasePointerCapture === 'function' &&
        typeof el.hasPointerCapture === 'function' &&
        el.hasPointerCapture(pointerId)
      ) {
        el.releasePointerCapture(pointerId);
      }
    } catch {
      // Ignore already-released pointer capture
    }
  };

  const scale = settings.touchControlSize;
  const opacity = Math.max(0.15, Math.min(1, settings.touchControlOpacity));
  const maxRadius = 40 * scale;
  const baseSize = Math.round(112 * scale);
  const knobSize = Math.round(44 * scale);

  // ===== LEFT MOVEMENT JOYSTICK (Pointer Events: works with Touch & Mouse) =====
  const updateLeftJoy = (clientX: number, clientY: number) => {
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

  const handleLeftPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== null) return;
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    joyPointerId.current = e.pointerId;
    safeSetPointerCapture(e.currentTarget, e.pointerId);
    joyCenter.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateLeftJoy(e.clientX, e.clientY);
  };

  const handleLeftPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== joyPointerId.current) return;
    e.stopPropagation();
    updateLeftJoy(e.clientX, e.clientY);
  };

  const handleLeftPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== joyPointerId.current) return;
    e.stopPropagation();
    safeReleasePointerCapture(e.currentTarget, e.pointerId);
    joyPointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onMoveVector(0, 0);
  };

  // ===== RIGHT CAMERA / LOOK JOYSTICK (Pointer Events: works with Touch & Mouse) =====
  const updateRightJoy = (clientX: number, clientY: number) => {
    const dx = clientX - rightStickCenter.current.x;
    const dy = clientY - rightStickCenter.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const ox = Math.cos(angle) * clamped;
    const oy = Math.sin(angle) * clamped;
    setRightKnobOffset({ x: ox, y: oy });
    rightStickVec.current = { x: ox / maxRadius, y: oy / maxRadius };
  };

  const handleRightPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (rightStickPointerId.current !== null) return;
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    rightStickPointerId.current = e.pointerId;
    safeSetPointerCapture(e.currentTarget, e.pointerId);
    rightStickCenter.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateRightJoy(e.clientX, e.clientY);
  };

  const handleRightPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== rightStickPointerId.current) return;
    e.stopPropagation();
    updateRightJoy(e.clientX, e.clientY);
  };

  const handleRightPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== rightStickPointerId.current) return;
    e.stopPropagation();
    safeReleasePointerCapture(e.currentTarget, e.pointerId);
    rightStickPointerId.current = null;
    rightStickVec.current = { x: 0, y: 0 };
    setRightKnobOffset({ x: 0, y: 0 });
  };

  // ===== RIGHT-HALF FALLBACK TOUCH DRAG ZONE =====
  const handleLookTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchId.current !== null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    lookTouchId.current = touch.identifier;
    lookPrev.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleLookTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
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

  const handleLookTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === lookTouchId.current) {
        lookTouchId.current = null;
        break;
      }
    }
  };

  return (
    <div
      data-testid="mobile-controls-root"
      className="fixed inset-0 z-10 pointer-events-none select-none"
      style={{ opacity }}
    >
      {/* Right-half fallback touch drag-to-look zone (touch devices only so desktop mouse clicks pass straight to 3D canvas) */}
      <div
        className="fixed top-16 right-0 bottom-24 left-1/2 pointer-events-auto [@media(hover:hover)_and_(pointer:fine)]:pointer-events-none touch-none"
        aria-label={lang === 'en' ? 'Camera rotation touch zone' : 'Zona táctil de rotación de cámara'}
        onTouchStart={handleLookTouchStart}
        onTouchMove={handleLookTouchMove}
        onTouchEnd={handleLookTouchEnd}
        onTouchCancel={handleLookTouchEnd}
      />

      {/* LEFT SIDE: Movement circular joystick + vertical buoyancy Up/Down */}
      <div className="fixed left-3.5 bottom-22 flex items-end gap-2.5 pointer-events-none">
        <div
          data-testid="mobile-left-joystick"
          className="relative pointer-events-auto touch-none rounded-full border-2 border-[#5cd6c8]/55 bg-[#071620]/72 shadow-lg flex items-center justify-center cursor-grab active:cursor-grabbing"
          style={{ width: `${baseSize}px`, height: `${baseSize}px` }}
          aria-label={lang === 'en' ? 'Movement joystick' : 'Control de movimiento'}
          onPointerDown={handleLeftPointerDown}
          onPointerMove={handleLeftPointerMove}
          onPointerUp={handleLeftPointerEnd}
          onPointerCancel={handleLeftPointerEnd}
          onLostPointerCapture={handleLeftPointerEnd}
        >
          {/* Subtle inner ring & cardinal notches */}
          <div className="absolute inset-2.5 rounded-full border border-[#5cd6c8]/22 pointer-events-none" />
          <span className="absolute top-1.5 text-[9px] font-bold text-[#7ddcd1]/75 pointer-events-none">▲</span>
          <span className="absolute bottom-1.5 text-[9px] font-bold text-[#7ddcd1]/75 pointer-events-none">▼</span>
          <span className="absolute left-2 text-[9px] font-bold text-[#7ddcd1]/75 pointer-events-none">◀</span>
          <span className="absolute right-2 text-[9px] font-bold text-[#7ddcd1]/75 pointer-events-none">▶</span>
          <div
            className="rounded-full bg-[#5cd6c8]/80 border border-white/50 shadow-md flex items-center justify-center pointer-events-none"
            style={{
              width: `${knobSize}px`,
              height: `${knobSize}px`,
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
          >
            <Move className="w-4 h-4 text-[#04171d]" />
          </div>
          <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#071620]/88 border border-[#5cd6c8]/40 text-[10px] font-bold uppercase tracking-wider text-[#e6faf8] shadow whitespace-nowrap pointer-events-none">
            {lang === 'en' ? 'Move' : 'Mover'}
          </span>
        </div>

        <div className="flex flex-col gap-1.5 pointer-events-auto">
          <button
            type="button"
            aria-label={lang === 'en' ? 'Swim Up' : 'Subir'}
            onPointerDown={() => onSwimVertical(1)}
            onPointerUp={() => onSwimVertical(0)}
            onPointerLeave={() => onSwimVertical(0)}
            onPointerCancel={() => onSwimVertical(0)}
            className="w-10 h-10 rounded-full bg-[#0d2635]/88 border border-[#5cd6c8]/45 text-[#7ddcd1] flex items-center justify-center active:scale-95 cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label={lang === 'en' ? 'Dive Down' : 'Bajar'}
            onPointerDown={() => onSwimVertical(-1)}
            onPointerUp={() => onSwimVertical(0)}
            onPointerLeave={() => onSwimVertical(0)}
            onPointerCancel={() => onSwimVertical(0)}
            className="w-10 h-10 rounded-full bg-[#0d2635]/88 border border-[#5cd6c8]/45 text-[#7ddcd1] flex items-center justify-center active:scale-95 cursor-pointer"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* RIGHT SIDE: Matching visible Camera/Look circular joystick + Interact & Scan actions */}
      <div className="fixed right-3.5 bottom-22 flex items-end gap-2.5 pointer-events-none">
        <div className="flex flex-col items-end gap-1.5 pointer-events-auto">
          <button
            type="button"
            aria-label={t(UI_STRINGS.inspectPrompt, lang)}
            onClick={onInspect}
            className="w-11 h-11 rounded-full bg-[#0d2635]/90 border border-[#5cd6c8]/45 text-[#5cd6c8] flex items-center justify-center active:scale-95 cursor-pointer shadow-md"
          >
            <Scan className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label={t(UI_STRINGS.interactPrompt, lang)}
            onClick={onInteract}
            className="w-12 h-12 rounded-full bg-[#2db5a3] text-[#04171d] font-bold flex items-center justify-center shadow-lg active:scale-95 cursor-pointer"
          >
            <Hand className="w-5 h-5" />
          </button>
        </div>

        <div
          data-testid="mobile-right-joystick"
          className="relative pointer-events-auto touch-none rounded-full border-2 border-[#5cd6c8]/55 bg-[#071620]/72 shadow-lg flex items-center justify-center cursor-grab active:cursor-grabbing"
          style={{ width: `${baseSize}px`, height: `${baseSize}px` }}
          aria-label={lang === 'en' ? 'Camera look joystick' : 'Control de cámara'}
          onPointerDown={handleRightPointerDown}
          onPointerMove={handleRightPointerMove}
          onPointerUp={handleRightPointerEnd}
          onPointerCancel={handleRightPointerEnd}
          onLostPointerCapture={handleRightPointerEnd}
        >
          {/* Matching inner ring & cardinal notches */}
          <div className="absolute inset-2.5 rounded-full border border-[#5cd6c8]/22 pointer-events-none" />
          <span className="absolute top-1.5 text-[9px] font-bold text-[#7ddcd1]/75 pointer-events-none">▲</span>
          <span className="absolute bottom-1.5 text-[9px] font-bold text-[#7ddcd1]/75 pointer-events-none">▼</span>
          <span className="absolute left-2 text-[9px] font-bold text-[#7ddcd1]/75 pointer-events-none">◀</span>
          <span className="absolute right-2 text-[9px] font-bold text-[#7ddcd1]/75 pointer-events-none">▶</span>
          <div
            className="rounded-full bg-[#38bdf8]/80 border border-white/50 shadow-md flex items-center justify-center pointer-events-none"
            style={{
              width: `${knobSize}px`,
              height: `${knobSize}px`,
              transform: `translate(${rightKnobOffset.x}px, ${rightKnobOffset.y}px)`,
            }}
          >
            <Eye className="w-4 h-4 text-[#04171d]" />
          </div>
          <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#071620]/88 border border-[#5cd6c8]/40 text-[10px] font-bold uppercase tracking-wider text-[#e6faf8] shadow whitespace-nowrap pointer-events-none">
            {lang === 'en' ? 'Look' : 'Mirar'}
          </span>
        </div>
      </div>
    </div>
  );
};
