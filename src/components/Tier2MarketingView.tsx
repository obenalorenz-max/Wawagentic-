import { useEffect, useState } from 'react';
import { ArrowLeft, Users } from 'lucide-react';
import type { InspectorItem, SimSpeed, SpotlightBranchId } from '../types/pipeline';
import { DEPARTMENT_ROSTERS } from '../data/ecosystemData';
import { getSpotlightSpecById } from '../data/spotlightBranches';
import { AgentTag } from './AgentBadge';
import { HardwareRackFooter } from './HardwareRackFooter';
import { SpotlightShell } from './SpotlightShell';
import { ToolSpriteBadge } from './ToolSprites';

interface Tier2MarketingViewProps {
  isSimRunning: boolean;
  simSpeed: SimSpeed;
  highlightedWidgetId: string | null;
  spotlightBranchId?: SpotlightBranchId | null;
  onClearSpotlight?: () => void;
  socialPostedCount: number;
  onIncrementSocialPosted: () => void;
  onBackToMacro: () => void;
  onOpenRoster: () => void;
  onInspectItem: (item: InspectorItem) => void;
}

const CHAMBERS = [
  { id: 'PLAN', label: 'PLAN', tool: 'notion' as const },
  { id: 'EMAILS', label: 'EMAILS', tool: 'crm' as const },
  { id: 'SEO', label: 'SEO', tool: 'semrush' as const },
  { id: 'SOCIAL', label: 'SOCIAL', tool: 'buffer' as const },
];

const COMPETITORS = [
  { rank: 1, name: 'CityFlow', width: 92, highlight: false },
  { rank: 2, name: 'Northside Plumbing', width: 86, highlight: true },
  { rank: 3, name: 'Pipe Pros', width: 78, highlight: false },
  { rank: 4, name: 'QuickFix', width: 72, highlight: false },
  { rank: 5, name: 'AquaMax', width: 65, highlight: false },
  { rank: 6, name: 'DrainCo', width: 58, highlight: false },
  { rank: 7, name: 'HotWater+', width: 51, highlight: false },
  { rank: 8, name: 'FlowRight', width: 45, highlight: false },
  { rank: 9, name: 'BoilerHub', width: 39, highlight: false },
];

const CALENDAR_DAYS = Array.from({ length: 28 }, (_, idx) => {
  const kind = idx % 3 === 0 ? 'social' : idx % 3 === 1 ? 'email' : 'seo';
  return { day: idx + 1, kind };
});

