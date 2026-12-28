import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import dayjs from 'dayjs';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  FileSpreadsheet,
  MoreHorizontal,
  Printer,
  ReceiptIndianRupee,
  Trash2,
} from 'lucide-react';
import { formatDate } from '../../../utils/formatters';
import { popoverMotion } from '../../../utils/motion';
import LaboratoryFilters from './LaboratoryFilters';

function statusDisplay(lab) {
  if (lab.resultStatus === 'Critical') {
    return { label: 'Critical Finding', dot: 'bg-[#DC2626]', cls: 'text-[#DC2626] font-medium' };
  }
  if (lab.workflowStatus === 'Recollection Required') {
    return { label: 'Recollection Required', dot: 'bg-[#DC2626]', cls: 'text-[#DC2626] font-medium' };
  }
  if (lab.workflowStatus === 'Sample Pending') {
    return { label: 'Sample Pending', dot: 'bg-[#E5A329]', cls: 'text-[#B45309] font-medium' };
  }
  if (lab.workflowStatus === 'Collected') {
    return { label: 'Collected', dot: 'bg-[#0EA5E9]', cls: 'text-[#0369A1] font-medium' };
  }
  if (lab.workflowStatus === 'Processing') {
    return { label: 'Processing', dot: 'bg-[#4285C5]', cls: 'text-[#1D4ED8] font-medium' };
  }
  if (lab.workflowStatus === 'Awaiting Verification') {
    return { label: 'Awaiting Verification', dot: 'bg-[#147F80]', cls: 'text-[#0F766E] font-medium' };
  }
  if (lab.resultStatus === 'Abnormal') {
    return { label: 'Verified · Abnormal', dot: 'bg-[#D97706]', cls: 'text-[#B45309] font-medium' };
  }
  return { label: 'Verified · Normal', dot: 'bg-[#16A37A]', cls: 'text-[#16A37A] font-medium' };
}

function priorityDisplay(p) {
  if (p === 'STAT') return 'text-[#DC2626] font-semibold';
  if (p === 'Urgent') return 'text-[#B45309] font-semibold';
  return 'text-[#64748B] font-normal';
}

/**
 * Refined Enterprise Laboratory Work Queue (Section 06).
 * Renders a crisp desktop table + responsive mobile cards with sorting, pagination,
 * date filters, contextual primary triggers, and a clean overflow action menu.
 */
