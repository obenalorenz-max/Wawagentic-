import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileCode2,
  FolderCheck,
  Pause,
  Play,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type {
  ApprovalItem,
  InspectorItem,
  LogFilter,
  ServiceHealthItem,
  SystemLogEntry,
} from '../types/pipeline';
import { ANTIGRAVITY_LOCAL_PATHS, DISPATCH_TASKS } from '../data/ecosystemData';
import { StatusBadge } from './StatusBadge';

interface InspectorDrawerProps {
  item: InspectorItem | null;
  allItems: InspectorItem[];
  onClose: () => void;
  onSelectItem: (item: InspectorItem) => void;
  onRetryFailedStep?: () => void;
  approvals: ApprovalItem[];
  onApproveItem: (id: string) => void;
  onRejectItem: (id: string) => void;
  onDispatchTaskToClaude: (taskName: string) => void;
  onRunClaudePing: () => void;
  onPingIntegration: (toolName: string) => void;
  servicesHealth: ServiceHealthItem[];
  dailySpendUsd: number;
  spendCapUsd: number;
  onSpendCapChange: (capUsd: number) => void;
  systemLogs: SystemLogEntry[];
  topicTitle: string;
  onRerunFromBrief: (nextTitle: string) => void;
  scriptMarkdown: string;
  onScriptMarkdownChange: (nextScript: string) => void;
  scriptSignedOff: boolean;
  onToggleScriptSignOff: () => void;
  onOpenApprovalCenter?: () => void;
}

