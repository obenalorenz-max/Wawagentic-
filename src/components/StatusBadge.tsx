import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import type { NodeStatus } from '../types/pipeline';

interface StatusBadgeProps {
  status: NodeStatus;
}

const STATUS_STYLES: Record<
  NodeStatus,
  {
    label: string;
    containerClass: string;
    iconClass: string;
  }
> = {
  done: {
    label: 'done',
    containerClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    iconClass: 'text-emerald-600',
  },
  pending: {
    label: 'pending',
    containerClass: 'bg-amber-50 text-amber-800 border-amber-200',
    iconClass: 'text-amber-600',
  },
  failed: {
    label: 'failed',
    containerClass: 'bg-red-50 text-red-800 border-red-200',
    iconClass: 'text-red-600',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = STATUS_STYLES[status];
  const Icon =
    status === 'done' ? CheckCircle2 : status === 'failed' ? AlertCircle : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-mono text-[11px] font-medium leading-none whitespace-nowrap shrink-0 ${style.containerClass}`}
    >
      <Icon className={`w-3 h-3 shrink-0 ${style.iconClass}`} aria-hidden="true" />
      <span>{style.label}</span>
    </span>
  );
}
