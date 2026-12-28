import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import dayjs from 'dayjs';
import {
  User,
  Phone,
  ShieldAlert,
  HeartPulse,
  Building2,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import { useHospital } from '../../context/HospitalContext';
import { CARE_PRIORITIES } from '../../data/mockClinicalAlerts';
import { calculateAge, generateNextId } from '../../utils/formatters';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const PATIENT_STATUSES = ['Active', 'Outpatient', 'Admitted', 'Discharged'];
const REGISTRATION_TYPES = ['Outpatient (OP)', 'Inpatient (IP)', 'Emergency', 'Health Checkup'];

const INPUT_BASE =
  'w-full h-9 px-3 text-[12.5px] text-[#172B3A] bg-white border rounded-lg placeholder:text-[#94A3B8] focus:outline-none transition-colors';

const getInputCls = (hasError) =>
  `${INPUT_BASE} ${
    hasError
      ? 'border-[#DC5555] focus:border-[#DC5555] focus:ring-2 focus:ring-[#DC5555]/15'
      : 'border-[#E5EDF1] hover:border-[#CBD5E1] focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15'
  }`;

const INPUT_CLS = getInputCls(false);

const LABEL_CLS = 'block text-[11.5px] font-medium text-[#172B3A] mb-1';

export default function PatientFormModal({ isOpen, onClose, initialData = null }) {
  const { patients, departments, doctors, addPatient, updatePatient } = useHospital();
  const isEditing = Boolean(initialData?.id);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm();

  const watchedName = watch('fullName') || '';
  const watchedDob = watch('dob') || '';
  const watchedPhone = watch('phone') || '';
  const watchedPhoto = watch('photo') || '';
  const watchedDept = watch('assignedDepartment') || '';

  const autoAge = useMemo(() => {
    if (!watchedDob) return '—';
    const age = calculateAge(watchedDob);
    return Number.isFinite(Number(age)) && age >= 0 ? `${age} yrs` : '—';
  }, [watchedDob]);

  const nextPatientId = useMemo(
    () => (isEditing ? initialData.id : generateNextId('PAT', patients, 1001)),
    [isEditing, initialData, patients]
  );

  // Prioritize doctors from the selected department first while keeping all active doctors selectable
  const sortedDoctors = useMemo(() => {
    const active = doctors || [];
    if (!watchedDept) return active;
    return [
      ...active.filter((d) => d.department === watchedDept),
      ...active.filter((d) => d.department !== watchedDept),
    ];
  }, [doctors, watchedDept]);

  // Live duplicate detector while typing
  const potentialDuplicate = useMemo(() => {
    if (isEditing) return null;
    const cleanPhone = String(watchedPhone || '').replace(/\D/g, '').slice(-10);
    const cleanName = String(watchedName || '').trim().toLowerCase();
    if (cleanPhone.length < 10 && cleanName.length < 4) return null;
    return patients.find((p) => {
      const pPhone = String(p.phone || '').replace(/\D/g, '').slice(-10);
      if (cleanPhone.length >= 10 && pPhone === cleanPhone) return true;
      if (cleanName.length >= 4 && p.fullName.trim().toLowerCase() === cleanName) return true;
      return false;
    });
  }, [patients, watchedPhone, watchedName, isEditing]);

  const buildDefaultValues = useCallback(() => {
    const defaultDept = departments.find((d) => d.active)?.name || 'General Medicine';
    if (initialData) {
      return {
        fullName: initialData.fullName || '',
        dob: initialData.dob || '',
        gender: initialData.gender || 'Male',
        bloodGroup: initialData.bloodGroup || 'O+',
        photo: initialData.photo || '',
        phone: initialData.phone || '',
        email: initialData.email || '',
        altPhone: initialData.altPhone || '',
        pinCode: initialData.pinCode || '',
        address: initialData.address || '',
        city: initialData.city || '',
        state: initialData.state || '',
        emergencyPerson:
          initialData.emergencyPerson || initialData.emergencyContact?.split('(')[0]?.trim() || '',
        emergencyRelation: initialData.emergencyRelation || 'Family Member',
        emergencyPhone: initialData.emergencyPhone || '',
        emergencyContact: initialData.emergencyContact || '',
        allergies: initialData.allergies || '',
        medicalHistory: initialData.medicalHistory || '',
        currentMedications: initialData.currentMedications || '',
        medicalNotes: initialData.medicalNotes || '',
        assignedDepartment: initialData.assignedDepartment || defaultDept,
        assignedDoctorId: initialData.assignedDoctorId || '',
        carePriority: initialData.carePriority || 'NORMAL',
        registrationDate: initialData.registrationDate || dayjs().format('YYYY-MM-DD'),
        registrationType: initialData.registrationType || 'Outpatient (OP)',
        status: initialData.status || 'Active',
      };
    }

    return {
      fullName: '',
      dob: '',
      gender: 'Male',
      bloodGroup: 'O+',
      photo: '',
      phone: '',
      email: '',
      altPhone: '',
      pinCode: '',
      address: '',
      city: 'Madurai',
      state: 'Tamil Nadu',
      emergencyPerson: '',
      emergencyRelation: 'Spouse / Parent',
      emergencyPhone: '',
      allergies: '',
      medicalHistory: '',
      currentMedications: '',
      medicalNotes: '',
      assignedDepartment: defaultDept,
      assignedDoctorId: '',
      carePriority: 'NORMAL',
      registrationDate: dayjs().format('YYYY-MM-DD'),
      registrationType: 'Outpatient (OP)',
      status: 'Active',
    };
  }, [initialData, departments]);

  useEffect(() => {
    if (isOpen) {
      setConfirmDiscard(false);
      reset(buildDefaultValues());
    }
  }, [isOpen, buildDefaultValues, reset]);

  const handleReset = () => {
    setConfirmDiscard(false);
    reset(buildDefaultValues());
  };

  const requestClose = useCallback(() => {
    if (isDirty && !confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    setConfirmDiscard(false);
    onClose?.();
  }, [isDirty, confirmDiscard, onClose]);

  const onSubmit = (values) => {
    const composedAddress = [values.address, values.city, values.state, values.pinCode]
      .filter(Boolean)
      .filter((part, i) => i === 0 || !String(values.address || '').includes(part))
      .join(', ');

    const composedEmergency =
      values.emergencyPerson && values.emergencyPhone
        ? `${values.emergencyPerson} (${
            values.emergencyRelation ? `${values.emergencyRelation} · ` : ''
          }${values.emergencyPhone})`
        : values.emergencyContact || values.emergencyPerson || '';

    const payload = {
      ...values,
      fullName: values.fullName.trim(),
      address: composedAddress || values.address,
      emergencyContact: composedEmergency,
    };

    if (isEditing) {
      updatePatient(initialData.id, payload);
      setConfirmDiscard(false);
      onClose?.();
      return;
    }

    const created = addPatient(payload);
    if (created) {
      setConfirmDiscard(false);
      reset(buildDefaultValues());
      onClose?.();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={requestClose}
      title={isEditing ? `Edit Patient Record · ${initialData.id}` : 'Register New Patient'}
      subtitle="Complete demographics, contact details, medical alerts, and department routing without leaving the directory."
      size="lg"
      footer={
        confirmDiscard ? (
          <div className="w-full flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-[#B45309]">
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
              You have unsaved patient details. Discard changes?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="h-9 px-3.5 text-xs font-medium text-[#172B3A] bg-white border border-[#E5EDF1] hover:bg-[#F1F5F7] rounded-lg transition-colors"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDiscard(false);
                  onClose?.();
                }}
                className="h-9 px-4 text-xs font-semibold text-white bg-[#DC5555] hover:bg-[#C54343] rounded-lg transition-colors"
              >
                Discard &amp; Close
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-[#64748B] hover:text-[#172B3A] bg-white border border-[#E5EDF1] hover:bg-[#F1F5F7] rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={requestClose}
                className="h-9 px-4 text-xs font-medium text-[#172B3A] bg-white border border-[#E5EDF1] hover:bg-[#F1F5F7] rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="patient-form"
                className="h-9 px-5 text-xs font-semibold text-white bg-[#147F80] hover:bg-[#0F6B6C] rounded-lg shadow-[0_2px_8px_-2px_rgba(20,127,128,0.45)] transition-all"
              >
                {isEditing ? 'Save Patient Changes' : 'Complete Registration'}
              </button>
            </div>
          </div>
        )
      }
    >
      <form id="patient-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4 pb-2">
        <div className="flex flex-wrap items-center gap-1.5 pb-1 text-[11px] font-medium text-[#64748B]">
          {[
            '1. Personal',
            '2. Contact',
            '3. Emergency',
            '4. Medical',
            '5. Department',
          ].map((step) => (
            <span
              key={step}
              className="px-2.5 py-0.5 rounded-full bg-[#F7F9FA] border border-[#E5EDF1] text-[#334758]"
            >
              {step}
            </span>
          ))}
        </div>

        {potentialDuplicate && (
          <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-[#D97706] shrink-0" />
            <span>
              <strong>Possible Duplicate Detected:</strong> {potentialDuplicate.fullName} (
              {potentialDuplicate.id} &middot; {potentialDuplicate.phone}) already exists in the
              registry.
            </span>
          </div>
        )}

        {/* 1. Personal Information */}
        <section className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5EDF1]">
            <h4 className="text-xs font-semibold text-[#172B3A] flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
                <User className="w-3.5 h-3.5" />
              </span>
              1. Personal Information
            </h4>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-white border border-[#E5EDF1] text-[#147F80]">
                {nextPatientId}
              </span>
              <div className="flex items-center gap-1.5">
                <Avatar name={watchedName || 'Patient'} src={watchedPhoto} size="xs" />
                <span className="text-[11px] font-medium text-[#64748B] tabular-nums">
                  Age: {autoAge}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className={LABEL_CLS}>Full Name *</label>
              <input
                type="text"
                placeholder="e.g., Aarav Subramanian"
                {...register('fullName', { required: 'Full name is required' })}
                className={getInputCls(errors.fullName)}
              />
              {errors.fullName && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label className={LABEL_CLS}>Date of Birth *</label>
              <input
                type="date"
                max={dayjs().format('YYYY-MM-DD')}
                {...register('dob', { required: 'Date of birth is required' })}
                className={getInputCls(errors.dob)}
              />
              {errors.dob && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.dob.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={LABEL_CLS}>Gender *</label>
                <select {...register('gender', { required: true })} className={INPUT_CLS}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Blood Group *</label>
                <select {...register('bloodGroup', { required: true })} className={INPUT_CLS}>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className={LABEL_CLS}>Profile Photograph URL (optional)</label>
              <input
                type="url"
                placeholder="https://... (defaults to initials avatar)"
                {...register('photo')}
                className={INPUT_CLS}
              />
            </div>
          </div>
        </section>

        {/* 2. Contact Information */}
        <section className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3.5">
          <h4 className="text-xs font-semibold text-[#172B3A] flex items-center gap-2 pb-2 border-b border-[#E5EDF1]">
            <span className="w-6 h-6 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
              <Phone className="w-3.5 h-3.5" />
            </span>
            2. Contact Information
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className={LABEL_CLS}>Mobile Number *</label>
              <input
                type="tel"
                placeholder="+91 98421 44101"
                {...register('phone', {
                  required: 'Mobile number is required',
                  minLength: { value: 10, message: 'Enter at least 10 digits' },
                })}
                className={getInputCls(errors.phone)}
              />
              {errors.phone && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <label className={LABEL_CLS}>Email Address</label>
              <input
                type="email"
                placeholder="patient@example.in"
                {...register('email', {
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email format' },
                })}
                className={getInputCls(errors.email)}
              />
              {errors.email && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className={LABEL_CLS}>Alternative Contact</label>
              <input
                type="tel"
                placeholder="Secondary phone (optional)"
                {...register('altPhone')}
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label className={LABEL_CLS}>PIN Code</label>
              <input
                type="text"
                placeholder="625020"
                {...register('pinCode')}
                className={INPUT_CLS}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Street Address *</label>
              <input
                type="text"
                placeholder="House/Flat No., Street, Locality"
                {...register('address', { required: 'Street address is required' })}
                className={getInputCls(errors.address)}
              />
              {errors.address && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.address.message}</p>
              )}
            </div>

            <div>
              <label className={LABEL_CLS}>City</label>
              <input type="text" placeholder="Madurai" {...register('city')} className={INPUT_CLS} />
            </div>

            <div>
              <label className={LABEL_CLS}>State</label>
              <input
                type="text"
                placeholder="Tamil Nadu"
                {...register('state')}
                className={INPUT_CLS}
              />
            </div>
          </div>
        </section>

        {/* 3. Emergency Contact */}
        <section className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3.5">
          <h4 className="text-xs font-semibold text-[#172B3A] flex items-center gap-2 pb-2 border-b border-[#E5EDF1]">
            <span className="w-6 h-6 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-3.5 h-3.5" />
            </span>
            3. Emergency Contact
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className={LABEL_CLS}>Contact Person *</label>
              <input
                type="text"
                placeholder="e.g., Lakshmi Karthik"
                {...register('emergencyPerson', { required: 'Emergency contact person is required' })}
                className={getInputCls(errors.emergencyPerson)}
              />
              {errors.emergencyPerson && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.emergencyPerson.message}</p>
              )}
            </div>

            <div>
              <label className={LABEL_CLS}>Relationship</label>
              <input
                type="text"
                placeholder="Spouse / Parent / Sibling"
                {...register('emergencyRelation')}
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label className={LABEL_CLS}>Emergency Phone *</label>
              <input
                type="tel"
                placeholder="+91 98421 44102"
                {...register('emergencyPhone', { required: 'Emergency phone is required' })}
                className={getInputCls(errors.emergencyPhone)}
              />
              {errors.emergencyPhone && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.emergencyPhone.message}</p>
              )}
            </div>
          </div>
        </section>

        {/* 4. Medical Information */}
        <section className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3.5">
          <h4 className="text-xs font-semibold text-[#172B3A] flex items-center gap-2 pb-2 border-b border-[#E5EDF1]">
            <span className="w-6 h-6 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
              <HeartPulse className="w-3.5 h-3.5" />
            </span>
            4. Medical Information
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL_CLS}>Existing Medical Conditions</label>
              <input
                type="text"
                placeholder="e.g., Hypertension, Type 2 Diabetes"
                {...register('medicalHistory')}
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label className={LABEL_CLS}>Known Allergies</label>
              <input
                type="text"
                placeholder="Drug, food, or environmental allergies"
                {...register('allergies')}
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label className={LABEL_CLS}>Current Medications</label>
              <input
                type="text"
                placeholder="e.g., Telmisartan 40mg OD"
                {...register('currentMedications')}
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label className={LABEL_CLS}>Additional Clinical Notes</label>
              <input
                type="text"
                placeholder="Baseline remarks for clinical intake"
                {...register('medicalNotes')}
                className={INPUT_CLS}
              />
            </div>
          </div>
        </section>

        {/* 5. Department & Doctor Assignment */}
        <section className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3.5">
          <h4 className="text-xs font-semibold text-[#172B3A] flex items-center gap-2 pb-2 border-b border-[#E5EDF1]">
            <span className="w-6 h-6 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
              <Building2 className="w-3.5 h-3.5" />
            </span>
            5. Department &amp; Doctor Assignment
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className={LABEL_CLS}>Department</label>
              <select {...register('assignedDepartment')} className={INPUT_CLS}>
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
              <label className={LABEL_CLS}>Assigned Doctor</label>
              <select {...register('assignedDoctorId')} className={INPUT_CLS}>
                <option value="">Auto / On-call Consultant</option>
                {sortedDoctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} ({doc.department})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={LABEL_CLS}>Patient Priority</label>
              <select {...register('carePriority')} className={INPUT_CLS}>
                {CARE_PRIORITIES.map((cp) => (
                  <option key={cp} value={cp}>
                    {cp}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={LABEL_CLS}>Registration Date</label>
              <input type="date" {...register('registrationDate')} className={INPUT_CLS} />
            </div>

            <div>
              <label className={LABEL_CLS}>Registration Type</label>
              <select {...register('registrationType')} className={INPUT_CLS}>
                {REGISTRATION_TYPES.map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={LABEL_CLS}>Patient Status</label>
              <select {...register('status')} className={INPUT_CLS}>
                {PATIENT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
      </form>
    </Modal>
  );
}
