import React, { useState, useMemo } from 'react';
import dayjs from 'dayjs';
import { motion, AnimatePresence } from 'framer-motion';

import {
  Users,
  IndianRupee,
  CalendarClock,
  Bed,
  Download,
  TrendingUp,
  Activity,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Stethoscope,
  ChartNoAxesCombined,
  Building2,
  Filter,
  ChevronDown,
  CheckCircle2,
  Clock3,
  FileSpreadsheet,
  UserRound,
} from 'lucide-react';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';

import {
  calculateAge,
  formatINR,
} from '../../utils/formatters';

import { exportToCSV } from '../../utils/csvExport';

import {
  HISTORICAL_MONTHLY_TRENDS,
} from '../../data/mockData';


/* =========================================================
   DESIGN SYSTEM
========================================================= */

const COLORS = {
  navy: '#101C2D',
  teal: '#0D9488',
  tealLight: '#CCFBF1',
  emerald: '#059669',
  blue: '#3B82F6',
  amber: '#D97706',
  slate: '#64748B',
  border: '#E2E8F0',
};

const GENDER_COLORS = [
  '#0D9488',
  '#334155',
  '#94A3B8',
];


/* =========================================================
   ANIMATIONS
========================================================= */

const pageVariants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const viewportConfig = {
  once: true,
  amount: 0.1,
};


/* =========================================================
   DATE FILTER OPTIONS
========================================================= */

const DATE_OPTIONS = [
  { id: '7d', label: '7 Days' },
  { id: '30d', label: '30 Days' },
  { id: '6m', label: '6 Months' },
  { id: 'all', label: 'All Time' },
];


/* =========================================================
   SHARED FORMATTERS
========================================================= */

const formatCompactINR = (value) => {
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(1)}Cr`;
  }

  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }

  if (value >= 1000) {
    return `₹${(value / 1000).toFixed(0)}k`;
  }

  return `₹${value}`;
};


/* =========================================================
   REUSABLE SECTION CARD
========================================================= */

function ChartCard({
  title,
  subtitle,
  icon: Icon,
  children,
  action,
  className = '',
}) {
  return (
    <motion.section
      variants={fadeUp}
      whileHover={{
        y: -2,
        transition: { duration: 0.2 },
      }}
      className={`
        min-w-0 rounded-2xl
        border border-slate-200/80
        bg-white
        p-5 sm:p-6
        shadow-[0_2px_12px_rgba(15,23,42,0.025)]
        hover:shadow-[0_12px_35px_rgba(15,23,42,0.055)]
        transition-shadow duration-300
        ${className}
      `}
    >

      <div className="flex items-start justify-between gap-4 mb-6">

        <div className="min-w-0">

          <div className="flex items-center gap-2">

            {Icon && (
              <Icon
                size={16}
                className="text-teal-700 shrink-0"
              />
            )}

            <h3 className="text-[13px] sm:text-sm font-bold tracking-tight text-slate-900">
              {title}
            </h3>

          </div>

          {subtitle && (
            <p className="mt-1.5 text-[11px] sm:text-xs text-slate-400 leading-relaxed">
              {subtitle}
            </p>
          )}

        </div>

        {action}

      </div>

      {children}

    </motion.section>
  );
}


/* =========================================================
   EMPTY CHART STATE
========================================================= */

function EmptyChart({ message = 'No data available for this selection.' }) {
  return (
    <div className="h-full min-h-[180px] flex flex-col items-center justify-center text-center">

      <div className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mb-3">

        <ChartNoAxesCombined
          size={19}
          className="text-slate-400"
        />

      </div>

      <p className="text-xs font-semibold text-slate-600">
        Nothing to display
      </p>

      <p className="mt-1 text-[11px] text-slate-400">
        {message}
      </p>

    </div>
  );
}


/* =========================================================
   CUSTOM TOOLTIP
========================================================= */

function PremiumTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-[155px] rounded-xl border border-slate-200 bg-white p-3 shadow-xl">

      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
        {label}
      </p>

      <div className="space-y-2">

        {payload.map((entry, index) => (

          <div
            key={`${entry.dataKey}-${index}`}
            className="flex items-center justify-between gap-5"
          >

            <div className="flex items-center gap-2">

              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />

              <span className="text-[11px] text-slate-500">
                {entry.name}
              </span>

            </div>

            <span className="text-xs font-bold text-slate-900">
              {formatter
                ? formatter(entry.value)
                : entry.value}
            </span>

          </div>

        ))}

      </div>

    </div>
  );
}


/* =========================================================
   KPI CARD
========================================================= */

function AnalyticsKpi({
  title,
  value,
  description,
  icon: Icon,
  accent,
  trend,
  trendLabel,
  index,
}) {
  const accentStyles = {
    teal: {
      icon: 'bg-teal-50 text-teal-700 border-teal-100',
      line: 'bg-teal-600',
    },
    emerald: {
      icon: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      line: 'bg-emerald-600',
    },
    blue: {
      icon: 'bg-blue-50 text-blue-700 border-blue-100',
      line: 'bg-blue-600',
    },
    amber: {
      icon: 'bg-amber-50 text-amber-700 border-amber-100',
      line: 'bg-amber-500',
    },
  };

  const style = accentStyles[accent] || accentStyles.teal;

  return (
    <motion.div
      variants={fadeUp}
      whileHover={{
        y: -5,
        transition: { duration: 0.2 },
      }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.025)] hover:shadow-[0_14px_35px_rgba(15,23,42,0.065)] transition-shadow duration-300"
    >

      <div className="flex items-center justify-between">

        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${style.icon}`}>

          <Icon size={19} strokeWidth={1.8} />

        </div>

        <span className="text-[10px] font-bold tracking-widest text-slate-300">
          0{index}
        </span>

      </div>


      <div className="mt-6">

        <p className="text-[11px] font-semibold text-slate-400">
          {title}
        </p>

        <h3 className="mt-2 font-display text-[27px] sm:text-[30px] font-bold tracking-[-0.045em] text-slate-950 break-words">
          {value}
        </h3>

      </div>


      <div className="mt-4 flex items-center justify-between gap-2">

        <p className="text-[10px] text-slate-400 leading-relaxed">
          {description}
        </p>

        {trendLabel && (

          <span className={`
            shrink-0 inline-flex items-center gap-1
            text-[10px] font-bold
            ${trend === 'up' ? 'text-emerald-700' : 'text-slate-500'}
          `}>

            {trend === 'up' ? (
              <ArrowUpRight size={12} />
            ) : (
              <ArrowDownRight size={12} />
            )}

            {trendLabel}

          </span>

        )}

      </div>


      <div className={`absolute bottom-0 left-0 h-[2px] w-0 ${style.line} group-hover:w-full transition-all duration-500`} />

    </motion.div>
  );
}


