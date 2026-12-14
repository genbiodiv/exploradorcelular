import type { GameSettings, ProblemScenarioId, SaveData } from '../types/game';
import { MISSION_REWARDS, getMissionReward } from '../data/rewardsTrove';
import { PLAYABLE_MISSION_LIST } from '../data/missionRegistry';

const SETTINGS_KEY = 'cell_labyrinth_settings_v1';
const SAVE_KEY = 'cell_labyrinth_save_v1';

const VALID_PROBLEM_IDS = new Set<ProblemScenarioId>([
  'viral_invasion',
  'radiation_attack',
  'apoptosis_protocol',
]);

export const DEFAULT_SETTINGS: GameSettings = {
  graphicsPreset: 'high',
  resolutionScale: 1.0,
  autoResolution: true,
  cameraSensitivity: 0.6,
  fov: 72,
  showFps: false,
  fpsLimit: 0,
  brightness: 1.0,
  uiScale: 1.0,
  masterVolume: 0.6,
  muted: false,
  musicEnabled: true,
  musicVolume: 0.55,
  reducedMotion: false,
  language: 'en',
  terminologyMode: 'molecular',
  visualAesthetic: 'ink_paper',
  gameMode: 'standard',
  showMinimap: true,
  showOrganelleLabels: true,
  showNavAssist: true,
  cameraMode: 'first_person',
  sensorMode: 'touch_only',
  sensorSmoothing: 0.22,
  sensorSensitivity: 0.75,
  touchControlSize: 1.0,
  touchControlOpacity: 0.78,
  touchLookSensitivity: 0.7,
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
  hasCompletedDivision: false,
  completedProblemIds: [],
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
    if (!raw) return { ...DEFAULT_SAVE, missionCheckpoints: {}, completedProblemIds: [] };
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
    const completedProblemIds = Array.isArray(parsed.completedProblemIds)
      ? Array.from(
          new Set(
            parsed.completedProblemIds.filter((id): id is ProblemScenarioId =>
              VALID_PROBLEM_IDS.has(id as ProblemScenarioId)
            )
          )
        )
      : [];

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
      hasCompletedDivision: Boolean(parsed.hasCompletedDivision),
      completedProblemIds,
    };
  } catch {
    return { ...DEFAULT_SAVE, missionCheckpoints: {}, completedProblemIds: [] };
  }
}

export function saveProgressData(data: SaveData): void {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({ ...data, lastPlayedAt: Date.now() }));
  } catch {
    // Ignore storage failures
  }
}

export function resetSaveData(preserveDivisionUnlock = false): SaveData {
  const prev = preserveDivisionUnlock ? loadSaveData() : null;
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
  const fresh: SaveData = {
    ...DEFAULT_SAVE,
    completedMissions: [],
    discoveredAtlasIds: [...DEFAULT_SAVE.discoveredAtlasIds],
    collectedRelicIds: [],
    unlockedConceptIds: [],
    inspectedStructures: [],
    missionCheckpoints: {},
    hasSeenPrologue: false,
    hasCompletedDivision: Boolean(prev?.hasCompletedDivision),
    completedProblemIds: prev?.completedProblemIds ? [...prev.completedProblemIds] : [],
  };
  if (fresh.hasCompletedDivision) {
    saveProgressData(fresh);
  }
  return fresh;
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

/**
 * Problems / Crisis Mode unlocks once the player has completed a Cell Division
 * (finishing a full cell cycle at least once).
 */
export function isProblemsModeUnlocked(save: SaveData): boolean {
  return Boolean(save.hasCompletedDivision);
}
