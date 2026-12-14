import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialCellularState,
  tickCellularDynamics,
  applyMolecularActionEffect,
} from './cellularSimulation';
import {
  createMissionRuntime,
  evaluateMolecularInteraction,
} from './molecularEngine';
import {
  AMBIENT_MACRO_MAX,
  AMBIENT_MICRO_MAX,
  AMBIENT_PRIMARY_MAX,
  LOCAL_MOTE_SPAN_XZ,
  computeMembraneUvDrift,
  computeMicroMotePosition,
  generateAmbientParticleSeeds,
  generateMicroMoteSeeds,
  getCytosolParticleBudgets,
  wrapAroundCenter,
} from './cytosolParticles';
import {
  ENERGY_CRISIS_ZONES,
  GARBAGE_CLEANUP_ZONES,
  GENE_TO_SIGNAL_ZONES,
  getOuterSupplyRingForZones,
  isInsideZones,
  resolveLabyrinthCollision,
  resolveLobbyCollision,
} from './collision';
import {
  computeCalibratedSensorLook,
  createNeutralCalibration,
} from './sensorNav';
import {
  createGeneToSignalEntities,
  GENE_TO_SIGNAL_STAGES,
} from '../data/missionGeneToSignal';
import {
  createEnergyCrisisEntities,
  ENERGY_CRISIS_INITIAL_CELLULAR,
  ENERGY_CRISIS_STAGES,
} from '../data/missionEnergyCrisis';
import {
  createGarbageEntities,
  GARBAGE_INITIAL_CELLULAR,
  GARBAGE_STAGES,
} from '../data/missionGarbage';
import {
  VICTORY_CELEBRATION_DURATION_SEC,
  VICTORY_CELEBRATION_REDUCED_SEC,
  computeSchematicCascadePositions,
  computeVictoryCelebrationFrame,
} from './victoryCinematics';
import {
  PLAYABLE_MISSIONS,
  PLAYABLE_MISSION_LIST,
  TUTORIAL_MISSION_BLUEPRINT,
  getMissionBlueprint,
  isPlayableMissionId,
} from '../data/missionRegistry';
import { MISSION_CATALOG, ORGANELLES } from '../data/organelles';
import { MOLECULAR_ATLAS } from '../data/molecules';
import {
  computeRelativeBearing,
  computeMissionStepGuidance,
  evaluateReticleCue,
} from './guidance';
import { computeCameraPose, resolveAvatarRigVisibility } from './cameraRig';
import {
  computeSwimVelocityTarget,
  getLabyrinthFloorHeight,
  getLobbyFloorHeight,
  LOBBY_CELL_RADIUS,
  LOBBY_SPAWN_POS,
  LOBBY_SWIM_PITCH_DEADZONE_RAD,
  MISSION_SWIM_PITCH_DEADZONE_RAD,
  resolveKeyboardSwimAndRotate,
  TERRAIN_LINEAR_SCALE,
} from './topology';
import { TUTORIAL_MISSION_ID } from '../data/missionTutorial';
import { OXIDATION_RUN_MISSION_ID } from '../data/missionOxidationRun';
import {
  POWERUP_ORDER,
  POWERUP_SPECS,
  createEmptyPowerUps,
  getPlayerPowerUpMultipliers,
  grantPowerUp,
  hasAnyActivePowerUp,
  isOmniToolActive,
  tickPowerUps,
} from './powerUps';
import { getMissionChallengePreviews } from '../data/missionChallenges';
import {
  MISSION_REWARDS,
  getAllConcepts,
  getAllRelics,
  getMissionReward,
} from '../data/rewardsTrove';
import { MISSION_WELCOMES, getMissionWelcome } from '../data/missionWelcomes';
import {
  adaptTextForMode,
  METAPHOR_EQUIVALENCE_TABLE,
  TERMINOLOGY_MODE_ORDER,
} from '../i18n/terminology';
import { UI_STRINGS, formatTargetingSignal, t } from '../i18n/translations';
import {
  DEFAULT_SAVE,
  DEFAULT_SETTINGS,
  hasCompletedAllMissions,
  hasCompletedAllMissionsAndArtifacts,
  isProblemsModeUnlocked,
  resetSaveData,
} from './storage';
import {
  CELL_DIVISION_DURATION_SEC,
  CELL_DIVISION_PHASES,
  CELL_DIVISION_REDUCED_SEC,
  computeCellDivisionFrame,
} from './cellDivisionCinematics';
import {
  GUIDE_DELAY_THRESHOLD_SEC,
  GUIDE_IDLE_GREEN_THRESHOLD_SEC,
  GUIDE_IDLE_RED_THRESHOLD_SEC,
  GUIDE_MOVING_AWAY_THRESHOLD_SEC,
  GUIDE_OFF_PATH_THRESHOLD_M,
  computeDistanceToSpine,
  computeGuideThreadHex,
  evaluateGuideThreadAlert,
} from './guideThread';
import * as THREE from 'three';
import {
  MOLECULE_BOB_FREQ,
  MOLECULE_IDLE_ROTATION_SPEED,
  MOLECULE_TRANSITION_DAMP,
  animateMoleculeComplex,
  buildMoleculeModel,
} from '../three/moleculeBuilders';
import type { BioTextureLibrary } from '../three/proceduralTextures';
import { computeMembraneDriftAngles } from '../three/membraneBuilder';
import {
  OXIDATION_MODAL_COPY,
  OXIDATION_STEPS,
  advanceOxidationMinigame,
  createOxidationMinigameState,
} from './oxidationMinigame';
import {
  PROBLEM_DEFAULT_TIME_LIMIT_SEC,
  PROBLEM_MITO_POS,
  PROBLEM_NUCLEUS_POS,
  PROBLEM_SCENARIOS,
  PROBLEM_SCENARIO_LIST,
  createProblemsState,
  interactWithProblemActor,
  stepProblemsSimulation,
  triggerProblemShield,
} from './problemsMode';
import {
  PROBLEM_CINEMATIC_ACTION_SEC,
  PROBLEM_CINEMATIC_BEATS,
  PROBLEM_CINEMATIC_DURATION_SEC,
  PROBLEM_CINEMATIC_HOLD_SEC,
  PROBLEM_CINEMATIC_REDUCED_SEC,
  computeProblemCinematicFrame,
} from './problemCinematics';
import {
  TOOL_ACTION_DESCRIPTORS,
  ToolActionVfxRig,
} from '../three/toolActionVfx';
import {
  ProblemCinematicRig,
  computeProblemCinematicCameraPose,
} from '../three/problemCinematicRig';
import type { MolecularToolId } from '../types/game';
import {
  BIOLOGICAL_ZOOM_ORDER,
  BIOLOGICAL_ZOOM_SPECS,
  getZoomDirection,
  stepZoomLevel,
} from './zoomScale';
import { getMissionSideQuestMeta } from '../data/missionSideQuests';
import {
  AESTHETIC_ATMOSPHERE,
  BIOME_LIGHTING_PROFILES,
  VISUAL_AESTHETIC_ORDER,
  VISUAL_AESTHETICS,
  computeInkStyleForMesh,
  computeMulticoloredInkRgb,
  cycleVisualAesthetic,
  getMissionAtmosphereHex,
  transformRgbToCosmic,
} from '../three/aestheticConfig';
import { AMBIENT_MUSIC_PROFILES, getAmbientProfile, type AmbientEnvironmentId } from './audio';
import { buildRelicModel } from '../three/relicBuilder';
import {
  VIDEO_MODE_PLAYLIST,
  computeVideoAutopilotPose,
  createInitialVideoModeState,
  getNextVideoMissionTarget,
  getPrevVideoMissionIndex,
} from './videoMode';
import {
  NON_MISSION_STRUCTURES,
  getAwakenedOrganellesForMissions,
  getAwakenedStructureIds,
  isStructureColorAwakened,
  shouldCytoskeletonTrackAwaken,
} from './colorAwakening';
import {
  NARRATIVE_DIVISION_CLOSURE,
  NARRATIVE_PROLOGUE_BEATS,
  NARRATIVE_TITLE_HOOK,
  getNarrativeProgressBeat,
  getPrologueBeatCopy,
} from '../data/narrative';

test('all 13 From Gene to Signal checkpoints and entities sit inside navigable labyrinth zones', () => {
  const entities = createGeneToSignalEntities();
  for (const stage of GENE_TO_SIGNAL_STAGES) {
    assert.equal(
      isInsideZones(stage.checkpointPosition.x, stage.checkpointPosition.z, GENE_TO_SIGNAL_ZONES),
      true,
      `Stage ${stage.index} checkpoint out of bounds`
    );
  }
  for (const entity of entities) {
    assert.equal(
      isInsideZones(entity.position.x, entity.position.z, GENE_TO_SIGNAL_ZONES),
      true,
      `Entity ${entity.id} out of bounds`
    );
  }
});

test('biological rules reject missing targeting signals and wrong tools with meaningful feedback', () => {
  const runtime = createMissionRuntime(
    'from-gene-to-signal',
    createGeneToSignalEntities(),
    GENE_TO_SIGNAL_STAGES.length,
    createInitialCellularState(false)
  );

  // Attempting to export mRNA at Nuclear Pore before processing must fail citing export signal
  const prematureExport = evaluateMolecularInteraction(runtime, 'g2s_npc', 'transporter');
  assert.equal(prematureExport.feedback.ok, false);
  assert.match(prematureExport.feedback.message.en, /Nuclear Pore blocked export/i);

  // Attempting to dock at Sec61 before SRP signal peptide must fail
  const prematureSec61 = evaluateMolecularInteraction(runtime, 'g2s_sec61', 'transporter');
  assert.equal(prematureSec61.feedback.ok, false);
  assert.match(prematureSec61.feedback.message.en, /ER Signal Peptide/i);

  // Wrong tool on condensed chromatin
  const wrongTool = evaluateMolecularInteraction(runtime, 'g2s_chromatin', 'binder');
  assert.equal(wrongTool.feedback.ok, false);
  assert.equal(wrongTool.nextState.currentStageIndex, 0);
  assert.ok(wrongTool.nextState.cellular.cellularStress > runtime.cellular.cellularStress);
});

test('ATP depletion blocks ATP-dependent steps and ATP Synthase rescues energy', () => {
  const lowAtpCellular = { ...createInitialCellularState(false), atp: 3 };
  let runtime = createMissionRuntime(
    'from-gene-to-signal',
    createGeneToSignalEntities(),
    GENE_TO_SIGNAL_STAGES.length,
    lowAtpCellular
  );

  const blocked = evaluateMolecularInteraction(runtime, 'g2s_chromatin', 'catalyst');
  assert.equal(blocked.feedback.ok, false);
  assert.match(blocked.feedback.message.en, /Insufficient ATP/i);

  // Energize ATP Synthase
  const boosted = evaluateMolecularInteraction(blocked.nextState, 'g2s_atp_1', 'catalyst');
  assert.equal(boosted.feedback.ok, true);
  assert.ok(boosted.nextState.cellular.atp >= 30);

  // Now chromatin acetylation succeeds
  const unlocked = evaluateMolecularInteraction(boosted.nextState, 'g2s_chromatin', 'catalyst');
  assert.equal(unlocked.feedback.ok, true);
  assert.equal(unlocked.nextState.currentStageIndex, 1);
});

test('complete 13-stage From Gene to Signal campaign executes to victory', () => {
  let runtime = createMissionRuntime(
    'from-gene-to-signal',
    createGeneToSignalEntities(),
    GENE_TO_SIGNAL_STAGES.length,
    createInitialCellularState(false)
  );

  const plan: Array<{ id: string; tool: 'binder' | 'catalyst' | 'chaperone' | 'transporter' }> = [
    { id: 'g2s_chromatin', tool: 'catalyst' },
    { id: 'g2s_rnapol', tool: 'binder' },
    { id: 'g2s_premrna', tool: 'catalyst' },
    { id: 'g2s_npc', tool: 'transporter' },
    { id: 'g2s_ribosome', tool: 'binder' },
    { id: 'g2s_srp', tool: 'binder' },
    { id: 'g2s_sec61', tool: 'transporter' },
    { id: 'g2s_chaperone', tool: 'chaperone' },
    { id: 'g2s_golgi', tool: 'catalyst' },
    { id: 'g2s_vesicle', tool: 'transporter' },
    { id: 'g2s_receptor', tool: 'binder' },
    { id: 'g2s_kinase', tool: 'catalyst' },
    { id: 'g2s_response_gene', tool: 'binder' },
  ];

  for (let i = 0; i < plan.length; i++) {
    // Recharge ATP halfway through just like a real player using ATP Synthase
    if (runtime.cellular.atp < 20) {
      const recharge = evaluateMolecularInteraction(runtime, 'g2s_atp_1', 'catalyst');
      runtime = recharge.nextState;
    }
    const step = evaluateMolecularInteraction(runtime, plan[i].id, plan[i].tool);
    assert.equal(step.feedback.ok, true, `Stage ${i + 1} (${plan[i].id}) failed: ${step.feedback.message.en}`);
    runtime = step.nextState;
  }

  assert.equal(runtime.completed, true);
  assert.ok(runtime.cellular.signalingActivity >= 60);
  assert.ok(runtime.acquiredSignals.includes('NES_mRNA_Cap_PolyA'));
  assert.ok(runtime.acquiredSignals.includes('ER_Signal_Peptide'));
  assert.ok(runtime.acquiredSignals.includes('COPII_Export'));
  assert.ok(runtime.acquiredSignals.includes('Plasma_Membrane_Sorting'));
  assert.ok(runtime.acquiredSignals.includes('Nuclear_Translocation'));
});

test('proteasome degradation clears ER misfolded load and lowers cellular stress', () => {
  const stressed = applyMolecularActionEffect(createInitialCellularState(false), {
    atpCost: 10,
    resourceCost: 5,
    foldingLoadDelta: 60,
    stressDelta: 25,
  });
  const runtime = createMissionRuntime(
    'from-gene-to-signal',
    createGeneToSignalEntities(),
    GENE_TO_SIGNAL_STAGES.length,
    stressed
  );

  const cleared = evaluateMolecularInteraction(runtime, 'g2s_misfolded_er', 'degrader');
  assert.equal(cleared.feedback.ok, true);
  assert.ok(cleared.nextState.cellular.foldingCapacity > stressed.foldingCapacity);
  assert.ok(cleared.nextState.cellular.cellularStress < stressed.cellularStress);
});

test('cellular simulation regenerates ATP steadily over time', () => {
  const start = { ...createInitialCellularState(false), atp: 50 };
  const after = tickCellularDynamics(start, 0.1, true);
  assert.ok(after.atp > start.atp);
});

test('lobby and labyrinth collision resolvers keep player within valid spatial boundaries', () => {
  const outOfCell = resolveLobbyCollision(
    { x: 100, y: 5, z: 0 },
    1.1,
    46,
    [{ id: 'nucleus', position: { x: 0, y: 5.5, z: -8 }, radius: 5 }]
  );
  const distFromCenter = Math.hypot(outOfCell.x, outOfCell.y - 6, outOfCell.z);
  assert.ok(distFromCenter <= 44.0);

  // Pushing out of labyrinth slides cleanly along valid zone wall
  const slid = resolveLabyrinthCollision(
    { x: 0, y: 2, z: 0 },
    { x: 25, y: 2, z: 0 }
  );
  assert.equal(isInsideZones(slid.x, slid.z, GENE_TO_SIGNAL_ZONES), true);
});

test('sensor calibration zeros neutral orientation and tracks relative rotation smoothly', () => {
  const neutralSample = { alpha: 120, beta: 65, gamma: 0, screenAngle: 0 };
  const cal = createNeutralCalibration(neutralSample);
  assert.equal(cal.calibrated, true);

  const atNeutral = computeCalibratedSensorLook(
    neutralSample,
    cal,
    { yawRad: 0, pitchRad: 0 },
    1.0,
    0.2
  );
  assert.ok(Math.abs(atNeutral.yawRad) < 0.001);
  assert.ok(Math.abs(atNeutral.pitchRad) < 0.001);

  const turned = computeCalibratedSensorLook(
    { alpha: 140, beta: 75, gamma: 0, screenAngle: 0 },
    cal,
    atNeutral,
    1.0,
    0.2
  );
  assert.ok(turned.yawRad > 0.15);
  assert.ok(turned.pitchRad > 0.08);
});

test('relative bearing computes straight ahead, left, right, and behind accurately', () => {
  const ahead = computeRelativeBearing({ x: 0, y: 2, z: 10 }, 0, { x: 0, y: 2, z: 0 });
  assert.equal(ahead.direction, 'ahead');
  assert.equal(ahead.arrow, '↑');
  assert.equal(Math.round(ahead.distance), 10);

  const right = computeRelativeBearing({ x: 0, y: 2, z: 0 }, 0, { x: 10, y: 2, z: 0 });
  assert.equal(right.direction, 'right');
  assert.equal(right.arrow, '→');

  const left = computeRelativeBearing({ x: 0, y: 2, z: 0 }, 0, { x: -10, y: 2, z: 0 });
  assert.equal(left.direction, 'left');
  assert.equal(left.arrow, '←');

  const behind = computeRelativeBearing({ x: 0, y: 2, z: 0 }, 0, { x: 0, y: 2, z: 12 });
  assert.equal(behind.direction, 'behind');
  assert.equal(behind.arrow, '↓');
});

test('mission guidance and reticle cue identify tool mismatch, locked upstream steps, and ready state', () => {
  const entities = createGeneToSignalEntities();
  const rnapol = entities.find((e) => e.id === 'g2s_rnapol')!;
  const chromatin = entities.find((e) => e.id === 'g2s_chromatin')!;
  const cellular = createInitialCellularState(false);

  // Aiming at RNA Pol II while still on Stage 0 (chromatin) shows locked cue
  const lockedCue = evaluateReticleCue(rnapol, 'binder', 0, cellular, chromatin.name);
  assert.equal(lockedCue.status, 'locked');
  assert.match(lockedCue.badge.en, /Complete Stage 1 First/i);

  // On Stage 1 with wrong tool (catalyst instead of binder) shows wrong_tool cue
  const wrongCue = evaluateReticleCue(rnapol, 'catalyst', 1, cellular, rnapol.name);
  assert.equal(wrongCue.status, 'wrong_tool');
  assert.match(wrongCue.badge.en, /Recruit \/ Bind \[2\]/i);

  // With right tool equipped & aimed, guidance reports ready to advance
  const guide = computeMissionStepGuidance(
    rnapol,
    { x: 0, y: 1.85, z: 2.5 },
    0,
    'binder',
    cellular,
    rnapol.id
  );
  assert.equal(guide.toolEquipped, true);
  assert.equal(guide.isAimingAtTarget, true);
  assert.match(guide.primaryCallout.en, /Target locked/i);

  const readyCue = evaluateReticleCue(rnapol, 'binder', 1, cellular, rnapol.name);
  assert.equal(readyCue.status, 'ready');
});

test('playable mission registry and catalog expose all 13 playable campaigns cleanly', () => {
  assert.equal(PLAYABLE_MISSION_LIST.length, 13);
  assert.equal(MISSION_CATALOG.length, 13);
  for (const item of MISSION_CATALOG) {
    assert.equal(item.status, 'playable', `Catalog mission ${item.id} should be playable`);
    assert.ok(PLAYABLE_MISSIONS[item.id], `Missing blueprint for ${item.id}`);
    assert.equal(
      PLAYABLE_MISSIONS[item.id].stages.length,
      item.stageCount,
      `Stage count mismatch for ${item.id}`
    );
  }
  assert.equal(PLAYABLE_MISSIONS['from-gene-to-signal'].stages.length, 13);
  assert.equal(PLAYABLE_MISSIONS['energy-crisis'].stages.length, 7);
  assert.equal(PLAYABLE_MISSIONS['take-out-the-garbage'].stages.length, 7);
});

