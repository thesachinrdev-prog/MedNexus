import React, { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  UserPlus,
  Search,
  ArrowLeftRight,
  BedDouble,
  LogOut,
  CheckCircle2,
  ReceiptIndianRupee,
  Clock,
  ArrowRight,
  Building2,
  AlertCircle,
  Check,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { BedStatusPill } from '../components/BedWardUI';
import {
  calculateAdmissionBedCharges,
  computeLengthOfStayDays,
  formatDate,
  formatINR,
  inferBedCategory,
} from '../../../utils/bedManagement';

const ALLOC_STEPS = [
  { id: 1, label: 'Select Patient' },
  { id: 2, label: 'Admission Info' },
  { id: 3, label: 'Dept & Ward' },
  { id: 4, label: 'Suitable Beds' },
  { id: 5, label: 'Select Bed' },
  { id: 6, label: 'Confirm' },
];

/**
 * LEVEL 2 — 6-STEP STRUCTURED PATIENT BED ALLOCATION WORKFLOW
 * Enforces strict guards blocking Occupied, Maintenance, Cleaning, Inactive beds
 * and preventing duplicate inpatient allocations.
 */
export function BedAllocationView({ onNavigateSection }) {
  const {
    patients,
    doctors,
    departments,
    admissions,
    wards,
    beds,
    getPatientById,
    getDoctorById,
    admitPatient,
    allocateBedToAdmission,
  } = useHospital();

  const [step, setStep] = useState(1);
  const [mode, setMode] = useState('new-admission'); // new-admission | existing-admission
  const [patientQuery, setPatientQuery] = useState('');

  const eligiblePatients = useMemo(() => {
    const q = patientQuery.trim().toLowerCase();
    return patients.filter((p) => {
      const hasActiveAdm = admissions.some(
        (a) => a.patientId === p.id && a.status !== 'Discharged'
      );
      if (hasActiveAdm) return false;
      if (!q) return true;
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        String(p.phone || '').toLowerCase().includes(q)
      );
    });
  }, [patients, admissions, patientQuery]);

  const unbeddedAdmissions = useMemo(
    () =>
      admissions.filter(
        (a) =>
          a.status !== 'Discharged' &&
          (!a.bedId || !beds.some((b) => b.id === a.bedId && b.status === 'Occupied'))
      ),
    [admissions, beds]
  );

  const [selectedPatientId, setSelectedPatientId] = useState(eligiblePatients[0]?.id || '');
  const [selectedAdmissionId, setSelectedAdmissionId] = useState(unbeddedAdmissions[0]?.id || '');
  const [selectedDepartment, setSelectedDepartment] = useState(
    departments[0]?.name || 'General Medicine'
  );
  const [selectedDoctorId, setSelectedDoctorId] = useState(doctors[0]?.id || '');
  const [priority, setPriority] = useState('Routine');
  const [admissionReason, setAdmissionReason] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [selectedWard, setSelectedWard] = useState(
    wards.find((w) => (w.status || 'Active') === 'Active')?.name || 'General Ward'
  );
  const [selectedBedId, setSelectedBedId] = useState('');

  const activeWards = useMemo(
    () => wards.filter((w) => (w.status || 'Active') === 'Active'),
    [wards]
  );

  const wardBedsAll = useMemo(
    () => beds.filter((b) => b.ward === selectedWard),
    [beds, selectedWard]
  );

  const suitableAvailableBeds = useMemo(
    () =>
      wardBedsAll.filter(
        (b) => b.status === 'Available' || b.status === 'Reserved'
      ),
    [wardBedsAll]
  );

  useEffect(() => {
    if (
      suitableAvailableBeds.length > 0 &&
      !suitableAvailableBeds.some((b) => b.id === selectedBedId)
    ) {
      setSelectedBedId(suitableAvailableBeds[0].id);
    } else if (suitableAvailableBeds.length === 0) {
      setSelectedBedId('');
    }
  }, [selectedWard, suitableAvailableBeds, selectedBedId]);

  const activePatient =
    mode === 'existing-admission'
      ? getPatientById(admissions.find((a) => a.id === selectedAdmissionId)?.patientId)
      : eligiblePatients.find((p) => p.id === selectedPatientId) || eligiblePatients[0] || null;

  const activeAdmObj =
    mode === 'existing-admission'
      ? admissions.find((a) => a.id === selectedAdmissionId) || null
      : null;

  const chosenBed =
    suitableAvailableBeds.find((b) => b.id === selectedBedId) || null;
  const chosenDoc = getDoctorById(selectedDoctorId) || doctors[0];

  const handleConfirmAllocation = () => {
    if (!chosenBed || !activePatient) return;
    if (
      chosenBed.status === 'Occupied' ||
      chosenBed.status === 'Maintenance' ||
      chosenBed.status === 'Cleaning' ||
      chosenBed.status === 'Inactive'
    ) {
      return;
    }

    if (mode === 'existing-admission') {
      if (!selectedAdmissionId) return;
      const ok = allocateBedToAdmission(selectedAdmissionId, chosenBed.id);
      if (ok) onNavigateSection('bed-map');
    } else {
      const res = admitPatient({
        patientId: activePatient.id,
        doctorId: chosenDoc?.id || doctors[0]?.id,
        department: selectedDepartment || chosenDoc?.department || 'General Medicine',
        bedId: chosenBed.id,
        priority,
        admissionReason: admissionReason.trim() || 'Inpatient Ward Placement',
        diagnosis: diagnosis.trim() || admissionReason.trim() || 'Clinical Evaluation',
        expectedDischargeDate: dayjs().add(3, 'day').format('YYYY-MM-DD'),
      });
      if (res) onNavigateSection('bed-map');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#172B3A]">
          Patient Bed Allocation Workflow
        </h2>
        <p className="text-xs text-[#64748B] mt-0.5">
          Guided 6-step allocation validating active admissions and excluding occupied, maintenance, cleaning, or inactive beds.
        </p>
      </div>

      {/* 6-Step Progress Bar */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {ALLOC_STEPS.map((st) => {
          const current = step === st.id;
          const completed = step > st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                if (st.id <= step) setStep(st.id);
              }}
              className={`px-3 py-2 rounded-lg border text-left flex items-center gap-2 transition-colors ${
                current
                  ? 'border-[#147F80] bg-[#F0FDFA]/60 text-[#172B3A]'
                  : completed
                  ? 'border-[#A7F3D0] bg-[#ECFDF5]/40 text-[#16A37A]'
                  : 'border-[#E5EDF1] bg-[#FAFBFC] text-[#64748B]'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-semibold flex items-center justify-center shrink-0 ${
                  current
                    ? 'bg-[#147F80] text-white'
                    : completed
                    ? 'bg-[#16A37A] text-white'
                    : 'bg-[#E5EDF1] text-[#64748B]'
                }`}
              >
                {completed ? <Check className="w-3 h-3" /> : st.id}
              </span>
              <span className="text-[11.5px] font-semibold truncate">{st.label}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-5 text-xs">
        {/* STEP 1: Select Patient */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-[14.5px] font-semibold text-[#172B3A]">
              Step 1 &mdash; Select Patient for Placement
            </h3>

            <div className="inline-flex p-1 rounded-lg bg-[#F1F5F7] border border-[#E5EDF1]">
              <button
                type="button"
                onClick={() => setMode('new-admission')}
                className={`px-3 py-1.5 rounded-md font-semibold ${
                  mode === 'new-admission' ? 'bg-white text-[#147F80] shadow-sm' : 'text-[#64748B]'
                }`}
              >
                New Inpatient Admission
              </button>
              <button
                type="button"
                onClick={() => setMode('existing-admission')}
                className={`px-3 py-1.5 rounded-md font-semibold ${
                  mode === 'existing-admission' ? 'bg-white text-[#147F80] shadow-sm' : 'text-[#64748B]'
                }`}
              >
                Existing Unbedded Admission ({unbeddedAdmissions.length})
              </button>
            </div>

            {mode === 'new-admission' ? (
              <div className="space-y-3 max-w-xl">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={patientQuery}
                    onChange={(e) => setPatientQuery(e.target.value)}
                    placeholder="Filter eligible patients (already admitted patients excluded)..."
                    className="w-full h-9 pl-8 pr-3 bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg"
                  />
                </div>
                <select
                  value={activePatient?.id || ''}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full h-9 px-3 bg-white border border-[#E5EDF1] rounded-lg"
                >
                  {eligiblePatients.length === 0 ? (
                    <option value="">All registered patients already occupy beds</option>
                  ) : (
                    eligiblePatients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.fullName} ({p.id}) &middot; {p.bloodGroup} &middot; {p.phone}
                      </option>
                    ))
                  )}
                </select>
              </div>
            ) : (
              <div className="max-w-xl space-y-2">
                {unbeddedAdmissions.length === 0 ? (
                  <div className="p-4 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] text-[#64748B]">
                    All active inpatient admissions currently have allocated beds. Switch to <strong>New Inpatient Admission</strong> to admit a patient.
                  </div>
                ) : (
                  <select
                    value={selectedAdmissionId}
                    onChange={(e) => setSelectedAdmissionId(e.target.value)}
                    className="w-full h-9 px-3 bg-white border border-[#E5EDF1] rounded-lg"
                  >
                    {unbeddedAdmissions.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.id} &middot; {getPatientById(a.patientId)?.fullName || a.patientId}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Review Admission Information */}
        {step === 2 && (
          <div className="space-y-4 max-w-2xl">
            <h3 className="text-[14.5px] font-semibold text-[#172B3A]">
              Step 2 &mdash; Review Admission Clinical Information
            </h3>
            {mode === 'existing-admission' && activeAdmObj ? (
              <div className="p-4 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1] grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[#64748B]">Admission ID</p>
                  <p className="font-mono font-semibold text-[#147F80] mt-0.5">{activeAdmObj.id}</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Patient</p>
                  <p className="font-semibold text-[#172B3A] mt-0.5">{activePatient?.fullName}</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Attending Physician</p>
                  <p className="font-semibold text-[#172B3A] mt-0.5">
                    {getDoctorById(activeAdmObj.doctorId)?.name}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B]">Admission Reason</p>
                  <p className="font-medium text-[#172B3A] mt-0.5">{activeAdmObj.admissionReason}</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-[#172B3A] mb-1">
                    Attending Physician *
                  </label>
                  <select
                    value={selectedDoctorId}
                    onChange={(e) => {
                      setSelectedDoctorId(e.target.value);
                      const d = doctors.find((x) => x.id === e.target.value);
                      if (d?.department) setSelectedDepartment(d.department);
                    }}
                    className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white"
                  >
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.department})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#172B3A] mb-1">
                    Admission Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white"
                  >
                    <option value="Routine">Routine Admission</option>
                    <option value="Emergency">Emergency Placement</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#172B3A] mb-1">
                    Admission Reason *
                  </label>
                  <input
                    type="text"
                    value={admissionReason}
                    onChange={(e) => setAdmissionReason(e.target.value)}
                    placeholder="e.g., Post-operative orthopedic monitoring"
                    className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#172B3A] mb-1">
                    Working Clinical Diagnosis
                  </label>
                  <input
                    type="text"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="Clinical diagnosis..."
                    className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: Select Department and Ward */}
        {step === 3 && (
          <div className="space-y-4 max-w-2xl">
            <h3 className="text-[14.5px] font-semibold text-[#172B3A]">
              Step 3 &mdash; Select Clinical Department &amp; Target Ward
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Clinical Department
                </label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Hospital Ward *
                </label>
                <select
                  value={selectedWard}
                  onChange={(e) => setSelectedWard(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white"
                >
                  {activeWards.map((w) => {
                    const free = beds.filter(
                      (b) => b.ward === w.name && (b.status === 'Available' || b.status === 'Reserved')
                    ).length;
                    return (
                      <option key={w.id} value={w.name}>
                        {w.wardNumber} · {w.name} ({free} ready)
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: View Suitable Available Beds */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[14.5px] font-semibold text-[#172B3A]">
                Step 4 &mdash; Suitable Available Beds in {selectedWard} ({suitableAvailableBeds.length} Ready)
              </h3>
              <span className="text-[11px] text-[#64748B]">
                Occupied, Cleaning, Maintenance, and Inactive beds are excluded automatically.
              </span>
            </div>

            {suitableAvailableBeds.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>No available beds remain in {selectedWard}. Return to Step 3 and select another ward.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {suitableAvailableBeds.map((b) => (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-semibold text-[#172B3A]">
                        {b.bedNumber}
                      </span>
                      <BedStatusPill status={b.status} />
                    </div>
                    <p className="text-[11px] text-[#64748B]">
                      {inferBedCategory(b)} &middot; Room {b.roomNumber}
                    </p>
                    <p className="font-semibold text-[#147F80] tabular-nums">
                      {formatINR(b.dailyRate)} / day
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 5: Select Bed */}
        {step === 5 && (
          <div className="space-y-4">
            <h3 className="text-[14.5px] font-semibold text-[#172B3A]">
              Step 5 &mdash; Select Exact Bed Assignment in {selectedWard}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {suitableAvailableBeds.map((b) => {
                const chosen = chosenBed?.id === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBedId(b.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      chosen
                        ? 'border-[#147F80] bg-[#F0FDFA]/60 ring-2 ring-[#147F80]/20'
                        : 'border-[#E5EDF1] bg-white hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-semibold text-[#172B3A]">
                        {b.bedNumber}
                      </span>
                      <BedStatusPill status={b.status} />
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-1">
                      Room {b.roomNumber} &middot; {inferBedCategory(b)}
                    </p>
                    <p className="text-xs font-semibold text-[#147F80] mt-2 tabular-nums">
                      {formatINR(b.dailyRate)} / day
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 6: Confirm Allocation */}
        {step === 6 && (
          <div className="space-y-4 max-w-2xl">
            <h3 className="text-[14.5px] font-semibold text-[#172B3A]">
              Step 6 &mdash; Review &amp; Confirm Bed Placement
            </h3>

            <div className="rounded-xl border border-[#CCFBF1] bg-[#F0FDFA]/40 p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <p className="text-[#64748B]">Patient</p>
                  <p className="font-semibold text-[#172B3A] mt-0.5">
                    {activePatient?.fullName} ({activePatient?.id})
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B]">Assigned Physician &amp; Dept</p>
                  <p className="font-semibold text-[#172B3A] mt-0.5">
                    {chosenDoc?.name} &middot; {selectedDepartment}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B]">Assigned Ward &amp; Bed</p>
                  <p className="font-mono font-semibold text-[#147F80] mt-0.5">
                    {chosenBed?.bedNumber} &middot; {selectedWard} (Rm {chosenBed?.roomNumber})
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B]">Daily Bed Accommodation Fee</p>
                  <p className="font-semibold text-[#172B3A] mt-0.5 tabular-nums">
                    {formatINR(chosenBed?.dailyRate || 0)} / day
                  </p>
                </div>
              </div>
              {admissionReason && (
                <p className="pt-2 border-t border-[#CCFBF1] text-[#334758]">
                  <strong>Reason:</strong> {admissionReason}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Wizard Step Controls */}
        <div className="pt-4 border-t border-[#E5EDF1] flex items-center justify-between">
          <div>
            {step > 1 && (
              <Button variant="secondary" size="sm" onClick={() => setStep((s) => s - 1)}>
                Previous Step
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {step < 6 ? (
              <Button
                size="sm"
                icon={ArrowRight}
                disabled={
                  (step === 1 && (!activePatient || (mode === 'existing-admission' && !selectedAdmissionId))) ||
                  (step === 4 && suitableAvailableBeds.length === 0) ||
                  (step === 5 && !chosenBed)
                }
                onClick={() => setStep((s) => Math.min(6, s + 1))}
              >
                Next Step
              </Button>
            ) : (
              <Button
                size="sm"
                icon={CheckCircle2}
                disabled={!chosenBed || !activePatient}
                onClick={handleConfirmAllocation}
              >
                Confirm Bed Allocation
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * LEVEL 2 — DEDICATED PATIENT TRANSFER WORKSPACE
 * Supports In-Progress Transfer (keeps source bed occupied until arrival confirmed) or Immediate Execution.
 */
export function BedTransfersView() {
  const {
    admissions,
    wards,
    beds,
    bedTransfers,
    getPatientById,
    transferPatientBed,
    completeBedTransfer,
  } = useHospital();

  const activeAdmissions = useMemo(
    () => admissions.filter((a) => a.status !== 'Discharged' && a.bedId),
    [admissions]
  );

  const [admId, setAdmId] = useState(activeAdmissions[0]?.id || '');
  const [destWard, setDestWard] = useState(wards[0]?.name || 'General Ward');
  const [targetBedId, setTargetBedId] = useState('');
  const [reason, setReason] = useState('');
  const [authorizedBy, setAuthorizedBy] = useState('Bed Control Supervisor');
  const [executionMode, setExecutionMode] = useState('immediate'); // immediate | in-progress

  const selectedAdm = activeAdmissions.find((a) => a.id === admId) || activeAdmissions[0];

  const availableDestBeds = useMemo(
    () =>
      beds.filter(
        (b) =>
          (b.status === 'Available' || b.status === 'Reserved') &&
          b.ward === destWard &&
          b.id !== selectedAdm?.bedId
      ),
    [beds, destWard, selectedAdm]
  );

  useEffect(() => {
    if (
      availableDestBeds.length > 0 &&
      !availableDestBeds.some((b) => b.id === targetBedId)
    ) {
      setTargetBedId(availableDestBeds[0].id);
    } else if (availableDestBeds.length === 0) {
      setTargetBedId('');
    }
  }, [destWard, availableDestBeds, targetBedId]);

  const handleTransfer = (e) => {
    e.preventDefault();
    if (!selectedAdm || !targetBedId) return;
    const ok = transferPatientBed(
      selectedAdm.id,
      targetBedId,
      reason.trim() || 'Clinical care level adjustment',
      authorizedBy,
      { immediate: executionMode === 'immediate' }
    );
    if (ok) setReason('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#172B3A]">
          Patient Transfer Management
        </h2>
        <p className="text-xs text-[#64748B] mt-0.5">
          Initiate and track inter-ward bed transfers. Source beds are released into Housekeeping only upon transfer completion.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <section className="xl:col-span-5 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-[#147F80]" />
            <h3 className="text-sm font-semibold text-[#172B3A]">Initiate Patient Transfer</h3>
          </div>

          <form onSubmit={handleTransfer} className="p-5 space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold text-[#172B3A] mb-1">
                Active Admitted Patient *
              </label>
              <select
                value={selectedAdm?.id || ''}
                onChange={(e) => setAdmId(e.target.value)}
                className="w-full h-9 px-3 bg-white border border-[#E5EDF1] rounded-lg"
              >
                {activeAdmissions.map((adm) => {
                  const pat = getPatientById(adm.patientId);
                  return (
                    <option key={adm.id} value={adm.id}>
                      {pat?.fullName || adm.patientId} &middot; {adm.bedNumber} ({adm.ward})
                    </option>
                  );
                })}
              </select>
            </div>

            {selectedAdm && (
              <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between">
                <span className="text-[#64748B]">Current Ward &amp; Bed:</span>
                <span className="font-mono font-semibold text-[#172B3A]">
                  {selectedAdm.ward} &middot; {selectedAdm.bedNumber}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Destination Ward *
                </label>
                <select
                  value={destWard}
                  onChange={(e) => setDestWard(e.target.value)}
                  className="w-full h-9 px-3 bg-white border border-[#E5EDF1] rounded-lg"
                >
                  {wards.map((w) => (
                    <option key={w.id} value={w.name}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Destination Bed ({availableDestBeds.length}) *
                </label>
                <select
                  value={targetBedId}
                  onChange={(e) => setTargetBedId(e.target.value)}
                  className="w-full h-9 px-3 bg-white border border-[#E5EDF1] rounded-lg"
                >
                  {availableDestBeds.length === 0 ? (
                    <option value="">No open beds</option>
                  ) : (
                    availableDestBeds.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bedNumber} · Rm {b.roomNumber} ({formatINR(b.dailyRate)}/d)
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#172B3A] mb-1">
                Transfer Mode
              </label>
              <select
                value={executionMode}
                onChange={(e) => setExecutionMode(e.target.value)}
                className="w-full h-9 px-3 bg-white border border-[#E5EDF1] rounded-lg"
              >
                <option value="immediate">Immediate Bed Handoff (Complete Now)</option>
                <option value="in-progress">Initiate Transfer In-Progress (Hold Dest. Bed First)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#172B3A] mb-1">Transfer Reason *</label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Step-down from ICU telemetry to Private Suite"
                className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#172B3A] mb-1">Authorized By</label>
              <input
                type="text"
                value={authorizedBy}
                onChange={(e) => setAuthorizedBy(e.target.value)}
                className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg"
              />
            </div>

            <Button
              type="submit"
              size="sm"
              className="w-full"
              disabled={!selectedAdm || !targetBedId}
            >
              {executionMode === 'immediate' ? 'Confirm & Complete Transfer' : 'Initiate In-Progress Transfer'}
            </Button>
          </form>
        </section>

        {/* Transfer Table */}
        <section className="xl:col-span-7 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC]">
            <h3 className="text-sm font-semibold text-[#172B3A]">
              Patient Transfer Log ({bedTransfers.length})
            </h3>
          </div>

          <div className="divide-y divide-[#F1F5F7]">
            {bedTransfers.map((trf) => {
              const pat = getPatientById(trf.patientId);
              const isInProgress = trf.status === 'In Progress';
              return (
                <div
                  key={trf.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-[#FAFBFC]"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[11px] font-semibold text-[#147F80]">
                        {trf.id}
                      </span>
                      <span className="font-semibold text-[#172B3A]">
                        {pat?.fullName || trf.patientId}
                      </span>
                      <Badge status={trf.status || 'Completed'} />
                    </div>
                    <div className="flex items-center gap-1.5 text-[11.5px] font-medium flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-[#F1F5F7] text-[#64748B]">
                        {trf.fromBedNumber} ({trf.fromWard})
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#147F80]" />
                      <span className="px-2 py-0.5 rounded bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]">
                        {trf.toBedNumber} ({trf.toWard})
                      </span>
                    </div>
                    <p className="text-[11px] text-[#64748B]">
                      {trf.reason} &middot; {formatDate(trf.transferDate)}
                    </p>
                  </div>

                  {isInProgress && (
                    <Button
                      size="xs"
                      icon={CheckCircle2}
                      onClick={() => completeBedTransfer(trf.id, authorizedBy)}
                    >
                      Complete Transfer
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

/**
 * LEVEL 2 — ADMISSION COORDINATION & DISCHARGE BED RELEASE
 * Distinguishes Pending Admissions from Confirmed Inpatient Admissions.
 */
export function AdmissionsDischargesView({ onNavigateSection }) {
  const {
    admissions,
    admissionRequests = [],
    beds,
    getPatientById,
    getDoctorById,
    allocateAdmissionRequest,
    dischargePatient,
    syncBedChargesToInvoice,
  } = useHospital();

  const [statusFilter, setStatusFilter] = useState('Confirmed');
  const [dischargeTarget, setDischargeTarget] = useState(null);
  const [allocReq, setAllocReq] = useState(null);
  const [allocBedId, setAllocBedId] = useState('');

  const pendingAdmissions = useMemo(
    () => admissionRequests.filter((r) => r.status === 'Pending Bed'),
    [admissionRequests]
  );

  const availableBeds = useMemo(
    () => beds.filter((b) => b.status === 'Available' || b.status === 'Reserved'),
    [beds]
  );

  const filtered = useMemo(() => {
    if (statusFilter === 'History') return admissions.filter((a) => a.status === 'Discharged');
    if (statusFilter === 'All') return admissions;
    return admissions.filter((a) => a.status !== 'Discharged');
  }, [admissions, statusFilter]);

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Admission ID',
        sortable: true,
        render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>,
      },
      {
        key: 'patientId',
        label: 'Patient & Type',
        render: (r) => {
          const pat = getPatientById(r.patientId);
          return (
            <div>
              <p className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</p>
              <p className="text-[11px] text-[#64748B]">
                {r.priority === 'Emergency' ? 'Emergency IP' : 'Routine IP'}
              </p>
            </div>
          );
        },
      },
      {
        key: 'doctorId',
        label: 'Admitting Doctor & Dept',
        render: (r) => (
          <div>
            <p className="text-xs font-semibold text-[#172B3A]">{getDoctorById(r.doctorId)?.name}</p>
            <p className="text-[11px] text-[#64748B]">{r.department}</p>
          </div>
        ),
      },
      {
        key: 'bedNumber',
        label: 'Assigned Ward & Bed',
        render: (r) => (
          <div>
            <p className="font-mono text-xs font-semibold text-[#147F80]">{r.bedNumber}</p>
            <p className="text-[11px] text-[#64748B]">{r.ward}</p>
          </div>
        ),
      },
      {
        key: 'los',
        label: 'Stay & Bed Charges',
        align: 'right',
        render: (r) => {
          const ch = calculateAdmissionBedCharges(r, beds);
          return (
            <div className="text-right tabular-nums">
              <p className="text-xs font-semibold text-[#172B3A]">{formatINR(ch.totalCharge)}</p>
              <p className="text-[11px] text-[#64748B]">
                {computeLengthOfStayDays(r.admissionDate, r.actualDischargeDate)}d ({formatDate(r.admissionDate)})
              </p>
            </div>
          );
        },
      },
      {
        key: 'status',
        label: 'Admission Status',
        render: (r) => <Badge status={r.status} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        render: (r) => (
          <div className="inline-flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => syncBedChargesToInvoice(r.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[11px] font-medium text-[#172B3A]"
              title="Sync room charges to IP billing"
            >
              <ReceiptIndianRupee className="w-3.5 h-3.5 text-[#147F80]" />
              Bill Sync
            </button>
            {r.status !== 'Discharged' && (
              <button
                type="button"
                onClick={() => setDischargeTarget(r)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-[11px] font-semibold text-white"
              >
                <LogOut className="w-3 h-3" />
                Discharge
              </button>
            )}
          </div>
        ),
      },
    ],
    [beds, getPatientById, getDoctorById, syncBedChargesToInvoice]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#172B3A]">
            Admission Coordination &amp; Discharge Bed Release
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Assign beds to pending physician admission requests, oversee confirmed stays, and queue discharged beds for housekeeping.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-lg bg-white border border-[#E5EDF1]">
            {[
              { id: 'Confirmed', label: 'Confirmed Stays' },
              { id: 'History', label: 'Admission History' },
              { id: 'All', label: 'All' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1 rounded-md text-xs font-medium ${
                  statusFilter === st.id ? 'bg-[#172B3A] text-white font-semibold' : 'text-[#64748B]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
          {onNavigateSection && (
            <Button size="sm" icon={UserPlus} onClick={() => onNavigateSection('allocation')}>
              New Admission
            </Button>
          )}
        </div>
      </div>

      {/* Distinct Section: Pending Admissions */}
      {pendingAdmissions.length > 0 && (
        <section className="bg-white rounded-xl border border-[#FDE68A] overflow-hidden">
          <div className="px-5 py-3 bg-[#FFFBEB]/60 border-b border-[#FDE68A] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D97706]" />
              <h3 className="text-xs font-semibold text-[#92400E]">
                Pending Admission Requests Awaiting Bed Allocation ({pendingAdmissions.length})
              </h3>
            </div>
          </div>
          <div className="divide-y divide-[#F1F5F7]">
            {pendingAdmissions.map((req) => (
              <div
                key={req.id}
                className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-[#147F80]">{req.id}</span>
                    <span className="font-semibold text-[#172B3A]">
                      {getPatientById(req.patientId)?.fullName || req.patientId}
                    </span>
                    <Badge status={req.priority} />
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    {getDoctorById(req.doctorId)?.name} &middot; Preferred: {req.preferredWard} &middot; {req.diagnosis}
                  </p>
                </div>
                <Button
                  size="xs"
                  icon={Building2}
                  disabled={availableBeds.length === 0}
                  onClick={() => {
                    const match = availableBeds.find((b) => b.ward === req.preferredWard);
                    setAllocBedId((match || availableBeds[0])?.id || '');
                    setAllocReq(req);
                  }}
                >
                  Assign Ward &amp; Bed
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Confirmed Stays & History Table */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center gap-2">
          <BedDouble className="w-4 h-4 text-[#147F80]" />
          <h3 className="text-sm font-semibold text-[#172B3A]">
            {statusFilter === 'History' ? 'Discharged Admission History' : 'Confirmed Inpatient Admissions'} ({filtered.length})
          </h3>
        </div>
        <DataTable columns={columns} data={filtered} pageSize={8} />
      </div>

      {/* Review & Confirm Pending Admission Modal */}
      <Modal
        isOpen={Boolean(allocReq)}
        onClose={() => setAllocReq(null)}
        title={`Confirm Admission & Allocate Bed · ${allocReq?.id || ''}`}
        subtitle={`Preferred Ward: ${allocReq?.preferredWard || 'General Ward'}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setAllocReq(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={!allocBedId}
              onClick={() => {
                if (allocReq && allocBedId) {
                  allocateAdmissionRequest(allocReq.id, allocBedId);
                  setAllocReq(null);
                }
              }}
            >
              Confirm Admission
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <p className="text-[#64748B]">
            Select an available bed for{' '}
            <strong className="text-[#172B3A]">
              {getPatientById(allocReq?.patientId)?.fullName || allocReq?.patientId}
            </strong>
            .
          </p>
          <select
            value={allocBedId}
            onChange={(e) => setAllocBedId(e.target.value)}
            className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white"
          >
            {availableBeds.map((b) => (
              <option key={b.id} value={b.id}>
                {b.bedNumber} · {b.ward} (Room {b.roomNumber})
              </option>
            ))}
          </select>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(dischargeTarget)}
        onClose={() => setDischargeTarget(null)}
        onConfirm={() => {
          if (dischargeTarget) dischargePatient(dischargeTarget.id);
          setDischargeTarget(null);
        }}
        title={`Discharge Patient & Release Bed · ${dischargeTarget?.id || ''}`}
        message={`Discharging ${getPatientById(dischargeTarget?.patientId)?.fullName || 'patient'} updates inpatient status, releases Bed ${dischargeTarget?.bedNumber || ''} into Cleaning, and creates a Housekeeping task before bed re-allocation.`}
        confirmLabel="Confirm Discharge & Queue Cleaning"
        variant="primary"
      />
    </div>
  );
}
