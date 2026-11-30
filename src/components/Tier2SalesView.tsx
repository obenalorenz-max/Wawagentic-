import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Users, Volume2 } from 'lucide-react';
import type { InspectorItem, SimSpeed, SpotlightBranchId } from '../types/pipeline';
import { DEPARTMENT_ROSTERS } from '../data/ecosystemData';
import { getSpotlightSpecById } from '../data/spotlightBranches';
import { AgentTag } from './AgentBadge';
import { HardwareRackFooter } from './HardwareRackFooter';
import { SpotlightShell } from './SpotlightShell';
import { ToolSpriteBadge } from './ToolSprites';

interface Tier2SalesViewProps {
  isSimRunning: boolean;
  simSpeed: SimSpeed;
  highlightedWidgetId: string | null;
  spotlightBranchId?: SpotlightBranchId | null;
  onClearSpotlight?: () => void;
  onBackToMacro: () => void;
  onOpenRoster: () => void;
  onInspectItem: (item: InspectorItem) => void;
}

const REPLY_MESSAGE =
  "Hi Sarah, it's Mike from Northside. Sorry about the boiler! Thursday 10am?";

const STAGES = [
  { id: 'FORM', label: 'FORM', row: 'top', xPct: 22, agentId: 'sales-instant-reply' },
  { id: 'REPLY', label: 'REPLY', row: 'top', xPct: 50, agentId: 'sales-instant-reply' },
  { id: 'QUALIFY', label: 'QUALIFY', row: 'top', xPct: 78, agentId: 'sales-lead-qualifier' },
  { id: 'BOOK', label: 'BOOK', row: 'bottom', xPct: 72, agentId: 'sales-call-booker' },
  { id: 'FOLLOW-UP', label: 'FOLLOW-UP', row: 'bottom', xPct: 30, agentId: 'sales-follow-up' },
] as const;

