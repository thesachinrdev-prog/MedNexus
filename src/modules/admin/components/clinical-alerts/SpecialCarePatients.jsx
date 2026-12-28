import React, { useMemo, useState } from 'react';
import {
  BellPlus,
  HeartPulse,
  Pencil,
  ShieldCheck,
  Stethoscope,
  Trash2,
  UserPlus,
} from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';
import Button from '../../../../components/common/Button';
import EmptyState from '../../../../components/common/EmptyState';
import Modal from '../../../../components/common/Modal';
import { formatDate } from '../../../../utils/formatters';
import { CARE_PRIORITIES } from './alertConstants';

const ASSIGNABLE_CARE_LEVELS = CARE_PRIORITIES.filter((c) => c !== 'NORMAL');

/**
 * Independent Special-Care Patient Monitoring registry.
 * Categorizes elevated-care patients with clinical monitoring details WITHOUT
 * fabricating automatic CRITICAL clinical alerts.
 */
export default function SpecialCarePatients({
  patients = [],
  doctors = [],
  admissions = [],
  beds = [],
  alerts = [],
  actorName = 'Dr. S. Venkatesh',
  actorRole = 'Administrator',
  onUpdateCarePriority,
  onRaiseAlertForPatient,
  onViewPatientAlerts,
}) {
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [removeModalOpen, setRemoveModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [formPatientId, setFormPatientId] = useState('');
  const [carePriority, setCarePriority] = useState('SPECIAL CARE');
  const [careReason, setCareReason] = useState('');
  const [careInstructions, setCareInstructions] = useState('');
  const [assignedDoctorId, setAssignedDoctorId] = useState('');
  const [formError, setFormError] = useState('');

  const [removalReason, setRemovalReason] = useState('');
  const [removalError, setRemovalError] = useState('');

  const specialPatients = useMemo(
    () =>
      patients
        .filter((p) => p.carePriority && p.carePriority !== 'NORMAL')
        .map((p) => {
          const activeAdmission =
            admissions.find((a) => a.patientId === p.id && a.status !== 'Discharged') || null;
          const bed = activeAdmission
            ? beds.find((b) => b.id === activeAdmission.bedId || b.bedNumber === activeAdmission.bedNumber)
            : null;
          const doc =
            doctors.find((d) => d.id === (p.assignedDoctorId || activeAdmission?.doctorId)) || null;
          const relatedActiveAlerts = alerts.filter(
            (a) => a.patientId === p.id && a.status !== 'RESOLVED'
          );
          return {
            ...p,
            department:
              activeAdmission?.department ||
              doc?.department ||
              p.assignedDepartment ||
              'General Medicine',
            wardBed: activeAdmission
              ? `${activeAdmission.ward} · ${activeAdmission.bedNumber || bed?.bedNumber || 'Ward'}`
              : 'Outpatient / Monitored',
            doctor: doc,
            relatedActiveAlerts,
          };
        }),
    [patients, admissions, beds, doctors, alerts]
  );

  const normalPatients = useMemo(
    () => patients.filter((p) => !p.carePriority || p.carePriority === 'NORMAL'),
    [patients]
  );

  const openAssignNew = () => {
    setSelectedPatient(null);
    setFormPatientId(normalPatients[0]?.id || patients[0]?.id || '');
    setCarePriority('SPECIAL CARE');
    setCareReason('');
    setCareInstructions('');
    setAssignedDoctorId(doctors[0]?.id || '');
    setFormError('');
    setEditModalOpen(true);
  };

  const openEdit = (pat) => {
    setSelectedPatient(pat);
    setFormPatientId(pat.id);
    setCarePriority(
      pat.carePriority && pat.carePriority !== 'NORMAL' ? pat.carePriority : 'SPECIAL CARE'
    );
    setCareReason(pat.careReason || '');
    setCareInstructions(pat.careInstructions || '');
    setAssignedDoctorId(pat.assignedDoctorId || pat.doctor?.id || '');
    setFormError('');
    setEditModalOpen(true);
  };

  const openRemove = (pat) => {
    setSelectedPatient(pat);
    setRemovalReason('');
    setRemovalError('');
    setRemoveModalOpen(true);
  };

  const handleSaveCare = (e) => {
    e.preventDefault();
    const targetId = selectedPatient?.id || formPatientId;
    if (!targetId) {
      setFormError('Select a patient to classify under Special-Care Monitoring.');
      return;
    }
    if (!careReason.trim()) {
      setFormError('Provide the clinical reason for elevated monitoring.');
      return;
    }
    setFormError('');
    onUpdateCarePriority?.(targetId, {
      carePriority,
      careReason: careReason.trim(),
      careInstructions: careInstructions.trim() || careReason.trim(),
      assignedDoctorId: assignedDoctorId || undefined,
      recordedBy: actorName,
      recordedRole: actorRole,
    });
    setEditModalOpen(false);
  };

  const handleConfirmRemove = (e) => {
    e.preventDefault();
    if (!removalReason.trim()) {
      setRemovalError('A documented clinical reason is required to clear Special-Care status.');
      return;
    }
    setRemovalError('');
    onUpdateCarePriority?.(selectedPatient.id, {
      carePriority: 'NORMAL',
      removalReason: removalReason.trim(),
      recordedBy: actorName,
      recordedRole: actorRole,
    });
    setRemoveModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Header Strip */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[14.5px] font-semibold text-[#172B3A]">
              Special-Care Patient Monitoring ({specialPatients.length})
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F0FDFA] border border-[#CCFBF1] text-[10.5px] font-medium text-[#147F80]">
              <ShieldCheck className="w-3 h-3" />
              Tracked independently from Active Alerts
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Classifying a patient into Special Care sets continuous observation protocols without automatically creating critical clinical alerts.
          </p>
        </div>

        <Button variant="primary" size="sm" icon={UserPlus} onClick={openAssignNew}>
          Assign Special Care
        </Button>
      </div>

      {/* Monitoring Ledger */}
      {specialPatients.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E5EDF1] p-8">
          <EmptyState
            title="No patients currently under Special-Care Monitoring"
            description="Assign Special Care to track continuous nursing/physician monitoring plans independently from emergency alerts."
            actionLabel="Assign Special Care"
            onAction={openAssignNew}
          />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5EDF1] bg-[#F7F9FA] text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                  <th className="py-2.5 px-5">Patient Identity</th>
                  <th className="py-2.5 px-4">Classification &amp; Start</th>
                  <th className="py-2.5 px-4">Reason &amp; Monitoring Plan</th>
                  <th className="py-2.5 px-4">Unit &amp; Physician</th>
                  <th className="py-2.5 px-4 text-center">Active Alerts</th>
                  <th className="py-2.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F7] text-xs">
                {specialPatients.map((pat) => (
                  <tr key={pat.id} className="hover:bg-[#FAFCFD]">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={pat.fullName} src={pat.photo} size="sm" />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#172B3A] truncate">{pat.fullName}</p>
                          <p className="text-[11px] text-[#64748B]">
                            <span className="font-mono text-[#147F80]">{pat.id}</span> &middot;{' '}
                            {pat.bloodGroup || '—'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge status={pat.carePriority} />
                      <p className="text-[11px] text-[#64748B] mt-1 tabular-nums">
                        Since {formatDate(pat.careStartDate || pat.careUpdatedAt || pat.registrationDate)}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 max-w-[280px]">
                      <p className="font-medium text-[#172B3A] line-clamp-1">
                        {pat.careReason || pat.medicalHistory || 'Special clinical observation'}
                      </p>
                      {pat.careInstructions && (
                        <p className="text-[11px] text-[#64748B] mt-0.5 line-clamp-2">
                          {pat.careInstructions}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#172B3A]">{pat.wardBed}</p>
                      <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1 mt-0.5">
                        <Stethoscope className="w-3 h-3 text-[#147F80]" />
                        {pat.doctor?.name || 'Unassigned'}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {pat.relatedActiveAlerts.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => onViewPatientAlerts?.(pat.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[11px] font-semibold hover:bg-[#FEE2E2] transition-colors tabular-nums"
                        >
                          <HeartPulse className="w-3 h-3" />
                          {pat.relatedActiveAlerts.length} Active
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#94A3B8]">None active</span>
                      )}
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="secondary"
                          size="xs"
                          icon={BellPlus}
                          onClick={() => onRaiseAlertForPatient?.(pat.id)}
                          title="Raise explicit clinical alert for this patient"
                        >
                          Alert
                        </Button>
                        <button
                          type="button"
                          onClick={() => openEdit(pat)}
                          title="Update Special-Care Plan"
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA] transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openRemove(pat)}
                          title="Remove Special-Care Classification"
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Assign / Edit Special-Care Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={selectedPatient ? `Update Special Care · ${selectedPatient.fullName}` : 'Assign Special-Care Monitoring'}
        subtitle="Categorizes patient monitoring status without generating duplicate clinical alerts."
        size="md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSaveCare}>
              {selectedPatient ? 'Save Monitoring Plan' : 'Assign Special Care'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveCare} className="space-y-3.5">
          {formError && (
            <div className="px-3 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
              {formError}
            </div>
          )}

          {!selectedPatient && (
            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Patient *
              </label>
              <select
                value={formPatientId}
                onChange={(e) => setFormPatientId(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id}) · Current: {p.carePriority || 'NORMAL'}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Special-Care Classification *
              </label>
              <select
                value={carePriority}
                onChange={(e) => setCarePriority(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                {ASSIGNABLE_CARE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Supervising Physician
              </label>
              <select
                value={assignedDoctorId}
                onChange={(e) => setAssignedDoctorId(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                <option value="">Keep existing assignment</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.department})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
              Special-Care Clinical Reason *
            </label>
            <input
              type="text"
              value={careReason}
              onChange={(e) => setCareReason(e.target.value)}
              placeholder="e.g., Postoperative high-risk telemetry monitoring"
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
              Monitoring Protocol &amp; Care Instructions
            </label>
            <textarea
              rows={3}
              value={careInstructions}
              onChange={(e) => setCareInstructions(e.target.value)}
              placeholder="Vitals check cadence, isolation precaution, dietary/fluid restrictions, or escalation triggers..."
              className="w-full px-3 py-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            />
          </div>
        </form>
      </Modal>

      {/* Remove Special-Care Modal (Requires Reason) */}
      <Modal
        isOpen={removeModalOpen}
        onClose={() => setRemoveModalOpen(false)}
        title={`Clear Special-Care Status · ${selectedPatient?.fullName || ''}`}
        subtitle="Documenting a clinical reason is required before returning the patient to standard monitoring."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setRemoveModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmRemove}>
              Clear Special-Care Status
            </Button>
          </>
        }
      >
        <form onSubmit={handleConfirmRemove} className="space-y-3">
          {removalError && (
            <div className="px-3 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
              {removalError}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
              Clinical Reason for Removal *
            </label>
            <textarea
              rows={3}
              value={removalReason}
              onChange={(e) => setRemovalReason(e.target.value)}
              placeholder="e.g., Post-op 48h observation completed safely; vitals within normal range..."
              className="w-full px-3 py-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
