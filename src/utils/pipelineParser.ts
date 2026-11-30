import type {
  CanvasTransform,
  NodeStatus,
  ParsedPipelineGraph,
  StageKey,
  WorkflowEdge,
  WorkflowNode,
  WorkflowStage,
} from '../types/pipeline';

export const STAGE_DEFINITIONS: Array<{
  key: StageKey;
  index: number;
  label: string;
}> = [
  { key: 'script_gen', index: 0, label: 'Script Gen' },
  { key: 'elevenlabs_tts', index: 1, label: 'ElevenLabs TTS' },
  { key: 'state_checkpoint', index: 2, label: 'State Checkpoint' },
  { key: 'zernio_queue', index: 3, label: 'Zernio Queue' },
  { key: 'publish', index: 4, label: 'Publish' },
];

export const CANVAS_LAYOUT = {
  laneHeaderWidth: 174,
  columnWidth: 238,
  columnGap: 42,
  boardPaddingX: 24,
  stageHeaderHeight: 72,
  rowHeight: 172,
  nodeWidth: 222,
  nodeHeight: 118,
} as const;

export const MIN_ZOOM = 0.45;
export const MAX_ZOOM = 1.75;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function normalizeStatus(raw: unknown, fallback: NodeStatus = 'pending'): NodeStatus {
  if (typeof raw !== 'string') return fallback;
  const val = raw.trim().toLowerCase();
  if (
    val === 'done' ||
    val === 'completed' ||
    val === 'complete' ||
    val === 'success' ||
    val === 'succeeded' ||
    val === 'ok'
  ) {
    return 'done';
  }
  if (
    val === 'failed' ||
    val === 'fail' ||
    val === 'error' ||
    val === 'errored' ||
    val === 'aborted'
  ) {
    return 'failed';
  }
  if (
    val === 'pending' ||
    val === 'queued' ||
    val === 'waiting' ||
    val === 'running' ||
    val === 'in_progress' ||
    val === 'skipped'
  ) {
    return 'pending';
  }
  return fallback;
}

function readString(obj: Record<string, unknown> | undefined, keys: string[], fallback = ''): string {
  if (!obj) return fallback;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return fallback;
}

function readNumber(obj: Record<string, unknown> | undefined, keys: string[]): number | null {
  if (!obj) return null;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      return val;
    }
  }
  return null;
}

export function formatShortTimestamp(iso: string | undefined): string {
  if (!iso) return '—';
  const match = iso.match(/(\d{2}:\d{2}:\d{2})/);
  if (match) return `${match[1]} UTC`;
  return iso;
}

export function formatCompactNumber(val: number | null): string {
  if (val === null) return '—';
  return val.toLocaleString('en-US');
}

function resolveStepRecord(
  rawState: Record<string, unknown>,
  aliases: string[],
): Record<string, unknown> | undefined {
  const steps = rawState.steps;
  if (isRecord(steps)) {
    for (const alias of aliases) {
      if (isRecord(steps[alias])) return steps[alias];
    }
  }
  if (Array.isArray(steps)) {
    for (const item of steps) {
      if (!isRecord(item)) continue;
      const name = readString(item, ['id', 'key', 'name', 'step', 'stage']).toLowerCase();
      if (aliases.some((alias) => name === alias || name.includes(alias))) {
        return item;
      }
    }
  }
  for (const alias of aliases) {
    if (isRecord(rawState[alias])) return rawState[alias];
  }
  return undefined;
}

export function computeStageProgress(nodesForStage: WorkflowNode[]): {
  progressPercent: number;
  completedCount: number;
  totalCount: number;
  primaryStatus: NodeStatus;
} {
  const totalCount = nodesForStage.length;
  if (totalCount === 0) {
    return {
      progressPercent: 0,
      completedCount: 0,
      totalCount: 0,
      primaryStatus: 'pending',
    };
  }
  const completedCount = nodesForStage.filter((n) => n.status === 'done').length;
  const hasFailed = nodesForStage.some((n) => n.status === 'failed');
  const allDone = completedCount === totalCount;
  const progressPercent = Math.round((completedCount / totalCount) * 100);
  const primaryStatus: NodeStatus = hasFailed ? 'failed' : allDone ? 'done' : 'pending';
  return {
    progressPercent,
    completedCount,
    totalCount,
    primaryStatus,
  };
}

