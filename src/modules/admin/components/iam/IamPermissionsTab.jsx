import React, { useEffect, useMemo, useState } from 'react';
import { Check, Lock, Minus, RotateCcw, Save } from 'lucide-react';
import Button from '../../../../components/common/Button';
import ConfirmDialog from '../../../../components/common/ConfirmDialog';
import {
  ALL_IAM_MODULES,
  DEFAULT_HOSPITAL_ROLES,
  IAM_MODULE_GROUPS,
  PERMISSION_ACTIONS,
  PERMISSION_TEMPLATES,
  buildPermissionsFromRules,
  countGrantedModules,
} from './iamConstants';

function summarizeModuleGrant(permRow = {}) {
  if (!permRow.view) return { label: '—', active: false };
  if (permRow.manage && permRow.delete && permRow.approve) {
    return { label: 'Full', active: true };
  }
  if (permRow.manage) return { label: 'Manage', active: true };
  if (permRow.approve) return { label: 'Approve', active: true };
  if (permRow.edit || permRow.create) return { label: 'Edit', active: true };
  return { label: 'View', active: true };
}

/**
 * Clean Enterprise RBAC Permission Matrix (Section 10).
 * Supports both Selected-Role 7-Action Granular Configuration (Modules × Actions)
 * AND Side-by-Side Role Comparison View (Rows: Modules × Columns: Roles)
 * with restrained visual indicators and zero box clutter.
 */
