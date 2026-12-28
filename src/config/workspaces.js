import {
  Stethoscope,
  UserRound,
  Building2,
  ClipboardList,
} from 'lucide-react';
import { ROLE_PROFILES } from '../context/UserContext';

/**
 * Single source of truth for MedNexus's four dedicated workspaces.
 * Consumed by RoleSelectorPage (/dashboard, /portal) and WorkspaceSwitcher.
 */
export const WORKSPACES = [
  {
    role: 'doctor',
    name: 'Doctor Workspace',
    shortName: 'Doctor',
    category: 'CLINICAL CARE',
    description:
      'Deliver coordinated patient care through intelligent clinical workflows.',
    highlights: [
      'Patient Consultations',
      'Prescriptions',
      'Medical Records',
    ],
    icon: Stethoscope,
    iconStyle: 'bg-[#EAF5F3] text-[#147F80]',
    homeRoute: ROLE_PROFILES.doctor.homeRoute,
  },
  {
    role: 'patient',
    name: 'Patient Portal',
    shortName: 'Patient',
    category: 'PERSONAL HEALTHCARE',
    description:
      'Stay connected to your healthcare journey with accessible medical information.',
    highlights: [
      'Health Records',
      'Appointments',
      'Medical History',
    ],
    icon: UserRound,
    iconStyle: 'bg-[#EDF6F0] text-[#2F6F53]',
    homeRoute: ROLE_PROFILES.patient.homeRoute,
  },
  {
    role: 'admin',
    name: 'Administrator Workspace',
    shortName: 'Admin Portal',
    category: 'HOSPITAL OPERATIONS',
    description:
      'Manage hospital resources, teams and operational performance from one place.',
    highlights: [
      'Staff Management',
      'Resource Monitoring',
      'Analytics',
    ],
    icon: Building2,
    iconStyle: 'bg-[#183548] text-[#5EEAD4]',
    homeRoute: ROLE_PROFILES.admin.homeRoute,
  },
  {
    role: 'receptionist',
    name: 'Receptionist Workspace',
    shortName: 'Reception',
    category: 'FRONT DESK OPERATIONS',
    description:
      'Coordinate patient registration, appointments and everyday front-desk activities.',
    highlights: [
      'Patient Registration',
      'Appointment Scheduling',
      'Patient Check-ins',
    ],
    icon: ClipboardList,
    iconStyle: 'bg-[#F1F6F8] text-[#172B3A]',
    homeRoute: ROLE_PROFILES.receptionist.homeRoute,
  },
];

export function resolveWorkspaceFromRoute(pathname, fallbackRole = 'admin') {
  if (pathname?.startsWith('/doctor')) {
    return WORKSPACES.find((w) => w.role === 'doctor');
  }
  if (pathname?.startsWith('/patient')) {
    return WORKSPACES.find((w) => w.role === 'patient');
  }
  if (pathname?.startsWith('/receptionist')) {
    return WORKSPACES.find((w) => w.role === 'receptionist');
  }
  if (pathname?.startsWith('/admin')) {
    return WORKSPACES.find((w) => w.role === 'admin');
  }
  return WORKSPACES.find((w) => w.role === fallbackRole) || WORKSPACES[0];
}