export function getColumnCenterX(stageIndex: number): number {
  return (
    CANVAS_LAYOUT.laneHeaderWidth +
    CANVAS_LAYOUT.boardPaddingX +
    stageIndex * (CANVAS_LAYOUT.columnWidth + CANVAS_LAYOUT.columnGap) +
    CANVAS_LAYOUT.columnWidth / 2
  );
}

export function getRowCenterY(rowIndex: number): number {
  return (
    CANVAS_LAYOUT.stageHeaderHeight +
    rowIndex * CANVAS_LAYOUT.rowHeight +
    CANVAS_LAYOUT.rowHeight / 2
  );
}

export function computeBezierPath(
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
): string {
  const dx = Math.abs(targetX - sourceX);
  const curveOffset = Math.max(36, dx * 0.48);
  return `M ${sourceX} ${sourceY} C ${sourceX + curveOffset} ${sourceY}, ${targetX - curveOffset} ${targetY}, ${targetX} ${targetY}`;
}

export function clampZoom(scale: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(scale.toFixed(2))));
}

export function computeFitTransform(
  viewportWidth: number,
  viewportHeight: number,
  contentWidth: number,
  contentHeight: number,
): CanvasTransform {
  if (viewportWidth <= 0 || viewportHeight <= 0 || contentWidth <= 0 || contentHeight <= 0) {
    return { x: 24, y: 24, scale: 1 };
  }
  const padding = 48;
  const availableW = Math.max(200, viewportWidth - padding);
  const availableH = Math.max(200, viewportHeight - padding);
  const scale = clampZoom(Math.min(availableW / contentWidth, availableH / contentHeight, 1));
  const scaledW = contentWidth * scale;
  const scaledH = contentHeight * scale;
  const x = Math.max(16, Math.round((viewportWidth - scaledW) / 2));
  const y = Math.max(16, Math.round((viewportHeight - scaledH) / 2));
  return { x, y, scale };
}

