import React, { useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  CalendarPlus,
  Stethoscope,
  Clock,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Activity,
  CalendarDays,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import Avatar from '../../../components/common/Avatar';
import { TIME_SLOTS } from '../../../data/mockData';
import { formatDate, formatINR } from '../../../utils/formatters';
import {
  CARD,
  INPUT,
  LABEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  PatientReveal,
  InfoRow,
} from '../patientUi';

export default function PatientBookAppointment() {
  const navigate = useNavigate();
  const location = useLocation();
  const { activePatientId } = useUser();
  const { settings, departments, doctors, bookAppointment, isSlotBooked } = useHospital();

  const preDoc = doctors.find((doctor) => doctor.id === location.state?.doctorId);

  const [department, setDepartment] = useState(
    preDoc?.department ||
      location.state?.department ||
      departments.find((d) => d.active)?.name ||
      departments[0]?.name ||
      ''
  );
  const [doctorId, setDoctorId] = useState(preDoc?.id || '');
  const [date, setDate] = useState(location.state?.date || dayjs().add(1, 'day').format('YYYY-MM-DD'));
  const [timeSlot, setTimeSlot] = useState(location.state?.timeSlot || '10:30 AM');
  const [type, setType] = useState('Consultation');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const quickDates = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const d = dayjs().add(i, 'day');
        return {
          iso: d.format('YYYY-MM-DD'),
          dayName: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.format('ddd'),
          dayNum: d.format('DD MMM'),
        };
      }),
    []
  );

  const deptDoctors = useMemo(
    () =>
      doctors.filter(
        (doctor) => doctor.department === department && doctor.status !== 'On Leave'
      ),
    [doctors, department]
  );

  const effectiveDoctorId = deptDoctors.some((doctor) => doctor.id === doctorId)
    ? doctorId
    : deptDoctors[0]?.id || '';

  const selectedDoctor = deptDoctors.find((doctor) => doctor.id === effectiveDoctorId);

  const slotConflict =
    effectiveDoctorId && date && timeSlot
      ? isSlotBooked(effectiveDoctorId, date, timeSlot)
      : false;

  const bookingSteps = [
    { label: '1. Department', done: Boolean(department) },
    { label: '2. Doctor', done: Boolean(effectiveDoctorId) },
    { label: '3. Date', done: Boolean(date) },
    { label: '4. Time Slot', done: Boolean(timeSlot) && !slotConflict },
    { label: '5. Visit Type', done: Boolean(type) },
    { label: '6. Review & Confirm', done: Boolean(reason.trim()) && !slotConflict },
  ];

  const handleBook = (e) => {
    e.preventDefault();
    setError('');

    if (!activePatientId) {
      setError('Your patient account could not be identified. Please sign in again.');
      return;
    }
    if (!effectiveDoctorId) {
      setError('Please select an available doctor.');
      return;
    }
    if (!date || dayjs(date).isBefore(dayjs(), 'day')) {
      setError('Please select a valid appointment date.');
      return;
    }
    if (!timeSlot) {
      setError('Please select a time slot.');
      return;
    }
    if (!reason.trim()) {
      setError('Please enter the reason for your visit.');
      return;
    }
    if (slotConflict) {
      setError('This time slot has already been reserved. Please choose another.');
      return;
    }

    const created = bookAppointment({
      patientId: activePatientId,
      doctorId: effectiveDoctorId,
      department,
      date,
      timeSlot,
      type,
      reason: reason.trim(),
      status: 'Upcoming',
    });

    if (created) {
      setSuccess(true);
    } else {
      setError('Unable to create the appointment. Please try again.');
    }
  };

  return (
    <PatientReveal className="space-y-6 max-w-6xl">
      <PageHeader
        title="Book Appointment"
        subtitle="Select your department, attending specialist, and preferred consultation window."
      />

      {!success && (
        <div
          aria-label="Booking progress steps"
          className="bg-white border border-[#E5EDF1] rounded-[12px] px-4 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          {bookingSteps.map((st, idx) => (
            <React.Fragment key={st.label}>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-medium whitespace-nowrap ${
                  st.done
                    ? 'bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]'
                    : 'bg-[#F7F9FA] text-[#64748B] border border-[#E5EDF1]'
                }`}
              >
                {st.done && <Check className="w-3 h-3 shrink-0" />}
                {st.label}
              </span>
              {idx < bookingSteps.length - 1 && (
                <ArrowRight className="w-3 h-3 text-[#CBD5E1] shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {success ? (
        <div className={`${CARD} p-8 sm:p-10 text-center max-w-2xl mx-auto`}>
          <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7 text-[#16A37A]" />
          </div>

          <h2 className="text-xl font-semibold text-[#172B3A] mt-5">
            Appointment Confirmed
          </h2>

          <p className="text-xs text-[#64748B] mt-1.5 max-w-md mx-auto leading-relaxed">
            Your consultation slot has been reserved at {settings?.hospitalName || 'MedNexus Medical Centre'} and synced to your patient portal.
          </p>

          <div className="max-w-md mx-auto mt-6 p-5 bg-[#F7F9FB] rounded-xl border border-[#E5EDF1] text-left space-y-4">
            {selectedDoctor && (
              <div className="flex items-center gap-3.5 pb-4 border-b border-[#E5EDF1]">
                <Avatar name={selectedDoctor.name} src={selectedDoctor.photo} size="lg" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#172B3A] truncate">
                    {selectedDoctor.name}
                  </p>
                  <p className="text-xs text-[#147F80] truncate">
                    {selectedDoctor.specialization}
                  </p>
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <InfoRow label="Department" value={department} icon={Activity} />
              <InfoRow label="Visit Type" value={type} icon={Stethoscope} />
              <InfoRow label="Date" value={formatDate(date)} icon={CalendarDays} />
              <InfoRow label="Time Slot" value={timeSlot} icon={Clock} />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/patient/appointments')}
              className={PRIMARY_BUTTON}
            >
              View My Appointments
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSuccess(false);
                setReason('');
              }}
              className={SECONDARY_BUTTON}
            >
              Book Another Visit
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleBook} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Booking Configuration */}
          <div className={`lg:col-span-8 ${CARD} overflow-hidden`}>
            <div className="px-5 py-4 sm:px-6 border-b border-[#F1F6F9] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#172B3A]">
                  Consultation Booking
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  All time slots reflect live doctor availability.
                </p>
              </div>
              <span className="text-[11px] font-medium text-[#147F80]">Instant Confirmation</span>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              {error && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#DC5555]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  {error}
                </div>
              )}

              {/* Department Selector */}
              <div>
                <label className={LABEL}>1. Select Department</label>
                <div className="flex flex-wrap gap-2">
                  {departments
                    .filter((d) => d.active)
                    .map((d) => {
                      const active = department === d.name;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setDepartment(d.name);
                            setDoctorId('');
                            setTimeSlot('');
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            active
                              ? 'bg-[#147F80] text-white border-[#147F80]'
                              : 'bg-[#F7F9FB] text-[#64748B] border-[#E5EDF1] hover:text-[#172B3A] hover:bg-white'
                          }`}
                        >
                          {d.name}
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Specialist Cards */}
              <div>
                <label className={LABEL}>2. Choose Attending Specialist</label>
                {deptDoctors.length === 0 ? (
                  <div className="p-5 text-center border border-dashed border-[#E5EDF1] rounded-xl">
                    <Stethoscope className="w-6 h-6 text-[#94A3B8] mx-auto mb-2" />
                    <p className="text-xs text-[#64748B]">
                      No doctors are currently available in this department.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {deptDoctors.map((doc) => {
                      const selected = effectiveDoctorId === doc.id;
                      return (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => {
                            setDoctorId(doc.id);
                            setTimeSlot('');
                          }}
                          className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all ${
                            selected
                              ? 'bg-[#F0FDFA]/70 border-[#147F80] ring-1 ring-[#147F80]/15'
                              : 'bg-[#F7F9FB] border-[#E5EDF1] hover:bg-white hover:border-[#BFD6D6]'
                          }`}
                        >
                          <Avatar name={doc.name} src={doc.photo} size="md" />
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold text-[#172B3A] truncate">
                              {doc.name}
                            </p>
                            <p className="text-[11px] text-[#64748B] truncate">
                              {doc.specialization} · {formatINR(doc.consultationFee)}
                            </p>
                          </div>
                          {selected && (
                            <span className="w-5 h-5 rounded-full bg-[#147F80] text-white flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3" strokeWidth={2.5} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Date & Visit Type */}
              <div className="space-y-3">
                <label className={LABEL}>3. Select Date &amp; Visit Type</label>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {quickDates.map((qd) => {
                    const selected = date === qd.iso;
                    return (
                      <button
                        key={qd.iso}
                        type="button"
                        onClick={() => {
                          setDate(qd.iso);
                          setTimeSlot('');
                        }}
                        className={`p-2 rounded-lg border text-center transition-colors ${
                          selected
                            ? 'bg-[#147F80] text-white border-[#147F80]'
                            : 'bg-[#F7F9FB] text-[#172B3A] border-[#E5EDF1] hover:bg-white'
                        }`}
                      >
                        <p className={`text-[10.5px] ${selected ? 'text-white/80' : 'text-[#64748B]'}`}>
                          {qd.dayName}
                        </p>
                        <p className="text-xs font-semibold mt-0.5 tabular-nums">{qd.dayNum}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                      Or choose custom date
                    </label>
                    <input
                      type="date"
                      min={dayjs().format('YYYY-MM-DD')}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setTimeSlot('');
                      }}
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                      Consultation Type
                    </label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className={INPUT}
                    >
                      <option value="Consultation">Consultation</option>
                      <option value="Follow-up">Follow-up</option>
                      <option value="Routine Checkup">Routine Checkup</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Time Slots */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className={LABEL}>4. Available Time Slots</label>
                  <div className="flex items-center gap-3 text-[11px] text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#147F80]" /> Available
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-slate-300" /> Reserved
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const taken =
                      effectiveDoctorId &&
                      date &&
                      isSlotBooked(effectiveDoctorId, date, slot);
                    const selected = timeSlot === slot;

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={taken}
                        onClick={() => {
                          setTimeSlot(slot);
                          setError('');
                        }}
                        className={`py-2.5 px-2 rounded-lg text-xs font-medium border transition-colors tabular-nums ${
                          taken
                            ? 'bg-[#F1F6F9] text-[#B0BAC2] border-[#E5EDF1] line-through cursor-not-allowed'
                            : selected
                              ? 'bg-[#147F80] text-white border-[#147F80]'
                              : 'bg-white text-[#172B3A] border-[#E5EDF1] hover:border-[#147F80]'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {slotConflict && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#DC5555]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  This slot is already reserved. Select another time.
                </div>
              )}

              {/* Reason */}
              <div>
                <label className={LABEL}>5. Reason for Visit</label>
                <textarea
                  rows={3}
                  required
                  maxLength={500}
                  placeholder="Describe your symptoms or reason for consultation..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className={`${INPUT} resize-none`}
                />
                <p className="text-[10.5px] text-[#94A3B8] text-right mt-1">
                  {reason.length}/500 characters
                </p>
              </div>
            </div>
          </div>

          {/* Right Live Summary Sidebar */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
            <div className="bg-white border border-[#E5EDF1] rounded-[14px] overflow-hidden shadow-[0_6px_24px_-12px_rgba(23,43,58,0.08)]">
              <div className="px-5 py-4 bg-[#0F2433] text-white">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#5EEAD4] font-semibold">
                  Booking Summary
                </p>
                <h3 className="text-[15px] font-semibold mt-1 truncate">
                  {selectedDoctor ? selectedDoctor.name : 'Select a Doctor'}
                </h3>
                <p className="text-xs text-[#B9CAD8] truncate">
                  {selectedDoctor?.specialization || department}
                </p>
              </div>

              <div className="p-5 space-y-3.5 text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F5F9]">
                  <span className="text-[#64748B]">Department</span>
                  <span className="font-semibold text-[#172B3A]">{department}</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F5F9]">
                  <span className="text-[#64748B]">Visit Date</span>
                  <span className="font-semibold text-[#172B3A] tabular-nums">
                    {date ? formatDate(date) : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F5F9]">
                  <span className="text-[#64748B]">Time Slot</span>
                  <span className="font-semibold text-[#147F80] tabular-nums">
                    {timeSlot || 'Select slot'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F5F9]">
                  <span className="text-[#64748B]">Visit Type</span>
                  <span className="font-semibold text-[#172B3A]">{type}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[#64748B] font-medium">Consultation Fee</span>
                  <span className="text-base font-semibold text-[#172B3A] tabular-nums">
                    {selectedDoctor ? formatINR(selectedDoctor.consultationFee) : '—'}
                  </span>
                </div>
              </div>

              <div className="p-5 pt-0 space-y-2.5">
                <button
                  type="submit"
                  disabled={!effectiveDoctorId || !timeSlot || slotConflict || !reason.trim()}
                  className={`${PRIMARY_BUTTON} w-full h-10`}
                >
                  <CalendarPlus className="w-4 h-4" />
                  Confirm Appointment
                </button>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className={`${SECONDARY_BUTTON} w-full`}
                >
                  Go Back
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#E5EDF1] bg-white px-4 py-3 flex items-start gap-2.5 text-[11.5px] text-[#64748B]">
              <ShieldCheck className="w-4 h-4 text-[#16A37A] shrink-0 mt-0.5" />
              <span>Double-booking protection verifies live doctor schedules before confirming.</span>
            </div>
          </aside>
        </form>
      )}
    </PatientReveal>
  );
}
