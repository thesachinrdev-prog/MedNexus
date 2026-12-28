import React from 'react';
import { RotateCcw, Search, X } from 'lucide-react';

/**
 * Compact aligned filter toolbar for Operations tables and directories.
 */
export default function OperationsFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  children,
  matchingCount,
  totalCount,
  hasActiveFilters = false,
  onReset,
}) {
  return (
    <div className="bg-white rounded-xl border border-[#E5EDF1] px-4 py-3 shadow-[0_1px_2px_rgba(23,43,58,0.02)] space-y-2.5">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-[220px] xl:max-w-sm">
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full h-9 pl-8 pr-7 text-xs bg-[#FAFBFC] border border-[#E5EDF1] focus:bg-white rounded-lg text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/12 transition-all"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="p-0.5 text-[#94A3B8] hover:text-[#172B3A] absolute right-2 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {children}
          {hasActiveFilters && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="h-9 px-2.5 rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] hover:bg-white text-xs font-medium text-[#147F80] inline-flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {matchingCount !== undefined && totalCount !== undefined && (
        <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1 border-t border-[#F1F5F7]">
          <span>
            Showing <strong className="text-[#172B3A] tabular-nums">{matchingCount}</strong> of{' '}
            <strong className="text-[#172B3A] tabular-nums">{totalCount}</strong> records
          </span>
        </div>
      )}
    </div>
  );
}
