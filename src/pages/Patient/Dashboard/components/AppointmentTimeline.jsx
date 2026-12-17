import React from 'react';
import { Link } from 'react-router-dom';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';
import { formatDate } from '../../../../utils/formatters';

export default function AppointmentTimeline({ appointments = [], getDoctorById }) {
  const recentApts = [...appointments]
    .sort((a, b) => `${b.date}${b.timeSlot}`.localeCompare(`${a.date}${a.timeSlot}`))
    .slice(0, 4);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-[#172B3A]">Appointment Timeline</h2>
        <Link
          to="/patient/appointments"
          className="text-xs font-medium text-[#147F80] hover:underline"
        >
          Full History ({appointments.length})
        </Link>
      </div>

      {recentApts.length === 0 ? (
        <p className="text-xs text-[#64748B] py-4">No appointments logged yet.</p>
      ) : (
        <div className="divide-y divide-[#F1F6F9] border-t border-[#F1F6F9]">
          {recentApts.map((apt) => {
            const doc = getDoctorById(apt.doctorId);
            return (
              <div key={apt.id} className="py-3 flex items-center justify-between text-xs gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={doc?.name || apt.doctorId} src={doc?.photo} size="sm" />
                  <div className="min-w-0">
                    <p className="font-medium text-[#172B3A] truncate">
                      {doc?.name || apt.doctorId}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      {apt.type || 'Consultation'} · {apt.reason}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0 flex flex-col items-end gap-1">
                  <Badge status={apt.status} />
                  <span className="text-[11px] text-[#64748B] tabular-nums">
                    {formatDate(apt.date)} · {apt.timeSlot}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
