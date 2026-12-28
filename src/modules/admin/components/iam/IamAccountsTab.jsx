import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Edit3,
  KeyRound,
  MailPlus,
  MoreHorizontal,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCog,
  UserX,
  XCircle,
} from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Button from '../../../../components/common/Button';
import ConfirmDialog from '../../../../components/common/ConfirmDialog';
import Modal from '../../../../components/common/Modal';
import { formatDate } from '../../../../utils/formatters';
import { popoverMotion } from '../../../../utils/motion';

const STATUS_OPTS = ['All', 'Active', 'Suspended', 'Pending Invitation', 'Deactivated'];
const MFA_OPTS = ['All', 'Enabled', 'Disabled'];
const INV_STATUS_TABS = ['All', 'Pending', 'Accepted', 'Expired', 'Cancelled'];

function renderSubtleStatus(label, dotCls, textCls = 'text-[#172B3A]') {
  return (
    <span className={`inline-flex items-center gap-2 text-[12.5px] font-medium whitespace-nowrap ${textCls}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotCls}`} />
      <span>{label}</span>
    </span>
  );
}

/**
 * Refined Enterprise User Accounts Directory & Invitations Workspace (Sections 5, 6, 7).
 * Features editorial hierarchy without boxy nested containers, minimal status indicators,
 * dominant search input, sticky table headers, bulk operations, and clean row action menus.
 */
