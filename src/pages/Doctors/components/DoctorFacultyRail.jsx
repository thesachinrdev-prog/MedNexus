import React, { useMemo } from 'react';
import { Building2, Clock } from 'lucide-react';

/**
 * Contextual sidebar rail visualizing department associations, specialist workload,
 * and OP duty coverage directly alongside the Medical Faculty directory.
 */
export default function DoctorFacultyRail({
  doctors = [],
  departments = [],
  appointments = [],
  admissions = [],
  deptFilter,
  onSelectDept,
  onOpenScheduleView,
}) {
  const deptStats = useMemo(() => {
    const items = departments
      .filter((d) => d.active)
      .map((d) => {
        const docs = doctors.filter((doc) => doc.department === d.name);
        const available = docs.filter((doc) => doc.status === 'Available').length;
        const activeApts = appointments.filter(
          (a) => a.department === d.name && a.status !== 'Cancelled' && a.status !== 'Completed'
        ).length;
        const activeIp = admissions.filter(
          (a) => a.department === d.name && a.status !== 'Discharged'
        ).length;
        return {
          name: d.name,
          doctorCount: docs.length,
          available,
          workload: activeApts + activeIp,
          activeApts,
          activeIp,
        };
      })
      .filter((x) => x.doctorCount > 0 || x.workload > 0);

    const maxWorkload = Math.max(1, ...items.map((i) => i.workload));
    return { items, maxWorkload };
  }, [departments, doctors, appointments, admissions]);

  const totalFeesAvg = useMemo(() => {
    if (!doctors.length) return 0;
    return Math.round(
      doctors.reduce((s, d) => s + (Number(d.consultationFee) || 0), 0) / doctors.length
    );
  }, [doctors]);

  return (
    <aside className="space-y-4">
      {/* Dark Navy Clinical Summary Accent Card */}
      <div className="rounded-xl bg-[#102630] text-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#5EEAD4]">
            Faculty Coverage
          </span>
          <span className="text-[11px] font-mono text-[#A6BBC0]">
            Avg Fee ₹{totalFeesAvg.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <p className="text-[22px] font-semibold leading-none tabular-nums">
              {doctors.filter((d) => d.status !== 'On Leave').length}
              <span className="text-xs font-normal text-[#A6BBC0]">/{doctors.length}</span>
            </p>
            <p className="text-[11px] text-[#A6BBC0] mt-1">Consultants active</p>
          </div>
          <div>
            <p className="text-[22px] font-semibold text-[#5EEAD4] leading-none tabular-nums">
              {deptStats.items.length}
            </p>
            <p className="text-[11px] text-[#A6BBC0] mt-1">Departments staffed</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenScheduleView}
          className="w-full h-8 rounded-lg bg-[#173540] hover:bg-[#1E4350] border border-white/10 text-[11.5px] font-medium text-[#DDF4EF] inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Clock className="w-3.5 h-3.5 text-[#5EEAD4]" />
          Open Weekly Schedule Matrix
        </button>
      </div>

      {/* Interactive Department Load Visualizer */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[12.5px] font-semibold text-[#172B3A] inline-flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-[#147F80]" />
            Department Workload
          </h3>
          {deptFilter !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectDept('All')}
              className="text-[11px] font-semibold text-[#147F80] hover:underline"
            >
              Show All
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {deptStats.items.map((dept) => {
            const active = deptFilter === dept.name;
            const widthPct = Math.max(8, Math.round((dept.workload / deptStats.maxWorkload) * 100));
            return (
              <button
                key={dept.name}
                type="button"
                onClick={() => onSelectDept(active ? 'All' : dept.name)}
                className={`w-full text-left p-2 rounded-lg border transition-colors space-y-1.5 ${
                  active
                    ? 'bg-[#F0FDFA] border-[#147F80]/45'
                    : 'bg-[#FAFBFC] border-transparent hover:border-[#E5EDF1]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`font-semibold truncate ${active ? 'text-[#147F80]' : 'text-[#172B3A]'}`}>
                    {dept.name}
                  </span>
                  <span className="text-[11px] text-[#64748B] tabular-nums shrink-0">
                    {dept.doctorCount} MD · {dept.workload} load
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E5EDF1] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${active ? 'bg-[#147F80]' : 'bg-[#172B3A]'}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
