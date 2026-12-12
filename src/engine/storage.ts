import type { GameSettings, SaveData } from '../types/game';
import { MISSION_REWARDS, getMissionReward } from '../data/rewardsTrove';
import { PLAYABLE_MISSION_LIST } from '../data/missionRegistry';

const SETTINGS_KEY = 'cell_labyrinth_settings_v1';
const SAVE_KEY = 'cell_labyrinth_save_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  graphicsPreset: 'high',
  resolutionScale: 1.0,
  autoResolution: true,
  cameraSensitivity: 1.0,
  fov: 72,
  showFps: false,
  fpsLimit: 0,
  brightness: 1.0,
  uiScale: 1.0,
  masterVolume: 0.6,
  muted: false,
  reducedMotion: false,
  language: 'en',
  terminologyMode: 'molecular',
  visualAesthetic: 'ink_paper',
  showMinimap: true,
  showOrganelleLabels: true,
  showNavAssist: true,
  cameraMode: 'first_person',
  sensorMode: 'touch_only',
  sensorSmoothing: 0.22,
  sensorSensitivity: 1.0,
  touchControlSize: 1.0,
  touchControlOpacity: 0.78,
  touchLookSensitivity: 1.0,
};

export const DEFAULT_SAVE: SaveData = {
  completedMissions: [],
  discoveredAtlasIds: ['chromatin_dna', 'nuclear_pore'],
  collectedRelicIds: [],
  unlockedConceptIds: [],
  inspectedStructures: [],
  geneToSignalCheckpoint: 0,
  missionCheckpoints: {},
  totalInteractions: 0,
  validInteractions: 0,
  lastPlayedAt: 0,
  hasSeenPrologue: false,
};

export function loadSettings(): GameSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota/privacy mode failures
  }
}

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE, missionCheckpoints: {} };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const legacyG2s = typeof parsed.geneToSignalCheckpoint === 'number' ? parsed.geneToSignalCheckpoint : 0;
    const rawMap =
      parsed.missionCheckpoints && typeof parsed.missionCheckpoints === 'object'
        ? { ...parsed.missionCheckpoints }
        : {};
    if (legacyG2s > 0 && !rawMap['from-gene-to-signal']) {
      rawMap['from-gene-to-signal'] = legacyG2s;
    }
    const completedMissions = Array.isArray(parsed.completedMissions)
      ? parsed.completedMissions
      : [];
    const validRelicIds = new Set(MISSION_REWARDS.map((r) => r.relic.id));
    const validConceptIds = new Set(MISSION_REWARDS.map((r) => r.concept.id));
    const relicSet = new Set<string>(
      (Array.isArray(parsed.collectedRelicIds) ? parsed.collectedRelicIds : []).filter((id) =>
        validRelicIds.has(id)
      )
    );
    const conceptSet = new Set<string>(
      (Array.isArray(parsed.unlockedConceptIds) ? parsed.unlockedConceptIds : []).filter((id) =>
        validConceptIds.has(id)
      )
    );
    // Backfill relics & concepts for any already-completed missions
    for (const mId of completedMissions) {
      const bundle = getMissionReward(mId);
      relicSet.add(bundle.relic.id);
      conceptSet.add(bundle.concept.id);
    }
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      completedMissions,
      discoveredAtlasIds: Array.isArray(parsed.discoveredAtlasIds)
        ? parsed.discoveredAtlasIds
        : DEFAULT_SAVE.discoveredAtlasIds,
      collectedRelicIds: Array.from(relicSet),
      unlockedConceptIds: Array.from(conceptSet),
      inspectedStructures: Array.isArray(parsed.inspectedStructures)
        ? Array.from(new Set(parsed.inspectedStructures.filter((s): s is string => typeof s === 'string')))
        : [],
      missionCheckpoints: rawMap,
      hasSeenPrologue:
        typeof parsed.hasSeenPrologue === 'boolean'
          ? parsed.hasSeenPrologue
          : completedMissions.length > 0 || Object.keys(rawMap).length > 0,
    };
  } catch {
    return { ...DEFAULT_SAVE, missionCheckpoints: {} };
  }
}

export function saveProgressData(data: SaveData): void {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({ ...data, lastPlayedAt: Date.now() }));
  } catch {
    // Ignore storage failures
  }
}

export function resetSaveData(): SaveData {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
  return {
    ...DEFAULT_SAVE,
    completedMissions: [],
    discoveredAtlasIds: [...DEFAULT_SAVE.discoveredAtlasIds],
    collectedRelicIds: [],
    unlockedConceptIds: [],
    inspectedStructures: [],
    missionCheckpoints: {},
    hasSeenPrologue: false,
  };
}

/**
 * Returns true once the player has completed every playable campaign mission.
 */
export function hasCompletedAllMissions(save: SaveData): boolean {
  const completedSet = new Set(save.completedMissions ?? []);
  return PLAYABLE_MISSION_LIST.every((m) => completedSet.has(m.id));
}

/**
 * Returns true once the player has completed every playable mission AND collected every mission artifact.
 */
export function hasCompletedAllMissionsAndArtifacts(save: SaveData): boolean {
  const relicSet = new Set(save.collectedRelicIds ?? []);
  const allMissionsDone = hasCompletedAllMissions(save);
  const allArtifactsCollected = MISSION_REWARDS.every((r) => relicSet.has(r.relic.id));
  return allMissionsDone && allArtifactsCollected;
}
