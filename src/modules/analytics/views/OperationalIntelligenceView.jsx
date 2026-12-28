import React from 'react';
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
import {
  Users,
  CalendarClock,
  Stethoscope,
  Bed,
  FlaskConical,
  Pill,
  Activity,
} from 'lucide-react';
import {
  AnalyticsSurface,
  AnalyticsKpiCard,
  AnalyticsChartTooltip,
  AnalyticsEmptyState,
} from '../components/AnalyticsUI';
import { formatINR } from '../../../utils/finance';

export default function OperationalIntelligenceView({ operational, dateWindow }) {
  const { patients, appointments, doctors, beds, laboratory, pharmacy } = operational;

  const aptCompletionRate =
    appointments.total > 0
      ? Math.round((appointments.completed / appointments.total) * 1000) / 10
      : 0;

  return (
    <div className="space-y-6">
      {/* Top Operational KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <AnalyticsKpiCard
          index={0}
          label="Registered Patients"
          value={patients.totalRegistered}
          icon={Users}
          tone="teal"
          comparison={patients.delta}
          sublabel={`${patients.newInWindow} new • ${patients.returningCount} returning`}
        />
        <AnalyticsKpiCard
          index={1}
          label="OP / IP Encounters"
          value={patients.opCount + patients.ipCount}
          icon={Activity}
          tone="navy"
          sublabel={`OP: ${patients.opCount} unique • IP: ${patients.ipCount} unique`}
        />
        <AnalyticsKpiCard
          index={2}
          label="Appointments"
          value={appointments.total}
          icon={CalendarClock}
          tone="blue"
          comparison={appointments.delta}
          sublabel={`${aptCompletionRate}% completion (${appointments.completed}/${appointments.total})`}
        />
        <AnalyticsKpiCard
          index={3}
          label="Bed Occupancy (36 Beds)"
          value={beds.occupancyRate}
          suffix="%"
          icon={Bed}
          tone={beds.occupancyRate >= 85 ? 'amber' : 'emerald'}
          sublabel={`${beds.occupiedBeds}/${beds.totalBeds} occupied • ALOS ${beds.avgLengthOfStay}d`}
        />
        <AnalyticsKpiCard
          index={4}
          label="Lab & Pharmacy Volume"
          value={laboratory.total + pharmacy.dispenseTransactions}
          icon={FlaskConical}
          tone="emerald"
          sublabel={`Lab: ${laboratory.total} • Pharm Dispense: ${formatINR(pharmacy.salesTotal)}`}
        />
      </div>

      {/* Patient Registration Trends & Appointment Status Flows */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AnalyticsSurface
          className="lg:col-span-6"
          title="Patient Registration & Active Visitors"
          subtitle="Unique monthly registrations and active OP/appointment encounters"
          icon={Users}
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={patients.trend} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="patRegGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#147F80" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#147F80" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<AnalyticsChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="activeVisitors"
                  name="Active Unique Patients"
                  stroke="#147F80"
                  strokeWidth={2.2}
                  fill="url(#patRegGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="registrations"
                  name="New Registrations"
                  stroke="#172B3A"
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </AnalyticsSurface>

        <AnalyticsSurface
          className="lg:col-span-6"
          title="7-Day Appointment Flow"
          subtitle="Completed vs upcoming vs cancelled schedule breakdown"
          icon={CalendarClock}
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={appointments.trend} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<AnalyticsChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="completed" name="Completed" stackId="s" fill="#16A37A" />
                <Bar dataKey="upcoming" name="Upcoming / Pending" stackId="s" fill="#147F80" />
                <Bar dataKey="cancelled" name="Cancelled" stackId="s" fill="#DC5555" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AnalyticsSurface>
      </div>

      {/* Ward Bed Capacity (36 beds / 5 wards) & Department Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AnalyticsSurface
          className="lg:col-span-7"
          title="Ward Capacity & Live Bed Utilization"
          subtitle={`${beds.totalBeds} hospital beds across ${beds.wardMetrics.length} wards • Occupied: ${beds.occupiedBeds}, Available: ${beds.availableBeds}, Cleaning: ${beds.cleaningBeds}, Maint: ${beds.maintenanceBeds}`}
          icon={Bed}
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={beds.wardMetrics} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<AnalyticsChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="occupied" name="Occupied" stackId="b" fill="#172B3A" />
                <Bar dataKey="reserved" name="Reserved" stackId="b" fill="#3B82F6" />
                <Bar dataKey="cleaning" name="Cleaning" stackId="b" fill="#E5A23C" />
                <Bar dataKey="available" name="Available" stackId="b" fill="#147F80" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AnalyticsSurface>

        <AnalyticsSurface
          className="lg:col-span-5"
          title="Diagnostics & Pharmacy Snapshot"
          subtitle={`Window: ${dateWindow.label}`}
          icon={Pill}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-[10px] bg-[#F7F9FA] border border-[#E5EDF1]">
                <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#64748B]">Lab Requests</p>
                <p className="text-lg font-semibold text-[#172B3A] tabular-nums mt-1">{laboratory.total}</p>
                <p className="text-[11px] text-[#16A37A] mt-0.5">{laboratory.completed} completed</p>
              </div>
              <div className="p-3 rounded-[10px] bg-[#F7F9FA] border border-[#E5EDF1]">
                <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#64748B]">Lab Pending</p>
                <p className="text-lg font-semibold text-[#D99A35] tabular-nums mt-1">{laboratory.pending}</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">{laboratory.cancelled} cancelled</p>
              </div>
              <div className="p-3 rounded-[10px] bg-[#F7F9FA] border border-[#E5EDF1]">
                <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#64748B]">Pharm Sales</p>
                <p className="text-lg font-semibold text-[#147F80] tabular-nums mt-1">
                  {formatINR(pharmacy.salesTotal)}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">{pharmacy.totalOrders} Rx orders</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#172B3A] mb-2">
                Inventory Distribution by Drug Category
              </p>
              {pharmacy.categoryDistribution.length === 0 ? (
                <AnalyticsEmptyState message="No medicine catalog categories available." />
              ) : (
                <div className="space-y-2 max-h-[145px] overflow-y-auto pr-1">
                  {pharmacy.categoryDistribution.map((cat) => (
                    <div
                      key={cat.category}
                      className="flex items-center justify-between text-xs py-1.5 px-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]"
                    >
                      <span className="font-medium text-[#172B3A]">{cat.category}</span>
                      <span className="font-semibold text-[#147F80] tabular-nums">
                        {cat.count} SKUs
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </AnalyticsSurface>
      </div>

      {/* Doctor Clinical Workload Table */}
      <AnalyticsSurface
        title="Doctor Workload & Consultation Activity"
        subtitle={`${doctors.available} of ${doctors.total} specialists currently available • Factual encounter counts for ${dateWindow.label}`}
        icon={Stethoscope}
        noPadding
      >
        {doctors.byDoctor.length === 0 ? (
          <div className="p-6">
            <AnalyticsEmptyState message="No doctor records available." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E5EDF1] text-[11px] font-semibold uppercase tracking-[0.05em] text-[#64748B]">
                  <th className="py-2.5 px-4">Specialist</th>
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Appointments</th>
                  <th className="py-2.5 px-4 text-right">Completed</th>
                  <th className="py-2.5 px-4 text-right">OP Consultations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EDF1] text-[13px]">
                {doctors.byDoctor.map((doc) => (
                  <tr key={doc.id} className="hover:bg-[#FAFBFC]">
                    <td className="py-2.5 px-4 font-medium text-[#172B3A]">{doc.name}</td>
                    <td className="py-2.5 px-4 text-[#64748B]">{doc.department}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                          doc.status === 'Available'
                            ? 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]'
                            : 'bg-[#FFFBEB] text-[#D99A35] border-[#FDE68A]'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums font-medium text-[#172B3A]">
                      {doc.appointmentCount}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums text-[#16A37A] font-medium">
                      {doc.completedCount}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums text-[#147F80] font-medium">
                      {doc.consultationCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AnalyticsSurface>
    </div>
  );
}
