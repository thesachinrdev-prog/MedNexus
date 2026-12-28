import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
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
  Legend,
} from 'recharts';
import { Users, IndianRupee, BedDouble, Activity } from 'lucide-react';
import { AdminSegmentedTabs } from '../AdminUI';
import { CommandChartTooltip, RangePills } from './ChartTooltip';
import {
  buildPatientActivitySeries,
  buildRevenueSeries,
  buildBedOccupancySeries,
  formatINR,
} from '../../utils/dashboardData';
import { EASE_OUT } from '../../../../utils/motion';

const METRIC_TABS = [
  { id: 'patients', label: 'Patient Activity', icon: Users },
  { id: 'revenue', label: 'Revenue Performance', icon: IndianRupee },
  { id: 'beds', label: 'Bed Occupancy', icon: BedDouble },
];

const RANGE_OPTIONS = [
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
  { id: '90d', label: '90D' },
];

export default function HospitalPerformance({
  admissions = [],
  patients = [],
  invoices = [],
  beds = [],
  wardBreakdown = [],
}) {
  const [activeTab, setActiveTab] = useState('patients');
  const [range, setRange] = useState('7d');
  const shouldReduceMotion = useReducedMotion();

  const patientSeries = useMemo(
    () => buildPatientActivitySeries({ admissions, patients }, range),
    [admissions, patients, range]
  );

  const revenueSeries = useMemo(
    () => buildRevenueSeries(invoices, range),
    [invoices, range]
  );

  const bedSeries = useMemo(
    () => buildBedOccupancySeries({ beds, admissions }, range),
    [beds, admissions, range]
  );

  const hasChartData = useMemo(() => {
    if (activeTab === 'patients') {
      return patientSeries.some(
        (d) => (d.admissions || 0) + (d.discharges || 0) + (d.registrations || 0) > 0
      );
    }
    if (activeTab === 'revenue') {
      return revenueSeries.some((d) => (d.billed || 0) + (d.collected || 0) > 0);
    }
    return bedSeries.some((d) => (d.occupied || 0) + (d.available || 0) > 0);
  }, [activeTab, patientSeries, revenueSeries, bedSeries]);

  const summaryItems = useMemo(() => {
    if (activeTab === 'patients') {
      const adm = patientSeries.reduce((s, d) => s + (d.admissions || 0), 0);
      const dis = patientSeries.reduce((s, d) => s + (d.discharges || 0), 0);
      const reg = patientSeries.reduce((s, d) => s + (d.registrations || 0), 0);
      return [
        { label: 'Registrations', value: reg, dot: '#172B3A' },
        { label: 'Admissions', value: adm, dot: '#147F80' },
        { label: 'Discharges', value: dis, dot: '#159B76' },
      ];
    }
    if (activeTab === 'revenue') {
      const billed = revenueSeries.reduce((s, d) => s + (d.billed || 0), 0);
      const collected = revenueSeries.reduce((s, d) => s + (d.collected || 0), 0);
      const outstanding = revenueSeries.reduce((s, d) => s + (d.outstanding || 0), 0);
      return [
        { label: 'Collected', value: formatINR(collected), dot: '#159B76' },
        { label: 'Billed', value: formatINR(billed), dot: '#147F80' },
        { label: 'Outstanding', value: formatINR(outstanding), dot: '#D99A27' },
      ];
    }
    const totalBeds = beds.length || 36;
    const occ = beds.filter((b) => b.status === 'Occupied').length;
    const avail = beds.filter((b) => b.status === 'Available').length;
    const pct = totalBeds > 0 ? Math.round((occ / totalBeds) * 100) : 0;
    return [
      { label: 'Occupied', value: `${occ} beds`, dot: '#D99A27' },
      { label: 'Available', value: `${avail} beds`, dot: '#159B76' },
      { label: 'Utilization', value: `${pct}%`, dot: '#147F80' },
    ];
  }, [activeTab, patientSeries, revenueSeries, beds]);

  const subtitleByTab = {
    patients: 'Patient registrations, inpatient admissions, and completed discharges',
    revenue: 'Collected realization compared against billed revenue and outstanding balances',
    beds: 'Inpatient bed occupancy and available capacity across hospital wards',
  };

  return (
    <motion.section
      aria-label="Hospital Performance"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.24, delay: 0.08, ease: EASE_OUT }}
      className="h-full bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#E5EDF1] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-[18px] sm:text-[20px] font-semibold tracking-[-0.02em] text-[#172B3A]">
            Hospital Performance
          </h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5 truncate">
            {subtitleByTab[activeTab]}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <AdminSegmentedTabs
            layoutId="hospital-perf-metric"
            value={activeTab}
            onChange={setActiveTab}
            options={METRIC_TABS}
          />
          <RangePills value={range} onChange={setRange} options={RANGE_OPTIONS} />
        </div>
      </div>

      {/* Period Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E5EDF1] border-b border-[#E5EDF1] bg-[#F8FAFC]">
        {summaryItems.map((item) => (
          <div
            key={item.label}
            className="px-4 sm:px-5 py-2.5 flex items-center justify-between gap-2"
          >
            <span className="inline-flex items-center gap-2 text-[12px] font-medium text-[#64748B] truncate">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: item.dot }}
              />
              {item.label}
            </span>
            <span className="text-[13px] font-semibold text-[#172B3A] tabular-nums shrink-0">
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {/* Interactive Chart Canvas */}
      <div className="p-5 flex-1 flex flex-col justify-center">
        {!hasChartData ? (
          <div className="h-[275px] flex flex-col items-center justify-center text-center gap-2 text-[#64748B]">
            <Activity className="w-5 h-5 text-[#94A3B8]" />
            <p className="text-[13.5px] font-semibold text-[#172B3A]">
              No activity recorded in this window
            </p>
            <p className="text-[12.5px] max-w-xs">
              Select a wider date range or record clinical activity to view trends.
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeTab}-${range}`}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
            >
              {activeTab === 'patients' && (
                <div className="h-[280px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={patientSeries}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="perfTealFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#147F80" stopOpacity={0.16} />
                          <stop offset="95%" stopColor="#147F80" stopOpacity={0} />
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
                        allowDecimals={false}
                      />
                      <Tooltip content={<CommandChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                      <Area
                        type="monotone"
                        dataKey="registrations"
                        name="New Registrations"
                        stroke="#172B3A"
                        strokeWidth={2}
                        fillOpacity={0}
                        activeDot={{ r: 4 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="admissions"
                        name="Admissions"
                        stroke="#147F80"
                        strokeWidth={2.2}
                        fill="url(#perfTealFill)"
                        activeDot={{ r: 5 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="discharges"
                        name="Discharges"
                        stroke="#159B76"
                        strokeWidth={1.9}
                        fillOpacity={0}
                        strokeDasharray="4 3"
                        activeDot={{ r: 4 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              {activeTab === 'revenue' && (
                <div className="h-[280px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={revenueSeries}
                      margin={{ top: 10, right: 10, left: -4, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="perfEmeraldFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#159B76" stopOpacity={0.18} />
                          <stop offset="95%" stopColor="#159B76" stopOpacity={0} />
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
                      <Tooltip content={<CommandChartTooltip currency />} />
                      <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                      <Area
                        type="monotone"
                        dataKey="billed"
                        name="Billed Amount"
                        stroke="#147F80"
                        strokeWidth={2}
                        fillOpacity={0}
                        activeDot={{ r: 4 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="collected"
                        name="Collected Revenue"
                        stroke="#159B76"
                        strokeWidth={2.4}
                        fill="url(#perfEmeraldFill)"
                        activeDot={{ r: 5 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="outstanding"
                        name="Outstanding"
                        stroke="#D99A27"
                        strokeWidth={1.9}
                        fillOpacity={0}
                        strokeDasharray="4 3"
                        activeDot={{ r: 4 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              {activeTab === 'beds' && (
                <div className="space-y-4">
                  <div className="h-[220px] w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={bedSeries}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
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
                          allowDecimals={false}
                        />
                        <Tooltip content={<CommandChartTooltip />} />
                        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                        <Bar
                          dataKey="occupied"
                          name="Occupied Beds"
                          stackId="cap"
                          fill="#172B3A"
                          radius={[0, 0, 3, 3]}
                          barSize={24}
                        />
                        <Bar
                          dataKey="available"
                          name="Available Beds"
                          stackId="cap"
                          fill="#147F80"
                          radius={[3, 3, 0, 0]}
                          barSize={24}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {wardBreakdown.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-3 border-t border-[#E5EAF0]">
                      {wardBreakdown.map((w) => (
                        <div
                          key={w.ward}
                          className="p-2.5 rounded-lg bg-[#F7F9FB] border border-[#E5EAF0] space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-1 text-[12px]">
                            <span className="font-semibold text-[#172B3A] truncate">
                              {w.shortWard}
                            </span>
                            <span className="font-semibold text-[#147F80] tabular-nums">
                              {w.pct}%
                            </span>
                          </div>
                          <div className="h-1 w-full rounded-full bg-[#E5EAF0] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                w.pct >= 85
                                  ? 'bg-[#DC4545]'
                                  : w.pct >= 65
                                  ? 'bg-[#D99A27]'
                                  : 'bg-[#147F80]'
                              }`}
                              style={{ width: `${Math.max(4, w.pct)}%` }}
                            />
                          </div>
                          <p className="text-[11.5px] text-[#64748B] tabular-nums">
                            {w.occupied}/{w.total} beds
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </motion.section>
  );
}
