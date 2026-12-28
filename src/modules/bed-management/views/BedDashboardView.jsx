import React, { useMemo } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  BedDouble,
  Clock,
  History,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import AnimatedCounter from '../../../components/common/AnimatedCounter';
import Badge from '../../../components/common/Badge';
import {
  computeBedKpis,
  computeWardMetrics,
} from '../../../utils/bedManagement';

/**
 * LEVEL 1 — OVERVIEW DASHBOARD
 * Focused hospital capacity clarity:
 * - B. 4 Primary Capacity Statistics (strictly reconciling Available vs. Occupied vs. Offline beds)
 * - C. Central Ward Capacity Overview with horizontal bars & click-to-inspect navigation
 * - D. Compact Actionable Bed Operations Summary (Cleaning / Maintenance / Pending Allocations / Transfers)
 * - E. Recent Operational Activity Timeline (Latest 4 real audited entries + View History)
 */
export default function BedDashboardView({
  onNavigateSection,
  onSelectWardFilter,
}) {
  const {
    wards,
    beds,
    admissions,
    admissionRequests = [],
    bedTransfers = [],
    bedAuditLogs = [],
  } = useHospital();

  const kpis = useMemo(() => computeBedKpis(beds), [beds]);
  const wardMetrics = useMemo(() => computeWardMetrics(wards, beds), [wards, beds]);

  const operationalSummaryItems = useMemo(() => {
    const items = [];
    if (kpis.cleaning > 0) {
      items.push({
        id: 'cleaning',
        label: 'Beds Awaiting Cleaning',
        detail: `${kpis.cleaning} vacated bed${kpis.cleaning > 1 ? 's' : ''} in housekeeping turnover`,
        count: kpis.cleaning,
        actionLabel: 'Open Housekeeping',
        icon: Sparkles,
        tone: 'text-[#4285C5]',
        onClick: () => onNavigateSection('cleaning'),
      });
    }
    if (kpis.maintenance > 0) {
      items.push({
        id: 'maintenance',
        label: 'Beds Under Maintenance',
        detail: `${kpis.maintenance} bed${kpis.maintenance > 1 ? 's' : ''} excluded from available pool`,
        count: kpis.maintenance,
        actionLabel: 'Inspect Repairs',
        icon: Wrench,
        tone: 'text-[#DC5353]',
        onClick: () => onNavigateSection('maintenance'),
      });
    }
    const pendingAllocs = admissionRequests.filter((r) => r.status === 'Pending Bed').length;
    if (pendingAllocs > 0) {
      items.push({
        id: 'allocation',
        label: 'Pending Bed Allocations',
        detail: `${pendingAllocs} approved IP request${pendingAllocs > 1 ? 's' : ''} waiting placement`,
        count: pendingAllocs,
        actionLabel: 'Allocate Beds',
        icon: BedDouble,
        tone: 'text-[#D97706]',
        onClick: () => onNavigateSection('admissions'),
      });
    }
    const pendingTransfers = bedTransfers.filter((t) => t.status === 'In Progress').length;
    const readyDischarges = admissions.filter((a) => a.status === 'Ready for Discharge').length;
    if (pendingTransfers > 0 || readyDischarges > 0) {
      items.push({
        id: 'transfers',
        label: pendingTransfers > 0 ? 'Pending Patient Transfers' : 'Discharges Ready for Clearance',
        detail:
          pendingTransfers > 0
            ? `${pendingTransfers} transfer in progress awaiting bed handoff`
            : `${readyDischarges} inpatient stay${readyDischarges > 1 ? 's' : ''} ready for bed release`,
        count: pendingTransfers > 0 ? pendingTransfers : readyDischarges,
        actionLabel: pendingTransfers > 0 ? 'Manage Transfers' : 'Review Discharges',
        icon: ArrowLeftRight,
        tone: 'text-[#147F80]',
        onClick: () => onNavigateSection(pendingTransfers > 0 ? 'transfers' : 'admissions'),
      });
    }
    return items;
  }, [kpis, admissionRequests, bedTransfers, admissions, onNavigateSection]);

  const recentFourLogs = useMemo(() => bedAuditLogs.slice(0, 4), [bedAuditLogs]);

  const primaryStats = [
    {
      label: 'Total Hospital Beds',
      value: kpis.total,
      context: `${kpis.operational} operational · ${kpis.maintenance + kpis.inactive} offline/maint.`,
      dot: 'bg-[#172B3A]',
      onClick: () => onNavigateSection('beds'),
    },
    {
      label: 'Occupied Beds',
      value: kpis.occupied,
      context: `Assigned to admitted patients (${kpis.reserved} reserved)`,
      dot: 'bg-[#147F80]',
      onClick: () => onNavigateSection('admissions'),
    },
    {
      label: 'Available Beds',
      value: kpis.available,
      context: `Sanitized & ready (excludes ${kpis.maintenance} maintenance, ${kpis.cleaning} cleaning)`,
      dot: 'bg-[#16A37A]',
      onClick: () => onNavigateSection('allocation'),
    },
    {
      label: 'Overall Occupancy',
      value: kpis.occupancyRate,
      suffix: '%',
      context: `${kpis.occupied} occupied of ${kpis.operational} operational capacity`,
      dot: kpis.occupancyRate >= 85 ? 'bg-[#DC5353]' : 'bg-[#147F80]',
      onClick: () => onNavigateSection('reports'),
    },
  ];

  return (
    <div className="space-y-5">
      {/* B. Hospital Capacity Overview (Exactly 4 Primary Statistics) */}
      <section
        aria-label="Hospital Capacity Overview"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5"
      >
        {primaryStats.map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={stat.onClick}
            className="bg-white rounded-xl border border-[#E5EDF1] hover:border-[#CBD5E1] p-4.5 p-5 text-left flex flex-col justify-between min-h-[116px] shadow-[0_1px_2px_rgba(23,43,58,0.03)] transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#64748B]">{stat.label}</span>
              <span className={`w-2 h-2 rounded-full ${stat.dot}`} />
            </div>

            <p className="text-[30px] font-semibold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums my-2">
              <AnimatedCounter value={stat.value} suffix={stat.suffix || ''} />
            </p>

            <p className="text-[11.5px] text-[#64748B] leading-snug">{stat.context}</p>
          </button>
        ))}
      </section>

      {/* C. Central Visual Component — Ward Capacity Overview */}
      <section className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5EDF1] bg-[#FAFBFC] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-[#172B3A]">
              Ward Capacity Overview
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Compare clinical unit saturation and open beds across wards. Select any ward to open its live floor layout.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('wards')}
            className="text-xs font-semibold text-[#147F80] hover:underline inline-flex items-center gap-1"
          >
            Manage All Wards <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-[#F1F5F7]">
          {wardMetrics.map((w) => {
            const wardStatus =
              w.status === 'Inactive'
                ? 'Inactive'
                : w.occupancyPct >= 85
                ? 'High Load'
                : 'Active';
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  onSelectWardFilter?.(w.name);
                  onNavigateSection('bed-map');
                }}
                className="w-full px-5 py-3.5 text-left hover:bg-[#FAFBFC] transition-colors grid grid-cols-1 lg:grid-cols-12 lg:items-center gap-3.5 group"
              >
                <div className="lg:col-span-4 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#147F80] bg-[#F0FDFA] border border-[#CCFBF1] px-1.5 py-0.2 rounded">
                      {w.wardNumber}
                    </span>
                    <span className="text-[13.5px] font-semibold text-[#172B3A] group-hover:text-[#147F80] transition-colors truncate">
                      {w.name}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#64748B] mt-0.5 truncate">
                    {w.department} &middot; {w.floor}
                  </p>
                </div>

                <div className="lg:col-span-3 grid grid-cols-3 gap-2 text-xs tabular-nums">
                  <div>
                    <span className="block text-[10.5px] text-[#64748B]">Total</span>
                    <span className="font-semibold text-[#172B3A]">{w.total}</span>
                  </div>
                  <div>
                    <span className="block text-[10.5px] text-[#64748B]">Occupied</span>
                    <span className="font-semibold text-[#172B3A]">{w.occupied}</span>
                  </div>
                  <div>
                    <span className="block text-[10.5px] text-[#64748B]">Available</span>
                    <span className="font-semibold text-[#16A37A]">{w.available}</span>
                  </div>
                </div>

                <div className="lg:col-span-3">
                  <div className="flex items-center justify-between text-[11px] mb-1 tabular-nums">
                    <span className="text-[#64748B]">Operational Load</span>
                    <span className="font-semibold text-[#172B3A]">{w.occupancyPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F1F5F7] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        w.occupancyPct >= 85
                          ? 'bg-[#DC5353]'
                          : w.occupancyPct >= 65
                          ? 'bg-[#E5A329]'
                          : 'bg-[#147F80]'
                      }`}
                      style={{ width: `${w.occupancyPct}%` }}
                    />
                  </div>
                </div>

                <div className="lg:col-span-2 flex items-center justify-between lg:justify-end gap-2.5">
                  <Badge
                    status={wardStatus === 'High Load' ? 'High' : wardStatus}
                    label={wardStatus}
                  />
                  <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#147F80] transition-colors shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: Actionable Bed Operations Summary + Recent Activity Timeline */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* D. Compact Actionable Bed Operations Summary */}
        <section className="xl:col-span-5 bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC]">
            <h2 className="text-[14px] font-semibold text-[#172B3A]">
              Bed Operations Requiring Action
            </h2>
            <p className="text-[11.5px] text-[#64748B]">
              Actionable housekeeping, maintenance, placement &amp; transfer items
            </p>
          </div>

          {operationalSummaryItems.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-[#64748B]">
              All beds are sanitized and operational with zero pending placement or repair blockers.
            </div>
          ) : (
            <div className="divide-y divide-[#F1F5F7]">
              {operationalSummaryItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAFBFC]"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${item.tone}`} />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#172B3A] flex items-center gap-2">
                          <span>{item.label}</span>
                          <span className="font-mono text-[11px] px-1.5 py-0.2 rounded bg-[#F1F5F7] text-[#172B3A] tabular-nums">
                            {item.count}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#64748B] mt-0.5 truncate">
                          {item.detail}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={item.onClick}
                      className="text-[11.5px] font-semibold text-[#147F80] hover:underline whitespace-nowrap shrink-0"
                    >
                      {item.actionLabel}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* E. Recent Operational Activity (Latest 4 Audited Entries + View History) */}
        <section className="xl:col-span-7 bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14px] font-semibold text-[#172B3A]">
                Recent Bed &amp; Ward Activity
              </h2>
              <p className="text-[11.5px] text-[#64748B]">
                Latest recorded admissions, allocations, transfers, discharges &amp; turnover events
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('history')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#147F80] hover:underline shrink-0"
            >
              <History className="w-3.5 h-3.5" />
              View History
            </button>
          </div>

          <div className="divide-y divide-[#F1F5F7]">
            {recentFourLogs.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-[#64748B]">
                No bed activity logged yet.
              </div>
            ) : (
              recentFourLogs.map((ev) => (
                <div
                  key={ev.id}
                  className="px-5 py-3 flex items-start justify-between gap-3 hover:bg-[#FAFBFC]"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10.5px] font-semibold uppercase tracking-wider px-1.5 py-0.2 rounded bg-[#F7F9FA] border border-[#E5EDF1] text-[#172B3A]">
                        {ev.category}
                      </span>
                      <span className="text-xs font-semibold text-[#172B3A]">
                        {ev.activity}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#64748B] truncate">
                      {ev.relatedEntity} &middot; By <strong className="text-[#172B3A]">{ev.actor}</strong>
                    </p>
                  </div>

                  <div className="text-right shrink-0 text-[11px] text-[#64748B] tabular-nums">
                    <p className="inline-flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" />
                      {ev.timestamp}
                    </p>
                    <p className="text-[10.5px] text-[#147F80] font-medium">
                      {ev.previousStatus} &rarr; {ev.updatedStatus}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
