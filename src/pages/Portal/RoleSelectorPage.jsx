import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Check,
  UserRound,
  ClipboardList,
  Stethoscope,
  Building2,
  Layers,
} from 'lucide-react';

import { useUser, ROLE_PROFILES } from '../../context/UserContext';
import { useHospital } from '../../context/HospitalContext';
import { WORKSPACES } from '../../config/workspaces';
import mednexusLogo from '../../assets/mednexus-logo.png';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';

const EASE = [0.22, 1, 0.36, 1];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.36, ease: EASE },
  },
};

const CARD_TREATMENTS = {
  doctor: {
    surface:
      'bg-gradient-to-br from-white via-white to-[#F1F8F7] border-[#DCEAE7] hover:border-[#147F80]/60 shadow-[0_4px_18px_-8px_rgba(20,127,128,0.12)] hover:shadow-[0_18px_38px_-14px_rgba(20,127,128,0.2)]',
    iconBox: 'bg-[#EAF5F3] border-[#C5E3DF] text-[#147F80]',
    category: 'text-[#147F80]',
    title: 'text-[#172B3A] group-hover:text-[#147F80]',
    desc: 'text-[#526577]',
    divider: 'bg-[#E8F1EF]',
    capIcon: 'text-[#147F80]',
    capText: 'text-[#334758]',
    footer: 'bg-[#F6FBFA] border-[#E8F1EF]',
    userName: 'text-[#172B3A]',
    userTitle: 'text-[#64748B]',
    cta: 'text-[#147F80]',
    dark: false,
  },
  patient: {
    surface:
      'bg-gradient-to-br from-[#FCFDFB] via-white to-[#F2F7F4] border-[#DFEBE4] hover:border-[#3D8263]/55 shadow-[0_4px_18px_-8px_rgba(47,111,83,0.09)] hover:shadow-[0_18px_38px_-14px_rgba(47,111,83,0.16)]',
    iconBox: 'bg-[#EDF6F0] border-[#CBE4D6] text-[#2F6F53]',
    category: 'text-[#2F6F53]',
    title: 'text-[#172B3A] group-hover:text-[#2F6F53]',
    desc: 'text-[#526577]',
    divider: 'bg-[#EAF2ED]',
    capIcon: 'text-[#2F6F53]',
    capText: 'text-[#334758]',
    footer: 'bg-[#F8FBF9] border-[#EAF2ED]',
    userName: 'text-[#172B3A]',
    userTitle: 'text-[#64748B]',
    cta: 'text-[#2F6F53]',
    dark: false,
  },
  admin: {
    surface:
      'bg-[#0F2433] border-[#1E3B4E] hover:border-[#2DD4BF]/55 shadow-[0_12px_32px_-12px_rgba(15,36,51,0.45)] hover:shadow-[0_20px_42px_-14px_rgba(15,36,51,0.58)]',
    iconBox: 'bg-[#173346] border-[#254961] text-[#5EEAD4]',
    category: 'text-[#5EEAD4]',
    title: 'text-white group-hover:text-[#5EEAD4]',
    desc: 'text-[#B9CAD8]',
    divider: 'bg-[#1E3A4D]',
    capIcon: 'text-[#5EEAD4]',
    capText: 'text-[#E2EDF5]',
    footer: 'bg-[#0C1D29] border-[#1E3A4D]',
    userName: 'text-white',
    userTitle: 'text-[#8DA4B7]',
    cta: 'text-[#5EEAD4]',
    dark: true,
  },
  receptionist: {
    surface:
      'bg-white border-[#E5EDF1] border-l-[3px] border-l-[#147F80] hover:border-[#147F80]/60 shadow-[0_4px_18px_-8px_rgba(23,43,58,0.08)] hover:shadow-[0_18px_38px_-14px_rgba(23,43,58,0.14)]',
    iconBox: 'bg-[#F1F6F8] border-[#DCE6EC] text-[#172B3A]',
    category: 'text-[#64748B]',
    title: 'text-[#172B3A] group-hover:text-[#147F80]',
    desc: 'text-[#526577]',
    divider: 'bg-[#EFF4F7]',
    capIcon: 'text-[#147F80]',
    capText: 'text-[#334758]',
    footer: 'bg-[#FAFBFC] border-[#EFF4F7]',
    userName: 'text-[#172B3A]',
    userTitle: 'text-[#64748B]',
    cta: 'text-[#147F80]',
    dark: false,
  },
};

