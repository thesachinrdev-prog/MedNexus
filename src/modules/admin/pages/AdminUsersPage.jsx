import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  LayoutDashboard,
  Lock,
  MailPlus,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { AdminPage } from '../components/AdminUI';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import IamHeader from '../components/iam/IamHeader';
import IamNavigation from '../components/iam/IamNavigation';
import IamOverviewTab from '../components/iam/IamOverviewTab';
import IamAccountsTab from '../components/iam/IamAccountsTab';
import IamRolesTab from '../components/iam/IamRolesTab';
import IamPermissionsTab from '../components/iam/IamPermissionsTab';
import IamAuditTab from '../components/iam/IamAuditTab';
import IamSecurityTab from '../components/iam/IamSecurityTab';
import IamUserProfileDrawer from '../components/iam/IamUserProfileDrawer';
import IamProvisionModal from '../components/iam/IamProvisionModal';
import { EASE_OUT } from '../../../utils/motion';

/**
 * Editorial Identity & Access Management (IAM) Workspace (/admin/users).
 * Integrates Overview, User & Invitation Management, Role Management,
 * Dual-Mode RBAC Matrix, Immutable Audit Logs, and Security Centre.
 */
export default function AdminUsersPage() {
  const shouldReduceMotion = useReducedMotion();
  const location = useLocation();
  const {
    userAccounts = [],
    roles = [],
    userInvitations = [],
    iamAuditLogs = [],
    departments = [],
    addUserAccount,
    updateUserAccount,
    toggleUserAccountStatus,
    resetUserPassword,
    deleteUserAccount,
    bulkUpdateUsers,
    createRole,
    updateRole,
    duplicateRole,
    deleteRole,
    updateRolePermissions,
    restoreDefaultPermissions,
    sendUserInvitation,
    resendUserInvitation,
    cancelUserInvitation,
    acceptUserInvitation,
  } = useHospital();

  const [activeTab, setActiveTab] = useState(() => {
    const t = new URLSearchParams(location.search).get('tab');
    const valid = ['overview', 'accounts', 'roles', 'permissions', 'audit', 'security'];
    return t && valid.includes(t) ? t : 'overview';
  });
  const [accountsSubView, setAccountsSubView] = useState('accounts');

  const [roleFilter, setRoleFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [mfaFilter, setMfaFilter] = useState('All');

  const [selectedRoleForMatrix, setSelectedRoleForMatrix] = useState(
    roles[0]?.name || 'Administrator'
  );

  const [profileUserId, setProfileUserId] = useState(() => {
    const p = new URLSearchParams(location.search).get('profile');
    return p && userAccounts.some((u) => u.id === p) ? p : null;
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    const profileParam = params.get('profile');
    const validTabs = ['overview', 'accounts', 'roles', 'permissions', 'audit', 'security'];
    if (tabParam && validTabs.includes(tabParam)) {
      setActiveTab(tabParam);
    }
    if (profileParam && userAccounts.some((u) => u.id === profileParam)) {
      setProfileUserId(profileParam);
    }
  }, [location.search, userAccounts]);
  const [provisionOpen, setProvisionOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [invName, setInvName] = useState('');
  const [invEmail, setInvEmail] = useState('');
  const [invRole, setInvRole] = useState('Doctor');
  const [invDept, setInvDept] = useState(departments[0]?.name || 'Cardiology');

  const profileUser = useMemo(
    () => userAccounts.find((u) => u.id === profileUserId) || null,
    [userAccounts, profileUserId]
  );

  const securityAttentionCount = useMemo(
    () =>
      userAccounts.filter((u) => !u.mfaEnabled || u.status === 'Suspended').length,
    [userAccounts]
  );

  const tabs = useMemo(
    () => [
      {
        id: 'overview',
        label: 'Overview',
        icon: LayoutDashboard,
        description:
          'Summary of hospital staff accounts, recent administrative activity, and accounts needing attention.',
      },
      {
        id: 'accounts',
        label: 'User Accounts',
        icon: Users,
        count: userAccounts.length,
        description:
          'Search staff accounts, manage onboarding invitations, update assigned roles, or adjust account status.',
      },
      {
        id: 'roles',
        label: 'Role Management',
        icon: ShieldCheck,
        count: roles.length,
        description:
          'Create, customize, and review hospital roles across clinical, administrative, and operational teams.',
      },
      {
        id: 'permissions',
        label: 'Permission Matrix',
        icon: Lock,
        description:
          'Control which hospital modules and actions each role can view, create, edit, approve, or manage.',
      },
      {
        id: 'audit',
        label: 'Audit Logs',
        icon: Activity,
        count: iamAuditLogs.length,
        description:
          'Complete record of account changes, role updates, sign-in security alerts, and permission changes.',
      },
      {
        id: 'security',
        label: 'Security Centre',
        icon: ShieldAlert,
        count: securityAttentionCount > 0 ? securityAttentionCount : undefined,
        description:
          'Monitor two-factor protection coverage, password resets, suspended accounts, and unusual sign-ins.',
      },
    ],
    [userAccounts.length, roles.length, iamAuditLogs.length, securityAttentionCount]
  );

  const handleFilterFromOverview = ({ status = 'All', mfa = 'All', view = 'accounts' }) => {
    setStatusFilter(status);
    setMfaFilter(mfa);
    setRoleFilter('All');
    setDeptFilter('All');
    setAccountsSubView(view);
    setActiveTab('accounts');
  };

  const handleOpenProvision = () => {
    setEditingUser(null);
    setProvisionOpen(true);
  };

  const handleEditUser = (user) => {
    setProfileUserId(null);
    setEditingUser(user);
    setProvisionOpen(true);
  };

  const handleProvisionSubmit = (formData, targetUser) => {
    if (targetUser) {
      updateUserAccount(targetUser.id, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        avatar: formData.avatar,
        employeeId: formData.employeeId,
        department: formData.department,
        designation: formData.designation,
        role: formData.role,
        passwordResetRequired: formData.passwordResetRequired,
        mfaEnabled: formData.mfaEnabled,
        departmentScope: formData.departmentScope,
        workspaceAccess: formData.workspaceAccess,
      });
    } else {
      addUserAccount(formData);
    }
  };

  const handleSendInvite = (e) => {
    e.preventDefault();
    sendUserInvitation({
      name: invName,
      email: invEmail,
      role: invRole,
      department: invDept,
    });
    setInviteModalOpen(false);
    setInvName('');
    setInvEmail('');
    setAccountsSubView('invitations');
    setActiveTab('accounts');
  };

  return (
    <AdminPage className="space-y-6">
      <IamHeader
        onOpenInvite={() => {
          setInvName('');
          setInvEmail('');
          setInvRole(roles[2]?.name || 'Doctor');
          setInvDept(departments[0]?.name || 'Cardiology');
          setInviteModalOpen(true);
        }}
        onOpenProvision={handleOpenProvision}
      />

      <IamNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? false : { opacity: 0, y: -2 }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
        >
          {activeTab === 'overview' && (
            <IamOverviewTab
              userAccounts={userAccounts}
              roles={roles}
              userInvitations={userInvitations}
              iamAuditLogs={iamAuditLogs}
              onOpenTab={setActiveTab}
              onFilterAccounts={handleFilterFromOverview}
              onOpenUserProfile={(u) => setProfileUserId(u.id)}
              onEnable2FA={(id) => updateUserAccount(id, { mfaEnabled: true })}
              onReactivateUser={(u) => toggleUserAccountStatus(u.id, 'Active')}
              onResetPassword={(u) => resetUserPassword(u.id, false)}
              onResendInvite={(invId) => resendUserInvitation(invId)}
            />
          )}

          {activeTab === 'accounts' && (
            <IamAccountsTab
              userAccounts={userAccounts}
              roles={roles}
              departments={departments}
              userInvitations={userInvitations}
              subView={accountsSubView}
              onChangeSubView={setAccountsSubView}
              roleFilter={roleFilter}
              setRoleFilter={setRoleFilter}
              deptFilter={deptFilter}
              setDeptFilter={setDeptFilter}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              mfaFilter={mfaFilter}
              setMfaFilter={setMfaFilter}
              onOpenUserProfile={(u) => setProfileUserId(u.id)}
              onEditUser={handleEditUser}
              onUpdateUser={updateUserAccount}
              onResetPassword={(u) => resetUserPassword(u.id, true)}
              onChangeUserStatus={toggleUserAccountStatus}
              onDeleteUser={deleteUserAccount}
              onBulkUpdateUsers={bulkUpdateUsers}
              onOpenInviteModal={() => setInviteModalOpen(true)}
              onResendInvite={resendUserInvitation}
              onCancelInvite={cancelUserInvitation}
              onAcceptInvite={acceptUserInvitation}
            />
          )}

          {activeTab === 'roles' && (
            <IamRolesTab
              roles={roles}
              userAccounts={userAccounts}
              onCreateRole={createRole}
              onUpdateRole={updateRole}
              onDuplicateRole={duplicateRole}
              onDeleteRole={deleteRole}
              onConfigurePermissions={(roleName) => {
                setSelectedRoleForMatrix(roleName);
                setActiveTab('permissions');
              }}
              onOpenUserProfile={(u) => setProfileUserId(u.id)}
            />
          )}

          {activeTab === 'permissions' && (
            <IamPermissionsTab
              roles={roles}
              selectedRoleName={selectedRoleForMatrix}
              onSelectRole={setSelectedRoleForMatrix}
              onSavePermissions={updateRolePermissions}
              onRestoreDefaults={restoreDefaultPermissions}
            />
          )}

          {activeTab === 'audit' && <IamAuditTab iamAuditLogs={iamAuditLogs} />}

          {activeTab === 'security' && (
            <IamSecurityTab
              userAccounts={userAccounts}
              iamAuditLogs={iamAuditLogs}
              onEnable2FA={(id) => updateUserAccount(id, { mfaEnabled: true })}
              onForceReset={(u) => resetUserPassword(u.id, true)}
              onSuspendAccount={(u) => toggleUserAccountStatus(u.id, 'Suspended')}
              onOpenUserProfile={(u) => setProfileUserId(u.id)}
              onOpenAuditTab={() => setActiveTab('audit')}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Profile Drawer */}
      <IamUserProfileDrawer
        user={profileUser}
        roles={roles}
        iamAuditLogs={iamAuditLogs}
        onClose={() => setProfileUserId(null)}
        onEditUser={handleEditUser}
        onToggle2FA={(u) => updateUserAccount(u.id, { mfaEnabled: !u.mfaEnabled })}
        onResetPassword={(u) => resetUserPassword(u.id, true)}
        onChangeStatus={(u, nextStatus) => toggleUserAccountStatus(u.id, nextStatus)}
      />

      {/* 5-Step Provision / Edit Wizard */}
      <IamProvisionModal
        isOpen={provisionOpen}
        editingUser={editingUser}
        roles={roles}
        departments={departments}
        onClose={() => {
          setProvisionOpen(false);
          setEditingUser(null);
        }}
        onSubmit={handleProvisionSubmit}
      />

      {/* Staff Onboarding Invitation Modal */}
      <Modal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        title="Invite Staff Member"
        subtitle="Send an onboarding invitation link with pre-assigned role access."
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setInviteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={MailPlus}
              type="submit"
              form="send-invite-form"
            >
              Send Invitation
            </Button>
          </div>
        }
      >
        <form id="send-invite-form" onSubmit={handleSendInvite} className="space-y-3 text-xs">
          <div>
            <label className="block font-medium text-[#172B3A] mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={invName}
              onChange={(e) => setInvName(e.target.value)}
              placeholder="e.g., Dr. A. Soundarya"
              className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
            />
          </div>
          <div>
            <label className="block font-medium text-[#172B3A] mb-1">Hospital Email *</label>
            <input
              type="email"
              required
              value={invEmail}
              onChange={(e) => setInvEmail(e.target.value)}
              placeholder="name@mednexus.in"
              className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-medium text-[#172B3A] mb-1">Assigned Role</label>
              <select
                value={invRole}
                onChange={(e) => setInvRole(e.target.value)}
                className="w-full h-9 px-2.5 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#172B3A] mb-1">Department</label>
              <select
                value={invDept}
                onChange={(e) => setInvDept(e.target.value)}
                className="w-full h-9 px-2.5 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              >
                <option value="Hospital Administration">Hospital Administration</option>
                <option value="Diagnostics & Lab">Diagnostics &amp; Lab</option>
                <option value="Central Pharmacy">Central Pharmacy</option>
                <option value="Human Resources">Human Resources</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </AdminPage>
  );
}
