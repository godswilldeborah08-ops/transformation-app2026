import React from 'react';
import { OFFICIAL_LOGO_PATH } from '../../styles/theme';
import { X } from 'lucide-react';

export function BrandLogo({
  size = 36,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <img
      src={OFFICIAL_LOGO_PATH}
      alt="Transformation Official Logo"
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      style={{ width: size, height: size }}
      className={`rounded-xl object-cover shrink-0 border border-[#263229]/10 dark:border-[#354439] bg-[#FFFBEA] dark:bg-[#223027] ${className}`}
    />
  );
}

export function SurfaceCard({
  children,
  className = '',
  padding = 'p-5',
  tone = 'white',
}: {
  children: React.ReactNode;
  className?: string;
  padding?: string;
  tone?: 'white' | 'sage' | 'cream' | 'ivory';
}) {
  const toneClass =
    tone === 'sage'
      ? 'bg-[#EEF5E7] dark:bg-[#2B3A30]'
      : tone === 'cream'
      ? 'bg-[#F7F2DF] dark:bg-[#19251C]'
      : tone === 'ivory'
      ? 'bg-[#FFFBEA] dark:bg-[#19251C]'
      : 'bg-white dark:bg-[#223027]';

  return (
    <div
      className={`${toneClass} rounded-2xl border border-[#263229]/10 dark:border-[#354439] shadow-[0_1px_2px_rgba(23,75,36,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.28)] transition-colors ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
      <div className="min-w-0">
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#174B24] dark:text-[#F5F7F2] text-balance">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm text-[#263229]/70 dark:text-[#B5C1B5] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
    </div>
  );
}

export function ActionButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398B18] dark:focus-visible:outline-[#A5D977] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';
  const sizeCls = size === 'sm' ? 'px-3.5 py-2 text-xs min-h-[36px]' : 'px-4 py-2.5 text-sm min-h-[42px]';
  const variantCls =
    variant === 'primary'
      ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14] hover:bg-[#174B24] dark:hover:bg-[#8BCB56]'
      : variant === 'secondary'
      ? 'bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#174B24] dark:text-[#F5F7F2] border border-[#398B18]/20 dark:border-[#354439] hover:bg-[#E1EED6] dark:hover:bg-[#354439]'
      : variant === 'danger'
      ? 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/60 hover:bg-red-100 dark:hover:bg-red-900/60'
      : 'bg-transparent text-[#263229]/80 dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30] hover:text-[#174B24] dark:hover:text-[#F5F7F2]';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizeCls} ${variantCls} ${className}`}
    >
      {children}
    </button>
  );
}

export function ProgressBar({
  value,
  max = 100,
  height = 'h-2',
  color = 'bg-[#398B18] dark:bg-[#70B92C]',
}: {
  value: number;
  max?: number;
  height?: string;
  color?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  return (
    <div className={`w-full ${height} bg-[#EEF5E7] dark:bg-[#19251C] rounded-full overflow-hidden`}>
      <div
        className={`${height} ${color} rounded-full transition-all duration-300`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function ProgressRing({
  percent,
  size = 64,
  strokeWidth = 6,
  label,
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className="stroke-[#EEF5E7] dark:stroke-[#19251C]"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className="stroke-[#398B18] dark:stroke-[#70B92C]"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] tabular-nums">
        {label ?? `${clamped}%`}
      </span>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#263229]/20 dark:border-[#354439] bg-[#FFFBEA]/60 dark:bg-[#19251C] p-8 text-center flex flex-col items-center justify-center">
      <div className="w-11 h-11 rounded-xl bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#398B18] dark:text-[#8BCB56] flex items-center justify-center mb-3">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">{title}</h3>
      <p className="mt-1 text-sm text-[#263229]/70 dark:text-[#B5C1B5] max-w-md">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#263229]/45 dark:bg-black/65 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidth} bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/15 dark:border-[#354439] rounded-t-3xl sm:rounded-2xl shadow-xl max-h-[90dvh] flex flex-col overflow-hidden`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#263229]/10 dark:border-[#354439] bg-white dark:bg-[#223027]">
          <h3 className="text-lg font-semibold text-[#174B24] dark:text-[#F5F7F2]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#263229]/70 dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30] hover:text-[#174B24] dark:hover:text-[#F5F7F2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 t-modal-body-safe overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function PrototypeNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-[#F7F2DF] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] px-4 py-2.5 text-xs text-[#263229]/80 dark:text-[#B5C1B5] leading-relaxed">
      {children}
    </div>
  );
}
