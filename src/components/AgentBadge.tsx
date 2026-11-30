export type BrainTier = 'ORCH' | 'HYD' | 'NEON' | 'ENGINE';

const TIER_LABELS: Record<BrainTier, string> = {
  ORCH: 'AI MANAGER',
  ENGINE: 'MAIN WORKER',
  HYD: 'STRATEGY',
  NEON: 'AUTO-TASK',
};

const TIER_STYLES: Record<BrainTier, string> = {
  ORCH: 'bg-[#F5F3FF] text-[#6D28D9] border-[#C4B5FD]',
  ENGINE: 'bg-[#1F2937] text-white border-[#111827]',
  HYD: 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]',
  NEON: 'bg-[#F0FDFA] text-[#0F766E] border-[#5EEAD4]',
};

export function getTierDisplayLabel(tier: BrainTier): string {
  return TIER_LABELS[tier];
}

export function TierBadge({
  tier,
  compact = false,
}: {
  tier: BrainTier;
  compact?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center font-sans font-extrabold leading-none tracking-[0.03em] rounded-md border shrink-0 whitespace-nowrap ${
        compact ? 'text-[9px] px-1.5 py-[2px]' : 'text-[10px] px-2 py-0.5'
      } ${TIER_STYLES[tier]}`}
    >
      {TIER_LABELS[tier]}
    </span>
  );
}

export function AgentTag({
  name,
  tier,
  compact = false,
  className = '',
}: {
  name: string;
  tier: BrainTier;
  compact?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-sans font-bold text-[#374151] bg-[#F9FAFB] border border-[#D1D5DB] rounded-md shrink-0 ${
        compact ? 'text-[10px] px-1.5 py-0.5' : 'text-[11px] px-2 py-0.5'
      } ${className}`}
    >
      <span className="truncate">{name}</span>
      <TierBadge tier={tier} compact={compact} />
    </span>
  );
}
