import React from 'react';
import { Search, X, RotateCcw } from 'lucide-react';

const STATUS_SEVERITY_FILTERS = [
  { id: 'ALL', label: 'All Alerts' },
  { id: 'CRITICAL', label: 'Critical', dot: 'bg-[#DC2626]' },
  { id: 'HIGH', label: 'High Priority', dot: 'bg-[#D97706]' },
  { id: 'MODERATE', label: 'Moderate', dot: 'bg-[#EA580C]' },
  { id: 'ROUTINE', label: 'Routine', dot: 'bg-[#147F80]' },
  { id: 'SPECIAL_CARE', label: 'Special Care' },
  { id: 'NEW', label: 'New' },
  { id: 'ACKNOWLEDGED', label: 'Acknowledged' },
  { id: 'IN PROGRESS', label: 'In Progress' },
  { id: 'ESCALATED', label: 'Escalated' },
  { id: 'RESOLVED', label: 'Resolved' },
];

/**
 * Integrated filter workspace supporting severity/lifecycle selection + combined
 * patient, ID, title, department, physician, and date filtering.
 */
export default function AlertFilters({
  activeFilter,
  onFilterChange,
  counts = {},
  search,
  onSearchChange,
  deptFilter,
  onDeptChange,
  doctorFilter,
  onDoctorChange,
  dateFilter,
  onDateChange,
  departments = [],
  doctors = [],
  matchingCount,
  totalCount,
  onReset,
}) {
  const hasFilters =
    activeFilter !== 'ALL' ||
    Boolean(search) ||
    deptFilter !== 'All' ||
    doctorFilter !== 'All' ||
    dateFilter !== 'All';

  return (
    <div className="space-y-3">
      {/* Status & Priority Selector Rail */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {STATUS_SEVERITY_FILTERS.map((f) => {
          const active = activeFilter === f.id;
          const cnt = counts[f.id] ?? 0;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => onFilterChange(f.id)}
              className={`h-8 px-2.5 rounded-lg border text-[11.5px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors shrink-0 ${
                active
                  ? 'bg-[#172B3A] border-[#172B3A] text-white font-semibold'
                  : 'bg-white border-[#E5EDF1] text-[#64748B] hover:text-[#172B3A] hover:border-[#CBD5E1]'
              }`}
            >
              {f.dot && <span className={`w-1.5 h-1.5 rounded-full ${f.dot}`} />}
              <span>{f.label}</span>
              <span
                className={`font-mono text-[10px] tabular-nums ${
                  active ? 'text-[#5EEAD4]' : 'text-[#94A3B8]'
                }`}
              >
                {cnt}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + Department + Physician + Date Combined Filter Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search patient name, PAT-ID, alert title, or bed..."
              className="w-full h-9 pl-8 pr-7 text-xs bg-white border border-[#E5EDF1] hover:border-[#CBD5E1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 placeholder:text-[#94A3B8]"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear alert search"
                className="p-0.5 text-[#94A3B8] hover:text-[#172B3A] absolute right-2 top-1/2 -translate-y-1/2"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={deptFilter}
            onChange={(e) => onDeptChange(e.target.value)}
            aria-label="Filter by department"
            className="h-9 px-2.5 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">Department: All</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={doctorFilter}
            onChange={(e) => onDoctorChange(e.target.value)}
            aria-label="Filter by assigned physician"
            className="h-9 px-2.5 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] max-w-[190px]"
          >
            <option value="All">Physician: All</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={dateFilter}
            onChange={(e) => onDateChange(e.target.value)}
            aria-label="Filter by date range"
            className="h-9 px-2.5 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">Date: All Time</option>
            <option value="Today">Created Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="h-9 px-2.5 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-xs font-semibold text-[#147F80] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Clear Filters
            </button>
          )}
        </div>

        <span className="text-xs text-[#64748B] shrink-0 tabular-nums">
          Showing <strong className="text-[#172B3A]">{matchingCount}</strong> of {totalCount} alerts
        </span>
      </div>
    </div>
  );
}
