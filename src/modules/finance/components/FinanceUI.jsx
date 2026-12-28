import React, { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, TrendingUp, TrendingDown, FileText } from 'lucide-react';
import AnimatedCounter from '../../../components/common/AnimatedCounter';
import { formatINR } from '../../../utils/finance';

export const FINANCE_TOKENS = {
  bg: '#F8FAFC',
  text: '#172B3A',
  secondary: '#64748B',
  primary: '#147F80',
  surface: '#FFFFFF',
  border: '#E5EDF1',
  muted: '#F1F5F9',
  success: '#16A37A',
  warning: '#E5A329',
  danger: '#DC5353',
};

const EASE_OUT = [0.22, 1, 0.36, 1];

export function FinanceSurface({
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

export function Sparkline({ points = [], stroke = '#147F80', height = 28 }) {
  if (!points || points.length < 2) return null;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = max - min || 1;
  const width = 96;
  const coords = points.map((p, idx) => {
    const x = (idx / (points.length - 1)) * width;
    const y = height - 3 - ((p - min) / span) * (height - 6);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible shrink-0"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords.join(' ')}
      />
    </svg>
  );
}

export function FinanceKpiCard({
  label,
  value,
  isCurrency = true,
  delta,
  deltaType = 'up',
  comparison = 'vs prior cycle',
  sublabel,
  icon: Icon,
  sparklineData = [],
  tone = 'teal',
  onClick,
  index = 0,
}) {
  const shouldReduceMotion = useReducedMotion();
  const tonePalette = {
    teal: { iconBg: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]', stroke: '#147F80' },
    navy: { iconBg: 'bg-[#F1F5F7] text-[#172B3A] border-[#E5EDF1]', stroke: '#172B3A' },
    emerald: { iconBg: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]', stroke: '#16A37A' },
    amber: { iconBg: 'bg-[#FFFBEB] text-[#E5A329] border-[#FDE68A]', stroke: '#E5A329' },
    danger: { iconBg: 'bg-[#FEF2F2] text-[#DC5353] border-[#FECACA]', stroke: '#DC5353' },
  };
  const activeTone = tonePalette[tone] || tonePalette.teal;

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: 0.22, delay: Math.min(index * 0.035, 0.2), ease: EASE_OUT }
      }
      whileHover={shouldReduceMotion || !onClick ? undefined : { y: -2 }}
      onClick={onClick}
      className={`group bg-white rounded-[12px] border border-[#E5EDF1] p-4 shadow-[0_1px_2px_rgba(23,43,58,0.03)] transition-all duration-150 hover:border-[#CBDCE4] hover:shadow-[0_10px_24px_-12px_rgba(23,43,58,0.12)] ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] truncate">
            {label}
          </p>
          <p className="mt-2 text-[22px] sm:text-[24px] font-semibold tracking-[-0.025em] text-[#172B3A] tabular-nums leading-none">
            {isCurrency ? (
              <AnimatedCounter value={value} formatter={(n) => formatINR(Math.round(n))} />
            ) : (
              value
            )}
          </p>
        </div>
        {Icon && (
          <div
            className={`w-8 h-8 rounded-[10px] border flex items-center justify-center shrink-0 ${activeTone.iconBg}`}
          >
            <Icon className="w-4 h-4" strokeWidth={1.85} />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-end justify-between gap-2">
        <div className="min-w-0">
          {sublabel && <p className="text-[11px] text-[#64748B] truncate">{sublabel}</p>}
          {delta && (
            <div className="mt-1 flex items-center gap-1.5 text-[11px]">
              <span
                className={`inline-flex items-center gap-0.5 font-semibold tabular-nums ${
                  deltaType === 'up'
                    ? 'text-[#16A37A]'
                    : deltaType === 'down'
                    ? 'text-[#DC5555]'
                    : 'text-[#64748B]'
                }`}
              >
                {deltaType === 'up' && <TrendingUp className="w-3 h-3" />}
                {deltaType === 'down' && <TrendingDown className="w-3 h-3" />}
                {delta}
              </span>
              <span className="text-[#64748B] truncate">{comparison}</span>
            </div>
          )}
        </div>
        {sparklineData.length >= 2 && (
          <Sparkline points={sparklineData} stroke={activeTone.stroke} />
        )}
      </div>
    </motion.div>
  );
}

export function FinanceChartTooltip({ active, payload, label, currency = true }) {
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
              {currency ? formatINR(entry.value) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FinanceDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = 'max-w-xl',
}) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#172B3A]/35"
          />
          <motion.div
            initial={shouldReduceMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }
            }
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`relative z-10 w-full ${widthClass} bg-white h-full border-l border-[#E5EDF1] shadow-[-12px_0_32px_-12px_rgba(23,43,58,0.18)] flex flex-col`}
          >
            <div className="px-5 py-4 border-b border-[#E5EDF1] flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-[#172B3A] truncate">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="p-1.5 rounded-[10px] text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
            {footer && (
              <div className="px-5 py-3.5 border-t border-[#E5EDF1] bg-[#F7F9FA] flex items-center justify-end gap-2.5 shrink-0">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function FinanceEmptyState({
  icon: Icon = FileText,
  title = 'No records found',
  description = 'Adjust filters or add a new record to get started.',
  action,
}) {
  return (
    <div className="py-12 px-5 flex flex-col items-center justify-center text-center">
      <div className="w-11 h-11 rounded-[12px] bg-[#F1F5F7] border border-[#E5EDF1] flex items-center justify-center mb-3">
        <Icon className="w-5 h-5 text-[#64748B]" />
      </div>
      <h3 className="text-sm font-semibold text-[#172B3A]">{title}</h3>
      <p className="text-xs text-[#64748B] mt-1 max-w-xs leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
