import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

import {
  Users,
  Stethoscope,
  CalendarClock,
  Bed,
  IndianRupee,
  Activity,
  ArrowRight,
  Lock,
  Layers,
  Workflow,
  BarChart3,
  UserPlus,
  ClipboardList,
  FlaskConical,
  LogOut,
  TrendingUp,
  ShieldCheck,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
} from 'lucide-react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

import { useHospital } from '../../context/HospitalContext';
import { HISTORICAL_MONTHLY_TRENDS } from '../../data/mockData';
import { formatINR } from '../../utils/formatters';
import Badge from '../../components/common/Badge';

/* --------------------------------------------------
   DATA
-------------------------------------------------- */

const THREE_STEPS = [
  {
    number: '01',
    label: 'CENTRALIZE',
    title: 'One Connected Hospital',
    desc: 'Bring patient records, specialist profiles, department schedules, and ward inventories together in one organized workspace.',
    icon: Layers,
    highlights: [
      'Patient EHR Profiles',
      'Clinical Departments',
      'Ward Bed Inventory',
    ],
    route: '/patients',
  },
  {
    number: '02',
    label: 'COORDINATE',
    title: 'Simplify Daily Operations',
    desc: 'Manage appointments, OP queues, inpatient admissions, laboratory requests, and pharmacy workflows without switching systems.',
    icon: Workflow,
    highlights: [
      'Smart Appointment Flow',
      'Bed Allocation',
      'Stock Monitoring',
    ],
    route: '/appointments',
  },
  {
    number: '03',
    label: 'OPTIMIZE',
    title: 'Make Better Decisions',
    desc: 'Understand hospital performance through revenue insights, bed occupancy, outstanding payments, and operational reports.',
    icon: BarChart3,
    highlights: [
      'Financial Analytics',
      'Occupancy Insights',
      'CSV Reports',
    ],
    route: '/analytics',
  },
];

const CLINICAL_JOURNEY = [
  { label: 'Patient Registration', icon: UserPlus, route: '/patients' },
  { label: 'Appointment Scheduling', icon: CalendarClock, route: '/appointments' },
  { label: 'Doctor Consultation', icon: Stethoscope, route: '/doctors' },
  { label: 'OP / IP Management', icon: ClipboardList, route: '/ip-management' },
  { label: 'Laboratory & Pharmacy', icon: FlaskConical, route: '/laboratory' },
  { label: 'Billing & Discharge', icon: LogOut, route: '/billing' },
];

/* --------------------------------------------------
   ANIMATION SETTINGS
-------------------------------------------------- */

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

/* --------------------------------------------------
   SMALL COMPONENTS
-------------------------------------------------- */

function SectionLabel({ children }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50/80 px-3.5 py-1.5">
      <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
      <span className="text-[10px] font-bold uppercase tracking-[0.17em] text-teal-700">
        {children}
      </span>
    </div>
  );
}

function StatCard({ label, value, description, icon: Icon, iconStyle }) {
  return (
    <motion.div
      variants={fadeUp}
      className="group rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-[0_16px_35px_-18px_rgba(15,23,42,0.22)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium text-slate-500">
            {label}
          </p>

          <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
        </div>

        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}>
          <Icon className="h-[18px] w-[18px]" />
        </div>
      </div>

      <p className="mt-3 text-[10px] font-medium text-slate-500">
        {description}
      </p>
    </motion.div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-[120px] items-center justify-center text-center">
      <p className="text-xs text-slate-400">{message}</p>
    </div>
  );
}

/* --------------------------------------------------
   MAIN COMPONENT
-------------------------------------------------- */

