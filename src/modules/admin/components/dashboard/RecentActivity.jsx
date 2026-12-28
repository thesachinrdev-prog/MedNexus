import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Clock,
  UserPlus,
  CreditCard,
  CheckCircle2,
  BedDouble,
  LogOut,
  Stethoscope,
  ClipboardList,
  FlaskConical,
  ArrowRight,
} from 'lucide-react';
import { EASE_OUT } from '../../../../utils/motion';

const ACTIVITY_STYLE = {
  patient: { icon: UserPlus, iconCls: 'text-[#147F80] bg-[#F0FDFA]' },
  payment: { icon: CreditCard, iconCls: 'text-[#159B76] bg-[#ECFDF5]' },
  appointment: { icon: CheckCircle2, iconCls: 'text-[#4285C5] bg-[#EFF6FF]' },
  admission: { icon: BedDouble, iconCls: 'text-[#D99A27] bg-[#FFFBEB]' },
  discharge: { icon: LogOut, iconCls: 'text-[#64748B] bg-[#F1F5F7]' },
  doctor: { icon: Stethoscope, iconCls: 'text-[#172B3A] bg-[#F1F5F7]' },
  op: { icon: ClipboardList, iconCls: 'text-[#147F80] bg-[#F0FDFA]' },
  lab: { icon: FlaskConical, iconCls: 'text-[#DC4545] bg-[#FEF2F2]' },
};

export default function RecentActivity({ activities = [] }) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.section
      aria-label="Recent Hospital Activity"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.24, delay: 0.12, ease: EASE_OUT }}
      className="h-full bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden flex flex-col"
    >
      <div className="px-5 py-4 border-b border-[#E5EDF1] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <Clock className="w-4 h-4 text-[#147F80] shrink-0" strokeWidth={1.9} />
          <div className="min-w-0">
            <h2 className="font-display text-[17px] sm:text-[18px] font-semibold tracking-[-0.02em] text-[#172B3A] truncate">
              Hospital Activity
            </h2>
            <p className="text-[12px] text-[#64748B] truncate">
              Recent registrations, appointments, admissions, discharges &amp; payments
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/notifications')}
          className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#147F80] hover:text-[#0F6B6C] transition-colors shrink-0 whitespace-nowrap"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {activities.length === 0 ? (
        <div className="px-5 py-8 text-center text-[13px] text-[#64748B]">
          No recent hospital activity recorded.
        </div>
      ) : (
        <div className="flex-1 divide-y divide-[#F1F5F7]">
          {activities.map((item) => {
            const cfg = ACTIVITY_STYLE[item.type] || ACTIVITY_STYLE.patient;
            const Icon = cfg.icon;
            return (
              <div
                key={item.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#F8FAFC] transition-colors duration-150"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${cfg.iconCls}`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.85} />
                  </div>
                  <div className="min-w-0 flex flex-col md:flex-row md:items-baseline md:gap-2.5">
                    <p className="text-[13.5px] font-semibold text-[#172B3A] shrink-0">
                      {item.title}
                    </p>
                    <p className="text-[13px] text-[#64748B] truncate">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-11 sm:pl-0 shrink-0 text-[12px]">
                  {item.actor && (
                    <span className="font-medium text-[#147F80]">{item.actor}</span>
                  )}
                  <span className="text-[#94A3B8] tabular-nums whitespace-nowrap">
                    {item.timeAgo}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.section>
  );
}
