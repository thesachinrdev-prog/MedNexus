import React, { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import { motion, AnimatePresence } from 'framer-motion';

import {
  Bed,
  CheckCircle2,
  UserCheck,
  Clock,
  Wrench,
  UserPlus,
  ExternalLink,
  ArrowUpRight,
  Activity,
  Search,
  X,
  ChevronRight,
  Stethoscope,
  Building2,
  LayoutGrid,
  CircleDot,
  BedDouble,
  Info,
  ArrowRight,
} from 'lucide-react';

import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { formatINR } from '../../utils/formatters';


// =====================================================
// CONFIGURATION
// =====================================================

const WARDS = [
  'All',
  'General Ward',
  'ICU',
  'Private Ward',
  'Semi-Private Ward',
  'Emergency Ward',
];

const WARD_META = {
  'General Ward': {
    code: 'WING-A',
    floor: 'Level 2 · East Wing',
    nurseStation: 'Station 2A',
    focus: 'Multi-specialty inpatient recovery',
  },
  ICU: {
    code: 'ICU-01',
    floor: 'Level 3 · Critical Care Block',
    nurseStation: 'Central Telemetry Desk',
    focus: '24x7 ventilated & cardiac monitoring',
  },
  'Private Ward': {
    code: 'PRV-B',
    floor: 'Level 4 · Suite Wing',
    nurseStation: 'Station 4B',
    focus: 'Single-occupancy clinical suites',
  },
  'Semi-Private Ward': {
    code: 'SPW-C',
    floor: 'Level 2 · West Wing',
    nurseStation: 'Station 2C',
    focus: 'Dual-bay step-down care rooms',
  },
  'Emergency Ward': {
    code: 'ER-STAT',
    floor: 'Ground Level · Trauma Bay',
    nurseStation: 'Triage Command',
    focus: 'Rapid stabilization & acute observation',
  },
};


const BED_STATUS = {
  Available: {
    dot: 'bg-[#16A37A]',
    background: 'bg-[#ECFDF5]/55',
    border: 'border-[#A7F3D0]',
    text: 'text-[#16A37A]',
    hover: 'hover:border-[#16A37A]/60 hover:bg-[#ECFDF5]/85',
  },

  Occupied: {
    dot: 'bg-[#DC5555]',
    background: 'bg-[#FEF2F2]/60',
    border: 'border-[#FECACA]',
    text: 'text-[#DC5555]',
    hover: 'hover:border-[#DC5555]/60 hover:bg-[#FEF2F2]/90',
  },

  Reserved: {
    dot: 'bg-[#E5A23C]',
    background: 'bg-[#FFFBEB]/65',
    border: 'border-[#FDE68A]',
    text: 'text-[#D99A35]',
    hover: 'hover:border-[#E5A23C]/70 hover:bg-[#FFFBEB]/95',
  },

  Maintenance: {
    dot: 'bg-[#64748B]',
    background: 'bg-[#F1F6F9]',
    border: 'border-[#CBD5E1]',
    text: 'text-[#64748B]',
    hover: 'hover:border-[#94A3B8]',
  },
};


const FILTER_STATUSES = [
  'All',
  'Available',
  'Occupied',
  'Reserved',
  'Maintenance',
];


const containerVariants = {
  hidden: { opacity: 0 },

  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.065,
      delayChildren: 0.08,
    },
  },
};


