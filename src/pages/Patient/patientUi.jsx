import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { EASE_OUT } from '../../utils/motion';

/**
 * MedNexus Patient Portal Design Tokens & Shared UI Primitives
 * Primary Accent: #147F80 | Background: #F7F9FA | Primary Text: #172B3A | Secondary: #64748B
 * Borders: #E5EDF1 | Card: #FFFFFF | Success: #159B76 | Warning: #D69A32 | Danger: #D95353
 */
export const PATIENT_COLORS = {
  bg: '#F7F9FA',
  text: '#172B3A',
  muted: '#64748B',
  primary: '#147F80',
  surface: '#FFFFFF',
  border: '#E5EDF1',
  success: '#159B76',
  warning: '#D69A32',
  danger: '#D95353',
};

export const CARD =
  'bg-white border border-[#E5EDF1] rounded-[14px] shadow-[0_1px_3px_rgba(23,43,58,0.03)]';

export const CARD_INTERACTIVE =
  'bg-white border border-[#E5EDF1] rounded-[14px] shadow-[0_1px_3px_rgba(23,43,58,0.03)] hover:border-[#BFD6D6] hover:shadow-[0_12px_28px_-14px_rgba(20,127,128,0.16)] transition-all duration-200';

export const INPUT =
  'w-full min-h-[40px] px-3.5 py-2 text-[13.5px] text-[#172B3A] bg-[#FAFBFC] focus:bg-white border border-[#E5EDF1] hover:border-[#CBD5E1] rounded-[10px] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15';

export const LABEL =
  'block text-[12px] font-semibold text-[#172B3A] mb-1.5';

export const PRIMARY_BUTTON =
  'inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#147F80] hover:bg-[#0F6B6C] active:bg-[#0B5758] text-white text-[12.5px] font-semibold rounded-[10px] shadow-[0_1px_2px_rgba(20,127,128,0.2)] transition-colors disabled:opacity-45 disabled:cursor-not-allowed';

export const SECONDARY_BUTTON =
  'inline-flex items-center justify-center gap-2 px-3.5 py-2 bg-white border border-[#E5EDF1] hover:border-[#BFD6D6] hover:bg-[#FAFBFC] text-[#172B3A] text-[12.5px] font-medium rounded-[10px] transition-colors';

export function PatientReveal({ children, delay = 0, className = '' }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HealthMetricCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone = 'teal',
  className = '',
}) {
  const tones = {
    teal: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
    success: 'bg-[#ECFDF5] text-[#159B76] border-[#A7F3D0]',
    warning: 'bg-[#FFFBEB] text-[#D69A32] border-[#FDE68A]',
    danger: 'bg-[#FEF2F2] text-[#D95353] border-[#FECACA]',
    navy: 'bg-[#F1F5F7] text-[#172B3A] border-[#E5EDF1]',
  };
  return (
    <div className={`${CARD} p-4 flex items-start justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] truncate">
          {label}
        </p>
        <p className="text-xl font-semibold tracking-[-0.02em] text-[#172B3A] tabular-nums mt-1.5">
          {value}
        </p>
        {sublabel && <p className="text-[11px] text-[#64748B] mt-1 truncate">{sublabel}</p>}
      </div>
      {Icon && (
        <div
          className={`w-9 h-9 rounded-[10px] border flex items-center justify-center shrink-0 ${
            tones[tone] || tones.teal
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>
      )}
    </div>
  );
}

export function PatientSkeletonCard({ lines = 3, className = '' }) {
  return (
    <div className={`${CARD} p-5 space-y-3 animate-pulse ${className}`} aria-hidden="true">
      <div className="h-4 bg-[#E5EDF1] rounded w-1/3" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`h-3 bg-[#F1F5F7] rounded ${idx === lines - 1 ? 'w-2/3' : 'w-full'}`}
        />
      ))}
    </div>
  );
}

export function PatientFilterBar({ tabs = [], activeId, onChange, rightSlot = null }) {
  return (
    <div className="bg-white border border-[#E5EDF1] rounded-[12px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const id = typeof tab === 'string' ? tab : tab.id;
          const label = typeof tab === 'string' ? tab : tab.label;
          const count = typeof tab === 'object' ? tab.count : undefined;
          const active = activeId === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#147F80] text-white shadow-[0_1px_2px_rgba(20,127,128,0.2)]'
                  : 'text-[#64748B] hover:text-[#172B3A] hover:bg-[#F7F9FA]'
              }`}
            >
              <span>{label}</span>
              {count !== undefined && (
                <span
                  className={`text-[10.5px] px-1.5 py-0.2 rounded-full tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-[#F1F5F9] text-[#64748B]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {rightSlot && <div className="flex items-center gap-3 text-xs">{rightSlot}</div>}
    </div>
  );
}

export function EmptyMessage({ icon: Icon = FileText, title, description, action = null }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-5">
      <div className="w-12 h-12 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] flex items-center justify-center mb-3.5">
        <Icon className="w-5 h-5 text-[#147F80]" />
      </div>
      <h3 className="text-sm font-semibold text-[#172B3A]">{title}</h3>
      <p className="text-xs text-[#64748B] mt-1 max-w-xs leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function InfoRow({ label, value, icon: Icon }) {
  return (
    <div className="p-3 bg-[#FAFBFC] border border-[#E5EDF1] rounded-[10px]">
      <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#64748B]">{label}</p>
      <div className="flex items-center gap-1.5 mt-1">
        {Icon && <Icon className="w-3.5 h-3.5 text-[#147F80] shrink-0" />}
        <p className="text-xs font-semibold text-[#172B3A] break-words">{value || '—'}</p>
      </div>
    </div>
  );
}
