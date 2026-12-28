import React, { useMemo, useState } from 'react';
import { Calendar, Clock, Stethoscope } from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import { TIME_SLOTS } from '../../../data/mockData';
import { formatDate, formatINR } from '../../../utils/formatters';

/**
 * Interactive Doctor Schedules directory showing real-time slot occupancy,
 * physician availability, and clickable free consultation slots.
 */
export default function DoctorSchedulesTab({
  doctors = [],
  departments = [],
  appointments = [],
  todayStr,
  getPatientById,
  onBookSlot,
  onInspectAppointment,
}) {
  const [scheduleDate, setScheduleDate] = useState(todayStr);
  const [deptFilter, setDeptFilter] = useState('All');

  const filteredDoctors = useMemo(
    () =>
      doctors.filter((d) => deptFilter === 'All' || d.department === deptFilter),
    [doctors, deptFilter]
  );

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-[#E5EDF1] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-semibold text-[#172B3A] inline-flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-[#147F80]" />
            Physician Consultation Schedule Matrix
          </h2>
          <p className="text-xs text-[#64748B]">
            Inspect per-doctor slot saturation on {formatDate(scheduleDate, 'DD MMM YYYY')} and click any open slot to schedule immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#147F80]" />
            <input
              type="date"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
              aria-label="Schedule date"
              className="h-8 px-2.5 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter doctors by department"
            className="h-8 px-2.5 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {filteredDoctors.map((doc) => {
          const isOnLeave = doc.status === 'On Leave';
          const docDayApts = appointments.filter(
            (a) =>
              a.doctorId === doc.id &&
              a.date === scheduleDate &&
              a.status !== 'Cancelled'
          );
          const openSlotCount = isOnLeave
            ? 0
            : Math.max(0, TIME_SLOTS.length - docDayApts.length);

          return (
            <div
              key={doc.id}
              className="bg-white rounded-xl border border-[#E5EDF1] p-4 space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={doc.name} src={doc.photo} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[13.5px] font-semibold text-[#172B3A] truncate">
                        {doc.name}
                      </h3>
                      <Badge status={doc.status} />
                    </div>
                    <p className="text-xs text-[#64748B] truncate">
                      {doc.specialization} &middot; {doc.department} &middot;{' '}
                      {formatINR(doc.consultationFee)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs font-semibold text-[#172B3A] tabular-nums">
                    {openSlotCount}/{TIME_SLOTS.length} open
                  </p>
                  <p className="text-[10.5px] text-[#64748B] flex items-center justify-end gap-1 mt-0.5">
                    <Clock className="w-3 h-3" />
                    {doc.availability || 'Standard OPD'}
                  </p>
                </div>
              </div>

              {isOnLeave ? (
                <div className="rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] px-3 py-3 text-xs text-[#64748B]">
                  Physician currently marked <strong>On Leave</strong> — bookings blocked until status returns to Available / On Duty.
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {TIME_SLOTS.map((slot) => {
                    const booked = docDayApts.find((a) => a.timeSlot === slot);
                    if (booked) {
                      const pat = getPatientById(booked.patientId);
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => onInspectAppointment(booked)}
                          title={`${booked.id} · ${pat?.fullName || booked.patientId} (${booked.status})`}
                          className="px-2 py-1.5 rounded-lg border border-[#E5EDF1] bg-[#F7F9FA] hover:border-[#147F80]/50 text-left transition-colors"
                        >
                          <p className="font-mono text-[10px] font-semibold text-[#172B3A] tabular-nums">
                            {slot}
                          </p>
                          <p className="text-[10px] text-[#147F80] font-medium truncate">
                            {pat?.fullName?.split(' ')[0] || 'Booked'}
                          </p>
                        </button>
                      );
                    }
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() =>
                          onBookSlot?.({
                            date: scheduleDate,
                            timeSlot: slot,
                            doctorId: doc.id,
                            department: doc.department,
                          })
                        }
                        className="px-2 py-1.5 rounded-lg border border-[#CCFBF1] bg-[#F0FDFA]/50 hover:bg-[#147F80] hover:text-white hover:border-[#147F80] text-[#147F80] text-left transition-colors group"
                      >
                        <p className="font-mono text-[10px] font-semibold tabular-nums">
                          {slot}
                        </p>
                        <p className="text-[10px] opacity-80 group-hover:opacity-100">
                          Available
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
