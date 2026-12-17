import React from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarPlus,
  Stethoscope,
  Pill,
  FileHeart,
  Activity,
  CreditCard,
} from 'lucide-react';

const ACTIONS = [
  { label: 'Book Appointment', to: '/patient/book', icon: CalendarPlus },
  { label: 'Find a Doctor', to: '/patient/doctors', icon: Stethoscope },
  { label: 'View Prescriptions', to: '/patient/prescriptions', icon: Pill },
  { label: 'Health Report', to: '/patient/records', icon: FileHeart },
  { label: 'Health Analytics', to: '/patient/health-history', icon: Activity },
  { label: 'Billing & Payments', to: '/patient/billing', icon: CreditCard },
];

export default function QuickActions() {
  return (
    <div className="pt-6 border-t border-[#E5EDF1]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] mb-3">
        Quick Healthcare Access
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="bg-white border border-[#E5EDF1] hover:border-[#147F80] rounded-lg px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-medium text-[#172B3A] hover:text-[#147F80] transition-colors"
            >
              <Icon className="w-4 h-4 text-[#147F80] shrink-0" />
              <span className="truncate">{action.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
