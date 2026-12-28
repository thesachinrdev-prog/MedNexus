import React from 'react';
import {
  FileSpreadsheet,
  Play,
  Printer,
  ReceiptIndianRupee,
  TestTube2,
} from 'lucide-react';
import Button from '../../../components/common/Button';
import { AdminDrawer } from '../../admin/components/AdminUI';
import { formatDate, formatINR } from '../../../utils/formatters';

/**
 * Clean Editorial Diagnostic Details Drawer (Section 14: DiagnosticDetailsDrawer).
 */
export default function DiagnosticDetailsDrawer({
  lab,
  onClose,
  onUpdateLab,
  onOpenResultsModal,
  onOpenReportModal,
  onBillLab,
  onOpenCollectionConfirm,
}) {
  return (
    <AdminDrawer
      isOpen={Boolean(lab)}
      onClose={onClose}
      title={lab ? `Diagnostic Order · ${lab.id}` : 'Diagnostic Order'}
      subtitle={lab ? `${lab.testName} (${lab.testCode}) · ${lab.department}` : ''}
      widthClass="max-w-[520px]"
      footer={
        lab && (
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <div>
              {!lab.billedInvoiceId && (
                <Button
                  size="sm"
                  variant="secondary"
                  icon={ReceiptIndianRupee}
                  onClick={() => onBillLab(lab)}
                >
                  Generate Bill ({formatINR(lab.catalog?.fee || 650)})
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">
              {lab.sampleStatusDisplay !== 'Collected' ? (
                <Button
                  size="sm"
                  variant="primary"
                  icon={TestTube2}
                  onClick={() => {
                    onClose();
                    onOpenCollectionConfirm?.(lab);
                  }}
                >
                  Confirm Collection
                </Button>
              ) : lab.workflowStatus === 'Collected' ? (
                <Button
                  size="sm"
                  variant="primary"
                  icon={Play}
                  onClick={() => {
                    onUpdateLab(lab.id, {
                      testStatus: 'Processing',
                      processingStage: 'Analyzer Run',
                      analyzerStatus: 'Running',
                      qcStatus: 'QC Passed',
                    });
                    onClose();
                  }}
                >
                  Start Processing
                </Button>
              ) : lab.verificationStatus !== 'Verified' ? (
                <Button
                  size="sm"
                  variant="primary"
                  icon={FileSpreadsheet}
                  onClick={() => {
                    onClose();
                    onOpenResultsModal(lab);
                  }}
                >
                  Enter / Verify Results
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="primary"
                  icon={Printer}
                  onClick={() => {
                    onClose();
                    onOpenReportModal(lab);
                  }}
                >
                  Preview Official Report
                </Button>
              )}
            </div>
          </div>
        )
      }
    >
      {lab && (
        <div className="space-y-5 text-[13px]">
          <section className="grid grid-cols-2 gap-3 pb-4 border-b border-[#E5EDF1]">
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Patient</p>
              <p className="font-semibold text-[#172B3A] mt-0.5">
                {lab.patientName}{' '}
                <span className="font-mono text-[#147F80]">({lab.patientId})</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Demographics / Blood</p>
              <p className="font-medium text-[#172B3A] mt-0.5">
                {lab.patientAge ?? '--'} yrs / {lab.patientGender || '--'} &middot;{' '}
                {lab.patientBloodGroup || '--'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Referring Physician</p>
              <p className="font-medium text-[#172B3A] mt-0.5">{lab.doctorName}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Requested Date &amp; Priority</p>
              <p className="font-medium text-[#172B3A] mt-0.5 tabular-nums">
                {formatDate(lab.requestDate)} &middot; {lab.priority}
              </p>
            </div>
          </section>

          <section className="grid grid-cols-2 gap-3 pb-4 border-b border-[#E5EDF1]">
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Sample ID</p>
              <p className="font-mono font-semibold text-[#147F80] mt-0.5">{lab.sampleId}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Sample Type</p>
              <p className="font-medium text-[#172B3A] mt-0.5">{lab.sampleType}</p>
            </div>
            <div className="col-span-2">
              <p className="text-[11px] font-medium text-[#64748B]">Collection Instructions</p>
              <p className="text-[#64748B] mt-0.5">{lab.collectionInstructions}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Assigned Technician</p>
              <p className="font-medium text-[#172B3A] mt-0.5">{lab.assignedTechnician}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Analyzer &amp; QC</p>
              <p className="font-medium text-[#172B3A] mt-0.5">
                {lab.analyzerName} &middot; {lab.qcStatus}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Collection Time</p>
              <p className="text-[#172B3A] mt-0.5 tabular-nums">
                {lab.collectionTime || 'Awaiting draw'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Duration / TAT</p>
              <p className="text-[#172B3A] mt-0.5">{lab.processingDuration}</p>
            </div>
          </section>

          {lab.recollectionNote && (
            <p className="text-[12px] text-[#DC2626] pb-3 border-b border-[#E5EDF1]">
              <strong>Recollection Note:</strong> {lab.recollectionNote}
            </p>
          )}

          {lab.retestReason && (
            <p className="text-[12px] text-[#B45309] pb-3 border-b border-[#E5EDF1]">
              <strong>Retest Note:</strong> {lab.retestReason}
            </p>
          )}

          {Array.isArray(lab.results) && lab.results.length > 0 && (
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[11.5px] font-semibold text-[#172B3A]">
                  Recorded Parameters ({lab.resultStatus})
                </p>
                {lab.verifiedBy && (
                  <span className="text-[11.5px] text-[#16A37A] font-medium">
                    Verified by {lab.verifiedBy}
                  </span>
                )}
              </div>
              <table className="w-full text-left text-[12px] border border-[#E5EDF1] rounded-lg overflow-hidden">
                <tbody className="divide-y divide-[#EEF2F5]">
                  {lab.results.map((r, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2 font-medium text-[#172B3A]">{r.parameter}</td>
                      <td className="px-3 py-2 font-semibold text-[#172B3A] tabular-nums">
                        {r.value} {r.unit !== '—' ? r.unit : ''}
                      </td>
                      <td className="px-3 py-2 text-right text-[#64748B] tabular-nums">
                        {r.referenceRange}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>
      )}
    </AdminDrawer>
  );
}
