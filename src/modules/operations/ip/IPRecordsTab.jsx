import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Eye,
  LogOut,
  ReceiptIndianRupee,
} from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import DataTable from '../../../components/tables/DataTable';
import { formatDate } from '../../../utils/formatters';
import { computeLengthOfStayDays } from '../../../utils/bedManagement';
import OperationsFilterBar from '../components/OperationsFilterBar';

/**
 * Searchable, sortable, filterable Inpatient Directory presenting stay duration,
 * bed assignment, attending physician, expected discharge, and stay actions.
 */
export default function IPRecordsTab({
  admissions = [],
  wards = [],
  getPatientById,
  getDoctorById,
  initialStatusFilter = 'All',
  onInspectStay,
  onSyncBill,
  onOpenTransfer,
  onOpenDischarge,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [wardFilter, setWardFilter] = useState('All');

  const filteredAdmissions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return admissions.filter((adm) => {
      const pat = getPatientById(adm.patientId);
      const doc = getDoctorById(adm.doctorId);
      const matchesStatus =
        statusFilter === 'All'
          ? true
          : statusFilter === 'ActiveGroup'
          ? adm.status !== 'Discharged'
          : adm.status === statusFilter;
      const matchesWard = wardFilter === 'All' || adm.ward === wardFilter;
      const matchesSearch =
        !q ||
        adm.id.toLowerCase().includes(q) ||
        adm.patientId.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        (doc?.name || '').toLowerCase().includes(q) ||
        (adm.bedNumber || '').toLowerCase().includes(q) ||
        (adm.diagnosis || '').toLowerCase().includes(q);
      return matchesStatus && matchesWard && matchesSearch;
    });
  }, [admissions, search, statusFilter, wardFilter, getPatientById, getDoctorById]);

  const columns = [
    {
      key: 'id',
      label: 'Admission ID',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-semibold bg-[#F7F9FA] border border-[#E5EDF1] text-[#172B3A] px-2 py-0.5 rounded">
          {r.id}
        </span>
      ),
    },
    {
      key: 'patientId',
      label: 'Inpatient',
      sortable: true,
      sortValue: (r) => getPatientById(r.patientId)?.fullName || r.patientId,
      render: (r) => {
        const pat = getPatientById(r.patientId);
        return (
          <div className="flex items-center gap-2.5 min-w-[165px]">
            <Avatar name={pat?.fullName || r.patientId} src={pat?.photo} size="xs" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#172B3A] truncate">
                {pat?.fullName || r.patientId}
              </p>
              <p className="text-[11px] text-[#64748B] truncate max-w-[190px]">
                {r.diagnosis}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'ward',
      label: 'Ward & Bed',
      sortable: true,
      render: (r) => (
        <div>
          <p className="text-xs font-semibold text-[#172B3A]">{r.ward}</p>
          <p className="text-[11px] font-mono text-[#147F80]">
            Bed {r.bedNumber} &middot; Rm {r.roomNumber}
          </p>
        </div>
      ),
    },
    {
      key: 'doctorId',
      label: 'Assigned Physician',
      sortable: true,
      sortValue: (r) => getDoctorById(r.doctorId)?.name || r.doctorId,
      render: (r) => (
        <div>
          <p className="text-xs font-semibold text-[#172B3A]">
            {getDoctorById(r.doctorId)?.name || r.doctorId}
          </p>
          <p className="text-[11px] text-[#64748B]">{r.department}</p>
        </div>
      ),
    },
    {
      key: 'admissionDate',
      label: 'Admitted & LOS',
      sortable: true,
      render: (r) => {
        const los = computeLengthOfStayDays(r.admissionDate, r.actualDischargeDate);
        return (
          <div className="text-xs whitespace-nowrap tabular-nums">
            <p className="font-medium text-[#172B3A]">
              {formatDate(r.admissionDate)} &middot;{' '}
              <span className="font-semibold text-[#147F80]">{los}d</span>
            </p>
            <p className="text-[11px] text-[#64748B]">
              {r.actualDischargeDate
                ? `Out: ${formatDate(r.actualDischargeDate)}`
                : `Exp Out: ${formatDate(r.expectedDischargeDate)}`}
            </p>
          </div>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <Badge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => onInspectStay(r)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
            title="Open Patient Stay Workspace"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSyncBill(r.id)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#16A37A] hover:bg-[#ECFDF5]"
            title="Sync Bed Charges to IP Bill"
          >
            <ReceiptIndianRupee className="w-4 h-4" />
          </button>
          {r.status !== 'Discharged' && (
            <>
              <button
                type="button"
                onClick={() => onOpenTransfer(r)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
                title="Transfer Ward / Bed"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenDischarge(r)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#16A37A] hover:bg-[#ECFDF5]"
                title="Discharge Management"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <OperationsFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search admission ID, inpatient, doctor, bed #, or diagnosis..."
        matchingCount={filteredAdmissions.length}
        totalCount={admissions.length}
        hasActiveFilters={Boolean(search) || statusFilter !== 'All' || wardFilter !== 'All'}
        onReset={() => {
          setSearch('');
          setStatusFilter('All');
          setWardFilter('All');
        }}
      >
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter admissions by status"
          className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
        >
          <option value="All">All Statuses</option>
          <option value="ActiveGroup">Active Inpatients</option>
          <option value="Admitted">Admitted</option>
          <option value="Under Treatment">Under Treatment</option>
          <option value="Ready for Discharge">Ready for Discharge</option>
          <option value="Discharged">Discharged</option>
        </select>

        <select
          value={wardFilter}
          onChange={(e) => setWardFilter(e.target.value)}
          aria-label="Filter admissions by ward"
          className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
        >
          <option value="All">All Wards</option>
          {wards.map((w) => (
            <option key={w.id} value={w.name}>
              {w.name}
            </option>
          ))}
        </select>
      </OperationsFilterBar>

      <DataTable
        columns={columns}
        data={filteredAdmissions}
        pageSize={10}
        onRowClick={(r) => onInspectStay(r)}
      />
    </div>
  );
}
