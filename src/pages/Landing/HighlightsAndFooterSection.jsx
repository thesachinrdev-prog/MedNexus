import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from 'framer-motion';

import {
  ArrowRight,
  ArrowUpRight,
  Bed,
  CalendarClock,
  IndianRupee,
  Users,
  Activity,
  Building2,
  Mail,
  Phone,
  Send,
  CheckCircle2,
  LayoutDashboard,
  Workflow,
  FileCheck2,
  CalendarCheck,
  BedDouble,
  ReceiptIndianRupee,
  LineChart,
  ShieldCheck,
  Sparkles,
  Clock3,
  TrendingUp,
  Stethoscope,
  ChevronRight,
  HeartPulse,
  ActivitySquare,
} from 'lucide-react';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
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

import mednexusLogo from '../../assets/mednexus-logo.png';
import mednexusBg from '../../assets/landing/mednexusimg.png';

import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';


const ADMIN_BENEFITS = [
  {
    title: 'Unified Operations',
    desc: 'Connect reception, clinical wards, pharmacy, laboratory and billing through one workspace.',
    icon: Workflow,
    number: '01',
  },
  {
    title: 'Patient Intelligence',
    desc: 'Access patient demographics, medical history, allergies, visits and invoices.',
    icon: FileCheck2,
    number: '02',
  },
  {
    title: 'Smart Appointments',
    desc: 'Manage doctors, departments and appointment slots with conflict prevention.',
    icon: CalendarCheck,
    number: '03',
  },
  {
    title: 'Bed Management',
    desc: 'Monitor admissions, discharges and available capacity across hospital wards.',
    icon: BedDouble,
    number: '04',
  },
  {
    title: 'Billing Management',
    desc: 'Manage itemized invoices, payment records and billing operations.',
    icon: ReceiptIndianRupee,
    number: '05',
  },
  {
    title: 'Operational Analytics',
    desc: 'Understand hospital performance through interactive charts and reports.',
    icon: LineChart,
    number: '06',
  },
];

const HIGHLIGHT_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'patients', label: 'Patients', icon: Users },
  { id: 'revenue', label: 'Revenue', icon: IndianRupee },
  { id: 'beds', label: 'Bed Occupancy', icon: Bed },
  { id: 'appointments', label: 'Appointments', icon: CalendarClock },
  { id: 'departments', label: 'Departments', icon: Activity },
];

const EASE = [0.22, 1, 0.36, 1];

const reveal = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE },
  },
};

const stagger = {
  visible: {
    transition: {
      staggerChildren: 0.09,
    },
  },
};


function SectionLabel({ children, light = false }) {
  return (
    <div className={`inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] ${
      light ? 'text-teal-300' : 'text-teal-700'
    }`}>
      <span className={`w-6 h-px ${light ? 'bg-teal-400' : 'bg-teal-600'}`} />
      {children}
    </div>
  );
}


function SectionHeading({ eyebrow, title, description, centered = false }) {
  return (
    <motion.div
      variants={reveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      className={`${centered ? 'text-center mx-auto' : ''} max-w-2xl`}
    >
      <SectionLabel>{eyebrow}</SectionLabel>

      <h2 className="mt-4 text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-[-0.055em] leading-[1.12] text-slate-950">
        {title}
      </h2>

      {description && (
        <p className="mt-5 text-sm sm:text-base text-slate-500 leading-7">
          {description}
        </p>
      )}
    </motion.div>
  );
}


function AnimatedNumber({ value }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {value}
    </motion.span>
  );
}


