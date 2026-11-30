import type { ToolSpriteId } from '../types/pipeline';

interface ToolSpriteBadgeProps {
  id: ToolSpriteId;
  size?: 'sm' | 'md';
  title?: string;
}

export function ToolSpriteIcon({ id, className = 'w-4 h-4' }: { id: ToolSpriteId; className?: string }) {
  switch (id) {
    case 'claude':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <g stroke="#EA580C" strokeWidth="2.1" strokeLinecap="round">
            <line x1="12" y1="3" x2="12" y2="21" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
            <line x1="18.4" y1="5.6" x2="5.6" y2="18.4" />
          </g>
          <circle cx="12" cy="12" r="2.2" fill="#EA580C" />
        </svg>
      );
    case 'crm':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="4" y="13" width="3.5" height="7" rx="1" fill="#1F2937" />
          <rect x="10.25" y="8" width="3.5" height="12" rx="1" fill="#1F2937" />
          <rect x="16.5" y="4" width="3.5" height="16" rx="1" fill="#F97316" />
        </svg>
      );
    case 'twilio':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="none" stroke="#EF4444" strokeWidth="2.2" />
          <circle cx="9.2" cy="9.2" r="1.8" fill="#EF4444" />
          <circle cx="14.8" cy="9.2" r="1.8" fill="#EF4444" />
          <circle cx="9.2" cy="14.8" r="1.8" fill="#EF4444" />
          <circle cx="14.8" cy="14.8" r="1.8" fill="#EF4444" />
        </svg>
      );
    case 'calendar':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3" y="4" width="18" height="17" rx="3" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
          <path d="M3 9h18" stroke="#2563EB" strokeWidth="1.8" />
          <text
            x="12"
            y="17.5"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="800"
            fill="#1D4ED8"
            fontFamily="JetBrains Mono, monospace"
          >
            31
          </text>
        </svg>
      );
    case 'drive':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <polygon points="8.5,4 15.5,4 21,14 14,14" fill="#FBBF24" />
          <polygon points="3,14 8.5,4 12,10 6.5,20" fill="#10B981" />
          <polygon points="6.5,20 10,14 21,14 17.5,20" fill="#2563EB" />
        </svg>
      );
    case 'gmail':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.4" />
          <path d="M4 17V8l8 5.5L20 8v9" fill="none" stroke="#EF4444" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M4 17V10" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M20 17V10" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'slack':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <line x1="9" y1="4" x2="7.5" y2="20" stroke="#1F2937" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="16.5" y1="4" x2="15" y2="20" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="4" y1="9" x2="20" y2="9" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="4" y1="15" x2="20" y2="15" stroke="#EC4899" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'sheets':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="4" y="3" width="16" height="18" rx="2.5" fill="#10B981" />
          <rect x="7" y="8" width="10" height="9" rx="1" fill="#FFFFFF" />
          <line x1="7" y1="12.5" x2="17" y2="12.5" stroke="#10B981" strokeWidth="1.4" />
          <line x1="12" y1="8" x2="12" y2="17" stroke="#10B981" strokeWidth="1.4" />
        </svg>
      );
    case 'jobber':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="#1F2937" />
          <path d="M9 12.5l2.2 2.2L15.5 9.5" fill="none" stroke="#60A5FA" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'stripe':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="#635BFF" />
          <text
            x="12"
            y="16.2"
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="800"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            S
          </text>
        </svg>
      );
    case 'notion':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="4" y="3.5" width="16" height="17" rx="2.5" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.8" />
          <text
            x="12"
            y="16"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="800"
            fill="#1F2937"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            N
          </text>
        </svg>
      );
    case 'semrush':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M12 3c3.5 3.2 6 6.1 6 10.2A6 6 0 1 1 6 13.2c0-2.1 1-4.1 2.6-5.7 0 2 1.2 3.3 2.7 3.3-.6-2.4.1-5.1.7-7.8Z"
            fill="#F97316"
          />
        </svg>
      );
    case 'canva':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="canvaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <circle cx="12" cy="12" r="9.5" fill="url(#canvaGrad)" />
          <text
            x="12"
            y="15.6"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            C
          </text>
        </svg>
      );
    case 'buffer':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <polygon points="12,4 20,8 12,12 4,8" fill="#1F2937" />
          <polyline points="4,12 12,16 20,12" fill="none" stroke="#EC4899" strokeWidth="2" strokeLinejoin="round" />
          <polyline points="4,16 12,20 20,16" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'wordpress':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#2563EB" />
          <text
            x="12"
            y="15.5"
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            W
          </text>
        </svg>
      );
    case 'meta':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M7.5 16c-2.2 0-3.5-1.7-3.5-4s1.5-4 3.5-4c2.1 0 3.6 2.2 4.5 4 .9 1.8 2.4 4 4.5 4 2.2 0 3.5-1.7 3.5-4s-1.5-4-3.5-4c-2.1 0-3.6 2.2-4.5 4-.9 1.8-2.4 4-4.5 4Z"
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.2"
          />
        </svg>
      );
    case 'pipedrive':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="#10B981" />
          <text
            x="12"
            y="15.5"
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="#FFFFFF"
            fontFamily="JetBrains Mono, monospace"
          >
            pd
          </text>
        </svg>
      );
    case 'brain':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#FDF2F8" stroke="#EC4899" strokeWidth="1.8" />
          <path
            d="M9.5 8.5a2.3 2.3 0 0 1 2.5 2v4.5M14.5 8.5a2.3 2.3 0 0 0-2.5 2M8 12.2a2 2 0 1 0 1.5 3.3M16 12.2a2 2 0 1 1-1.5 3.3"
            fill="none"
            stroke="#EC4899"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'gbusiness':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 9l1.5-4h13L20 9H4Z" fill="#2563EB" />
          <rect x="5" y="9" width="14" height="10" rx="1" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.6" />
          <rect x="9.5" y="13" width="5" height="6" fill="#2563EB" />
        </svg>
      );
    case 'sha256':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
          <path d="M8.5 12.2l2.3 2.3 4.7-4.8" fill="none" stroke="#1D4ED8" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function ToolSpriteBadge({ id, size = 'sm', title }: ToolSpriteBadgeProps) {
  const boxClass = size === 'md' ? 'w-7 h-7 rounded-[7px]' : 'w-6 h-6 rounded-[6px]';
  const iconClass = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <span
      title={title ?? id}
      className={`inline-flex items-center justify-center bg-white border border-[#1F2937] shadow-[0_1.5px_0_rgba(17,24,39,0.08)] shrink-0 ${boxClass}`}
    >
      <ToolSpriteIcon id={id} className={iconClass} />
    </span>
  );
}

