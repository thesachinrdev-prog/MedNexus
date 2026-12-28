import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Users,
  Stethoscope,
  CalendarClock,
  ClipboardList,
  Activity,
  BedDouble,
  FlaskConical,
  Pill,
  ReceiptIndianRupee,
  BarChart3,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import architecturalAtriumImg from '../../assets/landing/hospital-hero-bg.jpg';
import doctorTabletReviewImg from '../../assets/patient/hospital/doctor-tablet-review.jpg';
import Modal from '../../components/common/Modal';
import { EASE_OUT } from '../../utils/motion';

const CONNECTED_CAPABILITIES = [
  {
    code: '01',
    title: 'Centralized Patient Records',
    detail: 'Unified demographic identifiers, allergies, emergency contacts, and longitudinal encounter logs.',
  },
  {
    code: '02',
    title: 'Doctor Management',
    detail: 'Department assignments, clinician availability windows, OP slots, and specialist directories.',
  },
  {
    code: '03',
    title: 'Appointment Scheduling',
    detail: 'Structured slot booking, queue coordination, rescheduling, and visit status progression.',
  },
  {
    code: '04',
    title: 'Outpatient Management',
    detail: 'Front-desk walk-in registration, triage vitals, consultation routing, and daily clinic flow.',
  },
  {
    code: '05',
    title: 'Inpatient Management',
    detail: 'Admissions, physician round documentation, treatment orders, and discharge clearance.',
  },
  {
    code: '06',
    title: 'Bed & Ward Management',
    detail: 'Real-time ward capacity tracking, bed allocation, transfers, and housekeeping turnarounds.',
  },
  {
    code: '07',
    title: 'Laboratory Management',
    detail: 'Diagnostic test requisitions, sample status tracking, result verification, and report access.',
  },
  {
    code: '08',
    title: 'Pharmacy Management',
    detail: 'Prescription dispensing fulfillment, batch stock monitoring, and inventory replenishment.',
  },
  {
    code: '09',
    title: 'Billing & Finance',
    detail: 'Consolidated OP/IP invoicing, verified payment collections, claims, refunds, and expense logs.',
  },
  {
    code: '10',
    title: 'Analytics & Reporting',
    detail: 'Department utilization, financial performance summaries, and operational trend visibility.',
  },
];

const EDITORIAL_SOLUTIONS = [
  {
    number: '01',
    title: 'Patient Management',
    description: 'Manage registration, patient profiles, and medical records consistently.',
    route: '/admin/patients',
    icon: Users,
  },
  {
    number: '02',
    title: 'Clinical Management',
    description: 'Coordinate doctors, appointments, consultations, and patient information.',
    route: '/admin/doctors',
    icon: Stethoscope,
  },
  {
    number: '03',
    title: 'Hospital Operations',
    description: 'Manage OP intake, inpatient stays, admissions, beds, and hospital wards.',
    route: '/admin/bed-management',
    icon: CalendarClock,
  },
  {
    number: '04',
    title: 'Administration',
    description: 'Oversee billing, pharmacy, laboratory operations, and institutional reports.',
    route: '/admin/analytics',
    icon: Building2,
  },
];

