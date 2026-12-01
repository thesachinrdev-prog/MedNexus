import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Modal from '../common/Modal';
import { useHospital } from '../../context/HospitalContext';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const PATIENT_STATUSES = ['Active', 'Outpatient', 'Admitted', 'Discharged'];

export default function PatientFormModal({ isOpen, onClose, initialData = null }) {
  const { addPatient, updatePatient } = useHospital();
  const isEditing = Boolean(initialData?.id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: '',
      dob: '',
      gender: 'Male',
      bloodGroup: 'O+',
      phone: '',
      email: '',
      address: '',
      emergencyContact: '',
      medicalHistory: '',
      allergies: '',
      status: 'Active',
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        reset({ ...initialData });
      } else {
        reset({
          fullName: '',
          dob: '',
          gender: 'Male',
          bloodGroup: 'O+',
          phone: '',
          email: '',
          address: '',
          emergencyContact: '',
          medicalHistory: '',
          allergies: '',
          status: 'Active',
        });
      }
    }
  }, [isOpen, initialData, reset]);

  const onSubmit = (values) => {
    if (isEditing) {
      updatePatient(initialData.id, values);
    } else {
      addPatient(values);
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Patient · ${initialData.id}` : 'Register New Patient'}
      subtitle="Enter demographic, contact, and baseline clinical details."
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
            form="patient-form"
            className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
          >
            {isEditing ? 'Save Changes' : 'Register Patient'}
          </button>
        </>
      }
    >
      <form id="patient-form" onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
          <input
            type="text"
            placeholder="e.g., Aarav Sharma"
            {...register('fullName', { required: 'Full name is required' })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
          {errors.fullName && <p className="text-[11px] text-red-600 mt-1">{errors.fullName.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Date of Birth *</label>
          <input
            type="date"
            {...register('dob', { required: 'Date of birth is required' })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
          {errors.dob && <p className="text-[11px] text-red-600 mt-1">{errors.dob.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Gender *</label>
          <select
            {...register('gender', { required: true })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Blood Group *</label>
          <select
            {...register('bloodGroup', { required: true })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
          >
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number *</label>
          <input
            type="tel"
            placeholder="+91 98801 44101"
            {...register('phone', {
              required: 'Phone number is required',
              minLength: { value: 10, message: 'Enter a valid phone number' },
            })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
          {errors.phone && <p className="text-[11px] text-red-600 mt-1">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
          <input
            type="email"
            placeholder="patient@example.com"
            {...register('email', {
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Invalid email address',
              },
            })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
          {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Emergency Contact *</label>
          <input
            type="text"
            placeholder="Name & Phone (+91 ...)"
            {...register('emergencyContact', { required: 'Emergency contact is required' })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
          {errors.emergencyContact && (
            <p className="text-[11px] text-red-600 mt-1">{errors.emergencyContact.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Patient Status</label>
          <select
            {...register('status')}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
          >
            {PATIENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-700 mb-1">Residential Address *</label>
          <input
            type="text"
            placeholder="House/Flat No., Street, Locality, City & PIN"
            {...register('address', { required: 'Address is required' })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
          {errors.address && <p className="text-[11px] text-red-600 mt-1">{errors.address.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Medical History</label>
          <textarea
            rows={2}
            placeholder="Chronic conditions, past surgeries..."
            {...register('medicalHistory')}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Known Allergies</label>
          <textarea
            rows={2}
            placeholder="Drug, food, or environmental allergies..."
            {...register('allergies')}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
        </div>
      </form>
    </Modal>
  );
}

