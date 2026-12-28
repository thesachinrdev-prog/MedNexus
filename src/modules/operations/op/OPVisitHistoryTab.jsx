import React, { useMemo, useState } from 'react';
import { Eye, ReceiptIndianRupee } from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import DataTable from '../../../components/tables/DataTable';
import { formatDate } from '../../../utils/formatters';
import OperationsFilterBar from '../components/OperationsFilterBar';

/**
 * Outpatient Visit History ledger covering previous consultations, diagnoses,
 * prescriptions, billing status, and follow-up schedules.
 */
export default function OPVisitHistoryTab({
  opVisits = [],
  departments = [],
  getPatientById,
  getDoctorById,
  onInspectVisit,
  onBillVisit,
}) {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredVisits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return opVisits.filter((v) => {
      const pat = getPatientById(v.patientId);
      const doc = getDoctorById(v.doctorId);
      const matchesDept = deptFilter === 'All' || v.department === deptFilter;
      const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
      const matchesSearch =
        !q ||
        v.opNumber.toLowerCase().includes(q) ||
        v.patientId.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        (doc?.name || '').toLowerCase().includes(q) ||
        (v.diagnosis || '').toLowerCase().includes(q);
      return matchesDept && matchesStatus && matchesSearch;
    });
  }, [opVisits, search, deptFilter, statusFilter, getPatientById, getDoctorById]);

  const columns = [
    {
      key: 'opNumber',
      label: 'OP Token',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-semibold bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1] px-2 py-0.5 rounded">
          {r.opNumber}
        </span>
      ),
    },
    {
      key: 'patientId',
      label: 'Patient',
      sortable: true,
      sortValue: (r) => getPatientById(r.patientId)?.fullName || r.patientId,
      render: (r) => {
        const pat = getPatientById(r.patientId);
        return (
          <div className="flex items-center gap-2.5 min-w-[160px]">
            <Avatar name={pat?.fullName || r.patientId} src={pat?.photo} size="xs" />
            <div>
              <p className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</p>
              <p className="text-[11px] font-mono text-[#64748B]">{r.patientId}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'doctorId',
      label: 'Physician & Dept',
      render: (r) => (
        <div>
          <p className="text-xs font-semibold text-[#172B3A]">{getDoctorById(r.doctorId)?.name}</p>
          <p className="text-[11px] text-[#64748B]">{r.department}</p>
        </div>
      ),
    },
    {
      key: 'visitDate',
      label: 'Visit & Follow-up',
      sortable: true,
      render: (r) => (
        <div className="text-xs tabular-nums whitespace-nowrap">
          <p className="font-medium text-[#172B3A]">{formatDate(r.visitDate)}</p>
          <p className="text-[11px] text-[#64748B]">
            F/U: {r.followUpDate ? formatDate(r.followUpDate) : 'Not set'}
          </p>
        </div>
      ),
    },
    {
      key: 'diagnosis',
      label: 'Diagnosis & Rx',
      render: (r) => (
        <div className="max-w-[230px]">
          <p className="text-xs font-semibold text-[#172B3A] truncate">
            {r.diagnosis || 'Pending evaluation'}
          </p>
          <p className="text-[11px] text-[#64748B] truncate">{r.prescription || 'No Rx issued'}</p>
        </div>
      ),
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
            onClick={() => onInspectVisit(r)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
            title="Inspect OP Record"
          >
            <Eye className="w-4 h-4" />
          </button>
          {!r.billedInvoiceId && (
            <button
              type="button"
              onClick={() => onBillVisit(r.id)}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#16A37A] hover:bg-[#ECFDF5]"
              title="Generate OP Bill"
            >
              <ReceiptIndianRupee className="w-4 h-4" />
            </button>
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
        searchPlaceholder="Search OP token, patient, doctor, or diagnosis..."
        matchingCount={filteredVisits.length}
        totalCount={opVisits.length}
        hasActiveFilters={Boolean(search) || deptFilter !== 'All' || statusFilter !== 'All'}
        onReset={() => {
          setSearch('');
          setDeptFilter('All');
          setStatusFilter('All');
        }}
      >
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter visits by status"
          className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
        >
          <option value="All">All Statuses</option>
          <option value="Completed">Completed</option>
          <option value="Waiting">Waiting</option>
          <option value="Called">Called</option>
          <option value="In Consultation">In Consultation</option>
          <option value="Referred">Referred</option>
          <option value="Pending">Pending</option>
        </select>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label="Filter visits by department"
          className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
        >
          <option value="All">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>
      </OperationsFilterBar>

      <DataTable
        columns={columns}
        data={filteredVisits}
        pageSize={10}
        onRowClick={(r) => onInspectVisit(r)}
      />
    </div>
  );
}
