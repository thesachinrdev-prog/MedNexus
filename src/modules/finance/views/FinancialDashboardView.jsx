import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  IndianRupee,
  Wallet,
  Clock,
  Receipt,
  TrendingUp,
  TrendingDown,
  Download,
  FilePlus2,
  CreditCard,
  Search,
  Eye,
  Printer,
  PieChart as PieIcon,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { useFinance } from '../../../hooks/useFinance';
import { useHospital } from '../../../context/HospitalContext';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import AnimatedCounter from '../../../components/common/AnimatedCounter';
import {
  FinanceSurface,
  FinanceChartTooltip,
  FinanceDrawer,
  FinanceEmptyState,
} from '../components/FinanceUI';
import {
  aggregateFinancialMetrics,
  aggregateDepartmentRevenue,
  aggregatePaymentMethods,
  aggregatePeriodComparisons,
  buildRevenueVsExpenseSeries,
  exportExcelCompatibleCSV,
  formatDate,
  formatINR,
} from '../../../services/financeCalculations';
import {
  downloadFinancialReportPDF,
  downloadPaymentReceiptPDF,
  downloadInvoicePDF,
} from '../../../utils/financePdf';
import { EASE_OUT } from '../../../utils/motion';

const PERIOD_OPTIONS = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '3m', label: 'Last 3 Months' },
  { id: '12m', label: 'Last 12 Months' },
  { id: 'custom', label: 'Custom Range' },
];

