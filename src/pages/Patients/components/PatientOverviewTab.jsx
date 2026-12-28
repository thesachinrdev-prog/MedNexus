import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import { AdminSegmentedTabs } from '../../../modules/admin/components/AdminUI';
import { calculateAge, formatDate } from '../../../utils/formatters';

function RegistryTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-[#172B3A] border border-[#2A4559] px-3 py-2 shadow-lg text-white text-xs">
      {label && <p className="text-[#CBD5E1] font-medium mb-1">{label}</p>}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#E2E8F0]">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-semibold tabular-nums">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Clean Cohort & Clinical Trends Overview.
 */
export default function PatientOverviewTab({
  patients,
  appointments,
  opVisits,
  admissions,
  analyticsData,
  dateRange,
  onDateRangeChange,
  getPatientById,
  getDoctorById,
  onOpenProfile,
}) {
  const summary = useMemo(() => {
    const ages = patients
      .map((p) => Number(calculateAge(p.dob)))
      .filter((n) => Number.isFinite(n) && n >= 0);
    const avgAge = ages.length ? Math.round(ages.reduce((s, a) => s + a, 0) / ages.length) : 0;
    const elevatedCare = patients.filter((p) => p.carePriority && p.carePriority !== 'NORMAL').length;
    const activeIp = admissions.filter((a) => a.status !== 'Discharged').length;
    const totalEncounters = appointments.length + opVisits.length;
    return { avgAge, elevatedCare, activeIp, totalEncounters };
  }, [patients, appointments, opVisits, admissions]);

  return (
    <div className="space-y-5">
      {/* Cohort Summary + Encounter Velocity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-4 bg-white rounded-xl border border-[#E5EDF1] p-5 flex flex-col justify-between space-y-5">
          <div>
            <h3 className="font-display text-[17px] font-semibold text-[#172B3A]">
              Clinical Population Profile
            </h3>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              Aggregated cohort summary across registered patients
            </p>

            <div className="mt-4 grid grid-cols-2 gap-y-4 gap-x-4 pt-4 border-t border-[#F1F5F7]">
              <div>
                <p className="text-[12px] text-[#64748B]">Encounters</p>
                <p className="font-display text-[26px] font-bold text-[#172B3A] tabular-nums leading-tight mt-0.5">
                  {summary.totalEncounters}
                </p>
                <p className="text-[12px] text-[#64748B]">
                  {opVisits.length} OP &middot; {appointments.length} Apts
                </p>
              </div>
              <div>
                <p className="text-[12px] text-[#64748B]">Elevated Care</p>
                <p className="font-display text-[26px] font-bold text-[#DC5353] tabular-nums leading-tight mt-0.5">
                  {summary.elevatedCare}
                </p>
                <p className="text-[12px] text-[#64748B]">Priority flagged</p>
              </div>
              <div>
                <p className="text-[12px] text-[#64748B]">Active Inpatients</p>
                <p className="font-display text-[26px] font-bold text-[#147F80] tabular-nums leading-tight mt-0.5">
                  {summary.activeIp}
                </p>
                <p className="text-[12px] text-[#64748B]">Current ward stays</p>
              </div>
              <div>
                <p className="text-[12px] text-[#64748B]">Average Age</p>
                <p className="font-display text-[26px] font-bold text-[#172B3A] tabular-nums leading-tight mt-0.5">
                  {summary.avgAge}{' '}
                  <span className="text-[13px] font-normal text-[#64748B]">yrs</span>
                </p>
                <p className="text-[12px] text-[#64748B]">{patients.length} profiles</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5EDF1] space-y-3">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-semibold text-[#172B3A]">Care Setting Breakdown</span>
              <span className="text-[#64748B] tabular-nums">{patients.length} total</span>
            </div>

            <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#F1F5F7]">
              {analyticsData.cohortSplit.map((seg) => {
                const pct = patients.length ? (seg.value / patients.length) * 100 : 0;
                return (
                  <div
                    key={seg.name}
                    style={{ width: `${pct}%`, backgroundColor: seg.color }}
                    title={`${seg.name}: ${seg.value}`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2 text-[12.5px]">
              {analyticsData.cohortSplit.map((seg) => {
                const pct = patients.length ? Math.round((seg.value / patients.length) * 100) : 0;
                return (
                  <div key={seg.name} className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[#64748B]">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      {seg.name}
                    </span>
                    <span className="font-semibold text-[#172B3A] tabular-nums">
                      {seg.value}{' '}
                      <span className="text-[11.5px] font-normal text-[#64748B]">({pct}%)</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="xl:col-span-8 bg-white rounded-xl border border-[#E5EDF1] p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <h3 className="font-display text-[17px] font-semibold text-[#172B3A]">
                Registration &amp; Clinical Encounter Velocity
              </h3>
              <p className="text-[12.5px] text-[#64748B] mt-0.5">
                Patient registrations compared with outpatient visits &amp; appointments
              </p>
            </div>
            {onDateRangeChange && (
              <AdminSegmentedTabs
                layoutId="patients-range-tabs"
                value={dateRange}
                onChange={onDateRangeChange}
                options={[
                  { id: '7d', label: '7D' },
                  { id: '30d', label: '30D' },
                  { id: '6m', label: '6M' },
                  { id: 'all', label: 'All' },
                ]}
              />
            )}
          </div>

          <div className="h-[265px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={analyticsData.regTrends}
                margin={{ top: 8, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="patLivingTeal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#147F80" stopOpacity={0.16} />
                    <stop offset="95%" stopColor="#147F80" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF2F5" vertical={false} />
                <XAxis
                  dataKey="month"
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
                <Tooltip content={<RegistryTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="newRegistrations"
                  name="New Registrations"
                  stroke="#172B3A"
                  strokeWidth={2}
                  fillOpacity={0}
                />
                <Area
                  type="monotone"
                  dataKey="appointmentsAndOp"
                  name="OP & Appointments"
                  stroke="#147F80"
                  strokeWidth={2.2}
                  fill="url(#patLivingTeal)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Unified 3-Column Clinical Activity Strip */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#E5EDF1] overflow-hidden">
        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[14.5px] font-semibold text-[#172B3A]">Recent Registrations</h3>
            <span className="text-[12px] text-[#64748B]">Latest 5</span>
          </div>
          {analyticsData.recentRegistrations.length === 0 ? (
            <p className="text-[12.5px] text-[#64748B] py-4">No recent registrations.</p>
          ) : (
            <div className="divide-y divide-[#F1F5F7]">
              {analyticsData.recentRegistrations.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenProfile(p.id)}
                  className="group w-full py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFBFC]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={p.fullName} src={p.photo} size="xs" />
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#172B3A] group-hover:text-[#147F80] truncate">
                        {p.fullName}
                      </p>
                      <p className="text-[12px] text-[#64748B]">
                        {p.id} &middot; {formatDate(p.registrationDate || p.registeredDate)}
                      </p>
                    </div>
                  </div>
                  <Badge status={p.status} showDot={false} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[14.5px] font-semibold text-[#172B3A]">Upcoming Appointments</h3>
            <span className="text-[12px] text-[#64748B]">Scheduled</span>
          </div>
          {analyticsData.upcomingAppointments.length === 0 ? (
            <p className="text-[12.5px] text-[#64748B] py-4">No upcoming appointments.</p>
          ) : (
            <div className="divide-y divide-[#F1F5F7]">
              {analyticsData.upcomingAppointments.map((a) => {
                const pat = getPatientById(a.patientId);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => onOpenProfile(a.patientId)}
                    className="group w-full py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFBFC]"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#172B3A] group-hover:text-[#147F80] truncate">
                        {pat?.fullName || a.patientId}
                      </p>
                      <p className="text-[12px] text-[#64748B] truncate">
                        {getDoctorById(a.doctorId)?.name || a.doctorId} &middot; {a.department}
                      </p>
                    </div>
                    <span className="font-mono text-[12px] font-semibold text-[#147F80] shrink-0">
                      {a.timeSlot}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[14.5px] font-semibold text-[#172B3A]">Latest Clinical Notes</h3>
            <span className="text-[12px] text-[#64748B]">OP Encounters</span>
          </div>
          {analyticsData.recentMedicalRecords.length === 0 ? (
            <p className="text-[12.5px] text-[#64748B] py-4">No recent clinical records.</p>
          ) : (
            <div className="divide-y divide-[#F1F5F7]">
              {analyticsData.recentMedicalRecords.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onOpenProfile(v.patientId)}
                  className="group w-full py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFBFC]"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#172B3A] group-hover:text-[#147F80] truncate">
                      {getPatientById(v.patientId)?.fullName || v.patientId}
                    </p>
                    <p className="text-[12px] text-[#64748B] truncate">{v.diagnosis}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#147F80] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
