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
import { ArrowRight, Play, Stethoscope } from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import { formatDate } from '../../../utils/formatters';

function OpTooltip({ active, payload, label }) {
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

const QUEUE_STATUS_COLORS = {
  Registered: '#172B3A',
  Waiting: '#E5A329',
  Called: '#D97706',
  'In Consultation': '#4285C5',
  Completed: '#16A37A',
  Referred: '#147F80',
};

/**
 * Outpatient Services Overview with daily OP volume trend, queue breakdown,
 * department consultations chart, and live next-patient consultation panel.
 */
export default function OPOverviewTab({
  opVisits = [],
  todayStr,
  getPatientById,
  getDoctorById,
  onOpenQueue,
  onStartConsultation,
}) {
  const dailyVisitsSeries = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = dayjs(todayStr).subtract(6 - i, 'day');
      const iso = d.format('YYYY-MM-DD');
      const dayVisits = opVisits.filter((v) => v.visitDate === iso);
      return {
        label: d.format('DD MMM'),
        total: dayVisits.length,
        completed: dayVisits.filter((v) => v.status === 'Completed').length,
      };
    });
  }, [opVisits, todayStr]);

  const queueDist = useMemo(() => {
    const statuses = [
      'Registered',
      'Waiting',
      'Called',
      'In Consultation',
      'Completed',
      'Referred',
    ];
    return statuses
      .map((s) => ({
        status: s,
        count: opVisits.filter((v) => v.status === s).length,
        fill: QUEUE_STATUS_COLORS[s] || '#64748B',
      }))
      .filter((d) => d.count > 0);
  }, [opVisits]);

  const deptSeries = useMemo(() => {
    const map = {};
    opVisits.forEach((v) => {
      const k = v.department || 'General Medicine';
      map[k] = (map[k] || 0) + 1;
    });
    return Object.entries(map)
      .map(([department, count]) => ({
        department: department === 'General Medicine' ? 'Gen Medicine' : department,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [opVisits]);

  const activeQueuePreview = useMemo(
    () =>
      opVisits
        .filter((v) => v.status !== 'Completed' && v.status !== 'Referred')
        .slice(0, 6),
    [opVisits]
  );

  return (
    <div className="space-y-5">
      {/* Row 1: Daily Visits + Queue Status Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-7 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="mb-4">
            <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
              Daily Outpatient Visit Trend
            </h2>
            <p className="text-xs text-[#64748B]">
              Outpatient registrations vs. completed consultations over the last 7 days ({formatDate(todayStr)})
            </p>
          </div>
          <div className="h-[235px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyVisitsSeries} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<OpTooltip />} />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total Visits"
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

        <section className="xl:col-span-5 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="mb-4">
            <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
              OP Queue Distribution
            </h2>
            <p className="text-xs text-[#64748B]">
              Active outpatient pipeline across clinical consultation stages
            </p>
          </div>
          <div className="h-[235px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={queueDist} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="status" tick={{ fill: '#64748B', fontSize: 10.5 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<OpTooltip />} />
                <Bar dataKey="count" name="Patients" radius={[6, 6, 0, 0]} maxBarSize={38}>
                  {queueDist.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 2: Department Consultations + Active OP Queue Snapshot */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-5 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="mb-4">
            <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
              Department-Wise Consultations
            </h2>
            <p className="text-xs text-[#64748B]">
              Outpatient encounter concentration by medical specialty
            </p>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={deptSeries}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="department"
                  width={100}
                  tick={{ fill: '#172B3A', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<OpTooltip />} />
                <Bar dataKey="count" name="Consultations" fill="#147F80" radius={[0, 6, 6, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="xl:col-span-7 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
                Live Outpatient Floor Snapshot ({activeQueuePreview.length})
              </h2>
              <p className="text-xs text-[#64748B]">
                Patients waiting, called, or currently in consultation rooms
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenQueue}
              className="text-xs font-semibold text-[#147F80] hover:underline inline-flex items-center gap-1"
            >
              Manage Full Queue <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#F1F5F7] flex-1">
            {activeQueuePreview.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#64748B]">
                No patients waiting in the OP queue.
              </div>
            ) : (
              activeQueuePreview.map((v, idx) => {
                const pat = getPatientById(v.patientId);
                const doc = getDoctorById(v.doctorId);
                const qLabel = v.queueNumber || `Q-${String(idx + 1).padStart(2, '0')}`;
                return (
                  <div
                    key={v.id}
                    className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-[#FAFBFC]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#147F80] bg-[#F0FDFA] border border-[#CCFBF1] px-2 py-0.5 rounded tabular-nums">
                        {qLabel}
                      </span>
                      <Avatar name={pat?.fullName || v.patientId} src={pat?.photo} size="xs" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#172B3A] truncate">
                          {pat?.fullName || v.patientId}{' '}
                          <span className="font-mono text-[11px] font-normal text-[#64748B]">
                            ({v.opNumber})
                          </span>
                        </p>
                        <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1 truncate">
                          <Stethoscope className="w-3 h-3 text-[#147F80]" />
                          {doc?.name || v.doctorId} &middot; {v.department}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge status={v.status} />
                      <Button
                        size="xs"
                        variant={v.status === 'In Consultation' ? 'primary' : 'secondary'}
                        icon={Play}
                        onClick={() => onStartConsultation(v)}
                      >
                        {v.status === 'In Consultation' ? 'Open Consult' : 'Start Consult'}
                      </Button>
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
