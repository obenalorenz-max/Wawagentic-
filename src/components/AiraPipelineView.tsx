import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  ArrowUpRight,
  Database,
  Folder,
  Maximize2,
  Minus,
  Plus,
  Upload,
} from 'lucide-react';
import type {
  CanvasTransform,
  InspectorItem,
  NodeStatus,
  ParsedPipelineGraph,
  SimSpeed,
  ToolSpriteId,
  WorkflowNode,
} from '../types/pipeline';
import {
  buildPipelineRunLogs,
  clampZoom,
  computeFitTransform,
  workflowNodeToInspectorItem,
} from '../utils/pipelineParser';
import { TierBadge, type BrainTier } from './AgentBadge';
import { StatusBadge } from './StatusBadge';
import {
  ClaudeMascotSprite,
  HumanAvatarSprite,
  ToolSpriteBadge,
} from './ToolSprites';

interface AiraPipelineViewProps {
  graph: ParsedPipelineGraph;
  selectedNodeId: string | null;
  isSimRunning: boolean;
  simSpeed: SimSpeed;
  onSelectNode: (node: WorkflowNode) => void;
  onInspectItem: (item: InspectorItem) => void;
  onRetryFailedStep: () => void;
  onFileDropped: (file: File) => void;
}

type StatusFilter = 'all' | NodeStatus;

const BOARD_WIDTH = 1524;
const BOARD_HEIGHT = 766;

const FADER_STATES = [
  [68, 42, 58, 82],
  [52, 74, 62, 76],
  [60, 58, 78, 66],
];

const INPUT_TOPS = [16, 72, 128] as const;
const INPUT_CARD_HEIGHT = 50;

const EXEC_TOPS = [194, 241, 288, 335, 382] as const;
const EXEC_CARD_HEIGHT = 42;

const AUDIT_TOPS = [440, 496, 552] as const;
const AUDIT_CARD_HEIGHT = 50;

const EXEC_META_MAP: Record<string, { tier: BrainTier; tool: ToolSpriteId; stepNo: string }> = {
  script_gen: { tier: 'HYD', tool: 'claude', stepNo: '01' },
  elevenlabs_tts: { tier: 'NEON', tool: 'brain', stepNo: '02' },
  state_checkpoint: { tier: 'ORCH', tool: 'sha256', stepNo: '03' },
  zernio_queue: { tier: 'NEON', tool: 'buffer', stepNo: '04' },
  publish: { tier: 'NEON', tool: 'slack', stepNo: '05' },
};

const INPUT_TOOLS: ToolSpriteId[] = ['notion', 'wordpress', 'brain'];
const AUDIT_TOOLS: ToolSpriteId[] = ['sheets', 'calendar', 'drive'];