export default function FinancialDashboardView({
  onNavigateSection,
  onOpenPaymentModal,
}) {
  const shouldReduceMotion = useReducedMotion();
  const { settings, getPatientById } = useHospital();
  const {
    invoices,
    expenses,
    refunds,
    paymentTransactions,
    insuranceClaims,
    verifyTransaction,
    markTransactionFailed,
    resetDemoData,
  } = useFinance();

  const [period, setPeriod] = useState('12m');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [txSearch, setTxSearch] = useState('');
  const [txMethod, setTxMethod] = useState('All');
  const [txStatus, setTxStatus] = useState('All');
  const [txDept, setTxDept] = useState('All');
  const [selectedTxn, setSelectedTxn] = useState(null);

  const handleSelectPeriod = (nextPeriod) => {
    setPeriod(nextPeriod);
    const todayIso = dayjs().format('YYYY-MM-DD');
    if (nextPeriod === 'today') {
      setDateFrom(todayIso);
      setDateTo(todayIso);
    } else if (nextPeriod === '7d') {
      setDateFrom(dayjs().subtract(6, 'day').format('YYYY-MM-DD'));
      setDateTo(todayIso);
    } else if (nextPeriod === '30d') {
      setDateFrom(dayjs().subtract(29, 'day').format('YYYY-MM-DD'));
      setDateTo(todayIso);
    } else if (nextPeriod === '3m' || nextPeriod === '12m') {
      setDateFrom('');
      setDateTo('');
    }
  };

  const filteredInvoicesByDate = useMemo(
    () =>
      invoices.filter((inv) => {
        if (dateFrom && inv.invoiceDate < dateFrom) return false;
        if (dateTo && inv.invoiceDate > dateTo) return false;
        return true;
      }),
    [invoices, dateFrom, dateTo]
  );

  const filteredExpensesByDate = useMemo(
    () =>
      expenses.filter((exp) => {
        if (dateFrom && exp.date < dateFrom) return false;
        if (dateTo && exp.date > dateTo) return false;
        return true;
      }),
    [expenses, dateFrom, dateTo]
  );

  const filteredTxnsByDate = useMemo(
    () =>
      paymentTransactions.filter((t) => {
        if (dateFrom && t.date < dateFrom) return false;
        if (dateTo && t.date > dateTo) return false;
        return true;
      }),
    [paymentTransactions, dateFrom, dateTo]
  );

  const filteredRefundsByDate = useMemo(
    () =>
      refunds.filter((r) => {
        const dt = r.processedDate || r.requestedDate;
        if (dateFrom && dt < dateFrom) return false;
        if (dateTo && dt > dateTo) return false;
        return true;
      }),
    [refunds, dateFrom, dateTo]
  );

  // Scoped metrics strictly from centralized calculation selectors
  const metrics = useMemo(
    () =>
      aggregateFinancialMetrics({
        invoices: filteredInvoicesByDate,
        expenses: filteredExpensesByDate,
        refunds: filteredRefundsByDate,
        transactions: filteredTxnsByDate,
      }),
    [filteredInvoicesByDate, filteredExpensesByDate, filteredRefundsByDate, filteredTxnsByDate]
  );

  const revenueSeries = useMemo(
    () =>
      buildRevenueVsExpenseSeries({
        invoices,
        expenses,
        transactions: paymentTransactions,
        refunds,
        period,
        startDate: dateFrom,
        endDate: dateTo,
      }),
    [invoices, expenses, paymentTransactions, refunds, period, dateFrom, dateTo]
  );

  const comparisons = useMemo(
    () => aggregatePeriodComparisons(metrics, revenueSeries),
    [metrics, revenueSeries]
  );

  const deptRevenue = useMemo(
    () => aggregateDepartmentRevenue(filteredInvoicesByDate, filteredTxnsByDate),
    [filteredInvoicesByDate, filteredTxnsByDate]
  );

  const methodAnalytics = useMemo(
    () => aggregatePaymentMethods(filteredTxnsByDate, filteredInvoicesByDate),
    [filteredTxnsByDate, filteredInvoicesByDate]
  );

  const filteredTransactions = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return filteredTxnsByDate.filter((t) => {
      const pat = getPatientById?.(t.patientId);
      const matchesMethod = txMethod === 'All' || t.method === txMethod;
      const matchesStatus =
        txStatus === 'All'
          ? true
          : txStatus === 'Refund'
          ? t.type === 'Refund'
          : t.status === txStatus;
      const matchesDept = txDept === 'All' || t.department === txDept;
      if (!matchesMethod || !matchesStatus || !matchesDept) return false;
      if (!q) return true;
      return (
        String(t.id || '').toLowerCase().includes(q) ||
        String(t.invoiceId || '').toLowerCase().includes(q) ||
        String(pat?.fullName || '').toLowerCase().includes(q) ||
        String(t.reference || '').toLowerCase().includes(q) ||
        String(t.department || '').toLowerCase().includes(q)
      );
    });
  }, [filteredTxnsByDate, txSearch, txMethod, txStatus, txDept, getPatientById]);

  const departmentsList = useMemo(
    () => Array.from(new Set(paymentTransactions.map((t) => t.department).filter(Boolean))),
    [paymentTransactions]
  );

  const handleExportReport = () => {
    downloadFinancialReportPDF({
      title: 'MedNexus Finance Overview Report',
      periodLabel: `${period.toUpperCase()}${dateFrom ? ` (${dateFrom} to ${dateTo || 'Today'})` : ''}`,
      summaryRows: [
        ['Total Revenue (Realized Payments)', formatINR(metrics.totalRevenue)],
        ['Total Billed Invoice Value', formatINR(metrics.totalBilledRevenue)],
        ["Today's Collections", formatINR(metrics.todaysCollection)],
        ['Outstanding Payments', `${metrics.pendingPaymentsCount} invoices (${formatINR(metrics.outstandingDues)})`],
        ['Completed Refunds', formatINR(metrics.totalRefunded)],
        ['Approved & Paid Operating Expenses', formatINR(metrics.totalExpenses)],
        ['Net Revenue (After Refunds & Paid Expenses)', formatINR(metrics.netRevenue)],
      ],
      tableHead: ['Txn ID', 'Patient', 'Invoice', 'Type', 'Method', 'Amount', 'Date', 'Status'],
      tableRows: filteredTransactions.slice(0, 25).map((t) => {
        const pat = getPatientById?.(t.patientId);
        return [
          t.id,
          pat?.fullName || t.patientId,
          t.invoiceId || 'Advance',
          t.type || 'Payment',
          t.method,
          `Rs. ${Number(t.amount || 0).toLocaleString('en-IN')}`,
          formatDate(t.date),
          t.status,
        ];
      }),
      settings,
    });
  };

  const handleExportTxCsv = () => {
    exportExcelCompatibleCSV(
      `mednexus_transactions_${dayjs().format('YYYY-MM-DD')}`,
      [
        { label: 'Transaction ID', accessor: 'id' },
        {
          label: 'Patient',
          accessor: (r) => getPatientById?.(r.patientId)?.fullName || r.patientId,
        },
        { label: 'Invoice Number', accessor: (r) => r.invoiceId || 'Advance Credit' },
        { label: 'Type', accessor: (r) => r.type || 'Payment' },
        { label: 'Department', accessor: 'department' },
        { label: 'Payment Method', accessor: 'method' },
        { label: 'Amount (INR)', accessor: 'amount' },
        { label: 'Date', accessor: 'date' },
        { label: 'Status', accessor: 'status' },
        { label: 'Reference', accessor: 'reference' },
      ],
      filteredTransactions
    );
  };

  const txColumns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Transaction',
        sortable: true,
        render: (r) => (
          <div>
            <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>
            <p className="text-[11px] text-[#64748B] font-mono">{r.reference || '—'}</p>
          </div>
        ),
      },
      {
        key: 'patientId',
        label: 'Patient',
        sortable: true,
        render: (r) => {
          const pat = getPatientById?.(r.patientId);
          return (
            <div>
              <p className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</p>
              <p className="text-[11px] text-[#64748B]">{r.department || 'General'}</p>
            </div>
          );
        },
      },
      {
        key: 'invoiceId',
        label: 'Invoice & Type',
        sortable: true,
        render: (r) => (
          <div>
            <span className="font-mono text-xs font-medium text-[#147F80]">
              {r.invoiceId || 'Advance Credit'}
            </span>
            <p className="text-[11px] text-[#64748B]">{r.type || 'Payment'}</p>
          </div>
        ),
      },
      {
        key: 'method',
        label: 'Method',
        sortable: true,
        render: (r) => (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#172B3A]">
            <CreditCard className="w-3.5 h-3.5 text-[#147F80]" />
            {r.method}
          </span>
        ),
      },
      {
        key: 'amount',
        label: 'Amount',
        align: 'right',
        sortable: true,
        render: (r) => (
          <span
            className={`text-xs font-semibold tabular-nums ${
              r.type === 'Refund'
                ? 'text-[#DC5353]'
                : r.status === 'Failed'
                ? 'text-[#64748B] line-through'
                : 'text-[#172B3A]'
            }`}
          >
            {r.type === 'Refund' ? `-${formatINR(r.amount)}` : formatINR(r.amount)}
          </span>
        ),
      },
      {
        key: 'date',
        label: 'Date',
        sortable: true,
        render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.date)}</span>,
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: (r) => (
          <Badge status={r.type === 'Refund' ? 'Refunded' : r.status} />
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        render: (r) => (
          <div className="inline-flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedTxn(r);
              }}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA] transition-colors"
              title="Inspect transaction"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const inv = invoices.find((i) => i.id === r.invoiceId);
                const pat = getPatientById?.(r.patientId);
                const bal = inv
                  ? Math.max(0, (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0))
                  : 0;
                downloadPaymentReceiptPDF({
                  transaction: r,
                  invoice: inv,
                  patient: pat,
                  remainingBalance: bal,
                  settings,
                });
              }}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F9] transition-colors"
              title="Download receipt PDF"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        ),
      },
    ],
    [getPatientById, invoices, settings]
  );

  const selectedTxnPatient = selectedTxn ? getPatientById?.(selectedTxn.patientId) : null;
  const selectedTxnInvoice = selectedTxn
    ? invoices.find((i) => i.id === selectedTxn.invoiceId)
    : null;

  const kpiCards = [
    {
      id: 'total-revenue',
      title: 'Total Revenue',
      value: metrics.totalRevenue,
      description: `Collected cash from ${formatINR(metrics.totalBilledRevenue)} billed (${metrics.collectionRate}% realized)`,
      icon: IndianRupee,
      iconCls: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
      delta: comparisons.revenueDelta,
      route: 'invoices',
    },
    {
      id: 'todays-collections',
      title: "Today's Collections",
      value: metrics.todaysCollection,
      description: `${formatINR(metrics.monthlyCollection)} verified this month`,
      icon: Wallet,
      iconCls: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
      delta: null,
      route: 'transactions',
    },
    {
      id: 'outstanding-payments',
      title: 'Outstanding Payments',
      value: metrics.outstandingDues,
      description:
        metrics.overdueDues > 0
          ? `${metrics.pendingPaymentsCount} open bills (${formatINR(metrics.overdueDues)} overdue)`
          : `${metrics.pendingPaymentsCount} pending or partially paid bills`,
      icon: Clock,
      iconCls: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
      delta: null,
      route: 'outstanding',
    },
    {
      id: 'total-expenses',
      title: 'Total Expenses',
      value: metrics.totalExpenses,
      description:
        metrics.pendingExpenses > 0
          ? `Approved & paid · ${formatINR(metrics.pendingExpenses)} pending approval`
          : 'Approved and settled operating expenses',
      icon: Receipt,
      iconCls: 'bg-[#F8FAFC] text-[#172B3A] border-[#E5EDF1]',
      delta: comparisons.expenseDelta,
      route: 'manage-expenses',
    },
  ];

  return (
    <div className="space-y-6">
      {/* SECTION 2A: EDITORIAL FINANCE HEADER */}
      <header className="pb-5 border-b border-[#E5EDF1] flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#147F80]">
            FINANCIAL MANAGEMENT
          </p>
          <h1 className="font-display text-[28px] sm:text-[34px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#172B3A]">
            Finance Overview
          </h1>
          <p className="text-[14px] text-[#64748B] max-w-2xl leading-relaxed">
            Monitor hospital revenue, collections, outstanding payments, and operating expenses through one centralized financial workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={resetDemoData}
            title="Restore clean demonstration financial dataset"
            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#64748B] hover:text-[#172B3A] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>

          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#172B3A] transition-colors"
          >
            <Download className="w-4 h-4 text-[#147F80]" />
            <span>Export Report</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenPaymentModal?.(null)}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#172B3A] transition-colors"
          >
            <CreditCard className="w-4 h-4 text-[#16A37A]" />
            <span>Record Payment</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('create-invoice')}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-[13px] font-semibold text-white transition-colors"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Create Invoice</span>
          </button>
        </div>
      </header>

      {/* SECTION 2B: FOUR ESSENTIAL CENTRALIZED KPIs */}
      <section aria-label="Key Financial Metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.id}
              type="button"
              onClick={() => onNavigateSection(card.route)}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.22, delay: idx * 0.04, ease: EASE_OUT }
              }
              whileHover={shouldReduceMotion ? undefined : { y: -2 }}
              className="group h-full min-h-[154px] text-left bg-white rounded-xl border border-[#E5EDF1] hover:border-[#CBD5E1] hover:shadow-[0_10px_24px_-12px_rgba(23,43,58,0.12)] p-5 flex flex-col justify-between gap-3 transition-all duration-150"
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-[#64748B] truncate">
                    {card.title}
                  </p>
                  <p className="mt-2 font-display text-[28px] sm:text-[30px] font-semibold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums">
                    <AnimatedCounter
                      value={card.value}
                      formatter={(n) => formatINR(Math.round(n))}
                    />
                  </p>
                </div>

                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${card.iconCls}`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.9} />
                </div>
              </div>

              <div className="pt-2.5 border-t border-[#F1F5F7] w-full flex items-center justify-between gap-2">
                <p className="text-[12px] text-[#64748B] truncate">{card.description}</p>
                {card.delta && (
                  <span
                    className={`inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums shrink-0 ${
                      card.delta.type === 'up'
                        ? 'text-[#16A37A]'
                        : card.delta.type === 'down'
                        ? 'text-[#DC5353]'
                        : 'text-[#64748B]'
                    }`}
                  >
                    {card.delta.type === 'up' && <TrendingUp className="w-3 h-3" />}
                    {card.delta.type === 'down' && <TrendingDown className="w-3 h-3" />}
                    {card.delta.formatted}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* SECTION 3: FINANCIAL PERFORMANCE ANALYTICS */}
      <section className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5EDF1] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-[18px] sm:text-[19px] font-semibold tracking-[-0.02em] text-[#172B3A]">
              Financial Performance
            </h2>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              Revenue trends, operating expenses, and net realized cashflow ({period.toUpperCase()} window)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap items-center p-1 rounded-lg bg-[#F8FAFC] border border-[#E5EDF1]">
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectPeriod(opt.id)}
                  className={`px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors ${
                    period === opt.id
                      ? 'bg-[#172B3A] text-white'
                      : 'text-[#64748B] hover:text-[#172B3A]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {(period === 'custom' || dateFrom || dateTo) && (
              <div className="inline-flex items-center gap-1.5 bg-white border border-[#E5EDF1] rounded-lg px-2.5 h-9 text-xs text-[#64748B]">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setPeriod('custom');
                    setDateFrom(e.target.value);
                  }}
                  aria-label="Filter from date"
                  className="bg-transparent text-xs text-[#172B3A] focus:outline-none"
                />
                <span>–</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setPeriod('custom');
                    setDateTo(e.target.value);
                  }}
                  aria-label="Filter to date"
                  className="bg-transparent text-xs text-[#172B3A] focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Clean Three-Column Net Accounting Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E5EDF1] border-b border-[#E5EDF1] bg-[#F8FAFC]">
          <div className="px-5 py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                Total Revenue
              </p>
              <p className="text-[18px] font-semibold text-[#172B3A] tabular-nums mt-0.5">
                {formatINR(metrics.totalRevenue)}
              </p>
            </div>
            <span className="text-[11px] text-[#147F80] font-medium">
              {formatINR(metrics.totalRefunded)} refunded
            </span>
          </div>

          <div className="px-5 py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                Total Expenses
              </p>
              <p className="text-[18px] font-semibold text-[#172B3A] tabular-nums mt-0.5">
                {formatINR(metrics.totalExpenses)}
              </p>
            </div>
            <span className="text-[11px] text-[#64748B] font-medium">
              Approved &amp; paid only
            </span>
          </div>

          <div className="px-5 py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                Net Revenue
              </p>
              <p
                className={`text-[18px] font-semibold tabular-nums mt-0.5 ${
                  metrics.netRevenue >= 0 ? 'text-[#16A37A]' : 'text-[#DC5353]'
                }`}
              >
                {formatINR(metrics.netRevenue)}
              </p>
            </div>
            <span className="text-[11px] text-[#64748B] font-medium">
              Net cash less paid expenses
            </span>
          </div>
        </div>

        {/* Main Performance Chart */}
        <div className="p-5">
          {revenueSeries.length === 0 ? (
            <FinanceEmptyState
              title="No activity recorded for selected dates"
              description="Adjust or reset the date filter to inspect revenue and expense trends."
            />
          ) : (
            <div className="h-[310px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueSeries} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="finOverviewRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#147F80" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#147F80" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="finOverviewExp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E5A329" stopOpacity={0.14} />
                      <stop offset="95%" stopColor="#E5A329" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EDF2F5" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) =>
                      v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${Math.round(v / 1000)}k`
                    }
                  />
                  <Tooltip content={<FinanceChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue Trend"
                    stroke="#147F80"
                    strokeWidth={2.2}
                    fill="url(#finOverviewRev)"
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name="Expense Trend"
                    stroke="#E5A329"
                    strokeWidth={2}
                    fill="url(#finOverviewExp)"
                  />
                  <Area
                    type="monotone"
                    dataKey="netRevenue"
                    name="Net Revenue"
                    stroke="#172B3A"
                    strokeWidth={1.8}
                    strokeDasharray="4 3"
                    fillOpacity={0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* REVENUE DISTRIBUTION + PAYMENT COLLECTIONS SUMMARY */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <FinanceSurface
          className="xl:col-span-6"
          icon={PieIcon}
          title="Revenue Distribution by Department"
          subtitle="Share of hospital billing across clinical departments"
        >
          {deptRevenue.length === 0 ? (
            <FinanceEmptyState
              title="No department billing recorded"
              description="Create an invoice or clear the date range filter."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
              <div className="sm:col-span-5 h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={deptRevenue}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={82}
                      paddingAngle={2.5}
                    >
                      {deptRevenue.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<FinanceChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="sm:col-span-7 space-y-2.5">
                {deptRevenue.map((d) => (
                  <div key={d.name} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: d.color }}
                      />
                      <span className="font-medium text-[#172B3A] truncate">{d.name}</span>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <span className="font-semibold text-[#172B3A]">{d.percentage}%</span>
                      <span className="text-[11px] text-[#64748B] ml-1.5">
                        ({formatINR(d.value)})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </FinanceSurface>

        <FinanceSurface
          className="xl:col-span-6"
          icon={CreditCard}
          title="Payment Channels & Claims Pipeline"
          subtitle="Verified settlements only (excluding pending & failed attempts)"
        >
          <div className="space-y-4">
            <div className="space-y-2.5">
              {methodAnalytics.map((m) => (
                <div key={m.method} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#172B3A]">
                      {m.method}{' '}
                      <span className="text-[#64748B] font-normal">
                        &middot; {m.count} txn{m.count === 1 ? '' : 's'}
                      </span>
                    </span>
                    <span className="font-semibold text-[#172B3A] tabular-nums">
                      {formatINR(m.amount)}{' '}
                      <span className="text-[#64748B] font-normal">({m.percentage}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, m.percentage)}%`,
                        backgroundColor: m.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E5EDF1] grid grid-cols-2 gap-3 text-xs">
              <button
                type="button"
                onClick={() => onNavigateSection('claims')}
                className="p-3 rounded-lg bg-[#F8FAFC] hover:bg-white border border-[#E5EDF1] text-left transition-colors"
              >
                <p className="text-[#64748B] text-[11px]">Active Claims Pipeline</p>
                <p className="font-semibold text-[#172B3A] text-sm tabular-nums mt-0.5">
                  {formatINR(
                    insuranceClaims
                      .filter((c) => c.status !== 'Rejected' && c.status !== 'Settled')
                      .reduce((s, c) => s + (Number(c.claimedAmount) || 0), 0)
                  )}
                </p>
              </button>

              <button
                type="button"
                onClick={() => onNavigateSection('refund-requests')}
                className="p-3 rounded-lg bg-[#F8FAFC] hover:bg-white border border-[#E5EDF1] text-left transition-colors"
              >
                <p className="text-[#64748B] text-[11px]">Pending Refund Requests</p>
                <p className="font-semibold text-[#172B3A] text-sm tabular-nums mt-0.5">
                  {formatINR(metrics.pendingRefundsAmount)}
                </p>
              </button>
            </div>
          </div>
        </FinanceSurface>
      </div>

      {/* RECENT FINANCIAL TRANSACTIONS */}
      <FinanceSurface
        icon={ArrowUpRight}
        title="Recent Financial Transactions"
        subtitle="Centralized payment, refund, and settlement ledger"
        action={
          <button
            type="button"
            onClick={handleExportTxCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-xs font-medium text-[#172B3A] transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#147F80]" />
            Export CSV
          </button>
        }
      >
        <div className="mb-4 flex flex-col lg:flex-row lg:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={txSearch}
              onChange={(e) => setTxSearch(e.target.value)}
              placeholder="Search Transaction ID, Invoice ID, Patient, Reference or Dept..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-[#F8FAFC] border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#147F80]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={txDept}
              onChange={(e) => setTxDept(e.target.value)}
              aria-label="Filter transactions by department"
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            >
              <option value="All">All Departments</option>
              {departmentsList.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={txMethod}
              onChange={(e) => setTxMethod(e.target.value)}
              aria-label="Filter transactions by payment method"
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            >
              <option value="All">All Methods</option>
              <option value="UPI">UPI</option>
              <option value="Credit/Debit Card">Credit/Debit Card</option>
              <option value="Net Banking">Net Banking</option>
              <option value="Cash">Cash</option>
              <option value="Insurance">Insurance</option>
            </select>
            <select
              value={txStatus}
              onChange={(e) => setTxStatus(e.target.value)}
              aria-label="Filter transactions by status"
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            >
              <option value="All">All Statuses</option>
              <option value="Verified">Verified</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Refund">Refunds</option>
              <option value="Advance Credit">Advance Credit</option>
            </select>
          </div>
        </div>

        <DataTable
          columns={txColumns}
          data={filteredTransactions}
          pageSize={6}
          onRowClick={(row) => setSelectedTxn(row)}
        />
      </FinanceSurface>

      {/* TRANSACTION DETAILS DRAWER */}
      <FinanceDrawer
        isOpen={Boolean(selectedTxn)}
        onClose={() => setSelectedTxn(null)}
        title={selectedTxn ? `Transaction ${selectedTxn.id}` : 'Transaction Details'}
        subtitle={
          selectedTxn
            ? `${formatDate(selectedTxn.date)} · ${selectedTxn.method} · ${selectedTxn.status}`
            : ''
        }
        footer={
          selectedTxn && (
            <>
              {selectedTxn.status === 'Pending' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      markTransactionFailed(selectedTxn.id);
                      setSelectedTxn((prev) => (prev ? { ...prev, status: 'Failed' } : null));
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-xs font-semibold text-[#DC5353] hover:bg-[#FEE2E2]"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Mark Failed
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      verifyTransaction(selectedTxn.id);
                      setSelectedTxn((prev) => (prev ? { ...prev, status: 'Verified' } : null));
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] text-xs font-semibold text-[#16A37A] hover:bg-[#D1FAE5]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verify Payment
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EDF1] bg-white text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC]"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadPaymentReceiptPDF({
                    transaction: selectedTxn,
                    invoice: selectedTxnInvoice,
                    patient: selectedTxnPatient,
                    remainingBalance: selectedTxnInvoice
                      ? Math.max(
                          0,
                          (Number(selectedTxnInvoice.totalAmount) || 0) -
                            (Number(selectedTxnInvoice.paidAmount) || 0)
                        )
                      : 0,
                    settings,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-xs font-semibold text-white"
              >
                <Download className="w-3.5 h-3.5" />
                Download Receipt PDF
              </button>
            </>
          )
        }
      >
        {selectedTxn && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1] flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  {selectedTxn.type === 'Refund' ? 'Refund Amount' : 'Transaction Amount'}
                </p>
                <p className="text-2xl font-semibold text-[#172B3A] tabular-nums mt-1">
                  {selectedTxn.type === 'Refund'
                    ? `-${formatINR(selectedTxn.amount)}`
                    : formatINR(selectedTxn.amount)}
                </p>
              </div>
              <Badge status={selectedTxn.type === 'Refund' ? 'Refunded' : selectedTxn.status} />
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-[#E5EDF1]">
                <dt className="text-[#64748B]">Patient</dt>
                <dd className="font-semibold text-[#172B3A] mt-1">
                  {selectedTxnPatient?.fullName || selectedTxn.patientId}
                </dd>
              </div>
              <div className="p-3 rounded-lg border border-[#E5EDF1]">
                <dt className="text-[#64748B]">Linked Invoice</dt>
                <dd className="font-mono font-semibold text-[#147F80] mt-1">
                  {selectedTxn.invoiceId || 'Advance Credit'}
                </dd>
              </div>
              <div className="p-3 rounded-lg border border-[#E5EDF1]">
                <dt className="text-[#64748B]">Payment Method</dt>
                <dd className="font-semibold text-[#172B3A] mt-1">{selectedTxn.method}</dd>
              </div>
              <div className="p-3 rounded-lg border border-[#E5EDF1]">
                <dt className="text-[#64748B]">Reference</dt>
                <dd className="font-mono font-medium text-[#172B3A] mt-1">
                  {selectedTxn.reference || 'N/A'}
                </dd>
              </div>
              {selectedTxn.originalTransactionId && (
                <div className="col-span-2 p-3 rounded-lg border border-[#E5EDF1] bg-[#FEF2F2]/40">
                  <dt className="text-[#64748B]">Original Payment Referenced</dt>
                  <dd className="font-mono font-semibold text-[#172B3A] mt-1">
                    {selectedTxn.originalTransactionId}
                  </dd>
                </div>
              )}
            </dl>

            {selectedTxn.notes && (
              <div className="p-3.5 rounded-lg border border-[#E5EDF1] bg-white">
                <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#64748B] mb-1">
                  Remarks
                </p>
                <p className="text-xs text-[#172B3A] leading-relaxed">{selectedTxn.notes}</p>
              </div>
            )}

            {selectedTxnInvoice && (
              <div className="p-4 rounded-xl border border-[#E5EDF1] space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#172B3A]">
                    Linked Invoice ({selectedTxnInvoice.id})
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      downloadInvoicePDF({
                        invoice: selectedTxnInvoice,
                        patient: selectedTxnPatient,
                        settings,
                      })
                    }
                    className="text-xs font-semibold text-[#147F80] hover:underline"
                  >
                    Download Invoice PDF
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span>Total: {formatINR(selectedTxnInvoice.totalAmount)}</span>
                  <span>Paid: {formatINR(selectedTxnInvoice.paidAmount)}</span>
                  <span>Status: {selectedTxnInvoice.paymentStatus}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </FinanceDrawer>
    </div>
  );
}
