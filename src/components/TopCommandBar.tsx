import { useRef, type ChangeEvent } from 'react';
import { FileJson2, Pause, Play, RotateCcw, Upload } from 'lucide-react';
import type {
  ActiveView,
  AppMode,
  ParsedPipelineGraph,
  SimSpeed,
} from '../types/pipeline';

interface TopCommandBarProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
  macroPhase: number;
  isSimRunning: boolean;
  onToggleSim: () => void;
  simSpeed: SimSpeed;
  onSpeedChange: (speed: SimSpeed) => void;
  onFileSelected: (file: File) => void;
  isCustomLoaded: boolean;
  onResetSample: () => void;
  onOpenLogsDrawer: () => void;
  graph: ParsedPipelineGraph;
  socialPostedCount: number;
}

export function TopCommandBar({
  mode,
  onModeChange,
  activeView,
  onViewChange,
  macroPhase,
  isSimRunning,
  onToggleSim,
  simSpeed,
  onSpeedChange,
  onFileSelected,
  isCustomLoaded,
  onResetSample,
  onOpenLogsDrawer,
  graph,
  socialPostedCount,
}: TopCommandBarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    event.target.value = '';
  };

  const renderTwinKpis = () => {
    if (mode === 'pipeline') {
      const hasError = graph.totals.failed > 0;
      return (
        <div className="flex items-center gap-2.5">
          <div
            className={`rounded-[12px] px-4 py-1.5 border-[1.5px] flex flex-col justify-center min-w-[138px] transition-colors ${
              hasError
                ? 'border-[#EF4444] bg-[#FEF2F2]'
                : 'border-[#10B981] bg-[#ECFDF5]'
            }`}
          >
            <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#4B5563]">
              AIRA PIPELINE
            </span>
            <span
              className={`text-lg font-extrabold leading-tight tabular-nums ${
                hasError ? 'text-[#DC2626]' : 'text-[#059669]'
              }`}
            >
              {graph.totals.done} / {graph.totals.totalNodes} DONE
            </span>
          </div>
          <div className="rounded-[12px] px-4 py-1.5 border-[1.5px] border-[#E5E7EB] bg-[#F3F4F6] flex flex-col justify-center min-w-[148px]">
            <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#6B7280]">
              ELEVENLABS · RUN
            </span>
            <span className="text-sm font-extrabold tracking-[0.04em] text-[#1F2937] uppercase tabular-nums">
              {graph.totals.creditsUsed ? `${graph.totals.creditsUsed.toLocaleString()} CR` : graph.runId}
            </span>
          </div>
        </div>
      );
    }

    if (activeView === 'sales') {
      return (
        <div className="flex items-center gap-2.5" data-testid="twin-kpis">
          <div className="rounded-[12px] px-4 py-1.5 border-[1.5px] border-[#E5E7EB] bg-[#F3F4F6] flex flex-col items-center justify-center min-w-[126px]">
            <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#6B7280]">
              FOLLOW-UPS
            </span>
            <div className="flex items-center gap-1.5 h-6">
              <span className="w-2 h-2 rounded-full bg-[#F97316] animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-[#F97316] animate-bounce [animation-delay:120ms]" />
              <span className="w-2 h-2 rounded-full bg-[#F97316] animate-bounce [animation-delay:240ms]" />
            </div>
          </div>
          <div className="rounded-[12px] px-4 py-1.5 border-[1.5px] border-[#E5E7EB] bg-[#F3F4F6] flex flex-col items-center justify-center min-w-[126px]">
            <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#6B7280]">
              UNTIL THEY
            </span>
            <div className="flex items-center gap-1.5 h-6">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-bounce [animation-delay:120ms]" />
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-bounce [animation-delay:240ms]" />
            </div>
          </div>
        </div>
      );
    }

    if (activeView === 'marketing') {
      return (
        <div className="flex items-center gap-2.5" data-testid="twin-kpis">
          <div className="rounded-[12px] px-4 py-1.5 border-[1.5px] border-[#EC4899] bg-[#FDF2F8] flex flex-col justify-center min-w-[122px]">
            <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#BE185D]">
              POSTS LIVE
            </span>
            <span className="text-xl font-extrabold leading-tight text-[#EC4899] tabular-nums">
              {socialPostedCount}
            </span>
          </div>
          <div className="rounded-[12px] px-4 py-1.5 border-[1.5px] border-[#E5E7EB] bg-[#F3F4F6] flex flex-col justify-center min-w-[130px]">
            <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#6B7280]">
              SOCIALS
            </span>
            <span className="text-sm font-extrabold tracking-[0.06em] text-[#1F2937] uppercase">
              POSTING
            </span>
          </div>
        </div>
      );
    }

    if (activeView === 'operations') {
      return (
        <div className="flex items-center gap-2.5" data-testid="twin-kpis">
          <div className="rounded-[12px] px-4 py-1.5 border-[1.5px] border-[#2563EB] bg-[#EFF6FF] flex flex-col justify-center min-w-[144px]">
            <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#1D4ED8]">
              TODAY&apos;S HEALTH
            </span>
            <span className="text-base font-extrabold tracking-[0.05em] leading-tight text-[#2563EB] uppercase">
              ON YOUR DESK
            </span>
          </div>
          <div className="rounded-[12px] px-4 py-1.5 border-[1.5px] border-[#E5E7EB] bg-[#F3F4F6] flex flex-col justify-center min-w-[120px]">
            <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#6B7280]">
              EVERY
            </span>
            <span className="text-base font-extrabold tracking-[0.05em] leading-tight text-[#1F2937] uppercase">
              MORNING
            </span>
          </div>
        </div>
      );
    }

    // Macro Phases 0..3 (Execution order: 01 Marketing -> 02 Sales -> 03 Operations)
    const phaseConfigs = [
      {
        leftLabel: 'AI WORKERS',
        leftValue: '24',
        leftClass: 'border-[#EC4899] bg-[#FDF2F8]',
        leftText: 'text-[#EC4899] text-xl',
        rightLabel: 'ONE TEAM FOR',
        rightValue: 'MKT · SALES · OPS',
      },
      {
        leftLabel: 'RUNS YOUR',
        leftValue: 'MARKETING',
        leftClass: 'border-[#EC4899] bg-[#FDF2F8]',
        leftText: 'text-[#EC4899] text-base',
        rightLabel: 'TEAMS',
        rightValue: '1 / 3',
      },
      {
        leftLabel: 'RUNS YOUR',
        leftValue: 'SALES',
        leftClass: 'border-[#F97316] bg-[#FFF7ED]',
        leftText: 'text-[#F97316] text-base',
        rightLabel: 'TEAMS',
        rightValue: '2 / 3',
      },
      {
        leftLabel: 'RUNS YOUR',
        leftValue: 'OPERATIONS',
        leftClass: 'border-[#2563EB] bg-[#EFF6FF]',
        leftText: 'text-[#2563EB] text-base',
        rightLabel: 'TEAMS',
        rightValue: '3 / 3',
      },
    ];
    const cfg = phaseConfigs[macroPhase % 4];

    return (
      <div className="flex items-center gap-2.5" data-testid="twin-kpis">
        <div
          className={`rounded-[12px] px-4 py-1.5 border-[1.5px] flex flex-col justify-center min-w-[132px] transition-colors duration-300 ${cfg.leftClass}`}
        >
          <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#4B5563]">
            {cfg.leftLabel}
          </span>
          <span className={`font-extrabold leading-tight tracking-[0.04em] tabular-nums ${cfg.leftText}`}>
            {cfg.leftValue}
          </span>
        </div>
        <div className="rounded-[12px] px-4 py-1.5 border-[1.5px] border-[#E5E7EB] bg-[#F3F4F6] flex flex-col justify-center min-w-[152px]">
          <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#6B7280]">
            {cfg.rightLabel}
          </span>
          <span className="text-sm font-extrabold tracking-[0.04em] leading-tight text-[#1F2937] uppercase tabular-nums">
            {cfg.rightValue}
          </span>
        </div>
      </div>
    );
  };

  return (
    <header className="bg-white border-b border-[#E5E7EB] px-4 py-2.5 flex flex-col gap-2 shrink-0 z-30">
      {/* Primary Single-Row Executive Command Bar */}
      <div className="flex items-center justify-between gap-4 flex-wrap xl:flex-nowrap">
        {/* Left Navigation Cluster */}
        <div className="flex items-center gap-3 min-w-0 flex-wrap">
          <button
            type="button"
            onClick={() => {
              onModeChange('ecosystem');
              onViewChange('macro');
            }}
            className="flex items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md px-1 py-0.5 shrink-0"
          >
            <span className="w-6 h-6 rounded-[6px] bg-[#1F2937] text-white font-mono text-[11px] font-bold inline-flex items-center justify-center shrink-0">
              AO
            </span>
            <span className="text-sm font-extrabold tracking-[0.06em] text-[#1F2937] uppercase whitespace-nowrap">
              AIRA OPS CANVAS
            </span>
          </button>

          {/* Mode Switcher */}
          <div
            className="inline-flex items-center p-0.5 bg-[#F3F4F6] border border-[#D1D5DB] rounded-lg shrink-0"
            role="group"
            aria-label="Command center mode"
          >
            <button
              type="button"
              onClick={() => onModeChange('ecosystem')}
              aria-pressed={mode === 'ecosystem'}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'ecosystem'
                  ? 'bg-white text-[#1F2937] shadow-xs border border-[#D1D5DB]'
                  : 'text-[#6B7280] hover:text-[#1F2937] border border-transparent'
              }`}
            >
              Business Ecosystem (24 Workers)
            </button>
            <button
              type="button"
              onClick={() => onModeChange('pipeline')}
              aria-pressed={mode === 'pipeline'}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'pipeline'
                  ? 'bg-white text-[#1F2937] shadow-xs border border-[#D1D5DB]'
                  : 'text-[#6B7280] hover:text-[#1F2937] border border-transparent'
              }`}
            >
              Aira Python Pipeline
            </button>
          </div>

          {/* Tier Breadcrumbs (Ecosystem Mode) */}
          {mode === 'ecosystem' && (
            <nav aria-label="Module drill-down breadcrumb" className="hidden 2xl:flex items-center gap-1 text-xs">
              {(
                [
                  { id: 'macro', label: 'Command Center (All Teams)', activeCls: 'bg-[#1F2937] text-white' },
                  { id: 'marketing', label: '01 Marketing', activeCls: 'bg-[#EC4899] text-white' },
                  { id: 'sales', label: '02 Sales', activeCls: 'bg-[#F97316] text-white' },
                  { id: 'operations', label: '03 Operations', activeCls: 'bg-[#2563EB] text-white' },
                ] as const
              ).map((item) => {
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onViewChange(item.id)}
                    className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive ? item.activeCls : 'text-[#4B5563] hover:bg-[#F3F4F6]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        {/* Center Dynamic Twin KPI Pills */}
        <div className="hidden lg:flex items-center justify-center">{renderTwinKpis()}</div>

        {/* Right Simulation & File Controls */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={onToggleSim}
            aria-pressed={isSimRunning}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border-[1.5px] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              isSimRunning
                ? 'border-[#10B981] bg-[#ECFDF5] text-[#065F46]'
                : 'border-[#D1D5DB] bg-white text-[#374151] hover:bg-[#F3F4F6]'
            }`}
          >
            {isSimRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Live Sim</span>
              </>
            )}
          </button>

          <div
            className="inline-flex items-center bg-[#F3F4F6] border border-[#D1D5DB] rounded-lg p-0.5 shrink-0"
            role="group"
            aria-label="Simulation speed"
          >
            {([1, 2] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onSpeedChange(spd)}
                aria-pressed={simSpeed === spd}
                className={`px-2 py-1 rounded-md font-mono text-[11px] font-bold cursor-pointer transition-colors ${
                  simSpeed === spd
                    ? 'bg-white text-[#1F2937] shadow-xs border border-[#D1D5DB]'
                    : 'text-[#6B7280] hover:text-[#1F2937] border border-transparent'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          {isCustomLoaded && (
            <button
              type="button"
              onClick={onResetSample}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#374151] bg-white border border-[#D1D5DB] rounded-lg hover:bg-[#F3F4F6] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            tabIndex={-1}
            aria-hidden="true"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#1F2937] rounded-lg hover:bg-[#111827] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Load State JSON</span>
          </button>

          <button
            type="button"
            onClick={onOpenLogsDrawer}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1F2937] bg-white border-[1.5px] border-[#1F2937] rounded-lg hover:bg-[#F3F4F6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileJson2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>JSON / Logs</span>
            <span className="font-mono text-[10.5px] text-[#4B5563] tabular-nums">
              {graph.totals.done}✓ · {graph.totals.pending}… · {graph.totals.failed}✕
            </span>
          </button>
        </div>
      </div>

      {/* Responsive secondary breadcrumb strip for < 2xl screens when in ecosystem mode */}
      {mode === 'ecosystem' && (
        <div className="flex 2xl:hidden items-center justify-between gap-2 pt-1 border-t border-[#F3F4F6] overflow-x-auto">
          <nav aria-label="Teams navigation" className="flex items-center gap-1 text-xs">
            {(
              [
                { id: 'macro', label: 'Command Center (All Teams)', activeCls: 'bg-[#1F2937] text-white' },
                { id: 'marketing', label: '01 Marketing', activeCls: 'bg-[#EC4899] text-white' },
                { id: 'sales', label: '02 Sales', activeCls: 'bg-[#F97316] text-white' },
                { id: 'operations', label: '03 Operations', activeCls: 'bg-[#2563EB] text-white' },
              ] as const
            ).map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onViewChange(item.id)}
                  className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive ? item.activeCls : 'text-[#4B5563] hover:bg-[#F3F4F6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="flex lg:hidden items-center shrink-0">{renderTwinKpis()}</div>
        </div>
      )}
    </header>
  );
}