const TEN_PLATFORM_MODULES = [
  {
    code: '01',
    title: 'Patient Management',
    pillar: 'Patient & Clinical Core',
    route: '/admin/patients',
    icon: Users,
    description:
      'Maintain unique patient IDs, intake histories, allergies, blood groups, and encounter indexes.',
    highlights: [
      'Guided in-context patient registration modal with auto-generated IDs',
      'Clinical profile drawer tracking active visits, admissions, and prescriptions',
      'Filtered census & cohort search across all hospital departments',
    ],
    roles: ['Administrator', 'Doctor', 'Receptionist', 'Patient'],
  },
  {
    code: '02',
    title: 'Doctor Management',
    pillar: 'Patient & Clinical Core',
    route: '/admin/doctors',
    icon: Stethoscope,
    description:
      'Organize medical specialists, weekly clinic schedules, consultation rooms, and active status.',
    highlights: [
      'Department-indexed specialist profiles and availability shifts',
      'Live status toggles (Available, In Consultation, On Leave)',
      'Direct scheduling linkage for front-desk and patient booking portals',
    ],
    roles: ['Administrator', 'Receptionist', 'Patient'],
  },
  {
    code: '03',
    title: 'Appointment Management',
    pillar: 'Patient & Clinical Core',
    route: '/admin/appointments',
    icon: CalendarClock,
    description:
      'Coordinate clinician time slots, patient confirmations, reminders, and consultation queues.',
    highlights: [
      'Conflict-aware doctor slot booking and rescheduling workflows',
      'Synchronized status progression from Scheduled to Completed',
      'Unified visibility for Receptionists, Doctors, and Patients',
    ],
    roles: ['Administrator', 'Doctor', 'Receptionist', 'Patient'],
  },
  {
    code: '04',
    title: 'OP Management',
    pillar: 'Operations & Capacity',
    route: '/admin/op-management',
    icon: ClipboardList,
    description:
      'Streamline daily outpatient check-ins, initial vitals recording, and consultation progression.',
    highlights: [
      'Walk-in and scheduled outpatient queue tracking per physician',
      'Vitals triage capture (BP, SpO2, temperature) prior to consultation',
      'Smooth transition from clinic checkout to pharmacy or billing',
    ],
    roles: ['Administrator', 'Doctor', 'Receptionist'],
  },
  {
    code: '05',
    title: 'IP Management',
    pillar: 'Operations & Capacity',
    route: '/admin/ip-management',
    icon: Activity,
    description:
      'Coordinate inpatient admissions, ongoing clinical notes, attending doctors, and discharge clearance.',
    highlights: [
      'End-to-end inpatient encounter tracking linked to assigned ward beds',
      'Chronological doctor rounds, medication charts, and nursing care notes',
      'Structured discharge summaries and consolidated stay billing handoff',
    ],
    roles: ['Administrator', 'Doctor', 'Receptionist'],
  },
  {
    code: '06',
    title: 'Bed & Ward Management',
    pillar: 'Operations & Capacity',
    route: '/admin/bed-management',
    icon: BedDouble,
    description:
      'Monitor hospital occupancy across ICU and general wards with live allocation, transfer, and cleaning statuses.',
    highlights: [
      'Live bed matrix segmented by ward and clinical unit capacity',
      'Direct admission assignment, inter-ward transfer, and housekeeping workflows',
      'Maintenance scheduling so unavailable beds cannot be overbooked',
    ],
    roles: ['Administrator', 'Receptionist'],
  },
  {
    code: '07',
    title: 'Laboratory',
    pillar: 'Clinical Services',
    route: '/admin/laboratory',
    icon: FlaskConical,
    description:
      'Track diagnostic requisitions, specimen collections, test processing queues, and verified findings.',
    highlights: [
      'Sample collection queuing and status verification checkpoints',
      'Abnormal parameter flagging that surfaces to clinical care views',
      'Patient portal delivery once laboratory reports are verified',
    ],
    roles: ['Administrator', 'Doctor', 'Patient'],
  },
  {
    code: '08',
    title: 'Pharmacy',
    pillar: 'Clinical Services',
    route: '/admin/pharmacy',
    icon: Pill,
    description:
      'Connect clinician prescriptions to medication dispensing, batch expiry tracking, and stock thresholds.',
    highlights: [
      'Active prescription fulfillment directly synced with medicine inventory',
      'Low-stock and near-expiry alerts across categorized formularies',
      'Automated charge calculation ready for patient billing counters',
    ],
    roles: ['Administrator', 'Doctor', 'Patient'],
  },
  {
    code: '09',
    title: 'Billing & Finance',
    pillar: 'Financial & Executive Governance',
    route: '/admin/billing',
    icon: ReceiptIndianRupee,
    description:
      'Centralize itemized invoices, verified payment collections, insurance claims, refunds, and operating expenses.',
    highlights: [
      'Synchronized accounting engine across Overview, Invoices, Payments, and Collections',
      'Transparent tracking of Paid, Partially Paid, Overdue, and Insurance claims',
      'Strict validation preventing duplicate payments, over-refunds, and double settlements',
    ],
    roles: ['Administrator', 'Receptionist', 'Patient'],
  },
  {
    code: '10',
    title: 'Analytics & Reports',
    pillar: 'Financial & Executive Governance',
    route: '/admin/analytics',
    icon: BarChart3,
    description:
      'Surface hospital utilization, outpatient/inpatient trends, department mix, and financial summaries.',
    highlights: [
      'Centralized KPIs matching Finance and Operations modules cleanly',
      'Interactive period views covering daily, 7-day, quarterly, and annual windows',
      'Export-ready operational and financial summaries for leadership review',
    ],
    roles: ['Administrator', 'Receptionist'],
  },
];