const itemVariants = {
  hidden: {
    opacity: 0,
    y: 16,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};


const panelVariants = {
  hidden: {
    opacity: 0,
    y: 14,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};


// =====================================================
// MAIN COMPONENT
// =====================================================

export default function BedManagementPage() {

  const navigate = useNavigate();
  const location = useLocation();
  const ipBase = location.pathname.startsWith('/receptionist')
    ? '/receptionist/ip'
    : location.pathname.startsWith('/admin')
      ? '/admin/ip-management'
      : '/ip-management';

  const {
    beds,
    patients,
    doctors,
    departments,
    getPatientById,
    admitPatient,
    updateBedStatus,
  } = useHospital();


  const [wardFilter, setWardFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [bedSearch, setBedSearch] = useState('');
  const [selectedBed, setSelectedBed] = useState(null);

  const [allocMode, setAllocMode] = useState(false);
  const [allocPatientId, setAllocPatientId] = useState('');
  const [allocDoctorId, setAllocDoctorId] = useState('');
  const [allocReason, setAllocReason] = useState('');


  // ===================================================
  // ELIGIBLE PATIENTS
  // ===================================================

  const eligiblePatients = useMemo(
    () => patients.filter((p) => p.status !== 'Admitted'),
    [patients]
  );


  // ===================================================
  // SUMMARY
  // ===================================================

  const summary = useMemo(() => {

    const total = beds.length;

    const available = beds.filter(
      (b) => b.status === 'Available'
    ).length;

    const occupied = beds.filter(
      (b) => b.status === 'Occupied'
    ).length;

    const reserved = beds.filter(
      (b) => b.status === 'Reserved'
    ).length;

    const maintenance = beds.filter(
      (b) => b.status === 'Maintenance'
    ).length;

    return {
      total,
      available,
      occupied,
      reserved,
      maintenance,

      occupancyRate: total
        ? Math.round((occupied / total) * 100)
        : 0,
    };

  }, [beds]);


  // ===================================================
  // GROUPED BEDS
  // ===================================================

  const groupedBeds = useMemo(() => {

    const visibleWards =
      wardFilter === 'All'
        ? WARDS.slice(1)
        : [wardFilter];

    return visibleWards
      .map((ward) => {

        const allWardBeds = beds.filter(
          (b) => b.ward === ward
        );

        const q = bedSearch.trim().toLowerCase();

        const filteredBeds = allWardBeds.filter((b) => {
          const matchesStatus =
            statusFilter === 'All' || b.status === statusFilter;
          if (!matchesStatus) return false;
          if (!q) return true;
          const patient = b.assignedPatientId
            ? getPatientById(b.assignedPatientId)
            : null;
          return (
            String(b.bedNumber || '').toLowerCase().includes(q) ||
            String(b.roomNumber || '').toLowerCase().includes(q) ||
            String(patient?.fullName || '').toLowerCase().includes(q)
          );
        });

        const available = allWardBeds.filter(
          (b) => b.status === 'Available'
        ).length;

        const occupied = allWardBeds.filter(
          (b) => b.status === 'Occupied'
        ).length;

        return {
          ward,
          beds: filteredBeds,
          total: allWardBeds.length,
          available,
          occupied,

          rate: allWardBeds.length
            ? Math.round(
                (occupied / allWardBeds.length) * 100
              )
            : 0,
        };

      })
      .filter((g) => g.beds.length > 0);

  }, [beds, wardFilter, statusFilter, bedSearch, getPatientById]);


  // ===================================================
  // BED MODAL
  // ===================================================

  const openBedModal = (bed) => {

    setSelectedBed(bed);
    setAllocMode(false);

    setAllocPatientId(
      eligiblePatients[0]?.id || ''
    );

    setAllocDoctorId(
      doctors[0]?.id || ''
    );

    setAllocReason('');

  };


  // ===================================================
  // ADMISSION
  // ===================================================

  const handleAllocateBed = (e) => {

    e.preventDefault();

    if (
      !selectedBed ||
      !allocPatientId ||
      !allocDoctorId
    ) return;

    const doc = doctors.find(
      (d) => d.id === allocDoctorId
    );

    const created = admitPatient({

      patientId: allocPatientId,

      doctorId: allocDoctorId,

      department:
        doc?.department ||
        departments[0]?.name ||
        'General Medicine',

      bedId: selectedBed.id,

      admissionDate: dayjs().format('YYYY-MM-DD'),

      expectedDischargeDate:
        dayjs().add(3, 'day').format('YYYY-MM-DD'),

      admissionReason:
        allocReason ||
        'Direct Bed Allocation Admission',

      diagnosis: 'Under Clinical Evaluation',

      status: 'Admitted',

      notes: 'Admitted via Bed Management console.',

    });

    if (created) {
      setSelectedBed(null);
      setAllocMode(false);
    }

  };


  // ===================================================
  // STATUS UPDATE
  // ===================================================

  const handleStatusUpdate = (status) => {

    if (!selectedBed) return;

    updateBedStatus(selectedBed.id, status);

    setSelectedBed(null);

  };


  // ===================================================
  // RENDER
  // ===================================================

  return (

    <div className="space-y-6 pb-8">

      {/* =============================================
          PAGE HEADER
      ============================================= */}

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >

        <PageHeader
          title="Bed & Ward Management"
          subtitle="A centralized view of inpatient capacity, ward operations and real-time bed allocation."
        />

      </motion.div>


      {/* =============================================
          KPI CARDS
      ============================================= */}

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"
      >

        {[
          {
            title: 'Total Beds',
            value: summary.total,
            change: '05 Wards',
            comparison: 'Hospital capacity',
            icon: Bed,
            accentColor: 'navy',
          },

          {
            title: 'Available Beds',
            value: summary.available,
            change: `${summary.total ? Math.round((summary.available / summary.total) * 100) : 0}%`,
            comparison: 'Ready for admission',
            icon: CheckCircle2,
            accentColor: 'emerald',
          },

          {
            title: 'Occupied Beds',
            value: summary.occupied,
            change: `${summary.occupancyRate}%`,
            comparison: 'Current occupancy',
            icon: UserCheck,
            accentColor: 'rose',
          },

          {
            title: 'Reserved Beds',
            value: summary.reserved,
            change: 'Pending',
            comparison: 'Scheduled admissions',
            icon: Clock,
            accentColor: 'amber',
          },

          {
            title: 'Maintenance',
            value: summary.maintenance,
            change: 'Offline',
            comparison: 'Temporarily unavailable',
            icon: Wrench,
            accentColor: 'navy',
          },
        ].map((card) => (

          <motion.div
            key={card.title}
            variants={itemVariants}
          >

            <KpiCard {...card} />

          </motion.div>

        ))}

      </motion.div>


      {/* =============================================
          OCCUPANCY OVERVIEW
      ============================================= */}

      <motion.section
        variants={panelVariants}
        initial="hidden"
        animate="visible"
        className="relative overflow-hidden bg-white border border-[#E5EDF1] rounded-[14px] p-5 shadow-[0_1px_2px_rgba(23,43,58,0.03)]"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-[12px] bg-[#F0FDFA] border border-[#CCFBF1] flex items-center justify-center shrink-0">
              <Activity size={20} className="text-[#147F80]" />
            </div>

            <div>
              <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[#172B3A]">
                Hospital Occupancy Overview
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Live capacity distribution across {summary.total} beds in {WARDS.length - 1} clinical wards.
              </p>
            </div>
          </div>

          <div className="w-full lg:max-w-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                Capacity Utilization ({summary.occupied}/{summary.total})
              </span>
              <span className="text-sm font-semibold text-[#147F80] tabular-nums">
                {summary.occupancyRate}% Occupied
              </span>
            </div>

            <div className="h-3 rounded-full bg-[#F1F6F9] border border-[#E5EDF1] overflow-hidden flex">
              {summary.occupied > 0 && (
                <div
                  className="h-full bg-[#DC5555] transition-all duration-500"
                  style={{ width: `${(summary.occupied / Math.max(1, summary.total)) * 100}%` }}
                  title={`${summary.occupied} Occupied`}
                />
              )}
              {summary.reserved > 0 && (
                <div
                  className="h-full bg-[#E5A23C] transition-all duration-500"
                  style={{ width: `${(summary.reserved / Math.max(1, summary.total)) * 100}%` }}
                  title={`${summary.reserved} Reserved`}
                />
              )}
              {summary.maintenance > 0 && (
                <div
                  className="h-full bg-[#94A3B8] transition-all duration-500"
                  style={{ width: `${(summary.maintenance / Math.max(1, summary.total)) * 100}%` }}
                  title={`${summary.maintenance} Maintenance`}
                />
              )}
              {summary.available > 0 && (
                <div
                  className="h-full bg-[#16A37A] transition-all duration-500"
                  style={{ width: `${(summary.available / Math.max(1, summary.total)) * 100}%` }}
                  title={`${summary.available} Available`}
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-2.5 text-[11px] text-[#64748B]">
              <div className="flex flex-wrap items-center gap-3.5">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#DC5555]" />
                  <strong className="font-semibold text-[#172B3A] tabular-nums">{summary.occupied}</strong> Occupied
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#E5A23C]" />
                  <strong className="font-semibold text-[#172B3A] tabular-nums">{summary.reserved}</strong> Reserved
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#94A3B8]" />
                  <strong className="font-semibold text-[#172B3A] tabular-nums">{summary.maintenance}</strong> Maint.
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#16A37A]" />
                  <strong className="font-semibold text-[#172B3A] tabular-nums">{summary.available}</strong> Available
                </span>
              </div>
              <span className="font-medium text-[#172B3A] tabular-nums">
                {summary.total} Total Capacity
              </span>
            </div>
          </div>
        </div>
      </motion.section>


      {/* =============================================
          WARD FILTERS
      ============================================= */}

      <motion.section
        variants={panelVariants}
        initial="hidden"
        animate="visible"
        className="bg-white rounded-[14px] border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <LayoutGrid size={15} className="text-[#147F80]" />
              <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#172B3A]">
                Ward Directory
              </h3>
              <span className="text-[11px] text-[#64748B]">
                · {WARDS.length - 1} active units
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {WARDS.map((ward) => {
                const count =
                  ward === 'All'
                    ? beds.length
                    : beds.filter((b) => b.ward === ward).length;
                const active = wardFilter === ward;
                return (
                  <button
                    key={ward}
                    type="button"
                    onClick={() => setWardFilter(ward)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-[#147F80] text-white border-[#147F80] shadow-sm'
                        : 'bg-[#F7F9FB] text-[#64748B] border-[#E5EDF1] hover:bg-[#F0FDFA] hover:text-[#147F80] hover:border-[#CCFBF1]'
                    }`}
                  >
                    <span>{ward}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold tabular-nums ${
                        active ? 'bg-white/20 text-white' : 'bg-white text-[#172B3A] border border-[#E5EDF1]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative">
              <Search
                size={14}
                className="text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="text"
                value={bedSearch}
                onChange={(e) => setBedSearch(e.target.value)}
                placeholder="Search bed, room or patient..."
                aria-label="Search beds or patients"
                className="w-full sm:w-56 h-9 pl-8.5 pr-7 text-xs bg-[#F7F9FB] border border-[#E5EDF1] rounded-lg text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#147F80]"
              />
              {bedSearch && (
                <button
                  type="button"
                  onClick={() => setBedSearch('')}
                  aria-label="Clear bed search"
                  className="p-0.5 text-[#94A3B8] hover:text-[#172B3A] absolute right-2 top-1/2 -translate-y-1/2"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <CircleDot size={14} className="text-[#147F80] shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by bed status"
                className="h-9 min-w-[165px] px-3 text-xs font-medium text-[#172B3A] bg-[#F7F9FB] border border-[#E5EDF1] rounded-lg outline-none focus:bg-white focus:border-[#147F80] transition-colors"
              >
                {FILTER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status === 'All' ? 'All Bed Statuses' : status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </motion.section>


      {/* =============================================
          WARD SECTIONS
      ============================================= */}

      <div className="space-y-6">

        <AnimatePresence mode="popLayout">

          {groupedBeds.map((group) => (

            <motion.section
              key={group.ward}
              layout
              variants={panelVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, y: 12 }}
              className="
                bg-white rounded-xl
                border border-slate-200
                shadow-sm overflow-hidden
              "
            >

              {/* ARCHITECTURAL WARD HEADER */}
              {(() => {
                const meta = WARD_META[group.ward] || {
                  code: 'WARD',
                  floor: 'Hospital Wing',
                  nurseStation: 'Nursing Station',
                  focus: 'Inpatient clinical care unit',
                };
                return (
                  <div className="relative overflow-hidden bg-[#0F2433] border-b border-[#1E3A4C] px-5 py-4 sm:px-6">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[radial-gradient(circle,rgba(20,127,128,0.28),transparent_70%)]"
                    />
                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-mono font-semibold uppercase tracking-[0.08em] text-[#5EEAD4]">
                            <Building2 size={12} />
                            {meta.code}
                          </span>
                          <span className="text-[11px] font-medium text-[#94A3B8]">
                            {meta.floor} · {meta.nurseStation}
                          </span>
                        </div>
                        <h2 className="text-lg sm:text-xl font-semibold tracking-[-0.015em] text-white">
                          {group.ward}
                        </h2>
                        <p className="text-xs text-[#CBD5E1] mt-0.5">
                          {meta.focus} · {group.available} available · {group.occupied} occupied
                        </p>
                      </div>

                      <div className="flex items-center gap-4 self-start sm:self-center">
                        <div className="px-3.5 py-2 rounded-xl bg-white/[0.06] border border-white/10 text-right">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8]">
                            Ward Occupancy
                          </p>
                          <p className="text-xl font-semibold text-white tabular-nums mt-0.5">
                            {group.rate}%
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}


              {/* WARD CAPACITY */}

              <div className="
                px-5 py-3
                border-b border-slate-100
                flex items-center justify-between
                gap-3 flex-wrap
              ">

                <div className="flex items-center gap-4">

                  <div>

                    <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                      Total capacity
                    </p>

                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {group.total} Beds
                    </p>

                  </div>

                  <div className="w-px h-7 bg-slate-200" />

                  <div>

                    <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                      Daily tariff
                    </p>

                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {formatINR(group.beds[0]?.dailyRate || 0)}
                    </p>

                  </div>

                </div>


                <div className="flex items-center gap-3">

                  {Object.entries(BED_STATUS).map(
                    ([status, style]) => (

                      <div
                        key={status}
                        className="flex items-center gap-1.5"
                      >

                        <span className={`
                          w-1.5 h-1.5 rounded-full
                          ${style.dot}
                        `} />

                        <span className="
                          hidden sm:inline
                          text-[9px] font-medium
                          text-slate-500
                        ">
                          {status}
                        </span>

                      </div>

                    )
                  )}

                </div>

              </div>


              {/* BED GRID */}

              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="
                  grid grid-cols-1
                  sm:grid-cols-2
                  md:grid-cols-3
                  lg:grid-cols-4
                  xl:grid-cols-5
                  gap-3 p-4
                "
              >

                {group.beds.map((bed) => {

                  const patient = bed.assignedPatientId
                    ? getPatientById(bed.assignedPatientId)
                    : null;

                  const style =
                    BED_STATUS[bed.status] ||
                    BED_STATUS.Available;


                  return (

                    <motion.button
                      key={bed.id}
                      variants={itemVariants}
                      layout
                      type="button"
                      onClick={() => openBedModal(bed)}
                      whileHover={{
                        y: -4,
                        transition: { duration: 0.2 },
                      }}
                      whileTap={{ scale: 0.98 }}
                      className={`
                        group relative
                        min-h-[138px]
                        p-3.5 rounded-xl
                        border ${style.border}
                        ${style.background}
                        ${style.hover}
                        text-left
                        flex flex-col justify-between
                        transition-colors duration-200
                        hover:shadow-md
                      `}
                    >

                      <div className="
                        flex items-start
                        justify-between gap-2
                      ">

                        <div>

                          <p className="
                            text-[9px] uppercase
                            tracking-wider
                            font-semibold text-slate-400
                          ">
                            Bed identification
                          </p>

                          <h3 className="
                            text-sm font-bold
                            text-slate-900
                            font-mono mt-1
                          ">
                            {bed.bedNumber}
                          </h3>

                          <p className="
                            text-[10px]
                            text-slate-500 mt-0.5
                          ">
                            Room {bed.roomNumber}
                          </p>

                        </div>


                        <div className="
                          w-8 h-8 rounded-lg
                          bg-white/80
                          border border-white
                          flex items-center justify-center
                        ">

                          <BedDouble
                            size={16}
                            className={style.text}
                          />

                        </div>

                      </div>


                      <div className="
                        mt-3 pt-2.5
                        border-t border-black/[0.06]
                      ">

                        {patient ? (

                          <div className="
                            flex items-center
                            justify-between gap-2
                          ">

                            <div className="min-w-0">

                              <p className="
                                text-xs font-bold
                                text-slate-800 truncate
                              ">
                                {patient.fullName}
                              </p>

                              <p className="
                                text-[10px]
                                text-slate-500
                                font-mono mt-0.5
                              ">
                                {bed.admissionId || bed.assignedPatientId}
                              </p>

                            </div>

                            <ArrowUpRight
                              size={14}
                              className="
                                shrink-0 text-[#147F80]
                                opacity-0
                                group-hover:opacity-100
                                transition-opacity
                              "
                            />

                          </div>

                        ) : (

                          <div className="
                            flex items-center
                            justify-between gap-2
                          ">

                            <div className="
                              flex items-center gap-1.5
                            ">

                              <span className={`
                                w-1.5 h-1.5 rounded-full
                                ${style.dot}
                              `} />

                              <span className="
                                text-[10px]
                                font-semibold
                                text-slate-600
                              ">
                                {bed.status === 'Available'
                                  ? 'Ready for allocation'
                                  : bed.status === 'Reserved'
                                  ? 'Admission reserved'
                                  : 'Under maintenance'}
                              </span>

                            </div>

                            <ArrowUpRight
                              size={13}
                              className="
                                text-[#147F80]
                                opacity-0
                                group-hover:opacity-100
                                transition-opacity
                              "
                            />

                          </div>

                        )}

                      </div>

                    </motion.button>

                  );

                })}

              </motion.div>

            </motion.section>

          ))}

        </AnimatePresence>


        {/* EMPTY STATE */}

        {groupedBeds.length === 0 && (

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="
              bg-white border border-slate-200
              rounded-xl py-16 px-5
              flex flex-col items-center
              text-center
            "
          >

            <div className="
              w-12 h-12 rounded-xl
              bg-teal-50
              flex items-center justify-center mb-4
            ">

              <Search
                size={21}
                className="text-[#147F80]"
              />

            </div>

            <h3 className="
              text-sm font-bold text-slate-900
            ">
              No matching beds found
            </h3>

            <p className="
              text-xs text-slate-500
              mt-1.5 max-w-xs leading-relaxed
            ">
              No beds match your current ward and status filters.
              Adjust the filters to explore other beds.
            </p>

            <button
              type="button"
              onClick={() => {
                setWardFilter('All');
                setStatusFilter('All');
                setBedSearch('');
              }}
              className="
                mt-4 px-4 py-2
                rounded-lg bg-[#147F80]
                text-white text-xs font-semibold
                hover:bg-[#0F6B6C] transition-colors
              "
            >
              Reset filters
            </button>

          </motion.div>

        )}

      </div>


      {/* =============================================
          BED DETAIL MODAL
      ============================================= */}

      <Modal
        isOpen={Boolean(selectedBed)}
        onClose={() => setSelectedBed(null)}
        title={`Bed ${selectedBed?.bedNumber || ''}`}
        subtitle={`${selectedBed?.ward || ''} · Room ${selectedBed?.roomNumber || ''}`}
        size="md"
        footer={

          <div className="
            flex items-center
            justify-between w-full
          ">

            <span className="
              text-[10px] font-semibold
              tracking-wider text-slate-400
            ">
              BED MANAGEMENT
            </span>

            <button
              type="button"
              onClick={() => setSelectedBed(null)}
              className="
                px-4 py-2 rounded-lg
                border border-slate-200
                text-xs font-semibold
                text-slate-600
                hover:bg-slate-50
              "
            >
              Close
            </button>

          </div>

        }
      >

        {selectedBed && (

          <div className="space-y-5">


            {/* BED INFORMATION */}

            <div className="
              relative overflow-hidden
              rounded-xl border border-teal-100
              bg-gradient-to-br
              from-teal-50 to-white
              p-4
            ">

              <div className="
                flex items-center
                justify-between
              ">

                <div>

                  <p className="
                    text-[10px] uppercase
                    tracking-wider
                    font-semibold text-[#147F80]
                  ">
                    Bed identification
                  </p>

                  <h3 className="
                    text-2xl font-bold
                    text-[#172B3A]
                    font-mono mt-1
                  ">
                    {selectedBed.bedNumber}
                  </h3>

                  <p className="
                    text-xs text-slate-500 mt-1
                  ">
                    {selectedBed.ward} · Room {selectedBed.roomNumber}
                  </p>

                </div>

                <div className="text-right">

                  <p className="
                    text-[10px] uppercase
                    tracking-wider
                    font-semibold text-slate-400
                  ">
                    Daily tariff
                  </p>

                  <p className="
                    text-xl font-bold
                    text-blue-900 mt-1
                  ">
                    {formatINR(selectedBed.dailyRate || 0)}
                  </p>

                </div>

              </div>


              <div className="
                flex items-center
                justify-between mt-4 pt-3
                border-t border-blue-100
              ">

                <span className="
                  text-xs font-medium
                  text-slate-500
                ">
                  Current bed status
                </span>

                <Badge status={selectedBed.status} />

              </div>

            </div>


            {/* OCCUPIED BED */}

            {selectedBed.status === 'Occupied' &&
              selectedBed.assignedPatientId && (

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="
                  rounded-xl border border-rose-200
                  bg-rose-50/50 p-4 space-y-3
                "
              >

                <div className="
                  flex items-center
                  justify-between
                ">

                  <div className="
                    flex items-center gap-2
                  ">

                    <UserCheck
                      size={15}
                      className="text-rose-600"
                    />

                    <h4 className="
                      text-xs font-bold text-slate-800
                    ">
                      Current Inpatient
                    </h4>

                  </div>

                  <span className="
                    text-[9px] font-bold
                    uppercase tracking-wider
                    text-rose-600
                  ">
                    Active admission
                  </span>

                </div>


                <div>

                  <p className="
                    text-sm font-bold text-slate-900
                  ">
                    {getPatientById(
                      selectedBed.assignedPatientId
                    )?.fullName || 'Patient information unavailable'}
                  </p>

                  <p className="
                    text-[10px] font-mono
                    text-slate-500 mt-1
                  ">
                    Patient ID: {selectedBed.assignedPatientId}
                  </p>

                </div>


                <div className="flex flex-wrap gap-2 pt-2">

                  {selectedBed.admissionId && (

                    <button
                      type="button"
                      onClick={() => {

                        const id = selectedBed.admissionId;

                        setSelectedBed(null);

                        navigate(`${ipBase}/${id}`);

                      }}
                      className="
                        inline-flex items-center gap-2
                        px-3 py-2 rounded-lg
                        bg-white border border-slate-200
                        text-xs font-semibold
                        text-blue-800
                        hover:bg-blue-50
                        transition-colors
                      "
                    >

                      View Admission

                      <ExternalLink size={13} />

                    </button>

                  )}

                  <button
                    type="button"
                    onClick={() => handleStatusUpdate('Available')}
                    className="
                      px-3 py-2 rounded-lg
                      bg-rose-600 text-white
                      text-xs font-semibold
                      hover:bg-rose-700
                      transition-colors
                    "
                  >
                    Release Bed
                  </button>

                </div>

              </motion.div>

            )}


            {/* ALLOCATION */}

            {(selectedBed.status === 'Available' ||
              selectedBed.status === 'Reserved') &&
              !allocMode && (

              <div className="space-y-3">

                <div>

                  <h4 className="
                    text-xs font-bold text-slate-900
                  ">
                    Bed Allocation
                  </h4>

                  <p className="
                    text-[11px] text-slate-500 mt-1
                  ">
                    Assign this bed to a patient and initiate an inpatient admission.
                  </p>

                </div>


                <button
                  type="button"
                  onClick={() => setAllocMode(true)}
                  className="
                    w-full group
                    flex items-center
                    justify-between
                    p-3.5 rounded-xl
                    border border-teal-100
                    bg-teal-50/50
                    hover:bg-teal-50
                    hover:border-teal-300
                    transition-all duration-200
                  "
                >

                  <div className="
                    flex items-center gap-3
                  ">

                    <div className="
                      w-10 h-10 rounded-lg
                      bg-[#147F80]
                      flex items-center
                      justify-center
                    ">

                      <UserPlus
                        size={17}
                        className="text-white"
                      />

                    </div>

                    <div className="text-left">

                      <p className="
                        text-xs font-bold
                        text-blue-950
                      ">
                        Allocate Bed
                      </p>

                      <p className="
                        text-[10px] text-slate-500 mt-0.5
                      ">
                        Start a new patient admission
                      </p>

                    </div>

                  </div>

                  <ChevronRight
                    size={17}
                    className="
                      text-blue-500
                      group-hover:translate-x-1
                      transition-transform
                    "
                  />

                </button>

              </div>

            )}


            {/* ADMISSION FORM */}

            <AnimatePresence>

              {allocMode && (

                <motion.form
                  initial={{
                    opacity: 0,
                    height: 0,
                    y: 10,
                  }}
                  animate={{
                    opacity: 1,
                    height: 'auto',
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    height: 0,
                    y: 10,
                  }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleAllocateBed}
                  className="
                    overflow-hidden
                    rounded-xl border border-blue-100
                    bg-white p-4 space-y-4
                  "
                >

                  <div className="
                    flex items-start
                    justify-between
                  ">

                    <div>

                      <h4 className="
                        text-sm font-bold
                        text-blue-950
                      ">
                        New Inpatient Admission
                      </h4>

                      <p className="
                        text-[10px]
                        text-slate-500 mt-1
                      ">
                        Enter the admission details below.
                      </p>

                    </div>

                    <button
                      type="button"
                      onClick={() => setAllocMode(false)}
                      className="
                        p-1.5 rounded-lg
                        hover:bg-slate-100
                      "
                    >

                      <X size={15} />

                    </button>

                  </div>


                  {/* PATIENT */}

                  <div>

                    <label className="
                      block text-[11px]
                      font-semibold text-slate-700
                      mb-1.5
                    ">
                      Select Patient
                    </label>

                    <select
                      required
                      value={allocPatientId}
                      onChange={(e) =>
                        setAllocPatientId(e.target.value)
                      }
                      disabled={eligiblePatients.length === 0}
                      className="
                        w-full px-3 py-2.5
                        text-xs text-slate-700
                        bg-slate-50
                        border border-slate-200
                        rounded-lg outline-none
                        focus:bg-white
                        focus:border-[#147F80]
                        focus:ring-2 focus:ring-[#147F80]/15
                      "
                    >

                      <option value="">
                        Select a patient
                      </option>

                      {eligiblePatients.map((p) => (

                        <option key={p.id} value={p.id}>
                          {p.fullName} ({p.id})
                        </option>

                      ))}

                    </select>

                    {eligiblePatients.length === 0 && (

                      <p className="
                        text-[10px]
                        text-rose-600 mt-1
                      ">
                        No eligible patients available.
                      </p>

                    )}

                  </div>


                  {/* DOCTOR */}

                  <div>

                    <label className="
                      block text-[11px]
                      font-semibold text-slate-700
                      mb-1.5
                    ">
                      Attending Doctor
                    </label>

                    <select
                      required
                      value={allocDoctorId}
                      onChange={(e) =>
                        setAllocDoctorId(e.target.value)
                      }
                      disabled={doctors.length === 0}
                      className="
                        w-full px-3 py-2.5
                        text-xs text-slate-700
                        bg-slate-50
                        border border-slate-200
                        rounded-lg outline-none
                        focus:bg-white
                        focus:border-[#147F80]
                        focus:ring-2 focus:ring-[#147F80]/15
                      "
                    >

                      <option value="">
                        Select attending doctor
                      </option>

                      {doctors.map((d) => (

                        <option key={d.id} value={d.id}>
                          {d.name} ({d.department})
                        </option>

                      ))}

                    </select>

                  </div>


                  {/* REASON */}

                  <div>

                    <label className="
                      block text-[11px]
                      font-semibold text-slate-700
                      mb-1.5
                    ">
                      Admission Reason
                    </label>

                    <textarea
                      required
                      rows={3}
                      placeholder="Enter the clinical reason for admission..."
                      value={allocReason}
                      onChange={(e) =>
                        setAllocReason(e.target.value)
                      }
                      className="
                        w-full px-3 py-2.5
                        text-xs text-slate-700
                        bg-slate-50
                        border border-slate-200
                        rounded-lg outline-none resize-none
                        focus:bg-white
                        focus:border-[#147F80]
                        focus:ring-2 focus:ring-[#147F80]/15
                        transition-all
                      "
                    />

                  </div>


                  {/* ACTIONS */}

                  <div className="
                    flex flex-col-reverse
                    sm:flex-row justify-end
                    gap-2 pt-3
                    border-t border-slate-100
                  ">

                    <button
                      type="button"
                      onClick={() => setAllocMode(false)}
                      className="
                        px-4 py-2.5 rounded-lg
                        border border-slate-200
                        text-xs font-semibold
                        text-slate-600
                        hover:bg-slate-50
                      "
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={
                        !allocPatientId ||
                        !allocDoctorId ||
                        eligiblePatients.length === 0 ||
                        doctors.length === 0
                      }
                      className="
                        inline-flex items-center
                        justify-center gap-2
                        px-4 py-2.5 rounded-lg
                        bg-[#147F80] text-white
                        text-xs font-semibold
                        hover:bg-[#0F6B6C]
                        disabled:opacity-40
                        disabled:cursor-not-allowed
                        transition-colors
                      "
                    >

                      Confirm Admission

                      <ArrowRight size={14} />

                    </button>

                  </div>

                </motion.form>

              )}

            </AnimatePresence>


            {/* STATUS MANAGEMENT */}

            {selectedBed.status !== 'Occupied' && (

              <div className="
                pt-4 border-t border-slate-100
              ">

                <h4 className="
                  text-xs font-bold text-slate-800
                ">
                  Bed Status Management
                </h4>

                <p className="
                  text-[10px] text-slate-500 mt-1 mb-3
                ">
                  Update the operational availability of this bed.
                </p>

                <div className="grid grid-cols-3 gap-2">

                  {[
                    'Available',
                    'Reserved',
                    'Maintenance',
                  ].map((status) => (

                    <button
                      key={status}
                      type="button"
                      disabled={selectedBed.status === status}
                      onClick={() => handleStatusUpdate(status)}
                      className={`
                        flex flex-col items-center
                        justify-center gap-2
                        p-3 rounded-lg border
                        text-[10px] font-semibold
                        transition-all duration-200
                        ${
                          selectedBed.status === status
                            ? 'bg-[#147F80] text-white border-[#147F80]'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-teal-50 hover:border-teal-200 hover:text-[#147F80]'
                        }
                      `}
                    >

                      <span className={`
                        w-2 h-2 rounded-full
                        ${
                          selectedBed.status === status
                            ? 'bg-white'
                            : BED_STATUS[status].dot
                        }
                      `} />

                      {status}

                    </button>

                  ))}

                </div>

              </div>

            )}

          </div>

        )}

      </Modal>

    </div>

  );

}