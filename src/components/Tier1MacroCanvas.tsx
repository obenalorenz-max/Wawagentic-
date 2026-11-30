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
  ShieldAlert,
  Upload,
} from 'lucide-react';
import type {
  ActiveView,
  ApprovalItem,
  BusinessPeriod,
  CanvasTransform,
  DepartmentKey,
  InspectorItem,
  ScenarioPresetId,
  ServiceHealthItem,
  SharedFolderEntry,
  SimSpeed,
  ToolSpriteId,
} from '../types/pipeline';
import {
  buildActivityFeedInspectorItem,
  buildAdminHealthInspectorItem,
  buildBusinessMetricInspectorItem,
  buildIntegrationInspectorItem,
  buildOwnerApprovalInspectorItem,
  BUSINESS_SUMMARY_PERIODS,
  ECOSYSTEM_INSPECTOR_ITEMS,
  getScenarioBusinessSummary,
  SHARED_FOLDERS,
} from '../data/ecosystemData';
import {
  getDepartmentSpotlightSpecs,
  type BranchSpotlightSpec,
} from '../data/spotlightBranches';
import { clampZoom, computeFitTransform } from '../utils/pipelineParser';
import { TierBadge } from './AgentBadge';
import {
  ClaudeMascotSprite,
  HumanAvatarSprite,
  ToolSpriteBadge,
} from './ToolSprites';

interface Tier1MacroCanvasProps {
  activePhase: number;
  isSimRunning: boolean;
  simSpeed: SimSpeed;
  activePreset: ScenarioPresetId;
  approvals: ApprovalItem[];
  servicesHealth: ServiceHealthItem[];
  dailySpendUsd: number;
  spendCapUsd: number;
  connectorPulseBoost: boolean;
  onOpenApprovalCenter: () => void;
  onDrillToDepartment: (dept: ActiveView) => void;
  onOpenSpotlight: (spec: BranchSpotlightSpec) => void;
  onOpenRoster: (dept: DepartmentKey) => void;
  onInspectItem: (item: InspectorItem) => void;
  runLogs: string[];
  onFileDropped: (file: File) => void;
}

const BOARD_WIDTH = 1524;
const BOARD_HEIGHT = 762;

const FADER_STATES = [
  [65, 30, 50, 35],
  [48, 75, 56, 46],
  [40, 60, 72, 28],
];

const MARKETING_BRANCHES = getDepartmentSpotlightSpecs('marketing');
const SALES_BRANCHES = getDepartmentSpotlightSpecs('sales');
const OPERATIONS_BRANCHES = getDepartmentSpotlightSpecs('operations');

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

