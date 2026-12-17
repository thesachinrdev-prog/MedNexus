import React, { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Pill, Download, Printer } from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';
import MedicineThumb from '../../../../components/common/MedicineThumb';
import Modal from '../../../../components/common/Modal';
import { formatDate } from '../../../../utils/formatters';
import { EmptyMessage, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../patientUi';

export default function PrescriptionsTab({
  patient,
  prescriptions = [],
  hospitalName,
  getDoctorById,
}) {
  const [selectedRx, setSelectedRx] = useState(null);
  const selectedDoc = selectedRx ? getDoctorById(selectedRx.doctorId) : null;

  const downloadRxPdf = (rx) => {
    const doc = new jsPDF();
    const physician = getDoctorById(rx.doctorId);

    doc.setFontSize(15);
    doc.setTextColor(23, 43, 58);
    doc.text(`${hospitalName} — Prescription Record`, 14, 18);

    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Prescription No: ${rx.id}   |   Date: ${formatDate(rx.prescribedDate)}`, 14, 25);
    doc.text(`Patient: ${patient.fullName} (${patient.id})   |   Status: ${rx.status}`, 14, 31);
    doc.text(
      `Prescribing Physician: ${physician?.name || rx.doctorId} (${rx.department || physician?.department || 'Outpatient'})`,
      14,
      37
    );

    autoTable(doc, {
      startY: 44,
      head: [['Medicine', 'Strength', 'Dosage', 'Route', 'Frequency', 'Duration', 'Qty']],
      body: [
        [
          rx.medication,
          rx.strength || '—',
          rx.dosage || '—',
          rx.route || 'Oral',
          rx.frequency || '—',
          rx.duration || '—',
          rx.quantity || '—',
        ],
      ],
      styles: { fontSize: 8.5 },
      headStyles: { fillColor: [20, 127, 128] },
    });

    const y = (doc.lastAutoTable?.finalY || 72) + 10;
    doc.setFontSize(9.5);
    doc.setTextColor(23, 43, 58);
    doc.text(`Instructions: ${rx.instructions || 'None supplied.'}`, 14, y);
    doc.save(`MedNexus-${rx.id}.pdf`);
  };

  return (
    <>
      <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between text-xs">
          <span className="font-semibold text-[#172B3A]">
            Hospital Prescription Ledger
          </span>
          <span className="text-[#64748B] tabular-nums">
            {prescriptions.length} prescription{prescriptions.length === 1 ? '' : 's'}
          </span>
        </div>

        {prescriptions.length === 0 ? (
          <EmptyMessage
            icon={Pill}
            title="No prescriptions on record"
            description="Medications prescribed during consultations or admissions appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Rx No &amp; Date</th>
                  <th className="px-4 py-3">Medication &amp; Strength</th>
                  <th className="px-4 py-3">Dosage / Route / Freq</th>
                  <th className="px-4 py-3">Duration / Qty</th>
                  <th className="px-4 py-3">Physician</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Document</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F6F9]">
                {prescriptions.map((rx) => {
                  const doc = getDoctorById(rx.doctorId);
                  return (
                    <tr
                      key={rx.id}
                      onClick={() => setSelectedRx(rx)}
                      className="hover:bg-[#FAFBFC] cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-mono font-semibold text-[#147F80]">{rx.id}</p>
                        <p className="text-[11px] text-[#64748B] tabular-nums mt-0.5">
                          {formatDate(rx.prescribedDate)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#172B3A]">{rx.medication}</p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">
                          Strength: {rx.strength || rx.dosage || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-[#172B3A]">
                        <p>
                          {rx.dosage} · {rx.route || 'Oral'}
                        </p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">{rx.frequency}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#64748B]">
                        <p className="text-[#172B3A] font-medium">{rx.duration}</p>
                        <p className="text-[11px] mt-0.5">{rx.quantity || 'As prescribed'}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-medium text-[#172B3A]">{doc?.name || rx.doctorId}</p>
                        <p className="text-[11px] text-[#64748B]">
                          {rx.department || doc?.department || 'Outpatient'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <Badge status={rx.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <span className="text-xs font-semibold text-[#147F80] hover:underline">
                          View Rx →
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
        isOpen={Boolean(selectedRx)}
        onClose={() => setSelectedRx(null)}
        title={`Prescription Document · ${selectedRx?.id || ''}`}
        subtitle={
          selectedRx
            ? `${hospitalName} · Issued ${formatDate(selectedRx.prescribedDate)}`
            : ''
        }
        size="md"
        footer={
          selectedRx && (
            <>
              <button
                type="button"
                onClick={() => downloadRxPdf(selectedRx)}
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
                Print Rx
              </button>
            </>
          )
        }
      >
        {selectedRx && (
          <div className="space-y-4 text-xs text-[#172B3A]">
            <div className="border-b border-[#E5EDF1] pb-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-sm">{hospitalName}</p>
                <p className="text-[#64748B] mt-0.5">
                  Patient: <strong className="text-[#172B3A]">{patient.fullName}</strong> ({patient.id})
                </p>
              </div>
              <Badge status={selectedRx.status} />
            </div>

            <div className="flex items-center gap-4 p-3.5 bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg">
              <MedicineThumb
                src={selectedRx.image}
                name={selectedRx.medication}
                className="w-20 h-16 rounded-lg"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#172B3A]">{selectedRx.medication}</p>
                <p className="text-[#64748B] mt-0.5">
                  Strength: {selectedRx.strength || selectedRx.dosage} · Route: {selectedRx.route || 'Oral'}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 border border-[#E5EDF1] rounded-lg p-3.5">
              <div>
                <dt className="text-[10.5px] uppercase tracking-wider text-[#64748B]">Dosage</dt>
                <dd className="font-semibold mt-0.5">{selectedRx.dosage}</dd>
              </div>
              <div>
                <dt className="text-[10.5px] uppercase tracking-wider text-[#64748B]">Frequency</dt>
                <dd className="font-semibold mt-0.5">{selectedRx.frequency}</dd>
              </div>
              <div>
                <dt className="text-[10.5px] uppercase tracking-wider text-[#64748B]">Duration</dt>
                <dd className="font-semibold mt-0.5">{selectedRx.duration}</dd>
              </div>
              <div>
                <dt className="text-[10.5px] uppercase tracking-wider text-[#64748B]">Quantity</dt>
                <dd className="font-semibold mt-0.5">{selectedRx.quantity || '—'}</dd>
              </div>
            </dl>

            <div className="p-3.5 bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg">
              <p className="text-[10.5px] uppercase tracking-wider text-[#64748B] font-medium">
                Physician Instructions
              </p>
              <p className="mt-1 leading-relaxed">{selectedRx.instructions || '—'}</p>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <Avatar name={selectedDoc?.name || selectedRx.doctorId} src={selectedDoc?.photo} size="sm" />
              <div>
                <p className="font-semibold">{selectedDoc?.name || selectedRx.doctorId}</p>
                <p className="text-[11px] text-[#64748B]">
                  {selectedRx.department || selectedDoc?.department || 'Outpatient Department'}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