test('all Energy Crisis and Take Out the Garbage checkpoints and entities sit inside their navigable zones', () => {
  for (const stage of ENERGY_CRISIS_STAGES) {
    assert.equal(
      isInsideZones(stage.checkpointPosition.x, stage.checkpointPosition.z, ENERGY_CRISIS_ZONES),
      true,
      `Energy Crisis stage ${stage.index} checkpoint out of bounds`
    );
  }
  for (const entity of createEnergyCrisisEntities()) {
    assert.equal(
      isInsideZones(entity.position.x, entity.position.z, ENERGY_CRISIS_ZONES),
      true,
      `Energy Crisis entity ${entity.id} out of bounds`
    );
  }

  for (const stage of GARBAGE_STAGES) {
    assert.equal(
      isInsideZones(stage.checkpointPosition.x, stage.checkpointPosition.z, GARBAGE_CLEANUP_ZONES),
      true,
      `Garbage stage ${stage.index} checkpoint out of bounds`
    );
  }
  for (const entity of createGarbageEntities()) {
    assert.equal(
      isInsideZones(entity.position.x, entity.position.z, GARBAGE_CLEANUP_ZONES),
      true,
      `Garbage entity ${entity.id} out of bounds`
    );
  }
});

test('expansion biological rules enforce proton gradient, K48 ubiquitin, and dual autolysosome fusion signals', () => {
  const ecRuntime = createMissionRuntime(
    'energy-crisis',
    createEnergyCrisisEntities(),
    ENERGY_CRISIS_STAGES.length,
    { ...ENERGY_CRISIS_INITIAL_CELLULAR }
  );
  const prematureSynthase = evaluateMolecularInteraction(ecRuntime, 'ec_atp_synthase', 'catalyst');
  assert.equal(prematureSynthase.feedback.ok, false);
  assert.match(prematureSynthase.feedback.message.en, /proton-motive force/i);

  const garRuntime = createMissionRuntime(
    'take-out-the-garbage',
    createGarbageEntities(),
    GARBAGE_STAGES.length,
    { ...GARBAGE_INITIAL_CELLULAR }
  );
  const prematureProteasome = evaluateMolecularInteraction(garRuntime, 'gar_proteasome', 'degrader');
  assert.equal(prematureProteasome.feedback.ok, false);
  assert.match(prematureProteasome.feedback.message.en, /K48-linked poly-ubiquitin/i);

  // Dual-signal gate on autolysosome: blocked with neither signal, and still blocked with only one
  const noSignalsFusion = evaluateMolecularInteraction(garRuntime, 'gar_autolysosome', 'degrader');
  assert.equal(noSignalsFusion.feedback.ok, false);
  assert.match(noSignalsFusion.feedback.message.en, /Autophagosome/i);

  const onlySealedRuntime = {
    ...garRuntime,
    acquiredSignals: ['Autophagosome_Sealed' as const],
  };
  const missingAcidFusion = evaluateMolecularInteraction(onlySealedRuntime, 'gar_autolysosome', 'degrader');
  assert.equal(missingAcidFusion.feedback.ok, false);
  assert.match(missingAcidFusion.feedback.message.en, /V-ATPase/i);
});

test('complete 7-stage Energy Crisis campaign rescues low cellular ATP to victory', () => {
  let runtime = createMissionRuntime(
    'energy-crisis',
    createEnergyCrisisEntities(),
    ENERGY_CRISIS_STAGES.length,
    { ...ENERGY_CRISIS_INITIAL_CELLULAR }
  );
  assert.equal(runtime.cellular.atp, 28);

  const plan: Array<{ id: string; tool: 'binder' | 'catalyst' | 'transporter' }> = [
    { id: 'ec_pyruvate', tool: 'transporter' },
    { id: 'ec_tca', tool: 'catalyst' },
    { id: 'ec_complex1', tool: 'catalyst' },
    { id: 'ec_complex3', tool: 'transporter' },
    { id: 'ec_complex4', tool: 'binder' },
    { id: 'ec_atp_synthase', tool: 'catalyst' },
    { id: 'ec_ant', tool: 'transporter' },
  ];

  for (let i = 0; i < plan.length; i++) {
    const step = evaluateMolecularInteraction(runtime, plan[i].id, plan[i].tool);
    assert.equal(step.feedback.ok, true, `Energy Crisis stage ${i + 1} (${plan[i].id}) failed: ${step.feedback.message.en}`);
    runtime = step.nextState;
  }

  assert.equal(runtime.completed, true);
  assert.ok(runtime.cellular.atp >= 85, `Expected rescued ATP >= 85, got ${runtime.cellular.atp}`);
  assert.ok(runtime.acquiredSignals.includes('Proton_Motive_Force'));
  assert.ok(runtime.acquiredSignals.includes('Matrix_ATP_Pool'));
});

test('complete 7-stage Take Out the Garbage campaign clears ER stress and restores folding capacity', () => {
  let runtime = createMissionRuntime(
    'take-out-the-garbage',
    createGarbageEntities(),
    GARBAGE_STAGES.length,
    { ...GARBAGE_INITIAL_CELLULAR }
  );
  assert.equal(runtime.cellular.cellularStress, 72);
  assert.equal(runtime.cellular.foldingCapacity, 34);

  const plan: Array<{ id: string; tool: 'binder' | 'catalyst' | 'chaperone' | 'degrader' }> = [
    { id: 'gar_erad', tool: 'chaperone' },
    { id: 'gar_e3', tool: 'catalyst' },
    { id: 'gar_proteasome', tool: 'degrader' },
    { id: 'gar_mito_sensor', tool: 'binder' },
    { id: 'gar_autophagosome', tool: 'binder' },
    { id: 'gar_vatpase', tool: 'catalyst' },
    { id: 'gar_autolysosome', tool: 'degrader' },
  ];

  for (let i = 0; i < plan.length; i++) {
    const step = evaluateMolecularInteraction(runtime, plan[i].id, plan[i].tool);
    assert.equal(step.feedback.ok, true, `Garbage stage ${i + 1} (${plan[i].id}) failed: ${step.feedback.message.en}`);
    runtime = step.nextState;
  }

  assert.equal(runtime.completed, true);
  assert.ok(runtime.cellular.cellularStress <= 25, `Expected stress <= 25, got ${runtime.cellular.cellularStress}`);
  assert.ok(runtime.cellular.foldingCapacity >= 75, `Expected foldingCapacity >= 75, got ${runtime.cellular.foldingCapacity}`);
  assert.ok(runtime.acquiredSignals.includes('K48_PolyUbiquitin'));
  assert.ok(runtime.acquiredSignals.includes('Autophagosome_Sealed'));
  assert.ok(runtime.acquiredSignals.includes('Lysosome_Acidified'));
});

test('camera rig computes 1st-person and elevated aerial poses and switches avatar visibility cleanly', () => {
  const playerPos = { x: 0, y: 3.1, z: 13.5 };
  const fpPose = computeCameraPose('first_person', 'lobby', playerPos, 0, 0, 0);
  assert.equal(fpPose.useLookAt, false);
  assert.deepEqual(fpPose.position, playerPos);

  const aerialLobby = computeCameraPose('aerial', 'lobby', playerPos, 0, 0, 1);
  assert.equal(aerialLobby.useLookAt, true);
  assert.ok(aerialLobby.position.y > playerPos.y + 8, 'Aerial lobby camera should elevate high above avatar');
  assert.ok(aerialLobby.position.z > playerPos.z + 6, 'Aerial lobby camera should trail behind avatar');
  assert.ok(aerialLobby.lookAt.z < playerPos.z, 'Aerial lobby camera should look ahead of avatar');

  const aerialMission = computeCameraPose('aerial', 'mission', { x: 0, y: 1.85, z: 9.5 }, 0, 0, 1);
  assert.ok(aerialMission.position.y > 6 && aerialMission.position.y < aerialLobby.position.y);

  assert.deepEqual(resolveAvatarRigVisibility(0, true), {
    showFirstPersonRig: true,
    showWorldAvatar: false,
  });
  assert.deepEqual(resolveAvatarRigVisibility(0.2, true), {
    showFirstPersonRig: true,
    showWorldAvatar: false,
  });
  assert.deepEqual(resolveAvatarRigVisibility(0.3, true), {
    showFirstPersonRig: false,
    showWorldAvatar: true,
  });
  assert.deepEqual(resolveAvatarRigVisibility(1, true), {
    showFirstPersonRig: false,
    showWorldAvatar: true,
  });
  assert.deepEqual(resolveAvatarRigVisibility(1, false), {
    showFirstPersonRig: false,
    showWorldAvatar: false,
  });
});

test('all 13 playable missions have valid navigable zones, matching target entities, and valid Atlas references', () => {
  const atlasIds = new Set(MOLECULAR_ATLAS.map((a) => a.id));
  for (const org of ORGANELLES) {
    for (const aid of org.atlasMolecules) {
      assert.ok(atlasIds.has(aid), `Organelle ${org.id} references unknown atlas molecule "${aid}"`);
    }
  }
  for (const bp of PLAYABLE_MISSION_LIST) {
    const entities = bp.createEntities();
    for (const stage of bp.stages) {
      assert.equal(
        isInsideZones(stage.checkpointPosition.x, stage.checkpointPosition.z, bp.zones),
        true,
        `${bp.id} stage ${stage.index} checkpoint out of bounds`
      );
      const target = entities.find((e) => e.id === stage.targetEntityId);
      assert.ok(target, `${bp.id} stage ${stage.index} missing target entity ${stage.targetEntityId}`);
      assert.equal(target.stageIndex, stage.index, `${bp.id} stage index mismatch on ${target.id}`);
    }
    for (const entity of entities) {
      assert.equal(
        isInsideZones(entity.position.x, entity.position.z, bp.zones),
        true,
        `${bp.id} entity ${entity.id} out of bounds`
      );
      assert.ok(
        atlasIds.has(entity.atlasId),
        `${bp.id} entity ${entity.id} references unknown atlasId "${entity.atlasId}"`
      );
    }
  }
});

test('all 10 newly implemented missions enforce biological signal prerequisites and complete end-to-end cleanly', () => {
  const newMissionIds = [
    'the-silent-gene',
    'the-unfinished-message',
    'build-the-machine',
    'the-protein-that-got-lost',
    'folding-under-pressure',
    'package-outside-world',
    'the-message-from-outside',
    'the-disappearing-receptor',
    'the-broken-membrane',
    'should-we-divide',
  ];

  for (const missionId of newMissionIds) {
    const bp = PLAYABLE_MISSIONS[missionId];
    assert.ok(bp, `Missing blueprint ${missionId}`);
    const entities = bp.createEntities();
    let runtime = createMissionRuntime(
      bp.id,
      entities,
      bp.stages.length,
      bp.createInitialCellular(false)
    );

    // Jumping straight to the final stage must be rejected by missing biological signal
    const finalStage = bp.stages[bp.stages.length - 1];
    const finalEntity = entities.find((e) => e.id === finalStage.targetEntityId)!;
    const premature = evaluateMolecularInteraction(runtime, finalEntity.id, finalEntity.requiredTool);
    assert.equal(
      premature.feedback.ok,
      false,
      `${missionId} should block premature final stage ${finalEntity.id}`
    );
    assert.ok(
      premature.feedback.message.en.length > 20,
      `${missionId} missing descriptive rejection feedback`
    );

    // Execute every stage in biological order using each stage's required tool
    for (const stage of bp.stages) {
      const target = runtime.entities.find((e) => e.id === stage.targetEntityId)!;
      if (runtime.cellular.atp < target.atpCost) {
        const atpNode = runtime.entities.find((e) => e.visualKind === 'atp_node');
        assert.ok(atpNode, `${missionId} needs ambient ATP node when ATP runs low`);
        runtime = evaluateMolecularInteraction(runtime, atpNode.id, 'catalyst').nextState;
      }
      const res = evaluateMolecularInteraction(runtime, target.id, target.requiredTool);
      assert.equal(
        res.feedback.ok,
        true,
        `${missionId} stage ${stage.index + 1} (${target.id}) failed: ${res.feedback.message.en}`
      );
      runtime = res.nextState;
    }

    assert.equal(runtime.completed, true, `${missionId} did not reach completed=true`);
    assert.equal(runtime.validAttempts, bp.stages.length);
  }
});

test('sculpted 3D lobby and labyrinth topography vary non-trivially instead of flat discs', () => {
  const lobbyHeights = [
    getLobbyFloorHeight(0, -44), // nuclear canyon
    getLobbyFloorHeight(0, 50),  // front entry basin
    getLobbyFloorHeight(80, 35), // mid-cytosol undulation
    getLobbyFloorHeight(185, 0), // raised outer cortical rim
  ];
  const minLobby = Math.min(...lobbyHeights);
  const maxLobby = Math.max(...lobbyHeights);
  assert.ok(
    maxLobby - minLobby >= 2.2,
    `Expected sculpted lobby elevation relief >= 2.2, got ${(maxLobby - minLobby).toFixed(2)}`
  );
  // Outer rim should curve upward relative to the recessed central nuclear canyon
  assert.ok(lobbyHeights[3] > lobbyHeights[0] + 1.5);

  const labCenter = getLabyrinthFloorHeight(0, -18, 'gene_to_signal');
  const labEdge = getLabyrinthFloorHeight(8.5, -18, 'gene_to_signal');
  const labDownstream = getLabyrinthFloorHeight(0, -30, 'gene_to_signal');
  assert.ok(
    Math.abs(labEdge - labCenter) > 0.35 || Math.abs(labDownstream - labCenter) > 0.15,
    'Expected sculpted labyrinth floor undulation and side-wall banking'
  );
});

test('3D cytosolic swimming follows look pitch, vertical rise/dive inputs, and sculpted terrain clearance', () => {
  // Swimming forward while looking upward rises smoothly in 3D
  const swimUp = computeSwimVelocityTarget(0, 0.55, 1, 0, 0, 10, 6);
  assert.ok(swimUp.y > 3.5, `Expected upward vertical velocity when pitched up, got ${swimUp.y}`);
  assert.ok(swimUp.z < -5, 'Expected forward -Z swim velocity at yaw 0');

  // Explicit Space ascend and Shift/C dive vertical thrust
  const ascendOnly = computeSwimVelocityTarget(0, 0, 0, 0, 1, 10, 6.5);
  assert.equal(ascendOnly.y, 6.5);
  const diveOnly = computeSwimVelocityTarget(0, 0, 0, 0, -1, 10, 6.5);
  assert.equal(diveOnly.y, -6.5);

  // Sculpted lobby collision enforces terrain floor clearance and allows elevated swimming
  const rimFloor = getLobbyFloorHeight(36, 0);
  const grounded = resolveLobbyCollision({ x: 36, y: -5, z: 0 }, 1.1, 46, []);
  assert.ok(
    grounded.y >= rimFloor + 1.24,
    `Expected swimmer clamped above sculpted floor (${rimFloor + 1.25}), got ${grounded.y}`
  );
  const highSwim = resolveLobbyCollision({ x: 0, y: 15, z: 10 }, 1.1, 46, []);
  assert.equal(highSwim.y, 15, 'Swimmer should freely hover at mid-high cytosolic elevations');

  // Sculpted labyrinth collision enforces dynamic floor clearance
  const labFloor = getLabyrinthFloorHeight(0, -12, 'mitochondria_cristae');
  const labClamped = resolveLabyrinthCollision(
    { x: 0, y: 2, z: -12 },
    { x: 0, y: -4, z: -12 },
    ENERGY_CRISIS_ZONES,
    1.25,
    6.4,
    'mitochondria_cristae'
  );
  assert.ok(labClamped.y >= labFloor + 1.24);
});

test('victory celebration choreographer runs slower 3-act recap, 3D schematic pathway cascade docking, and 360-degree hero orbit', () => {
  assert.ok(
    VICTORY_CELEBRATION_DURATION_SEC >= 18,
    `Expected slower end-of-mission celebration >= 18s, got ${VICTORY_CELEBRATION_DURATION_SEC}`
  );
  assert.ok(VICTORY_CELEBRATION_REDUCED_SEC >= 8);

  const bp = PLAYABLE_MISSIONS['the-silent-gene'];
  const entities = bp.createEntities();
  const heroAnchor = { x: 0, y: 2.2, z: -50 };

  // Act 1 (0..0.34): In-place pathway recap with relic hidden and cascade undocked
  const early = computeVictoryCelebrationFrame(0.02, bp.stages, entities, heroAnchor, 0);
  assert.equal(early.phase, 'recap');
  assert.equal(early.activeRecapStageIndex, 0);
  assert.equal(early.relicVisible, false);
  assert.equal(early.cascadePositions.length, bp.stages.length);
  assert.equal(early.cascadeDockProgress.every((d) => d === 0), true);

  const lateRecap = computeVictoryCelebrationFrame(0.30, bp.stages, entities, heroAnchor, 0);
  assert.equal(lateRecap.phase, 'recap');
  assert.ok(lateRecap.activeRecapStageIndex >= bp.stages.length - 2);
  assert.equal(lateRecap.relicVisible, false);

  // Act 2 (0.34..0.76): 3D Schematic Pathway Cascade — objects lift, couple into sockets, and fire a directional wave
  const cascadeStart = computeVictoryCelebrationFrame(0.40, bp.stages, entities, heroAnchor, 0);
  assert.equal(cascadeStart.phase, 'cascade');
  assert.equal(cascadeStart.relicVisible, false);
  assert.ok(cascadeStart.cascadeDockProgress[0] > 0, 'First complex should start lifting into its 3D cascade socket');

  const cascadeMid = computeVictoryCelebrationFrame(0.62, bp.stages, entities, heroAnchor, 0);
  assert.equal(cascadeMid.phase, 'cascade');
  assert.ok(
    cascadeMid.cascadeDockProgress.every((d) => d >= 0.95),
    'All complexes should couple into their 3D schematic sockets by mid-cascade'
  );
  assert.ok(cascadeMid.cascadeConnectorProgress > 0.5, 'Directional 3D conduits should illuminate during cascade');
  assert.ok(cascadeMid.cascadeSignalIndex >= 0);

  // Schematic cascade positions must be elevated above hero and spatially distinct
  const slots = computeSchematicCascadePositions(bp.stages.length, heroAnchor, 0);
  assert.equal(slots.length, bp.stages.length);
  for (let i = 0; i < slots.length; i++) {
    assert.ok(slots[i].y > heroAnchor.y + 2.5, `Cascade slot ${i} should hover above hero`);
    if (i > 0) {
      const gap = Math.hypot(
        slots[i].x - slots[i - 1].x,
        slots[i].y - slots[i - 1].y,
        slots[i].z - slots[i - 1].z
      );
      assert.ok(gap >= 1.5, `Adjacent cascade sockets should stay cleanly separated (got ${gap.toFixed(2)})`);
    }
  }

  // Act 3 (0.76..1.0): Full 360° hero orbit + relic reveal while coupled cascade remains assembled overhead
  const orbitAngles: number[] = [];
  for (const p of [0.78, 0.84, 0.90, 0.95, 0.99]) {
    const f = computeVictoryCelebrationFrame(p, bp.stages, entities, heroAnchor, 0);
    assert.equal(f.phase, 'orbit');
    assert.equal(f.relicVisible, true);
    assert.ok(f.relicScale > 0);
    assert.equal(f.cascadeDockProgress.every((d) => d === 1), true);
    const angle = Math.atan2(f.cameraPos.x - heroAnchor.x, f.cameraPos.z - heroAnchor.z);
    orbitAngles.push(angle);
  }
  const orbitSamples = Array.from({ length: 16 }, (_, i) => {
    const p = 0.77 + (i / 15) * 0.23;
    return computeVictoryCelebrationFrame(p, bp.stages, entities, heroAnchor, 0);
  });
  const xs = orbitSamples.map((s) => s.cameraPos.x - heroAnchor.x);
  const zs = orbitSamples.map((s) => s.cameraPos.z - heroAnchor.z);
  assert.ok(Math.max(...xs) > 3.5 && Math.min(...xs) < -3.5, '360° orbit should sweep both sides of hero');
  assert.ok(Math.max(...zs) > 3.5 && Math.min(...zs) < -3.5, '360° orbit should sweep front and behind hero');
  assert.ok(orbitAngles.length === 5);
  assert.ok(orbitSamples[orbitSamples.length - 1].relicScale >= 0.95);
});

