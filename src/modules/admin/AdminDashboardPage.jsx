import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Users,
  Stethoscope,
  IdCard,
  CalendarClock,
  Bed,
  BedDouble,
  IndianRupee,
  Wallet,
  UserPlus,
  CalendarPlus,
  ReceiptIndianRupee,
  Zap,
  ChevronDown,
  ArrowRight,
  Search,
  FlaskConical,
  Pill,
  Activity,
  CheckCircle2,
  CreditCard,
  ClipboardList,
  LogOut,
  Megaphone,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Avatar from '../../components/common/Avatar';
import PatientFormModal from '../../components/forms/PatientFormModal';
import DoctorFormModal from '../../components/forms/DoctorFormModal';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
import InvoiceFormModal from '../../components/forms/InvoiceFormModal';
import { AdminPage, AdminStatCard, AdminSurface, AdminSegmentedTabs } from './components/AdminUI';
import AdminAnalyticsCharts from './components/AdminAnalyticsCharts';
import {
  computeMedicineStockStatus,
  formatDate,
  formatINR,
  formatNumberIN,
} from '../../utils/formatters';
import { EASE_OUT, popoverMotion } from '../../utils/motion';

const ACTIVITY_STYLE = {
  patient: { icon: UserPlus, cls: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]' },
  payment: { icon: CreditCard, cls: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]' },
  appointment: { icon: CheckCircle2, cls: 'bg-[#EFF6FF] text-[#3B82F6] border-[#DBEAFE]' },
  admission: { icon: BedDouble, cls: 'bg-[#FFFBEB] text-[#E5A23C] border-[#FDE68A]' },
  discharge: { icon: LogOut, cls: 'bg-[#F1F6F9] text-[#64748B] border-[#E5EDF1]' },
  doctor: { icon: Stethoscope, cls: 'bg-[#EFF6FF] text-[#3B82F6] border-[#DBEAFE]' },
  op: { icon: ClipboardList, cls: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]' },
  lab: { icon: FlaskConical, cls: 'bg-[#F1F6F9] text-[#172B3A] border-[#E5EDF1]' },
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const {
    settings,
    departments,
    patients,
    doctors,
    staff,
    appointments,
    opVisits,
    admissions,
    beds,
    medicines,
    labRequests,
    invoices,
    activities,
    getPatientById,
    getDoctorById,
  } = useHospital();

  const [analyticsRange, setAnalyticsRange] = useState('6m');
  const [opsTab, setOpsTab] = useState('appointments');
  const [opsSearch, setOpsSearch] = useState('');
  const [quickOpen, setQuickOpen] = useState(false);

  const [patientModal, setPatientModal] = useState(false);
  const [doctorModal, setDoctorModal] = useState(false);
  const [aptModal, setAptModal] = useState(false);
  const [invoiceModal, setInvoiceModal] = useState(false);

  const quickRef = useRef(null);
  const today = dayjs().format('YYYY-MM-DD');

  useEffect(() => {
    const onOutside = (e) => {
      if (quickRef.current && !quickRef.current.contains(e.target)) setQuickOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  // Top-level live command KPIs
  const kpis = useMemo(() => {
    const totalPatients = patients.length;
    const totalDoctors = doctors.length;
    const activeDoctors = doctors.filter((d) => d.status !== 'On Leave').length;
    const totalStaff = staff.length;
    const onDutyStaff = staff.filter((s) => s.status !== 'On Leave').length;

    const todaysApts = appointments.filter((a) => a.date === today);
    const todaysCompleted = todaysApts.filter((a) => a.status === 'Completed').length;

    const availableBeds = beds.filter((b) => b.status === 'Available').length;
    const occupiedBeds = beds.filter((b) => b.status === 'Occupied').length;
    const totalBeds = beds.length;
    const bedPct = totalBeds ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    const monthlyRevenue = invoices.reduce((s, inv) => s + (Number(inv.paidAmount) || 0), 0);
    const totalBilled = invoices.reduce((s, inv) => s + (Number(inv.totalAmount) || 0), 0);
    const pendingPayments = Math.max(0, totalBilled - monthlyRevenue);
    const pendingInvoiceCount = invoices.filter((i) => i.paymentStatus !== 'Paid').length;

    return {
      totalPatients,
      totalDoctors,
      activeDoctors,
      totalStaff,
      onDutyStaff,
      todaysAppointments: todaysApts.length,
      todaysCompleted,
      availableBeds,
      occupiedBeds,
      totalBeds,
      bedPct,
      monthlyRevenue,
      pendingPayments,
      pendingInvoiceCount,
    };
  }, [patients, doctors, staff, appointments, beds, invoices, today]);

  // Operational queues
  const opsData = useMemo(() => {
    const todaysApts = appointments.filter((a) => a.date === today);
    const recentRegs = [...patients].sort((a, b) =>
      String(b.registrationDate || b.registeredDate || '').localeCompare(
        String(a.registrationDate || a.registeredDate || '')
      )
    );
    const recentAdmissions = admissions.filter((a) => a.status !== 'Discharged');
    const upcomingDischarges = admissions
      .filter((a) => a.status !== 'Discharged')
      .sort((a, b) => String(a.expectedDischargeDate || '').localeCompare(String(b.expectedDischargeDate || '')));
    const pendingLabs = labRequests.filter((l) => l.testStatus !== 'Completed');
    const lowStockMeds = medicines
      .map((m) => ({ ...m, stockStatus: computeMedicineStockStatus(m) }))
      .filter((m) => m.stockStatus === 'Low Stock' || m.stockStatus === 'Out of Stock' || m.stockStatus === 'Expiring Soon');
    const outstandingInvoices = invoices.filter((inv) => inv.paymentStatus !== 'Paid');

    return {
      appointments: todaysApts,
      registrations: recentRegs,
      admissions: recentAdmissions,
      discharges: upcomingDischarges,
      labs: pendingLabs,
      pharmacy: lowStockMeds,
      billing: outstandingInvoices,
    };
  }, [appointments, patients, admissions, labRequests, medicines, invoices, today]);

  const filteredOpsRows = useMemo(() => {
    const list = opsData[opsTab] || [];
    const q = opsSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter((row) => {
      const pat = row.patientId ? getPatientById(row.patientId) : null;
      const doc = row.doctorId ? getDoctorById(row.doctorId) : null;
      return JSON.stringify({ row, patName: pat?.fullName, docName: doc?.name })
        .toLowerCase()
        .includes(q);
    });
  }, [opsData, opsTab, opsSearch, getPatientById, getDoctorById]);

  const opsColumns = useMemo(() => {
    if (opsTab === 'appointments') {
      return [
        { key: 'id', label: 'ID', sortable: true, render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span> },
        {
          key: 'patientId',
          label: 'Patient',
          sortable: true,
          render: (r) => {
            const pat = getPatientById(r.patientId);
            return (
              <div className="flex items-center gap-2.5">
                <Avatar name={pat?.fullName || r.patientId} size="xs" />
                <div>
                  <p className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</p>
                  <p className="text-[11px] text-[#64748B]">{r.type || 'Consultation'}</p>
                </div>
              </div>
            );
          },
        },
        {
          key: 'doctorId',
          label: 'Doctor & Dept',
          sortable: true,
          render: (r) => {
            const doc = getDoctorById(r.doctorId);
            return (
              <div>
                <p className="text-xs font-medium text-[#172B3A]">{doc?.name || r.doctorId}</p>
                <p className="text-[11px] text-[#64748B]">{r.department}</p>
              </div>
            );
          },
        },
        { key: 'timeSlot', label: 'Time Slot', sortable: true, render: (r) => <span className="text-xs font-medium text-[#172B3A]">{r.timeSlot}</span> },
        { key: 'status', label: 'Status', sortable: true, render: (r) => <Badge status={r.status} /> },
      ];
    }
    if (opsTab === 'registrations') {
      return [
        { key: 'id', label: 'Patient ID', sortable: true, render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span> },
        {
          key: 'fullName',
          label: 'Patient',
          sortable: true,
          render: (r) => (
            <div className="flex items-center gap-2.5">
              <Avatar name={r.fullName} size="xs" />
              <div>
                <p className="text-xs font-semibold text-[#172B3A]">{r.fullName}</p>
                <p className="text-[11px] text-[#64748B]">{r.gender} · {r.bloodGroup}</p>
              </div>
            </div>
          ),
        },
        { key: 'phone', label: 'Contact', render: (r) => <span className="text-xs text-[#64748B]">{r.phone}</span> },
        { key: 'registrationDate', label: 'Registered', sortable: true, render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.registrationDate || r.registeredDate)}</span> },
        { key: 'status', label: 'Status', sortable: true, render: (r) => <Badge status={r.status} /> },
      ];
    }
    if (opsTab === 'admissions' || opsTab === 'discharges') {
      return [
        { key: 'id', label: 'Admission ID', sortable: true, render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span> },
        {
          key: 'patientId',
          label: 'Patient',
          render: (r) => {
            const pat = getPatientById(r.patientId);
            return (
              <div>
                <p className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</p>
                <p className="text-[11px] text-[#64748B] truncate max-w-[200px]">{r.diagnosis}</p>
              </div>
            );
          },
        },
        {
          key: 'ward',
          label: 'Ward / Bed',
          sortable: true,
          render: (r) => (
            <div>
              <p className="text-xs font-medium text-[#172B3A]">{r.ward}</p>
              <p className="text-[11px] font-mono text-[#147F80]">{r.bedNumber}</p>
            </div>
          ),
        },
        {
          key: 'expectedDischargeDate',
          label: opsTab === 'discharges' ? 'Est. Discharge' : 'Admitted',
          sortable: true,
          render: (r) => (
            <span className="text-xs text-[#64748B]">
              {formatDate(opsTab === 'discharges' ? r.expectedDischargeDate : r.admissionDate)}
            </span>
          ),
        },
        { key: 'status', label: 'Status', sortable: true, render: (r) => <Badge status={r.status} /> },
      ];
    }
    if (opsTab === 'labs') {
      return [
        { key: 'id', label: 'Lab ID', sortable: true, render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span> },
        {
          key: 'patientId',
          label: 'Patient',
          render: (r) => {
            const pat = getPatientById(r.patientId);
            return <span className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</span>;
          },
        },
        { key: 'testName', label: 'Diagnostic Test', sortable: true, render: (r) => <span className="text-xs font-medium text-[#172B3A]">{r.testName}</span> },
        { key: 'sampleStatus', label: 'Sample', render: (r) => <Badge status={r.sampleStatus} /> },
        { key: 'testStatus', label: 'Status', render: (r) => <Badge status={r.testStatus} /> },
      ];
    }
    if (opsTab === 'pharmacy') {
      return [
        { key: 'id', label: 'SKU', sortable: true, render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span> },
        {
          key: 'name',
          label: 'Medicine & Batch',
          sortable: true,
          render: (r) => (
            <div>
              <p className="text-xs font-semibold text-[#172B3A]">{r.name}</p>
              <p className="text-[11px] text-[#64748B]">{r.manufacturer} · Batch {r.batchNumber}</p>
            </div>
          ),
        },
        {
          key: 'stockQuantity',
          label: 'Qty / Reorder',
          sortable: true,
          render: (r) => (
            <span className="text-xs font-semibold text-[#172B3A] tabular-nums">
              {r.stockQuantity} / {r.reorderLevel}
            </span>
          ),
        },
        { key: 'expiryDate', label: 'Expiry', sortable: true, render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.expiryDate)}</span> },
        { key: 'stockStatus', label: 'Alert', render: (r) => <Badge status={r.stockStatus} /> },
      ];
    }
    return [
      { key: 'id', label: 'Invoice', sortable: true, render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span> },
      {
        key: 'patientId',
        label: 'Patient',
        render: (r) => {
          const pat = getPatientById(r.patientId);
          return <span className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</span>;
        },
      },
      { key: 'totalAmount', label: 'Billed', sortable: true, render: (r) => <span className="text-xs font-medium tabular-nums">{formatINR(r.totalAmount)}</span> },
      {
        key: 'due',
        label: 'Balance Due',
        render: (r) => (
          <span className="text-xs font-semibold text-[#DC6262] tabular-nums">
            {formatINR(Math.max(0, (Number(r.totalAmount) || 0) - (Number(r.paidAmount) || 0)))}
          </span>
        ),
      },
      { key: 'paymentStatus', label: 'Status', render: (r) => <Badge status={r.paymentStatus} /> },
    ];
  }, [opsTab, getPatientById, getDoctorById]);

  const wardAvailability = useMemo(() => {
    const wards = ['General Ward', 'ICU', 'Private Ward', 'Semi-Private Ward', 'Emergency Ward'];
    return wards.map((w) => {
      const list = beds.filter((b) => b.ward === w);
      const avail = list.filter((b) => b.status === 'Available');
      const occ = list.filter((b) => b.status === 'Occupied');
      return {
        ward: w,
        total: list.length,
        available: avail.length,
        occupied: occ.length,
        pct: list.length ? Math.round((occ.length / list.length) * 100) : 0,
        freeBeds: avail.slice(0, 4),
      };
    });
  }, [beds]);

  const opsRouteMap = {
    appointments: '/admin/appointments',
    registrations: '/admin/patients',
    admissions: '/admin/ip-management',
    discharges: '/admin/ip-management',
    labs: '/admin/laboratory',
    pharmacy: '/admin/pharmacy',
    billing: '/admin/billing',
  };

  return (
    <AdminPage>
      {/* Command Header */}
      <PageHeader
        title="Hospital Command Centre"
        subtitle={`Real-time operational intelligence across ${departments.filter((d) => d.active).length} active departments · ${settings.hospitalName}`}
        badge={
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] font-medium text-[#16A37A]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16A37A]" />
            Live Operations
          </span>
        }
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/admin/notifications')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E5EDF1] hover:border-[#147F80]/50 text-xs font-medium text-[#172B3A] transition-colors"
            >
              <Megaphone className="w-3.5 h-3.5 text-[#147F80]" />
              Broadcast
            </button>

            <div ref={quickRef} className="relative">
              <button
                type="button"
                onClick={() => setQuickOpen((o) => !o)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[13px] font-medium shadow-sm transition-colors"
              >
                <Zap className="w-4 h-4" />
                Quick Actions
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </button>

              <AnimatePresence>
                {quickOpen && (
                  <motion.div
                    {...popoverMotion}
                    className="absolute right-0 mt-2 w-60 bg-white rounded-xl border border-[#E5EDF1] shadow-card-hover z-30 p-1.5 space-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setQuickOpen(false);
                        setPatientModal(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg transition-colors"
                    >
                      <UserPlus className="w-4 h-4 text-[#147F80]" />
                      Register New Patient
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickOpen(false);
                        setAptModal(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg transition-colors"
                    >
                      <CalendarPlus className="w-4 h-4 text-[#3B82F6]" />
                      Schedule Appointment
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickOpen(false);
                        setDoctorModal(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg transition-colors"
                    >
                      <Stethoscope className="w-4 h-4 text-[#147F80]" />
                      Onboard Doctor
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickOpen(false);
                        setInvoiceModal(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg transition-colors"
                    >
                      <ReceiptIndianRupee className="w-4 h-4 text-[#16A37A]" />
                      Create Patient Invoice
                    </button>
                    <div className="border-t border-[#F1F6F9] my-1" />
                    <button
                      type="button"
                      onClick={() => {
                        setQuickOpen(false);
                        navigate('/admin/bed-management');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg transition-colors"
                    >
                      <Bed className="w-4 h-4 text-[#E5A23C]" />
                      Allocate Ward / Bed
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        }
      />

      {/* Executive Command Summary Strip */}
      <section
        aria-label="Executive Command Overview"
        className="relative overflow-hidden rounded-[16px] bg-[#0F2433] border border-[#1E3A4C] px-5 py-4 sm:px-6 sm:py-5 text-white shadow-[0_8px_24px_-12px_rgba(15,36,51,0.38)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(20,127,128,0.28),transparent_70%)]"
        />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5EEAD4]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#5EEAD4]" />
              Executive Command · {dayjs().format('DD MMM YYYY')}
            </div>
            <h2 className="text-base sm:text-lg font-semibold tracking-[-0.015em] text-white">
              {kpis.occupiedBeds} of {kpis.totalBeds} inpatient beds occupied ({kpis.bedPct}%) · {kpis.activeDoctors} physicians &amp; {kpis.onDutyStaff} staff on duty
            </h2>
            <p className="text-xs text-[#94A3B8]">
              {opsData.labs.length} pending diagnostic requisitions · {opsData.pharmacy.length} pharmacy alerts · {opsData.billing.length} open receivables ({formatINR(kpis.pendingPayments)})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-white/[0.06] border border-white/10 min-w-[140px]">
              <div className="flex items-center justify-between text-[11px] text-[#CBD5E1]">
                <span>Hospital Capacity</span>
                <span className="font-semibold text-white tabular-nums">{kpis.bedPct}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#147F80] transition-all duration-500"
                  style={{ width: `${kpis.bedPct}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/bed-management')}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white transition-colors"
            >
              <Bed className="w-3.5 h-3.5 text-[#5EEAD4]" />
              Ward &amp; Bed Console
            </button>
          </div>
        </div>
      </section>

      {/* 8 Top-Level Executive Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminStatCard
          index={0}
          title="Total Patients"
          value={formatNumberIN(kpis.totalPatients)}
          change="+12.4%"
          comparison="vs last month"
          trend="up"
          icon={Users}
          tone="teal"
          subtitle="Active & historical registry"
          onClick={() => navigate('/admin/patients')}
        />
        <AdminStatCard
          index={1}
          title="Total Doctors"
          value={formatNumberIN(kpis.totalDoctors)}
          change={`${kpis.activeDoctors} active`}
          comparison={`across ${departments.filter((d) => d.active).length} depts`}
          trend="up"
          icon={Stethoscope}
          tone="blue"
          subtitle="Consultants & specialists"
          onClick={() => navigate('/admin/doctors')}
        />
        <AdminStatCard
          index={2}
          title="Total Staff"
          value={formatNumberIN(kpis.totalStaff)}
          change={`${kpis.onDutyStaff} on duty`}
          comparison="shift coverage"
          trend="up"
          icon={IdCard}
          tone="slate"
          subtitle="Nursing, lab, pharmacy & ops"
          onClick={() => navigate('/admin/staff')}
        />
        <AdminStatCard
          index={3}
          title="Today's Appointments"
          value={formatNumberIN(kpis.todaysAppointments)}
          change={`${kpis.todaysCompleted} completed`}
          comparison="OP schedule today"
          trend="up"
          icon={CalendarClock}
          tone="teal"
          subtitle={`${appointments.length} total cycle bookings`}
          onClick={() => navigate('/admin/appointments')}
        />
        <AdminStatCard
          index={4}
          title="Available Beds"
          value={`${kpis.availableBeds}`}
          change={`of ${kpis.totalBeds} total`}
          comparison="ready for admission"
          trend={kpis.availableBeds >= 6 ? 'up' : 'down'}
          icon={Bed}
          tone="emerald"
          subtitle="Clean & cleared across 5 wards"
          onClick={() => navigate('/admin/bed-management')}
        />
        <AdminStatCard
          index={5}
          title="Occupied Beds"
          value={`${kpis.occupiedBeds}`}
          change={`${kpis.bedPct}% occupancy`}
          comparison="live IP utilization"
          trend={kpis.bedPct < 85 ? 'up' : 'down'}
          icon={BedDouble}
          tone="amber"
          subtitle={`${admissions.filter((a) => a.status !== 'Discharged').length} active inpatients`}
          onClick={() => navigate('/admin/ip-management')}
        />
        <AdminStatCard
          index={6}
          title="Monthly Revenue"
          value={formatINR(kpis.monthlyRevenue)}
          change="+14.6%"
          comparison="collected receipts"
          trend="up"
          icon={IndianRupee}
          tone="emerald"
          subtitle="OP, IP, diagnostics & pharmacy"
          onClick={() => navigate('/admin/billing')}
        />
        <AdminStatCard
          index={7}
          title="Pending Payments"
          value={formatINR(kpis.pendingPayments)}
          change={`${kpis.pendingInvoiceCount} open`}
          comparison="receivable balances"
          trend={kpis.pendingInvoiceCount > 0 ? 'down' : 'up'}
          icon={Wallet}
          tone="critical"
          subtitle="Follow-up & TPA settlements"
          onClick={() => navigate('/admin/billing')}
        />
      </div>

      {/* 8 Recharts Visualizations */}
      <AdminAnalyticsCharts
        range={analyticsRange}
        onRangeChange={setAnalyticsRange}
        patients={patients}
        doctors={doctors}
        appointments={appointments}
        admissions={admissions}
        opVisits={opVisits}
        beds={beds}
        invoices={invoices}
        departments={departments}
      />

      {/* Hospital Operations Overview: Interactive Multi-Queue Operations Table */}
      <AdminSurface
        icon={Activity}
        title="Hospital Operations Overview"
        subtitle="Filterable live queues across appointments, intake, admissions, discharges, diagnostics, pharmacy, and receivables"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-56">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={opsSearch}
                onChange={(e) => setOpsSearch(e.target.value)}
                placeholder="Filter active queue..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F8FAFC] border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:bg-white focus:border-[#147F80]"
              />
            </div>
            <button
              type="button"
              onClick={() => navigate(opsRouteMap[opsTab] || '/admin/dashboard')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-xs font-medium text-[#147F80] hover:bg-[#CCFBF1]/50 transition-colors"
            >
              Open Module <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <AdminSegmentedTabs
            layoutId="admin-ops-queue-tab"
            value={opsTab}
            onChange={(next) => {
              setOpsTab(next);
              setOpsSearch('');
            }}
            options={[
              { id: 'appointments', label: "Today's Appointments", count: opsData.appointments.length },
              { id: 'registrations', label: 'Recent Registrations', count: opsData.registrations.length },
              { id: 'admissions', label: 'Recent Admissions', count: opsData.admissions.length },
              { id: 'discharges', label: 'Upcoming Discharges', count: opsData.discharges.length },
              { id: 'labs', label: 'Pending Labs', count: opsData.labs.length },
              { id: 'pharmacy', label: 'Low Stock', count: opsData.pharmacy.length },
              { id: 'billing', label: 'Outstanding Payments', count: opsData.billing.length },
            ]}
          />

          <DataTable
            columns={opsColumns}
            data={filteredOpsRows}
            pageSize={5}
            onRowClick={() => navigate(opsRouteMap[opsTab] || '/admin/dashboard')}
            emptyTitle="No records in this queue"
            emptyDescription="All items matching your current filter have been resolved."
          />
        </div>
      </AdminSurface>

      {/* Live Facility Grid: Available Bed Overview + Recent Hospital Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AdminSurface
          className="lg:col-span-6"
          icon={Bed}
          title="Available Bed Overview"
          subtitle="Real-time bed capacity and open bay identifiers across hospital wards"
          action={
            <button
              type="button"
              onClick={() => navigate('/admin/bed-management')}
              className="text-xs font-medium text-[#147F80] hover:underline"
            >
              Manage Wards
            </button>
          }
        >
          <div className="space-y-3.5">
            {wardAvailability.map((w) => (
              <div
                key={w.ward}
                className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#172B3A]">{w.ward}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {w.occupied} occupied · {w.available} available of {w.total} beds
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#147F80] tabular-nums">{w.pct}% Full</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E5EDF1] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${w.pct}%` }}
                    transition={{ duration: 0.5, ease: EASE_OUT }}
                    className={`h-full rounded-full ${
                      w.pct >= 85 ? 'bg-[#DC5555]' : w.pct >= 65 ? 'bg-[#E5A23C]' : 'bg-[#147F80]'
                    }`}
                  />
                </div>
                {w.freeBeds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-[10.5px] text-[#64748B]">Open bays:</span>
                    {w.freeBeds.map((b) => (
                      <span
                        key={b.id}
                        className="px-2 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[10.5px] font-mono font-medium text-[#16A37A]"
                      >
                        {b.bedNumber}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </AdminSurface>

        <AdminSurface
          className="lg:col-span-6"
          icon={Activity}
          title="Recent Hospital Activities"
          subtitle="Live chronological audit feed of clinical, operational & financial updates"
          action={
            <button
              type="button"
              onClick={() => navigate('/admin/notifications')}
              className="text-xs font-medium text-[#147F80] hover:underline"
            >
              Alerts Center
            </button>
          }
        >
          <div className="space-y-3 max-h-[370px] overflow-y-auto pr-1">
            {activities.map((act) => {
              const cfg = ACTIVITY_STYLE[act.type] || ACTIVITY_STYLE.patient;
              const Icon = cfg.icon;
              return (
                <div
                  key={act.id}
                  className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F8FAFC] border border-transparent hover:border-[#E5EDF1] transition-colors"
                >
                  <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${cfg.cls}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#172B3A] truncate">{act.title}</p>
                      <span className="text-[10.5px] text-[#64748B] whitespace-nowrap">{act.timeAgo}</span>
                    </div>
                    <p className="text-[11.5px] text-[#64748B] mt-0.5">{act.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </AdminSurface>
      </div>

      {/* Integrated Quick Action Modals */}
      <PatientFormModal isOpen={patientModal} onClose={() => setPatientModal(false)} />
      <DoctorFormModal isOpen={doctorModal} onClose={() => setDoctorModal(false)} />
      <AppointmentFormModal isOpen={aptModal} onClose={() => setAptModal(false)} />
      <InvoiceFormModal isOpen={invoiceModal} onClose={() => setInvoiceModal(false)} />
    </AdminPage>
  );
}
