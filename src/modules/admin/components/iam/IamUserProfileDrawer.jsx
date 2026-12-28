import React, { useMemo } from 'react';
import {
  Check,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserX,
} from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Button from '../../../../components/common/Button';
import { AdminDrawer } from '../AdminUI';
import { formatDate } from '../../../../utils/formatters';
import { ALL_IAM_MODULES } from './iamConstants';

/**
 * Editorial Individual User Profile Drawer (Section 9).
 * Uses refined typography and thin horizontal dividers for Personal, Employment,
 * Account, Security, Access/Permission Scope, and Activity History.
 */
export default function IamUserProfileDrawer({
  user,
  roles = [],
  iamAuditLogs = [],
  onClose,
  onEditUser,
  onToggle2FA,
  onResetPassword,
  onChangeStatus,
}) {
  const userRoleObj = useMemo(
    () => roles.find((r) => r.name === user?.role) || null,
    [roles, user]
  );

  const accountHistory = useMemo(() => {
    if (!user) return [];
    return iamAuditLogs
      .filter(
        (evt) =>
          evt.affectedId === user.id ||
          String(evt.affectedAccount || '').includes(user.id) ||
          String(evt.user || '').toLowerCase() === user.name.toLowerCase()
      )
      .slice(0, 8);
  }, [user, iamAuditLogs]);

  const grantedModules = useMemo(() => {
    if (!userRoleObj?.permissions) return [];
    return ALL_IAM_MODULES.filter((m) => userRoleObj.permissions?.[m.key]?.view);
  }, [userRoleObj]);

  return (
    <AdminDrawer
      isOpen={Boolean(user)}
      onClose={onClose}
      title={user?.name || 'User Profile'}
      subtitle={user ? `${user.id} · ${user.designation} · ${user.department}` : ''}
      widthClass="max-w-[540px]"
      footer={
        user && (
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="secondary"
                icon={KeyRound}
                onClick={() => onResetPassword(user)}
              >
                Reset Password
              </Button>
              <Button
                size="sm"
                variant="secondary"
                icon={user.mfaEnabled ? ShieldAlert : ShieldCheck}
                onClick={() => onToggle2FA(user)}
              >
                {user.mfaEnabled ? 'Disable 2FA' : 'Enable 2FA'}
              </Button>
            </div>
            <div className="flex items-center gap-2">
              {user.status === 'Active' ? (
                <Button
                  size="sm"
                  variant="danger"
                  icon={UserX}
                  onClick={() => onChangeStatus(user, 'Suspended')}
                >
                  Suspend
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="primary"
                  icon={UserCheck}
                  onClick={() => onChangeStatus(user, 'Active')}
                >
                  Reactivate
                </Button>
              )}
              <Button size="sm" variant="primary" onClick={() => onEditUser(user)}>
                Edit Account
              </Button>
            </div>
          </div>
        )
      }
    >
      {user && (
        <div className="space-y-6 text-[13px]">
          {/* PERSONAL DETAILS */}
          <section className="flex items-center gap-3.5 pb-5 border-b border-[#E5EDF1]">
            <Avatar name={user.name} src={user.avatar} size="md" />
            <div className="min-w-0 flex-1">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748B]">
                Personal Details
              </p>
              <p className="text-[17px] font-semibold text-[#172B3A] truncate mt-0.5">{user.name}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-[#64748B] mt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#94A3B8]" /> {user.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#94A3B8]" /> {user.phone}
                </span>
              </div>
            </div>
          </section>

          {/* EMPLOYMENT & ACCOUNT INFORMATION */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-5 border-b border-[#E5EDF1]">
            <section className="space-y-2.5">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748B]">
                Employment Details
              </p>
              <div>
                <span className="text-[11.5px] text-[#94A3B8] block">Employee ID</span>
                <span className="font-mono font-medium text-[#172B3A]">{user.employeeId}</span>
              </div>
              <div>
                <span className="text-[11.5px] text-[#94A3B8] block">Designation</span>
                <span className="font-medium text-[#172B3A]">{user.designation}</span>
              </div>
              <div>
                <span className="text-[11.5px] text-[#94A3B8] block">Department</span>
                <span className="text-[#172B3A]">{user.department}</span>
              </div>
              <div>
                <span className="text-[11.5px] text-[#94A3B8] block">Assigned Role</span>
                <span className="font-semibold text-[#147F80]">{user.role}</span>
              </div>
            </section>

            <section className="space-y-2.5">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748B]">
                Account &amp; Security
              </p>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Account Status</span>
                <span className="font-semibold text-[#172B3A]">{user.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Created</span>
                <span className="text-[#172B3A] tabular-nums">{formatDate(user.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Last Login</span>
                <span className="text-[#172B3A] tabular-nums">{user.lastLogin}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">2FA Status</span>
                <span className={`font-medium ${user.mfaEnabled ? 'text-[#16A37A]' : 'text-[#B45309]'}`}>
                  {user.mfaEnabled ? '2FA Enabled' : '2FA Disabled'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Password Reset</span>
                <span className="text-[#172B3A]">
                  {user.passwordResetRequired ? 'Pending Rotation' : 'Compliant'}
                </span>
              </div>
            </section>
          </div>

          {/* ACCESS INFORMATION */}
          <section className="space-y-2.5 pb-5 border-b border-[#E5EDF1]">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748B]">
                Access &amp; Module Scope
              </p>
              <span className="font-mono text-[11.5px] font-medium text-[#147F80] tabular-nums">
                {grantedModules.length} / {ALL_IAM_MODULES.length} granted
              </span>
            </div>
            <p className="text-[12px] text-[#64748B]">
              Portal: <strong className="font-medium text-[#172B3A]">{user.workspaceAccess}</strong>
              <span className="mx-2 text-[#CBD5E1]">&middot;</span>
              Scope: <strong className="font-medium text-[#172B3A]">{user.departmentScope}</strong>
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1.5 pt-1 text-[12px]">
              {ALL_IAM_MODULES.map((m) => {
                const allowed = Boolean(userRoleObj?.permissions?.[m.key]?.view);
                return (
                  <span
                    key={m.key}
                    className={`inline-flex items-center gap-1.5 truncate ${
                      allowed ? 'text-[#172B3A] font-medium' : 'text-[#94A3B8]'
                    }`}
                  >
                    {allowed ? (
                      <Check className="w-3.5 h-3.5 text-[#147F80] shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 text-[#CBD5E1] shrink-0" />
                    )}
                    <span className="truncate">{m.label}</span>
                  </span>
                );
              })}
            </div>
          </section>

          {/* ACCOUNT ACTIVITY HISTORY */}
          <section className="space-y-2">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748B]">
              Account Activity History ({accountHistory.length})
            </p>
            {accountHistory.length === 0 ? (
              <p className="text-[#94A3B8] italic text-[12px]">No recorded changes yet.</p>
            ) : (
              <div className="divide-y divide-[#EEF2F5]">
                {accountHistory.map((evt) => (
                  <div key={evt.id} className="py-2.5 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#172B3A] text-[12.5px]">
                        {evt.activity}
                      </span>
                      <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                        {evt.timestamp}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#64748B]">{evt.details}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </AdminDrawer>
  );
}
