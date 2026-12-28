import dayjs from 'dayjs';

const d = (offset) => dayjs().add(offset, 'day').format('YYYY-MM-DD');
const today = dayjs().format('YYYY-MM-DD');

export const PERMISSION_ACTIONS = [
  { key: 'view', label: 'View', description: 'Open pages and read records' },
  { key: 'create', label: 'Create', description: 'Add new patient, staff, or operational entries' },
  { key: 'edit', label: 'Edit', description: 'Update existing records and statuses' },
  { key: 'delete', label: 'Delete', description: 'Permanently remove records' },
  { key: 'approve', label: 'Approve', description: 'Sign off clinical, lab, or financial approvals' },
  { key: 'export', label: 'Export', description: 'Download PDF or spreadsheet reports' },
  { key: 'manage', label: 'Manage', description: 'Configure rules, schedules, or policies' },
];

export const IAM_MODULE_GROUPS = [
  {
    group: 'ADMINISTRATION',
    modules: [
      { key: 'dashboard', label: 'Dashboard' },
      { key: 'departments', label: 'Departments' },
      { key: 'usersRoles', label: 'Users & Roles', adminLocked: true },
    ],
  },
  {
    group: 'CLINICAL',
    modules: [
      { key: 'patients', label: 'Patients' },
      { key: 'doctors', label: 'Doctors' },
      { key: 'medicalRecords', label: 'Medical Records' },
      { key: 'appointments', label: 'Appointments' },
    ],
  },
  {
    group: 'OPERATIONS',
    modules: [
      { key: 'opManagement', label: 'OP Management' },
      { key: 'ipManagement', label: 'IP Management' },
      { key: 'bedsWards', label: 'Beds & Wards' },
      { key: 'laboratory', label: 'Laboratory' },
      { key: 'pharmacy', label: 'Pharmacy' },
    ],
  },
  {
    group: 'FINANCE',
    modules: [
      { key: 'billingFinance', label: 'Billing & Finance' },
      { key: 'insurance', label: 'Insurance' },
      { key: 'expenses', label: 'Expenses' },
    ],
  },
  {
    group: 'INTELLIGENCE',
    modules: [{ key: 'analytics', label: 'Reports & Analytics' }],
  },
  {
    group: 'SYSTEM',
    modules: [{ key: 'settings', label: 'System Settings' }],
  },
];

export const ALL_IAM_MODULES = IAM_MODULE_GROUPS.flatMap((g) =>
  g.modules.map((m) => ({ ...m, group: g.group }))
);

/**
 * Maps PortalShell navigation paths (Admin, Doctor, Receptionist) to canonical RBAC module keys
 * so toggling View permission in the Matrix updates live navigation & route gating.
 */
export const ROUTE_TO_MODULE_MAP = [
  { prefix: '/admin/dashboard', module: 'dashboard' },
  { prefix: '/admin/departments', module: 'departments' },
  { prefix: '/admin/users', module: 'usersRoles' },
  { prefix: '/admin/settings', module: 'settings' },
  { prefix: '/admin/notifications', module: 'dashboard' },
  { prefix: '/admin/patients', module: 'patients' },
  { prefix: '/admin/doctors', module: 'doctors' },
  { prefix: '/admin/staff', module: 'departments' },
  { prefix: '/admin/clinical-alerts', module: 'medicalRecords' },
  { prefix: '/admin/appointments', module: 'appointments' },
  { prefix: '/admin/op-management', module: 'opManagement' },
  { prefix: '/admin/ip-management', module: 'ipManagement' },
  { prefix: '/admin/bed-management', module: 'bedsWards' },
  { prefix: '/admin/laboratory', module: 'laboratory' },
  { prefix: '/admin/pharmacy', module: 'pharmacy' },
  { prefix: '/admin/billing/claims', module: 'insurance' },
  { prefix: '/admin/billing/providers', module: 'insurance' },
  { prefix: '/admin/billing/manage-expenses', module: 'expenses' },
  { prefix: '/admin/billing/expense-overview', module: 'expenses' },
  { prefix: '/admin/billing', module: 'billingFinance' },
  { prefix: '/admin/analytics', module: 'analytics' },
  // Doctor workspace routes
  { prefix: '/doctor/dashboard', module: 'dashboard' },
  { prefix: '/doctor/patients', module: 'patients' },
  { prefix: '/doctor/appointments', module: 'appointments' },
  { prefix: '/doctor/consultations', module: 'medicalRecords' },
  { prefix: '/doctor/records', module: 'medicalRecords' },
  { prefix: '/doctor/prescriptions', module: 'pharmacy' },
  { prefix: '/doctor/laboratory', module: 'laboratory' },
  // Receptionist workspace routes
  { prefix: '/receptionist/dashboard', module: 'dashboard' },
  { prefix: '/receptionist/register', module: 'patients' },
  { prefix: '/receptionist/patients', module: 'patients' },
  { prefix: '/receptionist/medical-history', module: 'medicalRecords' },
  { prefix: '/receptionist/schedule', module: 'appointments' },
  { prefix: '/receptionist/doctors', module: 'doctors' },
  { prefix: '/receptionist/check-in', module: 'appointments' },
  { prefix: '/receptionist/op', module: 'opManagement' },
  { prefix: '/receptionist/ip', module: 'ipManagement' },
  { prefix: '/receptionist/beds', module: 'bedsWards' },
  { prefix: '/receptionist/billing', module: 'billingFinance' },
  { prefix: '/receptionist/reports', module: 'analytics' },
  { prefix: '/receptionist/settings', module: 'settings' },
];

