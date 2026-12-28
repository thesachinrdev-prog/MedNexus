import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  LogOut,
  ReceiptIndianRupee,
} from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import Modal from '../../../components/common/Modal';
import { formatDate, formatINR } from '../../../utils/formatters';
import {
  calculateAdmissionBedCharges,
  computeLengthOfStayDays,
} from '../../../utils/bedManagement';

/**
 * Complete Inpatient Discharge Coordination Workflow:
 * - Allows initiating discharge preparation ('Ready for Discharge') without releasing the bed prematurely.
 * - Requires Discharge Summary, Treatment Summary & Diagnosis review before completing discharge & releasing bed.
 * - Checks live Final Billing status & supports bed-charge sync prior to final sign-off.
 */
export default function IPDischargesTab({
  admissions = [],
  beds = [],
  invoices = [],
  todayStr,
  getPatientById,
  getDoctorById,
  onUpdateAdmission,
  onDischargePatient,
  onSyncBedCharges,
  onInspectStay,
}) {
  const [workflowTarget, setWorkflowTarget] = useState(null);
  const [dischargeDiagnosis, setDischargeDiagnosis] = useState('');
  const [dischargeSummary, setDischargeSummary] = useState('');
  const [treatmentSummary, setTreatmentSummary] = useState('');
  const [medicationInstructions, setMedicationInstructions] = useState('');
  const [followUpRecommendations, setFollowUpRecommendations] = useState('');
  const [dischargeDate, setDischargeDate] = useState(todayStr);
  const [formError, setFormError] = useState('');
  const [confirmFinalize, setConfirmFinalize] = useState(false);

  const readyOrActive = useMemo(
    () =>
      admissions
        .filter((a) => a.status !== 'Discharged')
        .sort((a, b) => {
          const aReady = a.status === 'Ready for Discharge' ? 0 : 1;
          const bReady = b.status === 'Ready for Discharge' ? 0 : 1;
          return aReady - bReady;
        }),
    [admissions]
  );

  const dischargedHistory = useMemo(
    () => admissions.filter((a) => a.status === 'Discharged'),
    [admissions]
  );

  const openDischargeModal = (adm) => {
    setWorkflowTarget(adm);
    setDischargeDiagnosis(adm.dischargeDiagnosis || adm.diagnosis || '');
    setDischargeSummary(
      adm.dischargeSummary ||
        `Completed inpatient management for ${adm.admissionReason || adm.diagnosis}; patient hemodynamically stable.`
    );
    setTreatmentSummary(adm.treatmentSummary || adm.notes || '');
    setMedicationInstructions(
      adm.medicationInstructions || 'Continue prescribed oral discharge medications as charted.'
    );
    setFollowUpRecommendations(
      adm.followUpRecommendations || 'OPD follow-up review in 7 days with repeat labs.'
    );
    setDischargeDate(todayStr);
    setFormError('');
  };

  const billingSnapshot = useMemo(() => {
    if (!workflowTarget) return null;
    const patInvoices = invoices.filter((i) => i.patientId === workflowTarget.patientId);
    const totalBilled = patInvoices.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
    const totalPaid = patInvoices.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
    const balance = Math.max(0, totalBilled - totalPaid);
    const chargeBreakdown = calculateAdmissionBedCharges(workflowTarget, beds);
    return {
      invoiceCount: patInvoices.length,
      totalBilled,
      totalPaid,
      balance,
      chargeBreakdown,
      status: balance === 0 && patInvoices.length > 0 ? 'Paid' : patInvoices.length > 0 ? 'Pending Balance' : 'Unbilled',
    };
  }, [workflowTarget, invoices, beds]);

  const handlePrepareDischarge = () => {
    if (!workflowTarget) return;
    onUpdateAdmission?.(workflowTarget.id, {
      status: 'Ready for Discharge',
      dischargeDiagnosis: dischargeDiagnosis.trim(),
      dischargeSummary: dischargeSummary.trim(),
      treatmentSummary: treatmentSummary.trim(),
      medicationInstructions: medicationInstructions.trim(),
      followUpRecommendations: followUpRecommendations.trim(),
    });
    setWorkflowTarget(null);
  };

  const handleRequestFinalize = () => {
    if (!dischargeSummary.trim() || !dischargeDiagnosis.trim()) {
      setFormError('Final diagnosis and discharge summary are required before completing discharge.');
      return;
    }
    setFormError('');
    setConfirmFinalize(true);
  };

  return (
    <div className="space-y-5">
      {/* Active Discharge Queue */}
      <section className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
              Inpatient Discharge Preparation &amp; Clearance ({readyOrActive.length})
            </h2>
            <p className="text-xs text-[#64748B]">
              Prepare discharge summaries and finalize IP billing before releasing occupied ward beds.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#F1F5F7]">
          {readyOrActive.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#64748B]">
              All admitted patients have been discharged.
            </div>
          ) : (
            readyOrActive.map((adm) => {
              const pat = getPatientById(adm.patientId);
              const doc = getDoctorById(adm.doctorId);
              const los = computeLengthOfStayDays(adm.admissionDate);
              return (
                <div
                  key={adm.id}
                  className="px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-[#FAFBFC]"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Avatar name={pat?.fullName || adm.patientId} src={pat?.photo} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[11px] font-semibold text-[#147F80]">
                          {adm.id}
                        </span>
                        <span className="text-xs font-semibold text-[#172B3A]">
                          {pat?.fullName || adm.patientId}
                        </span>
                        <Badge status={adm.status} />
                      </div>
                      <p className="text-[11.5px] text-[#64748B] mt-0.5">
                        {adm.ward} &middot; Bed {adm.bedNumber} &middot; {doc?.name} &middot; Stay:{' '}
                        <strong className="text-[#172B3A] tabular-nums">{los}d</strong> (Est Out:{' '}
                        {formatDate(adm.expectedDischargeDate)})
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      size="xs"
                      variant="secondary"
                      icon={Eye}
                      onClick={() => onInspectStay?.(adm)}
                    >
                      Stay Record
                    </Button>
                    <Button
                      size="xs"
                      variant="secondary"
                      icon={ReceiptIndianRupee}
                      onClick={() => onSyncBedCharges?.(adm.id)}
                    >
                      Sync IP Bill
                    </Button>
                    <Button
                      size="xs"
                      icon={adm.status === 'Ready for Discharge' ? LogOut : ClipboardCheck}
                      onClick={() => openDischargeModal(adm)}
                    >
                      {adm.status === 'Ready for Discharge'
                        ? 'Finalize Discharge'
                        : 'Initiate Discharge'}
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Discharged History Archive */}
      <section className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC]">
          <h2 className="text-[14px] font-semibold text-[#172B3A]">
            Completed Discharge History ({dischargedHistory.length})
          </h2>
        </div>
        {dischargedHistory.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#64748B]">
            No completed discharges recorded in current cycle.
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F7]">
            {dischargedHistory.map((adm) => {
              const pat = getPatientById(adm.patientId);
              const los = computeLengthOfStayDays(adm.admissionDate, adm.actualDischargeDate);
              return (
                <div
                  key={adm.id}
                  onClick={() => onInspectStay?.(adm)}
                  className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs hover:bg-[#FAFBFC] cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#147F80]">
                        {adm.id}
                      </span>
                      <span className="font-semibold text-[#172B3A]">
                        {pat?.fullName || adm.patientId}
                      </span>
                      <Badge status="Discharged" />
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-0.5 truncate max-w-2xl">
                      {adm.dischargeDiagnosis || adm.diagnosis} &middot;{' '}
                      {adm.dischargeSummary || 'Discharged in stable condition'}
                    </p>
                  </div>
                  <div className="text-right text-[11px] text-[#64748B] tabular-nums shrink-0">
                    <p className="font-medium text-[#172B3A]">
                      Discharged: {formatDate(adm.actualDischargeDate)}
                    </p>
                    <p>{los} day stay &middot; {adm.ward}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Guided Discharge Workflow Modal */}
      <Modal
        isOpen={Boolean(workflowTarget)}
        onClose={() => setWorkflowTarget(null)}
        title={`Discharge Workflow · ${workflowTarget?.id || ''}`}
        subtitle={
          workflowTarget
            ? `${getPatientById(workflowTarget.patientId)?.fullName || workflowTarget.patientId} · ${
                workflowTarget.ward
              } (${workflowTarget.bedNumber})`
            : ''
        }
        size="lg"
        footer={
          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            <Button variant="secondary" size="sm" onClick={() => setWorkflowTarget(null)}>
              Cancel
            </Button>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={ClipboardCheck}
                onClick={handlePrepareDischarge}
              >
                Save Summary &amp; Mark Ready
              </Button>
              <Button size="sm" icon={CheckCircle2} onClick={handleRequestFinalize}>
                Confirm Discharge &amp; Release Bed
              </Button>
            </div>
          </div>
        }
      >
        {workflowTarget && (
          <div className="space-y-4 text-xs">
            {formError && (
              <div className="px-3 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] font-medium">
                {formError}
              </div>
            )}

            {/* Billing & Stay Safeguard Summary */}
            {billingSnapshot && (
              <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Stay Charges &amp; Final Billing Status
                  </p>
                  <p className="font-semibold text-[#172B3A]">
                    Bed Stay Accrued:{' '}
                    <span className="text-[#147F80] tabular-nums">
                      {formatINR(billingSnapshot.chargeBreakdown.totalCharge)}
                    </span>{' '}
                    ({billingSnapshot.chargeBreakdown.days} days) &middot; Open Balance:{' '}
                    <span
                      className={`tabular-nums ${
                        billingSnapshot.balance > 0 ? 'text-[#DC5353]' : 'text-[#16A37A]'
                      }`}
                    >
                      {formatINR(billingSnapshot.balance)}
                    </span>
                  </p>
                </div>

                <Button
                  size="xs"
                  variant="secondary"
                  icon={ReceiptIndianRupee}
                  onClick={() => onSyncBedCharges?.(workflowTarget.id)}
                >
                  Sync Stay Charges to Bill
                </Button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Final Discharge Diagnosis *
                </label>
                <input
                  type="text"
                  value={dischargeDiagnosis}
                  onChange={(e) => setDischargeDiagnosis(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Discharge Date *
                </label>
                <input
                  type="date"
                  value={dischargeDate}
                  onChange={(e) => setDischargeDate(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Discharge Summary *
                </label>
                <textarea
                  rows={2}
                  value={dischargeSummary}
                  onChange={(e) => setDischargeSummary(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Hospital Course &amp; Treatment Summary
                </label>
                <textarea
                  rows={2}
                  value={treatmentSummary}
                  onChange={(e) => setTreatmentSummary(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Discharge Medication Instructions
                </label>
                <textarea
                  rows={2}
                  value={medicationInstructions}
                  onChange={(e) => setMedicationInstructions(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Follow-up Recommendations
                </label>
                <textarea
                  rows={2}
                  value={followUpRecommendations}
                  onChange={(e) => setFollowUpRecommendations(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                />
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={confirmFinalize}
        onClose={() => setConfirmFinalize(false)}
        onConfirm={() => {
          if (workflowTarget) {
            onDischargePatient?.(workflowTarget.id, {
              dischargeDiagnosis: dischargeDiagnosis.trim(),
              dischargeSummary: dischargeSummary.trim(),
              treatmentSummary: treatmentSummary.trim(),
              medicationInstructions: medicationInstructions.trim(),
              followUpRecommendations: followUpRecommendations.trim(),
              dischargeDate,
            });
          }
          setWorkflowTarget(null);
        }}
        title="Confirm Final Discharge & Release Bed"
        message={`Finalize inpatient discharge for ${
          getPatientById(workflowTarget?.patientId)?.fullName
        }? Bed ${workflowTarget?.bedNumber} in ${
          workflowTarget?.ward
        } will be released into Terminal Cleaning upon confirmation.`}
        confirmLabel="Confirm Discharge"
        variant="primary"
      />
    </div>
  );
}
