import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import { ArrowUpRight, Clock } from 'lucide-react';
import { EASE_OUT, SPRING_SNAPPY } from '../../../utils/motion';

/**
 * Clean enterprise stat card inspired by Linear & Stripe.
 */
export function DeskStatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'teal',
  onClick,
  badge,
}) {
  const tones = {
    teal: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
    slate: 'bg-[#F1F6F9] text-[#172B3A] border-[#E5EDF1]',
    amber: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    blue: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
    emerald: 'bg-[#ECFDF5] text-[#159B70] border-[#A7F3D0]',
  };

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group relative w-full rounded-xl border border-[#E5EDF1] bg-white p-4 sm:p-5 text-left transition-all duration-150 ${
        onClick
          ? 'hover:border-[#CBDCE4] hover:shadow-[0_6px_20px_-6px_rgba(23,43,58,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/30 cursor-pointer'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-[12px] font-medium text-[#64748B] truncate">{label}</p>
            {badge && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#F1F6F9] text-[#172B3A]">
                {badge}
              </span>
            )}
          </div>
          <p className="mt-2 text-[26px] font-semibold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums">
            {value}
          </p>
        </div>

        {Icon && (
          <span
            className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-[1.03] ${
              tones[tone] || tones.teal
            }`}
          >
            <Icon className="w-[17px] h-[17px]" strokeWidth={1.85} />
          </span>
        )}
      </div>

      {subtext && (
        <div className="mt-3.5 pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
          <span className="text-[11.5px] text-[#64748B] truncate">{subtext}</span>
          {onClick && (
            <ArrowUpRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#147F80] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
          )}
        </div>
      )}
    </Tag>
  );
}

/**
 * Minimal section surface card with optional header and footer.
 */
export function DeskSurface({
  title,
  subtitle,
  action,
  footer,
  children,
  className = '',
  noPadding = false,
}) {
  return (
    <section
      className={`rounded-xl border border-[#E5EDF1] bg-white shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden ${className}`}
    >
      {(title || action) && (
        <div className="px-5 py-4 border-b border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            {title && (
              <h2 className="text-[14px] font-semibold tracking-[-0.015em] text-[#172B3A]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-[12px] text-[#64748B] mt-0.5 leading-snug">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      <div className={noPadding ? '' : 'p-5'}>{children}</div>

      {footer && (
        <div className="px-5 py-2.5 border-t border-[#F1F5F9] bg-[#FAFBFC] text-[11px] text-[#64748B]">
          {footer}
        </div>
      )}
    </section>
  );
}

/**
 * Animated segmented control with shared layoutId indicator.
 */
export function DeskSegmentedTabs({ options = [], value, onChange, layoutId = 'desk-tabs' }) {
  return (
    <div className="inline-flex flex-wrap items-center gap-0.5 rounded-lg border border-[#E5EDF1] bg-[#F8FAFC] p-0.5">
      {options.map((opt) => {
        const id = typeof opt === 'string' ? opt : opt.id;
        const label = typeof opt === 'string' ? opt : opt.label;
        const count = typeof opt === 'object' ? opt.count : undefined;
        const Icon = typeof opt === 'object' ? opt.icon : undefined;
        const active = value === id;

        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
              active ? 'text-[#172B3A]' : 'text-[#64748B] hover:text-[#172B3A]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-md bg-white border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.05)]"
              />
            )}
            {Icon && <Icon className="relative z-10 w-3.5 h-3.5" />}
            <span className="relative z-10">{label}</span>
            {count !== undefined && (
              <span
                className={`relative z-10 px-1.5 py-0.2 rounded text-[10px] font-semibold tabular-nums ${
                  active ? 'bg-[#F0FDFA] text-[#147F80]' : 'bg-[#E2E8F0]/70 text-[#64748B]'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Live-updating waiting duration pill calculated from checkedInAt timestamp.
 */
export function WaitingDurationBadge({ checkedInAt }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  if (!checkedInAt) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E5EDF1] text-[11px] font-medium text-[#64748B] tabular-nums">
        <Clock className="w-3 h-3" />
        Just arrived
      </span>
    );
  }

  const mins = Math.max(0, dayjs(now).diff(dayjs(checkedInAt), 'minute'));
  const isLongWait = mins >= 25;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium tabular-nums ${
        isLongWait
          ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
          : 'bg-[#F8FAFC] border-[#E5EDF1] text-[#475569]'
      }`}
    >
      <Clock className="w-3 h-3" />
      {mins === 0 ? 'Just arrived' : `${mins}m wait`}
    </span>
  );
}

/**
 * Subtle Stripe/Linear style loading skeleton block.
 */
export function DeskSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3 animate-pulse" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-14 rounded-xl border border-[#E5EDF1] bg-white px-4 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 flex-1">
            <div className="w-9 h-9 rounded-lg bg-[#F1F5F9]" />
            <div className="space-y-1.5 flex-1 max-w-[260px]">
              <div className="h-3 w-3/4 rounded bg-[#F1F5F9]" />
              <div className="h-2.5 w-1/2 rounded bg-[#F8FAFC]" />
            </div>
          </div>
          <div className="h-6 w-20 rounded-md bg-[#F1F5F9]" />
        </div>
      ))}
    </div>
  );
}

/**
 * Standard Front Desk page wrapper with gentle entrance motion.
 */
export function DeskPage({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className={`space-y-5 pb-6 ${className}`}
    >
      {children}
    </motion.div>
  );
}
