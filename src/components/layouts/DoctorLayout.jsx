import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarClock,
  Users,
  Stethoscope,
  Pill,
  FlaskConical,
  FileText,
  CalendarDays,
  Send,
  Bell,
  UserCircle2,
  Plus,
} from 'lucide-react';
import PortalShell from './PortalShell';

const DOCTOR_NAV = [
  {
    id: 'workspace',
    label: 'WORKSPACE',
    items: [
      { label: 'Dashboard', path: '/doctor/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    id: 'clinical-care',
    label: 'CLINICAL CARE',
    items: [
      { label: 'My Appointments', path: '/doctor/appointments', icon: CalendarClock },
      { label: 'Patients', path: '/doctor/patients', icon: Users },
      { label: 'Consultations', path: '/doctor/consultations', icon: Stethoscope },
    ],
  },
  {
    id: 'orders-records',
    label: 'ORDERS & RECORDS',
    items: [
      { label: 'Prescriptions', path: '/doctor/prescriptions', icon: Pill },
      { label: 'Laboratory', path: '/doctor/laboratory', icon: FlaskConical },
      { label: 'Medical Records', path: '/doctor/records', icon: FileText },
    ],
  },
  {
    id: 'practice',
    label: 'PRACTICE & ACCOUNT',
    items: [
      { label: 'My Schedule', path: '/doctor/schedule', icon: CalendarDays },
      { label: 'Referrals', path: '/doctor/referrals', icon: Send },
      { label: 'Notifications', path: '/doctor/notifications', icon: Bell },
      { label: 'My Profile', path: '/doctor/profile', icon: UserCircle2 },
    ],
  },
];

const ROUTE_TITLES = {
  '/doctor/dashboard': 'Clinical Dashboard',
  '/doctor/appointments': 'My Appointments',
  '/doctor/patients': 'Patients',
  '/doctor/consultations': 'Consultation Workspace',
  '/doctor/prescriptions': 'Prescriptions',
  '/doctor/laboratory': 'Laboratory',
  '/doctor/records': 'Medical Records',
  '/doctor/schedule': 'My Schedule',
  '/doctor/referrals': 'Referrals',
  '/doctor/notifications': 'Notifications',
  '/doctor/profile': 'My Profile',
};

export default function DoctorLayout() {
  const navigate = useNavigate();

  const quickAction = (
    <button
      type="button"
      onClick={() => navigate('/doctor/consultations')}
      aria-label="Open Consultation"
      className="h-9 inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] active:bg-[#0B5758] text-white text-[12.5px] font-medium whitespace-nowrap transition-colors shadow-[0_1px_2px_rgba(20,127,128,0.18)] shrink-0"
    >
      <Plus className="w-3.5 h-3.5 shrink-0" />
      <span className="hidden sm:inline">Open Consultation</span>
    </button>
  );

  return (
    <PortalShell
      role="doctor"
      navGroups={DOCTOR_NAV}
      routeTitles={ROUTE_TITLES}
      searchPlaceholder="Search patients, MRNs, or records..."
      contextualAction={quickAction}
    />
  );
}
