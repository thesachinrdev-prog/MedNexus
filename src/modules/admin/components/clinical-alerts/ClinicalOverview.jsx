import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '../../../../utils/motion';

/**
 * Refined architectural Clinical Situation Overview strip (non-card layout).
 * All values come dynamically from Clinical Alerts and Patient Care state.
 */
export default function ClinicalOverview({
  overview,
  activeView,
  activeQueueFilter,
  onSelectActive,
  onSelectCritical,
  onSelectHighPriority,
  onSelectSpecialCare,
  onSelectResolved,
}) {
  const shouldReduceMotion = useReducedMotion();

  const segments = [
    {
      id: 'ALL',
      label: 'Active Alerts',
      value: overview.active,
      meta: `${overview.escalated} escalated`,
      dot: 'bg-[#172B3A]',
      topBar: 'bg-[#172B3A]',
      valueCls: 'text-[#172B3A]',
      isActive: activeView === 'queue' && activeQueueFilter === 'ALL',
      onClick: onSelectActive,
    },
    {
      id: 'CRITICAL',
      label: 'Critical Alerts',
      value: overview.critical,
      meta: overview.critical > 0 ? 'Immediate review' : 'None active',
      dot: 'bg-[#DC2626]',
      topBar: 'bg-[#DC2626]',
      valueCls: overview.critical > 0 ? 'text-[#DC2626]' : 'text-[#172B3A]',
      isActive: activeView === 'queue' && activeQueueFilter === 'CRITICAL',
      onClick: onSelectCritical,
    },
    {
      id: 'HIGH',
      label: 'High-Priority Alerts',
      value: overview.highPriority,
      meta: 'Urgent clinical attention',
      dot: 'bg-[#D97706]',
      topBar: 'bg-[#D97706]',
      valueCls: 'text-[#172B3A]',
      isActive: activeView === 'queue' && activeQueueFilter === 'HIGH',
      onClick: onSelectHighPriority,
    },
    {
      id: 'SPECIAL_CARE',
      label: 'Special-Care Patients',
      value: overview.specialCarePatients,
      meta: 'Separate monitoring track',
      dot: 'bg-[#EA580C]',
      topBar: 'bg-[#EA580C]',
      valueCls: 'text-[#172B3A]',
      isActive: activeView === 'special-care',
      onClick: onSelectSpecialCare,
    },
    {
      id: 'RESOLVED',
      label: 'Resolved Today',
      value: overview.resolvedToday,
      meta: `${overview.totalResolved} total resolved`,
      dot: 'bg-[#16A37A]',
      topBar: 'bg-[#16A37A]',
      valueCls: 'text-[#16A37A]',
      isActive: activeView === 'queue' && activeQueueFilter === 'RESOLVED',
      onClick: onSelectResolved,
    },
  ];

  return (
    <motion.section
      aria-label="Clinical Situation Overview"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.2, ease: EASE_OUT }}
      className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#E5EDF1] overflow-hidden"
    >
      {segments.map((seg) => (
        <button
          key={seg.id}
          type="button"
          onClick={seg.onClick}
          className={`relative px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#147F80] ${
            seg.isActive ? 'bg-[#F7F9FA]' : 'hover:bg-[#FAFCFD]'
          }`}
        >
          <span
            className={`absolute inset-x-0 top-0 h-[2.5px] transition-opacity ${seg.topBar} ${
              seg.isActive ? 'opacity-100' : 'opacity-0 hover:opacity-50'
            }`}
          />

          <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#64748B]">
            <span className={`w-2 h-2 rounded-full shrink-0 ${seg.dot}`} />
            <span className="truncate">{seg.label}</span>
          </div>

          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className={`text-[24px] font-semibold tracking-[-0.03em] leading-none tabular-nums ${seg.valueCls}`}>
              {seg.value}
            </span>
            <span className="text-[11px] text-[#64748B] truncate">{seg.meta}</span>
          </div>
        </button>
      ))}
    </motion.section>
  );
}
