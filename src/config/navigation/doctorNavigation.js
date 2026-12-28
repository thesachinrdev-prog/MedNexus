import {
  LayoutDashboard,
  Users,
  CalendarClock,
  Stethoscope,
  Send,
  FileText,
  Pill,
  FlaskConical,
  CalendarDays,
  Clock,
  BarChart3,
  UserCircle2,
  Bell,
} from 'lucide-react';

export const DOCTOR_NAV_GROUPS = [
  {
    id: 'overview',
    label: 'OVERVIEW',
    items: [
      { label: 'Dashboard', path: '/doctor/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    id: 'clinical-care',
    label: 'CLINICAL CARE',
    items: [
      { label: 'My Patients', path: '/doctor/patients', icon: Users },
      { label: 'Appointments', path: '/doctor/appointments', icon: CalendarClock },
      { label: 'Consultations', path: '/doctor/consultations', icon: Stethoscope },
      { label: 'Specialist Referrals', path: '/doctor/referrals', icon: Send },
    ],
  },
  {
    id: 'clinical-workspace',
    label: 'CLINICAL WORKSPACE',
    items: [
      {
        label: 'Medical Records',
        path: '/doctor/records',
        icon: FileText,
        excludeQueries: { tab: 'timeline' },
      },
      { label: 'Prescriptions', path: '/doctor/prescriptions', icon: Pill },
      { label: 'Laboratory Results', path: '/doctor/laboratory', icon: FlaskConical },
    ],
  },
  {
    id: 'schedule',
    label: 'SCHEDULE & ALERTS',
    items: [
      {
        label: 'My Schedule',
        path: '/doctor/schedule',
        icon: CalendarDays,
        excludeQueries: { view: 'availability' },
      },
      {
        label: 'Availability',
        path: '/doctor/schedule?view=availability',
        icon: Clock,
        matchPath: '/doctor/schedule',
        matchQuery: { view: 'availability' },
      },
      { label: 'Critical Care Alerts', path: '/doctor/notifications', icon: Bell },
    ],
  },
  {
    id: 'insights',
    label: 'INSIGHTS',
    items: [
      {
        label: 'Clinical Reports',
        path: '/doctor/records?tab=timeline',
        icon: BarChart3,
        matchPath: '/doctor/records',
        matchQuery: { tab: 'timeline' },
      },
    ],
  },
  {
    id: 'account',
    label: 'ACCOUNT',
    items: [
      { label: 'Profile', path: '/doctor/profile', icon: UserCircle2 },
    ],
  },
];

export const DOCTOR_ROUTE_TITLES = {
  '/doctor/dashboard': 'Clinical Dashboard',
  '/doctor/patients': 'My Patients',
  '/doctor/appointments': 'Appointments',
  '/doctor/consultations': 'Consultations',
  '/doctor/referrals': 'Specialist Referrals',
  '/doctor/records': 'Medical Records',
  '/doctor/prescriptions': 'Prescriptions',
  '/doctor/laboratory': 'Laboratory Results',
  '/doctor/schedule': 'My Schedule',
  '/doctor/notifications': 'Critical Care Alerts',
  '/doctor/profile': 'Profile',
};
