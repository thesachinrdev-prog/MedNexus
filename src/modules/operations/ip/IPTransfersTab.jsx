import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, ArrowRight, CheckCircle2 } from 'lucide-react';
import Button from '../../../components/common/Button';
import EmptyState from '../../../components/common/EmptyState';
import { formatDate, formatINR } from '../../../utils/formatters';

/**
 * Structured Inpatient Ward & Bed Transfer Workflow verifying destination bed availability,
 * recording transfer reasons & authorized staff, and listing complete transfer history.
 */
export default function IPTransfersTab({
  admissions = [],
  wards = [],
  beds = [],
  staff = [],
  bedTransfers = [],
  todayStr,
  getPatientById,
  onTransferBed,
}) {
  const activeAdmissions = useMemo(
    () => admissions.filter((a) => a.status !== 'Discharged'),
    [admissions]
  );

  const [admissionId, setAdmissionId] = useState(activeAdmissions[0]?.id || '');
  const [destWard, setDestWard] = useState(wards[0]?.name || 'General Ward');
  const [destBedId, setDestBedId] = useState('');
  const [reason, setReason] = useState('');
  const [authorizedBy, setAuthorizedBy] = useState(
    staff[0]?.name || 'Dr. S. Venkatesh · Medical Director'
  );
  const [transferDate, setTransferDate] = useState(todayStr);
  const [error, setError] = useState('');

  const selectedAdmission = activeAdmissions.find((a) => a.id === admissionId) || null;

  const destinationBeds = useMemo(
    () =>
      beds.filter(
        (b) =>
          (b.status === 'Available' || b.status === 'Reserved') &&
          b.ward === destWard &&
          b.id !== selectedAdmission?.bedId
      ),
    [beds, destWard, selectedAdmission]
  );

  useEffect(() => {
    if (destinationBeds.length > 0 && !destinationBeds.some((b) => b.id === destBedId)) {
      setDestBedId(destinationBeds[0].id);
    } else if (destinationBeds.length === 0) {
      setDestBedId('');
    }
  }, [destWard, destinationBeds, destBedId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!selectedAdmission) {
      setError('Select an active inpatient admission to transfer.');
      return;
    }
    if (!destBedId) {
      setError(`No available or reserved beds in ${destWard}. Select another destination ward.`);
      return;
    }
    if (!reason.trim()) {
      setError('Transfer clinical/operational reason is required.');
      return;
    }

    const ok = onTransferBed?.(
      selectedAdmission.id,
      destBedId,
      `${reason.trim()} (${transferDate})`,
      authorizedBy
    );
    if (ok) {
      setReason('');
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Transfer Execution Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-[#147F80]" />
            <div>
              <h2 className="text-[14px] font-semibold text-[#172B3A]">
                Execute Ward / Bed Transfer
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Previous bed transitions automatically to Terminal Cleaning
              </p>
            </div>
          </div>

          <div className="p-5 space-y-3.5 text-xs">
            {error && (
              <div className="px-3 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] font-medium">
                {error}
              </div>
            )}

            <div>
              <label className="block font-semibold text-[#172B3A] mb-1">
                Active Inpatient *
              </label>
              <select
                value={admissionId}
                onChange={(e) => setAdmissionId(e.target.value)}
                className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              >
                {activeAdmissions.length === 0 ? (
                  <option value="">No active inpatients</option>
                ) : (
                  activeAdmissions.map((a) => (
                    <option key={a.id} value={a.id}>
                      {getPatientById(a.patientId)?.fullName || a.patientId} ({a.id})
                    </option>
                  ))
                )}
              </select>
            </div>

            {selectedAdmission && (
              <div className="rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] px-3 py-2.5 flex items-center justify-between">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Current Allocation
                  </p>
                  <p className="font-semibold text-[#172B3A] mt-0.5">
                    {selectedAdmission.ward} &middot; Bed {selectedAdmission.bedNumber}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#147F80]">
                  Room {selectedAdmission.roomNumber}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Destination Ward *
                </label>
                <select
                  value={destWard}
                  onChange={(e) => setDestWard(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                >
                  {wards.map((w) => (
                    <option key={w.id} value={w.name}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Destination Bed ({destinationBeds.length}) *
                </label>
                <select
                  value={destBedId}
                  onChange={(e) => setDestBedId(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                >
                  {destinationBeds.length === 0 ? (
                    <option value="">No open beds in ward</option>
                  ) : (
                    destinationBeds.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bedNumber} · Rm {b.roomNumber} ({formatINR(b.dailyRate)}/d)
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Authorized Staff Member *
                </label>
                <input
                  type="text"
                  value={authorizedBy}
                  onChange={(e) => setAuthorizedBy(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Transfer Date *
                </label>
                <input
                  type="date"
                  value={transferDate}
                  onChange={(e) => setTransferDate(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#172B3A] mb-1">
                Clinical / Operational Transfer Reason *
              </label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Step-down post-ICU monitoring to Private Suite, infection isolation..."
                className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              />
            </div>

            <Button
              type="submit"
              size="sm"
              className="w-full"
              icon={CheckCircle2}
              disabled={!destBedId || !selectedAdmission}
            >
              Confirm Bed Transfer &amp; Sync Occupancy
            </Button>
          </div>
        </form>

        {/* Transfer Audit Ledger (7 Cols) */}
        <section className="xl:col-span-7 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC]">
            <h2 className="text-[14px] font-semibold text-[#172B3A]">
              Inter-Ward Bed Transfer Ledger ({bedTransfers.length})
            </h2>
            <p className="text-[11px] text-[#64748B]">
              Audited chronological trail of patient room and ward transitions
            </p>
          </div>

          {bedTransfers.length === 0 ? (
            <div className="p-8">
              <EmptyState
                title="No bed transfers recorded"
                description="Use the transfer console to relocate an admitted inpatient across wards."
              />
            </div>
          ) : (
            <div className="divide-y divide-[#F1F5F7]">
              {bedTransfers.map((tr) => {
                const pat = getPatientById(tr.patientId);
                return (
                  <div
                    key={tr.id}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs hover:bg-[#FAFBFC]"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[11px] font-semibold text-[#147F80]">
                          {tr.id}
                        </span>
                        <span className="font-semibold text-[#172B3A]">
                          {pat?.fullName || tr.patientId}
                        </span>
                        <span className="font-mono text-[11px] text-[#64748B]">
                          ({tr.admissionId})
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#172B3A] flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-[#F1F5F7] text-[#64748B]">
                          {tr.fromWard} &middot; {tr.fromBedNumber}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#147F80]" />
                        <span className="px-2 py-0.5 rounded bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]">
                          {tr.toWard} &middot; {tr.toBedNumber}
                        </span>
                      </div>

                      <p className="text-[11px] text-[#64748B]">
                        {tr.reason} &middot; Authorized by <strong className="text-[#172B3A]">{tr.authorizedBy}</strong>
                      </p>
                    </div>

                    <span className="font-mono text-[11px] text-[#64748B] tabular-nums shrink-0">
                      {formatDate(tr.transferDate)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
