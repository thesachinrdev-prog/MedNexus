import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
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
  Receipt,
  RotateCcw,
  Clock,
  TrendingUp,
  CreditCard,
  Building2,
  AlertCircle,
  PieChart as PieIcon,
} from 'lucide-react';
import {
  AnalyticsSurface,
  AnalyticsKpiCard,
  AnalyticsChartTooltip,
  AnalyticsEmptyState,
} from '../components/AnalyticsUI';
import { formatINR } from '../../../utils/finance';

const GRANULARITIES = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'yearly', label: 'Yearly' },
];

export default function FinancialIntelligenceView({
  financial,
  financialSeries,
  granularity,
  onGranularityChange,
  patients = [],
  dateWindow,
}) {
  const collectionRate =
    financial.grossInvoiced > 0
      ? Math.round((financial.actualCollections / financial.grossInvoiced) * 1000) / 10
      : 0;

  const streams = [
    { label: 'Outpatient (OP)', value: financial.opRevenue, color: '#147F80' },
    { label: 'Inpatient (IP)', value: financial.ipRevenue, color: '#172B3A' },
    { label: 'Pharmacy Sales', value: financial.pharmacyRevenue, color: '#16A37A' },
    { label: 'Laboratory Tests', value: financial.labRevenue, color: '#3B82F6' },
    { label: 'Consultations', value: financial.consultationRevenue, color: '#2C8C7C' },
    { label: 'Procedures & Surgery', value: financial.procedureRevenue, color: '#E5A23C' },
    { label: 'Room & Ward Charges', value: financial.roomRevenue, color: '#64748B' },
  ];

  const maxStreamVal = Math.max(1, ...streams.map((s) => s.value));

  const patientLookup = Object.fromEntries(patients.map((p) => [p.id, p]));
  const topPatientDues = Object.entries(financial.patientDuesMap || {})
    .map(([pid, due]) => ({
      patientId: pid,
      name: patientLookup[pid]?.fullName || pid,
      phone: patientLookup[pid]?.phone || '—',
      due,
    }))
    .sort((a, b) => b.due - a.due)
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Top Row: Financial Reconciliation KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <AnalyticsKpiCard
          index={0}
          label="Gross Invoiced"
          value={financial.grossInvoiced}
          isCurrency
          icon={IndianRupee}
          tone="teal"
          comparison={financial.comparisons.revenue}
          sublabel={`${financial.invoiceCount} valid invoices`}
        />
        <AnalyticsKpiCard
          index={1}
          label="Actual Collections"
          value={financial.actualCollections}
          isCurrency
          icon={Wallet}
          tone="emerald"
          comparison={financial.comparisons.collections}
          sublabel={`${collectionRate}% collection ratio`}
        />
        <AnalyticsKpiCard
          index={2}
          label="Refunds Deducted"
          value={financial.refundTotal}
          isCurrency
          icon={RotateCcw}
          tone="amber"
          sublabel={`${financial.refundCount} processed (${financial.fullRefunds} full, ${financial.partialRefunds} partial)`}
        />
        <AnalyticsKpiCard
          index={3}
          label="Recorded Expenses"
          value={financial.recordedExpenses}
          isCurrency
          icon={Receipt}
          tone="navy"
          comparison={financial.comparisons.expenses}
          sublabel={`Recurring: ${formatINR(financial.recurringExpensesTotal)}`}
        />
        <AnalyticsKpiCard
          index={4}
          label="Operating Surplus"
          value={financial.operatingSurplus}
          isCurrency
          icon={TrendingUp}
          tone={financial.operatingSurplus >= 0 ? 'emerald' : 'danger'}
          comparison={financial.comparisons.netRevenue}
          sublabel={`Net Collections ${formatINR(financial.netCollections)}`}
        />
      </div>

      {/* Revenue vs Expense Trend with Granularity Controls */}
      <AnalyticsSurface
        title="Revenue, Net Collections & Expense Performance"
        subtitle={`Reconciled period cashflow (${dateWindow.label}) • Net Collections = Actual Payments − Refunds`}
        icon={TrendingUp}
        action={
          <div className="inline-flex items-center p-0.5 rounded-[10px] bg-[#F1F5F7] border border-[#E5EDF1]">
            {GRANULARITIES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onGranularityChange(g.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-[8px] transition-colors ${
                  granularity === g.id
                    ? 'bg-white text-[#172B3A] shadow-xs border border-[#E5EDF1]'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        }
      >
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={financialSeries} margin={{ top: 10, right: 14, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="finColGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#147F80" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#147F80" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="finSurplusGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16A37A" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#16A37A" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) =>
                  v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`
                }
              />
              <Tooltip content={<AnalyticsChartTooltip currency />} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Area
                type="monotone"
                dataKey="invoiced"
                name="Billed Revenue"
                stroke="#172B3A"
                strokeWidth={2}
                fillOpacity={0}
              />
              <Area
                type="monotone"
                dataKey="netCollections"
                name="Net Collections"
                stroke="#147F80"
                strokeWidth={2.2}
                fill="url(#finColGrad)"
              />
              <Area
                type="monotone"
                dataKey="expenses"
                name="Recorded Expenses"
                stroke="#DC5555"
                strokeWidth={1.8}
                fillOpacity={0}
              />
              <Area
                type="monotone"
                dataKey="netSurplus"
                name="Operating Surplus"
                stroke="#16A37A"
                strokeWidth={1.8}
                strokeDasharray="4 4"
                fill="url(#finSurplusGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </AnalyticsSurface>

      {/* Revenue Streams & Department Billing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AnalyticsSurface
          className="lg:col-span-5"
          title="Revenue Stream Composition"
          subtitle="Billed revenue split by care setting & service category"
          icon={IndianRupee}
        >
          {financial.grossInvoiced === 0 ? (
            <AnalyticsEmptyState message="No invoiced revenue recorded in this period." />
          ) : (
            <div className="space-y-3.5">
              {streams.map((item) => {
                const widthPct = Math.round((item.value / maxStreamVal) * 100);
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#172B3A]">{item.label}</span>
                      <span className="font-semibold text-[#172B3A] tabular-nums">
                        {formatINR(item.value)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F1F5F7] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(item.value > 0 ? 3 : 0, widthPct)}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </AnalyticsSurface>

        <AnalyticsSurface
          className="lg:col-span-7"
          title="Department Revenue vs Outstanding"
          subtitle="Billed total vs pending receivables across clinical departments"
          icon={Building2}
        >
          {financial.departmentRevenue.length === 0 ? (
            <AnalyticsEmptyState message="No department billing records match this date window." />
          ) : (
            <div className="h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={financial.departmentRevenue}
                  margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                  <XAxis
                    dataKey="department"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`)}
                  />
                  <Tooltip content={<AnalyticsChartTooltip currency />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="paid" name="Paid" stackId="a" fill="#147F80" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="pending" name="Pending Due" stackId="a" fill="#E5A23C" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </AnalyticsSurface>
      </div>

      {/* Payment Analytics & Expense Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AnalyticsSurface
          className="lg:col-span-6"
          title="Payment Mode Distribution"
          subtitle="Actual received collections grouped by settlement mode"
          icon={CreditCard}
        >
          {financial.paymentDistribution.length === 0 ? (
            <AnalyticsEmptyState message="No payments received in the active period." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={financial.paymentDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={2}
                    >
                      {financial.paymentDistribution.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<AnalyticsChartTooltip currency />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2.5">
                {financial.paymentDistribution.map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-[#F7F9FA] border border-[#E5EDF1]"
                  >
                    <span className="inline-flex items-center gap-2 font-medium text-[#172B3A]">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: row.color }}
                      />
                      {row.name}
                    </span>
                    <span className="text-[#64748B] tabular-nums">
                      <strong className="text-[#172B3A]">{formatINR(row.value)}</strong> ({row.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </AnalyticsSurface>

        <AnalyticsSurface
          className="lg:col-span-6"
          title="Expense Category Breakdown"
          subtitle="Operational expenditure excluding rejected vouchers"
          icon={PieIcon}
        >
          {financial.expenseCategories.length === 0 ? (
            <AnalyticsEmptyState message="No expense records found in this date window." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={financial.expenseCategories}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={2}
                    >
                      {financial.expenseCategories.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<AnalyticsChartTooltip currency />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {financial.expenseCategories.map((cat) => (
                  <div
                    key={cat.name}
                    className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-[#F7F9FA] border border-[#E5EDF1]"
                  >
                    <span className="inline-flex items-center gap-2 font-medium text-[#172B3A] truncate pr-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="text-[#64748B] tabular-nums shrink-0">
                      <strong className="text-[#172B3A]">{formatINR(cat.value)}</strong> ({cat.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </AnalyticsSurface>
      </div>

      {/* Outstanding Dues Ageing & Patient Balances */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AnalyticsSurface
          className="lg:col-span-5"
          title="Invoice Ageing Analysis"
          subtitle={`${financial.overdueInvoices.length} overdue • ${financial.partiallyPaidInvoices.length} partial • ${financial.unpaidInvoices.length} unpaid/pending`}
          icon={Clock}
        >
          {financial.outstandingBalance === 0 ? (
            <AnalyticsEmptyState message="All invoices in this window are settled." />
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financial.ageingBuckets} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                  <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`)}
                  />
                  <Tooltip content={<AnalyticsChartTooltip currency />} />
                  <Bar dataKey="amount" name="Outstanding Due" fill="#DC5555" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </AnalyticsSurface>

        <AnalyticsSurface
          className="lg:col-span-7"
          title="Patient Outstanding Balances"
          subtitle="Highest unpaid receivables derived from active patient invoices"
          icon={AlertCircle}
          noPadding
        >
          {topPatientDues.length === 0 ? (
            <div className="p-6">
              <AnalyticsEmptyState message="No pending patient receivables for this filter." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FA] border-b border-[#E5EDF1] text-[11px] font-semibold uppercase tracking-[0.05em] text-[#64748B]">
                    <th className="py-2.5 px-4">Patient</th>
                    <th className="py-2.5 px-4">Patient ID</th>
                    <th className="py-2.5 px-4">Contact</th>
                    <th className="py-2.5 px-4 text-right">Outstanding Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EDF1] text-[13px]">
                  {topPatientDues.map((row) => (
                    <tr key={row.patientId} className="hover:bg-[#FAFBFC]">
                      <td className="py-2.5 px-4 font-medium text-[#172B3A]">{row.name}</td>
                      <td className="py-2.5 px-4 font-mono text-xs text-[#64748B]">{row.patientId}</td>
                      <td className="py-2.5 px-4 text-xs text-[#64748B]">{row.phone}</td>
                      <td className="py-2.5 px-4 text-right font-semibold text-[#DC5555] tabular-nums">
                        {formatINR(row.due)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AnalyticsSurface>
      </div>
    </div>
  );
}
