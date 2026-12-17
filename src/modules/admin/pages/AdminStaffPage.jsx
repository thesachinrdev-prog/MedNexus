import React, { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  IdCard,
  Plus,
  Search,
  Eye,
  Edit3,
  Trash2,
  UserCheck,
  Clock,
  Users,
  Stethoscope,
  Phone,
  Mail,
  Building2,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import Button from '../../../components/common/Button';
import { AdminPage, MetricFilterRibbon } from '../components/AdminUI';
import { formatDate } from '../../../utils/formatters';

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

export default function AdminStaffPage() {
  const { staff, departments, addStaff, updateStaff, deleteStaff } = useHospital();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [viewStaff, setViewStaff] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const summary = useMemo(() => {
    const total = staff.length;
    const onDuty = staff.filter((s) => s.status === 'On Duty' || s.status === 'In Shift').length;
    const nursing = staff.filter((s) => s.role.toLowerCase().includes('nurse')).length;
    const onLeave = staff.filter((s) => s.status === 'On Leave').length;
    return { total, onDuty, nursing, onLeave };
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
        s.department.toLowerCase().includes(q);
      const matchesDept = deptFilter === 'All' || s.department === deptFilter;
      const matchesRole = roleFilter === 'All' || s.role === roleFilter;
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
      return matchesSearch && matchesDept && matchesRole && matchesStatus;
    });
  }, [staff, search, deptFilter, roleFilter, statusFilter]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (formOpen) {
      if (editingStaff) {
        reset({ ...editingStaff });
      } else {
        reset({
          name: '',
          designation: '',
          department: departments[0]?.name || 'General Medicine',
          role: 'Staff Nurse',
          shift: 'Day (08:00 AM – 04:00 PM)',
          phone: '',
          email: '',
          status: 'On Duty',
        });
      }
    }
  }, [formOpen, editingStaff, departments, reset]);

  const onSubmit = (values) => {
    if (editingStaff) {
      updateStaff(editingStaff.id, values);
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

  const columns = [
    {
      key: 'id',
      label: 'Employee ID',
      sortable: true,
      render: (r) => (
        <div>
          <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>
          <p className="text-[10.5px] font-mono text-[#64748B]">{r.employeeCode}</p>
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Staff Member',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2.5 min-w-[200px]">
          <Avatar name={r.name} size="sm" />
          <div>
            <p className="text-xs font-semibold text-[#172B3A]">{r.name}</p>
            <p className="text-[11px] text-[#64748B]">{r.designation}</p>
          </div>
        </div>
      ),
    },
    { key: 'department', label: 'Department', sortable: true, render: (r) => <span className="text-xs font-medium text-[#172B3A]">{r.department}</span> },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (r) => (
        <span className="px-2 py-0.5 rounded-md bg-[#F1F6F9] border border-[#E5EDF1] text-[11px] font-medium text-[#172B3A]">
          {r.role}
        </span>
      ),
    },
    { key: 'shift', label: 'Shift Roster', render: (r) => <span className="text-xs text-[#64748B] whitespace-nowrap">{r.shift}</span> },
    {
      key: 'status',
      label: 'Availability',
      sortable: true,
      render: (r) => (
        <button type="button" onClick={() => cycleAvailability(r)} title="Click to cycle status">
          <Badge status={r.status} />
        </button>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => setViewStaff(r)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
            title="View Profile"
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
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC5555] hover:bg-[#FEF2F2]"
            title="Remove Staff"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminPage>
      <PageHeader
        title="Staff & Workforce Directory"
        subtitle="Manage hospital nursing teams, allied diagnostics technicians, pharmacists, and front-desk personnel."
        actions={
          <Button
            size="sm"
            icon={Plus}
            onClick={() => {
              setEditingStaff(null);
              setFormOpen(true);
            }}
          >
            Add Staff Member
          </Button>
        }
      />

      {/* Interactive Shift Coverage Strip */}
      <MetricFilterRibbon
        activeId={statusFilter}
        onSelect={(val) => setStatusFilter(val)}
        items={[
          { id: 'All', label: 'Total Workforce', value: summary.total, meta: `${summary.nursing} nursing` },
          { id: 'On Duty', label: 'On Duty', value: staff.filter((s) => s.status === 'On Duty').length, meta: 'active shift', tone: 'success' },
          { id: 'In Shift', label: 'In Critical Shift', value: staff.filter((s) => s.status === 'In Shift').length, meta: 'ICU / OT' },
          { id: 'On Leave', label: 'On Leave', value: summary.onLeave, meta: 'backup covered', tone: summary.onLeave > 0 ? 'warning' : 'success' },
        ]}
      />

      {/* Filters */}
      <div className="bg-white rounded-[14px] border border-[#E5EDF1] p-4 shadow-card flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by employee name, ID, designation, or department..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFC] border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#147F80]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Roles</option>
            {STAFF_ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Statuses</option>
            {STAFF_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <DataTable
          columns={columns}
          data={filteredStaff}
          pageSize={8}
          emptyTitle="No matching staff members"
          emptyDescription="Try adjusting your department, role, or availability filter."
        />
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden grid grid-cols-1 gap-3">
        {filteredStaff.map((member) => (
          <div key={member.id} className="bg-white rounded-[14px] border border-[#E5EDF1] p-4 shadow-card space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Avatar name={member.name} size="sm" />
                <div>
                  <p className="text-sm font-semibold text-[#172B3A]">{member.name}</p>
                  <p className="text-xs text-[#64748B]">{member.designation}</p>
                </div>
              </div>
              <Badge status={member.status} />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-[#64748B] pt-2 border-t border-[#F1F6F9]">
              <span>Dept: <strong className="text-[#172B3A]">{member.department}</strong></span>
              <span>Role: <strong className="text-[#172B3A]">{member.role}</strong></span>
              <span className="col-span-2">Shift: <strong className="text-[#172B3A]">{member.shift}</strong></span>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F1F6F9]">
              <Button size="xs" variant="secondary" onClick={() => setViewStaff(member)}>Profile</Button>
              <Button size="xs" variant="ghost" onClick={() => { setEditingStaff(member); setFormOpen(true); }}>Edit</Button>
            </div>
          </div>
        ))}
      </div>

      {/* Staff Profile Modal */}
      <Modal
        isOpen={Boolean(viewStaff)}
        onClose={() => setViewStaff(null)}
        title="Staff Profile"
        subtitle={viewStaff ? `${viewStaff.id} · ${viewStaff.employeeCode}` : ''}
      >
        {viewStaff && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1]">
              <Avatar name={viewStaff.name} size="md" />
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-[#172B3A]">{viewStaff.name}</h3>
                <p className="text-xs text-[#64748B]">{viewStaff.designation}</p>
              </div>
              <Badge status={viewStaff.status} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl border border-[#E5EDF1]">
                <p className="text-[#64748B] flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-[#147F80]" /> Department</p>
                <p className="font-semibold text-[#172B3A] mt-1">{viewStaff.department}</p>
              </div>
              <div className="p-3 rounded-xl border border-[#E5EDF1]">
                <p className="text-[#64748B] flex items-center gap-1.5"><IdCard className="w-3.5 h-3.5 text-[#147F80]" /> Functional Role</p>
                <p className="font-semibold text-[#172B3A] mt-1">{viewStaff.role}</p>
              </div>
              <div className="p-3 rounded-xl border border-[#E5EDF1]">
                <p className="text-[#64748B] flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-[#147F80]" /> Phone</p>
                <p className="font-semibold text-[#172B3A] mt-1">{viewStaff.phone}</p>
              </div>
              <div className="p-3 rounded-xl border border-[#E5EDF1]">
                <p className="text-[#64748B] flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-[#147F80]" /> Email</p>
                <p className="font-semibold text-[#172B3A] mt-1 truncate">{viewStaff.email}</p>
              </div>
              <div className="p-3 rounded-xl border border-[#E5EDF1]">
                <p className="text-[#64748B] flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-[#147F80]" /> Shift Assignment</p>
                <p className="font-semibold text-[#172B3A] mt-1">{viewStaff.shift}</p>
              </div>
              <div className="p-3 rounded-xl border border-[#E5EDF1]">
                <p className="text-[#64748B]">Date Joined</p>
                <p className="font-semibold text-[#172B3A] mt-1">{formatDate(viewStaff.joinDate)}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Staff Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingStaff(null);
        }}
        title={editingStaff ? 'Edit Staff Member' : 'Add Staff Member'}
        subtitle="Assign role, clinical department, and shift coverage."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Full Name *</label>
              <input
                {...register('name', { required: 'Name is required' })}
                placeholder="e.g., Sr. Meera Krishnan"
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
              {errors.name && <p className="text-xs text-[#DC5555] mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Designation *</label>
              <input
                {...register('designation', { required: 'Designation required' })}
                placeholder="e.g., Senior ICU Nurse"
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Role</label>
              <select
                {...register('role')}
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-white"
              >
                {STAFF_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Department</label>
              <select
                {...register('department')}
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-white"
              >
                {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Status</label>
              <select
                {...register('status')}
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-white"
              >
                {STAFF_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Phone</label>
              <input
                {...register('phone')}
                placeholder="+91 98421 00000"
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Email</label>
              <input
                type="email"
                {...register('email')}
                placeholder="name@mednexus.in"
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Shift Schedule</label>
              <input
                {...register('shift')}
                placeholder="Day (08:00 AM – 04:00 PM)"
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E5EDF1]">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit">{editingStaff ? 'Save Changes' : 'Add Staff'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteStaff(deleteTarget.id);
          setDeleteTarget(null);
        }}
        title="Remove Staff Member"
        message={`Remove ${deleteTarget?.name || ''} from the active employee directory?`}
        confirmLabel="Remove"
      />
    </AdminPage>
  );
}