export default function IamAccountsTab({
  userAccounts = [],
  roles = [],
  departments = [],
  userInvitations = [],
  subView = 'accounts',
  onChangeSubView,
  roleFilter,
  setRoleFilter,
  deptFilter,
  setDeptFilter,
  statusFilter,
  setStatusFilter,
  mfaFilter,
  setMfaFilter,
  onOpenUserProfile,
  onEditUser,
  onUpdateUser,
  onResetPassword,
  onChangeUserStatus,
  onDeleteUser,
  onBulkUpdateUsers,
  onOpenInviteModal,
  onResendInvite,
  onCancelInvite,
  onAcceptInvite,
}) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('id');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [selectedIds, setSelectedIds] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);

  const [confirmState, setConfirmState] = useState(null);
  const [bulkRoleVal, setBulkRoleVal] = useState(roles[2]?.name || 'Doctor');
  const [bulkDeptVal, setBulkDeptVal] = useState(departments[0]?.name || 'Cardiology');
  const [quickAssign, setQuickAssign] = useState(null);
  const [invTab, setInvTab] = useState('All');

  const deptList = useMemo(() => {
    const set = new Set([
      'Hospital Administration',
      'Front Desk Operations',
      'Central Pharmacy',
      'Diagnostics & Lab',
      'Finance & Insurance',
      'Emergency Medicine',
      ...departments.map((d) => d.name),
      ...userAccounts.map((u) => u.department).filter(Boolean),
    ]);
    return ['All', ...Array.from(set)];
  }, [departments, userAccounts]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = userAccounts.filter((u) => {
      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      if (deptFilter !== 'All' && u.department !== deptFilter) return false;
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;
      if (mfaFilter === 'Enabled' && !u.mfaEnabled) return false;
      if (mfaFilter === 'Disabled' && u.mfaEnabled) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        u.employeeId.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const va = String(a[sortKey] || '');
      const vb = String(b[sortKey] || '');
      const cmp = va.localeCompare(vb, undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [userAccounts, search, roleFilter, deptFilter, statusFilter, mfaFilter, sortKey, sortDir]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    roleFilter !== 'All' ||
    deptFilter !== 'All' ||
    statusFilter !== 'All' ||
    mfaFilter !== 'All';

  const resetFilters = () => {
    setSearch('');
    setRoleFilter('All');
    setDeptFilter('All');
    setStatusFilter('All');
    setMfaFilter('All');
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageUsers = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, safePage]);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const toggleSelectAllPage = () => {
    const pageIds = pageUsers.map((u) => u.id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const filteredInvites = useMemo(() => {
    if (invTab === 'All') return userInvitations;
    return userInvitations.filter((i) => i.status === invTab);
  }, [userInvitations, invTab]);

  const pendingInviteCount = useMemo(
    () => userInvitations.filter((i) => i.status === 'Pending').length,
    [userInvitations]
  );

  return (
    <div className="space-y-4 pt-1">
      {/* Unboxed View Mode & Compact Search + Filter Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-5 text-[13px]">
            <button
              type="button"
              onClick={() => onChangeSubView('accounts')}
              className={`transition-colors ${
                subView === 'accounts'
                  ? 'font-semibold text-[#172B3A] underline decoration-[#147F80] decoration-2 underline-offset-[6px]'
                  : 'font-medium text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              Registered{' '}
              <span className="hidden sm:inline">Accounts</span>
              <span className="sm:hidden">Staff</span>{' '}
              <span className="text-[#94A3B8] font-normal tabular-nums ml-1">
                {userAccounts.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onChangeSubView('invitations')}
              className={`transition-colors ${
                subView === 'invitations'
                  ? 'font-semibold text-[#172B3A] underline decoration-[#147F80] decoration-2 underline-offset-[6px]'
                  : 'font-medium text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              Staff Invitations{' '}
              <span className="text-[#94A3B8] font-normal tabular-nums ml-1">
                {pendingInviteCount > 0 ? `${pendingInviteCount} pending` : userInvitations.length}
              </span>
            </button>
          </div>

          {subView === 'invitations' && (
            <button
              type="button"
              onClick={onOpenInviteModal}
              className="h-8 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[12px] font-medium text-[#147F80] inline-flex items-center gap-1.5 transition-colors"
            >
              <MailPlus className="w-3.5 h-3.5" />
              <span>Invite Staff</span>
            </button>
          )}
        </div>

        {subView === 'accounts' && (
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 pt-1">
            {/* Search input visually dominant */}
            <div className="relative flex-1 min-w-[240px] xl:max-w-md">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by user name, email, or account ID..."
                className="w-full h-9 pl-9 pr-3 text-[13px] bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#147F80]"
              />
            </div>

            {/* Quiet secondary filter selectors */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by role"
                className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] hover:border-[#CBD5E1] focus:outline-none focus:border-[#147F80]"
              >
                <option value="All">All Roles</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>

              <select
                value={deptFilter}
                onChange={(e) => {
                  setDeptFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by department"
                className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] hover:border-[#CBD5E1] focus:outline-none focus:border-[#147F80]"
              >
                {deptList.map((d) => (
                  <option key={d} value={d}>
                    {d === 'All' ? 'All Departments' : d}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by status"
                className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] hover:border-[#CBD5E1] focus:outline-none focus:border-[#147F80]"
              >
                {STATUS_OPTS.map((s) => (
                  <option key={s} value={s}>
                    {s === 'All' ? 'All Statuses' : s}
                  </option>
                ))}
              </select>

              <select
                value={mfaFilter}
                onChange={(e) => {
                  setMfaFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by 2FA"
                className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] hover:border-[#CBD5E1] focus:outline-none focus:border-[#147F80]"
              >
                {MFA_OPTS.map((m) => (
                  <option key={m} value={m}>
                    {m === 'All' ? 'Two-Factor: All' : `Two-Factor: ${m}`}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-9 px-2 text-[12px] font-medium text-[#147F80] hover:underline whitespace-nowrap"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {subView === 'invitations' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-4 border-b border-[#E5EDF1] pb-2 text-[12.5px]">
            {INV_STATUS_TABS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setInvTab(t)}
                className={`transition-colors ${
                  invTab === t
                    ? 'font-semibold text-[#172B3A]'
                    : 'font-medium text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="hidden md:block bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                    <th className="py-3 px-4">Invite ID</th>
                    <th className="py-3 px-4">Invitee</th>
                    <th className="py-3 px-4">Role &amp; Department</th>
                    <th className="py-3 px-4">Sent / Expiry</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F5] text-[13px]">
                  {filteredInvites.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-[#64748B]">
                        No invitations matching {invTab} status.
                      </td>
                    </tr>
                  ) : (
                    filteredInvites.map((inv) => (
                      <tr key={inv.id} className="hover:bg-[#FAFBFC] transition-colors">
                        <td className="py-3.5 px-4 font-mono text-[12px] text-[#64748B]">
                          {inv.id}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-[14px] font-medium text-[#172B3A]">{inv.name}</p>
                          <p className="text-[12px] text-[#64748B]">{inv.email}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-[#172B3A]">{inv.role}</p>
                          <p className="text-[12px] text-[#64748B]">{inv.department}</p>
                        </td>
                        <td className="py-3.5 px-4 text-[12px] text-[#64748B] tabular-nums">
                          <p>Sent {formatDate(inv.sentAt)}</p>
                          <p>Exp {formatDate(inv.expiresAt)}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          {renderSubtleStatus(
                            inv.status,
                            inv.status === 'Accepted'
                              ? 'bg-[#16A37A]'
                              : inv.status === 'Pending'
                              ? 'bg-[#E5A329]'
                              : 'bg-[#CBD5E1]'
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-3 text-[12.5px]">
                          {inv.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onAcceptInvite(inv.id)}
                                className="font-medium text-[#147F80] hover:underline"
                              >
                                Activate
                              </button>
                              <button
                                type="button"
                                onClick={() => onResendInvite(inv.id)}
                                className="font-medium text-[#172B3A] hover:underline inline-flex items-center gap-1"
                              >
                                <RefreshCw className="w-3 h-3" /> Resend
                              </button>
                              <button
                                type="button"
                                onClick={() => onCancelInvite(inv.id)}
                                className="font-medium text-[#DC5353] hover:underline"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {inv.status === 'Expired' && (
                            <button
                              type="button"
                              onClick={() => onResendInvite(inv.id)}
                              className="font-medium text-[#147F80] hover:underline"
                            >
                              Reissue Invite
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Invitation Cards */}
          <div className="md:hidden space-y-2.5">
            {filteredInvites.length === 0 ? (
              <div className="bg-white border border-[#E5EDF1] rounded-lg p-8 text-center text-[13px] text-[#64748B]">
                No invitations matching {invTab} status.
              </div>
            ) : (
              filteredInvites.map((inv) => (
                <div
                  key={`mob-inv-${inv.id}`}
                  className="bg-white border border-[#E5EDF1] rounded-xl p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[14.5px] font-semibold text-[#172B3A]">{inv.name}</p>
                      <p className="text-[12px] text-[#64748B]">{inv.email}</p>
                    </div>
                    {renderSubtleStatus(
                      inv.status,
                      inv.status === 'Accepted'
                        ? 'bg-[#16A37A]'
                        : inv.status === 'Pending'
                        ? 'bg-[#E5A329]'
                        : 'bg-[#CBD5E1]'
                    )}
                  </div>
                  <p className="text-[12.5px] text-[#64748B]">
                    {inv.role} &middot; {inv.department}
                  </p>
                  <p className="text-[11.5px] text-[#94A3B8] tabular-nums">
                    Sent {formatDate(inv.sentAt)} &middot; Expires {formatDate(inv.expiresAt)}
                  </p>
                  {(inv.status === 'Pending' || inv.status === 'Expired') && (
                    <div className="flex items-center gap-2 pt-2 border-t border-[#F1F5F7]">
                      {inv.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => onAcceptInvite(inv.id)}
                            className="h-8 px-3 rounded-md bg-[#147F80] text-white text-[12px] font-medium"
                          >
                            Activate
                          </button>
                          <button
                            type="button"
                            onClick={() => onResendInvite(inv.id)}
                            className="h-8 px-3 rounded-md border border-[#E5EDF1] bg-white text-[#172B3A] text-[12px] font-medium"
                          >
                            Resend
                          </button>
                          <button
                            type="button"
                            onClick={() => onCancelInvite(inv.id)}
                            className="h-8 px-2.5 text-[12px] text-[#DC5353] font-medium ml-auto"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      {inv.status === 'Expired' && (
                        <button
                          type="button"
                          onClick={() => onResendInvite(inv.id)}
                          className="h-8 px-3 rounded-md border border-[#E5EDF1] bg-white text-[#147F80] text-[12px] font-medium"
                        >
                          Reissue Invite
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Bulk Operations Bar */}
          <AnimatePresence>
          {selectedIds.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="bg-[#172B3A] text-white rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2 text-[12.5px]">
                <CheckSquare className="w-4 h-4 text-[#36B5A3]" />
                <span>
                  <strong className="tabular-nums">{selectedIds.length}</strong> account(s) selected
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-[11.5px] text-[#A6BBC0] hover:text-white underline ml-1"
                >
                  Clear
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <select
                  value={bulkRoleVal}
                  onChange={(e) => setBulkRoleVal(e.target.value)}
                  aria-label="Bulk assign role"
                  className="h-8 px-2 rounded bg-white/10 border border-white/20 text-white [&>option]:text-[#172B3A]"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      title: 'Confirm Bulk Role Assignment',
                      message: `Assign role "${bulkRoleVal}" to ${selectedIds.length} selected account(s)?`,
                      variant: 'primary',
                      onConfirm: () => {
                        onBulkUpdateUsers(selectedIds, 'role', bulkRoleVal);
                        setSelectedIds([]);
                      },
                    })
                  }
                  className="h-8 px-2.5 rounded bg-[#147F80] hover:bg-[#199495] font-medium"
                >
                  Assign Role
                </button>

                <select
                  value={bulkDeptVal}
                  onChange={(e) => setBulkDeptVal(e.target.value)}
                  aria-label="Bulk move department"
                  className="h-8 px-2 rounded bg-white/10 border border-white/20 text-white [&>option]:text-[#172B3A]"
                >
                  {deptList
                    .filter((d) => d !== 'All')
                    .map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      title: 'Confirm Bulk Department Update',
                      message: `Assign ${selectedIds.length} selected account(s) to ${bulkDeptVal}?`,
                      variant: 'primary',
                      onConfirm: () => {
                        onBulkUpdateUsers(selectedIds, 'department', bulkDeptVal);
                        setSelectedIds([]);
                      },
                    })
                  }
                  className="h-8 px-2.5 rounded bg-white/15 hover:bg-white/25 font-medium"
                >
                  Move Dept
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      title: 'Enforce 2FA Across Selection',
                      message: `Enable 2FA enforcement for ${selectedIds.length} selected account(s)?`,
                      variant: 'primary',
                      onConfirm: () => {
                        onBulkUpdateUsers(selectedIds, 'enable-2fa');
                        setSelectedIds([]);
                      },
                    })
                  }
                  className="h-8 px-2.5 rounded bg-white/15 hover:bg-white/25 font-medium"
                >
                  Enable 2FA
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      title: 'Bulk Suspend Accounts',
                      message: `Suspend ${selectedIds.length} selected account(s)?`,
                      variant: 'danger',
                      onConfirm: () => {
                        onBulkUpdateUsers(selectedIds, 'suspend');
                        setSelectedIds([]);
                      },
                    })
                  }
                  className="h-8 px-2.5 rounded bg-[#DC5353] hover:bg-[#C24141] font-medium"
                >
                  Suspend
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      title: 'Bulk Reactivate Accounts',
                      message: `Reactivate ${selectedIds.length} selected account(s)?`,
                      variant: 'primary',
                      onConfirm: () => {
                        onBulkUpdateUsers(selectedIds, 'reactivate');
                        setSelectedIds([]);
                      },
                    })
                  }
                  className="h-8 px-2.5 rounded bg-[#16A37A] hover:bg-[#128261] font-medium"
                >
                  Reactivate
                </button>
              </div>
            </motion.div>
          )}
          </AnimatePresence>

          {/* Visual Centerpiece: Clean Enterprise User Accounts Table (Desktop & Tablet) */}
          <div className="hidden md:block bg-white border border-[#E5EDF1] rounded-lg overflow-visible">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                    <th className="py-3 pl-4 pr-2 w-10 align-middle">
                      <input
                        type="checkbox"
                        checked={
                          pageUsers.length > 0 &&
                          pageUsers.every((u) => selectedIds.includes(u.id))
                        }
                        onChange={toggleSelectAllPage}
                        aria-label="Select visible accounts"
                        className="rounded border-[#CBD5E1] text-[#147F80] focus:ring-[#147F80]"
                      />
                    </th>
                    <th
                      onClick={() => toggleSort('id')}
                      className="py-3 px-4 cursor-pointer hover:text-[#172B3A] whitespace-nowrap"
                    >
                      Account ID
                    </th>
                    <th
                      onClick={() => toggleSort('name')}
                      className="py-3 px-4 cursor-pointer hover:text-[#172B3A]"
                    >
                      User Identity
                    </th>
                    <th
                      onClick={() => toggleSort('role')}
                      className="py-3 px-4 cursor-pointer hover:text-[#172B3A]"
                    >
                      Role &amp; Department
                    </th>
                    <th className="py-3 px-4 whitespace-nowrap">Last Login</th>
                    <th className="py-3 px-4 whitespace-nowrap">Two-Factor Security</th>
                    <th
                      onClick={() => toggleSort('status')}
                      className="py-3 px-4 cursor-pointer hover:text-[#172B3A] whitespace-nowrap"
                    >
                      Account Status
                    </th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F5]">
                  {pageUsers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-14 text-center text-[13px] text-[#64748B]">
                        No accounts match your search or filter selection.
                      </td>
                    </tr>
                  ) : (
                    pageUsers.map((u) => {
                      const isMenuOpen = openMenuId === u.id;
                      const statusDot =
                        u.status === 'Active'
                          ? 'bg-[#16A37A]'
                          : u.status === 'Suspended'
                          ? 'bg-[#D97706]'
                          : 'bg-[#94A3B8]';
                      const statusText =
                        u.status === 'Suspended'
                          ? 'text-[#B45309]'
                          : u.status === 'Deactivated'
                          ? 'text-[#64748B]'
                          : 'text-[#172B3A]';

                      return (
                        <tr
                          key={u.id}
                          onClick={() => onOpenUserProfile(u)}
                          className="hover:bg-[#FAFBFC] cursor-pointer transition-colors"
                        >
                          <td
                            className="py-3.5 pl-4 pr-2 align-middle"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(u.id)}
                              onChange={() => toggleSelectRow(u.id)}
                              aria-label={`Select ${u.name}`}
                              className="rounded border-[#CBD5E1] text-[#147F80] focus:ring-[#147F80]"
                            />
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                            <span className="font-mono text-[12px] text-[#64748B] block">
                              {u.id}
                            </span>
                            <span className="text-[11px] text-[#94A3B8] tabular-nums">
                              {formatDate(u.createdAt)}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 align-middle">
                            <div className="flex items-center gap-3 min-w-[210px]">
                              <Avatar name={u.name} src={u.avatar} size="sm" />
                              <div className="min-w-0">
                                <p className="text-[14px] font-medium text-[#172B3A] truncate leading-snug">
                                  {u.name}
                                </p>
                                <p className="text-[12px] text-[#64748B] truncate leading-snug">
                                  {u.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 align-middle min-w-[180px]">
                            <p className="text-[13.5px] font-medium text-[#172B3A] leading-snug">
                              {u.role}
                            </p>
                            <p className="text-[12px] text-[#64748B] truncate leading-snug">
                              {u.department}
                            </p>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap align-middle text-[12.5px] text-[#64748B] tabular-nums">
                            {u.lastLogin}
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                            {renderSubtleStatus(
                              u.mfaEnabled ? '2FA Enabled' : '2FA Disabled',
                              u.mfaEnabled ? 'bg-[#16A37A]' : 'bg-[#E5A329]',
                              u.mfaEnabled ? 'text-[#172B3A]' : 'text-[#64748B]'
                            )}
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                            {renderSubtleStatus(u.status, statusDot, statusText)}
                          </td>

                          <td
                            className="py-3.5 px-4 text-right whitespace-nowrap align-middle relative"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onOpenUserProfile(u)}
                                className="h-7 px-2.5 rounded-md text-[12px] font-medium text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7] transition-colors"
                              >
                                View
                              </button>

                              <div className="relative">
                                <button
                                  type="button"
                                  aria-label={`More actions for ${u.name}`}
                                  onClick={() =>
                                    setOpenMenuId((cur) => (cur === u.id ? null : u.id))
                                  }
                                  className="h-7 w-7 rounded-md text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7] inline-flex items-center justify-center transition-colors"
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </button>

                                <AnimatePresence>
                                  {isMenuOpen && (
                                    <motion.div
                                      {...popoverMotion}
                                      onMouseLeave={() => setOpenMenuId(null)}
                                      className="absolute right-0 mt-1 w-52 bg-white rounded-xl border border-[#E5EDF1] shadow-[0_14px_34px_-10px_rgba(23,43,58,0.16)] z-30 py-1.5 text-left"
                                    >
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          onEditUser(u);
                                        }}
                                        className="w-full px-3 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                      >
                                        <Edit3 className="w-3.5 h-3.5 text-[#64748B]" /> Edit Account
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          setQuickAssign({ user: u, mode: 'role', value: u.role });
                                        }}
                                        className="w-full px-3 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                      >
                                        <UserCog className="w-3.5 h-3.5 text-[#64748B]" /> Change Role
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          setQuickAssign({
                                            user: u,
                                            mode: 'department',
                                            value: u.department,
                                          });
                                        }}
                                        className="w-full px-3 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                      >
                                        <Building2 className="w-3.5 h-3.5 text-[#64748B]" /> Change Department
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          setConfirmState({
                                            title: 'Confirm Password Reset',
                                            message: `Trigger mandatory password reset for ${u.name} (${u.email})?`,
                                            variant: 'primary',
                                            onConfirm: () => onResetPassword(u),
                                          });
                                        }}
                                        className="w-full px-3 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                      >
                                        <KeyRound className="w-3.5 h-3.5 text-[#64748B]" /> Reset Password
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          onUpdateUser(u.id, { mfaEnabled: !u.mfaEnabled });
                                        }}
                                        className="w-full px-3 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                      >
                                        <ShieldCheck className="w-3.5 h-3.5 text-[#64748B]" />{' '}
                                        {u.mfaEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                                      </button>

                                      <div className="my-1 border-t border-[#F1F5F7]" />

                                      {u.status === 'Active' ? (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setOpenMenuId(null);
                                              setConfirmState({
                                                title: 'Suspend User Account',
                                                message: `Immediately suspend portal sign-in for ${u.name}?`,
                                                variant: 'danger',
                                                onConfirm: () => onChangeUserStatus(u.id, 'Suspended'),
                                              });
                                            }}
                                            className="w-full px-3 py-1.5 text-[12.5px] text-[#B45309] hover:bg-[#FFFBEB] flex items-center gap-2"
                                          >
                                            <UserX className="w-3.5 h-3.5" /> Suspend Account
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setOpenMenuId(null);
                                              setConfirmState({
                                                title: 'Deactivate Account',
                                                message: `Mark ${u.name} (${u.id}) as Deactivated?`,
                                                variant: 'danger',
                                                onConfirm: () => onChangeUserStatus(u.id, 'Deactivated'),
                                              });
                                            }}
                                            className="w-full px-3 py-1.5 text-[12.5px] text-[#64748B] hover:bg-[#FAFBFC] flex items-center gap-2"
                                          >
                                            <XCircle className="w-3.5 h-3.5" /> Deactivate Account
                                          </button>
                                        </>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setOpenMenuId(null);
                                            onChangeUserStatus(u.id, 'Active');
                                          }}
                                          className="w-full px-3 py-1.5 text-[12.5px] text-[#147F80] hover:bg-[#F0FDFA] flex items-center gap-2"
                                        >
                                          <UserCheck className="w-3.5 h-3.5" /> Reactivate Account
                                        </button>
                                      )}

                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          setConfirmState({
                                            title: 'Delete Account',
                                            message: `Permanently delete ${u.name} (${u.id})? Audit history remains intact.`,
                                            variant: 'danger',
                                            onConfirm: () => onDeleteUser(u.id),
                                          });
                                        }}
                                        className="w-full px-3 py-1.5 text-[12.5px] text-[#DC5353] hover:bg-[#FEF2F2] flex items-center gap-2"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" /> Delete Account
                                      </button>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Subtle Footer Pagination */}
            <div className="px-4 py-3 border-t border-[#EEF2F5] flex items-center justify-between text-[12px] text-[#64748B]">
              <span className="tabular-nums">
                Showing {filteredUsers.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filteredUsers.length)} of {filteredUsers.length}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-7 px-2 rounded border border-[#E5EDF1] bg-white disabled:opacity-40 hover:bg-[#FAFBFC] inline-flex items-center gap-1 text-[#172B3A]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <span className="px-2 font-mono text-[11px] tabular-nums">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-7 px-2 rounded border border-[#E5EDF1] bg-white disabled:opacity-40 hover:bg-[#FAFBFC] inline-flex items-center gap-1 text-[#172B3A]"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Responsive Staff Account Cards */}
          <div className="md:hidden space-y-2.5">
            {pageUsers.length === 0 ? (
              <div className="bg-white border border-[#E5EDF1] rounded-lg p-8 text-center text-[13px] text-[#64748B]">
                No accounts match your search or filter selection.
              </div>
            ) : (
              pageUsers.map((u) => (
                <div
                  key={`mob-usr-${u.id}`}
                  className="bg-white border border-[#E5EDF1] rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(u.id)}
                        onChange={() => toggleSelectRow(u.id)}
                        aria-label={`Select ${u.name}`}
                        className="rounded border-[#CBD5E1] text-[#147F80] focus:ring-[#147F80] shrink-0"
                      />
                      <Avatar name={u.name} src={u.avatar} size="sm" />
                      <div className="min-w-0">
                        <p className="text-[14.5px] font-semibold text-[#172B3A] truncate">
                          {u.name}
                        </p>
                        <p className="text-[12px] text-[#64748B] truncate">{u.email}</p>
                      </div>
                    </div>
                    {renderSubtleStatus(
                      u.status,
                      u.status === 'Active'
                        ? 'bg-[#16A37A]'
                        : u.status === 'Suspended'
                        ? 'bg-[#D97706]'
                        : 'bg-[#94A3B8]'
                    )}
                  </div>

                  <div className="text-[12.5px] text-[#64748B] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-medium text-[#172B3A]">{u.role}</span>
                    <span>&middot;</span>
                    <span>{u.department}</span>
                  </div>

                  <div className="flex items-center justify-between text-[12px] text-[#64748B]">
                    <span>
                      {u.mfaEnabled ? 'Two-Factor Enabled' : 'Two-Factor Disabled'}
                    </span>
                    <span className="tabular-nums">{u.lastLogin}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1F5F7]">
                    <button
                      type="button"
                      onClick={() => onOpenUserProfile(u)}
                      className="h-9 px-3 rounded-lg bg-[#147F80] text-white text-[12.5px] font-medium"
                    >
                      Review Account
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEditUser(u)}
                        className="h-9 px-3 rounded-lg border border-[#E5EDF1] bg-white text-[#172B3A] text-[12.5px] font-medium"
                      >
                        Edit
                      </button>
                      {!u.mfaEnabled && (
                        <button
                          type="button"
                          onClick={() => onUpdateUser(u.id, { mfaEnabled: true })}
                          className="h-9 px-2.5 rounded-lg border border-[#E5EDF1] bg-white text-[#147F80] text-[12px] font-medium"
                        >
                          Enable 2FA
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-[12px] text-[#64748B]">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-8 px-3 rounded-lg border border-[#E5EDF1] bg-white disabled:opacity-40 text-[#172B3A]"
                >
                  Previous
                </button>
                <span className="font-mono tabular-nums">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-8 px-3 rounded-lg border border-[#E5EDF1] bg-white disabled:opacity-40 text-[#172B3A]"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Quick Role / Department Modal */}
      <Modal
        isOpen={Boolean(quickAssign)}
        onClose={() => setQuickAssign(null)}
        title={
          quickAssign?.mode === 'role'
            ? `Change Role · ${quickAssign?.user?.name}`
            : `Change Department · ${quickAssign?.user?.name}`
        }
        size="sm"
        footer={
          quickAssign && (
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setQuickAssign(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  onUpdateUser(
                    quickAssign.user.id,
                    quickAssign.mode === 'role'
                      ? { role: quickAssign.value }
                      : { department: quickAssign.value, departmentScope: quickAssign.value }
                  );
                  setQuickAssign(null);
                }}
              >
                Save Update
              </Button>
            </div>
          )
        }
      >
        {quickAssign && (
          <div className="space-y-2 text-xs">
            <label className="block font-semibold text-[#172B3A]">
              {quickAssign.mode === 'role' ? 'Select Role' : 'Select Department'}
            </label>
            <select
              value={quickAssign.value}
              onChange={(e) =>
                setQuickAssign((prev) => ({ ...prev, value: e.target.value }))
              }
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
            >
              {quickAssign.mode === 'role'
                ? roles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))
                : deptList
                    .filter((d) => d !== 'All')
                    .map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
            </select>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        onConfirm={() => {
          confirmState?.onConfirm?.();
        }}
        title={confirmState?.title || 'Confirm Action'}
        message={confirmState?.message || ''}
        variant={confirmState?.variant || 'danger'}
      />
    </div>
  );
}
