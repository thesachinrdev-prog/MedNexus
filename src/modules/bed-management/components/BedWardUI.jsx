import React, { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, Bed, TrendingUp, TrendingDown } from 'lucide-react';
import AnimatedCounter from '../../../components/common/AnimatedCounter';
import { BED_STATUS_STYLE } from '../../../utils/bedManagement';

const EASE_OUT = [0.22, 1, 0.36, 1];

export function BedSurface({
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

export function BedKpiCard({
  label,
  value,
  suffix = '',
  delta,
  deltaType = 'neutral',
  sublabel,
  icon: Icon = Bed,
  tone = 'teal',
  onClick,
  index = 0,
}) {
  const shouldReduceMotion = useReducedMotion();
  const palette = {
    teal: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
    navy: 'bg-[#F1F5F7] text-[#172B3A] border-[#E5EDF1]',
    emerald: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
    amber: 'bg-[#FFFBEB] text-[#D99A35] border-[#FDE68A]',
    blue: 'bg-[#EFF6FF] text-[#3B82F6] border-[#BFDBFE]',
    danger: 'bg-[#FEF2F2] text-[#DC5555] border-[#FECACA]',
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
      whileHover={shouldReduceMotion || !onClick ? undefined : { y: -2 }}
      onClick={onClick}
      className={`bg-white rounded-[12px] border border-[#E5EDF1] p-4 shadow-[0_1px_2px_rgba(23,43,58,0.03)] transition-all duration-150 hover:border-[#CBDCE4] hover:shadow-[0_10px_22px_-12px_rgba(23,43,58,0.12)] ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B] truncate">
            {label}
          </p>
          <p className="mt-2 text-[24px] font-semibold tracking-[-0.025em] text-[#172B3A] tabular-nums leading-none">
            <AnimatedCounter value={value} />
            {suffix}
          </p>
        </div>
        <div
          className={`w-8 h-8 rounded-[10px] border flex items-center justify-center shrink-0 ${
            palette[tone] || palette.teal
          }`}
        >
          <Icon className="w-4 h-4" strokeWidth={1.85} />
        </div>
      </div>

      {(sublabel || delta) && (
        <div className="mt-3 pt-2.5 border-t border-[#F1F5F7] flex items-center justify-between gap-1.5 text-[11px]">
          {delta ? (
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
          ) : (
            <span />
          )}
          {sublabel && <span className="text-[#64748B] truncate">{sublabel}</span>}
        </div>
      )}
    </motion.div>
  );
}

export function BedStatusPill({ status }) {
  const s = BED_STATUS_STYLE[status] || BED_STATUS_STYLE.Available;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${s.badgeBg} ${s.badgeText} ${s.badgeBorder}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function BedChartTooltip({ active, payload, label, suffix = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[165px] rounded-[10px] border border-[#E5EDF1] bg-white px-3.5 py-2.5 shadow-[0_12px_28px_-8px_rgba(23,43,58,0.16)]">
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
                style={{ backgroundColor: entry.color || entry.payload?.color || '#147F80' }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-[#172B3A] tabular-nums">
              {entry.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BedDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = 'max-w-lg',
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
                aria-label="Close bed drawer"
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
