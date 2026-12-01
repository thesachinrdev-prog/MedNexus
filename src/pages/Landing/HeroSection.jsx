import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarClock,
  Bed,
  Stethoscope,
  Users,
  Activity,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from 'recharts';
import { useHospital } from '../../context/HospitalContext';
import { HISTORICAL_MONTHLY_TRENDS } from '../../data/mockData';
import { formatINR } from '../../utils/formatters';

export default function HeroSection() {
  const { patients, doctors, beds, appointments, invoices } = useHospital();

  const stats = useMemo(() => {
    const occupied = beds.filter((b) => b.status === 'Occupied').length;
    const avail = beds.filter((b) => b.status === 'Available').length;
    const occRate = beds.length ? Math.round((occupied / beds.length) * 100) : 0;
    const completedApts = appointments.filter((a) => a.status === 'Completed').length;
    const upcomingApts = appointments.filter((a) => a.status === 'Upcoming').length;
    const onDutyDoctors = doctors.filter((d) => d.status !== 'On Leave').slice(0, 3);
    const totalRev = invoices.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);

    return { occupied, avail, occRate, completedApts, upcomingApts, onDutyDoctors, totalRev };
  }, [beds, appointments, doctors, invoices]);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative pt-28 pb-16 sm:pt-32 sm:pb-24 overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC] to-[#F5F7FA] border-b border-slate-200/70"
    >
      {/* Subtle Architectural Grid Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'radial-gradient(#CBD5E1 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-card text-xs font-medium text-slate-600">
              <span className="w-2 h-2 rounded-full bg-teal-600" />
              <span>MedNexus Platform</span>
              <span className="text-slate-300">·</span>
              <span className="text-teal-700 font-semibold">Enterprise Hospital Suite</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-navy-900 leading-[1.12]">
              Smarter Hospital Management.{' '}
              <span className="text-teal-600">Better Connected Healthcare.</span>
            </h1>

            <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-xl">
              MedNexus brings patients, doctors, appointments, admissions, billing and hospital
              operations together through one intelligent, centralized management platform.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollTo('modules')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-navy-900 text-white hover:bg-navy-800 shadow-sm transition-all"
              >
                Explore Platform
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('solutions')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-white text-navy-900 border border-slate-200/90 hover:border-slate-300 hover:bg-slate-50 shadow-card transition-all"
              >
                Discover Our Solutions
              </button>

              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                Access Live Dashboard →
              </Link>
            </div>

            {/* Clean Trust Strip */}
            <div className="pt-4 border-t border-slate-200/80 grid grid-cols-3 gap-4 max-w-lg">
              <div>
                <p className="text-lg font-bold text-navy-900 tabular-nums">10+</p>
                <p className="text-[11px] text-slate-500">Integrated Modules</p>
              </div>
              <div>
                <p className="text-lg font-bold text-navy-900 tabular-nums">{beds.length} Beds</p>
                <p className="text-[11px] text-slate-500">Real-Time Ward Sync</p>
              </div>
              <div>
                <p className="text-lg font-bold text-navy-900 tabular-nums">100%</p>
                <p className="text-[11px] text-slate-500">Unified Clinical Flow</p>
              </div>
            </div>
          </motion.div>

          {/* Right Product Composition Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
            className="lg:col-span-6 relative"
          >
            {/* Main Dashboard Preview Window */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_24px_60px_-15px_rgba(16,28,44,0.14)] overflow-hidden">
              {/* Window Top Chrome */}
              <div className="px-4 py-3 bg-navy-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                    <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                    <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-200 ml-2">
                    MedNexus Command Center
                  </span>
                </div>
                
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                {/* Mini KPI Strip */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="text-[10px] font-medium">Patients</span>
                      <Users className="w-3.5 h-3.5 text-teal-600" />
                    </div>
                    <p className="text-base font-bold text-navy-900 mt-1 tabular-nums">
                      {patients.length}
                    </p>
                    <p className="text-[10px] text-emerald-600 font-semibold">+12.4% cohort</p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="text-[10px] font-medium">Collections</span>
                      <Activity className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <p className="text-base font-bold text-navy-900 mt-1 tabular-nums truncate">
                      {formatINR(stats.totalRev)}
                    </p>
                    <p className="text-[10px] text-emerald-600 font-semibold">INR Settled</p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="text-[10px] font-medium">Bed Capacity</span>
                      <Bed className="w-3.5 h-3.5 text-blue-600" />
                    </div>
                    <p className="text-base font-bold text-navy-900 mt-1 tabular-nums">
                      {stats.avail} Free
                    </p>
                    <p className="text-[10px] text-slate-500 font-medium">{stats.occRate}% occupied</p>
                  </div>
                </div>

                {/* Patient Activity Chart Preview */}
                <div className="p-3.5 rounded-xl border border-slate-200/80 bg-white">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-semibold text-ink-primary">Patient Activity</p>
                      <p className="text-[10px] text-slate-500">Outpatient & returning visits</p>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700">
                      Live Telemetry
                    </span>
                  </div>
                  <div className="h-[130px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={HISTORICAL_MONTHLY_TRENDS} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                        <defs>
                          <linearGradient id="heroArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0D9488" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                        <Area
                          type="monotone"
                          dataKey="returningPatients"
                          stroke="#0D9488"
                          strokeWidth={2}
                          fill="url(#heroArea)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Doctor Availability + Appointment Split Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Doctor Availability Widget */}
                  <div className="p-3 rounded-xl bg-slate-50/90 border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-ink-primary flex items-center gap-1.5">
                        <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
                        Doctors On Duty
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-700">
                        {doctors.filter((d) => d.status !== 'On Leave').length} Active
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {stats.onDutyDoctors.map((doc) => (
                        <div key={doc.id} className="flex items-center justify-between text-[11px]">
                          <span className="font-medium text-ink-primary truncate pr-2">{doc.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 shrink-0">
                            {doc.department}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Appointment Statistics Widget */}
                  <div className="p-3 rounded-xl bg-slate-50/90 border border-slate-200/80 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-ink-primary flex items-center gap-1.5">
                        <CalendarClock className="w-3.5 h-3.5 text-blue-600" />
                        Appointments
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">
                        {appointments.length} Total
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div className="bg-white rounded-lg p-2 border border-slate-200/70">
                        <p className="text-xs font-bold text-emerald-700">{stats.completedApts}</p>
                        <p className="text-[10px] text-slate-500">Completed</p>
                      </div>
                      <div className="bg-white rounded-lg p-2 border border-slate-200/70">
                        <p className="text-xs font-bold text-blue-600">{stats.upcomingApts}</p>
                        <p className="text-[10px] text-slate-500">Upcoming</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Subtle Floating Status Badge */}
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 shadow-lg absolute -bottom-4 -left-4"
            >
              
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
