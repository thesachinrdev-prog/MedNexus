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
  Clock,
  Receipt,
  TrendingUp,
  Users,
  CalendarClock,
  Bed,
  Building2,
  CreditCard,
} from 'lucide-react';
import {
  AnalyticsSurface,
  AnalyticsKpiCard,
  AnalyticsChartTooltip,
  AnalyticsEmptyState,
} from '../components/AnalyticsUI';
import { formatINR } from '../../../utils/finance';

export default function OverviewAnalyticsView({
  financial,
  financialSeries,
  operational,
  dateWindow,
}) {
  return (
    <div className="space-y-6">
      {/* 8 Unified Dynamic KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnalyticsKpiCard
          index={0}
          label="Total Revenue (Billed)"
          value={financial.grossInvoiced}
          isCurrency
          icon={IndianRupee}
          tone="teal"
          comparison={financial.comparisons.revenue}
          sublabel={`${financial.invoiceCount} valid invoices`}
        />
        <AnalyticsKpiCard
          index={1}
          label="Total Collections"
          value={financial.actualCollections}
          isCurrency
          icon={Wallet}
          tone="emerald"
          comparison={financial.comparisons.collections}
          sublabel={`Net: ${formatINR(financial.netCollections)}`}
        />
        <AnalyticsKpiCard
          index={2}
          label="Outstanding Balance"
          value={financial.outstandingBalance}
          isCurrency
          icon={Clock}
          tone="danger"
          comparison={financial.comparisons.outstanding}
          sublabel={`${financial.outstandingInvoices.length} unpaid/partial`}
        />
        <AnalyticsKpiCard
          index={3}
          label="Total Expenses"
          value={financial.recordedExpenses}
          isCurrency
          icon={Receipt}
          tone="amber"
          comparison={financial.comparisons.expenses}
          sublabel={`${financial.validExpenses.length} expense vouchers`}
        />
        <AnalyticsKpiCard
          index={4}
          label="Net Operating Revenue"
          value={financial.operatingSurplus}
          isCurrency
          icon={TrendingUp}
          tone={financial.operatingSurplus >= 0 ? 'teal' : 'danger'}
          comparison={financial.comparisons.netRevenue}
          sublabel="Net collections - expenses"
        />
        <AnalyticsKpiCard
          index={5}
          label="Total Patients"
          value={operational.patients.totalRegistered}
          icon={Users}
          tone="blue"
          comparison={operational.patients.delta}
          sublabel={`${operational.patients.newInWindow} in ${dateWindow.label}`}
        />
        <AnalyticsKpiCard
          index={6}
          label="Total Appointments"
          value={operational.appointments.total}
          icon={CalendarClock}
          tone="navy"
          comparison={operational.appointments.delta}
          sublabel={`${operational.appointments.completed} completed`}
        />
        <AnalyticsKpiCard
          index={7}
          label="Bed Occupancy Rate"
          value={operational.beds.occupancyRate}
          suffix="%"
          icon={Bed}
          tone="teal"
          sublabel={`${operational.beds.occupied}/${operational.beds.total} occupied · ALOS ${operational.beds.avgLengthOfStay}d`}
        />
      </div>

      {/* Balanced 2x2 Analytical Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <AnalyticsSurface
          className="xl:col-span-7"
          icon={TrendingUp}
          title="Revenue & Cashflow Performance"
          subtitle="Gross invoiced revenue vs actual net collections & recorded expenses"
        >
          {financialSeries.length === 0 ? (
            <AnalyticsEmptyState />
          ) : (
            <div className="h-[275px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={financialSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="anaRevFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#147F80" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#147F80" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                  <Tooltip content={<AnalyticsChartTooltip currency />} />
                  <Legend wrapperStyle={{ fontSize: 11.5 }} />
                  <Area type="monotone" dataKey="invoiced" name="Invoiced Revenue" stroke="#147F80" strokeWidth={2.2} fill="url(#anaRevFill)" />
                  <Area type="monotone" dataKey="netCollections" name="Net Collections" stroke="#16A37A" strokeWidth={2} fillOpacity={0} />
                  <Area type="monotone" dataKey="expenses" name="Recorded Expenses" stroke="#E5A23C" strokeWidth={1.8} fillOpacity={0} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </AnalyticsSurface>

        <AnalyticsSurface
          className="xl:col-span-5"
          icon={CreditCard}
          title="Payment Method Distribution"
          subtitle="Actual payment receipts settled across channels"
        >
          {financial.paymentDistribution.length === 0 ? (
            <AnalyticsEmptyState />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
              <div className="sm:col-span-6 h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={financial.paymentDistribution}
                      dataKey="amount"
                      nameKey="method"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={80}
                      paddingAngle={2.5}
                    >
                      {financial.paymentDistribution.map((entry) => (
                        <Cell key={entry.method} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<AnalyticsChartTooltip currency />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="sm:col-span-6 space-y-2.5">
                {financial.paymentDistribution.map((p) => (
                  <div key={p.method} className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#172B3A] font-medium truncate">
                      <span className="w-2.5 h-2.5 rounded-[4px] shrink-0" style={{ backgroundColor: p.color }} />
                      <span className="truncate">{p.method}</span>
                    </span>
                    <span className="font-semibold text-[#172B3A] tabular-nums shrink-0">
                      {p.percentage}% ({formatINR(p.amount)})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </AnalyticsSurface>

        <AnalyticsSurface
          className="xl:col-span-6"
          icon={Building2}
          title="Department Billing Performance"
          subtitle="Billed hospital revenue grouped by clinical department"
        >
          {financial.departmentRevenue.length === 0 ? (
            <AnalyticsEmptyState />
          ) : (
            <div className="h-[255px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financial.departmentRevenue} layout="vertical" margin={{ top: 4, right: 16, left: 20, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                  <YAxis type="category" dataKey="name" width={118} tick={{ fontSize: 11, fill: '#172B3A' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<AnalyticsChartTooltip currency />} />
                  <Bar dataKey="value" name="Department Revenue" radius={[0, 6, 6, 0]} barSize={18}>
                    {financial.departmentRevenue.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </AnalyticsSurface>

        <AnalyticsSurface
          className="xl:col-span-6"
          icon={Bed}
          title="Ward Bed Utilization (36 Beds / 5 Wards)"
          subtitle="Live capacity across occupied, reserved, cleaning, maintenance & open beds"
        >
          <div className="h-[255px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={operational.beds.wardMetrics} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<AnalyticsChartTooltip currency={false} suffix=" beds" />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="occupied" name="Occupied" stackId="w" fill="#147F80" barSize={22} />
                <Bar dataKey="reserved" name="Reserved" stackId="w" fill="#E5A23C" barSize={22} />
                <Bar dataKey="cleaning" name="Cleaning" stackId="w" fill="#3B82F6" barSize={22} />
                <Bar dataKey="maintenance" name="Maint." stackId="w" fill="#DC5555" barSize={22} />
                <Bar dataKey="available" name="Available" stackId="w" fill="#16A37A" radius={[4, 4, 0, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AnalyticsSurface>
      </div>
    </div>
  );
}
