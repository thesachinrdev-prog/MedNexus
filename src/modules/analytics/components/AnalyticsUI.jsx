import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, BarChart3 } from 'lucide-react';
import AnimatedCounter from '../../../components/common/AnimatedCounter';
import { formatINR } from '../../../utils/finance';

const EASE_OUT = [0.22, 1, 0.36, 1];

export function AnalyticsSurface({
  title,
  subtitle,
  action,
  icon: Icon,
  children,
  className = '',
  noPadding = false,
}) {
  return (
    <section
      className={`bg-white rounded-[12px] border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden ${className}`}
    >
      {(title || action) && (
        <div className="px-5 py-4 border-b border-[#E5EDF1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            {Icon && (
              <div className="w-8 h-8 rounded-[10px] bg-[#F1F5F7] border border-[#E5EDF1] flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-4 h-4 text-[#147F80]" />
              </div>
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="text-[14.5px] font-semibold tracking-[-0.015em] text-[#172B3A] truncate">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-xs text-[#64748B] mt-0.5 leading-snug">{subtitle}</p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0 flex flex-wrap items-center gap-2">{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
    </section>
  );
}

export function AnalyticsKpiCard({
  label,
  value,
  isCurrency = false,
  suffix = '',
  comparison,
  sublabel,
  icon: Icon = BarChart3,
  tone = 'teal',
  index = 0,
}) {
  const shouldReduceMotion = useReducedMotion();
  const tones = {
    teal: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
    emerald: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
    navy: 'bg-[#F1F5F7] text-[#172B3A] border-[#E5EDF1]',
    amber: 'bg-[#FFFBEB] text-[#E5A329] border-[#FDE68A]',
    danger: 'bg-[#FEF2F2] text-[#DC5353] border-[#FECACA]',
    blue: 'bg-[#EFF6FF] text-[#4285C5] border-[#BFDBFE]',
  };

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: 0.22, delay: Math.min(index * 0.03, 0.2), ease: EASE_OUT }
      }
      className="bg-white rounded-[12px] border border-[#E5EDF1] p-4 shadow-[0_1px_2px_rgba(23,43,58,0.03)] hover:border-[#CBDCE4] transition-colors"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] truncate">
            {label}
          </p>
          <p className="mt-2 text-[22px] sm:text-[23px] font-semibold tracking-[-0.025em] text-[#172B3A] tabular-nums leading-none">
            {isCurrency ? (
              <AnimatedCounter value={value} formatter={(n) => formatINR(Math.round(n))} />
            ) : (
              <>
                <AnimatedCounter value={value} />
                {suffix}
              </>
            )}
          </p>
        </div>
        <div
          className={`w-8 h-8 rounded-[10px] border flex items-center justify-center shrink-0 ${
            tones[tone] || tones.teal
          }`}
        >
          <Icon className="w-4 h-4" strokeWidth={1.85} />
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#F1F5F7] flex items-center justify-between gap-2 text-[11px]">
        {comparison ? (
          <span
            className={`inline-flex items-center gap-1 font-medium tabular-nums shrink-0 ${
              !comparison.available
                ? 'text-[#94A3B8]'
                : comparison.type === 'up'
                ? 'text-[#16A37A]'
                : comparison.type === 'down'
                ? 'text-[#DC5353]'
                : 'text-[#64748B]'
            }`}
          >
            {comparison.available && comparison.type === 'up' && (
              <TrendingUp className="w-3 h-3" />
            )}
            {comparison.available && comparison.type === 'down' && (
              <TrendingDown className="w-3 h-3" />
            )}
            {!comparison.available && <Minus className="w-3 h-3" />}
            {comparison.text}
          </span>
        ) : (
          <span />
        )}
        <span className="text-[#64748B] truncate text-right">
          {sublabel || comparison?.comparisonLabel || ''}
        </span>
      </div>
    </motion.div>
  );
}

export function AnalyticsChartTooltip({
  active,
  payload,
  label,
  currency = true,
  suffix = '',
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[175px] rounded-[10px] border border-[#E5EDF1] bg-white px-3.5 py-2.5 shadow-[0_12px_28px_-8px_rgba(23,43,58,0.16)]">
      {label && (
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B] mb-1.5">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.name}-${idx}`}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="inline-flex items-center gap-1.5 text-[#64748B]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  backgroundColor: entry.color || entry.payload?.color || '#147F80',
                }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-[#172B3A] tabular-nums">
              {currency
                ? formatINR(entry.value)
                : `${entry.value}${suffix}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnalyticsEmptyState({
  title = 'No records in selected period',
  description = 'Adjust the date range filter to evaluate another period.',
}) {
  return (
    <div className="h-[220px] flex flex-col items-center justify-center text-center px-4">
      <BarChart3 className="w-7 h-7 text-[#CBD5E1] mb-2" />
      <p className="text-xs font-semibold text-[#172B3A]">{title}</p>
      <p className="text-[11px] text-[#64748B] mt-0.5 max-w-xs">{description}</p>
    </div>
  );
}
