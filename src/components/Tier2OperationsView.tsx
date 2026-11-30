import { useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, Users } from 'lucide-react';
import type { InspectorItem, SimSpeed, SpotlightBranchId } from '../types/pipeline';
import { DEPARTMENT_ROSTERS } from '../data/ecosystemData';
import { getSpotlightSpecById } from '../data/spotlightBranches';
import { AgentTag } from './AgentBadge';
import { HardwareRackFooter } from './HardwareRackFooter';
import { SpotlightShell } from './SpotlightShell';
import { HumanAvatarSprite, ToolSpriteBadge } from './ToolSprites';

interface Tier2OperationsViewProps {
  isSimRunning: boolean;
  simSpeed: SimSpeed;
  highlightedWidgetId: string | null;
  spotlightBranchId?: SpotlightBranchId | null;
  onClearSpotlight?: () => void;
  onBackToMacro: () => void;
  onOpenRoster: () => void;
  onInspectItem: (item: InspectorItem) => void;
}

type SortRule = 'HASH' | 'DATE' | 'CLIENT';

const FILE_BINS: Array<{
  bin: string;
  files: Record<SortRule, string[]>;
}> = [
  {
    bin: '/jobs',
    files: {
      HASH: ['job_1041.pdf', 'job_1042.pdf', 'job_1043.pdf'],
      DATE: ['29nov_job1043.pdf', '29nov_job1042.pdf', '28nov_job1041.pdf'],
      CLIENT: ['sarah_job1043.pdf', 'aj_job1042.pdf', 'lee_job1041.pdf'],
    },
  },
  {
    bin: '/quotes',
    files: {
      HASH: ['quote_aj.pdf', 'quote_lee.pdf', 'quote_sarah.pdf'],
      DATE: ['29nov_q_sarah.pdf', '28nov_q_lee.pdf', '27nov_q_aj.pdf'],
      CLIENT: ['aj_quote.pdf', 'lee_quote.pdf', 'sarah_quote.pdf'],
    },
  },
  {
    bin: '/photos',
    files: {
      HASH: ['van_storm.jpg', 'boiler_01.jpg', 'sink_after.jpg'],
      DATE: ['29nov_boiler.jpg', '28nov_sink.jpg', '27nov_van.jpg'],
      CLIENT: ['sarah_boiler.jpg', 'lee_sink.jpg', 'fleet_van.jpg'],
    },
  },
];

const KPI_CARDS = [
  {
    label: 'LEADS',
    value: '18',
    tool: 'crm' as const,
    bars: [38, 52, 64, 78, 95],
  },
  {
    label: 'JOBS DONE',
    value: '11',
    tool: 'jobber' as const,
    bars: [45, 60, 54, 82, 92],
  },
  {
    label: 'MONEY IN',
    value: '£8,420',
    tool: 'stripe' as const,
    bars: [34, 48, 70, 86, 100],
  },
  {
    label: 'FACEBOOK ADS',
    value: '£41/LEAD',
    tool: 'meta' as const,
    bars: [88, 76, 68, 58, 52],
  },
];

