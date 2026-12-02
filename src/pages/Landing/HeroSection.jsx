import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Bed,
  Stethoscope,
  Users,
  Activity,
  ShieldCheck,
  Clock3,
  TrendingUp,
  CheckCircle2,
  LayoutDashboard,
  Sparkles,
} from 'lucide-react';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
} from 'recharts';

import { useHospital } from '../../context/HospitalContext';
import { HISTORICAL_MONTHLY_TRENDS } from '../../data/mockData';
import { formatINR } from '../../utils/formatters';

import hospitalHeroBg from '../../assets/landing/hospital-hero-bg.jpg';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: 'easeOut' },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const StatCard = ({ icon: Icon, label, value, detail, iconBg, iconColor }) => (
  <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-4">
    <div className="mb-3 flex items-center justify-between">
      <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
        <Icon size={17} className={iconColor} />
      </div>

      <ArrowUpRight size={15} className="text-slate-300" />
    </div>

    <p className="text-[11px] font-medium text-slate-500 sm:text-xs">
      {label}
    </p>

    <h3 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
      {value}
    </h3>

    <p className="mt-1 text-[10px] text-slate-400 sm:text-[11px]">
      {detail}
    </p>
  </div>
);

export default function HeroSection() {
  const {
    patients,
    doctors,
    beds,
    appointments,
    invoices,
  } = useHospital();

  const stats = useMemo(() => {
    const occupied = beds.filter(
      (bed) => bed.status === 'Occupied'
    ).length;

    const avail = beds.filter(
      (bed) => bed.status === 'Available'
    ).length;

    const occRate = beds.length
      ? Math.round((occupied / beds.length) * 100)
      : 0;

    const completedApts = appointments.filter(
      (appointment) => appointment.status === 'Completed'
    ).length;

    const upcomingApts = appointments.filter(
      (appointment) => appointment.status === 'Upcoming'
    ).length;

    const onDutyDoctors = doctors
      .filter((doctor) => doctor.status !== 'On Leave')
      .slice(0, 3);

    const totalRev = invoices.reduce(
      (sum, invoice) => sum + (Number(invoice.paidAmount) || 0),
      0
    );

    return {
      occupied,
      avail,
      occRate,
      completedApts,
      upcomingApts,
      onDutyDoctors,
      totalRev,
    };
  }, [beds, appointments, doctors, invoices]);

  const scrollTo = (id) => {
    const element = document.getElementById(id);

    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden border-b border-slate-200/70 bg-[#F8FAFC] pt-28 pb-16 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28"
    >
      {/* Background image */}

      <div className="pointer-events-none absolute inset-0 -z-20">
        <img
          src={hospitalHeroBg}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center opacity-[0.13]"
        />

        <div className="absolute inset-0 bg-gradient-to-br from-white/95 via-[#F8FAFC]/95 to-[#EFF6FF]/90" />
      </div>

      {/* Background decoration */}

      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-teal-200/20 blur-[120px]" />

        <div className="absolute -bottom-40 -left-40 h-[450px] w-[450px] rounded-full bg-blue-200/20 blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              'radial-gradient(#0f172a 0.7px, transparent 0.7px)',
            backgroundSize: '22px 22px',
          }}
        />
      </div>

      <div className="mx-auto grid max-w-[1440px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12 lg:px-12 xl:gap-16 xl:px-16">

        {/* LEFT CONTENT */}

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="relative z-10 max-w-2xl"
        >
          {/* Announcement badge */}

          
          {/* Heading */}

          <motion.div variants={fadeUp} className="mt-7">
            <h1 className="text-[2.65rem] font-bold leading-[1.12] tracking-[-0.055em] text-slate-950 sm:text-5xl lg:text-[3.65rem] xl:text-[4.15rem]">
              Smarter Hospital Management.

              <span className="mt-2 block bg-gradient-to-r from-teal-600 via-teal-500 to-cyan-600 bg-clip-text text-transparent">
                Better Connected Healthcare.
              </span>
            </h1>
          </motion.div>

          {/* Description */}

          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8"
          >
            MedNexus unifies patient records, doctor schedules, OP/IP
            workflows, ward bed capacity, pharmacy inventory, diagnostics,
            and billing inside one intelligent clinical platform.
          </motion.p>

          {/* CTA buttons */}

          <motion.div
            variants={fadeUp}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Link
              to="/dashboard"
              className="group inline-flex items-center justify-center gap-3 rounded-xl bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-slate-900/15 transition-all duration-300 hover:-translate-y-1 hover:bg-teal-700 hover:shadow-lg hover:shadow-teal-700/20"
            >
              Explore Dashboard

              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <button
              onClick={() => scrollTo('modules')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:bg-white hover:text-teal-700"
            >
              Explore Features

              <ArrowUpRight size={16} />
            </button>
          </motion.div>

          {/* Secondary link */}

          <motion.button
            variants={fadeUp}
            onClick={() => scrollTo('solutions')}
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-teal-700"
          >
            Discover how MedNexus works

            <ArrowRight size={14} />
          </motion.button>

          {/* Divider */}

          <motion.div
            variants={fadeUp}
            className="my-8 h-px w-full max-w-md bg-gradient-to-r from-slate-300/80 via-slate-200 to-transparent"
          />

          {/* Trust indicators */}

          <motion.div
            variants={fadeUp}
            className="grid max-w-lg grid-cols-3 gap-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <LayoutDashboard size={16} className="text-teal-600" />
                <span className="text-xl font-bold tracking-tight text-slate-900">
                  10+
                </span>
              </div>

              <p className="mt-1 text-[10px] font-medium leading-4 text-slate-500 sm:text-xs">
                Connected Modules
              </p>
            </div>

            <div className="border-l border-slate-200 pl-4">
              <div className="flex items-center gap-2">
                <Bed size={16} className="text-teal-600" />
                <span className="text-xl font-bold tracking-tight text-slate-900">
                  {beds.length}
                </span>
              </div>

              <p className="mt-1 text-[10px] font-medium leading-4 text-slate-500 sm:text-xs">
                Total Beds
              </p>
            </div>

            <div className="border-l border-slate-200 pl-4">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-teal-600" />
                <span className="text-xl font-bold tracking-tight text-slate-900">
                  Live
                </span>
              </div>

              <p className="mt-1 text-[10px] font-medium leading-4 text-slate-500 sm:text-xs">
                OP/IP Overview
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* RIGHT DASHBOARD PREVIEW */}

        <motion.div
          initial={{ opacity: 0, y: 35, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.2, ease: 'easeOut' }}
          className="relative mx-auto w-full max-w-[680px] lg:ml-auto"
        >
          {/* Ambient glow */}

          <div className="absolute -inset-5 -z-10 rounded-[35px] bg-gradient-to-br from-teal-200/40 via-blue-100/30 to-cyan-200/40 blur-2xl" />

          {/* Dashboard container */}

          <div className="overflow-hidden rounded-2xl border border-white/80 bg-white/95 shadow-[0_30px_90px_-25px_rgba(15,23,42,0.25)] ring-1 ring-slate-200/60 backdrop-blur-xl sm:rounded-3xl">

            {/* Browser header */}

            <div className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3.5 sm:px-6">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>

              <div className="inline-flex items-center">
  <div className="items-center justify-center">
 <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-teal-700 sm:text-xs">
    MedNexus
  </span>

  <span className="mx-2.5 h-4 w-px bg-slate-300" />

  <span className="text-[11px] font-medium tracking-[0.08em] text-slate-500 sm:text-xs">
    Operations Console
  </span>
  </div>
 
</div>

              
            </div>

            {/* Dashboard body */}

            <div className="bg-[#F8FAFC] p-4 sm:p-6">

              {/* Dashboard heading */}

              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                      Hospital Overview
                    </h2>

                    <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[9px] font-bold text-teal-700">
                      LIVE
                    </span>
                  </div>

                  <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                    Your hospital at a glance
                  </p>
                </div>

                <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 sm:flex">
                  <CalendarClock size={13} className="text-slate-400" />

                  <span className="text-[10px] font-medium text-slate-600">
                    Overview
                  </span>
                </div>
              </div>

              {/* KPI cards */}

              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                <StatCard
                  icon={Users}
                  label="Total Patients"
                  value={patients.length}
                  detail="Registered patients"
                  iconBg="bg-blue-50"
                  iconColor="text-blue-600"
                />

                <StatCard
                  icon={TrendingUp}
                  label="Revenue Collected"
                  value={formatINR(stats.totalRev)}
                  detail="Total paid amount"
                  iconBg="bg-emerald-50"
                  iconColor="text-emerald-600"
                />

                <StatCard
                  icon={Bed}
                  label="Available Beds"
                  value={stats.avail}
                  detail={`${stats.occRate}% occupancy`}
                  iconBg="bg-violet-50"
                  iconColor="text-violet-600"
                />

                <StatCard
                  icon={Stethoscope}
                  label="Medical Staff"
                  value={doctors.length}
                  detail="Registered doctors"
                  iconBg="bg-amber-50"
                  iconColor="text-amber-600"
                />
              </div>

              {/* Chart and doctor activity */}

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-[1.25fr_0.75fr]">

                {/* Patient activity chart */}

                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
                        Patient Activity
                      </h3>

                      <p className="mt-1 text-[10px] text-slate-400">
                        Monthly patient trends
                      </p>
                    </div>

                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50">
                      <TrendingUp size={15} className="text-teal-600" />
                    </div>
                  </div>

                  <div className="mt-5 h-[150px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={HISTORICAL_MONTHLY_TRENDS}
                        margin={{
                          top: 8,
                          right: 5,
                          left: -25,
                          bottom: 0,
                        }}
                      >
                        <defs>
                          <linearGradient
                            id="mednexusHeroArea"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#0D9488"
                              stopOpacity={0.25}
                            />

                            <stop
                              offset="95%"
                              stopColor="#0D9488"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>

                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tick={{
                            fill: '#94A3B8',
                            fontSize: 9,
                          }}
                          tickMargin={10}
                        />

                        <Tooltip
                          contentStyle={{
                            borderRadius: '10px',
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 8px 25px rgba(15,23,42,0.08)',
                            fontSize: '11px',
                          }}
                        />

                        <Area
                          type="monotone"
                          dataKey="returningPatients"
                          stroke="#0D9488"
                          strokeWidth={2.5}
                          fill="url(#mednexusHeroArea)"
                          activeDot={{
                            r: 4,
                            fill: '#0D9488',
                            stroke: '#fff',
                            strokeWidth: 2,
                          }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Doctors on duty */}

                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
                        Medical Team
                      </h3>

                      <p className="mt-1 text-[10px] text-slate-400">
                        Doctors on duty
                      </p>
                    </div>

                    <Stethoscope size={16} className="text-teal-600" />
                  </div>

                  <div className="mt-4 space-y-3">
                    {stats.onDutyDoctors.length > 0 ? (
                      stats.onDutyDoctors.map((doctor, index) => (
                        <div
                          key={doctor.id ?? index}
                          className="flex items-center gap-2.5"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-100 to-cyan-100 text-[10px] font-bold text-teal-700">
                            {doctor.name
                              ? doctor.name
                                  .split(' ')
                                  .map((part) => part[0])
                                  .join('')
                                  .slice(0, 2)
                                  .toUpperCase()
                              : 'DR'}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[10px] font-semibold text-slate-800 sm:text-[11px]">
                              {doctor.name || 'Medical Professional'}
                            </p>

                            <p className="truncate text-[9px] text-slate-400">
                              {doctor.specialization ||
                                doctor.specialty ||
                                'Medical Department'}
                            </p>
                          </div>

                          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 ring-2 ring-emerald-100" />
                        </div>
                      ))
                    ) : (
                      <div className="flex h-28 flex-col items-center justify-center text-center">
                        <Users size={20} className="text-slate-300" />

                        <p className="mt-2 text-[10px] text-slate-400">
                          No doctors available
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-500">
                        Total doctors
                      </span>

                      <span className="text-xs font-bold text-slate-800">
                        {doctors.length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom activity cards */}

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
                    <CheckCircle2 size={17} className="text-emerald-600" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-lg font-bold text-slate-900">
                      {stats.completedApts}
                    </p>

                    <p className="truncate text-[9px] text-slate-500 sm:text-[10px]">
                      Completed Appointments
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                    <Clock3 size={17} className="text-blue-600" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-lg font-bold text-slate-900">
                      {stats.upcomingApts}
                    </p>

                    <p className="truncate text-[9px] text-slate-500 sm:text-[10px]">
                      Upcoming Appointments
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Dashboard footer */}

            <div className="flex items-center justify-end border-t border-slate-100 bg-white px-4 py-3 sm:px-6">
              

              <span className="text-[9px] font-medium tracking-wide text-slate-400 sm:text-[10px]">
                POWERED BY MEDNEXUS
              </span>
            </div>
          </div>

          {/* Floating sync card */}

          

      
        </motion.div>
      </div>
    </section>
  );
}