export function parsePipelineStateJson(
  input: unknown,
  sourceFileName = 'uploaded_state.json',
): ParsedPipelineGraph {
  let parsed: unknown = input;
  if (typeof input === 'string') {
    try {
      parsed = JSON.parse(input);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid JSON syntax';
      throw new Error(`Could not parse JSON file: ${msg}`);
    }
  }

  if (!isRecord(parsed) || Object.keys(parsed).length === 0) {
    throw new Error('State JSON must be a non-empty JSON object.');
  }

  const hasRecognizedStructure =
    'run_id' in parsed ||
    'orchestrator' in parsed ||
    'inputs' in parsed ||
    'steps' in parsed ||
    'audit' in parsed ||
    'script_gen' in parsed ||
    'elevenlabs_tts' in parsed ||
    'zernio_queue' in parsed ||
    'publish' in parsed ||
    'topic_brief' in parsed;

  if (!hasRecognizedStructure) {
    throw new Error(
      'Unrecognized pipeline schema. Expected keys such as run_id, inputs, steps, or audit.',
    );
  }

  const runId = readString(parsed, ['run_id', 'id', 'pipeline_id'], 'unknown_run');
  const orchestrator = readString(
    parsed,
    ['orchestrator', 'pipeline', 'script_name'],
    'aira_explainer_orchestrator.py',
  );
  const updatedAt = readString(parsed, ['updated_at', 'timestamp', 'created_at'], '');

  const inputsObj = isRecord(parsed.inputs) ? parsed.inputs : parsed;
  const auditObj = isRecord(parsed.audit) ? parsed.audit : parsed;

  // Resolve Row 2: Execution Flow steps
  const stepScript = resolveStepRecord(parsed, ['script_gen', 'script', 'generate_script']);
  const stepTts = resolveStepRecord(parsed, ['elevenlabs_tts', 'elevenlabs', 'tts', 'audio_gen']);
  const stepCheckpoint = resolveStepRecord(parsed, ['state_checkpoint', 'checkpoint', 'state']);
  const stepZernio = resolveStepRecord(parsed, ['zernio_queue', 'zernio', 'queue']);
  const stepPublish = resolveStepRecord(parsed, ['publish', 'published', 'distribute']);

  const scriptStatus = normalizeStatus(stepScript?.status, 'done');
  const ttsStatus = normalizeStatus(stepTts?.status, scriptStatus === 'done' ? 'pending' : 'pending');
  const checkpointStatus = normalizeStatus(stepCheckpoint?.status, 'pending');
  const zernioStatus = normalizeStatus(stepZernio?.status, 'pending');
  const publishStatus = normalizeStatus(stepPublish?.status, 'pending');

  // Resolve Row 1: Inputs & Assets
  const topicBriefRaw = isRecord(inputsObj.topic_brief)
    ? inputsObj.topic_brief
    : isRecord(parsed.topic_brief)
      ? parsed.topic_brief
      : { topic: readString(parsed, ['topic', 'title'], 'Topic Brief') };

  const scriptMdRaw = isRecord(inputsObj.script_markdown)
    ? inputsObj.script_markdown
    : isRecord(inputsObj.script_md)
      ? inputsObj.script_md
      : isRecord(inputsObj.script)
        ? inputsObj.script
        : stepScript ?? {};

  const voiceConfigRaw = isRecord(inputsObj.voice_config)
    ? inputsObj.voice_config
    : isRecord(parsed.voice_config)
      ? parsed.voice_config
      : {
          provider: readString(stepTts, ['provider'], 'elevenlabs'),
          voice_id: readString(stepTts, ['voice_id'], 'default'),
          model_id: readString(stepTts, ['model_id'], 'eleven_multilingual_v2'),
        };

  // Resolve Row 3: Logs & Audit
  const usageRaw = isRecord(auditObj.usage)
    ? auditObj.usage
    : {
        characters_billed: readNumber(stepTts, ['characters_billed', 'character_count', 'chars']),
        credits_used: readNumber(stepTts, ['credits_used', 'credit_cost']),
        llm_total_tokens:
          (readNumber(stepScript, ['tokens_input']) ?? 0) +
          (readNumber(stepScript, ['tokens_output']) ?? 0),
      };

  const timestampsRaw = isRecord(auditObj.timestamps)
    ? auditObj.timestamps
    : {
        pipeline_started: readString(parsed, ['started_at'], ''),
        last_checkpoint: readString(stepCheckpoint, ['completed_at'], ''),
        last_event: updatedAt,
      };

  const outputsRaw = isRecord(auditObj.outputs)
    ? auditObj.outputs
    : {
        script_file: readString(stepScript, ['output_file', 'file_path'], ''),
        audio_file: readString(stepTts, ['output_file', 'file_path'], ''),
        checkpoint_file: readString(stepCheckpoint, ['output_file', 'file_path'], ''),
        zernio_file: readString(stepZernio, ['output_file', 'file_path'], ''),
        publish_file: readString(stepPublish, ['output_file', 'file_path'], ''),
      };

  const charsUsed =
    readNumber(usageRaw, ['elevenlabs_characters', 'characters_billed', 'character_count']) ??
    readNumber(stepTts, ['characters_billed', 'character_count', 'chars']) ??
    readNumber(scriptMdRaw, ['character_count', 'chars']);

  const creditsUsed =
    readNumber(usageRaw, ['elevenlabs_credits', 'credits_used', 'credit_cost']) ??
    readNumber(stepTts, ['credits_used', 'credit_cost']) ??
    charsUsed;

  const nodes: WorkflowNode[] = [
    // Row 1: Inputs & Assets
    {
      id: 'input-topic-brief',
      row: 'inputs',
      stageKey: 'script_gen',
      stageIndex: 0,
      title: 'Topic Brief',
      subtitle: readString(topicBriefRaw, ['topic', 'title'], 'Brief specification'),
      status: normalizeStatus(topicBriefRaw.status, 'done'),
      filePath: readString(
        topicBriefRaw,
        ['file_path', 'path'],
        `inputs/${runId}/topic_brief.yaml`,
      ),
      metaPrimary: readString(topicBriefRaw, ['target_audience', 'audience'], 'Brief input'),
      metaSecondary: readNumber(topicBriefRaw, ['target_duration_sec'])
        ? `${readNumber(topicBriefRaw, ['target_duration_sec'])}s target`
        : undefined,
      payload: topicBriefRaw,
    },
    {
      id: 'input-script-md',
      row: 'inputs',
      stageKey: 'elevenlabs_tts',
      stageIndex: 1,
      title: 'Script (.md)',
      subtitle: 'Markdown narration script',
      status: normalizeStatus(scriptMdRaw.status, scriptStatus),
      filePath: readString(
        scriptMdRaw,
        ['file_path', 'output_file', 'path'],
        `artifacts/${runId}/script.md`,
      ),
      metaPrimary: readNumber(scriptMdRaw, ['word_count'])
        ? `${readNumber(scriptMdRaw, ['word_count'])} words`
        : 'Markdown source',
      metaSecondary: charsUsed !== null ? `${formatCompactNumber(charsUsed)} chars` : undefined,
      payload: scriptMdRaw,
    },
    {
      id: 'input-voice-config',
      row: 'inputs',
      stageKey: 'state_checkpoint',
      stageIndex: 2,
      title: 'Voice Config',
      subtitle: readString(voiceConfigRaw, ['voice_name', 'model_id'], 'ElevenLabs profile'),
      status: normalizeStatus(voiceConfigRaw.status, 'done'),
      filePath: readString(
        voiceConfigRaw,
        ['file_path', 'path'],
        'configs/voices/aira_narrator_v2.json',
      ),
      metaPrimary: readString(voiceConfigRaw, ['model_id', 'provider'], 'elevenlabs'),
      metaSecondary: readString(voiceConfigRaw, ['output_format'], 'mp3_44100_128'),
      payload: voiceConfigRaw,
    },

    // Row 2: Agent Execution Flow
    {
      id: 'exec-script-gen',
      row: 'execution',
      stageKey: 'script_gen',
      stageIndex: 0,
      title: 'Script Gen',
      subtitle: readString(stepScript, ['agent', 'model'], 'ScriptWriterAgent'),
      status: scriptStatus,
      filePath: readString(
        stepScript,
        ['output_file', 'file_path'],
        `artifacts/${runId}/script.md`,
      ),
      metaPrimary: readString(stepScript, ['model'], 'gemini-2.5-pro'),
      metaSecondary: readNumber(stepScript, ['duration_ms'])
        ? `${(readNumber(stepScript, ['duration_ms'])! / 1000).toFixed(1)}s`
        : undefined,
      payload: stepScript ?? { status: scriptStatus },
    },
    {
      id: 'exec-elevenlabs-tts',
      row: 'execution',
      stageKey: 'elevenlabs_tts',
      stageIndex: 1,
      title: 'ElevenLabs TTS',
      subtitle: readString(stepTts, ['model_id', 'provider'], 'eleven_multilingual_v2'),
      status: ttsStatus,
      filePath: readString(
        stepTts,
        ['output_file', 'file_path'],
        `artifacts/${runId}/narration_raw.mp3`,
      ),
      metaPrimary: readNumber(stepTts, ['audio_duration_sec'])
        ? `${readNumber(stepTts, ['audio_duration_sec'])}s audio`
        : 'Speech synthesis',
      metaSecondary: readNumber(stepTts, ['duration_ms'])
        ? `${(readNumber(stepTts, ['duration_ms'])! / 1000).toFixed(1)}s`
        : undefined,
      payload: stepTts ?? { status: ttsStatus },
    },
    {
      id: 'exec-state-checkpoint',
      row: 'execution',
      stageKey: 'state_checkpoint',
      stageIndex: 2,
      title: 'State Checkpoint',
      subtitle: readString(stepCheckpoint, ['checkpoint_id'], 'Persisted JSON state'),
      status: checkpointStatus,
      filePath: readString(
        stepCheckpoint,
        ['output_file', 'file_path'],
        readString(parsed, ['state_file_path'], `runs/${runId}/${sourceFileName}`),
      ),
      metaPrimary: readNumber(stepCheckpoint, ['bytes_written'])
        ? `${(readNumber(stepCheckpoint, ['bytes_written'])! / 1024).toFixed(1)} KB`
        : 'Atomic write',
      metaSecondary: readString(stepCheckpoint, ['sha256'])
        ? `#${readString(stepCheckpoint, ['sha256']).slice(0, 7)}`
        : undefined,
      payload: stepCheckpoint ?? { status: checkpointStatus },
    },
    {
      id: 'exec-zernio-queue',
      row: 'execution',
      stageKey: 'zernio_queue',
      stageIndex: 3,
      title: 'Zernio Queue',
      subtitle:
        zernioStatus === 'failed'
          ? readString(stepZernio, ['error_code'], 'Enqueue failed')
          : readString(stepZernio, ['worker', 'queue_id'], 'Media job dispatch'),
      status: zernioStatus,
      filePath: readString(
        stepZernio,
        ['output_file', 'queue_payload_file', 'file_path'],
        `artifacts/${runId}/zernio_payload.json`,
      ),
      metaPrimary: readNumber(stepZernio, ['attempt'])
        ? `Attempt ${readNumber(stepZernio, ['attempt'])}/${readNumber(stepZernio, ['max_attempts']) ?? 3}`
        : 'Queue worker',
      metaSecondary: readNumber(stepZernio, ['duration_ms'])
        ? `${(readNumber(stepZernio, ['duration_ms'])! / 1000).toFixed(1)}s`
        : undefined,
      payload: stepZernio ?? { status: zernioStatus },
    },
    {
      id: 'exec-publish',
      row: 'execution',
      stageKey: 'publish',
      stageIndex: 4,
      title: 'Publish',
      subtitle: Array.isArray(stepPublish?.target_platforms)
        ? stepPublish.target_platforms.join(' · ')
        : readString(stepPublish, ['target_channel', 'platform'], 'Distribution target'),
      status: publishStatus,
      filePath: readString(
        stepPublish,
        ['output_file', 'file_path'],
        `artifacts/${runId}/publish_receipt.json`,
      ),
      metaPrimary: readString(stepPublish, ['blocked_by'])
        ? `Waiting: ${readString(stepPublish, ['blocked_by'])}`
        : 'Final dispatch',
      metaSecondary: readString(stepPublish, ['scheduled_window'])
        ? formatShortTimestamp(readString(stepPublish, ['scheduled_window']))
        : undefined,
      payload: stepPublish ?? { status: publishStatus },
    },

    // Row 3: Logs & Audit
    {
      id: 'audit-usage',
      row: 'audit',
      stageKey: 'elevenlabs_tts',
      stageIndex: 1,
      title: 'Credits & Usage',
      subtitle: `${formatCompactNumber(charsUsed)} chars · ${formatCompactNumber(creditsUsed)} credits`,
      status: normalizeStatus(usageRaw.status, ttsStatus),
      filePath: readString(usageRaw, ['file_path', 'path'], `logs/${runId}/usage_ledger.json`),
      metaPrimary: readNumber(usageRaw, ['llm_total_tokens'])
        ? `${formatCompactNumber(readNumber(usageRaw, ['llm_total_tokens']))} LLM tokens`
        : 'Metered usage',
      metaSecondary:
        readNumber(usageRaw, ['estimated_cost_usd']) !== null
          ? `$${readNumber(usageRaw, ['estimated_cost_usd'])!.toFixed(2)}`
          : undefined,
      payload: usageRaw,
    },
    {
      id: 'audit-timestamps',
      row: 'audit',
      stageKey: 'state_checkpoint',
      stageIndex: 2,
      title: 'Run Timestamps',
      subtitle: `Started ${formatShortTimestamp(readString(timestampsRaw, ['pipeline_started', 'started_at'], readString(parsed, ['started_at'])))}`,
      status: normalizeStatus(timestampsRaw.status, checkpointStatus),
      filePath: readString(timestampsRaw, ['file_path', 'path'], `logs/${runId}/timeline.log`),
      metaPrimary: `Checkpoint ${formatShortTimestamp(readString(timestampsRaw, ['last_checkpoint'], readString(stepCheckpoint, ['completed_at'])))}`,
      metaSecondary:
        readNumber(timestampsRaw, ['total_elapsed_sec']) !== null
          ? `${readNumber(timestampsRaw, ['total_elapsed_sec'])}s total`
          : undefined,
      payload: timestampsRaw,
    },
    {
      id: 'audit-outputs',
      row: 'audit',
      stageKey: 'zernio_queue',
      stageIndex: 3,
      title: 'Output File Paths',
      subtitle: Array.isArray(outputsRaw.artifacts_written)
        ? `${outputsRaw.artifacts_written.length} artifacts written`
        : 'Artifact manifest',
      status: normalizeStatus(outputsRaw.status, zernioStatus),
      filePath: readString(outputsRaw, ['file_path', 'path'], `artifacts/${runId}/`),
      metaPrimary: Array.isArray(outputsRaw.pending_artifacts)
        ? `${outputsRaw.pending_artifacts.length} pending`
        : 'Manifest log',
      metaSecondary: readString(stepZernio, ['error_code']) || undefined,
      payload: outputsRaw,
    },
  ];

  const executionNodes = nodes
    .filter((n) => n.row === 'execution')
    .sort((a, b) => a.stageIndex - b.stageIndex);

  const edges: WorkflowEdge[] = [];
  for (let i = 0; i < executionNodes.length - 1; i++) {
    const fromNode = executionNodes[i];
    const toNode = executionNodes[i + 1];
    const edgeStatus: NodeStatus =
      fromNode.status === 'failed' || toNode.status === 'failed'
        ? 'failed'
        : fromNode.status === 'done' && toNode.status === 'done'
          ? 'done'
          : 'pending';
    edges.push({
      id: `edge-${fromNode.id}-to-${toNode.id}`,
      fromNodeId: fromNode.id,
      toNodeId: toNode.id,
      status: edgeStatus,
    });
  }

  const stages: WorkflowStage[] = STAGE_DEFINITIONS.map((def) => {
    const stageNodes = nodes.filter((n) => n.stageKey === def.key);
    const stats = computeStageProgress(stageNodes);
    return {
      key: def.key,
      index: def.index,
      label: def.label,
      ...stats,
    };
  });

  const totals = {
    done: nodes.filter((n) => n.status === 'done').length,
    pending: nodes.filter((n) => n.status === 'pending').length,
    failed: nodes.filter((n) => n.status === 'failed').length,
    totalNodes: nodes.length,
    charactersUsed: charsUsed,
    creditsUsed,
  };

  return {
    runId,
    orchestrator,
    sourceFileName,
    updatedAt,
    stages,
    nodes,
    edges,
    rawState: parsed,
    totals,
  };
}

