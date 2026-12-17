import React from 'react';
import { Printer, FileText } from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';
import Modal from '../../../../components/common/Modal';
import { formatDate } from '../../../../utils/formatters';
import { EmptyMessage } from '../../patientUi';

export default function ConsultationsTab({
  patient,
  consultations = [],
  appointments = [],
  prescriptions = [],
  latestVital,
  hospitalName,
  getDoctorById,
  selectedEncounter,
  onSelectEncounter,
}) {
  // Combine structured OP encounters with completed appointments without duplicate opVisits
  const encounterRows = [
    ...consultations.map((op) => ({
      ...op,
      kind: 'Outpatient Encounter',
      displayId: op.opNumber || op.id,
      date: op.visitDate,
    })),
    ...appointments
      .filter((a) => a.status === 'Completed')
      .map((a) => ({
        id: `apt-${a.id}`,
        displayId: a.id,
        date: a.date,
        doctorId: a.doctorId,
        department: a.department,
        symptoms: a.reason,
        diagnosis: a.notes || `${a.type || 'Consultation'} Completed`,
        treatmentPlan: a.notes || 'Reviewed during outpatient visit.',
        followUpDate: '',
        status: a.status,
        kind: a.type || 'Consultation',
        isAppointmentDerived: true,
        consultationNotes: a.notes,
      })),
  ].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const encDoc = selectedEncounter ? getDoctorById(selectedEncounter.doctorId) : null;
  const linkedRx = selectedEncounter
    ? prescriptions.filter(
        (rx) =>
          rx.appointmentId === selectedEncounter.id ||
          rx.appointmentId === selectedEncounter.displayId ||
          rx.doctorId === selectedEncounter.doctorId
      )
    : [];

  return (
    <>
      <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between text-xs">
          <span className="font-semibold text-[#172B3A]">
            Chronological Consultation Records
          </span>
          <span className="text-[#64748B] tabular-nums">
            {encounterRows.length} encounter{encounterRows.length === 1 ? '' : 's'}
          </span>
        </div>

        {encounterRows.length === 0 ? (
          <EmptyMessage
            icon={FileText}
            title="No consultation records found"
            description="Completed clinical consultations and OP summaries will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Visit ID / Date</th>
                  <th className="px-4 py-3">Consulting Physician</th>
                  <th className="px-4 py-3">Complaints &amp; Diagnosis</th>
                  <th className="px-4 py-3">Treatment Plan</th>
                  <th className="px-4 py-3">Follow-up</th>
                  <th className="px-4 py-3 text-right">Document</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F6F9]">
                {encounterRows.map((enc) => {
                  const doc = getDoctorById(enc.doctorId);
                  return (
                    <tr
                      key={enc.id}
                      onClick={() => onSelectEncounter(enc)}
                      className="hover:bg-[#FAFBFC] cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-mono font-semibold text-[#147F80]">{enc.displayId}</p>
                        <p className="text-[11px] text-[#64748B] tabular-nums mt-0.5">
                          {formatDate(enc.date)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar name={doc?.name || enc.doctorId} src={doc?.photo} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#172B3A] truncate">
                              {doc?.name || enc.doctorId}
                            </p>
                            <p className="text-[11px] text-[#64748B] truncate">
                              {doc?.specialization || enc.department} · {enc.department}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 max-w-[260px]">
                        <p className="font-semibold text-[#172B3A] truncate">{enc.diagnosis}</p>
                        <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {enc.symptoms || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 max-w-[220px] text-[#64748B]">
                        <p className="line-clamp-2">{enc.treatmentPlan || enc.prescription || '—'}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap tabular-nums text-[#64748B]">
                        {enc.followUpDate ? formatDate(enc.followUpDate) : 'As advised'}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <span className="text-xs font-semibold text-[#147F80] hover:underline">
                          View Encounter →
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 12-Section Clinical Consultation Encounter Document */}
      <Modal
        isOpen={Boolean(selectedEncounter)}
        onClose={() => onSelectEncounter(null)}
        title={`Clinical Consultation Note · ${selectedEncounter?.displayId || ''}`}
        subtitle={
          selectedEncounter
            ? `${selectedEncounter.department} · ${formatDate(selectedEncounter.date)}`
            : ''
        }
        size="lg"
        footer={
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Clinical Note
          </button>
        }
      >
        {selectedEncounter && (
          <div className="space-y-5 text-xs text-[#172B3A]">
            {/* 1. Encounter Information & 12. Consulting Physician */}
            <div className="border-b border-[#E5EDF1] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#147F80]">
                  1. Encounter Information
                </p>
                <p className="text-sm font-semibold mt-1">{hospitalName}</p>
                <p className="text-[#64748B] mt-0.5">
                  Patient: <strong className="text-[#172B3A]">{patient.fullName}</strong> ({patient.id}) · Visit{' '}
                  {selectedEncounter.displayId} · {formatDate(selectedEncounter.date)}
                </p>
              </div>
              <Badge status={selectedEncounter.status} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              <div className="border-b border-[#F1F6F9] pb-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  2. Chief Complaints
                </p>
                <p className="mt-1 leading-relaxed">{selectedEncounter.symptoms || 'Not documented'}</p>
              </div>

              <div className="border-b border-[#F1F6F9] pb-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  3. History of Present Illness
                </p>
                <p className="mt-1 leading-relaxed">
                  {selectedEncounter.historyOfPresentIllness ||
                    selectedEncounter.symptoms ||
                    'Recorded during consultation.'}
                </p>
              </div>

              <div className="border-b border-[#F1F6F9] pb-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  4. Relevant Medical History
                </p>
                <p className="mt-1 leading-relaxed">
                  {patient.medicalHistory || 'No chronic conditions'} · Allergies:{' '}
                  {patient.allergies || 'None known'}
                </p>
              </div>

              <div className="border-b border-[#F1F6F9] pb-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  5. Clinical Examination
                </p>
                <p className="mt-1 leading-relaxed">
                  {selectedEncounter.clinicalExamination ||
                    'Systemic examination documented in outpatient clinical chart.'}
                </p>
              </div>

              <div className="border-b border-[#F1F6F9] pb-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  6. Vital Signs
                </p>
                <p className="mt-1 tabular-nums">
                  {selectedEncounter.vitalsSnapshot ||
                    (latestVital
                      ? `BP ${latestVital.systolic}/${latestVital.diastolic} mmHg · HR ${latestVital.heartRate} bpm · Temp ${latestVital.temperatureF} °F`
                      : 'Not recorded at encounter')}
                </p>
              </div>

              <div className="border-b border-[#F1F6F9] pb-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  7. Provisional Assessment
                </p>
                <p className="mt-1 leading-relaxed">
                  {selectedEncounter.provisionalDiagnosis || selectedEncounter.diagnosis || '—'}
                </p>
              </div>

              <div className="border-b border-[#F1F6F9] pb-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  8. Final Diagnosis
                </p>
                <p className="mt-1 font-semibold">
                  {selectedEncounter.diagnosis || '—'}
                  {selectedEncounter.icdCode && (
                    <span className="ml-2 font-mono font-normal text-[#147F80]">
                      (ICD-10: {selectedEncounter.icdCode})
                    </span>
                  )}
                </p>
              </div>

              <div className="border-b border-[#F1F6F9] pb-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  9. Treatment Plan
                </p>
                <p className="mt-1 leading-relaxed">
                  {selectedEncounter.treatmentPlan || selectedEncounter.consultationNotes || '—'}
                </p>
              </div>

              <div className="border-b border-[#F1F6F9] pb-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  10. Prescriptions
                </p>
                <p className="mt-1 leading-relaxed">
                  {selectedEncounter.prescription ||
                    (linkedRx.length > 0
                      ? linkedRx.map((r) => `${r.medication} (${r.frequency})`).join('; ')
                      : 'No prescription issued at this encounter')}
                </p>
              </div>

              <div className="border-b border-[#F1F6F9] pb-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  11. Follow-up Instructions
                </p>
                <p className="mt-1 leading-relaxed">
                  {selectedEncounter.followUpDate
                    ? `Review scheduled on ${formatDate(selectedEncounter.followUpDate)}. `
                    : ''}
                  {selectedEncounter.consultationNotes || 'Follow prescribed regimen and bring prior reports.'}
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <Avatar name={encDoc?.name || selectedEncounter.doctorId} src={encDoc?.photo} size="md" />
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  12. Consulting Physician
                </p>
                <p className="font-semibold text-[#172B3A]">
                  {encDoc?.name || selectedEncounter.doctorId}
                  {encDoc?.qualification ? ` · ${encDoc.qualification}` : ''}
                </p>
                <p className="text-[11px] text-[#64748B]">
                  {encDoc?.specialization || selectedEncounter.department} · {selectedEncounter.department}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
