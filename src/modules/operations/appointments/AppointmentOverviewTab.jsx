import React, { useMemo } from 'react';
import dayjs from 'dayjs';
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
import { Check, CheckCircle2, Calendar, ArrowRight, Eye } from 'lucide-react';
import Badge from '../../../components/common/Badge';
import Avatar from '../../../components/common/Avatar';
import { formatDate } from '../../../utils/formatters';

function ChartTooltipBox({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[#E5EDF1] rounded-lg px-3 py-2 shadow-sm text-xs">
      <p className="font-semibold text-[#172B3A] mb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 text-[#64748B]">
          <span>{entry.name}:</span>
          <span className="font-semibold text-[#172B3A] tabular-nums">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

const STATUS_BAR_COLORS = {
  Completed: '#16A37A',
  Confirmed: '#147F80',
  Upcoming: '#4285C5',
  Pending: '#E5A329',
  Cancelled: '#DC5353',
};

/**
 * Appointment Coordination Overview featuring meaningful operational trends
 * and live today's queue coordination.
 */
export default function AppointmentOverviewTab({
  appointments = [],
  todayStr,
  getPatientById,
  getDoctorById,
  onInspect,
  onUpdateStatus,
  onOpenCalendar,
  onOpenList,
}) {
  const dailyTrendData = useMemo(() => {
    const windowDays = [-4, -3, -2, -1, 0, 1, 2];
    return windowDays.map((offset) => {
      const d = dayjs(todayStr).add(offset, 'day');
      const iso = d.format('YYYY-MM-DD');
      const dayItems = appointments.filter((a) => a.date === iso);
      return {
        label: offset === 0 ? 'Today' : d.format('DD MMM'),
        total: dayItems.length,
        completed: dayItems.filter((a) => a.status === 'Completed').length,
        active: dayItems.filter(
          (a) => a.status === 'Upcoming' || a.status === 'Pending' || a.status === 'Confirmed'
        ).length,
      };
    });
  }, [appointments, todayStr]);

  const deptDistribution = useMemo(() => {
    const map = {};
    appointments.forEach((a) => {
      const key = a.department || 'General';
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map)
      .map(([department, count]) => ({
        department:
          department === 'General Medicine' ? 'Gen Medicine' : department,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [appointments]);

  const completionMix = useMemo(() => {
    const statuses = ['Completed', 'Confirmed', 'Upcoming', 'Pending', 'Cancelled'];
    return statuses
      .map((st) => ({
        status: st,
        count: appointments.filter((a) => a.status === st).length,
        fill: STATUS_BAR_COLORS[st],
      }))
      .filter((s) => s.count > 0);
  }, [appointments]);

  const todaysQueue = useMemo(
    () =>
      appointments
        .filter((a) => a.date === todayStr && a.status !== 'Cancelled')
        .sort((a, b) => String(a.timeSlot || '').localeCompare(String(b.timeSlot || '')))
        .slice(0, 7),
    [appointments, todayStr]
  );

  return (
    <div className="space-y-5">
      {/* Row 1: Daily Trend + Completion Status */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-7 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
                Daily Appointment Volume &amp; Completion Trend
              </h2>
              <p className="text-xs text-[#64748B]">
                7-day operational window centered around {formatDate(todayStr)}
              </p>
            </div>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrendData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltipBox />} />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total Scheduled"
                  stroke="#172B3A"
                  fill="#172B3A"
                  fillOpacity={0.08}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#147F80"
                  fill="#147F80"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="xl:col-span-5 bg-white rounded-xl border border-[#E5EDF1] p-5 flex flex-col justify-between">
          <div>
            <div className="mb-4">
              <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
                Appointment Completion Breakdown
              </h2>
              <p className="text-xs text-[#64748B]">
                Distribution across current consultation statuses
              </p>
            </div>

            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={completionMix} margin={{ top: 4, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                  <XAxis dataKey="status" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltipBox />} />
                  <Bar dataKey="count" name="Appointments" radius={[6, 6, 0, 0]} maxBarSize={38}>
                    {completionMix.map((entry) => (
                      <Cell key={entry.status} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 mt-3 border-t border-[#F1F5F7] flex items-center justify-between text-xs">
            <span className="text-[#64748B]">
              Total tracked slots: <strong className="text-[#172B3A] tabular-nums">{appointments.length}</strong>
            </span>
            <button
              type="button"
              onClick={onOpenList}
              className="font-semibold text-[#147F80] hover:underline inline-flex items-center gap-1"
            >
              Open Full Ledger <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>

      {/* Row 2: Department Load + Today's Live Appointments */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-5 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="mb-4">
            <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
              Department-Wise Consultations
            </h2>
            <p className="text-xs text-[#64748B]">
              Scheduled consultation distribution by clinical unit
            </p>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={deptDistribution}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="department"
                  width={105}
                  tick={{ fill: '#172B3A', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltipBox />} />
                <Bar dataKey="count" name="Appointments" fill="#147F80" radius={[0, 6, 6, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="xl:col-span-7 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
                Today&apos;s Consultation Coordination ({todaysQueue.length})
              </h2>
              <p className="text-xs text-[#64748B]">
                Live schedule for {formatDate(todayStr, 'dddd, DD MMM YYYY')}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCalendar}
              className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-xs font-medium text-[#172B3A] inline-flex items-center gap-1.5"
            >
              <Calendar className="w-3.5 h-3.5 text-[#147F80]" />
              Calendar View
            </button>
          </div>

          <div className="divide-y divide-[#F1F5F7] flex-1">
            {todaysQueue.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#64748B]">
                No appointments remaining on today&apos;s schedule.
              </div>
            ) : (
              todaysQueue.map((apt) => {
                const pat = getPatientById(apt.patientId);
                const doc = getDoctorById(apt.doctorId);
                return (
                  <div
                    key={apt.id}
                    onClick={() => onInspect(apt)}
                    className="px-5 py-3 hover:bg-[#FAFBFC] cursor-pointer transition-colors flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-[11.5px] font-semibold text-[#147F80] bg-[#F0FDFA] border border-[#CCFBF1] px-2 py-0.5 rounded tabular-nums shrink-0">
                        {apt.timeSlot}
                      </span>
                      <Avatar name={pat?.fullName || apt.patientId} src={pat?.photo} size="xs" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#172B3A] truncate">
                          {pat?.fullName || apt.patientId}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {doc?.name || apt.doctorId} &middot; {apt.department} &middot; {apt.type}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-1.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Badge status={apt.status} />
                      {apt.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(apt.id, 'Confirmed')}
                          title="Confirm Appointment"
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#16A37A] hover:bg-[#ECFDF5]"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(apt.id, 'Completed')}
                          title="Complete Consultation"
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#16A37A] hover:bg-[#ECFDF5]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onInspect(apt)}
                        title="View Appointment"
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