const UNPREFIXED_ADMIN_PREFIXES = [
  '/patients',
  '/doctors',
  '/appointments',
  '/op-management',
  '/ip-management',
  '/bed-management',
  '/pharmacy',
  '/laboratory',
  '/billing',
  '/analytics',
  '/settings',
];

export function resolveModuleKeyForPath(pathname = '') {
  let clean = String(pathname).toLowerCase();
  if (
    UNPREFIXED_ADMIN_PREFIXES.some(
      (prefix) => clean === prefix || clean.startsWith(`${prefix}/`)
    )
  ) {
    clean = `/admin${clean}`;
  }
  const hit = ROUTE_TO_MODULE_MAP.find(
    (item) => clean === item.prefix || clean.startsWith(`${item.prefix}/`)
  );
  return hit?.module || null;
}

export function buildEmptyPermissions() {
  const map = {};
  ALL_IAM_MODULES.forEach((m) => {
    map[m.key] = {
      view: false,
      create: false,
      edit: false,
      delete: false,
      approve: false,
      export: false,
      manage: false,
    };
  });
  return map;
}

export function buildPermissionsFromRules(rules = {}) {
  const base = buildEmptyPermissions();
  Object.entries(rules).forEach(([modKey, allowedActions]) => {
    if (!base[modKey]) return;
    if (allowedActions === 'ALL') {
      PERMISSION_ACTIONS.forEach((a) => {
        base[modKey][a.key] = true;
      });
    } else if (Array.isArray(allowedActions)) {
      allowedActions.forEach((act) => {
        if (act in base[modKey]) base[modKey][act] = true;
      });
    }
  });
  return base;
}

