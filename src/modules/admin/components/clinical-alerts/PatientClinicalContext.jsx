import React from 'react';
import {
  AlertTriangle,
  BedDouble,
  Droplet,
  FlaskConical,
  HeartPulse,
  Phone,
  Pill,
  ShieldAlert,
} from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';
import { formatDate } from '../../../../utils/formatters';

/**
 * Displays clinical context for an alert's patient pulled directly from
 * HospitalContext state (Patients, Admissions, Beds, Lab Requests, Prescriptions).
 */
export default function PatientClinicalContext({
  alert,
  labRequests = [],
  prescriptions = [],
}) {
  if (!alert) return null;
  const patient = alert.patient;
  const patientLabs = labRequests
    .filter((l) => l.patientId === alert.patientId)
    .slice(0, 4);
  const patientRx = prescriptions
    .filter((p) => p.patientId === alert.patientId)
    .slice(0, 3);

  const allergiesText = patient?.allergies || '';
  const hasKnownAllergy =
    allergiesText &&
    !['none', 'none known', 'nil', 'nka', 'nkda'].includes(allergiesText.trim().toLowerCase());

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
          Patient Clinical Context
        </h4>
        {patient?.carePriority && patient.carePriority !== 'NORMAL' && (
          <Badge status={patient.carePriority} />
        )}
      </div>

      <div className="rounded-xl border border-[#E5EDF1] bg-white overflow-hidden">
        {/* Patient Header Strip */}
        <div className="p-3.5 bg-[#F7F9FA] border-b border-[#E5EDF1] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={alert.patientName} src={alert.patientPhoto} size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-[13.5px] font-semibold text-[#172B3A] truncate">
                  {alert.patientName}
                </p>
                <span className="font-mono text-[10.5px] font-semibold text-[#147F80] bg-[#F0FDFA] border border-[#CCFBF1] px-1.5 py-0.2 rounded">
                  {alert.patientId}
                </span>
              </div>
              <p className="text-[11.5px] text-[#64748B] mt-0.5">
                {alert.patientAge ?? '—'} yrs &middot; {alert.patientGender || '—'}
                {patient?.phone ? ` · ${patient.phone}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {patient?.bloodGroup && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-[#E5EDF1] text-[11px] font-semibold text-[#172B3A]">
                <Droplet className="w-3 h-3 text-[#DC5353]" />
                {patient.bloodGroup}
              </span>
            )}
            {patient?.emergencyContact?.phone && (
              <span
                title={`Emergency: ${patient.emergencyContact.name || 'Contact'} (${patient.emergencyContact.phone})`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-[#E5EDF1] text-[11px] text-[#64748B]"
              >
                <Phone className="w-3 h-3 text-[#147F80]" />
                ICE: {patient.emergencyContact.phone}
              </span>
            )}
          </div>
        </div>

        <div className="p-3.5 space-y-3 text-xs">
          {/* Allergies */}
          <div
            className={`rounded-lg px-3 py-2 border flex items-start gap-2 ${
              hasKnownAllergy
                ? 'bg-[#FEF2F2]/70 border-[#FECACA] text-[#991B1B]'
                : 'bg-[#F7F9FA] border-[#E5EDF1] text-[#64748B]'
            }`}
          >
            <ShieldAlert
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                hasKnownAllergy ? 'text-[#DC2626]' : 'text-[#64748B]'
              }`}
            />
            <div>
              <span className="font-semibold text-[11px] uppercase tracking-wider">
                Allergies:{' '}
              </span>
              <span className="font-medium">
                {allergiesText || 'No known drug or food allergies recorded'}
              </span>
            </div>
          </div>

          {/* Conditions & Admission Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-[#E5EDF1] bg-[#FAFCFD] p-2.5">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                <HeartPulse className="w-3.5 h-3.5 text-[#147F80]" />
                Medical History / Conditions
              </div>
              <p className="mt-1 text-xs text-[#172B3A] leading-relaxed">
                {patient?.medicalHistory ||
                  alert.activeAdmission?.diagnosis ||
                  'No chronic condition noted'}
              </p>
            </div>

            <div className="rounded-lg border border-[#E5EDF1] bg-[#FAFCFD] p-2.5">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                <BedDouble className="w-3.5 h-3.5 text-[#147F80]" />
                Admission &amp; Bed Assignment
              </div>
              <p className="mt-1 text-xs font-medium text-[#172B3A]">{alert.wardBed}</p>
              <p className="text-[11px] text-[#64748B] mt-0.5">
                {alert.activeAdmission
                  ? `${alert.activeAdmission.status} · Admitted ${formatDate(alert.activeAdmission.admissionDate)}`
                  : 'Outpatient / Non-admitted status'}
              </p>
            </div>
          </div>

          {/* Current Medications */}
          <div>
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
              <Pill className="w-3.5 h-3.5 text-[#147F80]" />
              Active Medications
            </div>
            {patient?.currentMedications || patientRx.length > 0 ? (
              <div className="rounded-lg border border-[#E5EDF1] bg-white px-3 py-2 text-xs text-[#172B3A] space-y-1">
                {patient?.currentMedications && <p>{patient.currentMedications}</p>}
                {patientRx.map((rx) => (
                  <p key={rx.id} className="text-[11.5px] text-[#475569]">
                    <span className="font-mono text-[#147F80]">{rx.id}</span> ·{' '}
                    {(rx.medicines || []).map((m) => m.name).join(', ') || 'Prescription on file'}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-[11.5px] text-[#94A3B8]">No active medications recorded.</p>
            )}
          </div>

          {/* Recent Lab Reports */}
          <div>
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
              <FlaskConical className="w-3.5 h-3.5 text-[#147F80]" />
              Recent Laboratory Findings ({patientLabs.length})
            </div>
            {patientLabs.length === 0 ? (
              <p className="text-[11.5px] text-[#94A3B8]">No recent laboratory requisitions for this patient.</p>
            ) : (
              <div className="divide-y divide-[#F1F5F7] rounded-lg border border-[#E5EDF1] overflow-hidden">
                {patientLabs.map((lab) => {
                  const isAbnormal = lab.resultStatus === 'Abnormal' || lab.priority === 'STAT';
                  return (
                    <div
                      key={lab.id}
                      className={`px-3 py-2 flex items-center justify-between gap-2 text-[11.5px] ${
                        isAbnormal ? 'bg-[#FFFBEB]/60' : 'bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#172B3A] truncate flex items-center gap-1.5">
                          {isAbnormal && (
                            <AlertTriangle className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                          )}
                          {lab.testName}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {lab.resultSummary || `${lab.category || 'Diagnostic'} · ${lab.status}`}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 border ${
                          lab.resultStatus === 'Abnormal'
                            ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
                            : lab.status === 'Completed'
                            ? 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]'
                            : 'bg-[#F1F5F7] text-[#475569] border-[#E5EDF1]'
                        }`}
                      >
                        {lab.resultStatus === 'Abnormal' ? 'Abnormal' : lab.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