test('all 13 playable missions award unique Inventory Relics and Concept Trove entries', () => {
  assert.equal(MISSION_REWARDS.length, 13);
  const relicIds = new Set(getAllRelics().map((r) => r.id));
  const conceptIds = new Set(getAllConcepts().map((c) => c.id));
  assert.equal(relicIds.size, 13, 'Each mission must award a unique inventory relic');
  assert.equal(conceptIds.size, 13, 'Each mission must unlock a unique concept trove entry');

  for (const bp of PLAYABLE_MISSION_LIST) {
    const reward = getMissionReward(bp.id);
    assert.equal(reward.missionId, bp.id, `Missing explicit reward bundle for ${bp.id}`);
    assert.ok(reward.relic.name.en.length > 3 && reward.relic.name.es.length > 3);
    assert.ok(reward.concept.corePrinciple.en.length > 20);
  }
});

test('all 13 playable missions have a unique key protein welcome briefing with plain-language problem, purpose, and consequences', () => {
  assert.equal(MISSION_WELCOMES.length, 13);
  const hostNamesEn = new Set(MISSION_WELCOMES.map((w) => w.proteinName.en));
  assert.equal(hostNamesEn.size, 13, 'Each mission should be hosted by a distinct key protein');

  for (const bp of PLAYABLE_MISSION_LIST) {
    const welcome = getMissionWelcome(bp.id);
    assert.equal(welcome.missionId, bp.id, `Missing explicit welcome briefing for ${bp.id}`);
    assert.ok(welcome.proteinName.en.length >= 3 && welcome.proteinName.es.length >= 3);
    assert.ok(welcome.proteinRole.en.length >= 5 && welcome.proteinRole.es.length >= 5);
    assert.ok(welcome.greeting.en.length >= 25 && welcome.greeting.es.length >= 25);
    assert.ok(welcome.problem.en.length >= 25 && welcome.problem.es.length >= 25);
    assert.ok(welcome.whyItMatters.en.length >= 25 && welcome.whyItMatters.es.length >= 25);
    assert.ok(welcome.ifItFails.en.length >= 25 && welcome.ifItFails.es.length >= 25);
  }
});

test('desktop keyboard controls map Shift+direction keys to rotation and Space+direction keys to 3D swimming', () => {
  // Shift + Left rotates left (+yaw) without moving or diving
  const rotLeft = resolveKeyboardSwimAndRotate(new Set(['ShiftLeft', 'ArrowLeft']));
  assert.equal(rotLeft.rotateYaw, 1);
  assert.equal(rotLeft.rotatePitch, 0);
  assert.equal(rotLeft.moveForward, 0);
  assert.equal(rotLeft.moveStrafe, 0);
  assert.equal(rotLeft.moveVertical, 0);

  // Shift + Right / W rotates right (-yaw) and tilts up (+pitch)
  const rotRightUp = resolveKeyboardSwimAndRotate(new Set(['ShiftRight', 'KeyD', 'KeyW']));
  assert.equal(rotRightUp.rotateYaw, -1);
  assert.equal(rotRightUp.rotatePitch, 1);
  assert.equal(rotRightUp.moveForward, 0);
  assert.equal(rotRightUp.moveVertical, 0);

  // Space + direction keys swims fluidly without forced upward drift
  const swimSpaceFwd = resolveKeyboardSwimAndRotate(new Set(['Space', 'ArrowUp']));
  assert.ok(swimSpaceFwd.moveForward > 1.0);
  assert.equal(swimSpaceFwd.moveStrafe, 0);
  assert.equal(swimSpaceFwd.moveVertical, 0);
  assert.equal(swimSpaceFwd.rotateYaw, 0);

  // Space + Left strafes/swims left cleanly
  const swimSpaceLeft = resolveKeyboardSwimAndRotate(new Set(['Space', 'ArrowLeft']));
  assert.ok(swimSpaceLeft.moveStrafe < -1.0);
  assert.equal(swimSpaceLeft.moveVertical, 0);
  assert.equal(swimSpaceLeft.rotateYaw, 0);

  // Plain WASD / Arrows still swim smoothly
  const plainSwim = resolveKeyboardSwimAndRotate(new Set(['KeyW']));
  assert.equal(plainSwim.moveForward, 1);
  assert.equal(plainSwim.moveVertical, 0);

  // Standalone Space rises and standalone Shift/C dives
  assert.equal(resolveKeyboardSwimAndRotate(new Set(['Space'])).moveVertical, 1);
  assert.equal(resolveKeyboardSwimAndRotate(new Set(['ShiftLeft'])).moveVertical, -1);
  assert.equal(resolveKeyboardSwimAndRotate(new Set(['KeyC'])).moveVertical, -1);
});

test('multi-scale biological zoom transitions smoothly across Whole Cell, Organelle, Complex, and Molecule scales', () => {
  assert.deepEqual(BIOLOGICAL_ZOOM_ORDER, ['whole_cell', 'organelle', 'complex', 'molecule']);

  // FOV must strictly narrow as magnification increases from 50 µm down to 2 nm
  const fovs = BIOLOGICAL_ZOOM_ORDER.map((lvl) => BIOLOGICAL_ZOOM_SPECS[lvl].fov);
  assert.ok(fovs[0] > fovs[1] && fovs[1] > fovs[2] && fovs[2] > fovs[3], `Expected strictly narrowing FOVs, got ${fovs.join(' > ')}`);
  assert.equal(BIOLOGICAL_ZOOM_SPECS.whole_cell.revealMicroParticles, false);
  assert.equal(BIOLOGICAL_ZOOM_SPECS.organelle.revealMicroParticles, false);
  assert.equal(BIOLOGICAL_ZOOM_SPECS.complex.revealMicroParticles, true);
  assert.equal(BIOLOGICAL_ZOOM_SPECS.molecule.revealMicroParticles, true);

  // Stepping & direction clamps cleanly at endpoints
  assert.equal(stepZoomLevel('whole_cell', -1), 'whole_cell');
  assert.equal(stepZoomLevel('whole_cell', 1), 'organelle');
  assert.equal(stepZoomLevel('organelle', 1), 'complex');
  assert.equal(stepZoomLevel('complex', 1), 'molecule');
  assert.equal(stepZoomLevel('molecule', 1), 'molecule');
  assert.equal(stepZoomLevel('molecule', -1), 'complex');

  assert.equal(getZoomDirection('whole_cell', 'molecule'), 'in');
  assert.equal(getZoomDirection('molecule', 'organelle'), 'out');
  assert.equal(getZoomDirection('complex', 'complex'), 'same');
});

test('all 13 playable missions join 4 diverse limiting-factor side quests in a navigable 360-degree Outer Supply Circle', () => {
  for (const bp of PLAYABLE_MISSION_LIST) {
    const meta = getMissionSideQuestMeta(bp.id);
    assert.equal(meta.missionId, bp.id);
    assert.ok(meta.demandSummary.en.length > 20 && meta.energyNote.en.length > 20);

    // Verify 360° navigable Outer Supply Circle around every mission
    const ring = getOuterSupplyRingForZones(bp.zones);
    assert.ok(ring, `${bp.id} must define an Outer Supply Circle ring`);
    if (!ring) throw new Error(`Missing ring for ${bp.id}`);
    for (let i = 0; i < 16; i++) {
      const theta = (i / 16) * Math.PI * 2;
      const px: number = ring.cx + Math.cos(theta) * ring.rx;
      const pz: number = ring.cz + Math.sin(theta) * ring.rz;
      assert.equal(
        isInsideZones(px, pz, bp.zones),
        true,
        `${bp.id} Outer Supply Circle point at angle ${i} should be navigable`
      );
    }

    const entities = bp.createEntities();
    const sqSteps = entities
      .filter((e) => e.stageIndex === -2)
      .sort((a, b) => (a.sideQuestStepIndex ?? 0) - (b.sideQuestStepIndex ?? 0));
    assert.equal(sqSteps.length, 4, `${bp.id} should have 4 Outer Supply Circle stations`);

    // Must feature diverse non-ATP limiting factors (not all about ATP!)
    const nonAtpFactors = new Set(
      sqSteps.map((s) => s.limitingFactor).filter((f) => f && f !== 'atp')
    );
    assert.ok(
      nonAtpFactors.size >= 2,
      `${bp.id} should feature at least 2 non-ATP limiting factors on its Outer Supply Circle`
    );

    for (let i = 0; i < sqSteps.length; i++) {
      assert.equal(sqSteps[i].sideQuestStepIndex, i);
      assert.ok(sqSteps[i].limitingFactor, `${bp.id} station ${i} missing limitingFactor`);
      assert.equal(
        isInsideZones(sqSteps[i].position.x, sqSteps[i].position.z, bp.zones),
        true,
        `${bp.id} Outer Supply Circle station ${i + 1} out of navigable bounds`
      );
    }
  }

  // End-to-end check: per-step multi-reserve depletion + visiting Outer Supply Circle stations in any order + 4/4 lap refresh
  const g2s = PLAYABLE_MISSIONS['from-gene-to-signal'];
  const startCellular = g2s.createInitialCellular(false);
  let runtime = createMissionRuntime(
    g2s.id,
    g2s.createEntities(),
    g2s.stages.length,
    startCellular
  );

  // Completing Stage 1 meaningfully depletes multiple cellular reserves (ATP, materials, folding, membrane)
  const stage1 = evaluateMolecularInteraction(runtime, 'g2s_chromatin', 'catalyst');
  assert.equal(stage1.feedback.ok, true);
  assert.ok(stage1.nextState.cellular.atp < startCellular.atp, 'Stage 1 should deplete ATP');
  assert.ok(stage1.nextState.cellular.resources < startCellular.resources, 'Stage 1 should deplete materials');
  assert.ok(
    stage1.nextState.cellular.foldingCapacity < startCellular.foldingCapacity,
    'Stage 1 should consume folding capacity'
  );
  assert.ok(
    stage1.nextState.cellular.membraneIntegrity < startCellular.membraneIntegrity,
    'Stage 1 should deplete membrane lipid reserves'
  );

  // Deplete all reserves critically so main Stage 2 is blocked by a non-ATP limiting factor (e.g., membrane/materials)
  runtime = {
    ...stage1.nextState,
    cellular: {
      ...stage1.nextState.cellular,
      atp: 4,
      resources: 4,
      foldingCapacity: 12,
      membraneIntegrity: 10,
      cellularStress: 60,
    },
  };
  const blockedMain = evaluateMolecularInteraction(runtime, 'g2s_rnapol', 'binder');
  assert.equal(blockedMain.feedback.ok, false);
  assert.match(blockedMain.feedback.message.en, /Outer Supply Circle|ATP|materials|membrane/i);

  // Visit the 4 Outer Supply Circle stations in REVERSE order (proving free any-order circular play!)
  const sqSteps = runtime.entities
    .filter((e) => e.stageIndex === -2)
    .sort((a, b) => (b.sideQuestStepIndex ?? 0) - (a.sideQuestStepIndex ?? 0));

  for (let i = 0; i < sqSteps.length; i++) {
    const step = sqSteps[i];
    const res = evaluateMolecularInteraction(runtime, step.id, step.requiredTool);
    assert.equal(res.feedback.ok, true, `Outer circle station ${step.id} failed: ${res.feedback.message.en}`);
    runtime = res.nextState;
    if (i < sqSteps.length - 1) {
      const updated = runtime.entities.find((e) => e.id === step.id)!;
      assert.equal(updated.completed, true);
    }
  }

  // Completing all 4 stations awards the Homeostasis Lap Bonus AND refreshes all 4 stations for unlimited laps!
  assert.ok(runtime.cellular.atp >= 45, `Expected ATP >= 45 after lap, got ${runtime.cellular.atp}`);
  assert.ok(runtime.cellular.resources >= 40, `Expected Materials >= 40 after lap, got ${runtime.cellular.resources}`);
  assert.ok(runtime.cellular.foldingCapacity >= 45, `Expected Folding >= 45 after lap, got ${runtime.cellular.foldingCapacity}`);
  assert.ok(runtime.cellular.membraneIntegrity >= 45, `Expected Membrane >= 45 after lap, got ${runtime.cellular.membraneIntegrity}`);

  const refreshedStations = runtime.entities.filter((e) => e.stageIndex === -2);
  assert.equal(
    refreshedStations.every((s) => !s.completed),
    true,
    'Completing a 4-station lap should refresh all Outer Supply Circle stations for repeatable laps'
  );

  // Main Stage 2 is now unlocked and succeeds!
  const unlockedMain = evaluateMolecularInteraction(runtime, 'g2s_rnapol', 'binder');
  assert.equal(unlockedMain.feedback.ok, true);
  assert.equal(unlockedMain.nextState.currentStageIndex, 2);
});

test('three terminology depth modes adapt technical text cleanly in English and Spanish while preserving molecular mode', () => {
  assert.deepEqual(TERMINOLOGY_MODE_ORDER, ['simple', 'process', 'molecular']);

  const technicalEn =
    'RNA Polymerase II transcribes pre-mRNA and the spliceosome removes introns before ATP powers export through the NPC.';
  assert.equal(adaptTextForMode(technicalEn, 'molecular', 'en'), technicalEn);

  const simpleEn = adaptTextForMode(technicalEn, 'simple', 'en');
  assert.ok(!/RNA Polymerase II|spliceosome|\bNPC\b|\bATP\b/i.test(simpleEn), `Expected simple mode to remove jargon: ${simpleEn}`);
  assert.match(simpleEn, /Gene Copier/i);
  assert.match(simpleEn, /Energy Fuel/i);

  const processEn = adaptTextForMode(technicalEn, 'process', 'en');
  assert.ok(!/RNA Polymerase II|\bNPC\b|\bATP\b/i.test(processEn), `Expected process mode to simplify dense acronyms: ${processEn}`);
  assert.match(processEn, /gene-copying complex/i);
  assert.match(processEn, /cell energy/i);

  // Curated organelle exact overrides (singular vs. plural agreement)
  assert.equal(adaptTextForMode('Mitochondria', 'simple', 'en'), 'Powerhouses');
  assert.equal(adaptTextForMode('Mitochondrion', 'simple', 'en'), 'Powerhouse');
  assert.equal(adaptTextForMode('Mitochondria', 'process', 'en'), 'Cell Energy Generators');
  assert.equal(adaptTextForMode('Mitochondria', 'molecular', 'en'), 'Mitochondria');

  // Spanish adaptation (gender, number, contractions, and natural phrasing)
  const technicalEs = 'La ARN polimerasa II copia el pre-ARNm usando ATP en el RE rugoso.';
  const simpleEs = adaptTextForMode(technicalEs, 'simple', 'es');
  assert.ok(!/ARN polimerasa II|\bATP\b/i.test(simpleEs), `Expected simple ES to adapt jargon: ${simpleEs}`);
  assert.match(simpleEs, /^La copiadora de genes/i);
  assert.match(simpleEs, /combustible/i);
  assert.equal(adaptTextForMode('Mitocondrias', 'simple', 'es'), 'Centrales de energía');
  assert.equal(adaptTextForMode('Mitocondria', 'simple', 'es'), 'Central de energía');
  assert.equal(adaptTextForMode('Mitocondrias', 'process', 'es'), 'Generadores de energía');

  // Verify Unicode-safe word boundaries preserve prepositions after accented vowels ("energía a toda")
  const accentedPrepEs = adaptTextForMode(
    'Haremos girar mi turbina para fabricar ATP y enviaremos energía a toda la célula.',
    'simple',
    'es'
  );
  assert.match(accentedPrepEs, /energía a toda la célula/i);

  // Verify Spanish conjunction agreement ("e histonas" -> "y bobinas de ADN")
  const conjEs = adaptTextForMode('Antioxidantes e histonas', 'simple', 'es');
  assert.equal(conjEs, 'Antioxidantes y bobinas de ADN');
});

