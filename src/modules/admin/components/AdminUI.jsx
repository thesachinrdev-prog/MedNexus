import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import AnimatedCounter from '../../../components/common/AnimatedCounter';
import { EASE_OUT, SPRING_SNAPPY } from '../../../utils/motion';

export function AdminPage({ children, className = '' }) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
      className={`space-y-6 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function AdminSurface({
  title,
  subtitle,
  action,
  icon: Icon,
  children,
  className = '',
  noPad = false,
}) {
  return (
    <section
      className={`bg-white rounded-[14px] border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.04)] overflow-hidden ${className}`}
    >
      {(title || action) && (
        <div className="px-5 py-4 border-b border-[#E5EDF1] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {Icon && (
              <div className="w-8 h-8 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#172B3A] truncate">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-[12px] text-[#64748B] truncate mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
        </div>
      )}
      <div className={noPad ? '' : 'p-5'}>{children}</div>
    </section>
  );
}

export function AdminStatCard({
  title,
  value,
  change,
  comparison = 'vs last period',
  trend = 'up',
  icon: Icon,
  tone = 'teal',
  subtitle,
  onClick,
  index = 0,
}) {
  const shouldReduceMotion = useReducedMotion();

  const toneStyles = {
    teal: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
    emerald: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
    amber: 'bg-[#FFFBEB] text-[#E5A23C] border-[#FDE68A]',
    critical: 'bg-[#FEF2F2] text-[#DC5555] border-[#FECACA]',
    slate: 'bg-[#F1F6F9] text-[#172B3A] border-[#E5EDF1]',
    blue: 'bg-[#EFF6FF] text-[#3B82F6] border-[#DBEAFE]',
  };

  const positive = trend === 'up';

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.24, delay: Math.min(index * 0.035, 0.24), ease: EASE_OUT }}
      whileHover={shouldReduceMotion ? undefined : onClick ? { y: -2.5, transition: SPRING_SNAPPY } : { y: -1.5, transition: SPRING_SNAPPY }}
      whileTap={onClick && !shouldReduceMotion ? { scale: 0.99 } : undefined}
      onClick={onClick}
      className={`group bg-white rounded-[14px] border border-[#E5EDF1] p-4 sm:p-5 shadow-[0_1px_2px_rgba(23,43,58,0.03)] hover:shadow-[0_12px_28px_-12px_rgba(23,43,58,0.14)] hover:border-[#BFD3DC] transition-all duration-200 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[#64748B] truncate">{title}</p>
          <p className="mt-2 text-[24px] sm:text-[26px] font-semibold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums truncate">
            <AnimatedCounter value={value} />
          </p>
        </div>
        {Icon && (
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
              toneStyles[tone] || toneStyles.teal
            }`}
          >
            <Icon className="w-[18px] h-[18px]" />
          </div>
        )}
      </div>

      {subtitle && (
        <p className="mt-2.5 text-[11px] text-[#64748B] truncate">{subtitle}</p>
      )}

      <div className="mt-3.5 pt-3 border-t border-[#F1F6F9] flex items-center justify-between gap-2 text-[11px]">
        <span
          className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
            positive ? 'text-[#16A37A]' : 'text-[#DC5555]'
          }`}
        >
          {positive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          {change}
        </span>
        <span className="text-[#64748B] truncate">{comparison}</span>
      </div>
    </motion.div>
  );
}

export function AdminSegmentedTabs({ options = [], value, onChange, layoutId = 'admin-seg-tab' }) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-[#E5EDF1]">
      {options.map((opt) => {
        const active = value === opt.id;
        const Icon = opt.icon;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`relative px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
              active ? 'text-[#172B3A] font-semibold' : 'text-[#64748B] hover:text-[#172B3A]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_SNAPPY}
                className="absolute inset-0 bg-white rounded-lg shadow-sm border border-[#E5EDF1]"
              />
            )}
            {Icon && <Icon className={`relative z-10 w-3.5 h-3.5 ${active ? 'text-[#147F80]' : ''}`} />}
            <span className="relative z-10 whitespace-nowrap">{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={`relative z-10 px-1.5 py-0.2 rounded-full text-[10px] font-semibold tabular-nums ${
                  active ? 'bg-[#F0FDFA] text-[#147F80]' : 'bg-white/70 text-[#64748B]'
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function AdminSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 rounded-xl bg-[#F1F5F9]" />
      ))}
    </div>
  );
}

/**
 * Compact hairline metric & filter rail — avoids repetitive 4-box icon KPI grids on directory/queue pages.
 */
export function MetricFilterRibbon({ items = [], activeId, onSelect }) {
  return (
    <div className="bg-white rounded-xl border border-[#E5EDF1] grid grid-cols-2 sm:grid-cols-4 lg:flex lg:items-stretch divide-y sm:divide-y-0 sm:divide-x divide-[#E5EDF1] overflow-hidden">
      {items.map((item) => {
        const selected = activeId !== undefined && activeId === item.id;
        const clickable = Boolean(onSelect || item.onClick);
        const Tag = clickable ? 'button' : 'div';
        const toneText =
          item.tone === 'critical'
            ? 'text-[#DC5555]'
            : item.tone === 'warning'
            ? 'text-[#E5A23C]'
            : item.tone === 'success'
            ? 'text-[#16A37A]'
            : 'text-[#147F80]';

        return (
          <Tag
            key={item.id}
            type={clickable ? 'button' : undefined}
            onClick={clickable ? () => (item.onClick ? item.onClick() : onSelect(item.id)) : undefined}
            className={`flex-1 px-4 py-3 text-left transition-colors ${
              clickable ? 'hover:bg-[#F8FAFC] cursor-pointer' : ''
            } ${selected ? 'bg-[#F0FDFA]' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`text-[11px] font-medium ${selected ? 'text-[#147F80]' : 'text-[#64748B]'}`}>
                {item.label}
              </span>
              {selected && <span className="w-1.5 h-1.5 rounded-full bg-[#147F80]" />}
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-[20px] font-semibold tracking-[-0.02em] text-[#172B3A] tabular-nums">
                {item.value}
              </span>
              {item.meta && (
                <span className={`text-[11px] font-medium ${item.tone ? toneText : 'text-[#64748B]'}`}>
                  {item.meta}
                </span>
              )}
            </div>
          </Tag>
        );
      })}
    </div>
  );
}
