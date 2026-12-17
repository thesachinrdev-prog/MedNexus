import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserPlus,
  Users,
  CalendarClock,
  Stethoscope,
  UserCheck,
  ClipboardList,
  BedDouble,
  ReceiptIndianRupee,
  FileHeart,
  BarChart3,
  Settings,
  Plus,
} from 'lucide-react';
import PortalShell from './PortalShell';

const RECEPTIONIST_NAV = [
  {
    id: 'workspace',
    label: 'OVERVIEW',
    items: [
      { label: 'Dashboard', path: '/receptionist/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    id: 'patients',
    label: 'PATIENTS',
    items: [
      { label: 'Patient Registration', path: '/receptionist/register', icon: UserPlus },
      { label: 'Patient Directory', path: '/receptionist/patients', icon: Users },
      { label: 'Patient Medical History', path: '/receptionist/medical-history', icon: FileHeart },
    ],
  },
  {
    id: 'clinical-flow',
    label: 'COORDINATION',
    items: [
      { label: 'Appointment Management', path: '/receptionist/schedule', icon: CalendarClock },
      { label: 'Doctor Directory', path: '/receptionist/doctors', icon: Stethoscope },
      { label: 'Check-in & Queue', path: '/receptionist/check-in', icon: UserCheck },
    ],
  },
  {
    id: 'admissions-visits',
    label: 'VISITS & WARDS',
    items: [
      { label: 'OP Registration', path: '/receptionist/op', icon: ClipboardList },
      { label: 'IP Admission Coordination', path: '/receptionist/ip', icon: BedDouble },
    ],
  },
  {
    id: 'operations-admin',
    label: 'FINANCE & REPORTS',
    items: [
      { label: 'Billing & Payments', path: '/receptionist/billing', icon: ReceiptIndianRupee },
      { label: 'Daily Reports', path: '/receptionist/reports', icon: BarChart3 },
      { label: 'Settings', path: '/receptionist/settings', icon: Settings },
    ],
  },
];

const ROUTE_TITLES = {
  '/receptionist/dashboard': 'Front Desk Overview',
  '/receptionist/register': 'Patient Registration',
  '/receptionist/patients': 'Patient Directory',
  '/receptionist/medical-history': 'Patient Medical History',
  '/receptionist/book': 'Appointment Booking',
  '/receptionist/schedule': 'Appointment Management',
  '/receptionist/doctors': 'Doctor Directory',
  '/receptionist/check-in': 'Check-in & Queue',
  '/receptionist/op': 'OP Registration',
  '/receptionist/ip': 'IP Admission Coordination',
  '/receptionist/beds': 'Bed Availability',
  '/receptionist/billing': 'Billing & Payments',
  '/receptionist/reports': 'Daily Reports',
  '/receptionist/settings': 'Settings',
};

export default function ReceptionistLayout() {
  const navigate = useNavigate();

  const quickAction = (
    <button
      type="button"
      onClick={() => navigate('/receptionist/check-in')}
      className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12px] font-medium transition-colors shadow-[0_1px_2px_rgba(20,127,128,0.2)]"
    >
      <Plus className="w-3.5 h-3.5" />
      <span>Walk-in Queue</span>
    </button>
  );

  return (
    <PortalShell
      role="receptionist"
      navGroups={RECEPTIONIST_NAV}
      routeTitles={ROUTE_TITLES}
      searchPlaceholder="Search patients, MRNs, or doctors..."
      contextualAction={quickAction}
    />
  );
}
