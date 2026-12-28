import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { Download, Lock, Search } from 'lucide-react';
import { AdminDrawer } from '../AdminUI';
import { exportExcelCompatibleCSV } from '../../../../utils/finance';

/**
 * Clean Immutable Security Activity Audit Trail (Section 11).
 * Columns: Timestamp | User | Event | Affected Account | Activity Result
 */
export default function IamAuditTab({ iamAuditLogs = [] }) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(iamAuditLogs.map((l) => l.category).filter(Boolean)))],
    [iamAuditLogs]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const todayStr = dayjs().format('YYYY-MM-DD');
    return iamAuditLogs.filter((evt) => {
      if (categoryFilter !== 'All' && evt.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && evt.status !== statusFilter) return false;
      if (dateFilter === 'Today' && evt.date !== todayStr) return false;
      if (dateFilter === '7d' && evt.date && dayjs().diff(dayjs(evt.date), 'day') > 7) {
        return false;
      }
      if (!q) return true;
      return (
        String(evt.id).toLowerCase().includes(q) ||
        String(evt.user).toLowerCase().includes(q) ||
        String(evt.activity).toLowerCase().includes(q) ||
        String(evt.affectedAccount).toLowerCase().includes(q) ||
        String(evt.details).toLowerCase().includes(q)
      );
    });
  }, [iamAuditLogs, search, dateFilter, categoryFilter, statusFilter]);

  const handleExport = () => {
    exportExcelCompatibleCSV(
      'MedNexus_IAM_Audit_Log',
      [
        { label: 'Event ID', accessor: 'id' },
        { label: 'Timestamp', accessor: 'timestamp' },
        { label: 'User', accessor: 'user' },
        { label: 'Event', accessor: 'activity' },
        { label: 'Affected Account', accessor: 'affectedAccount' },
        { label: 'Result', accessor: 'status' },
        { label: 'Details', accessor: 'details' },
      ],
      filtered
    );
  };

  return (
    <div className="space-y-4 pt-1">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] xl:max-w-md">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search audit event, user, or affected account..."
            className="w-full h-9 pl-9 pr-3 text-[13px] bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#147F80]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter date"
            className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Time</option>
            <option value="Today">Today</option>
            <option value="7d">Last 7 Days</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter category"
            className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Activities' : c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status"
            className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            {['All', 'Success', 'Warning', 'Blocked'].map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Results' : s}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExport}
            className="h-9 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#CBD5E1] disabled:opacity-40 text-[12px] font-medium text-[#172B3A] inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Activity Table (Desktop & Tablet) */}
      <div className="hidden md:block bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                <th className="py-3 px-4 whitespace-nowrap">Date &amp; Time</th>
                <th className="py-3 px-4">Performed By</th>
                <th className="py-3 px-4">Event</th>
                <th className="py-3 px-4">Affected Account</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F5]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[13px] text-[#64748B]">
                    No audit records match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((evt) => {
                  const dotCls =
                    evt.status === 'Blocked'
                      ? 'bg-[#DC5353]'
                      : evt.status === 'Warning'
                      ? 'bg-[#D97706]'
                      : 'bg-[#16A37A]';
                  const resCls =
                    evt.status === 'Blocked'
                      ? 'text-[#DC5353]'
                      : evt.status === 'Warning'
                      ? 'text-[#B45309]'
                      : 'text-[#172B3A]';
                  return (
                    <tr
                      key={evt.id}
                      onClick={() => setSelectedEvent(evt)}
                      className="hover:bg-[#FAFBFC] cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap align-top">
                        <span className="font-mono text-[12px] text-[#172B3A] tabular-nums block">
                          {evt.timestamp}
                        </span>
                        <span className="font-mono text-[11px] text-[#94A3B8]">{evt.id}</span>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <p className="text-[13.5px] font-medium text-[#172B3A]">{evt.user}</p>
                        <p className="text-[12px] text-[#64748B]">{evt.userRole}</p>
                      </td>

                      <td className="py-3.5 px-4 align-top max-w-md">
                        <p className="text-[13.5px] font-medium text-[#172B3A]">{evt.activity}</p>
                        <p className="text-[12px] text-[#64748B] truncate mt-0.5">{evt.details}</p>
                      </td>

                      <td className="py-3.5 px-4 align-top text-[13px] font-medium text-[#172B3A]">
                        {evt.affectedAccount}
                      </td>

                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-2 text-[12.5px] font-medium ${resCls}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />
                          {evt.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Responsive Mobile Audit Log Cards */}
      <div className="md:hidden space-y-2.5">
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E5EDF1] rounded-lg p-8 text-center text-[13px] text-[#64748B]">
            No audit records match your filters.
          </div>
        ) : (
          filtered.map((evt) => {
            const dotCls =
              evt.status === 'Blocked'
                ? 'bg-[#DC5353]'
                : evt.status === 'Warning'
                ? 'bg-[#D97706]'
                : 'bg-[#16A37A]';
            return (
              <button
                key={`mob-evt-${evt.id}`}
                type="button"
                onClick={() => setSelectedEvent(evt)}
                className="w-full bg-white border border-[#E5EDF1] rounded-xl p-4 text-left space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-[#172B3A]">
                    {evt.activity}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#172B3A] shrink-0">
                    <span className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />
                    {evt.status}
                  </span>
                </div>
                <p className="text-[13px] font-medium text-[#147F80]">
                  {evt.affectedAccount}
                </p>
                <p className="text-[12.5px] text-[#64748B] leading-snug">{evt.details}</p>
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#F1F5F7] text-[11.5px] text-[#64748B]">
                  <span>By {evt.user}</span>
                  <span className="font-mono tabular-nums">{evt.timestamp}</span>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Event Inspector Drawer */}
      <AdminDrawer
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent ? `Audit Record · ${selectedEvent.id}` : 'Audit Record'}
        subtitle={selectedEvent ? `${selectedEvent.activity} · ${selectedEvent.category}` : ''}
      >
        {selectedEvent && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2 text-[#64748B] pb-3 border-b border-[#E5EDF1]">
              <Lock className="w-3.5 h-3.5 text-[#147F80] shrink-0" />
              <span>Immutable administrative audit record.</span>
            </div>

            <div className="space-y-2.5 text-[13px]">
              <div className="flex justify-between py-1.5 border-b border-[#F1F5F7]">
                <span className="text-[#64748B]">Timestamp</span>
                <span className="font-mono text-[#172B3A] tabular-nums">{selectedEvent.timestamp}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F1F5F7]">
                <span className="text-[#64748B]">Executing User</span>
                <span className="font-medium text-[#172B3A]">
                  {selectedEvent.user} ({selectedEvent.userRole})
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F1F5F7]">
                <span className="text-[#64748B]">Affected Account</span>
                <span className="font-medium text-[#147F80]">{selectedEvent.affectedAccount}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F1F5F7]">
                <span className="text-[#64748B]">Result</span>
                <span className="font-medium text-[#172B3A]">{selectedEvent.status}</span>
              </div>
            </div>

            <div className="pt-2">
              <p className="font-semibold text-[#172B3A] mb-1">Details</p>
              <p className="text-[#64748B] leading-relaxed">{selectedEvent.details}</p>
            </div>
          </div>
        )}
      </AdminDrawer>
    </div>
  );
}
