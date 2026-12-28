import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  UserPlus,
  CalendarPlus,
  Stethoscope,
  BedDouble,
  BarChart3,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { EASE_OUT } from '../../../../utils/motion';

export default function QuickActions({
  onRegisterPatient,
  onScheduleAppointment,
}) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const actions = [
    {
      id: 'register-patient',
      label: 'Register Patient',
      description: 'Create new patient record & ID',
      icon: UserPlus,
      iconCls: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
      onClick: onRegisterPatient,
    },
    {
      id: 'schedule-appointment',
      label: 'Schedule Appointment',
      description: 'Book physician consultation slot',
      icon: CalendarPlus,
      iconCls: 'bg-[#EFF6FF] text-[#4285C5] border-[#BFDBFE]',
      onClick: onScheduleAppointment,
    },
    {
      id: 'manage-doctors',
      label: 'Manage Doctors',
      description: 'Specializations, schedules & roster',
      icon: Stethoscope,
      iconCls: 'bg-[#F8FAFC] text-[#172B3A] border-[#E5EDF1]',
      onClick: () => navigate('/admin/doctors'),
    },
    {
      id: 'view-beds',
      label: 'View Bed Availability',
      description: 'Ward occupancy & bed assignments',
      icon: BedDouble,
      iconCls: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
      onClick: () => navigate('/admin/bed-management'),
    },
    {
      id: 'generate-report',
      label: 'Generate Report',
      description: 'Analytics summaries & exports',
      icon: BarChart3,
      iconCls: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
      onClick: () => navigate('/admin/analytics'),
    },
  ];

  return (
    <motion.section
      aria-label="Quick Actions"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.24, delay: 0.14, ease: EASE_OUT }}
      className="h-full bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden flex flex-col"
    >
      <div className="px-5 py-4 border-b border-[#E5EDF1] flex items-center gap-2.5 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] flex items-center justify-center shrink-0">
          <Zap className="w-4 h-4 text-[#147F80]" strokeWidth={1.9} />
        </div>
        <div className="min-w-0">
          <h2 className="font-display text-[17px] sm:text-[18px] font-semibold tracking-[-0.02em] text-[#172B3A] truncate">
            Quick Actions
          </h2>
          <p className="text-[12px] text-[#64748B] truncate">
            Direct administrative workflow shortcuts
          </p>
        </div>
      </div>

      <div className="flex-1 divide-y divide-[#F1F5F7]">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              type="button"
              onClick={act.onClick}
              className="group w-full px-5 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors duration-150 focus-visible:outline-none focus-visible:bg-[#F0FDFA]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${act.iconCls}`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-[#172B3A] group-hover:text-[#147F80] transition-colors truncate">
                    {act.label}
                  </p>
                  <p className="text-[12px] text-[#64748B] truncate mt-0.5">
                    {act.description}
                  </p>
                </div>
              </div>

              <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#147F80] group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          );
        })}
      </div>
    </motion.section>
  );
}