export function Tier1MacroCanvas({
  activePhase,
  isSimRunning,
  simSpeed,
  activePreset,
  approvals,
  servicesHealth,
  dailySpendUsd,
  spendCapUsd,
  connectorPulseBoost,
  onOpenApprovalCenter,
  onDrillToDepartment,
  onOpenSpotlight,
  onOpenRoster,
  onInspectItem,
  runLogs,
  onFileDropped,
}: Tier1MacroCanvasProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState<CanvasTransform>({ x: 18, y: 12, scale: 0.9 });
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

  const [tick, setTick] = useState(0);
  const [businessPeriod, setBusinessPeriod] = useState<BusinessPeriod>('30d');

  const gearPath = useMemo(() => buildGearPath(70, 70, 20, 62, 52), []);

  useEffect(() => {
    if (!isSimRunning) return;
    const intervalMs = simSpeed === 2 ? 750 : 1400;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, intervalMs);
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

  const pendingApprovals = approvals.filter((a) => a.status === 'pending');
  const pendingCount = pendingApprovals.length;
  const hasPendingApproval = pendingCount > 0;

  const activeFolderIdx = tick % SHARED_FOLDERS.length;
  const faderHeights = FADER_STATES[tick % FADER_STATES.length];
  const activeSalesLed = tick % 5;
  const activeOpsLed = tick % 6;
  const activeMktLed = tick % 5;
  const activeTray = tick % 3;
  const hubBurst = activePhase > 0 || connectorPulseBoost;
  const packetDur = connectorPulseBoost ? '0.65s' : simSpeed === 2 ? '1.2s' : '2.4s';

  const handleFolderClick = (folder: SharedFolderEntry) => {
    onInspectItem({
      id: folder.id,
      title: `TEAM FILE CABINET ${folder.path}`,
      contextLabel: 'WAWAGENTIC Drive · Team File Cabinet',
      subtitle: `${folder.files.length} organized files synced locally`,
      status: 'done',
      filePath: `F:\\WAWAGENTIC${folder.path.replace('/', '\\')}`,
      plainEnglishSummary: `Shows the live files inside ${folder.path} mirrored between Google Drive and your local Antigravity PC workspace so every worker always reads the latest version.`,
      payload: folder.payload,
    });
  };

  const openIntegration = (toolId: ToolSpriteId) => {
    onInspectItem(buildIntegrationInspectorItem(toolId));
  };

  const activeFolder = SHARED_FOLDERS[activeFolderIdx] ?? SHARED_FOLDERS[0];
  const latestLog = runLogs[runLogs.length - 1] ?? '> 16:05 invoice.send ok';
  const periodSummary = getScenarioBusinessSummary(activePreset, businessPeriod);

  const zernioService = servicesHealth.find((s) => s.id === 'zernio');
  const zernioBlocked = zernioService && zernioService.status !== 'healthy';
  const spendPct = Math.round((dailySpendUsd / Math.max(1, spendCapUsd)) * 100);
  const spendHigh = spendPct >= 85;

  const renderSubNodeCard = (
    node: BranchSpotlightSpec,
    theme: { border: string; badgeBg: string; hover: string; dot: string },
  ) => (
    <button
      key={node.id}
      type="button"
      data-testid={node.id}
      onClick={() => onOpenSpotlight(node)}
      style={{ left: 1004, top: node.top, width: 500, height: 52 }}
      className={`absolute z-10 bg-white rounded-[12px] border-[1.5px] ${theme.border} px-3 py-1.5 hardware-card-interactive flex items-center justify-between gap-2 text-left cursor-pointer ${theme.hover}`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className={`w-1.5 h-1.5 rounded-full ${theme.dot} shrink-0`} aria-hidden="true" />
          <span className="font-sans text-[11px] font-extrabold text-[#111827] whitespace-nowrap truncate">
            {node.title}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            {node.tiers.map((tier) => (
              <TierBadge key={tier} tier={tier} compact />
            ))}
          </div>
        </div>
        <div className="font-sans text-[10px] font-medium text-[#6B7280] truncate mt-0.5 pl-3">
          {node.subtitle}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {node.tools.map((t) => (
          <ToolSpriteBadge key={t} id={t} />
        ))}
        <ArrowUpRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" aria-hidden="true" />
      </div>
    </button>
  );

  return (
    <div
      ref={viewportRef}
      data-testid="tier1-macro-canvas"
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
           ================================================================ */}
        <svg
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
          className="absolute inset-0 pointer-events-none z-0"
          aria-hidden="true"
        >
          {/* Col 1 Vertical Connector: BOSS WAWIE -> WAW · ANTIGRAVITY */}
          <path
            id="tree-boss-to-waw"
            d="M 144 192 L 144 268"
            fill="none"
            stroke={hasPendingApproval ? '#EF4444' : '#10B981'}
            strokeWidth="2.2"
            strokeDasharray="6 4"
            className="anim-dash-flow"
          />
          <circle r="4.5" fill={hasPendingApproval ? '#EF4444' : '#10B981'}>
            <animateMotion dur={packetDur} repeatCount="indefinite">
              <mpath href="#tree-boss-to-waw" />
            </animateMotion>
          </circle>

          {/* Col 1 -> Col 2 Horizontal Connector: WAW · ANTIGRAVITY -> CLAUDE · MAIN WORKER */}
          <path
            id="tree-waw-to-engine"
            d="M 268 328 L 324 328"
            fill="none"
            stroke={connectorPulseBoost ? '#2563EB' : '#6366F1'}
            strokeWidth={connectorPulseBoost ? '3.4' : '2.4'}
            strokeDasharray="6 4"
            className="anim-dash-flow"
          />
          <circle r="4.5" fill="#6366F1" stroke="#FFFFFF" strokeWidth="1">
            <animateMotion dur={packetDur} repeatCount="indefinite">
              <mpath href="#tree-waw-to-engine" />
            </animateMotion>
          </circle>

          {/* Col 2 -> Col 3 Orthogonal Distribution Bracket */}
          <path
            id="tree-eng-to-mkt"
            d="M 528 328 L 556 328 L 556 101 L 584 101"
            fill="none"
            stroke="#EC4899"
            strokeWidth={connectorPulseBoost ? '3.2' : '2.2'}
            strokeDasharray="6 4"
            className="anim-dash-flow"
          />
          <circle r="4.5" fill="#EC4899" stroke="#FFFFFF" strokeWidth="1">
            <animateMotion dur={packetDur} repeatCount="indefinite">
              <mpath href="#tree-eng-to-mkt" />
            </animateMotion>
          </circle>

          <path
            id="tree-eng-to-sales"
            d="M 528 328 L 556 328 L 556 287 L 584 287"
            fill="none"
            stroke="#F97316"
            strokeWidth={connectorPulseBoost ? '3.2' : '2.2'}
            strokeDasharray="6 4"
            className="anim-dash-flow"
          />
          <circle r="4.5" fill="#F97316" stroke="#FFFFFF" strokeWidth="1">
            <animateMotion dur={packetDur} begin="0.35s" repeatCount="indefinite">
              <mpath href="#tree-eng-to-sales" />
            </animateMotion>
          </circle>

          <path
            id="tree-eng-to-ops"
            d="M 528 328 L 556 328 L 556 473 L 584 473"
            fill="none"
            stroke="#2563EB"
            strokeWidth={connectorPulseBoost ? '3.2' : '2.2'}
            strokeDasharray="6 4"
            className="anim-dash-flow"
          />
          <circle r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1">
            <animateMotion dur={packetDur} begin="0.7s" repeatCount="indefinite">
              <mpath href="#tree-eng-to-ops" />
            </animateMotion>
          </circle>
          <circle cx="556" cy="328" r="4.5" fill="#1F2937" stroke="#FFFFFF" strokeWidth="1.5" />

          {/* Col 3 -> Col 4 Orthogonal Sub-Brackets */}
          {MARKETING_BRANCHES.map((sub, idx) => {
            const d = `M 958 101 L 980 101 L 980 ${sub.centerY} L 1004 ${sub.centerY}`;
            const pid = `sub-bus-mkt-${idx}`;
            return (
              <g key={pid}>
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
                  <animateMotion dur={packetDur} begin={`${idx * 0.28}s`} repeatCount="indefinite">
                    <mpath href={`#${pid}`} />
                  </animateMotion>
                </circle>
              </g>
            );
          })}
          <circle cx="980" cy="101" r="3.5" fill="#EC4899" />

          {SALES_BRANCHES.map((sub, idx) => {
            const d = `M 958 287 L 980 287 L 980 ${sub.centerY} L 1004 ${sub.centerY}`;
            const pid = `sub-bus-sales-${idx}`;
            return (
              <g key={pid}>
                <path
                  id={pid}
                  d={d}
                  fill="none"
                  stroke="#F97316"
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                  className="anim-dash-flow-slow"
                />
                <circle r="3.5" fill="#F97316">
                  <animateMotion dur={packetDur} begin={`${idx * 0.28}s`} repeatCount="indefinite">
                    <mpath href={`#${pid}`} />
                  </animateMotion>
                </circle>
              </g>
            );
          })}
          <circle cx="980" cy="287" r="3.5" fill="#F97316" />

          {OPERATIONS_BRANCHES.map((sub, idx) => {
            const d = `M 958 473 L 980 473 L 980 ${sub.centerY} L 1004 ${sub.centerY}`;
            const pid = `sub-bus-ops-${idx}`;
            return (
              <g key={pid}>
                <path
                  id={pid}
                  d={d}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                  className="anim-dash-flow-slow"
                />
                <circle r="3.5" fill="#2563EB">
                  <animateMotion dur={packetDur} begin={`${idx * 0.28}s`} repeatCount="indefinite">
                    <mpath href={`#${pid}`} />
                  </animateMotion>
                </circle>
              </g>
            );
          })}
          <circle cx="980" cy="473" r="3.5" fill="#2563EB" />

          {/* Orthogonal Telemetry Bus into 4 Bottom Admin Cards */}
          <path
            d="M 426 456 L 426 570 M 200 570 L 1324 570 M 200 570 L 200 584 M 574 570 L 574 584 M 949 570 L 949 584 M 1324 570 L 1324 584"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="1.8"
            strokeDasharray="5 4"
            className="anim-dash-flow"
          />
        </svg>

        {/* ================================================================
            COLUMN 1 (FAR LEFT): OWNER GATE & WAW · ANTIGRAVITY
           ================================================================ */}
        <div style={{ left: 20, top: 68, width: 248 }} className="absolute z-10">
          <div className="mx-auto w-12 h-2 bg-[#1F2937] rounded-t-md" aria-hidden="true" />
          <button
            type="button"
            onClick={onOpenApprovalCenter}
            data-testid="you-approve-gate"
            className="relative w-full bg-white rounded-[14px] border-2 border-[#1F2937] px-3 py-3 hardware-card-interactive flex flex-col gap-2 text-left cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-5 h-5 rounded bg-[#1F2937] text-white font-mono text-[10px] font-extrabold inline-flex items-center justify-center shrink-0">
                  B
                </span>
                <span className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#111827] truncate">
                  BOSS WAWIE · APPROVE
                </span>
              </div>
              <span
                className={`font-sans text-[10px] font-extrabold px-2 py-0.5 rounded-md border shrink-0 whitespace-nowrap ${
                  hasPendingApproval
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                    : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                }`}
              >
                {hasPendingApproval ? `${pendingCount} Needs Approval` : 'All Approved'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <HumanAvatarSprite className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <div className="font-sans text-[10px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
                    OWNER APPROVAL GATE
                  </div>
                  <div className="font-sans text-[11px] font-extrabold text-[#111827]">
                    {hasPendingApproval ? 'Open Approval Queue →' : 'Queue Clear ✓'}
                  </div>
                </div>
              </div>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onInspectItem(ECOSYSTEM_INSPECTOR_ITEMS['macro-waw-orch'])}
          data-testid="waw-orch-card"
          style={{ left: 20, top: 268, width: 248, height: 124 }}
          className="absolute z-10 bg-white rounded-[14px] border-2 border-[#6366F1] px-3.5 py-3 hardware-card-interactive flex flex-col justify-between text-left cursor-pointer"
        >
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-5 h-5 rounded bg-[#4F46E5] text-white font-mono text-[10px] font-extrabold inline-flex items-center justify-center shrink-0">
                W
              </span>
              <span className="font-sans text-xs font-black uppercase tracking-[0.03em] text-[#111827] whitespace-nowrap">
                WAW · ANTIGRAVITY (AI MANAGER)
              </span>
            </div>
            <TierBadge tier="ORCH" compact />
          </div>

          <div className="font-sans text-[11px] font-semibold text-[#4338CA] leading-snug">
            Google Antigravity · Local PC Orchestrator &amp; Workspace Manager
          </div>

          <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-[#EEF2FF] border border-[#C7D2FE] font-sans text-[10px] font-bold text-[#3730A3]">
            <span>F:\WAWAGENTIC · Synced</span>
            <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
          </div>
        </button>

        {/* ================================================================
            COLUMN 2 (CENTRAL WORKER): CLAUDE · MAIN WORKER
           ================================================================ */}
        <div
          style={{ left: 324, top: 196, width: 204, height: 260 }}
          className="absolute z-20 flex flex-col items-center justify-between"
        >
          <button
            type="button"
            onClick={() => onInspectItem(ECOSYSTEM_INSPECTOR_ITEMS['macro-core'])}
            data-testid="orchestrator-badge"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-[1.5px] border-[#1F2937] shadow-xs whitespace-nowrap hover:bg-[#F9FAFB] cursor-pointer"
          >
            <span className="w-4 h-4 rounded bg-[#1F2937] text-white font-mono text-[9px] font-extrabold inline-flex items-center justify-center">
              C
            </span>
            <span className="font-sans text-[10.5px] font-black text-[#111827] tracking-[0.02em]">
              CLAUDE · MAIN WORKER
            </span>
          </button>

          <div className="relative w-[192px] h-[192px] flex items-center justify-center">
            <button
              type="button"
              onClick={() => openIntegration('twilio')}
              aria-label="Inspect Twilio integration"
              className="absolute top-0 left-0 z-20 cursor-pointer rounded-md transition-transform hover:scale-110"
            >
              <ToolSpriteBadge id="twilio" size="md" title="Twilio Texts" />
            </button>
            <button
              type="button"
              onClick={() => openIntegration('gmail')}
              aria-label="Inspect Gmail integration"
              className="absolute top-0 right-0 z-20 cursor-pointer rounded-md transition-transform hover:scale-110"
            >
              <ToolSpriteBadge id="gmail" size="md" title="Gmail Inbox" />
            </button>
            <button
              type="button"
              onClick={() => openIntegration('jobber')}
              aria-label="Inspect Jobber integration"
              className="absolute bottom-0 left-0 z-20 cursor-pointer rounded-md transition-transform hover:scale-110"
            >
              <ToolSpriteBadge id="jobber" size="md" title="Jobber Jobs" />
            </button>
            <button
              type="button"
              onClick={() => openIntegration('stripe')}
              aria-label="Inspect Stripe integration"
              className="absolute bottom-0 right-0 z-20 cursor-pointer rounded-md transition-transform hover:scale-110"
            >
              <ToolSpriteBadge id="stripe" size="md" title="Stripe Payments" />
            </button>

            <button
              type="button"
              onClick={() => onInspectItem(ECOSYSTEM_INSPECTOR_ITEMS['macro-core'])}
              aria-label="Inspect CLAUDE MAIN WORKER"
              className="relative w-[144px] h-[144px] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-full transition-transform hover:scale-[1.03]"
            >
              <svg
                viewBox="0 0 140 140"
                className={`w-[136px] h-[136px] ${
                  hubBurst ? 'anim-gear-spin-fast' : 'anim-gear-spin'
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
                <ClaudeMascotSprite pulse={hubBurst} />
                <span className="font-sans text-[9px] font-black tracking-[0.06em] text-[#111827] mt-0.5 uppercase">
                  CLAUDE
                </span>
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onInspectItem(ECOSYSTEM_INSPECTOR_ITEMS['macro-core'])}
            className="px-2.5 py-0.5 rounded-full bg-[#F3F4F6] border border-[#D1D5DB] hover:bg-[#E5E7EB] font-sans text-[10.5px] font-bold text-[#374151] whitespace-nowrap shadow-2xs cursor-pointer"
          >
            Runs all 3 departments
          </button>
        </div>

        {/* ================================================================
            COLUMN 3 (3 STACKED MAIN DEPARTMENTS)
           ================================================================ */}
        {/* TEAM 01: MARKETING */}
        <section
          aria-label="Marketing Module 01"
          style={{ left: 584, top: 16, width: 374, height: 170 }}
          className={`absolute z-10 bg-white rounded-[14px] border-2 border-[#EC4899] px-3.5 py-2.5 hardware-card-interactive flex flex-col justify-between ${
            activePhase === 1 ? 'ring-4 ring-[#EC4899]/20' : ''
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => onDrillToDepartment('marketing')}
              className="text-left group cursor-pointer min-w-0"
            >
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="w-3 h-3 rounded-full bg-[#EC4899] shrink-0" aria-hidden="true" />
                <span className="font-sans text-[19px] font-black uppercase tracking-[0.04em] leading-none text-[#111827]">
                  01 MARKETING
                </span>
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#BE185D] opacity-0 group-hover:opacity-100 transition-opacity">
                  Open <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </span>
              </div>
              <div className="font-sans text-[11.5px] font-semibold text-[#4B5563] pl-5 mt-0.5 truncate">
                Brings in new customers
              </div>
            </button>
            <button
              type="button"
              onClick={() => onOpenRoster('marketing')}
              className="font-sans text-[10px] font-extrabold uppercase tracking-[0.04em] px-2 py-0.5 rounded-md bg-[#FDF2F8] border border-[#F9A8D4] text-[#BE185D] hover:bg-[#FCE7F3] cursor-pointer whitespace-nowrap shrink-0 mt-0.5"
            >
              6 WORKERS
            </button>
          </div>

          <button
            type="button"
            onClick={() => onDrillToDepartment('marketing')}
            aria-label="Open 01 Marketing sub-dashboard"
            className="w-full h-[64px] rounded-xl bg-[#FDF2F8] border border-[#FBCFE8] px-4 py-1 flex items-center justify-center cursor-pointer"
          >
            <svg viewBox="0 0 260 88" className="w-full h-full" aria-hidden="true">
              <line x1="22" y1="76" x2="238" y2="76" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
              {[0, 1, 2, 3].map((ch) => {
                const cx = 44 + ch * 57;
                const pct = faderHeights[ch];
                const knobY = 54 - (pct / 100) * 38;
                return (
                  <g key={ch}>
                    <rect x={cx - 12} y={6} width="24" height="56" rx="12" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.6" />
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
              <button
                type="button"
                onClick={() => openIntegration('notion')}
                aria-label="Inspect Notion integration"
                className="cursor-pointer rounded-md transition-transform hover:scale-110"
              >
                <ToolSpriteBadge id="notion" title="Notion Planner" />
              </button>
              <button
                type="button"
                onClick={() => openIntegration('semrush')}
                aria-label="Inspect SEMrush integration"
                className="cursor-pointer rounded-md transition-transform hover:scale-110"
              >
                <ToolSpriteBadge id="semrush" title="SEMrush Google Rank" />
              </button>
              <button
                type="button"
                onClick={() => openIntegration('canva')}
                aria-label="Inspect Canva integration"
                className="cursor-pointer rounded-md transition-transform hover:scale-110"
              >
                <ToolSpriteBadge id="canva" title="Canva Social Graphics" />
              </button>
            </div>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((led) => (
                <span
                  key={led}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    led === activeMktLed ? 'bg-white border-2 border-[#1F2937]' : 'bg-[#EC4899]'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* TEAM 02: SALES */}
        <section
          aria-label="Sales Module 02"
          style={{ left: 584, top: 202, width: 374, height: 170 }}
          className={`absolute z-10 bg-white rounded-[14px] border-2 border-[#F97316] px-3.5 py-2.5 hardware-card-interactive flex flex-col justify-between ${
            activePhase === 2 ? 'ring-4 ring-[#F97316]/20' : ''
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => onDrillToDepartment('sales')}
              className="text-left group cursor-pointer min-w-0"
            >
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="w-3 h-3 rounded-full bg-[#F97316] shrink-0" aria-hidden="true" />
                <span className="font-sans text-[19px] font-black uppercase tracking-[0.04em] leading-none text-[#111827]">
                  02 SALES
                </span>
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#C2410C] opacity-0 group-hover:opacity-100 transition-opacity">
                  Open <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </span>
              </div>
              <div className="font-sans text-[11.5px] font-semibold text-[#4B5563] pl-5 mt-0.5 truncate">
                Turns leads into booked jobs
              </div>
            </button>
            <button
              type="button"
              onClick={() => onOpenRoster('sales')}
              className="font-sans text-[10px] font-extrabold uppercase tracking-[0.04em] px-2 py-0.5 rounded-md bg-[#FFF7ED] border border-[#FDBA74] text-[#C2410C] hover:bg-[#FFEDD5] cursor-pointer whitespace-nowrap shrink-0 mt-0.5"
            >
              6 WORKERS
            </button>
          </div>

          <button
            type="button"
            onClick={() => onDrillToDepartment('sales')}
            aria-label="Open 02 Sales sub-dashboard"
            className="w-full h-[64px] rounded-xl bg-[#FFF7ED] border border-[#FED7AA] px-3 py-1 flex items-center justify-center cursor-pointer"
          >
            <svg viewBox="0 0 320 64" className="w-full h-full" aria-hidden="true">
              <path
                id="sales-s-track"
                d="M 28 14 L 280 14 A 9 9 0 0 1 280 32 L 40 32 A 9 9 0 0 0 40 50 L 292 50"
                fill="none"
                stroke="#1F2937"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M 28 14 L 280 14 A 9 9 0 0 1 280 32 L 40 32 A 9 9 0 0 0 40 50 L 292 50"
                fill="none"
                stroke="#F97316"
                strokeWidth="1.5"
                strokeDasharray="4 6"
                className="anim-dash-flow-slow"
              />
              {[0, 0.25, 0.5, 0.75].map((offset, i) => (
                <circle key={i} r="4" fill="#F97316" stroke="#FFFFFF" strokeWidth="1">
                  <animateMotion
                    dur={simSpeed === 2 ? '4s' : '8s'}
                    begin={`${-offset * (simSpeed === 2 ? 4 : 8)}s`}
                    repeatCount="indefinite"
                  >
                    <mpath href="#sales-s-track" />
                  </animateMotion>
                </circle>
              ))}
              <g>
                <rect x="-10" y="-7" width="20" height="14" rx="3" fill="#FFFFFF" stroke="#F97316" strokeWidth="1.8" />
                <path d="M -8 -5 L 0 1 L 8 -5" fill="none" stroke="#F97316" strokeWidth="1.5" />
                <animateMotion dur={simSpeed === 2 ? '4s' : '8s'} repeatCount="indefinite">
                  <mpath href="#sales-s-track" />
                </animateMotion>
              </g>
            </svg>
          </button>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openIntegration('crm')}
                aria-label="Inspect CRM integration"
                className="cursor-pointer rounded-md transition-transform hover:scale-110"
              >
                <ToolSpriteBadge id="crm" title="WAWAGENTIC CRM" />
              </button>
              <button
                type="button"
                onClick={() => openIntegration('twilio')}
                aria-label="Inspect Twilio SMS integration"
                className="cursor-pointer rounded-md transition-transform hover:scale-110"
              >
                <ToolSpriteBadge id="twilio" title="Twilio SMS Follow-Ups" />
              </button>
              <button
                type="button"
                onClick={() => openIntegration('calendar')}
                aria-label="Inspect Calendar integration"
                className="cursor-pointer rounded-md transition-transform hover:scale-110"
              >
                <ToolSpriteBadge id="calendar" title="Google Calendar Booker" />
              </button>
            </div>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((led) => (
                <span
                  key={led}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    led === activeSalesLed ? 'bg-white border-2 border-[#1F2937]' : 'bg-[#F97316]'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* TEAM 03: OPERATIONS */}
        <section
          aria-label="Operations Module 03"
          style={{ left: 584, top: 388, width: 374, height: 170 }}
          className={`absolute z-10 bg-white rounded-[14px] border-2 border-[#2563EB] px-3.5 py-2.5 hardware-card-interactive flex flex-col justify-between ${
            activePhase === 3 ? 'ring-4 ring-[#2563EB]/20' : ''
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => onDrillToDepartment('operations')}
              className="text-left group cursor-pointer min-w-0"
            >
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="w-3 h-3 rounded-full bg-[#2563EB] shrink-0" aria-hidden="true" />
                <span className="font-sans text-[19px] font-black uppercase tracking-[0.04em] leading-none text-[#111827]">
                  03 OPERATIONS
                </span>
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1D4ED8] opacity-0 group-hover:opacity-100 transition-opacity">
                  Open <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </span>
              </div>
              <div className="font-sans text-[11.5px] font-semibold text-[#4B5563] pl-5 mt-0.5 truncate">
                Delivers work &amp; collects payment
              </div>
            </button>
            <button
              type="button"
              onClick={() => onOpenRoster('operations')}
              className="font-sans text-[10px] font-extrabold uppercase tracking-[0.04em] px-2 py-0.5 rounded-md bg-[#EFF6FF] border border-[#93C5FD] text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer whitespace-nowrap shrink-0 mt-0.5"
            >
              6 WORKERS
            </button>
          </div>

          <button
            type="button"
            onClick={() => onDrillToDepartment('operations')}
            aria-label="Open 03 Operations sub-dashboard"
            className="w-full h-[64px] rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 flex items-center justify-center cursor-pointer"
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
                    <rect x={tx} y={60} width="60" height="28" rx="3" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.6" />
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
              <button
                type="button"
                onClick={() => openIntegration('gmail')}
                aria-label="Inspect Gmail Inbox integration"
                className="cursor-pointer rounded-md transition-transform hover:scale-110"
              >
                <ToolSpriteBadge id="gmail" title="Gmail Inbox Sorter" />
              </button>
              <button
                type="button"
                onClick={() => openIntegration('drive')}
                aria-label="Inspect Google Drive integration"
                className="cursor-pointer rounded-md transition-transform hover:scale-110"
              >
                <ToolSpriteBadge id="drive" title="Drive File Organizer" />
              </button>
              <button
                type="button"
                onClick={() => openIntegration('jobber')}
                aria-label="Inspect Jobber integration"
                className="cursor-pointer rounded-md transition-transform hover:scale-110"
              >
                <ToolSpriteBadge id="jobber" title="Jobber Dispatch" />
              </button>
            </div>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((led) => (
                <span
                  key={led}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    led === activeOpsLed ? 'bg-white border-2 border-[#1F2937]' : 'bg-[#2563EB]'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            COLUMN 4: 9 BRANCHED WORKER CARDS
           ================================================================ */}
        {MARKETING_BRANCHES.map((node) =>
          renderSubNodeCard(node, {
            border: 'border-[#F472B6]',
            badgeBg: 'bg-[#FDF2F8]',
            hover: 'hover:border-[#EC4899] hover:bg-[#FDF2F8]/50',
            dot: 'bg-[#EC4899]',
          }),
        )}
        {SALES_BRANCHES.map((node) =>
          renderSubNodeCard(node, {
            border: 'border-[#FB923C]',
            badgeBg: 'bg-[#FFF7ED]',
            hover: 'hover:border-[#F97316] hover:bg-[#FFF7ED]/50',
            dot: 'bg-[#F97316]',
          }),
        )}
        {OPERATIONS_BRANCHES.map((node) =>
          renderSubNodeCard(node, {
            border: 'border-[#60A5FA]',
            badgeBg: 'bg-[#EFF6FF]',
            hover: 'hover:border-[#2563EB] hover:bg-[#EFF6FF]/50',
            dot: 'bg-[#2563EB]',
          }),
        )}

        {/* ================================================================
            BOTTOM ROW: 4 MODULAR ADMIN CARDS
           ================================================================ */}
        <div
          data-testid="bottom-admin-grid"
          style={{ left: 20, top: 584, width: 1484, height: 156 }}
          className="absolute z-10 grid grid-cols-4 gap-3.5"
        >
          {/* Card 1: REVENUE & MARGIN */}
          <section
            aria-label="Revenue and Margin"
            className="bg-white rounded-[14px] border-[1.8px] border-[#1F2937] p-3 hardware-card-shadow flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  onInspectItem(buildBusinessMetricInspectorItem(businessPeriod, 'summary', activePreset))
                }
                className="font-sans text-[11px] font-black uppercase tracking-[0.05em] text-[#111827] hover:underline cursor-pointer truncate"
              >
                REVENUE &amp; MARGIN
              </button>
              <div
                role="group"
                aria-label="Revenue period"
                className="inline-flex items-center rounded-md bg-[#F3F4F6] border border-[#D1D5DB] p-0.5 shrink-0"
              >
                {(['today', '7d', '30d'] as const).map((pid) => {
                  const isActive = businessPeriod === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setBusinessPeriod(pid)}
                      aria-pressed={isActive}
                      className={`px-1.5 py-0.5 rounded font-sans text-[10px] font-extrabold cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-white text-[#111827] border border-[#D1D5DB]'
                          : 'text-[#6B7280] hover:text-[#111827] border border-transparent'
                      }`}
                    >
                      {BUSINESS_SUMMARY_PERIODS[pid].shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {periodSummary.metrics.map((metric) => (
                <button
                  key={metric.id}
                  type="button"
                  onClick={() =>
                    onInspectItem(
                      buildBusinessMetricInspectorItem(businessPeriod, metric.id, activePreset),
                    )
                  }
                  className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] hover:border-[#1F2937] px-2 py-1.5 text-left cursor-pointer transition-colors"
                >
                  <div className="font-sans text-[9.5px] font-bold uppercase text-[#6B7280]">
                    {metric.label}
                  </div>
                  <div className="font-sans text-sm font-black text-[#111827] tabular-nums leading-tight mt-0.5">
                    {metric.value}
                  </div>
                  <div className="font-sans text-[9.5px] font-semibold text-[#047857] truncate mt-0.5">
                    {metric.trend}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Card 2: APPROVAL QUEUE (BOSS WAWIE) */}
          <section
            aria-label="Approval Queue"
            className="bg-white rounded-[14px] border-[1.8px] border-[#1F2937] p-3 hardware-card-shadow flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-sans text-[11px] font-black uppercase tracking-[0.05em] text-[#111827] truncate">
                APPROVAL QUEUE (BOSS WAWIE)
              </span>
              <span
                className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${
                  hasPendingApproval
                    ? 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]'
                    : 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                }`}
              >
                {hasPendingApproval ? `${pendingCount} Pending` : '0 Pending'}
              </span>
            </div>

            <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-2">
              <div className="font-sans text-[10px] font-bold uppercase text-[#6B7280]">
                {hasPendingApproval ? 'Next Item Waiting' : 'All Decisions Approved'}
              </div>
              <div className="font-sans text-xs font-extrabold text-[#111827] truncate mt-0.5">
                {pendingApprovals[0]?.title ?? 'Everything approved and executing smoothly ✓'}
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenApprovalCenter}
              className={`w-full py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                hasPendingApproval
                  ? 'bg-[#EF4444] hover:bg-[#DC2626] text-white'
                  : 'bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#111827] border border-[#D1D5DB]'
              }`}
            >
              Review Queue ({pendingCount})
            </button>
          </section>

          {/* Card 3: SYSTEM HEALTH & AI SPEND (ADMIN) */}
          <button
            type="button"
            onClick={() =>
              onInspectItem(buildAdminHealthInspectorItem(servicesHealth, dailySpendUsd, spendCapUsd))
            }
            data-testid="admin-health-card"
            className="bg-white rounded-[14px] border-[1.8px] border-[#1F2937] hover:border-[#2563EB] p-3 hardware-card-interactive flex flex-col justify-between text-left cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="font-sans text-[11px] font-black uppercase tracking-[0.05em] text-[#111827] truncate">
                SYSTEM HEALTH &amp; AI SPEND
              </span>
              {zernioBlocked ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#FEF2F2] border border-[#FECACA] font-mono text-[9.5px] font-bold text-[#B91C1C] shrink-0">
                  <ShieldAlert className="w-3 h-3" aria-hidden="true" />
                  Zernio: Auth 401
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] font-mono text-[9.5px] font-bold text-[#047857] shrink-0">
                  All 6 APIs OK
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 w-full">
              {[
                ['antigravity', 'stripe', 'elevenlabs'],
                ['claude', 'twilio', 'zernio'],
              ].map((colIds, colIdx) => (
                <div key={colIdx} className="space-y-1.5">
                  {colIds.map((id) => {
                    const svc = servicesHealth.find((s) => s.id === id);
                    if (!svc) return null;
                    const displayLabel = svc.id === 'zernio' && svc.status !== 'healthy' ? 'Zernio (Auth 401)' : svc.label;
                    return (
                      <div key={svc.id} className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            svc.status === 'healthy' ? 'bg-[#10B981]' : 'bg-[#EF4444]'
                          }`}
                        />
                        <span className="font-mono text-[10px] font-semibold text-[#374151] truncate">
                          {displayLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="w-full space-y-1">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold tabular-nums">
                <span className="text-[#4B5563]">Daily AI &amp; TTS Spend</span>
                <span className={spendHigh ? 'text-[#DC2626]' : 'text-[#111827]'}>
                  ${dailySpendUsd.toFixed(2)} / ${spendCapUsd.toFixed(2)} ({spendPct}%)
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] overflow-hidden">
                <div
                  className={`h-full rounded-full ${spendHigh ? 'bg-[#EF4444]' : 'bg-[#10B981]'}`}
                  style={{ width: `${Math.min(100, spendPct)}%` }}
                />
              </div>
            </div>
          </button>

          {/* Card 4: WORKSPACE SYNC & LIVE LOG */}
          <section
            aria-label="Workspace Sync and Live Log"
            className="bg-white rounded-[14px] border-[1.8px] border-[#1F2937] p-3 hardware-card-shadow flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="font-sans text-[11px] font-black uppercase tracking-[0.05em] text-[#111827] truncate">
                WORKSPACE SYNC &amp; LIVE LOG
              </span>
              <button
                type="button"
                onClick={() => onInspectItem(buildActivityFeedInspectorItem(runLogs))}
                className="font-sans text-[10px] font-bold text-[#2563EB] hover:underline shrink-0 cursor-pointer"
              >
                View All ↗
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleFolderClick(activeFolder)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#DDD6FE] bg-[#F5F3FF] text-[10px] font-semibold text-[#5B21B6] hover:bg-[#EDE9FE] truncate cursor-pointer flex-1 min-w-0"
              >
                <Folder className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span className="truncate">Sync {activeFolder.label}</span>
              </button>
              <button
                type="button"
                onClick={() => onInspectItem(ECOSYSTEM_INSPECTOR_ITEMS['macro-customer-record'])}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] text-[10px] font-semibold text-[#374151] hover:bg-[#F3F4F6] shrink-0 cursor-pointer"
              >
                <Database className="w-3 h-3 text-[#2563EB] shrink-0" aria-hidden="true" />
                <span>Client Book</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onInspectItem(buildActivityFeedInspectorItem(runLogs))}
              data-testid="run-log-lines"
              className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#F3F4F6] border border-[#E5E7EB] hover:bg-[#E5E7EB]/70 font-mono text-[10.5px] text-[#1F2937] text-left cursor-pointer transition-colors"
            >
              <span className="truncate">{latestLog}</span>
              <span className="inline-block w-1.5 h-3 bg-[#1F2937] shrink-0 anim-blink" />
            </button>
          </section>
        </div>
      </div>

      {/* Bottom-left Pan / Zoom Controls */}
      <div
        className="absolute bottom-4 left-4 z-30 flex items-center gap-1 bg-white border-[1.5px] border-[#1F2937] rounded-xl px-1.5 py-1 shadow-xs"
        role="toolbar"
        aria-label="Canvas zoom controls"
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
          aria-label="Fit workflow to view"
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
            Drop *_state.json to inspect WAWAGENTIC pipeline
          </p>
        </div>
      )}
    </div>
  );
}
