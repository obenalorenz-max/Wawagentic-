import { useEffect } from 'react';
import { ArrowRight, CheckCircle2, Cpu, FolderSync, Layers, ShieldCheck, X } from 'lucide-react';
import type { AppMode } from '../types/pipeline';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToTab: (mode: AppMode) => void;
}

const ARCHITECTURE_STEPS = [
  {
    step: '01',
    title: 'Human Approval Gate (Boss Wawie)',
    subtitle: 'You stay in control of money & reputation',
    detail:
      'High-impact decisions—such as large custom quotes ($2,450+) or ad budget increases—wait in your Approval Queue until you click Approve & Execute.',
    icon: ShieldCheck,
    accent: 'border-[#EF4444] bg-[#FEF2F2] text-[#B91C1C]',
  },
  {
    step: '02',
    title: 'WAW · Google Antigravity Orchestrator',
    subtitle: 'Local PC manager & workspace organizer',
    detail:
      'Runs on your local machine to sync F:\\WAWAGENTIC folders, keep Marketing/Sales/Operations aligned in sequence, and dispatch priority tasks.',
    icon: FolderSync,
    accent: 'border-[#6366F1] bg-[#EEF2FF] text-[#4338CA]',
  },
  {
    step: '03',
    title: 'Claude Main Worker Execution',
    subtitle: 'Runs 24 AI workers + Python Content Engine',
    detail:
      'Executes real work: drafts local SEO guides, replies to inbound leads in 8 seconds, books calendar slots, and runs the Python explainer factory.',
    icon: Cpu,
    accent: 'border-[#1F2937] bg-[#F3F4F6] text-[#111827]',
  },
  {
    step: '04',
    title: 'Department & Pipeline Outputs',
    subtitle: 'Live revenue, invoices, & published media',
    detail:
      'Updates Today / 7D / 30D revenue & margin, files sorted PDFs with SHA-256 checks, enforces AI spend caps, and publishes videos via Zernio.',
    icon: Layers,
    accent: 'border-[#10B981] bg-[#ECFDF5] text-[#047857]',
  },
];

export function HowItWorksModal({ isOpen, onClose, onJumpToTab }: HowItWorksModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/35 backdrop-blur-[1.5px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="WAWAGENTIC Quick Architecture Summary"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[780px] rounded-2xl border-2 border-[#1F2937] bg-white shadow-[0_20px_50px_rgba(15,23,42,0.2)] overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between gap-3 bg-[#F8FAFC]">
          <div>
            <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#2563EB]">
              WAWAGENTIC · 4-Step Guide
            </div>
            <h2 className="text-lg font-extrabold text-[#0F172A]">
              WAWAGENTIC Quick Architecture Summary
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close How It Works modal"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {ARCHITECTURE_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-extrabold ${item.accent}`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>STEP {item.step}</span>
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-extrabold text-[#0F172A]">{item.title}</h3>
                <div className="text-[11.5px] font-semibold text-[#475569]">{item.subtitle}</div>
                <p className="text-xs text-[#334155] leading-relaxed">{item.detail}</p>
              </div>
            );
          })}
        </div>

        <div className="px-5 py-3.5 border-t border-[#E5E7EB] bg-[#F8FAFC] flex items-center justify-between gap-3 flex-wrap">
          <span className="text-xs text-[#475569]">
            Click any card on either canvas to inspect plain-English summaries, live controls, and JSON state.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onJumpToTab('ecosystem');
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-xs font-bold text-[#0F172A] cursor-pointer"
            >
              <span>Jump to Business Ecosystem</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                onJumpToTab('pipeline');
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F2937] hover:bg-[#0F172A] text-white text-xs font-bold cursor-pointer"
            >
              <span>Jump to Python Pipeline</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
