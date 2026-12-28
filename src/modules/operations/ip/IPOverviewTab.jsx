import React, { useMemo } from 'react';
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
import { ArrowRight, Clock, LogOut } from 'lucide-react';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import {
  buildAdmissionDischargeSeries,
  computeBedKpis,
  computeWardMetrics,
} from '../../../utils/bedManagement';

function IpTooltip({ active, payload, label }) {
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

/**
 * Inpatient Coordination Overview with Recharts Ward Occupancy, Admission/Discharge Trends,
 * Bed Availability Breakdown, and actionable discharge/admission request queues.
 */
export default function IPOverviewTab({
  wards = [],
  beds = [],
  admissions = [],
  admissionRequests = [],
  getPatientById,
  onOpenTab,
  onInspectAdmission,
}) {
  const wardMetrics = useMemo(() => computeWardMetrics(wards, beds), [wards, beds]);
  const bedKpis = useMemo(() => computeBedKpis(beds), [beds]);
  const trendSeries = useMemo(() => buildAdmissionDischargeSeries(admissions, 7), [admissions]);

  const bedAvailabilityData = useMemo(
    () => [
      { status: 'Available', count: bedKpis.available, fill: '#16A37A' },
      { status: 'Occupied', count: bedKpis.occupied, fill: '#147F80' },
      { status: 'Reserved', count: bedKpis.reserved, fill: '#E5A329' },
      { status: 'Cleaning', count: bedKpis.cleaning, fill: '#4285C5' },
      { status: 'Maintenance', count: bedKpis.maintenance, fill: '#DC5353' },
    ],
    [bedKpis]
  );

  const pendingReqList = admissionRequests.filter((r) => r.status === 'Pending Bed');
  const readyDischarges = admissions.filter((a) => a.status === 'Ready for Discharge');

  return (
    <div className="space-y-5">
      {/* Row 1: Ward Occupancy + Admission/Discharge Trend */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-7 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
                Ward Capacity &amp; Occupancy Distribution
              </h2>
              <p className="text-xs text-[#64748B]">
                Occupied vs. available beds across active inpatient hospital wards ({bedKpis.occupancyRate}% hospital occupancy)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenTab?.('ward-beds')}
              className="text-xs font-semibold text-[#147F80] hover:underline inline-flex items-center gap-1"
            >
              Bed Allocation <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-[245px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardMetrics} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 10.5 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<IpTooltip />} />
                <Bar dataKey="occupied" name="Occupied Beds" stackId="a" fill="#172B3A" maxBarSize={38} />
                <Bar dataKey="available" name="Available Beds" stackId="a" fill="#147F80" radius={[5, 5, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="xl:col-span-5 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="mb-4">
            <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
              7-Day Admission &amp; Discharge Flow
            </h2>
            <p className="text-xs text-[#64748B]">
              Daily inpatient intakes versus completed ward discharges
            </p>
          </div>

          <div className="h-[245px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendSeries} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<IpTooltip />} />
                <Area
                  type="monotone"
                  dataKey="admissions"
                  name="Admissions"
                  stroke="#172B3A"
                  fill="#172B3A"
                  fillOpacity={0.08}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="discharges"
                  name="Discharges"
                  stroke="#16A37A"
                  fill="#16A37A"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 2: Bed Status Availability + Operational Action Queues */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-5 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="mb-4">
            <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
              Hospital Bed Availability Pool
            </h2>
            <p className="text-xs text-[#64748B]">
              Current bed inventory across readiness and turnover states ({bedKpis.total} total)
            </p>
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bedAvailabilityData} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                <XAxis dataKey="status" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<IpTooltip />} />
                <Bar dataKey="count" name="Beds" radius={[6, 6, 0, 0]} maxBarSize={36}>
                  {bedAvailabilityData.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="xl:col-span-7 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
                Admission &amp; Discharge Action Queue
              </h2>
              <p className="text-xs text-[#64748B]">
                Pending bed allocations ({pendingReqList.length}) and patients marked Ready for Discharge ({readyDischarges.length})
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="xs" variant="secondary" onClick={() => onOpenTab?.('admissions')}>
                Admissions
              </Button>
              <Button size="xs" variant="secondary" onClick={() => onOpenTab?.('discharges')}>
                Discharges
              </Button>
            </div>
          </div>

          <div className="divide-y divide-[#F1F5F7] flex-1">
            {pendingReqList.length === 0 && readyDischarges.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#64748B]">
                No pending admission requests or discharge clearances in queue.
              </div>
            ) : (
              <>
                {pendingReqList.map((req) => {
                  const pat = getPatientById(req.patientId);
                  return (
                    <div
                      key={req.id}
                      className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#FAFBFC]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-[#E5A329]" />
                          <span className="font-mono text-xs font-semibold text-[#147F80]">
                            {req.id}
                          </span>
                          <Badge status={req.priority} />
                        </div>
                        <p className="text-xs font-semibold text-[#172B3A] mt-0.5 truncate">
                          {pat?.fullName || req.patientId} &middot; Preferred: {req.preferredWard}
                        </p>
                      </div>
                      <Button size="xs" onClick={() => onOpenTab?.('admissions')}>
                        Allocate Bed
                      </Button>
                    </div>
                  );
                })}

                {readyDischarges.map((adm) => {
                  const pat = getPatientById(adm.patientId);
                  return (
                    <div
                      key={adm.id}
                      onClick={() => onInspectAdmission?.(adm)}
                      className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#FAFBFC] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <LogOut className="w-3.5 h-3.5 text-[#147F80]" />
                          <span className="font-mono text-xs font-semibold text-[#172B3A]">
                            {adm.id}
                          </span>
                          <Badge status={adm.status} />
                        </div>
                        <p className="text-xs font-semibold text-[#172B3A] mt-0.5 truncate">
                          {pat?.fullName || adm.patientId} &middot; {adm.ward} ({adm.bedNumber})
                        </p>
                      </div>
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenTab?.('discharges');
                        }}
                      >
                        Prepare Discharge
                      </Button>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
