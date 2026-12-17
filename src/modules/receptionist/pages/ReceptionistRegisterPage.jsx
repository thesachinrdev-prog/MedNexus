import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  UserPlus,
  CalendarPlus,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Users,
  ClipboardList,
  Phone,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import { calculateAge, generateNextId } from '../../../utils/formatters';
import { DeskPage, DeskSurface } from '../components/FrontDeskUI';

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

const INITIAL_FORM = {
  fullName: '',
  dob: '',
  gender: 'Female',
  bloodGroup: 'O+',
  phone: '',
  email: '',
  address: '',
  emergencyContact: '',
  medicalHistory: '',
  allergies: '',
  status: 'Active',
};

const INPUT_CLASS =
  'w-full h-10 px-3.5 text-[13px] text-[#172B3A] bg-white border border-[#E5EDF1] hover:border-[#CBD5E1] rounded-lg placeholder:text-[#94A3B8] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 transition-colors';

export default function ReceptionistRegisterPage() {
  const navigate = useNavigate();
  const { patients, addPatient } = useHospital();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [createdPatient, setCreatedPatient] = useState(null);

  const nextMrnPreview = useMemo(
    () => generateNextId('PAT', patients, 1001),
    [patients]
  );

  // Live duplicate detection by phone or exact name
  const potentialDuplicates = useMemo(() => {
    const normPhone = form.phone.replace(/\D/g, '').slice(-10);
    const normName = form.fullName.trim().toLowerCase();

    if (normPhone.length < 6 && normName.length < 3) return [];

    return patients
      .filter((p) => {
        const pPhone = String(p.phone || '').replace(/\D/g, '').slice(-10);
        const pName = p.fullName.trim().toLowerCase();
        const phoneMatch = normPhone.length >= 6 && pPhone.includes(normPhone);
        const nameMatch = normName.length >= 3 && pName === normName;
        return phoneMatch || nameMatch;
      })
      .slice(0, 3);
  }, [patients, form.phone, form.fullName]);

  const recentRegistrations = useMemo(
    () =>
      [...patients]
        .sort(
          (a, b) =>
            (b.registrationDate || b.registeredDate || '').localeCompare(
              a.registrationDate || a.registeredDate || ''
            ) || String(b.id).localeCompare(String(a.id))
        )
        .slice(0, 5),
    [patients]
  );

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Full legal name is required (min 2 characters).';
    }
    if (!form.dob) {
      nextErrors.dob = 'Date of birth is required.';
    } else if (dayjs(form.dob).isAfter(dayjs())) {
      nextErrors.dob = 'Date of birth cannot be in the future.';
    }
    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.emergencyContact.trim()) {
      nextErrors.emergencyContact = 'Emergency contact is required for hospital intake.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const created = addPatient({
      ...form,
      fullName: form.fullName.trim(),
      phone: `+91 ${form.phone.trim().slice(0, 5)} ${form.phone.trim().slice(5)}`,
      email: form.email.trim(),
      address: form.address.trim(),
      emergencyContact: form.emergencyContact.trim(),
      medicalHistory: form.medicalHistory.trim() || 'None reported',
      allergies: form.allergies.trim() || 'None reported',
    });

    if (!created) return;
    setCreatedPatient(created);
    setForm(INITIAL_FORM);
    setErrors({});
  };

  return (
    <DeskPage>
      <PageHeader
        title="Patient Registration"
        subtitle="Onboard walk-in or scheduled patients with automatic MRN generation and live duplicate detection."
        actions={
          <button
            type="button"
            onClick={() => navigate('/receptionist/patients')}
            className="inline-flex h-9 items-center gap-1.5 px-3.5 text-[12.5px] font-medium text-[#172B3A] bg-white border border-[#E5EDF1] hover:bg-[#F8FAFC] rounded-lg transition-colors"
          >
            <Users className="w-3.5 h-3.5 text-[#147F80]" />
            Open Patient Directory
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Intake Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-8">
          <DeskSurface
            title="New Patient Intake"
            subtitle="Records sync immediately with Appointments, OP Registration, Doctor charts, and Billing."
            action={
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold px-2 py-1 rounded-md bg-[#F8FAFC] border border-[#E5EDF1] text-[#172B3A]">
                  Next MRN: {nextMrnPreview}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Duplicate Guard
                </span>
              </div>
            }
          >
            {/* Live Duplicate Warning Banner */}
            {potentialDuplicates.length > 0 && (
              <div className="mb-5 p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] space-y-2">
                <div className="flex items-center gap-2 text-[#B45309]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <p className="text-[12.5px] font-semibold">
                    Possible existing patient record detected
                  </p>
                </div>
                <div className="space-y-1.5">
                  {potentialDuplicates.map((dup) => (
                    <div
                      key={dup.id}
                      className="flex items-center justify-between gap-2 bg-white/90 rounded-lg px-3 py-2 border border-[#FDE68A]"
                    >
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-[#172B3A] truncate">
                          {dup.fullName}{' '}
                          <span className="font-mono text-[11px] text-[#64748B]">({dup.id})</span>
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {dup.phone} · {calculateAge(dup.dob)}y · {dup.gender}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate(`/receptionist/patients/${dup.id}`)}
                        className="shrink-0 text-[11.5px] font-semibold text-[#147F80] hover:underline"
                      >
                        Open Profile
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-5">
              {/* Section 1: Personal */}
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] mb-3">
                  Personal Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                      Full Legal Name *
                    </label>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="e.g., S. Priyadharshini"
                      className={INPUT_CLASS}
                    />
                    {errors.fullName && (
                      <p className="text-[11.5px] text-[#DC6262] mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                      Date of Birth *
                    </label>
                    <input
                      type="date"
                      max={dayjs().format('YYYY-MM-DD')}
                      value={form.dob}
                      onChange={(e) => setForm({ ...form, dob: e.target.value })}
                      className={INPUT_CLASS}
                    />
                    {errors.dob && (
                      <p className="text-[11.5px] text-[#DC6262] mt-1">{errors.dob}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                        Gender *
                      </label>
                      <select
                        value={form.gender}
                        onChange={(e) => setForm({ ...form, gender: e.target.value })}
                        className={INPUT_CLASS}
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                        Blood Group
                      </label>
                      <select
                        value={form.bloodGroup}
                        onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                        className={INPUT_CLASS}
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
              </div>

              {/* Section 2: Contact & Emergency */}
              <div className="pt-4 border-t border-[#F1F5F9]">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] mb-3">
                  Contact & Emergency Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                      Mobile Number (10 digits) *
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })
                      }
                      placeholder="9842100000"
                      className={INPUT_CLASS}
                    />
                    {errors.phone && (
                      <p className="text-[11.5px] text-[#DC6262] mt-1">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="patient@example.com"
                      className={INPUT_CLASS}
                    />
                    {errors.email && (
                      <p className="text-[11.5px] text-[#DC6262] mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                      Emergency Contact *
                    </label>
                    <input
                      type="text"
                      value={form.emergencyContact}
                      onChange={(e) =>
                        setForm({ ...form, emergencyContact: e.target.value })
                      }
                      placeholder="Guardian Name (+91 98421 00000)"
                      className={INPUT_CLASS}
                    />
                    {errors.emergencyContact && (
                      <p className="text-[11.5px] text-[#DC6262] mt-1">
                        {errors.emergencyContact}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                      Residential Address
                    </label>
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Street, Locality, City"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Baseline Clinical Notes */}
              <div className="pt-4 border-t border-[#F1F5F9]">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] mb-3">
                  Intake Clinical Baseline
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                      Known Allergies
                    </label>
                    <input
                      type="text"
                      value={form.allergies}
                      onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                      placeholder="e.g., Penicillin, Sulfa, None"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                      Initial Medical History
                    </label>
                    <input
                      type="text"
                      value={form.medicalHistory}
                      onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })}
                      placeholder="e.g., Type 2 Diabetes, Hypertension"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#F1F5F9] flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('/receptionist/dashboard')}
                  className="h-9 px-4 text-[12.5px] font-medium text-[#64748B] hover:text-[#172B3A] border border-[#E5EDF1] rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 inline-flex items-center justify-center gap-1.5 px-4 text-[12.5px] font-semibold text-white bg-[#147F80] hover:bg-[#0F6B6C] rounded-lg transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Register Patient & Generate MRN
                </button>
              </div>
            </div>
          </DeskSurface>
        </form>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-5">
          {createdPatient ? (
            <div className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA] p-5 space-y-3.5">
              <div className="flex items-center gap-2 text-[#147F80]">
                <CheckCircle2 className="w-5 h-5" />
                <h3 className="text-[14px] font-semibold">Patient Registered</h3>
              </div>

              <div className="rounded-lg bg-white border border-[#CCFBF1] p-3.5">
                <p className="font-mono text-[11.5px] font-semibold text-[#147F80]">
                  {createdPatient.id}
                </p>
                <p className="text-[14px] font-semibold text-[#172B3A] mt-0.5">
                  {createdPatient.fullName}
                </p>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  {calculateAge(createdPatient.dob)} yrs · {createdPatient.gender} ·{' '}
                  {createdPatient.bloodGroup}
                </p>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    navigate('/receptionist/schedule', {
                      state: { openBook: true, patientId: createdPatient.id },
                    })
                  }
                  className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold transition-colors"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  Book Appointment
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate('/receptionist/op', {
                      state: { patientId: createdPatient.id },
                    })
                  }
                  className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-white border border-[#99F6E4] text-[#172B3A] hover:bg-[#FAFBFC] text-[12.5px] font-medium transition-colors"
                >
                  <ClipboardList className="w-3.5 h-3.5 text-[#147F80]" />
                  Issue OP Slip
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/receptionist/patients/${createdPatient.id}`)}
                  className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-white border border-[#E5EDF1] text-[#172B3A] hover:bg-[#FAFBFC] text-[12.5px] font-medium transition-colors"
                >
                  Open Patient Profile
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <DeskSurface title="Intake Checklist" subtitle="Standard front-desk verification steps">
              <ul className="space-y-3 text-[12px] text-[#64748B]">
                {[
                  'Verify photo ID and 10-digit mobile number to prevent duplicate MRNs.',
                  'Capture drug allergies before generating OP tokens or assigning beds.',
                  'Record emergency contact for all inpatient and outpatient registrations.',
                ].map((step, i) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1] text-[10.5px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ul>
            </DeskSurface>
          )}

          <DeskSurface
            title="Latest Registrations"
            action={
              <button
                type="button"
                onClick={() => navigate('/receptionist/patients')}
                className="text-[11.5px] font-semibold text-[#147F80] hover:underline"
              >
                View all
              </button>
            }
          >
            <div className="divide-y divide-[#F1F5F9] -my-1.5">
              {recentRegistrations.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigate(`/receptionist/patients/${p.id}`)}
                  className="w-full py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFBFC] rounded-lg px-1.5 -mx-1.5 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={p.fullName} size="xs" />
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-[#172B3A] truncate">
                        {p.fullName}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate flex items-center gap-1">
                        <span className="font-mono">{p.id}</span>
                        <span>·</span>
                        <Phone className="w-2.5 h-2.5" />
                        <span>{p.phone}</span>
                      </p>
                    </div>
                  </div>
                  <Badge status={p.status} showDot={false} />
                </button>
              ))}
            </div>
          </DeskSurface>
        </div>
      </div>
    </DeskPage>
  );
}
