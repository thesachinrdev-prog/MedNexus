import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarClock, ArrowRight } from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';

export default function UpcomingAppointments({ appointments = [] }) {
  const navigate = useNavigate();

  return (
    <section className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.04)] overflow-hidden flex flex-col">
      <div className="px-5 py-3.5 border-b border-[#E5EDF1] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <CalendarClock className="w-4 h-4 text-[#147F80] shrink-0" strokeWidth={2} />
          <div className="min-w-0">
            <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-[#172B3A] truncate">
              Upcoming Appointments
            </h2>
            <p className="text-[11.5px] text-[#64748B] truncate">
              Today&apos;s outpatient queue
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/appointments')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#147F80] hover:text-[#0F6B6C] transition-colors shrink-0"
        >
          View All <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {appointments.length === 0 ? (
        <div className="px-5 py-10 text-center text-xs text-[#64748B]">
          No appointments scheduled for today.
        </div>
      ) : (
        <div className="divide-y divide-[#F1F5F7]">
          {appointments.map((apt) => (
            <button
              key={apt.id}
              type="button"
              onClick={() => navigate('/admin/appointments')}
              className="w-full text-left px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#F7F9FA] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-[11px] font-semibold text-[#172B3A] bg-[#F7F9FA] border border-[#E5EDF1] px-2 py-0.5 rounded tabular-nums shrink-0">
                  {apt.timeSlot}
                </span>
                <Avatar name={apt.patientName} size="xs" />
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#172B3A] truncate">
                    {apt.patientName}
                  </p>
                  <p className="text-[11.5px] text-[#64748B] truncate">
                    {apt.doctorName} &middot; {apt.department}
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                <Badge status={apt.status} />
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
