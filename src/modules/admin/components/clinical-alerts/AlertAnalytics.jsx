import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Clock, CheckCircle2, ShieldAlert, Activity } from 'lucide-react';
import { buildAlertAnalyticsData, formatMinutesDuration } from './alertHelpers';

const RANGES = [
  { id: '7d', label: '7 Days' },
  { id: '30d', label: '30 Days' },
  { id: '90d', label: '90 Days' },
];

const DEPT_COLORS = ['#147F80', '#172B3A', '#4285C5', '#D97706', '#EA580C', '#64748B'];

function CustomChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[#E5EDF1] rounded-lg px-3 py-2 shadow-sm text-xs">
      <p className="font-semibold text-[#172B3A] mb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 text-[#475569]">
          <span>{entry.name}:</span>
          <span className="font-semibold text-[#172B3A] tabular-nums">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Clinical Alert Analytics & Response Performance computed strictly from live
 * HospitalContext clinical alert history and physician assignments.
 */
export default function AlertAnalytics({ alerts = [], doctors = [] }) {
  const [range, setRange] = useState('30d');

  const analytics = useMemo(
    () => buildAlertAnalyticsData({ alerts, doctors, range }),
    [alerts, doctors, range]
  );

  const summaryItems = [
    {
      label: `Alerts (${range.toUpperCase()})`,
      value: analytics.rangedCount,
      meta: `${analytics.unresolvedCount} active open`,
      icon: Activity,
      tone: 'text-[#147F80]',
    },
    {
      label: 'Avg Acknowledge Time',
      value: formatMinutesDuration(analytics.avgAckMinutes),
      meta: 'Created → Acknowledged',
      icon: Clock,
      tone: 'text-[#4285C5]',
    },
    {
      label: 'Avg Resolution Time',
      value: formatMinutesDuration(analytics.avgResolutionMinutes),
      meta: 'Created → Resolved',
      icon: CheckCircle2,
      tone: 'text-[#16A37A]',
    },
    {
      label: 'Escalated Alerts',
      value: analytics.escalatedCount,
      meta: 'Required command escalation',
      icon: ShieldAlert,
      tone: 'text-[#DC2626]',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Range Control + Response KPI Bar */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFCFD] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[14.5px] font-semibold text-[#172B3A]">
              Clinical Alert Trends &amp; Response Performance
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Calculated from recorded alert creation, acknowledgement, escalation, and resolution timestamps.
            </p>
          </div>
          <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F1F5F7] border border-[#E5EDF1]">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRange(r.id)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  range === r.id
                    ? 'bg-white text-[#172B3A] font-semibold shadow-[0_1px_2px_rgba(23,43,58,0.06)]'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E5EDF1]">
          {summaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="px-5 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                    {item.label}
                  </span>
                  <Icon className={`w-4 h-4 ${item.tone}`} />
                </div>
                <p className="text-2xl font-semibold text-[#172B3A] tabular-nums mt-1.5">
                  {item.value}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">{item.meta}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Charts Row 1: Historical Trend + Priority Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="mb-4">
            <h4 className="text-[13.5px] font-semibold text-[#172B3A]">
              Historical Alert Volume &amp; Resolution Trend
            </h4>
            <p className="text-[11.5px] text-[#64748B]">
              Total raised vs. resolved alerts over selected {range.toUpperCase()} period
            </p>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.trendBuckets} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total Alerts"
                  stroke="#172B3A"
                  fill="#172B3A"
                  fillOpacity={0.08}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#16A37A"
                  fill="#16A37A"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="mb-4">
            <h4 className="text-[13.5px] font-semibold text-[#172B3A]">
              Alerts by Priority Level
            </h4>
            <p className="text-[11.5px] text-[#64748B]">
              Severity distribution across the active reporting window
            </p>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.byPriority} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomChartTooltip />} />
                <Bar dataKey="count" name="Alerts" radius={[6, 6, 0, 0]} maxBarSize={44}>
                  {analytics.byPriority.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Category & Department Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="mb-4">
            <h4 className="text-[13.5px] font-semibold text-[#172B3A]">
              Alerts by Clinical Category
            </h4>
            <p className="text-[11.5px] text-[#64748B]">
              Incident frequency by monitored clinical category
            </p>
          </div>
          {analytics.byCategory.length === 0 ? (
            <p className="text-xs text-[#94A3B8] py-12 text-center">No category data for selected timeframe.</p>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.byCategory}
                  layout="vertical"
                  margin={{ top: 4, right: 18, left: 24, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={145}
                    tick={{ fill: '#172B3A', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Bar dataKey="count" name="Alerts" fill="#147F80" radius={[0, 6, 6, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="mb-4">
            <h4 className="text-[13.5px] font-semibold text-[#172B3A]">
              Alerts by Department
            </h4>
            <p className="text-[11.5px] text-[#64748B]">
              Clinical alert load distribution per hospital unit
            </p>
          </div>
          {analytics.byDepartment.length === 0 ? (
            <p className="text-xs text-[#94A3B8] py-12 text-center">No departmental data in this range.</p>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.byDepartment} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                  <XAxis dataKey="department" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Bar dataKey="count" name="Alerts" radius={[6, 6, 0, 0]} maxBarSize={40}>
                    {analytics.byDepartment.map((entry, idx) => (
                      <Cell key={entry.department} fill={DEPT_COLORS[idx % DEPT_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Staff / Physician Response Performance Table */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFCFD]">
          <h4 className="text-[13.5px] font-semibold text-[#172B3A]">
            Physician Clinical Alert Response Workload
          </h4>
          <p className="text-xs text-[#64748B] mt-0.5">
            Assigned, acknowledged, resolved, and currently active alert volume per attending physician
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5EDF1] bg-[#F7F9FA] text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                <th className="py-2.5 px-5">Attending Physician</th>
                <th className="py-2.5 px-4">Department</th>
                <th className="py-2.5 px-4 text-right">Assigned</th>
                <th className="py-2.5 px-4 text-right">Acknowledged</th>
                <th className="py-2.5 px-4 text-right">Resolved</th>
                <th className="py-2.5 px-5 text-right">Active Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F7] text-xs">
              {analytics.physicianStats.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#64748B]">
                    No physician-assigned alert data available in this period.
                  </td>
                </tr>
              ) : (
                analytics.physicianStats.map((row) => (
                  <tr key={row.doctorId} className="hover:bg-[#FAFCFD]">
                    <td className="py-3 px-5 font-semibold text-[#172B3A]">{row.doctorName}</td>
                    <td className="py-3 px-4 text-[#64748B]">{row.department}</td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#172B3A]">
                      {row.assigned}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[#B45309] font-medium">
                      {row.acknowledged}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[#16A37A] font-medium">
                      {row.resolved}
                    </td>
                    <td className="py-3 px-5 text-right tabular-nums font-semibold text-[#DC2626]">
                      {row.active}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