export function workflowNodeToInspectorItem(
  node: WorkflowNode,
  stageLabel?: string,
): import('../types/pipeline').InspectorItem {
  const durationMs =
    typeof node.payload.duration_ms === 'number'
      ? `${(node.payload.duration_ms / 1000).toFixed(1)}s`
      : node.metaSecondary;
  const chars =
    typeof node.payload.characters_billed === 'number'
      ? node.payload.characters_billed
      : typeof node.payload.elevenlabs_characters === 'number'
        ? node.payload.elevenlabs_characters
        : null;
  const credits =
    typeof node.payload.credits_used === 'number'
      ? node.payload.credits_used
      : typeof node.payload.elevenlabs_credits === 'number'
        ? node.payload.elevenlabs_credits
        : chars;
  const costUsd =
    typeof node.payload.estimated_cost_usd === 'number'
      ? `$${node.payload.estimated_cost_usd.toFixed(2)}`
      : null;

  const costParts: string[] = [];
  if (chars !== null) costParts.push(`${formatCompactNumber(chars)} chars`);
  if (credits !== null) costParts.push(`${formatCompactNumber(credits)} credits`);
  if (costUsd) costParts.push(costUsd);

  const highlights: Array<{ label: string; value: string }> = [
    { label: 'Status', value: node.status === 'done' ? 'Completed ✓' : node.status === 'failed' ? 'Blocked / Failed' : 'Waiting In Queue' },
    { label: 'Stage', value: stageLabel ?? node.stageKey },
  ];
  if (node.metaPrimary) {
    highlights.push({ label: 'Primary Detail', value: node.metaPrimary });
  }
  if (costParts.length > 0) {
    highlights.push({ label: 'Usage / Cost', value: costParts.join(' · ') });
  } else if (durationMs) {
    highlights.push({ label: 'Timing', value: durationMs });
  } else if (typeof node.payload.error_code === 'string') {
    highlights.push({ label: 'Error Code', value: node.payload.error_code });
  }

  return {
    id: node.id,
    title: node.title,
    contextLabel: `${node.row.toUpperCase()} · ${stageLabel ?? node.stageKey}`,
    subtitle: node.subtitle,
    status: node.status,
    filePath: node.filePath,
    durationLabel: durationMs,
    costLabel: costParts.length > 0 ? costParts.join(' · ') : undefined,
    canRetryStep: node.status === 'failed',
    highlights,
    payload: node.payload,
  };
}

