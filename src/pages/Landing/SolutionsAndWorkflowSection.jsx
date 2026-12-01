import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Workflow,
  FileCheck2,
  CalendarCheck,
  BedDouble,
  ReceiptIndianRupee,
  LineChart,
  UserPlus,
  CalendarClock,
  Stethoscope,
  ClipboardList,
  FlaskConical,
  LogOut,
  ArrowRight,
  ArrowDown,
} from 'lucide-react';

const ADVANTAGES = [
  {
    number: '01',
    title: 'Unified Hospital Operations',
    desc: 'Eliminate departmental silos by connecting front-desk triage, clinical wards, pharmacy, lab, and billing inside a single live workspace.',
    icon: Workflow,
    metric: '12 Synced Views',
  },
  {
    number: '02',
    title: 'Centralized Patient Records',
    desc: 'Access demographics, medical history, allergies, OP visits, IP stays, prescriptions, lab reports, and invoices from one longitudinal profile.',
    icon: FileCheck2,
    metric: '7-Tab Patient EHR',
  },
  {
    number: '03',
    title: 'Streamlined Appointment Management',
    desc: 'Filter doctors dynamically by specialty and prevent double-booked time slots with automated conflict detection and calendar views.',
    icon: CalendarCheck,
    metric: 'Zero Slot Conflicts',
  },
  {
    number: '04',
    title: 'Efficient Bed Allocation',
    desc: 'Admitting or transferring an inpatient automatically locks or releases beds across ICU, General, Private, Semi-Private, and Emergency wards.',
    icon: BedDouble,
    metric: 'Live Ward Telemetry',
  },
  {
    number: '05',
    title: 'Organized Billing Operations',
    desc: 'Generate itemized GST invoices across consultations, room stays, labs, and pharmacy with multi-mode settlement and instant print previews.',
    icon: ReceiptIndianRupee,
    metric: 'INR & Tax Ready',
  },
  {
    number: '06',
    title: 'Data-Driven Hospital Insights',
    desc: 'Monitor patient growth cohorts, department throughput, doctor performance, and revenue velocity with filterable charts and CSV exports.',
    icon: LineChart,
    metric: 'Real-Time BI',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Patient Registration',
    subtitle: 'Demographics, blood group & allergies',
    icon: UserPlus,
    route: '/patients',
  },
  {
    step: '02',
    title: 'Appointment Scheduling',
    subtitle: 'Specialty matching & slot validation',
    icon: CalendarClock,
    route: '/appointments',
  },
  {
    step: '03',
    title: 'Doctor Consultation',
    subtitle: 'Clinical evaluation & care notes',
    icon: Stethoscope,
    route: '/doctors',
  },
  {
    step: '04',
    title: 'OP / IP Management',
    subtitle: 'OP token or inpatient ward admission',
    icon: ClipboardList,
    route: '/ip-management',
  },
  {
    step: '05',
    title: 'Laboratory / Pharmacy',
    subtitle: 'Diagnostics & batch dispensing',
    icon: FlaskConical,
    route: '/laboratory',
  },
  {
    step: '06',
    title: 'Billing & Discharge',
    subtitle: 'Invoice settlement & bed release',
    icon: LogOut,
    route: '/billing',
  },
];

export default function SolutionsAndWorkflowSection() {
  return (
    <>
      {/* 6. WHY MEDNEXUS */}
      <section id="solutions" className="py-20 sm:py-24 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-widest text-teal-700">
                Why MedNexus
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-navy-900">
                Designed to Simplify Complex Hospital Operations.
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Built for multi-specialty hospitals that require deterministic workflows, clean
              operational accountability, and zero manual reconciliation.
            </p>
          </div>

          {/* Architectural Grid with Divider Lines */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-slate-200/90 rounded-2xl overflow-hidden bg-white shadow-card">
            {ADVANTAGES.map((adv, idx) => {
              const Icon = adv.icon;
              return (
                <motion.div
                  key={adv.title}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  className="p-7 border-r border-b border-slate-200/90 hover:bg-slate-50/70 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/80 text-navy-900 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-teal-700" />
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-400">
                        {adv.number}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-navy-900">{adv.title}</h3>
                    <p className="mt-2 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      {adv.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-teal-700">{adv.metric}</span>
                    <span className="text-slate-400">MedNexus Core</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. HOW MEDNEXUS WORKS */}
      <section className="py-20 sm:py-24 bg-[#F5F7FA] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-[11px] font-bold uppercase tracking-widest text-teal-700">
              End-to-End Clinical Flow
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-navy-900">
              How MedNexus Works
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              From first patient check-in to final discharge settlement, every operational step flows
              seamlessly into the next.
            </p>
          </div>

          {/* Horizontal on Desktop / Vertical on Mobile */}
          <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 lg:gap-3 relative">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = item.icon;
              const isLast = idx === WORKFLOW_STEPS.length - 1;
              return (
                <div key={item.step} className="relative flex flex-col items-stretch">
                  <Link
                    to={item.route}
                    className="flex-1 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card hover:shadow-card-hover hover:border-teal-500/50 transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-mono text-[11px] font-bold text-slate-400">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-navy-900 group-hover:text-teal-700 transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-500 leading-snug">{item.subtitle}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700">
                      Open step <ArrowRight className="w-3 h-3" />
                    </span>
                  </Link>

                  {/* Connector arrow */}
                  {!isLast && (
                    <>
                      <div className="hidden lg:flex items-center justify-center absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-white border border-slate-200 text-teal-600 shadow-sm">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex lg:hidden items-center justify-center py-1 text-teal-600">
                        <ArrowDown className="w-4 h-4" />
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