export const PERMISSION_TEMPLATES = [
  {
    id: 'full-admin',
    name: 'Full Executive Admin',
    description: 'Unrestricted governance across administration, clinical ops, finance, and analytics.',
    rules: Object.fromEntries(ALL_IAM_MODULES.map((m) => [m.key, 'ALL'])),
  },
  {
    id: 'medical-director',
    name: 'Medical Director',
    description: 'Clinical & operational approval authority with executive reporting access.',
    rules: {
      dashboard: ['view', 'export'],
      departments: ['view', 'edit', 'approve', 'manage'],
      patients: ['view', 'create', 'edit', 'export'],
      doctors: ['view', 'create', 'edit', 'approve', 'manage'],
      medicalRecords: ['view', 'create', 'edit', 'approve', 'export'],
      appointments: ['view', 'approve'],
      opManagement: ['view', 'approve'],
      ipManagement: ['view', 'approve', 'manage'],
      bedsWards: ['view', 'approve'],
      laboratory: ['view', 'approve', 'export'],
      pharmacy: ['view', 'approve'],
      analytics: ['view', 'export', 'manage'],
    },
  },
  {
    id: 'physician',
    name: 'Attending Physician',
    description: 'Patient charts, consultations, diagnostic lab orders, prescriptions & referrals.',
    rules: {
      dashboard: ['view'],
      patients: ['view', 'create', 'edit'],
      doctors: ['view'],
      medicalRecords: ['view', 'create', 'edit', 'approve', 'export'],
      appointments: ['view', 'create', 'edit'],
      opManagement: ['view', 'create', 'edit'],
      ipManagement: ['view', 'edit'],
      bedsWards: ['view'],
      laboratory: ['view', 'create', 'export'],
      pharmacy: ['view', 'create'],
      analytics: ['view'],
    },
  },
  {
    id: 'nurse',
    name: 'Clinical Nursing Staff',
    description: 'Ward bed coordination, inpatient vitals/notes, critical alerts, and care monitoring.',
    rules: {
      dashboard: ['view'],
      patients: ['view', 'edit'],
      doctors: ['view'],
      medicalRecords: ['view', 'create', 'edit'],
      opManagement: ['view', 'edit'],
      ipManagement: ['view', 'create', 'edit'],
      bedsWards: ['view', 'edit', 'manage'],
      laboratory: ['view'],
      pharmacy: ['view'],
    },
  },
  {
    id: 'receptionist',
    name: 'Front Desk & Reception',
    description: 'Patient onboarding, check-in queues, OP registration, appointments & point-of-care billing.',
    rules: {
      dashboard: ['view'],
      patients: ['view', 'create', 'edit'],
      doctors: ['view'],
      medicalRecords: ['view'],
      appointments: ['view', 'create', 'edit', 'approve', 'manage'],
      opManagement: ['view', 'create', 'edit', 'manage'],
      ipManagement: ['view', 'create'],
      bedsWards: ['view'],
      billingFinance: ['view', 'create', 'edit', 'export'],
      analytics: ['view'],
    },
  },
  {
    id: 'pharmacist',
    name: 'Dispensary Pharmacist',
    description: 'Prescription verification, clinical dispensing, inventory batches, POs & pharmacy reports.',
    rules: {
      dashboard: ['view'],
      patients: ['view'],
      doctors: ['view'],
      pharmacy: 'ALL',
      billingFinance: ['view', 'create', 'export'],
      analytics: ['view', 'export'],
    },
  },
  {
    id: 'lab-tech',
    name: 'Laboratory Technologist',
    description: 'Specimen collection, analyzer processing, QC updates, and assay entry.',
    rules: {
      dashboard: ['view'],
      patients: ['view'],
      doctors: ['view'],
      laboratory: ['view', 'create', 'edit', 'export', 'manage'],
    },
  },
  {
    id: 'pathologist',
    name: 'Consultant Pathologist',
    description: 'Assay interpretation sign-off, critical value release, retest rejections & formulary.',
    rules: {
      dashboard: ['view'],
      patients: ['view'],
      medicalRecords: ['view', 'approve'],
      laboratory: 'ALL',
      analytics: ['view', 'export'],
    },
  },
  {
    id: 'billing',
    name: 'Billing & Insurance Officer',
    description: 'Patient invoicing, TPA insurance claims, payment reconciliation & hospital expenses.',
    rules: {
      dashboard: ['view'],
      patients: ['view'],
      billingFinance: 'ALL',
      insurance: 'ALL',
      expenses: 'ALL',
      analytics: ['view', 'export'],
    },
  },
  {
    id: 'hr',
    name: 'HR & Workforce Manager',
    description: 'Department rosters, staff provisioning coordination & administrative analytics.',
    rules: {
      dashboard: ['view'],
      departments: ['view', 'create', 'edit', 'manage'],
      doctors: ['view', 'create', 'edit'],
      usersRoles: ['view', 'create', 'edit'],
      analytics: ['view', 'export'],
    },
  },
];

const tpl = (id) =>
  buildPermissionsFromRules(
    PERMISSION_TEMPLATES.find((t) => t.id === id)?.rules || {}
  );

