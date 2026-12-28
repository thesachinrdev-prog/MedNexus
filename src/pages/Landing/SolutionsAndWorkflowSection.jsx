import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Stethoscope,
  ClipboardList,
  UserRound,
  UserPlus,
  CalendarCheck2,
  FlaskConical,
  ReceiptIndianRupee,
  FolderHeart,
} from 'lucide-react';
import adminOperationsImg from '../../assets/landing/admin-operations.jpg';
import { EASE_OUT } from '../../utils/motion';

const CONNECTED_WORKFLOW_STAGES = [
  {
    step: '01',
    stage: 'PATIENT REGISTRATION',
    summary: 'Capture patient demographics, allergies, emergency details, and generate a unique Patient ID.',
    icon: UserPlus,
  },
  {
    step: '02',
    stage: 'APPOINTMENT BOOKING',
    summary: 'Assign department and specialist consultation time slots synced across front desk and patient portals.',
    icon: CalendarCheck2,
  },
  {
    step: '03',
    stage: 'DOCTOR CONSULTATION',
    summary: 'Clinicians review history, inspect vitals, document clinical findings, and record orders.',
    icon: Stethoscope,
  },
  {
    step: '04',
    stage: 'LABORATORY / PHARMACY',
    summary: 'Diagnostic requisitions verify test results while prescribed medicines allocate directly from stock.',
    icon: FlaskConical,
  },
  {
    step: '05',
    stage: 'BILLING & FINANCE',
    summary: 'Consultations, lab items, pharmacy dispensing, and ward charges consolidate into itemized receipts.',
    icon: ReceiptIndianRupee,
  },
  {
    step: '06',
    stage: 'CENTRALIZED MEDICAL RECORDS',
    summary: 'Completed visits, verified lab reports, prescriptions, and billing status remain accessible in one longitudinal record.',
    icon: FolderHeart,
  },
];

const SECONDARY_WORKSPACES = [
  {
    role: 'doctor',
    label: 'DOCTOR',
    title: 'Doctor Workspace',
    description:
      'Appointments, patient information, consultations, and medical records.',
    detail: 'Structured around daily consultation queues, clinical charts, prescriptions, and laboratory orders.',
    route: '/login?role=doctor',
    cta: 'Sign In as Doctor',
    icon: Stethoscope,
    accentBar: 'group-hover:border-[#147F80]',
    eyebrowColor: 'text-[#147F80]',
  },
  {
    role: 'receptionist',
    label: 'RECEPTIONIST',
    title: 'Receptionist Workspace',
    description:
      'Patient registration, appointments, and front-desk management.',
    detail: 'Built for smooth walk-in check-ins, OPD/IP scheduling, bed coordination, and counter collections.',
    route: '/login?role=receptionist',
    cta: 'Sign In as Receptionist',
    icon: ClipboardList,
    accentBar: 'group-hover:border-[#172B3A]',
    eyebrowColor: 'text-[#172B3A]',
  },
  {
    role: 'patient',
    label: 'PATIENT',
    title: 'Patient Portal',
    description:
      'Appointments and access to relevant medical information.',
    detail: 'Dedicated patient access to specialist directories, booked visits, prescriptions, lab reports, and invoices.',
    route: '/login?role=patient',
    cta: 'Sign In as Patient',
    icon: UserRound,
    accentBar: 'group-hover:border-[#16A37A]',
    eyebrowColor: 'text-[#16A37A]',
  },
];

