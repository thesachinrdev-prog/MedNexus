import React, { useState, useMemo, useEffect } from 'react';
import {
  FileText,
  FileSpreadsheet,
  Printer,
  Filter,
  RotateCcw,
  ChevronRight,
  Search,
  Calendar,
} from 'lucide-react';
import {
  REPORT_CATALOG,
  buildParameterizedReport,
} from '../../../services/analytics/analyticsEngine';
import {
  AnalyticsSurface,
  AnalyticsEmptyState,
} from '../components/AnalyticsUI';
import {
  formatINR,
  exportExcelCompatibleCSV,
} from '../../../utils/finance';
import { downloadFinancialReportPDF } from '../../../utils/financePdf';

const BILLING_TYPES = ['All', 'OP', 'IP', 'Pharmacy', 'Lab'];
const PAYMENT_METHODS = ['All', 'UPI', 'Card', 'Cash', 'Net Banking', 'Insurance'];
const INVOICE_STATUSES = ['All', 'Paid', 'Partially Paid', 'Pending', 'Overdue', 'Cancelled'];
const TXN_STATUSES = ['All', 'Completed', 'Reversed'];

export default function ReportGeneratorWorkspace({
  hospital,
  dateWindow,
}) {
  const [selectedReportId, setSelectedReportId] = useState(REPORT_CATALOG[0].id);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [filters, setFilters] = useState({
    startDate: dateWindow.startDate || '',
    endDate: dateWindow.endDate || '',
    department: 'All',
    doctorId: 'All',
    patientId: 'All',
    billingType: 'All',
    paymentMethod: 'All',
    invoiceStatus: 'All',
    transactionStatus: 'All',
  });

  // Sync top-level date window unless user manually overrides filter dates
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      startDate: dateWindow.startDate || '',
      endDate: dateWindow.endDate || '',
    }));
  }, [dateWindow.startDate, dateWindow.endDate]);

  const activeReportMeta =
    REPORT_CATALOG.find((r) => r.id === selectedReportId) || REPORT_CATALOG[0];

  const departments = useMemo(() => {
    const set = new Set([
      ...(hospital.doctors || []).map((d) => d.department),
      ...(hospital.invoices || []).map((i) => i.department),
    ]);
    return ['All', ...Array.from(set).filter(Boolean).sort()];
  }, [hospital.doctors, hospital.invoices]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return REPORT_CATALOG;
    return REPORT_CATALOG.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
    );
  }, [catalogSearch]);

  const reportOutput = useMemo(
    () =>
      buildParameterizedReport({
        reportId: selectedReportId,
        filters,
        hospitalData: hospital,
      }),
    [selectedReportId, filters, hospital]
  );

  const periodLabel =
    filters.startDate || filters.endDate
      ? `${filters.startDate || 'Start'} to ${filters.endDate || 'Present'}`
      : 'All Recorded Dates';

  const activeFilterChips = [
    filters.department !== 'All' && `Dept: ${filters.department}`,
    filters.doctorId !== 'All' &&
      `Doctor: ${hospital.getDoctorById?.(filters.doctorId)?.name || filters.doctorId}`,
    filters.patientId !== 'All' &&
      `Patient: ${hospital.getPatientById?.(filters.patientId)?.fullName || filters.patientId}`,
    filters.billingType !== 'All' && `Type: ${filters.billingType}`,
    filters.paymentMethod !== 'All' && `Method: ${filters.paymentMethod}`,
    filters.invoiceStatus !== 'All' && `Inv Status: ${filters.invoiceStatus}`,
    filters.transactionStatus !== 'All' && `Txn Status: ${filters.transactionStatus}`,
  ].filter(Boolean);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({
      startDate: dateWindow.startDate || '',
      endDate: dateWindow.endDate || '',
      department: 'All',
      doctorId: 'All',
      patientId: 'All',
      billingType: 'All',
      paymentMethod: 'All',
      invoiceStatus: 'All',
      transactionStatus: 'All',
    });
  };

  const formatCell = (col, row) => {
    const val = row[col.key];
    if (col.format === 'inr') return formatINR(val || 0);
    return val ?? '—';
  };

  const handleExportPDF = () => {
    downloadFinancialReportPDF({
      title: activeReportMeta.label,
      periodLabel: `${periodLabel}${
        activeFilterChips.length ? ` • ${activeFilterChips.join(' | ')}` : ''
      }`,
      summaryRows: reportOutput.summary.map((s) => [s.label, String(s.value)]),
      tableHead: reportOutput.columns.map((c) => c.label),
      tableRows: reportOutput.rows.map((row) =>
        reportOutput.columns.map((col) => formatCell(col, row))
      ),
      settings: hospital.settings,
    });
  };

  const handleExportCSV = () => {
    const csvCols = reportOutput.columns.map((col) => ({
      label: col.label,
      accessor: (row) =>
        col.format === 'inr'
          ? Number(row[col.key] || 0).toFixed(2)
          : row[col.key] ?? '',
    }));
    exportExcelCompatibleCSV(
      `MedNexus_${activeReportMeta.label.replace(/\s+/g, '_')}`,
      csvCols,
      reportOutput.rows
    );
  };

  // Compute totals row for numeric INR columns
  const hasInrCols = reportOutput.columns.some((c) => c.format === 'inr');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Report Catalog Selector */}
      <AnalyticsSurface
        className="lg:col-span-4 xl:col-span-3"
        title="Report Catalog"
        subtitle={`${REPORT_CATALOG.length} integrated financial & operational reports`}
        icon={FileText}
      >
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.target.value)}
              placeholder="Find a report..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F7F9FA] border border-[#E5EDF1] rounded-[9px] text-[#172B3A] placeholder-[#64748B] focus:outline-none focus:border-[#147F80]"
            />
          </div>

          {['Financial', 'Operational'].map((category) => {
            const items = filteredCatalog.filter((r) => r.category === category);
            if (items.length === 0) return null;
            return (
              <div key={category} className="space-y-1">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B] px-1 pt-1">
                  {category} Reports ({items.length})
                </p>
                <div className="space-y-1">
                  {items.map((rep) => {
                    const active = rep.id === selectedReportId;
                    return (
                      <button
                        key={rep.id}
                        type="button"
                        onClick={() => setSelectedReportId(rep.id)}
                        className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-[9px] text-xs font-medium transition-colors border ${
                          active
                            ? 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]'
                            : 'bg-white text-[#172B3A] border-transparent hover:bg-[#F7F9FA] hover:border-[#E5EDF1]'
                        }`}
                      >
                        <span className="truncate pr-2">{rep.label}</span>
                        <ChevronRight
                          className={`w-3.5 h-3.5 shrink-0 ${
                            active ? 'text-[#147F80]' : 'text-[#94A3B8]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </AnalyticsSurface>

      {/* Parameter Filters + Live Report Preview */}
      <div className="lg:col-span-8 xl:col-span-9 space-y-5">
        {/* Parameter Matrix */}
        <AnalyticsSurface
          title="Report Parameters & Filters"
          subtitle="Adjust criteria below — preview metrics, rows and exports recalculate immediately"
          icon={Filter}
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#172B3A] bg-[#F7F9FA] border border-[#E5EDF1] rounded-[9px] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => updateFilter('startDate', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-[9px] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                End Date
              </label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => updateFilter('endDate', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-[9px] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Department
              </label>
              <select
                value={filters.department}
                onChange={(e) => updateFilter('department', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-[9px] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d === 'All' ? 'All Departments' : d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Doctor
              </label>
              <select
                value={filters.doctorId}
                onChange={(e) => updateFilter('doctorId', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-[9px] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                <option value="All">All Doctors</option>
                {(hospital.doctors || []).map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} ({doc.department})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Patient
              </label>
              <select
                value={filters.patientId}
                onChange={(e) => updateFilter('patientId', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-[9px] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                <option value="All">All Patients</option>
                {(hospital.patients || []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Billing Type
              </label>
              <select
                value={filters.billingType}
                onChange={(e) => updateFilter('billingType', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-[9px] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                {BILLING_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All Billing Types' : t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Payment Method
              </label>
              <select
                value={filters.paymentMethod}
                onChange={(e) => updateFilter('paymentMethod', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-[9px] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m === 'All' ? 'All Payment Methods' : m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Invoice Status
              </label>
              <select
                value={filters.invoiceStatus}
                onChange={(e) => updateFilter('invoiceStatus', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-[9px] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                {INVOICE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s === 'All' ? 'All Invoice Statuses' : s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Transaction Status
              </label>
              <select
                value={filters.transactionStatus}
                onChange={(e) => updateFilter('transactionStatus', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-[9px] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                {TXN_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s === 'All' ? 'All Transaction Statuses' : s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </AnalyticsSurface>

        {/* Live Report Preview & Export Bar */}
        <AnalyticsSurface
          title={activeReportMeta.label}
          subtitle={
            <span className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[#172B3A] font-medium">
                <Calendar className="w-3.5 h-3.5 text-[#147F80]" />
                {periodLabel}
              </span>
              {activeFilterChips.map((chip) => (
                <span
                  key={chip}
                  className="px-2 py-0.5 rounded-md text-[11px] bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]"
                >
                  {chip}
                </span>
              ))}
            </span>
          }
          action={
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={handleExportPDF}
                disabled={reportOutput.rows.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[9px] bg-[#147F80] text-white hover:bg-[#106667] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                Export PDF
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                disabled={reportOutput.rows.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[9px] bg-white text-[#172B3A] border border-[#E5EDF1] hover:bg-[#F7F9FA] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#16A37A]" />
                Export Excel
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-[9px] bg-white text-[#64748B] border border-[#E5EDF1] hover:text-[#172B3A] hover:bg-[#F7F9FA] transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
            </div>
          }
          noPadding
        >
          {/* Summary Strip */}
          <div className="px-5 py-3.5 bg-[#FAFBFC] border-b border-[#E5EDF1] grid grid-cols-2 sm:grid-cols-4 gap-3">
            {reportOutput.summary.map((item) => (
              <div key={item.label} className="min-w-0">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#64748B] truncate">
                  {item.label}
                </p>
                <p className="text-sm font-semibold text-[#172B3A] tabular-nums mt-0.5 truncate">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* Preview Data Table */}
          {reportOutput.rows.length === 0 ? (
            <div className="p-8">
              <AnalyticsEmptyState
                title="No records match this report filter"
                message="Try clearing department, status, or date range filters to inspect available data."
              />
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-[#F7F9FA] border-b border-[#E5EDF1] text-[11px] font-semibold uppercase tracking-[0.05em] text-[#64748B]">
                    {reportOutput.columns.map((col) => (
                      <th
                        key={col.key}
                        className={`py-2.5 px-4 whitespace-nowrap ${
                          col.align === 'right' ? 'text-right' : 'text-left'
                        }`}
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EDF1] text-[12.5px]">
                  {reportOutput.rows.map((row, idx) => (
                    <tr key={row.id || row.label || idx} className="hover:bg-[#FAFBFC]">
                      {reportOutput.columns.map((col) => (
                        <td
                          key={col.key}
                          className={`py-2.5 px-4 whitespace-nowrap ${
                            col.align === 'right'
                              ? 'text-right tabular-nums font-medium text-[#172B3A]'
                              : 'text-[#172B3A]'
                          }`}
                        >
                          {formatCell(col, row)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
                {hasInrCols && reportOutput.rows.length > 1 && (
                  <tfoot>
                    <tr className="bg-[#F7F9FA] border-t-2 border-[#CBDCE4] text-xs font-semibold text-[#172B3A]">
                      {reportOutput.columns.map((col, idx) => {
                        if (idx === 0) {
                          return (
                            <td key={col.key} className="py-2.5 px-4 uppercase tracking-wide text-[11px]">
                              Totals ({reportOutput.rows.length} rows)
                            </td>
                          );
                        }
                        if (col.format === 'inr') {
                          const colSum = reportOutput.rows.reduce(
                            (s, r) => s + (Number(r[col.key]) || 0),
                            0
                          );
                          return (
                            <td
                              key={col.key}
                              className="py-2.5 px-4 text-right tabular-nums text-[#147F80]"
                            >
                              {formatINR(colSum)}
                            </td>
                          );
                        }
                        return <td key={col.key} className="py-2.5 px-4" />;
                      })}
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}
        </AnalyticsSurface>
      </div>
    </div>
  );
}
