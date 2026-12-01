import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  UserPlus,
  Search,
  Eye,
  Edit3,
  Trash2,
  Filter,
  Download,
  RotateCcw,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import PatientFormModal from '../../components/forms/PatientFormModal';
import { calculateAge, formatDate } from '../../utils/formatters';
import { exportToCSV } from '../../utils/csvExport';

const BLOOD_GROUPS = ['All', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function PatientsPage() {
  const navigate = useNavigate();
  const { patients, deletePatient } = useHospital();

  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState('All');
  const [bloodFilter, setBloodFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [customDate, setCustomDate] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      const matchesSearch =
        !q ||
        p.fullName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        (p.email || '').toLowerCase().includes(q);
      const matchesGender = genderFilter === 'All' || p.gender === genderFilter;
      const matchesBlood = bloodFilter === 'All' || p.bloodGroup === bloodFilter;

      let matchesDate = true;
      if (dateFilter === 'Today') {
        matchesDate = p.registrationDate === dayjs().format('YYYY-MM-DD');
      } else if (dateFilter === 'Last7') {
        matchesDate = dayjs().diff(dayjs(p.registrationDate), 'day') <= 7;
      } else if (dateFilter === 'Last30') {
        matchesDate = dayjs().diff(dayjs(p.registrationDate), 'day') <= 30;
      } else if (dateFilter === 'Custom' && customDate) {
        matchesDate = p.registrationDate === customDate;
      }

      return matchesSearch && matchesGender && matchesBlood && matchesDate;
    });
  }, [patients, search, genderFilter, bloodFilter, dateFilter, customDate]);

  const resetFilters = () => {
    setSearch('');
    setGenderFilter('All');
    setBloodFilter('All');
    setDateFilter('All');
    setCustomDate('');
  };

  const handleExport = () => {
    exportToCSV(
      `mednexus-patients-${dayjs().format('YYYY-MM-DD')}`,
      [
        { label: 'Patient ID', accessor: 'id' },
        { label: 'Full Name', accessor: 'fullName' },
        { label: 'Age', accessor: (r) => calculateAge(r.dob) },
        { label: 'Gender', accessor: 'gender' },
        { label: 'Blood Group', accessor: 'bloodGroup' },
        { label: 'Phone', accessor: 'phone' },
        { label: 'Registration Date', accessor: 'registrationDate' },
        { label: 'Status', accessor: 'status' },
      ],
      filteredPatients
    );
  };

  const columns = [
    {
      key: 'id',
      label: 'Patient ID',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-navy-900 bg-slate-100 px-2 py-0.5 rounded">
          {row.id}
        </span>
      ),
    },
    {
      key: 'fullName',
      label: 'Patient Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[180px]">
          <Avatar name={row.fullName} size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink-primary truncate">{row.fullName}</p>
            <p className="text-[11px] text-slate-500 truncate">{row.email || 'No email'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'age',
      label: 'Age / Gender',
      sortable: true,
      sortValue: (r) => calculateAge(r.dob),
      render: (row) => (
        <span className="text-xs text-slate-700 whitespace-nowrap">
          {calculateAge(row.dob)} yrs · {row.gender}
        </span>
      ),
    },
    {
      key: 'phone',
      label: 'Contact Number',
      render: (row) => <span className="text-xs text-slate-700 whitespace-nowrap">{row.phone}</span>,
    },
    {
      key: 'bloodGroup',
      label: 'Blood Group',
      sortable: true,
      render: (row) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200/80 text-xs font-semibold">
          {row.bloodGroup}
        </span>
      ),
    },
    {
      key: 'registrationDate',
      label: 'Registered',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-slate-600 whitespace-nowrap">{formatDate(row.registrationDate)}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <Badge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => navigate(`/patients/${row.id}`)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50 transition-colors"
            title="View Profile"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingPatient(row);
              setFormOpen(true);
            }}
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
            title="Edit Patient"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Delete Patient"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Patient Management"
        subtitle={`Centralized patient directory with ${patients.length} registered clinical profiles.`}
        actions={
          <>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-ink-primary bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingPatient(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Register Patient
            </button>
          </>
        }
      />

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-card flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by patient name, ID (PAT-1001), phone, or email..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50/70 focus:bg-white focus:outline-none focus:border-teal-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>

          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
          >
            <option value="All">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={bloodFilter}
            onChange={(e) => setBloodFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
          >
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg === 'All' ? 'All Blood Groups' : `Blood: ${bg}`}
              </option>
            ))}
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
          >
            <option value="All">All Registration Dates</option>
            <option value="Today">Registered Today</option>
            <option value="Last7">Last 7 Days</option>
            <option value="Last30">Last 30 Days</option>
            <option value="Custom">Specific Date</option>
          </select>

          {dateFilter === 'Custom' && (
            <input
              type="date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            />
          )}

          {(search || genderFilter !== 'All' || bloodFilter !== 'All' || dateFilter !== 'All') && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-ink-primary bg-slate-100 hover:bg-slate-200/70 rounded-lg"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Patient DataTable */}
      <DataTable
        columns={columns}
        data={filteredPatients}
        pageSize={8}
        onRowClick={(row) => navigate(`/patients/${row.id}`)}
        emptyTitle="No patients match your criteria"
        emptyDescription="Clear filters or register a new patient to get started."
        emptyActionLabel="Register Patient"
        onEmptyAction={() => {
          setEditingPatient(null);
          setFormOpen(true);
        }}
      />

      <PatientFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingPatient(null);
        }}
        initialData={editingPatient}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deletePatient(deleteTarget.id)}
        title="Delete Patient Record"
        message={`Are you sure you want to remove ${deleteTarget?.fullName} (${deleteTarget?.id})? Any bed assigned to this patient will be released.`}
        confirmLabel="Delete Patient"
      />
    </div>
  );
}

