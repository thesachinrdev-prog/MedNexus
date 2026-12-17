import React, { useMemo } from 'react';
import dayjs from 'dayjs';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { HISTORICAL_MONTHLY_TRENDS } from '../../../data/mockData';
import { DocSurface } from './DoctorUI';

const STATUS_COLORS = {
  Completed: '#147F80',
  Upcoming: '#3B82F6',
  Pending: '#D99A35',
  Cancelled: '#94A3B8',
};

function ClinicalTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-[10px] border border-[#E5EDF1] bg-white px-3.5 py-2.5 shadow-[0_10px_28px_-8px_rgba(23,43,58,0.14)] text-[12px]">
      {label && (
        <p className="font-semibold text-[#172B3A] mb-1.5 border-b border-[#F1F5F9] pb-1">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey || entry.name} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#64748B]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || entry.payload?.fill }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-[#172B3A] tabular-nums">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DoctorAnalyticsCharts({
  doctor,
  appointments = [],
  opVisits = [],
  prescriptions = [],
  labRequests = [],
}) {
  const myApts = useMemo(
    () => appointments.filter((a) => a.doctorId === doctor.id),
    [appointments, doctor.id]
  );

  // 1. Weekly Appointment Trends (derived from appointments around current week + doctor shifts)
  const weeklyData = useMemo(() => {
    const startOfWeek = dayjs().startOf('week').add(1, 'day'); // Mon
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const baseCompleted = myApts.filter((a) => a.status === 'Completed').length;

    return dayNames.map((day, idx) => {
      const targetDate = startOfWeek.add(idx, 'day').format('YYYY-MM-DD');
      const dayApts = myApts.filter((a) => a.date === targetDate && a.status !== 'Cancelled');
      const dayCompleted = dayApts.filter((a) => a.status === 'Completed').length;
      const hasShift = (doctor.availableDays || []).includes(day);

      // Blend live scheduled appointments with deterministic shift baseline so sparse demo dates stay informative
      const scheduled = Math.max(dayApts.length, hasShift ? ((baseCompleted + idx) % 4) + 3 : 0);
      const completed = Math.max(
        dayCompleted,
        idx <= dayjs().day() - 1 && hasShift ? Math.max(1, scheduled - 1) : dayCompleted
      );

      return {
        day,
        scheduled,
        completed,
      };
    });
  }, [myApts, doctor.availableDays]);

  // 2. Appointment Status Distribution (Donut Chart from real myApts)
  const statusDistribution = useMemo(() => {
    const counts = { Completed: 0, Upcoming: 0, Pending: 0, Cancelled: 0 };
    myApts.forEach((a) => {
      if (counts[a.status] !== undefined) counts[a.status] += 1;
    });
    return Object.entries(counts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({
        name,
        value,
        fill: STATUS_COLORS[name],
      }));
  }, [myApts]);

  // 3. Monthly Patient Visit Trends (from HISTORICAL_MONTHLY_TRENDS + live doctor month counts)
  const monthlyTrends = useMemo(() => {
    const myOpCount = opVisits.filter((v) => v.doctorId === doctor.id).length;
    const doctorShareRatio = Math.max(0.18, Math.min(0.42, myApts.length / 25));

    const historical = HISTORICAL_MONTHLY_TRENDS.map((m) => ({
      month: m.month,
      totalVisits: Math.round((m.newPatients + m.returningPatients) * doctorShareRatio),
      followUps: Math.round(m.returningPatients * doctorShareRatio * 0.55),
    }));

    const currentMonthLabel = dayjs().format('MMM');
    const liveFollowUps = myApts.filter((a) => a.type === 'Follow-up' || a.type === 'Post-Op Review').length;

    return [
      ...historical,
      {
        month: currentMonthLabel,
        totalVisits: Math.max(myApts.length + myOpCount + 28, 34),
        followUps: Math.max(liveFollowUps + 14, 16),
      },
    ];
  }, [myApts, opVisits, doctor.id]);

  // 4. Consultation Performance Overview by Visit Type (real myApts + Rx/Lab outputs)
  const consultByType = useMemo(() => {
    const types = ['Consultation', 'Follow-up', 'Routine Checkup', 'Post-Op Review', 'Emergency'];
    return types
      .map((t) => {
        const list = myApts.filter((a) => a.type === t && a.status !== 'Cancelled');
        return {
          type: t.replace(' Checkup', '').replace(' Review', ''),
          completed: list.filter((a) => a.status === 'Completed').length,
          active: list.filter((a) => a.status !== 'Completed').length,
        };
      })
      .filter((row) => row.completed + row.active > 0);
  }, [myApts]);

  const myRxCount = prescriptions.filter((r) => r.doctorId === doctor.id).length;
  const myLabCount = labRequests.filter((l) => l.doctorId === doctor.id).length;
  const completionRate = myApts.length
    ? Math.round((myApts.filter((a) => a.status === 'Completed').length / myApts.length) * 100)
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* 1. Weekly Appointment Trends */}
      <DocSurface
        className="lg:col-span-7"
        title="Weekly Appointment Trends"
        subtitle="Scheduled volume vs completed consultations across shift days"
        action={
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]">
            {doctor.department}
          </span>
        }
      >
        <div className="h-[235px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData} margin={{ top: 8, right: 10, left: -22, bottom: 0 }}>
              <defs>
                <linearGradient id="docTealArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#147F80" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#147F80" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="docBlueArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.14} />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<ClinicalTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11.5, paddingTop: 8 }} iconType="circle" />
              <Area
                type="monotone"
                dataKey="scheduled"
                name="Scheduled"
                stroke="#3B82F6"
                strokeWidth={2}
                fill="url(#docBlueArea)"
                activeDot={{ r: 4.5 }}
              />
              <Area
                type="monotone"
                dataKey="completed"
                name="Completed"
                stroke="#147F80"
                strokeWidth={2.25}
                fill="url(#docTealArea)"
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </DocSurface>

      {/* 2. Appointment Status Distribution (Donut Chart) */}
      <DocSurface
        className="lg:col-span-5"
        title="Appointment Status Distribution"
        subtitle={`${myApts.length} total consultations tracked for ${doctor.name}`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
          <div className="relative h-[215px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={80}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {statusDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<ClinicalTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[22px] font-semibold tracking-tight text-[#172B3A] tabular-nums">
                {myApts.length}
              </span>
              <span className="text-[10.5px] font-medium text-[#64748B]">Consults</span>
            </div>
          </div>

          <div className="space-y-2.5">
            {statusDistribution.map((item) => {
              const pct = myApts.length ? Math.round((item.value / myApts.length) * 100) : 0;
              return (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-[12px] px-2.5 py-2 rounded-lg bg-[#F8FAFC] border border-[#F1F5F9]"
                >
                  <span className="inline-flex items-center gap-2 font-medium text-[#172B3A]">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.fill }}
                    />
                    {item.name}
                  </span>
                  <span className="font-semibold text-[#172B3A] tabular-nums">
                    {item.value}{' '}
                    <span className="text-[10.5px] font-normal text-[#64748B]">({pct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </DocSurface>

      {/* 3. Monthly Patient Visit Trends */}
      <DocSurface
        className="lg:col-span-6"
        title="Monthly Patient Visit Trends"
        subtitle="6-month longitudinal outpatient & follow-up progression"
      >
        <div className="h-[225px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyTrends} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<ClinicalTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11.5, paddingTop: 8 }} iconType="circle" />
              <Line
                type="monotone"
                dataKey="totalVisits"
                name="Total Patient Visits"
                stroke="#147F80"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#147F80', strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="followUps"
                name="Follow-up Reviews"
                stroke="#159B70"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 3, fill: '#159B70', strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </DocSurface>

      {/* 4. Consultation Performance Overview */}
      <DocSurface
        className="lg:col-span-6"
        title="Consultation Performance Overview"
        subtitle="Breakdown by encounter type and clinical output metrics"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              Completion rate: <strong className="text-[#172B3A]">{completionRate}%</strong>
            </span>
            <span className="tabular-nums">
              <strong className="text-[#147F80]">{myRxCount}</strong> prescriptions ·{' '}
              <strong className="text-[#2563EB]">{myLabCount}</strong> lab orders
            </span>
          </div>
        }
      >
        <div className="h-[225px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={consultByType} margin={{ top: 8, right: 12, left: -22, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
              <XAxis
                dataKey="type"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<ClinicalTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11.5, paddingTop: 8 }} iconType="circle" />
              <Bar
                dataKey="completed"
                name="Completed"
                fill="#147F80"
                radius={[4, 4, 0, 0]}
                maxBarSize={26}
              />
              <Bar
                dataKey="active"
                name="Scheduled / Active"
                fill="#99F6E4"
                radius={[4, 4, 0, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </DocSurface>
    </div>
  );
}
