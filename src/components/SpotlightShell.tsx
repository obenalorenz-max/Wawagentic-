import type { ReactNode } from 'react';
import { ArrowLeft, CheckCircle2, FileCode2, LayoutGrid, Sparkles } from 'lucide-react';
import type { BranchSpotlightSpec } from '../data/spotlightBranches';
import { TierBadge } from './AgentBadge';
import { ToolSpriteBadge } from './ToolSprites';

interface SpotlightShellProps {
  spec: BranchSpotlightSpec;
  accentColor: string;
  chassisBorderClass: string;
  chassisBgClass: string;
  pillClass: string;
  viewAllLabel: string;
  onBackToFullMap: () => void;
  onViewAllDepartment: () => void;
  onInspectTechnical: () => void;
  children: ReactNode;
}

export function SpotlightShell({
  spec,
  accentColor,
  chassisBorderClass,
  chassisBgClass,
  pillClass,
  viewAllLabel,
  onBackToFullMap,
  onViewAllDepartment,
  onInspectTechnical,
  children,
}: SpotlightShellProps) {
  return (
    <div
      data-testid="worker-spotlight-view"
      data-spotlight-id={spec.id}
      className="flex-1 overflow-y-auto canvas-dot-grid px-4 sm:px-6 py-5"
    >
      <div className="max-w-[1060px] mx-auto space-y-4">
        {/* Top Navigation & Mode Toggle Strip */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={onBackToFullMap}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border-[1.5px] border-[#1F2937] text-xs font-extrabold text-[#1F2937] hover:bg-[#F3F4F6] shadow-xs cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Full Map</span>
            </button>

            <button
              type="button"
              onClick={onViewAllDepartment}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-[1.5px] text-xs font-extrabold cursor-pointer transition-colors ${pillClass}`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{viewAllLabel}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onInspectTechnical}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D1D5DB] text-xs font-semibold text-[#4B5563] hover:text-[#1F2937] hover:bg-[#F3F4F6] cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Technical Details</span>
          </button>
        </div>

        {/* Focused Worker Header Banner */}
        <div
          className={`rounded-[20px] border-[2.5px] ${chassisBorderClass} bg-white p-5 hardware-card-shadow`}
        >
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: accentColor }}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                  {spec.departmentTitle} · Focused Worker Spotlight
                </span>
                <div className="flex items-center gap-1">
                  {spec.tiers.map((tier) => (
                    <TierBadge key={tier} tier={tier} />
                  ))}
                </div>
              </div>
              <h1 className="text-2xl sm:text-[26px] font-black tracking-[-0.01em] text-[#111827] leading-tight">
                {spec.title}
              </h1>
              <p className="text-sm font-medium text-[#4B5563]">{spec.subtitle}</p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl px-3 py-2">
              {spec.tools.map((toolId) => (
                <ToolSpriteBadge key={toolId} id={toolId} size="md" />
              ))}
            </div>
          </div>
        </div>

        {/* Center Stage: Enlarged Dedicated Animated Mechanical Sprite(s) */}
        <div
          className={`rounded-[22px] border-[2.5px] ${chassisBorderClass} ${chassisBgClass} p-5 sm:p-6 hardware-card-shadow`}
        >
          {children}
        </div>

        {/* Plain-English "How It Works For You" Summary Card */}
        <section
          aria-label="How It Works For You"
          className="rounded-[18px] border-2 border-[#1F2937] bg-white p-5 hardware-card-shadow"
        >
          <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
            <div className="flex items-center gap-2">
              <span
                className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: accentColor }}
                aria-hidden="true"
              >
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                  How It Works For You
                </div>
                <h2 className="text-base font-extrabold text-[#111827]">
                  {spec.howItWorksTitle}
                </h2>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-bold text-[#047857]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{spec.businessOutcome}</span>
            </span>
          </div>

          <p className="text-sm text-[#374151] leading-relaxed mb-4">
            {spec.howItWorksSummary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {spec.howItWorksSteps.map((step, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3 flex items-start gap-2.5"
              >
                <span
                  className="w-5 h-5 rounded-full text-white text-[11px] font-extrabold inline-flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: accentColor }}
                >
                  {idx + 1}
                </span>
                <p className="text-xs font-medium text-[#1F2937] leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
