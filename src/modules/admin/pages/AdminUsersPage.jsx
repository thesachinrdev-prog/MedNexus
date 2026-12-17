import React, { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  ShieldCheck,
  Plus,
  Search,
  UserCheck,
  UserX,
  KeyRound,
  Lock,
  Check,
  X,
  Activity,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import { AdminPage, AdminSurface, AdminSegmentedTabs, MetricFilterRibbon } from '../components/AdminUI';

const ROLES = ['Admin', 'Doctor', 'Receptionist', 'Head Nurse', 'Pharmacist', 'Lab Technician', 'Patient'];

const PERMISSION_KEYS = [
  { key: 'viewPatients', label: 'Patient Directory' },
  { key: 'clinicalRecords', label: 'Clinical EHR' },
  { key: 'manageAppointments', label: 'Appointments' },
  { key: 'bedAllocation', label: 'Bed & IP' },
  { key: 'pharmacyOps', label: 'Pharmacy' },
  { key: 'labOps', label: 'Laboratory' },
  { key: 'billingFinance', label: 'Billing' },
  { key: 'userAccessControl', label: 'RBAC Admin' },
  { key: 'systemSettings', label: 'Settings' },
];

export default function AdminUsersPage() {
  const {
    userAccounts,
    rolePermissions,
    departments,
    activities = [],
    addUserAccount,
    updateUserAccount,
    toggleUserAccountStatus,
    toggleRolePermission,
  } = useHospital();

  const [activeTab, setActiveTab] = useState('accounts');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditTypeFilter, setAuditTypeFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const filteredAuditLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return activities.filter((act) => {
      const typeMatch = auditTypeFilter === 'All' || (act.type || 'system') === auditTypeFilter;
      if (!typeMatch) return false;
      if (!q) return true;
      return `${act.title || ''} ${act.description || ''} ${act.type || ''} ${act.id || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [activities, auditSearch, auditTypeFilter]);

  const auditColumns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Event ID',
        sortable: true,
        render: (act) => (
          <span className="font-mono text-xs font-semibold text-[#172B3A]">
            {act.id || 'LOG-SYS'}
          </span>
        ),
      },
      {
        key: 'type',
        label: 'Domain',
        sortable: true,
        render: (act) => (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#147F80]">
            {act.type || 'system'}
          </span>
        ),
      },
      {
        key: 'title',
        label: 'Audit Action',
        sortable: true,
        render: (act) => (
          <div>
            <p className="text-xs font-semibold text-[#172B3A]">{act.title}</p>
            <p className="text-[11px] text-[#64748B] mt-0.5">{act.description}</p>
          </div>
        ),
      },
      {
        key: 'time',
        label: 'Timestamp',
        sortable: true,
        render: (act) => (
          <span className="text-xs font-medium text-[#64748B] tabular-nums">
            {act.time || 'Recently'}
          </span>
        ),
      },
    ],
    []
  );

  const summary = useMemo(() => {
    const total = userAccounts.length;
    const active = userAccounts.filter((u) => u.status === 'Active').length;
    const suspended = userAccounts.filter((u) => u.status === 'Suspended').length;
    const mfaEnabled = userAccounts.filter((u) => u.mfaEnabled).length;
    return { total, active, suspended, mfaEnabled };
  }, [userAccounts]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return userAccounts.filter((u) => {
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'All' || u.role === roleFilter;
      const matchesStatus = statusFilter === 'All' || u.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [userAccounts, search, roleFilter, statusFilter]);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (modalOpen) {
      reset({
        name: '',
        email: '',
        role: 'Doctor',
        department: departments[0]?.name || 'General Medicine',
        mfaEnabled: true,
      });
    }
  }, [modalOpen, departments, reset]);

  const onCreateUser = (values) => {
    addUserAccount(values);
    setModalOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Account ID', sortable: true, render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span> },
    {
      key: 'name',
      label: 'User & Email',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2.5 min-w-[200px]">
          <Avatar name={r.name} size="sm" />
          <div>
            <p className="text-xs font-semibold text-[#172B3A]">{r.name}</p>
            <p className="text-[11px] text-[#64748B]">{r.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role Assignment',
      sortable: true,
      render: (r) => (
        <select
          value={r.role}
          onChange={(e) => updateUserAccount(r.id, { role: e.target.value })}
          className="px-2.5 py-1 text-xs font-medium rounded-lg border border-[#E5EDF1] bg-[#F8FAFC] text-[#172B3A]"
        >
          {ROLES.map((roleOpt) => (
            <option key={roleOpt} value={roleOpt}>{roleOpt}</option>
          ))}
        </select>
      ),
    },
    { key: 'department', label: 'Scope / Dept', render: (r) => <span className="text-xs text-[#64748B]">{r.department}</span> },
    {
      key: 'mfaEnabled',
      label: '2FA',
      render: (r) => (
        <button
          type="button"
          onClick={() => updateUserAccount(r.id, { mfaEnabled: !r.mfaEnabled })}
          className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
            r.mfaEnabled
              ? 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]'
              : 'bg-[#F1F6F9] text-[#64748B] border-[#E5EDF1]'
          }`}
        >
          {r.mfaEnabled ? 'MFA On' : 'Off'}
        </button>
      ),
    },
    { key: 'lastLogin', label: 'Last Activity', render: (r) => <span className="text-xs text-[#64748B]">{r.lastLogin}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <Badge status={r.status} /> },
    {
      key: 'actions',
      label: 'Access Control',
      align: 'right',
      render: (r) => (
        <Button
          size="xs"
          variant={r.status === 'Active' ? 'secondary' : 'primary'}
          onClick={() => toggleUserAccountStatus(r.id)}
        >
          {r.status === 'Active' ? 'Deactivate' : 'Activate'}
        </Button>
      ),
    },
  ];

  return (
    <AdminPage>
      <PageHeader
        title="User & Role Access Control"
        subtitle="Manage MedNexus portal accounts, assign clinical or operational roles, and enforce RBAC module permissions."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <AdminSegmentedTabs
              layoutId="admin-users-tabs"
              value={activeTab}
              onChange={setActiveTab}
              options={[
                { id: 'accounts', label: 'User Accounts', count: userAccounts.length },
                { id: 'matrix', label: 'Permission Matrix', count: rolePermissions.length },
                { id: 'audit', label: 'Audit Logs', count: activities.length },
              ]}
            />
            <Button size="sm" icon={Plus} onClick={() => setModalOpen(true)}>
              Provision User
            </Button>
          </div>
        }
      />

      <MetricFilterRibbon
        activeId={activeTab === 'accounts' ? statusFilter : undefined}
        onSelect={activeTab === 'accounts' ? (val) => setStatusFilter(val) : undefined}
        items={[
          { id: 'All', label: 'Provisioned Seats', value: summary.total, meta: 'all portals' },
          { id: 'Active', label: 'Active Accounts', value: summary.active, meta: `${Math.round((summary.active / Math.max(1, summary.total)) * 100)}% active`, tone: 'success' },
          { id: 'Suspended', label: 'Suspended Access', value: summary.suspended, meta: 'security hold', tone: summary.suspended > 0 ? 'critical' : 'success' },
          { id: 'mfa', label: '2FA Enforced', value: summary.mfaEnabled, meta: 'MFA verified', onClick: () => setActiveTab('matrix') },
        ]}
      />

      {activeTab === 'accounts' ? (
        <>
          <div className="bg-white rounded-[14px] border border-[#E5EDF1] p-4 shadow-card flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search user name, email, account ID, or role..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFC] border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white"
              >
                <option value="All">All Roles</option>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          <DataTable columns={columns} data={filteredUsers} pageSize={8} />
        </>
      ) : activeTab === 'matrix' ? (
        <AdminSurface
          icon={Lock}
          title="Role-Based Permission Matrix"
          subtitle="Click any toggle to configure module-level privileges across hospital roles"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5EDF1] bg-[#F8FAFC]">
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Role
                  </th>
                  {PERMISSION_KEYS.map((p) => (
                    <th key={p.key} className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] text-center whitespace-nowrap">
                      {p.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F6F9]">
                {rolePermissions.map((rp) => (
                  <tr key={rp.role} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 text-xs font-semibold text-[#172B3A] whitespace-nowrap">
                      {rp.role}
                    </td>
                    {PERMISSION_KEYS.map((p) => {
                      const allowed = Boolean(rp[p.key]);
                      return (
                        <td key={p.key} className="px-3 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => toggleRolePermission(rp.role, p.key)}
                            className={`w-7 h-7 rounded-lg inline-flex items-center justify-center border transition-colors ${
                              allowed
                                ? 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0] hover:bg-[#D1FAE5]'
                                : 'bg-[#F8FAFC] text-[#94A3B8] border-[#E5EDF1] hover:text-[#172B3A]'
                            }`}
                            title={`${rp.role} — ${p.label}`}
                          >
                            {allowed ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminSurface>
      ) : (
        <AdminSurface
          icon={Activity}
          title="System & Governance Audit Logs"
          subtitle="Chronological trail of clinical, operational, access control & billing actions"
        >
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Search audit action, entity or event domain..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#F7F9FB] border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <select
              value={auditTypeFilter}
              onChange={(e) => setAuditTypeFilter(e.target.value)}
              aria-label="Filter audit logs by domain"
              className="px-3 py-2 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            >
              <option value="All">All Event Domains</option>
              {Array.from(new Set(activities.map((a) => a.type || 'system'))).map((dom) => (
                <option key={dom} value={dom}>
                  {dom.charAt(0).toUpperCase() + dom.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <DataTable columns={auditColumns} data={filteredAuditLogs} pageSize={8} />
        </AdminSurface>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Provision User Account"
        subtitle="Create login access and assign initial role permissions."
      >
        <form onSubmit={handleSubmit(onCreateUser)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Full Name *</label>
            <input
              {...register('name', { required: 'Name is required' })}
              placeholder="e.g., Dr. S. Karthikeyan"
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            />
            {errors.name && <p className="text-xs text-[#DC5555] mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Hospital Email *</label>
            <input
              type="email"
              {...register('email', { required: 'Email is required' })}
              placeholder="user@mednexus.in"
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Role</label>
              <select {...register('role')} className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-white">
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Department / Scope</label>
              <select {...register('department')} className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-white">
                {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                <option value="Hospital Administration">Hospital Administration</option>
                <option value="Front Desk Operations">Front Desk Operations</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-[#172B3A]">
            <input type="checkbox" {...register('mfaEnabled')} className="rounded text-[#147F80]" />
            Require two-factor authentication (2FA) on sign-in
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E5EDF1]">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Account</Button>
          </div>
        </form>
      </Modal>
    </AdminPage>
  );
}