export function ClaudeMascotSprite({ pulse = false }: { pulse?: boolean }) {
  return (
    <svg
      viewBox="0 0 36 28"
      className={`w-8 h-6 anim-mascot-bob transition-transform duration-150 ${
        pulse ? 'scale-110' : 'scale-100'
      }`}
      aria-hidden="true"
    >
      {/* Antennas / Ears */}
      <rect x="4" y="9" width="4" height="7" rx="1" fill="#D97757" />
      <rect x="28" y="9" width="4" height="7" rx="1" fill="#D97757" />
      {/* Body */}
      <rect x="7" y="4" width="22" height="15" rx="2.5" fill="#EA580C" stroke="#1F2937" strokeWidth="1.5" />
      {/* Eyes */}
      <rect x="12" y="9" width="3" height="4" rx="0.5" fill="#1F2937" />
      <rect x="21" y="9" width="3" height="4" rx="0.5" fill="#1F2937" />
      {/* Stubby Legs */}
      <rect x="10" y="19" width="3.5" height="5" rx="0.8" fill="#1F2937" />
      <rect x="15.5" y="19" width="3.5" height="5" rx="0.8" fill="#1F2937" />
      <rect x="22.5" y="19" width="3.5" height="5" rx="0.8" fill="#1F2937" />
    </svg>
  );
}

export function HumanAvatarSprite({ className = 'w-9 h-9', borderColor = '#1F2937' }: { className?: string; borderColor?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="18.5" fill="#F3F4F6" stroke={borderColor} strokeWidth="2" />
      <circle cx="20" cy="15.5" r="5.5" fill="#1F2937" />
      <path d="M9.5 33.5c1.6-5.8 5.5-8.5 10.5-8.5s8.9 2.7 10.5 8.5" fill="#1F2937" />
      <circle cx="20" cy="15.5" r="4" fill="#FDE68A" />
      <circle cx="18.5" cy="15" r="0.75" fill="#1F2937" />
      <circle cx="21.5" cy="15" r="0.75" fill="#1F2937" />
      <path d="M18.5 17.2c.9.7 2.1.7 3 0" fill="none" stroke="#1F2937" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
