import React, { useMemo, useRef, useState } from 'react';
import { X, Compass, Navigation, DoorOpen } from 'lucide-react';
import type { Language, OrganelleId, Vec3, WorldMode } from '../types/game';
import { ORGANELLES, MISSION_CATALOG } from '../data/organelles';
import { UI_STRINGS, t } from '../i18n/translations';

interface CellMapModalProps {
  open: boolean;
  lang: Language;
  worldMode: WorldMode;
  playerPos: Vec3;
  waypointOrganelleId: OrganelleId | null;
  completedMissions: string[];
  onSetWaypoint: (id: OrganelleId | null) => void;
  onNavigateNear: (id: OrganelleId) => void;
  onOpenPortal: (id: OrganelleId) => void;
  onClose: () => void;
}

/**
 * Interactive rotatable 3D-projected Cell Map allowing students to spin the animal cell,
 * inspect organelle locations, set navigation guidance beams, or enter mission portals.
 */
export const CellMapModal: React.FC<CellMapModalProps> = ({
  open,
  lang,
  worldMode,
  playerPos,
  waypointOrganelleId,
  completedMissions,
  onSetWaypoint,
  onNavigateNear,
  onOpenPortal,
  onClose,
}) => {
  const [rotY, setRotY] = useState(0.38);
  const [rotX, setRotX] = useState(0.42);
  const [selectedId, setSelectedId] = useState<OrganelleId>('nucleus');
  const dragging = useRef(false);
  const lastPt = useRef({ x: 0, y: 0 });

  const projectedNodes = useMemo(() => {
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const project = (p: Vec3) => {
      const rx = p.x * cosY - p.z * sinY;
      const rz1 = p.x * sinY + p.z * cosY;
      const ry = (p.y - 7.5) * cosX - rz1 * sinX;
      const rz = (p.y - 7.5) * sinX + rz1 * cosX;
      const persp = 310 / (305 - rz * 1.85);
      return {
        sx: 180 + rx * 2.88 * persp,
        sy: 162 - ry * 2.88 * persp,
        depth: rz,
        scale: persp,
      };
    };

    const items = ORGANELLES.map((org) => ({
      org,
      ...project(org.position),
    })).sort((a, b) => a.depth - b.depth);

    const playerProj = project(playerPos);
    return { items, playerProj };
  }, [rotX, rotY, playerPos]);

  if (!open) return null;

  const selectedOrg = ORGANELLES.find((o) => o.id === selectedId) ?? ORGANELLES[0];
  const orgMissions = MISSION_CATALOG.filter((m) => selectedOrg.missionIds.includes(m.id));

  const getConciseName = (rawName: string) =>
    rawName.replace(/\s+(?:y|&)\s+.+$/i, '').trim();

  const getSvgNodeLabel = (rawName: string) => {
    const concise = getConciseName(rawName);
    const words = concise.split(/\s+/);
    if (words.length <= 1) return concise;
    // Avoid generic colliding first words ("Centro", "Centrales", "Aparato", "Outer", "Control")
    if (/^(?:Centro|Aparato|Oficina|Taller|Fábrica|Piel|Envoltura|Zona)$/i.test(words[0]) && words.length >= 3 && /^de$/i.test(words[1])) {
      return words[2];
    }
    if (/^(?:Outer|Incoming|Internal|Packing|Protein|Cell|Gene)$/i.test(words[0]) && words.length >= 2) {
      return words.slice(0, 2).join(' ');
    }
    return words[0];
  };

  return (
    <div
      role="dialog"
      aria-label={t(UI_STRINGS.map, lang)}
      className="fixed inset-0 z-30 bg-[#040e16]/85 flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-4xl max-h-[90vh] rounded-xl bg-[#081a26] border border-[#5cd6c8]/30 flex flex-col overflow-hidden">
        <div className="shrink-0 px-5 py-4 border-b border-[#5cd6c8]/18 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              {t(UI_STRINGS.map, lang)}
            </h2>
            <p className="text-xs text-[#8dc7d2] mt-0.5">
              {t(UI_STRINGS.dragToRotateMap, lang)}
            </p>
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

        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 min-h-0 overflow-y-auto bio-scroll">
          {/* Interactive Rotatable 3D Cell SVG Viewport */}
          <div
            className="md:col-span-7 p-4 flex flex-col items-center justify-center bg-[#06131c] border-b md:border-b-0 md:border-r border-[#5cd6c8]/15 cursor-grab active:cursor-grabbing select-none"
            onPointerDown={(e) => {
              dragging.current = true;
              lastPt.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              if (!dragging.current) return;
              const dx = e.clientX - lastPt.current.x;
              const dy = e.clientY - lastPt.current.y;
              lastPt.current = { x: e.clientX, y: e.clientY };
              setRotY((r) => r + dx * 0.01);
              setRotX((r) => Math.max(-1.1, Math.min(1.1, r + dy * 0.01)));
            }}
            onPointerUp={() => {
              dragging.current = false;
            }}
            onPointerLeave={() => {
              dragging.current = false;
            }}
          >
            <svg viewBox="0 0 360 330" className="w-full max-w-[380px] h-auto">
              {/* Translucent Plasma Membrane Wireframe */}
              <circle
                cx="180"
                cy="165"
                r="138"
                fill="rgba(16, 48, 68, 0.28)"
                stroke="rgba(56, 189, 248, 0.35)"
                strokeWidth="1.5"
              />
              <ellipse
                cx="180"
                cy="165"
                rx="138"
                ry={Math.max(18, Math.abs(Math.sin(rotX)) * 138)}
                fill="none"
                stroke="rgba(92, 214, 200, 0.16)"
                strokeDasharray="4 4"
              />

              {/* Organelle 3D Projected Nodes */}
              {projectedNodes.items.map(({ org, sx, sy, scale }) => {
                const isSelected = org.id === selectedId;
                const isWaypoint = org.id === waypointOrganelleId;
                const r = Math.max(7, org.radius * 2.1 * scale);
                return (
                  <g
                    key={org.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedId(org.id)}
                  >
                    {(isSelected || isWaypoint) && (
                      <circle
                        cx={sx}
                        cy={sy}
                        r={r + 5}
                        fill="none"
                        stroke={isWaypoint ? '#5cd6c8' : '#fbbf24'}
                        strokeWidth="1.8"
                        strokeDasharray="4 2"
                      />
                    )}
                    <circle
                      cx={sx}
                      cy={sy}
                      r={r}
                      fill={org.accentColor}
                      fillOpacity={isSelected ? 0.95 : 0.72}
                      stroke="#ffffff"
                      strokeOpacity={isSelected ? 0.9 : 0.25}
                      strokeWidth="1.2"
                    />
                    <text
                      x={sx}
                      y={sy + r + 11}
                      textAnchor="middle"
                      fill="#dff4f7"
                      fontSize="9.5"
                      fontWeight={isSelected ? '600' : '400'}
                    >
                      {getSvgNodeLabel(t(org.name, lang))}
                    </text>
                  </g>
                );
              })}

              {/* Player Marker (Lobby Mode) */}
              {worldMode === 'lobby' && (
                <g transform={`translate(${projectedNodes.playerProj.sx}, ${projectedNodes.playerProj.sy})`}>
                  <circle r="4.5" fill="#ffffff" stroke="#04171d" strokeWidth="1.5" />
                </g>
              )}
            </svg>

            {/* Accessible Organelle Quick-Selector */}
            <div className="w-full mt-3 pt-3 border-t border-[#5cd6c8]/14 flex flex-wrap gap-1.5 justify-center">
              {ORGANELLES.map((org) => {
                const active = org.id === selectedId;
                const hasPlayable = MISSION_CATALOG.some(
                  (m) => org.missionIds.includes(m.id) && m.status === 'playable'
                );
                return (
                  <button
                    key={org.id}
                    type="button"
                    onClick={() => setSelectedId(org.id)}
                    className={`px-2 py-1 rounded text-[11px] inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
                      active
                        ? 'bg-[#12384a] border-[#5cd6c8]/60 text-white font-semibold'
                        : 'bg-[#091c28] border-[#5cd6c8]/14 text-[#9ec4ce] hover:text-white hover:border-[#5cd6c8]/35'
                    }`}
                  >
                    <span
                      className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: org.accentColor }}
                    />
                    <span>{getConciseName(t(org.name, lang))}</span>
                    {hasPlayable && (
                      <span
                        className="inline-block w-1.5 h-1.5 rounded-full bg-[#fbbf24]"
                        title={t(UI_STRINGS.playable, lang)}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Organelle Details & Guidance Controls */}
          <div className="md:col-span-5 p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="text-xs text-[#7ddcd1] font-medium">
                {t(selectedOrg.subtitle, lang)}
              </div>
              <h3 className="font-display text-xl font-bold text-white mt-1">
                {t(selectedOrg.name, lang)}
              </h3>
              <p className="text-xs text-[#bddae0] leading-relaxed mt-2">
                {t(selectedOrg.description, lang)}
              </p>

              <div className="mt-4 pt-3 border-t border-[#5cd6c8]/15">
                <div className="text-xs font-semibold text-[#eaf6f8] mb-2">
                  {lang === 'en' ? 'Associated Missions' : 'Misiones disponibles'}
                </div>
                <div className="space-y-2">
                  {orgMissions.map((m) => {
                    const isDone = completedMissions.includes(m.id);
                    return (
                      <div
                        key={m.id}
                        className="p-2.5 rounded-lg bg-[#0d2433] border border-[#5cd6c8]/15 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white">{t(m.title, lang)}</span>
                          <span
                            className={
                              m.status === 'playable'
                                ? isDone
                                  ? 'text-[#34d399]'
                                  : 'text-[#fbbf24]'
                                : 'text-[#7ea4b0]'
                            }
                          >
                            {m.status === 'playable'
                              ? isDone
                                ? t(UI_STRINGS.completed, lang)
                                : t(UI_STRINGS.playable, lang)
                              : t(UI_STRINGS.comingSoon, lang)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#9ec4ce] mt-1">
                          {t(m.concepts, lang)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t border-[#5cd6c8]/15">
              {worldMode === 'lobby' && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onSetWaypoint(waypointOrganelleId === selectedOrg.id ? null : selectedOrg.id)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#113042] hover:bg-[#19445c] text-xs font-medium text-[#dff4f7] cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5 text-[#5cd6c8]" />
                    <span>
                      {waypointOrganelleId === selectedOrg.id
                        ? t(UI_STRINGS.clearWaypoint, lang)
                        : t(UI_STRINGS.setWaypoint, lang)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onNavigateNear(selectedOrg.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#113042] hover:bg-[#19445c] text-xs font-medium text-[#dff4f7] cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#fbbf24]" />
                    <span>{t(UI_STRINGS.teleportNear, lang)}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPortal(selectedOrg.id);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2db5a3] hover:bg-[#38cbb8] text-xs font-bold text-[#04171d] cursor-pointer"
                  >
                    <DoorOpen className="w-3.5 h-3.5" />
                    <span>{t(UI_STRINGS.enterPortal, lang)}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
