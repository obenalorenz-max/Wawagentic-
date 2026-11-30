export const SAMPLE_STATE_FILENAME = 'test_explainer_001_state.json';

export const SAMPLE_PIPELINE_STATE: Record<string, unknown> = {
  run_id: 'test_explainer_001',
  orchestrator: 'wawagentic_explainer_orchestrator.py',
  schema_version: '1.4.0',
  status: 'partial_failure',
  started_at: '2026-11-29T09:41:12Z',
  updated_at: '2026-11-29T09:42:48Z',
  state_file_path: 'runs/test_explainer_001/test_explainer_001_state.json',
  inputs: {
    topic_brief: {
      status: 'done',
      file_path: 'inputs/test_explainer_001/topic_brief.yaml',
      topic: 'How Autonomous Retrieval Agents Index Multimodal Docs',
      target_audience: 'AI Systems Engineers',
      tone: 'Crisp, technical, zero fluff',
      target_duration_sec: 75,
      key_points: [
        'Chunking vs. late-interaction visual embeddings',
        'Hybrid lexical + dense vector reranking',
        'Deterministic state checkpoints for long-running jobs',
      ],
    },
    script_markdown: {
      status: 'done',
      file_path: 'artifacts/test_explainer_001/script.md',
      word_count: 294,
      character_count: 1842,
      reading_time_sec: 74,
      sections: ['hook', 'problem_statement', 'architecture_walkthrough', 'cta'],
    },
    voice_config: {
      status: 'done',
      file_path: 'configs/voices/wawagentic_narrator_v2.json',
      provider: 'elevenlabs',
      voice_id: 'EXAVITQu4vr4xnSDxMaL',
      voice_name: 'Sarah - Technical Narrator',
      model_id: 'eleven_multilingual_v2',
      output_format: 'mp3_44100_128',
      voice_settings: {
        stability: 0.58,
        similarity_boost: 0.82,
        style: 0.14,
        use_speaker_boost: true,
      },
    },
  },
  steps: {
    script_gen: {
      status: 'done',
      agent: 'ScriptWriterAgent',
      model: 'gemini-2.5-pro',
      started_at: '2026-11-29T09:41:13Z',
      completed_at: '2026-11-29T09:41:29Z',
      duration_ms: 16240,
      tokens_input: 1420,
      tokens_output: 618,
      output_file: 'artifacts/test_explainer_001/script.md',
    },
    elevenlabs_tts: {
      status: 'done',
      provider: 'elevenlabs',
      voice_id: 'EXAVITQu4vr4xnSDxMaL',
      model_id: 'eleven_multilingual_v2',
      started_at: '2026-11-29T09:41:30Z',
      completed_at: '2026-11-29T09:41:56Z',
      duration_ms: 26110,
      characters_billed: 1842,
      credits_used: 1842,
      audio_duration_sec: 73.4,
      sample_rate_hz: 44100,
      output_file: 'artifacts/test_explainer_001/narration_raw.mp3',
    },
    state_checkpoint: {
      status: 'done',
      checkpoint_id: 'chk_001_post_tts',
      started_at: '2026-11-29T09:41:56Z',
      completed_at: '2026-11-29T09:41:57Z',
      duration_ms: 142,
      sha256: '9f84c2b10e48d2a773c41e19b6588a41e092a117',
      bytes_written: 4820,
      output_file: 'runs/test_explainer_001/test_explainer_001_state.json',
    },
    zernio_queue: {
      status: 'failed',
      worker: 'zernio_enqueue_task',
      started_at: '2026-11-29T09:41:58Z',
      failed_at: '2026-11-29T09:42:48Z',
      duration_ms: 50012,
      attempt: 3,
      max_attempts: 3,
      error_code: 'ZERNIO_AUTH_401',
      error_message: 'Zernio API rejected upload token: bearer session expired at 09:40:00Z',
      queue_payload_file: 'artifacts/test_explainer_001/zernio_payload.json',
      output_file: 'logs/test_explainer_001/zernio_error.json',
    },
    publish: {
      status: 'pending',
      target_platforms: ['youtube', 'linkedin'],
      scheduled_window: '2026-11-29T16:00:00Z',
      blocked_by: 'zernio_queue',
      output_file: 'artifacts/test_explainer_001/publish_receipt.json',
    },
  },
  audit: {
    usage: {
      status: 'done',
      elevenlabs_characters: 1842,
      elevenlabs_credits: 1842,
      llm_total_tokens: 2038,
      estimated_cost_usd: 0.34,
      file_path: 'logs/test_explainer_001/usage_ledger.json',
    },
    timestamps: {
      status: 'done',
      pipeline_started: '2026-11-29T09:41:12Z',
      last_checkpoint: '2026-11-29T09:41:57Z',
      last_event: '2026-11-29T09:42:48Z',
      total_elapsed_sec: 96,
      file_path: 'logs/test_explainer_001/timeline.log',
    },
    outputs: {
      status: 'failed',
      artifacts_written: [
        'artifacts/test_explainer_001/script.md',
        'artifacts/test_explainer_001/narration_raw.mp3',
        'runs/test_explainer_001/test_explainer_001_state.json',
      ],
      pending_artifacts: [
        'artifacts/test_explainer_001/zernio_job_receipt.json',
        'artifacts/test_explainer_001/publish_receipt.json',
      ],
      file_path: 'artifacts/test_explainer_001/',
    },
  },
};

export const DEFAULT_GENERATED_SCRIPT_MD = `# How Autonomous Retrieval Agents Index Multimodal Docs

## 01. Hook (0:00 - 0:12)
Most retrieval pipelines drop tables, diagrams, and charts before indexing even begins. Here is how WAWAGENTIC preserves visual and text context in one pass.

## 02. Problem Statement (0:12 - 0:30)
Standard text chunkers slice PDFs blindly, breaking multi-column layouts and stripping crucial metrics from schematics.

## 03. Architecture Walkthrough (0:30 - 0:58)
1. Late-interaction visual embeddings keep page layout intact.
2. Hybrid lexical + dense vector reranking boosts exact-match precision.
3. Deterministic state checkpoints let long runs resume without burning duplicate credits.

## 04. Call To Action (0:58 - 1:14)
Download the reference WAWAGENTIC pipeline state JSON and try replaying checkpointed runs today.`;