function MetricCard({ label, value, icon: Icon, accent = 'teal', detail }) {
  const colors = {
    teal: 'bg-teal-50 text-teal-700 border-teal-100',
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    violet: 'bg-violet-50 text-violet-700 border-violet-100',
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.025)]"
    >
      <div className="flex justify-between items-start gap-2">
        <span className="text-[11px] font-medium text-slate-500">
          {label}
        </span>

        <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${colors[accent]}`}>
          <Icon size={15} />
        </div>
      </div>

      <div className="mt-3 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
        <AnimatedNumber value={value} />
      </div>

      {detail && (
        <p className="mt-1 text-[10px] text-slate-400">
          {detail}
        </p>
      )}
    </motion.div>
  );
}


function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xl">
      <p className="text-[10px] font-semibold text-slate-400 mb-2">
        {label}
      </p>

      {payload.map((item) => (
        <div key={item.dataKey} className="flex items-center gap-2 text-xs py-0.5">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-slate-500">{item.name}</span>
          <span className="font-bold text-slate-900 ml-auto">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}


export default function HighlightsAndFooterSection() {
  const {
    settings,
    patients,
    doctors,
    beds,
    appointments,
    invoices,
    admissions,
    getPatientById,
    addToast,
  } = useHospital();

  const reduceMotion = useReducedMotion();

  const [activeHighlight, setActiveHighlight] = useState('overview');

  const [contactForm, setContactForm] = useState({
    name: '',
    org: '',
    email: '',
    message: '',
  });

  const [legalModal, setLegalModal] = useState(null);

  const metrics = useMemo(() => {
    const occupied = beds.filter(
      (b) => b.status === 'Occupied'
    ).length;

    const available = beds.filter(
      (b) => b.status === 'Available'
    ).length;

    const occPct = beds.length
      ? Math.round((occupied / beds.length) * 100)
      : 0;

    const totalRev = invoices.reduce(
      (s, i) => s + (Number(i.paidAmount) || 0),
      0
    );

    const billedRev = invoices.reduce(
      (s, i) => s + (Number(i.totalAmount) || 0),
      0
    );

    const wards = [
      'ICU',
      'Private Ward',
      'Semi-Private Ward',
      'General Ward',
      'Emergency Ward',
    ].map((ward) => {
      const list = beds.filter((b) => b.ward === ward);

      const occ = list.filter(
        (b) => b.status === 'Occupied'
      ).length;

      return {
        ward,
        occupied: occ,
        total: list.length,
        pct: list.length
          ? Math.round((occ / list.length) * 100)
          : 0,
      };
    });

    const deptPerf = [
      'Cardiology',
      'Neurology',
      'Orthopedics',
      'Pediatrics',
      'General Medicine',
    ].map((dept) => ({
      dept: dept === 'General Medicine' ? 'Gen. Med' : dept,
      appointments: appointments.filter(
        (a) => a.department === dept
      ).length,
      admissions: admissions.filter(
        (a) => a.department === dept
      ).length,
    }));

    return {
      occupied,
      available,
      occPct,
      totalRev,
      billedRev,
      wards,
      deptPerf,
    };
  }, [beds, invoices, appointments, admissions]);


  const handleContactSubmit = (e) => {
    e.preventDefault();

    if (!contactForm.name || !contactForm.email) return;

    addToast(
      `Thank you, ${contactForm.name}. Our healthcare solutions team will contact you shortly.`,
      'success',
      'Inquiry Received'
    );

    setContactForm({
      name: '',
      org: '',
      email: '',
      message: '',
    });
  };


  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };


  const transition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.45, ease: EASE };


  return (
    <>
      {/* =====================================================
          HOSPITAL OPERATIONS SHOWCASE
      ===================================================== */}

      <section className="relative isolate overflow-hidden bg-[#F8FAFC] py-24 sm:py-32">

        <div
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{
            backgroundImage: `url(${mednexusBg})`,
          }}
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-white via-white/95 to-white/65" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white/20 via-transparent to-white" />

        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-teal-200/20 blur-[110px] -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={transition}
              className="lg:col-span-6"
            >
              <SectionLabel>Built for modern healthcare</SectionLabel>

              <h2 className="mt-6 text-4xl sm:text-5xl lg:text-[58px] font-extrabold leading-[1.06] tracking-[-0.06em] text-slate-950">
                Every department.
                <br />

                <span className="bg-gradient-to-r from-teal-700 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  One intelligent
                </span>

                <br />
                ecosystem.
              </h2>

              <p className="mt-7 max-w-xl text-base sm:text-lg leading-8 text-slate-500">
                Bring patient care, hospital administration,
                appointments, billing and clinical operations
                together through one connected platform.
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-9">

                <Link
                  to="/dashboard"
                  className="group inline-flex items-center gap-3 rounded-xl bg-slate-950 px-6 py-4 text-sm font-semibold text-white shadow-xl shadow-slate-900/15 transition-all hover:bg-teal-800 hover:-translate-y-1"
                >
                  Explore Dashboard

                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

                <button
                  onClick={() => scrollTo('contact')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 backdrop-blur-md px-6 py-4 text-sm font-semibold text-slate-700 transition-all hover:border-teal-300 hover:text-teal-700"
                >
                  Contact Us
                  <ArrowUpRight size={16} />
                </button>

              </div>

              <div className="mt-12 flex flex-wrap gap-7">

                {[
                  { icon: ShieldCheck, text: 'Centralized management' },
                  { icon: Activity, text: 'Operational insights' },
                  { icon: HeartPulse, text: 'Connected healthcare' },
                ].map((item) => (
                  <div
                    key={item.text}
                    className="flex items-center gap-2 text-xs font-medium text-slate-600"
                  >
                    <item.icon size={16} className="text-teal-700" />
                    {item.text}
                  </div>
                ))}

              </div>
            </motion.div>


            {/* Showcase visual */}

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.94, x: 30 }}
              whileInView={{ opacity: 1, scale: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: EASE }}
              className="lg:col-span-6 relative"
            >

              <div className="relative rounded-[30px] border border-white/80 bg-white/60 backdrop-blur-xl p-3 shadow-[0_35px_100px_rgba(15,23,42,0.13)]">

                <div className="rounded-[23px] overflow-hidden bg-slate-950">

                  <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">

                    <div className="flex items-center gap-2.5">
                      <img
                        src={mednexusLogo}
                        alt="MedNexus"
                        className="w-8 h-8 rounded-lg"
                      />

                      <div>
                        <p className="text-white text-xs font-bold">
                          MedNexus
                        </p>
                        <p className="text-slate-400 text-[9px]">
                          Hospital Command Center
                        </p>
                      </div>
                    </div>

                    

                  </div>


                  <div className="p-5 sm:p-6">

                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <p className="text-[10px] text-slate-400">
                          HOSPITAL OVERVIEW
                        </p>

                        <h3 className="mt-1 text-xl font-bold text-white">
                          Operational Snapshot
                        </h3>
                      </div>

                      <LayoutDashboard
                        size={20}
                        className="text-teal-300"
                      />
                    </div>


                    <div className="grid grid-cols-2 gap-3">

                      {[
                        {
                          label: 'Total Patients',
                          value: patients.length,
                          icon: Users,
                        },
                        {
                          label: 'Medical Staff',
                          value: doctors.length,
                          icon: Stethoscope,
                        },
                        {
                          label: 'Available Beds',
                          value: metrics.available,
                          icon: BedDouble,
                        },
                        {
                          label: 'Appointments',
                          value: appointments.length,
                          icon: CalendarClock,
                        },
                      ].map((item, index) => (
                        <motion.div
                          key={item.label}
                          initial={reduceMotion ? false : { opacity: 0, y: 15 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{
                            delay: reduceMotion ? 0 : index * 0.1,
                          }}
                          className="rounded-xl border border-white/10 bg-white/[0.06] p-4"
                        >
                          <div className="flex justify-between">
                            <span className="text-[10px] text-slate-400">
                              {item.label}
                            </span>

                            <item.icon
                              size={15}
                              className="text-teal-300"
                            />
                          </div>

                          <p className="mt-3 text-2xl font-bold text-white">
                            {item.value}
                          </p>
                        </motion.div>
                      ))}

                    </div>


                    <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">

                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-semibold text-white">
                          Ward Utilization
                        </span>

                        <span className="text-xs font-bold text-teal-300">
                          {metrics.occPct}%
                        </span>
                      </div>

                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${metrics.occPct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.2, ease: EASE }}
                          className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-300"
                        />
                      </div>

                      <div className="flex justify-between mt-3 text-[10px] text-slate-400">
                        <span>{metrics.occupied} occupied</span>
                        <span>{metrics.available} available</span>
                      </div>

                    </div>

                  </div>
                </div>
              </div>


              {/* Floating status card */}

              <motion.div
                animate={reduceMotion ? {} : { y: [0, -9, 0] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute -bottom-7 -left-4 sm:-left-10 rounded-2xl border border-white bg-white/95 backdrop-blur-xl p-4 shadow-2xl"
              >
                
              </motion.div>

            </motion.div>

          </div>
        </div>
      </section>


      {/* =====================================================
          BENEFITS SECTION
      ===================================================== */}

      <section className="relative overflow-hidden bg-white py-24 sm:py-28">

        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-50/70 rounded-full blur-[100px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">

            <div className="lg:col-span-5">

              <SectionHeading
                eyebrow="Designed around hospital workflows"
                title="Complex operations. Beautifully simplified."
                description="Give administrators, doctors, reception teams and billing staff a shared environment to manage everyday hospital operations with greater clarity."
              />

              <div className="mt-9 flex items-center gap-4">

                <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-700">
                  <Workflow size={22} />
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-900">
                    One connected workspace
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    Less fragmentation. Better visibility.
                  </p>
                </div>

              </div>

            </div>


            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >

              {ADMIN_BENEFITS.map((benefit) => {
                const Icon = benefit.icon;

                return (
                  <motion.div
                    key={benefit.title}
                    variants={reveal}
                    whileHover={{ y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="group relative rounded-2xl border border-slate-200/80 bg-white p-5 transition-all duration-300 hover:border-teal-200 hover:shadow-[0_18px_45px_rgba(15,23,42,0.07)]"
                  >

                    <div className="flex justify-between items-start">

                      <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center transition-all duration-300 group-hover:bg-teal-700 group-hover:text-white">
                        <Icon size={20} />
                      </div>

                      <span className="text-[10px] font-bold text-slate-300">
                        {benefit.number}
                      </span>

                    </div>

                    <h3 className="mt-5 text-sm font-bold text-slate-900">
                      {benefit.title}
                    </h3>

                    <p className="mt-2 text-xs text-slate-500 leading-6">
                      {benefit.desc}
                    </p>

                    <div className="mt-4 flex items-center text-[10px] font-bold text-teal-700 opacity-0 transition-all duration-300 group-hover:opacity-100">
                      Explore capabilities
                      <ArrowRight size={12} className="ml-2" />
                    </div>

                  </motion.div>
                );
              })}

            </motion.div>

          </div>
        </div>
      </section>


      {/* =====================================================
          PLATFORM HIGHLIGHTS
      ===================================================== */}

      <section className="relative overflow-hidden bg-[#F5F8FA] py-24 sm:py-28">

        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-teal-100/50 blur-[120px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-7 mb-12">

            <SectionHeading
              eyebrow="The MedNexus platform"
              title="Your entire hospital. One intelligent view."
              description="Explore the operational modules and see how information comes together across your healthcare environment."
            />

            <Link
              to="/dashboard"
              className="group inline-flex items-center gap-3 self-start rounded-xl bg-slate-950 px-5 py-3.5 text-xs font-semibold text-white transition-all hover:bg-teal-800"
            >
              Open Dashboard
              <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>

          </div>


          {/* Dashboard shell */}

          <div className="rounded-[26px] border border-slate-200/80 bg-white p-3 sm:p-5 shadow-[0_25px_80px_rgba(15,23,42,0.07)]">

            {/* Dashboard header */}

            <div className="flex flex-wrap justify-between items-center gap-4 px-3 py-3">

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-950 text-white flex items-center justify-center">
                  <LayoutDashboard size={17} />
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-950">
                    Operations Console
                  </p>

                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Interactive platform preview
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-semibold text-emerald-700">
                  Live Session
                </span>
              </div>

            </div>


            {/* Tab navigation */}

            <div className="mt-4 flex gap-2 overflow-x-auto pb-3 scrollbar-hide">

              {HIGHLIGHT_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeHighlight === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveHighlight(tab.id)}
                    className={`relative flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold transition-all duration-300 ${
                      active
                        ? 'bg-slate-950 text-white shadow-lg shadow-slate-900/10'
                        : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      size={15}
                      className={active ? 'text-teal-300' : 'text-slate-400'}
                    />

                    {tab.label}

                    {active && (
                      <motion.span
                        layoutId="activeHighlightIndicator"
                        className="absolute -bottom-1 left-4 right-4 h-0.5 rounded-full bg-teal-400"
                      />
                    )}
                  </button>
                );
              })}

            </div>


            {/* Dashboard content */}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4">

              <div className="lg:col-span-8 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 min-h-[390px]">

                <AnimatePresence mode="wait" initial={false}>

                  <motion.div
                    key={activeHighlight}
                    initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? {} : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5"
                  >

                    {/* OVERVIEW */}

                    {activeHighlight === 'overview' && (
                      <>

                        <div>
                          <h3 className="text-base font-bold text-slate-950">
                            Hospital Overview
                          </h3>

                          <p className="text-xs text-slate-400 mt-1">
                            A unified snapshot of your hospital operations.
                          </p>
                        </div>

                        <div className="grid grid-cols-3 gap-3">

                          <MetricCard
                            label="Patients"
                            value={patients.length}
                            icon={Users}
                          />

                          <MetricCard
                            label="Specialists"
                            value={doctors.length}
                            icon={Stethoscope}
                            accent="blue"
                          />

                          <MetricCard
                            label="Available Beds"
                            value={metrics.available}
                            icon={BedDouble}
                          />

                        </div>

                        <div className="rounded-2xl border border-slate-100 p-4">

                          <div className="flex justify-between items-center mb-4">
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                Patient Activity
                              </p>
                              <p className="text-[10px] text-slate-400 mt-1">
                                New and returning patient trends
                              </p>
                            </div>

                            <TrendingUp size={18} className="text-teal-600" />
                          </div>

                          <div className="h-[205px]">

                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart
                                data={HISTORICAL_MONTHLY_TRENDS}
                                margin={{ top: 8, right: 8, left: -22, bottom: 0 }}
                              >

                                <defs>
                                  <linearGradient id="patientArea" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#0D9488" stopOpacity={0.25} />
                                    <stop offset="100%" stopColor="#0D9488" stopOpacity={0} />
                                  </linearGradient>

                                  <linearGradient id="newPatientArea" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#6366F1" stopOpacity={0.18} />
                                    <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                                  </linearGradient>
                                </defs>

                                <CartesianGrid
                                  stroke="#E2E8F0"
                                  strokeDasharray="3 5"
                                  vertical={false}
                                />

                                <XAxis
                                  dataKey="month"
                                  tick={{ fontSize: 10, fill: '#94A3B8' }}
                                  axisLine={false}
                                  tickLine={false}
                                  dy={8}
                                />

                                <YAxis
                                  tick={{ fontSize: 10, fill: '#94A3B8' }}
                                  axisLine={false}
                                  tickLine={false}
                                  tickMargin={8}
                                />

                                <Tooltip content={<ChartTooltip />} />

                                <Area
                                  type="monotone"
                                  dataKey="returningPatients"
                                  name="Returning"
                                  stroke="#0D9488"
                                  strokeWidth={2.5}
                                  fill="url(#patientArea)"
                                  activeDot={{ r: 5 }}
                                />

                                <Area
                                  type="monotone"
                                  dataKey="newPatients"
                                  name="New Patients"
                                  stroke="#6366F1"
                                  strokeWidth={2.5}
                                  fill="url(#newPatientArea)"
                                  activeDot={{ r: 5 }}
                                />

                              </AreaChart>
                            </ResponsiveContainer>

                          </div>
                        </div>

                      </>
                    )}


                    {/* PATIENTS */}

                    {activeHighlight === 'patients' && (
                      <>

                        <div>
                          <h3 className="text-base font-bold text-slate-950">
                            Patient Analytics
                          </h3>

                          <p className="text-xs text-slate-400 mt-1">
                            Patient registration and returning visit trends.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">

                          <MetricCard
                            label="Registered Patients"
                            value={patients.length}
                            icon={Users}
                          />

                          <MetricCard
                            label="Active Specialists"
                            value={doctors.length}
                            icon={Stethoscope}
                            accent="blue"
                          />

                        </div>

                        <div className="rounded-2xl border border-slate-100 p-4">

                          <p className="text-xs font-bold text-slate-900 mb-4">
                            Patient Registration Trends
                          </p>

                          <div className="h-[230px]">

                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart data={HISTORICAL_MONTHLY_TRENDS}>

                                <defs>
                                  <linearGradient id="patientOnlyArea" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#6366F1" stopOpacity={0.25} />
                                    <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                                  </linearGradient>
                                </defs>

                                <CartesianGrid
                                  stroke="#E2E8F0"
                                  strokeDasharray="3 5"
                                  vertical={false}
                                />

                                <XAxis
                                  dataKey="month"
                                  tick={{ fontSize: 10, fill: '#94A3B8' }}
                                  axisLine={false}
                                  tickLine={false}
                                />

                                <YAxis hide />

                                <Tooltip content={<ChartTooltip />} />

                                <Area
                                  type="monotone"
                                  dataKey="newPatients"
                                  name="New Patients"
                                  stroke="#6366F1"
                                  strokeWidth={2.5}
                                  fill="url(#patientOnlyArea)"
                                />

                              </AreaChart>
                            </ResponsiveContainer>

                          </div>
                        </div>

                      </>
                    )}


                    {/* REVENUE */}

                    {activeHighlight === 'revenue' && (
                      <>

                        <div>
                          <h3 className="text-base font-bold text-slate-950">
                            Revenue Monitoring
                          </h3>

                          <p className="text-xs text-slate-400 mt-1">
                            Financial overview and monthly revenue activity.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">

                          <MetricCard
                            label="Collected Revenue"
                            value={formatINR(metrics.totalRev)}
                            icon={IndianRupee}
                          />

                          <MetricCard
                            label="Gross Billed"
                            value={formatINR(metrics.billedRev)}
                            icon={ReceiptIndianRupee}
                            accent="blue"
                          />

                        </div>

                        <div className="rounded-2xl border border-slate-100 p-4">

                          <p className="text-xs font-bold text-slate-900 mb-4">
                            Revenue Performance
                          </p>

                          <div className="h-[230px]">

                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={HISTORICAL_MONTHLY_TRENDS}
                                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                              >

                                <CartesianGrid
                                  stroke="#E2E8F0"
                                  strokeDasharray="3 5"
                                  vertical={false}
                                />

                                <XAxis
                                  dataKey="month"
                                  tick={{ fontSize: 10, fill: '#94A3B8' }}
                                  axisLine={false}
                                  tickLine={false}
                                />

                                <YAxis
                                  tick={{ fontSize: 10, fill: '#94A3B8' }}
                                  axisLine={false}
                                  tickLine={false}
                                  tickFormatter={(v) => `₹${v / 1000}k`}
                                />

                                <Tooltip
                                  formatter={(value) => formatINR(value)}
                                  contentStyle={{
                                    borderRadius: 12,
                                    border: '1px solid #E2E8F0',
                                    fontSize: 11,
                                  }}
                                />

                                <Bar
                                  dataKey="revenue"
                                  name="Revenue"
                                  fill="#0D9488"
                                  radius={[7, 7, 0, 0]}
                                  maxBarSize={38}
                                />

                              </BarChart>
                            </ResponsiveContainer>

                          </div>
                        </div>

                      </>
                    )}


                    {/* BEDS */}

                    {activeHighlight === 'beds' && (
                      <>

                        <div>
                          <h3 className="text-base font-bold text-slate-950">
                            Bed Occupancy Management
                          </h3>

                          <p className="text-xs text-slate-400 mt-1">
                            Monitor availability across inpatient wards.
                          </p>
                        </div>

                        <div className="grid grid-cols-3 gap-3">

                          <MetricCard
                            label="Total Beds"
                            value={beds.length}
                            icon={Bed}
                          />

                          <MetricCard
                            label="Occupied"
                            value={metrics.occupied}
                            icon={Users}
                            accent="blue"
                          />

                          <MetricCard
                            label="Available"
                            value={metrics.available}
                            icon={CheckCircle2}
                          />

                        </div>

                        <div className="rounded-2xl border border-slate-100 p-5 space-y-5">

                          {metrics.wards.map((ward) => (

                            <div key={ward.ward}>

                              <div className="flex justify-between items-center mb-2">

                                <span className="text-xs font-semibold text-slate-800">
                                  {ward.ward}
                                </span>

                                <span className="text-[10px] text-slate-400">
                                  {ward.occupied}/{ward.total} occupied · {ward.pct}%
                                </span>

                              </div>

                              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">

                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${ward.pct}%` }}
                                  transition={{ duration: 0.8, ease: EASE }}
                                  className="h-full rounded-full bg-gradient-to-r from-teal-600 to-cyan-400"
                                />

                              </div>

                            </div>

                          ))}

                        </div>

                      </>
                    )}


                    {/* APPOINTMENTS */}

                    {activeHighlight === 'appointments' && (
                      <>

                        <div>
                          <h3 className="text-base font-bold text-slate-950">
                            Appointment Monitoring
                          </h3>

                          <p className="text-xs text-slate-400 mt-1">
                            View scheduled outpatient consultations.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">

                          <MetricCard
                            label="Total Appointments"
                            value={appointments.length}
                            icon={CalendarClock}
                          />

                          <MetricCard
                            label="Available Doctors"
                            value={doctors.length}
                            icon={Stethoscope}
                            accent="blue"
                          />

                        </div>

                        <div className="rounded-2xl border border-slate-100 divide-y divide-slate-100 overflow-hidden">

                          {appointments.length === 0 ? (

                            <div className="py-12 text-center">
                              <CalendarClock className="mx-auto text-slate-300" size={28} />
                              <p className="mt-3 text-xs text-slate-400">
                                No appointments available.
                              </p>
                            </div>

                          ) : (

                            appointments.slice(0, 5).map((apt) => (

                              <div
                                key={apt.id}
                                className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50 transition-colors"
                              >

                                <div className="flex items-center gap-3 min-w-0">

                                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                    <CalendarClock size={16} />
                                  </div>

                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-slate-900 truncate">
                                      {getPatientById(apt.patientId)?.fullName || apt.patientId}
                                    </p>

                                    <p className="text-[10px] text-slate-400 mt-1">
                                      {apt.department} · {apt.timeSlot}
                                    </p>
                                  </div>

                                </div>

                                <Badge status={apt.status} />

                              </div>

                            ))

                          )}

                        </div>

                      </>
                    )}


                    {/* DEPARTMENTS */}

                    {activeHighlight === 'departments' && (
                      <>

                        <div>
                          <h3 className="text-base font-bold text-slate-950">
                            Department Performance
                          </h3>

                          <p className="text-xs text-slate-400 mt-1">
                            Compare appointment and admission activity.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">

                          <MetricCard
                            label="Departments"
                            value={metrics.deptPerf.length}
                            icon={Building2}
                          />

                          <MetricCard
                            label="Appointments"
                            value={appointments.length}
                            icon={CalendarCheck}
                            accent="blue"
                          />

                        </div>

                        <div className="rounded-2xl border border-slate-100 p-4">

                          <div className="h-[230px]">

                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={metrics.deptPerf}
                                margin={{ top: 10, right: 5, left: -20, bottom: 0 }}
                              >

                                <CartesianGrid
                                  stroke="#E2E8F0"
                                  strokeDasharray="3 5"
                                  vertical={false}
                                />

                                <XAxis
                                  dataKey="dept"
                                  tick={{ fontSize: 9, fill: '#94A3B8' }}
                                  axisLine={false}
                                  tickLine={false}
                                />

                                <YAxis
                                  tick={{ fontSize: 10, fill: '#94A3B8' }}
                                  axisLine={false}
                                  tickLine={false}
                                />

                                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 11 }} />

                                <Bar
                                  dataKey="appointments"
                                  name="Appointments"
                                  fill="#0D9488"
                                  radius={[5, 5, 0, 0]}
                                  maxBarSize={24}
                                />

                                <Bar
                                  dataKey="admissions"
                                  name="Admissions"
                                  fill="#6366F1"
                                  radius={[5, 5, 0, 0]}
                                  maxBarSize={24}
                                />

                              </BarChart>
                            </ResponsiveContainer>

                          </div>

                        </div>

                      </>
                    )}

                  </motion.div>

                </AnimatePresence>

              </div>


              {/* Right-side insights */}

              <div className="lg:col-span-4 flex flex-col gap-4">

                <motion.div
                  whileHover={{ y: -4 }}
                  className="flex-1 rounded-2xl border border-slate-200/80 bg-white p-5"
                >

                  <div className="flex justify-between items-center">

                    <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                      <BedDouble size={19} />
                    </div>

                    <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full">
                      Ward Capacity
                    </span>

                  </div>

                  <p className="mt-5 text-3xl font-extrabold tracking-tight text-slate-950">
                    {metrics.occPct}%
                  </p>

                  <p className="mt-1 text-xs font-semibold text-slate-800">
                    Bed Occupancy
                  </p>

                  <p className="mt-2 text-xs text-slate-400 leading-5">
                    {metrics.occupied} occupied and {metrics.available} available beds across hospital wards.
                  </p>

                  <div className="mt-5 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${metrics.occPct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1 }}
                      className="h-full rounded-full bg-teal-600"
                    />
                  </div>

                </motion.div>


                <motion.div
                  whileHover={{ y: -4 }}
                  className="flex-1 rounded-2xl border border-slate-200/80 bg-white p-5"
                >

                  <div className="flex justify-between items-center">

                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                      <CalendarClock size={19} />
                    </div>

                    <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                      Scheduling
                    </span>

                  </div>

                  <p className="mt-5 text-3xl font-extrabold tracking-tight text-slate-950">
                    {appointments.length}
                  </p>

                  <p className="mt-1 text-xs font-semibold text-slate-800">
                    Tracked Consultations
                  </p>

                  <p className="mt-2 text-xs text-slate-400 leading-5">
                    Appointment scheduling and status visibility across clinical departments.
                  </p>

                  <Link
                    to="/appointments"
                    className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-blue-700 hover:gap-3 transition-all"
                  >
                    Manage appointments
                    <ArrowRight size={13} />
                  </Link>

                </motion.div>


                <motion.div
                  whileHover={{ y: -4 }}
                  className="relative overflow-hidden flex-1 rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#134E4A] p-5 text-white"
                >

                  <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full border border-white/10" />
                  <div className="absolute -right-5 -top-5 w-24 h-24 rounded-full border border-white/10" />

                  <div className="relative">

                    <div className="w-10 h-10 rounded-xl bg-white/10 text-teal-300 flex items-center justify-center">
                      <IndianRupee size={19} />
                    </div>

                    <p className="mt-5 text-2xl font-extrabold tracking-tight">
                      {formatINR(metrics.totalRev)}
                    </p>

                    <p className="mt-1 text-xs font-semibold text-white">
                      Collected Revenue
                    </p>

                    <p className="mt-2 text-xs text-slate-300 leading-5">
                      Financial visibility through centralized billing and payment records.
                    </p>

                    <Link
                      to="/billing"
                      className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-teal-300 hover:gap-3 transition-all"
                    >
                      Explore billing
                      <ArrowRight size={13} />
                    </Link>

                  </div>

                </motion.div>

              </div>

            </div>

          </div>

        </div>
      </section>


      {/* =====================================================
          CONTACT SECTION
      ===================================================== */}

      <section id="contact" className="relative overflow-hidden bg-white py-24 sm:py-28">

        <div className="absolute -left-40 top-20 w-96 h-96 bg-teal-50 rounded-full blur-[100px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">

            <div className="lg:col-span-5">

              <SectionHeading
                eyebrow="Let's connect"
                title="Let's build a better connected hospital."
                description="Have questions about MedNexus, hospital configuration or the interactive administration experience? Our team is ready to hear from you."
              />

              <div className="mt-9 space-y-3">

                {[
                  {
                    icon: Building2,
                    title: settings.hospitalName,
                    desc: settings.address,
                  },
                  {
                    icon: Phone,
                    title: settings.phone,
                    desc: 'Contact information',
                  },
                  {
                    icon: Mail,
                    title: settings.email,
                    desc: 'Email communication',
                  },
                ].map((item) => (

                  <div
                    key={item.title}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 transition-all hover:border-teal-200 hover:shadow-lg hover:shadow-slate-900/5"
                  >

                    <div className="w-11 h-11 shrink-0 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center transition-colors group-hover:bg-teal-700 group-hover:text-white">
                      <item.icon size={18} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {item.title}
                      </p>

                      <p className="text-[10px] text-slate-400 mt-1 truncate">
                        {item.desc}
                      </p>
                    </div>

                  </div>

                ))}

              </div>

            </div>


            {/* Contact form */}

            <motion.form
              initial={reduceMotion ? false : { opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65 }}
              onSubmit={handleContactSubmit}
              className="lg:col-span-7 relative overflow-hidden rounded-[26px] border border-slate-200/80 bg-[#F8FAFC] p-6 sm:p-9 shadow-[0_20px_70px_rgba(15,23,42,0.06)]"
            >

              <div className="absolute top-0 right-0 w-48 h-48 bg-teal-100/40 rounded-full blur-[80px]" />

              <div className="relative">

                <div className="flex items-center gap-3 mb-8">

                  <div className="w-11 h-11 rounded-xl bg-slate-950 text-white flex items-center justify-center">
                    <Send size={18} />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-950">
                      Request a Platform Walkthrough
                    </h3>

                    <p className="text-[10px] text-slate-400 mt-1">
                      Tell us a little about your requirements.
                    </p>
                  </div>

                </div>


                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      Full Name *
                    </label>

                    <input
                      type="text"
                      required
                      placeholder="Your full name"
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm({
                          ...contactForm,
                          name: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-900 outline-none transition-all placeholder:text-slate-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                    />
                  </div>


                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      Hospital / Clinic
                    </label>

                    <input
                      type="text"
                      placeholder="Organization name"
                      value={contactForm.org}
                      onChange={(e) =>
                        setContactForm({
                          ...contactForm,
                          org: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-900 outline-none transition-all placeholder:text-slate-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                    />
                  </div>

                </div>


                <div className="mt-5">

                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Work Email *
                  </label>

                  <input
                    type="email"
                    required
                    placeholder="name@hospital.com"
                    value={contactForm.email}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        email: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-900 outline-none transition-all placeholder:text-slate-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                  />

                </div>


                <div className="mt-5">

                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    How can we help?
                  </label>

                  <textarea
                    rows={4}
                    placeholder="Tell us about your requirements..."
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        message: e.target.value,
                      })
                    }
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-900 outline-none transition-all placeholder:text-slate-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                  />

                </div>


                <div className="mt-7 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">

                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <ShieldCheck size={15} className="text-teal-600" />
                    Interactive frontend demonstration
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.025 }}
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    className="group inline-flex items-center justify-center gap-3 rounded-xl bg-slate-950 px-6 py-3.5 text-xs font-bold text-white transition-all hover:bg-teal-800"
                  >
                    Send Inquiry
                    <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                  </motion.button>

                </div>

              </div>

            </motion.form>

          </div>

        </div>
      </section>


      {/* =====================================================
          FINAL CTA
      ===================================================== */}

      <section className="bg-white px-4 sm:px-6 lg:px-8 pb-24">

        <div className="relative isolate max-w-7xl mx-auto overflow-hidden rounded-[30px] bg-[#091722] px-7 py-16 sm:px-14 sm:py-20">

          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(13,148,136,0.35),transparent_55%)]" />

          <div className="absolute -right-20 -bottom-60 w-[500px] h-[500px] rounded-full border border-white/[0.07]" />
          <div className="absolute -right-10 -bottom-50 w-[400px] h-[400px] rounded-full border border-white/[0.07]" />

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="relative max-w-2xl"
          >

            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-teal-300">
              <Sparkles size={13} />
              Experience MedNexus
            </div>

            <h2 className="mt-7 text-3xl sm:text-5xl font-extrabold tracking-[-0.055em] leading-[1.1] text-white">
              Healthcare operations,
              <span className="block text-teal-300">
                brought together.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-sm sm:text-base leading-7 text-slate-400">
              Experience a smarter approach to hospital administration
              with connected workflows, organized information and
              operational visibility.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">

              <Link
                to="/dashboard"
                className="group inline-flex items-center gap-3 rounded-xl bg-teal-500 px-6 py-4 text-xs font-bold text-white transition-all hover:bg-teal-400 hover:-translate-y-1"
              >
                Access Dashboard
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </Link>

              <button
                onClick={() => scrollTo('contact')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-4 text-xs font-bold text-white backdrop-blur-md transition-all hover:bg-white/10"
              >
                Get in Touch
                <ArrowUpRight size={15} />
              </button>

            </div>

          </motion.div>

        </div>

      </section>


      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="relative overflow-hidden bg-[#07111B] text-slate-400">

        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-teal-500/40 to-transparent" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">

          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-white/[0.08]">

            <div className="md:col-span-5">

              <Link to="/" className="inline-flex items-center gap-3">

                <img
                  src={mednexusLogo}
                  alt="MedNexus"
                  className="w-11 h-11 rounded-xl object-cover"
                />

                <span className="text-xl font-extrabold tracking-tight text-white">
                  MedNexus
                </span>

              </Link>

              <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
                Intelligent hospital operations.
                One connected platform.
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-[10px] text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                Healthcare management platform
              </div>

            </div>


            <div className="md:col-span-3">

              <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
                Navigation
              </h4>

              <ul className="mt-6 space-y-4 text-xs">

                {[
                  { label: 'Home', id: 'home' },
                  { label: 'About', id: 'about' },
                  { label: 'Solutions', id: 'solutions' },
                  { label: 'Modules', id: 'modules' },
                  { label: 'Features', id: 'features' },
                  { label: 'Contact', id: 'contact' },
                ].map((item) => (

                  <li key={item.id}>

                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollTo(item.id);
                      }}
                      className="inline-flex items-center gap-2 transition-colors hover:text-teal-300"
                    >
                      {item.label}
                    </a>

                  </li>

                ))}

              </ul>

            </div>


            <div className="md:col-span-4">

              <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
                Platform Modules
              </h4>

              <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 text-xs">

                {[
                  { label: 'Patients', path: '/patients' },
                  { label: 'Appointments', path: '/appointments' },
                  { label: 'Doctors', path: '/doctors' },
                  { label: 'Bed Management', path: '/bed-management' },
                  { label: 'Pharmacy', path: '/pharmacy' },
                  { label: 'Laboratory', path: '/laboratory' },
                  { label: 'Billing', path: '/billing' },
                  { label: 'Analytics', path: '/analytics' },
                ].map((item) => (

                  <li key={item.path}>

                    <Link
                      to={item.path}
                      className="inline-flex items-center gap-1 transition-colors hover:text-teal-300"
                    >
                      {item.label}
                      <ChevronRight size={11} className="opacity-0 -translate-x-1 transition-all group-hover:opacity-100" />
                    </Link>

                  </li>

                ))}

              </ul>

            </div>

          </div>


          <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-5">

            <p className="text-[10px] text-slate-500">
              © {new Date().getFullYear()} MedNexus Healthcare Technologies. All rights reserved.
            </p>

            <div className="flex items-center gap-6 text-[10px]">

              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="transition-colors hover:text-white"
              >
                Privacy Policy
              </button>

              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="transition-colors hover:text-white"
              >
                Terms of Service
              </button>

            </div>

          </div>

        </div>

      </footer>


      {/* =====================================================
          LEGAL MODAL
      ===================================================== */}

      <Modal
        isOpen={Boolean(legalModal)}
        onClose={() => setLegalModal(null)}
        title={
          legalModal === 'privacy'
            ? 'Privacy Policy — MedNexus Demo'
            : 'Terms of Service — MedNexus Demo'
        }
        size="md"
        footer={
          <button
            type="button"
            onClick={() => setLegalModal(null)}
            className="rounded-lg bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
          >
            Close
          </button>
        }
      >

        <div className="space-y-4 text-xs leading-7 text-slate-500">

          {legalModal === 'privacy' ? (
            <>
              <p>
                MedNexus is a frontend healthcare SaaS demonstration platform.
                All patient, doctor, clinical, laboratory and billing records
                displayed in this application are fictional mock datasets
                created solely for demonstration.
              </p>

              <p>
                No data is transmitted to external servers, databases or
                third-party APIs, and no persistent browser storage is used.
                Changes made during your session reside solely in local memory.
              </p>
            </>
          ) : (
            <>
              <p>
                This MedNexus web application demonstrates enterprise
                hospital operations workflows including outpatient and
                inpatient coordination, ward bed allocation, pharmacy
                inventory, laboratory reporting and billing.
              </p>

              <p>
                It is intended exclusively for UI/UX evaluation and
                software architecture demonstration, and must not be
                used to store or process real protected health information.
              </p>
            </>
          )}

        </div>

      </Modal>

    </>
  );
}