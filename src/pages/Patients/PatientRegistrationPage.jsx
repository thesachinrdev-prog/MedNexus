import React, { useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import {
  User,
  Phone,
  HeartPulse,
  ShieldAlert,
  MapPin,
  CheckCircle2,
  Printer,
  RotateCcw,
  Users,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import { calculateAge, formatDate, generateNextId } from '../../utils/formatters';

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const PATIENT_STATUSES = ['Active', 'Outpatient', 'Admitted', 'Discharged'];
const REGISTRATION_TYPES = ['Outpatient (OP)', 'Inpatient (IP)', 'Emergency', 'Health Checkup'];

const FIELD_CLS =
  'w-full h-10 px-3.5 text-[13px] text-[#172B3A] bg-white border border-[#E5EDF1] hover:border-[#CBD5E1] rounded-lg placeholder:text-[#94A3B8] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 transition-colors';

function getInitialForm(defaultDept) {
  return {
    fullName: '',
    dob: '',
    gender: 'Female',
    bloodGroup: 'O+',
    phone: '',
    email: '',
    altPhone: '',
    medicalHistory: '',
    allergies: '',
    currentMedications: '',
    medicalNotes: '',
    emergencyPerson: '',
    emergencyRelation: '',
    emergencyPhone: '',
    address: '',
    city: 'Madurai',
    state: 'Tamil Nadu',
    pinCode: '',
    assignedDepartment: defaultDept || 'General Medicine',
    registrationType: 'Outpatient (OP)',
    status: 'Active',
  };
}

export default function PatientRegistrationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isReceptionist = location.pathname.startsWith('/receptionist');
  const directoryRoute = isReceptionist ? '/receptionist/patients' : '/admin/patients';

  const { settings, patients, departments, addPatient } = useHospital();
  const defaultDept = departments.find((d) => d.active)?.name || 'General Medicine';

  const [form, setForm] = useState(() => getInitialForm(defaultDept));
  const [errors, setErrors] = useState({});
  const [createdPatient, setCreatedPatient] = useState(null);

  const computedAge = useMemo(() => {
    if (!form.dob) return '—';
    const age = calculateAge(form.dob);
    return Number.isFinite(Number(age)) && age >= 0 ? `${age} yrs` : '—';
  }, [form.dob]);

  const nextMrnPreview = useMemo(
    () => generateNextId('PAT', patients, 1001),
    [patients]
  );

  const potentialDuplicates = useMemo(() => {
    const cleanPhone = String(form.phone || '').replace(/\D/g, '').slice(-10);
    const cleanName = String(form.fullName || '').trim().toLowerCase();
    if (cleanPhone.length < 6 && cleanName.length < 3) return [];
    return patients
      .filter((p) => {
        const pPhone = String(p.phone || '').replace(/\D/g, '').slice(-10);
        const pName = String(p.fullName || '').trim().toLowerCase();
        return (
          (cleanPhone.length >= 6 && pPhone.includes(cleanPhone)) ||
          (cleanName.length >= 3 && pName === cleanName)
        );
      })
      .slice(0, 3);
  }, [patients, form.phone, form.fullName]);

  const updateField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const handleReset = () => {
    setForm(getInitialForm(defaultDept));
    setErrors({});
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Full legal name is required (minimum 2 characters).';
    }
    if (!form.dob) {
      next.dob = 'Date of birth is required.';
    } else if (dayjs(form.dob).isAfter(dayjs())) {
      next.dob = 'Date of birth cannot be in the future.';
    }
    const cleanPhone = form.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      next.phone = 'Enter a valid 10-digit phone number.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.emergencyPerson.trim()) {
      next.emergencyPerson = 'Emergency contact person is required.';
    }
    if (!form.emergencyPhone.trim() || form.emergencyPhone.replace(/\D/g, '').length < 10) {
      next.emergencyPhone = 'Valid emergency contact number is required.';
    }
    if (!form.address.trim()) {
      next.address = 'Street address is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const digits = form.phone.replace(/\D/g, '').slice(-10);
    const emergencyDigits = form.emergencyPhone.replace(/\D/g, '').slice(-10);
    const formattedEmergencyPhone =
      emergencyDigits.length === 10
        ? `+91 ${emergencyDigits.slice(0, 5)} ${emergencyDigits.slice(5)}`
        : form.emergencyPhone.trim();

    const created = addPatient({
      fullName: form.fullName.trim(),
      dob: form.dob,
      gender: form.gender,
      bloodGroup: form.bloodGroup,
      phone: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`,
      email: form.email.trim(),
      altPhone: form.altPhone.trim(),
      medicalHistory: form.medicalHistory.trim() || 'None reported',
      allergies: form.allergies.trim() || 'None reported',
      currentMedications: form.currentMedications.trim(),
      medicalNotes: form.medicalNotes.trim(),
      emergencyContact: `${form.emergencyPerson.trim()}${
        form.emergencyRelation.trim() ? ` (${form.emergencyRelation.trim()})` : ''
      } · ${formattedEmergencyPhone}`,
      emergencyPerson: form.emergencyPerson.trim(),
      emergencyRelation: form.emergencyRelation.trim(),
      emergencyPhone: formattedEmergencyPhone,
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pinCode: form.pinCode.trim(),
      assignedDepartment: form.assignedDepartment,
      registrationType: form.registrationType,
      status: form.status,
      registrationDate: dayjs().format('YYYY-MM-DD'),
    });

    if (!created) return;
    setCreatedPatient(created);
    setForm(getInitialForm(defaultDept));
    setErrors({});
  };

  const handleDownloadSlip = (pat) => {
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
      `Address: ${[pat.address, pat.city, pat.state, pat.pinCode].filter(Boolean).join(', ')}`,
      `Emergency Contact: ${pat.emergencyContact || '—'}`,
      `Department: ${pat.assignedDepartment || 'General Medicine'} (${pat.registrationType || 'OP'})`,
      `Registered Date: ${formatDate(pat.registrationDate)}`,
      `Allergies: ${pat.allergies || 'None recorded'}`,
    ];
    let y = 40;
    lines.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, 128);
      doc.text(wrapped, 10, y);
      y += wrapped.length * 5.2 + 1.5;
    });
    doc.save(`MedNexus_Registration_${pat.id}.pdf`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <PageHeader
        title="Patient Registration"
        subtitle="Structured hospital patient intake synchronized with Patient Directory, Appointments, OP/IP workflows, and Billing."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon={ArrowLeft}
              onClick={() => navigate(directoryRoute)}
            >
              Patient Directory
            </Button>
          </div>
        }
      />

      {createdPatient && (
        <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#219B83] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#172B3A]">
                {createdPatient.fullName} registered successfully ({createdPatient.id})
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">
                Patient record is live across Patient Directory, Appointments, OP/IP, and Dashboard metrics.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              size="xs"
              variant="secondary"
              icon={Printer}
              onClick={() => handleDownloadSlip(createdPatient)}
            >
              Download Slip
            </Button>
            <Button
              size="xs"
              icon={Users}
              onClick={() => navigate(`${directoryRoute}/${createdPatient.id}`)}
            >
              Open Profile
            </Button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden"
      >
        <div className="px-6 py-4 bg-[#FAFBFC] border-b border-[#E5EDF1] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#172B3A]">New Patient Intake Form</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Complete demographics, clinical alerts, emergency details, and address information.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-white border border-[#E5EDF1] text-[#147F80]">
            Next ID: {nextMrnPreview}
          </span>
        </div>

        <div className="p-6 space-y-6">
          {potentialDuplicates.length > 0 && (
            <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] space-y-2">
              <div className="flex items-center gap-2 text-[#B45309]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <p className="text-xs font-semibold">Possible duplicate patient detected</p>
              </div>
              <div className="space-y-1.5">
                {potentialDuplicates.map((dup) => (
                  <div
                    key={dup.id}
                    className="flex items-center justify-between gap-2 bg-white rounded-lg px-3 py-2 border border-[#FDE68A] text-xs"
                  >
                    <span>
                      <strong>{dup.fullName}</strong> ({dup.id}) &middot; {dup.phone}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate(`${directoryRoute}/${dup.id}`)}
                      className="font-semibold text-[#147F80] hover:underline"
                    >
                      View Record
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 1: Personal Information */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#E5EDF1] pb-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.07em] text-[#147F80] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                Personal Information
              </h3>
              <span className="text-xs font-medium text-[#64748B]">Age: {computedAge}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="e.g., S. Priyadharshini"
                  className={FIELD_CLS}
                />
                {errors.fullName && (
                  <p className="text-[11px] text-[#DC5555] mt-1">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  max={dayjs().format('YYYY-MM-DD')}
                  value={form.dob}
                  onChange={(e) => updateField('dob', e.target.value)}
                  className={FIELD_CLS}
                />
                {errors.dob && <p className="text-[11px] text-[#DC5555] mt-1">{errors.dob}</p>}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                    Gender *
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) => updateField('gender', e.target.value)}
                    className={FIELD_CLS}
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                    Blood Group *
                  </label>
                  <select
                    value={form.bloodGroup}
                    onChange={(e) => updateField('bloodGroup', e.target.value)}
                    className={FIELD_CLS}
                  >
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Contact Information */}
          <section className="space-y-3.5 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.07em] text-[#147F80] flex items-center gap-1.5 border-b border-[#E5EDF1] pb-2">
              <Phone className="w-3.5 h-3.5" />
              Contact Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+91 98421 44101"
                  className={FIELD_CLS}
                />
                {errors.phone && (
                  <p className="text-[11px] text-[#DC5555] mt-1">{errors.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="patient@example.in"
                  className={FIELD_CLS}
                />
                {errors.email && (
                  <p className="text-[11px] text-[#DC5555] mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Alternative Contact
                </label>
                <input
                  type="tel"
                  value={form.altPhone}
                  onChange={(e) => updateField('altPhone', e.target.value)}
                  placeholder="Optional landline or secondary mobile"
                  className={FIELD_CLS}
                />
              </div>
            </div>
          </section>

          {/* Section 3: Medical Information */}
          <section className="space-y-3.5 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.07em] text-[#147F80] flex items-center gap-1.5 border-b border-[#E5EDF1] pb-2">
              <HeartPulse className="w-3.5 h-3.5" />
              Medical Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Existing Medical Conditions
                </label>
                <input
                  type="text"
                  value={form.medicalHistory}
                  onChange={(e) => updateField('medicalHistory', e.target.value)}
                  placeholder="e.g., Hypertension, Type 2 Diabetes"
                  className={FIELD_CLS}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Known Allergies
                </label>
                <input
                  type="text"
                  value={form.allergies}
                  onChange={(e) => updateField('allergies', e.target.value)}
                  placeholder="Drug, food, or environmental allergies"
                  className={FIELD_CLS}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Current Medications
                </label>
                <input
                  type="text"
                  value={form.currentMedications}
                  onChange={(e) => updateField('currentMedications', e.target.value)}
                  placeholder="e.g., Telmisartan 40mg OD, Metformin 500mg BD"
                  className={FIELD_CLS}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Relevant Medical History &amp; Intake Notes
                </label>
                <input
                  type="text"
                  value={form.medicalNotes}
                  onChange={(e) => updateField('medicalNotes', e.target.value)}
                  placeholder="Past surgeries, baseline clinical notes"
                  className={FIELD_CLS}
                />
              </div>
            </div>
          </section>

          {/* Section 4: Emergency Contact */}
          <section className="space-y-3.5 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.07em] text-[#147F80] flex items-center gap-1.5 border-b border-[#E5EDF1] pb-2">
              <ShieldAlert className="w-3.5 h-3.5" />
              Emergency Contact
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Contact Person *
                </label>
                <input
                  type="text"
                  value={form.emergencyPerson}
                  onChange={(e) => updateField('emergencyPerson', e.target.value)}
                  placeholder="e.g., Lakshmi Karthik"
                  className={FIELD_CLS}
                />
                {errors.emergencyPerson && (
                  <p className="text-[11px] text-[#DC5555] mt-1">{errors.emergencyPerson}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Relationship
                </label>
                <input
                  type="text"
                  value={form.emergencyRelation}
                  onChange={(e) => updateField('emergencyRelation', e.target.value)}
                  placeholder="Spouse / Parent / Sibling"
                  className={FIELD_CLS}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Contact Number *
                </label>
                <input
                  type="tel"
                  value={form.emergencyPhone}
                  onChange={(e) => updateField('emergencyPhone', e.target.value)}
                  placeholder="+91 98421 44102"
                  className={FIELD_CLS}
                />
                {errors.emergencyPhone && (
                  <p className="text-[11px] text-[#DC5555] mt-1">{errors.emergencyPhone}</p>
                )}
              </div>
            </div>
          </section>

          {/* Section 5: Address & Routing Information */}
          <section className="space-y-3.5 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.07em] text-[#147F80] flex items-center gap-1.5 border-b border-[#E5EDF1] pb-2">
              <MapPin className="w-3.5 h-3.5" />
              Address &amp; Care Routing
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Address *
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="Door No., Street, Locality"
                  className={FIELD_CLS}
                />
                {errors.address && (
                  <p className="text-[11px] text-[#DC5555] mt-1">{errors.address}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">City</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  className={FIELD_CLS}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-[#172B3A] mb-1.5">State</label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    className={FIELD_CLS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={form.pinCode}
                    onChange={(e) => updateField('pinCode', e.target.value)}
                    placeholder="625020"
                    className={FIELD_CLS}
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Assigned Department
                </label>
                <select
                  value={form.assignedDepartment}
                  onChange={(e) => updateField('assignedDepartment', e.target.value)}
                  className={FIELD_CLS}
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
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Visit Type
                </label>
                <select
                  value={form.registrationType}
                  onChange={(e) => updateField('registrationType', e.target.value)}
                  className={FIELD_CLS}
                >
                  {REGISTRATION_TYPES.map((rt) => (
                    <option key={rt} value={rt}>
                      {rt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                  Initial Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => updateField('status', e.target.value)}
                  className={FIELD_CLS}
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
        </div>

        {/* Form Actions */}
        <div className="px-6 py-4 bg-[#FAFBFC] border-t border-[#E5EDF1] flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            icon={RotateCcw}
            onClick={handleReset}
          >
            Reset Form
          </Button>
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => navigate(directoryRoute)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Register Patient
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