test('Simple mode preserves clean Spanish and English grammar and syntax across the entire app corpus', () => {
  const esStrings: Array<[string, string]> = [];
  const enStrings: Array<[string, string]> = [];
  const pushLoc = (k: string, loc?: { en: string; es: string }) => {
    if (!loc) return;
    if (loc.es) esStrings.push([k, loc.es]);
    if (loc.en) enStrings.push([k, loc.en]);
  };

  for (const [k, v] of Object.entries(UI_STRINGS)) pushLoc(`ui.${k}`, v);
  for (const o of ORGANELLES) {
    pushLoc(`org.${o.id}.name`, o.name);
    pushLoc(`org.${o.id}.subtitle`, o.subtitle);
    pushLoc(`org.${o.id}.desc`, o.description);
  }
  for (const c of MISSION_CATALOG) {
    pushLoc(`cat.${c.id}.title`, c.title);
    pushLoc(`cat.${c.id}.concepts`, c.concepts);
    pushLoc(`cat.${c.id}.summary`, c.summary);
  }
  for (const w of MISSION_WELCOMES) {
    pushLoc(`wel.${w.missionId}.name`, w.proteinName);
    pushLoc(`wel.${w.missionId}.role`, w.proteinRole);
    pushLoc(`wel.${w.missionId}.greeting`, w.greeting);
    pushLoc(`wel.${w.missionId}.problem`, w.problem);
    pushLoc(`wel.${w.missionId}.why`, w.whyItMatters);
    pushLoc(`wel.${w.missionId}.fails`, w.ifItFails);
  }
  for (const r of MISSION_REWARDS) {
    pushLoc(`rew.${r.missionId}.relicName`, r.relic.name);
    pushLoc(`rew.${r.missionId}.relicDesc`, r.relic.description);
    pushLoc(`rew.${r.missionId}.conceptTitle`, r.concept.title);
    pushLoc(`rew.${r.missionId}.conceptPrinciple`, r.concept.corePrinciple);
  }
  for (const a of MOLECULAR_ATLAS) {
    pushLoc(`atl.${a.id}.name`, a.name);
    pushLoc(`atl.${a.id}.summary`, a.summary);
    pushLoc(`atl.${a.id}.mechanism`, a.mechanism);
  }
  for (const [pk, p] of Object.entries(CELL_DIVISION_PHASES)) {
    pushLoc(`div.${pk}.title`, p.title);
    pushLoc(`div.${pk}.caption`, p.caption);
  }
  for (const m of PLAYABLE_MISSION_LIST) {
    pushLoc(`m.${m.id}.title`, m.title);
    pushLoc(`m.${m.id}.subtitle`, m.subtitle);
    const sq = getMissionSideQuestMeta(m.id);
    pushLoc(`sq.${m.id}.title`, sq.title);
    pushLoc(`sq.${m.id}.demand`, sq.demandSummary);
    pushLoc(`sq.${m.id}.note`, sq.energyNote);
    for (const st of m.stages) {
      pushLoc(`m.${m.id}.st${st.index}.title`, st.title);
      pushLoc(`m.${m.id}.st${st.index}.obj`, st.objective);
      pushLoc(`m.${m.id}.st${st.index}.hint`, st.hint);
      pushLoc(`m.${m.id}.st${st.index}.bio`, st.biologyNote);
    }
    for (const e of m.createEntities()) {
      pushLoc(`m.${m.id}.e.${e.id}.name`, e.name);
      pushLoc(`m.${m.id}.e.${e.id}.desc`, e.functionDesc);
      pushLoc(`m.${m.id}.e.${e.id}.wrong`, e.wrongToolHint);
      pushLoc(`m.${m.id}.e.${e.id}.ok`, e.successMessage);
      if (e.sideQuestTitle) pushLoc(`m.${m.id}.e.${e.id}.sqt`, e.sideQuestTitle);
      if (e.sideQuestWhy) pushLoc(`m.${m.id}.e.${e.id}.sqw`, e.sideQuestWhy);
    }
  }

  const esBadPatterns: Array<[string, RegExp]> = [
    ['wrong-e-conjunction', /(?<!\p{L})e\s+(?!(?:i|í|hi|hí)\p{L})[\p{L}]/iu],
    [
      'masc-gender-mismatch',
      /(?<!\p{L})(?:la|de la|a la|una|esta)\s+(?:ADN|combustible|taller|centro|borrador|constructor|lector|editor|fluido|paquete|cierre|equilibrio|mensaje|portal|túnel|código|sensor|globo|triturador|canal|bloque|relleno|tramo|bolsillo|transportador|portador|desbloqueo|etiquetado|equipo)(?!\p{L})/iu,
    ],
    [
      'fem-gender-mismatch',
      /(?<!\p{L})(?:el|del|al|un|este|ese)\s+(?:cinta|puerta|piel|zona|etiqueta|burbuja|señal|trituradora|oficina|estación|pared|antena|bomba|cadena|pieza|letra|parte|central|capa|turbina|envoltura|plataforma|canasta|fábrica|limpieza|división|copia|copiadora|desempaquetadora|fabricación|activación|descomposición|compuerta|cubierta|enzima|región|bobina|clasificadora)(?!\p{L})/iu,
    ],
    [
      'plural-masc-mismatch',
      /(?<!\p{L})(?:las|unas)\s+(?:carretes|constructores|centros|paquetes|cierres|lípidos|mensajes|portales|túneles|códigos|sensores|globos|trituradores|bloques|rellenos|tramos|transportadores|portadores|equipos)(?!\p{L})/iu,
    ],
    [
      'plural-fem-mismatch',
      /(?<!\p{L})(?:los|unos|estos)\s+(?:cintas|puertas|zonas|etiquetas|burbujas|señales|trituradoras|oficinas|estaciones|paredes|antenas|bombas|cadenas|piezas|centrales|capas|turbinas|envolturas|plataformas|canastas|bobinas|copiadoras|desempaquetadoras)(?!\p{L})/iu,
    ],
    ['adjacent-duplicate', /(?<!\p{L})([\p{L}]{2,}(?:\s+[\p{L}]{2,}){0,2})[\s-]+\1(?!\p{L})/iu],
    ['mid-sentence-cap-prep', /(?<![.!?—:·]\s)(?<=\s)(?:De|Del|En|Con|Por|Para)\s+[a-záéíóúñ]/],
    ['unadapted-tool-ref', /(?:Catalizar|Reclutar\/Unir|Plegar\/|Transportar|Degradar\/Reciclar)\s*\[[2-6]\]/i],
    ['dropped-preposition', /energía toda la célula/i],
    [
      'tautology-or-collision',
      /abrir el ADN abierto|ADN (?:abierto|cerrado) (?:condensada|permisiva|expuesta|compacta|abierta)|energía combustible|zonas de la célula (?:completos|dañados|ácidos)|bloques bloque|asistentes? de plegado asistente|envoltura de envío envoltura/i,
    ],
  ];

  // Literal calques & untranslated English leaks banned across ALL 3 Spanish modes
  const esCalqueOrLeakPatterns: Array<[string, RegExp]> = [
    ['english-leak', /\b(?:Recap|Yaw|Pitch)\b/],
    [
      'literal-calque',
      /Vestíbulo|Color Despertado|célula dominada|Cartera de Envíos|acción diminuta|complejos? diminutos?|salas? celulares?|ayudantes? de forma|¡Detén todo!/i,
    ],
  ];

  const esViolations: string[] = [];
  for (const [k, raw] of esStrings) {
    for (const mode of TERMINOLOGY_MODE_ORDER) {
      const out = adaptTextForMode(raw, mode, 'es');
      for (const [ruleName, rx] of esCalqueOrLeakPatterns) {
        if (rx.test(out)) {
          esViolations.push(`${ruleName}(${mode}) @ ${k}: ${out}`);
        }
      }
      if (mode === 'simple') {
        for (const [ruleName, rx] of esBadPatterns) {
          if (rx.test(out)) {
            esViolations.push(`${ruleName} @ ${k}: ${out}`);
          }
        }
      }
    }
  }
  assert.deepEqual(esViolations, [], `Spanish naturalness / grammar violations:\n${esViolations.join('\n')}`);

  const enBadPatterns: Array<[string, RegExp]> = [
    ['adjacent-duplicate', /(?<!\p{L})([\p{L}]{2,}(?:\s+[\p{L}]{2,}){0,2})[\s-]+\1(?!\p{L})/iu],
    ['unadapted-tool-ref', /(?:Catalyze|Recruit\/Bind|Fold\/|Transport|Degrade\/Recycle)\s*\[[2-6]\]/i],
    [
      'an-before-consonant',
      /\ban\s+(?:cell|DNA|protein|delivery|folding|power|sugar|recycle|waste|signal|surface|docking|workshop|control|message|block|patch|cargo|fuel|stored|pickup|clean|kept|front|tail|gene|tiny|living)\b/i,
    ],
    [
      'a-before-vowel',
      /\ba\s+(?:outside|energy|address|extra|incoming|open|acid|old|overload|outer|internal)\b/i,
    ],
  ];

  const enViolations: string[] = [];
  for (const [k, raw] of enStrings) {
    const out = adaptTextForMode(raw, 'simple', 'en');
    for (const [ruleName, rx] of enBadPatterns) {
      if (rx.test(out)) {
        enViolations.push(`${ruleName} @ ${k}: ${out}`);
      }
    }
  }
  assert.deepEqual(enViolations, [], `English Simple-mode grammar violations:\n${enViolations.join('\n')}`);
});

test('hasCompletedAllMissionsAndArtifacts unlocks Cell Division only when all 13 missions AND all 13 artifacts are collected', () => {
  assert.equal(hasCompletedAllMissionsAndArtifacts(DEFAULT_SAVE), false);

  const allMissionIds = PLAYABLE_MISSION_LIST.map((m) => m.id);
  const allRelicIds = MISSION_REWARDS.map((r) => r.relic.id);

  // Missing one mission -> false
  assert.equal(
    hasCompletedAllMissionsAndArtifacts({
      ...DEFAULT_SAVE,
      completedMissions: allMissionIds.slice(0, 12),
      collectedRelicIds: allRelicIds,
    }),
    false
  );

  // Missing one artifact -> false
  assert.equal(
    hasCompletedAllMissionsAndArtifacts({
      ...DEFAULT_SAVE,
      completedMissions: allMissionIds,
      collectedRelicIds: allRelicIds.slice(0, 12),
    }),
    false
  );

  // All 13 missions AND all 13 artifacts -> true
  assert.equal(
    hasCompletedAllMissionsAndArtifacts({
      ...DEFAULT_SAVE,
      completedMissions: allMissionIds,
      collectedRelicIds: allRelicIds,
    }),
    true
  );
});

test('3D Cell Division choreography progresses through all 5 mitosis/cytokinesis phases into two separated daughter cells', () => {
  const prophase = computeCellDivisionFrame(0.08);
  const metaphase = computeCellDivisionFrame(0.35);
  const anaphase = computeCellDivisionFrame(0.58);
  const cytokinesis = computeCellDivisionFrame(0.78);
  const complete = computeCellDivisionFrame(1.0, 2.5);

  assert.equal(prophase.phase, 'prophase');
  assert.equal(metaphase.phase, 'metaphase');
  assert.equal(anaphase.phase, 'anaphase');
  assert.equal(cytokinesis.phase, 'cytokinesis');
  assert.equal(complete.phase, 'complete');

  // Verify every phase has EN and ES titles & captions
  for (const ph of ['prophase', 'metaphase', 'anaphase', 'cytokinesis', 'complete'] as const) {
    assert.ok(CELL_DIVISION_PHASES[ph].title.en.length > 5);
    assert.ok(CELL_DIVISION_PHASES[ph].title.es.length > 5);
    assert.ok(CELL_DIVISION_PHASES[ph].caption.en.length > 20);
    assert.ok(CELL_DIVISION_PHASES[ph].caption.es.length > 20);
  }

  // Metaphase aligns chromosomes and activates mitotic spindle
  assert.ok(metaphase.metaphaseAlignment > 0.8);
  assert.ok(metaphase.spindleOpacity > 0.7);
  assert.equal(metaphase.chromatidSeparationX, 0);

  // Anaphase pulls sister chromatids apart and stretches the cell
  assert.ok(anaphase.chromatidSeparationX > 4);
  assert.ok(anaphase.parentStretchX > 1.15);

  // Cytokinesis activates the contractile cleavage ring and begins separating two daughter cells
  assert.ok(cytokinesis.contractileRingOpacity > 0.4);
  assert.ok(cytokinesis.contractileRingRadius < 8);
  assert.ok(cytokinesis.cellSeparationX > 3);

  // Complete yields two fully separated daughter cells with reformed nuclei and completion card
  assert.ok(complete.cellSeparationX >= 14);
  assert.equal(complete.daughterNucleusScale, 1);
  assert.equal(complete.parentMembraneOpacity, 0);
  assert.equal(complete.showCompletionCard, true);
  assert.equal(prophase.showCompletionCard, false);

  // Live showcase orbit advances camera smoothly after completion
  const completeLater = computeCellDivisionFrame(1.0, 6.0);
  assert.notEqual(complete.cameraPos.x, completeLater.cameraPos.x);
});

test('Living Cell Lobby spreads all 11 organelles widely inside the expanded dome with open cytosolic channels', () => {
  assert.ok(LOBBY_CELL_RADIUS >= 70, `Expected expanded lobby radius >= 70, got ${LOBBY_CELL_RADIUS}`);

  for (const org of ORGANELLES) {
    const radialDist = Math.hypot(org.position.x, org.position.y - 7.5, org.position.z);
    assert.ok(
      radialDist + org.radius < LOBBY_CELL_RADIUS - 6,
      `Organelle ${org.id} is too close to the outer plasma membrane wall (${radialDist + org.radius} vs ${LOBBY_CELL_RADIUS})`
    );
  }

  for (let i = 0; i < ORGANELLES.length; i++) {
    for (let j = i + 1; j < ORGANELLES.length; j++) {
      const a = ORGANELLES[i];
      const b = ORGANELLES[j];
      const centerDist = Math.hypot(
        a.position.x - b.position.x,
        a.position.y - b.position.y,
        a.position.z - b.position.z
      );
      const surfaceGap = centerDist - (a.radius + b.radius);
      assert.ok(
        surfaceGap >= 10.0,
        `Organelles ${a.id} and ${b.id} are too close: surface gap ${surfaceGap.toFixed(2)}m < 10.0m`
      );
    }
  }
});

test('all 13 playable missions feature spacious inter-stage distances, diverse winding 3D paths, and smooth polyline navigation', () => {
  const archetypes = new Set<string>();

  for (const bp of PLAYABLE_MISSION_LIST) {
    archetypes.add(bp.pathProfile.archetype);
    const entities = bp.createEntities();
    const stagePositions = bp.stages.map((st) => {
      const target = entities.find((e) => e.id === st.targetEntityId);
      assert.ok(target, `${bp.id} missing stage target ${st.targetEntityId}`);
      return target.position;
    });

    // Sequential stages must be generously spaced (~15–26m apart) instead of tightly packed
    let totalStepDist = 0;
    for (let i = 1; i < stagePositions.length; i++) {
      const prev = stagePositions[i - 1];
      const cur = stagePositions[i];
      const d = Math.hypot(cur.x - prev.x, cur.y - prev.y, cur.z - prev.z);
      assert.ok(
        d >= 14.5,
        `${bp.id} stages ${i} -> ${i + 1} are too cramped (${d.toFixed(2)}m < 14.5m)`
      );
      totalStepDist += d;
    }
    const avgStep = totalStepDist / Math.max(1, stagePositions.length - 1);
    assert.ok(avgStep >= 16.5, `${bp.id} average inter-stage distance ${avgStep.toFixed(2)}m < 16.5m`);

    // Every mission path must curve meaningfully across X (non-collinear) and vary in 3D elevation Y
    const xs = stagePositions.map((p) => p.x);
    const ys = stagePositions.map((p) => p.y);
    const xSpan = Math.max(...xs) - Math.min(...xs);
    const ySpan = Math.max(...ys) - Math.min(...ys);
    assert.ok(xSpan >= 20, `${bp.id} path lacks lateral diversity (X span ${xSpan.toFixed(1)}m < 20m)`);
    assert.ok(ySpan >= 1.5, `${bp.id} path lacks 3D elevation diversity (Y span ${ySpan.toFixed(1)}m < 1.5m)`);

    // Every radial access bridge endpoint must connect cleanly to navigable zones
    for (const [startPt, endPt] of bp.pathProfile.bridgePaths) {
      assert.equal(isInsideZones(startPt.x, startPt.z, bp.zones), true, `${bp.id} bridge start out of bounds`);
      assert.equal(isInsideZones(endPt.x, endPt.z, bp.zones), true, `${bp.id} bridge end out of bounds`);
    }

    // Attempting to swim way outside a curved polyline corridor must clamp back inside navigable bounds
    const start = bp.pathProfile.spawnPosition;
    const clamped = resolveLabyrinthCollision(
      start,
      { x: start.x + 120, y: start.y, z: start.z },
      bp.zones,
      1.25,
      12.5,
      bp.biome
    );
    assert.equal(
      isInsideZones(clamped.x, clamped.z, bp.zones),
      true,
      `${bp.id} clamped collision position should stay inside navigable zones`
    );
  }

  // Confirm broad architectural diversity across the 13 missions (all 6 winding archetypes represented)
  assert.ok(
    archetypes.size >= 6,
    `Expected >= 6 distinct winding path archetypes across 13 missions, got ${archetypes.size}`
  );
});

test('visual aesthetics default to ink_paper (black and white) with scientific and cosmic_space available in settings', () => {
  assert.deepEqual(VISUAL_AESTHETIC_ORDER, ['ink_paper', 'scientific', 'cosmic_space']);
  assert.equal(DEFAULT_SETTINGS.visualAesthetic, 'ink_paper');

  assert.equal(cycleVisualAesthetic('ink_paper'), 'scientific');
  assert.equal(cycleVisualAesthetic('scientific'), 'cosmic_space');
  assert.equal(cycleVisualAesthetic('cosmic_space'), 'ink_paper');

  for (const mode of VISUAL_AESTHETIC_ORDER) {
    const meta = VISUAL_AESTHETICS[mode];
    const atmo = AESTHETIC_ATMOSPHERE[mode];
    assert.ok(meta.label.en.length > 0 && meta.label.es.length > 0, `${mode} missing bilingual label`);
    assert.ok(meta.shortLabel.en.length > 0 && meta.shortLabel.es.length > 0, `${mode} missing shortLabel`);
    assert.ok(meta.description.en.length > 0 && meta.description.es.length > 0, `${mode} missing description`);
    assert.equal(meta.swatchColors.length, 3, `${mode} must have 3 swatch colors`);
    assert.ok(atmo.hemiIntensity > 0 && atmo.keyIntensity > 0, `${mode} missing lighting intensities`);
  }

  // Ink-on-paper uses a bright warm archival paper backdrop; cosmic space uses a dark deep-space backdrop with starfield
  assert.ok(AESTHETIC_ATMOSPHERE.ink_paper.lobbyBackground > 0xe0e0e0, 'ink_paper background must be bright paper');
  assert.equal(AESTHETIC_ATMOSPHERE.ink_paper.showCosmicBackdrop, false);
  assert.ok(AESTHETIC_ATMOSPHERE.cosmic_space.lobbyBackground < 0x151530, 'cosmic_space background must be deep space');
  assert.equal(AESTHETIC_ATMOSPHERE.cosmic_space.showCosmicBackdrop, true);

  // Every mission biome resolves valid distinct atmosphere colors across all 3 aesthetics
  for (const bp of PLAYABLE_MISSION_LIST) {
    const sciHex = getMissionAtmosphereHex('scientific', bp.biome);
    const inkHex = getMissionAtmosphereHex('ink_paper', bp.biome);
    const cosHex = getMissionAtmosphereHex('cosmic_space', bp.biome);
    assert.ok(inkHex > 0xe8e8e0, `${bp.biome} ink_paper atmosphere should stay paper-bright`);
    assert.ok(cosHex < 0x302040, `${bp.biome} cosmic_space atmosphere should stay deep space`);
    assert.notEqual(inkHex, sciHex, `${bp.biome} ink_paper must differ from scientific`);
    assert.notEqual(cosHex, inkHex, `${bp.biome} cosmic_space must differ from ink_paper`);
  }
});

test('ink-on-paper mesh styler alternates black/white/crosshatch fills and produces 3 distinct pen-nib line thicknesses', () => {
  const fillRoles = new Set<string>();
  const lineTiers = new Map<string, number>();

  for (let i = 0; i < 15; i++) {
    const decision = computeInkStyleForMesh(i, (i % 3) * 0.35 + 0.15, i % 3 === 0 ? 4.0 : i % 3 === 1 ? 1.5 : 0.45, i === 0);
    fillRoles.add(decision.fillRole);
    lineTiers.set(decision.lineWeightTier, decision.outlineThickness);

    if (decision.fillRole === 'india_ink_black') {
      assert.ok(decision.fillHex < 0x252525, 'india_ink_black fill should be deep black');
      assert.ok(decision.edgeColorHex > 0xe5e5e0, 'black ink volumes must use crisp paper-white interior etching');
      assert.equal(decision.useHatchMap, false);
    } else if (decision.fillRole === 'crosshatch_mid') {
      assert.equal(decision.useHatchMap, true, 'crosshatch_mid must enable hand-drawn hatch map');
      assert.ok(decision.edgeColorHex < 0x202020, 'crosshatch_mid edges should be black ink');
    } else {
      assert.ok(decision.fillHex > 0xf0eee5, 'paper_white fill should be crisp warm paper');
      assert.ok(decision.edgeColorHex < 0x202020, 'paper_white edges should be black ink');
      assert.equal(decision.useHatchMap, false);
    }
  }

  assert.equal(fillRoles.size, 3, 'ink alternation must produce paper_white, crosshatch_mid, and india_ink_black');
  assert.equal(lineTiers.size, 3, 'ink outlines must produce fine, medium, and bold nib thicknesses');
  const fine = lineTiers.get('fine')!;
  const medium = lineTiers.get('medium')!;
  const bold = lineTiers.get('bold')!;
  assert.ok(fine > 0 && fine < medium && medium < bold, `expected fine < medium < bold, got ${fine}, ${medium}, ${bold}`);
});

