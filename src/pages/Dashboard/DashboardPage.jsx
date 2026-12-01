import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { motion } from 'framer-motion';
import {
  Users,
  Stethoscope,
  CalendarClock,
  IndianRupee,
  Bed,
  Clock,
  UserPlus,
  CalendarPlus,
  ReceiptIndianRupee,
  Activity,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  BedDouble,
  ClipboardList,
  Zap,
  ChevronDown,
  Calendar,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useHospital } from '../../context/HospitalContext';
import KpiCard from '../../components/common/KpiCard';
import Badge from '../../components/common/Badge';
import Avatar from '../../components/common/Avatar';
import PatientFormModal from '../../components/forms/PatientFormModal';
import DoctorFormModal from '../../components/forms/DoctorFormModal';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
import InvoiceFormModal from '../../components/forms/InvoiceFormModal';
import { formatINR, formatNumberIN } from '../../utils/formatters';
import { HISTORICAL_MONTHLY_TRENDS, DAILY_REVENUE_SERIES } from '../../data/mockData';

const ACTIVITY_ICONS = {
  patient: { icon: UserPlus, bg: 'bg-teal-50 text-teal-700 border-teal-100' },
  payment: { icon: CreditCard, bg: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  appointment: { icon: CheckCircle2, bg: 'bg-blue-50 text-blue-700 border-blue-100' },
  admission: { icon: BedDouble, bg: 'bg-amber-50 text-amber-700 border-amber-100' },
  discharge: { icon: Activity, bg: 'bg-slate-100 text-slate-700 border-slate-200' },
  doctor: { icon: Stethoscope, bg: 'bg-indigo-50 text-indigo-700 border-indigo-100' },
  op: { icon: ClipboardList, bg: 'bg-sky-50 text-sky-700 border-sky-100' },
  lab: { icon: Activity, bg: 'bg-purple-50 text-purple-700 border-purple-100' },
};

const WARD_ORDER = ['ICU', 'Emergency Ward', 'Private Ward', 'Semi-Private Ward', 'General Ward'];

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    settings,
    departments,
    patients,
    doctors,
    appointments,
    opVisits,
    admissions,
    beds,
    invoices,
    activities,
    getPatientById,
    getDoctorById,
    updateAppointmentStatus,
  } = useHospital();

  const [revenueMode, setRevenueMode] = useState('monthly');
  const [aptFilter, setAptFilter] = useState('All');
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [aptModalOpen, setAptModalOpen] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  const quickMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (quickMenuRef.current && !quickMenuRef.current.contains(e.target)) {
        setQuickMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const today = dayjs().format('YYYY-MM-DD');

  const kpis = useMemo(() => {
    const activeDoctors = doctors.filter((d) => d.status !== 'On Leave').length;
    const todaysApts = appointments.filter((a) => a.date === today);
    const monthlyRev = invoices.reduce((sum, inv) => sum + (Number(inv.paidAmount) || 0), 0);
    const availableBeds = beds.filter((b) => b.status === 'Available').length;
    const pendingAdmissions = admissions.filter(
      (a) => a.status === 'Admitted' || a.status === 'Ready for Discharge'
    ).length;

    return {
      totalPatients: patients.length,
      activeDoctors,
      totalDoctors: doctors.length,
      todaysAppointments: todaysApts.length,
      monthlyRevenue: monthlyRev,
      availableBeds,
      pendingAdmissions,
    };
  }, [patients, doctors, appointments, invoices, beds, admissions, today]);

  // 1. Patient Analytics Chart
  const patientTrendData = useMemo(() => {
    const currentMonthLabel = dayjs().format('MMM');
    const newCount = patients.filter((p) => dayjs(p.registrationDate).isSame(dayjs(), 'month')).length;
    return [
      ...HISTORICAL_MONTHLY_TRENDS.map((m) => ({
        month: m.month,
        newPatients: m.newPatients,
        returningPatients: m.returningPatients,
      })),
      {
        month: currentMonthLabel,
        newPatients: 52 + newCount,
        returningPatients: 148 + Math.max(0, patients.length - 10),
      },
    ];
  }, [patients]);

  // 2. Revenue Analytics Chart
  const monthlyRevenueData = useMemo(() => {
    const currentMonthLabel = dayjs().format('MMM');
    const liveCollected = invoices.reduce((s, inv) => s + (Number(inv.paidAmount) || 0), 0);
    return [
      ...HISTORICAL_MONTHLY_TRENDS.map((m) => ({
        label: m.month,
        revenue: m.revenue,
        target: Math.round(m.revenue * 0.94),
      })),
      {
        label: currentMonthLabel,
        revenue: liveCollected,
        target: 480000,
      },
    ];
  }, [invoices]);

  // 3. Today's Appointments Table
  const todaysAppointments = useMemo(() => {
    return appointments
      .filter((a) => a.date === today && (aptFilter === 'All' || a.status === aptFilter))
      .slice(0, 7);
  }, [appointments, today, aptFilter]);

  // 4. Department Performance
  const departmentPerfData = useMemo(() => {
    const coreDepts = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'General Medicine'];
    return coreDepts.map((dept) => {
      const deptApts = appointments.filter((a) => a.department === dept).length;
      const deptAdm = admissions.filter((a) => a.department === dept).length;
      const deptRev = invoices
        .filter((i) => i.department === dept)
        .reduce((sum, i) => sum + (Number(i.totalAmount) || 0), 0);
      return {
        department: dept === 'General Medicine' ? 'Gen. Med' : dept,
        fullName: dept,
        appointments: deptApts,
        admissions: deptAdm,
        revenue: deptRev,
      };
    });
  }, [appointments, admissions, invoices]);

  // 5. Bed Occupancy Visualization (overall + per ward)
  const bedSummary = useMemo(() => {
    const total = beds.length;
    const occupied = beds.filter((b) => b.status === 'Occupied').length;
    const available = beds.filter((b) => b.status === 'Available').length;
    const reserved = beds.filter((b) => b.status === 'Reserved').length;
    const maintenance = beds.filter((b) => b.status === 'Maintenance').length;
    const occupancyRate = total > 0 ? Math.round((occupied / total) * 100) : 0;

    const byWard = WARD_ORDER.map((ward) => {
      const wBeds = beds.filter((b) => b.ward === ward);
      const wOccupied = wBeds.filter((b) => b.status === 'Occupied').length;
      const wAvail = wBeds.filter((b) => b.status === 'Available').length;
      const pct = wBeds.length > 0 ? Math.round((wOccupied / wBeds.length) * 100) : 0;
      return { ward, total: wBeds.length, occupied: wOccupied, available: wAvail, pct };
    });

    return { total, occupied, available, reserved, maintenance, occupancyRate, byWard };
  }, [beds]);

  // 6. OP / IP Operational Overview
  const operationalOverview = useMemo(() => {
    const todaysOp = opVisits.filter((v) => v.visitDate === today);
    const opWaiting = todaysOp.filter((v) => v.status === 'Waiting').length;
    const opInRoom = todaysOp.filter((v) => v.status === 'In Consultation').length;
    const opCompleted = todaysOp.filter((v) => v.status === 'Completed').length;
    const opPending = todaysOp.filter((v) => v.status === 'Pending').length;

    const ipAdmitted = admissions.filter((a) => a.status === 'Admitted').length;
    const ipTreatment = admissions.filter((a) => a.status === 'Under Treatment').length;
    const ipReadyDischarge = admissions.filter((a) => a.status === 'Ready for Discharge').length;
    const ipDischarged = admissions.filter((a) => a.status === 'Discharged').length;

    return {
      todaysOpTotal: todaysOp.length,
      opWaiting,
      opInRoom,
      opCompleted,
      opPending,
      ipActiveTotal: ipAdmitted + ipTreatment + ipReadyDischarge,
      ipAdmitted,
      ipTreatment,
      ipReadyDischarge,
      ipDischarged,
    };
  }, [opVisits, admissions, today]);

  const activeDeptsCount = departments.filter((d) => d.active).length;

  return (
    <div className="space-y-6">
      {/* Premium Welcome Banner */}
      <motion.section
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-card relative overflow-visible"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[11px] font-semibold text-emerald-700">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                Hospital Operations Nominal · {activeDeptsCount}/{departments.length} Depts Active
              </span>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/90 text-[11px] font-medium text-slate-600">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {dayjs().format('dddd, DD MMMM YYYY')}
              </span>
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-ink-primary">
                Good Morning, Dr. Venkatesh
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Here&apos;s what&apos;s happening across your hospital today.
              </p>
            </div>
          </div>

          {/* Quick Actions Controls */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setPatientModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700 shadow-sm transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Register Patient
            </button>

            <button
              type="button"
              onClick={() => setAptModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-ink-primary border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              <CalendarPlus className="w-3.5 h-3.5 text-teal-600" />
              Book Appointment
            </button>

            {/* Primary Quick Actions Menu */}
            <div ref={quickMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setQuickMenuOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-navy-900 text-white hover:bg-navy-800 shadow-sm transition-colors"
              >
                <Zap className="w-3.5 h-3.5 text-teal-400" />
                Quick Actions
                <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
              </button>

              {quickMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-slate-200 shadow-xl z-30 p-1.5 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMenuOpen(false);
                      setPatientModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-ink-primary hover:bg-slate-50 rounded-lg"
                  >
                    <UserPlus className="w-4 h-4 text-teal-600" />
                    Register New Patient
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMenuOpen(false);
                      setAptModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-ink-primary hover:bg-slate-50 rounded-lg"
                  >
                    <CalendarPlus className="w-4 h-4 text-blue-600" />
                    Schedule Appointment
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMenuOpen(false);
                      setInvoiceModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-ink-primary hover:bg-slate-50 rounded-lg"
                  >
                    <ReceiptIndianRupee className="w-4 h-4 text-emerald-600" />
                    Generate Invoice
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMenuOpen(false);
                      setDoctorModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-ink-primary hover:bg-slate-50 rounded-lg"
                  >
                    <Stethoscope className="w-4 h-4 text-navy-800" />
                    Add Medical Specialist
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMenuOpen(false);
                      navigate('/ip-management');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                  >
                    <span>Admit Inpatient</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMenuOpen(false);
                      navigate('/op-management');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                  >
                    <span>Issue OP Token</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.section>

      {/* 6 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          title="Total Patients"
          value={formatNumberIN(kpis.totalPatients)}
          change="+12.4%"
          comparison="vs last month"
          trend="up"
          icon={Users}
          accentColor="teal"
          onClick={() => navigate('/patients')}
        />
        <KpiCard
          title="Active Doctors"
          value={`${kpis.activeDoctors} / ${kpis.totalDoctors}`}
          change="On Duty"
          comparison="across 8 specialties"
          trend="up"
          icon={Stethoscope}
          accentColor="navy"
          onClick={() => navigate('/doctors')}
        />
        <KpiCard
          title="Today's Appointments"
          value={formatNumberIN(kpis.todaysAppointments)}
          change="+8.1%"
          comparison="vs yesterday"
          trend="up"
          icon={CalendarClock}
          accentColor="blue"
          onClick={() => navigate('/appointments')}
        />
        <KpiCard
          title="Monthly Revenue"
          value={formatINR(kpis.monthlyRevenue)}
          change="+14.6%"
          comparison="collected receipts"
          trend="up"
          icon={IndianRupee}
          accentColor="emerald"
          onClick={() => navigate('/billing')}
        />
        <KpiCard
          title="Available Beds"
          value={`${kpis.availableBeds} / ${bedSummary.total}`}
          change={`${bedSummary.occupancyRate}% full`}
          comparison="live ward capacity"
          trend={kpis.availableBeds > 8 ? 'up' : 'down'}
          icon={Bed}
          accentColor="teal"
          onClick={() => navigate('/bed-management')}
        />
        <KpiCard
          title="Pending Admissions"
          value={formatNumberIN(kpis.pendingAdmissions)}
          change="IP Queue"
          comparison="admitted & discharge due"
          trend="up"
          icon={Clock}
          accentColor="amber"
          onClick={() => navigate('/ip-management')}
        />
      </div>

      {/* Primary Charts Row: Patient Analytics & Revenue Analytics */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Patient Analytics Chart */}
        <div className="xl:col-span-7 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">Patient Analytics</h2>
              <p className="text-xs text-slate-500">
                New patient registrations vs. returning outpatient visits (6-month trend)
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/analytics')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 self-start"
            >
              Full Report <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-[265px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={patientTrendData} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="newPatGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="retPatGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#101C2C" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#101C2C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    borderColor: '#E2E8F0',
                    fontSize: 12,
                    boxShadow: '0 10px 25px -5px rgba(16,28,44,0.1)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="returningPatients"
                  name="Returning Patients"
                  stroke="#101C2C"
                  strokeWidth={2}
                  fill="url(#retPatGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="newPatients"
                  name="New Patients"
                  stroke="#0D9488"
                  strokeWidth={2}
                  fill="url(#newPatGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Analytics Chart */}
        <div className="xl:col-span-5 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">Revenue Analytics</h2>
              <p className="text-xs text-slate-500">Collected revenue vs. operational target</p>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setRevenueMode('daily')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  revenueMode === 'daily' ? 'bg-white text-ink-primary shadow-sm' : 'text-slate-500'
                }`}
              >
                Daily
              </button>
              <button
                type="button"
                onClick={() => setRevenueMode('monthly')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  revenueMode === 'monthly' ? 'bg-white text-ink-primary shadow-sm' : 'text-slate-500'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>
          <div className="h-[265px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={
                  revenueMode === 'daily'
                    ? DAILY_REVENUE_SERIES.map((d) => ({ ...d, label: d.day }))
                    : monthlyRevenueData
                }
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(value) => formatINR(value)}
                  contentStyle={{
                    borderRadius: 10,
                    borderColor: '#E2E8F0',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="revenue" name="Actual Revenue" fill="#0D9488" radius={[5, 5, 0, 0]} maxBarSize={28} />
                <Bar dataKey="target" name="Target Benchmark" fill="#CBD5E1" radius={[5, 5, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Middle Row: Today's Appointment Table + OP/IP Operational Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Today's Appointment Table */}
        <div className="xl:col-span-8 bg-white rounded-xl border border-slate-200/90 shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">Today&apos;s Appointments</h2>
              <p className="text-xs text-slate-500">
                Live outpatient schedule for {dayjs().format('DD MMM YYYY')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
                {['All', 'Upcoming', 'Pending', 'Completed'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setAptFilter(st)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      aptFilter === st ? 'bg-white text-ink-primary shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigate('/appointments')}
                className="text-xs font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 ml-1"
              >
                All Schedule <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4">Patient</th>
                  <th className="py-2.5 px-4">Doctor & Specialty</th>
                  <th className="py-2.5 px-4">Time Slot</th>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {todaysAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-500">
                      No appointments match this status for today.
                    </td>
                  </tr>
                ) : (
                  todaysAppointments.map((apt) => {
                    const pat = getPatientById(apt.patientId);
                    const doc = getDoctorById(apt.doctorId);
                    return (
                      <tr key={apt.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={pat?.fullName || apt.patientId} size="xs" />
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => navigate(`/patients/${apt.patientId}`)}
                                className="font-semibold text-ink-primary hover:text-teal-700 truncate block text-left"
                              >
                                {pat?.fullName || apt.patientId}
                              </button>
                              <span className="text-[10px] font-mono text-slate-400">{apt.id}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-ink-primary">{doc?.name || apt.doctorId}</p>
                          <p className="text-[11px] text-slate-500">{apt.department}</p>
                        </td>
                        <td className="py-3 px-4 font-semibold text-ink-primary whitespace-nowrap">
                          {apt.timeSlot}
                        </td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{apt.type}</td>
                        <td className="py-3 px-4">
                          <Badge status={apt.status} />
                        </td>
                        <td className="py-3 px-4 text-right">
                          {apt.status !== 'Completed' && apt.status !== 'Cancelled' ? (
                            <button
                              type="button"
                              onClick={() => updateAppointmentStatus(apt.id, 'Completed')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/80 transition-colors"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Complete
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => navigate('/appointments')}
                              className="text-[11px] font-medium text-slate-500 hover:text-ink-primary"
                            >
                              Details
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* OP / IP Operational Overview */}
        <div className="xl:col-span-4 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold text-ink-primary">OP / IP Operational Overview</h2>
                <p className="text-xs text-slate-500">Live outpatient queue & inpatient ward status</p>
              </div>
              <Activity className="w-4 h-4 text-teal-600" />
            </div>

            {/* OP Card */}
            <div className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-primary">
                  <ClipboardList className="w-3.5 h-3.5 text-teal-600" />
                  Outpatient (OP) Today
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/op-management')}
                  className="text-[11px] font-semibold text-teal-700 hover:underline"
                >
                  {operationalOverview.todaysOpTotal} Visits →
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="bg-white rounded-lg p-2 border border-slate-200/70">
                  <p className="text-sm font-bold text-amber-600">{operationalOverview.opWaiting}</p>
                  <p className="text-[10px] text-slate-500">Waiting</p>
                </div>
                <div className="bg-white rounded-lg p-2 border border-slate-200/70">
                  <p className="text-sm font-bold text-blue-600">{operationalOverview.opInRoom}</p>
                  <p className="text-[10px] text-slate-500">In Room</p>
                </div>
                <div className="bg-white rounded-lg p-2 border border-slate-200/70">
                  <p className="text-sm font-bold text-slate-600">{operationalOverview.opPending}</p>
                  <p className="text-[10px] text-slate-500">Pending</p>
                </div>
                <div className="bg-white rounded-lg p-2 border border-slate-200/70">
                  <p className="text-sm font-bold text-emerald-600">{operationalOverview.opCompleted}</p>
                  <p className="text-[10px] text-slate-500">Done</p>
                </div>
              </div>
            </div>

            {/* IP Card */}
            <div className="mt-3 p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-primary">
                  <BedDouble className="w-3.5 h-3.5 text-navy-900" />
                  Inpatient (IP) Wards
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/ip-management')}
                  className="text-[11px] font-semibold text-teal-700 hover:underline"
                >
                  {operationalOverview.ipActiveTotal} Active →
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white rounded-lg p-2 border border-slate-200/70">
                  <p className="text-sm font-bold text-blue-600">{operationalOverview.ipAdmitted}</p>
                  <p className="text-[10px] text-slate-500">Admitted</p>
                </div>
                <div className="bg-white rounded-lg p-2 border border-slate-200/70">
                  <p className="text-sm font-bold text-teal-700">{operationalOverview.ipTreatment}</p>
                  <p className="text-[10px] text-slate-500">Treatment</p>
                </div>
                <div className="bg-white rounded-lg p-2 border border-slate-200/70">
                  <p className="text-sm font-bold text-amber-600">{operationalOverview.ipReadyDischarge}</p>
                  <p className="text-[10px] text-slate-500">Discharge Due</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => navigate('/op-management')}
              className="py-2 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-ink-primary transition-colors"
            >
              OP Desk
            </button>
            <button
              type="button"
              onClick={() => navigate('/ip-management')}
              className="py-2 px-3 rounded-lg bg-navy-900 hover:bg-navy-800 text-xs font-semibold text-white transition-colors"
            >
              IP Admissions
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Department Performance, Bed Occupancy Visualization, Recent Hospital Activities */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Department Performance */}
        <div className="xl:col-span-5 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">Department Performance</h2>
              <p className="text-xs text-slate-500">Appointments & IP admissions across core specialties</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/analytics')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              Insights <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-[245px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentPerfData} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="department" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#E2E8F0', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="appointments" name="Appointments" fill="#101C2C" radius={[4, 4, 0, 0]} maxBarSize={22} />
                <Bar dataKey="admissions" name="IP Admissions" fill="#0D9488" radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bed Occupancy Visualization */}
        <div className="xl:col-span-3 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink-primary">Bed Occupancy</h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200/70">
                {bedSummary.occupancyRate}% Occupied
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {bedSummary.available} available of {bedSummary.total} total beds
            </p>

            {/* Multi-status capacity bar */}
            <div className="mt-3.5 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
              <div
                className="bg-rose-500 h-full transition-all"
                style={{ width: `${(bedSummary.occupied / bedSummary.total) * 100}%` }}
                title={`Occupied: ${bedSummary.occupied}`}
              />
              <div
                className="bg-amber-400 h-full transition-all"
                style={{ width: `${(bedSummary.reserved / bedSummary.total) * 100}%` }}
                title={`Reserved: ${bedSummary.reserved}`}
              />
              <div
                className="bg-slate-400 h-full transition-all"
                style={{ width: `${(bedSummary.maintenance / bedSummary.total) * 100}%` }}
                title={`Maintenance: ${bedSummary.maintenance}`}
              />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Occupied ({bedSummary.occupied})
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Free ({bedSummary.available})
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> Reserved ({bedSummary.reserved})
              </span>
            </div>

            {/* Per-Ward Occupancy Bars */}
            <div className="mt-4 space-y-2.5">
              {bedSummary.byWard.map((w) => (
                <div key={w.ward} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-ink-primary">{w.ward}</span>
                    <span className="text-slate-500 tabular-nums">
                      <strong className="text-ink-primary">{w.occupied}</strong>/{w.total} ({w.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        w.pct >= 75 ? 'bg-rose-500' : w.pct >= 50 ? 'bg-amber-500' : 'bg-teal-600'
                      }`}
                      style={{ width: `${w.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/bed-management')}
            className="mt-4 w-full py-2 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-ink-primary flex items-center justify-center gap-1.5 transition-colors"
          >
            Open Ward Board <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Recent Hospital Activities */}
        <div className="xl:col-span-4 bg-white rounded-xl border border-slate-200/90 shadow-card overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">Recent Hospital Activities</h2>
              <p className="text-xs text-slate-500">Live clinical & financial audit feed</p>
            </div>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              Live Feed
            </span>
          </div>
          <div className="p-4 space-y-3.5 max-h-[300px] overflow-y-auto flex-1">
            {activities.slice(0, 8).map((act) => {
              const cfg = ACTIVITY_ICONS[act.type] || ACTIVITY_ICONS.patient;
              const Icon = cfg.icon;
              return (
                <div key={act.id} className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${cfg.bg}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-ink-primary truncate">{act.title}</p>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">{act.timeAgo}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{act.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Action Modals */}
      <PatientFormModal isOpen={patientModalOpen} onClose={() => setPatientModalOpen(false)} />
      <DoctorFormModal isOpen={doctorModalOpen} onClose={() => setDoctorModalOpen(false)} />
      <AppointmentFormModal isOpen={aptModalOpen} onClose={() => setAptModalOpen(false)} />
      <InvoiceFormModal isOpen={invoiceModalOpen} onClose={() => setInvoiceModalOpen(false)} />
    </div>
  );
}