export const DEFAULT_HOSPITAL_ROLES = [
  {
    id: 'ROLE-ADMIN',
    name: 'Administrator',
    legacyAliases: ['Admin'],
    description: 'Full platform governance across operations, clinical departments, RBAC security, and hospital finance.',
    departmentScope: 'Hospital-Wide',
    isSystemRole: true,
    createdAt: d(-180),
    updatedAt: d(-4),
    permissions: tpl('full-admin'),
  },
  {
    id: 'ROLE-MEDDIR',
    name: 'Medical Director',
    legacyAliases: [],
    description: 'Executive clinical oversight covering department heads, physician rosters, IP care approvals, and clinical audits.',
    departmentScope: 'All Clinical Departments',
    isSystemRole: true,
    createdAt: d(-180),
    updatedAt: d(-12),
    permissions: tpl('medical-director'),
  },
  {
    id: 'ROLE-DOCTOR',
    name: 'Doctor',
    legacyAliases: [],
    description: 'Attending consultant access for outpatient/inpatient consultations, e-prescriptions, lab orders, and EHR.',
    departmentScope: 'Assigned Clinical Specialty',
    isSystemRole: true,
    createdAt: d(-180),
    updatedAt: d(-7),
    permissions: tpl('physician'),
  },
  {
    id: 'ROLE-RECEPT',
    name: 'Receptionist',
    legacyAliases: [],
    description: 'Front desk registration, queue management, appointment scheduling, OP check-in, and counter invoicing.',
    departmentScope: 'Front Desk & OP Block',
    isSystemRole: true,
    createdAt: d(-180),
    updatedAt: d(-9),
    permissions: tpl('receptionist'),
  },
  {
    id: 'ROLE-NURSE',
    name: 'Nurse',
    legacyAliases: ['Head Nurse', 'Staff Nurse', 'ICU Nurse'],
    description: 'Ward nursing workflows, bed allocation handoffs, critical care observation logs, and medication administration.',
    departmentScope: 'Assigned Inpatient Wards & ICU',
    isSystemRole: true,
    createdAt: d(-160),
    updatedAt: d(-10),
    permissions: tpl('nurse'),
  },
  {
    id: 'ROLE-PHARM',
    name: 'Pharmacist',
    legacyAliases: [],
    description: 'Dispensing verification, controlled batch inventory management, vendor purchase orders, and stock monitoring.',
    departmentScope: 'Central & OP Pharmacy',
    isSystemRole: true,
    createdAt: d(-160),
    updatedAt: d(-5),
    permissions: tpl('pharmacist'),
  },
  {
    id: 'ROLE-LABTECH',
    name: 'Laboratory Technician',
    legacyAliases: ['Lab Technician'],
    description: 'Phlebotomy collection logging, analyzer processing steps, instrument QC checkpoints, and preliminary assay entry.',
    departmentScope: 'Clinical Pathology & Diagnostics',
    isSystemRole: true,
    createdAt: d(-160),
    updatedAt: d(-6),
    permissions: tpl('lab-tech'),
  },
  {
    id: 'ROLE-PATH',
    name: 'Pathologist',
    legacyAliases: [],
    description: 'Authorized laboratory result sign-off, critical value release, retest authorizations, and assay directory updates.',
    departmentScope: 'Clinical Pathology & Diagnostics',
    isSystemRole: true,
    createdAt: d(-140),
    updatedAt: d(-14),
    permissions: tpl('pathologist'),
  },
  {
    id: 'ROLE-BILLING',
    name: 'Billing Staff',
    legacyAliases: ['Billing Desk'],
    description: 'Invoice settlement, corporate/TPA insurance claim tracking, refund authorizations, and operating expense ledgers.',
    departmentScope: 'Finance & Revenue Cycle',
    isSystemRole: true,
    createdAt: d(-140),
    updatedAt: d(-8),
    permissions: tpl('billing'),
  },
  {
    id: 'ROLE-HR',
    name: 'HR Manager',
    legacyAliases: [],
    description: 'Hospital workforce directory, shift governance, department staffing, and non-clinical user onboarding.',
    departmentScope: 'Human Resources & Staffing',
    isSystemRole: true,
    createdAt: d(-120),
    updatedAt: d(-15),
    permissions: tpl('hr'),
  },
];

export function normalizeRoleName(role = '', rolesList = DEFAULT_HOSPITAL_ROLES) {
  if (!role) return 'Doctor';
  const exact = rolesList.find((r) => r.name.toLowerCase() === String(role).toLowerCase());
  if (exact) return exact.name;
  const alias = rolesList.find((r) =>
    (r.legacyAliases || []).some((a) => a.toLowerCase() === String(role).toLowerCase())
  );
  return alias ? alias.name : role;
}

export function countGrantedModules(permissions = {}) {
  return ALL_IAM_MODULES.filter((m) => permissions[m.key]?.view).length;
}