export default function IamPermissionsTab({
  roles = [],
  selectedRoleName,
  onSelectRole,
  onSavePermissions,
  onRestoreDefaults,
}) {
  const [matrixMode, setMatrixMode] = useState('role-detail'); // role-detail | compare-roles

  const activeRole = useMemo(
    () => roles.find((r) => r.name === selectedRoleName) || roles[0],
    [roles, selectedRoleName]
  );

  const [draftPermissions, setDraftPermissions] = useState(() =>
    JSON.parse(JSON.stringify(activeRole?.permissions || {}))
  );
  const [templateChoice, setTemplateChoice] = useState('');
  const [restoreConfirm, setRestoreConfirm] = useState(false);

  useEffect(() => {
    setDraftPermissions(JSON.parse(JSON.stringify(activeRole?.permissions || {})));
    setTemplateChoice('');
  }, [activeRole]);

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draftPermissions) !== JSON.stringify(activeRole?.permissions || {}),
    [draftPermissions, activeRole]
  );

  const isDefaultRestorable = useMemo(
    () => DEFAULT_HOSPITAL_ROLES.some((d) => d.name === activeRole?.name),
    [activeRole]
  );

  const toggleCell = (modKey, actionKey) => {
    if (
      activeRole?.name === 'Administrator' &&
      modKey === 'usersRoles' &&
      (actionKey === 'view' || actionKey === 'manage')
    ) {
      return;
    }
    setDraftPermissions((prev) => ({
      ...prev,
      [modKey]: {
        ...(prev[modKey] || {}),
        [actionKey]: !prev[modKey]?.[actionKey],
      },
    }));
  };

  const toggleRowAll = (modKey, grant) => {
    const nextRow = {};
    PERMISSION_ACTIONS.forEach((a) => {
      if (
        activeRole?.name === 'Administrator' &&
        modKey === 'usersRoles' &&
        (a.key === 'view' || a.key === 'manage')
      ) {
        nextRow[a.key] = true;
      } else {
        nextRow[a.key] = grant;
      }
    });
    setDraftPermissions((prev) => ({
      ...prev,
      [modKey]: nextRow,
    }));
  };

  const handleApplyTemplate = (tplId) => {
    setTemplateChoice(tplId);
    const tpl = PERMISSION_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    const next = buildPermissionsFromRules(tpl.rules);
    if (activeRole?.name === 'Administrator') {
      next.usersRoles = { ...(next.usersRoles || {}), view: true, manage: true };
    }
    setDraftPermissions(next);
  };

  const grantedCount = countGrantedModules(draftPermissions);

  return (
    <div className="space-y-4 pt-1">
      {/* Selected Role Context & Matrix Mode Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-3 border-b border-[#E5EDF1]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#172B3A]">
              {matrixMode === 'compare-roles'
                ? 'Cross-Role Access Comparison'
                : `${activeRole?.name} Permissions`}
            </h2>
            {matrixMode === 'role-detail' && (
              <span className="font-mono text-[11.5px] text-[#147F80] font-semibold tabular-nums">
                {grantedCount} / {ALL_IAM_MODULES.length} modules
              </span>
            )}
          </div>
          <p className="text-[12.5px] text-[#64748B]">
            {matrixMode === 'compare-roles'
              ? 'Modules arranged across every hospital role. Select any role column to edit granular actions.'
              : activeRole?.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Clean Toggle between Selected Role Detail & Compare Roles Matrix */}
          <div className="flex items-center gap-3 text-[12.5px] mr-2">
            <button
              type="button"
              onClick={() => setMatrixMode('role-detail')}
              className={`transition-colors ${
                matrixMode === 'role-detail'
                  ? 'font-semibold text-[#172B3A] underline decoration-[#147F80] decoration-2 underline-offset-[6px]'
                  : 'font-medium text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              Selected Role
            </button>
            <button
              type="button"
              onClick={() => setMatrixMode('compare-roles')}
              className={`transition-colors ${
                matrixMode === 'compare-roles'
                  ? 'font-semibold text-[#172B3A] underline decoration-[#147F80] decoration-2 underline-offset-[6px]'
                  : 'font-medium text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              All Roles Grid
            </button>
          </div>

          {matrixMode === 'role-detail' && (
            <>
              <select
                value={activeRole?.name || ''}
                onChange={(e) => onSelectRole(e.target.value)}
                aria-label="Select hospital role"
                className="h-9 px-3 text-[12.5px] font-semibold border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.name}>
                    Role: {r.name}
                  </option>
                ))}
              </select>

              <select
                value={templateChoice}
                onChange={(e) => handleApplyTemplate(e.target.value)}
                aria-label="Apply permission template"
                className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#64748B] hover:text-[#172B3A]"
              >
                <option value="">Apply Template...</option>
                {PERMISSION_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              {isDefaultRestorable && (
                <button
                  type="button"
                  onClick={() => setRestoreConfirm(true)}
                  className="h-9 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[12px] font-medium text-[#64748B] hover:text-[#172B3A] inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Defaults
                </button>
              )}

              <Button
                size="sm"
                variant="primary"
                icon={Save}
                disabled={!hasUnsavedChanges}
                onClick={() => onSavePermissions(activeRole.id, draftPermissions)}
                className="h-9"
              >
                Save Changes
              </Button>
            </>
          )}
        </div>
      </div>

      {hasUnsavedChanges && matrixMode === 'role-detail' && (
        <div className="py-2 px-1 flex items-center justify-between gap-2 text-[12.5px] text-[#B45309] border-b border-[#FDE68A]">
          <span>
            Unsaved edits staged for <strong>{activeRole?.name}</strong> — save to apply updated permissions.
          </span>
          <button
            type="button"
            onClick={() =>
              setDraftPermissions(JSON.parse(JSON.stringify(activeRole?.permissions || {})))
            }
            className="font-semibold underline"
          >
            Discard
          </button>
        </div>
      )}

      {/* Clear Permission Action Guide */}
      {matrixMode === 'role-detail' && (
        <div className="bg-white border border-[#E5EDF1] rounded-lg px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B] mb-2">
            What Each Permission Level Means
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-x-4 gap-y-1.5 text-[12px]">
            {PERMISSION_ACTIONS.map((a) => (
              <div key={`guide-${a.key}`}>
                <strong className="font-semibold text-[#172B3A]">{a.label}:</strong>{' '}
                <span className="text-[#64748B]">{a.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {matrixMode === 'compare-roles' ? (
        /* Rows: Application Modules × Columns: All Roles */
        <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11px] font-semibold uppercase tracking-[0.05em] text-[#64748B]">
                  <th className="py-3 px-4 min-w-[180px] sticky left-0 bg-[#FAFBFC] z-10">
                    Module
                  </th>
                  {roles.map((r) => (
                    <th key={r.id} className="py-3 px-3 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectRole(r.name);
                          setMatrixMode('role-detail');
                        }}
                        className="hover:text-[#147F80] transition-colors"
                      >
                        {r.name}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {IAM_MODULE_GROUPS.map((grp) => (
                  <React.Fragment key={grp.group}>
                    <tr className="bg-[#FAFBFC]/70 border-y border-[#EEF2F5]">
                      <td
                        colSpan={roles.length + 1}
                        className="px-4 py-1.5 text-[10.5px] font-bold tracking-[0.09em] text-[#64748B]"
                      >
                        {grp.group}
                      </td>
                    </tr>
                    {grp.modules.map((mod) => (
                      <tr
                        key={mod.key}
                        className="border-b border-[#EEF2F5] hover:bg-[#FAFBFC] transition-colors"
                      >
                        <td className="py-2.5 px-4 text-[13px] font-medium text-[#172B3A] sticky left-0 bg-white">
                          {mod.label}
                        </td>
                        {roles.map((r) => {
                          const summary = summarizeModuleGrant(r.permissions?.[mod.key]);
                          return (
                            <td key={`${r.id}-${mod.key}`} className="py-2.5 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectRole(r.name);
                                  setMatrixMode('role-detail');
                                }}
                                className={`text-[12px] font-medium transition-colors ${
                                  summary.active
                                    ? 'text-[#147F80] hover:underline'
                                    : 'text-[#CBD5E1] hover:text-[#64748B]'
                                }`}
                              >
                                {summary.label}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Rows: Application Modules × Columns: 7 Action Privileges */
        <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  <th className="py-3 px-4 min-w-[210px]">Application Module</th>
                  {PERMISSION_ACTIONS.map((a) => (
                    <th key={a.key} className="py-3 px-3 text-center w-20">
                      {a.label}
                    </th>
                  ))}
                  <th className="py-3 px-4 text-right">Row</th>
                </tr>
              </thead>
              <tbody>
                {IAM_MODULE_GROUPS.map((grp) => (
                  <React.Fragment key={grp.group}>
                    <tr className="bg-[#FAFBFC]/60 border-y border-[#EEF2F5]">
                      <td
                        colSpan={PERMISSION_ACTIONS.length + 2}
                        className="px-4 py-1.5 text-[10.5px] font-bold tracking-[0.09em] text-[#64748B]"
                      >
                        {grp.group}
                      </td>
                    </tr>
                    {grp.modules.map((mod) => {
                      const rowPerms = draftPermissions[mod.key] || {};
                      const allChecked = PERMISSION_ACTIONS.every((a) => Boolean(rowPerms[a.key]));

                      return (
                        <tr
                          key={mod.key}
                          className="border-b border-[#EEF2F5] hover:bg-[#FAFBFC] transition-colors"
                        >
                          <td className="py-3 px-4 text-[13.5px] font-medium text-[#172B3A]">
                            <div className="flex items-center gap-1.5">
                              <span>{mod.label}</span>
                              {activeRole?.name === 'Administrator' && mod.adminLocked && (
                                <Lock
                                  className="w-3 h-3 text-[#94A3B8]"
                                  title="View/Manage locked for Administrator safety"
                                />
                              )}
                            </div>
                          </td>

                          {PERMISSION_ACTIONS.map((act) => {
                            const granted = Boolean(rowPerms[act.key]);
                            const locked =
                              activeRole?.name === 'Administrator' &&
                              mod.adminLocked &&
                              (act.key === 'view' || act.key === 'manage');

                            return (
                              <td key={act.key} className="py-3 px-3 text-center">
                                <button
                                  type="button"
                                  disabled={locked}
                                  onClick={() => toggleCell(mod.key, act.key)}
                                  title={`${mod.label} — ${act.label}: ${granted ? 'Granted' : 'Restricted'}`}
                                  className={`w-7 h-7 rounded-md inline-flex items-center justify-center transition-colors ${
                                    granted
                                      ? 'text-[#147F80] hover:bg-[#F0FDFA]'
                                      : 'text-[#CBD5E1] hover:text-[#64748B] hover:bg-[#F1F5F7]'
                                  } ${locked ? 'opacity-65 cursor-not-allowed' : ''}`}
                                >
                                  {granted ? (
                                    <Check className="w-4 h-4" strokeWidth={2.25} />
                                  ) : (
                                    <Minus className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </td>
                            );
                          })}

                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => toggleRowAll(mod.key, !allChecked)}
                              className="text-[12px] font-medium text-[#64748B] hover:text-[#147F80] transition-colors"
                            >
                              {allChecked ? 'Clear' : 'Grant all'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={restoreConfirm}
        onClose={() => setRestoreConfirm(false)}
        onConfirm={() => onRestoreDefaults(activeRole?.id)}
        title={`Restore Default Permissions · ${activeRole?.name || ''}`}
        message={`Reset all module privileges for ${activeRole?.name || ''} back to hospital defaults?`}
        confirmLabel="Restore Defaults"
        variant="primary"
      />
    </div>
  );
}
