import React, { useState } from 'react';
import { ClipboardList, Building2, Printer } from 'lucide-react';
import Badge from '../../../../components/common/Badge';
import Modal from '../../../../components/common/Modal';
import { formatDate } from '../../../../utils/formatters';
import { EmptyMessage, PRIMARY_BUTTON } from '../../patientUi';

export function ProceduresTab({ procedures = [], getDoctorById }) {
  const [selectedProc, setSelectedProc] = useState(null);

  return (
    <>
      <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between text-xs">
          <span className="font-semibold text-[#172B3A]">
            Procedures &amp; Clinical Treatments
          </span>
          <span className="text-[#64748B] tabular-nums">
            {procedures.length} procedure{procedures.length === 1 ? '' : 's'}
          </span>
        </div>

        {procedures.length === 0 ? (
          <EmptyMessage
            icon={ClipboardList}
            title="No clinical procedures recorded"
            description="Diagnostic or therapeutic procedures performed at MedNexus appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Date &amp; ID</th>
                  <th className="px-4 py-3">Procedure Name</th>
                  <th className="px-4 py-3">Performing Physician</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Outcome</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F6F9]">
                {procedures.map((proc) => {
                  const doc = getDoctorById(proc.doctorId);
                  return (
                    <tr
                      key={proc.id}
                      onClick={() => setSelectedProc(proc)}
                      className="hover:bg-[#FAFBFC] cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-semibold text-[#172B3A] tabular-nums">
                          {formatDate(proc.date)}
                        </p>
                        <p className="font-mono text-[11px] text-[#147F80] mt-0.5">{proc.id}</p>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#172B3A]">
                        {proc.procedureName}
                      </td>
                      <td className="px-4 py-3.5 text-[#172B3A] whitespace-nowrap">
                        {doc?.name || proc.doctorId}
                      </td>
                      <td className="px-4 py-3.5 text-[#64748B] whitespace-nowrap">
                        {proc.department}
                      </td>
                      <td className="px-4 py-3.5 text-[#172B3A] max-w-[240px]">
                        {proc.outcome || 'Documented'}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <span className="text-xs font-semibold text-[#147F80] hover:underline">
                          View Note →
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

      <Modal
        isOpen={Boolean(selectedProc)}
        onClose={() => setSelectedProc(null)}
        title={`Procedure Note · ${selectedProc?.id || ''}`}
        subtitle={
          selectedProc
            ? `${selectedProc.department} · ${formatDate(selectedProc.date)}`
            : ''
        }
        size="md"
        footer={
          <button type="button" onClick={() => window.print()} className={PRIMARY_BUTTON}>
            <Printer className="w-3.5 h-3.5" />
            Print Summary
          </button>
        }
      >
        {selectedProc && (
          <div className="space-y-4 text-xs text-[#172B3A]">
            <div>
              <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">Procedure</p>
              <p className="text-sm font-semibold mt-0.5">{selectedProc.procedureName}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">
                  Performing Physician
                </p>
                <p className="font-medium mt-0.5">
                  {getDoctorById(selectedProc.doctorId)?.name || selectedProc.doctorId}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">Department</p>
                <p className="font-medium mt-0.5">{selectedProc.department}</p>
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
              <p className="text-[10.5px] uppercase tracking-wider text-[#64748B] font-medium">
                Clinical Procedure Notes
              </p>
              <p className="mt-1 leading-relaxed">{selectedProc.notes}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
              <p className="text-[10.5px] uppercase tracking-wider text-[#64748B] font-medium">
                Outcome &amp; Supporting Document
              </p>
              <p className="mt-1 font-medium">{selectedProc.outcome || '—'}</p>
              <p className="text-[#64748B] mt-0.5">
                {selectedProc.supportingDocument || 'Clinical Chart Entry'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

export function HospitalizationsTab({ admissions = [], getDoctorById, hospitalName }) {
  const [selectedAdm, setSelectedAdm] = useState(null);

  return (
    <>
      <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between text-xs">
          <span className="font-semibold text-[#172B3A]">
            Inpatient Admissions &amp; Discharge History
          </span>
          <span className="text-[#64748B] tabular-nums">
            {admissions.length} episode{admissions.length === 1 ? '' : 's'}
          </span>
        </div>

        {admissions.length === 0 ? (
          <EmptyMessage
            icon={Building2}
            title="No inpatient hospitalizations recorded"
            description="Inpatient admissions, ward stays, and discharge summaries appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Admission No</th>
                  <th className="px-4 py-3">Admission / Discharge</th>
                  <th className="px-4 py-3">Ward &amp; Department</th>
                  <th className="px-4 py-3">Attending Physician</th>
                  <th className="px-4 py-3">Admission / Discharge Diagnosis</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F6F9]">
                {admissions.map((adm) => {
                  const doc = getDoctorById(adm.doctorId);
                  return (
                    <tr
                      key={adm.id}
                      onClick={() => setSelectedAdm(adm)}
                      className="hover:bg-[#FAFBFC] cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#147F80] whitespace-nowrap">
                        {adm.id}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap tabular-nums">
                        <p className="font-medium text-[#172B3A]">
                          In: {formatDate(adm.admissionDate)}
                        </p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">
                          {adm.actualDischargeDate
                            ? `Out: ${formatDate(adm.actualDischargeDate)}`
                            : adm.expectedDischargeDate
                              ? `Est: ${formatDate(adm.expectedDischargeDate)}`
                              : 'Active stay'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-medium text-[#172B3A]">{adm.department}</p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">
                          {adm.ward} · Bed {adm.bedNumber}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#172B3A]">
                        {doc?.name || adm.doctorId}
                      </td>
                      <td className="px-4 py-3.5 max-w-[240px]">
                        <p className="font-medium text-[#172B3A] truncate">{adm.diagnosis}</p>
                        <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {adm.dischargeDiagnosis || adm.admissionReason}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <Badge status={adm.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <span className="text-xs font-semibold text-[#147F80] hover:underline">
                          View Summary →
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

      <Modal
        isOpen={Boolean(selectedAdm)}
        onClose={() => setSelectedAdm(null)}
        title={`Inpatient Record · ${selectedAdm?.id || ''}`}
        subtitle={
          selectedAdm
            ? `${hospitalName} · ${selectedAdm.ward} (Bed ${selectedAdm.bedNumber})`
            : ''
        }
        size="md"
        footer={
          <button type="button" onClick={() => window.print()} className={PRIMARY_BUTTON}>
            <Printer className="w-3.5 h-3.5" />
            Print Admission Summary
          </button>
        }
      >
        {selectedAdm && (
          <div className="space-y-4 text-xs text-[#172B3A]">
            <div className="grid grid-cols-2 gap-4 pb-3 border-b border-[#E5EDF1]">
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">
                  Admission Date
                </p>
                <p className="font-semibold mt-0.5">{formatDate(selectedAdm.admissionDate)}</p>
              </div>
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">
                  Discharge Status / Date
                </p>
                <p className="font-semibold mt-0.5">
                  {selectedAdm.actualDischargeDate
                    ? formatDate(selectedAdm.actualDischargeDate)
                    : `${selectedAdm.status} (Est. ${formatDate(selectedAdm.expectedDischargeDate)})`}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">
                  Attending Physician
                </p>
                <p className="font-medium mt-0.5">
                  {getDoctorById(selectedAdm.doctorId)?.name || selectedAdm.doctorId}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">
                  Ward &amp; Bed
                </p>
                <p className="font-medium mt-0.5">
                  {selectedAdm.ward} · Bed {selectedAdm.bedNumber}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">
                  Admission Diagnosis
                </p>
                <p className="font-semibold mt-0.5">{selectedAdm.diagnosis}</p>
              </div>
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">
                  Discharge Diagnosis
                </p>
                <p className="font-medium mt-0.5">
                  {selectedAdm.dischargeDiagnosis || 'Pending discharge completion'}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B] font-medium">
                  Clinical Ward Summary
                </p>
                <p className="mt-1 leading-relaxed">
                  {selectedAdm.dischargeSummary || selectedAdm.notes || '—'}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
