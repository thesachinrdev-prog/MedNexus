import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  History,
  BarChart3,
  Download,
  Printer,
  Search,
  Sparkles,
  Wrench,
  TrendingUp,
  IndianRupee,
  ClipboardList,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import {
  BedSurface,
  BedKpiCard,
  BedChartTooltip,
} from '../components/BedWardUI';
import {
  buildAdmissionDischargeSeries,
  computeBedKpis,
  computeWardMetrics,
  computeLengthOfStayDays,
  formatDate,
  formatINR,
} from '../../../utils/bedManagement';
import { exportExcelCompatibleCSV } from '../../../utils/finance';
import { downloadFinancialReportPDF } from '../../../utils/financePdf';

const AUDIT_CATEGORIES = [
  'All',
  'Admission',
  'Allocation',
  'Transfer',
  'Ward Change',
  'Discharge',
  'Cleaning',
  'Maintenance',
  'Bed Status',
  'Bed Inventory',
];

/**
 * LEVEL 3 — CENTRALIZED OPERATIONAL HISTORY & AUDIT TRAIL
 */
export function AllocationHistoryView() {
  const { allocationHistory, bedAuditLogs = [], wards, getPatientById } = useHospital();

  const [historyMode, setHistoryMode] = useState('audit'); // audit | allocations
  const [search, setSearch] = useState('');
  const [wardFilter, setWardFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const filteredAudit = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bedAuditLogs.filter((row) => {
      if (categoryFilter !== 'All' && row.category !== categoryFilter) return false;
      if (wardFilter !== 'All' && row.ward && row.ward !== wardFilter) return false;
      const datePart = String(row.timestamp || '').slice(0, 10);
      if (fromDate && datePart < fromDate) return false;
      if (toDate && datePart > toDate) return false;
      if (!q) return true;
      return (
        String(row.activity || '').toLowerCase().includes(q) ||
        String(row.relatedEntity || '').toLowerCase().includes(q) ||
        String(row.actor || '').toLowerCase().includes(q) ||
        String(row.category || '').toLowerCase().includes(q)
      );
    });
  }, [bedAuditLogs, categoryFilter, wardFilter, fromDate, toDate, search]);

  const filteredStays = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allocationHistory.filter((row) => {
      if (wardFilter !== 'All' && row.ward !== wardFilter) return false;
      if (fromDate && row.admissionDate < fromDate) return false;
      if (toDate && row.admissionDate > toDate) return false;
      if (!q) return true;
      const pat = getPatientById(row.patientId);
      return (
        row.bedNumber.toLowerCase().includes(q) ||
        row.patientId.toLowerCase().includes(q) ||
        String(pat?.fullName || '').toLowerCase().includes(q) ||
        row.admissionId.toLowerCase().includes(q)
      );
    });
  }, [allocationHistory, wardFilter, fromDate, toDate, search, getPatientById]);

  const auditColumns = useMemo(
    () => [
      {
        key: 'category',
        label: 'Category',
        sortable: true,
        render: (r) => (
          <span className="px-2 py-0.5 rounded bg-[#FAFBFC] border border-[#E5EDF1] text-[10.5px] font-semibold uppercase text-[#172B3A]">
            {r.category}
          </span>
        ),
      },
      {
        key: 'activity',
        label: 'Activity & Entity',
        render: (r) => (
          <div>
            <p className="text-xs font-semibold text-[#172B3A]">{r.activity}</p>
            <p className="text-[11px] text-[#64748B]">{r.relatedEntity}</p>
          </div>
        ),
      },
      {
        key: 'actor',
        label: 'Responsible User',
        render: (r) => <span className="text-xs font-medium text-[#172B3A]">{r.actor}</span>,
      },
      {
        key: 'previousStatus',
        label: 'Previous State',
        render: (r) => <span className="text-xs text-[#64748B]">{r.previousStatus}</span>,
      },
      {
        key: 'updatedStatus',
        label: 'Updated State',
        render: (r) => (
          <span className="text-xs font-semibold text-[#147F80]">{r.updatedStatus}</span>
        ),
      },
      {
        key: 'timestamp',
        label: 'Timestamp',
        sortable: true,
        render: (r) => (
          <span className="font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
            {r.timestamp}
          </span>
        ),
      },
    ],
    []
  );

  const stayColumns = useMemo(
    () => [
      {
        key: 'admissionId',
        label: 'Admission & Bed',
        sortable: true,
        render: (r) => (
          <div>
            <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.admissionId}</span>
            <p className="text-[11px] font-mono text-[#147F80]">{r.bedNumber}</p>
          </div>
        ),
      },
      {
        key: 'patientId',
        label: 'Patient',
        render: (r) => {
          const pat = getPatientById(r.patientId);
          return (
            <div>
              <p className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</p>
              <p className="text-[11px] text-[#64748B]">{r.patientId}</p>
            </div>
          );
        },
      },
      { key: 'ward', label: 'Ward', sortable: true },
      {
        key: 'admissionDate',
        label: 'Admitted',
        sortable: true,
        render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.admissionDate)}</span>,
      },
      {
        key: 'dischargeDate',
        label: 'Vacated / Discharged',
        render: (r) => (
          <span className="text-xs text-[#64748B]">
            {r.dischargeDate ? formatDate(r.dischargeDate) : 'Currently Occupied'}
          </span>
        ),
      },
      {
        key: 'los',
        label: 'LOS',
        align: 'right',
        render: (r) => {
          const days = computeLengthOfStayDays(r.admissionDate, r.dischargeDate);
          return <span className="text-xs font-semibold tabular-nums text-[#172B3A]">{days}d</span>;
        },
      },
      {
        key: 'charge',
        label: 'Bed Charge Est.',
        align: 'right',
        render: (r) => {
          const days = computeLengthOfStayDays(r.admissionDate, r.dischargeDate);
          return (
            <span className="text-xs font-semibold tabular-nums text-[#172B3A]">
              {formatINR(days * (Number(r.dailyRate) || 2500))}
            </span>
          );
        },
      },
      {
        key: 'status',
        label: 'Allocation Status',
        render: (r) => <Badge status={r.status} />,
      },
    ],
    [getPatientById]
  );

  const handleExport = () => {
    if (historyMode === 'audit') {
      exportExcelCompatibleCSV(
        `mednexus_bed_audit_trail_${dayjs().format('YYYY-MM-DD')}`,
        [
          { label: 'Audit ID', accessor: 'id' },
          { label: 'Category', accessor: 'category' },
          { label: 'Activity', accessor: 'activity' },
          { label: 'Patient / Bed', accessor: 'relatedEntity' },
          { label: 'Responsible User', accessor: 'actor' },
          { label: 'Previous Status', accessor: 'previousStatus' },
          { label: 'Updated Status', accessor: 'updatedStatus' },
          { label: 'Timestamp', accessor: 'timestamp' },
        ],
        filteredAudit
      );
      return;
    }

    exportExcelCompatibleCSV(
      `mednexus_allocation_history_${dayjs().format('YYYY-MM-DD')}`,
      [
        { label: 'Allocation ID', accessor: 'id' },
        { label: 'Admission ID', accessor: 'admissionId' },
        { label: 'Patient ID', accessor: 'patientId' },
        { label: 'Patient Name', accessor: (r) => getPatientById(r.patientId)?.fullName || r.patientId },
        { label: 'Bed Number', accessor: 'bedNumber' },
        { label: 'Ward', accessor: 'ward' },
        { label: 'Admission Date', accessor: 'admissionDate' },
        { label: 'Discharge Date', accessor: (r) => r.dischargeDate || 'Active' },
        { label: 'LOS Days', accessor: (r) => computeLengthOfStayDays(r.admissionDate, r.dischargeDate) },
        { label: 'Status', accessor: 'status' },
      ],
      filteredStays
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#172B3A]">
            Operational History &amp; Audit Trail
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Track bed allocations, releases, patient transfers, ward changes, discharges, housekeeping, and maintenance events.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-lg bg-white border border-[#E5EDF1]">
            <button
              type="button"
              onClick={() => setHistoryMode('audit')}
              className={`px-3 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 ${
                historyMode === 'audit' ? 'bg-[#172B3A] text-white font-semibold' : 'text-[#64748B]'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              System Audit Log ({filteredAudit.length})
            </button>
            <button
              type="button"
              onClick={() => setHistoryMode('allocations')}
              className={`px-3 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 ${
                historyMode === 'allocations' ? 'bg-[#172B3A] text-white font-semibold' : 'text-[#64748B]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Bed Stay Ledger ({filteredStays.length})
            </button>
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-xs font-semibold text-[#172B3A]"
          >
            <Download className="w-3.5 h-3.5 text-[#147F80]" />
            Export CSV
          </button>
        </div>
      </div>

      <BedSurface noPadding>
        <div className="p-4 border-b border-[#E5EDF1] flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search activity, patient name, admission ID, bed, or responsible staff..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {historyMode === 'audit' && (
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by audit activity category"
                className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white"
              >
                {AUDIT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Activities' : cat}
                  </option>
                ))}
              </select>
            )}
            <select
              value={wardFilter}
              onChange={(e) => setWardFilter(e.target.value)}
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white"
            >
              <option value="All">All Wards</option>
              {wards.map((w) => (
                <option key={w.id} value={w.name}>
                  {w.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              aria-label="Filter from date"
              className="h-9 px-2.5 text-xs border border-[#E5EDF1] rounded-lg bg-white"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              aria-label="Filter to date"
              className="h-9 px-2.5 text-xs border border-[#E5EDF1] rounded-lg bg-white"
            />
          </div>
        </div>
        <div className="p-4">
          {historyMode === 'audit' ? (
            <DataTable columns={auditColumns} data={filteredAudit} pageSize={10} />
          ) : (
            <DataTable columns={stayColumns} data={filteredStays} pageSize={10} />
          )}
        </div>
      </BedSurface>
    </div>
  );
}

export function OccupancyReportsView() {
  const {
    wards,
    beds,
    admissions,
    allocationHistory,
    cleaningTasks,
    maintenanceRequests,
    settings,
  } = useHospital();

  const kpis = useMemo(() => computeBedKpis(beds), [beds]);
  const wardMetrics = useMemo(() => computeWardMetrics(wards, beds), [wards, beds]);
  const trendSeries = useMemo(() => buildAdmissionDischargeSeries(admissions, 10), [admissions]);

  const totalDailyYield = wardMetrics.reduce((s, w) => s + w.potentialDailyRev, 0);
  const openMaint = maintenanceRequests.filter((m) => m.status !== 'Completed');
  const resolvedMaint = maintenanceRequests.filter((m) => m.status === 'Completed');
  const activeClean = cleaningTasks.filter((c) => c.status !== 'Completed');
  const completedClean = cleaningTasks.filter((c) => c.status === 'Completed');

  const handleExportPdf = () => {
    downloadFinancialReportPDF({
      title: 'Ward Occupancy & Capacity Report',
      periodLabel: `As of ${dayjs().format('DD MMM YYYY')}`,
      summaryRows: [
        ['Total Configured Beds', String(kpis.total)],
        ['Operational Beds (Excl. Maint/Inactive)', String(kpis.operational)],
        ['Occupied Beds', String(kpis.occupied)],
        ['Available Ready Beds', String(kpis.available)],
        ['Cleaning / Turnover', String(kpis.cleaning)],
        ['Maintenance Hold', String(kpis.maintenance)],
        ['Operational Occupancy Rate', `${kpis.occupancyRate}%`],
        ['Estimated Daily Bed Yield', formatINR(totalDailyYield)],
      ],
      tableHead: ['Ward', 'Total', 'Occupied', 'Available', 'Reserved', 'Cleaning', 'Maint', 'Occupancy %'],
      tableRows: wardMetrics.map((w) => [
        `${w.wardNumber} (${w.name})`,
        String(w.total),
        String(w.occupied),
        String(w.available),
        String(w.reserved),
        String(w.cleaning),
        String(w.maintenance),
        `${w.occupancyPct}%`,
      ]),
      settings,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#172B3A]">
            Occupancy &amp; Utilization Reports
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Hospital capacity efficiency, reconciled ward occupancy ratios, and daily accommodation revenue yield.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E5EDF1] bg-white text-xs font-medium text-[#172B3A]"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            Export Report PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <BedKpiCard label="Occupancy Rate" value={kpis.occupancyRate} suffix="%" icon={BarChart3} tone="teal" sublabel={`${kpis.occupied}/${kpis.operational} operational`} />
        <BedKpiCard label="Available Capacity" value={kpis.available} icon={History} tone="emerald" sublabel={`${kpis.reserved} reserved`} />
        <BedKpiCard label="Daily Bed Revenue" value={Math.round(totalDailyYield)} icon={IndianRupee} tone="navy" sublabel="Occupied yield INR/day" />
        <BedKpiCard label="Housekeeping Queue" value={activeClean.length} icon={Sparkles} tone="blue" sublabel={`${completedClean.length} completed · ${kpis.cleaning} beds`} />
        <BedKpiCard label="Maintenance Stats" value={openMaint.length} icon={Wrench} tone="danger" sublabel={`${resolvedMaint.length} resolved · ${kpis.maintenance} beds`} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <BedSurface
          className="xl:col-span-6"
          icon={BarChart3}
          title="Ward-Wise Occupancy & Available Capacity"
          subtitle="Current inpatient load and available slots across wards"
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardMetrics} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<BedChartTooltip suffix=" beds" />} />
                <Legend wrapperStyle={{ fontSize: 11.5 }} />
                <Bar dataKey="occupied" name="Occupied" stackId="cap" fill="#147F80" barSize={24} />
                <Bar dataKey="available" name="Available" stackId="cap" fill="#16A37A" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BedSurface>

        <BedSurface
          className="xl:col-span-6"
          icon={TrendingUp}
          title="10-Day Occupancy & Turnover Trend"
          subtitle="Admissions vs discharges driving net ward occupancy"
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendSeries} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="repAdmGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#147F80" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#147F80" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<BedChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11.5 }} />
                <Area type="monotone" dataKey="admissions" name="Admissions" stroke="#147F80" strokeWidth={2} fill="url(#repAdmGrad)" />
                <Area type="monotone" dataKey="discharges" name="Discharges" stroke="#3B82F6" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </BedSurface>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <BedSurface
          className="xl:col-span-7"
          icon={IndianRupee}
          title="Daily Bed Revenue by Ward"
          subtitle={`Current occupied daily billing yield (${formatINR(totalDailyYield)}/day across ${allocationHistory.length} logged allocations)`}
        >
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardMetrics} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip content={<BedChartTooltip suffix=" INR" />} />
                <Bar dataKey="potentialDailyRev" name="Daily Bed Yield" fill="#172B3A" radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BedSurface>

        <BedSurface
          className="xl:col-span-5"
          icon={Wrench}
          title="Maintenance & Housekeeping Statistics"
          subtitle="Operational readiness across ward sanitization and engineering holds"
        >
          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between">
              <span className="font-medium text-[#172B3A] inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#3B82F6]" />
                Cleaning In Progress / Pending
              </span>
              <span className="font-semibold text-[#3B82F6] tabular-nums">
                {activeClean.length} tasks ({kpis.cleaning} beds)
              </span>
            </div>
            <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between">
              <span className="font-medium text-[#172B3A] inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#16A37A]" />
                Sanitization Completed
              </span>
              <span className="font-semibold text-[#16A37A] tabular-nums">
                {completedClean.length} cleared
              </span>
            </div>
            <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between">
              <span className="font-medium text-[#172B3A] inline-flex items-center gap-2">
                <Wrench className="w-4 h-4 text-[#DC5555]" />
                Active Maintenance Tickets
              </span>
              <span className="font-semibold text-[#DC5555] tabular-nums">
                {openMaint.length} open ({kpis.maintenance} beds held)
              </span>
            </div>
            <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between">
              <span className="font-medium text-[#172B3A] inline-flex items-center gap-2">
                <Wrench className="w-4 h-4 text-[#64748B]" />
                Resolved Engineering Work Orders
              </span>
              <span className="font-semibold text-[#172B3A] tabular-nums">
                {resolvedMaint.length} closed
              </span>
            </div>
          </div>
        </BedSurface>
      </div>

      <BedSurface icon={BarChart3} title="Ward Utilization Summary Matrix">
        <DataTable
          columns={[
            { key: 'name', label: 'Ward' },
            { key: 'total', label: 'Total Beds', align: 'right' },
            { key: 'occupied', label: 'Occupied', align: 'right' },
            { key: 'available', label: 'Available', align: 'right' },
            { key: 'cleaning', label: 'Cleaning', align: 'right' },
            { key: 'maintenance', label: 'Maint.', align: 'right' },
            {
              key: 'occupancyPct',
              label: 'Occupancy %',
              align: 'right',
              render: (r) => <span className="font-semibold text-[#147F80] tabular-nums">{r.occupancyPct}%</span>,
            },
            {
              key: 'potentialDailyRev',
              label: 'Daily Yield',
              align: 'right',
              render: (r) => <span className="font-semibold tabular-nums">{formatINR(r.potentialDailyRev)}</span>,
            },
          ]}
          data={wardMetrics}
          pageSize={10}
        />
      </BedSurface>
    </div>
  );
}
