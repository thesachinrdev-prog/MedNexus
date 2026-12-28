import React, { useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Button from '../../../../components/common/Button';
import Modal from '../../../../components/common/Modal';
import { ALL_IAM_MODULES } from './iamConstants';

const STEPS = [
  { id: 1, label: '1. Personal Info' },
  { id: 2, label: '2. Professional' },
  { id: 3, label: '3. Security' },
  { id: 4, label: '4. Access Scope' },
  { id: 5, label: '5. Review' },
];

const WORKSPACES = [
  'Admin Portal',
  'Doctor Workspace',
  'Receptionist Workspace',
  'Departmental Module Access',
];

/**
 * 5-Step Hospital User Provisioning & Account Editing Wizard (Section 6).
 */
export default function IamProvisionModal({
  isOpen,
  editingUser = null,
  roles = [],
  departments = [],
  onClose,
  onSubmit,
}) {
  const [step, setStep] = useState(1);
  const [err, setErr] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    avatar: '',
    employeeId: '',
    department: 'General Medicine',
    designation: 'Consultant Physician',
    role: 'Doctor',
    onboardingMode: 'password', // password | invite
    tempPassword: '',
    passwordResetRequired: true,
    mfaEnabled: true,
    status: 'Active',
    departmentScope: 'General Medicine',
    workspaceAccess: 'Doctor Workspace',
  });

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setErr('');
    if (editingUser) {
      setForm({
        name: editingUser.name || '',
        email: editingUser.email || '',
        phone: editingUser.phone || '',
        avatar: editingUser.avatar || '',
        employeeId: editingUser.employeeId || '',
        department: editingUser.department || 'Hospital Administration',
        designation: editingUser.designation || '',
        role: editingUser.role || 'Doctor',
        onboardingMode: 'password',
        tempPassword: '',
        passwordResetRequired: Boolean(editingUser.passwordResetRequired),
        mfaEnabled: Boolean(editingUser.mfaEnabled),
        status: editingUser.status || 'Active',
        departmentScope: editingUser.departmentScope || editingUser.department || '',
        workspaceAccess: editingUser.workspaceAccess || 'Admin Portal',
      });
    } else {
      const randId = `EMP-${Math.floor(1100 + Math.random() * 8800)}`;
      setForm({
        name: '',
        email: '',
        phone: '+91 ',
        avatar: '',
        employeeId: randId,
        department: departments[0]?.name || 'Cardiology',
        designation: 'Attending Physician',
        role: 'Doctor',
        onboardingMode: 'password',
        tempPassword: `Mnx#${Math.floor(1000 + Math.random() * 9000)}`,
        passwordResetRequired: true,
        mfaEnabled: true,
        status: 'Active',
        departmentScope: departments[0]?.name || 'Cardiology',
        workspaceAccess: 'Doctor Workspace',
      });
    }
  }, [isOpen, editingUser, departments]);

  const selectedRoleObj = useMemo(
    () => roles.find((r) => r.name === form.role) || roles[0],
    [roles, form.role]
  );

  const grantedModules = useMemo(() => {
    if (!selectedRoleObj?.permissions) return [];
    return ALL_IAM_MODULES.filter((m) => selectedRoleObj.permissions?.[m.key]?.view);
  }, [selectedRoleObj]);

  const deptOptions = useMemo(() => {
    const base = [
      'Hospital Administration',
      'Front Desk Operations',
      'Diagnostics & Lab',
      'Central Pharmacy',
      'Finance & Insurance',
      'Human Resources',
      ...departments.map((d) => d.name),
    ];
    return Array.from(new Set(base));
  }, [departments]);

  const validateStep = (targetStep) => {
    setErr('');
    if (step === 1 && targetStep > 1) {
      if (!form.name.trim()) return 'Full name is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        return 'Enter a valid hospital email address.';
      }
      if (!form.phone.trim() || form.phone.trim().length < 7) {
        return 'Enter a valid contact phone number.';
      }
    }
    if (step === 2 && targetStep > 2) {
      if (!form.employeeId.trim()) return 'Employee ID is required.';
      if (!form.designation.trim()) return 'Professional designation is required.';
    }
    if (step === 3 && targetStep > 3 && !editingUser) {
      if (form.onboardingMode === 'password' && form.tempPassword.trim().length < 6) {
        return 'Temporary password must be at least 6 characters.';
      }
    }
    return '';
  };

  const goToStep = (nextStep) => {
    const message = validateStep(nextStep);
    if (message) {
      setErr(message);
      return;
    }
    setStep(nextStep);
  };

  const handleFinish = () => {
    const message = validateStep(5);
    if (message) {
      setErr(message);
      return;
    }
    onSubmit(form, editingUser);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingUser ? `Edit User Account · ${editingUser.id}` : 'Add New Hospital User'}
      subtitle="Step-by-step setup for staff profile, role assignment, login security, and hospital access."
      size="lg"
      footer={
        <div className="flex items-center justify-between gap-2 w-full">
          <div>
            {step > 1 && (
              <Button variant="secondary" size="sm" onClick={() => setStep((s) => s - 1)}>
                Previous
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            {step < 5 ? (
              <Button variant="primary" size="sm" onClick={() => goToStep(step + 1)}>
                Continue
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                icon={CheckCircle2}
                onClick={handleFinish}
              >
                {editingUser ? 'Save Account Updates' : 'Create User Account'}
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        {/* Step Indicator */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => (s.id <= step ? setStep(s.id) : goToStep(s.id))}
              className={`px-2 py-2 rounded-lg border text-[11px] font-medium truncate text-center transition-colors ${
                step === s.id
                  ? 'bg-[#F0FDFA] border-[#147F80] text-[#147F80] font-semibold'
                  : s.id < step
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#16A37A]'
                  : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#64748B]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {err && (
          <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#DC5353]">
            {err}
          </div>
        )}

        {/* STEP 1: Personal Information */}
        {step === 1 && (
          <div className="space-y-3.5">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1]">
              <Avatar name={form.name || 'New User'} src={form.avatar} size="md" />
              <div className="min-w-0">
                <p className="font-semibold text-[#172B3A]">
                  {form.name || 'New Staff Identity'}
                </p>
                <p className="text-[11px] text-[#64748B] truncate">
                  {form.email || 'user@mednexus.in'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#172B3A] mb-1">Full Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g., Dr. S. Karthikeyan"
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white text-[#172B3A]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#172B3A] mb-1">Email Address *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="name@mednexus.in"
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white text-[#172B3A]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#172B3A] mb-1">Phone Number *</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+91 98400 00000"
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white text-[#172B3A]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#172B3A] mb-1">
                  Profile Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={form.avatar}
                  onChange={(e) => setForm((f) => ({ ...f, avatar: e.target.value }))}
                  placeholder="https://..."
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white text-[#172B3A]"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Professional Information */}
        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-medium text-[#172B3A] mb-1">Employee ID *</label>
              <input
                type="text"
                value={form.employeeId}
                onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))}
                className="w-full h-9 px-3 font-mono border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>

            <div>
              <label className="block font-medium text-[#172B3A] mb-1">Assigned Role *</label>
              <select
                value={form.role}
                onChange={(e) => {
                  const nextRole = e.target.value;
                  const roleObj = roles.find((r) => r.name === nextRole);
                  setForm((f) => ({
                    ...f,
                    role: nextRole,
                    designation: f.designation || roleObj?.name || nextRole,
                    workspaceAccess:
                      nextRole === 'Doctor'
                        ? 'Doctor Workspace'
                        : nextRole === 'Receptionist'
                        ? 'Receptionist Workspace'
                        : 'Admin Portal',
                  }));
                }}
                className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium text-[#172B3A] mb-1">Department *</label>
              <select
                value={form.department}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    department: e.target.value,
                    departmentScope: e.target.value,
                  }))
                }
                className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              >
                {deptOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium text-[#172B3A] mb-1">Designation *</label>
              <input
                type="text"
                value={form.designation}
                onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))}
                placeholder="e.g., Senior Consultant"
                className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
          </div>
        )}

        {/* STEP 3: Account Security */}
        {step === 3 && (
          <div className="space-y-3.5">
            {!editingUser && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({ ...f, onboardingMode: 'password', status: 'Active' }))
                  }
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    form.onboardingMode === 'password'
                      ? 'bg-[#F0FDFA] border-[#147F80] text-[#172B3A] font-semibold'
                      : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#64748B]'
                  }`}
                >
                  <p>Temporary Password</p>
                  <p className="text-[11px] opacity-80 mt-0.5">
                    Provision active seat immediately
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      onboardingMode: 'invite',
                      status: 'Pending Invitation',
                    }))
                  }
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    form.onboardingMode === 'invite'
                      ? 'bg-[#EFF6FF] border-[#4285C5] text-[#172B3A] font-semibold'
                      : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#64748B]'
                  }`}
                >
                  <p>Email Onboarding Invitation</p>
                  <p className="text-[11px] opacity-80 mt-0.5">
                    Track as Pending Invitation
                  </p>
                </button>
              </div>
            )}

            {form.onboardingMode === 'password' && !editingUser && (
              <div>
                <label className="block font-medium text-[#172B3A] mb-1">
                  Temporary Password *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.tempPassword}
                    onChange={(e) => setForm((f) => ({ ...f, tempPassword: e.target.value }))}
                    className="flex-1 h-9 px-3 font-mono border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        tempPassword: `Mnx#${Math.floor(1000 + Math.random() * 9000)}`,
                      }))
                    }
                    className="h-9 px-3 rounded-lg border border-[#E5EDF1] bg-white text-xs font-medium text-[#147F80] inline-flex items-center gap-1"
                  >
                    <KeyRound className="w-3.5 h-3.5" /> Regenerate
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.passwordResetRequired}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, passwordResetRequired: e.target.checked }))
                  }
                  className="mt-0.5 rounded border-[#CBD5E1] text-[#147F80]"
                />
                <div>
                  <p className="font-semibold text-[#172B3A]">Require Password Rotation</p>
                  <p className="text-[11px] text-[#64748B]">
                    User must update credential on next sign-in
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.mfaEnabled}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, mfaEnabled: e.target.checked }))
                  }
                  className="mt-0.5 rounded border-[#CBD5E1] text-[#147F80]"
                />
                <div>
                  <p className="font-semibold text-[#172B3A]">Enforce 2FA Verification</p>
                  <p className="text-[11px] text-[#64748B]">
                    Mandate two-factor verification on every session
                  </p>
                </div>
              </label>
            </div>
          </div>
        )}

        {/* STEP 4: Access Configuration */}
        {step === 4 && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#172B3A] mb-1">
                  Department Restriction / Scope
                </label>
                <input
                  type="text"
                  value={form.departmentScope}
                  onChange={(e) => setForm((f) => ({ ...f, departmentScope: e.target.value }))}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#172B3A] mb-1">Workspace Access</label>
                <select
                  value={form.workspaceAccess}
                  onChange={(e) => setForm((f) => ({ ...f, workspaceAccess: e.target.value }))}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
                >
                  {WORKSPACES.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#172B3A] inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#147F80]" />
                  Assigned Role Policy Preview ({form.role})
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#147F80]">
                  {grantedModules.length} Modules
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {grantedModules.map((m) => (
                  <span
                    key={m.key}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#CCFBF1] text-[11px] font-medium text-[#147F80]"
                  >
                    <Check className="w-3 h-3" /> {m.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: Review & Confirmation */}
        {step === 5 && (
          <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#147F80]">
              Provisioning Confirmation Summary
            </p>
            <div className="grid grid-cols-2 gap-3 bg-white rounded-lg border border-[#E5EDF1] p-3.5">
              <div>
                <span className="text-[#64748B]">Full Name</span>
                <p className="font-semibold text-[#172B3A]">{form.name}</p>
              </div>
              <div>
                <span className="text-[#64748B]">Email &amp; Phone</span>
                <p className="font-medium text-[#172B3A] truncate">
                  {form.email} &middot; {form.phone}
                </p>
              </div>
              <div>
                <span className="text-[#64748B]">Role &amp; Employee ID</span>
                <p className="font-semibold text-[#147F80]">
                  {form.role} ({form.employeeId})
                </p>
              </div>
              <div>
                <span className="text-[#64748B]">Department &amp; Workspace</span>
                <p className="font-medium text-[#172B3A]">
                  {form.department} &middot; {form.workspaceAccess}
                </p>
              </div>
              <div>
                <span className="text-[#64748B]">Security &amp; Status</span>
                <p className="font-semibold text-[#172B3A]">
                  {form.mfaEnabled ? '2FA Enforced' : '2FA Disabled'} &middot; {form.status}
                </p>
              </div>
              <div>
                <span className="text-[#64748B]">Granted Modules</span>
                <p className="font-semibold text-[#147F80] tabular-nums">
                  {grantedModules.length} of {ALL_IAM_MODULES.length} authorized
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
