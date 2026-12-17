import React, { useMemo } from 'react';
import dayjs from 'dayjs';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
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
  IndianRupee,
  CalendarClock,
  Building2,
  Bed,
  Activity,
  BedDouble,
  Stethoscope,
} from 'lucide-react';
import { AdminSurface, AdminSegmentedTabs } from './AdminUI';
import { HISTORICAL_MONTHLY_TRENDS, DAILY_REVENUE_SERIES } from '../../../data/mockData';
import { formatINR } from '../../../utils/formatters';

const STATUS_COLORS = {
  Completed: '#16A37A',
  Upcoming: '#147F80',
  Pending: '#E5A23C',
  Cancelled: '#DC5555',
};

function ClinicalChartTooltip({ active, payload, label, valueFormatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[165px] rounded-xl border border-[#E5EDF1] bg-white px-3.5 py-2.5 shadow-[0_12px_30px_-8px_rgba(23,43,58,0.16)]">
      {label && (
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={`${entry.name}-${idx}`} className="flex items-center justify-between gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#64748B]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || entry.payload?.color || '#147F80' }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-[#172B3A] tabular-nums">
              {valueFormatter ? valueFormatter(entry.value, entry) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminAnalyticsCharts({
  range = '6m',
  onRangeChange,
  patients = [],
  doctors = [],
  appointments = [],
  admissions = [],
  opVisits = [],
  beds = [],
  invoices = [],
  departments = [],
}) {
  // 1. Patient Registration Trends (Smooth Area)
  const patientTrendData = useMemo(() => {
    const newThisMonth = patients.filter((p) =>
      dayjs(p.registrationDate || p.registeredDate).isSame(dayjs(), 'month')
    ).length;
    const base = [
      ...HISTORICAL_MONTHLY_TRENDS.map((m) => ({
        month: m.month,
        newPatients: m.newPatients,
        returningPatients: m.returningPatients,
      })),
      {
        month: dayjs().format('MMM'),
        newPatients: 54 + newThisMonth,
        returningPatients: 152 + Math.max(0, patients.length - 12),
      },
    ];
    if (range === '7d') return base.slice(-2);
    if (range === '30d') return base.slice(-3);
    return base;
  }, [patients, range]);

  // 2. Monthly Hospital Revenue (Interactive Line)
  const revenueLineData = useMemo(() => {
    const collectedThisMonth = invoices.reduce((s, inv) => s + (Number(inv.paidAmount) || 0), 0);
    if (range === '7d') {
      return DAILY_REVENUE_SERIES.map((d) => ({
        period: d.day,
        collected: d.revenue,
        target: d.target,
      }));
    }
    const series = [
      ...HISTORICAL_MONTHLY_TRENDS.map((m) => ({
        period: m.month,
        collected: m.revenue,
        target: Math.round(m.revenue * 0.94),
      })),
      {
        period: dayjs().format('MMM'),
        collected: collectedThisMonth,
        target: 660000,
      },
    ];
    return range === '30d' ? series.slice(-3) : series;
  }, [invoices, range]);

  // 3. Appointment Distribution (Donut)
  const appointmentDonut = useMemo(() => {
    const counts = { Completed: 0, Upcoming: 0, Pending: 0, Cancelled: 0 };
    appointments.forEach((a) => {
      if (counts[a.status] !== undefined) counts[a.status] += 1;
    });
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: STATUS_COLORS[name],
    }));
  }, [appointments]);

  // 4. Department-wise Patient Statistics (Horizontal Bar)
  const deptStatsData = useMemo(() => {
    const activeDepts = departments.filter((d) => d.active).slice(0, 6);
    return activeDepts.map((dept) => {
      const aptCount = appointments.filter((a) => a.department === dept.name).length;
      const opCount = opVisits.filter((v) => v.department === dept.name).length;
      const ipCount = admissions.filter((adm) => adm.department === dept.name).length;
      return {
        department: dept.name === 'General Medicine' ? 'Gen. Med' : dept.name === 'Emergency Medicine' ? 'Emergency' : dept.name,
        outpatient: aptCount + opCount,
        inpatient: ipCount,
      };
    });
  }, [departments, appointments, opVisits, admissions]);

  // 5. Bed Occupancy Analytics (Ward breakdown)
  const bedOccupancyData = useMemo(() => {
    const wards = ['General Ward', 'ICU', 'Private Ward', 'Semi-Private Ward', 'Emergency Ward'];
    return wards.map((ward) => {
      const wardBeds = beds.filter((b) => b.ward === ward);
      return {
        ward: ward.replace(' Ward', ''),
        occupied: wardBeds.filter((b) => b.status === 'Occupied').length,
        available: wardBeds.filter((b) => b.status === 'Available').length,
        reserved: wardBeds.filter((b) => b.status === 'Reserved' || b.status === 'Maintenance').length,
      };
    });
  }, [beds]);

  // 6. OP vs IP Patient Comparison
  const opVsIpData = useMemo(() => {
    const currentMonthOp = opVisits.length + appointments.filter((a) => a.status !== 'Cancelled').length;
    const currentMonthIp = admissions.length;
    const series = [
      ...HISTORICAL_MONTHLY_TRENDS.map((m) => ({
        month: m.month,
        opVisits: m.newPatients + m.returningPatients,
        ipAdmissions: m.admissions,
      })),
      {
        month: dayjs().format('MMM'),
        opVisits: 185 + currentMonthOp,
        ipAdmissions: 34 + currentMonthIp,
      },
    ];
    return range === '7d' ? series.slice(-2) : range === '30d' ? series.slice(-3) : series;
  }, [opVisits, appointments, admissions, range]);

  // 7. Monthly Admission and Discharge Trends
  const admissionDischargeData = useMemo(() => {
    const activeAdm = admissions.filter((a) => a.status !== 'Discharged').length;
    const dischargedAdm = admissions.filter((a) => a.status === 'Discharged').length;
    return [
      ...HISTORICAL_MONTHLY_TRENDS.map((m) => ({
        month: m.month,
        admissions: m.admissions,
        discharges: Math.max(20, m.admissions - 4),
      })),
      {
        month: dayjs().format('MMM'),
        admissions: 36 + activeAdm,
        discharges: 32 + dischargedAdm,
      },
    ];
  }, [admissions]);

  // 8. Doctor Consultation Statistics
  const doctorConsultData = useMemo(() => {
    return doctors.slice(0, 6).map((doc) => {
      const docApts = appointments.filter((a) => a.doctorId === doc.id);
      return {
        doctor: doc.name.replace(/^Dr\.\s*[A-Z]\.\s*/, 'Dr. '),
        completed: docApts.filter((a) => a.status === 'Completed').length,
        scheduled: docApts.filter((a) => a.status === 'Upcoming' || a.status === 'Pending').length,
      };
    });
  }, [doctors, appointments]);

  return (
    <div className="space-y-5">
      {/* Analytics Header Strip with Date Range Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-[#172B3A]">
            Hospital Intelligence & Visual Analytics
          </h2>
          <p className="text-[12.5px] text-[#64748B]">
            Synchronized real-time metrics across registrations, revenue, wards, OP/IP volume, and clinicians
          </p>
        </div>
        {onRangeChange && (
          <AdminSegmentedTabs
            layoutId="admin-analytics-range"
            value={range}
            onChange={onRangeChange}
            options={[
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: '6m', label: '6 Months' },
              { id: 'all', label: 'All Time' },
            ]}
          />
        )}
      </div>

      {/* Row 1: Patient Registration Trends (7) + Appointment Distribution (5) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <AdminSurface
          className="xl:col-span-7"
          icon={Users}
          title="Patient Registration Trends"
          subtitle="Monthly new patient intake vs. returning outpatient volume"
        >
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={patientTrendData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="admPatNew" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#147F80" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#147F80" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="admPatRet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A37A" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#16A37A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ClinicalChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="newPatients"
                  name="New Registrations"
                  stroke="#147F80"
                  strokeWidth={2.25}
                  fill="url(#admPatNew)"
                />
                <Area
                  type="monotone"
                  dataKey="returningPatients"
                  name="Returning Patients"
                  stroke="#16A37A"
                  strokeWidth={2}
                  fill="url(#admPatRet)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </AdminSurface>

        <AdminSurface
          className="xl:col-span-5"
          icon={CalendarClock}
          title="Appointment Distribution"
          subtitle={`Status mix across ${appointments.length} scheduled bookings`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4 h-full">
            <div className="h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={appointmentDonut}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {appointmentDonut.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ClinicalChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {appointmentDonut.map((item) => {
                const pct = appointments.length ? Math.round((item.value / appointments.length) * 100) : 0;
                return (
                  <div
                    key={item.name}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1]"
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-[#172B3A]">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <span className="text-xs font-semibold text-[#172B3A] tabular-nums">
                      {item.value} <span className="text-[11px] font-normal text-[#64748B]">({pct}%)</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </AdminSurface>
      </div>

      {/* Row 2: Monthly Hospital Revenue (6) + Department-wise Patient Statistics (6) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AdminSurface
          className="lg:col-span-6"
          icon={IndianRupee}
          title="Monthly Hospital Revenue"
          subtitle={range === '7d' ? 'Daily receipts vs daily target (INR)' : 'Collected hospital billing vs monthly benchmark (INR)'}
        >
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueLineData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip content={<ClinicalChartTooltip valueFormatter={(val) => formatINR(val)} />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="collected"
                  name="Collected Revenue"
                  stroke="#147F80"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#147F80', strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="Target Benchmark"
                  stroke="#94A3B8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </AdminSurface>

        <AdminSurface
          className="lg:col-span-6"
          icon={Building2}
          title="Department-wise Patient Statistics"
          subtitle="Outpatient visits & inpatient admissions across active clinical units"
        >
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptStatsData} layout="vertical" margin={{ top: 4, right: 18, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis
                  dataKey="department"
                  type="category"
                  width={84}
                  tick={{ fontSize: 11, fill: '#172B3A', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ClinicalChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="outpatient" name="Outpatients" fill="#147F80" radius={[0, 4, 4, 0]} barSize={10} />
                <Bar dataKey="inpatient" name="IP Admissions" fill="#E5A23C" radius={[0, 4, 4, 0]} barSize={10} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminSurface>
      </div>

      {/* Row 3: Bed Occupancy (4) + OP vs IP Comparison (4) + Admission & Discharge Trends (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AdminSurface
          className="lg:col-span-4"
          icon={Bed}
          title="Bed Occupancy Analytics"
          subtitle="Ward-wise live bed capacity"
        >
          <div className="h-[235px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bedOccupancyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="ward" tick={{ fontSize: 10.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<ClinicalChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="occupied" name="Occupied" stackId="bed" fill="#DC5555" barSize={18} />
                <Bar dataKey="reserved" name="Reserved/Maint" stackId="bed" fill="#E5A23C" barSize={18} />
                <Bar dataKey="available" name="Available" stackId="bed" fill="#16A37A" radius={[4, 4, 0, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminSurface>

        <AdminSurface
          className="lg:col-span-4"
          icon={Activity}
          title="OP vs IP Patient Comparison"
          subtitle="Ambulatory vs inpatient volume"
        >
          <div className="h-[235px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={opVsIpData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ClinicalChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="opVisits" name="OP Visits" fill="#147F80" radius={[4, 4, 0, 0]} barSize={14} />
                <Bar dataKey="ipAdmissions" name="IP Admissions" fill="#172B3A" radius={[4, 4, 0, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminSurface>

        <AdminSurface
          className="lg:col-span-4"
          icon={BedDouble}
          title="Admission & Discharge Trends"
          subtitle="Monthly inpatient turnover"
        >
          <div className="h-[235px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={admissionDischargeData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="admTrendIn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#147F80" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#147F80" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ClinicalChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="admissions" name="Admissions" stroke="#147F80" strokeWidth={2} fill="url(#admTrendIn)" />
                <Area type="monotone" dataKey="discharges" name="Discharges" stroke="#16A37A" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </AdminSurface>
      </div>

      {/* Row 4: Doctor Consultation Statistics (Full Width Clean Bar Chart) */}
      <AdminSurface
        icon={Stethoscope}
        title="Doctor Consultation Statistics"
        subtitle="Completed vs upcoming consultation workload across leading specialists"
      >
        <div className="h-[225px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={doctorConsultData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
              <XAxis dataKey="doctor" tick={{ fontSize: 11, fill: '#172B3A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<ClinicalChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="completed" name="Completed Consults" fill="#16A37A" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar dataKey="scheduled" name="Upcoming / Pending" fill="#147F80" radius={[4, 4, 0, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </AdminSurface>
    </div>
  );
}