export default function SolutionsAndWorkflowSection() {
  const shouldReduceMotion = useReducedMotion();

  const reveal = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.14 },
          transition: { duration: 0.44, delay, ease: EASE_OUT },
        };

  return (
    <>
      {/* ================= 7. CONNECTED HEALTHCARE WORKFLOW (#workflow) ================= */}
      <section
        id="workflow"
        className="bg-white border-b border-[#E5EDF1] py-20 sm:py-24 lg:py-32"
      >
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
          <motion.div
            {...reveal(0)}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-16 sm:mb-20"
          >
            <div className="lg:col-span-8">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#147F80] mb-3.5">
                CONNECTED HEALTHCARE WORKFLOW
              </p>
              <h2 className="text-[32px] sm:text-[42px] lg:text-[48px] font-semibold tracking-[-0.032em] leading-[1.08] text-[#172B3A]">
                Continuous Care Without Handoff Gaps.
              </h2>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <p className="text-[15px] leading-[1.65] text-[#526577]">
                From initial check-in through clinical services and final settlement,
                every team works from the same verified patient timeline.
              </p>
            </div>
          </motion.div>

          {/* 6-Stage Connected Horizontal Grid */}
          <div className="relative">
            {shouldReduceMotion ? (
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-[20px] left-0 right-0 h-px bg-[#147F80]/35"
              />
            ) : (
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.9, ease: EASE_OUT }}
                style={{ originX: 0 }}
                className="hidden lg:block absolute top-[20px] left-0 right-0 h-[1.5px] bg-[#147F80]/30"
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
              {CONNECTED_WORKFLOW_STAGES.map((item, idx) => {
                const Icon = item.icon;
                const isLast = idx === CONNECTED_WORKFLOW_STAGES.length - 1;
                return (
                  <motion.div
                    key={item.step}
                    {...reveal(idx * 0.06)}
                    className="relative group"
                  >
                    {/* Node Header Bar */}
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="inline-flex items-center gap-3 bg-white pr-3 relative z-10">
                        <span className="w-10 h-10 rounded-full border border-[#DCE5EA] group-hover:border-[#147F80] bg-white flex items-center justify-center text-[#147F80] transition-colors">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-[11px] font-semibold tracking-[0.14em] text-[#64748B] tabular-nums">
                          STEP {item.step}
                        </span>
                      </div>

                      {!isLast && (
                        <ArrowRight
                          aria-hidden="true"
                          className="hidden lg:block w-4 h-4 text-[#CBD5E1] group-hover:text-[#147F80] transition-colors shrink-0"
                        />
                      )}
                    </div>

                    {/* Title & Detail */}
                    <div className="border-t border-[#E5EDF1] pt-5">
                      <h3 className="text-[14.5px] font-semibold tracking-[0.06em] uppercase text-[#172B3A] group-hover:text-[#147F80] transition-colors">
                        {item.stage}
                      </h3>
                      <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#526577]">
                        {item.summary}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================= ROLE-BASED WORKSPACES (#workspaces) ================= */}
      <section
        id="workspaces"
        className="bg-[#FAFBFC] border-b border-[#E5EDF1] py-20 sm:py-24 lg:py-32"
      >
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
          <motion.div
            {...reveal(0)}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14"
          >
            <div className="max-w-[660px]">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#147F80] mb-3.5">
                ROLE-BASED ACCESS
              </p>
              <h2 className="text-[32px] sm:text-[42px] lg:text-[48px] font-semibold tracking-[-0.032em] leading-[1.08] text-[#172B3A]">
                One Platform. Four Focused Workspaces.
              </h2>
              <p className="mt-4 text-[15.5px] sm:text-[16.5px] leading-[1.65] text-[#526577]">
                Each user enters a dedicated environment shaped around its clinical,
                front-desk, or patient responsibilities.
              </p>
            </div>

            <Link
              to="/portal"
              className="group inline-flex items-center gap-2 text-[14px] font-medium text-[#172B3A] hover:text-[#147F80] border-b border-[#DCE5EA] hover:border-[#147F80] pb-1.5 shrink-0 self-start lg:self-auto transition-colors"
            >
              <span>Open Workspace Selector</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>

          {/* Asymmetrical Showcase Composition */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* LEFT: Featured Executive Dark Navy Block — ADMINISTRATOR */}
            <motion.div
              {...reveal(0.05)}
              className="lg:col-span-6 rounded-2xl bg-[#102630] text-white overflow-hidden flex flex-col justify-between"
            >
              <div className="relative overflow-hidden">
                <img
                  src={adminOperationsImg}
                  alt="Hospital administrator reviewing institutional operations and analytics on dual monitors"
                  loading="lazy"
                  className="w-full aspect-[16/9] object-cover object-center block"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#102630] to-transparent"
                />
              </div>

              <div className="p-8 sm:p-10 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-[#5EEAD4] mb-4">
                    <Building2 className="w-4 h-4" />
                    <span className="text-[11px] font-semibold tracking-[0.18em] uppercase">
                      ADMINISTRATOR
                    </span>
                  </div>

                  <h3 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.025em] leading-[1.15] text-white">
                    Administrator Workspace
                  </h3>
                  <p className="mt-3 text-[16px] font-medium text-[#E2EDF2] leading-[1.55]">
                    Hospital administration and operational oversight.
                  </p>
                  <p className="mt-2.5 text-[14.5px] leading-[1.68] text-[#9FB8C3]">
                    Centralizes patient registries, physician staffing, OP/IP workflows,
                    bed capacity, laboratory and pharmacy coordination, billing, and
                    permission governance.
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                  <Link
                    to="/login?role=admin"
                    className="group inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#147F80] hover:bg-[#19999B] text-[13.5px] font-medium text-white transition-colors"
                  >
                    <span>Sign In as Administrator</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Link>

                  <Link
                    to="/portal"
                    className="text-[13px] font-medium text-[#B8CED7] hover:text-white transition-colors"
                  >
                    Switch via Portal
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* RIGHT: Open Architectural Rows — DOCTOR, RECEPTIONIST, PATIENT */}
            <div className="lg:col-span-6 border-t border-[#E5EDF1] flex flex-col justify-between divide-y divide-[#E5EDF1]">
              {SECONDARY_WORKSPACES.map((ws, idx) => {
                const Icon = ws.icon;
                return (
                  <motion.div
                    key={ws.role}
                    {...reveal(0.08 + idx * 0.05)}
                    className={`group flex-1 flex flex-col justify-center py-7 sm:py-8 pl-5 sm:pl-6 border-l-2 border-transparent transition-all duration-200 hover:bg-white/80 ${ws.accentBar}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="max-w-[440px]">
                        <div className="flex items-center gap-2 mb-2">
                          <Icon className={`w-4 h-4 ${ws.eyebrowColor}`} />
                          <span
                            className={`text-[11px] font-semibold tracking-[0.16em] uppercase ${ws.eyebrowColor}`}
                          >
                            {ws.label}
                          </span>
                        </div>

                        <h3 className="text-[21px] sm:text-[23px] font-semibold tracking-[-0.02em] text-[#172B3A]">
                          {ws.title}
                        </h3>

                        <p className="mt-2 text-[14.5px] font-medium text-[#334758] leading-snug">
                          {ws.description}
                        </p>
                        <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#64748B]">
                          {ws.detail}
                        </p>
                      </div>

                      <Link
                        to={ws.route}
                        className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#172B3A] group-hover:text-[#147F80] shrink-0 sm:pt-1 transition-colors"
                      >
                        <span>{ws.cta}</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
