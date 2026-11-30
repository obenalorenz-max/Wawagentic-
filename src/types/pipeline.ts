export type NodeStatus = 'done' | 'pending' | 'failed';

export type SwimlaneRowId = 'inputs' | 'execution' | 'audit';

export type StageKey =
  | 'script_gen'
  | 'elevenlabs_tts'
  | 'state_checkpoint'
  | 'zernio_queue'
  | 'publish';

export type AppMode = 'ecosystem' | 'pipeline';

export type ActiveView = 'macro' | 'sales' | 'marketing' | 'operations';

export type DepartmentKey = 'sales' | 'marketing' | 'operations';

export type SpotlightBranchId =
  | 'sub-mkt-planner-seo'
  | 'sub-mkt-content-email'
  | 'sub-mkt-social-ads'
  | 'sub-sales-reply-quote'
  | 'sub-sales-qualifier'
  | 'sub-sales-booker-followup'
  | 'sub-ops-inbox-briefer'
  | 'sub-ops-files-router'
  | 'sub-ops-invoice-kpi';

export type SimSpeed = 1 | 2;

export type ToolSpriteId =
  | 'claude'
  | 'crm'
  | 'twilio'
  | 'calendar'
  | 'drive'
  | 'gmail'
  | 'slack'
  | 'sheets'
  | 'jobber'
  | 'stripe'
  | 'notion'
  | 'semrush'
  | 'canva'
  | 'buffer'
  | 'wordpress'
  | 'meta'
  | 'pipedrive'
  | 'brain'
  | 'gbusiness'
  | 'sha256';

export interface MicroAgentSpec {
  id: string;
  name: string;
  department: DepartmentKey;
  targetWidgetId: string;
  tools: [ToolSpriteId, ToolSpriteId];
  status: NodeStatus;
  summary: string;
  filePath: string;
  payload: Record<string, unknown>;
}

export interface SharedFolderEntry {
  id: string;
  path: string;
  label: string;
  files: string[];
  payload: Record<string, unknown>;
}

export interface WorkflowNode {
  id: string;
  row: SwimlaneRowId;
  stageKey: StageKey;
  stageIndex: number;
  title: string;
  subtitle: string;
  status: NodeStatus;
  filePath: string;
  metaPrimary?: string;
  metaSecondary?: string;
  durationLabel?: string;
  costLabel?: string;
  payload: Record<string, unknown>;
}

export interface WorkflowStage {
  key: StageKey;
  index: number;
  label: string;
  progressPercent: number;
  completedCount: number;
  totalCount: number;
  primaryStatus: NodeStatus;
}

export interface WorkflowEdge {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  status: NodeStatus;
}

export interface ParsedPipelineGraph {
  runId: string;
  orchestrator: string;
  sourceFileName: string;
  updatedAt: string;
  stages: WorkflowStage[];
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  rawState: Record<string, unknown>;
  totals: {
    done: number;
    pending: number;
    failed: number;
    totalNodes: number;
    charactersUsed: number | null;
    creditsUsed: number | null;
  };
}

export interface CanvasTransform {
  x: number;
  y: number;
  scale: number;
}

export type BusinessPeriod = 'today' | '7d' | '30d';

export interface InspectorItem {
  id: string;
  title: string;
  contextLabel: string;
  subtitle: string;
  status: NodeStatus;
  filePath: string;
  durationLabel?: string;
  costLabel?: string;
  canRetryStep?: boolean;
  canApproveGate?: boolean;
  highlights?: Array<{ label: string; value: string }>;
  payload: Record<string, unknown>;
}
