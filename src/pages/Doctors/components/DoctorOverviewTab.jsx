import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Interactive Weekly OP Consultation Schedule Matrix & Department Workload Analysis.
 */
export default function DoctorOverviewTab({
  doctors,
  departments,
  appointments,
  admissions,
  onSelectDoctor,
}) {
  const deptAnalytics = useMemo(() => {
    return departments
      .filter((d) => d.active)
      .map((d) => {
        const deptDocs = doctors.filter((doc) => doc.department === d.name);
        const deptApts = appointments.filter(
          (a) => a.department === d.name && a.status !== 'Cancelled'
        ).length;
        const deptIp = admissions.filter(
          (a) => a.department === d.name && a.status !== 'Discharged'
        ).length;
        return {
          department:
            d.name === 'General Medicine'
              ? 'Gen Med'
              : d.name === 'Emergency Medicine'
              ? 'Emergency'
              : d.name,
          doctors: deptDocs.length,
          workload: deptApts + deptIp,
        };
      })
      .filter((item) => item.doctors > 0 || item.workload > 0);
  }, [departments, doctors, appointments, admissions]);

  return (
    <div className="space-y-5">
      {/* Weekly OP Day-by-Day Consultation Visualization Matrix */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5EDF1] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[15px] font-semibold text-[#172B3A]">
              Weekly Consultation Coverage Matrix
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              6-day outpatient duty blocks, consultation room allocation, and live availability
            </p>
          </div>
          <span className="text-xs font-medium text-[#64748B] tabular-nums">
            {doctors.length} Faculty Consultants
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5EDF1] bg-[#F7F9FA] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                <th className="px-5 py-2.5">Specialist</th>
                <th className="px-4 py-2.5">Department</th>
                <th className="px-4 py-2.5">Schedule Window</th>
                <th className="px-4 py-2.5">OP Days</th>
                <th className="px-4 py-2.5">Room</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F7] text-xs">
              {doctors.map((doc) => {
                const daysSet = new Set(
                  (doc.availableDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']).map((d) =>
                    String(d).slice(0, 3)
                  )
                );
                const room = doc.weeklySchedule?.[0]?.opRoom || 'OP-101';

                return (
                  <tr
                    key={doc.id}
                    onClick={() => onSelectDoctor(doc)}
                    className="hover:bg-[#FAFCFD] transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5 min-w-[200px]">
                        <Avatar name={doc.name} src={doc.photo} size="sm" />
                        <div>
                          <p className="font-semibold text-[#172B3A]">{doc.name}</p>
                          <p className="text-[11px] text-[#64748B]">{doc.specialization}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#172B3A] whitespace-nowrap">
                      {doc.department}
                    </td>
                    <td className="px-4 py-3 text-[#64748B] whitespace-nowrap">
                      {doc.availability}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {WEEK_DAYS.map((day) => {
                          const on = daysSet.has(day);
                          return (
                            <span
                              key={day}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                on
                                  ? 'bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]'
                                  : 'bg-[#F7F9FA] text-[#CBD5E1] border border-[#E5EDF1]'
                              }`}
                            >
                              {day[0]}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-mono text-[11px] font-semibold text-[#172B3A] bg-[#F7F9FA] border border-[#E5EDF1] px-2 py-0.5 rounded">
                        {room}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge status={doc.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Department Load Comparison Bar Chart */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-5 shadow-[0_1px_2px_rgba(23,43,58,0.03)]">
        <div className="mb-4">
          <h3 className="text-[14.5px] font-semibold text-[#172B3A]">
            Department Capacity vs. Active Workload
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Credentialed physicians vs. scheduled consultations and active inpatient load
          </p>
        </div>

        <div className="h-[245px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deptAnalytics} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDF2F5" vertical={false} />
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
                allowDecimals={false}
              />
              <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#E5EDF1', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="doctors" name="Specialists" fill="#172B3A" radius={[3, 3, 0, 0]} barSize={18} />
              <Bar dataKey="workload" name="Active Cases & Queue" fill="#147F80" radius={[3, 3, 0, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
