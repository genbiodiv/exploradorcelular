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
  ENERGY_CRISIS_ZONES,
  GARBAGE_CLEANUP_ZONES,
  GENE_TO_SIGNAL_ZONES,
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
import { PLAYABLE_MISSIONS, PLAYABLE_MISSION_LIST } from '../data/missionRegistry';
import { MISSION_CATALOG, ORGANELLES } from '../data/organelles';
import { MOLECULAR_ATLAS } from '../data/molecules';
import {
  computeRelativeBearing,
  computeMissionStepGuidance,
  evaluateReticleCue,
} from './guidance';
import { computeCameraPose, resolveAvatarRigVisibility } from './cameraRig';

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


