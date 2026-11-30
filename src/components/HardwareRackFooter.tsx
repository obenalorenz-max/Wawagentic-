import type { DepartmentKey, ToolSpriteId } from '../types/pipeline';
import { ToolSpriteBadge } from './ToolSprites';

interface HardwareRackFooterProps {
  department: DepartmentKey;
  moduleTitle: string;
  tools: ToolSpriteId[];
  ledCount: number;
  activeLedIndex: number;
}

const RACK_THEMES: Record<
  DepartmentKey,
  { border: string; bg: string; ledActive: string; text: string }
> = {
  sales: {
    border: 'border-[#F97316]',
    bg: 'bg-white',
    ledActive: 'bg-[#F97316]',
    text: 'text-[#C2410C]',
  },
  marketing: {
    border: 'border-[#EC4899]',
    bg: 'bg-white',
    ledActive: 'bg-[#EC4899]',
    text: 'text-[#BE185D]',
  },
  operations: {
    border: 'border-[#2563EB]',
    bg: 'bg-white',
    ledActive: 'bg-[#2563EB]',
    text: 'text-[#1D4ED8]',
  },
};

export function HardwareRackFooter({
  department,
  moduleTitle,
  tools,
  ledCount,
  activeLedIndex,
}: HardwareRackFooterProps) {
  const theme = RACK_THEMES[department];

  return (
    <div
      className={`mt-3 rounded-[14px] border-2 ${theme.border} ${theme.bg} px-4 py-2.5 hardware-card-shadow flex items-center justify-between gap-4`}
    >
      {/* Left screw rivet + tool icon squares */}
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="w-3.5 h-3.5 rounded-full border-[1.5px] border-[#9CA3AF] bg-[#F3F4F6] shrink-0"
        />
        <div className="flex items-center gap-1.5">
          {tools.map((tool) => (
            <ToolSpriteBadge key={tool} id={tool} size="md" />
          ))}
        </div>
      </div>

      {/* Centered Monospace Module Title */}
      <div className={`font-mono text-xs font-extrabold uppercase tracking-[0.08em] ${theme.text}`}>
        {moduleTitle}
      </div>

      {/* Right LED indicator row + right screw rivet */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: ledCount }).map((_, idx) => (
            <span
              key={idx}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                idx === activeLedIndex % ledCount
                  ? 'bg-white border-2 border-[#1F2937]'
                  : theme.ledActive
              }`}
            />
          ))}
        </div>
        <span
          aria-hidden="true"
          className="w-3.5 h-3.5 rounded-full border-[1.5px] border-[#9CA3AF] bg-[#F3F4F6] shrink-0"
        />
      </div>
    </div>
  );
}
