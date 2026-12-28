import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ShieldAlert,
  BedDouble,
  FlaskConical,
  Pill,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { EASE_OUT } from '../../../../utils/motion';

const KIND_ICON = {
  clinical: ShieldAlert,
  beds: BedDouble,
  labs: FlaskConical,
  pharmacy: Pill,
};

const PRIORITY_STYLE = {
  Critical: {
    bar: 'bg-[#DC5353]',
    iconCls: 'text-[#DC5353]',
    severityCls: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]',
    ctaCls: 'text-[#DC5353] hover:text-[#B91C1C]',
  },
  Urgent: {
    bar: 'bg-[#E5A329]',
    iconCls: 'text-[#D97706]',
    severityCls: 'text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]',
    ctaCls: 'text-[#172B3A] hover:text-[#147F80]',
  },
  Information: {
    bar: 'bg-[#94A3B8]',
    iconCls: 'text-[#64748B]',
    severityCls: 'text-[#475569] bg-[#F8FAFC] border-[#E5EDF1]',
    ctaCls: 'text-[#147F80] hover:text-[#0F6B6C]',
  },
};

export default function NeedsAttention({ items = [] }) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const urgentOrCriticalCount = items.filter(
    (i) => i.priority === 'Critical' || i.priority === 'Urgent'
  ).length;
  const hasCritical = items.some((i) => i.priority === 'Critical');

  return (
    <motion.section
      aria-label="Critical Attention"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.24, delay: 0.1, ease: EASE_OUT }}
      className="h-full bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden flex flex-col"
    >
      {/* Clean Neutral Header */}
      <div className="px-5 py-4 border-b border-[#E5EDF1] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
              hasCritical
                ? 'bg-[#FEF2F2] border-[#FECACA] text-[#DC5353]'
                : urgentOrCriticalCount > 0
                ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#D97706]'
                : 'bg-[#F8FAFC] border-[#E5EDF1] text-[#64748B]'
            }`}
          >
            {hasCritical || urgentOrCriticalCount > 0 ? (
              <AlertTriangle className="w-4 h-4" strokeWidth={2} />
            ) : (
              <Info className="w-4 h-4" strokeWidth={2} />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-[17px] sm:text-[18px] font-semibold tracking-[-0.02em] text-[#172B3A] truncate">
              Critical Attention
            </h2>
            <p className="text-[12px] text-[#64748B] truncate">
              Actionable alerts, beds &amp; operational queue
            </p>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded-md border text-[11.5px] font-semibold tabular-nums shrink-0 ${
            hasCritical
              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
              : urgentOrCriticalCount > 0
              ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
              : items.length > 0
              ? 'bg-[#F8FAFC] border-[#E5EDF1] text-[#475569]'
              : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#159B76]'
          }`}
        >
          {items.length} item{items.length === 1 ? '' : 's'}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="flex-1 px-6 py-12 flex flex-col items-center justify-center text-center gap-2 text-[#64748B]">
          <CheckCircle2 className="w-6 h-6 text-[#159B76]" strokeWidth={1.85} />
          <p className="text-[14px] font-semibold text-[#172B3A]">
            All operational checks clear
          </p>
          <p className="text-[12.5px] max-w-[240px] leading-relaxed">
            No unresolved clinical alerts, pending bed requests, or critical task bottlenecks.
          </p>
        </div>
      ) : (
        <div className="flex-1 divide-y divide-[#F1F5F7]">
          {items.slice(0, 5).map((item) => {
            const Icon = KIND_ICON[item.kind] || ShieldAlert;
            const style = PRIORITY_STYLE[item.priority] || PRIORITY_STYLE.Information;

            return (
              <div
                key={item.id}
                onClick={() => navigate(item.route)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(item.route);
                  }
                }}
                className="group relative px-4 py-3.5 pl-5 hover:bg-[#F8FAFC] transition-colors cursor-pointer flex items-start justify-between gap-3 focus-visible:outline-none focus-visible:bg-[#F0FDFA]"
              >
                <span className={`absolute inset-y-3 left-0 w-[3px] rounded-r ${style.bar}`} />

                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${style.iconCls}`} strokeWidth={1.9} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13.5px] font-semibold text-[#172B3A] group-hover:text-[#147F80] transition-colors truncate">
                        {item.title}
                      </p>
                      <span
                        className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold uppercase tracking-[0.05em] shrink-0 tabular-nums ${style.severityCls}`}
                      >
                        {item.severityLabel || item.priority} &middot; {item.count}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#64748B] mt-1 line-clamp-2 leading-snug">
                      {item.description}
                    </p>
                    <span
                      className={`mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold ${style.ctaCls}`}
                    >
                      {item.ctaLabel}
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.section>
  );
}