export default function SolutionsAndWorkflowSection() {
  const {
    patients,
    doctors,
    appointments,
    beds,
    invoices,
    activities,
    getPatientById,
    getDoctorById,
  } = useHospital();

  const showcaseData = useMemo(() => {
    const availableBeds = beds.filter(
      (bed) => bed.status === 'Available'
    ).length;

    const occupiedBeds = beds.filter(
      (bed) => bed.status === 'Occupied'
    ).length;

    const activeDoctors = doctors.filter(
      (doctor) => doctor.status !== 'On Leave'
    ).length;

    const paidTotal = invoices.reduce(
      (total, invoice) =>
        total + (Number(invoice.paidAmount) || 0),
      0
    );

    return {
      availableBeds,
      occupiedBeds,
      activeDoctors,
      paidTotal,
    };
  }, [beds, doctors, invoices]);

  return (
    <>
      {/* ==================================================
          PRODUCT SHOWCASE
      ================================================== */}

      <section className="relative overflow-hidden border-b border-slate-200/70 bg-white py-20 sm:py-28">

        {/* Background decoration */}
        <div className="pointer-events-none absolute -right-40 top-10 h-[420px] w-[420px] rounded-full bg-teal-50/70 blur-[100px]" />
        <div className="pointer-events-none absolute -left-40 bottom-0 h-[350px] w-[350px] rounded-full bg-slate-100/80 blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Section Heading */}

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="mb-12 flex flex-col justify-between gap-7 lg:flex-row lg:items-end"
          >
            <div className="max-w-2xl">
              <SectionLabel>
                Inside MedNexus
              </SectionLabel>

              <h2 className="mt-5 font-display text-3xl font-extrabold leading-[1.15] tracking-[-0.045em] text-slate-950 sm:text-4xl lg:text-[46px]">
                Everything your hospital needs.
                <span className="block text-teal-700">
                  All in one workspace.
                </span>
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
                Experience a unified hospital management platform
                designed to simplify clinical workflows, improve
                operational visibility, and bring every department
                together.
              </p>
            </div>

            <Link
              to="/dashboard"
              className="group inline-flex w-fit items-center gap-3 rounded-xl bg-slate-950 px-5 py-3.5 text-xs font-semibold text-white shadow-lg shadow-slate-900/10 transition-all duration-300 hover:-translate-y-1 hover:bg-teal-700 hover:shadow-xl"
            >
              Explore Dashboard

              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </motion.div>

          {/* Browser Frame */}

          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-[0_35px_90px_-35px_rgba(15,23,42,0.25)]"
          >

            {/* Browser Header */}

            <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#101D2D] px-4 py-3.5 sm:px-6">

              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>

              <div className="flex max-w-sm flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.07] px-3 py-2">
                <Lock className="h-3 w-3 shrink-0 text-teal-400" />

                <span className="truncate font-mono text-[10px] text-slate-300 sm:text-[11px]">
                  mednexus.hospital/dashboard
                </span>
              </div>

              <div className="hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                <span className="text-[10px] font-semibold text-emerald-300">
                  Demo Preview
                </span>
              </div>

            </div>

            {/* Dashboard Content */}

            <div className="bg-[#F5F8FA] p-4 sm:p-6 lg:p-7">

              {/* Dashboard Header */}

              <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold tracking-tight text-slate-900">
                      Hospital Overview
                    </h3>

                    <span className="rounded-md bg-teal-50 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-teal-700">
                      Admin
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    Your hospital operations at a glance.
                  </p>
                </div>

                <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <Activity className="h-3.5 w-3.5 text-teal-600" />

                  <span className="text-[10px] font-semibold text-slate-600">
                    Operational Overview
                  </span>
                </div>
              </div>

              {/* Statistics */}

              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4"
              >
                <StatCard
                  label="Total Patients"
                  value={patients.length}
                  description="Registered patient profiles"
                  icon={Users}
                  iconStyle="bg-teal-50 text-teal-700"
                />

                <StatCard
                  label="Active Doctors"
                  value={`${showcaseData.activeDoctors}/${doctors.length}`}
                  description="Specialists on active duty"
                  icon={Stethoscope}
                  iconStyle="bg-blue-50 text-blue-700"
                />

                <StatCard
                  label="Available Beds"
                  value={showcaseData.availableBeds}
                  description={`${showcaseData.occupiedBeds} beds currently occupied`}
                  icon={Bed}
                  iconStyle="bg-violet-50 text-violet-700"
                />

                <StatCard
                  label="Revenue Collected"
                  value={formatINR(showcaseData.paidTotal)}
                  description="Total settled receipts"
                  icon={IndianRupee}
                  iconStyle="bg-emerald-50 text-emerald-700"
                />
              </motion.div>

              {/* Dashboard Widgets */}

              <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">

                {/* Revenue Analytics */}

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 lg:col-span-5">

                  <div className="mb-5 flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Revenue Analytics
                      </h4>

                      <p className="mt-1 text-[11px] text-slate-500">
                        Monthly hospital collections
                      </p>
                    </div>

                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                      <TrendingUp className="h-4 w-4" />
                    </div>
                  </div>

                  <div className="h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={HISTORICAL_MONTHLY_TRENDS}
                        margin={{
                          top: 5,
                          right: 5,
                          left: -15,
                          bottom: 0,
                        }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 5"
                          stroke="#E9EEF3"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="month"
                          tick={{
                            fontSize: 10,
                            fill: '#94A3B8',
                          }}
                          axisLine={false}
                          tickLine={false}
                          dy={8}
                        />

                        <YAxis
                          tick={{
                            fontSize: 10,
                            fill: '#94A3B8',
                          }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(value) =>
                            `₹${value / 1000}k`
                          }
                        />

                        <Tooltip
                          formatter={(value) => [
                            formatINR(value),
                            'Revenue',
                          ]}
                          contentStyle={{
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            boxShadow:
                              '0 10px 30px rgba(15,23,42,0.08)',
                            fontSize: '11px',
                          }}
                          cursor={{
                            fill: '#F1F5F9',
                          }}
                        />

                        <Bar
                          dataKey="revenue"
                          fill="#0D9488"
                          radius={[5, 5, 0, 0]}
                          maxBarSize={30}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                </div>

                {/* Appointment Schedule */}

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 lg:col-span-4">

                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Appointment Schedule
                      </h4>

                      <p className="mt-1 text-[11px] text-slate-500">
                        Upcoming consultations
                      </p>
                    </div>

                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <CalendarClock className="h-4 w-4" />
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {appointments.slice(0, 4).length > 0 ? (
                      appointments.slice(0, 4).map((appointment) => (
                        <div
                          key={appointment.id}
                          className="flex items-center justify-between gap-2 py-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-slate-800">
                              {getPatientById(appointment.patientId)?.fullName ||
                                appointment.patientId}
                            </p>

                            <p className="mt-1 truncate text-[10px] text-slate-500">
                              {getDoctorById(appointment.doctorId)?.name ||
                                'Doctor'}{' '}
                              · {appointment.timeSlot}
                            </p>
                          </div>

                          <div className="shrink-0">
                            <Badge status={appointment.status} />
                          </div>
                        </div>
                      ))
                    ) : (
                      <EmptyState message="No appointments available." />
                    )}
                  </div>

                </div>

                {/* Activity Feed */}

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 lg:col-span-3">

                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Recent Activity
                      </h4>

                      <p className="mt-1 text-[11px] text-slate-500">
                        Hospital updates
                      </p>
                    </div>

                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                      <Activity className="h-4 w-4" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    {activities.slice(0, 4).length > 0 ? (
                      activities.slice(0, 4).map((activity) => (
                        <div
                          key={activity.id}
                          className="relative border-l-2 border-teal-100 pl-3"
                        >
                          <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-teal-500 ring-4 ring-white" />

                          <p className="truncate text-[11px] font-semibold text-slate-800">
                            {activity.title}
                          </p>

                          <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-500">
                            {activity.description}
                          </p>
                        </div>
                      ))
                    ) : (
                      <EmptyState message="No recent activity." />
                    )}
                  </div>

                </div>

              </div>

              {/* Bottom Dashboard Footer */}

              <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-teal-600" />

                  <span className="text-[10px] font-medium text-slate-600">
                    Centralized hospital management workspace
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[10px] font-medium text-slate-400">
                  <Clock3 className="h-3.5 w-3.5" />
                  Demo data preview
                </div>
              </div>

            </div>
          </motion.div>
        </div>
      </section>

      {/* ==================================================
          HOW IT WORKS
      ================================================== */}

      <section
        id="solutions"
        className="relative overflow-hidden border-b border-slate-200/70 bg-[#F7F9FB] py-20 sm:py-28"
      >

        <div className="pointer-events-none absolute -top-40 left-1/2 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-teal-100/40 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Heading */}

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="mx-auto mb-16 max-w-2xl text-center"
          >
            <SectionLabel>
              How It Works
            </SectionLabel>

            <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-[-0.04em] text-slate-950 sm:text-4xl lg:text-[44px]">
              From disconnected tasks to
              <span className="block text-teal-700">
                connected healthcare.
              </span>
            </h2>

            <p className="mt-5 text-sm leading-7 text-slate-500 sm:text-base">
              MedNexus brings every part of hospital administration
              into one streamlined system. Simple workflows.
              Better visibility. Smoother operations.
            </p>
          </motion.div>

          {/* Three Steps */}

          <div className="relative">

            {/* Connecting Line */}

            <div className="absolute left-[16.66%] right-[16.66%] top-[38px] hidden h-px bg-gradient-to-r from-teal-200 via-teal-400 to-teal-200 lg:block" />

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-7"
            >
              {THREE_STEPS.map((step) => {
                const Icon = step.icon;

                return (
                  <motion.div
                    key={step.number}
                    variants={fadeUp}
                    transition={{ duration: 0.5 }}
                    className="group relative flex flex-col rounded-[22px] border border-slate-200/80 bg-white p-6 shadow-[0_5px_25px_-18px_rgba(15,23,42,0.2)] transition-all duration-300 hover:-translate-y-2 hover:border-teal-200 hover:shadow-[0_25px_50px_-25px_rgba(15,23,42,0.22)] sm:p-7"
                  >

                    {/* Card Top */}

                    <div className="mb-7 flex items-center justify-between">

                      <div className="relative z-10 flex h-[54px] w-[54px] items-center justify-center rounded-2xl border border-teal-100 bg-teal-50 text-teal-700 transition-all duration-300 group-hover:bg-teal-700 group-hover:text-white">
                        <Icon className="h-6 w-6" />
                      </div>

                      <span className="font-display text-4xl font-extrabold tracking-tight text-slate-100 transition-colors group-hover:text-teal-100">
                        {step.number}
                      </span>
                    </div>

                    {/* Content */}

                    <div className="mb-2">
                      <span className="text-[9px] font-bold tracking-[0.18em] text-teal-700">
                        {step.label}
                      </span>

                      <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
                        {step.title}
                      </h3>
                    </div>

                    <p className="mt-2 text-sm leading-7 text-slate-500">
                      {step.desc}
                    </p>

                    {/* Highlights */}

                    <div className="mt-6 space-y-3">
                      {step.highlights.map((highlight) => (
                        <div
                          key={highlight}
                          className="flex items-center gap-2.5"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />

                          <span className="text-xs font-medium text-slate-600">
                            {highlight}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Footer */}

                    <div className="mt-auto pt-7">
                      <div className="mb-4 h-px bg-slate-100" />

                      <Link
                        to={step.route}
                        className="group/link inline-flex items-center gap-2 text-xs font-bold text-teal-700 transition-colors hover:text-slate-950"
                      >
                        Explore Workflow

                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-1" />
                      </Link>
                    </div>

                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* ==================================================
              PATIENT JOURNEY
          ================================================== */}

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="mt-20 overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-[0_15px_45px_-30px_rgba(15,23,42,0.2)]"
          >

            {/* Journey Header */}

            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-6 sm:flex-row sm:items-center sm:px-8">

              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                    <Workflow className="h-4 w-4" />
                  </div>

                  <h3 className="text-base font-bold tracking-tight text-slate-900">
                    The Patient Journey
                  </h3>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  One connected journey, from registration to discharge.
                </p>
              </div>

              <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-500">
                6 Connected Stages
              </span>

            </div>

            {/* Journey Stages */}

            <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 sm:p-7 lg:grid-cols-6">

              {CLINICAL_JOURNEY.map((stage, index) => {
                const Icon = stage.icon;

                return (
                  <Link
                    key={stage.label}
                    to={stage.route}
                    className="group relative flex flex-col items-center rounded-2xl border border-slate-100 bg-[#F8FAFC] px-3 py-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:bg-teal-50/50 hover:shadow-lg hover:shadow-teal-900/5"
                  >

                    <div className="absolute right-3 top-3 text-[10px] font-bold text-slate-300 transition-colors group-hover:text-teal-600">
                      0{index + 1}
                    </div>

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-300 group-hover:border-teal-600 group-hover:bg-teal-700 group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>

                    <span className="mt-3 text-[11px] font-bold leading-relaxed text-slate-700 transition-colors group-hover:text-teal-800">
                      {stage.label}
                    </span>

                    <ArrowUpRight className="mt-2 h-3.5 w-3.5 text-slate-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal-600" />

                  </Link>
                );
              })}

            </div>
          </motion.div>

        </div>
      </section>
    </>
  );
}
