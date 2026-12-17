import React, { useEffect, useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import { Printer, CheckCircle2, User, Phone, ShieldAlert, HeartPulse, ClipboardList } from 'lucide-react';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import { useHospital } from '../../context/HospitalContext';
import { calculateAge, formatDate } from '../../utils/formatters';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const PATIENT_STATUSES = ['Active', 'Outpatient', 'Admitted', 'Discharged'];
const REGISTRATION_TYPES = ['Outpatient (OP)', 'Inpatient (IP)', 'Emergency', 'Health Checkup'];

export default function PatientFormModal({ isOpen, onClose, initialData = null }) {
  const { patients, departments, settings, addPatient, updatePatient } = useHospital();
  const isEditing = Boolean(initialData?.id);
  const [createdSlip, setCreatedSlip] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm();

  const watchedName = watch('fullName') || '';
  const watchedDob = watch('dob') || '';
  const watchedPhone = watch('phone') || '';
  const watchedPhoto = watch('photo') || '';

  const autoAge = useMemo(() => {
    if (!watchedDob) return '—';
    const age = calculateAge(watchedDob);
    return Number.isFinite(Number(age)) ? `${age} yrs` : '—';
  }, [watchedDob]);

  // Live duplicate detector while typing
  const potentialDuplicate = useMemo(() => {
    if (isEditing) return null;
    const cleanPhone = String(watchedPhone || '').replace(/\D/g, '').slice(-10);
    const cleanName = String(watchedName || '').trim().toLowerCase();
    if (cleanPhone.length < 10 && cleanName.length < 3) return null;
    return patients.find((p) => {
      const pPhone = String(p.phone || '').replace(/\D/g, '').slice(-10);
      if (cleanPhone.length >= 10 && pPhone === cleanPhone) return true;
      if (cleanName.length >= 4 && p.fullName.trim().toLowerCase() === cleanName) return true;
      return false;
    });
  }, [patients, watchedPhone, watchedName, isEditing]);

  useEffect(() => {
    if (isOpen) {
      setCreatedSlip(null);
      if (initialData) {
        reset({
          fullName: initialData.fullName || '',
          dob: initialData.dob || '',
          gender: initialData.gender || 'Male',
          bloodGroup: initialData.bloodGroup || 'O+',
          photo: initialData.photo || '',
          phone: initialData.phone || '',
          email: initialData.email || '',
          address: initialData.address || '',
          city: initialData.city || '',
          state: initialData.state || '',
          pinCode: initialData.pinCode || '',
          emergencyPerson: initialData.emergencyPerson || initialData.emergencyContact?.split('(')[0]?.trim() || '',
          emergencyRelation: initialData.emergencyRelation || 'Family Member',
          emergencyPhone: initialData.emergencyPhone || '',
          emergencyContact: initialData.emergencyContact || '',
          allergies: initialData.allergies || '',
          medicalHistory: initialData.medicalHistory || '',
          currentMedications: initialData.currentMedications || '',
          medicalNotes: initialData.medicalNotes || '',
          registrationDate: initialData.registrationDate || dayjs().format('YYYY-MM-DD'),
          registrationType: initialData.registrationType || 'Outpatient (OP)',
          assignedDepartment: initialData.assignedDepartment || departments[0]?.name || 'General Medicine',
          status: initialData.status || 'Active',
        });
      } else {
        reset({
          fullName: '',
          dob: '',
          gender: 'Male',
          bloodGroup: 'O+',
          photo: '',
          phone: '',
          email: '',
          address: '',
          city: 'Madurai',
          state: 'Tamil Nadu',
          pinCode: '',
          emergencyPerson: '',
          emergencyRelation: 'Spouse / Parent',
          emergencyPhone: '',
          allergies: '',
          medicalHistory: '',
          currentMedications: '',
          medicalNotes: '',
          registrationDate: dayjs().format('YYYY-MM-DD'),
          registrationType: 'Outpatient (OP)',
          assignedDepartment: departments[0]?.name || 'General Medicine',
          status: 'Active',
        });
      }
    }
  }, [isOpen, initialData, departments, reset]);

  const onSubmit = (values) => {
    const composedAddress = [values.address, values.city, values.state, values.pinCode]
      .filter(Boolean)
      .filter((part, i, arr) => i === 0 || !String(values.address || '').includes(part))
      .join(', ');

    const composedEmergency =
      values.emergencyPerson && values.emergencyPhone
        ? `${values.emergencyPerson} (${values.emergencyRelation ? `${values.emergencyRelation} · ` : ''}${values.emergencyPhone})`
        : values.emergencyContact || values.emergencyPerson || '';

    const payload = {
      ...values,
      address: composedAddress || values.address,
      emergencyContact: composedEmergency,
    };

    if (isEditing) {
      updatePatient(initialData.id, payload);
      onClose();
    } else {
      const created = addPatient(payload);
      if (created) {
        setCreatedSlip(created);
      }
    }
  };

  const handlePrintSlip = (pat) => {
    const doc = new jsPDF({ unit: 'mm', format: 'a5' });
    doc.setFillColor(20, 127, 128);
    doc.rect(0, 0, 148, 22, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(settings?.hospitalName || 'MedNexus Medical Centre', 10, 11);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('PATIENT REGISTRATION SLIP', 10, 17);

    doc.setTextColor(23, 43, 58);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`Patient ID: ${pat.id}`, 10, 32);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const lines = [
      `Name: ${pat.fullName}`,
      `Age / Gender: ${calculateAge(pat.dob)} yrs / ${pat.gender}   Blood Group: ${pat.bloodGroup}`,
      `Phone: ${pat.phone}`,
      `Email: ${pat.email || '—'}`,
      `Address: ${pat.address || '—'}`,
      `Emergency Contact: ${pat.emergencyContact || '—'}`,
      `Registration Type: ${pat.registrationType || 'Outpatient (OP)'} (${pat.assignedDepartment || 'General'})`,
      `Registered Date: ${formatDate(pat.registrationDate)}`,
      `Known Allergies: ${pat.allergies || 'None recorded'}`,
    ];
    let y = 40;
    lines.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, 128);
      doc.text(wrapped, 10, y);
      y += wrapped.length * 5.2 + 1.5;
    });
    doc.save(`MedNexus_Registration_${pat.id}.pdf`);
  };

  if (createdSlip) {
    return (
      <Modal
        isOpen={isOpen}
        onClose={() => {
          setCreatedSlip(null);
          onClose();
        }}
        title="Patient Registered Successfully"
        subtitle={`Unique Patient ID ${createdSlip.id} generated and synchronized across all modules.`}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => handlePrintSlip(createdSlip)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#172B3A] bg-white border border-[#E5EDF1] rounded-lg hover:bg-[#F8FAFC]"
            >
              <Printer className="w-3.5 h-3.5 text-[#147F80]" />
              Download Registration Slip (PDF)
            </button>
            <button
              type="button"
              onClick={() => {
                setCreatedSlip(null);
                onClose();
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#147F80] hover:bg-[#0F6B6C] rounded-lg"
            >
              Done
            </button>
          </>
        }
      >
        <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-5 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-[#E5EDF1]">
            <CheckCircle2 className="w-6 h-6 text-[#16A37A] shrink-0" />
            <div>
              <p className="text-sm font-semibold text-[#172B3A]">{createdSlip.fullName}</p>
              <p className="text-xs font-mono text-[#147F80]">{createdSlip.id}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-[#64748B]">Age &amp; Gender:</span>{' '}
              <strong className="text-[#172B3A]">
                {calculateAge(createdSlip.dob)} yrs · {createdSlip.gender}
              </strong>
            </div>
            <div>
              <span className="text-[#64748B]">Blood Group:</span>{' '}
              <strong className="text-[#DC6262]">{createdSlip.bloodGroup}</strong>
            </div>
            <div>
              <span className="text-[#64748B]">Phone:</span>{' '}
              <strong className="text-[#172B3A]">{createdSlip.phone}</strong>
            </div>
            <div>
              <span className="text-[#64748B]">Department:</span>{' '}
              <strong className="text-[#172B3A]">{createdSlip.assignedDepartment || 'General Medicine'}</strong>
            </div>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Patient Record · ${initialData.id}` : 'Patient Registration'}
      subtitle="Structured clinical intake covering demographics, contacts, medical alerts, and department routing."
      size="xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-[#172B3A] bg-white border border-[#E5EDF1] rounded-lg hover:bg-[#F8FAFC]"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="patient-form"
            className="px-5 py-2 text-xs font-semibold text-white bg-[#147F80] hover:bg-[#0F6B6C] rounded-lg transition-colors"
          >
            {isEditing ? 'Save Patient Changes' : 'Complete Registration'}
          </button>
        </>
      }
    >
      <form id="patient-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {potentialDuplicate && (
          <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#E5A23C] shrink-0" />
            <span>
              <strong>Possible Duplicate Detected:</strong>{' '}
              {potentialDuplicate.fullName} ({potentialDuplicate.id} · {potentialDuplicate.phone}) already exists in the registry.
            </span>
          </div>
        )}

        {/* A. Personal Information */}
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-[#E5EDF1] pb-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#147F80] flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              A. Personal Information
            </h4>
            <div className="flex items-center gap-2">
              <Avatar name={watchedName || 'Patient'} src={watchedPhoto} size="xs" />
              <span className="text-[11px] font-medium text-[#64748B]">Age: {autoAge}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Full Name *</label>
              <input
                type="text"
                placeholder="e.g., Aarav Subramanian"
                {...register('fullName', { required: 'Full name is required' })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
              {errors.fullName && <p className="text-[11px] text-[#DC6262] mt-1">{errors.fullName.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Date of Birth *</label>
              <input
                type="date"
                {...register('dob', { required: 'Date of birth is required' })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
              {errors.dob && <p className="text-[11px] text-[#DC6262] mt-1">{errors.dob.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Gender *</label>
              <select
                {...register('gender', { required: true })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white focus:outline-none focus:border-[#147F80]"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Blood Group *</label>
              <select
                {...register('bloodGroup', { required: true })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white focus:outline-none focus:border-[#147F80]"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Profile Photograph URL (optional)
              </label>
              <input
                type="url"
                placeholder="https://... (defaults to initials avatar)"
                {...register('photo')}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
          </div>
        </section>

        {/* B. Contact Information */}
        <section className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#147F80] flex items-center gap-1.5 border-b border-[#E5EDF1] pb-2">
            <Phone className="w-3.5 h-3.5" />
            B. Contact Information
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Mobile Number *</label>
              <input
                type="tel"
                placeholder="+91 98421 44101"
                {...register('phone', {
                  required: 'Mobile number is required',
                  minLength: { value: 10, message: 'Enter a valid 10-digit mobile number' },
                })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
              {errors.phone && <p className="text-[11px] text-[#DC6262] mt-1">{errors.phone.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Email Address</label>
              <input
                type="email"
                placeholder="patient@example.in"
                {...register('email', {
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email format' },
                })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
              {errors.email && <p className="text-[11px] text-[#DC6262] mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">PIN Code</label>
              <input
                type="text"
                placeholder="625020"
                {...register('pinCode')}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Street Address *</label>
              <input
                type="text"
                placeholder="House/Flat No., Street, Locality"
                {...register('address', { required: 'Address is required' })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
              {errors.address && <p className="text-[11px] text-[#DC6262] mt-1">{errors.address.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1">City</label>
                <input
                  type="text"
                  {...register('city')}
                  className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1">State</label>
                <input
                  type="text"
                  {...register('state')}
                  className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* C. Emergency Contact */}
        <section className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#147F80] flex items-center gap-1.5 border-b border-[#E5EDF1] pb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            C. Emergency Contact
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Contact Person *</label>
              <input
                type="text"
                placeholder="e.g., Lakshmi Karthik"
                {...register('emergencyPerson', { required: 'Emergency contact person required' })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Relationship</label>
              <input
                type="text"
                placeholder="Spouse / Parent / Sibling"
                {...register('emergencyRelation')}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Emergency Phone *</label>
              <input
                type="tel"
                placeholder="+91 98421 44102"
                {...register('emergencyPhone', { required: 'Emergency phone required' })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
          </div>
        </section>

        {/* D. Medical Information */}
        <section className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#147F80] flex items-center gap-1.5 border-b border-[#E5EDF1] pb-2">
            <HeartPulse className="w-3.5 h-3.5" />
            D. Medical Information
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Known Allergies</label>
              <input
                type="text"
                placeholder="Drug, food, or environmental allergies"
                {...register('allergies')}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Existing Medical Conditions</label>
              <input
                type="text"
                placeholder="e.g., Hypertension, Type 2 Diabetes"
                {...register('medicalHistory')}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Current Medications</label>
              <input
                type="text"
                placeholder="e.g., Telmisartan 40mg OD"
                {...register('currentMedications')}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Relevant Clinical Notes</label>
              <input
                type="text"
                placeholder="Baseline remarks for clinical intake"
                {...register('medicalNotes')}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
          </div>
        </section>

        {/* E. Registration Details */}
        <section className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#147F80] flex items-center gap-1.5 border-b border-[#E5EDF1] pb-2">
            <ClipboardList className="w-3.5 h-3.5" />
            E. Registration Details
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Registration Date</label>
              <input
                type="date"
                {...register('registrationDate')}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Registration Type</label>
              <select
                {...register('registrationType')}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white focus:outline-none focus:border-[#147F80]"
              >
                {REGISTRATION_TYPES.map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Assigned Department</label>
              <select
                {...register('assignedDepartment')}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white focus:outline-none focus:border-[#147F80]"
              >
                {departments.filter((d) => d.active).map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Patient Status</label>
              <select
                {...register('status')}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white focus:outline-none focus:border-[#147F80]"
              >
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
