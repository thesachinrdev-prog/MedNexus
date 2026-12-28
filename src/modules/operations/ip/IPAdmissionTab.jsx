import React, { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { AlertCircle, BedDouble, CheckCircle2, Clock } from 'lucide-react';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import { formatINR } from '../../../utils/formatters';

/**
 * Structured Inpatient Admission Workflow supporting Admission ID preview,
 * Ward -> Bed cascading validation (blocking double allocation), Nursing station auto-resolution,
 * Emergency/Routine priority, and Doctor-ordered pending IP requests.
 */
export default function IPAdmissionTab({
  patients = [],
  doctors = [],
  departments = [],
  wards = [],
  beds = [],
  admissions = [],
  admissionRequests = [],
  todayStr,
  getPatientById,
  getDoctorById,
  onAdmitPatient,
  onAllocateRequest,
  onCompleteSuccess,
}) {
  const [patientId, setPatientId] = useState(patients[0]?.id || '');
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || '');
  const [department, setDepartment] = useState(
    doctors[0]?.department || departments[0]?.name || 'General Medicine'
  );
  const [admissionDate, setAdmissionDate] = useState(todayStr);
  const [expectedDischargeDate, setExpectedDischargeDate] = useState(
    dayjs(todayStr).add(3, 'day').format('YYYY-MM-DD')
  );
  const [selectedWard, setSelectedWard] = useState(wards[0]?.name || 'General Ward');
  const [bedId, setBedId] = useState('');
  const [priority, setPriority] = useState('Routine');
  const [admissionReason, setAdmissionReason] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  // Pending IP request allocation modal state
  const [allocReqTarget, setAllocReqTarget] = useState(null);
  const [allocBedId, setAllocBedId] = useState('');

  const availableBedsAll = useMemo(
    () => beds.filter((b) => b.status === 'Available' || b.status === 'Reserved'),
    [beds]
  );

  const wardAvailableBeds = useMemo(
    () => availableBedsAll.filter((b) => b.ward === selectedWard),
    [availableBedsAll, selectedWard]
  );

  useEffect(() => {
    if (wardAvailableBeds.length > 0 && !wardAvailableBeds.some((b) => b.id === bedId)) {
      setBedId(wardAvailableBeds[0].id);
    } else if (wardAvailableBeds.length === 0) {
      setBedId('');
    }
  }, [selectedWard, wardAvailableBeds, bedId]);

  const activeWardObj = wards.find((w) => w.name === selectedWard) || null;
  const nurseStation = activeWardObj?.nurseStation || `${selectedWard} Desk`;

  const existingActiveAdm = useMemo(
    () => admissions.find((a) => a.patientId === patientId && a.status !== 'Discharged') || null,
    [admissions, patientId]
  );

  const previewAdmissionId = useMemo(() => {
    const nums = admissions
      .map((a) => parseInt(String(a.id).replace(/\D/g, ''), 10))
      .filter(Number.isFinite);
    return `ADM-${(nums.length ? Math.max(...nums) : 3000) + 1}`;
  }, [admissions]);

  const pendingRequests = admissionRequests.filter((r) => r.status === 'Pending Bed');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!patientId) {
      setError('Select the patient to admit.');
      return;
    }
    if (existingActiveAdm) {
      setError(
        `Patient already occupies Bed ${existingActiveAdm.bedNumber} (${existingActiveAdm.id}). Transfer or discharge first.`
      );
      return;
    }
    if (!bedId) {
      setError('Select an available bed in the chosen ward to confirm admission.');
      return;
    }
    if (!admissionReason.trim() || !diagnosis.trim()) {
      setError('Both admission reason and working diagnosis are required.');
      return;
    }

    const res = onAdmitPatient?.({
      patientId,
      doctorId,
      department,
      bedId,
      nurseStation,
      priority,
      admissionDate,
      expectedDischargeDate,
      admissionReason: admissionReason.trim(),
      diagnosis: diagnosis.trim(),
      notes: notes.trim(),
      status: 'Admitted',
    });

    if (res) {
      setAdmissionReason('');
      setDiagnosis('');
      setNotes('');
      onCompleteSuccess?.(res);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Structured Inpatient Admission Form (8 Cols) */}
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-8 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#E5EDF1] bg-[#FAFBFC] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
              New Inpatient Admission &amp; Bed Allocation
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Validates patient occupancy status and real-time ward bed availability before confirming admission.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]">
            Next ID: {previewAdmissionId}
          </span>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {existingActiveAdm && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>
                <strong>Double-Admission Guard:</strong> Selected patient currently holds active admission{' '}
                <strong>{existingActiveAdm.id}</strong> in {existingActiveAdm.ward} ({existingActiveAdm.bedNumber}).
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Patient Selection *
              </label>
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id}) · {p.bloodGroup}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Admission Priority *
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                <option value="Routine">Routine Admission</option>
                <option value="Emergency">Emergency Admission</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Admitting Physician *
              </label>
              <select
                value={doctorId}
                onChange={(e) => {
                  const nextDocId = e.target.value;
                  setDoctorId(nextDocId);
                  const d = doctors.find((item) => item.id === nextDocId);
                  if (d?.department) setDepartment(d.department);
                }}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.department})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Clinical Department *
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
                Admission Date *
              </label>
              <input
                type="date"
                value={admissionDate}
                onChange={(e) => setAdmissionDate(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Ward Selection *
              </label>
              <select
                value={selectedWard}
                onChange={(e) => setSelectedWard(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                {wards.map((w) => {
                  const open = availableBedsAll.filter((b) => b.ward === w.name).length;
                  return (
                    <option key={w.id} value={w.name}>
                      {w.name} ({open} open)
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Available Bed ({wardAvailableBeds.length}) *
              </label>
              <select
                value={bedId}
                onChange={(e) => setBedId(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                {wardAvailableBeds.length === 0 ? (
                  <option value="">No beds available in {selectedWard}</option>
                ) : (
                  wardAvailableBeds.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bedNumber} · Room {b.roomNumber} ({formatINR(b.dailyRate)}/day)
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Assigned Nursing Station
              </label>
              <input
                type="text"
                readOnly
                value={nurseStation}
                className="w-full h-9 px-3 text-xs bg-[#F7F9FA] border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Admission Reason *
              </label>
              <input
                type="text"
                value={admissionReason}
                onChange={(e) => setAdmissionReason(e.target.value)}
                placeholder="Primary indication for inpatient stay..."
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Expected Discharge
              </label>
              <input
                type="date"
                value={expectedDischargeDate}
                onChange={(e) => setExpectedDischargeDate(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Working Diagnosis *
              </label>
              <input
                type="text"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="Clinical admission diagnosis..."
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Initial Care &amp; Ward Orders
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Monitoring frequency, diet order, IV access instructions, or isolation requirements..."
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5EDF1] flex justify-end">
            <Button
              type="submit"
              size="sm"
              icon={CheckCircle2}
              disabled={!bedId || Boolean(existingActiveAdm)}
            >
              Confirm Admission &amp; Allocate Bed
            </Button>
          </div>
        </div>
      </form>

      {/* Pending Bed Requests Rail (4 Cols) */}
      <aside className="xl:col-span-4 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#E5A329]" />
            <h3 className="text-[13px] font-semibold text-[#172B3A]">
              Pending Bed Requests ({pendingRequests.length})
            </h3>
          </div>
        </div>

        <div className="divide-y divide-[#F1F5F7]">
          {pendingRequests.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#64748B]">
              All physician admission requests have assigned beds.
            </div>
          ) : (
            pendingRequests.map((req) => {
              const pat = getPatientById(req.patientId);
              const doc = getDoctorById(req.doctorId);
              return (
                <div key={req.id} className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#147F80]">
                      {req.id}
                    </span>
                    <Badge status={req.priority} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#172B3A]">
                      {pat?.fullName || req.patientId}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      {doc?.name || req.doctorId} &middot; Preferred: {req.preferredWard}
                    </p>
                    <p className="text-[11px] text-[#475569] mt-1">{req.diagnosis}</p>
                  </div>
                  <Button
                    size="xs"
                    icon={BedDouble}
                    disabled={availableBedsAll.length === 0}
                    onClick={() => {
                      const match = availableBedsAll.find((b) => b.ward === req.preferredWard);
                      setAllocBedId((match || availableBedsAll[0])?.id || '');
                      setAllocReqTarget(req);
                    }}
                  >
                    Allocate Bed
                  </Button>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Allocate Bed Modal */}
      <Modal
        isOpen={Boolean(allocReqTarget)}
        onClose={() => setAllocReqTarget(null)}
        title={`Allocate Bed · ${allocReqTarget?.id || ''}`}
        subtitle={`Preferred Unit: ${allocReqTarget?.preferredWard || 'General Ward'}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setAllocReqTarget(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={!allocBedId}
              onClick={() => {
                if (allocReqTarget && allocBedId) {
                  onAllocateRequest?.(allocReqTarget.id, allocBedId);
                  setAllocReqTarget(null);
                }
              }}
            >
              Confirm Allocation
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <p className="text-[#64748B]">
            Assign a cleared bed for{' '}
            <strong className="text-[#172B3A]">
              {getPatientById(allocReqTarget?.patientId)?.fullName || allocReqTarget?.patientId}
            </strong>
            .
          </p>
          <select
            value={allocBedId}
            onChange={(e) => setAllocBedId(e.target.value)}
            className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white"
          >
            {availableBedsAll.map((b) => (
              <option key={b.id} value={b.id}>
                {b.bedNumber} · {b.ward} (Room {b.roomNumber}) — {formatINR(b.dailyRate)}/day
              </option>
            ))}
          </select>
        </div>
      </Modal>
    </div>
  );
}