export function Tier2SalesView({
  isSimRunning,
  simSpeed,
  highlightedWidgetId,
  spotlightBranchId = null,
  onClearSpotlight,
  onBackToMacro,
  onOpenRoster,
  onInspectItem,
}: Tier2SalesViewProps) {
  const [tick, setTick] = useState(0);
  const [score, setScore] = useState(92);

  useEffect(() => {
    if (!isSimRunning) return;
    const ms = simSpeed === 2 ? 700 : 1300;
    const id = window.setInterval(() => setTick((t) => t + 1), ms);
    return () => window.clearInterval(id);
  }, [isSimRunning, simSpeed]);

  // Smoothly cycle qualification score count-up on stage entry
  useEffect(() => {
    if (!isSimRunning) return;
    const activeIdx = tick % STAGES.length;
    if (activeIdx === 2) {
      let current = 48;
      setScore(48);
      const timer = window.setInterval(() => {
        current = Math.min(92, current + 11);
        setScore(current);
        if (current >= 92) window.clearInterval(timer);
      }, 65);
      return () => window.clearInterval(timer);
    }
    setScore(92);
  }, [tick, isSimRunning]);

  const activeStageIdx = tick % STAGES.length;
  const typedCount = Math.min(REPLY_MESSAGE.length, ((tick % 5) + 1) * 20);
  const typedText = REPLY_MESSAGE.slice(0, typedCount);

  const inspectSalesAgent = (agentId: string, fallbackTitle: string) => {
    const agent = DEPARTMENT_ROSTERS.sales.find((a) => a.id === agentId) ?? DEPARTMENT_ROSTERS.sales[0];
    onInspectItem({
      id: agent.id,
      title: fallbackTitle,
      contextLabel: '02 SALES',
      subtitle: agent.summary,
      status: agent.status,
      filePath: agent.filePath,
      payload: agent.payload,
    });
  };

  const spotlightSpec = getSpotlightSpecById(spotlightBranchId);
  const isSpotlight = spotlightSpec?.department === 'sales';

  const lifecycleWidget = (
          <section
            id="sales-widget-lifecycle"
            className="bg-white rounded-[14px] border-[1.5px] border-[#1F2937] p-4 hardware-card-interactive"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                  LEAD LIFE CYCLE
                </h3>
                <AgentTag name="Follow-Up Agent" tier="NEON" compact />
              </div>
              <ToolSpriteBadge id="crm" size="md" />
            </div>

            <div className="relative h-[138px] w-full">
              {/* Top Row Milestone Pills */}
              {STAGES.filter((s) => s.row === 'top').map((stage) => {
                const isLit = STAGES[activeStageIdx].id === stage.id;
                return (
                  <div
                    key={stage.id}
                    style={{ left: `${stage.xPct}%` }}
                    className="absolute top-0 -translate-x-1/2 flex flex-col items-center z-10"
                  >
                    <button
                      type="button"
                      onClick={() => inspectSalesAgent(stage.agentId, stage.label)}
                      className={`font-mono text-[11px] font-extrabold px-3 py-1 rounded-full border-[1.5px] transition-all duration-200 cursor-pointer hover:scale-105 ${
                        isLit
                          ? 'bg-[#F97316] border-[#C2410C] text-white scale-107 shadow-xs'
                          : 'bg-[#FFEDD5] border-[#FDBA74] text-[#C2410C] scale-100 hover:bg-[#FED7AA]'
                      }`}
                    >
                      {stage.label}
                    </button>
                    <span className="w-0.5 h-4 bg-[#1F2937]" aria-hidden="true" />
                  </div>
                );
              })}

              {/* Continuous U-Turn Conveyor SVG Track */}
              <svg
                viewBox="0 0 900 100"
                className="absolute inset-0 w-full h-full pointer-events-none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {/* Double crisp outline track */}
                <path
                  id="lead-lifecycle-path"
                  d="M 110 34 L 770 34 A 22 22 0 0 1 770 78 L 150 78"
                  fill="none"
                  stroke="#1F2937"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M 110 34 L 770 34 A 22 22 0 0 1 770 78 L 150 78"
                  fill="none"
                  stroke="#FFF7ED"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 110 34 L 770 34 A 22 22 0 0 1 770 78 L 150 78"
                  fill="none"
                  stroke="#F97316"
                  strokeWidth="2.5"
                  strokeDasharray="2 10"
                  className="anim-dash-flow-slow"
                />

                {/* Traveling Envelope Sprite along U-turn */}
                <g>
                  <circle r="13" fill="#FFFFFF" stroke="#F97316" strokeWidth="2.4" />
                  <rect x="-7" y="-5" width="14" height="10" rx="1.5" fill="#FFF7ED" stroke="#1F2937" strokeWidth="1.4" />
                  <path d="M -6 -4 L 0 1 L 6 -4" fill="none" stroke="#F97316" strokeWidth="1.5" />
                  <animateMotion dur={simSpeed === 2 ? '5s' : '10s'} repeatCount="indefinite">
                    <mpath href="#lead-lifecycle-path" />
                  </animateMotion>
                </g>
              </svg>

              {/* Bottom Row Milestone Pills */}
              {STAGES.filter((s) => s.row === 'bottom').map((stage) => {
                const isLit = STAGES[activeStageIdx].id === stage.id;
                return (
                  <div
                    key={stage.id}
                    style={{ left: `${stage.xPct}%` }}
                    className="absolute bottom-0 -translate-x-1/2 flex flex-col items-center z-10"
                  >
                    <span className="w-0.5 h-3.5 bg-[#1F2937]" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => inspectSalesAgent(stage.agentId, stage.label)}
                      className={`font-mono text-[11px] font-extrabold px-3 py-1 rounded-full border-[1.5px] transition-all duration-200 cursor-pointer hover:scale-105 ${
                        isLit
                          ? 'bg-[#F97316] border-[#C2410C] text-white scale-107 shadow-xs'
                          : 'bg-[#FFEDD5] border-[#FDBA74] text-[#C2410C] scale-100 hover:bg-[#FED7AA]'
                      }`}
                    >
                      {stage.label}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
  );

  const instantReplyWidget = (
            <section
              id="sales-widget-instant-reply"
              onClick={() => inspectSalesAgent('sales-instant-reply', 'INSTANT REPLY')}
              className={`bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer flex flex-col justify-between ${
                highlightedWidgetId === 'sales-widget-instant-reply'
                  ? 'border-[#F97316] ring-4 ring-[#F97316]/25'
                  : 'border-[#1F2937]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                    INSTANT REPLY
                  </h3>
                  <AgentTag name="Instant Reply Agent" tier="NEON" compact />
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <ToolSpriteBadge id="claude" size="md" />
                  <ToolSpriteBadge id="twilio" size="md" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                {/* QUOTE FORM Sub-card */}
                <div className="sm:col-span-5 rounded-[10px] border-[1.5px] border-[#1F2937] bg-[#FFF7ED]/50 p-3 space-y-2">
                  <div className="flex items-center gap-1.5 pb-1 border-b border-[#FED7AA]">
                    <ToolSpriteBadge id="crm" />
                    <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.06em] text-[#1F2937]">
                      QUOTE FORM
                    </span>
                  </div>
                  {[
                    { k: 'NAME', v: 'Sarah' },
                    { k: 'JOB', v: 'Boiler repair' },
                    { k: 'WHEN', v: 'This week' },
                  ].map((field) => (
                    <div
                      key={field.k}
                      className="flex items-center justify-between gap-2 px-2 py-1 rounded-md bg-white border border-[#F97316] text-[11px]"
                    >
                      <span className="font-mono font-bold text-[#C2410C]">{field.k}</span>
                      <span className="font-semibold text-[#1F2937] truncate">{field.v}</span>
                    </div>
                  ))}
                  <div className="w-full py-1.5 rounded-md bg-[#10B981] text-white font-mono text-[11px] font-extrabold text-center tracking-wider">
                    SENT ✓
                  </div>
                </div>

                {/* Dotted connector + AI Speech Bubble */}
                <div className="sm:col-span-7 flex flex-col gap-2.5">
                  <div className="hidden sm:block border-t-2 border-dotted border-[#F97316] w-8 -ml-3" />
                  <div className="relative rounded-xl bg-[#F1F5F9] border border-[#CBD5E1] p-3 pt-4">
                    <span className="absolute -top-2.5 left-3 w-5 h-5 rounded-full bg-[#EF4444] text-white font-mono text-[10px] font-bold flex items-center justify-center border border-white">
                      M
                    </span>
                    <p className="text-xs leading-relaxed text-[#1F2937] min-h-[48px]">
                      &ldquo;{typedText}&rdquo;
                      <span className="inline-block w-1.5 h-3.5 bg-[#F97316] ml-0.5 align-middle anim-blink" />
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#D1D5DB] text-[11px] font-semibold text-[#1F2937]">
                      <span className="text-[#F97316]">✉</span> Re: your boiler
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFEDD5] border border-[#FDBA74] font-mono text-[10px] font-bold text-[#C2410C]">
                      <Volume2 className="w-3 h-3" aria-hidden="true" />
                      SOUNDS HUMAN
                    </span>
                  </div>
                </div>
              </div>
            </section>
  );

  const qualifyWidget = (
            <section
              id="sales-widget-qualify"
              onClick={() => inspectSalesAgent('sales-lead-qualifier', 'QUALIFY')}
              className={`bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer flex flex-col justify-between ${
                highlightedWidgetId === 'sales-widget-qualify'
                  ? 'border-[#F97316] ring-4 ring-[#F97316]/25'
                  : 'border-[#1F2937]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                    QUALIFY
                  </h3>
                  <AgentTag name="Lead Qualifier Agent" tier="HYD" compact />
                </div>
                <ToolSpriteBadge id="brain" size="md" />
              </div>

              <div className="relative h-[184px] flex items-center justify-center">
                {/* Floating Score Badge */}
                <div className="absolute top-2 right-6 rounded-xl border-2 border-[#F97316] bg-[#FFF7ED] px-3 py-1.5 text-center shadow-xs">
                  <div className="font-mono text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#C2410C]">
                    SCORE
                  </div>
                  <div className="text-2xl font-extrabold leading-none text-[#F97316] tabular-nums">
                    {score}
                  </div>
                </div>

                <svg viewBox="0 0 280 175" className="w-full h-full max-w-[300px]" aria-hidden="true">
                  {/* Fixed Base Pedestal + Central Column */}
                  <polygon
                    points="96,162 184,162 170,142 110,142"
                    fill="#FFFFFF"
                    stroke="#1F2937"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <rect x="136" y="58" width="8" height="84" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.8" />

                  {/* Oscillating Balance Beam + Hanging Pans */}
                  <g className="anim-scale-oscillate">
                    <line x1="56" y1="58" x2="224" y2="58" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />

                    {/* Left Pan: BUDGET (£2-3K) */}
                    <line x1="62" y1="58" x2="46" y2="104" stroke="#1F2937" strokeWidth="1.4" />
                    <line x1="62" y1="58" x2="78" y2="104" stroke="#1F2937" strokeWidth="1.4" />
                    <path d="M 38 104 Q 62 120 86 104 Z" fill="#FFEDD5" stroke="#1F2937" strokeWidth="1.8" />
                    <g transform="translate(62, 92) rotate(-8)">
                      <rect x="-24" y="-11" width="48" height="20" rx="4" fill="#F97316" stroke="#1F2937" strokeWidth="1.4" />
                      <text x="0" y="3" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
                        £2-3K
                      </text>
                    </g>
                    <text x="62" y="128" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4B5563" fontFamily="JetBrains Mono, monospace">
                      BUDGET
                    </text>

                    {/* Right Pan: TIMING (THIS WEEK) */}
                    <line x1="218" y1="58" x2="202" y2="104" stroke="#1F2937" strokeWidth="1.4" />
                    <line x1="218" y1="58" x2="234" y2="104" stroke="#1F2937" strokeWidth="1.4" />
                    <path d="M 194 104 Q 218 120 242 104 Z" fill="#FFEDD5" stroke="#1F2937" strokeWidth="1.8" />
                    <g transform="translate(218, 92) rotate(6)">
                      <rect x="-32" y="-11" width="64" height="20" rx="4" fill="#F97316" stroke="#1F2937" strokeWidth="1.4" />
                      <text x="0" y="3" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
                        THIS WEEK
                      </text>
                    </g>
                    <text x="218" y="128" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4B5563" fontFamily="JetBrains Mono, monospace">
                      TIMING
                    </text>
                  </g>

                  {/* Pink AI Brain Fulcrum Pivot */}
                  <circle cx="140" cy="58" r="14" fill="#FDF2F8" stroke="#EC4899" strokeWidth="2" />
                  <circle cx="140" cy="58" r="4" fill="#EC4899" />
                </svg>
              </div>
            </section>
  );

  const bookWidget = (
            <section
              id="sales-widget-book"
              onClick={() => inspectSalesAgent('sales-call-booker', 'BOOK')}
              className={`bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer ${
                highlightedWidgetId === 'sales-widget-book'
                  ? 'border-[#F97316] ring-4 ring-[#F97316]/25'
                  : 'border-[#1F2937]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                    BOOK
                  </h3>
                  <AgentTag name="Call Booker Agent" tier="NEON" compact />
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <ToolSpriteBadge id="crm" size="md" />
                  <ToolSpriteBadge id="calendar" size="md" />
                </div>
              </div>

              <div className="space-y-2">
                {(['MON', 'TUE', 'WED', 'THU', 'FRI'] as const).map((day) => {
                  const isThu = day === 'THU';
                  return (
                    <div key={day} className="flex items-center gap-3">
                      <span
                        className={`w-9 font-mono text-[11px] font-extrabold ${
                          isThu ? 'text-[#F97316]' : 'text-[#6B7280]'
                        }`}
                      >
                        {day}
                      </span>
                      <div className="relative flex-1 h-6 rounded-md bg-[#E5E7EB] overflow-hidden flex items-center px-2">
                        {isThu ? (
                          <>
                            <div className="w-[22%] h-3.5 rounded bg-[#D1D5DB]" />
                            <div className="mx-2 flex-1 h-5 rounded bg-white border border-dashed border-[#F97316] flex items-center justify-center overflow-hidden">
                              <span className="anim-slot-snap inline-flex items-center px-2.5 py-0.5 rounded bg-[#F97316] text-white font-mono text-[10px] font-extrabold whitespace-nowrap">
                                SARAH 10:00
                              </span>
                            </div>
                            <div className="w-[18%] h-3.5 rounded bg-[#D1D5DB]" />
                          </>
                        ) : (
                          <div className="w-full h-3.5 rounded bg-[#D1D5DB]/80" />
                        )}
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 ${
                          isThu ? 'bg-[#10B981] text-white' : 'bg-[#F3F4F6] text-transparent'
                        }`}
                      >
                        <Check className="w-3 h-3 stroke-[2.8]" aria-hidden="true" />
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
  );

  const followUpWidget = (
            <section
              id="sales-widget-follow-up"
              onClick={() => inspectSalesAgent('sales-follow-up', 'FOLLOW-UP')}
              className={`bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer flex flex-col justify-between ${
                highlightedWidgetId === 'sales-widget-follow-up'
                  ? 'border-[#F97316] ring-4 ring-[#F97316]/25'
                  : 'border-[#1F2937]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                    FOLLOW-UP
                  </h3>
                  <AgentTag name="Cadence Bot" tier="NEON" compact />
                </div>
                <ToolSpriteBadge id="twilio" size="md" />
              </div>

              <div className="my-auto py-6">
                <div className="relative flex items-center">
                  <div className="w-full border-t-2 border-dashed border-[#D1D5DB]" />
                  <div
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-[#F97316] transition-all duration-500"
                    style={{ width: `${20 + ((tick % 5) * 18)}%` }}
                  />
                  <span
                    className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#F97316] border-2 border-[#1F2937] shadow-xs transition-all duration-500"
                    style={{ left: `calc(${20 + ((tick % 5) * 18)}% - 8px)` }}
                  />
                </div>
                <div className="mt-5 text-center font-mono text-xs font-bold tracking-[0.14em] text-[#6B7280] uppercase">
                  QUIET... · DAY 3 CADENCE READY
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono text-[#6B7280] border-t border-[#F3F4F6] pt-2">
                <span>SMS + EMAIL CHECK-IN</span>
                <span className="text-[#C2410C] font-bold">AUTO-ARMED</span>
              </div>
            </section>
  );

  if (isSpotlight && spotlightSpec) {
    return (
      <SpotlightShell
        spec={spotlightSpec}
        accentColor="#F97316"
        chassisBorderClass="border-[#F97316]"
        chassisBgClass="bg-[#FFF7ED]"
        pillClass="bg-[#FFF7ED] border-[#F97316] text-[#C2410C] hover:bg-[#FFEDD5]"
        viewAllLabel="View All Sales"
        onBackToFullMap={onBackToMacro}
        onViewAllDepartment={() => onClearSpotlight?.()}
        onInspectTechnical={() => inspectSalesAgent(spotlightSpec.agentId, spotlightSpec.title)}
      >
        {spotlightSpec.id === 'sub-sales-reply-quote' && (
          <div className="max-w-[780px] mx-auto">{instantReplyWidget}</div>
        )}
        {spotlightSpec.id === 'sub-sales-qualifier' && (
          <div className="max-w-[660px] mx-auto">{qualifyWidget}</div>
        )}
        {spotlightSpec.id === 'sub-sales-booker-followup' && (
          <div className="space-y-4">
            {lifecycleWidget}
            {bookWidget}
          </div>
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
                <span className="w-3 h-3 rounded-full bg-[#F97316]" aria-hidden="true" />
                <span>02 SALES</span>
              </h2>
              <p className="text-xs font-semibold text-[#4B5563] pl-5">
                Turns leads into booked jobs
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenRoster}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFF7ED] border-[1.5px] border-[#F97316] text-xs font-sans font-bold text-[#C2410C] hover:bg-[#FFEDD5] cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sales · 6 workers</span>
          </button>
        </div>

        {/* Orange Hardware Chassis */}
        <div className="rounded-[20px] border-[2.5px] border-[#F97316] bg-[#FFF7ED] p-4 sm:p-5 hardware-card-shadow space-y-4">
          {lifecycleWidget}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {instantReplyWidget}
            {qualifyWidget}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {bookWidget}
            {followUpWidget}
          </div>
        </div>

        {/* Detached Bottom Orange Hardware Rack Footer Bar */}
        <HardwareRackFooter
          department="sales"
          moduleTitle="TEAM 02 · 5 WORKERS"
          tools={['crm', 'twilio', 'calendar']}
          ledCount={5}
          activeLedIndex={tick}
        />
      </div>
    </div>
  );
}