test('cosmic RGB color transformer lifts muted and neutral colors into vibrant glowing space hues', () => {
  const samples: Array<[number, number, number]> = [
    [0.5, 0.5, 0.5], // pure gray
    [0.18, 0.42, 0.38], // muted teal
    [0.6, 0.35, 0.25], // warm brown/terracotta
    [0.2, 0.2, 0.45], // dim navy
  ];

  for (const [r, g, b] of samples) {
    const res = transformRgbToCosmic(r, g, b);
    const maxC = Math.max(...res.color);
    const minC = Math.min(...res.color);
    const chroma = maxC - minC;
    assert.ok(chroma >= 0.45, `cosmic color should be strongly saturated (chroma ${chroma.toFixed(2)} < 0.45)`);
    assert.ok(maxC >= 0.72, `cosmic color should be bright (max channel ${maxC.toFixed(2)} < 0.72)`);
    assert.ok(res.emissiveIntensity >= 0.5, 'cosmic material must emit noticeable glow');
    for (const ch of [...res.color, ...res.emissive]) {
      assert.ok(ch >= 0 && ch <= 1, `channel ${ch} out of [0, 1] range`);
    }
  }
});

test('in ink_paper mode, completing missions awakens relevant organelles and inspecting non-mission structures awakens them independently', () => {
  // Fresh save has zero awakened structures
  assert.equal(getAwakenedStructureIds([], []).size, 0);
  assert.equal(DEFAULT_SAVE.inspectedStructures.length, 0);

  // Completing Energy Crisis awakens Mitochondria (and leaves Nucleus, Golgi, Lysosomes black-and-white)
  const afterEnergy = getAwakenedOrganellesForMissions(['energy-crisis']);
  assert.equal(afterEnergy.has('mitochondria'), true);
  assert.equal(afterEnergy.has('nucleus'), false);
  assert.equal(afterEnergy.has('lysosomes'), false);

  // Completing From Gene to Signal awakens all 5 pathway organelles
  const afterG2S = getAwakenedOrganellesForMissions(['from-gene-to-signal']);
  for (const orgId of ['nucleus', 'ribosomes', 'rough_er', 'golgi', 'plasma_membrane'] as const) {
    assert.equal(afterG2S.has(orgId), true, `Expected ${orgId} to awaken after from-gene-to-signal`);
  }
  assert.equal(afterG2S.has('mitochondria'), false);

  // Cytoskeleton track blooms when both connected endpoints are awakened (e.g., nucleus <-> rough_er)
  const g2sUnified = getAwakenedStructureIds(['from-gene-to-signal'], []);
  assert.equal(shouldCytoskeletonTrackAwaken('nucleus', 'rough_er', g2sUnified), true);
  assert.equal(shouldCytoskeletonTrackAwaken('nucleus', 'mitochondria', g2sUnified), false);

  // Inspecting non-mission structures awakens them into color, while mission organelles still require mission completion
  assert.equal(isStructureColorAwakened('centrosome_pair', [], []), false);
  assert.equal(isStructureColorAwakened('centrosome_pair', [], ['centrosome_pair']), true);
  assert.equal(isStructureColorAwakened('lipid-raft-0', [], ['lipid-raft-0']), true);
  assert.equal(isStructureColorAwakened('membrane-glut-0', [], ['membrane-glut-0']), true);
  assert.equal(
    isStructureColorAwakened('nucleus', [], ['nucleus']),
    false,
    'Mission organelle must awaken from completing a relevant mission rather than bare inspection'
  );

  // All 4 dedicated non-mission cytosolic structures have bilingual descriptions and valid spacious lobby placement
  assert.equal(NON_MISSION_STRUCTURES.length, 4);
  for (const s of NON_MISSION_STRUCTURES) {
    assert.ok(s.name.en.length > 0 && s.name.es.length > 0);
    assert.ok(s.functionDesc.en.length > 30 && s.functionDesc.es.length > 30);
    const radialDist = Math.hypot(s.position.x, s.position.z);
    assert.ok(radialDist < LOBBY_CELL_RADIUS - 12, `${s.id} too close to outer cell wall`);
    for (const org of ORGANELLES) {
      const dist = Math.hypot(s.position.x - org.position.x, s.position.z - org.position.z);
      assert.ok(
        dist >= s.radius + org.radius * 0.8,
        `${s.id} overlaps organelle ${org.id} (${dist.toFixed(1)}m)`
      );
    }
  }
});

test('computeMulticoloredInkRgb produces vibrant multicolored variation across adjacent sub-parts', () => {
  const seenColors = new Set<string>();
  for (let i = 0; i < 6; i++) {
    const [r, g, b] = computeMulticoloredInkRgb(0.45, 0.45, 0.45, i);
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    assert.ok(chroma >= 0.4, `awakened ink color part ${i} must be saturated (chroma ${chroma.toFixed(2)})`);
    assert.ok(r >= 0 && r <= 1 && g >= 0 && g <= 1 && b >= 0 && b <= 1);
    seenColors.add(`${Math.round(r * 10)}-${Math.round(g * 10)}-${Math.round(b * 10)}`);
  }
  assert.ok(seenColors.size >= 4, `Expected >= 4 distinct multicolored hues across 6 parts, got ${seenColors.size}`);
});

test('all 13 playable missions emit missionCompleted=true on their final stage and award valid rewards', () => {
  assert.equal(PLAYABLE_MISSION_LIST.length, 13);

  for (const bp of PLAYABLE_MISSION_LIST) {
    let runtime = createMissionRuntime(
      bp.id,
      bp.createEntities(),
      bp.stages.length,
      bp.createInitialCellular(false),
      0
    );

    let sawMissionCompletedFlag = false;
    for (let i = 0; i < bp.stages.length; i++) {
      const stage = bp.stages[i];
      const target = runtime.entities.find((e) => e.id === stage.targetEntityId);
      assert.ok(target, `${bp.id} stage ${i} missing target ${stage.targetEntityId}`);

      // Refill any low reserve via Outer Supply Circle stations if needed
      if (
        runtime.cellular.atp < target.atpCost ||
        runtime.cellular.resources < 15 ||
        runtime.cellular.foldingCapacity < 15 ||
        runtime.cellular.membraneIntegrity < 15
      ) {
        const supplyStations = runtime.entities.filter((e) => e.stageIndex === -2);
        for (const st of supplyStations) {
          const sqRes = evaluateMolecularInteraction(runtime, st.id, st.requiredTool);
          if (sqRes.feedback.ok) {
            runtime = sqRes.nextState;
          }
        }
      }

      const res = evaluateMolecularInteraction(runtime, target.id, target.requiredTool);
      assert.equal(
        res.feedback.ok,
        true,
        `${bp.id} stage ${i + 1}/${bp.stages.length} (${target.id}) failed: ${res.feedback.message.en}`
      );
      runtime = res.nextState;

      if (i < bp.stages.length - 1) {
        assert.notEqual(
          res.feedback.missionCompleted,
          true,
          `${bp.id} completed prematurely at stage ${i + 1}/${bp.stages.length}`
        );
      } else {
        sawMissionCompletedFlag = Boolean(res.feedback.missionCompleted);
      }
    }

    assert.equal(sawMissionCompletedFlag, true, `${bp.id} final stage must return feedback.missionCompleted=true`);
    assert.equal(runtime.completed, true, `${bp.id} runtime.completed must be true`);
    const reward = getMissionReward(bp.id);
    assert.equal(reward.missionId, bp.id);
    assert.ok(reward.relic.id.length > 0 && reward.concept.id.length > 0);
  }
});

test('overarching cell-life narrative frames purpose of life, molecular shrinking, exploration, and final cell division cleanly in EN and natural ES', () => {
  assert.equal(DEFAULT_SAVE.hasSeenPrologue, false);
  assert.equal(resetSaveData().hasSeenPrologue, false);
  assert.equal(NARRATIVE_PROLOGUE_BEATS.length, 4);
  assert.deepEqual(
    NARRATIVE_PROLOGUE_BEATS.map((b) => b.id),
    ['purpose', 'shrink', 'explore', 'division']
  );

  // Verify every chapter, title hook, and division closure has natural bilingual copy in all 3 modes
  const bannedEs = /\b(?:Recap|Yaw|Pitch)\b|Vestíbulo|salas? celulares?|complejos? diminutos?/i;
  for (const mode of TERMINOLOGY_MODE_ORDER) {
    for (const lang of ['en', 'es'] as const) {
      assert.ok(NARRATIVE_TITLE_HOOK[mode][lang].length > 80);
      assert.ok(NARRATIVE_DIVISION_CLOSURE[mode][lang].length > 80);
      if (lang === 'es') {
        assert.equal(bannedEs.test(NARRATIVE_TITLE_HOOK[mode].es), false);
        assert.equal(bannedEs.test(NARRATIVE_DIVISION_CLOSURE[mode].es), false);
      }
      for (const beat of NARRATIVE_PROLOGUE_BEATS) {
        const copy = getPrologueBeatCopy(beat, mode, lang);
        assert.ok(copy.scaleTag.length > 3);
        assert.ok(copy.eyebrow.length > 3);
        assert.ok(copy.title.length > 3);
        assert.ok(copy.body.length > 60);
        assert.ok(copy.highlight.length > 20);
        if (lang === 'es') {
          assert.equal(
            bannedEs.test(`${copy.title} ${copy.body} ${copy.highlight}`),
            false,
            `Unnatural Spanish detected in narrative beat ${beat.id} (${mode})`
          );
        }
      }
    }
  }

  // Verify progression acts from 0/13 up to 13/13 (Final Mission: Cell Division)
  const act1 = getNarrativeProgressBeat(0, 13, false);
  const act2 = getNarrativeProgressBeat(2, 13, false);
  const act3 = getNarrativeProgressBeat(7, 13, false);
  const act4 = getNarrativeProgressBeat(12, 13, false);
  const finale = getNarrativeProgressBeat(13, 13, true);

  assert.equal(act1.readyForFinalMission, false);
  assert.equal(act1.progressPct, 0);
  assert.equal(act2.remainingCount, 11);
  assert.equal(act3.remainingCount, 6);
  assert.equal(act4.remainingCount, 1);
  assert.match(act4.detail.es, /último proceso/i);
  assert.equal(finale.readyForFinalMission, true);
  assert.equal(finale.progressPct, 100);
});

test('game title translates cleanly between English and Spanish', () => {
  assert.equal(UI_STRINGS.title.en, 'The Inner Life of the Cell');
  assert.equal(UI_STRINGS.title.es, 'La vida interna de la célula');
});

test('timed Power-Ups scale growth, speed, and unlock Universal Omni-Tool across molecular interactions', () => {
  assert.deepEqual(POWERUP_ORDER, ['growth', 'omni_tool', 'speed_boost']);
  let p = createEmptyPowerUps();
  assert.equal(hasAnyActivePowerUp(p), false);
  assert.equal(isOmniToolActive(p), false);
  assert.deepEqual(getPlayerPowerUpMultipliers(p), {
    scaleMultiplier: 1,
    reachMultiplier: 1,
    speedMultiplier: 1,
    fovBonus: 0,
    omniToolActive: false,
  });

  // Grant all three timed power-ups
  p = grantPowerUp(p, 'growth');
  p = grantPowerUp(p, 'speed_boost');
  p = grantPowerUp(p, 'omni_tool');
  assert.equal(hasAnyActivePowerUp(p), true);
  assert.equal(isOmniToolActive(p), true);

  const mult = getPlayerPowerUpMultipliers(p);
  assert.ok(mult.scaleMultiplier > 1.35, 'Growth power-up must enlarge player avatar');
  assert.ok(mult.reachMultiplier > 1.2, 'Growth power-up must extend molecular reach');
  assert.ok(mult.speedMultiplier > 1.5, 'Speed boost power-up must accelerate movement');
  assert.ok(mult.fovBonus > 0, 'Speed boost power-up must widen FOV');
  assert.equal(mult.omniToolActive, true);

  // Verify Omni-Tool lets ANY non-scanner tool succeed on a stage requiring a different tool
  const bp = PLAYABLE_MISSIONS['from-gene-to-signal'];
  const runtime = createMissionRuntime(
    bp.id,
    bp.createEntities(),
    bp.stages.length,
    bp.createInitialCellular(false)
  );
  // Stage 0 requires 'catalyst', but with omni_tool active 'degrader' succeeds!
  const withOmni = evaluateMolecularInteraction(runtime, 'g2s_chromatin', 'degrader', p);
  assert.equal(withOmni.feedback.ok, true);
  assert.equal(withOmni.nextState.currentStageIndex, 1);

  // Reticle cue also reports ready when omniToolActive is true
  const chromatin = runtime.entities.find((e) => e.id === 'g2s_chromatin')!;
  const omniCue = evaluateReticleCue(chromatin, 'degrader', 0, runtime.cellular, chromatin.name, true);
  assert.equal(omniCue.status, 'ready');

  // Ticking down eventually expires all active power-ups cleanly
  const expired = tickPowerUps(p, POWERUP_SPECS.growth.durationSec + 10);
  assert.equal(hasAnyActivePowerUp(expired), false);
  assert.equal(isOmniToolActive(expired), false);
});

test('all 13 missions spawn contextual difficulty side-quest pods with valid start-screen previews and Power-Up rewards', () => {
  const seenCategories = new Set<string>();
  const seenRewards = new Set<string>();

  for (const bp of PLAYABLE_MISSION_LIST) {
    const previews = getMissionChallengePreviews(bp.id);
    assert.equal(previews.length, 3, `${bp.id} should expose 3 contextual side-quest previews on its start screen`);

    const entities = bp.createEntities();
    const challengePods = entities.filter((e) => e.stageIndex === -3);
    assert.equal(challengePods.length, 3, `${bp.id} should spawn 3 contextual challenge pods`);

    for (const pod of challengePods) {
      assert.ok(pod.challengeCategory, `${pod.id} missing challengeCategory`);
      assert.ok(pod.powerUpReward, `${pod.id} missing powerUpReward`);
      seenCategories.add(pod.challengeCategory!);
      seenRewards.add(pod.powerUpReward!);
      assert.equal(
        isInsideZones(pod.position.x, pod.position.z, bp.zones),
        true,
        `${bp.id} challenge pod ${pod.id} out of bounds`
      );
    }

    // Completing a challenge pod grants its Power-Up reward and marks it completed
    const runtime = createMissionRuntime(bp.id, entities, bp.stages.length, bp.createInitialCellular(false));
    const pod = challengePods[0];
    const res = evaluateMolecularInteraction(runtime, pod.id, pod.requiredTool);
    assert.equal(res.feedback.ok, true, `${bp.id} challenge pod ${pod.id} failed: ${res.feedback.message.en}`);
    assert.equal(res.feedback.grantedPowerUp, pod.powerUpReward);
    assert.equal(res.nextState.entities.find((e) => e.id === pod.id)?.completed, true);
  }

  // Confirm all 4 requested side-quest types and all 3 power-up rewards appear across the campaign
  assert.equal(seenCategories.size, 4, 'Campaign must cover misfolded_protein, component_repair, sugar_atp, and protein_synthesis');
  assert.equal(seenRewards.size, 3, 'Campaign must award growth, omni_tool, and speed_boost power-ups');
});

test('dedicated 3D tutorial level is playable end-to-end, has valid atlas & bounds, and stays isolated from the 13-mission division counter', () => {
  assert.equal(PLAYABLE_MISSION_LIST.length, 13, 'Tutorial must not inflate the 13 core campaign missions');
  assert.equal(isPlayableMissionId(TUTORIAL_MISSION_ID), true);

  const tut = getMissionBlueprint(TUTORIAL_MISSION_ID);
  assert.ok(tut, 'Tutorial blueprint must be retrievable via getMissionBlueprint');
  assert.equal(tut!.stages.length, 4);

  const entities = tut!.createEntities();
  const atlasIds = new Set(MOLECULAR_ATLAS.map((a) => a.id));
  for (const e of entities) {
    assert.equal(isInsideZones(e.position.x, e.position.z, tut!.zones), true, `Tutorial entity ${e.id} out of bounds`);
    assert.ok(atlasIds.has(e.atlasId), `Tutorial entity ${e.id} unknown atlasId ${e.atlasId}`);
  }

  // Complete tutorial end-to-end
  let runtime = createMissionRuntime(tut!.id, entities, tut!.stages.length, tut!.createInitialCellular(false));
  for (const stage of tut!.stages) {
    const target = runtime.entities.find((e) => e.id === stage.targetEntityId)!;
    const res = evaluateMolecularInteraction(runtime, target.id, target.requiredTool);
    assert.equal(res.feedback.ok, true, `Tutorial stage ${stage.index + 1} failed: ${res.feedback.message.en}`);
    runtime = res.nextState;
  }
  assert.equal(runtime.completed, true);

  // Welcome, reward, and side-quest metadata resolve cleanly for tutorial
  assert.equal(getMissionWelcome(TUTORIAL_MISSION_ID).missionId, TUTORIAL_MISSION_ID);
  assert.equal(getMissionReward(TUTORIAL_MISSION_ID).missionId, TUTORIAL_MISSION_ID);
  assert.equal(getMissionSideQuestMeta(TUTORIAL_MISSION_ID).missionId, TUTORIAL_MISSION_ID);
  assert.ok(getMissionChallengePreviews(TUTORIAL_MISSION_ID).length >= 2);
});

test('hasCompletedAllMissions unlocks Watch Cell Division once all 13 missions are done and replayAnimation label is localized', () => {
  assert.equal(UI_STRINGS.replayAnimation.es, 'Volver a ver la animación');
  assert.equal(UI_STRINGS.replayAnimation.en, 'Replay Animation');
  assert.equal(UI_STRINGS.watchCellDivision.es, 'Ver división celular');

  const allMissionIds = PLAYABLE_MISSION_LIST.map((m) => m.id);
  assert.equal(hasCompletedAllMissions(DEFAULT_SAVE), false);

  const almostDone = {
    ...DEFAULT_SAVE,
    completedMissions: allMissionIds.slice(0, allMissionIds.length - 1),
  };
  assert.equal(hasCompletedAllMissions(almostDone), false);

  const allDoneMissionsOnly = {
    ...DEFAULT_SAVE,
    completedMissions: allMissionIds,
    collectedRelicIds: [],
  };
  assert.equal(hasCompletedAllMissions(allDoneMissionsOnly), true);
  assert.equal(hasCompletedAllMissionsAndArtifacts(allDoneMissionsOnly), false);
});

