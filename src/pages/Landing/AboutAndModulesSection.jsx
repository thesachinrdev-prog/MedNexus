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
} from 'lucide-react';

const ABOUT_PILLARS = [
  'Centralized patient management & clinical history',
  'Doctor credentialing & appointment coordination',
  'Unified OP and IP clinical administration',
  'Real-time bed and ward allocation telemetry',
  'Pharmacy inventory & laboratory diagnostics',
  'Itemized GST billing and financial operations',
  'Real-time executive operational insights',
];

const MODULES = [
  {
    name: 'Patient Management',
    desc: 'Comprehensive patient registry with demographics, medical history, allergies, and 7-tab longitudinal clinical profiles.',
    route: '/patients',
    icon: Users,
    featured: true,
    tag: 'Core Registry',
    highlight: '22+ Active Profiles · Tabbed EHR',
  },
  {
    name: 'Doctor Management',
    desc: 'Specialist directory with qualifications, weekly OP schedules, consultation fees, and live duty status.',
    route: '/doctors',
    icon: Stethoscope,
    tag: 'Medical Staff',
  },
  {
    name: 'Appointment Scheduling',
    desc: 'Department-aware slot booking with list and calendar views plus automatic duplicate-booking protection.',
    route: '/appointments',
    icon: CalendarClock,
    tag: 'Scheduling',
  },
  {
    name: 'OP Management',
    desc: 'Rapid outpatient registration, auto-generated OP token numbers, symptoms, diagnosis, and e-prescriptions.',
    route: '/op-management',
    icon: ClipboardList,
    tag: 'Outpatient',
  },
  {
    name: 'IP Management',
    desc: 'End-to-end inpatient admissions, clinical progress tracking, ward transfers, and automated discharge workflows.',
    route: '/ip-management',
    icon: BedDouble,
    tag: 'Inpatient',
  },
  {
    name: 'Bed & Ward Management',
    desc: 'Visual color-coded ward capacity board across ICU, General, Private, Semi-Private, and Emergency bays.',
    route: '/bed-management',
    icon: Bed,
    featured: true,
    tag: 'Capacity Telemetry',
    highlight: '5 Hospital Wards · Live Sync',
  },
  {
    name: 'Pharmacy Management',
    desc: 'Batch-level inventory control with low-stock alerts, near-expiry tracking, and instant unit dispensing.',
    route: '/pharmacy',
    icon: Pill,
    tag: 'Inventory',
  },
  {
    name: 'Laboratory Management',
    desc: 'Diagnostic test ordering, specimen collection status, sample result entry, and printable sample lab reports.',
    route: '/laboratory',
    icon: FlaskConical,
    tag: 'Diagnostics',
  },
  {
    name: 'Billing & Payments',
    desc: 'Multi-item GST invoice builder, partial/full payment collection (UPI, Card, Cash), and printable receipts.',
    route: '/billing',
    icon: ReceiptIndianRupee,
    featured: true,
    tag: 'Revenue Cycle',
    highlight: 'INR Billing · Printable Tax Invoices',
  },
  {
    name: 'Reports & Analytics',
    desc: 'Interactive Recharts dashboards with date-range and department filters plus one-click CSV data exports.',
    route: '/analytics',
    icon: BarChart3,
    tag: 'Intelligence',
  },
];

export default function AboutAndModulesSection() {
  return (
    <>
      {/* 4. ABOUT MEDNEXUS */}
      <section id="about" className="py-20 sm:py-24 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Editorial Left */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6 space-y-5"
            >
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-teal-700">
                <Layers className="w-3.5 h-3.5" /> About MedNexus
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 leading-tight">
                One Platform. Every Hospital Operation.
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Modern hospitals generate thousands of clinical, logistical, and financial events
                every day. When reception desks, inpatient wards, diagnostic labs, pharmacies, and
                billing teams operate in disconnected tools, care slows down and visibility disappears.
              </p>
              <p className="text-base text-slate-600 leading-relaxed">
                MedNexus is a centralized hospital management platform built to simplify hospital
                administration and unify every department on one shared operational backbone—so
                administrators and clinicians always work from a single source of truth.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 transition-colors"
                >
                  Open Operations Console <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href="#modules"
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  Browse all 10 modules ↓
                </a>
              </div>
            </motion.div>

            {/* Architectural Capability Composition Right */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="lg:col-span-6 bg-[#F8FAFC] rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-card"
            >
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-200/80">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    Unified Clinical Architecture
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Seven interconnected operational domains synchronized in real time
                  </p>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                  Real-Time Sync
                </span>
              </div>

              <ul className="space-y-3">
                {ABOUT_PILLARS.map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-center gap-3.5 p-3 rounded-xl bg-white border border-slate-200/80 shadow-sm"
                  >
                    <span className="w-6 h-6 rounded-full bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-ink-primary flex-1">
                      {item}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">0{idx + 1}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 5. PLATFORM MODULES */}
      <section id="modules" className="py-20 sm:py-24 bg-[#F5F7FA] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-[11px] font-bold uppercase tracking-widest text-teal-700">
              Platform Modules
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-navy-900">
              Everything Your Hospital Needs. Connected.
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Launch directly into any specialized operational module—every record, bed, invoice,
              and diagnostic order stays synchronized across the platform.
            </p>
          </div>

          {/* Varied Asymmetric Bento Grid for 10 Modules */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {MODULES.map((mod, index) => {
              const Icon = mod.icon;
              const isFeatured = mod.featured;
              return (
                <motion.div
                  key={mod.name}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.2) }}
                  className={`group rounded-2xl border transition-all duration-200 flex flex-col justify-between p-6 ${
                    isFeatured
                      ? 'lg:col-span-3 bg-navy-900 text-white border-navy-800 shadow-card-hover hover:border-teal-500/60'
                      : 'lg:col-span-2 bg-white text-ink-primary border-slate-200/90 shadow-card hover:shadow-card-hover hover:border-teal-500/40'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
                          isFeatured
                            ? 'bg-teal-500/15 border-teal-400/30 text-teal-300'
                            : 'bg-teal-50 border-teal-100 text-teal-700 group-hover:bg-teal-600 group-hover:text-white'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${
                          isFeatured
                            ? 'bg-white/10 text-teal-300 border-white/10'
                            : 'bg-slate-50 text-slate-500 border-slate-200'
                        }`}
                      >
                        {mod.tag}
                      </span>
                    </div>

                    <h3
                      className={`mt-4 text-base font-bold ${
                        isFeatured ? 'text-white' : 'text-navy-900'
                      }`}
                    >
                      {mod.name}
                    </h3>
                    <p
                      className={`mt-2 text-xs sm:text-[13px] leading-relaxed ${
                        isFeatured ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {mod.desc}
                    </p>
                  </div>

                  <div
                    className={`mt-5 pt-4 border-t flex items-center justify-between gap-2 ${
                      isFeatured ? 'border-white/10' : 'border-slate-100'
                    }`}
                  >
                    {mod.highlight ? (
                      <span className="text-[11px] font-medium text-teal-300">{mod.highlight}</span>
                    ) : (
                      <span className="text-[11px] text-slate-400">Live Module</span>
                    )}
                    <Link
                      to={mod.route}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-all group-hover:translate-x-0.5 ${
                        isFeatured ? 'text-teal-300 hover:text-white' : 'text-teal-700 hover:text-navy-900'
                      }`}
                    >
                      Explore Module <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
