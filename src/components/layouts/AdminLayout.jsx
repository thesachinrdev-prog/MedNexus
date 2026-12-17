import React from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  IdCard,
  CalendarClock,
  ClipboardList,
  BedDouble,
  Bed,
  Building2,
  FlaskConical,
  Pill,
  ReceiptIndianRupee,
  BarChart3,
  ShieldCheck,
  Bell,
  Settings,
} from 'lucide-react';
import PortalShell from './PortalShell';

const ADMIN_NAV = [
  {
    id: 'overview',
    label: 'OVERVIEW',
    items: [{ label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard }],
  },
  {
    id: 'people',
    label: 'PEOPLE',
    items: [
      { label: 'Patients', path: '/admin/patients', icon: Users },
      { label: 'Doctors', path: '/admin/doctors', icon: Stethoscope },
      { label: 'Staff', path: '/admin/staff', icon: IdCard },
    ],
  },
  {
    id: 'operations',
    label: 'OPERATIONS',
    items: [
      { label: 'Appointments', path: '/admin/appointments', icon: CalendarClock },
      { label: 'OP Management', path: '/admin/op-management', icon: ClipboardList },
      { label: 'IP Management', path: '/admin/ip-management', icon: BedDouble },
    ],
  },
  {
    id: 'infrastructure',
    label: 'INFRASTRUCTURE',
    items: [
      { label: 'Departments', path: '/admin/departments', icon: Building2 },
      { label: 'Beds & Wards', path: '/admin/bed-management', icon: Bed },
    ],
  },
  {
    id: 'services',
    label: 'SERVICES',
    items: [
      { label: 'Laboratory', path: '/admin/laboratory', icon: FlaskConical },
      { label: 'Pharmacy', path: '/admin/pharmacy', icon: Pill },
    ],
  },
  {
    id: 'finance',
    label: 'FINANCE',
    items: [{ label: 'Billing & Finance', path: '/admin/billing', icon: ReceiptIndianRupee }],
  },
  {
    id: 'intelligence',
    label: 'INTELLIGENCE',
    items: [{ label: 'Reports & Analytics', path: '/admin/analytics', icon: BarChart3 }],
  },
  {
    id: 'administration',
    label: 'ADMINISTRATION',
    items: [
      { label: 'User & Roles', path: '/admin/users', icon: ShieldCheck },
      { label: 'Notifications', path: '/admin/notifications', icon: Bell },
      { label: 'Settings', path: '/admin/settings', icon: Settings },
    ],
  },
];

const ROUTE_TITLES = {
  '/admin/dashboard': 'Command Dashboard',
  '/admin/patients': 'Patients',
  '/admin/doctors': 'Doctors',
  '/admin/staff': 'Staff Directory',
  '/admin/appointments': 'Appointments',
  '/admin/op-management': 'OP Management',
  '/admin/ip-management': 'IP Management',
  '/admin/departments': 'Departments',
  '/admin/bed-management': 'Beds & Wards',
  '/admin/laboratory': 'Laboratory',
  '/admin/pharmacy': 'Pharmacy',
  '/admin/billing': 'Billing & Finance',
  '/admin/analytics': 'Reports & Analytics',
  '/admin/users': 'User & Roles',
  '/admin/notifications': 'Notifications',
  '/admin/settings': 'Settings',
};

export default function AdminLayout() {
  return (
    <PortalShell
      role="admin"
      navGroups={ADMIN_NAV}
      routeTitles={ROUTE_TITLES}
      searchPlaceholder="Search patients, doctors, staff, departments, invoices..."
      contextualAction={
        <Link
          to="/admin/analytics"
          className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-medium shadow-sm transition-colors"
        >
          <BarChart3 className="w-3.5 h-3.5" />
          Executive Reports
        </Link>
      }
    />
  );
}
