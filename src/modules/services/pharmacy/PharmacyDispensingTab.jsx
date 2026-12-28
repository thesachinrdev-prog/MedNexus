import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  PackageCheck,
  Pill,
  Printer,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import { formatDate, formatINR } from '../../../utils/formatters';
import { downloadPharmacyReceiptPDF } from './pharmacyPdf';

const STEPS = [
  '1. Select Prescription',
  '2. Verify Patient & Allergies',
  '3. Batch Availability & Expiry',
  '4. Confirm Quantity',
  '5. Dispense & Sync Billing',
  '6. Official Receipt',
];

/**
 * Interactive 7-Step Clinical Medicine Dispensing Console (Level 2).
 * Enforces expiry date blocks, allergy checks, quantity stock bounds,
 * automatic inventory deduction, hospital billing link, and printable PDF receipts.
 */
export default function PharmacyDispensingTab({
  hydratedPrescriptions = [],
  hydratedMedicines = [],
  initialSelectedRxId = null,
  settings = {},
  onDispensePrescription,
  onClearPreselect,
}) {
  const pendingRx = useMemo(
    () =>
      hydratedPrescriptions.filter(
        (r) => r.status === 'Active' || r.status === 'Verified Rx'
      ),
    [hydratedPrescriptions]
  );

  const [selectedRxId, setSelectedRxId] = useState(
    initialSelectedRxId || pendingRx[0]?.id || ''
  );
  const [selectedMedId, setSelectedMedId] = useState('');
  const [qty, setQty] = useState(10);
  const [allergyConfirmed, setAllergyConfirmed] = useState(false);
  const [generateBill, setGenerateBill] = useState(true);
  const [completedReceipt, setCompletedReceipt] = useState(null);

  const selectedRx = useMemo(
    () => hydratedPrescriptions.find((r) => r.id === selectedRxId) || null,
    [hydratedPrescriptions, selectedRxId]
  );

  // Sync external Rx selection from Prescriptions or Overview tab
  useEffect(() => {
    if (initialSelectedRxId) {
      setSelectedRxId(initialSelectedRxId);
      setCompletedReceipt(null);
      setAllergyConfirmed(false);
      onClearPreselect?.();
    }
  }, [initialSelectedRxId, onClearPreselect]);

  // Auto-select best matching non-expired in-stock medicine SKU when Rx changes
  useEffect(() => {
    if (!selectedRx) return;
    setQty(selectedRx.estimatedQty || 10);
    setAllergyConfirmed(
      !selectedRx.patientAllergies || selectedRx.patientAllergies === 'None recorded'
    );
    const matched = selectedRx.matchedMedicine;
    if (matched && !matched.isExpired && matched.stockQuantity > 0) {
      setSelectedMedId(matched.id);
    } else {
      const fallback = hydratedMedicines.find(
        (m) => !m.isExpired && m.stockQuantity > 0
      );
      setSelectedMedId(fallback?.id || '');
    }
  }, [selectedRx, hydratedMedicines]);

  const selectedMed = useMemo(
    () => hydratedMedicines.find((m) => m.id === selectedMedId) || null,
    [hydratedMedicines, selectedMedId]
  );

  const hasAllergyAdvisory =
    selectedRx?.patientAllergies && selectedRx.patientAllergies !== 'None recorded';
  const isExpiredBlocked = selectedMed ? selectedMed.isExpired : false;
  const isOutBlocked = selectedMed ? selectedMed.stockQuantity <= 0 : true;
  const isQtyInvalid =
    !selectedMed || qty < 1 || qty > selectedMed.stockQuantity || isExpiredBlocked;

  const currentStepIdx = completedReceipt
    ? 5
    : !selectedRx
    ? 0
    : !allergyConfirmed
    ? 1
    : !selectedMed || isExpiredBlocked || isOutBlocked
    ? 2
    : isQtyInvalid
    ? 3
    : 4;

  const handleConfirmDispense = () => {
    if (!selectedRx || !selectedMed || isQtyInvalid || !allergyConfirmed) return;
    const res = onDispensePrescription(
      selectedRx.id,
      selectedMed.id,
      Number(qty),
      generateBill
    );
    if (res) {
      setCompletedReceipt({
        receiptId: res.receiptId,
        dispensedAt: res.dispensedAt,
        rxId: selectedRx.id,
        patientId: selectedRx.patientId,
        patientName: selectedRx.patientName,
        doctorName: selectedRx.doctorName,
        medId: selectedMed.id,
        medName: selectedMed.name,
        batchNumber: selectedMed.batchNumber,
        expiryDate: selectedMed.expiryDate,
        qty: res.qty,
        unitPrice: selectedMed.unitPrice,
        billedToInvoice: generateBill,
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Guided Step Progress Banner */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
              Structured 7-Step Clinical Dispensing Workflow
            </h2>
            <p className="text-xs text-[#64748B]">
              Select Rx &rarr; Safety &amp; allergy verify &rarr; Non-expired batch check &rarr; Confirm qty &rarr; Deduct stock &amp; sync billing &rarr; Receipt.
            </p>
          </div>
          {completedReceipt && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setCompletedReceipt(null);
                setSelectedRxId(pendingRx[0]?.id || '');
              }}
            >
              Start Next Dispense
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {STEPS.map((label, idx) => (
            <div
              key={label}
              className={`px-2.5 py-2 rounded-lg border text-[11px] font-medium transition-colors ${
                idx < currentStepIdx
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#16A37A]'
                  : idx === currentStepIdx
                  ? 'bg-[#F0FDFA] border-[#147F80] text-[#147F80] font-semibold'
                  : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#94A3B8]'
              }`}
            >
              {label}
            </div>
          ))}
        </div>
      </div>

      {completedReceipt ? (
        /* STEP 7: Official Printable & PDF Dispensing Receipt */
        <div className="bg-white rounded-xl border border-[#A7F3D0] p-6 space-y-5 shadow-[0_1px_3px_rgba(23,43,58,0.04)]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5EDF1] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#ECFDF5] text-[#16A37A] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#172B3A]">
                  Medication Dispensed &amp; Inventory Updated
                </h3>
                <p className="text-xs text-[#64748B]">
                  Receipt <span className="font-mono font-semibold text-[#172B3A]">{completedReceipt.receiptId}</span>{' '}
                  &middot; Recorded at {completedReceipt.dispensedAt}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                icon={Printer}
                onClick={() => window.print()}
              >
                Print Receipt
              </Button>
              <Button
                size="sm"
                variant="primary"
                icon={Download}
                onClick={() => downloadPharmacyReceiptPDF(completedReceipt, settings)}
              >
                Download PDF Receipt
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-xl p-4">
            <div>
              <p className="text-[#64748B]">Patient</p>
              <p className="font-semibold text-[#172B3A] mt-0.5">
                {completedReceipt.patientName} ({completedReceipt.patientId})
              </p>
            </div>
            <div>
              <p className="text-[#64748B]">Dispensed SKU &amp; Batch</p>
              <p className="font-semibold text-[#172B3A] mt-0.5">
                {completedReceipt.medName} ({completedReceipt.batchNumber})
              </p>
            </div>
            <div>
              <p className="text-[#64748B]">Dispensed Qty &amp; Total</p>
              <p className="font-semibold text-[#147F80] mt-0.5 tabular-nums">
                {completedReceipt.qty} units &middot;{' '}
                {formatINR(completedReceipt.qty * completedReceipt.unitPrice)}
              </p>
            </div>
            <div>
              <p className="text-[#64748B]">Billing Sync</p>
              <p className="font-semibold text-[#16A37A] mt-0.5">
                {completedReceipt.billedToInvoice
                  ? 'Invoice Posted to Billing Module'
                  : 'Stock Deducted (No Invoice)'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Left 4 cols: Step 1 Prescription Picker */}
          <div className="xl:col-span-4 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#172B3A]">
                Step 1 · Select Pending Prescription ({pendingRx.length})
              </h3>
            </div>
            <div className="divide-y divide-[#F1F5F7] max-h-[520px] overflow-y-auto">
              {pendingRx.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#64748B]">
                  No active or verified prescriptions awaiting dispense.
                </div>
              ) : (
                pendingRx.map((rx) => {
                  const active = rx.id === selectedRxId;
                  return (
                    <button
                      key={rx.id}
                      type="button"
                      onClick={() => setSelectedRxId(rx.id)}
                      className={`w-full text-left px-4 py-3 transition-colors ${
                        active ? 'bg-[#F0FDFA] border-l-2 border-[#147F80]' : 'hover:bg-[#FAFBFC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[#172B3A]">
                          {rx.id}
                        </span>
                        <Badge status={rx.status} size="sm" />
                      </div>
                      <p className="text-xs font-semibold text-[#172B3A] mt-1 truncate">
                        {rx.medication}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {rx.patientName} ({rx.patientId}) &middot; {rx.doctorName}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right 8 cols: Steps 2–6 Validation & Dispense Form */}
          <div className="xl:col-span-8 bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-5">
            {!selectedRx ? (
              <div className="p-10 text-center text-xs text-[#64748B]">
                Select a pending prescription on the left to start clinical dispensing verification.
              </div>
            ) : (
              <>
                {/* Step 2: Patient Safety & Allergy Verification */}
                <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-[#147F80]" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#172B3A]">
                        Step 2 · Patient Identity &amp; Clinical Allergy Verification
                      </h3>
                    </div>
                    <span className="font-mono text-xs text-[#147F80] font-semibold">
                      {selectedRx.patientName} ({selectedRx.patientId})
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-[#64748B]">Demographics:</span>{' '}
                      <strong className="text-[#172B3A]">
                        {selectedRx.patientAge ?? '--'}y / {selectedRx.patientGender || '--'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Blood Group:</span>{' '}
                      <strong className="text-[#172B3A]">
                        {selectedRx.patientBloodGroup || '--'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Prescriber:</span>{' '}
                      <strong className="text-[#172B3A]">{selectedRx.doctorName}</strong>
                    </div>
                  </div>

                  <div
                    className={`rounded-lg border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs ${
                      hasAllergyAdvisory
                        ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
                        : 'bg-white border-[#E5EDF1] text-[#64748B]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>
                        Allergies: <strong>{selectedRx.patientAllergies}</strong>
                      </span>
                    </span>
                    <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-[#172B3A]">
                      <input
                        type="checkbox"
                        checked={allergyConfirmed}
                        onChange={(e) => setAllergyConfirmed(e.target.checked)}
                        className="rounded border-[#CBD5E1] text-[#147F80] focus:ring-[#147F80]"
                      />
                      Pharmacist Allergy Check Cleared
                    </label>
                  </div>
                </div>

                {/* Step 3: Batch Availability & Expiry Validation */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#172B3A] flex items-center gap-1.5">
                    <PackageCheck className="w-4 h-4 text-[#147F80]" />
                    Step 3 · Verify Inventory SKU, Stock &amp; Expiry Safety
                  </label>

                  <select
                    value={selectedMedId}
                    onChange={(e) => setSelectedMedId(e.target.value)}
                    className="w-full h-10 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#147F80]"
                  >
                    <option value="">-- Choose Formulary SKU &amp; Batch --</option>
                    {hydratedMedicines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} | Batch {m.batchNumber} | Stock: {m.stockQuantity} | Exp{' '}
                        {formatDate(m.expiryDate)} [{m.stockStatus}]
                      </option>
                    ))}
                  </select>

                  {selectedMed && (isExpiredBlocked || isOutBlocked) && (
                    <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#DC5353]">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        {isExpiredBlocked
                          ? `Safety Block: Batch ${selectedMed.batchNumber} expired on ${formatDate(selectedMed.expiryDate)} and cannot be dispensed.`
                          : `Stock Block: ${selectedMed.name} has 0 units available.`}
                      </span>
                    </div>
                  )}
                </div>

                {/* Steps 4–6: Quantity Confirmation & Billing Sync */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#F1F5F7]">
                  <div>
                    <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                      Step 4 · Confirm Dispense Qty
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={selectedMed?.stockQuantity || 999}
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full h-9 px-3 text-xs font-semibold tabular-nums border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] focus:outline-none focus:border-[#147F80]"
                    />
                    <p className="text-[11px] text-[#64748B] mt-1">
                      Rx Target: {selectedRx.estimatedQty} &middot; Avlb:{' '}
                      <strong>{selectedMed?.stockQuantity ?? 0}</strong>
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                      Calculated Charges
                    </label>
                    <div className="h-9 px-3 rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between text-xs">
                      <span className="text-[#64748B]">
                        {qty} &times; {formatINR(selectedMed?.unitPrice || 0)}
                      </span>
                      <span className="font-bold text-[#147F80] tabular-nums">
                        {formatINR(qty * (selectedMed?.unitPrice || 0))}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-end">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172B3A] cursor-pointer mb-2">
                      <input
                        type="checkbox"
                        checked={generateBill}
                        onChange={(e) => setGenerateBill(e.target.checked)}
                        className="rounded border-[#CBD5E1] text-[#147F80] focus:ring-[#147F80]"
                      />
                      Auto-Post to Patient Billing
                    </label>
                    <Button
                      size="sm"
                      variant="primary"
                      icon={Pill}
                      disabled={isQtyInvalid || !allergyConfirmed}
                      onClick={handleConfirmDispense}
                      className="w-full h-9 justify-center"
                    >
                      Step 5 · Confirm &amp; Dispense
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
