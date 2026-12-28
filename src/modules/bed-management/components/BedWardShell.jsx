import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  LayoutDashboard,
  Building2,
  Bed,
  Grid2x2,
  UserPlus,
  ArrowLeftRight,
  BedDouble,
  Sparkles,
  Wrench,
  History,
  BarChart3,
  Plus,
} from 'lucide-react';

export const BED_WARD_TABS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'wards', label: 'Wards', icon: Building2 },
  { id: 'beds', label: 'Bed Inventory', icon: Bed },
  { id: 'bed-map', label: 'Bed Map', icon: Grid2x2 },
  { id: 'allocation', label: 'Allocate Bed', icon: UserPlus },
  { id: 'transfers', label: 'Transfers', icon: ArrowLeftRight },
  { id: 'admissions', label: 'Admissions', icon: BedDouble },
  { id: 'cleaning', label: 'Housekeeping', icon: Sparkles },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  { id: 'history', label: 'History', icon: History },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

export const BED_SECTION_ALIASES = {
  overview: 'dashboard',
  inventory: 'beds',
  'bed-inventory': 'beds',
  allocate: 'allocation',
  housekeeping: 'cleaning',
};

export function normalizeBedSection(rawSection) {
  if (!rawSection) return 'dashboard';
  const mapped = BED_SECTION_ALIASES[rawSection] || rawSection;
  return BED_WARD_TABS.some((t) => t.id === mapped) ? mapped : 'dashboard';
}

export default function BedWardShell({
  activeSection,
  onSelectSection,
  badges = {},
  totalBeds = 36,
  wardsCount = 5,
  occupancyRate = 0,
  lastSyncedAt,
  onRefreshSync,
  onOpenNewWard,
  onOpenNewBed,
  onAllocateBed,
  children,
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="space-y-6 text-[#172B3A]">
      {/* Open Editorial Capacity Header + Underline Tab Navigation */}
      <header className="space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-1">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
              <span className="font-semibold uppercase tracking-[0.11em] text-[#147F80]">
                Infrastructure / Capacity &amp; Bed Control
              </span>
              <span className="text-[#CBD5E1]" aria-hidden="true">&middot;</span>
              <span className="text-[#64748B] tabular-nums">
                {totalBeds} Beds across {wardsCount} Wards ({occupancyRate}% Operational Occupancy)
              </span>
            </div>

            <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.032em] leading-[1.1] text-[#172B3A]">
              Bed &amp; Ward Management
            </h1>

            <p className="text-[14px] text-[#64748B] max-w-2xl leading-relaxed">
              Manage hospital capacity, monitor bed availability and coordinate inpatient placement across clinical departments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenNewWard && (
              <button
                type="button"
                onClick={onOpenNewWard}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white border border-[#E5EDF1] hover:border-[#CBD5E1] text-xs font-semibold text-[#172B3A] transition-colors"
              >
                <Building2 className="w-3.5 h-3.5 text-[#147F80]" />
                Add Ward
              </button>
            )}

            {onOpenNewBed && (
              <button
                type="button"
                onClick={onOpenNewBed}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white border border-[#E5EDF1] hover:border-[#CBD5E1] text-xs font-semibold text-[#172B3A] transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-[#147F80]" />
                Add Bed
              </button>
            )}

            {onAllocateBed && (
              <button
                type="button"
                onClick={onAllocateBed}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold shadow-[0_1px_2px_rgba(20,127,128,0.2)] transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Allocate Bed
              </button>
            )}
          </div>
        </div>

        {/* Single Clean Horizontal Editorial Navigation Strip */}
        <nav
          aria-label="Bed and Ward sections"
          className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar border-t border-[#E5EDF1] pt-1"
        >
          {BED_WARD_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            const badge = badges[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectSection(tab.id)}
                className={`relative inline-flex items-center gap-1.5 px-3 py-2.5 text-[12.5px] whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-[#147F80] font-semibold'
                    : 'font-medium text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} />
                <span>{tab.label}</span>
                {typeof badge === 'number' && badge > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold tabular-nums ${
                      isActive
                        ? 'bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]'
                        : 'bg-[#F1F5F7] text-[#64748B]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
                {isActive && (
                  <motion.span
                    layoutId="bedWardActiveHorizontalTab"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 34 }
                    }
                    className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full bg-[#147F80]"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <div className="min-w-0">
        <motion.div
          key={activeSection}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease: [0.22, 1, 0.36, 1] }
          }
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
