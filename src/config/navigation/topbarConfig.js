import {
  BarChart3,
  Bed,
  Building2,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Pill,
  ReceiptIndianRupee,
  ShieldCheck,
  Stethoscope,
  UserPlus,
  Users,
} from 'lucide-react';

/**
 * Unified role-specific Topbar configuration powering GlobalTopbar across
 * Administrator Portal, Doctor Workspace, Receptionist Portal, and Patient Portal.
 */
export const adminTopbarConfig = {
  role: 'admin',
  workspaceLabel: 'Admin Portal',
  homeRoute: '/admin/dashboard',
  searchPlaceholder: 'Search patients, doctors, records...',
  searchQuickLinks: [
    { id: 'ql-dash', label: 'Command Centre', description: 'Hospital overview & metrics', path: '/admin/dashboard', icon: LayoutDashboard },
    { id: 'ql-pat', label: 'Patients', description: 'Registry & medical profiles', path: '/admin/patients', icon: Users },
    { id: 'ql-doc', label: 'Doctors', description: 'Clinical specialists & schedules', path: '/admin/doctors', icon: Stethoscope },
    { id: 'ql-apt', label: 'Appointments', description: 'Visits & daily calendar', path: '/admin/appointments', icon: CalendarClock },
    { id: 'ql-dept', label: 'Departments', description: 'Clinical units & heads', path: '/admin/departments', icon: Building2 },
    { id: 'ql-bed', label: 'Beds & Wards', description: 'Ward capacity & allocation', path: '/admin/bed-management', icon: Bed },
    { id: 'ql-bill', label: 'Billing & Finance', description: 'Invoices, claims & expenses', path: '/admin/billing', icon: ReceiptIndianRupee },
    { id: 'ql-iam', label: 'Users & Roles', description: 'Accounts, RBAC & security', path: '/admin/users', icon: ShieldCheck },
  ],
  contextualAction: {
    id: 'exec-reports',
    label: 'Executive Reports',
    compactLabel: 'Reports',
    path: '/admin/analytics',
    icon: BarChart3,
    variant: 'secondary',
  },
  notificationsViewAllPath: '/admin/notifications',
};

export const doctorTopbarConfig = {
  role: 'doctor',
  workspaceLabel: 'Doctor Workspace',
  homeRoute: '/doctor/dashboard',
  searchPlaceholder: 'Search patients, records, appointments...',
  searchQuickLinks: [
    { id: 'ql-d-dash', label: 'Clinical Dashboard', description: 'Today’s schedule & queue', path: '/doctor/dashboard', icon: LayoutDashboard },
    { id: 'ql-d-pat', label: 'My Patients', description: 'Assigned clinical records', path: '/doctor/patients', icon: Users },
    { id: 'ql-d-apt', label: 'Appointments', description: 'Consultations & walk-ins', path: '/doctor/appointments', icon: CalendarClock },
    { id: 'ql-d-con', label: 'Consultations', description: 'Active patient consultation desk', path: '/doctor/consultations', icon: Stethoscope },
    { id: 'ql-d-lab', label: 'Laboratory Results', description: 'Diagnostics & pending reports', path: '/doctor/laboratory', icon: FlaskConical },
    { id: 'ql-d-rec', label: 'Medical Records', description: 'Clinical notes & history', path: '/doctor/records', icon: FileText },
  ],
  contextualAction: {
    id: 'doc-schedule',
    label: 'View Schedule',
    compactLabel: 'Schedule',
    path: '/doctor/schedule',
    icon: CalendarDays,
    variant: 'primary',
  },
  notificationsViewAllPath: '/doctor/notifications',
};

export const receptionistTopbarConfig = {
  role: 'receptionist',
  workspaceLabel: 'Receptionist Portal',
  homeRoute: '/receptionist/dashboard',
  searchPlaceholder: 'Search patients & appointments...',
  searchQuickLinks: [
    { id: 'ql-r-dash', label: 'Front Desk Overview', description: 'Check-ins & arrivals', path: '/receptionist/dashboard', icon: LayoutDashboard },
    { id: 'ql-r-reg', label: 'Register Patient', description: 'Create patient chart', path: '/receptionist/register', icon: UserPlus },
    { id: 'ql-r-chk', label: 'Check-in Queue', description: 'Manage active arrivals', path: '/receptionist/check-in', icon: CalendarClock },
    { id: 'ql-r-beds', label: 'Bed Availability', description: 'Ward & room vacancy check', path: '/receptionist/beds', icon: Bed },
    { id: 'ql-r-bill', label: 'Billing', description: 'Invoices & counter receipts', path: '/receptionist/billing', icon: ReceiptIndianRupee },
  ],
  contextualAction: {
    id: 'rec-register',
    label: 'Register Patient',
    compactLabel: 'Register',
    path: '/receptionist/register',
    icon: UserPlus,
    variant: 'primary',
  },
  notificationsViewAllPath: null,
};

export const patientTopbarConfig = {
  role: 'patient',
  workspaceLabel: 'Patient Portal',
  homeRoute: '/patient/dashboard',
  searchPlaceholder: 'Search doctors, labs, medications...',
  searchQuickLinks: [
    { id: 'ql-p-dash', label: 'My Health', description: 'Health overview & upcoming visits', path: '/patient/dashboard', icon: LayoutDashboard },
    { id: 'ql-p-doc', label: 'Find Doctors', description: 'Browse specialists by department', path: '/patient/doctors', icon: Stethoscope },
    { id: 'ql-p-book', label: 'Book Visit', description: 'Schedule a clinic consultation', path: '/patient/book', icon: CalendarPlus },
    { id: 'ql-p-lab', label: 'Health Reports', description: 'Diagnostic test results', path: '/patient/reports', icon: FlaskConical },
    { id: 'ql-p-rx', label: 'Prescriptions', description: 'Active medications & dosages', path: '/patient/prescriptions', icon: Pill },
    { id: 'ql-p-bill', label: 'My Payments', description: 'Statements & payment history', path: '/patient/billing', icon: ReceiptIndianRupee },
  ],
  contextualAction: {
    id: 'pat-book-visit',
    label: 'Book Visit',
    compactLabel: 'Book Visit',
    path: '/patient/book',
    icon: CalendarPlus,
    variant: 'primary',
  },
  notificationsViewAllPath: '/patient/notifications',
};

export const TOPBAR_CONFIG_BY_ROLE = {
  admin: adminTopbarConfig,
  doctor: doctorTopbarConfig,
  receptionist: receptionistTopbarConfig,
  patient: patientTopbarConfig,
};
