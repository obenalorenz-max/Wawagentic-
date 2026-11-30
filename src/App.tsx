import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { SAMPLE_PIPELINE_STATE, SAMPLE_STATE_FILENAME } from './data/sampleState';
import {
  buildOwnerApprovalInspectorItem,
  INITIAL_RUN_LOGS,
} from './data/ecosystemData';
import type { BranchSpotlightSpec } from './data/spotlightBranches';
import type {
  ActiveView,
  AppMode,
  DepartmentKey,
  InspectorItem,
  MicroAgentSpec,
  SimSpeed,
  SpotlightBranchId,
  WorkflowNode,
} from './types/pipeline';
import {
  buildPipelineRunLogs,
  parsePipelineStateJson,
  resolveFailedPipelineStep,
  workflowNodeToInspectorItem,
} from './utils/pipelineParser';
import { TopCommandBar } from './components/TopCommandBar';
import { Tier1MacroCanvas } from './components/Tier1MacroCanvas';
import { MicroAgentRosterModal } from './components/MicroAgentRosterModal';
import { Tier2SalesView } from './components/Tier2SalesView';
import { Tier2MarketingView } from './components/Tier2MarketingView';
import { Tier2OperationsView } from './components/Tier2OperationsView';
import { AiraPipelineView } from './components/AiraPipelineView';
import { InspectorDrawer } from './components/InspectorDrawer';

const STREAMING_ECOSYSTEM_EVENTS = [
  '> 16:08 drive.sync /voice ok',
  '> 16:12 lead.qualify score 92',
  '> 16:15 social.post buffer ok',
  '> 16:19 files.hash 40 sorted',
];