/* =========================================================
   MAIN ANALYTICS PAGE
========================================================= */

export default function AnalyticsPage() {

  const {
    patients,
    doctors,
    appointments,
    admissions,
    beds,
    invoices,
    departments,
  } = useHospital();


  /* =====================================================
     STATE
  ===================================================== */

  const [dateRange, setDateRange] = useState('all');
  const [deptFilter, setDeptFilter] = useState('All');


  /* =====================================================
     DATE FILTER
  ===================================================== */

  const isInRange = (dateStr) => {

    if (dateRange === 'all' || !dateStr) return true;

    const date = dayjs(dateStr);

    if (!date.isValid()) return false;

    const diff = dayjs().startOf('day').diff(date.startOf('day'), 'day');

    if (diff < 0) return false;

    if (dateRange === '7d') return diff < 7;

    if (dateRange === '30d') return diff < 30;

    if (dateRange === '6m') return diff < 180;

    return true;
  };


  /* =====================================================
     FILTERED DATA
  ===================================================== */

  const filteredData = useMemo(() => {

    const fApts = appointments.filter(
      (a) =>
        isInRange(a.date) &&
        (deptFilter === 'All' || a.department === deptFilter)
    );

    const fAdm = admissions.filter(
      (a) =>
        isInRange(a.admissionDate) &&
        (deptFilter === 'All' || a.department === deptFilter)
    );

    const fInv = invoices.filter(
      (i) =>
        isInRange(i.invoiceDate) &&
        (deptFilter === 'All' || i.department === deptFilter)
    );

    const fPat = patients.filter((p) =>
      isInRange(p.registrationDate)
    );

    return {
      fApts,
      fAdm,
      fInv,
      fPat,
    };

  }, [
    appointments,
    admissions,
    invoices,
    patients,
    dateRange,
    deptFilter,
  ]);


  /* =====================================================
     EXECUTIVE METRICS
  ===================================================== */

  const metrics = useMemo(() => {

    const totalBilled = filteredData.fInv.reduce(
      (sum, invoice) =>
        sum + (Number(invoice.totalAmount) || 0),
      0
    );

    const totalCollected = filteredData.fInv.reduce(
      (sum, invoice) =>
        sum + (Number(invoice.paidAmount) || 0),
      0
    );

    const outstanding = Math.max(
      0,
      totalBilled - totalCollected
    );


    const totalApts = filteredData.fApts.length;

    const cancelledApts = filteredData.fApts.filter(
      (a) => a.status === 'Cancelled'
    ).length;

    const cancellationRate = totalApts
      ? ((cancelledApts / totalApts) * 100).toFixed(1)
      : '0.0';


    const occupiedBeds = beds.filter(
      (b) => b.status === 'Occupied'
    ).length;

    const occupancyRate = beds.length
      ? Math.round((occupiedBeds / beds.length) * 100)
      : 0;


    return {

      totalPatients: filteredData.fPat.length,

      totalBilled,

      totalCollected,

      outstanding,

      totalApts,

      cancellationRate,

      occupancyRate,

      admissionsCount: filteredData.fAdm.length,

      occupiedBeds,

      totalBeds: beds.length,

    };

  }, [filteredData, beds]);


  /* =====================================================
     GENDER DISTRIBUTION
  ===================================================== */

  const genderDistribution = useMemo(() => {

    const counts = {
      Male: 0,
      Female: 0,
      Other: 0,
    };

    filteredData.fPat.forEach((patient) => {

      if (patient.gender in counts) {
        counts[patient.gender] += 1;
      }

    });

    return Object.entries(counts)

      .filter(([, value]) => value > 0)

      .map(([name, value], index) => ({
        name,
        value,
        color: GENDER_COLORS[index % GENDER_COLORS.length],
      }));

  }, [filteredData.fPat]);


  /* =====================================================
     AGE DISTRIBUTION
  ===================================================== */

  const ageDistribution = useMemo(() => {

    const brackets = [
      { label: '0–18', min: 0, max: 18, count: 0 },
      { label: '19–35', min: 19, max: 35, count: 0 },
      { label: '36–50', min: 36, max: 50, count: 0 },
      { label: '51–65', min: 51, max: 65, count: 0 },
      { label: '65+', min: 66, max: 120, count: 0 },
    ];

    filteredData.fPat.forEach((patient) => {

      const age = calculateAge(patient.dob);

      if (typeof age === 'number') {

        const bracket = brackets.find(
          (b) => age >= b.min && age <= b.max
        );

        if (bracket) bracket.count += 1;

      }

    });

    return brackets.map((bracket) => ({
      group: bracket.label,
      patients: bracket.count,
    }));

  }, [filteredData.fPat]);


  /* =====================================================
     DEPARTMENT BREAKDOWN
  ===================================================== */

  const deptBreakdown = useMemo(() => {

    const activeDepts =
      deptFilter === 'All'
        ? departments.map((d) => d.name)
        : [deptFilter];

    return activeDepts.map((dept) => {

      const aptCount = filteredData.fApts.filter(
        (a) => a.department === dept
      ).length;

      const admCount = filteredData.fAdm.filter(
        (a) => a.department === dept
      ).length;

      const revenue = filteredData.fInv

        .filter((i) => i.department === dept)

        .reduce(
          (sum, invoice) =>
            sum + (Number(invoice.totalAmount) || 0),
          0
        );

      return {

        department:
          dept.length > 12
            ? `${dept.slice(0, 11)}…`
            : dept,

        fullName: dept,

        appointments: aptCount,

        admissions: admCount,

        revenue,

      };

    });

  }, [
    departments,
    deptFilter,
    filteredData,
  ]);


  /* =====================================================
     DOCTOR PERFORMANCE
  ===================================================== */

  const doctorPerformance = useMemo(() => {

    return doctors

      .filter(
        (doctor) =>
          deptFilter === 'All' ||
          doctor.department === deptFilter
      )

      .map((doctor) => {

        const docApts = filteredData.fApts.filter(
          (a) => a.doctorId === doctor.id
        );

        const completed = docApts.filter(
          (a) => a.status === 'Completed'
        ).length;

        const ipCount = filteredData.fAdm.filter(
          (a) => a.doctorId === doctor.id
        ).length;

        return {

          id: doctor.id,

          name: doctor.name,

          department: doctor.department,

          totalApts: docApts.length,

          completed,

          ipCount,

        };

      })

      .sort((a, b) => b.totalApts - a.totalApts)

      .slice(0, 6);

  }, [
    doctors,
    deptFilter,
    filteredData,
  ]);


  /* =====================================================
     GROWTH TRENDS
  ===================================================== */

  const growthSeries = useMemo(() => {

    return HISTORICAL_MONTHLY_TRENDS;

  }, []);


  /* =====================================================
     EXPORT FUNCTIONS
  ===================================================== */

  const exportDepartmentReport = () => {

    exportToCSV(

      `mednexus-analytics-${dayjs().format('YYYY-MM-DD')}`,

      [
        { label: 'Department', accessor: 'fullName' },
        { label: 'Appointments', accessor: 'appointments' },
        { label: 'IP Admissions', accessor: 'admissions' },
        { label: 'Total Revenue (INR)', accessor: 'revenue' },
      ],

      deptBreakdown

    );

  };


  const exportFinancialCSV = () => {

    exportToCSV(

      `mednexus-financial-report-${dayjs().format('YYYY-MM-DD')}`,

      [
        { label: 'Invoice ID', accessor: 'id' },
        { label: 'Patient ID', accessor: 'patientId' },
        { label: 'Department', accessor: 'department' },
        { label: 'Invoice Date', accessor: 'invoiceDate' },
        { label: 'Total Amount', accessor: 'totalAmount' },
        { label: 'Paid Amount', accessor: 'paidAmount' },
        { label: 'Status', accessor: 'paymentStatus' },
        { label: 'Method', accessor: 'paymentMethod' },
      ],

      filteredData.fInv

    );

  };


  /* =====================================================
     RENDER
  ===================================================== */

  return (

    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="space-y-7 pb-8"
    >


      {/* =================================================
          01. PAGE HEADER
      ================================================= */}

      <motion.div variants={fadeUp}>

        <PageHeader

          title="Reports & Analytics"

          subtitle="A consolidated view of hospital performance, patient activity, clinical operations and financial health."

          actions={

            <div className="flex flex-wrap items-center gap-2">

              <button
                type="button"
                onClick={exportFinancialCSV}
                className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[11px] font-bold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50 transition-all"
              >

                <FileSpreadsheet
                  size={14}
                  className="text-slate-500"
                />

                <span>Financial Report</span>

              </button>


              <button
                type="button"
                onClick={exportDepartmentReport}
                className="group inline-flex items-center gap-2 rounded-xl bg-[#101C2D] px-4 py-2.5 text-[11px] font-bold text-white shadow-md shadow-slate-900/10 hover:bg-teal-800 transition-all"
              >

                <Download size={14} />

                <span>Export Departments</span>

              </button>

            </div>

          }

        />

      </motion.div>



      {/* =================================================
          02. FILTER BAR
      ================================================= */}

      <motion.section
        variants={fadeUp}
        className="relative z-20 rounded-2xl border border-slate-200/80 bg-white p-4 sm:px-5 shadow-sm"
      >

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">


          {/* DATE FILTER */}

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">

            <div className="flex items-center gap-2">

              <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center">

                <Clock3
                  size={15}
                  className="text-slate-600"
                />

              </div>

              <div>

                <p className="text-[11px] font-bold text-slate-800">
                  Reporting Period
                </p>

                <p className="text-[10px] text-slate-400">
                  Select date window
                </p>

              </div>

            </div>


            <div className="flex items-center gap-1 rounded-xl bg-slate-100/80 p-1">

              {DATE_OPTIONS.map((option) => (

                <button
                  key={option.id}
                  type="button"
                  onClick={() => setDateRange(option.id)}
                  className={`
                    relative px-3.5 py-2 rounded-lg
                    text-[10px] sm:text-[11px] font-bold
                    transition-colors duration-200
                    ${
                      dateRange === option.id
                        ? 'bg-white text-slate-950 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900'
                    }
                  `}
                >

                  {option.label}

                </button>

              ))}

            </div>

          </div>



          {/* DEPARTMENT FILTER */}

          <div className="flex items-center gap-3">

            <div className="flex items-center gap-2">

              <Filter
                size={14}
                className="text-slate-400"
              />

              <span className="text-[11px] font-semibold text-slate-500">
                Department
              </span>

            </div>


            <div className="relative flex-1 sm:flex-none">

              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="w-full sm:min-w-[190px] appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-9 text-[11px] font-semibold text-slate-800 outline-none transition-all hover:border-slate-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10 cursor-pointer"
              >

                <option value="All">
                  All Departments
                </option>

                {departments.map((department) => (

                  <option
                    key={department.id}
                    value={department.name}
                  >
                    {department.name}
                  </option>

                ))}

              </select>


              <ChevronDown
                size={14}
                className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
              />

            </div>

          </div>

        </div>

      </motion.section>



      {/* =================================================
          03. EXECUTIVE OVERVIEW
      ================================================= */}

      <div>

        <motion.div
          variants={fadeUp}
          className="flex items-center justify-between mb-4"
        >

          <div>

            <div className="flex items-center gap-2">

              <span className="w-1.5 h-5 rounded-full bg-teal-600" />

              <h2 className="text-sm font-bold tracking-tight text-slate-900">
                Executive Overview
              </h2>

            </div>

            <p className="mt-1 ml-3.5 text-[10px] text-slate-400">
              Key performance indicators for the selected reporting period.
            </p>

          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700">

            <Activity size={11} />

            Operational Snapshot

          </span>

        </motion.div>



        <motion.div
          variants={pageVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        >

          <AnalyticsKpi

            index={1}

            title="Registered Patients"

            value={metrics.totalPatients.toLocaleString('en-IN')}

            description="New registrations in selected period"

            icon={Users}

            accent="teal"

          />


          <AnalyticsKpi

            index={2}

            title="Revenue Collected"

            value={formatINR(metrics.totalCollected)}

            description={`${formatINR(metrics.outstanding)} outstanding`}

            icon={Wallet}

            accent="emerald"

          />


          <AnalyticsKpi

            index={3}

            title="Appointment Volume"

            value={metrics.totalApts.toLocaleString('en-IN')}

            description={`${metrics.cancellationRate}% cancellation rate`}

            icon={CalendarClock}

            accent="blue"

          />


          <AnalyticsKpi

            index={4}

            title="Bed Occupancy"

            value={`${metrics.occupancyRate}%`}

            description={`${metrics.occupiedBeds} of ${metrics.totalBeds} beds occupied`}

            icon={Bed}

            accent="amber"

          />

        </motion.div>

      </div>



      {/* =================================================
          04. PATIENT GROWTH + REVENUE
      ================================================= */}

      <div>

        <motion.div
          variants={fadeUp}
          className="mb-4"
        >

          <div className="flex items-center gap-2">

            <span className="w-1.5 h-5 rounded-full bg-teal-600" />

            <h2 className="text-sm font-bold text-slate-900">
              Operational & Financial Trends
            </h2>

          </div>

          <p className="mt-1 ml-3.5 text-[10px] text-slate-400">
            Understand patient growth and revenue distribution.
          </p>

        </motion.div>



        <motion.div
          variants={pageVariants}
          initial="hidden"
          whileInView="visible"
          viewport={viewportConfig}
          className="grid grid-cols-1 xl:grid-cols-2 gap-5"
        >


          {/* PATIENT GROWTH */}

          <ChartCard

            title="Patient & Admission Growth"

            subtitle="Historical monthly registration and admission trends"

            icon={TrendingUp}

            action={

              <span className="rounded-lg bg-teal-50 border border-teal-100 px-2.5 py-1 text-[9px] font-bold text-teal-700">
                HISTORICAL
              </span>

            }

          >

            <div className="h-[260px] w-full">

              {growthSeries.length > 0 ? (

                <ResponsiveContainer width="100%" height="100%">

                  <AreaChart
                    data={growthSeries}
                    margin={{
                      top: 10,
                      right: 8,
                      left: -20,
                      bottom: 0,
                    }}
                  >

                    <defs>

                      <linearGradient
                        id="patientGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >

                        <stop
                          offset="0%"
                          stopColor="#0D9488"
                          stopOpacity={0.22}
                        />

                        <stop
                          offset="95%"
                          stopColor="#0D9488"
                          stopOpacity={0}
                        />

                      </linearGradient>


                      <linearGradient
                        id="admissionGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >

                        <stop
                          offset="0%"
                          stopColor="#64748B"
                          stopOpacity={0.15}
                        />

                        <stop
                          offset="95%"
                          stopColor="#64748B"
                          stopOpacity={0}
                        />

                      </linearGradient>

                    </defs>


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
                      dy={10}
                    />


                    <YAxis
                      tick={{
                        fontSize: 10,
                        fill: '#94A3B8',
                      }}
                      axisLine={false}
                      tickLine={false}
                      tickMargin={10}
                    />


                    <Tooltip
                      content={<PremiumTooltip />}
                      cursor={{
                        stroke: '#CBD5E1',
                        strokeDasharray: '4 4',
                      }}
                    />


                    <Area
                      type="monotone"
                      dataKey="newPatients"
                      name="New Patients"
                      stroke="#0D9488"
                      strokeWidth={2.5}
                      fill="url(#patientGradient)"
                      activeDot={{
                        r: 5,
                        strokeWidth: 3,
                        stroke: '#FFFFFF',
                      }}
                      animationDuration={1200}
                    />


                    <Area
                      type="monotone"
                      dataKey="admissions"
                      name="IP Admissions"
                      stroke="#64748B"
                      strokeWidth={2}
                      fill="url(#admissionGradient)"
                      activeDot={{
                        r: 4,
                        strokeWidth: 3,
                        stroke: '#FFFFFF',
                      }}
                      animationDuration={1400}
                    />

                  </AreaChart>

                </ResponsiveContainer>

              ) : (

                <EmptyChart />

              )}

            </div>


            <div className="flex flex-wrap items-center gap-5 mt-3 pt-4 border-t border-slate-100">

              <div className="flex items-center gap-2">

                <span className="w-2 h-2 rounded-full bg-teal-600" />

                <span className="text-[10px] font-medium text-slate-500">
                  New Patients
                </span>

              </div>


              <div className="flex items-center gap-2">

                <span className="w-2 h-2 rounded-full bg-slate-500" />

                <span className="text-[10px] font-medium text-slate-500">
                  IP Admissions
                </span>

              </div>

            </div>

          </ChartCard>



          {/* DEPARTMENT REVENUE */}

          <ChartCard

            title="Department Revenue"

            subtitle="Billed revenue comparison across hospital specialties"

            icon={IndianRupee}

            action={

              <span className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-[9px] font-bold text-slate-500">
                INR
              </span>

            }

          >

            <div className="h-[260px] w-full">

              {deptBreakdown.length > 0 ? (

                <ResponsiveContainer width="100%" height="100%">

                  <BarChart
                    data={deptBreakdown}
                    margin={{
                      top: 10,
                      right: 5,
                      left: -10,
                      bottom: 0,
                    }}
                  >

                    <CartesianGrid
                      strokeDasharray="3 5"
                      stroke="#E9EEF3"
                      vertical={false}
                    />


                    <XAxis
                      dataKey="department"
                      tick={{
                        fontSize: 9,
                        fill: '#94A3B8',
                      }}
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                      dy={10}
                    />


                    <YAxis
                      tick={{
                        fontSize: 10,
                        fill: '#94A3B8',
                      }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={formatCompactINR}
                      width={55}
                    />


                    <Tooltip
                      content={

                        <PremiumTooltip
                          formatter={formatINR}
                        />

                      }
                      cursor={{
                        fill: '#F8FAFC',
                      }}
                    />


                    <Bar

                      dataKey="revenue"

                      name="Billed Revenue"

                      fill="#0D9488"

                      radius={[6, 6, 2, 2]}

                      maxBarSize={38}

                      animationDuration={1000}

                    />

                  </BarChart>

                </ResponsiveContainer>

              ) : (

                <EmptyChart />

              )}

            </div>

            <div className="mt-3 pt-4 border-t border-slate-100 flex items-center justify-between">

              <span className="text-[10px] text-slate-400">
                Total billed revenue
              </span>

              <span className="text-sm font-bold text-slate-900">
                {formatINR(metrics.totalBilled)}
              </span>

            </div>

          </ChartCard>

        </motion.div>

      </div>



      {/* =================================================
          05. PATIENT DEMOGRAPHICS
      ================================================= */}

      <div>

        <motion.div
          variants={fadeUp}
          className="mb-4"
        >

          <div className="flex items-center gap-2">

            <span className="w-1.5 h-5 rounded-full bg-teal-600" />

            <h2 className="text-sm font-bold text-slate-900">
              Patient Demographics
            </h2>

          </div>

          <p className="mt-1 ml-3.5 text-[10px] text-slate-400">
            Understand the composition of the registered patient population.
          </p>

        </motion.div>



        <motion.div
          variants={pageVariants}
          initial="hidden"
          whileInView="visible"
          viewport={viewportConfig}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5"
        >


          {/* AGE DISTRIBUTION */}

          <ChartCard

            title="Age Distribution"

            subtitle="Patient distribution across age groups"

            icon={Users}

            className="xl:col-span-4"

          >

            <div className="h-[220px]">

              <ResponsiveContainer width="100%" height="100%">

                <BarChart
                  data={ageDistribution}
                  margin={{
                    top: 10,
                    right: 5,
                    left: -20,
                    bottom: 0,
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 5"
                    stroke="#E9EEF3"
                    vertical={false}
                  />


                  <XAxis
                    dataKey="group"
                    tick={{
                      fontSize: 10,
                      fill: '#94A3B8',
                    }}
                    axisLine={false}
                    tickLine={false}
                    dy={10}
                  />


                  <YAxis
                    tick={{
                      fontSize: 10,
                      fill: '#94A3B8',
                    }}
                    axisLine={false}
                    tickLine={false}
                  />


                  <Tooltip
                    content={<PremiumTooltip />}
                    cursor={{
                      fill: '#F8FAFC',
                    }}
                  />


                  <Bar
                    dataKey="patients"
                    name="Patients"
                    fill="#17283B"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={32}
                    animationDuration={1000}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>


            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">

              <span className="text-[10px] text-slate-400">
                Total patients
              </span>

              <span className="text-sm font-bold text-slate-900">
                {filteredData.fPat.length}
              </span>

            </div>

          </ChartCard>



          {/* GENDER DISTRIBUTION */}

          <ChartCard

            title="Gender Distribution"

            subtitle="Patient registry demographic breakdown"

            icon={UserRound}

            className="xl:col-span-3"

          >

            <div className="relative h-[220px]">

              {genderDistribution.length > 0 ? (

                <>

                  <ResponsiveContainer width="100%" height="100%">

                    <PieChart>

                      <Pie

                        data={genderDistribution}

                        dataKey="value"

                        nameKey="name"

                        cx="50%"

                        cy="50%"

                        innerRadius={57}

                        outerRadius={82}

                        paddingAngle={4}

                        stroke="none"

                        animationDuration={1000}

                      >

                        {genderDistribution.map((entry) => (

                          <Cell
                            key={entry.name}
                            fill={entry.color}
                          />

                        ))}

                      </Pie>


                      <Tooltip
                        content={<PremiumTooltip />}
                      />

                    </PieChart>

                  </ResponsiveContainer>


                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">

                    <span className="text-[28px] font-bold tracking-tight text-slate-950">
                      {filteredData.fPat.length}
                    </span>

                    <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-400">
                      Patients
                    </span>

                  </div>

                </>

              ) : (

                <EmptyChart />

              )}

            </div>


            <div className="space-y-3 mt-2">

              {genderDistribution.map((gender) => {

                const percentage = filteredData.fPat.length
                  ? (gender.value / filteredData.fPat.length) * 100
                  : 0;

                return (

                  <div key={gender.name}>

                    <div className="flex items-center justify-between mb-1.5">

                      <div className="flex items-center gap-2">

                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor: gender.color,
                          }}
                        />

                        <span className="text-[10px] font-medium text-slate-600">
                          {gender.name}
                        </span>

                      </div>

                      <span className="text-[10px] font-bold text-slate-900">
                        {gender.value}
                        <span className="ml-1 font-normal text-slate-400">
                          ({percentage.toFixed(0)}%)
                        </span>
                      </span>

                    </div>


                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">

                      <motion.div

                        initial={{ width: 0 }}

                        whileInView={{
                          width: `${percentage}%`,
                        }}

                        viewport={{
                          once: true,
                        }}

                        transition={{
                          duration: 1,
                          ease: 'easeOut',
                        }}

                        className="h-full rounded-full"

                        style={{
                          backgroundColor: gender.color,
                        }}

                      />

                    </div>

                  </div>

                );

              })}

            </div>

          </ChartCard>



          {/* DOCTOR PERFORMANCE */}

          <ChartCard

            title="Doctor Performance"

            subtitle="Consultation completion and inpatient workload"

            icon={Award}

            className="xl:col-span-5"

            action={

              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Top 06
              </span>

            }

          >

            <div className="overflow-x-auto -mx-2">

              <table className="w-full text-left min-w-[480px]">

                <thead>

                  <tr className="border-b border-slate-100">

                    <th className="px-2 py-3 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      Specialist
                    </th>

                    <th className="px-2 py-3 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      Department
                    </th>

                    <th className="px-2 py-3 text-[9px] font-bold uppercase tracking-wider text-slate-400 text-center">
                      Apts
                    </th>

                    <th className="px-2 py-3 text-[9px] font-bold uppercase tracking-wider text-slate-400 text-center">
                      Done
                    </th>

                    <th className="px-2 py-3 text-[9px] font-bold uppercase tracking-wider text-slate-400 text-center">
                      IP
                    </th>

                  </tr>

                </thead>


                <tbody className="divide-y divide-slate-100">

                  <AnimatePresence mode="popLayout">

                    {doctorPerformance.map((doctor, index) => (

                      <motion.tr

                        key={doctor.id}

                        initial={{
                          opacity: 0,
                          x: 12,
                        }}

                        whileInView={{
                          opacity: 1,
                          x: 0,
                        }}

                        viewport={{
                          once: true,
                        }}

                        transition={{
                          duration: 0.35,
                          delay: index * 0.06,
                        }}

                        className="group hover:bg-slate-50/80 transition-colors"

                      >

                        <td className="px-2 py-3.5">

                          <div className="flex items-center gap-2.5">

                            <div className="w-8 h-8 shrink-0 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center">

                              <Stethoscope
                                size={14}
                                className="text-slate-600"
                              />

                            </div>

                            <div className="min-w-0">

                              <p className="text-[11px] font-bold text-slate-800 truncate max-w-[125px]">
                                {doctor.name}
                              </p>

                              <p className="text-[9px] text-slate-400 mt-0.5">
                                Specialist
                              </p>

                            </div>

                          </div>

                        </td>


                        <td className="px-2 py-3.5">

                          <span className="text-[10px] font-medium text-slate-500">
                            {doctor.department}
                          </span>

                        </td>


                        <td className="px-2 py-3.5 text-center">

                          <span className="text-[11px] font-bold text-slate-800">
                            {doctor.totalApts}
                          </span>

                        </td>


                        <td className="px-2 py-3.5 text-center">

                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">

                            <CheckCircle2 size={11} />

                            {doctor.completed}

                          </span>

                        </td>


                        <td className="px-2 py-3.5 text-center">

                          <span className="text-[11px] font-bold text-blue-700">
                            {doctor.ipCount}
                          </span>

                        </td>

                      </motion.tr>

                    ))}

                  </AnimatePresence>

                </tbody>

              </table>


              {doctorPerformance.length === 0 && (

                <EmptyChart
                  message="No doctor records found for this department."
                />

              )}

            </div>


            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">

              <span className="text-[10px] text-slate-400">
                Ranked by appointment volume
              </span>

              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700">

                <Award size={12} />

                Performance Overview

              </span>

            </div>

          </ChartCard>

        </motion.div>

      </div>



      {/* =================================================
          06. BOTTOM SUMMARY
      ================================================= */}

      <motion.section

        variants={fadeUp}

        className="relative overflow-hidden rounded-2xl bg-[#101C2D] p-6 sm:p-8"

      >

        <div className="absolute -right-20 -top-32 w-72 h-72 rounded-full bg-teal-500/10 blur-[85px] pointer-events-none" />


        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-7">

          <div className="max-w-xl">

            <div className="flex items-center gap-2 mb-3">

             

              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-300">
                MedNexus Intelligence
              </span>

            </div>


            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              Every number tells a story.
            </h3>


            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Transform hospital operational data into meaningful insights
              with connected reporting, department-level visibility and
              comprehensive financial analytics.
            </p>

          </div>


          <div className="grid grid-cols-2 gap-3 sm:gap-5">

            <div className="min-w-[125px] rounded-xl border border-white/10 bg-white/[0.04] p-4">

              <p className="text-[10px] text-slate-400 font-medium">
                Total Appointments
              </p>

              <p className="mt-2 text-2xl font-bold tracking-tight text-white">
                {metrics.totalApts}
              </p>

            </div>


            <div className="min-w-[125px] rounded-xl border border-white/10 bg-white/[0.04] p-4">

              <p className="text-[10px] text-slate-400 font-medium">
                Revenue Collected
              </p>

              <p className="mt-2 text-xl font-bold tracking-tight text-teal-300">
                {formatCompactINR(metrics.totalCollected)}
              </p>

            </div>

          </div>

        </div>

      </motion.section>


    </motion.div>

  );

}