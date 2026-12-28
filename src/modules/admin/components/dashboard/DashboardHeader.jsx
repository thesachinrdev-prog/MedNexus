import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  UserPlus,
  CalendarPlus,
  ChevronDown,
  Zap,
  Stethoscope,
  ReceiptIndianRupee,
  ShieldAlert,
  BedDouble,
} from 'lucide-react';
import { popoverMotion } from '../../../../utils/motion';

function getGreeting() {
  const hour = dayjs().hour();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardHeader({
  adminName = 'Dr. S. Venkatesh',
  criticalClinicalCount = 0,
  kpis = {},
  onRegisterPatient,
  onNewAppointment,
  onOnboardDoctor,
  onCreateInvoice,
}) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [quickOpen, setQuickOpen] = useState(false);
  const quickRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (quickRef.current && !quickRef.current.contains(e.target)) setQuickOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setQuickOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  const shortAdmin = adminName.replace(/\s+Natarajan$/, '');

  return (
    <header className="pb-5 flex flex-col xl:flex-row xl:items-end justify-between gap-4 border-b border-[#E5EDF1]">
      <div className="min-w-0 space-y-2">
        {/* Current Date & Optional Critical Attention Trigger */}
        <div className="flex flex-wrap items-center gap-2.5 text-[13px] text-[#64748B]">
          <span className="font-medium tabular-nums">
            {dayjs().format('dddd, DD MMM YYYY')}
          </span>

          {criticalClinicalCount > 0 && (
            <>
              <span className="text-[#CBD5E1]" aria-hidden="true">
                &middot;
              </span>
              <button
                type="button"
                onClick={() => navigate('/admin/clinical-alerts')}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] hover:bg-[#FEE2E2] text-[12px] font-semibold text-[#DC5353] transition-colors duration-150"
              >
                <ShieldAlert className="w-3.5 h-3.5" strokeWidth={2} />
                <span>
                  {criticalClinicalCount} critical alert
                  {criticalClinicalCount > 1 ? 's' : ''} requiring review
                </span>
              </button>
            </>
          )}
        </div>

        {/* Personalized Administrator Greeting */}
        <h1 className="font-display text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] leading-[1.14] text-[#172B3A]">
          {getGreeting()}, {shortAdmin}
        </h1>

        {/* Concise Operational Summary */}
        <p className="text-[14px] text-[#64748B] leading-relaxed">
          {kpis.totalPatients ?? 0} registered patients,{' '}
          {kpis.todaysTotalApts ?? 0} scheduled appointments today, and{' '}
          {kpis.bedPct ?? 0}% inpatient bed occupancy.
        </p>
      </div>

      {/* Three Primary Actions */}
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onRegisterPatient}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] active:scale-[0.99] text-[13px] font-semibold text-white transition-all duration-150"
        >
          <UserPlus className="w-4 h-4" strokeWidth={1.9} />
          <span>Register Patient</span>
        </button>

        <button
          type="button"
          onClick={onNewAppointment}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-white hover:bg-[#F8FAFC] active:scale-[0.99] border border-[#E5EDF1] hover:border-[#CBD5E1] text-[13px] font-medium text-[#172B3A] transition-all duration-150"
        >
          <CalendarPlus className="w-4 h-4 text-[#147F80]" strokeWidth={1.85} />
          <span>New Appointment</span>
        </button>

        <div ref={quickRef} className="relative">
          <button
            type="button"
            onClick={() => setQuickOpen((o) => !o)}
            aria-expanded={quickOpen}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-white hover:bg-[#F8FAFC] active:scale-[0.99] border border-[#E5EDF1] hover:border-[#CBD5E1] text-[13px] font-medium text-[#172B3A] transition-all duration-150"
          >
            <Zap className="w-4 h-4 text-[#147F80]" strokeWidth={1.85} />
            <span>Quick Actions</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#64748B] transition-transform duration-150 ${
                quickOpen ? 'rotate-180 text-[#172B3A]' : ''
              }`}
            />
          </button>

          <AnimatePresence>
            {quickOpen && (
              <motion.div
                {...(shouldReduceMotion ? {} : popoverMotion)}
                className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-24px)] bg-white rounded-xl border border-[#E5EDF1] shadow-[0_14px_32px_-8px_rgba(16,38,48,0.16)] z-30 p-1.5 space-y-0.5 text-[#172B3A]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen(false);
                    onOnboardDoctor?.();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-medium hover:bg-[#F7F9FB] rounded-lg transition-colors"
                >
                  <Stethoscope className="w-4 h-4 text-[#147F80]" />
                  Onboard Doctor
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen(false);
                    onCreateInvoice?.();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-medium hover:bg-[#F7F9FB] rounded-lg transition-colors"
                >
                  <ReceiptIndianRupee className="w-4 h-4 text-[#159B76]" />
                  Create Patient Invoice
                </button>
                <div className="border-t border-[#E5EAF0] my-1" />
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen(false);
                    navigate('/admin/clinical-alerts');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-medium hover:bg-[#F7F9FB] rounded-lg transition-colors"
                >
                  <ShieldAlert className="w-4 h-4 text-[#DC4545]" />
                  Critical Care Alerts
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen(false);
                    navigate('/admin/bed-management');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-medium hover:bg-[#F7F9FB] rounded-lg transition-colors"
                >
                  <BedDouble className="w-4 h-4 text-[#D99A27]" />
                  Beds &amp; Ward Map
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
