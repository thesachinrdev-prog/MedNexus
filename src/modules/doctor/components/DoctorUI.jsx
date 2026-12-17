import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import AnimatedCounter from '../../../components/common/AnimatedCounter';
import { EASE_OUT, SPRING_SNAPPY } from '../../../utils/motion';

/**
 * Refined KPI Stat Card with animated counter, icon container, and hover elevation.
 */
export function DocStatCard({
  label,
  value,
  indicator,
  subtext,
  icon: Icon,
  tone = 'teal',
  onClick,
  delay = 0,
}) {
  const tones = {
    teal: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
    blue: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]',
    emerald: 'bg-[#ECFDF5] text-[#159B70] border-[#A7F3D0]',
    amber: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    slate: 'bg-[#F1F6F9] text-[#172B3A] border-[#E5EDF1]',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, delay, ease: EASE_OUT }}
      whileHover={onClick ? { y: -2, transition: SPRING_SNAPPY } : undefined}
      whileTap={onClick ? { scale: 0.99 } : undefined}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`group rounded-[14px] border border-[#E5EDF1] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(23,43,58,0.03)] transition-all duration-150 ${
        onClick
          ? 'cursor-pointer hover:border-[#BFD6D6] hover:shadow-[0_10px_24px_-10px_rgba(23,43,58,0.1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/30'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[#64748B] truncate">{label}</p>
          <p className="mt-2 text-[26px] sm:text-[28px] font-semibold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums">
            <AnimatedCounter value={value} />
          </p>
        </div>
        {Icon && (
          <span
            className={`w-9 h-9 rounded-[10px] border flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${
              tones[tone] || tones.teal
            }`}
          >
            <Icon className="w-[17px] h-[17px]" strokeWidth={1.85} />
          </span>
        )}
      </div>

      {(indicator || subtext) && (
        <div className="mt-3.5 pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2 text-[11.5px]">
          <span className="font-semibold text-[#147F80] truncate">{indicator}</span>
          <span className="text-[#64748B] truncate inline-flex items-center gap-1">
            {subtext}
            {onClick && (
              <ArrowUpRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#147F80] transition-colors shrink-0" />
            )}
          </span>
        </div>
      )}
    </motion.div>
  );
}

/**
 * Clean enterprise card surface with optional header and footer.
 */
export function DocSurface({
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
      className={`rounded-[14px] border border-[#E5EDF1] bg-white shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden ${className}`}
    >
      {(title || action) && (
        <div className="px-5 py-4 border-b border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            {title && (
              <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#172B3A]">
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
        <div className="px-5 py-2.5 border-t border-[#F1F5F9] bg-[#FAFBFC] text-[11.5px] text-[#64748B]">
          {footer}
        </div>
      )}
    </section>
  );
}

/**
 * Animated segmented pill tabs using Framer Motion layoutId.
 */
export function DocSegmentedTabs({ options = [], value, onChange, layoutId = 'doc-tabs' }) {
  return (
    <div className="inline-flex flex-wrap items-center gap-0.5 rounded-[10px] border border-[#E5EDF1] bg-[#F8FAFC] p-0.5">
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
            className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-medium transition-colors whitespace-nowrap ${
              active ? 'text-[#172B3A]' : 'text-[#64748B] hover:text-[#172B3A]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-[8px] bg-white border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.05)]"
              />
            )}
            {Icon && <Icon className="relative z-10 w-3.5 h-3.5" />}
            <span className="relative z-10">{label}</span>
            {count !== undefined && (
              <span
                className={`relative z-10 px-1.5 rounded text-[10px] font-semibold tabular-nums ${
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
 * Subtle clinical skeleton placeholder for loading/transition states.
 */
export function DocSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-3 animate-pulse" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-14 rounded-[12px] border border-[#E5EDF1] bg-white px-4 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 flex-1">
            <div className="w-9 h-9 rounded-lg bg-[#F1F5F9]" />
            <div className="space-y-1.5 flex-1 max-w-[240px]">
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
 * Page entrance wrapper respecting reduced-motion settings.
 */
export function DocPage({ children, className = '' }) {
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
