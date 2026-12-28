import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  FileBarChart2,
  Download,
  Printer,
  PieChart as PieIcon,
  FileSpreadsheet,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useFinance } from '../../../hooks/useFinance';
import DataTable from '../../../components/tables/DataTable';
import {
  FinanceSurface,
  FinanceKpiCard,
  FinanceChartTooltip,
} from '../components/FinanceUI';
import {
  aggregateFinancialMetrics,
  aggregateDepartmentRevenue,
  buildRevenueVsExpenseSeries,
  exportExcelCompatibleCSV,
  formatDate,
  formatINR,
} from '../../../utils/finance';
import { downloadFinancialReportPDF } from '../../../utils/financePdf';

const REPORT_DIMENSIONS = [
  { id: 'overview', label: 'Daily / Monthly Summary' },
  { id: 'department', label: 'Department Revenue' },
  { id: 'doctor', label: 'Doctor Revenue' },
  { id: 'streams', label: 'OP, IP, Lab & Pharmacy' },
  { id: 'expenses', label: 'Expenses & Margins' },
  { id: 'claims-refunds', label: 'Insurance & Refunds' },
];

export default function FinanceReportsView({ mode = 'reports' }) {
  const { doctors, appointments, settings } = useHospital();
  const {
    invoices,
    expenses,
    refunds,
    paymentTransactions,
    insuranceClaims,
    metrics: globalMetrics,
  } = useFinance();

  const [dimension, setDimension] = useState(
    mode === 'revenue-analytics' ? 'streams' : 'overview'
  );
  const [period, setPeriod] = useState('monthly');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const scopedInvoices = useMemo(
    () =>
      invoices.filter((i) => {
        if (i.paymentStatus === 'Cancelled') return false;
        if (fromDate && i.invoiceDate < fromDate) return false;
        if (toDate && i.invoiceDate > toDate) return false;
        return true;
      }),
    [invoices, fromDate, toDate]
  );

  const metrics = useMemo(() => {
    if (!fromDate && !toDate) return globalMetrics;
    const scopedTxns = paymentTransactions.filter((t) => {
      if (fromDate && t.date < fromDate) return false;
      if (toDate && t.date > toDate) return false;
      return true;
    });
    const scopedExpenses = expenses.filter((e) => {
      if (fromDate && e.date < fromDate) return false;
      if (toDate && e.date > toDate) return false;
      return true;
    });
    const scopedRefunds = refunds.filter((r) => {
      const refDate = r.processedDate || r.requestedDate || '';
      if (fromDate && refDate < fromDate) return false;
      if (toDate && refDate > toDate) return false;
      return true;
    });
    return aggregateFinancialMetrics({
      invoices: scopedInvoices,
      expenses: scopedExpenses,
      refunds: scopedRefunds,
      transactions: scopedTxns,
    });
  }, [fromDate, toDate, globalMetrics, scopedInvoices, expenses, refunds, paymentTransactions]);

  const trendSeries = useMemo(
    () =>
      buildRevenueVsExpenseSeries({
        invoices: scopedInvoices,
        expenses,
        period,
        startDate: fromDate,
        endDate: toDate,
      }),
    [scopedInvoices, expenses, period, fromDate, toDate]
  );

  const deptRows = useMemo(
    () => aggregateDepartmentRevenue(scopedInvoices),
    [scopedInvoices]
  );

  const streamRows = useMemo(() => {
    const streams = {
      'Outpatient (OP)': 0,
      'Inpatient (IP)': 0,
      'Pharmacy Sales': 0,
      'Laboratory Diagnostics': 0,
      'Procedures & Surgery': 0,
      'Room & Bed Tariffs': 0,
    };

    scopedInvoices.forEach((inv) => {
      if ((inv.billingType || 'OP') === 'IP') {
        streams['Inpatient (IP)'] += Number(inv.totalAmount) || 0;
      } else {
        streams['Outpatient (OP)'] += Number(inv.totalAmount) || 0;
      }
      (inv.items || []).forEach((item) => {
        const line = (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0);
        const cat = String(item.category || '').toLowerCase();
        if (cat.includes('pharm')) streams['Pharmacy Sales'] += line;
        else if (cat.includes('lab')) streams['Laboratory Diagnostics'] += line;
        else if (cat.includes('proc')) streams['Procedures & Surgery'] += line;
        else if (cat.includes('room')) streams['Room & Bed Tariffs'] += line;
      });
    });

    return Object.entries(streams).map(([stream, amount]) => ({
      stream,
      amount,
      share: metrics.totalRevenue
        ? `${Math.round((amount / Math.max(1, metrics.totalRevenue)) * 100)}%`
        : '0%',
    }));
  }, [scopedInvoices, metrics.totalRevenue]);

  const doctorRevenueRows = useMemo(() => {
    return doctors.map((doc) => {
      const docApts = appointments.filter(
        (a) => a.doctorId === doc.id && a.status !== 'Cancelled'
      );
      const docConsultEst = docApts.length * (Number(doc.consultationFee) || 800);
      const deptInvSum = scopedInvoices
        .filter((i) => i.department === doc.department)
        .reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
      return {
        id: doc.id,
        name: doc.name,
        department: doc.department,
        consultations: docApts.length,
        estimatedConsultRev: docConsultEst,
        departmentPool: deptInvSum,
      };
    });
  }, [doctors, appointments, scopedInvoices]);

  const activeTable = useMemo(() => {
    if (dimension === 'department') {
      return {
        title: 'Department Revenue Breakdown',
        columns: [
          { key: 'name', label: 'Department', sortable: true },
          {
            key: 'value',
            label: 'Total Revenue',
            align: 'right',
            sortable: true,
            render: (r) => <span className="font-semibold tabular-nums">{formatINR(r.value)}</span>,
          },
          {
            key: 'percentage',
            label: 'Share (%)',
            align: 'right',
            sortable: true,
            render: (r) => <span className="tabular-nums">{r.percentage}%</span>,
          },
        ],
        rows: deptRows,
      };
    }

    if (dimension === 'doctor') {
      return {
        title: 'Doctor-Wise Consultation & Department Attribution',
        columns: [
          { key: 'name', label: 'Consultant', sortable: true },
          { key: 'department', label: 'Department', sortable: true },
          { key: 'consultations', label: 'Visits', align: 'right', sortable: true },
          {
            key: 'estimatedConsultRev',
            label: 'Consultation Revenue',
            align: 'right',
            sortable: true,
            render: (r) => (
              <span className="font-semibold text-[#147F80] tabular-nums">
                {formatINR(r.estimatedConsultRev)}
              </span>
            ),
          },
          {
            key: 'departmentPool',
            label: 'Dept Pool Revenue',
            align: 'right',
            sortable: true,
            render: (r) => <span className="tabular-nums">{formatINR(r.departmentPool)}</span>,
          },
        ],
        rows: doctorRevenueRows,
      };
    }

    if (dimension === 'streams') {
      return {
        title: 'Revenue Streams (OP, IP, Lab, Pharmacy, Procedures)',
        columns: [
          { key: 'stream', label: 'Revenue Center', sortable: true },
          {
            key: 'amount',
            label: 'Gross Billing',
            align: 'right',
            sortable: true,
            render: (r) => <span className="font-semibold tabular-nums">{formatINR(r.amount)}</span>,
          },
          { key: 'share', label: 'Contribution', align: 'right' },
        ],
        rows: streamRows,
      };
    }

    if (dimension === 'claims-refunds') {
      return {
        title: 'Insurance Settlements & Refund Summary',
        columns: [
          { key: 'id', label: 'Ref ID', sortable: true },
          { key: 'type', label: 'Category', sortable: true },
          { key: 'party', label: 'Provider / Reason' },
          {
            key: 'amount',
            label: 'Amount',
            align: 'right',
            sortable: true,
            render: (r) => <span className="font-semibold tabular-nums">{formatINR(r.amount)}</span>,
          },
          { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
          { key: 'status', label: 'Status' },
        ],
        rows: [
          ...insuranceClaims.map((c) => ({
            id: c.id,
            type: 'Insurance Claim',
            party: `${c.providerName} (${c.invoiceId})`,
            amount: c.approvedAmount || c.claimedAmount,
            date: c.submittedDate,
            status: c.status,
          })),
          ...refunds.map((r) => ({
            id: r.id,
            type: 'Refund Reversal',
            party: `${r.reason} (${r.invoiceId})`,
            amount: r.amount,
            date: r.requestedDate,
            status: r.status,
          })),
        ],
      };
    }

    return {
      title: `Revenue & Expenditure Summary (${period.toUpperCase()})`,
      columns: [
        { key: 'label', label: 'Period' },
        {
          key: 'revenue',
          label: 'Billed Revenue',
          align: 'right',
          render: (r) => <span className="font-semibold tabular-nums">{formatINR(r.revenue)}</span>,
        },
        {
          key: 'collected',
          label: 'Collected Cashflow',
          align: 'right',
          render: (r) => <span className="text-[#16A37A] font-medium tabular-nums">{formatINR(r.collected)}</span>,
        },
        {
          key: 'expenses',
          label: 'Expenses',
          align: 'right',
          render: (r) => <span className="text-[#D99A35] font-medium tabular-nums">{formatINR(r.expenses)}</span>,
        },
        {
          key: 'margin',
          label: 'Net Operating Margin',
          align: 'right',
          render: (r) => (
            <span className="font-semibold text-[#172B3A] tabular-nums">
              {formatINR((Number(r.collected) || 0) - (Number(r.expenses) || 0))}
            </span>
          ),
        },
      ],
      rows: trendSeries,
    };
  }, [dimension, deptRows, doctorRevenueRows, streamRows, insuranceClaims, refunds, period, trendSeries]);

  const handleExportPDF = () => {
    downloadFinancialReportPDF({
      title: activeTable.title,
      periodLabel: `${period.toUpperCase()}${fromDate ? ` (${fromDate} - ${toDate || 'Today'})` : ''}`,
      summaryRows: [
        ['Total Revenue', formatINR(metrics.totalRevenue)],
        ['Collected Cashflow', formatINR(metrics.collectedFromInvoices)],
        ['Outstanding Dues', formatINR(metrics.outstandingDues)],
        ['Total Operating Expenses', formatINR(metrics.totalExpenses)],
        ['Net Operating Revenue', formatINR(metrics.netRevenue)],
      ],
      tableHead: activeTable.columns.map((c) => c.label),
      tableRows: activeTable.rows.map((r) =>
        activeTable.columns.map((c) => String(r[c.key] ?? ''))
      ),
      settings,
    });
  };

  const handleExportExcelCSV = () => {
    exportExcelCompatibleCSV(
      `mednexus_${dimension}_report_${dayjs().format('YYYY-MM-DD')}`,
      activeTable.columns.map((c) => ({ label: c.label, accessor: c.key })),
      activeTable.rows
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#172B3A]">
            {mode === 'revenue-analytics' ? 'Revenue & Stream Analytics' : 'Financial Reports & Exports'}
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Period comparisons across daily, weekly, monthly, annual, department, doctor, OP/IP, lab, pharmacy, and TPA reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 bg-white border border-[#E5EDF1] rounded-[10px] px-2.5 h-9 text-xs text-[#64748B]">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              aria-label="Report start date"
              className="bg-transparent text-xs text-[#172B3A]"
            />
            <span>–</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              aria-label="Report end date"
              className="bg-transparent text-xs text-[#172B3A]"
            />
          </div>
          <button
            type="button"
            onClick={handleExportExcelCSV}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[10px] border border-[#E5EDF1] bg-white hover:bg-[#F7F9FA] text-xs font-medium text-[#172B3A]"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#16A37A]" />
            Excel / CSV
          </button>
          <button
            type="button"
            onClick={handleExportPDF}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-xs font-semibold text-white"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[10px] border border-[#E5EDF1] bg-white hover:bg-[#F7F9FA] text-xs font-medium text-[#172B3A]"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      </div>

      {/* Report Selector Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-[12px] border border-[#E5EDF1]">
        <div className="flex flex-wrap gap-1.5">
          {REPORT_DIMENSIONS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDimension(d.id)}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium transition-colors ${
                dimension === d.id
                  ? 'bg-[#147F80] text-white'
                  : 'bg-[#F7F9FA] text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          aria-label="Comparison granularity"
          className="h-8 px-2.5 text-xs font-semibold border border-[#E5EDF1] rounded-[8px] bg-[#F7F9FA] text-[#172B3A]"
        >
          <option value="daily">Daily Granularity</option>
          <option value="weekly">Weekly Granularity</option>
          <option value="monthly">Monthly Granularity</option>
          <option value="yearly">Annual Comparison</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <FinanceKpiCard label="Total Revenue" value={metrics.totalRevenue} icon={FileBarChart2} tone="teal" />
        <FinanceKpiCard label="Net Collected" value={metrics.netCollected} icon={PieIcon} tone="emerald" />
        <FinanceKpiCard label="Total Expenses" value={metrics.totalExpenses} icon={FileBarChart2} tone="amber" />
        <FinanceKpiCard label="Net Operating Revenue" value={metrics.netRevenue} icon={FileBarChart2} tone="navy" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <FinanceSurface
          className="xl:col-span-7"
          icon={FileBarChart2}
          title="Revenue Comparison Trend"
          subtitle={`Billed revenue vs collected cashflow (${period})`}
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip content={<FinanceChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11.5 }} />
                <Line type="monotone" dataKey="revenue" name="Billed Revenue" stroke="#147F80" strokeWidth={2.2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="collected" name="Collected" stroke="#16A37A" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#E5A23C" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </FinanceSurface>

        <FinanceSurface
          className="xl:col-span-5"
          icon={PieIcon}
          title="Department Revenue Comparison"
          subtitle="Gross contribution per clinical division"
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptRows} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10.5, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip content={<FinanceChartTooltip />} />
                <Bar dataKey="value" name="Revenue" fill="#147F80" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </FinanceSurface>
      </div>

      <FinanceSurface icon={FileBarChart2} title={activeTable.title} subtitle="Computed directly from MedNexus hospital billing state">
        <DataTable columns={activeTable.columns} data={activeTable.rows} pageSize={8} />
      </FinanceSurface>
    </div>
  );
}
