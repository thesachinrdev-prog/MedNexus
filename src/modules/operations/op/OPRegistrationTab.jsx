import React, { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { ClipboardPlus, UserCheck, UserPlus } from 'lucide-react';
import Button from '../../../components/common/Button';
import Avatar from '../../../components/common/Avatar';
import { calculateAge } from '../../../utils/formatters';

/**
 * Unified OP Patient Registration supporting BOTH existing registered patients
 * (avoiding duplicate re-entry) and brand-new walk-in patient onboarding.
 */
export default function OPRegistrationTab({
  patients = [],
  doctors = [],
  departments = [],
  todayStr,
  onAddPatient,
  onRegisterOPVisit,
  onCompleteSuccess,
}) {
  const [mode, setMode] = useState('existing'); // existing | new

  // Existing patient selection
  const [existingPatientId, setExistingPatientId] = useState(patients[0]?.id || '');

  // New patient inline fields
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('32');
  const [gender, setGender] = useState('Male');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');

  // Visit routing fields
  const [department, setDepartment] = useState(
    departments.find((d) => d.active)?.name || 'General Medicine'
  );
  const [doctorId, setDoctorId] = useState('');
  const [visitType, setVisitType] = useState('Walk-in');
  const [priority, setPriority] = useState('Routine');
  const [visitDate, setVisitDate] = useState(todayStr);
  const [symptoms, setSymptoms] = useState('');
  const [initialQueueStatus, setInitialQueueStatus] = useState('Waiting');
  const [error, setError] = useState('');

  const deptDoctors = useMemo(
    () => doctors.filter((d) => (!department || d.department === department) && d.status !== 'On Leave'),
    [doctors, department]
  );

  useEffect(() => {
    if (deptDoctors.length > 0 && !deptDoctors.some((d) => d.id === doctorId)) {
      setDoctorId(deptDoctors[0].id);
    } else if (deptDoctors.length === 0) {
      setDoctorId(doctors[0]?.id || '');
    }
  }, [department, deptDoctors, doctorId, doctors]);

  const selectedExistingPatient = patients.find((p) => p.id === existingPatientId) || null;
  const previewNextPatId = useMemo(() => {
    const nums = patients
      .map((p) => parseInt(String(p.id).replace(/\D/g, ''), 10))
      .filter(Number.isFinite);
    const maxNum = nums.length ? Math.max(...nums) : 1000;
    return `PAT-${maxNum + 1}`;
  }, [patients]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    let targetPatientId = existingPatientId;

    if (mode === 'new') {
      if (!fullName.trim()) {
        setError('Patient full name is required.');
        return;
      }
      if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
        setError('Enter a valid 10-digit contact phone number.');
        return;
      }
      const ageNum = Math.max(0, Math.min(120, Number(age) || 30));
      const dob = dayjs().subtract(ageNum, 'year').format('YYYY-MM-DD');
      const createdPat = onAddPatient?.({
        fullName: fullName.trim(),
        dob,
        gender,
        phone: phone.trim(),
        address: address.trim() || 'Coimbatore, Tamil Nadu',
        bloodGroup,
        status: 'Outpatient',
        assignedDepartment: department,
        assignedDoctorId: doctorId,
      });
      if (!createdPat) {
        setError('Could not register patient (verify if phone already exists in registry).');
        return;
      }
      targetPatientId = createdPat.id;
    } else if (!targetPatientId) {
      setError('Select a registered patient from the directory.');
      return;
    }

    if (!symptoms.trim()) {
      setError('Please describe presenting symptoms or reason for outpatient visit.');
      return;
    }

    const createdVisit = onRegisterOPVisit?.({
      patientId: targetPatientId,
      department,
      doctorId,
      visitDate,
      visitType,
      priority,
      symptoms: symptoms.trim(),
      diagnosis: '',
      prescription: '',
      followUpDate: '',
      status: initialQueueStatus,
    });

    if (createdVisit) {
      setSymptoms('');
      if (mode === 'new') {
        setFullName('');
        setPhone('');
        setAddress('');
      }
      onCompleteSuccess?.(createdVisit);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-8 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#E5EDF1] bg-[#FAFBFC] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
              Outpatient Visit Registration
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Select an existing patient record or register a new walk-in patient directly into the OP Queue.
            </p>
          </div>

          <div className="inline-flex p-0.5 rounded-lg bg-[#F1F5F7] border border-[#E5EDF1]">
            <button
              type="button"
              onClick={() => setMode('existing')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                mode === 'existing'
                  ? 'bg-white text-[#172B3A] font-semibold shadow-sm'
                  : 'text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-[#147F80]" />
              Existing Patient
            </button>
            <button
              type="button"
              onClick={() => setMode('new')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                mode === 'new'
                  ? 'bg-white text-[#172B3A] font-semibold shadow-sm'
                  : 'text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5 text-[#147F80]" />
              New Patient
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
              {error}
            </div>
          )}

          {/* Section 1: Patient Identity */}
          {mode === 'existing' ? (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-[#172B3A]">
                Select Registered Patient *
              </label>
              <select
                value={existingPatientId}
                onChange={(e) => setExistingPatientId(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id}) · {p.phone}
                  </option>
                ))}
              </select>

              {selectedExistingPatient && (
                <div className="rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      name={selectedExistingPatient.fullName}
                      src={selectedExistingPatient.photo}
                      size="sm"
                    />
                    <div>
                      <p className="font-semibold text-[#172B3A]">
                        {selectedExistingPatient.fullName}{' '}
                        <span className="font-mono text-[#147F80]">
                          ({selectedExistingPatient.id})
                        </span>
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {calculateAge(selectedExistingPatient.dob)} yrs &middot;{' '}
                        {selectedExistingPatient.gender} &middot; {selectedExistingPatient.phone}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold px-2 py-0.5 rounded bg-white border border-[#E5EDF1] text-[#172B3A]">
                    Blood: {selectedExistingPatient.bloodGroup || '—'}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                  Auto Patient ID
                </label>
                <input
                  type="text"
                  readOnly
                  value={previewNextPatId}
                  className="w-full h-9 px-3 font-mono text-xs bg-[#F7F9FA] border border-[#E5EDF1] rounded-lg text-[#147F80] font-semibold"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter patient full legal name..."
                  className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                  Age (Years) *
                </label>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                  Gender *
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                  Blood Group
                </label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                  Contact Number *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                  Residential Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, area, city..."
                  className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
                />
              </div>
            </div>
          )}

          {/* Section 2: Outpatient Routing & Triage */}
          <div className="pt-4 border-t border-[#E5EDF1] grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Department *
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Assigned Doctor *
              </label>
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                {deptDoctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Registration Date *
              </label>
              <input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Visit Type
              </label>
              <select
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                <option value="Walk-in">Walk-in Consultation</option>
                <option value="Scheduled">Scheduled OP Visit</option>
                <option value="Follow-up">Follow-up Review</option>
                <option value="Emergency">Urgent OP Triage</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Queue Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                <option value="Routine">Routine</option>
                <option value="Priority">Priority (Senior / Post-Op)</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Initial Queue Stage
              </label>
              <select
                value={initialQueueStatus}
                onChange={(e) => setInitialQueueStatus(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                <option value="Waiting">Waiting (Active Queue)</option>
                <option value="Registered">Registered Only</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Presenting Symptoms / Reason for Visit *
              </label>
              <textarea
                rows={3}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Document primary complaints, symptom onset, and reason for outpatient consultation..."
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5EDF1] flex justify-end gap-2">
            <Button type="submit" size="sm" icon={ClipboardPlus}>
              Register &amp; Add to OP Queue
            </Button>
          </div>
        </div>
      </form>

      {/* Right Summary Guide */}
      <aside className="xl:col-span-4 bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-4">
        <h3 className="text-[13.5px] font-semibold text-[#172B3A]">
          Registration Workflow Policy
        </h3>
        <ul className="space-y-2.5 text-xs text-[#64748B] leading-relaxed">
          <li className="p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
            <strong className="text-[#172B3A]">No Duplicate Entry:</strong> Select returning patients directly from the registry to preserve prior diagnoses, allergies, and visit records.
          </li>
          <li className="p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
            <strong className="text-[#172B3A]">Auto OP Token &amp; Queue #:</strong> Submitting automatically generates sequential <code className="text-[#147F80]">OP-YYYY-XXXX</code> and <code className="text-[#147F80]">Q-XX</code> tokens.
          </li>
          <li className="p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
            <strong className="text-[#172B3A]">Direct Consultation Sync:</strong> Registered visits enter the live OP Queue for physician call-in, prescriptions, lab ordering, and OP billing.
          </li>
        </ul>
      </aside>
    </div>
  );
}
