import React, { useMemo } from 'react';
import { Clock, CalendarOff, Users } from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';

/**
 * Right-side operational rail showing 24h shift windows and leave coverage watch
 * for the Staff Workforce workspace.
 */
export default function StaffShiftTimelineRail({
  staff = [],
  onSelectStaff,
  onSelectLeaveFilter,
}) {
  const shiftBuckets = useMemo(() => {
    const groups = [
      { id: 'Morning', label: 'Morning Shift', window: '07:00 AM – 03:00 PM', dot: 'bg-[#4285C5]', members: [] },
      { id: 'Day', label: 'Day Shift', window: '08:00 AM – 06:00 PM', dot: 'bg-[#16A37A]', members: [] },
      { id: 'Evening', label: 'Evening Shift', window: '02:00 PM – 10:00 PM', dot: 'bg-[#D97706]', members: [] },
      { id: 'Rotational', label: 'Night / Rotational', window: '24h Coverage', dot: 'bg-[#147F80]', members: [] },
    ];

    staff.forEach((m) => {
      const sh = String(m.shift || '').toLowerCase();
      if (sh.includes('morning')) groups[0].members.push(m);
      else if (sh.includes('evening')) groups[2].members.push(m);
      else if (sh.includes('night') || sh.includes('rotational')) groups[3].members.push(m);
      else groups[1].members.push(m);
    });

    return groups;
  }, [staff]);

  const onLeaveList = useMemo(
    () => staff.filter((m) => m.status === 'On Leave'),
    [staff]
  );

  return (
    <aside className="space-y-4">
      {/* Dark Navy Shift Roster Summary Card */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
        <div className="px-4 py-3.5 bg-[#102630] text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Clock className="w-4 h-4 text-[#5EEAD4] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-[13.5px] font-semibold truncate">Shift Coverage Windows</h3>
              <p className="text-[11px] text-[#A6BBC0] truncate">24-hour hospital allocation</p>
            </div>
          </div>
          <span className="font-mono text-[11px] font-semibold text-[#5EEAD4] tabular-nums">
            {staff.length} total
          </span>
        </div>

        <div className="divide-y divide-[#F1F5F7]">
          {shiftBuckets.map((bucket) => (
            <div key={bucket.id} className="p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${bucket.dot}`} />
                  <span className="text-xs font-semibold text-[#172B3A] truncate">
                    {bucket.label}
                  </span>
                </div>
                <span className="font-mono text-[11px] font-semibold text-[#147F80] tabular-nums shrink-0">
                  {bucket.members.length} staff
                </span>
              </div>

              <p className="text-[11px] text-[#64748B]">{bucket.window}</p>

              {bucket.members.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {bucket.members.slice(0, 4).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onSelectStaff(m)}
                      className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-[#F7F9FA] hover:bg-[#F0FDFA] border border-[#E5EDF1] hover:border-[#147F80]/40 text-[11px] font-medium text-[#172B3A] transition-colors"
                    >
                      <Avatar name={m.name} src={m.photo} size="xs" />
                      <span className="truncate max-w-[100px]">{m.name.split(' ').slice(-1)[0]}</span>
                    </button>
                  ))}
                  {bucket.members.length > 4 && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FAFBFC] border border-[#E5EDF1] text-[10.5px] font-medium text-[#64748B]">
                      +{bucket.members.length - 4} more
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Leave & Absence Watch */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[12.5px] font-semibold text-[#172B3A] inline-flex items-center gap-1.5">
            <CalendarOff className="w-3.5 h-3.5 text-[#D97706]" />
            Leave &amp; Relief Watch
          </h3>
          {onLeaveList.length > 0 && (
            <button
              type="button"
              onClick={onSelectLeaveFilter}
              className="text-[11px] font-semibold text-[#147F80] hover:underline"
            >
              Filter ({onLeaveList.length})
            </button>
          )}
        </div>

        {onLeaveList.length === 0 ? (
          <div className="py-3 text-xs text-[#64748B] inline-flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-[#16A37A]" />
            <span>100% active workforce coverage today.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {onLeaveList.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectStaff(m)}
                className="w-full p-2.5 rounded-lg bg-[#FFFBEB]/60 hover:bg-[#FFFBEB] border border-[#FDE68A] text-left flex items-center justify-between gap-2 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#172B3A] truncate">{m.name}</p>
                  <p className="text-[11px] text-[#B45309] truncate">
                    {m.role} · {m.department}
                  </p>
                </div>
                <Badge status={m.status} />
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
