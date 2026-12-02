import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users,
  Stethoscope,
  CalendarClock,
  ClipboardList,
  BedDouble,
  Bed,
  Pill,
  FlaskConical,
  ReceiptIndianRupee,
  BarChart3,
  ArrowRight,
  Check,
  Layers,
  Activity,
  ArrowUpRight,
  HeartPulse,
  Clock3,
} from 'lucide-react';

import doctorConsultationImg from '../../assets/landing/doctor-consultation.jpg';

/* =========================================================
   ANIMATION CONFIGURATION
========================================================= */

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 28,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
    },
  },
};

const imageReveal = {
  hidden: {
    opacity: 0,
    scale: 0.96,
    y: 20,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const viewportConfig = {
  once: true,
  amount: 0.15,
};


/* =========================================================
   DEMO STATISTICS
========================================================= */

const DEMO_STATS = [
  {
    value: '22+',
    label: 'Patient Profiles',
    description: 'Centralized clinical records',
    index: '01',
  },
  {
    value: 'Zero',
    label: 'Duplicate Bookings',
    description: 'Automated appointment conflict prevention',
    index: '02',
  },
  {
    value: '36',
    suffix: ' Beds',
    label: 'Managed Capacity',
    description: 'Across five hospital wards',
    index: '03',
  },
  {
    value: '10+',
    label: 'Integrated Modules',
    description: 'Connected hospital workflows',
    index: '04',
  },
];


/* =========================================================
   ABOUT PILLARS
========================================================= */

const ABOUT_PILLARS = [
  'Centralized patient records and clinical history',
  'Doctor profiles and appointment coordination',
  'Unified outpatient and inpatient management',
  'Real-time bed and ward allocation',
  'Pharmacy inventory and laboratory diagnostics',
  'GST billing and financial management',
  'Operational analytics and reporting',
];


/* =========================================================
   PLATFORM MODULES
========================================================= */

const MODULES = [
  {
    name: 'Patient Management',
    desc: 'A centralized patient registry with demographics, medical history, allergies and comprehensive seven-tab clinical profiles.',
    route: '/patients',
    icon: Users,
    featured: true,
    tag: 'Core Registry',
    highlight: '22+ Patient Profiles',
    number: '01',
  },
  {
    name: 'Doctor Management',
    desc: 'Manage medical professionals, qualifications, specializations, consultation fees and weekly duty schedules.',
    route: '/doctors',
    icon: Stethoscope,
    tag: 'Medical Staff',
    number: '02',
  },
  {
    name: 'Appointment Scheduling',
    desc: 'Coordinate doctor availability and patient appointments with calendar views and duplicate-slot protection.',
    route: '/appointments',
    icon: CalendarClock,
    tag: 'Scheduling',
    number: '03',
  },
  {
    name: 'OP Management',
    desc: 'Simplify outpatient registration, token generation, clinical observations, diagnosis and electronic prescriptions.',
    route: '/op-management',
    icon: ClipboardList,
    tag: 'Outpatient',
    number: '04',
  },
  {
    name: 'IP Management',
    desc: 'Coordinate inpatient admissions, treatment progress, ward transfers and structured patient discharge workflows.',
    route: '/ip-management',
    icon: BedDouble,
    tag: 'Inpatient',
    number: '05',
  },
  {
    name: 'Bed & Ward Management',
    desc: 'Monitor hospital capacity through a visual ward allocation system covering ICU, General, Private, Semi-Private and Emergency beds.',
    route: '/bed-management',
    icon: Bed,
    featured: true,
    tag: 'Capacity Management',
    highlight: '5 Hospital Wards',
    number: '06',
  },
  {
    name: 'Pharmacy Management',
    desc: 'Track medicine batches, inventory levels, low-stock alerts, expiry dates and dispensing operations.',
    route: '/pharmacy',
    icon: Pill,
    tag: 'Inventory',
    number: '07',
  },
  {
    name: 'Laboratory Management',
    desc: 'Manage diagnostic test requests, specimen collection, laboratory results and printable test reports.',
    route: '/laboratory',
    icon: FlaskConical,
    tag: 'Diagnostics',
    number: '08',
  },
  {
    name: 'Billing & Revenue',
    desc: 'Generate itemized GST invoices, manage partial and full payments, and produce professional payment receipts.',
    route: '/billing',
    icon: ReceiptIndianRupee,
    featured: true,
    tag: 'Financial Operations',
    highlight: 'INR Billing · GST Invoices',
    number: '09',
  },
  {
    name: 'Hospital Analytics',
    desc: 'Explore interactive operational dashboards with department filters, date ranges and downloadable CSV reports.',
    route: '/analytics',
    icon: BarChart3,
    tag: 'Intelligence',
    number: '10',
  },
];


/* =========================================================
   SECTION COMPONENT
========================================================= */

export default function AboutAndModulesSection() {
  return (
    <>
      {/* =====================================================
          01. PLATFORM STATISTICS
      ===================================================== */}

      <section className="relative overflow-hidden bg-white py-20 sm:py-24">

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">

          {/* Section Header */}

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportConfig}
            className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-10"
          >

            <div>
              <div className="flex items-center gap-2 mb-4">

                <span className="w-7 h-px bg-teal-600" />

                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-teal-700">
                  At a Glance
                </span>

              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                Built around better
                <span className="text-slate-400"> hospital operations.</span>
              </h2>
            </div>

            <p className="max-w-sm text-sm text-slate-500 leading-relaxed">
              A closer look at the capabilities and operational scale
              demonstrated across the MedNexus platform.
            </p>

          </motion.div>


          {/* Statistics Grid */}

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportConfig}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >

            {DEMO_STATS.map((item) => (

              <motion.div
                key={item.index}
                variants={fadeUp}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.25 }}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 sm:p-7 hover:bg-white hover:border-teal-200 hover:shadow-[0_16px_40px_rgba(15,23,42,0.06)] transition-all duration-300"
              >

                <div className="flex items-center justify-between mb-9">

                  <span className="text-[10px] font-bold tracking-[0.16em] text-slate-400">
                    {item.index}
                  </span>

                  <ArrowUpRight
                    size={15}
                    className="text-slate-300 group-hover:text-teal-600 transition-colors"
                  />

                </div>


                <div className="flex items-baseline gap-1">

                  <span className="font-display text-4xl sm:text-[42px] font-bold tracking-[-0.055em] text-slate-950">
                    {item.value}
                  </span>

                  {item.suffix && (
                    <span className="text-xl font-semibold text-slate-500">
                      {item.suffix}
                    </span>
                  )}

                </div>


                <h3 className="mt-3 text-sm font-bold text-slate-800">
                  {item.label}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {item.description}
                </p>


                <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-teal-600 group-hover:w-full transition-all duration-500" />

              </motion.div>

            ))}

          </motion.div>


          <p className="mt-5 text-[10px] text-slate-400 tracking-wide">
            * Metrics represent the current interactive demonstration dataset.
          </p>

        </div>

      </section>



      {/* =====================================================
          02. ABOUT MEDNEXUS
      ===================================================== */}

      <section
        id="about"
        className="relative overflow-hidden bg-[#F8FAFC] border-y border-slate-200/70 py-24 sm:py-32"
      >

        {/* Background Decoration */}

        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-teal-100/30 blur-[110px] pointer-events-none" />

        <div className="absolute -bottom-40 -left-40 w-[400px] h-[400px] rounded-full bg-slate-200/40 blur-[100px] pointer-events-none" />


        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-center">


            {/* LEFT: CONTENT */}

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={viewportConfig}
              className="lg:col-span-6"
            >

              {/* Eyebrow */}

              <motion.div
                variants={fadeUp}
                className="inline-flex items-center gap-2.5 mb-7"
              >

                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-teal-50 border border-teal-100">

                  <Layers
                    size={15}
                    className="text-teal-700"
                  />

                </span>

                <span className="text-[10px] font-bold uppercase tracking-[0.19em] text-teal-700">
                  About MedNexus
                </span>

              </motion.div>


              {/* Main Heading */}

              <motion.h2
                variants={fadeUp}
                className="font-display text-[36px] sm:text-[46px] lg:text-[50px] font-bold tracking-[-0.055em] leading-[1.12] text-slate-950"
              >

                Healthcare operations,
                <span className="block text-slate-400">
                  brought together.
                </span>

              </motion.h2>


              {/* Description */}

              <motion.p
                variants={fadeUp}
                className="mt-7 max-w-xl text-[14px] sm:text-[15px] leading-[1.9] text-slate-500"
              >
                Hospitals depend on multiple interconnected departments
                to deliver effective patient care. Yet managing patient
                records, appointments, clinical workflows and financial
                operations across disconnected systems creates unnecessary
                complexity.

                <span className="block mt-4 text-slate-700 font-medium">
                  MedNexus brings these essential operations into one
                  unified platform — making hospital administration
                  more organized, connected and accessible.
                </span>

              </motion.p>


              {/* Feature List */}

              <motion.div
                variants={fadeUp}
                className="mt-9"
              >

                <div className="flex items-center justify-between mb-5">

                  <h3 className="text-xs font-bold uppercase tracking-[0.13em] text-slate-800">
                    One connected ecosystem
                  </h3>

                  <span className="text-[10px] font-semibold text-slate-400">
                    07 Core Capabilities
                  </span>

                </div>


                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-4">

                  {ABOUT_PILLARS.map((item, index) => (

                    <motion.div
                      key={item}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={viewportConfig}
                      transition={{
                        duration: 0.4,
                        delay: index * 0.06,
                      }}
                      className="flex items-start gap-3 group"
                    >

                      <span className="mt-0.5 flex-shrink-0 w-[19px] h-[19px] rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center">

                        <Check
                          size={11}
                          strokeWidth={2.5}
                          className="text-teal-700"
                        />

                      </span>

                      <span className="text-[12px] sm:text-[13px] leading-relaxed font-medium text-slate-600 group-hover:text-slate-950 transition-colors">
                        {item}
                      </span>

                    </motion.div>

                  ))}

                </div>

              </motion.div>


              {/* CTA */}

              <motion.div
                variants={fadeUp}
                className="mt-11 flex flex-wrap items-center gap-5"
              >

                <Link
                  to="/dashboard"
                  className="group inline-flex items-center gap-3 rounded-xl bg-slate-950 px-6 py-3.5 text-xs font-semibold text-white shadow-lg shadow-slate-950/10 hover:bg-teal-800 hover:shadow-teal-900/15 transition-all duration-300"
                >

                  Explore Dashboard

                  <ArrowRight
                    size={15}
                    className="group-hover:translate-x-1 transition-transform"
                  />

                </Link>


                <a
                  href="#modules"
                  className="group inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-teal-700 transition-colors"
                >

                  Discover all modules

                  <ArrowRight
                    size={14}
                    className="group-hover:translate-x-1 transition-transform"
                  />

                </a>

              </motion.div>

            </motion.div>



            {/* RIGHT: IMAGE SHOWCASE */}

            <motion.div
              variants={imageReveal}
              initial="hidden"
              whileInView="visible"
              viewport={viewportConfig}
              className="lg:col-span-6 relative"
            >

              {/* Main Image */}

              <div className="relative rounded-[24px] overflow-hidden bg-slate-200 aspect-[4/4.1] sm:aspect-[5/4.5] shadow-[0_30px_80px_rgba(15,23,42,0.13)]">

                <img
                  src={doctorConsultationImg}
                  alt="Doctor consulting a patient using digital healthcare technology"
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out hover:scale-[1.045]"
                />


                {/* Image Overlay */}

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/5 to-transparent" />


                {/* Top Label */}

                <div className="absolute top-5 left-5 flex items-center gap-2 rounded-full border border-white/20 bg-slate-950/30 backdrop-blur-xl px-3.5 py-2">

                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />

                  <span className="text-[10px] font-semibold tracking-wide text-white">
                    Connected Healthcare
                  </span>

                </div>


                {/* Image Bottom Content */}

                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">

                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-teal-300">
                    The MedNexus Approach
                  </p>

                  <h3 className="mt-2 max-w-sm font-display text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-white">
                    Better coordination.
                    <span className="block text-white/70">
                      More connected care.
                    </span>
                  </h3>

                </div>

              </div>



             

              


              {/* Decorative Accent */}

              <div className="hidden sm:block absolute -top-5 -right-5 w-20 h-20 border-t border-r border-teal-300/60 rounded-tr-3xl -z-10" />

            </motion.div>

          </div>

        </div>

      </section>



      {/* =====================================================
          03. PLATFORM MODULES
      ===================================================== */}

      <section
        id="modules"
        className="relative overflow-hidden bg-white py-24 sm:py-32"
      >

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">


          {/* SECTION HEADER */}

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportConfig}
            className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-7 mb-14"
          >

            <div className="max-w-2xl">

              <div className="flex items-center gap-2.5 mb-5">

                <span className="w-7 h-px bg-teal-600" />

                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-teal-700">
                  Platform Ecosystem
                </span>

              </div>


              <h2 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-bold tracking-[-0.05em] leading-[1.15] text-slate-950">

                Every department.
                <span className="block text-slate-400">
                  One connected platform.
                </span>

              </h2>


              <p className="mt-5 max-w-xl text-sm sm:text-[15px] text-slate-500 leading-[1.85]">
                From the first patient registration to the final invoice,
                MedNexus connects essential hospital departments through
                dedicated modules designed to simplify everyday operations.
              </p>

            </div>


            {/* Module Count */}

            <div className="flex items-center gap-4 lg:pb-2">

              <div className="flex -space-x-2">

                {[Users, Stethoscope, Activity].map((Icon, index) => (

                  <div
                    key={index}
                    className="w-10 h-10 rounded-full border-[3px] border-white bg-slate-100 flex items-center justify-center"
                  >

                    <Icon
                      size={15}
                      className="text-slate-600"
                    />

                  </div>

                ))}

              </div>


              <div>

                <p className="text-xl font-bold tracking-tight text-slate-950">
                  10+
                </p>

                <p className="text-[10px] text-slate-500 font-medium">
                  Integrated Modules
                </p>

              </div>

            </div>

          </motion.div>



          {/* MODULE GRID */}

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.05,
            }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4"
          >

            {MODULES.map((mod) => {

              const Icon = mod.icon;
              const isFeatured = mod.featured;

              return (

                <motion.div
                  key={mod.name}
                  variants={fadeUp}
                  whileHover={{
                    y: -6,
                    transition: {
                      duration: 0.25,
                    },
                  }}
                  className={`
                    group relative overflow-hidden rounded-2xl
                    border p-6 sm:p-7 flex flex-col justify-between
                    min-h-[265px]
                    transition-all duration-300
                    ${
                      isFeatured
                        ? 'lg:col-span-3 bg-[#101C2D] border-[#26364A] text-white hover:border-teal-500/50 shadow-[0_15px_40px_rgba(15,23,42,0.10)]'
                        : 'lg:col-span-2 bg-white border-slate-200/80 text-slate-950 hover:border-teal-300 hover:shadow-[0_18px_45px_rgba(15,23,42,0.07)]'
                    }
                  `}
                >

                  {/* Featured Card Decorative Glow */}

                  {isFeatured && (

                    <div className="absolute -top-24 -right-24 w-56 h-56 rounded-full bg-teal-500/[0.07] blur-[65px] pointer-events-none group-hover:bg-teal-500/[0.13] transition-colors duration-500" />

                  )}


                  {/* CARD TOP */}

                  <div className="relative z-10">

                    <div className="flex items-start justify-between gap-3">


                      {/* ICON */}

                      <div
                        className={`
                          w-11 h-11 rounded-xl flex items-center justify-center
                          border transition-all duration-300
                          ${
                            isFeatured
                              ? 'bg-teal-500/10 border-teal-400/20 text-teal-300 group-hover:bg-teal-500/20'
                              : 'bg-slate-50 border-slate-200/80 text-teal-700 group-hover:bg-teal-700 group-hover:text-white group-hover:border-teal-700'
                          }
                        `}
                      >

                        <Icon
                          size={20}
                          strokeWidth={1.7}
                        />

                      </div>


                      {/* MODULE TAG */}

                      <span
                        className={`
                          text-[9px] font-bold uppercase tracking-[0.1em]
                          px-2.5 py-1.5 rounded-full border
                          ${
                            isFeatured
                              ? 'bg-white/[0.05] border-white/10 text-teal-300'
                              : 'bg-slate-50 border-slate-200/80 text-slate-500'
                          }
                        `}
                      >

                        {mod.tag}

                      </span>

                    </div>



                    {/* TITLE */}

                    <div className="mt-7">

                      <div className="flex items-center gap-2">

                        <h3
                          className={`
                            font-display text-[17px] font-bold tracking-tight
                            ${
                              isFeatured
                                ? 'text-white'
                                : 'text-slate-900'
                            }
                          `}
                        >
                          {mod.name}
                        </h3>

                      </div>


                      {/* DESCRIPTION */}

                      <p
                        className={`
                          mt-2.5 text-[12px] sm:text-[13px] leading-[1.8]
                          ${
                            isFeatured
                              ? 'text-slate-400'
                              : 'text-slate-500'
                          }
                        `}
                      >
                        {mod.desc}
                      </p>

                    </div>

                  </div>



                  {/* CARD BOTTOM */}

                  <div
                    className={`
                      relative z-10 mt-7 pt-5 border-t
                      flex items-center justify-between gap-3
                      ${
                        isFeatured
                          ? 'border-white/10'
                          : 'border-slate-100'
                      }
                    `}
                  >

                    {/* HIGHLIGHT */}

                    <div className="min-w-0">

                      {mod.highlight ? (

                        <span
                          className={`
                            text-[10px] font-semibold
                            ${
                              isFeatured
                                ? 'text-teal-300'
                                : 'text-teal-700'
                            }
                          `}
                        >
                          {mod.highlight}
                        </span>

                      ) : (

                        <span
                          className={`
                            text-[10px] font-medium
                            ${
                              isFeatured
                                ? 'text-slate-500'
                                : 'text-slate-400'
                            }
                          `}
                        >
                          Module {mod.number}
                        </span>

                      )}

                    </div>


                    {/* EXPLORE LINK */}

                    <Link
                      to={mod.route}
                      aria-label={`Explore ${mod.name}`}
                      className={`
                        flex items-center gap-2 text-[11px] font-bold
                        whitespace-nowrap transition-colors duration-300
                        ${
                          isFeatured
                            ? 'text-teal-300 hover:text-white'
                            : 'text-slate-700 hover:text-teal-700'
                        }
                      `}
                    >

                      Explore

                      <ArrowUpRight
                        size={15}
                        className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />

                    </Link>

                  </div>



                  {/* CARD NUMBER */}

                  <span
                    className={`
                      absolute right-6 bottom-[68px]
                      text-[52px] font-bold tracking-[-0.07em]
                      opacity-[0.035] pointer-events-none select-none
                      ${
                        isFeatured
                          ? 'text-white'
                          : 'text-slate-950'
                      }
                    `}
                  >
                    {mod.number}
                  </span>

                </motion.div>

              );

            })}

          </motion.div>



          {/* BOTTOM INFORMATION STRIP */}

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportConfig}
            className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-6 sm:px-8"
          >

            <div className="flex items-start gap-4">

              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">

                <Activity
                  size={18}
                  className="text-teal-700"
                />

              </div>


              <div>

                <h3 className="text-sm font-bold text-slate-900">
                  One ecosystem. Connected workflows.
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Explore the individual modules and experience the
                  MedNexus hospital management system.
                </p>

              </div>

            </div>


            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-xs font-bold text-teal-700 hover:text-teal-900 transition-colors whitespace-nowrap"
            >

              Visit Operations Console

              <ArrowRight
                size={15}
              />

            </Link>

          </motion.div>

        </div>

      </section>

    </>
  );
}