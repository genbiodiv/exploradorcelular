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
