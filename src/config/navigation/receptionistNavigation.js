import {
  LayoutDashboard,
  UserPlus,
  Users,
  UserCheck,
  CalendarClock,
  CalendarPlus,
  Stethoscope,
  FileHeart,
  ClipboardList,
  BedDouble,
  Bed,
  ReceiptIndianRupee,
  CreditCard,
  BarChart3,
  Settings,
} from 'lucide-react';

export const RECEPTIONIST_NAV_GROUPS = [
  {
    id: 'overview',
    label: 'OVERVIEW',
    items: [
      { label: 'Dashboard', path: '/receptionist/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    id: 'patient-services',
    label: 'PATIENT SERVICES',
    items: [
      { label: 'Patient Registration', path: '/receptionist/register', icon: UserPlus },
      { label: 'Patient Directory', path: '/receptionist/patients', icon: Users },
      { label: 'Check-In & Queue', path: '/receptionist/check-in', icon: UserCheck },
      { label: 'Appointments', path: '/receptionist/schedule', icon: CalendarClock },
      { label: 'Appointment Scheduling', path: '/receptionist/book', icon: CalendarPlus },
      { label: 'Doctor Directory', path: '/receptionist/doctors', icon: Stethoscope },
      { label: 'Medical History', path: '/receptionist/medical-history', icon: FileHeart },
    ],
  },
  {
    id: 'hospital-operations',
    label: 'OPERATIONS',
    items: [
      { label: 'OP Management', path: '/receptionist/op', icon: ClipboardList },
      { label: 'Admission Management', path: '/receptionist/ip', icon: BedDouble },
      { label: 'Bed Availability', path: '/receptionist/beds', icon: Bed },
    ],
  },
  {
    id: 'billing-support',
    label: 'BILLING & REPORTS',
    items: [
      {
        label: 'Billing',
        path: '/receptionist/billing',
        icon: ReceiptIndianRupee,
        excludeQueries: { status: 'Paid' },
      },
      {
        label: 'Payment Records',
        path: '/receptionist/billing?status=Paid',
        icon: CreditCard,
        matchPath: '/receptionist/billing',
        matchQuery: { status: 'Paid' },
      },
      { label: 'Daily Reports', path: '/receptionist/reports', icon: BarChart3 },
    ],
  },
  {
    id: 'account',
    label: 'ACCOUNT',
    items: [
      { label: 'Settings', path: '/receptionist/settings', icon: Settings },
    ],
  },
];

export const RECEPTIONIST_ROUTE_TITLES = {
  '/receptionist/dashboard': 'Front Desk Overview',
  '/receptionist/register': 'Patient Registration',
  '/receptionist/patients': 'Patient Directory',
  '/receptionist/check-in': 'Check-In & Queue',
  '/receptionist/schedule': 'Appointments',
  '/receptionist/book': 'Appointment Scheduling',
  '/receptionist/doctors': 'Doctor Directory',
  '/receptionist/medical-history': 'Medical History',
  '/receptionist/op': 'OP Management',
  '/receptionist/ip': 'Admission Management',
  '/receptionist/beds': 'Bed Availability',
  '/receptionist/beds/wards': 'Wards',
  '/receptionist/beds/beds': 'Bed Inventory',
  '/receptionist/beds/bed-map': 'Bed Map',
  '/receptionist/beds/allocation': 'Allocate Bed',
  '/receptionist/beds/transfers': 'Bed Transfers',
  '/receptionist/beds/admissions': 'Admissions & Discharges',
  '/receptionist/beds/cleaning': 'Housekeeping',
  '/receptionist/beds/maintenance': 'Maintenance',
  '/receptionist/beds/history': 'Allocation History',
  '/receptionist/beds/reports': 'Occupancy Reports',
  '/receptionist/billing': 'Billing',
  '/receptionist/reports': 'Daily Reports',
  '/receptionist/settings': 'Settings',
};
