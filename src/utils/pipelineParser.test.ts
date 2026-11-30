import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPipelineRunLogs,
  clampZoom,
  computeBezierPath,
  computeFitTransform,
  computeStageProgress,
  normalizeStatus,
  parsePipelineStateJson,
  resolveFailedPipelineStep,
  workflowNodeToInspectorItem,
} from './pipelineParser';
import { SAMPLE_PIPELINE_STATE, SAMPLE_STATE_FILENAME } from '../data/sampleState';

test('normalizeStatus maps common Python pipeline status strings cleanly', () => {
  assert.equal(normalizeStatus('done'), 'done');
  assert.equal(normalizeStatus('completed'), 'done');
  assert.equal(normalizeStatus('SUCCESS'), 'done');
  assert.equal(normalizeStatus('failed'), 'failed');
  assert.equal(normalizeStatus('error'), 'failed');
  assert.equal(normalizeStatus('queued'), 'pending');
  assert.equal(normalizeStatus('unknown', 'pending'), 'pending');
});

test('parsePipelineStateJson parses sample test_explainer_001_state.json accurately', () => {
  const graph = parsePipelineStateJson(SAMPLE_PIPELINE_STATE, SAMPLE_STATE_FILENAME);
  assert.equal(graph.runId, 'test_explainer_001');
  assert.equal(graph.orchestrator, 'wawagentic_explainer_orchestrator.py');
  assert.equal(graph.stages.length, 5);
  assert.equal(graph.edges.length, 4);

  const execNodes = graph.nodes.filter((n) => n.row === 'execution');
  assert.deepEqual(
    execNodes.map((n) => n.title),
    ['Script Gen', 'ElevenLabs TTS', 'State Checkpoint', 'Zernio Queue', 'Publish'],
  );
  assert.equal(execNodes[0].status, 'done');
  assert.equal(execNodes[3].status, 'failed');
  assert.equal(execNodes[4].status, 'pending');

  assert.equal(graph.totals.charactersUsed, 1842);
  assert.equal(graph.totals.creditsUsed, 1842);
  assert.equal(graph.stages[0].progressPercent, 100);
  assert.equal(graph.stages[4].progressPercent, 0);
});

test('parsePipelineStateJson adapts alternative flat/array JSON schemas and rejects invalid payloads', () => {
  const customJson = JSON.stringify({
    run_id: 'custom_042',
    steps: [
      { name: 'script_gen', status: 'completed', output_file: 'out/script.md' },
      { name: 'elevenlabs_tts', status: 'completed', characters_billed: 900, output_file: 'out/audio.mp3' },
      { name: 'state_checkpoint', status: 'completed' },
      { name: 'zernio_queue', status: 'completed' },
      { name: 'publish', status: 'completed' },
    ],
  });

  const graph = parsePipelineStateJson(customJson, 'custom_042_state.json');
  assert.equal(graph.runId, 'custom_042');
  assert.equal(graph.totals.failed, 0);
  assert.equal(graph.totals.charactersUsed, 900);
  assert.equal(graph.stages[4].progressPercent, 100);

  assert.throws(() => parsePipelineStateJson('{bad json'), /Could not parse JSON file/);
  assert.throws(() => parsePipelineStateJson({ foo: 'bar' }), /Unrecognized pipeline schema/);
});

test('computeStageProgress, computeBezierPath, clampZoom, and computeFitTransform behave deterministically', () => {
  const path = computeBezierPath(100, 200, 300, 200);
  assert.ok(path.startsWith('M 100 200 C '));
  assert.ok(path.endsWith('300 200'));

  assert.equal(clampZoom(0.1), 0.45);
  assert.equal(clampZoom(3.0), 1.75);
  assert.equal(clampZoom(1.123), 1.12);

  const fit = computeFitTransform(1200, 800, 1800, 600);
  assert.ok(fit.scale < 1);
  assert.ok(fit.x >= 16);
  assert.ok(fit.y >= 16);

  const stageStats = computeStageProgress([
    {
      id: 'a',
      row: 'execution',
      stageKey: 'script_gen',
      stageIndex: 0,
      title: 'A',
      subtitle: '',
      status: 'done',
      filePath: '',
      payload: {},
    },
    {
      id: 'b',
      row: 'inputs',
      stageKey: 'script_gen',
      stageIndex: 0,
      title: 'B',
      subtitle: '',
      status: 'failed',
      filePath: '',
      payload: {},
    },
  ]);
  assert.equal(stageStats.progressPercent, 50);
  assert.equal(stageStats.primaryStatus, 'failed');
});

test('resolveFailedPipelineStep resolves ZERNIO_AUTH_401 and completes Publish, and buildPipelineRunLogs formats entries', () => {
  const initial = parsePipelineStateJson(SAMPLE_PIPELINE_STATE, SAMPLE_STATE_FILENAME);
  assert.equal(initial.totals.failed, 2);

  const logsBefore = buildPipelineRunLogs(initial);
  assert.equal(logsBefore.length, 5);
  assert.ok(logsBefore[3].includes('ZERNIO_AUTH_401'));

  const resolved = resolveFailedPipelineStep(initial);
  assert.equal(resolved.totals.failed, 0);
  assert.equal(resolved.totals.pending, 0);
  assert.equal(resolved.stages[3].progressPercent, 100);
  assert.equal(resolved.stages[4].progressPercent, 100);

  const zernioNode = initial.nodes.find((n) => n.id === 'exec-zernio-queue')!;
  const item = workflowNodeToInspectorItem(zernioNode, 'Zernio Queue');
  assert.equal(item.canRetryStep, true);
  assert.equal(item.filePath, 'logs/test_explainer_001/zernio_error.json');
});
