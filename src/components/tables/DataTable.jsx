import React, { useState, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { useHospital } from '../../context/HospitalContext';
import { EASE_OUT } from '../../utils/motion';

export default function DataTable({
  columns = [],
  data = [],
  pageSize = 8,
  pageSizeOptions = [8, 15, 25, 50],
  showPageSizeSelector = true,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  onRowClick,
  initialSort = { key: null, direction: 'asc' },
}) {
  const { settings } = useHospital();
  const shouldReduceMotion = useReducedMotion();
  const compact = settings?.appearance?.compactTables;
  const [sortConfig, setSortConfig] = useState(initialSort);
  const [rowsPerPage, setRowsPerPage] = useState(pageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;
    const col = columns.find((c) => c.key === sortConfig.key);
    const getVal = col?.sortValue || ((row) => row[sortConfig.key]);

    return [...data].sort((a, b) => {
      const valA = getVal(a);
      const valB = getVal(b);
      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;

      const comparison =
        typeof valA === 'number' && typeof valB === 'number'
          ? valA - valB
          : String(valA).localeCompare(String(valB), undefined, { numeric: true });
      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
  }, [data, sortConfig, columns]);

  const activePageSize = Math.max(1, rowsPerPage || pageSize);
  const totalPages = Math.max(1, Math.ceil(sortedData.length / activePageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * activePageSize;
    return sortedData.slice(start, start + activePageSize);
  }, [sortedData, safePage, activePageSize]);

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
    setCurrentPage(1);
  };

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-[#E5EDF1] shadow-card">
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
        />
      </div>
    );
  }

  const startIdx = (safePage - 1) * activePageSize + 1;
  const endIdx = Math.min(safePage * activePageSize, sortedData.length);

  return (
    <div className="bg-white rounded-[12px] border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5EDF1] bg-[#F7F9FA]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 ${compact ? 'py-2' : 'py-2.5'} text-[11px] font-semibold uppercase tracking-[0.05em] text-[#64748B] whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : ''
                  } ${col.sortable ? 'cursor-pointer select-none hover:text-[#172B3A]' : ''}`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div
                    className={`inline-flex items-center gap-1.5 ${
                      col.align === 'right' ? 'justify-end' : ''
                    }`}
                  >
                    <span>{col.label}</span>
                    {col.sortable && (
                      <span className="text-[#94A3B8]">
                        {sortConfig.key === col.key ? (
                          sortConfig.direction === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-[#147F80]" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-[#147F80]" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F7]">
            {paginatedData.map((row, idx) => (
              <motion.tr
                key={row.id || idx}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.15, delay: Math.min(idx * 0.015, 0.12), ease: EASE_OUT }
                }
                tabIndex={onRowClick ? 0 : undefined}
                onKeyDown={(e) => {
                  if (onRowClick && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onRowClick(row);
                  }
                }}
                onClick={() => onRowClick?.(row)}
                className={`transition-colors duration-150 hover:bg-[#FAFBFC] ${
                  onRowClick ? 'cursor-pointer focus-visible:bg-[#F0FDFA]' : ''
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 ${compact ? 'py-2.5' : 'py-3.5'} text-[13.5px] text-[#172B3A] ${
                      col.align === 'right' ? 'text-right' : ''
                    } ${col.cellClassName || ''}`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {(sortedData.length > activePageSize || (showPageSizeSelector && sortedData.length > 5)) && (
        <div className="px-4 py-2.5 border-t border-[#E5EDF1] bg-[#F7F9FA] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <div className="flex items-center gap-3 flex-wrap">
            <span>
              Showing <strong className="text-[#172B3A]">{startIdx}</strong> to{' '}
              <strong className="text-[#172B3A]">{endIdx}</strong> of{' '}
              <strong className="text-[#172B3A]">{sortedData.length}</strong> records
            </span>
            {showPageSizeSelector && (
              <label className="inline-flex items-center gap-1.5">
                <span>Rows:</span>
                <select
                  value={activePageSize}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  aria-label="Rows per page"
                  className="px-2 py-1 rounded-md border border-[#E5EDF1] bg-white text-[#172B3A] text-xs font-medium"
                >
                  {Array.from(new Set([pageSize, ...pageSizeOptions]))
                    .sort((a, b) => a - b)
                    .map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}
                      </option>
                    ))}
                </select>
              </label>
            )}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5EDF1] bg-white text-[#142B3B] hover:bg-[#F1F6F9] disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${
                    pageNum === safePage
                      ? 'bg-[#147F80] text-white'
                      : 'bg-white border border-[#E5EDF1] text-[#64748B] hover:bg-[#F1F6F9]'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5EDF1] bg-white text-[#142B3B] hover:bg-[#F1F6F9] disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
