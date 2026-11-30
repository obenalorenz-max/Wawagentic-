import { FileText, Sparkles } from 'lucide-react';
import type { AppMode, ScenarioPresetId } from '../types/pipeline';
import { SCENARIO_PRESETS } from '../data/ecosystemData';

interface OrientationSummaryStripProps {
  mode: AppMode;
  activePreset: ScenarioPresetId;
  onOpenExecutiveBrief: () => void;
  onOpenPipelineSummary: () => void;
}

export function OrientationSummaryStrip({
  mode,
  activePreset,
  onOpenExecutiveBrief,
  onOpenPipelineSummary,
}: OrientationSummaryStripProps) {
  const presetLabel = SCENARIO_PRESETS[activePreset].label;

  return (
    <div
      data-testid="orientation-summary-strip"
      className="bg-[#F8FAFC] border-b border-[#E2E8F0] px-4 py-2 flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap shrink-0"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1E293B] text-white font-mono text-[10px] font-bold tracking-[0.06em] uppercase shrink-0">
          <Sparkles className="w-3 h-3 text-[#60A5FA]" aria-hidden="true" />
          <span>SUMMARY</span>
        </span>
        {mode === 'ecosystem' ? (
          <p className="text-xs font-medium text-[#334155] leading-snug truncate sm:whitespace-normal">
            You (Boss Wawie) approve key decisions on the left → WAW (Google Antigravity) plans &amp; manages local files → Claude executes tasks across Marketing, Sales &amp; Operations → Live revenue &amp; admin health update below.
          </p>
        ) : (
          <p className="text-xs font-medium text-[#334155] leading-snug truncate sm:whitespace-normal">
            This is WAWAGENTIC&apos;s automated Marketing Content Factory. WAW (Google Antigravity) loads a topic brief → Python writes the script → ElevenLabs generates voice-over audio → Checkpoint saves state → Zernio auto-publishes to YouTube &amp; LinkedIn.
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {activePreset !== 'normal' && (
          <span className="hidden md:inline-block font-mono text-[10.5px] font-semibold text-[#4338CA] bg-[#EEF2FF] border border-[#C7D2FE] rounded-md px-2 py-1 whitespace-nowrap">
            {presetLabel}
          </span>
        )}
        <button
          type="button"
          onClick={mode === 'ecosystem' ? onOpenExecutiveBrief : onOpenPipelineSummary}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-[#CBD5E1] hover:border-[#1E293B] hover:bg-[#F1F5F9] text-xs font-bold text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <FileText className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
          <span>
            {mode === 'ecosystem' ? 'Executive Summary Brief' : 'Pipeline Run Summary'}
          </span>
        </button>
      </div>
    </div>
  );
}
