import React, { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import dayjs from 'dayjs';
import { AlertCircle } from 'lucide-react';
import Modal from '../common/Modal';
import { useHospital } from '../../context/HospitalContext';
import { TIME_SLOTS } from '../../data/mockData';
import { formatINR } from '../../utils/formatters';

export default function AppointmentFormModal({
  isOpen,
  onClose,
  initialData = null,
  defaultPatientId = '',
  defaultDoctorId = '',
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

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      patientId: '',
      department: 'Cardiology',
      doctorId: '',
      date: dayjs().format('YYYY-MM-DD'),
      timeSlot: '10:00 AM',
      type: 'Consultation',
      reason: '',
      status: 'Upcoming',
    },
  });

  const selectedDept = watch('department');
  const selectedDoctorId = watch('doctorId');
  const selectedDate = watch('date');
  const selectedSlot = watch('timeSlot');

  const deptDoctors = useMemo(() => {
    return doctors.filter((d) => d.department === selectedDept && d.status !== 'On Leave');
  }, [doctors, selectedDept]);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        reset({ ...initialData });
      } else {
        const preDoc = doctors.find((d) => d.id === defaultDoctorId);
        const initDept = preDoc?.department || departments[0]?.name || 'Cardiology';
        const firstDoc = preDoc || doctors.find((d) => d.department === initDept && d.status !== 'On Leave');
        reset({
          patientId: defaultPatientId || patients[0]?.id || '',
          department: initDept,
          doctorId: firstDoc?.id || '',
          date: dayjs().format('YYYY-MM-DD'),
          timeSlot: '10:30 AM',
          type: 'Consultation',
          reason: '',
          status: 'Upcoming',
        });
      }
    }
  }, [isOpen, initialData, defaultPatientId, defaultDoctorId, reset, doctors, departments, patients]);

  // Keep doctor aligned when department changes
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

  const activeDoc = doctors.find((d) => d.id === selectedDoctorId);

  const onSubmit = (values) => {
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
      title={isEditing ? `Reschedule Appointment · ${initialData.id}` : 'Book New Appointment'}
      subtitle="Select department and doctor to check real-time slot availability."
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="appointment-form"
            disabled={slotConflict || !selectedDoctorId}
            className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:pointer-events-none rounded-lg"
          >
            {isEditing ? 'Update Appointment' : 'Confirm Booking'}
          </button>
        </>
      }
    >
      <form id="appointment-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Patient *</label>
            <select
              {...register('patientId', { required: 'Please select a patient' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
            >
              <option value="">Select Patient</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id})
                </option>
              ))}
            </select>
            {errors.patientId && (
              <p className="text-[11px] text-red-600 mt-1">{errors.patientId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Department *</label>
            <select
              {...register('department', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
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
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Available Doctor ({deptDoctors.length}) *
            </label>
            <select
              {...register('doctorId', { required: 'Please select an available doctor' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
            >
              {deptDoctors.length === 0 ? (
                <option value="">No doctors available in this department</option>
              ) : (
                deptDoctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} · {formatINR(doc.consultationFee)}
                  </option>
                ))
              )}
            </select>
            {activeDoc && (
              <p className="text-[11px] text-slate-500 mt-1">
                {activeDoc.specialization} · {activeDoc.availability}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Appointment Type *</label>
            <select
              {...register('type', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
            >
              <option value="Consultation">Consultation</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Routine Checkup">Routine Checkup</option>
              <option value="Post-Op Review">Post-Op Review</option>
              <option value="Emergency">Emergency</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Appointment Date *</label>
            <input
              type="date"
              {...register('date', { required: 'Date is required' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Time Slot *</label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 max-h-36 overflow-y-auto p-1 border border-slate-200 rounded-lg bg-slate-50/50">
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
                    className={`px-2 py-1.5 rounded text-[11px] font-medium border transition-colors ${
                      taken
                        ? 'bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed'
                        : active
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {slotConflict && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Duplicate Booking Blocked:</strong> {activeDoc?.name} already has a confirmed slot on{' '}
              {selectedDate} at {selectedSlot}. Please choose another slot.
            </span>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Reason for Visit *</label>
          <textarea
            rows={2}
            placeholder="Primary complaint or follow-up notes..."
            {...register('reason', { required: 'Please enter a brief reason for visit' })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
          {errors.reason && <p className="text-[11px] text-red-600 mt-1">{errors.reason.message}</p>}
        </div>
      </form>
    </Modal>
  );
}

