import React from 'react';
import {
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  ShieldAlert,
  BedDouble,
  CalendarClock,
  CalendarPlus,
  ClipboardList,
  ArrowRight,
  HeartPulse,
  User,
} from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import { AdminDrawer } from '../../../modules/admin/components/AdminUI';
import { CARE_PRIORITIES } from '../../../data/mockClinicalAlerts';
import { calculateAge, formatDate } from '../../../utils/formatters';

/**
 * Clean Editorial Patient Clinical Dossier Drawer.
 * Houses extended patient records (blood group, contact details, emergency contact,
 * medical history, medications, admissions, and care classification) without dark gradients
 * or heavy stacked card borders.
 */
export default function PatientDetailDrawer({
  isOpen,
  onClose,
  patient,
  patientMeta,
  activeAdmission,
  patientAdmissions = [],
  patientAppointments = [],
  patientAlerts = [],
  doctors = [],
  staff = [],
  getDoctorById,
  priorityDraft,
  setPriorityDraft,
  onSavePriority,
  currentUser,
  onBookVisit,
  onCreateOP,
  onAdmitIP,
  onOpenFullEHR,
  onOpenClinicalAlerts,
}) {
  const assignedDoctor = patient?.assignedDoctorId
    ? getDoctorById?.(patient.assignedDoctorId)
    : null;
  const assignedNurse = patient?.assignedNurseId
    ? staff.find((s) => s.id === patient.assignedNurseId)
    : null;
  const primaryDept = patientMeta?.department || patient?.assignedDepartment || 'General Medicine';

  return (
    <AdminDrawer
      isOpen={isOpen && Boolean(patient)}
      onClose={onClose}
      title={patient?.fullName || 'Patient Dossier'}
      subtitle={
        patient
          ? `${patient.id} · ${calculateAge(patient.dob)} yrs · ${patient.gender} · Blood Group ${patient.bloodGroup}`
          : ''
      }
      badge={
        patient ? (
          <div className="flex items-center gap-1.5">
            <Badge status={patient.status} />
            {patient.carePriority && patient.carePriority !== 'NORMAL' && (
              <Badge status={patient.carePriority} />
            )}
          </div>
        ) : null
      }
      widthClass="max-w-[580px]"
      footer={
        patient ? (
          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                size="xs"
                variant="secondary"
                icon={CalendarPlus}
                onClick={() => onBookVisit(patient.id)}
              >
                Book Visit
              </Button>
              <Button
                size="xs"
                variant="secondary"
                icon={ClipboardList}
                onClick={() => onCreateOP(patient.id)}
              >
                OP Visit
              </Button>
              <Button
                size="xs"
                variant="secondary"
                icon={BedDouble}
                onClick={() => onAdmitIP(patient.id)}
              >
                Admit IP
              </Button>
            </div>
            <Button size="xs" icon={ArrowRight} onClick={() => onOpenFullEHR(patient.id)}>
              Open Full EHR
            </Button>
          </div>
        ) : null
      }
    >
      {patient && (
        <div className="divide-y divide-[#E5EDF1] text-[13px]">
          {/* 1. Clean Patient Identity Summary */}
          <section className="pb-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <Avatar name={patient.fullName} src={patient.photo} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <h4 className="font-display text-[18px] font-semibold text-[#172B3A] truncate">
                    {patient.fullName}
                  </h4>
                  <span className="font-mono text-[12px] font-semibold text-[#147F80]">
                    {patient.id}
                  </span>
                </div>
                <p className="text-[13px] text-[#64748B] mt-0.5">
                  {calculateAge(patient.dob)} Years &middot; {patient.gender} &middot; Blood{' '}
                  <strong className="text-[#172B3A]">{patient.bloodGroup}</strong> &middot; {primaryDept}
                </p>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Registered {formatDate(patient.registrationDate || patient.registeredDate)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 divide-x divide-[#E5EDF1] rounded-lg border border-[#E5EDF1] bg-[#FAFBFC]">
              <div className="px-3 py-2.5">
                <p className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#64748B]">
                  Latest Visit
                </p>
                <p className="text-[13px] font-semibold text-[#172B3A] tabular-nums mt-0.5">
                  {formatDate(patientMeta?.lastVisit)}
                </p>
              </div>
              <div className="px-3 py-2.5">
                <p className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#64748B]">
                  Encounters
                </p>
                <p className="text-[13px] font-semibold text-[#172B3A] tabular-nums mt-0.5">
                  {patientMeta?.visitCount || 0} Total
                </p>
              </div>
              <div className="px-3 py-2.5">
                <p className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#64748B]">
                  Care Setting
                </p>
                <p className="text-[13px] font-semibold text-[#147F80] truncate mt-0.5">
                  {activeAdmission
                    ? `${activeAdmission.ward.replace(' Ward', '')} · ${activeAdmission.bedNumber}`
                    : patient.status}
                </p>
              </div>
            </div>
          </section>

          {/* 2. Active Clinical Alerts */}
          {patientAlerts.length > 0 && (
            <section className="py-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#DC5353] flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Active Clinical Alerts ({patientAlerts.length})
                </p>
                {onOpenClinicalAlerts && (
                  <button
                    type="button"
                    onClick={onOpenClinicalAlerts}
                    className="text-[12px] font-semibold text-[#147F80] hover:underline"
                  >
                    Manage Alerts
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {patientAlerts.map((al) => (
                  <div
                    key={al.id}
                    className="rounded-lg border border-[#FECACA] bg-[#FEF2F2]/60 p-3 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13px] font-semibold text-[#172B3A]">{al.title}</span>
                        <Badge status={al.priority} />
                      </div>
                      <p className="text-[12px] text-[#64748B] mt-0.5">{al.description}</p>
                    </div>
                    <Badge status={al.status} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 3. Personal & Contact Details */}
          <section className="py-5 space-y-3">
            <h5 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B] flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#147F80]" />
              Personal &amp; Contact Details
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <p className="text-[11.5px] text-[#64748B]">Date of Birth</p>
                <p className="font-medium text-[#172B3A] mt-0.5 tabular-nums">
                  {formatDate(patient.dob)} ({calculateAge(patient.dob)} yrs)
                </p>
              </div>
              <div>
                <p className="text-[11.5px] text-[#64748B]">Phone Number</p>
                <p className="font-medium text-[#172B3A] mt-0.5 inline-flex items-center gap-1.5 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-[#64748B]" />
                  {patient.phone}
                </p>
              </div>
              <div>
                <p className="text-[11.5px] text-[#64748B]">Email Address</p>
                <p className="font-medium text-[#172B3A] mt-0.5 inline-flex items-center gap-1.5 truncate">
                  <Mail className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                  <span className="truncate">{patient.email || 'Not recorded'}</span>
                </p>
              </div>
              <div>
                <p className="text-[11.5px] text-[#64748B]">Emergency Contact</p>
                <p className="font-medium text-[#172B3A] mt-0.5">
                  {patient.emergencyContact || 'Not recorded'}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[11.5px] text-[#64748B] inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#64748B]" />
                  Address
                </p>
                <p className="font-medium text-[#172B3A] mt-0.5">
                  {patient.address ||
                    `${patient.city || ''}${patient.state ? `, ${patient.state}` : ''}` ||
                    'Not recorded'}
                </p>
              </div>
            </div>
          </section>

          {/* 4. Clinical Information & Care Team */}
          <section className="py-5 space-y-3.5">
            <h5 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B] flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5 text-[#147F80]" />
              Clinical Context &amp; Care Team
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <p className="text-[11.5px] text-[#64748B]">Department</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{primaryDept}</p>
              </div>
              <div>
                <p className="text-[11.5px] text-[#64748B]">Assigned Doctor</p>
                <p className="font-semibold text-[#147F80] mt-0.5">
                  {assignedDoctor?.name || 'On-Call Rotation'}
                </p>
              </div>
              <div>
                <p className="text-[11.5px] text-[#64748B]">Ward Coordinator</p>
                <p className="font-medium text-[#172B3A] mt-0.5">
                  {assignedNurse?.name || 'Ward Rotation'}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] flex items-start gap-2 text-[12.5px]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
              <div>
                <span className="font-semibold">Allergies:</span>{' '}
                {patient.allergies || 'No known allergies recorded'}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <p className="text-[12px] font-semibold text-[#172B3A]">Medical History</p>
                <p className="text-[12.5px] text-[#64748B] leading-relaxed mt-0.5">
                  {patient.medicalHistory || 'No chronic conditions documented.'}
                </p>
              </div>
              <div>
                <p className="text-[12px] font-semibold text-[#172B3A]">Current Medications</p>
                <p className="text-[12.5px] text-[#64748B] leading-relaxed mt-0.5">
                  {patient.currentMedications || 'No active baseline medications listed.'}
                </p>
              </div>
            </div>
          </section>

          {/* 5. Admission & Recent Appointments */}
          <section className="py-5 space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h5 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B] flex items-center gap-1.5">
                  <BedDouble className="w-3.5 h-3.5 text-[#147F80]" />
                  Admission History
                </h5>
                {activeAdmission ? (
                  <Badge status={activeAdmission.status} />
                ) : (
                  <span className="text-[12px] text-[#64748B]">
                    {patientAdmissions.length} past stay{patientAdmissions.length === 1 ? '' : 's'}
                  </span>
                )}
              </div>

              {activeAdmission ? (
                <div className="p-3 rounded-lg bg-[#FFFBEB]/60 border border-[#FDE68A] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#172B3A]">
                      {activeAdmission.ward} &middot; Bed {activeAdmission.bedNumber}
                    </span>
                    <span className="font-mono text-[11.5px] font-semibold text-[#B45309]">
                      {activeAdmission.id}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#64748B]">
                    <strong className="text-[#172B3A]">Diagnosis:</strong> {activeAdmission.diagnosis}
                  </p>
                  <p className="text-[12px] text-[#64748B]">
                    Admitted {formatDate(activeAdmission.admissionDate)} &middot; Est. Discharge{' '}
                    {formatDate(activeAdmission.expectedDischargeDate)}
                  </p>
                </div>
              ) : patientAdmissions[0] ? (
                <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-[#172B3A]">
                      {patientAdmissions[0].ward} &middot; {patientAdmissions[0].diagnosis}
                    </p>
                    <p className="text-[12px] text-[#64748B]">
                      {formatDate(patientAdmissions[0].admissionDate)} &ndash;{' '}
                      {formatDate(
                        patientAdmissions[0].actualDischargeDate ||
                          patientAdmissions[0].expectedDischargeDate
                      )}
                    </p>
                  </div>
                  <Badge status={patientAdmissions[0].status} />
                </div>
              ) : (
                <p className="text-[12.5px] text-[#64748B]">No inpatient admissions recorded.</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B] flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5 text-[#147F80]" />
                  Recent Appointments ({patientAppointments.length})
                </h5>
                <button
                  type="button"
                  onClick={() => onBookVisit(patient.id)}
                  className="text-[12px] font-semibold text-[#147F80] hover:underline"
                >
                  + Schedule
                </button>
              </div>

              {patientAppointments.length === 0 ? (
                <p className="text-[12.5px] text-[#64748B]">No scheduled or completed appointments.</p>
              ) : (
                <div className="divide-y divide-[#F1F5F7] rounded-lg border border-[#E5EDF1] bg-[#FAFBFC]">
                  {patientAppointments.slice(0, 3).map((apt) => (
                    <div
                      key={apt.id}
                      className="px-3 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-semibold text-[#172B3A] truncate">
                          {getDoctorById?.(apt.doctorId)?.name || apt.doctorId} &middot; {apt.department}
                        </p>
                        <p className="text-[12px] text-[#64748B] truncate">
                          {formatDate(apt.date)} at {apt.timeSlot}
                        </p>
                      </div>
                      <Badge status={apt.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 6. Care Classification & Instructions */}
          <section className="pt-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h5 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                Care Classification
              </h5>
              <Badge status={patient.carePriority || 'NORMAL'} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                  Priority
                </label>
                <select
                  value={priorityDraft.carePriority}
                  onChange={(e) =>
                    setPriorityDraft((d) => ({ ...d, carePriority: e.target.value }))
                  }
                  className="w-full h-9 px-2.5 text-[12.5px] bg-white border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
                >
                  {CARE_PRIORITIES.map((cp) => (
                    <option key={cp} value={cp}>
                      {cp}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                  Doctor
                </label>
                <select
                  value={priorityDraft.assignedDoctorId}
                  onChange={(e) =>
                    setPriorityDraft((d) => ({ ...d, assignedDoctorId: e.target.value }))
                  }
                  className="w-full h-9 px-2.5 text-[12.5px] bg-white border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
                >
                  <option value="">Unassigned</option>
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                  Coordinator
                </label>
                <select
                  value={priorityDraft.assignedNurseId}
                  onChange={(e) =>
                    setPriorityDraft((d) => ({ ...d, assignedNurseId: e.target.value }))
                  }
                  className="w-full h-9 px-2.5 text-[12.5px] bg-white border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
                >
                  <option value="">Unassigned</option>
                  {staff.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                Clinical / Special Care Instructions
              </label>
              <textarea
                rows={2}
                value={priorityDraft.careInstructions}
                onChange={(e) =>
                  setPriorityDraft((d) => ({ ...d, careInstructions: e.target.value }))
                }
                placeholder="e.g., Post-op mobilization, vitals q4h, allergy precautions..."
                className="w-full px-3 py-2 text-[12.5px] bg-white border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>

            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() =>
                  onSavePriority(patient.id, {
                    ...priorityDraft,
                    recordedBy: currentUser?.name || 'Dr. S. Venkatesh',
                    recordedRole: currentUser?.label || 'Hospital Administrator',
                  })
                }
              >
                Save Care Classification
              </Button>
            </div>
          </section>
        </div>
      )}
    </AdminDrawer>
  );
}