export function resolveFailedPipelineStep(graph: ParsedPipelineGraph): ParsedPipelineGraph {
  const nextRaw = structuredClone(graph.rawState);
  nextRaw.status = 'completed';
  nextRaw.updated_at = new Date().toISOString();

  if (isRecord(nextRaw.steps)) {
    for (const [key, stepVal] of Object.entries(nextRaw.steps)) {
      if (isRecord(stepVal)) {
        const st = normalizeStatus(stepVal.status, 'pending');
        if (st === 'failed' || st === 'pending') {
          stepVal.status = 'done';
          stepVal.completed_at = nextRaw.updated_at;
          if (key === 'zernio_queue') {
            delete stepVal.error_code;
            delete stepVal.error_message;
            stepVal.resolved_by = 'human.approve';
            stepVal.output_file = `artifacts/${graph.runId}/zernio_job_receipt.json`;
          }
          if (key === 'publish') {
            delete stepVal.blocked_by;
            stepVal.published_at = nextRaw.updated_at;
          }
        }
      }
    }
  }

  if (isRecord(nextRaw.audit) && isRecord(nextRaw.audit.outputs)) {
    nextRaw.audit.outputs.status = 'done';
    const existing = Array.isArray(nextRaw.audit.outputs.artifacts_written)
      ? nextRaw.audit.outputs.artifacts_written
      : [];
    const pending = Array.isArray(nextRaw.audit.outputs.pending_artifacts)
      ? nextRaw.audit.outputs.pending_artifacts
      : [];
    nextRaw.audit.outputs.artifacts_written = [...existing, ...pending];
    nextRaw.audit.outputs.pending_artifacts = [];
  }

  return parsePipelineStateJson(nextRaw, graph.sourceFileName);
}

export function buildPipelineRunLogs(graph: ParsedPipelineGraph): string[] {
  const lines: string[] = [];
  const execNodes = graph.nodes
    .filter((n) => n.row === 'execution')
    .sort((a, b) => a.stageIndex - b.stageIndex);

  for (const node of execNodes) {
    const timeStr =
      readString(node.payload, ['completed_at', 'failed_at', 'started_at']).match(
        /(\d{2}:\d{2})/,
      )?.[1] ?? '09:42';
    const slug = node.stageKey.replace('_', '.');
    if (node.status === 'done') {
      lines.push(`> ${timeStr} ${slug} ok`);
    } else if (node.status === 'failed') {
      const code = readString(node.payload, ['error_code'], 'ERR');
      lines.push(`> ${timeStr} ${slug} ${code}`);
    } else {
      lines.push(`> ${timeStr} ${slug} queued`);
    }
  }

  return lines;
}