export function hydrateUserRecord(raw, rolesList = DEFAULT_HOSPITAL_ROLES) {
  const normalizedRole = normalizeRoleName(raw.role, rolesList);
  const roleObj = rolesList.find((r) => r.name === normalizedRole);
  const numericSuffix = String(raw.id || '101').replace(/\D/g, '') || '101';

  return {
    ...raw,
    role: normalizedRole,
    phone: raw.phone || `+91 9840${numericSuffix.padStart(6, '1').slice(-6)}`,
    employeeId: raw.employeeId || `EMP-${numericSuffix}`,
    designation: raw.designation || roleObj?.name || normalizedRole,
    department: raw.department || roleObj?.departmentScope || 'Hospital Operations',
    departmentScope: raw.departmentScope || raw.department || roleObj?.departmentScope || 'Hospital-Wide',
    workspaceAccess:
      raw.workspaceAccess ||
      (normalizedRole === 'Administrator' || normalizedRole === 'Medical Director' || normalizedRole === 'HR Manager'
        ? 'Admin Portal'
        : normalizedRole === 'Doctor'
        ? 'Doctor Workspace'
        : normalizedRole === 'Receptionist'
        ? 'Receptionist Workspace'
        : 'Departmental Module Access'),
    createdAt: raw.createdAt || d(-30),
    lastLogin: raw.lastLogin || 'Today, 08:30 AM',
    mfaEnabled: Boolean(raw.mfaEnabled),
    passwordResetRequired: Boolean(raw.passwordResetRequired),
    failedLoginAttempts: Number(raw.failedLoginAttempts) || 0,
    status: raw.status || 'Active',
  };
}