export default function DiagnosticRequestTable({
  hydratedLabs = [],
  onUpdateLab,
  onOpenResultsModal,
  onOpenReportModal,
  onViewRequest,
  onOpenCollectionConfirm,
  onBillLab,
  onDeleteLab,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');

  const [sortKey, setSortKey] = useState('requestDate');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [openMenuId, setOpenMenuId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const todayStr = dayjs().format('YYYY-MM-DD');

    const rows = hydratedLabs.filter((r) => {
      if (statusFilter !== 'All' && r.workflowStatus !== statusFilter) return false;
      if (priorityFilter !== 'All' && r.priority !== priorityFilter) return false;
      if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;

      if (dateFilter === 'Today' && r.requestDate !== todayStr) return false;
      if (dateFilter === '7d' && r.requestDate && dayjs().diff(dayjs(r.requestDate), 'day') > 7) {
        return false;
      }
      if (dateFilter === '30d' && r.requestDate && dayjs().diff(dayjs(r.requestDate), 'day') > 30) {
        return false;
      }

      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.sampleId.toLowerCase().includes(q) ||
        r.patientName.toLowerCase().includes(q) ||
        r.patientId.toLowerCase().includes(q) ||
        r.doctorName.toLowerCase().includes(q) ||
        r.testName.toLowerCase().includes(q)
      );
    });

    return [...rows].sort((a, b) => {
      const va = String(a[sortKey] || '');
      const vb = String(b[sortKey] || '');
      const cmp = va.localeCompare(vb, undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    hydratedLabs,
    search,
    statusFilter,
    priorityFilter,
    categoryFilter,
    dateFilter,
    sortKey,
    sortDir,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage]);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const resetAll = () => {
    setSearch('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setCategoryFilter('All');
    setDateFilter('All');
    setPage(1);
  };

  const renderPrimaryButton = (lab) => {
    if (lab.sampleStatusDisplay !== 'Collected') {
      return (
        <button
          type="button"
          onClick={() => onOpenCollectionConfirm(lab)}
          className="h-7 px-2.5 rounded-md border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[12px] font-medium text-[#147F80] transition-colors"
        >
          Collect
        </button>
      );
    }
    if (lab.workflowStatus === 'Collected') {
      return (
        <button
          type="button"
          onClick={() =>
            onUpdateLab(lab.id, {
              testStatus: 'Processing',
              processingStage: 'Analyzer Run',
              analyzerStatus: 'Running',
              qcStatus: 'QC Passed',
            })
          }
          className="h-7 px-2.5 rounded-md border border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[12px] font-medium text-[#1D4ED8] transition-colors"
        >
          Process
        </button>
      );
    }
    if (lab.verificationStatus !== 'Verified') {
      return (
        <button
          type="button"
          onClick={() => onOpenResultsModal(lab)}
          className="h-7 px-2.5 rounded-md bg-[#147F80] hover:bg-[#0F6566] text-[12px] font-medium text-white transition-colors"
        >
          {lab.verificationStatus === 'Awaiting Verification' ? 'Verify' : 'Results'}
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={() => onOpenReportModal(lab)}
        className="h-7 px-2.5 rounded-md border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[12px] font-medium text-[#172B3A] transition-colors"
      >
        Report
      </button>
    );
  };

  return (
    <div className="space-y-4 pt-1">
      <LaboratoryFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        statusFilter={statusFilter}
        onStatusChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        priorityFilter={priorityFilter}
        onPriorityChange={(val) => {
          setPriorityFilter(val);
          setPage(1);
        }}
        categoryFilter={categoryFilter}
        onCategoryChange={(val) => {
          setCategoryFilter(val);
          setPage(1);
        }}
        dateFilter={dateFilter}
        onDateChange={(val) => {
          setDateFilter(val);
          setPage(1);
        }}
        matchingCount={filtered.length}
        totalCount={hydratedLabs.length}
        onReset={resetAll}
      />

      {/* Desktop Enterprise Table */}
      <div className="hidden md:block bg-white border border-[#E5EDF1] rounded-lg overflow-visible">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11.5px] font-medium text-[#64748B]">
                <th
                  onClick={() => toggleSort('id')}
                  className="py-3 px-4 cursor-pointer hover:text-[#172B3A] whitespace-nowrap"
                >
                  Request ID
                </th>
                <th
                  onClick={() => toggleSort('patientName')}
                  className="py-3 px-4 cursor-pointer hover:text-[#172B3A]"
                >
                  Patient
                </th>
                <th
                  onClick={() => toggleSort('testName')}
                  className="py-3 px-4 cursor-pointer hover:text-[#172B3A]"
                >
                  Test &amp; Sample Type
                </th>
                <th className="py-3 px-4">Referring Doctor</th>
                <th
                  onClick={() => toggleSort('requestDate')}
                  className="py-3 px-4 cursor-pointer hover:text-[#172B3A] whitespace-nowrap"
                >
                  Date &amp; Priority
                </th>
                <th
                  onClick={() => toggleSort('workflowStatus')}
                  className="py-3 px-4 cursor-pointer hover:text-[#172B3A] whitespace-nowrap"
                >
                  Status
                </th>
                <th className="py-3 px-4">Technician</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F5]">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center text-[13px] text-[#64748B]">
                    No diagnostic requests match the current filter selection.
                  </td>
                </tr>
              ) : (
                pageRows.map((lab) => {
                  const st = statusDisplay(lab);
                  const isMenuOpen = openMenuId === lab.id;
                  return (
                    <tr
                      key={lab.id}
                      onClick={() => onViewRequest(lab)}
                      className="hover:bg-[#FAFBFC] cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                        <span className="font-mono text-[12px] font-medium text-[#172B3A] block">
                          {lab.id}
                        </span>
                        <span className="font-mono text-[11px] text-[#94A3B8]">
                          {lab.sampleId}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 align-middle min-w-[155px]">
                        <p className="text-[14px] font-medium text-[#172B3A] leading-snug">
                          {lab.patientName}
                        </p>
                        <p className="font-mono text-[11.5px] text-[#147F80] leading-snug">
                          {lab.patientId}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-middle min-w-[190px]">
                        <p className="text-[13.5px] font-medium text-[#172B3A] leading-snug">
                          {lab.testName}
                        </p>
                        <p className="text-[12px] text-[#64748B] truncate max-w-[230px]">
                          {lab.sampleType}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-middle text-[13px] text-[#64748B] min-w-[140px]">
                        {lab.doctorName}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                        <span className="text-[12.5px] text-[#172B3A] tabular-nums block">
                          {formatDate(lab.requestDate)}
                        </span>
                        <span className={`text-[11.5px] ${priorityDisplay(lab.priority)}`}>
                          {lab.priority}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                        <span
                          className={`inline-flex items-center gap-2 text-[12.5px] ${st.cls}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${st.dot}`} />
                          {st.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 align-middle text-[12.5px] text-[#64748B] whitespace-nowrap">
                        {lab.assignedTechnician.split(' (')[0]}
                      </td>

                      <td
                        className="py-3.5 px-4 text-right whitespace-nowrap align-middle relative"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          {renderPrimaryButton(lab)}

                          <div className="relative">
                            <button
                              type="button"
                              aria-label={`More actions for ${lab.id}`}
                              onClick={() =>
                                setOpenMenuId((c) => (c === lab.id ? null : lab.id))
                              }
                              className="h-7 w-7 rounded-md text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7] inline-flex items-center justify-center transition-colors"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </button>

                            <AnimatePresence>
                              {isMenuOpen && (
                                <motion.div
                                  {...popoverMotion}
                                  onMouseLeave={() => setOpenMenuId(null)}
                                  className="absolute right-0 mt-1 w-48 bg-white rounded-xl border border-[#E5EDF1] shadow-[0_14px_32px_-10px_rgba(23,43,58,0.16)] z-30 py-1.5 text-left"
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      onViewRequest(lab);
                                    }}
                                    className="w-full px-3 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-[#64748B]" /> View Details
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      onOpenResultsModal(lab);
                                    }}
                                    className="w-full px-3 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                  >
                                    <FileSpreadsheet className="w-3.5 h-3.5 text-[#64748B]" /> Enter / Edit Results
                                  </button>

                                  {lab.verificationStatus === 'Verified' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        onOpenReportModal(lab);
                                      }}
                                      className="w-full px-3 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                    >
                                      <Printer className="w-3.5 h-3.5 text-[#64748B]" /> Official Report
                                    </button>
                                  )}

                                  {!lab.billedInvoiceId && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        onBillLab(lab);
                                      }}
                                      className="w-full px-3 py-1.5 text-[12.5px] text-[#147F80] hover:bg-[#F0FDFA] flex items-center gap-2"
                                    >
                                      <ReceiptIndianRupee className="w-3.5 h-3.5" /> Generate Bill
                                    </button>
                                  )}

                                  <div className="my-1 border-t border-[#F1F5F7]" />

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      onDeleteLab(lab);
                                    }}
                                    className="w-full px-3 py-1.5 text-[12.5px] text-[#DC5353] hover:bg-[#FEF2F2] flex items-center gap-2"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" /> Delete Order
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Clean Footer Pagination */}
        <div className="px-4 py-3 border-t border-[#EEF2F5] flex items-center justify-between text-[12px] text-[#64748B]">
          <span className="tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-7 px-2 rounded border border-[#E5EDF1] bg-white disabled:opacity-40 hover:bg-[#FAFBFC] inline-flex items-center gap-1 text-[#172B3A]"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-7 px-2 rounded border border-[#E5EDF1] bg-white disabled:opacity-40 hover:bg-[#FAFBFC] inline-flex items-center gap-1 text-[#172B3A]"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile Record List */}
      <div className="md:hidden divide-y divide-[#E5EDF1] bg-white border border-[#E5EDF1] rounded-lg">
        {pageRows.length === 0 ? (
          <p className="py-10 text-center text-[13px] text-[#64748B]">
            No diagnostic requests match filters.
          </p>
        ) : (
          pageRows.map((lab) => {
            const st = statusDisplay(lab);
            return (
              <div key={lab.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11.5px] text-[#64748B]">{lab.id}</span>
                    <p className="text-[14.5px] font-semibold text-[#172B3A]">{lab.patientName}</p>
                    <p className="text-[12px] text-[#64748B]">{lab.testName}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 text-[12px] ${st.cls}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                    {st.label}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[12px] text-[#64748B]">
                    {lab.doctorName} &middot; {formatDate(lab.requestDate)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewRequest(lab)}
                      className="h-8 px-2.5 text-[12px] font-medium text-[#64748B]"
                    >
                      Details
                    </button>
                    {renderPrimaryButton(lab)}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
