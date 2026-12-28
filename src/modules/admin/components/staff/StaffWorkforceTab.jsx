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
import { Building2, Clock } from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';

/**
 * Department staffing distribution and shift roster overview built from real staff data.
 */
export default function StaffWorkforceTab({ staff = [], departments = [], onSelectStaff }) {
  const deptBreakdown = useMemo(() => {
    return departments
      .filter((d) => d.active)
      .map((d) => {
        const members = staff.filter((s) => s.department === d.name);
        return {
          department:
            d.name === 'General Medicine'
              ? 'Gen Med'
              : d.name === 'Emergency Medicine'
              ? 'Emergency'
              : d.name,
          onDuty: members.filter((m) => m.status === 'On Duty' || m.status === 'In Shift').length,
          total: members.length,
        };
      })
      .filter((item) => item.total > 0);
  }, [staff, departments]);

  const shiftGroups = useMemo(() => {
    const groups = {};
    staff.forEach((m) => {
      const key = m.shift || 'Unassigned';
      if (!groups[key]) groups[key] = [];
      groups[key].push(m);
    });
    return Object.entries(groups).sort((a, b) => b[1].length - a[1].length);
  }, [staff]);

  return (
    <div className="space-y-5">
      {/* Department Staffing Chart */}
      <div className="bg-white rounded-[12px] border border-[#E5EDF1] p-5 shadow-[0_1px_2px_rgba(23,43,58,0.03)]">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#4285C5] flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[14.5px] font-semibold text-[#172B3A]">
              Department Staffing &amp; Active Shift Coverage
            </h3>
            <p className="text-xs text-[#64748B]">
              Total assigned personnel vs. currently on-duty/in-shift staff per clinical unit
            </p>
          </div>
        </div>

        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deptBreakdown} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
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
              <Bar
                dataKey="total"
                name="Total Assigned Staff"
                fill="#172B3A"
                radius={[4, 4, 0, 0]}
                barSize={18}
              />
              <Bar
                dataKey="onDuty"
                name="On Duty / In Shift"
                fill="#16A37A"
                radius={[4, 4, 0, 0]}
                barSize={18}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Shift Roster Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {shiftGroups.map(([shiftName, members]) => (
          <div
            key={shiftName}
            className="bg-white rounded-[12px] border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Clock className="w-4 h-4 text-[#147F80] shrink-0" />
                <h4 className="text-xs font-semibold text-[#172B3A] truncate">{shiftName}</h4>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#F0FDFA] border border-[#CCFBF1] text-[10.5px] font-semibold text-[#147F80] shrink-0 tabular-nums">
                {members.length} Staff
              </span>
            </div>

            <div className="divide-y divide-[#F1F5F7]">
              {members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectStaff(m)}
                  className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F7F9FA] transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={m.name} src={m.photo} size="xs" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#172B3A] truncate">{m.name}</p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {m.role} · {m.department}
                      </p>
                    </div>
                  </div>
                  <Badge status={m.status} />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
