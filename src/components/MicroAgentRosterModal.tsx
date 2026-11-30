import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { DepartmentKey, MicroAgentSpec } from '../types/pipeline';
import { DEPARTMENT_ROSTERS } from '../data/ecosystemData';
import { ToolSpriteBadge } from './ToolSprites';

interface MicroAgentRosterModalProps {
  department: DepartmentKey | null;
  onClose: () => void;
  onDrillToWidget: (department: DepartmentKey, widgetId: string, agent: MicroAgentSpec) => void;
}

const DEPT_CONFIG: Record<
  DepartmentKey,
  {
    title: string;
    contextBanner: string;
    accentBorder: string;
    accentText: string;
    hoverBg: string;
  }
> = {
  sales: {
    title: '02 Sales Team',
    contextBanner: 'Turns leads into booked jobs · Click any worker to open',
    accentBorder: 'border-[#F97316]',
    accentText: 'text-[#C2410C]',
    hoverBg: 'hover:bg-[#FFF7ED]',
  },
  marketing: {
    title: '01 Marketing Team',
    contextBanner: 'Brings in new customers · Click any worker to open',
    accentBorder: 'border-[#EC4899]',
    accentText: 'text-[#BE185D]',
    hoverBg: 'hover:bg-[#FDF2F8]',
  },
  operations: {
    title: '03 Operations Team',
    contextBanner: 'Delivers work & collects payment · Click any worker to open',
    accentBorder: 'border-[#2563EB]',
    accentText: 'text-[#1D4ED8]',
    hoverBg: 'hover:bg-[#EFF6FF]',
  },
};

export function MicroAgentRosterModal({
  department,
  onClose,
  onDrillToWidget,
}: MicroAgentRosterModalProps) {
  useEffect(() => {
    if (!department) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [department, onClose]);

  if (!department) return null;

  const cfg = DEPT_CONFIG[department];
  const agents = DEPARTMENT_ROSTERS[department];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111827]/25 backdrop-blur-[1.5px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${cfg.title} worker roster`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[660px] rounded-[20px] border-2 border-dashed border-[#9CA3AF] bg-[#F7F8FA]/95 p-4 sm:p-5 shadow-[0_20px_48px_rgba(0,0,0,0.18)]"
      >
        <div className="flex items-center justify-between gap-2 mb-3 px-1">
          <span className="font-sans text-xs font-bold text-[#4B5563]">
            {cfg.contextBanner}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close worker roster"
            className="p-1 rounded-md text-[#6B7280] hover:text-[#1F2937] hover:bg-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Crisp White Floating Roster Card */}
        <div
          className={`bg-white rounded-[16px] border-2 ${cfg.accentBorder} overflow-hidden shadow-[0_8px_24px_rgba(17,24,39,0.08)]`}
        >
          <div className="px-5 py-3.5 border-b border-[#E5E7EB] flex items-center justify-between">
            <h3 className="text-lg font-extrabold tracking-[0.04em] text-[#1F2937]">
              {cfg.title}
            </h3>
            <span className={`font-sans text-xs font-extrabold uppercase tracking-[0.06em] ${cfg.accentText}`}>
              {agents.length} Workers
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB]">
            {agents.map((agent, idx) => (
              <button
                key={agent.id}
                type="button"
                onClick={() => onDrillToWidget(department, agent.targetWidgetId, agent)}
                className={`group text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${cfg.hoverBg} ${
                  idx >= 2 ? 'sm:border-t sm:border-[#E5E7EB]' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center gap-1 shrink-0">
                    <ToolSpriteBadge id={agent.tools[0]} size="md" />
                    <ToolSpriteBadge id={agent.tools[1]} size="md" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#1F2937] truncate">
                      {agent.name}
                    </div>
                    <div className="text-[11px] text-[#6B7280] truncate">
                      {agent.summary}
                    </div>
                  </div>
                </div>
                <ArrowUpRight
                  className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#1F2937] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
