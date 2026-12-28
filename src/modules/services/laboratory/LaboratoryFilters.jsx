import React from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import { LAB_CATEGORIES } from './labCatalog';

const WORKFLOW_STATUSES = [
  'All',
  'Sample Pending',
  'Recollection Required',
  'Collected',
  'Processing',
  'Awaiting Verification',
  'Verified',
];

const DATE_FILTERS = [
  { id: 'All', label: 'All Dates' },
  { id: 'Today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
];

/**
 * Unboxed Compact Filtering Bar for Laboratory Work Queue (Section 06).
 * Keeps Search dominant and multi-axis dropdowns clean and uniformly aligned.
 */
export default function LaboratoryFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  categoryFilter,
  onCategoryChange,
  dateFilter,
  onDateChange,
  matchingCount,
  totalCount,
  onReset,
}) {
  const hasActiveFilters =
    Boolean(search.trim()) ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    categoryFilter !== 'All' ||
    dateFilter !== 'All';

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-[230px] xl:max-w-md">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search request ID, sample ID, patient, doctor, or test..."
            className="w-full h-9 pl-9 pr-8 text-[13px] bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#147F80]"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="p-1 text-[#94A3B8] hover:text-[#172B3A] absolute right-2 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            aria-label="Filter by status"
            className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] hover:border-[#CBD5E1] focus:outline-none focus:border-[#147F80]"
          >
            {WORKFLOW_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Statuses' : s}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => onPriorityChange(e.target.value)}
            aria-label="Filter by priority"
            className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] hover:border-[#CBD5E1] focus:outline-none focus:border-[#147F80]"
          >
            <option value="All">All Priorities</option>
            <option value="STAT">STAT</option>
            <option value="Urgent">Urgent</option>
            <option value="Routine">Routine</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filter by discipline"
            className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] hover:border-[#CBD5E1] focus:outline-none focus:border-[#147F80]"
          >
            <option value="All">All Categories</option>
            {LAB_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={dateFilter}
            onChange={(e) => onDateChange(e.target.value)}
            aria-label="Filter by request date"
            className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] hover:border-[#CBD5E1] focus:outline-none focus:border-[#147F80]"
          >
            {DATE_FILTERS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="h-9 px-2.5 text-[12px] font-medium text-[#147F80] hover:underline inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <p className="text-[12px] text-[#64748B] tabular-nums">
        Showing <strong className="font-medium text-[#172B3A]">{matchingCount}</strong> of{' '}
        <strong className="font-medium text-[#172B3A]">{totalCount}</strong> diagnostic requests
      </p>
    </div>
  );
}