export function Tier2MarketingView({
  isSimRunning,
  simSpeed,
  highlightedWidgetId,
  spotlightBranchId = null,
  onClearSpotlight,
  socialPostedCount,
  onIncrementSocialPosted,
  onBackToMacro,
  onOpenRoster,
  onInspectItem,
}: Tier2MarketingViewProps) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!isSimRunning) return;
    const ms = simSpeed === 2 ? 900 : 1700;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, ms);
    return () => window.clearInterval(id);
  }, [isSimRunning, simSpeed]);

  useEffect(() => {
    if (tick > 0 && tick % 4 === 0) {
      onIncrementSocialPosted();
    }
  }, [tick, onIncrementSocialPosted]);

  const activeChamber = (tick + 3) % 4; // Starts spotlighting SOCIAL, cycles across all 4
  const mercuryPct = 42 + ((tick % 5) * 12);
  const subscriberCount = 1240 + (tick % 6);
  const activeCalWave = (tick * 4) % 28;
  const activeChannelFlash = tick % 3;

  const inspectMktAgent = (agentId: string, fallbackTitle: string) => {
    const agent =
      DEPARTMENT_ROSTERS.marketing.find((a) => a.id === agentId) ??
      DEPARTMENT_ROSTERS.marketing[0];
    onInspectItem({
      id: agent.id,
      title: fallbackTitle,
      contextLabel: '01 MARKETING',
      subtitle: agent.summary,
      status: agent.status,
      filePath: agent.filePath,
      payload: agent.payload,
    });
  };

  const spotlightSpec = getSpotlightSpecById(spotlightBranchId);
  const isSpotlight = spotlightSpec?.department === 'marketing';

  const contentEngineWidget = (
            <section
              id="mkt-widget-content-engine"
              onClick={() => inspectMktAgent('mkt-seo-agent', 'CONTENT ENGINE')}
              className={`${isSpotlight ? '' : 'lg:col-span-8'} bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer flex flex-col justify-between ${
                highlightedWidgetId === 'mkt-widget-content-engine'
                  ? 'border-[#EC4899] ring-4 ring-[#EC4899]/25'
                  : 'border-[#1F2937]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                    CONTENT ENGINE
                  </h3>
                  <AgentTag name="Content Engine Agent" tier="HYD" compact />
                </div>
                <ToolSpriteBadge id="claude" size="md" />
              </div>

              {/* 4 Vertical Stage Chambers */}
              <div className="relative pt-2 pb-1">
                <div className="grid grid-cols-4 gap-3 relative z-10">
                  {CHAMBERS.map((ch, idx) => {
                    const isSpotlit = idx === activeChamber;
                    const oscOffset = ((tick + idx) % 3) * 8;
                    return (
                      <div key={ch.id} className="flex flex-col items-center gap-2">
                        <div
                          className={`relative w-full h-24 rounded-xl border-[1.8px] flex flex-col items-center justify-center overflow-hidden transition-colors ${
                            isSpotlit
                              ? 'border-[#EC4899] bg-[#FDF2F8] shadow-[0_0_0_3px_rgba(236,72,153,0.12)]'
                              : 'border-[#1F2937] bg-[#F9FAFB]'
                          }`}
                        >
                          {/* 3 Radiating Pink Light-Beam Rays when active */}
                          {isSpotlit && (
                            <svg
                              viewBox="0 0 80 34"
                              className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-7 pointer-events-none"
                              aria-hidden="true"
                            >
                              <line x1="40" y1="2" x2="22" y2="26" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" />
                              <line x1="40" y1="2" x2="40" y2="28" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" />
                              <line x1="40" y1="2" x2="58" y2="26" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                          )}

                          {/* Articulated Badge */}
                          <div
                            style={{ transform: `translateY(${isSpotlit ? 10 : oscOffset - 6}px)` }}
                            className={`transition-transform duration-500 inline-flex items-center gap-1 px-2 py-1 rounded-lg border-[1.5px] ${
                              isSpotlit
                                ? 'bg-[#EC4899] border-[#BE185D] text-white'
                                : 'bg-white border-[#1F2937] text-[#1F2937]'
                            }`}
                          >
                            <ToolSpriteBadge id={ch.tool} />
                          </div>
                        </div>

                        {/* Pivot Node + Label */}
                        <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-extrabold tracking-[0.06em]">
                          <span
                            className={`w-2.5 h-2.5 rounded-full border border-[#1F2937] ${
                              isSpotlit ? 'bg-[#EC4899]' : 'bg-[#10B981]'
                            }`}
                          />
                          <span className={isSpotlit ? 'text-[#EC4899]' : 'text-[#1F2937]'}>
                            {ch.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
  );

  const pipelineWidget = (
            <section
              id="mkt-widget-pipeline"
              onClick={() => inspectMktAgent('mkt-ad-watcher', 'PIPELINE')}
              className={`${isSpotlight ? '' : 'lg:col-span-4'} rounded-[14px] border-[1.5px] border-dashed p-4 bg-[#F3F4F6] hardware-card-interactive cursor-pointer hover:bg-[#FCE7F3]/50 flex flex-col justify-between ${
                highlightedWidgetId === 'mkt-widget-pipeline'
                  ? 'border-[#EC4899] ring-4 ring-[#EC4899]/25'
                  : 'border-[#9CA3AF]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#4B5563]">
                    PIPELINE
                  </h3>
                  <AgentTag name="Ad Watcher Agent" tier="NEON" compact />
                </div>
                <ToolSpriteBadge id="meta" size="md" />
              </div>

              <div className="flex items-center justify-center gap-6 py-2">
                {/* Geometric Conversion Funnel */}
                <svg viewBox="0 0 110 100" className="w-24 h-24" aria-hidden="true">
                  <polygon
                    points="12,12 98,12 66,58 66,88 44,88 44,58"
                    fill="#FFFFFF"
                    stroke="#6B7280"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <line x1="22" y1="26" x2="88" y2="26" stroke="#F9A8D4" strokeWidth="3" strokeLinecap="round" />
                  <line x1="34" y1="40" x2="76" y2="40" stroke="#EC4899" strokeWidth="3" strokeLinecap="round" />
                </svg>

                {/* Glass Mercury Thermometer Gauge */}
                <div className="flex flex-col items-center">
                  <div className="relative w-5 h-20 rounded-full border-2 border-[#1F2937] bg-white overflow-hidden flex items-end p-0.5">
                    <div
                      className="w-full rounded-full bg-[#EC4899] transition-all duration-500"
                      style={{ height: `${mercuryPct}%` }}
                    />
                  </div>
                  <div className="-mt-2 w-8 h-8 rounded-full border-2 border-[#1F2937] bg-[#EC4899]" />
                </div>
              </div>

              <div className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#BE185D]">
                CONVERSION VELOCITY · {mercuryPct}%
              </div>
            </section>
  );

  const theMonthWidget = (
            <section
              id="mkt-widget-the-month"
              onClick={() => inspectMktAgent('mkt-monthly-planner', 'THE MONTH')}
              className={`bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer ${
                highlightedWidgetId === 'mkt-widget-the-month'
                  ? 'border-[#EC4899] ring-4 ring-[#EC4899]/25'
                  : 'border-[#1F2937]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                    THE MONTH
                  </h3>
                  <AgentTag name="Monthly Planner Agent" tier="HYD" compact />
                </div>
                <ToolSpriteBadge id="notion" size="md" />
              </div>

              <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center font-mono text-[10px] font-bold text-[#6B7280]">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {CALENDAR_DAYS.map((cell, idx) => {
                  const isWaveActive = idx <= activeCalWave;
                  const pillBg =
                    cell.kind === 'social'
                      ? 'bg-[#F9A8D4]'
                      : cell.kind === 'email'
                        ? 'bg-[#93C5FD]'
                        : 'bg-[#C4B5FD]';
                  return (
                    <div
                      key={cell.day}
                      className={`h-8 rounded-md border p-1 flex flex-col justify-between transition-colors ${
                        isWaveActive
                          ? 'border-[#EC4899] bg-[#FDF2F8]'
                          : 'border-[#E5E7EB] bg-[#F9FAFB]'
                      }`}
                    >
                      <span className="font-mono text-[8.5px] leading-none text-[#6B7280] tabular-nums">
                        {cell.day}
                      </span>
                      <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${pillBg} transition-all duration-300`}
                          style={{ width: isWaveActive ? '100%' : '35%' }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
  );

  const emailsWidget = (
            <section
              id="mkt-widget-emails"
              onClick={() => inspectMktAgent('mkt-email-writer', 'EMAILS')}
              className={`bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer flex flex-col justify-between ${
                highlightedWidgetId === 'mkt-widget-emails'
                  ? 'border-[#EC4899] ring-4 ring-[#EC4899]/25'
                  : 'border-[#1F2937]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                    EMAILS
                  </h3>
                  <AgentTag name="Email Writer Agent" tier="HYD" compact />
                </div>
                <ToolSpriteBadge id="crm" size="md" />
              </div>

              <div className="flex items-center justify-between gap-4 my-auto">
                {/* Left CRM LIST + 1,240 counter */}
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <div className="px-3 py-2 rounded-lg border-[1.5px] border-[#1F2937] bg-[#F9FAFB] font-mono text-[11px] font-extrabold text-[#1F2937]">
                    CRM LIST
                  </div>
                  <div className="px-3 py-1 rounded-full bg-[#FDF2F8] border border-[#EC4899] font-mono text-xs font-extrabold text-[#EC4899] tabular-nums">
                    {subscriberCount.toLocaleString()}
                  </div>
                </div>

                {/* 9 Curved Dashed Trajectory Lines + 3x3 Subscriber Nodes */}
                <svg viewBox="0 0 260 120" className="flex-1 h-32 max-w-[280px]" aria-hidden="true">
                  {[0, 1, 2].map((row) =>
                    [0, 1, 2].map((col) => {
                      const tx = 165 + col * 36;
                      const ty = 22 + row * 38;
                      const pathId = `email-ray-${row}-${col}`;
                      const d = `M 8 60 Q 90 ${ty} ${tx} ${ty}`;
                      return (
                        <g key={pathId}>
                          <path
                            id={pathId}
                            d={d}
                            fill="none"
                            stroke="#EC4899"
                            strokeWidth="1.5"
                            strokeDasharray="4 4"
                            className="anim-dash-flow-slow"
                          />
                          <circle r="3" fill="#EC4899">
                            <animateMotion
                              dur={simSpeed === 2 ? '1s' : '2s'}
                              begin={`${(row * 3 + col) * 0.15}s`}
                              repeatCount="indefinite"
                            >
                              <mpath href={`#${pathId}`} />
                            </animateMotion>
                          </circle>
                          <circle
                            cx={tx}
                            cy={ty}
                            r="10"
                            fill="#FFFFFF"
                            stroke="#EC4899"
                            strokeWidth="1.8"
                          />
                          <circle cx={tx + 7} cy={ty - 7} r="2.8" fill="#EC4899" />
                        </g>
                      );
                    }),
                  )}
                </svg>
              </div>
            </section>
  );

  const seoLocalWidget = (
            <section
              id="mkt-widget-seo-local"
              onClick={() => inspectMktAgent('mkt-local-seo', 'SEO · LOCAL')}
              className={`bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer ${
                highlightedWidgetId === 'mkt-widget-seo-local'
                  ? 'border-[#EC4899] ring-4 ring-[#EC4899]/25'
                  : 'border-[#1F2937]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                    SEO · LOCAL
                  </h3>
                  <AgentTag name="Local SEO Agent" tier="HYD" compact />
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <ToolSpriteBadge id="wordpress" size="md" />
                  <ToolSpriteBadge id="semrush" size="md" />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 space-y-1">
                  {COMPETITORS.map((row) => (
                    <div key={row.rank} className="flex items-center gap-2">
                      <span className="w-5 font-mono text-[10px] font-bold text-[#6B7280] tabular-nums">
                        #{row.rank}
                      </span>
                      <div className="flex-1 h-4 rounded bg-[#F3F4F6] overflow-hidden flex items-center">
                        <div
                          style={{ width: `${row.width}%` }}
                          className={`h-full rounded px-2 flex items-center text-[10px] font-bold truncate transition-all duration-300 ${
                            row.highlight
                              ? 'bg-[#EC4899] text-white'
                              : 'bg-[#E5E7EB] text-[#4B5563]'
                          }`}
                        >
                          {row.name}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Google Business MAPS Badge */}
                <div className="shrink-0 flex flex-col items-center gap-1.5 px-3 py-3 rounded-xl border-[1.5px] border-[#93C5FD] bg-[#EFF6FF]">
                  <ToolSpriteBadge id="gbusiness" size="md" />
                  <span className="font-mono text-[10px] font-extrabold tracking-[0.06em] text-[#1D4ED8]">
                    MAPS
                  </span>
                </div>
              </div>
            </section>
  );

  const socialWidget = (
            <section
              id="mkt-widget-social"
              onClick={() => inspectMktAgent('mkt-social-poster', 'SOCIAL')}
              className={`bg-white rounded-[14px] border-[1.5px] p-4 hardware-card-interactive cursor-pointer flex flex-col justify-between ${
                highlightedWidgetId === 'mkt-widget-social'
                  ? 'border-[#EC4899] ring-4 ring-[#EC4899]/25'
                  : 'border-[#1F2937]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2937]">
                    SOCIAL
                  </h3>
                  <AgentTag name="Social Poster Agent" tier="NEON" compact />
                </div>
                <ToolSpriteBadge id="canva" size="md" />
              </div>

              <div className="flex items-center justify-center gap-6">
                {/* Rotating 6-chamber Film Reel */}
                <svg viewBox="0 0 90 90" className="w-20 h-20" aria-hidden="true">
                  <g className="anim-reel-spin">
                    <circle cx="45" cy="45" r="38" fill="#FDF2F8" stroke="#1F2937" strokeWidth="2.2" />
                    {[0, 60, 120, 180, 240, 300].map((deg) => {
                      const rad = (deg * Math.PI) / 180;
                      const cx = 45 + Math.cos(rad) * 22;
                      const cy = 45 + Math.sin(rad) * 22;
                      return (
                        <circle
                          key={deg}
                          cx={cx}
                          cy={cy}
                          r="7.5"
                          fill="#F9A8D4"
                          stroke="#1F2937"
                          strokeWidth="1.5"
                        />
                      );
                    })}
                    <circle cx="45" cy="45" r="9" fill="#1F2937" />
                  </g>
                </svg>

                <div className="rounded-xl border-[1.5px] border-[#EC4899] bg-[#FDF2F8] px-4 py-2 text-center">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#BE185D]">
                    POSTED
                  </div>
                  <div className="text-2xl font-extrabold text-[#EC4899] tabular-nums leading-tight">
                    {socialPostedCount}
                  </div>
                </div>
              </div>

              {/* 3 Curved Ejection Paths to Destination Cards */}
              <svg viewBox="0 0 280 54" className="w-full h-12" aria-hidden="true">
                {[
                  { id: 'soc-1', x: 46 },
                  { id: 'soc-2', x: 140 },
                  { id: 'soc-3', x: 234 },
                ].map((dest, idx) => {
                  const d = `M 140 2 Q ${(140 + dest.x) / 2} 28 ${dest.x} 50`;
                  return (
                    <g key={dest.id}>
                      <path
                        id={dest.id}
                        d={d}
                        fill="none"
                        stroke="#EC4899"
                        strokeWidth="1.6"
                        strokeDasharray="4 4"
                      />
                      <rect x="-4" y="-4" width="8" height="8" rx="1.5" fill="#EC4899">
                        <animateMotion
                          dur={simSpeed === 2 ? '1.1s' : '2.1s'}
                          begin={`${idx * 0.35}s`}
                          repeatCount="indefinite"
                        >
                          <mpath href={`#${dest.id}`} />
                        </animateMotion>
                      </rect>
                    </g>
                  );
                })}
              </svg>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Facebook f', flash: activeChannelFlash === 0 },
                  { label: 'Instagram', flash: activeChannelFlash === 1 },
                  { label: 'Buffer', flash: activeChannelFlash === 2 },
                ].map((ch) => (
                  <div
                    key={ch.label}
                    className={`px-2 py-1.5 rounded-lg border text-center font-mono text-[10.5px] font-bold transition-colors ${
                      ch.flash
                        ? 'border-[#EC4899] bg-[#FDF2F8] text-[#BE185D]'
                        : 'border-[#D1D5DB] bg-[#F9FAFB] text-[#374151]'
                    }`}
                  >
                    {ch.label}
                  </div>
                ))}
              </div>
            </section>
  );

  if (isSpotlight && spotlightSpec) {
    return (
      <SpotlightShell
        spec={spotlightSpec}
        accentColor="#EC4899"
        chassisBorderClass="border-[#EC4899]"
        chassisBgClass="bg-[#FDF2F8]"
        pillClass="bg-[#FDF2F8] border-[#EC4899] text-[#BE185D] hover:bg-[#FCE7F3]"
        viewAllLabel="View All Marketing"
        onBackToFullMap={onBackToMacro}
        onViewAllDepartment={() => onClearSpotlight?.()}
        onInspectTechnical={() => inspectMktAgent(spotlightSpec.agentId, spotlightSpec.title)}
      >
        {spotlightSpec.id === 'sub-mkt-planner-seo' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {theMonthWidget}
            {seoLocalWidget}
          </div>
        )}
        {spotlightSpec.id === 'sub-mkt-content-email' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {contentEngineWidget}
            {emailsWidget}
          </div>
        )}
        {spotlightSpec.id === 'sub-mkt-social-ads' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {socialWidget}
            {pipelineWidget}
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
                <span className="w-3 h-3 rounded-full bg-[#EC4899]" aria-hidden="true" />
                <span>01 MARKETING</span>
              </h2>
              <p className="text-xs font-semibold text-[#4B5563] pl-5">
                Brings in new customers
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenRoster}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FDF2F8] border-[1.5px] border-[#EC4899] text-xs font-sans font-bold text-[#BE185D] hover:bg-[#FCE7F3] cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Marketing · 6 workers</span>
          </button>
        </div>

        {/* Pink Hardware Chassis */}
        <div className="rounded-[20px] border-[2.5px] border-[#EC4899] bg-[#FDF2F8] p-4 sm:p-5 hardware-card-shadow space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {contentEngineWidget}
            {pipelineWidget}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {theMonthWidget}
            {emailsWidget}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {seoLocalWidget}
            {socialWidget}
          </div>
        </div>

        {/* Detached Bottom Pink Hardware Rack Footer Bar */}
        <HardwareRackFooter
          department="marketing"
          moduleTitle="TEAM 01 · 5 WORKERS"
          tools={['notion', 'semrush', 'canva']}
          ledCount={5}
          activeLedIndex={tick}
        />
      </div>
    </div>
  );
}
