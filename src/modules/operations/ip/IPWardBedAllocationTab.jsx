import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BedDouble,
  CheckCircle2,
  Eye,
  Lock,
  Wrench,
} from 'lucide-react';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import { formatINR } from '../../../utils/formatters';
import { computeWardMetrics, inferBedCategory } from '../../../utils/bedManagement';

const BED_FILTERS = ['All', 'Available', 'Occupied', 'Reserved', 'Cleaning', 'Maintenance'];

/**
 * Ward & Bed Allocation Console integrated directly into Inpatient Management.
 * Enforces practical clinical bed rules (never releasing occupied beds prior to discharge).
 */
export default function IPWardBedAllocationTab({
  wards = [],
  beds = [],
  admissions = [],
  getPatientById,
  onInspectAdmission,
  onAllocateBedToAdmission,
  onTransferBed,
  onUpdateBedStatus,
  onReportMaintenance,
}) {
  const [wardFilter, setWardFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Allocate Available Bed Modal
  const [allocateTargetBed, setAllocateTargetBed] = useState(null);
  const [selectedAdmissionId, setSelectedAdmissionId] = useState('');

  // Maintenance Modal
  const [maintTargetBed, setMaintTargetBed] = useState(null);
  const [maintIssue, setMaintIssue] = useState('');

  // Transfer Modal directly from Occupied Bed
  const [transferAdmTarget, setTransferAdmTarget] = useState(null);
  const [transferTargetBedId, setTransferTargetBedId] = useState('');

  const wardMetrics = useMemo(() => computeWardMetrics(wards, beds), [wards, beds]);

  const unbeddedAdmissions = useMemo(
    () =>
      admissions.filter(
        (a) =>
          a.status !== 'Discharged' &&
          (!a.bedId || !beds.some((b) => b.id === a.bedId && b.status === 'Occupied'))
      ),
    [admissions, beds]
  );

  const availablePool = useMemo(
    () => beds.filter((b) => b.status === 'Available' || b.status === 'Reserved'),
    [beds]
  );

  const filteredBeds = useMemo(
    () =>
      beds.filter((b) => {
        if (wardFilter !== 'All' && b.ward !== wardFilter) return false;
        if (statusFilter !== 'All' && b.status !== statusFilter) return false;
        return true;
      }),
    [beds, wardFilter, statusFilter]
  );

  return (
    <div className="space-y-5">
      {/* Ward Capacity Summary Table */}
      <section className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
              Hospital Ward Overview ({wardMetrics.length} Units)
            </h2>
            <p className="text-xs text-[#64748B]">
              Click any ward row to filter its bed inventory and nursing station below.
            </p>
          </div>
          {wardFilter !== 'All' && (
            <button
              type="button"
              onClick={() => setWardFilter('All')}
              className="text-xs font-semibold text-[#147F80] hover:underline"
            >
              Show All Wards
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5EDF1] bg-[#FAFBFC] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                <th className="py-2.5 px-5">Ward &amp; Nurse Station</th>
                <th className="py-2.5 px-3 text-right">Total</th>
                <th className="py-2.5 px-3 text-right">Occupied</th>
                <th className="py-2.5 px-3 text-right">Available</th>
                <th className="py-2.5 px-3 text-right">Reserved</th>
                <th className="py-2.5 px-3 text-right">Maint.</th>
                <th className="py-2.5 px-5 w-[190px]">Occupancy Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F7] text-xs">
              {wardMetrics.map((w) => {
                const selected = wardFilter === w.name;
                return (
                  <tr
                    key={w.id}
                    onClick={() => setWardFilter(selected ? 'All' : w.name)}
                    className={`cursor-pointer transition-colors ${
                      selected ? 'bg-[#F0FDFA]/65' : 'hover:bg-[#FAFBFC]'
                    }`}
                  >
                    <td className="py-3 px-5">
                      <p className="font-semibold text-[#172B3A]">{w.name}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {w.nurseStation || 'Central Desk'} &middot; {w.floor}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-right font-semibold tabular-nums text-[#172B3A]">
                      {w.total}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold tabular-nums text-[#172B3A]">
                      {w.occupied}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold tabular-nums text-[#16A37A]">
                      {w.available}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#D97706]">
                      {w.reserved}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#DC5353]">
                      {w.maintenance}
                    </td>
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-[#F1F5F7] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              w.occupancyPct >= 85 ? 'bg-[#DC5353]' : 'bg-[#147F80]'
                            }`}
                            style={{ width: `${w.occupancyPct}%` }}
                          />
                        </div>
                        <span className="font-semibold text-[11px] tabular-nums text-[#172B3A] w-9 text-right">
                          {w.occupancyPct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bed Filter Strip + Practical Bed Directory */}
      <div className="space-y-3">
        <div className="bg-white rounded-xl border border-[#E5EDF1] px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {BED_FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? 'bg-[#172B3A] border-[#172B3A] text-white font-semibold'
                    : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <select
            value={wardFilter}
            onChange={(e) => setWardFilter(e.target.value)}
            aria-label="Filter beds by ward"
            className="h-8 px-2.5 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Wards ({beds.length} beds)</option>
            {wards.map((w) => (
              <option key={w.id} value={w.name}>
                {w.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filteredBeds.map((bed) => {
            const adm = bed.admissionId
              ? admissions.find((a) => a.id === bed.admissionId)
              : null;
            const pat = bed.assignedPatientId
              ? getPatientById(bed.assignedPatientId)
              : adm
              ? getPatientById(adm.patientId)
              : null;

            const leftStripe =
              bed.status === 'Available'
                ? 'border-l-[#16A37A]'
                : bed.status === 'Occupied'
                ? 'border-l-[#147F80]'
                : bed.status === 'Reserved'
                ? 'border-l-[#E5A329]'
                : bed.status === 'Cleaning'
                ? 'border-l-[#4285C5]'
                : 'border-l-[#DC5353]';

            return (
              <div
                key={bed.id}
                className={`bg-white rounded-xl border border-[#E5EDF1] border-l-[3.5px] ${leftStripe} p-4 flex flex-col justify-between gap-3`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-[#172B3A]">
                          {bed.bedNumber}
                        </span>
                        <span className="text-[11px] text-[#64748B]">
                          Room {bed.roomNumber}
                        </span>
                      </div>
                      <p className="text-[11.5px] font-medium text-[#64748B]">
                        {bed.ward} &middot; {inferBedCategory(bed)} &middot; {formatINR(bed.dailyRate)}/day
                      </p>
                    </div>
                    <Badge status={bed.status} />
                  </div>

                  {bed.status === 'Occupied' && (pat || adm) ? (
                    <div className="rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] px-3 py-2 text-xs">
                      <p className="font-semibold text-[#172B3A] truncate">
                        {pat?.fullName || bed.assignedPatientId}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        Admission <span className="font-mono text-[#147F80]">{adm?.id || bed.admissionId}</span> &middot;{' '}
                        {adm?.diagnosis || 'Active Inpatient'}
                      </p>
                    </div>
                  ) : bed.status === 'Maintenance' && bed.maintenanceNotes ? (
                    <p className="text-[11px] text-[#DC5353] bg-[#FEF2F2]/60 px-2.5 py-1.5 rounded-lg border border-[#FECACA]">
                      Issue: {bed.maintenanceNotes}
                    </p>
                  ) : (
                    <p className="text-[11px] text-[#64748B]">
                      {bed.status === 'Available'
                        ? 'Sanitized and ready for new inpatient assignment.'
                        : bed.status === 'Reserved'
                        ? 'Held for scheduled surgical or emergency admission.'
                        : bed.status === 'Cleaning'
                        ? 'Terminal housekeeping sanitization in progress.'
                        : 'Out of service pending engineering clearance.'}
                    </p>
                  )}
                </div>

                <div className="pt-2.5 border-t border-[#F1F5F7] flex flex-wrap items-center justify-between gap-2">
                  {(bed.status === 'Available' || bed.status === 'Reserved') && (
                    <>
                      <Button
                        size="xs"
                        icon={BedDouble}
                        onClick={() => {
                          setAllocateTargetBed(bed);
                          setSelectedAdmissionId(unbeddedAdmissions[0]?.id || '');
                        }}
                      >
                        Allocate Bed
                      </Button>
                      <div className="flex items-center gap-1">
                        {bed.status === 'Reserved' && (
                          <button
                            type="button"
                            onClick={() => onUpdateBedStatus?.(bed.id, 'Available')}
                            className="px-2 py-1 rounded text-[11px] font-medium text-[#147F80] hover:bg-[#F0FDFA]"
                          >
                            Release Hold
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setMaintTargetBed(bed);
                            setMaintIssue('');
                          }}
                          title="Mark Bed Under Maintenance"
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC5353] hover:bg-[#FEF2F2]"
                        >
                          <Wrench className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}

                  {bed.status === 'Occupied' && (
                    <>
                      <div className="flex items-center gap-1.5">
                        {adm && (
                          <Button
                            size="xs"
                            variant="secondary"
                            icon={Eye}
                            onClick={() => onInspectAdmission?.(adm)}
                          >
                            Stay
                          </Button>
                        )}
                        {adm && (
                          <Button
                            size="xs"
                            variant="secondary"
                            icon={ArrowLeftRight}
                            onClick={() => {
                              setTransferAdmTarget(adm);
                              setTransferTargetBedId(
                                availablePool.find((x) => x.id !== bed.id)?.id || ''
                              );
                            }}
                          >
                            Change Bed
                          </Button>
                        )}
                      </div>
                      <span
                        title="Beds occupied by inpatients release automatically after Discharge is completed."
                        className="inline-flex items-center gap-1 text-[10.5px] text-[#64748B]"
                      >
                        <Lock className="w-3 h-3" /> Release via Discharge
                      </span>
                    </>
                  )}

                  {bed.status === 'Cleaning' && (
                    <Button
                      size="xs"
                      icon={CheckCircle2}
                      onClick={() => onUpdateBedStatus?.(bed.id, 'Available')}
                    >
                      Mark Clean &amp; Available
                    </Button>
                  )}

                  {bed.status === 'Maintenance' && (
                    <Button
                      size="xs"
                      variant="secondary"
                      icon={CheckCircle2}
                      onClick={() => onUpdateBedStatus?.(bed.id, 'Available')}
                    >
                      Clear Maintenance
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Allocate Available Bed Modal */}
      <Modal
        isOpen={Boolean(allocateTargetBed)}
        onClose={() => setAllocateTargetBed(null)}
        title={`Allocate Bed · ${allocateTargetBed?.bedNumber || ''}`}
        subtitle={
          allocateTargetBed ? `${allocateTargetBed.ward} · Room ${allocateTargetBed.roomNumber}` : ''
        }
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setAllocateTargetBed(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={!selectedAdmissionId}
              onClick={() => {
                if (allocateTargetBed && selectedAdmissionId) {
                  onAllocateBedToAdmission?.(selectedAdmissionId, allocateTargetBed.id);
                  setAllocateTargetBed(null);
                }
              }}
            >
              Confirm Allocation
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          {unbeddedAdmissions.length === 0 ? (
            <p className="text-[#64748B]">
              No active un-bedded admissions require a bed. Use the <strong>Admissions</strong> tab to admit a new patient directly into {allocateTargetBed?.bedNumber}.
            </p>
          ) : (
            <>
              <label className="block font-semibold text-[#172B3A]">
                Select Un-bedded Admission
              </label>
              <select
                value={selectedAdmissionId}
                onChange={(e) => setSelectedAdmissionId(e.target.value)}
                className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white"
              >
                {unbeddedAdmissions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} · {getPatientById(a.patientId)?.fullName || a.patientId}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      </Modal>

      {/* Mark Maintenance Modal */}
      <Modal
        isOpen={Boolean(maintTargetBed)}
        onClose={() => setMaintTargetBed(null)}
        title={`Place Bed Under Maintenance · ${maintTargetBed?.bedNumber || ''}`}
        subtitle={`${maintTargetBed?.ward || ''} · Removes bed from available allocation pool`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setMaintTargetBed(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                if (maintTargetBed) {
                  onReportMaintenance?.({
                    bedId: maintTargetBed.id,
                    issue: maintIssue.trim() || 'Routine engineering inspection',
                    priority: 'High',
                  });
                  setMaintTargetBed(null);
                }
              }}
            >
              Mark Maintenance
            </Button>
          </>
        }
      >
        <div className="space-y-2.5 text-xs">
          <label className="block font-semibold text-[#172B3A]">
            Maintenance Issue / Inspection Note *
          </label>
          <textarea
            rows={3}
            value={maintIssue}
            onChange={(e) => setMaintIssue(e.target.value)}
            placeholder="Describe oxygen port repair, motorized bed motor service, or electrical check..."
            className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg"
          />
        </div>
      </Modal>

      {/* Quick Transfer Modal from Occupied Bed */}
      <Modal
        isOpen={Boolean(transferAdmTarget)}
        onClose={() => setTransferAdmTarget(null)}
        title={`Change Bed · ${transferAdmTarget?.id || ''}`}
        subtitle={`Moving from ${transferAdmTarget?.ward || ''} (${transferAdmTarget?.bedNumber || ''})`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setTransferAdmTarget(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={!transferTargetBedId}
              onClick={() => {
                if (transferAdmTarget && transferTargetBedId) {
                  onTransferBed?.(
                    transferAdmTarget.id,
                    transferTargetBedId,
                    'Bed reallocation from Ward Console',
                    'Bed Allocation Desk'
                  );
                  setTransferAdmTarget(null);
                }
              }}
            >
              Execute Transfer
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <p className="text-[#64748B]">
            Select destination available bed for{' '}
            <strong className="text-[#172B3A]">
              {getPatientById(transferAdmTarget?.patientId)?.fullName}
            </strong>
            :
          </p>
          <select
            value={transferTargetBedId}
            onChange={(e) => setTransferTargetBedId(e.target.value)}
            className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white"
          >
            {availablePool.map((b) => (
              <option key={b.id} value={b.id}>
                {b.bedNumber} · {b.ward} (Room {b.roomNumber})
              </option>
            ))}
          </select>
        </div>
      </Modal>
    </div>
  );
}
