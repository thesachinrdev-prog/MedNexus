import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  Pill,
  Printer,
  UserCheck,
} from 'lucide-react';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import DataTable from '../../../components/tables/DataTable';
import { AdminDrawer } from '../../admin/components/AdminUI';
import OperationsFilterBar from '../../operations/components/OperationsFilterBar';
import { formatDate } from '../../../utils/formatters';
import { downloadPharmacyPrescriptionPDF } from './pharmacyPdf';

const RX_STATUSES = ['All', 'Active', 'Verified Rx', 'Dispensed', 'Completed'];

/**
 * Prescription Management Workspace (Level 2).
 * Displays full Rx parameters, allergies verification, doctor & patient drawers, and dispense routing.
 */
export default function PharmacyPrescriptionsTab({
  hydratedPrescriptions = [],
  settings = {},
  onVerifyRx,
  onStartDispense,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [drawerRx, setDrawerRx] = useState(null);
  const [patientDrawerRx, setPatientDrawerRx] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hydratedPrescriptions.filter((rx) => {
      if (statusFilter !== 'All' && rx.status !== statusFilter) return false;
      if (!q) return true;
      return (
        rx.id.toLowerCase().includes(q) ||
        rx.patientName.toLowerCase().includes(q) ||
        rx.patientId.toLowerCase().includes(q) ||
        rx.doctorName.toLowerCase().includes(q) ||
        String(rx.medication || '').toLowerCase().includes(q)
      );
    });
  }, [hydratedPrescriptions, search, statusFilter]);

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Rx ID & Date',
        sortable: true,
        render: (r) => (
          <div className="whitespace-nowrap">
            <span className="font-mono text-xs font-semibold text-[#172B3A] bg-[#F7F9FA] border border-[#E5EDF1] px-2 py-0.5 rounded">
              {r.id}
            </span>
            <p className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
              {formatDate(r.prescribedDate)}
            </p>
          </div>
        ),
      },
      {
        key: 'patientName',
        label: 'Patient & Prescribing MD',
        sortable: true,
        render: (r) => (
          <div className="min-w-[170px]">
            <p className="text-xs font-semibold text-[#172B3A]">
              {r.patientName}{' '}
              <span className="font-mono text-[10.5px] font-normal text-[#147F80]">
                ({r.patientId})
              </span>
            </p>
            <p className="text-[11px] text-[#64748B] truncate">{r.doctorName}</p>
          </div>
        ),
      },
      {
        key: 'medication',
        label: 'Medication & Regimen',
        sortable: true,
        render: (r) => (
          <div className="min-w-[200px]">
            <p className="text-xs font-semibold text-[#172B3A]">{r.medication}</p>
            <p className="text-[11px] text-[#64748B]">
              {r.dosage} &middot; {r.frequency} &middot; {r.duration}
            </p>
          </div>
        ),
      },
      {
        key: 'estimatedQty',
        label: 'Qty',
        sortable: true,
        render: (r) => (
          <span className="text-xs font-semibold text-[#172B3A] tabular-nums whitespace-nowrap">
            {r.dispensedQty || r.estimatedQty} units
          </span>
        ),
      },
      {
        key: 'status',
        label: 'Dispensing Status',
        sortable: true,
        render: (r) => (
          <div className="flex flex-col items-start gap-1">
            <Badge status={r.status} size="sm" />
            {r.matchedMedicine && (
              <span
                className={`text-[10.5px] font-medium ${
                  r.matchedMedicine.isExpired || r.matchedMedicine.isOut
                    ? 'text-[#DC5353]'
                    : 'text-[#64748B]'
                }`}
              >
                {r.matchedMedicine.isExpired
                  ? 'Batch Expired'
                  : r.matchedMedicine.isOut
                  ? 'Out of Stock'
                  : `${r.matchedMedicine.stockQuantity} avlb`}
              </span>
            )}
          </div>
        ),
      },
      {
        key: 'actions',
        label: 'Workflow Actions',
        render: (r) => (
          <div className="flex items-center gap-1 whitespace-nowrap">
            <button
              type="button"
              title="View Prescription Details"
              onClick={() => setDrawerRx(r)}
              className="p-1.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[#64748B] hover:text-[#172B3A]"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="View Patient Allergy & Clinical Info"
              onClick={() => setPatientDrawerRx(r)}
              className="p-1.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[#64748B] hover:text-[#147F80]"
            >
              <UserCheck className="w-3.5 h-3.5" />
            </button>
            {r.status === 'Active' && (
              <button
                type="button"
                title="Verify Prescription"
                onClick={() => onVerifyRx(r.id)}
                className="px-2 py-1 rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] text-[#0369A1] text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-[#E0F2FE]"
              >
                <ClipboardCheck className="w-3 h-3" />
                Verify
              </button>
            )}
            {(r.status === 'Active' || r.status === 'Verified Rx') && (
              <button
                type="button"
                title="Dispense Medicines"
                onClick={() => onStartDispense(r)}
                className="px-2.5 py-1 rounded-lg bg-[#147F80] hover:bg-[#0F6566] text-white text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <Pill className="w-3 h-3" />
                Dispense
              </button>
            )}
            <button
              type="button"
              title="Print / Download Rx"
              onClick={() => downloadPharmacyPrescriptionPDF(r, settings)}
              className="p-1.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[#64748B] hover:text-[#172B3A]"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
          </div>
        ),
      },
    ],
    [settings, onVerifyRx, onStartDispense]
  );

  const hasActiveFilters = Boolean(search || statusFilter !== 'All');

  return (
    <div className="space-y-4">
      <OperationsFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search Rx ID, patient, doctor, or medication..."
        matchingCount={filtered.length}
        totalCount={hydratedPrescriptions.length}
        hasActiveFilters={hasActiveFilters}
        onReset={() => {
          setSearch('');
          setStatusFilter('All');
        }}
      >
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter prescription status"
          className="h-9 px-2.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
        >
          {RX_STATUSES.map((s) => (
            <option key={s} value={s}>
              Status: {s}
            </option>
          ))}
        </select>
      </OperationsFilterBar>

      <DataTable columns={columns} data={filtered} pageSize={8} />

      {/* View Prescription Slide-Over Drawer */}
      <AdminDrawer
        isOpen={Boolean(drawerRx)}
        onClose={() => setDrawerRx(null)}
        title={drawerRx ? `Prescription ${drawerRx.id}` : ''}
        subtitle={
          drawerRx ? `${drawerRx.patientName} (${drawerRx.patientId}) · ${drawerRx.doctorName}` : ''
        }
        badge={drawerRx && <Badge status={drawerRx.status} size="sm" />}
        footer={
          drawerRx && (
            <div className="flex items-center justify-between gap-2 w-full">
              <Button
                variant="secondary"
                size="sm"
                icon={Download}
                onClick={() => downloadPharmacyPrescriptionPDF(drawerRx, settings)}
              >
                Download PDF
              </Button>
              <div className="flex items-center gap-2">
                {drawerRx.status === 'Active' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      onVerifyRx(drawerRx.id);
                      setDrawerRx((prev) => ({ ...prev, status: 'Verified Rx' }));
                    }}
                  >
                    Verify Rx
                  </Button>
                )}
                {(drawerRx.status === 'Active' || drawerRx.status === 'Verified Rx') && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      const target = drawerRx;
                      setDrawerRx(null);
                      onStartDispense(target);
                    }}
                  >
                    Dispense Now
                  </Button>
                )}
              </div>
            </div>
          )
        }
      >
        {drawerRx && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-4 space-y-2">
              <p className="text-sm font-semibold text-[#172B3A]">{drawerRx.medication}</p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[#64748B]">Dosage</span>
                  <p className="font-semibold text-[#172B3A]">{drawerRx.dosage}</p>
                </div>
                <div>
                  <span className="text-[#64748B]">Frequency</span>
                  <p className="font-semibold text-[#172B3A]">{drawerRx.frequency}</p>
                </div>
                <div>
                  <span className="text-[#64748B]">Duration</span>
                  <p className="font-semibold text-[#172B3A]">{drawerRx.duration}</p>
                </div>
                <div>
                  <span className="text-[#64748B]">Prescribed Qty</span>
                  <p className="font-semibold text-[#147F80]">
                    {drawerRx.dispensedQty || drawerRx.estimatedQty} units
                  </p>
                </div>
              </div>
            </div>

            {drawerRx.patientAllergies && drawerRx.patientAllergies !== 'None recorded' && (
              <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 flex items-start gap-2 text-[#B45309]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Patient Allergy Advisory</p>
                  <p>{drawerRx.patientAllergies}</p>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-[#E5EDF1] p-3.5 space-y-1">
              <p className="font-semibold text-[#172B3A]">Clinical Instructions</p>
              <p className="text-[#64748B] leading-relaxed">
                {drawerRx.instructions || 'Take orally with water as directed by physician.'}
              </p>
            </div>

            {drawerRx.receiptId && (
              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3.5 flex items-center gap-2 text-[#16A37A]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Dispensed on {drawerRx.dispensedAt} &middot; Batch {drawerRx.dispensedBatch} &middot; Receipt{' '}
                  <strong className="font-mono">{drawerRx.receiptId}</strong>
                </span>
              </div>
            )}
          </div>
        )}
      </AdminDrawer>

      {/* Patient Safety & Allergies Drawer */}
      <AdminDrawer
        isOpen={Boolean(patientDrawerRx)}
        onClose={() => setPatientDrawerRx(null)}
        title={patientDrawerRx?.patientName || 'Patient Profile'}
        subtitle={`MRN: ${patientDrawerRx?.patientId || ''} · Pharmacy Clinical Safety View`}
      >
        {patientDrawerRx && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-3.5">
              <div>
                <p className="text-[#64748B]">Age / Gender</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">
                  {patientDrawerRx.patientAge ?? '--'} yrs / {patientDrawerRx.patientGender || '--'}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Blood Group</p>
                <p className="font-semibold text-[#147F80] mt-0.5">
                  {patientDrawerRx.patientBloodGroup || '--'}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Ordering Dept</p>
                <p className="font-semibold text-[#172B3A] mt-0.5 truncate">
                  {patientDrawerRx.doctorDepartment}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E5EDF1] p-3.5 space-y-1.5">
              <p className="font-semibold text-[#172B3A]">Known Drug &amp; Food Allergies</p>
              <p className="text-[#64748B]">
                {patientDrawerRx.patient?.allergies || 'No known drug allergies recorded.'}
              </p>
            </div>

            <div className="rounded-xl border border-[#E5EDF1] p-3.5 space-y-1.5">
              <p className="font-semibold text-[#172B3A]">Existing Medical Conditions</p>
              <p className="text-[#64748B]">
                {patientDrawerRx.patient?.medicalConditions || 'No chronic conditions logged.'}
              </p>
            </div>
          </div>
        )}
      </AdminDrawer>
    </div>
  );
}
