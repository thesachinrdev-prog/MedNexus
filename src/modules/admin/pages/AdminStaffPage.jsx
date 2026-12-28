import React, { useState, useMemo, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import dayjs from 'dayjs';
import {
  Plus,
  Search,
  X,
  Eye,
  Edit3,
  Trash2,
  Phone,
  Clock,
  Building2,
  Download,
  RotateCcw,
  LayoutGrid,
  List,
  BarChart3,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import DataTable from '../../../components/tables/DataTable';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import EmptyState from '../../../components/common/EmptyState';
import { AdminPage } from '../components/AdminUI';
import { exportToCSV } from '../../../utils/csvExport';
import { EASE_OUT } from '../../../utils/motion';

import StaffDetailDrawer from '../components/staff/StaffDetailDrawer';
import StaffFormModal from '../components/staff/StaffFormModal';
import StaffWorkforceTab from '../components/staff/StaffWorkforceTab';
import StaffShiftTimelineRail from '../components/staff/StaffShiftTimelineRail';

const STAFF_ROLES = [
  'Head Nurse',
  'ICU Nurse',
  'Staff Nurse',
  'Lab Technician',
  'Pharmacist',
  'Receptionist',
  'OT Technician',
  'Radiology Tech',
  'Biomedical',
  'Billing Desk',
];

const STAFF_STATUSES = ['On Duty', 'In Shift', 'Available', 'On Leave'];

const ROLE_FAMILIES = [
  { id: 'All', label: 'All Units' },
  { id: 'Nursing', label: 'Nursing Teams' },
  { id: 'Diagnostics', label: 'Diagnostics & Lab' },
  { id: 'Pharmacy', label: 'Pharmacy' },
  { id: 'FrontDesk', label: 'Front Desk & Billing' },
  { id: 'Technical', label: 'OT & Biomedical' },
];

function getRoleFamily(role = '') {
  const r = String(role).toLowerCase();
  if (r.includes('nurse')) return 'Nursing';
  if (r.includes('lab') || r.includes('radiology')) return 'Diagnostics';
  if (r.includes('pharmacist')) return 'Pharmacy';
  if (r.includes('reception') || r.includes('billing')) return 'FrontDesk';
  return 'Technical';
}

function getRoleBadgeStyle(role = '') {
  const fam = getRoleFamily(role);
  if (fam === 'Nursing') return 'bg-[#F0FDFA] border-[#CCFBF1] text-[#0F766E]';
  if (fam === 'Diagnostics') return 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]';
  if (fam === 'Pharmacy') return 'bg-[#ECFDF5] border-[#A7F3D0] text-[#15803D]';
  if (fam === 'FrontDesk') return 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]';
  return 'bg-[#F8FAFC] border-[#E5EDF1] text-[#334758]';
}