// Generate crisp 20-tooth involute gear path (matching Tier1MacroCanvas)
function buildGearPath(cx: number, cy: number, teeth: number, rOuter: number, rInner: number): string {
  const step = (Math.PI * 2) / teeth;
  const parts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.82;

    const p0 = `${(cx + Math.cos(a0) * rInner).toFixed(2)} ${(cy + Math.sin(a0) * rInner).toFixed(2)}`;
    const p1 = `${(cx + Math.cos(a1) * rOuter).toFixed(2)} ${(cy + Math.sin(a1) * rOuter).toFixed(2)}`;
    const p2 = `${(cx + Math.cos(a2) * rOuter).toFixed(2)} ${(cy + Math.sin(a2) * rOuter).toFixed(2)}`;
    const p3 = `${(cx + Math.cos(a3) * rInner).toFixed(2)} ${(cy + Math.sin(a3) * rInner).toFixed(2)}`;
    const p4 = `${(cx + Math.cos(a4) * rInner).toFixed(2)} ${(cy + Math.sin(a4) * rInner).toFixed(2)}`;

    parts.push(i === 0 ? `M ${p0}` : `L ${p0}`);
    parts.push(`L ${p1} L ${p2} L ${p3} L ${p4}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

export function AiraPipelineView({
  graph,
  selectedNodeId,
  isSimRunning,
  simSpeed,
  onSelectNode,
  onInspectItem,
  onRetryFailedStep,
  onFileDropped,
}: AiraPipelineViewProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState<CanvasTransform>({ x: 18, y: 12, scale: 0.88 });
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const dragDepthRef = useRef(0);
  const panOriginRef = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const [filter, setFilter] = useState<StatusFilter>('all');
  const [tick, setTick] = useState(0);
  const [retryShockwave, setRetryShockwave] = useState(false);

  const gearPath = useMemo(() => buildGearPath(70, 70, 20, 62, 52), []);

  useEffect(() => {
    if (!isSimRunning) return;
    const intervalMs = simSpeed === 2 ? 750 : 1400;
    const id = window.setInterval(() => setTick((t) => t + 1), intervalMs);
    return () => window.clearInterval(id);
  }, [isSimRunning, simSpeed]);

  const fitToViewport = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setTransform(computeFitTransform(rect.width, rect.height, BOARD_WIDTH, BOARD_HEIGHT));
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const updateFit = () => {
      if (!hasUserInteracted) fitToViewport();
    };
    updateFit();
    const observer = new ResizeObserver(updateFit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [fitToViewport, hasUserInteracted]);

  const handleZoomBy = (delta: number) => {
    setHasUserInteracted(true);
    setTransform((prev) => {
      const nextScale = clampZoom(prev.scale + delta);
      const el = viewportRef.current;
      if (!el) return { ...prev, scale: nextScale };
      const rect = el.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: Math.round(cx - (cx - prev.x) * ratio),
        y: Math.round(cy - (cy - prev.y) * ratio),
      };
    });
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsPanning(true);
    setHasUserInteracted(true);
    panOriginRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: transform.x,
      startY: transform.y,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const origin = panOriginRef.current;
    if (!origin) return;
    const dx = e.clientX - origin.pointerX;
    const dy = e.clientY - origin.pointerY;
    setTransform((prev) => ({ ...prev, x: origin.startX + dx, y: origin.startY + dy }));
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!panOriginRef.current) return;
    panOriginRef.current = null;
    setIsPanning(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    setHasUserInteracted(true);
    const { deltaX, deltaY, ctrlKey, metaKey } = e;
    if (ctrlKey || metaKey) {
      e.preventDefault();
      handleZoomBy(deltaY < 0 ? 0.08 : -0.08);
      return;
    }
    setTransform((prev) => ({
      ...prev,
      x: prev.x - deltaX,
      y: prev.y - deltaY,
    }));
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current += 1;
    setIsDragOver(true);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileDropped(file);
  };

  const inputsRow = useMemo(() => graph.nodes.filter((n) => n.row === 'inputs'), [graph.nodes]);
  const execRow = useMemo(
    () =>
      graph.nodes
        .filter((n) => n.row === 'execution')
        .sort((a, b) => a.stageIndex - b.stageIndex),
    [graph.nodes],
  );
  const auditRow = useMemo(() => graph.nodes.filter((n) => n.row === 'audit'), [graph.nodes]);

  const pipelineLogs = useMemo(() => buildPipelineRunLogs(graph), [graph]);
  const hasFailure = graph.totals.failed > 0;
  const failedNode = execRow.find((n) => n.status === 'failed') ?? graph.nodes.find((n) => n.status === 'failed');
  const failedErrorCode =
    typeof failedNode?.payload.error_code === 'string'
      ? failedNode.payload.error_code
      : 'STEP_FAILED';

  const usageNode = auditRow.find((n) => n.id === 'audit-usage');
  const timestampsNode = auditRow.find((n) => n.id === 'audit-timestamps');
  const outputsNode = auditRow.find((n) => n.id === 'audit-outputs');

  const estimatedCost =
    typeof usageNode?.payload.estimated_cost_usd === 'number'
      ? `$${usageNode.payload.estimated_cost_usd.toFixed(2)}`
      : 'Metered';
  const elapsedSec =
    typeof timestampsNode?.payload.total_elapsed_sec === 'number'
      ? `${timestampsNode.payload.total_elapsed_sec}s`
      : '—';
  const writtenCount = Array.isArray(outputsNode?.payload.artifacts_written)
    ? outputsNode.payload.artifacts_written.length
    : graph.totals.done;
  const completionPct = Math.round((graph.totals.done / Math.max(1, graph.totals.totalNodes)) * 100);

  const inputsDone = inputsRow.filter((n) => n.status === 'done').length;
  const execDone = execRow.filter((n) => n.status === 'done').length;
  const auditDone = auditRow.filter((n) => n.status === 'done').length;

  const faderHeights = FADER_STATES[tick % FADER_STATES.length];
  const activeTray = tick % 3;
  const packetDur = simSpeed === 2 ? '1.2s' : '2.4s';
  const latestLog = pipelineLogs[pipelineLogs.length - 1] ?? '> 09:42 pipeline ready';

  const inspectFullState = () => {
    onInspectItem({
      id: 'pipeline-raw-state',
      title: `${graph.orchestrator} · ${graph.sourceFileName}`,
      contextLabel: 'Aira Python Pipeline · Full State JSON',
      subtitle: `run_id: ${graph.runId} · ${graph.totals.done}/${graph.totals.totalNodes} nodes done`,
      status: hasFailure ? 'failed' : graph.totals.pending > 0 ? 'pending' : 'done',
      filePath: `runs/${graph.runId}/${graph.sourceFileName}`,
      canRetryStep: hasFailure,
      highlights: [
        { label: 'Run ID', value: graph.runId },
        { label: 'Progress', value: `${graph.totals.done} / ${graph.totals.totalNodes} Done` },
        {
          label: 'ElevenLabs Credits',
          value: graph.totals.creditsUsed ? graph.totals.creditsUsed.toLocaleString() : '—',
        },
        { label: 'Health', value: hasFailure ? failedErrorCode : 'All Stages Clear ✓' },
      ],
      payload: graph.rawState,
    });
  };

  const inspectPipelineLogs = () => {
    onInspectItem({
      id: 'pipeline-live-logs',
      title: 'Pipeline Run Log',
      contextLabel: `${graph.orchestrator} · Audit Trail`,
      subtitle: `${pipelineLogs.length} recorded stage transitions for ${graph.runId}`,
      status: hasFailure ? 'failed' : 'done',
      filePath: `logs/${graph.runId}/timeline.log`,
      canRetryStep: hasFailure,
      highlights: [
        { label: 'Latest Event', value: latestLog },
        { label: 'Elapsed', value: elapsedSec },
        { label: 'Artifacts Written', value: `${writtenCount} files` },
        { label: 'Status', value: hasFailure ? failedErrorCode : 'Completed ✓' },
      ],
      payload: {
        run_id: graph.runId,
        orchestrator: graph.orchestrator,
        logs: pipelineLogs,
      },
    });
  };

  const handleGateClick = () => {
    if (hasFailure) {
      setRetryShockwave(true);
      window.setTimeout(() => setRetryShockwave(false), 900);
      onRetryFailedStep();
    } else {
      inspectFullState();
    }
  };

  const selectNodeById = (id: string) => {
    const found = graph.nodes.find((n) => n.id === id);
    if (found) onSelectNode(found);
  };

  return (
    <div
      ref={viewportRef}
      data-testid="aira-pipeline-view"
      data-zoom={Math.round(transform.scale * 100)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative flex-1 overflow-hidden canvas-dot-grid select-none ${
        isPanning ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <div
        style={{
          width: `${BOARD_WIDTH}px`,
          height: `${BOARD_HEIGHT}px`,
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
          transformOrigin: '0 0',
        }}
        className="relative"
      >
        {/* ================================================================
            ORTHOGONAL HIERARCHICAL BRACKET TREE & TELEMETRY BUS SVG LAYER
            (Exact visual twin of Tier1MacroCanvas / Business Ecosystem)
           ================================================================ */}
        <svg
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
          className="absolute inset-0 pointer-events-none z-0"
          aria-hidden="true"
        >
          {/* Col 1 Vertical Connector: OWNER GATE -> AIRA ORCHESTRATOR */}
          <path
            id="pipe-gate-to-orch"
            d="M 144 180 L 144 249"
            fill="none"
            stroke={hasFailure ? '#EF4444' : '#10B981'}
            strokeWidth="2.2"
            strokeDasharray="6 4"
            className="anim-dash-flow"
          />
          <circle r="4.5" fill={hasFailure ? '#EF4444' : '#10B981'}>
            <animateMotion dur={packetDur} repeatCount="indefinite">
              <mpath href="#pipe-gate-to-orch" />
            </animateMotion>
          </circle>

          {/* Col 1 -> Col 2 Horizontal Connector: AIRA ORCHESTRATOR -> PYTHON ENGINE */}
          <path
            id="pipe-orch-to-engine"
            d="M 268 309 L 324 309"
            fill="none"
            stroke="#6366F1"
            strokeWidth="2.4"
            strokeDasharray="6 4"
            className="anim-dash-flow"
          />
          <circle r="4.5" fill="#6366F1" stroke="#FFFFFF" strokeWidth="1">
            <animateMotion dur={packetDur} repeatCount="indefinite">
              <mpath href="#pipe-orch-to-engine" />
            </animateMotion>
          </circle>

          {/* Col 2 -> Col 3 Orthogonal Distribution Bracket into 01 INPUTS, 02 EXECUTION, 03 AUDIT */}
          <path
            id="pipe-eng-to-inputs"
            d="M 528 309 L 556 309 L 556 97 L 584 97"
            fill="none"
            stroke="#EC4899"
            strokeWidth="2.2"
            strokeDasharray="6 4"
            className="anim-dash-flow"
          />
          <circle r="4.5" fill="#EC4899" stroke="#FFFFFF" strokeWidth="1">
            <animateMotion dur={packetDur} repeatCount="indefinite">
              <mpath href="#pipe-eng-to-inputs" />
            </animateMotion>
          </circle>

          <path
            id="pipe-eng-to-exec"
            d="M 528 309 L 584 309"
            fill="none"
            stroke={hasFailure ? '#EF4444' : '#F97316'}
            strokeWidth="2.2"
            strokeDasharray="6 4"
            className="anim-dash-flow"
          />
          <circle r="4.5" fill={hasFailure ? '#EF4444' : '#F97316'} stroke="#FFFFFF" strokeWidth="1">
            <animateMotion dur={packetDur} begin="0.35s" repeatCount="indefinite">
              <mpath href="#pipe-eng-to-exec" />
            </animateMotion>
          </circle>

          <path
            id="pipe-eng-to-audit"
            d="M 528 309 L 556 309 L 556 521 L 584 521"
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.2"
            strokeDasharray="6 4"
            className="anim-dash-flow"
          />
          <circle r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1">
            <animateMotion dur={packetDur} begin="0.7s" repeatCount="indefinite">
              <mpath href="#pipe-eng-to-audit" />
            </animateMotion>
          </circle>
          <circle cx="556" cy="309" r="4.5" fill="#1F2937" stroke="#FFFFFF" strokeWidth="1.5" />

          {/* Col 3 -> Col 4 Orthogonal Sub-Brackets: 01 INPUTS -> 3 Pink JSON Input Nodes */}
          {inputsRow.slice(0, 3).map((node, idx) => {
            const cy = INPUT_TOPS[idx] + INPUT_CARD_HEIGHT / 2;
            const d = `M 958 97 L 980 97 L 980 ${cy} L 1004 ${cy}`;
            const pid = `pipe-sub-inp-${idx}`;
            return (
              <g key={node.id}>
                <path
                  id={pid}
                  d={d}
                  fill="none"
                  stroke="#EC4899"
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                  className="anim-dash-flow-slow"
                />
                <circle r="3.5" fill="#EC4899">
                  <animateMotion dur={packetDur} begin={`${idx * 0.25}s`} repeatCount="indefinite">
                    <mpath href={`#${pid}`} />
                  </animateMotion>
                </circle>
              </g>
            );
          })}
          <circle cx="980" cy="97" r="3.5" fill="#EC4899" />

          {/* Col 3 -> Col 4 Orthogonal Sub-Brackets: 02 EXECUTION -> 5 Orange/Status Execution Nodes */}
          {execRow.slice(0, 5).map((node, idx) => {
            const cy = EXEC_TOPS[idx] + EXEC_CARD_HEIGHT / 2;
            const d = `M 958 309 L 980 309 L 980 ${cy} L 1004 ${cy}`;
            const pid = `pipe-sub-exec-${idx}`;
            const strokeColor =
              node.status === 'failed'
                ? '#EF4444'
                : node.status === 'pending'
                  ? '#9CA3AF'
                  : '#F97316';
            return (
              <g key={node.id}>
                <path
                  id={pid}
                  d={d}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                  className={node.status === 'pending' ? '' : 'anim-dash-flow-slow'}
                />
                {node.status !== 'pending' && (
                  <circle r="3.5" fill={strokeColor}>
                    <animateMotion dur={packetDur} begin={`${idx * 0.22}s`} repeatCount="indefinite">
                      <mpath href={`#${pid}`} />
                    </animateMotion>
                  </circle>
                )}
              </g>
            );
          })}
          <circle cx="980" cy="309" r="3.5" fill={hasFailure ? '#EF4444' : '#F97316'} />

          {/* Col 3 -> Col 4 Orthogonal Sub-Brackets: 03 AUDIT -> 3 Blue JSON Audit Nodes */}
          {auditRow.slice(0, 3).map((node, idx) => {
            const cy = AUDIT_TOPS[idx] + AUDIT_CARD_HEIGHT / 2;
            const d = `M 958 521 L 980 521 L 980 ${cy} L 1004 ${cy}`;
            const pid = `pipe-sub-aud-${idx}`;
            const strokeColor = node.status === 'failed' ? '#EF4444' : '#2563EB';
            return (
              <g key={node.id}>
                <path
                  id={pid}
                  d={d}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                  className="anim-dash-flow-slow"
                />
                <circle r="3.5" fill={strokeColor}>
                  <animateMotion dur={packetDur} begin={`${idx * 0.25}s`} repeatCount="indefinite">
                    <mpath href={`#${pid}`} />
                  </animateMotion>
                </circle>
              </g>
            );
          })}
          <circle cx="980" cy="521" r="3.5" fill="#2563EB" />

          {/* Engine -> Bottom Summary Strip Connector */}
          <path
            id="pipe-dock-summary"
            d="M 426 439 L 426 632"
            fill="none"
            stroke="#1F2937"
            strokeWidth="2"
            strokeDasharray="5 5"
            className="anim-dash-flow"
          />
          <circle r="3.8" fill={hasFailure ? '#EF4444' : '#10B981'}>
            <animateMotion dur={packetDur} repeatCount="indefinite">
              <mpath href="#pipe-dock-summary" />
            </animateMotion>
          </circle>
        </svg>

        {/* ================================================================
            COLUMN 1 (FAR LEFT): OWNER RETRY GATE & AIRA ORCHESTRATOR STACK
           ================================================================ */}
        <div style={{ left: 20, top: 64, width: 248 }} className="absolute z-10">
          <div className="mx-auto w-12 h-2 bg-[#1F2937] rounded-t-md" aria-hidden="true" />
          <button
            type="button"
            onClick={handleGateClick}
            data-testid="pipeline-owner-gate"
            className="relative w-full bg-white rounded-[16px] border-2 border-[#1F2937] px-3 py-3 hardware-card-interactive flex flex-col gap-2 text-left cursor-pointer"
          >
            <span className="absolute -top-2 -right-2 inline-flex items-center justify-center">
              {(hasFailure || retryShockwave) && (
                <span
                  className={`absolute w-5 h-5 rounded-full anim-radar-pulse ${
                    hasFailure ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                  }`}
                />
              )}
              <span
                className={`relative w-4 h-4 rounded-full border-2 border-white shadow-xs ${
                  hasFailure ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                }`}
              />
            </span>

            <div className="flex items-center gap-2 min-w-0">
              <span className="w-5 h-5 rounded bg-[#1F2937] text-white font-mono text-[10px] font-extrabold inline-flex items-center justify-center shrink-0">
                A
              </span>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#111827] truncate">
                OWNER GATE · {hasFailure ? 'RETRY' : 'CLEAR'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <HumanAvatarSprite className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <div className="font-sans text-[10px] font-bold uppercase tracking-[0.04em] text-[#6B7280] truncate">
                    {hasFailure ? failedErrorCode : 'PIPELINE HEALTH'}
                  </div>
                  <div className="font-sans text-[11px] font-extrabold uppercase tracking-[0.03em] text-[#111827]">
                    {hasFailure ? 'RETRY AUTH / OK' : 'ALL DONE ✓'}
                  </div>
                </div>
              </div>
              <span
                className={`font-sans text-[10px] font-extrabold px-2 py-0.5 rounded-md border shrink-0 ${
                  hasFailure
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                    : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                }`}
              >
                {hasFailure ? 'FIX' : 'CLEAR'}
              </span>
            </div>
          </button>
        </div>

        {/* Bottom Card in Col 1: AIRA ORCHESTRATOR */}
        <button
          type="button"
          onClick={inspectFullState}
          data-testid="pipeline-orchestrator-card"
          style={{ left: 20, top: 249, width: 248, height: 120 }}
          className="absolute z-10 bg-white rounded-[16px] border-2 border-[#6366F1] px-3.5 py-3 hardware-card-interactive flex flex-col justify-between text-left cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-5 h-5 rounded bg-[#4F46E5] text-white font-mono text-[10px] font-extrabold inline-flex items-center justify-center shrink-0">
                P
              </span>
              <span className="font-sans text-xs font-black uppercase tracking-[0.03em] text-[#111827] truncate">
                AIRA ORCHESTRATOR
              </span>
            </div>
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                hasFailure ? 'bg-[#EF4444]' : 'bg-[#10B981]'
              }`}
              aria-hidden="true"
            />
          </div>

          <div className="font-mono text-[10.5px] font-semibold text-[#4338CA] truncate">
            {graph.orchestrator}
          </div>

          <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-[#EEF2FF] border border-[#C7D2FE] font-sans text-[10px] font-bold text-[#3730A3]">
            <span>01 INP → 02 RUN → 03 AUDIT</span>
          </div>
        </button>

        {/* ================================================================
            COLUMN 2 (CENTRAL WORKER): PYTHON ENGINE GEAR
           ================================================================ */}
        <div
          style={{ left: 324, top: 179, width: 204, height: 260 }}
          className="absolute z-20 flex flex-col items-center justify-between"
        >
          <button
            type="button"
            onClick={inspectFullState}
            data-testid="pipeline-engine-badge"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-[1.5px] border-[#1F2937] shadow-xs whitespace-nowrap hover:bg-[#F9FAFB] cursor-pointer"
          >
            <span className="w-4 h-4 rounded bg-[#1F2937] text-white font-mono text-[9px] font-extrabold inline-flex items-center justify-center">
              E
            </span>
            <span className="font-sans text-[10.5px] font-black text-[#111827] tracking-[0.02em]">
              PYTHON · MAIN ENGINE
            </span>
          </button>

          <div className="relative w-[192px] h-[192px] flex items-center justify-center">
            <button
              type="button"
              onClick={() => selectNodeById('exec-script-gen')}
              aria-label="Inspect Script Gen step"
              className="absolute top-0 left-0 z-20 cursor-pointer rounded-md transition-transform hover:scale-110"
            >
              <ToolSpriteBadge id="claude" size="md" title="Script Gen (Gemini)" />
            </button>
            <button
              type="button"
              onClick={() => selectNodeById('exec-elevenlabs-tts')}
              aria-label="Inspect ElevenLabs TTS step"
              className="absolute top-0 right-0 z-20 cursor-pointer rounded-md transition-transform hover:scale-110"
            >
              <ToolSpriteBadge id="brain" size="md" title="ElevenLabs Voice TTS" />
            </button>
            <button
              type="button"
              onClick={() => selectNodeById('exec-state-checkpoint')}
              aria-label="Inspect State Checkpoint step"
              className="absolute bottom-0 left-0 z-20 cursor-pointer rounded-md transition-transform hover:scale-110"
            >
              <ToolSpriteBadge id="sha256" size="md" title="SHA-256 Checkpoint" />
            </button>
            <button
              type="button"
              onClick={() => selectNodeById('exec-zernio-queue')}
              aria-label="Inspect Zernio Queue step"
              className="absolute bottom-0 right-0 z-20 cursor-pointer rounded-md transition-transform hover:scale-110"
            >
              <ToolSpriteBadge id="buffer" size="md" title="Zernio Queue & Publish" />
            </button>

            <button
              type="button"
              onClick={inspectFullState}
              aria-label="Inspect full pipeline state JSON"
              className="relative w-[144px] h-[144px] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-full transition-transform hover:scale-[1.03]"
            >
              <svg
                viewBox="0 0 140 140"
                className={`w-[136px] h-[136px] ${
                  hasFailure ? 'anim-gear-spin' : 'anim-gear-spin-fast'
                }`}
                aria-hidden="true"
              >
                <path
                  d={gearPath}
                  fill="#FFFFFF"
                  stroke="#1F2937"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="absolute w-[88px] h-[88px] rounded-full bg-white border-[1.8px] border-[#1F2937] flex flex-col items-center justify-center shadow-xs">
                <ClaudeMascotSprite pulse={!hasFailure} />
                <span className="font-sans text-[9px] font-black tracking-[0.06em] text-[#111827] mt-0.5 uppercase">
                  AIRA PY
                </span>
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={inspectFullState}
            className="px-2.5 py-0.5 rounded-full bg-[#F3F4F6] border border-[#D1D5DB] hover:bg-[#E5E7EB] font-sans text-[10.5px] font-bold text-[#374151] whitespace-nowrap shadow-2xs cursor-pointer"
          >
            {graph.sourceFileName}
          </button>
        </div>

        {/* ================================================================
            COLUMN 3 (3 STACKED PIPELINE MODULES):
            01 INPUTS & ASSETS · 02 AGENT EXECUTION · 03 LOGS & AUDIT
           ================================================================ */}

        {/* MODULE 01 (Top · Pink #EC4899): INPUTS & ASSETS */}
        <section
          aria-label="01 Inputs and Assets"
          style={{ left: 584, top: 16, width: 374, height: 162 }}
          className="absolute z-10 bg-white rounded-[16px] border-2 border-[#EC4899] px-3.5 py-2.5 hardware-card-interactive flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => selectNodeById('input-topic-brief')}
              className="text-left group cursor-pointer min-w-0"
            >
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="w-3 h-3 rounded-full bg-[#EC4899] shrink-0" aria-hidden="true" />
                <span className="font-sans text-[18px] font-black uppercase tracking-[0.04em] leading-none text-[#111827]">
                  01 INPUTS &amp; ASSETS
                </span>
              </div>
              <div className="font-sans text-[11px] font-semibold text-[#4B5563] pl-5 mt-0.5 truncate">
                Topic brief, Script (.md) &amp; Voice config
              </div>
            </button>
            <span className="font-sans text-[10px] font-extrabold uppercase tracking-[0.04em] px-2 py-0.5 rounded-md bg-[#FDF2F8] border border-[#F9A8D4] text-[#BE185D] whitespace-nowrap shrink-0 mt-0.5 tabular-nums">
              {inputsDone}/{inputsRow.length} READY
            </span>
          </div>

          {/* 4-Channel Voice & Script Prep Fader Sprite */}
          <button
            type="button"
            onClick={() => selectNodeById('input-voice-config')}
            aria-label="Inspect Voice Config parameters"
            className="w-full h-[60px] rounded-xl bg-[#FDF2F8] border border-[#FBCFE8] px-4 py-1 flex items-center justify-center cursor-pointer"
          >
            <svg viewBox="0 0 260 88" className="w-full h-full" aria-hidden="true">
              <line x1="22" y1="76" x2="238" y2="76" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
              {[0, 1, 2, 3].map((ch) => {
                const cx = 44 + ch * 57;
                const pct = faderHeights[ch];
                const knobY = 54 - (pct / 100) * 38;
                return (
                  <g key={ch}>
                    <rect
                      x={cx - 12}
                      y={6}
                      width="24"
                      height="56"
                      rx="12"
                      fill="#FFFFFF"
                      stroke="#1F2937"
                      strokeWidth="1.6"
                    />
                    <line
                      x1={cx}
                      y1={knobY + 7}
                      x2={cx + 8}
                      y2={76}
                      stroke="#1F2937"
                      strokeWidth="1.6"
                      style={{ transition: 'all 500ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}
                    />
                    <rect
                      x={cx - 9}
                      y={knobY}
                      width="18"
                      height="14"
                      rx="4"
                      fill={ch % 2 === 0 ? '#F9A8D4' : '#EC4899'}
                      stroke="#1F2937"
                      strokeWidth="1.6"
                      style={{ transition: 'all 500ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}
                    />
                    <circle cx={cx + 8} cy={76} r="4.5" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.8" />
                  </g>
                );
              })}
            </svg>
          </button>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {inputsRow.slice(0, 3).map((node, idx) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onSelectNode(node)}
                  aria-label={`Inspect ${node.title}`}
                  className="cursor-pointer rounded-md transition-transform hover:scale-110"
                >
                  <ToolSpriteBadge id={INPUT_TOOLS[idx] ?? 'notion'} title={node.title} />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {inputsRow.map((node) => (
                <span
                  key={node.id}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    node.status === 'done'
                      ? 'bg-[#EC4899]'
                      : node.status === 'failed'
                        ? 'bg-[#EF4444]'
                        : 'bg-white border-2 border-[#1F2937]'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* MODULE 02 (Middle · Orange #F97316): AGENT EXECUTION FLOW */}
        <section
          aria-label="02 Agent Execution Flow"
          style={{ left: 584, top: 194, width: 374, height: 230 }}
          className={`absolute z-10 bg-white rounded-[16px] border-2 px-3.5 py-2.5 hardware-card-interactive flex flex-col justify-between ${
            hasFailure ? 'border-[#EF4444]' : 'border-[#F97316]'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => onSelectNode(failedNode ?? execRow[0])}
              className="text-left group cursor-pointer min-w-0"
            >
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span
                  className={`w-3 h-3 rounded-full shrink-0 ${
                    hasFailure ? 'bg-[#EF4444]' : 'bg-[#F97316]'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-sans text-[18px] font-black uppercase tracking-[0.04em] leading-none text-[#111827]">
                  02 AGENT EXECUTION
                </span>
              </div>
              <div className="font-sans text-[11px] font-semibold text-[#4B5563] pl-5 mt-0.5 truncate">
                Script → ElevenLabs → Checkpoint → Publish
              </div>
            </button>
            <button
              type="button"
              onClick={() => onSelectNode(failedNode ?? execRow[0])}
              className={`font-sans text-[10px] font-extrabold uppercase tracking-[0.04em] px-2 py-0.5 rounded-md border whitespace-nowrap shrink-0 mt-0.5 tabular-nums cursor-pointer ${
                hasFailure
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                  : 'bg-[#FFF7ED] border-[#FDBA74] text-[#C2410C]'
              }`}
            >
              {hasFailure ? `${graph.totals.failed} FAILED` : `${execDone}/${execRow.length} DONE`}
            </button>
          </div>

          {/* S-Curve Mechanical Conveyor Belt Sprite */}
          <button
            type="button"
            onClick={() => onSelectNode(failedNode ?? execRow[0])}
            aria-label="Inspect active pipeline execution stage"
            className="w-full h-[72px] rounded-xl bg-[#FFF7ED] border border-[#FED7AA] px-3 py-1 flex items-center justify-center cursor-pointer"
          >
            <svg viewBox="0 0 320 64" className="w-full h-full" aria-hidden="true">
              <path
                id="pipe-s-track"
                d="M 28 14 L 280 14 A 9 9 0 0 1 280 32 L 40 32 A 9 9 0 0 0 40 50 L 292 50"
                fill="none"
                stroke="#1F2937"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M 28 14 L 280 14 A 9 9 0 0 1 280 32 L 40 32 A 9 9 0 0 0 40 50 L 292 50"
                fill="none"
                stroke={hasFailure ? '#EF4444' : '#F97316'}
                strokeWidth="1.5"
                strokeDasharray="4 6"
                className="anim-dash-flow-slow"
              />
              {[0, 0.25, 0.5, 0.75].map((offset, i) => (
                <circle
                  key={i}
                  r="4"
                  fill={hasFailure && i === 3 ? '#EF4444' : '#F97316'}
                  stroke="#FFFFFF"
                  strokeWidth="1"
                >
                  <animateMotion
                    dur={simSpeed === 2 ? '4s' : '8s'}
                    begin={`${-offset * (simSpeed === 2 ? 4 : 8)}s`}
                    repeatCount="indefinite"
                  >
                    <mpath href="#pipe-s-track" />
                  </animateMotion>
                </circle>
              ))}
              <g>
                <rect
                  x="-10"
                  y="-7"
                  width="20"
                  height="14"
                  rx="3"
                  fill="#FFFFFF"
                  stroke={hasFailure ? '#EF4444' : '#F97316'}
                  strokeWidth="1.8"
                />
                <path
                  d="M -8 -5 L 0 1 L 8 -5"
                  fill="none"
                  stroke={hasFailure ? '#EF4444' : '#F97316'}
                  strokeWidth="1.5"
                />
                <animateMotion dur={simSpeed === 2 ? '4s' : '8s'} repeatCount="indefinite">
                  <mpath href="#pipe-s-track" />
                </animateMotion>
              </g>
            </svg>
          </button>

          {/* 5 Compact Stage Progress Bars (Matches Top Stage Progress Spec) */}
          <div className="grid grid-cols-5 gap-1.5">
            {graph.stages.map((stage) => {
              const barColor =
                stage.primaryStatus === 'done'
                  ? 'bg-[#10B981]'
                  : stage.primaryStatus === 'failed'
                    ? 'bg-[#EF4444]'
                    : 'bg-[#F59E0B]';
              return (
                <button
                  key={stage.key}
                  type="button"
                  onClick={() => {
                    const match = execRow.find((n) => n.stageKey === stage.key);
                    if (match) onSelectNode(match);
                  }}
                  className="rounded-md bg-[#F9FAFB] border border-[#E5E7EB] hover:border-[#F97316] px-1.5 py-1 text-left cursor-pointer"
                >
                  <div className="font-mono text-[8.5px] font-bold text-[#374151] whitespace-nowrap">
                    0{stage.index + 1}{' '}
                    {stage.key === 'elevenlabs_tts'
                      ? 'TTS'
                      : stage.key === 'state_checkpoint'
                        ? 'State'
                        : stage.key === 'zernio_queue'
                          ? 'Zernio'
                          : stage.key === 'publish'
                            ? 'Pub'
                            : stage.label.split(' ')[0]}
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] overflow-hidden mt-1">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${stage.progressPercent}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => selectNodeById('exec-script-gen')}
                aria-label="Inspect Script Gen"
                className="cursor-pointer rounded-md transition-transform hover:scale-110"
              >
                <ToolSpriteBadge id="claude" title="Script Gen" />
              </button>
              <button
                type="button"
                onClick={() => selectNodeById('exec-state-checkpoint')}
                aria-label="Inspect State Checkpoint"
                className="cursor-pointer rounded-md transition-transform hover:scale-110"
              >
                <ToolSpriteBadge id="sha256" title="State Checkpoint" />
              </button>
              <button
                type="button"
                onClick={() => selectNodeById('exec-zernio-queue')}
                aria-label="Inspect Zernio Queue"
                className="cursor-pointer rounded-md transition-transform hover:scale-110"
              >
                <ToolSpriteBadge id="buffer" title="Zernio Queue" />
              </button>
            </div>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {execRow.map((node) => (
                <span
                  key={node.id}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    node.status === 'done'
                      ? 'bg-[#10B981]'
                      : node.status === 'failed'
                        ? 'bg-[#EF4444]'
                        : 'bg-white border-2 border-[#1F2937]'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* MODULE 03 (Bottom · Blue #2563EB): LOGS & AUDIT */}
        <section
          aria-label="03 Logs and Audit"
          style={{ left: 584, top: 440, width: 374, height: 162 }}
          className="absolute z-10 bg-white rounded-[16px] border-2 border-[#2563EB] px-3.5 py-2.5 hardware-card-interactive flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => selectNodeById('audit-usage')}
              className="text-left group cursor-pointer min-w-0"
            >
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="w-3 h-3 rounded-full bg-[#2563EB] shrink-0" aria-hidden="true" />
                <span className="font-sans text-[18px] font-black uppercase tracking-[0.04em] leading-none text-[#111827]">
                  03 LOGS &amp; AUDIT
                </span>
              </div>
              <div className="font-sans text-[11px] font-semibold text-[#4B5563] pl-5 mt-0.5 truncate">
                Credits, timestamps &amp; output file paths
              </div>
            </button>
            <span className="font-sans text-[10px] font-extrabold uppercase tracking-[0.04em] px-2 py-0.5 rounded-md bg-[#EFF6FF] border border-[#93C5FD] text-[#1D4ED8] whitespace-nowrap shrink-0 mt-0.5 tabular-nums">
              {auditDone}/{auditRow.length} LOGS
            </span>
          </div>

          {/* Funnel & 3-Tray Artifact Sorter Sprite */}
          <button
            type="button"
            onClick={() => selectNodeById('audit-outputs')}
            aria-label="Inspect Output File Paths"
            className="w-full h-[60px] rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 flex items-center justify-center cursor-pointer"
          >
            <svg viewBox="0 0 280 94" className="w-full h-full" aria-hidden="true">
              <polygon
                points="114,8 166,8 148,34 148,46 132,46 132,34"
                fill="#FFFFFF"
                stroke="#1F2937"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <line
                x1="140"
                y1="47"
                x2="140"
                y2="68"
                stroke="#2563EB"
                strokeWidth="3"
                strokeDasharray="4 4"
                className="anim-dash-flow-slow"
              />
              <g transform="translate(55, 42)">
                <rect x="-10" y="-7" width="20" height="14" rx="2" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />
                <path d="M -8 -5 L 0 1 L 8 -5" fill="none" stroke="#2563EB" strokeWidth="1.4" />
              </g>
              {[0, 1, 2].map((trayIdx) => {
                const tx = 28 + trayIdx * 82;
                const fillH = trayIdx === activeTray ? 22 : trayIdx === 1 ? 16 : 12;
                return (
                  <g key={trayIdx}>
                    <rect
                      x={tx}
                      y={60}
                      width="60"
                      height="28"
                      rx="3"
                      fill="#FFFFFF"
                      stroke="#1F2937"
                      strokeWidth="1.6"
                    />
                    <rect
                      x={tx + 2}
                      y={86 - fillH}
                      width="56"
                      height={fillH}
                      rx="2"
                      fill={trayIdx === activeTray ? '#60A5FA' : '#BFDBFE'}
                      className="transition-all duration-300"
                    />
                  </g>
                );
              })}
            </svg>
          </button>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {auditRow.slice(0, 3).map((node, idx) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onSelectNode(node)}
                  aria-label={`Inspect ${node.title}`}
                  className="cursor-pointer rounded-md transition-transform hover:scale-110"
                >
                  <ToolSpriteBadge id={AUDIT_TOOLS[idx] ?? 'sheets'} title={node.title} />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {auditRow.map((node) => (
                <span
                  key={node.id}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    node.status === 'done'
                      ? 'bg-[#2563EB]'
                      : node.status === 'failed'
                        ? 'bg-[#EF4444]'
                        : 'bg-white border-2 border-[#1F2937]'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            COLUMN 4: 11 JSON PIPELINE NODE CARDS (3 INPUTS · 5 EXEC · 3 AUDIT)
           ================================================================ */}
        {/* 3 Pink Input Cards */}
        {inputsRow.slice(0, 3).map((node, idx) => {
          const isDimmed = filter !== 'all' && node.status !== filter;
          const isSelected = selectedNodeId === node.id;
          return (
            <button
              key={node.id}
              type="button"
              data-node-id={node.id}
              data-status={node.status}
              onClick={() => onSelectNode(node)}
              style={{ left: 1004, top: INPUT_TOPS[idx], width: 500, height: INPUT_CARD_HEIGHT }}
              className={`absolute z-10 bg-white rounded-[12px] border-[1.8px] border-[#F472B6] hover:border-[#EC4899] hover:bg-[#FDF2F8]/50 px-3 py-1.5 hardware-card-interactive flex items-center justify-between gap-2 text-left cursor-pointer ${
                isSelected ? 'ring-4 ring-[#EC4899]/25' : ''
              } ${isDimmed ? 'opacity-30' : 'opacity-100'}`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899] shrink-0" aria-hidden="true" />
                  <span className="font-sans text-[11px] font-extrabold text-[#111827] whitespace-nowrap truncate">
                    {node.title}
                  </span>
                  <StatusBadge status={node.status} />
                </div>
                <div className="font-mono text-[9.5px] font-medium text-[#6B7280] truncate mt-0.5 pl-3">
                  {node.metaPrimary}
                  {node.metaSecondary ? ` · ${node.metaSecondary}` : ''} · {node.filePath}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <ToolSpriteBadge id={INPUT_TOOLS[idx] ?? 'notion'} />
                <ArrowUpRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" aria-hidden="true" />
              </div>
            </button>
          );
        })}

        {/* 5 Orange Execution Cards */}
        {execRow.slice(0, 5).map((node, idx) => {
          const isDimmed = filter !== 'all' && node.status !== filter;
          const isSelected = selectedNodeId === node.id;
          const meta = EXEC_META_MAP[node.stageKey] ?? {
            tier: 'NEON' as BrainTier,
            tool: 'claude' as ToolSpriteId,
            stepNo: `0${idx + 1}`,
          };
          const cardCls =
            node.status === 'failed'
              ? 'bg-[#FEF2F2]/75 border-[#EF4444] hover:border-[#DC2626] hover:bg-[#FEF2F2]'
              : node.status === 'pending'
                ? 'bg-[#F9FAFB] border-[#D1D5DB] hover:border-[#9CA3AF]'
                : 'bg-white border-[#FB923C] hover:border-[#F97316] hover:bg-[#FFF7ED]/50';

          return (
            <button
              key={node.id}
              type="button"
              data-node-id={node.id}
              data-status={node.status}
              onClick={() => onSelectNode(node)}
              style={{ left: 1004, top: EXEC_TOPS[idx], width: 500, height: EXEC_CARD_HEIGHT }}
              className={`absolute z-10 rounded-[11px] border-[1.8px] px-3 py-1 hardware-card-interactive flex items-center justify-between gap-2 text-left cursor-pointer ${cardCls} ${
                isSelected ? 'ring-4 ring-[#F97316]/25' : ''
              } ${isDimmed ? 'opacity-30' : 'opacity-100'}`}
            >
              <div className="min-w-0 flex-1 flex items-center gap-2">
                <span
                  className={`font-mono text-[9.5px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ${
                    node.status === 'failed'
                      ? 'bg-[#EF4444] text-white'
                      : node.status === 'done'
                        ? 'bg-[#FFF7ED] text-[#C2410C] border border-[#FDBA74]'
                        : 'bg-[#E5E7EB] text-[#4B5563]'
                  }`}
                >
                  {meta.stepNo}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-sans text-[11px] font-extrabold text-[#111827] whitespace-nowrap shrink-0">
                      {node.title}
                    </span>
                    <TierBadge tier={meta.tier} compact />
                    <span className="font-mono text-[9.5px] text-[#6B7280] min-w-0 flex-1 truncate">
                      {node.subtitle}
                      {node.metaSecondary ? ` · ${node.metaSecondary}` : ''}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <StatusBadge status={node.status} />
                <ToolSpriteBadge id={meta.tool} />
                <ArrowUpRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" aria-hidden="true" />
              </div>
            </button>
          );
        })}

        {/* 3 Blue Audit Cards */}
        {auditRow.slice(0, 3).map((node, idx) => {
          const isDimmed = filter !== 'all' && node.status !== filter;
          const isSelected = selectedNodeId === node.id;
          const cardCls =
            node.status === 'failed'
              ? 'bg-[#FEF2F2]/75 border-[#EF4444] hover:border-[#DC2626]'
              : 'bg-white border-[#60A5FA] hover:border-[#2563EB] hover:bg-[#EFF6FF]/50';
          return (
            <button
              key={node.id}
              type="button"
              data-node-id={node.id}
              data-status={node.status}
              onClick={() => onSelectNode(node)}
              style={{ left: 1004, top: AUDIT_TOPS[idx], width: 500, height: AUDIT_CARD_HEIGHT }}
              className={`absolute z-10 rounded-[12px] border-[1.8px] px-3 py-1.5 hardware-card-interactive flex items-center justify-between gap-2 text-left cursor-pointer ${cardCls} ${
                isSelected ? 'ring-4 ring-[#2563EB]/25' : ''
              } ${isDimmed ? 'opacity-30' : 'opacity-100'}`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      node.status === 'failed' ? 'bg-[#EF4444]' : 'bg-[#2563EB]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-sans text-[11px] font-extrabold text-[#111827] whitespace-nowrap truncate">
                    {node.title}
                  </span>
                  <StatusBadge status={node.status} />
                </div>
                <div className="font-mono text-[9.5px] font-medium text-[#6B7280] truncate mt-0.5 pl-3">
                  {node.subtitle}
                  {node.metaSecondary ? ` · ${node.metaSecondary}` : ''} · {node.filePath}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <ToolSpriteBadge id={AUDIT_TOOLS[idx] ?? 'sheets'} />
                <ArrowUpRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" aria-hidden="true" />
              </div>
            </button>
          );
        })}

        {/* ================================================================
            UNIFIED BOTTOM PIPELINE SUMMARY STRIP
            (Exact twin of Business Summary Strip in Tier1MacroCanvas)
           ================================================================ */}
        <section
          aria-label="Pipeline Summary"
          data-testid="pipeline-summary-strip"
          style={{ left: 20, top: 632, width: 1484, height: 112 }}
          className="absolute z-10 bg-white rounded-[16px] border-2 border-[#1F2937] px-5 py-3 hardware-card-shadow flex items-center justify-between gap-6"
        >
          {/* Left: Pipeline Summary Header + Filter Pills + 3 Direct JSON KPI Cards */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="flex flex-col justify-between gap-1.5 pr-1">
              <button
                type="button"
                onClick={inspectFullState}
                className="text-left group cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      hasFailure ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-sans text-xs font-black uppercase tracking-[0.06em] text-[#111827] group-hover:underline">
                    PIPELINE SUMMARY
                  </span>
                </div>
                <div className="font-sans text-[10.5px] font-medium text-[#6B7280] mt-0.5">
                  Click any node for JSON
                </div>
              </button>

              <div
                role="group"
                aria-label="Pipeline status filter"
                className="inline-flex items-center rounded-lg bg-[#F3F4F6] border border-[#D1D5DB] p-0.5 self-start"
              >
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'done', label: 'Done' },
                    { id: 'pending', label: 'Wait' },
                    { id: 'failed', label: 'Fail' },
                  ] as const
                ).map((f) => {
                  const isActive = filter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilter(f.id)}
                      aria-pressed={isActive}
                      className={`px-2 py-0.5 rounded-md font-sans text-[10px] font-extrabold cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-white text-[#111827] shadow-2xs border border-[#D1D5DB]'
                          : 'text-[#6B7280] hover:text-[#111827] border border-transparent'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* KPI 1: Completed */}
              <button
                type="button"
                onClick={inspectFullState}
                className="rounded-[12px] border-[1.5px] px-3.5 py-2 min-w-[184px] text-left cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0 shadow-2xs bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46] hover:border-[#10B981]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-sans text-[11px] font-extrabold uppercase tracking-[0.05em]">
                    COMPLETED
                  </span>
                  <span className="font-sans text-[20px] font-black leading-none text-[#111827] tabular-nums">
                    {graph.totals.done}/{graph.totals.totalNodes}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1.5">
                  <span className="font-sans text-[10.5px] font-medium text-[#4B5563] whitespace-nowrap">
                    Nodes done
                  </span>
                  <span className="font-sans text-[9.5px] font-extrabold px-1.5 py-0.5 rounded shrink-0 bg-white/80 text-[#047857]">
                    {completionPct}% ready
                  </span>
                </div>
              </button>

              {/* KPI 2: Credits */}
              <button
                type="button"
                onClick={() => {
                  if (usageNode) onSelectNode(usageNode);
                  else inspectFullState();
                }}
                className="rounded-[12px] border-[1.5px] px-3.5 py-2 min-w-[184px] text-left cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0 shadow-2xs bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8] hover:border-[#2563EB]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-sans text-[11px] font-extrabold uppercase tracking-[0.05em]">
                    CREDITS
                  </span>
                  <span className="font-sans text-[20px] font-black leading-none text-[#111827] tabular-nums">
                    {graph.totals.creditsUsed !== null
                      ? graph.totals.creditsUsed.toLocaleString()
                      : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1.5">
                  <span className="font-sans text-[10.5px] font-medium text-[#4B5563] whitespace-nowrap">
                    ElevenLabs billed
                  </span>
                  <span className="font-sans text-[9.5px] font-extrabold px-1.5 py-0.5 rounded shrink-0 bg-white/80 text-[#1D4ED8]">
                    {estimatedCost}
                  </span>
                </div>
              </button>

              {/* KPI 3: Runtime */}
              <button
                type="button"
                onClick={() => {
                  if (timestampsNode) onSelectNode(timestampsNode);
                  else inspectFullState();
                }}
                className="rounded-[12px] border-[1.5px] px-3.5 py-2 min-w-[184px] text-left cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0 shadow-2xs bg-[#FFFBEB] border-[#FDE68A] text-[#92400E] hover:border-[#F59E0B]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-sans text-[11px] font-extrabold uppercase tracking-[0.05em]">
                    ELAPSED
                  </span>
                  <span className="font-sans text-[20px] font-black leading-none text-[#111827] tabular-nums">
                    {elapsedSec}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1.5">
                  <span className="font-sans text-[10.5px] font-medium text-[#4B5563] whitespace-nowrap">
                    Total run time
                  </span>
                  <span className="font-sans text-[9.5px] font-extrabold px-1.5 py-0.5 rounded shrink-0 bg-white/80 text-[#B45309]">
                    {hasFailure ? `${graph.totals.failed} blocked` : '0 errors'}
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Right: Status, Artifacts, Run ID & Latest Activity Bar */}
          <div className="flex-1 min-w-0 border-l border-[#E5E7EB] pl-5 flex flex-col justify-center gap-2">
            <div className="flex items-center gap-2 flex-nowrap overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  if (failedNode) {
                    const st = graph.stages.find((s) => s.key === failedNode.stageKey);
                    onInspectItem(workflowNodeToInspectorItem(failedNode, st?.label));
                  } else {
                    inspectFullState();
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  hasFailure
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2]'
                    : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857] hover:bg-[#D1FAE5]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    hasFailure ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                  }`}
                />
                <span>
                  {hasFailure ? `Status: ${failedErrorCode}` : 'Status: All Stages Done'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (outputsNode) onSelectNode(outputsNode);
                  else inspectFullState();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#DDD6FE] bg-[#F5F3FF] text-[11px] font-semibold text-[#5B21B6] hover:bg-[#EDE9FE] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Folder className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Artifacts: {writtenCount} written</span>
              </button>

              <button
                type="button"
                onClick={inspectFullState}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] text-[11px] font-semibold text-[#374151] hover:bg-[#F3F4F6] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 shrink-0 text-[#2563EB]" aria-hidden="true" />
                <span>{graph.runId}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={inspectPipelineLogs}
              data-testid="pipeline-log-bar"
              className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#F3F4F6] border border-[#E5E7EB] hover:bg-[#E5E7EB]/70 font-mono text-[11px] text-[#1F2937] min-w-0 text-left cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="font-sans text-[10px] font-extrabold uppercase tracking-[0.06em] text-[#6B7280] shrink-0">
                  Latest Activity
                </span>
                <span className="truncate">{latestLog}</span>
                <span className="inline-block w-1.5 h-3.5 bg-[#1F2937] shrink-0 anim-blink" />
              </span>
              <span className="font-sans text-[10px] font-bold text-[#4B5563] shrink-0">
                View All ↗
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Bottom-left Pan / Zoom Controls (Matching Tier1MacroCanvas) */}
      <div
        className="absolute bottom-4 left-4 z-30 flex items-center gap-1 bg-white border-[1.5px] border-[#1F2937] rounded-xl px-1.5 py-1 shadow-xs"
        role="toolbar"
        aria-label="Pipeline canvas zoom controls"
      >
        <button
          type="button"
          onClick={() => handleZoomBy(-0.1)}
          aria-label="Zoom out"
          className="p-1.5 rounded text-[#374151] hover:bg-[#F3F4F6] cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => {
            setHasUserInteracted(true);
            setTransform({ x: 18, y: 12, scale: 1 });
          }}
          aria-label="Reset zoom to 100%"
          className="px-2 py-1 rounded text-xs font-mono font-bold text-[#1F2937] hover:bg-[#F3F4F6] tabular-nums min-w-[48px] text-center cursor-pointer"
        >
          {Math.round(transform.scale * 100)}%
        </button>
        <button
          type="button"
          onClick={() => handleZoomBy(0.1)}
          aria-label="Zoom in"
          className="p-1.5 rounded text-[#374151] hover:bg-[#F3F4F6] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <span className="w-px h-4 bg-[#D1D5DB] mx-0.5" aria-hidden="true" />
        <button
          type="button"
          onClick={() => {
            setHasUserInteracted(false);
            fitToViewport();
          }}
          aria-label="Fit pipeline to view"
          className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold text-[#1F2937] hover:bg-[#F3F4F6] cursor-pointer"
        >
          <Maximize2 className="w-3 h-3" aria-hidden="true" />
          <span>Fit</span>
        </button>
      </div>

      {/* Drag-and-Drop JSON Overlay */}
      {isDragOver && (
        <div
          className="absolute inset-4 z-40 rounded-2xl border-2 border-dashed border-[#2563EB] bg-white/92 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 pointer-events-none"
          role="status"
          aria-live="polite"
        >
          <Upload className="w-6 h-6 text-[#2563EB]" aria-hidden="true" />
          <p className="text-sm font-extrabold uppercase tracking-[0.05em] text-[#1F2937]">
            Drop *_state.json to inspect pipeline
          </p>
        </div>
      )}
    </div>
  );
}