const WORKFLOW_STORY = [
  {
    step: '01',
    role: 'patient',
    label: 'PATIENT',
    icon: UserRound,
    detail: 'Schedules appointments and accesses personal medical history, labs, and bills.',
  },
  {
    step: '02',
    role: 'receptionist',
    label: 'RECEPTIONIST',
    icon: ClipboardList,
    detail: 'Coordinates patient registration, check-in queues, OP visits, and bed allocation.',
  },
  {
    step: '03',
    role: 'doctor',
    label: 'DOCTOR',
    icon: Stethoscope,
    detail: 'Conducts clinical consultations, updates medical records, and issues prescriptions.',
  },
  {
    step: '04',
    role: 'admin',
    label: 'ADMINISTRATOR',
    icon: Building2,
    detail: 'Oversees hospital staff, ward capacity, laboratory, pharmacy, and analytics.',
  },
];

export default function RoleSelectorPage() {
  const navigate = useNavigate();
  const { switchRole, activeRole, isAuthenticated } = useUser();
  const { patients, doctors, beds, appointments } = useHospital();
  const shouldReduceMotion = useReducedMotion();

  const [legalModal, setLegalModal] = useState(null);

  const handleSelectRole = (role) => {
    switchRole(role);
    navigate(ROLE_PROFILES[role].homeRoute);
  };

  const getCardContextMeta = (role) => {
    if (role === 'doctor') {
      return `${doctors.length} Active Physicians · ${appointments.length} Appointments`;
    }
    if (role === 'patient') {
      return `${patients.length} Registered Records · Personal Care`;
    }
    if (role === 'admin') {
      const occupied = beds.filter((b) => b.status === 'Occupied').length;
      return `${beds.length} Managed Beds · ${occupied} Occupied`;
    }
    return 'Front Desk Queue · OP & IP Coordination';
  };

  const currentYear = Math.max(2026, new Date().getFullYear());

  return (
    <div className="relative min-h-screen portal-ambient-surface text-[#172B3A] flex flex-col overflow-x-hidden">
      {/* ================= MULTI-LAYERED AMBIENT ENVIRONMENT ================= */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute inset-0 portal-arch-grid" />
        <div className="absolute inset-0 portal-noise-overlay" />

        {/* Large soft teal radial light sources */}
        <div
          className="portal-glow-primary absolute -top-44 left-[6%] h-[560px] w-[660px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(20, 127, 128, 0.115) 0%, rgba(20, 127, 128, 0.04) 46%, transparent 72%)',
          }}
        />
        <div
          className="portal-glow-secondary absolute top-[14%] -right-32 h-[520px] w-[560px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(20, 127, 128, 0.085) 0%, rgba(23, 43, 58, 0.035) 50%, transparent 75%)',
          }}
        />
        <div
          className="absolute bottom-[-140px] left-[24%] h-[440px] w-[620px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(20, 127, 128, 0.06) 0%, transparent 70%)',
          }}
        />

        {/* Subtle flowing curved architectural lines representing healthcare connectivity */}
        <svg
          className="hidden md:block absolute inset-x-0 top-0 w-full h-[540px]"
          viewBox="0 0 1440 540"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M-80 185 C 280 95, 580 315, 960 195 C 1180 125, 1340 165, 1520 110"
            stroke="#147F80"
            strokeOpacity="0.11"
            strokeWidth="1"
          />
          <path
            d="M-60 250 C 310 170, 620 380, 1020 255 C 1220 195, 1360 235, 1510 185"
            stroke="#172B3A"
            strokeOpacity="0.06"
            strokeWidth="1"
            strokeDasharray="6 6"
            className="portal-curve-flow"
          />
        </svg>

        {/* Minimal architectural circles */}
        <div className="hidden lg:block absolute top-20 right-[6%] h-[380px] w-[380px] rounded-full border border-[#147F80]/[0.07]" />
        <div className="hidden lg:block absolute top-36 right-[10%] h-[250px] w-[250px] rounded-full border border-[#172B3A]/[0.05]" />
      </div>

      {/* ================= HEADER ================= */}
      <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E5EDF1]">
        <div className="max-w-[1240px] h-full mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group min-w-0">
            <img
              src={mednexusLogo}
              alt="MedNexus"
              className="w-9 h-9 rounded-lg object-cover ring-1 ring-[#E5EDF1] shrink-0"
            />
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-[16px] font-semibold tracking-[-0.025em] text-[#172B3A] group-hover:text-[#147F80] transition-colors">
                MedNexus
              </span>
              <span className="hidden sm:inline-block h-3.5 w-px bg-[#DCE5EA]" aria-hidden="true" />
              <span className="hidden sm:inline-block text-[12px] font-medium text-[#64748B] truncate">
                Hospital Management System
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center h-9 px-3 rounded-lg text-[12.5px] font-medium text-[#64748B] hover:text-[#172B3A] hover:bg-[#FAFBFC] transition-colors"
            >
              Sign In
            </Link>

            <Link
              to="/"
              className="group h-9 inline-flex items-center gap-2 px-3.5 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#147F80]/45 hover:bg-[#FAFBFC] text-[12.5px] font-medium text-[#172B3A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#147F80] transition-transform duration-200 group-hover:-translate-x-0.5" />
              <span>Back to Website</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <main className="relative z-10 flex-1 w-full max-w-[1240px] mx-auto px-5 sm:px-8">
        {/* PREMIUM HERO COMPOSITION */}
        <motion.section
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE }}
          className="pt-10 sm:pt-14 pb-10 sm:pb-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-9 lg:gap-10">
            {/* Editorial Copy */}
            <div className="lg:col-span-7 max-w-[650px]">
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#64748B] mb-4">
                <span className="text-[#172B3A]">MEDNEXUS</span>
                <span className="mx-2 text-[#147F80]">|</span>
                <span>HOSPITAL MANAGEMENT ECOSYSTEM</span>
              </p>

              <h1 className="text-[31px] sm:text-[42px] lg:text-[46px] leading-[1.12] tracking-[-0.032em] font-semibold text-[#172B3A]">
                Every role. Every patient. One{' '}
                <span className="text-[#147F80]">connected healthcare</span>{' '}
                experience.
              </h1>

              <p className="mt-4 max-w-[590px] text-[14.5px] sm:text-[15.5px] leading-[1.7] text-[#64748B]">
                An integrated hospital management ecosystem bringing clinical
                care, patient experiences and hospital operations together
                through one intelligent platform.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#147F80]">
                <span className="w-5 h-[1.5px] bg-[#147F80]" aria-hidden="true" />
                <span>FOUR CONNECTED WORKSPACES</span>
                <span className="text-[#CBD5E1] tracking-normal">·</span>
                <span className="text-[#64748B] tracking-[0.04em] font-medium normal-case text-[12px]">
                  Shared operational state across {patients.length} patients &amp; {beds.length} beds
                </span>
              </div>
            </div>

            {/* Healthcare Ecosystem Connectivity Visualization */}
            <div className="lg:col-span-5">
              <div className="relative rounded-[14px] border border-[#E5EDF1] bg-white p-5 shadow-[0_14px_40px_-16px_rgba(23,43,58,0.12)] overflow-hidden">
                {/* Connecting SVG Network Lines behind Role Nodes */}
                <svg
                  aria-hidden="true"
                  className="hidden sm:block pointer-events-none absolute inset-0 w-full h-full"
                  viewBox="0 0 420 260"
                  fill="none"
                >
                  <path
                    d="M110 88 C 165 88, 175 132, 210 132 C 245 132, 255 88, 310 88"
                    stroke="#147F80"
                    strokeOpacity="0.22"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    className="portal-curve-flow"
                  />
                  <path
                    d="M110 186 C 165 186, 175 132, 210 132 C 245 132, 255 186, 310 186"
                    stroke="#172B3A"
                    strokeOpacity="0.16"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    className="portal-curve-flow"
                  />
                </svg>

                {/* Visualization Header */}
                <div className="relative flex items-center justify-between pb-3.5 border-b border-[#F1F5F9]">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#147F80]" aria-hidden="true" />
                    <span className="text-[12px] font-semibold text-[#172B3A]">
                      Connected Role Architecture
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-[#147F80]">
                    Real-Time Sync
                  </span>
                </div>

                {/* 4 Interconnected Role Nodes */}
                <div className="relative mt-4 grid grid-cols-2 gap-3">
                  {[
                    {
                      role: 'doctor',
                      label: 'Doctor',
                      sub: 'Clinical Care',
                      icon: Stethoscope,
                      iconClass: 'bg-[#EAF5F3] text-[#147F80]',
                    },
                    {
                      role: 'patient',
                      label: 'Patient',
                      sub: 'Personal Health',
                      icon: UserRound,
                      iconClass: 'bg-[#EDF6F0] text-[#2F6F53]',
                    },
                    {
                      role: 'admin',
                      label: 'Administrator',
                      sub: 'Hospital Ops',
                      icon: Building2,
                      iconClass: 'bg-[#0F2433] text-[#5EEAD4]',
                    },
                    {
                      role: 'receptionist',
                      label: 'Receptionist',
                      sub: 'Front Desk',
                      icon: ClipboardList,
                      iconClass: 'bg-[#F1F6F8] text-[#172B3A]',
                    },
                  ].map((node) => {
                    const NodeIcon = node.icon;
                    return (
                      <button
                        key={node.role}
                        type="button"
                        onClick={() => handleSelectRole(node.role)}
                        className="group relative rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] hover:bg-white hover:border-[#147F80]/50 p-3 text-left transition-all duration-200 hover:shadow-[0_6px_16px_-8px_rgba(20,127,128,0.2)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${node.iconClass}`}
                          >
                            <NodeIcon className="w-4 h-4" strokeWidth={1.9} />
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#147F80] group-hover:translate-x-0.5 transition-all" />
                        </div>
                        <p className="mt-2.5 text-[12.5px] font-semibold text-[#172B3A] leading-tight">
                          {node.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#64748B] leading-tight">
                          {node.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Central Hub Strip */}
                <div className="relative mt-3.5 rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] px-3 py-2 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-[#172B3A]">
                    MedNexus Core State
                  </span>
                  <span className="text-[#64748B] tabular-nums">
                    {doctors.length} Doctors · {appointments.length} Appointments
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* FOUR WORKSPACE EXPERIENCES */}
        <section aria-label="Workspace Selection" className="pb-12 sm:pb-14">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            {WORKSPACES.map((ws) => {
              const Icon = ws.icon;
              const profile = ROLE_PROFILES[ws.role];
              const style = CARD_TREATMENTS[ws.role] || CARD_TREATMENTS.doctor;
              const isCurrentSession = isAuthenticated && activeRole === ws.role;

              return (
                <motion.button
                  key={ws.role}
                  type="button"
                  variants={cardVariants}
                  whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.996 }}
                  onClick={() => handleSelectRole(ws.role)}
                  aria-label={`Enter ${ws.name}`}
                  className={`group relative w-full rounded-[14px] border text-left flex flex-col justify-between overflow-hidden transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80] focus-visible:ring-offset-2 ${style.surface}`}
                >
                  <div className="p-6 sm:p-7 flex-1 flex flex-col">
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-[10px] border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-[1.04] ${style.iconBox}`}
                        >
                          <Icon className="w-[21px] h-[21px]" strokeWidth={1.85} />
                        </div>

                        <div className="min-w-0">
                          <p
                            className={`text-[10.5px] font-semibold tracking-[0.14em] uppercase ${style.category}`}
                          >
                            {ws.category}
                          </p>
                          <h2
                            className={`text-[20px] font-semibold tracking-[-0.025em] mt-0.5 truncate transition-colors ${style.title}`}
                          >
                            {ws.name}
                          </h2>
                        </div>
                      </div>

                      {isCurrentSession && (
                        <span
                          className={`text-[11px] font-semibold shrink-0 flex items-center gap-1.5 ${
                            style.dark ? 'text-[#5EEAD4]' : 'text-[#147F80]'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              style.dark ? 'bg-[#5EEAD4]' : 'bg-[#147F80]'
                            }`}
                          />
                          Current
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    <p
                      className={`mt-4 text-[13.5px] sm:text-[14px] leading-[1.65] ${style.desc}`}
                    >
                      {ws.description}
                    </p>

                    {/* Live Scope Context */}
                    <p
                      className={`mt-3 text-[11.5px] font-medium tabular-nums ${
                        style.dark ? 'text-[#8DA4B7]' : 'text-[#64748B]'
                      }`}
                    >
                      {getCardContextMeta(ws.role)}
                    </p>

                    <div className={`h-px my-5 ${style.divider}`} />

                    {/* Capabilities */}
                    <ul className="space-y-2.5">
                      {ws.highlights.map((item) => (
                        <li key={item} className="flex items-center gap-2.5">
                          <Check
                            className={`w-3.5 h-3.5 shrink-0 ${style.capIcon}`}
                            strokeWidth={2.4}
                          />
                          <span className={`text-[13px] font-medium ${style.capText}`}>
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Card Footer */}
                  <div
                    className={`px-6 sm:px-7 py-3.5 border-t flex items-center justify-between gap-3 ${style.footer}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={profile.name} size="sm" />
                      <div className="min-w-0">
                        <p className={`text-[12.5px] font-semibold truncate ${style.userName}`}>
                          {profile.name}
                        </p>
                        <p className={`text-[11px] truncate ${style.userTitle}`}>
                          {profile.title}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-[12.5px] font-semibold whitespace-nowrap shrink-0 ${style.cta}`}
                    >
                      <span>Enter Workspace</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        </section>

        {/* CONNECTED HEALTHCARE ECOSYSTEM STORYTELLING */}
        <section
          aria-label="Connected Healthcare Workflow"
          className="pb-12 sm:pb-16"
        >
          <div className="rounded-[14px] border border-[#E5EDF1] bg-white p-6 sm:p-8 shadow-[0_6px_24px_-12px_rgba(23,43,58,0.08)]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#F1F5F9]">
              <div className="max-w-[620px]">
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#147F80]">
                  INTERCONNECTED OPERATIONS
                </p>
                <h2 className="mt-1.5 text-[22px] sm:text-[26px] font-semibold tracking-[-0.025em] text-[#172B3A]">
                  Different responsibilities. One connected hospital.
                </h2>
              </div>
              <p className="text-[12.5px] text-[#64748B] max-w-[320px] leading-relaxed">
                Every patient touchpoint flows cleanly between front desk,
                physicians, hospital administrators, and the patient portal.
              </p>
            </div>

            {/* Horizontal Workflow: PATIENT → RECEPTIONIST → DOCTOR → ADMINISTRATOR */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-4 relative">
              {WORKFLOW_STORY.map((stage, idx) => {
                const StageIcon = stage.icon;
                return (
                  <div key={stage.role} className="relative flex items-stretch">
                    <button
                      type="button"
                      onClick={() => handleSelectRole(stage.role)}
                      className="group w-full rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] hover:bg-white hover:border-[#147F80]/50 p-4 text-left transition-all duration-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="w-9 h-9 rounded-lg border border-[#E5EDF1] bg-white text-[#147F80] flex items-center justify-center shrink-0 group-hover:bg-[#F0FDFA] group-hover:border-[#CCFBF1] transition-colors">
                            <StageIcon className="w-4 h-4" strokeWidth={1.85} />
                          </span>
                          <span className="text-[11px] font-semibold text-[#94A3B8] tabular-nums">
                            {stage.step}
                          </span>
                        </div>

                        <p className="mt-3.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#147F80]">
                          {stage.label}
                        </p>
                        <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[#64748B]">
                          {stage.detail}
                        </p>
                      </div>

                      <div className="mt-4 pt-2.5 border-t border-[#E5EDF1] flex items-center justify-between text-[11.5px] font-medium text-[#172B3A]">
                        <span>Open Portal</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#147F80] transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </button>

                    {idx < WORKFLOW_STORY.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="hidden lg:flex items-center justify-center -mr-2.5 ml-1.5 shrink-0 z-10"
                      >
                        <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* ================= COMPACT FOOTER ================= */}
      <footer className="relative z-10 border-t border-[#E5EDF1] bg-white">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <img
                src={mednexusLogo}
                alt="MedNexus"
                className="w-6 h-6 rounded-md object-cover ring-1 ring-[#E5EDF1]"
              />
              <span className="text-[13px] font-semibold text-[#172B3A]">
                MedNexus
              </span>
            </div>
            <span className="text-[#CBD5E1] hidden sm:inline">|</span>
            <p className="text-[12px] text-[#64748B]">
              Integrated hospital operations, clinical care, and patient coordination.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[#64748B]">
            <Link to="/" className="hover:text-[#172B3A] transition-colors">
              Website
            </Link>
            <Link to="/login" className="hover:text-[#172B3A] transition-colors">
              Sign In
            </Link>
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-[#172B3A] transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-[#172B3A] transition-colors"
            >
              Terms &amp; Conditions
            </button>
            <span className="text-[#94A3B8]">
              Copyright © {currentYear} MedNexus.
            </span>
          </div>
        </div>
      </footer>

      {/* ================= LEGAL MODAL ================= */}
      <Modal
        isOpen={Boolean(legalModal)}
        onClose={() => setLegalModal(null)}
        title={
          legalModal === 'privacy'
            ? 'Privacy Policy — MedNexus Demo'
            : 'Terms & Conditions — MedNexus Demo'
        }
        size="md"
        footer={
          <button
            type="button"
            onClick={() => setLegalModal(null)}
            className="rounded-lg bg-[#172B3A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#147F80] transition-colors"
          >
            Close
          </button>
        }
      >
        <div className="space-y-4 text-xs leading-6 text-[#64748B]">
          {legalModal === 'privacy' ? (
            <>
              <p>
                MedNexus is a frontend healthcare SaaS demonstration platform.
                All patient, doctor, clinical, laboratory, and billing records
                displayed across workspaces are curated fictional datasets.
              </p>
              <p>
                No data is transmitted to external servers or third-party APIs.
                Session changes remain inside browser memory/session storage and
                must not be used for real protected health information.
              </p>
            </>
          ) : (
            <>
              <p>
                This MedNexus application demonstrates connected hospital
                workflows across Doctor, Patient, Administrator, and Receptionist
                workspaces.
              </p>
              <p>
                It is intended solely for software evaluation and UI/UX
                demonstration, and is not certified for live clinical care.
              </p>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
