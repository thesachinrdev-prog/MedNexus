import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  BedDouble,
  CalendarClock,
  IndianRupee,
  Users,
} from 'lucide-react';
import AnimatedCounter from '../../../../components/common/AnimatedCounter';
import { formatINR, formatNumberIN } from '../../../../utils/formatters';
import { EASE_OUT } from '../../../../utils/motion';

/**
 * SECTION B — ESSENTIAL HOSPITAL METRICS (Four Primary KPI Cards)
 * 1. Total Patients
 * 2. Today's Appointments
 * 3. Occupied / Available Beds
 * 4. Today's Revenue / Collections
 */
export default function HospitalOverview({ kpis }) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const cards = [
    {
      id: 'patients',
      label: 'Total Patients',
      icon: Users,
      iconColor: 'text-[#147F80]',
      value: formatNumberIN(kpis.totalPatients),
      description: 'Registered patient profiles',
      footer:
        kpis.newThisMonth > 0
          ? `+${kpis.newThisMonth} registered this month`
          : `${kpis.admittedCount} currently admitted`,
      route: '/admin/patients',
    },
    {
      id: 'appointments',
      label: "Today's Appointments",
      icon: CalendarClock,
      iconColor: 'text-[#147F80]',
      value: formatNumberIN(kpis.todaysTotalApts),
      description: 'Scheduled consultations today',
      footer: `${kpis.todaysCompleted} completed · ${kpis.todaysRemaining} remaining`,
      route: '/admin/appointments',
    },
    {
      id: 'beds',
      label: 'Occupied / Available Beds',
      icon: BedDouble,
      iconColor: kpis.bedPct >= 85 ? 'text-[#D99A27]' : 'text-[#147F80]',
      customValue: (
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-[34px] font-semibold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums">
            <AnimatedCounter value={formatNumberIN(kpis.occupiedBeds)} duration={0.32} />
          </span>
          <span className="font-display text-[20px] font-medium text-[#94A3B8] tabular-nums">
            / {formatNumberIN(kpis.totalBeds)}
          </span>
        </div>
      ),
      description: `${kpis.availableBeds} beds currently available`,
      progressPct: kpis.bedPct,
      footer: `${kpis.bedPct}% inpatient ward occupancy`,
      route: '/admin/bed-management',
    },
    {
      id: 'revenue',
      label: "Today's Collections",
      icon: IndianRupee,
      iconColor: 'text-[#159B76]',
      value: formatINR(kpis.todaysCollected),
      description: `${kpis.todaysPaidCount} paid invoice${kpis.todaysPaidCount === 1 ? '' : 's'} recorded today`,
      footer: `${formatINR(kpis.collectedRevenue)} total collected overall`,
      route: '/admin/billing',
    },
  ];

  return (
    <section aria-label="Essential Hospital Metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.button
            key={card.id}
            type="button"
            onClick={() => navigate(card.route)}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.24, delay: idx * 0.04, ease: EASE_OUT }
            }
            whileHover={shouldReduceMotion ? undefined : { y: -2 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.995 }}
            className="group h-full min-h-[158px] text-left bg-white rounded-xl border border-[#E5EDF1] hover:border-[#CBD5E1] hover:shadow-[0_10px_24px_-12px_rgba(23,43,58,0.12)] p-5 flex flex-col justify-between gap-3 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/35"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="inline-flex items-center gap-2 text-[14px] font-medium text-[#64748B]">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110 ${card.iconColor}`}
                  strokeWidth={1.9}
                />
                <span>{card.label}</span>
              </span>
              <ArrowUpRight className="w-4 h-4 text-[#94A3B8] opacity-0 group-hover:opacity-100 group-hover:text-[#147F80] transition-all duration-150 shrink-0" />
            </div>

            <div className="space-y-1">
              {card.customValue ? (
                card.customValue
              ) : (
                <div className="font-display text-[34px] font-semibold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums">
                  <AnimatedCounter value={card.value} duration={0.32} />
                </div>
              )}
              <p className="text-[13px] text-[#64748B] truncate pt-0.5">
                {card.description}
              </p>
            </div>

            <div className="pt-2.5 border-t border-[#F1F5F7] w-full space-y-2">
              {card.progressPct !== undefined && (
                <div className="h-1.5 w-full rounded-full bg-[#F1F5F7] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      card.progressPct >= 85
                        ? 'bg-[#D99A27]'
                        : 'bg-[#147F80]'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(4, card.progressPct))}%` }}
                  />
                </div>
              )}
              <p className="text-[12.5px] font-medium text-[#172B3A]/75 tabular-nums truncate">
                {card.footer}
              </p>
            </div>
          </motion.button>
        );
      })}
    </section>
  );
}
