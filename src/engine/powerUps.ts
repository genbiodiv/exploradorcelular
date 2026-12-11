import type { ActivePowerUps, LocalizedText, PowerUpKind } from '../types/game';

export interface PowerUpSpec {
  id: PowerUpKind;
  name: LocalizedText;
  shortLabel: LocalizedText;
  description: LocalizedText;
  durationSec: number;
  maxStackSec: number;
  accentColor: string;
  badgeText: LocalizedText;
}

export const POWERUP_ORDER: PowerUpKind[] = ['growth', 'omni_tool', 'speed_boost'];

export const POWERUP_SPECS: Record<PowerUpKind, PowerUpSpec> = {
  growth: {
    id: 'growth',
    name: {
      en: 'Molecular Growth',
      es: 'Crecimiento molecular',
    },
    shortLabel: {
      en: 'Growth ×1.45',
      es: 'Tamaño ×1.45',
    },
    description: {
      en: 'Grow larger in 3D with expanded interaction reach (+45% size & reach).',
      es: 'Aumentas de tamaño en 3D y alcanzas complejos desde más lejos (+45 %).',
    },
    durationSec: 24,
    maxStackSec: 36,
    accentColor: '#34d399',
    badgeText: {
      en: 'Grow Larger',
      es: 'Crecer de tamaño',
    },
  },
  omni_tool: {
    id: 'omni_tool',
    name: {
      en: 'Universal Omni-Tool',
      es: 'Herramienta universal',
    },
    shortLabel: {
      en: 'Any Tool Works',
      es: 'Cualquier herramienta',
    },
    description: {
      en: 'Use any work tool [2–6] to complete any step or side quest!',
      es: '¡Usa cualquier herramienta de trabajo [2–6] para completar cualquier paso!',
    },
    durationSec: 20,
    maxStackSec: 30,
    accentColor: '#fbbf24',
    badgeText: {
      en: 'Any Tool Power-Up',
      es: 'Usar cualquier herramienta',
    },
  },
  speed_boost: {
    id: 'speed_boost',
    name: {
      en: 'Kinetic Surge',
      es: 'Impulso de velocidad',
    },
    shortLabel: {
      en: 'Speed ×1.65',
      es: 'Velocidad ×1.65',
    },
    description: {
      en: 'Swim 65% faster through cellular corridors and supply routes.',
      es: 'Nadas un 65 % más rápido por los corredores celulares y suministros.',
    },
    durationSec: 20,
    maxStackSec: 30,
    accentColor: '#38bdf8',
    badgeText: {
      en: 'Speed Boost',
      es: 'Más velocidad',
    },
  },
};

export function createEmptyPowerUps(): ActivePowerUps {
  return {
    growth: 0,
    omni_tool: 0,
    speed_boost: 0,
  };
}

export function grantPowerUp(current: ActivePowerUps, kind: PowerUpKind): ActivePowerUps {
  const spec = POWERUP_SPECS[kind];
  const nextRemaining = Math.min(spec.maxStackSec, Math.max(current[kind], 0) + spec.durationSec);
  return {
    ...current,
    [kind]: Number(nextRemaining.toFixed(2)),
  };
}

export function tickPowerUps(current: ActivePowerUps, dt: number): ActivePowerUps {
  if (dt <= 0) return current;
  let changed = false;
  const next: ActivePowerUps = { ...current };
  for (const kind of POWERUP_ORDER) {
    if (next[kind] > 0) {
      next[kind] = Math.max(0, Number((next[kind] - dt).toFixed(3)));
      changed = true;
    }
  }
  return changed ? next : current;
}

export function hasAnyActivePowerUp(current: ActivePowerUps): boolean {
  return current.growth > 0 || current.omni_tool > 0 || current.speed_boost > 0;
}

export function isOmniToolActive(current?: ActivePowerUps | null): boolean {
  return Boolean(current && current.omni_tool > 0);
}

export interface PlayerPowerUpMultipliers {
  scaleMultiplier: number;
  reachMultiplier: number;
  speedMultiplier: number;
  fovBonus: number;
  omniToolActive: boolean;
}

export function getPlayerPowerUpMultipliers(current: ActivePowerUps): PlayerPowerUpMultipliers {
  const grown = current.growth > 0;
  const fast = current.speed_boost > 0;
  const omni = current.omni_tool > 0;
  return {
    scaleMultiplier: grown ? 1.45 : 1.0,
    reachMultiplier: grown ? 1.42 : 1.0,
    speedMultiplier: fast ? 1.65 : 1.0,
    fovBonus: fast ? 7.5 : 0,
    omniToolActive: omni,
  };
}
