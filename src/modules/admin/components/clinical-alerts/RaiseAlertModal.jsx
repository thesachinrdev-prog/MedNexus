import React, { useEffect, useMemo, useState } from 'react';
import { BellPlus, Building2, BedDouble, Stethoscope } from 'lucide-react';
import Modal from '../../../../components/common/Modal';
import Button from '../../../../components/common/Button';
import { ALERT_CATEGORIES, ALERT_PRIORITIES, PRIORITY_META } from './alertConstants';

/**
 * Structured Clinical Alert creation modal. Selecting a patient automatically
 * resolves Ward, Room, Bed, Department, and primary Physician from active records.
 */
export default function RaiseAlertModal({
  isOpen,
  onClose,
  patients = [],
  doctors = [],
  admissions = [],
  beds = [],
  initialPatientId = '',
  onCreateAlert,
}) {
  const [patientId, setPatientId] = useState('');
  const [category, setCategory] = useState(ALERT_CATEGORIES[0]);
  const [priority, setPriority] = useState('CRITICAL');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedDoctorId, setAssignedDoctorId] = useState('');
  const [error, setError] = useState('');

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === patientId) || null,
    [patients, patientId]
  );

  const patientContext = useMemo(() => {
    if (!selectedPatient) return null;
    const activeAdmission =
      admissions.find((a) => a.patientId === selectedPatient.id && a.status !== 'Discharged') ||
      admissions.find((a) => a.patientId === selectedPatient.id) ||
      null;
    const bed = activeAdmission
      ? beds.find((b) => b.id === activeAdmission.bedId || b.bedNumber === activeAdmission.bedNumber)
      : null;

    const department =
      activeAdmission?.department || selectedPatient.assignedDepartment || 'General Medicine';
    const ward = activeAdmission?.ward || bed?.ward || 'Outpatient / Triage';
    const roomNumber = bed?.roomNumber || (activeAdmission ? 'Ward Room' : 'OPD');
    const bedNumber = activeAdmission?.bedNumber || bed?.bedNumber || '—';
    const defaultDoctorId =
      activeAdmission?.doctorId ||
      activeAdmission?.attendingDoctorId ||
      selectedPatient.assignedDoctorId ||
      doctors.find((d) => d.department === department)?.id ||
      doctors[0]?.id ||
      '';

    return {
      department,
      ward,
      roomNumber,
      bedNumber,
      defaultDoctorId,
    };
  }, [selectedPatient, admissions, beds, doctors]);

  useEffect(() => {
    if (isOpen) {
      setPatientId(initialPatientId || '');
      setCategory(ALERT_CATEGORIES[0]);
      setPriority('CRITICAL');
      setTitle('');
      setDescription('');
      setAssignedDoctorId('');
      setError('');
    }
  }, [isOpen, initialPatientId]);

  useEffect(() => {
    if (patientContext?.defaultDoctorId) {
      setAssignedDoctorId(patientContext.defaultDoctorId);
    }
  }, [patientContext?.defaultDoctorId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patientId) {
      setError('Select the patient for this clinical alert.');
      return;
    }
    if (!title.trim()) {
      setError('Enter a concise clinical alert title.');
      return;
    }
    if (!description.trim()) {
      setError('Provide clinical observation details.');
      return;
    }
    setError('');
    onCreateAlert?.({
      patientId,
      category,
      priority,
      title: title.trim(),
      description: description.trim(),
      assignedDoctorId,
      department: patientContext?.department,
      ward: patientContext?.ward,
      roomNumber: patientContext?.roomNumber,
      bedNumber: patientContext?.bedNumber,
    });
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Raise Clinical Alert"
      subtitle="Create a tracked clinical alert linked directly to patient admission and doctor records."
      size="lg"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" icon={BellPlus} onClick={handleSubmit}>
            Raise Clinical Alert
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="px-3 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
            {error}
          </div>
        )}

        {/* Patient Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
              Patient *
            </label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            >
              <option value="">Select Registered Patient...</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id}) · {p.bloodGroup}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
              Alert Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            >
              {ALERT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Auto-resolved Hospital Location & Physician Preview */}
        {patientContext && (
          <div className="rounded-lg border border-[#E5EDF1] bg-[#F7F9FA] px-3.5 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11.5px] text-[#334758]">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#147F80]" />
              <strong>Dept:</strong> {patientContext.department}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="w-3.5 h-3.5 text-[#147F80]" />
              <strong>Location:</strong> {patientContext.ward} · Room {patientContext.roomNumber} · Bed {patientContext.bedNumber}
            </span>
          </div>
        )}

        {/* Priority Tier Selector */}
        <div>
          <label className="block text-xs font-semibold text-[#172B3A] mb-1.5">
            Priority Level *
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ALERT_PRIORITIES.map((tier) => {
              const meta = PRIORITY_META[tier];
              const selected = priority === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setPriority(tier)}
                  className={`px-3 py-2 rounded-lg border text-left transition-colors ${
                    selected
                      ? `${meta.borderCls} bg-[#FAFCFD] ring-2 ring-inset ring-[#172B3A]/20`
                      : 'border-[#E5EDF1] bg-white hover:bg-[#F7F9FA]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${meta.dotCls}`} />
                    <span className={`text-[11px] font-bold ${meta.textCls}`}>{meta.label}</span>
                  </div>
                  <p className="text-[10px] text-[#64748B] mt-0.5 leading-tight">
                    {meta.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Title & Physician */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
              Alert Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Post-Op SpO2 Drop or Elevated Serum Creatinine"
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            />
          </div>

          <div>
            <label className="flex items-center gap-1 text-xs font-semibold text-[#172B3A] mb-1">
              <Stethoscope className="w-3.5 h-3.5 text-[#147F80]" />
              Assign Attending Physician
            </label>
            <select
              value={assignedDoctorId}
              onChange={(e) => setAssignedDoctorId(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            >
              <option value="">Leave Unassigned (Queue Review)</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.department})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Clinical Description */}
        <div>
          <label className="block text-xs font-semibold text-[#172B3A] mb-1">
            Clinical Description / Verified Observations *
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Record exact observed findings, lab values, vitals, or clinical review request (based on staff input or verified records)..."
            className="w-full px-3 py-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
          />
        </div>
      </form>
    </Modal>
  );
}