export default function App() {
  const [mode, setMode] = useState<AppMode>('ecosystem');
  const [activeView, setActiveView] = useState<ActiveView>('macro');
  const [rosterDept, setRosterDept] = useState<DepartmentKey | null>(null);
  const [highlightedWidgetId, setHighlightedWidgetId] = useState<string | null>(null);
  const [spotlightBranchId, setSpotlightBranchId] = useState<SpotlightBranchId | null>(null);

  const [isSimRunning, setIsSimRunning] = useState(true);
  const [simSpeed, setSimSpeed] = useState<SimSpeed>(1);
  const [macroPhase, setMacroPhase] = useState(0);
  const [socialPostedCount, setSocialPostedCount] = useState(1);

  const [hasPendingApproval, setHasPendingApproval] = useState(true);
  const [hasActiveAlert, setHasActiveAlert] = useState(true);
  const [ecosystemLogs, setEcosystemLogs] = useState<string[]>(INITIAL_RUN_LOGS);

  const [graph, setGraph] = useState(() =>
    parsePipelineStateJson(SAMPLE_PIPELINE_STATE, SAMPLE_STATE_FILENAME),
  );
  const [isCustomLoaded, setIsCustomLoaded] = useState(false);
  const [inspectedItem, setInspectedItem] = useState<InspectorItem | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Cycle Macro Phase & rolling RUN LOG entries during live simulation
  useEffect(() => {
    if (!isSimRunning || mode !== 'ecosystem' || activeView !== 'macro') return;
    const intervalMs = simSpeed === 2 ? 1800 : 3400;
    const id = window.setInterval(() => {
      setMacroPhase((p) => {
        const next = (p + 1) % 4;
        const logLine = STREAMING_ECOSYSTEM_EVENTS[next % STREAMING_ECOSYSTEM_EVENTS.length];
        setEcosystemLogs((prev) => [...prev.slice(-10), logLine]);
        return next;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isSimRunning, simSpeed, mode, activeView]);

  const pipelineInspectorItems = useMemo(
    () =>
      graph.nodes.map((node) => {
        const st = graph.stages.find((s) => s.key === node.stageKey);
        return workflowNodeToInspectorItem(node, st?.label);
      }),
    [graph],
  );

  const handleLoadJsonFile = useCallback(async (file: File) => {
    setLoadError(null);
    try {
      const text = await file.text();
      const nextGraph = parsePipelineStateJson(text, file.name);
      setGraph(nextGraph);
      setIsCustomLoaded(true);
      setMode('pipeline');
      setInspectedItem(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load the selected JSON file.';
      setLoadError(message);
    }
  }, []);

  const handleResetSample = useCallback(() => {
    setLoadError(null);
    setGraph(parsePipelineStateJson(SAMPLE_PIPELINE_STATE, SAMPLE_STATE_FILENAME));
    setIsCustomLoaded(false);
    setInspectedItem(null);
  }, []);

  const handleApproveHumanGate = useCallback(() => {
    const now = new Date();
    const hh = String(now.getUTCHours()).padStart(2, '0');
    const mm = String(now.getUTCMinutes()).padStart(2, '0');
    setHasPendingApproval((prev) => {
      const nextPending = !prev;
      setHasActiveAlert(nextPending);
      setEcosystemLogs((logs) => [
        ...logs.slice(-10),
        nextPending ? `> ${hh}:${mm} owner.review reopened` : `> ${hh}:${mm} human.approve ok`,
      ]);
      setInspectedItem((cur) =>
        cur?.id === 'owner-approval-gate' ? buildOwnerApprovalInspectorItem(nextPending) : cur,
      );
      return nextPending;
    });
  }, []);

  const handleRetryFailedStep = useCallback(() => {
    setGraph((prev) => {
      const resolved = resolveFailedPipelineStep(prev);
      setInspectedItem((cur) => {
        if (!cur) return null;
        const match = resolved.nodes.find((n) => n.id === cur.id);
        if (!match) return cur;
        const st = resolved.stages.find((s) => s.key === match.stageKey);
        return workflowNodeToInspectorItem(match, st?.label);
      });
      return resolved;
    });
    setHasPendingApproval(false);
    setHasActiveAlert(false);
  }, []);

  const handleSelectWorkflowNode = useCallback(
    (node: WorkflowNode) => {
      const st = graph.stages.find((s) => s.key === node.stageKey);
      setInspectedItem(workflowNodeToInspectorItem(node, st?.label));
    },
    [graph.stages],
  );

  const handleOpenLogsDrawer = useCallback(() => {
    if (inspectedItem) {
      setInspectedItem(null);
      return;
    }
    if (mode === 'pipeline') {
      const firstAlert =
        graph.nodes.find((n) => n.status === 'failed') ?? graph.nodes[0];
      if (firstAlert) {
        const st = graph.stages.find((s) => s.key === firstAlert.stageKey);
        setInspectedItem(workflowNodeToInspectorItem(firstAlert, st?.label));
        return;
      }
    }
    setInspectedItem({
      id: 'command-center-state',
      title: `${graph.orchestrator} · ${graph.sourceFileName}`,
      contextLabel: 'Pipeline State & Live Telemetry',
      subtitle: `run_id: ${graph.runId}`,
      status: graph.totals.failed > 0 ? 'failed' : graph.totals.pending > 0 ? 'pending' : 'done',
      filePath: `runs/${graph.runId}/${graph.sourceFileName}`,
      canRetryStep: graph.totals.failed > 0,
      payload: {
        ...graph.rawState,
        run_logs: mode === 'pipeline' ? buildPipelineRunLogs(graph) : ecosystemLogs,
      },
    });
  }, [inspectedItem, mode, graph, ecosystemLogs]);

  const handleDrillToWidget = useCallback(
    (dept: DepartmentKey, widgetId: string, agent: MicroAgentSpec) => {
      setRosterDept(null);
      setMode('ecosystem');
      setActiveView(dept);
      setSpotlightBranchId(null);
      setHighlightedWidgetId(widgetId);
      setInspectedItem({
        id: agent.id,
        title: agent.name,
        contextLabel: `0${dept === 'marketing' ? 1 : dept === 'sales' ? 2 : 3} ${dept.toUpperCase()}`,
        subtitle: agent.summary,
        status: agent.status,
        filePath: agent.filePath,
        payload: agent.payload,
      });
      window.setTimeout(() => {
        document.getElementById(widgetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    },
    [],
  );

  const handleOpenSpotlight = useCallback((spec: BranchSpotlightSpec) => {
    setRosterDept(null);
    setMode('ecosystem');
    setActiveView(spec.department);
    setSpotlightBranchId(spec.id);
    setHighlightedWidgetId(null);
    setInspectedItem(null);
  }, []);

  const handleIncrementSocialPosted = useCallback(() => {
    setSocialPostedCount((c) => c + 1);
  }, []);

  return (
    <div
      className={`h-screen w-screen flex flex-col overflow-hidden bg-[#F7F8FA] text-[#1F2937] ${
        !isSimRunning ? 'sim-paused' : ''
      }`}
    >
      <TopCommandBar
        mode={mode}
        onModeChange={(nextMode) => {
          setMode(nextMode);
          setInspectedItem(null);
        }}
        activeView={activeView}
        onViewChange={(view) => {
          setMode('ecosystem');
          setActiveView(view);
          setSpotlightBranchId(null);
          setHighlightedWidgetId(null);
        }}
        macroPhase={macroPhase}
        isSimRunning={isSimRunning}
        onToggleSim={() => setIsSimRunning((r) => !r)}
        simSpeed={simSpeed}
        onSpeedChange={setSimSpeed}
        onFileSelected={handleLoadJsonFile}
        isCustomLoaded={isCustomLoaded}
        onResetSample={handleResetSample}
        onOpenLogsDrawer={handleOpenLogsDrawer}
        graph={graph}
        socialPostedCount={socialPostedCount}
      />

      {loadError && (
        <div
          role="alert"
          className="bg-[#FEF2F2] border-b border-[#FECACA] px-5 py-2 flex items-center justify-between gap-3 text-xs text-[#991B1B] shrink-0"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0" aria-hidden="true" />
            <span className="truncate font-semibold">{loadError}</span>
          </div>
          <button
            type="button"
            onClick={() => setLoadError(null)}
            aria-label="Dismiss error"
            className="p-1 rounded hover:bg-[#FEE2E2] text-[#B91C1C] shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <main className="flex-1 flex min-h-0 relative overflow-hidden">
        {mode === 'pipeline' ? (
          <AiraPipelineView
            graph={graph}
            selectedNodeId={inspectedItem?.id ?? null}
            isSimRunning={isSimRunning}
            simSpeed={simSpeed}
            onSelectNode={handleSelectWorkflowNode}
            onInspectItem={setInspectedItem}
            onRetryFailedStep={handleRetryFailedStep}
            onFileDropped={handleLoadJsonFile}
          />
        ) : activeView === 'sales' ? (
          <Tier2SalesView
            isSimRunning={isSimRunning}
            simSpeed={simSpeed}
            highlightedWidgetId={highlightedWidgetId}
            spotlightBranchId={spotlightBranchId}
            onClearSpotlight={() => setSpotlightBranchId(null)}
            onBackToMacro={() => {
              setActiveView('macro');
              setSpotlightBranchId(null);
              setHighlightedWidgetId(null);
            }}
            onOpenRoster={() => setRosterDept('sales')}
            onInspectItem={setInspectedItem}
          />
        ) : activeView === 'marketing' ? (
          <Tier2MarketingView
            isSimRunning={isSimRunning}
            simSpeed={simSpeed}
            highlightedWidgetId={highlightedWidgetId}
            spotlightBranchId={spotlightBranchId}
            onClearSpotlight={() => setSpotlightBranchId(null)}
            socialPostedCount={socialPostedCount}
            onIncrementSocialPosted={handleIncrementSocialPosted}
            onBackToMacro={() => {
              setActiveView('macro');
              setSpotlightBranchId(null);
              setHighlightedWidgetId(null);
            }}
            onOpenRoster={() => setRosterDept('marketing')}
            onInspectItem={setInspectedItem}
          />
        ) : activeView === 'operations' ? (
          <Tier2OperationsView
            isSimRunning={isSimRunning}
            simSpeed={simSpeed}
            highlightedWidgetId={highlightedWidgetId}
            spotlightBranchId={spotlightBranchId}
            onClearSpotlight={() => setSpotlightBranchId(null)}
            onBackToMacro={() => {
              setActiveView('macro');
              setSpotlightBranchId(null);
              setHighlightedWidgetId(null);
            }}
            onOpenRoster={() => setRosterDept('operations')}
            onInspectItem={setInspectedItem}
          />
        ) : (
          <Tier1MacroCanvas
            activePhase={macroPhase}
            isSimRunning={isSimRunning}
            simSpeed={simSpeed}
            hasPendingApproval={hasPendingApproval}
            hasActiveAlert={hasActiveAlert}
            onApproveHumanGate={handleApproveHumanGate}
            onDrillToDepartment={(view) => {
              setActiveView(view);
              setSpotlightBranchId(null);
              setHighlightedWidgetId(null);
            }}
            onOpenSpotlight={handleOpenSpotlight}
            onOpenRoster={setRosterDept}
            onInspectItem={setInspectedItem}
            runLogs={ecosystemLogs}
            onFileDropped={handleLoadJsonFile}
          />
        )}

        <InspectorDrawer
          item={inspectedItem}
          allItems={pipelineInspectorItems}
          onClose={() => setInspectedItem(null)}
          onSelectItem={setInspectedItem}
          onRetryFailedStep={handleRetryFailedStep}
          onApproveGate={() => {
            if (hasPendingApproval) handleApproveHumanGate();
          }}
        />
      </main>

      <MicroAgentRosterModal
        department={rosterDept}
        onClose={() => setRosterDept(null)}
        onDrillToWidget={handleDrillToWidget}
      />
    </div>
  );
}