export const INITIAL_ENRICHED_USERS = [
  {
    id: 'USR-101',
    name: 'Dr. Venkatesh Natarajan',
    email: 'admin@mednexus.in',
    phone: '+91 98401 11200',
    employeeId: 'EMP-1001',
    designation: 'Chief Hospital Administrator',
    role: 'Administrator',
    department: 'Hospital Administration',
    departmentScope: 'Hospital-Wide',
    workspaceAccess: 'Admin Portal',
    status: 'Active',
    mfaEnabled: true,
    passwordResetRequired: false,
    failedLoginAttempts: 0,
    createdAt: d(-165),
    lastLogin: 'Today, 08:42 AM',
  },
  {
    id: 'USR-102',
    name: 'Dr. R. Meenakshi',
    email: 'meenakshi.r@mednexus.in',
    phone: '+91 98402 22310',
    employeeId: 'EMP-1024',
    designation: 'Senior Consultant Cardiologist',
    role: 'Doctor',
    department: 'Cardiology',
    departmentScope: 'Cardiology & CCU',
    workspaceAccess: 'Doctor Workspace',
    status: 'Active',
    mfaEnabled: true,
    passwordResetRequired: false,
    failedLoginAttempts: 0,
    createdAt: d(-140),
    lastLogin: 'Today, 09:05 AM',
  },
  {
    id: 'USR-103',
    name: 'Dr. K. Aravind',
    email: 'aravind.k@mednexus.in',
    phone: '+91 98403 44512',
    employeeId: 'EMP-1031',
    designation: 'Consultant Neurologist',
    role: 'Doctor',
    department: 'Neurology',
    departmentScope: 'Neurology Wing',
    workspaceAccess: 'Doctor Workspace',
    status: 'Active',
    mfaEnabled: true,
    passwordResetRequired: false,
    failedLoginAttempts: 0,
    createdAt: d(-110),
    lastLogin: 'Today, 09:18 AM',
  },
  {
    id: 'USR-104',
    name: 'K. Nithya',
    email: 'reception@mednexus.in',
    phone: '+91 98404 55210',
    employeeId: 'EMP-1045',
    designation: 'Senior Reception Coordinator',
    role: 'Receptionist',
    department: 'Front Desk Operations',
    departmentScope: 'Front Desk & OP Block',
    workspaceAccess: 'Receptionist Workspace',
    status: 'Active',
    mfaEnabled: false,
    passwordResetRequired: false,
    failedLoginAttempts: 1,
    createdAt: d(-95),
    lastLogin: 'Today, 08:25 AM',
  },
  {
    id: 'USR-105',
    name: 'Sr. Kavitha Balasubramanian',
    email: 'kavitha.b@mednexus.in',
    phone: '+91 98405 66201',
    employeeId: 'EMP-1058',
    designation: 'Nursing Superintendent',
    role: 'Nurse',
    department: 'Cardiology & Wards',
    departmentScope: 'East Wing Wards 2–4',
    workspaceAccess: 'Admin Portal',
    status: 'Active',
    mfaEnabled: true,
    passwordResetRequired: false,
    failedLoginAttempts: 0,
    createdAt: d(-88),
    lastLogin: 'Today, 07:55 AM',
  },
  {
    id: 'USR-106',
    name: 'M. Deepika',
    email: 'deepika.m@mednexus.in',
    phone: '+91 98406 77119',
    employeeId: 'EMP-1062',
    designation: 'Chief Dispensary Pharmacist',
    role: 'Pharmacist',
    department: 'Central Pharmacy',
    departmentScope: 'Central & OP Pharmacy',
    workspaceAccess: 'Admin Portal',
    status: 'Active',
    mfaEnabled: false,
    passwordResetRequired: true,
    failedLoginAttempts: 0,
    createdAt: d(-62),
    lastLogin: 'Yesterday, 06:12 PM',
  },
  {
    id: 'USR-107',
    name: 'S. Vigneshwaran',
    email: 'vignesh.s@mednexus.in',
    phone: '+91 98407 88920',
    employeeId: 'EMP-1074',
    designation: 'Senior Medical Lab Technologist',
    role: 'Laboratory Technician',
    department: 'Diagnostics & Lab',
    departmentScope: 'Clinical Pathology & Diagnostics',
    workspaceAccess: 'Admin Portal',
    status: 'Active',
    mfaEnabled: false,
    passwordResetRequired: false,
    failedLoginAttempts: 0,
    createdAt: d(-50),
    lastLogin: 'Yesterday, 05:40 PM',
  },
  {
    id: 'USR-108',
    name: 'Dr. S. Subramanian',
    email: 'subramanian.path@mednexus.in',
    phone: '+91 98408 33104',
    employeeId: 'EMP-1080',
    designation: 'Head of Pathology & Diagnostics',
    role: 'Pathologist',
    department: 'Diagnostics & Lab',
    departmentScope: 'Clinical Pathology & Diagnostics',
    workspaceAccess: 'Admin Portal',
    status: 'Active',
    mfaEnabled: true,
    passwordResetRequired: false,
    failedLoginAttempts: 0,
    createdAt: d(-4),
    lastLogin: 'Today, 08:10 AM',
  },
  {
    id: 'USR-109',
    name: 'R. Muthukumar',
    email: 'billing.lead@mednexus.in',
    phone: '+91 98409 99201',
    employeeId: 'EMP-1089',
    designation: 'Senior Billing & TPA Officer',
    role: 'Billing Staff',
    department: 'Finance & Insurance',
    departmentScope: 'Finance & Revenue Cycle',
    workspaceAccess: 'Admin Portal',
    status: 'Active',
    mfaEnabled: true,
    passwordResetRequired: false,
    failedLoginAttempts: 0,
    createdAt: d(-2),
    lastLogin: 'Today, 09:00 AM',
  },
  {
    id: 'USR-110',
    name: 'Dr. F. Ibrahim',
    email: 'ibrahim.f@mednexus.in',
    phone: '+91 98400 71290',
    employeeId: 'EMP-1094',
    designation: 'Emergency Physician',
    role: 'Doctor',
    department: 'Emergency Medicine',
    departmentScope: 'Emergency & Trauma',
    workspaceAccess: 'Doctor Workspace',
    status: 'Suspended',
    mfaEnabled: true,
    passwordResetRequired: true,
    failedLoginAttempts: 4,
    createdAt: d(-45),
    lastLogin: '12 days ago',
  },
];

export const INITIAL_INVITATIONS = [
  {
    id: 'INV-301',
    name: 'Dr. A. Soundarya',
    email: 'soundarya.a@mednexus.in',
    role: 'Medical Director',
    department: 'Hospital Administration',
    invitedBy: 'Dr. Venkatesh Natarajan',
    sentAt: d(-1),
    expiresAt: d(6),
    status: 'Pending',
  },
  {
    id: 'INV-302',
    name: 'L. Janani',
    email: 'janani.hr@mednexus.in',
    role: 'HR Manager',
    department: 'Human Resources',
    invitedBy: 'Dr. Venkatesh Natarajan',
    sentAt: today,
    expiresAt: d(7),
    status: 'Pending',
  },
  {
    id: 'INV-303',
    name: 'Dr. S. Subramanian',
    email: 'subramanian.path@mednexus.in',
    role: 'Pathologist',
    department: 'Diagnostics & Lab',
    invitedBy: 'Dr. Venkatesh Natarajan',
    sentAt: d(-5),
    expiresAt: d(2),
    status: 'Accepted',
  },
  {
    id: 'INV-304',
    name: 'P. Karthikraja',
    email: 'karthik.temp@mednexus.in',
    role: 'Laboratory Technician',
    department: 'Diagnostics & Lab',
    invitedBy: 'Dr. Venkatesh Natarajan',
    sentAt: d(-14),
    expiresAt: d(-7),
    status: 'Expired',
  },
  {
    id: 'INV-305',
    name: 'N. Ashwini',
    email: 'ashwini.desk@mednexus.in',
    role: 'Receptionist',
    department: 'Front Desk Operations',
    invitedBy: 'Dr. Venkatesh Natarajan',
    sentAt: d(-10),
    expiresAt: d(-3),
    status: 'Cancelled',
  },
];

