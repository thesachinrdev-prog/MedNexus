import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Modal from '../common/Modal';
import { useHospital } from '../../context/HospitalContext';

export default function DoctorFormModal({ isOpen, onClose, initialData = null }) {
  const { addDoctor, updateDoctor, departments } = useHospital();
  const isEditing = Boolean(initialData?.id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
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

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        reset({ ...initialData });
      } else {
        reset({
          name: '',
          specialization: '',
          department: departments[0]?.name || 'Cardiology',
          qualification: '',
          experience: 8,
          phone: '',
          email: '',
          consultationFee: 800,
          availability: 'Mon–Sat · 09:30 AM – 04:30 PM',
          status: 'Available',
        });
      }
    }
  }, [isOpen, initialData, reset, departments]);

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
      title={isEditing ? `Edit Doctor · ${initialData.name}` : 'Add Medical Specialist'}
      subtitle="Configure clinical credentials, consultation fee, and availability."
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
            form="doctor-form"
            className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
          >
            {isEditing ? 'Update Doctor' : 'Add Doctor'}
          </button>
        </>
      }
    >
      <form id="doctor-form" onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
          <input
            type="text"
            placeholder="Dr. Sanjay Menon"
            {...register('name', { required: 'Doctor name is required' })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
          {errors.name && <p className="text-[11px] text-red-600 mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Department *</label>
          <select
            {...register('department', { required: true })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Specialization *</label>
          <input
            type="text"
            placeholder="e.g., Interventional Cardiology"
            {...register('specialization', { required: 'Specialization is required' })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
          {errors.specialization && (
            <p className="text-[11px] text-red-600 mt-1">{errors.specialization.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Qualification *</label>
          <input
            type="text"
            placeholder="MBBS, MD, DM"
            {...register('qualification', { required: 'Qualification is required' })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
          {errors.qualification && (
            <p className="text-[11px] text-red-600 mt-1">{errors.qualification.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Experience (Years) *</label>
          <input
            type="number"
            min="1"
            max="60"
            {...register('experience', { required: 'Experience is required', min: 1 })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Consultation Fee (₹) *</label>
          <input
            type="number"
            min="100"
            step="50"
            {...register('consultationFee', { required: 'Fee is required', min: 100 })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Contact Number *</label>
          <input
            type="tel"
            placeholder="+91 98450 11200"
            {...register('phone', { required: 'Phone is required' })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
          {errors.phone && <p className="text-[11px] text-red-600 mt-1">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
          <input
            type="email"
            placeholder="doctor@mednexus.in"
            {...register('email')}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Availability Window *</label>
          <input
            type="text"
            placeholder="Mon–Sat · 09:30 AM – 04:00 PM"
            {...register('availability', { required: 'Availability is required' })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Current Status</label>
          <select
            {...register('status')}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
          >
            <option value="Available">Available</option>
            <option value="In Consultation">In Consultation</option>
            <option value="On Leave">On Leave</option>
          </select>
        </div>
      </form>
    </Modal>
  );
}

