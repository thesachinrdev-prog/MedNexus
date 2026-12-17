import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { AnimatePresence, motion } from 'framer-motion';
import {
  UserPlus,
  CalendarPlus,
  CalendarClock,
  UserCheck,
  CheckCircle2,
  ArrowRight,
  BedDouble,
  Clock3,
  Phone,
  Stethoscope,
  Play,
  ClipboardList,
  Search,
  Users,
  ReceiptIndianRupee,
  Activity,
  X,
  Ticket,
  FilePlus2,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { useUser } from '../../context/UserContext';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import PatientFormModal from '../../components/forms/PatientFormModal';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
import { calculateAge, formatDate, formatINR } from '../../utils/formatters';
import {
  DeskPage,
  DeskSegmentedTabs,
  DeskStatCard,
  DeskSurface,
  WaitingDurationBadge,
} from './components/FrontDeskUI';

function getGreeting() {
  const hour = dayjs().hour();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function ReceptionistDashboardPage() {
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const {
    patients,
    doctors,
    appointments,
    admissions,
    admissionRequests,
    beds,
    opVisits,
    invoices,
    activities,
    getPatientById,
    getDoctorById,
    updateAppointmentCheckIn,
    updateAppointmentStatus,
  } = useHospital();

  const today = dayjs().format('YYYY-MM-DD');
  const firstName = currentUser?.name?.split(' ')[0] || 'Coordinator';

  const [queueFilter, setQueueFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [regModalOpen, setRegModalOpen] = useState(false);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [bookDefaultPatient, setBookDefaultPatient] = useState('');
  const [bookDefaultDoctor, setBookDefaultDoctor] = useState('');

  const metrics = useMemo(() => {
    const todaysApts = appointments.filter(
      (a) => a.date === today && a.status !== 'Cancelled'
    );
    const todaysOp = opVisits.filter((v) => v.visitDate === today);
    const todaysRegs = patients.filter(
      (p) => (p.registrationDate || p.registeredDate) === today
    );

    // Unique patients interacting with the desk today
    const uniquePatientsToday = new Set([
      ...todaysApts.map((a) => a.patientId),
      ...todaysOp.map((v) => v.patientId),
      ...todaysRegs.map((p) => p.id),
    ]).size;

    const waitingQueue = todaysApts
      .filter(
        (a) =>
          (a.checkInStatus || 'Not Arrived') === 'Checked In' &&
          a.status !== 'Completed'
      )
      .sort((a, b) =>
        (a.checkedInAt || a.timeSlot || '').localeCompare(b.checkedInAt || b.timeSlot || '')
      );

    const notArrivedApts = todaysApts.filter(
      (a) =>
        (a.checkInStatus || 'Not Arrived') === 'Not Arrived' &&
        a.status !== 'Completed'
    );

    const pendingOpCount = todaysOp.filter((v) => v.status === 'Waiting' || v.status === 'Pending').length;
    const pendingIpRequests = (admissionRequests || []).filter((r) => r.status === 'Pending Bed').length;

    const inConsultCount = todaysApts.filter(
      (a) => a.checkInStatus === 'In Consultation' && a.status !== 'Completed'
    ).length;

    const completedCount = todaysApts.filter(
      (a) => a.status === 'Completed' || a.checkInStatus === 'Completed'
    ).length;

    const avgWaitMins = waitingQueue.length
      ? Math.round(
          waitingQueue.reduce(
            (sum, a) =>
              sum + Math.max(0, dayjs().diff(dayjs(a.checkedInAt || dayjs()), 'minute')),
            0
          ) / waitingQueue.length
        )
      : 0;

    const recentPatients = [...patients]
      .sort(
        (a, b) =>
          (b.registrationDate || b.registeredDate || '').localeCompare(
            a.registrationDate || a.registeredDate || ''
          ) || String(b.id).localeCompare(String(a.id))
      )
      .slice(0, 5);

    const availableBeds = beds.filter((b) => b.status === 'Available').length;
    const unpaidInvoices = invoices.filter((i) => i.paymentStatus !== 'Paid').length;

    return {
      uniquePatientsToday,
      todaysApts,
      todaysOp,
      todaysRegs,
      waitingQueue,
      notArrivedApts,
      pendingOpCount,
      pendingIpRequests,
      inConsultCount,
      completedCount,
      avgWaitMins,
      recentPatients,
      availableBeds,
      unpaidInvoices,
      activeAdmissions: admissions.filter((a) => a.status !== 'Discharged').length,
    };
  }, [
    appointments,
    opVisits,
    patients,
    admissionRequests,
    beds,
    invoices,
    admissions,
    today,
  ]);

  const scheduleCounts = useMemo(() => {
    const counts = {
      All: metrics.todaysApts.length,
      'Not Arrived': 0,
      'Checked In': 0,
      'In Consultation': 0,
      Completed: 0,
    };
    metrics.todaysApts.forEach((a) => {
      const st = a.status === 'Completed' ? 'Completed' : a.checkInStatus || 'Not Arrived';
      if (counts[st] !== undefined) counts[st] += 1;
    });
    return counts;
  }, [metrics.todaysApts]);

  const filteredSchedule = useMemo(() => {
    const q = search.trim().toLowerCase();
    return metrics.todaysApts.filter((apt) => {
      const patient = getPatientById(apt.patientId);
      const doctor = getDoctorById(apt.doctorId);
      const stage =
        apt.status === 'Completed' ? 'Completed' : apt.checkInStatus || 'Not Arrived';

      const matchesFilter = queueFilter === 'All' || stage === queueFilter;
      const matchesSearch =
        !q ||
        patient?.fullName?.toLowerCase().includes(q) ||
        patient?.id?.toLowerCase().includes(q) ||
        doctor?.name?.toLowerCase().includes(q) ||
        apt.department?.toLowerCase().includes(q) ||
        apt.id?.toLowerCase().includes(q) ||
        (apt.tokenNumber || '').toLowerCase().includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [metrics.todaysApts, queueFilter, search, getPatientById, getDoctorById]);

  const doctorAvailability = useMemo(() => {
    return doctors.slice(0, 6).map((doc) => {
      const todaysLoad = metrics.todaysApts.filter((a) => a.doctorId === doc.id).length;
      const waitingForDoc = metrics.waitingQueue.filter((a) => a.doctorId === doc.id).length;
      return { ...doc, todaysLoad, waitingForDoc };
    });
  }, [doctors, metrics.todaysApts, metrics.waitingQueue]);

  const openBookModal = (patientId = '', doctorId = '') => {
    setBookDefaultPatient(patientId);
    setBookDefaultDoctor(doctorId);
    setBookModalOpen(true);
  };

  const quickActions = [
    {
      label: 'Register Patient',
      hint: 'Auto MRN & duplicate guard',
      icon: UserPlus,
      onClick: () => setRegModalOpen(true),
      primary: false,
    },
    {
      label: 'Book Appointment',
      hint: 'Check slots & assign doctor',
      icon: CalendarPlus,
      onClick: () => openBookModal('', ''),
      primary: true,
    },
    {
      label: 'Check-in & Queue',
      hint: 'Generate token & track wait',
      icon: Ticket,
      onClick: () => navigate('/receptionist/check-in'),
    },
    {
      label: 'OP Registration',
      hint: 'Issue OP number & slip',
      icon: ClipboardList,
      onClick: () => navigate('/receptionist/op'),
    },
    {
      label: 'IP Coordination',
      hint: `${metrics.pendingIpRequests} pending bed`,
      icon: BedDouble,
      onClick: () => navigate('/receptionist/ip'),
    },
    {
      label: 'Collect Payment',
      hint: `${metrics.unpaidInvoices} open invoices`,
      icon: ReceiptIndianRupee,
      onClick: () => navigate('/receptionist/billing'),
    },
  ];

  return (
    <DeskPage>
      {/* Top Operations Header */}
      <div className="rounded-xl border border-[#E5EDF1] bg-white px-5 py-5 sm:px-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#64748B]">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#159B70] border border-[#A7F3D0] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#159B70]" />
              Main Atrium Desk A
            </span>
            <span>·</span>
            <span>{formatDate(today, 'dddd, DD MMM YYYY')}</span>
          </div>
          <h1 className="mt-2 text-[22px] sm:text-[24px] font-semibold tracking-[-0.025em] text-[#172B3A]">
            {getGreeting()}, {firstName}
          </h1>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Coordinate patient intake, live consultation queues, OP slips, and bed allocations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/receptionist/register')}
            className="inline-flex h-9 items-center gap-1.5 px-3.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] hover:border-[#CBD5E1] text-[12.5px] font-medium text-[#172B3A] transition-colors"
          >
            <FilePlus2 className="w-3.5 h-3.5 text-[#147F80]" />
            Full Intake Form
          </button>
          <button
            type="button"
            onClick={() => setRegModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 px-3.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] hover:border-[#CBD5E1] text-[12.5px] font-medium text-[#172B3A] transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5 text-[#147F80]" />
            Quick Register
          </button>
          <button
            type="button"
            onClick={() => openBookModal('', '')}
            className="inline-flex h-9 items-center gap-1.5 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold transition-colors shadow-[0_1px_2px_rgba(20,127,128,0.25)]"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Book Appointment
          </button>
        </div>
      </div>

      {/* 4 Core KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <DeskStatCard
          label="Today's Patients"
          value={metrics.uniquePatientsToday}
          subtext={`${metrics.todaysRegs.length} newly registered · ${metrics.todaysOp.length} OP visits`}
          icon={Users}
          tone="teal"
          onClick={() => navigate('/receptionist/patients')}
        />
        <DeskStatCard
          label="Appointments"
          value={metrics.todaysApts.length}
          subtext={`${metrics.inConsultCount} in consultation · ${metrics.completedCount} done`}
          icon={CalendarClock}
          tone="blue"
          onClick={() => navigate('/receptionist/schedule')}
        />
        <DeskStatCard
          label="Waiting Queue"
          value={metrics.waitingQueue.length}
          subtext={
            metrics.waitingQueue.length > 0
              ? `Avg wait ${metrics.avgWaitMins}m across checked-in tokens`
              : 'No patients currently waiting'
          }
          icon={Clock3}
          tone="amber"
          onClick={() => navigate('/receptionist/check-in')}
        />
        <DeskStatCard
          label="Pending Registrations"
          value={metrics.notArrivedApts.length + metrics.pendingIpRequests}
          subtext={`${metrics.notArrivedApts.length} expected arrivals · ${metrics.pendingIpRequests} IP bed requests`}
          icon={UserCheck}
          tone="emerald"
          onClick={() => navigate('/receptionist/ip')}
        />
      </div>

      {/* Quick Actions Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {quickActions.map((qa) => {
          const Icon = qa.icon;
          return (
            <button
              key={qa.label}
              type="button"
              onClick={qa.onClick}
              className="group rounded-xl border border-[#E5EDF1] bg-white px-3.5 py-3 text-left hover:border-[#147F80]/45 hover:bg-[#FAFCFC] transition-all duration-150"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1] flex items-center justify-center group-hover:bg-[#147F80] group-hover:text-white transition-colors">
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <ArrowRight className="w-3 h-3 text-[#CBD5E1] group-hover:text-[#147F80] group-hover:translate-x-0.5 transition-all" />
              </div>
              <p className="mt-2.5 text-[12.5px] font-semibold text-[#172B3A] leading-tight">
                {qa.label}
              </p>
              <p className="mt-0.5 text-[11px] text-[#64748B] truncate">{qa.hint}</p>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (7 cols): Today's Appointment Schedule + Doctor Availability */}
        <div className="xl:col-span-7 space-y-5 min-w-0">
          {/* Today's Appointment Schedule */}
          <DeskSurface
            title="Today's Appointment Schedule"
            subtitle="Check in arriving patients, assign queue tokens, and hand off to physicians."
            noPadding
            action={
              <button
                type="button"
                onClick={() => navigate('/receptionist/schedule')}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#147F80] hover:text-[#0F6B6C]"
              >
                Manage All
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
            footer={
              <div className="flex items-center justify-between">
                <span>
                  Showing {filteredSchedule.length} of {metrics.todaysApts.length} appointments today
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#159B70] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#159B70]" />
                  Live Front Desk Sync
                </span>
              </div>
            }
          >
            {/* Filter & Search Toolbar */}
            <div className="px-5 py-3 border-b border-[#F1F5F9] bg-[#FAFBFC] space-y-2.5">
              <div className="overflow-x-auto pb-0.5">
                <DeskSegmentedTabs
                  layoutId="dash-schedule-tabs"
                  value={queueFilter}
                  onChange={setQueueFilter}
                  options={[
                    { id: 'All', label: 'All', count: scheduleCounts.All },
                    { id: 'Not Arrived', label: 'Expected', count: scheduleCounts['Not Arrived'] },
                    { id: 'Checked In', label: 'Checked In', count: scheduleCounts['Checked In'] },
                    { id: 'In Consultation', label: 'In Consult', count: scheduleCounts['In Consultation'] },
                    { id: 'Completed', label: 'Completed', count: scheduleCounts.Completed },
                  ]}
                />
              </div>

              <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-[#E5EDF1] bg-white px-3 focus-within:border-[#147F80] focus-within:ring-2 focus-within:ring-[#147F80]/10 transition-all">
                <Search className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by patient, MRN, token, doctor, or department..."
                  className="w-full bg-transparent text-[12.5px] text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="text-[#94A3B8] hover:text-[#172B3A]"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </label>
            </div>

            {filteredSchedule.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  title="No matching appointments"
                  description="Adjust the stage filter or book a new appointment for today."
                  actionLabel="Book Appointment"
                  onAction={() => openBookModal('', '')}
                />
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F9]">
                <AnimatePresence initial={false}>
                  {filteredSchedule.map((apt) => {
                    const patient = getPatientById(apt.patientId);
                    const doctor = getDoctorById(apt.doctorId);
                    const stage =
                      apt.status === 'Completed'
                        ? 'Completed'
                        : apt.checkInStatus || 'Not Arrived';

                    return (
                      <motion.div
                        key={apt.id}
                        layout
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="px-5 py-3.5 hover:bg-[#F8FAFC] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-[74px] shrink-0 rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] py-1.5 px-2 text-center">
                            <p className="text-[11.5px] font-semibold text-[#172B3A] tabular-nums">
                              {apt.timeSlot}
                            </p>
                            <p className="text-[10px] font-mono text-[#64748B] truncate">
                              {apt.tokenNumber || apt.id}
                            </p>
                          </div>

                          <Avatar name={patient?.fullName || apt.patientId} size="sm" />

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(`/receptionist/patients/${apt.patientId}`)
                                }
                                className="text-[13px] font-semibold text-[#172B3A] hover:text-[#147F80] truncate transition-colors"
                              >
                                {patient?.fullName || apt.patientId}
                              </button>
                              <span className="text-[11px] text-[#64748B]">
                                {calculateAge(patient?.dob)}y · {patient?.gender || '—'}
                              </span>
                            </div>
                            <p className="text-[11.5px] text-[#64748B] truncate mt-0.5">
                              <span className="font-medium text-[#334155]">
                                {doctor?.name || apt.doctorId}
                              </span>
                              <span className="mx-1.5 text-[#CBD5E1]">·</span>
                              {apt.department}
                              <span className="mx-1.5 text-[#CBD5E1]">·</span>
                              {apt.type}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                          <Badge status={stage} />

                          {stage === 'Not Arrived' && (
                            <button
                              type="button"
                              onClick={() => updateAppointmentCheckIn(apt.id, 'Checked In')}
                              className="inline-flex h-8 items-center gap-1.5 px-2.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[11.5px] font-semibold transition-colors"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              Check in
                            </button>
                          )}

                          {stage === 'Checked In' && (
                            <button
                              type="button"
                              onClick={() =>
                                updateAppointmentCheckIn(apt.id, 'In Consultation')
                              }
                              className="inline-flex h-8 items-center gap-1.5 px-2.5 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-[11.5px] font-semibold transition-colors"
                            >
                              <Play className="w-3 h-3" />
                              Call in
                            </button>
                          )}

                          {stage === 'In Consultation' && (
                            <button
                              type="button"
                              onClick={() => updateAppointmentStatus(apt.id, 'Completed')}
                              className="inline-flex h-8 items-center gap-1.5 px-2.5 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#159B70] text-[11.5px] font-semibold transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Complete
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </DeskSurface>

          {/* Doctor Availability Panel */}
          <DeskSurface
            title="Doctor Availability"
            subtitle="Live consultant status, OP rooms, and today's scheduled load."
            action={
              <button
                type="button"
                onClick={() => navigate('/receptionist/doctors')}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#147F80] hover:text-[#0F6B6C]"
              >
                All {doctors.length} Doctors
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {doctorAvailability.map((doc) => (
                <div
                  key={doc.id}
                  className="p-3.5 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/60 hover:bg-white hover:border-[#CBDCE4] transition-all flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={doc.name} src={doc.photo} size="sm" />
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => navigate(`/receptionist/doctors/${doc.id}`)}
                          className="text-[12.5px] font-semibold text-[#172B3A] hover:text-[#147F80] truncate block text-left"
                        >
                          {doc.name}
                        </button>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {doc.department} · {doc.weeklySchedule?.[0]?.opRoom || 'OP'}
                        </p>
                      </div>
                    </div>
                    <Badge status={doc.status} />
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-[#E5EDF1]/80 text-[11px]">
                    <span className="text-[#64748B] tabular-nums">
                      {doc.todaysLoad} booked · {doc.waitingForDoc} waiting ·{' '}
                      <strong className="text-[#172B3A]">{formatINR(doc.consultationFee)}</strong>
                    </span>
                    <button
                      type="button"
                      disabled={doc.status === 'On Leave'}
                      onClick={() => openBookModal('', doc.id)}
                      className="font-semibold text-[#147F80] hover:text-[#0F6B6C] disabled:text-[#94A3B8] disabled:cursor-not-allowed"
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </DeskSurface>
        </div>

        {/* RIGHT COLUMN (5 cols): Live Queue + Recent Registrations + Recent Activities */}
        <div className="xl:col-span-5 space-y-5 min-w-0">
          {/* Live Patient Queue */}
          <DeskSurface
            title="Live Patient Queue"
            subtitle="Tokens checked in and waiting for consultation"
            action={
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F0FDFA] border border-[#CCFBF1] text-[11px] font-semibold text-[#147F80] tabular-nums">
                {metrics.waitingQueue.length} waiting
              </span>
            }
          >
            {metrics.waitingQueue.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E5EDF1] bg-[#FAFBFC] py-7 px-4 text-center">
                <Clock3 className="w-5 h-5 text-[#94A3B8] mx-auto" />
                <p className="mt-2 text-[12.5px] font-semibold text-[#172B3A]">
                  Waiting queue is clear
                </p>
                <p className="mt-0.5 text-[11.5px] text-[#64748B]">
                  Checked-in patients and walk-ins will appear here with token numbers.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {metrics.waitingQueue.slice(0, 5).map((apt, idx) => {
                  const patient = getPatientById(apt.patientId);
                  const doctor = getDoctorById(apt.doctorId);

                  return (
                    <div
                      key={apt.id}
                      className="p-3 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 hover:bg-white hover:border-[#CBDCE4] transition-all flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="px-2 py-1 rounded-lg bg-[#172B3A] text-white font-mono text-[11px] font-semibold tabular-nums shrink-0">
                          {apt.tokenNumber || `T-${101 + idx}`}
                        </span>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/receptionist/patients/${apt.patientId}`)
                            }
                            className="text-[12.5px] font-semibold text-[#172B3A] hover:text-[#147F80] truncate block text-left"
                          >
                            {patient?.fullName || apt.patientId}
                          </button>
                          <p className="text-[11px] text-[#64748B] truncate">
                            {doctor?.name || apt.doctorId} · {apt.timeSlot}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <WaitingDurationBadge checkedInAt={apt.checkedInAt} />
                        <button
                          type="button"
                          onClick={() =>
                            updateAppointmentCheckIn(apt.id, 'In Consultation')
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[11px] font-semibold transition-colors"
                        >
                          Call in
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="mt-3 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-[11.5px]">
              <span className="text-[#64748B]">Need to register a walk-in?</span>
              <button
                type="button"
                onClick={() => navigate('/receptionist/check-in')}
                className="font-semibold text-[#147F80] hover:underline inline-flex items-center gap-1"
              >
                Open Check-in & Queue
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </DeskSurface>

          {/* Recently Registered Patients */}
          <DeskSurface
            title="Recently Registered Patients"
            subtitle="Latest MRNs synced across clinical portals"
            action={
              <button
                type="button"
                onClick={() => navigate('/receptionist/patients')}
                className="text-[12px] font-semibold text-[#147F80] hover:text-[#0F6B6C]"
              >
                Directory
              </button>
            }
          >
            <div className="divide-y divide-[#F1F5F9] -my-1.5">
              {metrics.recentPatients.map((patient) => (
                <div
                  key={patient.id}
                  className="py-2.5 flex items-center justify-between gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/receptionist/patients/${patient.id}`)}
                    className="flex items-center gap-2.5 min-w-0 text-left group"
                  >
                    <Avatar name={patient.fullName} size="xs" />
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-[#172B3A] group-hover:text-[#147F80] truncate transition-colors">
                        {patient.fullName}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate flex items-center gap-1">
                        <span className="font-mono">{patient.id}</span>
                        <span>·</span>
                        <Phone className="w-2.5 h-2.5 shrink-0" />
                        <span>{patient.phone}</span>
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge status={patient.status} showDot={false} />
                    <button
                      type="button"
                      onClick={() => openBookModal(patient.id, '')}
                      className="px-2 py-1 rounded-md border border-[#E5EDF1] hover:border-[#147F80] hover:bg-[#F0FDFA] text-[11px] font-semibold text-[#147F80] transition-colors"
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </DeskSurface>

          {/* Recent Activities */}
          <DeskSurface
            title="Recent Activities"
            subtitle="Real-time front-desk & operational audit stream"
            action={
              <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                <Activity className="w-3.5 h-3.5 text-[#147F80]" />
                Live
              </span>
            }
          >
            <div className="space-y-3">
              {activities.slice(0, 6).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#147F80] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[12px] font-semibold text-[#172B3A] truncate">
                        {act.title}
                      </p>
                      <span className="text-[10.5px] text-[#94A3B8] shrink-0">
                        {act.timeAgo}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#64748B] truncate mt-0.5">
                      {act.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-[11.5px]">
              <span className="text-[#64748B]">
                <strong className="text-[#172B3A]">{metrics.availableBeds}</strong> beds available ·{' '}
                <strong className="text-[#172B3A]">{metrics.activeAdmissions}</strong> inpatients
              </span>
              <button
                type="button"
                onClick={() => navigate('/receptionist/reports')}
                className="font-semibold text-[#147F80] hover:underline"
              >
                Daily Report
              </button>
            </div>
          </DeskSurface>
        </div>
      </div>

      {/* Shared Modals */}
      <PatientFormModal
        isOpen={regModalOpen}
        onClose={() => setRegModalOpen(false)}
      />

      <AppointmentFormModal
        isOpen={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        defaultPatientId={bookDefaultPatient}
        defaultDoctorId={bookDefaultDoctor}
      />
    </DeskPage>
  );
}
