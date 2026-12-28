import {
  LayoutDashboard,
  FlaskConical,
  FileHeart,
  Activity,
  Pill,
  Stethoscope,
  CalendarPlus,
  CalendarClock,
  CreditCard,
  ReceiptIndianRupee,
  UserCircle2,
  Bell,
  Settings,
} from 'lucide-react';

export const PATIENT_NAV_GROUPS = [
  {
    id: 'overview',
    label: 'OVERVIEW',
    items: [
      { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    id: 'care-visits',
    label: 'CARE & VISITS',
    items: [
      { label: 'Find Doctors', path: '/patient/doctors', icon: Stethoscope },
      { label: 'Book Appointment', path: '/patient/book', icon: CalendarPlus },
      { label: 'My Appointments', path: '/patient/appointments', icon: CalendarClock },
    ],
  },
  {
    id: 'my-health',
    label: 'MY HEALTH',
    items: [
      { label: 'Health Reports', path: '/patient/reports', icon: FlaskConical },
      { label: 'Medical History', path: '/patient/records', icon: FileHeart },
      { label: 'Health Analytics', path: '/patient/health-history', icon: Activity },
      { label: 'Prescriptions', path: '/patient/prescriptions', icon: Pill },
    ],
  },
  {
    id: 'billing',
    label: 'BILLING',
    items: [
      {
        label: 'My Payments',
        path: '/patient/billing',
        icon: CreditCard,
        excludeQueries: { tab: 'history' },
      },
      {
        label: 'Billing History',
        path: '/patient/billing?tab=history',
        icon: ReceiptIndianRupee,
        matchPath: '/patient/billing',
        matchQuery: { tab: 'history' },
      },
    ],
  },
  {
    id: 'account',
    label: 'ACCOUNT',
    items: [
      { label: 'My Profile', path: '/patient/profile', icon: UserCircle2 },
      { label: 'Notifications', path: '/patient/notifications', icon: Bell },
      { label: 'Settings', path: '/patient/settings', icon: Settings },
    ],
  },
];

export const PATIENT_ROUTE_TITLES = {
  '/patient/dashboard': 'My Health',
  '/patient/reports': 'Health Reports',
  '/patient/records': 'Medical History',
  '/patient/health-history': 'Health Analytics',
  '/patient/prescriptions': 'Prescriptions',
  '/patient/doctors': 'Find Doctors',
  '/patient/book': 'Book Appointment',
  '/patient/appointments': 'My Appointments',
  '/patient/billing': 'Billing & Payments',
  '/patient/profile': 'My Profile',
  '/patient/notifications': 'Notifications',
  '/patient/settings': 'Settings',
};
