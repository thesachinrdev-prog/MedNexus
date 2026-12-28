import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import dayjs from 'dayjs';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Stethoscope,
  User,
} from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { useHospital } from '../../context/HospitalContext';
import { TIME_SLOTS } from '../../data/mockData';
import { formatDate, formatINR } from '../../utils/formatters';

const STEPS = [
  { id: 1, label: 'Patient & Routing' },
  { id: 2, label: 'Date, Slot & Reason' },
  { id: 3, label: 'Review & Confirm' },
];

export default function AppointmentFormModal({
  isOpen,
  onClose,
  initialData = null,
  defaultPatientId = '',
  defaultDepartment = '',
  defaultDoctorId = '',
  defaultDate = '',
  defaultTimeSlot = '',
}) {
  const {
    patients,
    doctors,
    departments,
    bookAppointment,
    updateAppointment,
    isSlotBooked,
  } = useHospital();

  const isEditing = Boolean(initialData?.id);
  const [step, setStep] = useState(1);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    trigger,
    formState: { errors },
  } = useForm({
    defaultValues: {
      patientId: '',
      department: 'Cardiology',
      doctorId: '',
      date: dayjs().format('YYYY-MM-DD'),
      timeSlot: '10:30 AM',
      type: 'Consultation',
      reason: '',
      status: 'Upcoming',
    },
  });

  const selectedPatientId = watch('patientId');
  const selectedDept = watch('department');
  const selectedDoctorId = watch('doctorId');
  const selectedDate = watch('date');
  const selectedSlot = watch('timeSlot');
  const selectedType = watch('type');
  const enteredReason = watch('reason');
  const selectedStatus = watch('status');

  const deptDoctors = useMemo(
    () => doctors.filter((d) => d.department === selectedDept && d.status !== 'On Leave'),
    [doctors, selectedDept]
  );

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      if (initialData) {
        reset({ ...initialData });
      } else {
        const preDoc = doctors.find((d) => d.id === defaultDoctorId);
        const initDept =
          preDoc?.department ||
          defaultDepartment ||
          departments.find((d) => d.active)?.name ||
          'Cardiology';
        const firstDoc =
          preDoc || doctors.find((d) => d.department === initDept && d.status !== 'On Leave');
        const targetDate = defaultDate || dayjs().format('YYYY-MM-DD');
        const firstOpenSlot =
          defaultTimeSlot ||
          TIME_SLOTS.find((s) => !firstDoc || !isSlotBooked(firstDoc.id, targetDate, s)) ||
          TIME_SLOTS[0];

        reset({
          patientId: defaultPatientId || patients[0]?.id || '',
          department: initDept,
          doctorId: firstDoc?.id || '',
          date: targetDate,
          timeSlot: firstOpenSlot,
          type: 'Consultation',
          reason: '',
          status: 'Confirmed',
        });
      }
    }
  }, [
    isOpen,
    initialData,
    defaultPatientId,
    defaultDepartment,
    defaultDoctorId,
    defaultDate,
    defaultTimeSlot,
    reset,
    doctors,
    departments,
    patients,
    isSlotBooked,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const valid = deptDoctors.some((d) => d.id === selectedDoctorId);
    if (!valid && deptDoctors.length > 0) {
      setValue('doctorId', deptDoctors[0].id);
    } else if (deptDoctors.length === 0) {
      setValue('doctorId', '');
    }
  }, [selectedDept, deptDoctors, selectedDoctorId, setValue, isOpen]);

  const slotConflict = useMemo(() => {
    if (!selectedDoctorId || !selectedDate || !selectedSlot) return false;
    return isSlotBooked(selectedDoctorId, selectedDate, selectedSlot, initialData?.id || null);
  }, [selectedDoctorId, selectedDate, selectedSlot, isSlotBooked, initialData]);

  const activePatient = patients.find((p) => p.id === selectedPatientId);
  const activeDoc = doctors.find((d) => d.id === selectedDoctorId);

  const handleNext = async () => {
    if (step === 1) {
      const ok = await trigger(['patientId', 'department', 'doctorId']);
      if (ok && selectedDoctorId) setStep(2);
    } else if (step === 2) {
      const ok = await trigger(['date', 'timeSlot', 'type', 'reason']);
      if (ok && !slotConflict) setStep(3);
    }
  };

  const onSubmit = (values) => {
    if (slotConflict) return;
    if (isEditing) {
      const ok = updateAppointment(initialData.id, values);
      if (ok) onClose();
    } else {
      const created = bookAppointment(values);
      if (created) onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit / Reschedule · ${initialData.id}` : 'Book New Appointment'}
      subtitle="Step-guided scheduling with live physician slot availability checks."
      size="lg"
      footer={
        <div className="w-full flex items-center justify-between gap-2">
          <div>
            {step > 1 && (
              <Button
                variant="secondary"
                size="sm"
                icon={ArrowLeft}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                Back
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            {step < 3 ? (
              <Button
                size="sm"
                icon={ArrowRight}
                disabled={
                  (step === 1 && (!selectedPatientId || !selectedDoctorId)) ||
                  (step === 2 && (slotConflict || !selectedSlot))
                }
                onClick={handleNext}
              >
                Continue
              </Button>
            ) : (
              <Button
                type="submit"
                form="appointment-form"
                size="sm"
                icon={CheckCircle2}
                disabled={slotConflict || !selectedDoctorId}
              >
                {isEditing ? 'Save Reschedule' : 'Confirm Booking'}
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Step Progress Indicator */}
        <div className="grid grid-cols-3 gap-2 pb-3 border-b border-[#E5EDF1]">
          {STEPS.map((st) => {
            const current = step === st.id;
            const done = step > st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  if (st.id < step || (isEditing && selectedDoctorId)) setStep(st.id);
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left transition-colors ${
                  current
                    ? 'border-[#147F80] bg-[#F0FDFA]/50 text-[#172B3A]'
                    : done
                    ? 'border-[#A7F3D0] bg-[#ECFDF5]/40 text-[#16A37A]'
                    : 'border-[#E5EDF1] bg-[#FAFBFC] text-[#64748B]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[11px] font-semibold flex items-center justify-center shrink-0 ${
                    current
                      ? 'bg-[#147F80] text-white'
                      : done
                      ? 'bg-[#16A37A] text-white'
                      : 'bg-[#E5EDF1] text-[#64748B]'
                  }`}
                >
                  {done ? <Check className="w-3 h-3" /> : st.id}
                </span>
                <span className="text-xs font-semibold truncate">{st.label}</span>
              </button>
            );
          })}
        </div>

        <form id="appointment-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* STEP 1: Patient, Department, Physician */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#172B3A] mb-1">
                  <User className="w-3.5 h-3.5 text-[#147F80]" />
                  1. Patient Selection *
                </label>
                <select
                  {...register('patientId', { required: 'Please select a patient' })}
                  className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] focus:outline-none focus:border-[#147F80]"
                >
                  <option value="">Select Registered Patient</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName} ({p.id}) · {p.phone}
                    </option>
                  ))}
                </select>
                {errors.patientId && (
                  <p className="text-[11px] text-[#DC5353] mt-1">{errors.patientId.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                    2. Department Selection *
                  </label>
                  <select
                    {...register('department', { required: true })}
                    className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] focus:outline-none focus:border-[#147F80]"
                  >
                    {departments
                      .filter((d) => d.active)
                      .map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#172B3A] mb-1">
                    <Stethoscope className="w-3.5 h-3.5 text-[#147F80]" />
                    3. Attending Physician ({deptDoctors.length} available) *
                  </label>
                  <select
                    {...register('doctorId', { required: 'Please select an available physician' })}
                    className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] focus:outline-none focus:border-[#147F80]"
                  >
                    {deptDoctors.length === 0 ? (
                      <option value="">No physicians available in {selectedDept}</option>
                    ) : (
                      deptDoctors.map((doc) => (
                        <option key={doc.id} value={doc.id}>
                          {doc.name} · {formatINR(doc.consultationFee)}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              {activeDoc && (
                <div className="rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-semibold text-[#172B3A]">{activeDoc.name}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {activeDoc.specialization} · {activeDoc.availability}
                    </p>
                  </div>
                  <span className="font-semibold text-[#147F80] tabular-nums">
                    Fee: {formatINR(activeDoc.consultationFee)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Date, Time Slot Grid, Type, Reason */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#172B3A] mb-1">
                    <Calendar className="w-3.5 h-3.5 text-[#147F80]" />
                    4. Available Date *
                  </label>
                  <input
                    type="date"
                    {...register('date', { required: 'Appointment date is required' })}
                    className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] focus:outline-none focus:border-[#147F80]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                    6. Appointment Type *
                  </label>
                  <select
                    {...register('type', { required: true })}
                    className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] focus:outline-none focus:border-[#147F80]"
                  >
                    <option value="Consultation">Consultation</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Routine Checkup">Routine Checkup</option>
                    <option value="Post-Op Review">Post-Op Review</option>
                    <option value="Emergency">Emergency</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#172B3A]">
                    5. Available Time Slot ({activeDoc?.name}) *
                  </label>
                  <span className="text-[11px] text-[#64748B]">
                    Booked slots are disabled automatically
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 p-2.5 border border-[#E5EDF1] rounded-xl bg-[#FAFBFC]">
                  {TIME_SLOTS.map((slot) => {
                    const taken =
                      selectedDoctorId &&
                      selectedDate &&
                      isSlotBooked(selectedDoctorId, selectedDate, slot, initialData?.id || null);
                    const active = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={taken}
                        onClick={() => setValue('timeSlot', slot)}
                        className={`px-2 py-1.5 rounded-lg text-[11px] font-medium border transition-colors tabular-nums ${
                          taken
                            ? 'bg-[#F1F5F7] text-[#94A3B8] border-[#E5EDF1] line-through cursor-not-allowed'
                            : active
                            ? 'bg-[#147F80] text-white border-[#147F80] font-semibold'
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
                <div className="flex items-center gap-2 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#DC2626]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    <strong>Slot Unavailable:</strong> {activeDoc?.name} already has an appointment on{' '}
                    {formatDate(selectedDate)} at {selectedSlot}.
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                  7. Reason for Consultation *
                </label>
                <textarea
                  rows={2}
                  placeholder="Enter primary complaint, clinical objective, or review summary..."
                  {...register('reason', { required: 'Please specify reason for consultation' })}
                  className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] focus:outline-none focus:border-[#147F80]"
                />
                {errors.reason && (
                  <p className="text-[11px] text-[#DC5353] mt-1">{errors.reason.message}</p>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: Review & Confirmation */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-4 space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#E5EDF1]">
                  <span className="text-xs font-semibold text-[#172B3A]">
                    8. Booking Confirmation Summary
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#147F80]">
                    {formatDate(selectedDate, 'DD MMM YYYY')} &middot; {selectedSlot}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[#64748B]">Patient</p>
                    <p className="font-semibold text-[#172B3A] mt-0.5">
                      {activePatient?.fullName || selectedPatientId} ({selectedPatientId})
                    </p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">Physician &amp; Department</p>
                    <p className="font-semibold text-[#172B3A] mt-0.5">
                      {activeDoc?.name} &middot; {selectedDept}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">Appointment Type</p>
                    <p className="font-semibold text-[#172B3A] mt-0.5">{selectedType}</p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">Consultation Fee</p>
                    <p className="font-semibold text-[#147F80] mt-0.5 tabular-nums">
                      {formatINR(activeDoc?.consultationFee || 0)}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E5EDF1] text-xs">
                  <p className="text-[#64748B]">Consultation Reason</p>
                  <p className="font-medium text-[#172B3A] mt-0.5">{enteredReason}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                  Initial Booking Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setValue('status', e.target.value)}
                  className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Pending">Pending Approval</option>
                </select>
              </div>
            </div>
          )}
        </form>
      </div>
    </Modal>
  );
}