export default function AdminStaffPage() {
  const shouldReduceMotion = useReducedMotion();
  const searchInputRef = useRef(null);

  const {
    staff,
    departments,
    patients = [],
    pharmacyTransactions = [],
    activities = [],
    addStaff,
    updateStaff,
    deleteStaff,
    addToast,
  } = useHospital();

  const [activeView, setActiveView] = useState('units');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [roleFamily, setRoleFamily] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [viewStaffId, setViewStaffId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const summary = useMemo(() => {
    const total = staff.length;
    const onDuty = staff.filter((s) => s.status === 'On Duty').length;
    const inShift = staff.filter((s) => s.status === 'In Shift').length;
    const available = staff.filter((s) => s.status === 'Available').length;
    const onLeave = staff.filter((s) => s.status === 'On Leave').length;
    const departmentsCount = new Set(staff.map((s) => s.department).filter(Boolean)).size;

    return {
      total,
      onDuty,
      inShift,
      available,
      onLeave,
      onDutyAndShift: onDuty + inShift,
      departmentsCount,
    };
  }, [staff]);

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((s) => {
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        (s.employeeCode || '').toLowerCase().includes(q) ||
        s.designation.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        (s.phone || '').toLowerCase().includes(q);
      const matchesDept = deptFilter === 'All' || s.department === deptFilter;
      const matchesFamily = roleFamily === 'All' || getRoleFamily(s.role) === roleFamily;
      const matchesRole = roleFilter === 'All' || s.role === roleFilter;
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
      return matchesSearch && matchesDept && matchesFamily && matchesRole && matchesStatus;
    });
  }, [staff, search, deptFilter, roleFamily, roleFilter, statusFilter]);

  const staffByDepartment = useMemo(() => {
    const map = {};
    filteredStaff.forEach((m) => {
      const dept = m.department || 'General Medicine';
      if (!map[dept]) map[dept] = [];
      map[dept].push(m);
    });
    return Object.entries(map).sort((a, b) => b[1].length - a[1].length);
  }, [filteredStaff]);

  const hasFilters =
    Boolean(search) ||
    deptFilter !== 'All' ||
    roleFamily !== 'All' ||
    roleFilter !== 'All' ||
    statusFilter !== 'All';

  const resetFilters = () => {
    setSearch('');
    setDeptFilter('All');
    setRoleFamily('All');
    setRoleFilter('All');
    setStatusFilter('All');
  };

  const handleExportCSV = () => {
    exportToCSV(
      `mednexus-staff-directory-${dayjs().format('YYYY-MM-DD')}`,
      [
        { label: 'Staff ID', accessor: 'id' },
        { label: 'Employee Code', accessor: 'employeeCode' },
        { label: 'Full Name', accessor: 'name' },
        { label: 'Designation', accessor: 'designation' },
        { label: 'Role', accessor: 'role' },
        { label: 'Department', accessor: 'department' },
        { label: 'Shift', accessor: 'shift' },
        { label: 'Phone', accessor: 'phone' },
        { label: 'Email', accessor: 'email' },
        { label: 'Status', accessor: 'status' },
      ],
      filteredStaff
    );
    addToast(`Exported ${filteredStaff.length} staff records to CSV.`, 'success', 'CSV Exported');
  };

  const handleSaveStaff = (values, editId) => {
    if (editId) {
      updateStaff(editId, values);
    } else {
      addStaff(values);
    }
    setFormOpen(false);
    setEditingStaff(null);
  };

  const cycleAvailability = (member) => {
    const nextIdx = (STAFF_STATUSES.indexOf(member.status) + 1) % STAFF_STATUSES.length;
    updateStaff(member.id, { status: STAFF_STATUSES[nextIdx] });
  };

  const viewStaff = useMemo(
    () => staff.find((s) => s.id === viewStaffId) || null,
    [staff, viewStaffId]
  );

  const viewStaffContext = useMemo(() => {
    if (!viewStaff) return { assignedCount: 0, recentRecords: [] };
    const assignedCount = patients.filter((p) => p.assignedNurseId === viewStaff.id).length;
    const shortName = viewStaff.name.replace(/^Sr\.\s+/i, '').toLowerCase();

    const txRecords = pharmacyTransactions
      .filter((t) => String(t.handledBy || '').toLowerCase().includes(shortName.split(' ')[0]))
      .slice(0, 3)
      .map((t) => ({
        id: `tx-${t.id}`,
        title: `${t.type}: ${t.medicineName}`,
        subtitle: `${t.party} · Qty ${t.quantity}`,
        meta: t.date,
      }));

    const actRecords = activities
      .filter((a) => String(a.detail || '').toLowerCase().includes(shortName.split(' ')[0]))
      .slice(0, 3)
      .map((a) => ({
        id: `act-${a.id}`,
        title: a.title,
        subtitle: a.detail,
        meta: a.timestamp || 'Recent',
      }));

    return {
      assignedCount,
      recentRecords: [...txRecords, ...actRecords].slice(0, 4),
    };
  }, [viewStaff, patients, pharmacyTransactions, activities]);

  const columns = [
    {
      key: 'name',
      label: 'Employee',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-3 min-w-[215px]">
          <Avatar name={r.name} src={r.photo} size="sm" />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#172B3A] truncate">{r.name}</p>
            <p className="text-[11px] text-[#64748B] truncate">{r.designation}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'id',
      label: 'ID & Code',
      sortable: true,
      render: (r) => (
        <div>
          <span className="font-mono text-[11.5px] font-semibold text-[#147F80]">{r.id}</span>
          <p className="text-[10.5px] font-mono text-[#64748B]">{r.employeeCode}</p>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (r) => (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${getRoleBadgeStyle(
            r.role
          )}`}
        >
          {r.role}
        </span>
      ),
    },
    { key: 'department', label: 'Department', sortable: true },
    {
      key: 'phone',
      label: 'Contact',
      render: (r) => (
        <span className="text-xs text-[#64748B] tabular-nums whitespace-nowrap">{r.phone}</span>
      ),
    },
    {
      key: 'shift',
      label: 'Shift Window',
      render: (r) => <span className="text-xs text-[#64748B] whitespace-nowrap">{r.shift}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => (
        <div onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => cycleAvailability(r)}
            title="Click to cycle status"
          >
            <Badge status={r.status} />
          </button>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setViewStaffId(r.id)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
            title="Inspect Profile Drawer"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingStaff(r);
              setFormOpen(true);
            }}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F6F9]"
            title="Edit Staff"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC5353] hover:bg-[#FEF2F2]"
            title="Remove Staff"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const coverageSegments = [
    { id: 'On Duty', label: 'On Duty', count: summary.onDuty, color: '#16A37A' },
    { id: 'In Shift', label: 'In Shift', count: summary.inShift, color: '#147F80' },
    { id: 'Available', label: 'Available', count: summary.available, color: '#4285C5' },
    { id: 'On Leave', label: 'On Leave', count: summary.onLeave, color: '#D97706' },
  ];

  return (
    <AdminPage>
      {/* 1. Open Editorial Workforce Operations Header */}
      <header className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#147F80]">
              <span>MedNexus Operations</span>
              <span className="text-[#CBD5E1]">/</span>
              <span className="text-[#64748B]">Hospital Workforce &amp; Shifts</span>
            </div>
            <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.032em] leading-[1.1] text-[#172B3A]">
              Staff Management
            </h1>
            <p className="text-[14px] text-[#64748B] max-w-2xl leading-relaxed">
              Department unit deployment, 24-hour shift roster windows, nursing supervision, and allied healthcare personnel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCSV}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white hover:bg-[#FAFCFD] border border-[#E5EDF1] text-xs font-medium text-[#172B3A] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Export Roster</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingStaff(null);
                setFormOpen(true);
              }}
              className="h-9 inline-flex items-center gap-1.5 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] active:scale-[0.99] text-xs font-semibold text-white shadow-[0_2px_6px_rgba(20,127,128,0.25)] transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Staff Member</span>
            </button>
          </div>
        </div>

        {/* 2. Proportional Workforce Coverage & Role-Family Band (Distinct from KPI Boxes) */}
        <div className="bg-white rounded-xl border border-[#E5EDF1] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="text-[22px] font-semibold tracking-[-0.025em] text-[#172B3A] tabular-nums">
                {summary.total}{' '}
                <span className="text-xs font-medium text-[#64748B]">Personnel</span>
              </span>
              <span className="text-[#CBD5E1]">&middot;</span>
              <span className="text-xs text-[#64748B]">
                <strong className="text-[#16A37A] tabular-nums">{summary.onDutyAndShift}</strong> on active shift
              </span>
              <span className="text-[#CBD5E1]">&middot;</span>
              <span className="text-xs text-[#64748B]">
                <strong className="text-[#172B3A] tabular-nums">{summary.departmentsCount}</strong> units covered
              </span>
            </div>

            {/* Interactive Status Legend Segments */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {coverageSegments.map((seg) => {
                const active = statusFilter === seg.id;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => setStatusFilter(active ? 'All' : seg.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors ${
                      active
                        ? 'bg-[#172B3A] border-[#172B3A] text-white font-semibold'
                        : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#172B3A] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span>{seg.label}</span>
                    <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-[#5EEAD4]' : 'text-[#64748B]'}`}>
                      {seg.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stacked Workforce Status Ratio Bar */}
          <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#F1F5F7]">
            {coverageSegments.map((seg) => {
              const pct = summary.total ? (seg.count / summary.total) * 100 : 0;
              return (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => setStatusFilter(statusFilter === seg.id ? 'All' : seg.id)}
                  title={`${seg.label}: ${seg.count}`}
                  style={{ width: `${pct}%`, backgroundColor: seg.color }}
                  className="h-full transition-opacity hover:opacity-85"
                />
              );
            })}
          </div>

          {/* Role Family Filter Rail + Operational View Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-[#F1F5F7]">
            <div className="flex flex-wrap items-center gap-1.5">
              {ROLE_FAMILIES.map((fam) => {
                const active = roleFamily === fam.id;
                return (
                  <button
                    key={fam.id}
                    type="button"
                    onClick={() => {
                      setRoleFamily(fam.id);
                      setRoleFilter('All');
                    }}
                    className={`h-7 px-2.5 rounded-md text-[11.5px] font-medium transition-colors ${
                      active
                        ? 'bg-[#147F80] text-white font-semibold'
                        : 'text-[#64748B] hover:text-[#172B3A] hover:bg-[#F7F9FA]'
                    }`}
                  >
                    {fam.label}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] p-0.5 text-xs shrink-0 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setActiveView('units')}
                className={`px-2.5 py-1 rounded-md font-medium inline-flex items-center gap-1.5 transition-colors ${
                  activeView === 'units'
                    ? 'bg-white text-[#172B3A] shadow-sm font-semibold'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#147F80]" />
                Unit Deployment
              </button>
              <button
                type="button"
                onClick={() => setActiveView('table')}
                className={`px-2.5 py-1 rounded-md font-medium inline-flex items-center gap-1.5 transition-colors ${
                  activeView === 'table'
                    ? 'bg-white text-[#172B3A] shadow-sm font-semibold'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                <List className="w-3.5 h-3.5 text-[#147F80]" />
                Roster Table
              </button>
              <button
                type="button"
                onClick={() => setActiveView('analytics')}
                className={`px-2.5 py-1 rounded-md font-medium inline-flex items-center gap-1.5 transition-colors ${
                  activeView === 'analytics'
                    ? 'bg-white text-[#172B3A] shadow-sm font-semibold'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5 text-[#147F80]" />
                Shift Analytics
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 3. Workspace Views */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeView}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
        >
          {activeView === 'analytics' ? (
            <StaffWorkforceTab
              staff={staff}
              departments={departments}
              onSelectStaff={(m) => setViewStaffId(m.id)}
            />
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* Left 8 Cols: Search Bar + Unit Deployment Board OR Roster Table */}
              <div className="xl:col-span-8 space-y-4 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search name, code (MN-NR-104), designation, or department..."
                      className="w-full h-9 pl-8 pr-7 text-xs bg-white border border-[#E5EDF1] hover:border-[#CBD5E1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 placeholder:text-[#94A3B8]"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        aria-label="Clear search"
                        className="p-0.5 text-[#94A3B8] hover:text-[#172B3A] absolute right-2 top-1/2 -translate-y-1/2"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <select
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    aria-label="Filter by department"
                    className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                  >
                    <option value="All">All Departments</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    aria-label="Filter by specific role"
                    className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                  >
                    <option value="All">All Functional Roles</option>
                    {STAFF_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>

                  {hasFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="h-9 px-3 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-xs font-semibold text-[#147F80] inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  )}
                </div>

                {activeView === 'table' ? (
                  <DataTable
                    columns={columns}
                    data={filteredStaff}
                    pageSize={10}
                    onRowClick={(r) => setViewStaffId(r.id)}
                    emptyTitle="No matching staff members"
                    emptyDescription="Adjust department, role family, or availability filter."
                    emptyActionLabel="Add Staff Member"
                    onEmptyAction={() => {
                      setEditingStaff(null);
                      setFormOpen(true);
                    }}
                  />
                ) : filteredStaff.length === 0 ? (
                  <div className="bg-white rounded-xl border border-[#E5EDF1] p-6">
                    <EmptyState
                      title="No matching personnel"
                      description="Clear active filters or register a new employee."
                      actionLabel="Reset Filters"
                      onAction={resetFilters}
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {staffByDepartment.map(([deptName, members]) => {
                      const activeCount = members.filter((m) => m.status !== 'On Leave').length;
                      return (
                        <section
                          key={deptName}
                          className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden"
                        >
                          {/* Unit Header */}
                          <div className="px-4 sm:px-5 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-[#147F80] shrink-0" />
                              <h2 className="text-[13.5px] font-semibold text-[#172B3A]">
                                {deptName}
                              </h2>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-mono text-[11px] font-semibold text-[#147F80] tabular-nums">
                                {activeCount}/{members.length} Active
                              </span>
                            </div>
                          </div>

                          {/* Personnel Operational Strips */}
                          <div className="divide-y divide-[#F1F5F7]">
                            {members.map((m) => (
                              <div
                                key={m.id}
                                onClick={() => setViewStaffId(m.id)}
                                className="group px-4 sm:px-5 py-3.5 hover:bg-[#FAFCFD] transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >
                                <div className="flex items-start sm:items-center gap-3 min-w-0">
                                  <Avatar name={m.name} src={m.photo} size="sm" />
                                  <div className="min-w-0 space-y-0.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <p className="text-[13.5px] font-semibold text-[#172B3A] group-hover:text-[#147F80] transition-colors truncate">
                                        {m.name}
                                      </p>
                                      <span className="font-mono text-[10.5px] font-semibold text-[#64748B]">
                                        {m.employeeCode || m.id}
                                      </span>
                                      <span
                                        className={`px-2 py-0.2 rounded border text-[10.5px] font-semibold ${getRoleBadgeStyle(
                                          m.role
                                        )}`}
                                      >
                                        {m.role}
                                      </span>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] text-[#64748B]">
                                      <span className="truncate">{m.designation}</span>
                                      <span className="hidden sm:inline text-[#CBD5E1]">&middot;</span>
                                      <span className="inline-flex items-center gap-1">
                                        <Clock className="w-3 h-3 text-[#147F80]" />
                                        {m.shift}
                                      </span>
                                      <span className="hidden sm:inline text-[#CBD5E1]">&middot;</span>
                                      <span className="inline-flex items-center gap-1 tabular-nums">
                                        <Phone className="w-3 h-3 text-[#94A3B8]" />
                                        {m.phone}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div
                                  className="flex items-center gap-2 shrink-0"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    onClick={() => cycleAvailability(m)}
                                    title="Click to cycle shift status"
                                    className="cursor-pointer"
                                  >
                                    <Badge status={m.status} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingStaff(m);
                                      setFormOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7]"
                                    title="Edit Staff"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteTarget(m)}
                                    className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC5353] hover:bg-[#FEF2F2]"
                                    title="Remove Staff"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right 4 Cols: 24h Shift Coverage Windows & Leave Watch */}
              <div className="xl:col-span-4 min-w-0">
                <StaffShiftTimelineRail
                  staff={staff}
                  onSelectStaff={(m) => setViewStaffId(m.id)}
                  onSelectLeaveFilter={() => {
                    setRoleFamily('All');
                    setStatusFilter(statusFilter === 'On Leave' ? 'All' : 'On Leave');
                  }}
                />
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Staff Detail Slide-over Drawer */}
      <StaffDetailDrawer
        staffMember={viewStaff}
        onClose={() => setViewStaffId(null)}
        onStatusChange={(id, status) => updateStaff(id, { status })}
        onEdit={(target) => {
          setViewStaffId(null);
          setEditingStaff(target);
          setFormOpen(true);
        }}
        assignedPatientsCount={viewStaffContext.assignedCount}
        recentRecords={viewStaffContext.recentRecords}
      />

      {/* Add / Edit Staff Modal */}
      <StaffFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingStaff(null);
        }}
        initialData={editingStaff}
        staff={staff}
        departments={departments}
        staffRoles={STAFF_ROLES}
        staffStatuses={STAFF_STATUSES}
        onSave={handleSaveStaff}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteStaff(deleteTarget.id);
          setDeleteTarget(null);
        }}
        title="Remove Staff Member"
        message={`Remove ${deleteTarget?.name || ''} (${deleteTarget?.id || ''}) from the active employee directory?`}
        confirmLabel="Remove"
      />
    </AdminPage>
  );
}