export default function AboutAndModulesSection() {
  const shouldReduceMotion = useReducedMotion();
  const [selectedModule, setSelectedModule] = useState(null);

  const reveal = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.14 },
          transition: { duration: 0.42, delay, ease: EASE_OUT },
        };

  return (
    <>
      {/* ================= 5. ABOUT MEDNEXUS (#about) ================= */}
      <section
        id="about"
        className="bg-white border-b border-[#E5EDF1] py-20 sm:py-24 lg:py-32 scroll-mt-16"
      >
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* LEFT EDITORIAL STORY + AUTHENTIC PHOTOGRAPHY */}
            <motion.div {...reveal(0)} className="lg:col-span-5">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#147F80] mb-3.5">
                ABOUT MEDNEXUS
              </p>
              <h2 className="text-[32px] sm:text-[40px] lg:text-[46px] font-semibold tracking-[-0.032em] leading-[1.08] text-[#172B3A]">
                One Platform. Every Hospital Workflow Connected.
              </h2>
              <p className="mt-5 text-[15.5px] sm:text-[16.5px] leading-[1.68] text-[#526577] max-w-[460px]">
                Hospitals run best when patient intake, doctor schedules, ward bed
                availability, diagnostics, pharmacy stock, and financial records share
                one continuous system instead of siloed tools.
              </p>

              {/* Editorial Dual-Image Framing */}
              <div className="mt-10 grid grid-cols-12 gap-4 items-end">
                <div className="col-span-7 overflow-hidden rounded-2xl bg-[#EEF3F6]">
                  <img
                    src={architecturalAtriumImg}
                    alt="Bright hospital main corridor supporting coordinated clinical movement"
                    loading="lazy"
                    className="w-full aspect-[4/5] object-cover object-center block"
                  />
                </div>
                <div className="col-span-5 overflow-hidden rounded-2xl bg-[#EEF3F6]">
                  <img
                    src={doctorTabletReviewImg}
                    alt="Clinician reviewing patient diagnostic records on a digital tablet"
                    loading="lazy"
                    className="w-full aspect-[3/4] object-cover object-center block"
                  />
                </div>
              </div>
              <p className="mt-3 text-[12px] text-[#64748B]">
                Coordinated clinical environments connected to real-time digital workflows.
              </p>
            </motion.div>

            {/* RIGHT 10 CONNECTED CAPABILITIES (OPEN BORDERED EDITORIAL LIST) */}
            <div className="lg:col-span-7">
              <motion.div
                {...reveal(0.05)}
                className="flex items-center justify-between border-b border-[#172B3A]/15 pb-4 mb-2"
              >
                <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#64748B]">
                  Connected Platform Capabilities
                </span>
                <span className="text-[12px] font-medium text-[#147F80] tabular-nums">
                  10 Integrated Pillars
                </span>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 divide-y divide-[#E5EDF1] sm:divide-y-0">
                {CONNECTED_CAPABILITIES.map((cap, idx) => (
                  <motion.div
                    key={cap.code}
                    {...reveal((idx % 2) * 0.04)}
                    className="py-5 sm:border-b sm:border-[#E5EDF1]"
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="text-[11px] font-semibold tracking-[0.14em] text-[#147F80] tabular-nums shrink-0">
                        {cap.code}
                      </span>
                      <h3 className="text-[16.5px] font-semibold tracking-[-0.015em] text-[#172B3A]">
                        {cap.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 pl-7 text-[13.5px] leading-[1.6] text-[#526577]">
                      {cap.detail}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* SOLUTIONS ANCHOR BAND (#solutions) */}
          <div
            id="solutions"
            className="mt-20 sm:mt-24 pt-14 border-t border-[#E5EDF1] scroll-mt-24"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#147F80] mb-2">
                  CORE SOLUTIONS
                </p>
                <h3 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.025em] text-[#172B3A]">
                  Structured Around Every Care &amp; Operations Domain
                </h3>
              </div>
              <Link
                to="/portal"
                className="group inline-flex items-center gap-2 text-[13.5px] font-medium text-[#172B3A] hover:text-[#147F80] transition-colors shrink-0"
              >
                <span>Open Role Selector</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-[#E5EDF1] divide-y sm:divide-y-0 sm:divide-x divide-[#E5EDF1]">
              {EDITORIAL_SOLUTIONS.map((sol) => {
                const Icon = sol.icon;
                return (
                  <Link
                    key={sol.number}
                    to={sol.route}
                    className="group block py-6 sm:px-6 first:sm:pl-0 last:sm:pr-0 hover:bg-[#FAFBFC] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[12px] font-semibold tracking-[0.12em] text-[#147F80] tabular-nums">
                        {sol.number}
                      </span>
                      <Icon className="w-4 h-4 text-[#64748B] group-hover:text-[#147F80] transition-colors" />
                    </div>
                    <h4 className="text-[17px] font-semibold tracking-[-0.015em] text-[#172B3A] group-hover:text-[#147F80] transition-colors">
                      {sol.title}
                    </h4>
                    <p className="mt-2 text-[13.5px] leading-[1.6] text-[#526577]">
                      {sol.description}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================= 6. PLATFORM MODULES (#modules) ================= */}
      <section
        id="modules"
        className="bg-[#FAFBFC] border-b border-[#E5EDF1] py-20 sm:py-24 lg:py-32 scroll-mt-16"
      >
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
          <motion.div
            {...reveal(0)}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-12 sm:pb-16 border-b border-[#E5EDF1]"
          >
            <div className="lg:col-span-8">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#147F80] mb-3.5">
                PLATFORM MODULES
              </p>
              <h2 className="text-[32px] sm:text-[42px] lg:text-[48px] font-semibold tracking-[-0.032em] leading-[1.08] text-[#172B3A]">
                Ten Specialized Modules. Built Into One System.
              </h2>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <p className="text-[15px] leading-[1.65] text-[#526577]">
                Inspect any clinical, operational, diagnostic, or financial module
                below to preview its workflows and portal access.
              </p>
            </div>
          </motion.div>

          {/* Band 1: Modules 01–03 (3-Column Border-Divided Editorial Strip) */}
          <div className="py-12 border-b border-[#E5EDF1]">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#64748B] mb-8">
              Clinical Core · 01 — 03
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E5EDF1]">
              {TEN_PLATFORM_MODULES.slice(0, 3).map((mod, idx) => {
                const Icon = mod.icon;
                return (
                  <motion.div
                    key={mod.code}
                    {...reveal(idx * 0.05)}
                    className={`py-6 md:py-1 flex flex-col justify-between ${
                      idx === 0 ? 'md:pr-8' : idx === 1 ? 'md:px-8' : 'md:pl-8'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="text-[12px] font-semibold tracking-[0.14em] text-[#147F80] tabular-nums">
                          {mod.code}
                        </span>
                        <Icon className="w-4.5 h-4.5 text-[#172B3A]" />
                      </div>
                      <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-[#172B3A]">
                        {mod.title}
                      </h3>
                      <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#526577]">
                        {mod.description}
                      </p>
                    </div>
                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={() => setSelectedModule(mod)}
                        className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#147F80] hover:text-[#172B3A] transition-colors"
                      >
                        <span>Learn More</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Band 2: Modules 04–06 (Asymmetric Split + Bordered Rows) */}
          <div className="py-12 border-b border-[#E5EDF1] grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <motion.div {...reveal(0)} className="lg:col-span-4">
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#64748B] mb-2">
                Hospital Flow · 04 — 06
              </p>
              <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-[#172B3A] leading-snug">
                Outpatient Clinics to Inpatient Wards
              </h3>
              <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#526577]">
                Connect check-in triage desks with acute admissions and real-time bed inventory across departments.
              </p>
            </motion.div>

            <div className="lg:col-span-8 divide-y divide-[#E5EDF1] border-t lg:border-t-0 border-[#E5EDF1]">
              {TEN_PLATFORM_MODULES.slice(3, 6).map((mod, idx) => {
                const Icon = mod.icon;
                return (
                  <motion.div
                    key={mod.code}
                    {...reveal(idx * 0.05)}
                    className="py-6 first:pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-5">
                      <span className="text-[28px] font-semibold tracking-[-0.04em] leading-none text-[#CBD5E1] tabular-nums shrink-0 pt-0.5">
                        {mod.code}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-[#147F80] shrink-0" />
                          <h4 className="text-[18.5px] font-semibold tracking-[-0.015em] text-[#172B3A]">
                            {mod.title}
                          </h4>
                        </div>
                        <p className="mt-1.5 text-[14px] leading-[1.6] text-[#526577] max-w-[520px]">
                          {mod.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedModule(mod)}
                      className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#172B3A] hover:text-[#147F80] shrink-0 pl-12 sm:pl-0 transition-colors"
                    >
                      <span>Learn More</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Band 3: Modules 07–08 (Diagnostics & Pharmacy Split) */}
          <div className="py-12 border-b border-[#E5EDF1]">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#64748B] mb-8">
              Hospital Services · 07 — 08
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14">
              {TEN_PLATFORM_MODULES.slice(6, 8).map((mod, idx) => {
                const Icon = mod.icon;
                return (
                  <motion.div
                    key={mod.code}
                    {...reveal(idx * 0.06)}
                    className="border-t-2 border-[#147F80] pt-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <span className="text-[12px] font-semibold tracking-[0.14em] text-[#147F80] tabular-nums">
                          MODULE {mod.code}
                        </span>
                        <Icon className="w-4.5 h-4.5 text-[#147F80]" />
                      </div>
                      <h3 className="text-[21px] font-semibold tracking-[-0.02em] text-[#172B3A]">
                        {mod.title}
                      </h3>
                      <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#526577]">
                        {mod.description}
                      </p>
                    </div>
                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={() => setSelectedModule(mod)}
                        className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#172B3A] hover:text-[#147F80] transition-colors"
                      >
                        <span>Learn More</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Band 4: Modules 09–10 (Executive Finance & Intelligence Pair) */}
          <div className="pt-12">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#64748B] mb-8">
              Revenue &amp; Intelligence · 09 — 10
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {TEN_PLATFORM_MODULES.slice(8, 10).map((mod, idx) => {
                const Icon = mod.icon;
                const isDark = idx === 1;
                return (
                  <motion.div
                    key={mod.code}
                    {...reveal(idx * 0.06)}
                    className={`rounded-2xl p-8 flex flex-col justify-between transition-colors ${
                      isDark
                        ? 'bg-[#102630] text-white'
                        : 'bg-white border border-[#E5EDF1]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <span
                          className={`text-[12px] font-semibold tracking-[0.14em] tabular-nums ${
                            isDark ? 'text-[#5EEAD4]' : 'text-[#147F80]'
                          }`}
                        >
                          {mod.code}
                        </span>
                        <Icon className={`w-5 h-5 ${isDark ? 'text-[#5EEAD4]' : 'text-[#147F80]'}`} />
                      </div>
                      <h3
                        className={`text-[22px] font-semibold tracking-[-0.02em] ${
                          isDark ? 'text-white' : 'text-[#172B3A]'
                        }`}
                      >
                        {mod.title}
                      </h3>
                      <p
                        className={`mt-2.5 text-[14.5px] leading-[1.65] ${
                          isDark ? 'text-[#C5D6DC]' : 'text-[#526577]'
                        }`}
                      >
                        {mod.description}
                      </p>
                    </div>

                    <div className="mt-7 pt-5 border-t border-current/10 flex items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => setSelectedModule(mod)}
                        className={`group inline-flex items-center gap-1.5 text-[13.5px] font-medium transition-colors ${
                          isDark
                            ? 'text-[#5EEAD4] hover:text-white'
                            : 'text-[#147F80] hover:text-[#172B3A]'
                        }`}
                      >
                        <span>Learn More</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                      </button>

                      <Link
                        to={mod.route}
                        className={`inline-flex items-center gap-1 text-[12.5px] font-medium ${
                          isDark ? 'text-[#9FB8C3] hover:text-white' : 'text-[#64748B] hover:text-[#172B3A]'
                        }`}
                      >
                        <span>Open Module</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Module Detail Modal */}
      <Modal
        isOpen={Boolean(selectedModule)}
        onClose={() => setSelectedModule(null)}
        title={selectedModule ? `${selectedModule.code}. ${selectedModule.title}` : ''}
        subtitle={selectedModule?.pillar || ''}
        size="md"
      >
        {selectedModule && (
          <div className="space-y-5 py-1">
            <p className="text-[14.5px] leading-[1.65] text-[#526577]">
              {selectedModule.description}
            </p>

            <div className="rounded-xl bg-[#FAFBFC] border border-[#E5EDF1] p-4 space-y-2.5">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#147F80]">
                Key Operational Capabilities
              </p>
              <ul className="space-y-2">
                {selectedModule.highlights.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-[13.5px] text-[#172B3A]">
                    <CheckCircle2 className="w-4 h-4 text-[#16A37A] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#64748B] mb-2">
                Connected Workspaces
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedModule.roles.map((r) => (
                  <span
                    key={r}
                    className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6F6] border border-[#DCEAE9] text-[12px] font-medium text-[#172B3A]"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[#E5EDF1] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedModule(null)}
                className="h-10 px-4 rounded-full border border-[#DCE5EA] text-[13px] font-medium text-[#526577] hover:text-[#172B3A]"
              >
                Close
              </button>
              <Link
                to={selectedModule.route}
                onClick={() => setSelectedModule(null)}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#172B3A] hover:bg-[#147F80] text-[13px] font-medium text-white transition-colors"
              >
                <span>Access Module</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
