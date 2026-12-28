import React, { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import dayjs from 'dayjs';
import {
  User,
  Phone,
  Briefcase,
  Building2,
  ShieldAlert,
  RotateCcw,
} from 'lucide-react';
import Modal from '../../../../components/common/Modal';
import Avatar from '../../../../components/common/Avatar';
import { generateNextId } from '../../../../utils/formatters';

const INPUT_BASE =
  'w-full h-9 px-3 text-[12.5px] text-[#172B3A] bg-white border rounded-lg placeholder:text-[#94A3B8] focus:outline-none transition-colors';

const getInputCls = (hasError) =>
  `${INPUT_BASE} ${
    hasError
      ? 'border-[#DC5555] focus:border-[#DC5555] focus:ring-2 focus:ring-[#DC5555]/15'
      : 'border-[#E5EDF1] hover:border-[#CBD5E1] focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15'
  }`;

const LABEL_CLS = 'block text-[11.5px] font-medium text-[#172B3A] mb-1';

const SHIFT_PRESETS = [
  'Day (08:00 AM – 04:00 PM)',
  'Day (09:00 AM – 06:00 PM)',
  'Morning (07:00 AM – 03:00 PM)',
  'Evening (02:00 PM – 10:00 PM)',
  'Night (10:00 PM – 06:00 AM)',
  'Rotational',
];

/**
 * Multi-section Hospital Staff Registration & Editing Modal unified with MedNexus form architecture.
 */
export default function StaffFormModal({
  isOpen,
  onClose,
  initialData = null,
  staff = [],
  departments = [],
  staffRoles = [],
  staffStatuses = [],
  onSave,
}) {
  const isEditing = Boolean(initialData?.id);

  const nextStaffId = useMemo(
    () => (isEditing ? initialData.id : generateNextId('STF', staff, 301)),
    [isEditing, initialData, staff]
  );

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm();

  const watchedName = watch('name') || '';
  const watchedPhoto = watch('photo') || '';

  const buildDefaults = () =>
    initialData
      ? {
          ...initialData,
          employmentType: initialData.employmentType || 'Full-Time Permanent',
          joinDate: initialData.joinDate || dayjs().format('YYYY-MM-DD'),
          emergencyContactName: initialData.emergencyContactName || '',
          emergencyContactPhone: initialData.emergencyContactPhone || '',
          photo: initialData.photo || '',
        }
      : {
          name: '',
          photo: '',
          designation: '',
          department: departments[0]?.name || 'General Medicine',
          role: 'Staff Nurse',
          employmentType: 'Full-Time Permanent',
          joinDate: dayjs().format('YYYY-MM-DD'),
          shift: 'Day (08:00 AM – 04:00 PM)',
          phone: '',
          email: '',
          status: 'On Duty',
          emergencyContactName: '',
          emergencyContactPhone: '',
        };

  useEffect(() => {
    if (isOpen) {
      reset(buildDefaults());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialData]);

  const onSubmit = (values) => {
    onSave(values, editingIdOrNull(initialData));
  };

  function editingIdOrNull(data) {
    return data?.id || null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Staff Profile · ${initialData.id}` : 'Add Staff Member'}
      subtitle="Configure employee profile, functional role, department coverage, shift schedule, and emergency contact."
      size="lg"
      footer={
        <div className="w-full flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => reset(buildDefaults())}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-[#64748B] hover:text-[#172B3A] bg-white border border-[#E5EDF1] hover:bg-[#F1F5F7] rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 text-xs font-medium text-[#172B3A] bg-white border border-[#E5EDF1] hover:bg-[#F1F5F7] rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="staff-form"
              className="h-9 px-5 text-xs font-semibold text-white bg-[#147F80] hover:bg-[#0F6B6C] rounded-lg shadow-[0_2px_8px_-2px_rgba(20,127,128,0.45)] transition-all"
            >
              {isEditing ? 'Save Staff Changes' : 'Register Staff Member'}
            </button>
          </div>
        </div>
      }
    >
      <form id="staff-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4 pb-2">
        {/* 1. Personal Information */}
        <section className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5EDF1]">
            <h4 className="text-xs font-semibold text-[#172B3A] flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
                <User className="w-3.5 h-3.5" />
              </span>
              1. Personal Information
            </h4>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-white border border-[#E5EDF1] text-[#147F80]">
                {nextStaffId}
              </span>
              <Avatar name={watchedName || 'Staff'} src={watchedPhoto} size="xs" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Full Name *</label>
              <input
                type="text"
                placeholder="e.g., Sr. Meera Krishnan"
                {...register('name', { required: 'Staff member name is required' })}
                className={getInputCls(errors.name)}
              />
              {errors.name && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className={LABEL_CLS}>Employment Status</label>
              <select {...register('status')} className={getInputCls(false)}>
                {staffStatuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className={LABEL_CLS}>Profile Photograph URL (optional)</label>
              <input
                type="url"
                placeholder="https://... (defaults to initials avatar)"
                {...register('photo')}
                className={getInputCls(false)}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL_CLS}>Phone Number *</label>
              <input
                type="tel"
                placeholder="+91 98421 00000"
                {...register('phone', { required: 'Contact phone is required' })}
                className={getInputCls(errors.phone)}
              />
              {errors.phone && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <label className={LABEL_CLS}>Work Email</label>
              <input
                type="email"
                placeholder="name@mednexus.in"
                {...register('email', {
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email format' },
                })}
                className={getInputCls(errors.email)}
              />
              {errors.email && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.email.message}</p>
              )}
            </div>
          </div>
        </section>

        {/* 3. Employment & Designation */}
        <section className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3.5">
          <h4 className="text-xs font-semibold text-[#172B3A] flex items-center gap-2 pb-2 border-b border-[#E5EDF1]">
            <span className="w-6 h-6 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
              <Briefcase className="w-3.5 h-3.5" />
            </span>
            3. Employment &amp; Role Information
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL_CLS}>Designation / Title *</label>
              <input
                type="text"
                placeholder="e.g., Senior ICU Nurse"
                {...register('designation', { required: 'Designation is required' })}
                className={getInputCls(errors.designation)}
              />
              {errors.designation && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.designation.message}</p>
              )}
            </div>

            <div>
              <label className={LABEL_CLS}>Functional Role</label>
              <select {...register('role')} className={getInputCls(false)}>
                {staffRoles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={LABEL_CLS}>Employment Type</label>
              <select {...register('employmentType')} className={getInputCls(false)}>
                <option value="Full-Time Permanent">Full-Time Permanent</option>
                <option value="Shift Contract">Shift Contract</option>
                <option value="Part-Time Specialist">Part-Time Specialist</option>
              </select>
            </div>

            <div>
              <label className={LABEL_CLS}>Joining Date</label>
              <input type="date" {...register('joinDate')} className={getInputCls(false)} />
            </div>
          </div>
        </section>

        {/* 4. Department Assignment & Shift */}
        <section className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3.5">
          <h4 className="text-xs font-semibold text-[#172B3A] flex items-center gap-2 pb-2 border-b border-[#E5EDF1]">
            <span className="w-6 h-6 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
              <Building2 className="w-3.5 h-3.5" />
            </span>
            4. Department Assignment &amp; Shift Schedule
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL_CLS}>Assigned Department</label>
              <select {...register('department')} className={getInputCls(false)}>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={LABEL_CLS}>Shift Schedule *</label>
              <select {...register('shift', { required: true })} className={getInputCls(false)}>
                {SHIFT_PRESETS.map((sh) => (
                  <option key={sh} value={sh}>
                    {sh}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* 5. Emergency Contact */}
        <section className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3.5">
          <h4 className="text-xs font-semibold text-[#172B3A] flex items-center gap-2 pb-2 border-b border-[#E5EDF1]">
            <span className="w-6 h-6 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-3.5 h-3.5" />
            </span>
            5. Emergency Contact
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL_CLS}>Emergency Contact Name</label>
              <input
                type="text"
                placeholder="e.g., R. Subramanian"
                {...register('emergencyContactName')}
                className={getInputCls(false)}
              />
            </div>

            <div>
              <label className={LABEL_CLS}>Emergency Phone</label>
              <input
                type="tel"
                placeholder="+91 98421 00001"
                {...register('emergencyContactPhone')}
                className={getInputCls(false)}
              />
            </div>
          </div>
        </section>
      </form>
    </Modal>
  );
}
