import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { CalendarDays, Clock } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import { TIME_SLOTS } from '../../../data/mockData';
import PageHeader from '../../../components/common/PageHeader';
import Badge from '../../../components/common/Badge';
import { DocPage, DocSurface } from '../components/DoctorUI';

export default function DoctorSchedulePage() {
  const [searchParams] = useSearchParams();
  const viewMode = searchParams.get('view');
  const isAvailabilityFocus = viewMode === 'availability';
  const { activeDoctorId } = useUser();
  const { doctors, appointments, getPatientById, updateDoctor } = useHospital();
  const doctor = doctors.find((d) => d.id === activeDoctorId) || doctors[0];
  const today = dayjs().format('YYYY-MM-DD');

  const todaysSlots = useMemo(() => {
    const myToday = appointments.filter(
      (a) => a.doctorId === doctor.id && a.date === today && a.status !== 'Cancelled'
    );
    return TIME_SLOTS.map((slot) => {
      const match = myToday.find((a) => a.timeSlot === slot);
      return {
        slot,
        appointment: match || null,
        patient: match ? getPatientById(match.patientId) : null,
      };
    });
  }, [appointments, doctor.id, today, getPatientById]);

  return (
    <DocPage>
      <PageHeader
        title={isAvailabilityFocus ? 'Clinical Duty & Slot Availability' : 'My Schedule'}
        subtitle={
          isAvailabilityFocus
            ? 'Manage live duty availability status and monitor open consultation slots for today.'
            : "Weekly outpatient shift timings, consultation rooms, and today's live slot occupancy."
        }
        actions={
          <select
            value={doctor.status}
            onChange={(e) => updateDoctor(doctor.id, { status: e.target.value })}
            className="h-9 px-3 text-[12px] font-medium bg-white border border-[#E5EDF1] rounded-[10px] text-[#172B3A]"
          >
            <option value="Available">Duty: Available</option>
            <option value="In Consultation">Duty: In Consultation</option>
            <option value="On Leave">Duty: On Leave</option>
          </select>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <DocSurface
          className="lg:col-span-6"
          title="Weekly OPD & Shift Roster"
          subtitle={doctor.availability}
          action={<CalendarDays className="w-4 h-4 text-[#147F80]" />}
        >
          <div className="divide-y divide-[#F1F5F9] -my-2">
            {(doctor.weeklySchedule || []).map((row) => {
              const isToday = row.day === dayjs().format('dddd');
              return (
                <div
                  key={row.day}
                  className={`py-3 px-2 -mx-2 rounded-lg flex flex-wrap items-center justify-between gap-2 text-[13px] ${
                    isToday ? 'bg-[#F0FDFA]' : ''
                  }`}
                >
                  <div className="flex items-center gap-2 w-32">
                    <span className="font-semibold text-[#172B3A]">{row.day}</span>
                    {isToday && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#147F80] text-white">
                        Today
                      </span>
                    )}
                  </div>
                  <span className="text-[#64748B] tabular-nums">{row.shift}</span>
                  <span className="font-mono text-[11.5px] font-semibold px-2.5 py-0.5 rounded bg-white border border-[#E5EDF1] text-[#147F80]">
                    {row.opRoom}
                  </span>
                </div>
              );
            })}
          </div>
        </DocSurface>

        <DocSurface
          className="lg:col-span-6"
          title="Today's Slot Occupancy"
          subtitle={dayjs().format('dddd, DD MMM YYYY')}
          action={<Clock className="w-4 h-4 text-[#147F80]" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {todaysSlots.map(({ slot, appointment, patient }) => (
              <div
                key={slot}
                className={`p-3 rounded-[10px] border text-[12px] flex items-center justify-between gap-2 ${
                  appointment
                    ? 'bg-white border-[#CBDCE4]'
                    : 'bg-[#FAFBFC] border-[#E5EDF1]'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#172B3A] tabular-nums">{slot}</p>
                  <p className="text-[11px] text-[#64748B] truncate">
                    {appointment ? patient?.fullName || appointment.patientId : 'Open Slot'}
                  </p>
                </div>
                {appointment ? (
                  <Badge status={appointment.checkInStatus || appointment.status} showDot={false} />
                ) : (
                  <span className="text-[10.5px] font-medium text-[#94A3B8]">Available</span>
                )}
              </div>
            ))}
          </div>
        </DocSurface>
      </div>
    </DocPage>
  );
}
