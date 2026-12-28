import React, { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import {
  User,
  Award,
  Building2,
  Phone,
  Clock,
  RotateCcw,
} from 'lucide-react';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import { useHospital } from '../../context/HospitalContext';
import { generateNextId } from '../../utils/formatters';

const INPUT_BASE =
  'w-full h-9 px-3 text-[12.5px] text-[#172B3A] bg-white border rounded-lg placeholder:text-[#94A3B8] focus:outline-none transition-colors';

const getInputCls = (hasError) =>
  `${INPUT_BASE} ${
    hasError
      ? 'border-[#DC5555] focus:border-[#DC5555] focus:ring-2 focus:ring-[#DC5555]/15'
      : 'border-[#E5EDF1] hover:border-[#CBD5E1] focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15'
  }`;

const LABEL_CLS = 'block text-[11.5px] font-medium text-[#172B3A] mb-1';

export default function DoctorFormModal({ isOpen, onClose, initialData = null }) {
  const { doctors, addDoctor, updateDoctor, departments } = useHospital();
  const isEditing = Boolean(initialData?.id);

  const nextDoctorId = useMemo(
    () => (isEditing ? initialData.id : generateNextId('DOC', doctors, 201)),
    [isEditing, initialData, doctors]
  );

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      photo: '',
      specialization: '',
      department: 'Cardiology',
      qualification: '',
      experience: 5,
      phone: '',
      email: '',
      consultationFee: 800,
      availability: 'Mon–Sat · 09:30 AM – 04:30 PM',
      status: 'Available',
    },
  });

  const watchedName = watch('name') || '';
  const watchedPhoto = watch('photo') || '';

  const buildDefaults = () =>
    initialData
      ? { ...initialData }
      : {
          name: '',
          photo: '',
          specialization: '',
          department: departments[0]?.name || 'Cardiology',
          qualification: '',
          experience: 8,
          phone: '',
          email: '',
          consultationFee: 800,
          availability: 'Mon–Sat · 09:30 AM – 04:30 PM',
          status: 'Available',
        };

  useEffect(() => {
    if (isOpen) {
      reset(buildDefaults());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialData]);

  const onSubmit = (values) => {
    if (isEditing) {
      updateDoctor(initialData.id, values);
    } else {
      addDoctor(values);
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Doctor Profile · ${initialData.id}` : 'Add Medical Specialist'}
      subtitle="Configure consultant credentials, department assignment, consultation fee, and availability."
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
              form="doctor-form"
              className="h-9 px-5 text-xs font-semibold text-white bg-[#147F80] hover:bg-[#0F6B6C] rounded-lg shadow-[0_2px_8px_-2px_rgba(20,127,128,0.45)] transition-all"
            >
              {isEditing ? 'Save Doctor Changes' : 'Register Doctor'}
            </button>
          </div>
        </div>
      }
    >
      <form id="doctor-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4 pb-2">
        {/* 1. Personal & Profile Information */}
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
                {nextDoctorId}
              </span>
              <Avatar name={watchedName || 'Doctor'} src={watchedPhoto} size="xs" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Full Name *</label>
              <input
                type="text"
                placeholder="e.g., Dr. Sanjay Menon"
                {...register('name', { required: 'Doctor name is required' })}
                className={getInputCls(errors.name)}
              />
              {errors.name && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className={LABEL_CLS}>Duty Status</label>
              <select {...register('status')} className={getInputCls(false)}>
                <option value="Available">Available</option>
                <option value="In Consultation">In Consultation</option>
                <option value="On Leave">On Leave</option>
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

        {/* 2. Department & Specialization */}
        <section className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3.5">
          <h4 className="text-xs font-semibold text-[#172B3A] flex items-center gap-2 pb-2 border-b border-[#E5EDF1]">
            <span className="w-6 h-6 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
              <Building2 className="w-3.5 h-3.5" />
            </span>
            2. Department Assignment &amp; Specialization
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL_CLS}>Clinical Department *</label>
              <select {...register('department', { required: true })} className={getInputCls(false)}>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={LABEL_CLS}>Medical Specialization *</label>
              <input
                type="text"
                placeholder="e.g., Interventional Cardiology"
                {...register('specialization', { required: 'Specialization is required' })}
                className={getInputCls(errors.specialization)}
              />
              {errors.specialization && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.specialization.message}</p>
              )}
            </div>
          </div>
        </section>

        {/* 3. Professional Information & Qualifications */}
        <section className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3.5">
          <h4 className="text-xs font-semibold text-[#172B3A] flex items-center gap-2 pb-2 border-b border-[#E5EDF1]">
            <span className="w-6 h-6 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
              <Award className="w-3.5 h-3.5" />
            </span>
            3. Qualifications &amp; Clinical Experience
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-1">
              <label className={LABEL_CLS}>Qualification *</label>
              <input
                type="text"
                placeholder="MBBS, MD, DM"
                {...register('qualification', { required: 'Qualification is required' })}
                className={getInputCls(errors.qualification)}
              />
              {errors.qualification && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.qualification.message}</p>
              )}
            </div>

            <div>
              <label className={LABEL_CLS}>Experience (Years) *</label>
              <input
                type="number"
                min="1"
                max="60"
                {...register('experience', { required: 'Experience is required', min: 1 })}
                className={getInputCls(errors.experience)}
              />
              {errors.experience && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.experience.message}</p>
              )}
            </div>

            <div>
              <label className={LABEL_CLS}>Consultation Fee (₹) *</label>
              <input
                type="number"
                min="100"
                step="50"
                {...register('consultationFee', { required: 'Fee is required', min: 100 })}
                className={getInputCls(errors.consultationFee)}
              />
              {errors.consultationFee && (
                <p className="text-[11px] text-[#DC5555] mt-1">
                  {errors.consultationFee.message}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* 4. Contact & Availability */}
        <section className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3.5">
          <h4 className="text-xs font-semibold text-[#172B3A] flex items-center gap-2 pb-2 border-b border-[#E5EDF1]">
            <span className="w-6 h-6 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
              <Phone className="w-3.5 h-3.5" />
            </span>
            4. Contact Information &amp; Availability
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL_CLS}>Contact Number *</label>
              <input
                type="tel"
                placeholder="+91 98450 11200"
                {...register('phone', { required: 'Phone is required' })}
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
                placeholder="doctor@mednexus.in"
                {...register('email')}
                className={getInputCls(false)}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>
                <Clock className="w-3 h-3 inline mr-1 text-[#147F80]" />
                OP Availability &amp; Scheduling Window *
              </label>
              <input
                type="text"
                placeholder="Mon–Sat · 09:30 AM – 04:00 PM"
                {...register('availability', { required: 'Availability is required' })}
                className={getInputCls(errors.availability)}
              />
              {errors.availability && (
                <p className="text-[11px] text-[#DC5555] mt-1">{errors.availability.message}</p>
              )}
            </div>
          </div>
        </section>
      </form>
    </Modal>
  );
}