export const INITIAL_IAM_AUDIT_LOGS = [
  {
    id: 'EVT-9012',
    user: 'Dr. Venkatesh Natarajan',
    userRole: 'Administrator',
    category: 'Security & Suspension',
    activity: 'Account Suspended',
    affectedAccount: 'Dr. F. Ibrahim (USR-110)',
    affectedId: 'USR-110',
    timestamp: `${d(-1)} 17:42:10`,
    date: d(-1),
    status: 'Warning',
    details: 'Suspended after 4 consecutive failed sign-in attempts from an unrecognized terminal IP.',
  },
  {
    id: 'EVT-9011',
    user: 'System Security Monitor',
    userRole: 'System',
    category: 'Authentication',
    activity: 'Failed Login Attempt',
    affectedAccount: 'Dr. F. Ibrahim (USR-110)',
    affectedId: 'USR-110',
    timestamp: `${d(-1)} 17:40:02`,
    date: d(-1),
    status: 'Blocked',
    details: '4 invalid credential attempts flagged against Emergency Medicine sign-in session.',
  },
  {
    id: 'EVT-9010',
    user: 'Dr. Venkatesh Natarajan',
    userRole: 'Administrator',
    category: 'User Provisioning',
    activity: 'Account Provisioned',
    affectedAccount: 'R. Muthukumar (USR-109)',
    affectedId: 'USR-109',
    timestamp: `${d(-2)} 11:15:30`,
    date: d(-2),
    status: 'Success',
    details: 'Provisioned Billing Staff role with Finance & Revenue Cycle scope and mandatory 2FA.',
  },
  {
    id: 'EVT-9009',
    user: 'Dr. Venkatesh Natarajan',
    userRole: 'Administrator',
    category: 'Password & 2FA',
    activity: 'Password Reset Required',
    affectedAccount: 'M. Deepika (USR-106)',
    affectedId: 'USR-106',
    timestamp: `${d(-2)} 09:20:00`,
    date: d(-2),
    status: 'Success',
    details: 'Enforced next-login credential rotation per quarterly Pharmacy compliance policy.',
  },
  {
    id: 'EVT-9008',
    user: 'Dr. Venkatesh Natarajan',
    userRole: 'Administrator',
    category: 'Roles & Permissions',
    activity: 'Role Modified',
    affectedAccount: 'Pathologist (ROLE-PATH)',
    affectedId: 'ROLE-PATH',
    timestamp: `${d(-3)} 16:05:19`,
    date: d(-3),
    status: 'Success',
    details: 'Granted Medical Records Approve permission for cross-panel pathology escalation sign-off.',
  },
  {
    id: 'EVT-9007',
    user: 'Dr. S. Subramanian',
    userRole: 'Pathologist',
    category: 'Authentication',
    activity: 'Login Activity',
    affectedAccount: 'Dr. S. Subramanian (USR-108)',
    affectedId: 'USR-108',
    timestamp: `${today} 08:10:44`,
    date: today,
    status: 'Success',
    details: 'Authenticated via TOTP 2FA on Clinical Pathology Terminal #02.',
  },
  {
    id: 'EVT-9006',
    user: 'Dr. Venkatesh Natarajan',
    userRole: 'Administrator',
    category: 'User Provisioning',
    activity: 'Account Activated',
    affectedAccount: 'Dr. S. Subramanian (USR-108)',
    affectedId: 'USR-108',
    timestamp: `${d(-4)} 10:02:11`,
    date: d(-4),
    status: 'Success',
    details: 'Completed invitation acceptance INV-303 and activated Pathologist portal seat.',
  },
];