test('three-tier pedagogical contract: metaphor table exists, curated simple/process copy covers all 14 missions, and zero gene/complex names leak outside molecular mode', () => {
  // 1. Metaphor & equivalence table spans all key biological domains in both languages
  assert.ok(METAPHOR_EQUIVALENCE_TABLE.length >= 16, 'Equivalence table should cover all major biological systems');
  for (const row of METAPHOR_EQUIVALENCE_TABLE) {
    assert.ok(row.domain.es.length > 3 && row.domain.en.length > 3);
    assert.ok(row.simple.es.length > 5 && row.simple.en.length > 5);
    assert.ok(row.process.es.length > 5 && row.process.en.length > 5);
    assert.ok(row.molecular.es.length > 5 && row.molecular.en.length > 5);
    assert.notEqual(row.simple.es, row.molecular.es, `Simple ES must differ from molecular for ${row.id}`);
    assert.notEqual(row.process.es, row.molecular.es, `Process ES must differ from molecular for ${row.id}`);
  }

  // 2. Comprehensive forbidden gene / protein-complex / biochemical acronym pattern for Simple & Process modes
  const FORBIDDEN_GENE_OR_COMPLEX =
    /(?<!\p{L})(?:H3K9me3|H3K27ac|HP1|KDM|SWI\/SNF|FACT|ACLY|ASF1|CAF-1|TFIID|TBP|TFIIB|TFIIH|CTD|Ser5|TATA|m7G|CBC|snRNPs?|U1\/U2|U1|U2|U6|EJC|CPSF|PABP|TREX|NXF1|NXT1|Dbp5|aaRS|40S|43S|60S|80S|28S|AUG|UGA|eIF2α?|eIF5B|eEF2|eRF1|LAT1|TRPM7|BiP|Hsp70|Hsc70|Auxilin|Auxilina|Calnexin|Calnexina|mtHsp70|PDI|Ero1|IRE1|XBP1s?|PERK|ATF4|Hrd1|SERCA|NLS|Importin|Importina|Ran-GTP|MTS|TOM20|TIM23|TOM-TIM|KDEL|SRP|Sec61|Sar1|Sec23|Sec24|COPII|Arf1|COPI|Kinesin|Quinesina|SNAREs?|Synaptotagmin|Sinaptotagmina|GPCR|Gαs|Gβγ|cAMP|AMPc|PKA|PDE|NDPK|PP2A|RTK|Grb2|SOS|SH2|Ras|Raf|MEK|ERK|MAPK|CREB|Ser133|Elk-1|CBP\/p300|β-Arrestin|β-Arrestina|GRK|AP2|PI\(4,5\)P2|PIP₂|Dynamin|Dinamina|Clathrin|Clatrina|Rab5|Rab11|K48|19S|20S|26S|DUB|SOD|ATG9|PINK1|Parkin|LC3-II|V-ATPase|V-ATPasa|MPC|PDH|NADH|FADH2?|CoQ|QH₂|F₀F₁|ANT|PiC|Cardiolipin|Cardiolipina|Cytochrome|Citocromo|Dehydrogenase|Deshidrogenasa|Translocase|Translocasa|Translocon|Translocón|UDP-GlcNAc|Annexin|Anexina|Dysferlin|Disferlina|ALG-2|PMCA|Profilin|Profilina|ESCRT-III|ESCRT|VPS4|MRN|ATM|ATR|Chk2|p53|TP53|p21|CDK2|Rb|NHEJ|Ku70|Ku80|DNA-PKcs|Ligase IV|Ligasa IV|MDM2|APC\/C|HAT|ERAD|UPR|α-Ketoglutarate|α-Cetoglutarato|Ribonucleotide Reductase|Ribonucleótido Reductasa)(?!\p{L})|Pol\s*II/iu;

  // Catch duplicate-word regex-substitution collisions like "equipo X y equipo X" or "X / X"
  const DUPLICATE_PHRASE = /\b([a-záéíóúñ]{4,}(?:\s+[a-záéíóúñ]{3,}){1,3})\s+(?:y|and|\/)\s+\1\b/iu;

  const allMissions = [...PLAYABLE_MISSION_LIST, TUTORIAL_MISSION_BLUEPRINT];
  const entries: Array<[string, { en: string; es: string; simple?: { en: string; es: string }; process?: { en: string; es: string } }]> = [];

  for (const m of allMissions) {
    // Every mission must have curated simple & process subtitle, summary, and stages
    assert.ok(m.subtitle.simple && m.subtitle.process, `Mission ${m.id} subtitle missing curated simple/process`);
    assert.ok(
      m.completionSummary.simple && m.completionSummary.process,
      `Mission ${m.id} completionSummary missing curated simple/process`
    );

    entries.push([`mission.${m.id}.shortTitle`, m.shortTitle]);
    entries.push([`mission.${m.id}.subtitle`, m.subtitle]);
    entries.push([`mission.${m.id}.summary`, m.completionSummary]);

    for (const st of m.stages) {
      assert.ok(st.title.simple && st.title.process, `${m.id} stage ${st.index} title missing curated tiers`);
      assert.ok(st.objective.simple && st.objective.process, `${m.id} stage ${st.index} objective missing curated tiers`);
      assert.ok(st.biologyNote.simple && st.biologyNote.process, `${m.id} stage ${st.index} biologyNote missing curated tiers`);

      // Verify all 3 modes yield distinct strings for stage objectives in ES & EN
      assert.notEqual(t(st.objective, 'es', 'simple'), t(st.objective, 'es', 'process'), `${m.id} st${st.index} ES simple vs process`);
      assert.notEqual(t(st.objective, 'es', 'process'), t(st.objective, 'es', 'molecular'), `${m.id} st${st.index} ES process vs molecular`);

      entries.push([`mission.${m.id}.st${st.index}.title`, st.title]);
      entries.push([`mission.${m.id}.st${st.index}.objective`, st.objective]);
      entries.push([`mission.${m.id}.st${st.index}.compartment`, st.compartment]);
      entries.push([`mission.${m.id}.st${st.index}.hint`, st.hint]);
      entries.push([`mission.${m.id}.st${st.index}.bio`, st.biologyNote]);
    }

    for (const e of m.createEntities()) {
      if (e.stageIndex >= -2) {
        assert.ok(e.name.simple && e.name.process, `Entity ${m.id}/${e.id} missing curated simple/process name`);
        assert.ok(e.functionDesc.simple && e.functionDesc.process, `Entity ${m.id}/${e.id} missing curated simple/process desc`);
      }
      entries.push([`mission.${m.id}.ent.${e.id}.name`, e.name]);
      entries.push([`mission.${m.id}.ent.${e.id}.comp`, e.compartment]);
      entries.push([`mission.${m.id}.ent.${e.id}.desc`, e.functionDesc]);
      entries.push([`mission.${m.id}.ent.${e.id}.partners`, e.partners]);
      entries.push([`mission.${m.id}.ent.${e.id}.wrong`, e.wrongToolHint]);
      entries.push([`mission.${m.id}.ent.${e.id}.ok`, e.successMessage]);
      if (e.sideQuestTitle) entries.push([`mission.${m.id}.ent.${e.id}.sqt`, e.sideQuestTitle]);
      if (e.sideQuestWhy) entries.push([`mission.${m.id}.ent.${e.id}.sqw`, e.sideQuestWhy]);

      // Scanner targeting signal must never leak raw gene/complex tokens in simple or process
      for (const lang of ['es', 'en'] as const) {
        for (const mode of ['simple', 'process'] as const) {
          const sigText = formatTargetingSignal(e.targetingSignal, lang, mode);
          assert.equal(
            FORBIDDEN_GENE_OR_COMPLEX.test(sigText),
            false,
            `Targeting signal leak (${mode}/${lang}) for ${e.targetingSignal}: ${sigText}`
          );
        }
      }
    }

    const w = getMissionWelcome(m.id);
    assert.ok(w.proteinName.simple && w.proteinName.process, `Welcome ${m.id} missing curated tiers`);
    entries.push([`welcome.${m.id}.name`, w.proteinName]);
    entries.push([`welcome.${m.id}.role`, w.proteinRole]);
    entries.push([`welcome.${m.id}.greeting`, w.greeting]);
    entries.push([`welcome.${m.id}.problem`, w.problem]);
    entries.push([`welcome.${m.id}.why`, w.whyItMatters]);
    entries.push([`welcome.${m.id}.fail`, w.ifItFails]);

    const sq = getMissionSideQuestMeta(m.id);
    entries.push([`sidequest.${m.id}.title`, sq.title]);
    entries.push([`sidequest.${m.id}.demand`, sq.demandSummary]);
    entries.push([`sidequest.${m.id}.energy`, sq.energyNote]);
  }

  for (const cat of MISSION_CATALOG) {
    assert.ok(cat.concepts.simple && cat.concepts.process, `Catalog ${cat.id} missing curated tiers`);
    entries.push([`catalog.${cat.id}.concepts`, cat.concepts]);
    entries.push([`catalog.${cat.id}.summary`, cat.summary]);
  }

  for (const org of ORGANELLES) {
    entries.push([`organelle.${org.id}.name`, org.name]);
    entries.push([`organelle.${org.id}.subtitle`, org.subtitle]);
    entries.push([`organelle.${org.id}.desc`, org.description]);
  }

  for (const r of MISSION_REWARDS) {
    entries.push([`reward.${r.missionId}.relic.name`, r.relic.name]);
    entries.push([`reward.${r.missionId}.relic.desc`, r.relic.description]);
    entries.push([`reward.${r.missionId}.relic.power`, r.relic.biologicalPower]);
    entries.push([`reward.${r.missionId}.concept.title`, r.concept.title]);
    entries.push([`reward.${r.missionId}.concept.principle`, r.concept.corePrinciple]);
    entries.push([`reward.${r.missionId}.concept.mechanism`, r.concept.keyMechanism]);
    entries.push([`reward.${r.missionId}.concept.realworld`, r.concept.realWorldConnection]);
  }

  const leaks: string[] = [];
  for (const [key, loc] of entries) {
    for (const lang of ['es', 'en'] as const) {
      for (const mode of ['simple', 'process'] as const) {
        const rendered = t(loc, lang, mode);
        const match = rendered.match(FORBIDDEN_GENE_OR_COMPLEX);
        if (match) {
          leaks.push(`[${mode}/${lang}] ${key} matched "${match[0]}": ${rendered}`);
        }
        const dup = rendered.match(DUPLICATE_PHRASE);
        if (dup) {
          leaks.push(`[${mode}/${lang}] ${key} duplicate phrase "${dup[0]}": ${rendered}`);
        }
      }
    }
  }
  assert.deepEqual(
    leaks,
    [],
    `Gene or molecular-complex names leaked outside molecular mode (${leaks.length} found):\n${leaks.slice(0, 40).join('\n')}`
  );

  // 3. Molecular mode MUST retain genuine molecular specificity across key missions
  const silentMol = t(PLAYABLE_MISSIONS['the-silent-gene'].subtitle, 'es', 'molecular');
  const divideMol = t(PLAYABLE_MISSIONS['should-we-divide'].subtitle, 'es', 'molecular');
  const energyMol = t(PLAYABLE_MISSIONS['energy-crisis'].subtitle, 'es', 'molecular');
  assert.match(silentMol, /H3K9me3|HAT|TFIIH/);
  assert.match(divideMol, /ATM|p53|p21|NHEJ/);
  assert.match(energyMol, /F₀F₁|ANT/);
});

test('10x expanded playable terrain scales Lobby dome, spawn, organelles, and mission inter-stage walking distances', () => {
  assert.ok(TERRAIN_LINEAR_SCALE >= 3.1, `Expected linear scale >= 3.1 for ~10x area, got ${TERRAIN_LINEAR_SCALE}`);
  assert.ok(LOBBY_CELL_RADIUS >= 220, `Expected expanded lobby radius >= 220, got ${LOBBY_CELL_RADIUS}`);
  assert.ok(LOBBY_SPAWN_POS.z >= 70, `Expected expanded lobby spawn Z >= 70, got ${LOBBY_SPAWN_POS.z}`);

  // Neighboring organelles in the Lobby require genuine traversal distance
  const nucleus = ORGANELLES.find((o) => o.id === 'nucleus')!;
  const mito = ORGANELLES.find((o) => o.id === 'mitochondria')!;
  const nucToMito = Math.hypot(nucleus.position.x - mito.position.x, nucleus.position.z - mito.position.z);
  assert.ok(nucToMito >= 100, `Expected nucleus->mitochondria distance >= 100m, got ${nucToMito.toFixed(1)}m`);

  // Every playable mission & tutorial scales stage spacing ~3x linearly
  for (const bp of [...PLAYABLE_MISSION_LIST, TUTORIAL_MISSION_BLUEPRINT]) {
    const ents = bp.createEntities();
    const s0 = ents.find((e) => e.id === bp.stages[0].targetEntityId)!;
    const s1 = ents.find((e) => e.id === bp.stages[1].targetEntityId)!;
    const d = Math.hypot(s1.position.x - s0.position.x, s1.position.z - s0.position.z);
    assert.ok(d >= 45, `${bp.id} stage 1->2 distance should be >= 45m after 10x expansion, got ${d.toFixed(1)}m`);
  }
});

test('guide thread (hilo conductor) shifts gray -> green at 15s idle and green -> red at 25s idle or when lost', () => {
  assert.equal(GUIDE_IDLE_GREEN_THRESHOLD_SEC, 15);
  assert.equal(GUIDE_IDLE_RED_THRESHOLD_SEC, 25);
  assert.equal(GUIDE_DELAY_THRESHOLD_SEC, 25);

  // 0-14.99s without moving stays neutral gray
  const normal = evaluateGuideThreadAlert({
    idleSec: 12,
    timeSinceProgressSec: 12,
    movingAwaySec: 0,
    distanceToTarget: 55,
    offPathDistance: 5,
    withinArrivalRadius: false,
  });
  assert.equal(normal.stage, 'gray');
  assert.equal(normal.isGreenHint, false);
  assert.equal(normal.isRedAlert, false);
  assert.equal(normal.reason, 'normal');

  // 15s..24.99s without moving transitions gray -> green
  const greenAt15 = evaluateGuideThreadAlert({
    idleSec: 15,
    timeSinceProgressSec: 15,
    movingAwaySec: 0,
    distanceToTarget: 65,
    offPathDistance: 4,
    withinArrivalRadius: false,
  });
  assert.equal(greenAt15.stage, 'green');
  assert.equal(greenAt15.isGreenHint, true);
  assert.equal(greenAt15.isRedAlert, false);
  assert.equal(greenAt15.reason, 'idle_green');
  assert.ok(greenAt15.urgency >= 0.3 && greenAt15.urgency <= 0.7);

  const stillGreenAt24 = evaluateGuideThreadAlert({
    idleSec: 24.5,
    timeSinceProgressSec: 24.5,
    movingAwaySec: 0,
    distanceToTarget: 65,
    offPathDistance: 4,
    withinArrivalRadius: false,
  });
  assert.equal(stillGreenAt24.stage, 'green');
  assert.equal(stillGreenAt24.isGreenHint, true);
  assert.equal(stillGreenAt24.isRedAlert, false);

  // 25s+ without moving transitions green -> red
  const redAt25 = evaluateGuideThreadAlert({
    idleSec: 25,
    timeSinceProgressSec: 25,
    movingAwaySec: 0,
    distanceToTarget: 65,
    offPathDistance: 4,
    withinArrivalRadius: false,
  });
  assert.equal(redAt25.stage, 'red');
  assert.equal(redAt25.isGreenHint, false);
  assert.equal(redAt25.isRedAlert, true);
  assert.equal(redAt25.reason, 'delayed');
  assert.ok(redAt25.urgency >= 0.6);

  // Actively walking away or far off-path still triggers red alert
  const walkingAway = evaluateGuideThreadAlert({
    idleSec: 0,
    timeSinceProgressSec: 6,
    movingAwaySec: GUIDE_MOVING_AWAY_THRESHOLD_SEC + 1,
    distanceToTarget: 90,
    offPathDistance: 8,
    withinArrivalRadius: false,
  });
  assert.equal(walkingAway.stage, 'red');
  assert.equal(walkingAway.isRedAlert, true);
  assert.equal(walkingAway.reason, 'lost');

  const offPath = evaluateGuideThreadAlert({
    idleSec: 0,
    timeSinceProgressSec: 2,
    movingAwaySec: 0,
    distanceToTarget: 70,
    offPathDistance: GUIDE_OFF_PATH_THRESHOLD_M + 5,
    withinArrivalRadius: false,
  });
  assert.equal(offPath.stage, 'red');
  assert.equal(offPath.isRedAlert, true);
  assert.equal(offPath.reason, 'lost');

  // Already arrived at target stays neutral gray
  const arrived = evaluateGuideThreadAlert({
    idleSec: 40,
    timeSinceProgressSec: 40,
    movingAwaySec: 10,
    distanceToTarget: 6,
    offPathDistance: 40,
    withinArrivalRadius: true,
  });
  assert.equal(arrived.stage, 'gray');
  assert.equal(arrived.isGreenHint, false);
  assert.equal(arrived.isRedAlert, false);

  // Calibrated gray/green/red hex colors exist and are distinct for all 3 visual aesthetics
  for (const aesthetic of VISUAL_AESTHETIC_ORDER) {
    const gray = computeGuideThreadHex('gray', aesthetic);
    const green = computeGuideThreadHex('green', aesthetic);
    const red = computeGuideThreadHex('red', aesthetic);
    assert.notEqual(gray.mainHex, green.mainHex);
    assert.notEqual(green.mainHex, red.mainHex);
    assert.notEqual(gray.mainHex, red.mainHex);
  }

  // Spine distance computation
  const spineDist = computeDistanceToSpine(10, 20, [
    { x: 0, y: 0, z: 0 },
    { x: 0, y: 0, z: 40 },
  ]);
  assert.ok(Math.abs(spineDist - 10) < 0.001);
});

test('plasma membrane components exhibit slow organic lateral fluid-mosaic drift over time', () => {
  const base = {
    baseTheta: 1.1,
    baseElevDeg: 28,
    thetaSpeed: 0.018,
    thetaOscAmp: 0.14,
    thetaOscFreq: 0.12,
    elevOscAmpDeg: 3.5,
    elevOscFreq: 0.09,
    phaseOffset: 0.5,
  };
  const a0 = computeMembraneDriftAngles(base, 0);
  const a1 = computeMembraneDriftAngles(base, 12);
  const a2 = computeMembraneDriftAngles(base, 40);
  assert.notEqual(a0.theta, a1.theta);
  assert.notEqual(a1.theta, a2.theta);
  // Slow drift stays bounded within smooth physiological limits
  assert.ok(Math.abs(a1.elevDeg - base.baseElevDeg) <= base.elevOscAmpDeg + 0.001);
  assert.ok(Number.isFinite(a2.theta) && Number.isFinite(a2.elevDeg));
});

test('Energy-Aware Mitochondrial Oxidation mini-game enforces redox sequence and charges to 100% over 2 cycles', () => {
  let state = createOxidationMinigameState(2);
  assert.equal(state.energyChargePct, 0);
  assert.equal(state.isComplete, false);

  // Wrong step is rejected gently with coaching feedback
  const wrong = advanceOxidationMinigame(state, 'spin_turbine');
  assert.equal(wrong.lastActionWasCorrect, false);
  assert.equal(wrong.mistakes, 1);
  assert.equal(wrong.stepIndex, 0);

  // Run 2 full oxidation cycles: 1 -> 2 -> 3 -> 4 twice
  const order = OXIDATION_STEPS.map((s) => s.id);
  for (let cycle = 0; cycle < 2; cycle++) {
    for (const id of order) {
      state = advanceOxidationMinigame(state, id);
      assert.equal(state.lastActionWasCorrect, true);
    }
  }
  assert.equal(state.isComplete, true);
  assert.equal(state.energyChargePct, 100);
  assert.equal(state.cyclesCompleted, 2);
});