function JsonLines({ value }: { value: Record<string, unknown> }) {
  const formatted = JSON.stringify(value, null, 2);
  const lines = formatted.split('\n');

  return (
    <pre className="font-mono text-[12px] leading-[1.6] text-[#1F2937] p-3.5 whitespace-pre-wrap break-words">
      {lines.map((line, i) => {
        const keyMatch = line.match(/^(\s*)("[^"]+")(: )(.*)$/);
        if (keyMatch) {
          const [, indent, keyPart, colonPart, rest] = keyMatch;
          const isStringVal = rest.startsWith('"');
          const isBoolOrNull = /^(true|false|null)/.test(rest);
          const isNumberVal = /^-?\d/.test(rest);
          const valColor = isStringVal
            ? 'text-[#047857]'
            : isNumberVal || isBoolOrNull
              ? 'text-[#B45309]'
              : 'text-[#374151]';
          return (
            <div key={i} className="whitespace-pre-wrap break-words">
              <span>{indent}</span>
              <span className="text-[#1E40AF]">{keyPart}</span>
              <span className="text-[#6B7280]">{colonPart}</span>
              <span className={valColor}>{rest}</span>
            </div>
          );
        }

        return (
          <div key={i} className="whitespace-pre-wrap break-words text-[#4B5563]">
            {line}
          </div>
        );
      })}
    </pre>
  );
}

export function InspectorDrawer({
  item,
  allItems,
  onClose,
  onSelectItem,
  onRetryFailedStep,
  approvals,
  onApproveItem,
  onRejectItem,
  onDispatchTaskToClaude,
  onRunClaudePing,
  onPingIntegration,
  servicesHealth,
  dailySpendUsd,
  spendCapUsd,
  onSpendCapChange,
  systemLogs,
  topicTitle,
  onRerunFromBrief,
  scriptMarkdown,
  onScriptMarkdownChange,
  scriptSignedOff,
  onToggleScriptSignOff,
  onOpenApprovalCenter,
}: InspectorDrawerProps) {
  const [copiedPath, setCopiedPath] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [isPayloadExpanded, setIsPayloadExpanded] = useState(true);

  const [selectedTask, setSelectedTask] = useState<string>(DISPATCH_TASKS[0]);
  const [dispatchConfirmation, setDispatchConfirmation] = useState<string | null>(null);
  const [pingResult, setPingResult] = useState<string | null>(null);
  const [logFilter, setLogFilter] = useState<LogFilter>('all');
  const [briefDraft, setBriefDraft] = useState(topicTitle);

  // Audio player scrubber state (0..73 sec)
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioSeconds, setAudioSeconds] = useState(18);

  useEffect(() => {
    setCopiedPath(false);
    setCopiedJson(false);
    setIsPayloadExpanded(true);
    setDispatchConfirmation(null);
    setPingResult(null);
    setBriefDraft(topicTitle);
  }, [item?.id, topicTitle]);

  useEffect(() => {
    if (!isAudioPlaying) return;
    const id = window.setInterval(() => {
      setAudioSeconds((s) => (s >= 73 ? 0 : s + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isAudioPlaying]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const currentIdx = allItems.findIndex((n) => n.id === item.id);
  const prevItem = currentIdx > 0 ? allItems[currentIdx - 1] : null;
  const nextItem =
    currentIdx >= 0 && currentIdx < allItems.length - 1 ? allItems[currentIdx + 1] : null;

  const copyText = async (text: string, kind: 'path' | 'json') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API may be blocked in headless frames; still confirm visual state
    }
    if (kind === 'path') {
      setCopiedPath(true);
      setTimeout(() => setCopiedPath(false), 1600);
    } else {
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1600);
    }
  };

  const plainSummaryText =
    item.plainEnglishSummary ??
    `${item.title} handles ${item.subtitle.toLowerCase()} inside WAWAGENTIC so daily operations stay predictable and easy to audit.`;

  const spendPct = Math.round((dailySpendUsd / Math.max(1, spendCapUsd)) * 100);
  const zernioBlocked = servicesHealth.some((s) => s.id === 'zernio' && s.status !== 'healthy');
  const pendingApprovals = approvals.filter((a) => a.status === 'pending');

  const formatAudioTime = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const filteredLogs = systemLogs.filter((l) => logFilter === 'all' || l.category === logFilter);

  const wordCount = scriptMarkdown.trim() ? scriptMarkdown.trim().split(/\s+/).length : 0;

  return (
    <aside
      aria-label="WAWAGENTIC Inspector Drawer"
      data-testid="inspector-drawer"
      className="w-full sm:w-[440px] shrink-0 bg-white border-l-2 border-[#1F2937] flex flex-col h-full z-40 shadow-[-6px_0_24px_rgba(15,23,42,0.08)]"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6B7280] truncate">
            {item.contextLabel}
          </div>
          <div className="flex items-center gap-2.5 mt-1">
            <h2 className="text-base font-extrabold tracking-tight text-[#111827] truncate">
              {item.title}
            </h2>
            <StatusBadge status={item.status} />
          </div>
          <p className="text-xs text-[#4B5563] mt-1">{item.subtitle}</p>

          {(item.durationLabel || item.costLabel) && (
            <div className="flex items-center gap-2 mt-2 font-mono text-[11px] text-[#374151] tabular-nums">
              {item.durationLabel && <span>{item.durationLabel}</span>}
              {item.durationLabel && item.costLabel && <span aria-hidden="true">·</span>}
              {item.costLabel && <span>{item.costLabel}</span>}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspector"
          className="p-1.5 rounded-md text-[#6B7280] hover:text-[#1F2937] hover:bg-[#F3F4F6] transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable Inspector Content */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {/* Layer 2 Universal Summary Card */}
        <section
          aria-label="Plain-English Summary"
          data-testid="inspector-plain-summary"
          className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3.5"
        >
          <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#1D4ED8] mb-1">
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>PLAIN-ENGLISH SUMMARY (WHAT THIS DOES &amp; WHY IT MATTERS)</span>
          </div>
          <p className="text-xs font-medium text-[#1E3A8A] leading-relaxed">
            {plainSummaryText}
          </p>
        </section>

        {/* Interactive: Executive Approval Center */}
        {item.interactiveKind === 'approval-center' && (
          <section aria-label="Approval Queue Items" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-sans text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#374151]">
                Boss Wawie Decision Queue ({pendingApprovals.length} Pending)
              </h3>
            </div>
            {approvals.length === 0 ? (
              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3.5 text-xs font-semibold text-[#047857]">
                All queued decisions are cleared! Operations and Marketing are running automatically.
              </div>
            ) : (
              <div className="space-y-2.5">
                {approvals.map((appr) => (
                  <div
                    key={appr.id}
                    className={`rounded-xl border p-3 space-y-2 ${
                      appr.status === 'pending'
                        ? 'border-[#F59E0B] bg-[#FFFBEB]'
                        : appr.status === 'approved'
                          ? 'border-[#A7F3D0] bg-[#ECFDF5]'
                          : 'border-[#E5E7EB] bg-[#F9FAFB]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] font-bold text-[#6B7280]">
                          {appr.department} · {appr.amountOrImpact} · {appr.requestedAt}
                        </div>
                        <div className="text-xs font-extrabold text-[#111827] mt-0.5">
                          {appr.title}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase shrink-0 ${
                          appr.status === 'pending'
                            ? 'bg-white border border-[#F59E0B] text-[#B45309]'
                            : appr.status === 'approved'
                              ? 'bg-[#10B981] text-white'
                              : 'bg-[#6B7280] text-white'
                        }`}
                      >
                        {appr.status}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#374151] leading-snug">{appr.summary}</p>
                    {appr.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onApproveItem(appr.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Approve &amp; Execute</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRejectItem(appr.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D1D5DB] bg-white hover:bg-[#F3F4F6] text-[#374151] text-xs font-semibold cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5 text-[#EF4444]" aria-hidden="true" />
                          <span>Reject / Hold</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Interactive: WAW Antigravity Local Workspace & Dispatch */}
        {item.interactiveKind === 'antigravity-dispatch' && (
          <section aria-label="Antigravity Workspace & Dispatch" className="space-y-3">
            <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF]/60 p-3 space-y-2">
              <div className="font-mono text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#4338CA]">
                Local PC Workspaces (Google Antigravity)
              </div>
              <div className="space-y-1.5">
                {ANTIGRAVITY_LOCAL_PATHS.map((dir) => (
                  <div
                    key={dir}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#C7D2FE] font-mono text-[11px] text-[#1E1B4B]"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <FolderCheck className="w-3.5 h-3.5 text-[#10B981] shrink-0" aria-hidden="true" />
                      <span className="truncate">{dir}</span>
                    </span>
                    <span className="text-[10px] font-bold text-[#047857] shrink-0">Synced ✓</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3 space-y-2.5">
              <label
                htmlFor="antigravity-task-select"
                className="block font-sans text-[11px] font-extrabold uppercase tracking-[0.05em] text-[#374151]"
              >
                Dispatch Priority Task to Claude
              </label>
              <select
                id="antigravity-task-select"
                value={selectedTask}
                onChange={(e) => setSelectedTask(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
              >
                {DISPATCH_TASKS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  onDispatchTaskToClaude(selectedTask);
                  setDispatchConfirmation(`Dispatched "${selectedTask}" to Claude Main Worker.`);
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dispatch Priority Task to Claude</span>
              </button>
              {dispatchConfirmation && (
                <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-1.5 text-xs font-semibold text-[#047857]">
                  {dispatchConfirmation}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Interactive: Claude Main Execution Ping */}
        {item.interactiveKind === 'claude-engine' && (
          <section className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3 space-y-2.5">
            <div className="font-mono text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#374151]">
              Execution Health Probe
            </div>
            <button
              type="button"
              onClick={() => {
                onRunClaudePing();
                setPingResult('200 OK · Claude Worker threads responsive (284ms round-trip).');
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#1F2937] hover:bg-[#0F172A] text-white text-xs font-bold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Run Execution Ping</span>
            </button>
            {pingResult && (
              <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-1.5 text-xs font-semibold text-[#047857]">
                {pingResult}
              </div>
            )}
          </section>
        )}

        {/* Interactive: Integration Inspector */}
        {item.interactiveKind === 'integration-inspector' && (
          <section className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3 space-y-2.5">
            <div className="font-mono text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#374151]">
              Live Connection Verification
            </div>
            <button
              type="button"
              onClick={() => {
                onPingIntegration(item.title);
                setPingResult(`Webhook test accepted by ${item.title} (${item.durationLabel ?? '98ms'}).`);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Send Test Webhook / Ping</span>
            </button>
            {pingResult && (
              <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-1.5 text-xs font-semibold text-[#047857]">
                {pingResult}
              </div>
            )}
          </section>
        )}

        {/* Interactive: Admin System Health & Spend Guardrails */}
        {item.interactiveKind === 'admin-health-spend' && (
          <section className="space-y-3">
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-xs font-extrabold text-[#111827]">
                  Daily AI &amp; TTS Spend Cap
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-[#1F2937]">
                  ${dailySpendUsd.toFixed(2)} / ${spendCapUsd.toFixed(2)} ({spendPct}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#E5E7EB] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    spendPct >= 85 ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                  }`}
                  style={{ width: `${Math.min(100, spendPct)}%` }}
                />
              </div>
              <label htmlFor="daily-spend-cap-slider" className="block text-[11px] font-semibold text-[#4B5563]">
                Adjust Daily Spend Guardrail ($5 – $50): <span className="font-mono font-bold text-[#111827]">${spendCapUsd}/day</span>
              </label>
              <input
                id="daily-spend-cap-slider"
                type="range"
                min={5}
                max={50}
                step={1}
                value={spendCapUsd}
                onChange={(e) => onSpendCapChange(Number(e.target.value))}
                className="w-full accent-[#2563EB] cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="font-mono text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#374151]">
                Connected Service Health ({servicesHealth.length} APIs)
              </div>
              {servicesHealth.map((svc) => (
                <div
                  key={svc.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#111827] flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          svc.status === 'healthy' ? 'bg-[#10B981]' : 'bg-[#EF4444]'
                        }`}
                      />
                      <span>{svc.label}</span>
                    </div>
                    <div className="text-[11px] text-[#6B7280] truncate">{svc.detail}</div>
                  </div>
                  <span className="font-mono text-[10.5px] font-bold text-[#4B5563] shrink-0 tabular-nums">
                    {svc.latencyMs}ms
                  </span>
                </div>
              ))}
            </div>

            {zernioBlocked && onRetryFailedStep && (
              <button
                type="button"
                onClick={onRetryFailedStep}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Re-Authenticate Zernio Token</span>
              </button>
            )}
          </section>
        )}

        {/* Interactive: System Logs & JSON Drawer */}
        {item.interactiveKind === 'system-logs-json' && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-mono text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#374151]">
                Live Activity Stream
              </span>
              <div className="inline-flex items-center rounded-lg bg-[#F3F4F6] border border-[#D1D5DB] p-0.5">
                {(['all', 'business', 'pipeline', 'alerts'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setLogFilter(cat)}
                    className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold capitalize cursor-pointer ${
                      logFilter === cat
                        ? 'bg-white text-[#111827] border border-[#D1D5DB]'
                        : 'text-[#6B7280] hover:text-[#111827] border border-transparent'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-2.5 max-h-48 overflow-y-auto space-y-1 font-mono text-[11px] text-[#1E293B]">
              {filteredLogs.length === 0 ? (
                <div className="text-[#64748B] py-2 text-center">No entries for this filter.</div>
              ) : (
                filteredLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className={`px-2 py-1 rounded ${
                      entry.category === 'alerts'
                        ? 'bg-[#FEF2F2] text-[#B91C1C]'
                        : entry.category === 'pipeline'
                          ? 'bg-[#EEF2FF] text-[#3730A3]'
                          : 'bg-white text-[#1F2937]'
                    }`}
                  >
                    {entry.message}
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* Interactive: Executive Summary Brief */}
        {item.interactiveKind === 'executive-brief' && (
          <section className="space-y-3">
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3 space-y-1">
              <div className="font-mono text-[10px] font-extrabold uppercase text-[#047857]">
                Today&apos;s Top Wins
              </div>
              <p className="text-xs text-[#065F46] leading-relaxed">
                Sales auto-replied in 8s and booked Sarah Jenkins for Thursday 10:00 AM. Stripe collected $1,240 today with a 79% gross margin.
              </p>
            </div>
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 space-y-2">
              <div className="font-mono text-[10px] font-extrabold uppercase text-[#B45309]">
                Items Needing Your Approval ({pendingApprovals.length})
              </div>
              <p className="text-xs text-[#78350F]">
                {pendingApprovals.length > 0
                  ? `${pendingApprovals.length} high-value item(s) waiting in your queue (top: ${pendingApprovals[0].title}).`
                  : 'All owner approvals are currently clear!'}
              </p>
              {pendingApprovals.length > 0 && onOpenApprovalCenter && (
                <button
                  type="button"
                  onClick={onOpenApprovalCenter}
                  className="px-3 py-1.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold cursor-pointer"
                >
                  Open Approval Queue
                </button>
              )}
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3 space-y-2">
              <div className="font-mono text-[10px] font-extrabold uppercase text-[#374151]">
                System Health Bottlenecks
              </div>
              <p className="text-xs text-[#374151]">
                {zernioBlocked
                  ? 'Zernio Upload Token expired (401) on the Python Content Pipeline — one-click refresh resolves it immediately.'
                  : 'Zero API bottlenecks — all 6 core integrations and spend caps are healthy.'}
              </p>
              {zernioBlocked && onRetryFailedStep && (
                <button
                  type="button"
                  onClick={onRetryFailedStep}
                  className="px-3 py-1.5 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                >
                  Fix Zernio 401 Now
                </button>
              )}
            </div>
          </section>
        )}

        {/* Interactive: Pipeline Run Summary */}
        {item.interactiveKind === 'pipeline-summary' && (
          <section className="space-y-3">
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3 space-y-1.5">
              <div className="font-mono text-[10px] font-extrabold uppercase text-[#374151]">
                How To Unblock &amp; Publish
              </div>
              {zernioBlocked ? (
                <>
                  <p className="text-xs text-[#7F1D1D] leading-relaxed">
                    Stages 1–3 (Script, ElevenLabs Audio, and SHA-256 Checkpoint) finished cleanly. Only Zernio Queue failed with <code className="font-mono font-bold">ZERNIO_AUTH_401</code>. Click below to refresh the Zernio token and auto-publish without re-spending ElevenLabs credits.
                  </p>
                  {onRetryFailedStep && (
                    <button
                      type="button"
                      onClick={onRetryFailedStep}
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Refresh Zernio Token &amp; Retry Queue</span>
                    </button>
                  )}
                </>
              ) : (
                <p className="text-xs text-[#047857] font-semibold">
                  All 11 pipeline nodes are complete and scheduled for YouTube &amp; LinkedIn!
                </p>
              )}
            </div>
          </section>
        )}

        {/* Interactive: Pipeline Topic Brief Editor */}
        {item.interactiveKind === 'pipeline-topic-brief' && (
          <section className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF]/60 p-3 space-y-2.5">
            <label htmlFor="topic-brief-input" className="block text-xs font-bold text-[#1E1B4B]">
              Edit Video Topic Brief Title:
            </label>
            <input
              id="topic-brief-input"
              type="text"
              value={briefDraft}
              onChange={(e) => setBriefDraft(e.target.value)}
              className="w-full rounded-lg border border-[#C7D2FE] bg-white px-3 py-2 text-xs font-semibold text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
            />
            <button
              type="button"
              onClick={() => onRerunFromBrief(briefDraft)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Re-Run From Brief</span>
            </button>
          </section>
        )}

        {/* Interactive: Pipeline Script Reader/Editor */}
        {item.interactiveKind === 'pipeline-script-editor' && (
          <section className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10.5px] font-bold uppercase text-[#374151]">
                script.md Editor
              </span>
              <span className="font-mono text-[10.5px] text-[#6B7280] tabular-nums">
                {wordCount} words · {scriptMarkdown.length} chars
              </span>
            </div>
            <textarea
              aria-label="Edit pipeline script markdown"
              value={scriptMarkdown}
              onChange={(e) => onScriptMarkdownChange(e.target.value)}
              rows={7}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-[11px] leading-relaxed text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </section>
        )}

        {/* Interactive: Pipeline ElevenLabs Audio Scrubber */}
        {item.interactiveKind === 'pipeline-tts-player' && (
          <section className="rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-extrabold uppercase text-[#5B21B6]">
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>narration_raw.mp3 Preview</span>
              </span>
              <span className="font-mono text-[11px] font-bold text-[#4C1D95] tabular-nums">
                {formatAudioTime(audioSeconds)} / 01:13
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsAudioPlaying((p) => !p)}
                aria-label={isAudioPlaying ? 'Pause narration preview' : 'Play narration preview'}
                className="w-8 h-8 rounded-full bg-[#6D28D9] hover:bg-[#5B21B6] text-white inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                {isAudioPlaying ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
                )}
              </button>
              <input
                type="range"
                aria-label="Narration playback position"
                min={0}
                max={73}
                value={audioSeconds}
                onChange={(e) => setAudioSeconds(Number(e.target.value))}
                className="flex-1 accent-[#6D28D9] cursor-pointer"
              />
            </div>
          </section>
        )}

        {/* Interactive: Script Sign-Off Gate */}
        {item.interactiveKind === 'pipeline-script-signoff' && (
          <section className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="font-sans text-xs font-extrabold text-[#111827]">
                Script Sign-Off Status: {scriptSignedOff ? 'Approved ✓' : 'Needs Review'}
              </div>
              <div className="text-[11px] text-[#6B7280] mt-0.5">
                Toggle human sign-off before sending to ElevenLabs synthesis.
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleScriptSignOff}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                scriptSignedOff
                  ? 'bg-[#10B981] text-white hover:bg-[#059669]'
                  : 'bg-[#F59E0B] text-white hover:bg-[#D97706]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{scriptSignedOff ? 'Signed Off' : 'Approve Script'}</span>
            </button>
          </section>
        )}

        {/* Plain-English Highlights Grid */}
        {item.highlights && item.highlights.length > 0 && (
          <section aria-label="At A Glance Metrics">
            <h3 className="font-sans text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#374151] mb-2">
              At A Glance
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {item.highlights.map((entry) => (
                <div
                  key={entry.label}
                  className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2"
                >
                  <div className="font-sans text-[10px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
                    {entry.label}
                  </div>
                  <div className="font-sans text-xs font-extrabold text-[#111827] mt-0.5 truncate">
                    {entry.value}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Interactive Recovery for Zernio 401 / Failed Pipeline Step */}
        {item.canRetryStep &&
          item.interactiveKind !== 'admin-health-spend' &&
          onRetryFailedStep && (
            <div className="p-3.5 rounded-xl border-[1.5px] border-[#EF4444] bg-[#FEF2F2] space-y-2.5">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#B91C1C]">
                    Human Recovery Action · Zernio Auth 401
                  </div>
                  <div className="text-xs text-[#7F1D1D] mt-0.5 leading-snug">
                    Bearer upload token expired at 09:40 UTC. Refreshing the token replays Stage 04 from your saved checkpoint with zero duplicate TTS cost.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onRetryFailedStep}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Refresh Zernio Token &amp; Retry Queue</span>
              </button>
            </div>
          )}

        {/* File Path Section */}
        <section>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <h3 className="font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#374151]">
              File Path / Endpoint
            </h3>
            <button
              type="button"
              onClick={() => copyText(item.filePath, 'path')}
              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#4B5563] hover:text-[#1F2937] transition-colors rounded px-1.5 py-0.5 cursor-pointer"
            >
              {copiedPath ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  <span>Copy Path</span>
                </>
              )}
            </button>
          </div>
          <div className="flex items-center gap-2 bg-[#F7F8FA] border border-[#D1D5DB] rounded-lg px-3 py-2">
            <FileCode2 className="w-3.5 h-3.5 text-[#6B7280] shrink-0" aria-hidden="true" />
            <code
              data-testid="inspector-file-path"
              className="font-mono text-xs text-[#1F2937] break-all"
            >
              {item.filePath}
            </code>
          </div>
        </section>

        {/* Full JSON Payload Section (Collapsible) */}
        <section>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <button
              type="button"
              onClick={() => setIsPayloadExpanded((v) => !v)}
              aria-expanded={isPayloadExpanded}
              className="inline-flex items-center gap-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#374151] hover:text-[#111827] cursor-pointer"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  isPayloadExpanded ? 'rotate-0' : '-rotate-90'
                }`}
                aria-hidden="true"
              />
              <span>Full JSON Payload</span>
            </button>
            <button
              type="button"
              onClick={() => copyText(JSON.stringify(item.payload, null, 2), 'json')}
              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#4B5563] hover:text-[#1F2937] transition-colors rounded px-1.5 py-0.5 cursor-pointer"
            >
              {copiedJson ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>
          {isPayloadExpanded && (
            <div
              data-testid="inspector-json-payload"
              className="bg-[#F7F8FA] border border-[#D1D5DB] rounded-lg overflow-hidden"
            >
              <JsonLines value={item.payload} />
            </div>
          )}
        </section>
      </div>

      {/* Footer: Step between items */}
      {allItems.length > 0 && (
        <div className="px-5 py-3 border-t border-[#E5E7EB] bg-[#F7F8FA] flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={!prevItem}
            onClick={() => prevItem && onSelectItem(prevItem)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[#D1D5DB] bg-white text-[#374151] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <span className="font-mono text-[11px] text-[#6B7280] tabular-nums">
            {currentIdx >= 0 ? `${currentIdx + 1} / ${allItems.length}` : `${allItems.length} items`}
          </span>

          <button
            type="button"
            disabled={!nextItem}
            onClick={() => nextItem && onSelectItem(nextItem)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[#D1D5DB] bg-white text-[#374151] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </aside>
  );
}
