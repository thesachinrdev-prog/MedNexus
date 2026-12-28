import React, { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { TrendingUp, TrendingDown, Search, X } from 'lucide-react';
import AnimatedCounter from '../../../components/common/AnimatedCounter';
import { EASE_OUT, SPRING_SNAPPY } from '../../../utils/motion';

export function AdminPage({ children, className = '' }) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
      className={`space-y-6 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function AdminSectionHeader({ title, subtitle, action, eyebrow }) {
  return (
    <div className="pb-2.5 border-b border-[#E5EDF1] flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#147F80] mb-0.5">
            {eyebrow}
          </p>
        )}
        <h2 className="text-[19px] sm:text-[21px] font-semibold tracking-[-0.02em] text-[#172B3A]">
          {title}
        </h2>
        {subtitle && <p className="text-[13px] text-[#64748B] mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
    </div>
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
      className={`bg-white rounded-[12px] border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden ${className}`}
    >
      {(title || action) && (
        <div className="px-5 py-3.5 border-b border-[#E5EDF1] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {Icon && (
              <div className="w-8 h-8 rounded-[9px] bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" strokeWidth={1.9} />
              </div>
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="text-[14.5px] font-semibold tracking-[-0.015em] text-[#172B3A] truncate">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-[12px] text-[#64748B] truncate mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0 flex flex-wrap items-center gap-2">{action}</div>}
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
  comparison,
  trend = 'neutral',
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
    amber: 'bg-[#FFFBEB] text-[#E5A329] border-[#FDE68A]',
    critical: 'bg-[#FEF2F2] text-[#DC5353] border-[#FECACA]',
    slate: 'bg-[#F1F5F7] text-[#172B3A] border-[#E5EDF1]',
    blue: 'bg-[#EFF6FF] text-[#4285C5] border-[#BFDBFE]',
  };

  const trendTextCls =
    trend === 'up'
      ? 'text-[#16A37A]'
      : trend === 'down'
      ? 'text-[#DC5353]'
      : 'text-[#64748B]';

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: 0.22, delay: Math.min(index * 0.03, 0.2), ease: EASE_OUT }
      }
      whileHover={
        shouldReduceMotion
          ? undefined
          : onClick
          ? { y: -2, transition: SPRING_SNAPPY }
          : undefined
      }
      whileTap={onClick && !shouldReduceMotion ? { scale: 0.99 } : undefined}
      onClick={onClick}
      className={`group bg-white rounded-[12px] border border-[#E5EDF1] p-4 shadow-[0_1px_2px_rgba(23,43,58,0.03)] transition-all duration-150 ${
        onClick
          ? 'cursor-pointer hover:border-[#BFD3DC] hover:shadow-[0_10px_24px_-12px_rgba(23,43,58,0.12)]'
          : 'hover:border-[#CBDCE4]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11.5px] font-medium text-[#64748B] truncate">{title}</p>
          <p className="mt-1.5 text-[23px] sm:text-[25px] font-semibold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums truncate">
            <AnimatedCounter value={value} />
          </p>
        </div>
        {Icon && (
          <div
            className={`w-8 h-8 rounded-[9px] border flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${
              toneStyles[tone] || toneStyles.teal
            }`}
          >
            <Icon className="w-[17px] h-[17px]" strokeWidth={1.9} />
          </div>
        )}
      </div>

      {subtitle && (
        <p className="mt-2 text-[11px] text-[#64748B] truncate">{subtitle}</p>
      )}

      {(change || comparison) && (
        <div className="mt-3 pt-2.5 border-t border-[#F1F5F7] flex items-center justify-between gap-2 text-[11px]">
          {change ? (
            <span className={`inline-flex items-center gap-1 font-semibold tabular-nums ${trendTextCls}`}>
              {trend === 'up' && <TrendingUp className="w-3 h-3" />}
              {trend === 'down' && <TrendingDown className="w-3 h-3" />}
              {change}
            </span>
          ) : (
            <span />
          )}
          {comparison && <span className="text-[#64748B] truncate">{comparison}</span>}
        </div>
      )}
    </motion.div>
  );
}

export function AdminSegmentedTabs({ options = [], value, onChange, layoutId = 'admin-seg-tab' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[10px] bg-[#F1F5F7] border border-[#E5EDF1]">
      {options.map((opt) => {
        const active = value === opt.id;
        const Icon = opt.icon;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`relative px-3 py-1.5 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150 ${
              active ? 'text-[#172B3A] font-semibold' : 'text-[#64748B] hover:text-[#172B3A]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={shouldReduceMotion ? { duration: 0 } : SPRING_SNAPPY}
                className="absolute inset-0 bg-white rounded-[7px] shadow-[0_1px_2px_rgba(23,43,58,0.06)] border border-[#E5EDF1]"
              />
            )}
            {Icon && <Icon className={`relative z-10 w-3.5 h-3.5 ${active ? 'text-[#147F80]' : ''}`} />}
            <span className="relative z-10 whitespace-nowrap">{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={`relative z-10 px-1.5 py-0.2 rounded-full text-[10px] font-semibold tabular-nums ${
                  active ? 'bg-[#F0FDFA] text-[#147F80]' : 'bg-white/80 text-[#64748B]'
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
        <div key={i} className="h-12 rounded-xl bg-[#F1F5F7]" />
      ))}
    </div>
  );
}

export function MetricFilterRibbon({ items = [], activeId, onSelect }) {
  return (
    <div className="bg-white rounded-[12px] border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] grid grid-cols-2 sm:grid-cols-4 lg:flex lg:items-stretch divide-y sm:divide-y-0 sm:divide-x divide-[#E5EDF1] overflow-hidden">
      {items.map((item) => {
        const selected = activeId !== undefined && activeId === item.id;
        const clickable = Boolean(onSelect || item.onClick);
        const Tag = clickable ? 'button' : 'div';
        const toneText =
          item.tone === 'critical'
            ? 'text-[#DC5353]'
            : item.tone === 'warning'
            ? 'text-[#E5A329]'
            : item.tone === 'success'
            ? 'text-[#16A37A]'
            : 'text-[#147F80]';

        return (
          <Tag
            key={item.id}
            type={clickable ? 'button' : undefined}
            onClick={clickable ? () => (item.onClick ? item.onClick() : onSelect(item.id)) : undefined}
            className={`flex-1 px-4 py-3 text-left transition-colors ${
              clickable ? 'hover:bg-[#F7F9FA] cursor-pointer' : ''
            } ${selected ? 'bg-[#F0FDFA]' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`text-[12px] font-medium ${selected ? 'text-[#147F80]' : 'text-[#64748B]'}`}>
                {item.label}
              </span>
              {selected && <span className="w-1.5 h-1.5 rounded-full bg-[#147F80]" />}
            </div>
            <div className="mt-1.5 flex items-baseline gap-2.5 flex-wrap">
              <span className="font-display text-[26px] sm:text-[28px] font-bold tracking-[-0.025em] leading-none text-[#172B3A] tabular-nums">
                {item.value}
              </span>
              {item.meta && (
                <span className={`text-[12px] font-medium ${item.tone ? toneText : 'text-[#64748B]'}`}>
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

export function AdminFilterToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  searchInputRef,
  children,
  rightSlot,
}) {
  return (
    <div className="bg-white rounded-[12px] border border-[#E5EDF1] p-3.5 shadow-[0_1px_2px_rgba(23,43,58,0.03)] flex flex-col lg:flex-row lg:items-center gap-3">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={searchInputRef}
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full h-9 pl-9 pr-8 text-[13px] bg-[#F7F9FA] border border-[#E5EDF1] rounded-lg text-[#172B3A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/10 transition-all"
        />
        {searchValue && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear filter search"
            className="p-0.5 rounded text-[#64748B] hover:text-[#172B3A] absolute right-2.5 top-1/2 -translate-y-1/2"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
    </div>
  );
}

export function AdminDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  badge,
  footer,
  children,
  widthClass = 'max-w-[500px]',
}) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === 'Escape' && isOpen) onClose?.();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#172B3A]/40"
          />
          <motion.aside
            initial={shouldReduceMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={shouldReduceMotion ? undefined : { x: '100%' }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
            className={`relative z-10 w-full ${widthClass} bg-white h-full border-l border-[#E5EDF1] shadow-[-12px_0_36px_-12px_rgba(23,43,58,0.18)] flex flex-col`}
          >
            <div className="px-5 py-4 border-b border-[#E5EDF1] bg-[#F7F9FA] flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-[#172B3A] truncate">
                    {title}
                  </h3>
                  {badge}
                </div>
                {subtitle && <p className="text-xs text-[#64748B] mt-0.5 truncate">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#E5EDF1]/60 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
            {footer && (
              <div className="px-5 py-3.5 border-t border-[#E5EDF1] bg-[#F7F9FA] flex items-center justify-end gap-2 shrink-0">
                {footer}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