export function Tier2OperationsView({
  isSimRunning,
  simSpeed,
  highlightedWidgetId,
  spotlightBranchId = null,
  onClearSpotlight,
  onBackToMacro,
  onOpenRoster,
  onInspectItem,
}: Tier2OperationsViewProps) {
  const [tick, setTick] = useState(0);
  const [sortRule, setSortRule] = useState<SortRule>('HASH');

  useEffect(() => {
    if (!isSimRunning) return;
    const ms = simSpeed === 2 ? 850 : 1600;
    const id = window.setInterval(() => setTick((t) => t + 1), ms);
    return () => window.clearInterval(id);
  }, [isSimRunning, simSpeed]);

  const diverterTarget = tick % 3; // 0: NEEDS YOU (-32deg), 1: DRAFTED (0deg), 2: IGNORE (+32deg)
  const paddleAngles = [-30, 0, 30];
  const paddleAngle = paddleAngles[diverterTarget];
  const activeFileBinIdx = tick % 3;

  const inspectOpsAgent = (agentId: string, fallbackTitle: string) => {
    const agent =
      DEPARTMENT_ROSTERS.operations.find((a) => a.id === agentId) ??
      DEPARTMENT_ROSTERS.operations[0];
    onInspectItem({
      id: agent.id,
      title: fallbackTitle,
      contextLabel: '03 OPERATIONS',
      subtitle: agent.summary,
      status: agent.status,
      filePath: agent.filePath,
      payload: agent.payload,
    });
  };

  const cycleSortRule = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSortRule((prev) => (prev === 'HASH' ? 'DATE' : prev === 'DATE' ? 'CLIENT' : 'HASH'));
  };

  const spotlightSpec = getSpotlightSpecById(spotlightBranchId);
  const isSpotlight = spotlightSpec?.department === 'operations';

  const inboxWidget = (
          <section
            id="ops-widget-inbox"
            onClick={() => inspectOpsAgent('ops-inbox-triage', 'INBOX')}
            className={`bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer ${
              highlightedWidgetId === 'ops-widget-inbox'
                ? 'border-[#2563EB] ring-4 ring-[#2563EB]/25'
                : 'border-[#1F2937]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                  INBOX
                </h3>
                <AgentTag name="Inbox Triage Agent" tier="NEON" compact />
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <ToolSpriteBadge id="claude" size="md" />
                <ToolSpriteBadge id="gmail" size="md" />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              {/* Conveyor + Pivoting Diverter Paddle */}
              <div className="lg:col-span-8 flex items-center gap-3">
                <div className="shrink-0">
                  <ToolSpriteBadge id="gmail" size="md" title="Inbound Gmail" />
                </div>
                <svg viewBox="0 0 460 110" className="w-full h-28" aria-hidden="true">
                  {/* Horizontal Conveyor Belt */}
                  <rect
                    x="6"
                    y="45"
                    width="240"
                    height="20"
                    rx="10"
                    fill="#F3F4F6"
                    stroke="#1F2937"
                    strokeWidth="2"
                  />
                  <line
                    x1="18"
                    y1="55"
                    x2="234"
                    y2="55"
                    stroke="#2563EB"
                    strokeWidth="2"
                    strokeDasharray="6 8"
                    className="anim-dash-flow-slow"
                  />

                  {/* Traveling Envelope on Belt */}
                  <g>
                    <rect x="-11" y="-8" width="22" height="16" rx="2.5" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.6" />
                    <path d="M -9 -6 L 0 1 L 9 -6" fill="none" stroke="#EF4444" strokeWidth="1.6" />
                    <animateMotion
                      dur={simSpeed === 2 ? '1.2s' : '2.2s'}
                      repeatCount="indefinite"
                      path="M 24 55 L 235 55"
                    />
                  </g>

                  {/* Trajectory Guides from Diverter to 3 Trays */}
                  <path d="M 262 55 L 445 20" stroke={diverterTarget === 0 ? '#EF4444' : '#E5E7EB'} strokeWidth="2" strokeDasharray="4 4" />
                  <path d="M 262 55 L 445 55" stroke={diverterTarget === 1 ? '#2563EB' : '#E5E7EB'} strokeWidth="2" strokeDasharray="4 4" />
                  <path d="M 262 55 L 445 90" stroke={diverterTarget === 2 ? '#6B7280' : '#E5E7EB'} strokeWidth="2" strokeDasharray="4 4" />

                  {/* Pivoting Blue Diverter Paddle */}
                  <g
                    style={{
                      transform: `rotate(${paddleAngle}deg)`,
                      transformOrigin: '262px 55px',
                      transition: 'transform 350ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                    }}
                  >
                    <rect
                      x="262"
                      y="49"
                      width="68"
                      height="12"
                      rx="6"
                      fill="#93C5FD"
                      stroke="#1F2937"
                      strokeWidth="1.8"
                    />
                  </g>
                  {/* Pivot Motor */}
                  <circle cx="262" cy="55" r="10" fill="#1F2937" />
                  <circle cx="262" cy="55" r="3.5" fill="#FFFFFF" />
                </svg>
              </div>

              {/* 3 Stacked Triage Trays */}
              <div className="lg:col-span-4 space-y-2">
                {[
                  {
                    label: 'NEEDS YOU',
                    count: 3,
                    active: diverterTarget === 0,
                    cls: 'bg-[#FEE2E2] border-[#EF4444] text-[#B91C1C]',
                  },
                  {
                    label: 'DRAFTED',
                    count: 14,
                    active: diverterTarget === 1,
                    cls: 'bg-[#DBEAFE] border-[#2563EB] text-[#1D4ED8]',
                  },
                  {
                    label: 'IGNORE',
                    count: 22,
                    active: diverterTarget === 2,
                    cls: 'bg-[#F3F4F6] border-[#6B7280] text-[#374151]',
                  },
                ].map((tray) => (
                  <div
                    key={tray.label}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-lg border-[1.5px] transition-transform ${tray.cls} ${
                      tray.active ? 'scale-[1.03] shadow-xs' : 'scale-100'
                    }`}
                  >
                    <span className="font-mono text-[11px] font-extrabold tracking-[0.05em]">
                      {tray.label}
                    </span>
                    <span className="font-mono text-sm font-extrabold tabular-nums">
                      {tray.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
  );

  const morningWidget = (
            <section
              id="ops-widget-morning"
              onClick={() => inspectOpsAgent('ops-morning-briefer', 'BEFORE YOU GET TO WORK')}
              className={`bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer ${
                highlightedWidgetId === 'ops-widget-morning'
                  ? 'border-[#2563EB] ring-4 ring-[#2563EB]/25'
                  : 'border-[#1F2937]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                    BEFORE YOU GET TO WORK
                  </h3>
                  <AgentTag name="Morning Briefer Agent" tier="HYD" compact />
                </div>
                <ToolSpriteBadge id="claude" size="md" />
              </div>

              <div className="flex items-center justify-around gap-4 py-1">
                {/* Analog 8:00 AM Clock Sprite */}
                <div className="flex flex-col items-center gap-2">
                  <svg viewBox="0 0 100 100" className="w-[88px] h-[88px]" aria-hidden="true">
                    <circle cx="50" cy="50" r="44" fill="#93C5FD" stroke="#1F2937" strokeWidth="2.2" />
                    <circle cx="50" cy="50" r="36" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.5" />
                    {Array.from({ length: 12 }).map((_, i) => {
                      const rad = ((i * 30 - 90) * Math.PI) / 180;
                      const x1 = 50 + Math.cos(rad) * 29;
                      const y1 = 50 + Math.sin(rad) * 29;
                      const x2 = 50 + Math.cos(rad) * 33;
                      const y2 = 50 + Math.sin(rad) * 33;
                      return (
                        <line
                          key={i}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="#1F2937"
                          strokeWidth={i % 3 === 0 ? '2' : '1.2'}
                        />
                      );
                    })}
                    {/* Hour hand pointing at 8 */}
                    <line x1="50" y1="50" x2="31" y2="61" stroke="#1F2937" strokeWidth="3.2" strokeLinecap="round" />
                    {/* Minute hand pointing at 12 */}
                    <line x1="50" y1="50" x2="50" y2="23" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
                    <circle cx="50" cy="50" r="3.5" fill="#1F2937" />
                  </svg>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] border border-[#2563EB] font-mono text-[10.5px] font-extrabold text-[#1D4ED8]">
                    8:00 AM
                  </span>
                </div>

                {/* Self-Writing Draft Stack */}
                <div className="flex flex-col items-center gap-2 flex-1 max-w-[200px]">
                  <div className="w-full space-y-1.5">
                    {[0, 1, 2, 3, 4, 5].map((idx) => (
                      <div
                        key={idx}
                        className="rounded-md border-[1.5px] border-[#2563EB] bg-[#EFF6FF] px-2.5 py-1.5 space-y-1"
                      >
                        <div
                          className="h-1.5 rounded-full bg-[#2563EB] anim-draft-fill"
                          style={{ animationDelay: `${idx * 180}ms`, width: '85%' }}
                        />
                        <div
                          className="h-1.5 rounded-full bg-[#93C5FD] anim-draft-fill"
                          style={{ animationDelay: `${idx * 180 + 90}ms`, width: '62%' }}
                        />
                      </div>
                    ))}
                  </div>
                  <span className="font-mono text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#1D4ED8]">
                    DRAFTS 14
                  </span>
                </div>
              </div>
            </section>
  );

  const filesWidget = (
            <section
              id="ops-widget-files"
              onClick={() => inspectOpsAgent('ops-file-sorter', 'FILES')}
              className={`bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer flex flex-col justify-between ${
                highlightedWidgetId === 'ops-widget-files'
                  ? 'border-[#2563EB] ring-4 ring-[#2563EB]/25'
                  : 'border-[#1F2937]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                    FILES
                  </h3>
                  <AgentTag name="File Hasher Agent" tier="NEON" compact />
                </div>
                <ToolSpriteBadge id="drive" size="md" />
              </div>

              {/* Top Control Strip */}
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] mb-3">
                <span className="font-mono text-lg font-extrabold text-[#1F2937] tabular-nums">
                  40
                </span>
                <button
                  type="button"
                  onClick={cycleSortRule}
                  aria-label="Cycle file classification rule"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#DBEAFE] border-[1.5px] border-[#2563EB] font-mono text-[11px] font-extrabold text-[#1D4ED8] hover:bg-[#BFDBFE] cursor-pointer"
                >
                  <span>{sortRule}</span>
                  <ChevronDown className="w-3 h-3" aria-hidden="true" />
                </button>
                <span className="w-6 h-6 rounded-full bg-[#10B981] text-white inline-flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 stroke-[2.8]" aria-hidden="true" />
                </span>
              </div>

              {/* 3 Open-Top Folder Collector Bins */}
              <div className="grid grid-cols-3 gap-2.5">
                {FILE_BINS.map((bin, binIdx) => {
                  const isReceiving = binIdx === activeFileBinIdx;
                  const files = bin.files[sortRule];
                  return (
                    <div key={bin.bin} className="flex flex-col items-center">
                      {/* Dropping Verified File Shimmer */}
                      <div className="h-5 flex items-center justify-center">
                        {isReceiving && (
                          <span className="anim-file-drop px-1.5 py-0.5 rounded bg-[#2563EB] text-white font-mono text-[9px] font-bold">
                            {sortRule} ✓
                          </span>
                        )}
                      </div>
                      <div className="w-full rounded-b-lg border-x-[1.8px] border-b-[1.8px] border-[#1F2937] bg-[#EFF6FF]/60 p-1.5 space-y-1">
                        {files.map((fname) => (
                          <div
                            key={fname}
                            className="px-1.5 py-1 rounded bg-white border border-[#BFDBFE] font-mono text-[9.5px] text-[#1F2937] truncate"
                          >
                            {fname}
                          </div>
                        ))}
                      </div>
                      <span className="mt-1.5 font-mono text-[10.5px] font-extrabold text-[#1D4ED8]">
                        {bin.bin}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
  );

  const dailyReportWidget = (
          <section
            id="ops-widget-daily-report"
            onClick={() => inspectOpsAgent('ops-kpi-reporter', 'DAILY REPORT')}
            className={`bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer ${
              highlightedWidgetId === 'ops-widget-daily-report'
                ? 'border-[#2563EB] ring-4 ring-[#2563EB]/25'
                : 'border-[#1F2937]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                  DAILY REPORT
                </h3>
                <AgentTag name="KPI Reporter Agent" tier="HYD" compact />
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <ToolSpriteBadge id="slack" size="md" />
                <ToolSpriteBadge id="sheets" size="md" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-stretch">
              {KPI_CARDS.map((kpi, cardIdx) => (
                <div
                  key={kpi.label}
                  className="rounded-[12px] border-[1.5px] border-[#1F2937] bg-[#F9FAFB] p-3 flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center gap-1.5">
                    <ToolSpriteBadge id={kpi.tool} />
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.05em] text-[#4B5563] truncate">
                      {kpi.label}
                    </span>
                  </div>
                  <div className="text-xl font-extrabold text-[#1F2937] tabular-nums">
                    {kpi.value}
                  </div>
                  <div className="h-9 flex items-end gap-1.5 pt-1" aria-hidden="true">
                    {kpi.bars.map((h, barIdx) => (
                      <div
                        key={barIdx}
                        style={{
                          height: `${h}%`,
                          animationDelay: `${(cardIdx * 5 + barIdx) * 90}ms`,
                        }}
                        className="flex-1 rounded-t bg-[#60A5FA] anim-bar-pulse"
                      />
                    ))}
                  </div>
                </div>
              ))}

              {/* Right-Side Operator Delivery Sprite */}
              <div className="rounded-[12px] border-[1.5px] border-[#2563EB] bg-[#EFF6FF] p-3 flex flex-col items-center justify-center gap-2.5">
                <HumanAvatarSprite className="w-12 h-12" borderColor="#2563EB" />
                <span className="px-3 py-1 rounded-full bg-[#ECFDF5] border-[1.5px] border-[#10B981] font-mono text-[10.5px] font-extrabold text-[#047857] shadow-xs whitespace-nowrap">
                  ON YOUR DESK
                </span>
              </div>
            </div>
          </section>
  );

  if (isSpotlight && spotlightSpec) {
    return (
      <SpotlightShell
        spec={spotlightSpec}
        accentColor="#2563EB"
        chassisBorderClass="border-[#2563EB]"
        chassisBgClass="bg-[#EFF6FF]"
        pillClass="bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8] hover:bg-[#DBEAFE]"
        viewAllLabel="View All Operations"
        onBackToFullMap={onBackToMacro}
        onViewAllDepartment={() => onClearSpotlight?.()}
        onInspectTechnical={() => inspectOpsAgent(spotlightSpec.agentId, spotlightSpec.title)}
      >
        {spotlightSpec.id === 'sub-ops-inbox-briefer' && (
          <div className="space-y-4">
            {inboxWidget}
            <div className="max-w-[720px] mx-auto">{morningWidget}</div>
          </div>
        )}
        {spotlightSpec.id === 'sub-ops-files-router' && (
          <div className="max-w-[740px] mx-auto">{filesWidget}</div>
        )}
        {spotlightSpec.id === 'sub-ops-invoice-kpi' && (
          <div>{dailyReportWidget}</div>
        )}
      </SpotlightShell>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto canvas-dot-grid px-4 sm:px-6 py-5">
      <div className="max-w-[1180px] mx-auto">
        {/* Top Module Header Strip */}
        <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToMacro}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border-[1.5px] border-[#1F2937] text-xs font-bold text-[#1F2937] hover:bg-[#F3F4F6] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Full Map</span>
            </button>
            <div>
              <h2 className="flex items-center gap-2 text-lg font-black uppercase tracking-[0.05em] text-[#111827]">
                <span className="w-3 h-3 rounded-full bg-[#2563EB]" aria-hidden="true" />
                <span>03 OPERATIONS</span>
              </h2>
              <p className="text-xs font-semibold text-[#4B5563] pl-5">
                Delivers work &amp; collects payment
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenRoster}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF6FF] border-[1.5px] border-[#2563EB] text-xs font-sans font-bold text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Operations · 6 workers</span>
          </button>
        </div>

        {/* Blue Hardware Chassis */}
        <div className="rounded-[20px] border-[2.5px] border-[#2563EB] bg-[#EFF6FF] p-4 sm:p-5 hardware-card-shadow space-y-4">
          {inboxWidget}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {morningWidget}
            {filesWidget}
          </div>

          {dailyReportWidget}
        </div>

        {/* Detached Bottom Blue Hardware Rack Footer Bar */}
        <HardwareRackFooter
          department="operations"
          moduleTitle="TEAM 03 · 6 WORKERS"
          tools={['gmail', 'drive', 'jobber']}
          ledCount={6}
          activeLedIndex={tick}
        />
      </div>
    </div>
  );
}
