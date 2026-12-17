import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { EASE_OUT } from '../../utils/motion';

/**
 * MedNexus Patient Portal Design Tokens & Shared UI Primitives
 * Primary: #147F80 | Background: #F7F9FB | Text: #172B3A | Muted: #64748B
 * Border: #E5EDF1 | Surface: #FFFFFF | Success: #16A37A | Warning: #E5A23C | Emergency: #DC5555
 */
export const CARD =
  'bg-white border border-[#E5EDF1] rounded-[14px] shadow-[0_2px_10px_rgba(23,43,58,0.025)]';

export const CARD_INTERACTIVE =
  'bg-white border border-[#E5EDF1] rounded-[14px] shadow-[0_2px_10px_rgba(23,43,58,0.025)] hover:border-[#BFD6D6] hover:shadow-[0_12px_28px_-12px_rgba(20,127,128,0.14)] transition-all duration-200';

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
      transition={{ duration: 0.28, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PatientFilterBar({ tabs = [], activeId, onChange, rightSlot = null }) {
  return (
    <div className="bg-white border border-[#E5EDF1] rounded-[12px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-1 overflow-x-auto">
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
                  : 'text-[#64748B] hover:text-[#172B3A] hover:bg-[#F7F9FB]'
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
      {rightSlot && <div className="flex items-center gap-4 text-xs">{rightSlot}</div>}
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
    <div className="flex items-start gap-2.5">
      {Icon && <Icon className="w-3.5 h-3.5 text-[#147F80] mt-0.5 shrink-0" />}
      <div className="min-w-0">
        <p className="text-[10.5px] text-[#64748B] font-medium uppercase tracking-wider">
          {label}
        </p>
        <p className="text-xs font-medium text-[#172B3A] mt-0.5 break-words">
          {value || 'Not available'}
        </p>
      </div>
    </div>
  );
}
