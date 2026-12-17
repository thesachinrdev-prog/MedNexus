import React, { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FlaskConical, Download, Printer } from 'lucide-react';
import Badge from '../../../../components/common/Badge';
import Modal from '../../../../components/common/Modal';
import { formatDate } from '../../../../utils/formatters';
import { evaluateLabFlag } from './EhrHelpers';
import { EmptyMessage, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../patientUi';

function flagClass(flag) {
  if (flag === 'Above Reference' || flag === 'Below Reference' || flag === 'Flagged') {
    return 'text-[#B45309] bg-[#FEF3C7] border-[#FDE68A]';
  }
  if (flag === 'Pending') {
    return 'text-[#64748B] bg-[#F1F6F9] border-[#E5EDF1]';
  }
  return 'text-[#159B70] bg-[#ECFDF5] border-[#A7F3D0]';
}

export default function LabReportsTab({
  patient,
  labRequests = [],
  hospitalName,
  getDoctorById,
}) {
  const [selectedLab, setSelectedLab] = useState(null);

  const downloadLabPdf = (lab) => {
    const doc = new jsPDF();
    const orderingDoc = getDoctorById(lab.doctorId);

    doc.setFontSize(15);
    doc.setTextColor(23, 43, 58);
    doc.text(`${hospitalName} — Clinical Laboratory Report`, 14, 18);

    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Lab Report ID: ${lab.id}   |   Investigation: ${lab.testName}`, 14, 25);
    doc.text(`Patient: ${patient.fullName} (UHID: ${patient.id})   |   Status: ${lab.testStatus}`, 14, 31);
    doc.text(
      `Collection Date: ${formatDate(lab.requestDate)}   |   Ordered By: ${orderingDoc?.name || lab.doctorId}`,
      14,
      37
    );
    doc.text('Laboratory: MedNexus NABL Clinical Diagnostics Centre, Madurai', 14, 43);

    if ((lab.results || []).length > 0) {
      autoTable(doc, {
        startY: 50,
        head: [['Test Name', 'Result', 'Unit', 'Reference Range', 'Status']],
        body: lab.results.map((r) => [
          r.parameter,
          r.value,
          r.unit,
          r.referenceRange,
          evaluateLabFlag(r.value, r.referenceRange, lab.resultStatus),
        ]),
        styles: { fontSize: 8.5 },
        headStyles: { fillColor: [20, 127, 128] },
      });
    }

    const y = (doc.lastAutoTable?.finalY || 72) + 10;
    if (lab.remarks) {
      doc.setFontSize(9.5);
      doc.setTextColor(23, 43, 58);
      doc.text(`Laboratory Remarks: ${lab.remarks}`, 14, y);
    }

    doc.save(`MedNexus-${lab.id}.pdf`);
  };

  return (
    <>
      <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between text-xs">
          <span className="font-semibold text-[#172B3A]">
            Laboratory Investigations &amp; Diagnostic Reports
          </span>
          <span className="text-[#64748B] tabular-nums">
            {labRequests.length} report{labRequests.length === 1 ? '' : 's'}
          </span>
        </div>

        {labRequests.length === 0 ? (
          <EmptyMessage
            icon={FlaskConical}
            title="No laboratory investigations"
            description="Completed and pending diagnostic laboratory investigations will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Report ID &amp; Date</th>
                  <th className="px-4 py-3">Investigation</th>
                  <th className="px-4 py-3">Ordering Physician</th>
                  <th className="px-4 py-3">Sample / Test</th>
                  <th className="px-4 py-3">Summary Status</th>
                  <th className="px-4 py-3 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F6F9]">
                {labRequests.map((lab) => {
                  const doc = getDoctorById(lab.doctorId);
                  return (
                    <tr
                      key={lab.id}
                      onClick={() => setSelectedLab(lab)}
                      className="hover:bg-[#FAFBFC] cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-mono font-semibold text-[#147F80]">{lab.id}</p>
                        <p className="text-[11px] text-[#64748B] tabular-nums mt-0.5">
                          {formatDate(lab.requestDate)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#172B3A]">{lab.testName}</p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">
                          {(lab.results || []).length > 0
                            ? `${lab.results.length} parameter${lab.results.length === 1 ? '' : 's'} reported`
                            : 'Awaiting analytical output'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#172B3A]">
                        {doc?.name || lab.doctorId}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#64748B]">
                        {lab.sampleStatus} · {lab.testStatus}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <Badge status={lab.resultStatus} />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <span className="text-xs font-semibold text-[#147F80] hover:underline">
                          View Report →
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

      {/* Detailed Hospital Laboratory Report Modal */}
      <Modal
        isOpen={Boolean(selectedLab)}
        onClose={() => setSelectedLab(null)}
        title={`Laboratory Investigation · ${selectedLab?.testName || ''}`}
        subtitle={
          selectedLab
            ? `Report ID: ${selectedLab.id} · Collected ${formatDate(selectedLab.requestDate)}`
            : ''
        }
        size="lg"
        footer={
          selectedLab && (
            <>
              <button
                type="button"
                onClick={() => downloadLabPdf(selectedLab)}
                className={SECONDARY_BUTTON}
              >
                <Download className="w-3.5 h-3.5 text-[#147F80]" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className={PRIMARY_BUTTON}
              >
                <Printer className="w-3.5 h-3.5" />
                Print Report
              </button>
            </>
          )
        }
      >
        {selectedLab && (
          <div className="space-y-4 text-xs text-[#172B3A]">
            <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">
                  Patient &amp; UHID
                </p>
                <p className="font-semibold mt-0.5">
                  {patient.fullName} ({patient.id})
                </p>
              </div>
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">
                  Diagnostic Laboratory
                </p>
                <p className="font-semibold mt-0.5">
                  MedNexus Clinical Diagnostics Centre
                </p>
              </div>
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">
                  Ordering Physician
                </p>
                <p className="font-medium mt-0.5">
                  {getDoctorById(selectedLab.doctorId)?.name || selectedLab.doctorId}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">
                  Sample &amp; Reporting Status
                </p>
                <p className="font-medium mt-0.5">
                  {selectedLab.sampleStatus} · {selectedLab.testStatus} ({selectedLab.resultStatus})
                </p>
              </div>
            </div>

            <div className="border border-[#E5EDF1] rounded-lg overflow-hidden">
              {(selectedLab.results || []).length === 0 ? (
                <p className="p-6 text-center text-[#64748B]">
                  Diagnostic values are pending laboratory verification.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                      <tr>
                        <th className="px-4 py-2.5">Test Name</th>
                        <th className="px-4 py-2.5 text-right">Result</th>
                        <th className="px-4 py-2.5">Unit</th>
                        <th className="px-4 py-2.5">Reference Range</th>
                        <th className="px-4 py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F6F9]">
                      {selectedLab.results.map((r, idx) => {
                        const flag = evaluateLabFlag(
                          r.value,
                          r.referenceRange,
                          selectedLab.resultStatus
                        );
                        return (
                          <tr key={`${r.parameter}-${idx}`}>
                            <td className="px-4 py-2.5 font-medium text-[#172B3A]">
                              {r.parameter}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                              {r.value}
                            </td>
                            <td className="px-4 py-2.5 text-[#64748B]">{r.unit}</td>
                            <td className="px-4 py-2.5 text-[#64748B] tabular-nums">
                              {r.referenceRange}
                            </td>
                            <td className="px-4 py-2.5">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded border text-[10.5px] font-medium ${flagClass(
                                  flag
                                )}`}
                              >
                                {flag}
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

            {selectedLab.remarks && (
              <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B] font-medium">
                  Laboratory Remarks (Demonstration Data)
                </p>
                <p className="mt-1 leading-relaxed">{selectedLab.remarks}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