test('Problems Mode unlocks after completing Cell Division and all 3 crises (Viral, Radiation, Apoptosis) play to victory', () => {
  assert.equal(isProblemsModeUnlocked(DEFAULT_SAVE), false);
  assert.equal(isProblemsModeUnlocked({ ...DEFAULT_SAVE, hasCompletedDivision: true }), true);
  assert.equal(PROBLEM_SCENARIO_LIST.length, 3);

  // 1) Viral Invasion: shoot 10 virions before colonization hits 100%
  let viral = createProblemsState('viral_invasion');
  assert.equal(viral.status, 'active');
  let guard = 0;
  while (viral.status === 'active' && guard < 40) {
    guard++;
    const target = viral.actors.find((a) => a.kind === 'virion');
    if (target) {
      viral = interactWithProblemActor(viral, target.id).nextState;
    } else {
      viral = stepProblemsSimulation(viral, 0.1);
      // Fast-forward spawn timer to spawn next wave
      for (let k = 0; k < 35 && viral.actors.length === 0; k++) {
        viral = stepProblemsSimulation(viral, 0.1);
      }
    }
  }
  assert.equal(viral.status, 'victory');

  // 2) Radiation DNA Attack: shield pulse + repair 8 DNA breaks
  let rad = createProblemsState('radiation_attack');
  rad = triggerProblemShield(rad);
  assert.ok(rad.shieldActiveSec > 3.5);
  guard = 0;
  while (rad.status === 'active' && guard < 40) {
    guard++;
    const brk = rad.actors.find((a) => a.kind === 'dna_break');
    if (brk) {
      rad = interactWithProblemActor(rad, brk.id).nextState;
    } else {
      rad = stepProblemsSimulation(rad, 0.1);
    }
  }
  assert.equal(rad.status, 'victory');

  // 3) Programmed Apoptosis: 7 mito pores -> massive cytochrome c flood + active escort & demolition caspases -> 5 nuclear dismantling targets
  let apop = createProblemsState('apoptosis_protocol');
  assert.equal(apop.subPhase, 0);
  assert.equal(apop.targetScore, 12);
  const initialPores = apop.actors.filter((a) => a.kind === 'mito_pore');
  assert.equal(initialPores.length, 7, 'Apoptosis must start with 7 outer-membrane mitochondrial pores');
  for (const p of initialPores) {
    const distToMito = Math.hypot(
      p.position.x - PROBLEM_MITO_POS.x,
      p.position.z - PROBLEM_MITO_POS.z
    );
    assert.ok(distToMito <= 22, `Mito pore ${p.id} should surround the Mitochondria (dist=${distToMito})`);
  }
  for (let i = 0; i < 7; i++) {
    const pore = apop.actors.find((a) => a.kind === 'mito_pore')!;
    apop = interactWithProblemActor(apop, pore.id).nextState;
  }
  assert.equal(apop.subPhase, 1, 'Opening all 7 mitochondrial pores must automatically activate caspases & Phase 2');
  const cytoOrbs = apop.actors.filter((a) => a.kind === 'cytochrome_orb');
  assert.ok(
    cytoOrbs.length >= 40,
    `Expected massive cytochrome c flood (>= 40 orbs), got ${cytoOrbs.length}`
  );
  const escortCaspases = apop.actors.filter((a) => a.kind === 'caspase_escort');
  const workerCaspases = apop.actors.filter((a) => a.kind === 'caspase_worker');
  const nuclearTargets = apop.actors.filter((a) => a.kind === 'disassembly_node');
  assert.equal(escortCaspases.length, 3, 'Expected 3 nuclear escort caspases marching from Mitochondria to Nucleus');
  assert.equal(workerCaspases.length, 4, 'Expected 4 cytosolic demolition caspases dismantling cellular organelles');
  assert.equal(nuclearTargets.length, 5, 'Expected 5 nuclear dismantling targets surrounding & crowning the Nucleus');
  for (const nt of nuclearTargets) {
    const distToNucleus = Math.hypot(
      nt.position.x - PROBLEM_NUCLEUS_POS.x,
      nt.position.z - PROBLEM_NUCLEUS_POS.z
    );
    assert.ok(
      distToNucleus <= 20,
      `Nuclear dismantling target ${nt.id} should be anchored at the Nucleus (dist=${distToNucleus})`
    );
  }

  // Stepping the simulation must march escort caspases closer to the Nucleus and shed apoptotic debris as worker caspases dismantle the cell!
  const escort0StartDist = Math.hypot(
    escortCaspases[0].position.x - PROBLEM_NUCLEUS_POS.x,
    escortCaspases[0].position.z - PROBLEM_NUCLEUS_POS.z
  );
  for (let s = 0; s < 20; s++) {
    apop = stepProblemsSimulation(apop, 0.1);
  }
  const escort0After = apop.actors.find((a) => a.id === escortCaspases[0].id)!;
  const escort0EndDist = Math.hypot(
    escort0After.position.x - PROBLEM_NUCLEUS_POS.x,
    escort0After.position.z - PROBLEM_NUCLEUS_POS.z
  );
  assert.ok(
    escort0EndDist < escort0StartDist - 15,
    `Escort caspases must visibly march toward the Nucleus (${escort0StartDist.toFixed(1)} -> ${escort0EndDist.toFixed(1)})`
  );
  assert.ok(
    apop.actors.some((a) => a.kind === 'cell_debris'),
    'Cytosolic demolition caspases must shed visible apoptotic debris while dismantling the cell'
  );

  // Dismantle all 5 nuclear targets alongside the escort caspases to complete clean apoptosis!
  for (let i = 0; i < 5; i++) {
    const dis = apop.actors.find((a) => a.kind === 'disassembly_node')!;
    apop = interactWithProblemActor(apop, dis.id).nextState;
  }
  assert.equal(apop.status, 'victory');
  assert.equal(apop.score, 12);
});

test('Cell Division animation is slower and drives enriched cellular components, while power-ups have shorter crisp durations', () => {
  assert.ok(CELL_DIVISION_DURATION_SEC >= 30, `Expected slower Cell Division >= 30s, got ${CELL_DIVISION_DURATION_SEC}`);
  assert.ok(CELL_DIVISION_REDUCED_SEC >= 10);

  const pro = computeCellDivisionFrame(0.12);
  const meta = computeCellDivisionFrame(0.36);
  const ana = computeCellDivisionFrame(0.58);
  const cyto = computeCellDivisionFrame(0.80);

  assert.ok(pro.nuclearEnvelopeFragmentation > 0.1, 'Nuclear envelope should fragment in prophase');
  assert.ok(meta.kinetochoreGlow > 0.7, 'Kinetochores should illuminate brightly at metaphase');
  assert.ok(meta.asterRaySpread > 0.5, 'Astral microtubules should radiate from centrosomes');
  assert.ok(ana.organellePartitionProgress > 0.15, 'Organelles should begin partitioning toward both poles in anaphase');
  assert.ok(cyto.organellePartitionProgress > 0.65, 'Organelles should finish partitioning during cytokinesis');
  assert.ok(cyto.midbodyIntensity > 0.5, 'Midbody bridge should glow during cytokinesis');

  // Power-ups have shorter durations (<= 10s base) so counters clear briskly
  for (const kind of POWERUP_ORDER) {
    assert.ok(
      POWERUP_SPECS[kind].durationSec <= 10,
      `Power-up ${kind} duration (${POWERUP_SPECS[kind].durationSec}s) should be <= 10s`
    );
  }

  // New Oxidation & Problems Mode copy stays clean in simple/process modes (no raw gene/complex leaks)
  const FORBIDDEN_NEW = /(?<!\p{L})(?:NADH|FADH₂|FADH2|F₀F₁|Cytochrome|Citocromo|Apoptosome|Apoptosoma)(?!\p{L})/iu;
  const newTexts = [
    OXIDATION_MODAL_COPY.eyebrow,
    OXIDATION_MODAL_COPY.title,
    OXIDATION_MODAL_COPY.intro,
    ...OXIDATION_STEPS.flatMap((s) => [s.buttonLabel, s.shortTitle, s.explanation, s.reactionTag]),
    ...Object.values(PROBLEM_SCENARIOS).flatMap((sc) => [
      sc.title,
      sc.briefing,
      sc.objectiveHint,
      sc.victoryMessage,
      sc.defeatMessage,
    ]),
  ];
  for (const loc of newTexts) {
    for (const lang of ['es', 'en'] as const) {
      for (const mode of ['simple', 'process'] as const) {
        const rendered = t(loc, lang, mode);
        assert.equal(
          FORBIDDEN_NEW.test(rendered),
          false,
          `Unexpected molecular jargon in ${mode}/${lang}: ${rendered}`
        );
      }
    }
  }
});
test('Lobby collision keeps player grounded at eye level (never ceiling-snapping) and swim pitch deadzone enables smooth level gliding', () => {
  // Spawn starts at comfortable eye level above floor
  const floorAtSpawn = getLobbyFloorHeight(LOBBY_SPAWN_POS.x, LOBBY_SPAWN_POS.z);
  assert.ok(
    LOBBY_SPAWN_POS.y >= floorAtSpawn + 1.5 && LOBBY_SPAWN_POS.y <= floorAtSpawn + 8.0,
    `Lobby spawn Y (${LOBBY_SPAWN_POS.y}) should be near eye level above floor (${floorAtSpawn})`
  );

  // Moving forward from spawn with explicit minClearance=1.8 and maxY=48.0 must NEVER teleport to 58m ceiling!
  const colliders = ORGANELLES.map((o) => ({ id: o.id, position: o.position, radius: o.radius * 0.85 }));
  const stepped = resolveLobbyCollision(
    { x: LOBBY_SPAWN_POS.x, y: LOBBY_SPAWN_POS.y, z: LOBBY_SPAWN_POS.z - 2.0 },
    1.1,
    LOBBY_CELL_RADIUS,
    colliders,
    1.8,
    48.0
  );
  assert.ok(
    stepped.y < 12.0 && stepped.y >= getLobbyFloorHeight(stepped.x, stepped.z) + 1.79,
    `Expected grounded Lobby Y near 4–6m, got ${stepped.y}`
  );

  // Swimming forward within the horizontal pitch deadzone (0.36 rad) glides completely level at full speed
  const levelVel = computeSwimVelocityTarget(0, -0.22, 1, 0, 0, 18.0, 10.0, 0.36);
  assert.equal(levelVel.y, 0, 'Small downward/upward gaze inside pitch deadzone must glide cleanly level');
  assert.ok(Math.abs(levelVel.z + 18.0) < 0.01, `Expected full forward speed -18, got ${levelVel.z}`);

  // Pitching steeply beyond the deadzone smoothly climbs/dives in 3D
  const climbVel = computeSwimVelocityTarget(0, 0.85, 1, 0, 0, 18.0, 10.0, 0.36);
  assert.ok(climbVel.y > 4.0, `Steep upward pitch should swim upward smoothly, got vy=${climbVel.y}`);
});

test('3D Mitochondrial Oxidation Run plays end-to-end with core molecular tools, stays isolated from 13-mission division count, and keeps simple/process modes jargon-free', () => {
  assert.equal(PLAYABLE_MISSION_LIST.length, 13, '3D Oxidation Run must not inflate the 13 core campaign missions');
  assert.equal(isPlayableMissionId(OXIDATION_RUN_MISSION_ID), true);

  const bp = getMissionBlueprint(OXIDATION_RUN_MISSION_ID);
  assert.equal(bp.id, OXIDATION_RUN_MISSION_ID);
  assert.equal(bp.biome, 'mitochondria_cristae');
  assert.equal(bp.stages.length, 4);

  const entities = bp.createEntities();
  const atlasIds = new Set(MOLECULAR_ATLAS.map((a) => a.id));
  for (const e of entities) {
    assert.equal(
      isInsideZones(e.position.x, e.position.z, bp.zones),
      true,
      `Oxidation Run entity ${e.id} out of walkable bounds`
    );
    assert.ok(atlasIds.has(e.atlasId), `Oxidation Run entity ${e.id} unknown atlasId ${e.atlasId}`);
  }

  // Play all 4 stations sequentially using standard molecular tools [5 -> 3 -> 2 -> 4]
  let runtime = createMissionRuntime(
    bp.id,
    entities,
    bp.stages.length,
    bp.createInitialCellular(false)
  );
  let sawCompleted = false;
  for (const stage of bp.stages) {
    const target = runtime.entities.find((e) => e.id === stage.targetEntityId);
    assert.ok(target, `Missing target ${stage.targetEntityId}`);
    const res = evaluateMolecularInteraction(runtime, target.id, target.requiredTool);
    assert.equal(res.feedback.ok, true, `Oxidation stage ${stage.index + 1} failed: ${res.feedback.message.en}`);
    runtime = res.nextState;
    if (stage.index === bp.stages.length - 1) {
      sawCompleted = Boolean(res.feedback.missionCompleted);
    }
  }
  assert.equal(sawCompleted, true);
  assert.equal(runtime.completed, true);
  assert.ok(runtime.cellular.atp >= 95, `Completing oxidation run should refill ATP near 100%, got ${runtime.cellular.atp}`);

  // Verify welcome, reward, side-quest metadata, and contextual power-up pods
  assert.equal(getMissionWelcome(OXIDATION_RUN_MISSION_ID).missionId, OXIDATION_RUN_MISSION_ID);
  assert.equal(getMissionReward(OXIDATION_RUN_MISSION_ID).missionId, OXIDATION_RUN_MISSION_ID);
  assert.equal(getMissionSideQuestMeta(OXIDATION_RUN_MISSION_ID).missionId, OXIDATION_RUN_MISSION_ID);
  assert.ok(getMissionChallengePreviews(OXIDATION_RUN_MISSION_ID).length >= 2);

  // Confirm zero raw gene/complex leaks in Simple & Process modes
  const FORBIDDEN_OX = /(?<!\p{L})(?:MPC1|MPC2|PDH|NADH|FADH₂|FADH2|F₀F₁|Cytochrome|Citocromo)(?!\p{L})/iu;
  for (const st of bp.stages) {
    for (const lang of ['en', 'es'] as const) {
      for (const mode of ['simple', 'process'] as const) {
        const combined = `${t(st.title, lang, mode)} ${t(st.objective, lang, mode)} ${t(st.biologyNote, lang, mode)}`;
        assert.equal(
          FORBIDDEN_OX.test(combined),
          false,
          `Unexpected molecular jargon in Oxidation Run (${mode}/${lang}): ${combined}`
        );
      }
    }
  }
});

test('cytosolic particle layers scale cleanly by graphics preset, stay inside the plasma dome, wrap around player, and drift membrane UVs', () => {
  const low = getCytosolParticleBudgets('low', false);
  const ultra = getCytosolParticleBudgets('ultra', false);
  const sw = getCytosolParticleBudgets('ultra', true);
  assert.ok(low.primaryCount < ultra.primaryCount && ultra.primaryCount === AMBIENT_PRIMARY_MAX);
  assert.ok(low.macroCount < ultra.macroCount && ultra.macroCount === AMBIENT_MACRO_MAX);
  assert.ok(low.microCount < ultra.microCount && ultra.microCount === AMBIENT_MICRO_MAX);
  assert.ok(
    sw.primaryCount + sw.macroCount + sw.microCount >= 1200,
    'Software WebGL budget should remain abundantly populated across all 3 particle layers'
  );

  // Spherical containment inside the 10x plasma membrane radius
  const cellR = 215;
  const seeds = generateAmbientParticleSeeds(AMBIENT_PRIMARY_MAX, cellR, 9187, 0.58, 1.85);
  assert.equal(seeds.length, AMBIENT_PRIMARY_MAX);
  let eyeLevelCount = 0;
  for (const s of seeds) {
    const radial = Math.hypot(s.x, s.z);
    assert.ok(radial <= cellR - 13.5, `Particle radial ${radial} exceeded safe membrane margin`);
    assert.ok(s.y >= 1.2 && s.y <= 90, `Particle y=${s.y} out of vertical dome range`);
    if (s.y <= 28) eyeLevelCount++;
  }
  assert.ok(eyeLevelCount >= AMBIENT_PRIMARY_MAX * 0.55, 'Majority of particles should populate active eye-level cytosol');

  // Player-following micro-motes wrap cleanly around any lobby or mission coordinate
  const motes = generateMicroMoteSeeds(200, cellR, 27419);
  const playerFar = { x: 145, y: 8, z: -92 };
  const out = { x: 0, y: 0, z: 0 };
  let localFound = 0;
  for (const m of motes) {
    computeMicroMotePosition(m, playerFar, 12.5, 1, false, out);
    assert.ok(Number.isFinite(out.x) && Number.isFinite(out.y) && Number.isFinite(out.z));
    if (m.followsPlayer) {
      localFound++;
      assert.ok(Math.abs(out.x - playerFar.x) <= LOCAL_MOTE_SPAN_XZ * 0.5 + 0.001);
      assert.ok(Math.abs(out.z - playerFar.z) <= LOCAL_MOTE_SPAN_XZ * 0.5 + 0.001);
      assert.ok(out.y >= 0.8);
    }
  }
  assert.equal(localFound, 100);
  assert.ok(Math.abs(wrapAroundCenter(250, 10, 100) - 50) < 1e-6);

  // Fluid-mosaic UV drift advances smoothly when motionScale > 0 and freezes at 0
  const uv0 = computeMembraneUvDrift(10, 0);
  const uv1 = computeMembraneUvDrift(10, 1);
  assert.equal(uv0.u, 0);
  assert.ok(uv1.u > 0 && uv1.u < 1);
});

test('all mission station 3D molecular models build rich anatomical geometry and animate at calm museum pace', () => {
  assert.ok(MOLECULE_IDLE_ROTATION_SPEED <= 0.14, 'Station idle rotation should be calm and slow');
  assert.ok(MOLECULE_TRANSITION_DAMP <= 1.6, 'Station state transition should glide gently');
  assert.ok(MOLECULE_BOB_FREQ <= 0.95, 'Station vertical float frequency should be calm');

  const dummyTex = new THREE.Texture();
  const stubTextures = {
    contactShadowTexture: dummyTex,
    membraneAlbedoTexture: dummyTex,
    membraneRoughnessTexture: dummyTex,
    membraneBumpTexture: dummyTex,
    organelleTexture: dummyTex,
    floorTexture: dummyTex,
    particleTexture: dummyTex,
    dispose: () => {},
  } as unknown as BioTextureLibrary;

  const seenKinds = new Set<string>();
  const allEntities = [
    ...PLAYABLE_MISSION_LIST.flatMap((bp) => bp.createEntities()),
    ...TUTORIAL_MISSION_BLUEPRINT.createEntities(),
  ];

  for (const entity of allEntities) {
    if (seenKinds.has(entity.visualKind)) continue;
    seenKinds.add(entity.visualKind);

    const handle = buildMoleculeModel(entity, stubTextures);
    let meshCount = 0;
    handle.coreGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) meshCount++;
    });
    assert.ok(
      meshCount >= 10,
      `Expected illustrative anatomical detail (>= 10 sub-meshes) for ${entity.visualKind}, got ${meshCount}`
    );

    // Animate across both idle (0) and completed (1) states without NaN
    handle.targetProgress = 0;
    animateMoleculeComplex(handle, 0.016, 4.2, 1, seenKinds.size);
    handle.targetProgress = 1;
    animateMoleculeComplex(handle, 0.25, 9.5, 1, seenKinds.size);
    assert.ok(Number.isFinite(handle.coreGroup.rotation.y));
    assert.ok(Number.isFinite(handle.coreGroup.position.y));
  }

  assert.ok(seenKinds.size >= 24, `Expected >= 24 distinct station visualKinds tested, got ${seenKinds.size}`);
});

