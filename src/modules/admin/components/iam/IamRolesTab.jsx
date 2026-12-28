import React, { useMemo, useState } from 'react';
import { Copy, Edit3, Lock, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Button from '../../../../components/common/Button';
import ConfirmDialog from '../../../../components/common/ConfirmDialog';
import Modal from '../../../../components/common/Modal';
import { formatDate } from '../../../../utils/formatters';
import {
  ALL_IAM_MODULES,
  PERMISSION_TEMPLATES,
  buildPermissionsFromRules,
  countGrantedModules,
} from './iamConstants';

function getRoleDiscipline(roleName = '', isSystem = false) {
  const n = roleName.toLowerCase();
  if (n.includes('admin') || n.includes('director') || n.includes('hr') || n.includes('billing')) {
    return 'Administrative';
  }
  if (n.includes('doctor') || n.includes('nurse') || n.includes('pathologist')) {
    return 'Clinical';
  }
  if (!isSystem) return 'Custom';
  return 'Operational';
}

const DISCIPLINES = ['All', 'Administrative', 'Clinical', 'Operational', 'Custom'];

/**
 * Clean Typographic Role Management Directory (Section 9).
 * Groups & differentiates administrative, clinical, and operational roles cleanly
 * inside an editorial table without colorful card clutter.
 */
export default function IamRolesTab({
  roles = [],
  userAccounts = [],
  onCreateRole,
  onUpdateRole,
  onDuplicateRole,
  onDeleteRole,
  onConfigurePermissions,
  onOpenUserProfile,
}) {
  const [disciplineFilter, setDisciplineFilter] = useState('All');
  const [roleModal, setRoleModal] = useState(null);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formScope, setFormScope] = useState('Assigned Department');
  const [formTemplateId, setFormTemplateId] = useState('physician');
  const [usersDrawerRole, setUsersDrawerRole] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const enrichedRoles = useMemo(
    () =>
      roles
        .map((r) => {
          const members = userAccounts.filter((u) => u.role === r.name);
          const moduleCount = countGrantedModules(r.permissions);
          const discipline = getRoleDiscipline(r.name, r.isSystemRole);
          return { ...r, members, moduleCount, discipline };
        })
        .filter((r) => disciplineFilter === 'All' || r.discipline === disciplineFilter),
    [roles, userAccounts, disciplineFilter]
  );

  const openCreateModal = () => {
    setFormName('');
    setFormDesc('');
    setFormScope('Assigned Clinical Unit');
    setFormTemplateId('physician');
    setRoleModal({ mode: 'create' });
  };

  const openEditModal = (role) => {
    setFormName(role.name);
    setFormDesc(role.description);
    setFormScope(role.departmentScope);
    setRoleModal({ mode: 'edit', role });
  };

  const handleSaveRole = (e) => {
    e.preventDefault();
    if (!roleModal) return;
    if (roleModal.mode === 'create') {
      const tpl = PERMISSION_TEMPLATES.find((t) => t.id === formTemplateId);
      onCreateRole({
        name: formName,
        description: formDesc,
        departmentScope: formScope,
        permissions: buildPermissionsFromRules(tpl?.rules || { dashboard: ['view'] }),
      });
    } else if (roleModal.role) {
      onUpdateRole(roleModal.role.id, {
        ...(roleModal.role.isSystemRole ? {} : { name: formName }),
        description: formDesc,
        departmentScope: formScope,
      });
    }
    setRoleModal(null);
  };

  return (
    <div className="space-y-4 pt-1">
      {/* Header & Discipline Selector */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1">
        <div>
          <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#172B3A]">
            Hospital Role Directory
          </h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Define responsibilities, department scope, and portal access for each hospital staff group
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-4 text-[12.5px]">
            {DISCIPLINES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDisciplineFilter(d)}
                className={`transition-colors ${
                  disciplineFilter === d
                    ? 'font-semibold text-[#172B3A] underline decoration-[#147F80] decoration-2 underline-offset-[6px]'
                    : 'font-medium text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[12.5px] font-medium text-[#172B3A] inline-flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#147F80]" />
            <span>Create Custom Role</span>
          </button>
        </div>
      </div>

      {/* Editorial Structured Table (Desktop & Tablet) */}
      <div className="hidden md:block bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                <th className="py-3 px-5">Role Name &amp; Purpose</th>
                <th className="py-3 px-4 whitespace-nowrap">Department Scope</th>
                <th className="py-3 px-4 whitespace-nowrap">Assigned Users</th>
                <th className="py-3 px-4 whitespace-nowrap">Permission Summary</th>
                <th className="py-3 px-5 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F5]">
              {enrichedRoles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[13px] text-[#64748B]">
                    No roles under the selected discipline filter.
                  </td>
                </tr>
              ) : (
                enrichedRoles.map((role) => (
                  <tr key={role.id} className="hover:bg-[#FAFBFC] transition-colors">
                    <td className="py-4 px-5 max-w-md">
                      <div className="flex items-center gap-2">
                        <span className="text-[14.5px] font-semibold text-[#172B3A]">
                          {role.name}
                        </span>
                        {role.isSystemRole && (
                          <Lock
                            className="w-3 h-3 text-[#94A3B8] shrink-0"
                            title="Protected System Role"
                          />
                        )}
                        <span className="text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">
                          · {role.discipline}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#64748B] mt-1 leading-relaxed">
                        {role.description}
                      </p>
                    </td>

                    <td className="py-4 px-4 align-top text-[13px] text-[#172B3A] whitespace-nowrap">
                      {role.departmentScope}
                      <span className="block text-[11px] text-[#94A3B8] tabular-nums mt-0.5">
                        Modified {formatDate(role.updatedAt)}
                      </span>
                    </td>

                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setUsersDrawerRole(role)}
                        className="text-[13px] font-medium text-[#147F80] hover:underline tabular-nums"
                      >
                        {role.members.length} user{role.members.length !== 1 ? 's' : ''}
                      </button>
                    </td>

                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      <span className="text-[13px] font-medium text-[#172B3A] tabular-nums">
                        {role.moduleCount} / {ALL_IAM_MODULES.length} modules
                      </span>
                      <span className="block text-[11.5px] text-[#64748B] mt-0.5">
                        {role.moduleCount === ALL_IAM_MODULES.length
                          ? 'Full access policy'
                          : role.moduleCount >= 8
                          ? 'Multi-department operational'
                          : 'Scoped clinical / unit'}
                      </span>
                    </td>

                    <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2 text-[12px]">
                        <button
                          type="button"
                          onClick={() => onConfigurePermissions(role.name)}
                          className="h-7 px-2.5 rounded-md text-[#147F80] hover:bg-[#F0FDFA] font-medium inline-flex items-center gap-1 transition-colors"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>Permissions</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(role)}
                          className="h-7 px-2 rounded-md text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7] font-medium inline-flex items-center gap-1 transition-colors"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDuplicateRole(role.id)}
                          className="h-7 px-2 rounded-md text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7] font-medium inline-flex items-center gap-1 transition-colors"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Duplicate</span>
                        </button>

                        {!role.isSystemRole && (
                          <button
                            type="button"
                            disabled={role.members.length > 0}
                            onClick={() => setDeleteTarget(role)}
                            title={
                              role.members.length > 0
                                ? 'Reassign users before deleting'
                                : 'Delete Custom Role'
                            }
                            className="h-7 w-7 rounded-md text-[#DC5353] hover:bg-[#FEF2F2] disabled:opacity-30 inline-flex items-center justify-center transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Responsive Mobile Role Cards */}
      <div className="md:hidden space-y-2.5">
        {enrichedRoles.length === 0 ? (
          <div className="bg-white border border-[#E5EDF1] rounded-lg p-8 text-center text-[13px] text-[#64748B]">
            No roles match this filter.
          </div>
        ) : (
          enrichedRoles.map((role) => (
            <div
              key={`mob-role-${role.id}`}
              className="bg-white border border-[#E5EDF1] rounded-xl p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[15px] font-semibold text-[#172B3A]">
                      {role.name}
                    </span>
                    {role.isSystemRole && <Lock className="w-3 h-3 text-[#94A3B8]" />}
                  </div>
                  <p className="text-[12px] text-[#64748B]">
                    {role.discipline} &middot; {role.departmentScope}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setUsersDrawerRole(role)}
                  className="text-[12.5px] font-semibold text-[#147F80] tabular-nums shrink-0"
                >
                  {role.members.length} user{role.members.length !== 1 ? 's' : ''}
                </button>
              </div>

              <p className="text-[12.5px] text-[#64748B] leading-relaxed">{role.description}</p>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1F5F7] text-[12px]">
                <span className="font-medium text-[#172B3A] tabular-nums">
                  {role.moduleCount} / {ALL_IAM_MODULES.length} modules
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(role)}
                    className="h-8 px-2.5 rounded-md border border-[#E5EDF1] bg-white text-[#172B3A] font-medium"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onConfigurePermissions(role.name)}
                    className="h-8 px-3 rounded-md bg-[#147F80] text-white font-medium"
                  >
                    Permissions
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create / Edit Role Modal */}
      <Modal
        isOpen={Boolean(roleModal)}
        onClose={() => setRoleModal(null)}
        title={
          roleModal?.mode === 'create'
            ? 'Create Custom Hospital Role'
            : `Edit Role · ${roleModal?.role?.name || ''}`
        }
        subtitle="Configure role name, department scope, and starter module permissions."
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setRoleModal(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" form="role-form">
              {roleModal?.mode === 'create' ? 'Create Role' : 'Save Changes'}
            </Button>
          </div>
        }
      >
        <form id="role-form" onSubmit={handleSaveRole} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-medium text-[#172B3A] mb-1">Role Name *</label>
            <input
              type="text"
              required
              disabled={Boolean(roleModal?.role?.isSystemRole)}
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g., Clinical Informatics Lead"
              className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] disabled:opacity-60 text-[#172B3A]"
            />
          </div>

          <div>
            <label className="block font-medium text-[#172B3A] mb-1">Department Scope *</label>
            <input
              type="text"
              required
              value={formScope}
              onChange={(e) => setFormScope(e.target.value)}
              className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
            />
          </div>

          <div>
            <label className="block font-medium text-[#172B3A] mb-1">Description *</label>
            <textarea
              rows={2}
              required
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
            />
          </div>

          {roleModal?.mode === 'create' && (
            <div>
              <label className="block font-medium text-[#172B3A] mb-1">
                Starter Permission Template
              </label>
              <select
                value={formTemplateId}
                onChange={(e) => setFormTemplateId(e.target.value)}
                className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              >
                {PERMISSION_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </form>
      </Modal>

      {/* Assigned Users Modal */}
      <Modal
        isOpen={Boolean(usersDrawerRole)}
        onClose={() => setUsersDrawerRole(null)}
        title={`Assigned Users · ${usersDrawerRole?.name || ''}`}
        subtitle={`${usersDrawerRole?.members?.length || 0} account(s)`}
        size="md"
        footer={
          <Button variant="secondary" size="sm" onClick={() => setUsersDrawerRole(null)}>
            Close
          </Button>
        }
      >
        {usersDrawerRole && (
          <div className="divide-y divide-[#EEF2F5] max-h-[380px] overflow-y-auto">
            {usersDrawerRole.members.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#64748B]">
                No accounts assigned to this role.
              </p>
            ) : (
              usersDrawerRole.members.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setUsersDrawerRole(null);
                    onOpenUserProfile(u);
                  }}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAFBFC] px-1"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={u.name} src={u.avatar} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#172B3A] truncate">
                        {u.name} <span className="font-mono text-[#94A3B8]">({u.id})</span>
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate">{u.department}</p>
                    </div>
                  </div>
                  <span className="text-[11.5px] font-medium text-[#64748B]">{u.status}</span>
                </button>
              ))
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteRole(deleteTarget.id);
        }}
        title="Delete Custom Role"
        message={`Delete unused custom role "${deleteTarget?.name || ''}"?`}
        confirmLabel="Delete Role"
        variant="danger"
      />
    </div>
  );
}