test('all 6 molecular tools trigger distinct non-shooting 3D physical action animations and arm gestures', () => {
  const tools: MolecularToolId[] = [
    'scanner',
    'binder',
    'catalyst',
    'chaperone',
    'transporter',
    'degrader',
  ];
  const visualKinds = new Set<string>();
  const armGestures = new Set<string>();
  const rig = new ToolActionVfxRig();

  for (const tool of tools) {
    const desc = TOOL_ACTION_DESCRIPTORS[tool];
    assert.ok(desc, `Missing descriptor for tool ${tool}`);
    visualKinds.add(desc.visualKind);
    armGestures.add(desc.armGesture);
    assert.ok(desc.durationSec >= 0.9, `Tool ${tool} animation should be clearly readable`);

    rig.trigger(tool, true, { x: 0, y: 2, z: 6 }, { x: 0, y: 2.5, z: -2 });
    assert.equal(rig.state.active, true);
    assert.equal(rig.state.kind, desc.visualKind);
    assert.equal(rig.root.visible, true);

    // Step across the full duration and verify clean completion with finite transforms
    for (let step = 0; step < 12; step++) {
      rig.update(0.12, { x: 0, y: 2, z: 6 });
    }
    assert.equal(rig.state.active, false, `Tool ${tool} VFX should cleanly finish & deactivate`);
    assert.equal(rig.root.visible, false);
  }

  assert.equal(visualKinds.size, 6, 'Every tool must have its own distinct 3D visual animation kind');
  assert.equal(armGestures.size, 6, 'Every tool must have its own distinct manipulator arm gesture');

  // Error ripple works cleanly too
  rig.trigger('catalyst', false, { x: 0, y: 2, z: 6 }, { x: 0, y: 2, z: 0 });
  assert.equal(rig.state.kind, 'error_ripple');
  for (let s = 0; s < 10; s++) rig.update(0.1);
  assert.equal(rig.state.active, false);
  rig.dispose();
});

test('Problems Mode enforces a 60-second timer with timeout defeat and fires external piercing radiation rays', () => {
  assert.equal(PROBLEM_DEFAULT_TIME_LIMIT_SEC, 60);

  // Radiation attack starts immediately with >= 3 external ionizing rays originating outside the plasma membrane
  let rad = createProblemsState('radiation_attack');
  assert.equal(rad.timeLimitSec, 60);
  assert.equal(rad.timeRemainingSec, 60);
  const initialRays = rad.actors.filter((a) => a.kind === 'radiation_beam');
  assert.ok(initialRays.length >= 3, `Expected >= 3 initial radiation rays, got ${initialRays.length}`);
  for (const ray of initialRays) {
    const radialDist = Math.hypot(
      ray.position.x - PROBLEM_NUCLEUS_POS.x,
      ray.position.z - PROBLEM_NUCLEUS_POS.z
    );
    assert.ok(radialDist >= 200, `Radiation ray must originate outside plasma membrane, got r=${radialDist}`);
    assert.ok((ray.maxLifeSec ?? 0) > 0, 'Radiation ray should track maxLifeSec for strike animation');
  }

  // Verify timer counts down accurately and triggers timeout defeat when time expires (e.g. short 5s limit)
  let timedViral = createProblemsState('viral_invasion', 5);
  assert.equal(timedViral.timeRemainingSec, 5);
  for (let i = 0; i < 60 && timedViral.status === 'active'; i++) {
    timedViral = stepProblemsSimulation(timedViral, 0.1);
  }
  assert.equal(timedViral.status, 'defeat');
  assert.equal(timedViral.defeatReason, 'timeout');
  assert.equal(timedViral.timeRemainingSec, 0);

  // Periodic radiation volley continues spawning external rays
  let sawFreshVolley = false;
  for (let i = 0; i < 35 && rad.status === 'active'; i++) {
    rad = stepProblemsSimulation(rad, 0.1);
    if (rad.actors.filter((a) => a.kind === 'radiation_beam').length >= 3 && i >= 22) {
      sawFreshVolley = true;
    }
  }
  assert.equal(sawFreshVolley, true, 'Radiation crisis should fire recurring multi-ray ionizing volleys');
});

test('Problems Mode plays 3-beat victory and failure ending cinematics for all 3 crises with clean terminology', () => {
  const rig = new ProblemCinematicRig();
  const FORBIDDEN_SIMPLE = /(?<!\p{L})(?:Cytochrome|Citocromo|Apoptosome|Apoptosoma|Caspase|Caspasa|Oncogenic|Oncogénic)/iu;

  for (const sc of PROBLEM_SCENARIO_LIST) {
    for (const outcome of ['victory', 'defeat'] as const) {
      const beats = PROBLEM_CINEMATIC_BEATS[sc.id][outcome];
      assert.equal(beats.length, 3, `${sc.id}/${outcome} must have 3 cinematic narrative beats`);

      rig.start(sc.id, outcome);
      assert.equal(rig.root.visible, true);

      const fStart = computeProblemCinematicFrame(sc.id, outcome, 0, false);
      const fMid = computeProblemCinematicFrame(sc.id, outcome, PROBLEM_CINEMATIC_DURATION_SEC * 0.5, false);
      const fEnd = computeProblemCinematicFrame(sc.id, outcome, PROBLEM_CINEMATIC_DURATION_SEC, false);
      const fReducedEnd = computeProblemCinematicFrame(sc.id, outcome, PROBLEM_CINEMATIC_REDUCED_SEC, true);

      assert.equal(fStart.beatIndex, 0);
      assert.equal(fStart.showResultCard, false);
      assert.equal(fMid.beatIndex, 1);
      assert.equal(fMid.showResultCard, false);
      assert.equal(fEnd.beatIndex, 2);
      assert.equal(fEnd.showResultCard, true);
      assert.equal(fReducedEnd.showResultCard, true);

      for (const f of [fStart, fMid, fEnd]) {
        rig.update(f, f.progress * 6.5);
        const cam = computeProblemCinematicCameraPose(f);
        assert.ok(Number.isFinite(cam.position.x) && Number.isFinite(cam.lookAt.z));
      }

      // Verify clean plain-language copy in simple mode (zero leaked molecular jargon)
      for (const beat of beats) {
        for (const lang of ['en', 'es'] as const) {
          const textSimple = `${t(beat.title, lang, 'simple')} ${t(beat.caption, lang, 'simple')}`;
          assert.equal(
            FORBIDDEN_SIMPLE.test(textSimple),
            false,
            `Simple-mode jargon leak in ${sc.id}/${outcome}/${lang}: ${textSimple}`
          );
        }
      }
    }
  }

  rig.stop();
  assert.equal(rig.root.visible, false);
  rig.dispose();
});

test('all 3 cinematics run at slower pace and perform a suspended full-360° pan before showing summary cards', () => {
  // 1) Durations are noticeably slower and include generous post-finale hold time
  assert.ok(VICTORY_CELEBRATION_DURATION_SEC >= 28, `Victory celebration should be >= 28s, got ${VICTORY_CELEBRATION_DURATION_SEC}`);
  assert.ok(CELL_DIVISION_DURATION_SEC >= 42, `Cell division should be >= 42s, got ${CELL_DIVISION_DURATION_SEC}`);
  assert.ok(PROBLEM_CINEMATIC_ACTION_SEC >= 12, `Problems ending action beats should be >= 12s, got ${PROBLEM_CINEMATIC_ACTION_SEC}`);
  assert.ok(PROBLEM_CINEMATIC_HOLD_SEC >= 5, `Problems ending 360° hold should be >= 5s, got ${PROBLEM_CINEMATIC_HOLD_SEC}`);
  assert.ok(PROBLEM_CINEMATIC_DURATION_SEC >= 18, `Problems ending total duration should be >= 18s, got ${PROBLEM_CINEMATIC_DURATION_SEC}`);

  // 2) Problems Mode ending: holds suspended at actionProgress=1 during full 360° pan BEFORE showResultCard=true
  const probHoldMid = computeProblemCinematicFrame(
    'apoptosis_protocol',
    'victory',
    PROBLEM_CINEMATIC_ACTION_SEC + PROBLEM_CINEMATIC_HOLD_SEC * 0.5,
    false
  );
  assert.equal(probHoldMid.actionProgress, 1);
  assert.equal(probHoldMid.isHolding360, true);
  assert.equal(probHoldMid.showResultCard, false, 'Result summary modal must NOT appear until the 360° hold finishes');

  const probXs: number[] = [];
  const probZs: number[] = [];
  for (let i = 0; i <= 16; i++) {
    const tSec = PROBLEM_CINEMATIC_ACTION_SEC + (i / 16) * PROBLEM_CINEMATIC_HOLD_SEC * 0.96;
    const f = computeProblemCinematicFrame('viral_invasion', 'victory', tSec, false);
    assert.equal(f.showResultCard, false);
    const pose = computeProblemCinematicCameraPose(f);
    probXs.push(pose.position.x - pose.lookAt.x);
    probZs.push(pose.position.z - pose.lookAt.z);
  }
  assert.ok(Math.max(...probXs) > 25 && Math.min(...probXs) < -25, 'Problems 360° hold must sweep both left and right');
  assert.ok(Math.max(...probZs) > 25 && Math.min(...probZs) < -25, 'Problems 360° hold must sweep both front and back');

  // Post-completion background orbit keeps drifting smoothly behind the result modal
  const probEnd = computeProblemCinematicFrame('viral_invasion', 'victory', PROBLEM_CINEMATIC_DURATION_SEC, false);
  assert.equal(probEnd.showResultCard, true);
  const p0 = computeProblemCinematicCameraPose(probEnd, 0);
  const pLater = computeProblemCinematicCameraPose(probEnd, 4.0);
  assert.notEqual(p0.position.x, pLater.position.x);

  // 3) Cell Division: holds separated twin daughter cells suspended through full 360° pan BEFORE showCompletionCard=true
  const divHoldStart = computeCellDivisionFrame(0.84);
  assert.equal(divHoldStart.phase, 'complete');
  assert.equal(divHoldStart.isHolding360, true);
  assert.equal(divHoldStart.showCompletionCard, false, 'Cell Division summary card must wait for the 360° pan');
  assert.ok(divHoldStart.cellSeparationX >= 14.5, 'Twin daughter cells must already be fully separated during 360° hold');
  const divXs: number[] = [];
  const divZs: number[] = [];
  for (let i = 0; i <= 16; i++) {
    const f = computeCellDivisionFrame(0.82 + (i / 16) * 0.17);
    assert.equal(f.showCompletionCard, false);
    divXs.push(f.cameraPos.x);
    divZs.push(f.cameraPos.z);
  }
  assert.ok(Math.max(...divXs) > 25 && Math.min(...divXs) < -25, 'Cell Division 360° hold must sweep both +/- X');
  assert.ok(Math.max(...divZs) > 25 && Math.min(...divZs) < -25, 'Cell Division 360° hold must sweep both +/- Z');

  // 4) Mission Victory Celebration: enters isHolding360 during Act 3 and sweeps a full 360° around the hero + relic
  const bp = PLAYABLE_MISSIONS['the-silent-gene'];
  const entities = bp.createEntities();
  const hero = { x: 0, y: 2.2, z: -50 };
  const vicHoldMid = computeVictoryCelebrationFrame(0.86, bp.stages, entities, hero, 0);
  assert.equal(vicHoldMid.phase, 'orbit');
  assert.equal(vicHoldMid.isHolding360, true);
  assert.equal(vicHoldMid.relicVisible, true);
});

test('angled 3D swimming responds smoothly to gentle upward/downward gaze and default camera sensitivity is calmer', () => {
  // Subtle deadzones allow effortless angled swimming even at gentle ~12-15° pitch
  assert.ok(LOBBY_SWIM_PITCH_DEADZONE_RAD <= 0.08, `Lobby deadzone should stay subtle, got ${LOBBY_SWIM_PITCH_DEADZONE_RAD}`);
  assert.ok(MISSION_SWIM_PITCH_DEADZONE_RAD <= 0.06, `Mission deadzone should stay subtle, got ${MISSION_SWIM_PITCH_DEADZONE_RAD}`);

  // Looking straight ahead glides completely level
  const straight = computeSwimVelocityTarget(0, 0.02, 1, 0, 0, 24.0, 11.2, LOBBY_SWIM_PITCH_DEADZONE_RAD);
  assert.equal(straight.y, 0);

  // Looking gently upward (~14° = 0.24 rad) climbs smoothly along the look angle
  const gentleUp = computeSwimVelocityTarget(0, 0.24, 1, 0, 0, 24.0, 11.2, LOBBY_SWIM_PITCH_DEADZONE_RAD);
  assert.ok(gentleUp.y > 4.5, `Expected smooth upward climb at gentle 14° pitch, got vy=${gentleUp.y}`);

  // Looking gently downward (~14° = -0.24 rad) dives symmetrically
  const gentleDown = computeSwimVelocityTarget(0, -0.24, 1, 0, 0, 24.0, 11.2, LOBBY_SWIM_PITCH_DEADZONE_RAD);
  assert.ok(gentleDown.y < -4.5, `Expected smooth downward dive at gentle -14° pitch, got vy=${gentleDown.y}`);
  assert.ok(Math.abs(gentleUp.y + gentleDown.y) < 0.001, 'Upward and downward angled swimming must be symmetric');

  // Default look sensitivities are calmer so looking around never spins too fast
  assert.ok(
    DEFAULT_SETTINGS.cameraSensitivity <= 0.65 && DEFAULT_SETTINGS.cameraSensitivity >= 0.4,
    `Expected calm default cameraSensitivity (~0.6), got ${DEFAULT_SETTINGS.cameraSensitivity}`
  );
  assert.ok(
    DEFAULT_SETTINGS.touchLookSensitivity <= 0.75 && DEFAULT_SETTINGS.touchLookSensitivity >= 0.5,
    `Expected calm default touchLookSensitivity (~0.7), got ${DEFAULT_SETTINGS.touchLookSensitivity}`
  );
});

test('ambient background music is ON by default and defines distinct musical profiles for every cellular environment', () => {
  assert.equal(DEFAULT_SETTINGS.musicEnabled, true, 'Ambient background music must be enabled by default');
  assert.equal(DEFAULT_SETTINGS.muted, false, 'Audio must be unmuted by default');
  assert.ok(DEFAULT_SETTINGS.musicVolume > 0.3 && DEFAULT_SETTINGS.musicVolume <= 1.0);

  const requiredEnvs: AmbientEnvironmentId[] = [
    'lobby',
    'gene_to_signal',
    'nucleus_chromatin',
    'ribosome_cytosol',
    'er_labyrinth',
    'golgi_secretory',
    'mitochondria_cristae',
    'proteostasis_vault',
    'membrane_signaling',
    'endosome_trafficking',
    'cell_division',
    'problems',
  ];

  const moods = new Set<string>();
  const chordSignatures = new Set<string>();

  for (const env of requiredEnvs) {
    const profile = getAmbientProfile(env);
    assert.equal(profile.id, env);
    assert.ok(AMBIENT_MUSIC_PROFILES[env], `Missing ambient profile for ${env}`);
    assert.ok(profile.chords.length >= 4, `${env} should have a >= 4-chord ambient progression`);
    assert.ok(profile.motifNotes.length >= 5, `${env} should have a rich melodic motif scale`);
    assert.ok(profile.droneHz > 50 && profile.droneHz < 200);
    assert.ok(profile.filterCutoffHz >= 500 && profile.filterCutoffHz <= 1400);
    moods.add(profile.moodName);
    chordSignatures.add(JSON.stringify(profile.chords[0]));
  }

  assert.equal(moods.size, requiredEnvs.length, 'Every environment must have a unique ambient mood');
  assert.ok(chordSignatures.size >= 10, 'Environments must have distinct harmonic chord voicings');
});

test('all 9 mission biomes have distinct function-matched atmosphere colors, archival floor tints, and lighting profiles', () => {
  const biomes = Object.keys(BIOME_LIGHTING_PROFILES) as Array<keyof typeof BIOME_LIGHTING_PROFILES>;
  assert.equal(biomes.length, 9);

  const sciSet = new Set<number>();
  const inkSet = new Set<number>();
  const cosSet = new Set<number>();
  const floorSet = new Set<number>();
  const washSet = new Set<number>();
  const tagSet = new Set<string>();

  for (const biome of biomes) {
    const lp = BIOME_LIGHTING_PROFILES[biome];
    sciSet.add(getMissionAtmosphereHex('scientific', biome));
    inkSet.add(getMissionAtmosphereHex('ink_paper', biome));
    cosSet.add(getMissionAtmosphereHex('cosmic_space', biome));
    floorSet.add(lp.inkFloorTint);
    washSet.add(lp.inkAccentWash);
    tagSet.add(lp.functionTag);
  }

  assert.equal(sciSet.size, 9, 'All 9 biomes must have unique scientific fog/atmosphere colors');
  assert.equal(inkSet.size, 9, 'All 9 biomes must have unique ink_paper atmospheric washes');
  assert.equal(cosSet.size, 9, 'All 9 biomes must have unique cosmic_space nebula colors');
  assert.equal(floorSet.size, 9, 'All 9 biomes must have unique archival floor tints');
  assert.equal(washSet.size, 9, 'All 9 biomes must have unique watercolor architectural accent washes');
  assert.equal(tagSet.size, 9, 'All 9 biomes must have distinct functional identities');
});

test('all 13 campaign trophies build rich bespoke multi-part 3D keepsake sculptures', () => {
  assert.equal(MISSION_REWARDS.length, 13);
  const childCounts = new Set<number>();

  for (const bundle of MISSION_REWARDS) {
    const model = buildRelicModel(bundle.relic);
    assert.equal(model.name, `MissionRelic_${bundle.relic.id}`);
    assert.equal(model.userData.__relicArtifactId, bundle.relic.id);
    let meshCount = 0;
    model.traverse((obj) => {
      if (obj instanceof THREE.Mesh) meshCount += 1;
    });
    assert.ok(
      meshCount >= 9,
      `Trophy ${bundle.relic.id} should be a memorable multi-part sculpture (>= 9 meshes), got ${meshCount}`
    );
    childCounts.add(meshCount);
  }
  assert.ok(childCounts.size >= 4, 'Trophies must vary structurally across distinct artifact objects');
});

test('Autonomous Video Mode playlist covers all 13 missions into Cell Division and autopilot converges cleanly onto stations', () => {
  assert.equal(VIDEO_MODE_PLAYLIST.length, 13);
  assert.deepEqual(
    [...VIDEO_MODE_PLAYLIST],
    PLAYABLE_MISSION_LIST.map((m) => m.id)
  );

  const initial = createInitialVideoModeState(true, 0);
  assert.equal(initial.active, true);
  assert.equal(initial.paused, false);
  assert.equal(initial.missionIndex, 0);
  assert.equal(initial.phase, 'intro_card');

  // Step cleanly across all 13 missions into Cell Division
  assert.equal(getNextVideoMissionTarget(0, 13), 1);
  assert.equal(getNextVideoMissionTarget(11, 13), 12);
  assert.equal(getNextVideoMissionTarget(12, 13), 'cell_division');
  assert.equal(getPrevVideoMissionIndex(0, 13), 12);
  assert.equal(getPrevVideoMissionIndex(5, 13), 4);

  // Autopilot glides smoothly from 35m away to comfortable viewing distance aimed straight at target
  let pos = { x: 0, y: 2.2, z: 35 };
  let yaw = 0;
  let pitch = 0;
  const target = { x: 8, y: 4.5, z: 0 };
  let arrived = false;
  for (let step = 0; step < 120; step++) {
    const res = computeVideoAutopilotPose(pos, yaw, pitch, target, 0.05, 1);
    pos = res.position;
    yaw = res.yaw;
    pitch = res.pitch;
    if (res.arrived) {
      arrived = true;
      break;
    }
  }
  assert.equal(arrived, true, 'Video Mode autopilot must smoothly arrive at viewing vantage within 6 seconds');
  const distToTarget = Math.hypot(pos.x - target.x, pos.z - target.z);
  assert.ok(
    distToTarget >= 4.0 && distToTarget <= 7.5,
    `Autopilot viewing standoff should frame the station cleanly (~5.7m), got ${distToTarget.toFixed(2)}m`
  );
});





