import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { motion } from 'framer-motion';
import {
  CalendarClock,
  Users,
  CheckCircle2,
  Clock,
  CalendarDays,
  Pill,
  FlaskConical,
  ArrowRight,
  Stethoscope,
  Send,
  Play,
  FileText,
  Activity,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { useUser } from '../../context/UserContext';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { calculateAge, formatDate } from '../../utils/formatters';
import { EASE_OUT } from '../../utils/motion';
import { DocPage, DocStatCard, DocSurface } from './components/DoctorUI';
import DoctorAnalyticsCharts from './components/DoctorAnalyticsCharts';

const LAB_PANELS = [
  'Complete Blood Count',
  'Blood Glucose',
  'Lipid Profile',
  'Thyroid Profile',
  'Liver Function Test',
  'Kidney Function Test',
  'Urine Analysis',
];

function getGreeting() {
  const h = dayjs().hour();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DoctorDashboardPage() {
  const navigate = useNavigate();
  const { activeDoctorId } = useUser();
  const {
    doctors,
    patients,
    appointments,
    admissions,
    opVisits,
    prescriptions,
    labRequests,
    referrals,
    medicines,
    getPatientById,
    updateDoctor,
    updateAppointmentCheckIn,
    updateAppointmentStatus,
    updateAppointmentNotes,
    addPrescription,
    createLabRequest,
  } = useHospital();

  const doctor = doctors.find((d) => d.id === activeDoctorId) || doctors[0];
  const today = dayjs().format('YYYY-MM-DD');

  const [noteTarget, setNoteTarget] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [rxModalOpen, setRxModalOpen] = useState(false);
  const [rxForm, setRxForm] = useState({
    patientId: '',
    appointmentId: '',
    medication: '',
    dosage: '1 tablet',
    frequency: 'Once daily',
    duration: '14 days',
    instructions: 'Take after meals.',
  });
  const [labModalOpen, setLabModalOpen] = useState(false);
  const [labForm, setLabForm] = useState({
    patientId: '',
    testName: LAB_PANELS[0],
  });

  const doctorData = useMemo(() => {
    const myApts = appointments.filter((a) => a.doctorId === doctor.id);
    const todaysApts = myApts
      .filter((a) => a.date === today && a.status !== 'Cancelled')
      .sort((a, b) => (a.timeSlot || '').localeCompare(b.timeSlot || ''));
    const upcomingApts = myApts
      .filter((a) => a.date > today && (a.status === 'Upcoming' || a.status === 'Pending'))
      .sort((a, b) => a.date.localeCompare(b.date));
    const completedCount = myApts.filter((a) => a.status === 'Completed').length;
    const pendingCount = myApts.filter(
      (a) => (a.status === 'Upcoming' || a.status === 'Pending') && a.status !== 'Cancelled'
    ).length;

    const checkedInToday = todaysApts.filter((a) => a.checkInStatus === 'Checked In').length;

    const assignedIds = new Set([
      ...myApts.map((a) => a.patientId),
      ...admissions.filter((adm) => adm.doctorId === doctor.id).map((adm) => adm.patientId),
      ...opVisits.filter((v) => v.doctorId === doctor.id).map((v) => v.patientId),
    ]);
    const assignedPatients = patients.filter((p) => assignedIds.has(p.id));

    const myRx = prescriptions.filter((r) => r.doctorId === doctor.id);
    const myLabs = labRequests.filter((l) => l.doctorId === doctor.id);

    // Chronological Patient Activity Timeline
    const timeline = [
      ...myApts
        .filter((a) => a.status === 'Completed' || a.checkInStatus === 'Checked In')
        .slice(0, 3)
        .map((a) => ({
          id: `tl-apt-${a.id}`,
          kind: 'consultation',
          title:
            a.status === 'Completed'
              ? `Consultation completed · ${getPatientById(a.patientId)?.fullName || a.patientId}`
              : `Patient checked in · ${getPatientById(a.patientId)?.fullName || a.patientId}`,
          meta: `${formatDate(a.date)} · ${a.timeSlot} · ${a.reason}`,
          date: a.date,
        })),
      ...myRx.slice(0, 3).map((rx) => ({
        id: `tl-rx-${rx.id}`,
        kind: 'rx',
        title: `Prescription issued · ${rx.medication}`,
        meta: `${getPatientById(rx.patientId)?.fullName || rx.patientId} · ${rx.dosage} · ${formatDate(
          rx.prescribedDate
        )}`,
        date: rx.prescribedDate,
      })),
      ...myLabs.slice(0, 3).map((lab) => ({
        id: `tl-lab-${lab.id}`,
        kind: 'lab',
        title: `Lab ${lab.testStatus === 'Completed' ? 'result ready' : 'ordered'} · ${lab.testName}`,
        meta: `${getPatientById(lab.patientId)?.fullName || lab.patientId} · ${lab.resultStatus} · ${formatDate(
          lab.requestDate
        )}`,
        date: lab.requestDate,
      })),
    ]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 6);

    return {
      myApts,
      todaysApts,
      upcomingApts,
      completedCount,
      pendingCount,
      checkedInToday,
      assignedPatients,
      myRx,
      myLabs,
      timeline,
    };
  }, [
    appointments,
    admissions,
    opVisits,
    patients,
    prescriptions,
    labRequests,
    doctor.id,
    today,
    getPatientById,
  ]);

  const todayWeekday = dayjs().format('dddd');
  const todayShift =
    (doctor.weeklySchedule || []).find((s) => s.day === todayWeekday) ||
    doctor.weeklySchedule?.[0];

  const handleStartConsultation = (apt) => {
    if (apt.status !== 'Completed' && apt.checkInStatus !== 'In Consultation') {
      updateAppointmentCheckIn(apt.id, 'In Consultation');
    }
    navigate(`/doctor/consultations/${apt.id}`);
  };

  const openNotesModal = (apt) => {
    setNoteTarget(apt);
    setNoteText(apt.notes || '');
  };

  const handleSaveNotes = (e) => {
    e.preventDefault();
    if (!noteTarget) return;
    updateAppointmentNotes(noteTarget.id, noteText);
    setNoteTarget(null);
  };

  const openQuickRx = (patientId = '', appointmentId = '') => {
    const targetPid =
      patientId || doctorData.assignedPatients[0]?.id || patients[0]?.id || '';
    const matchingApt =
      appointmentId ||
      appointments.find((a) => a.patientId === targetPid && a.doctorId === doctor.id)?.id ||
      '';
    setRxForm({
      patientId: targetPid,
      appointmentId: matchingApt,
      medication: medicines[0]?.name || 'Tab. Telmisartan 40mg',
      dosage: '1 tablet',
      frequency: 'Once daily',
      duration: '15 days',
      instructions: 'Take after meals.',
    });
    setRxModalOpen(true);
  };

  const handleCreateRx = (e) => {
    e.preventDefault();
    addPrescription({
      ...rxForm,
      doctorId: doctor.id,
      status: 'Active',
    });
    setRxModalOpen(false);
  };

  const openQuickLab = (patientId = '') => {
    setLabForm({
      patientId: patientId || doctorData.assignedPatients[0]?.id || patients[0]?.id || '',
      testName: LAB_PANELS[0],
    });
    setLabModalOpen(true);
  };

  const handleOrderLab = (e) => {
    e.preventDefault();
    createLabRequest({
      patientId: labForm.patientId,
      doctorId: doctor.id,
      testName: labForm.testName,
    });
    setLabModalOpen(false);
  };

  const completionPct = doctorData.myApts.length
    ? Math.round((doctorData.completedCount / doctorData.myApts.length) * 100)
    : 0;

  return (
    <DocPage>
      {/* Personalized Doctor Welcome Section */}
      <section className="rounded-[16px] border border-[#E5EDF1] bg-white px-5 py-5 sm:px-6 shadow-[0_1px_2px_rgba(23,43,58,0.03)]">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <Avatar name={doctor.name} src={doctor.photo} size="xl" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#147F80]">
                  {doctor.department}
                </span>
                <span className="text-[#CBD5E1]">·</span>
                <span className="text-[11.5px] text-[#64748B]">
                  {todayShift ? `${todayShift.opRoom} · ${todayShift.shift}` : doctor.availability}
                </span>
                <Badge status={doctor.status} />
              </div>

              <h1 className="mt-1.5 text-[22px] sm:text-[26px] font-semibold tracking-[-0.025em] text-[#172B3A] leading-tight">
                {getGreeting()}, {doctor.name}
              </h1>
              <p className="mt-1 text-[13px] text-[#64748B]">
                {doctor.specialization} · {doctor.qualification}
              </p>
            </div>
          </div>

          {/* Quick Clinical Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={doctor.status}
              onChange={(e) => updateDoctor(doctor.id, { status: e.target.value })}
              aria-label="Duty Availability"
              className="h-9 px-3 text-[12px] font-medium bg-[#F8FAFC] border border-[#E5EDF1] rounded-[10px] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            >
              <option value="Available">Duty: Available</option>
              <option value="In Consultation">Duty: In Consultation</option>
              <option value="On Leave">Duty: On Leave</option>
            </select>

            <button
              type="button"
              onClick={() => openQuickRx()}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-[10px] border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[12.5px] font-medium text-[#172B3A] transition-colors"
            >
              <Pill className="w-3.5 h-3.5 text-[#147F80]" />
              Issue Rx
            </button>

            <button
              type="button"
              onClick={() => openQuickLab()}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-[10px] border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[12.5px] font-medium text-[#172B3A] transition-colors"
            >
              <FlaskConical className="w-3.5 h-3.5 text-[#2563EB]" />
              Order Lab
            </button>

            <button
              type="button"
              onClick={() => navigate('/doctor/referrals')}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-[10px] border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[12.5px] font-medium text-[#172B3A] transition-colors"
            >
              <Send className="w-3.5 h-3.5 text-[#147F80]" />
              Refer ({(referrals || []).filter((r) => r.fromDoctorId === doctor.id && r.status === 'Pending').length})
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/doctor/consultations')}
              className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold shadow-[0_1px_2px_rgba(20,127,128,0.22)] transition-colors"
            >
              <Stethoscope className="w-3.5 h-3.5" />
              Consultation Desk
            </motion.button>
          </div>
        </div>
      </section>

      {/* 5 Core KPI Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
        <DocStatCard
          label="Today's Appointments"
          value={doctorData.todaysApts.length}
          indicator={`${doctorData.checkedInToday} checked in`}
          subtext="today"
          icon={CalendarClock}
          tone="teal"
          delay={0}
          onClick={() => navigate('/doctor/appointments')}
        />
        <DocStatCard
          label="Total Patients"
          value={doctorData.assignedPatients.length}
          indicator="Assigned panel"
          subtext="OP & IP"
          icon={Users}
          tone="blue"
          delay={0.04}
          onClick={() => navigate('/doctor/patients')}
        />
        <DocStatCard
          label="Completed Consults"
          value={doctorData.completedCount}
          indicator={`${completionPct}% signed off`}
          subtext="overall"
          icon={CheckCircle2}
          tone="emerald"
          delay={0.08}
          onClick={() => navigate('/doctor/records')}
        />
        <DocStatCard
          label="Pending Consults"
          value={doctorData.pendingCount}
          indicator="Awaiting review"
          subtext="active queue"
          icon={Clock}
          tone="amber"
          delay={0.12}
          onClick={() => navigate('/doctor/consultations')}
        />
        <DocStatCard
          label="Upcoming Appointments"
          value={doctorData.upcomingApts.length}
          indicator="Next 7 days"
          subtext="scheduled"
          icon={CalendarDays}
          tone="slate"
          delay={0.16}
          onClick={() => navigate('/doctor/appointments')}
        />
      </div>

      {/* Primary Split: Today's Consultation Schedule + Upcoming & Activity Timeline */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Today's Consultation Schedule */}
        <DocSurface
          className="xl:col-span-7"
          title="Today's Consultation Schedule"
          subtitle={`${dayjs().format('dddd, DD MMM YYYY')} · Click Start to launch the structured EHR workspace`}
          noPadding
          action={
            <button
              type="button"
              onClick={() => navigate('/doctor/appointments')}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#147F80] hover:text-[#0F6B6C]"
            >
              All Appointments
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          }
        >
          {doctorData.todaysApts.length === 0 ? (
            <div className="py-12 px-5 text-center text-[13px] text-[#64748B]">
              No consultations scheduled for today.
            </div>
          ) : (
            <div className="divide-y divide-[#F1F5F9]">
              {doctorData.todaysApts.map((apt, idx) => {
                const pat = getPatientById(apt.patientId);
                return (
                  <motion.div
                    key={apt.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, delay: Math.min(idx * 0.03, 0.18), ease: EASE_OUT }}
                    className="px-5 py-3.5 hover:bg-[#F8FAFC] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <div className="w-[78px] shrink-0 rounded-[10px] border border-[#E5EDF1] bg-[#FAFBFC] py-1.5 px-2 text-center">
                        <p className="text-[12px] font-semibold text-[#147F80] tabular-nums">
                          {apt.timeSlot}
                        </p>
                        <p className="text-[10px] text-[#64748B] truncate">
                          {apt.tokenNumber || apt.type}
                        </p>
                      </div>

                      <Avatar name={pat?.fullName || apt.patientId} size="sm" />

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => navigate(`/doctor/patients/${apt.patientId}`)}
                            className="text-[13.5px] font-semibold text-[#172B3A] hover:text-[#147F80] truncate"
                          >
                            {pat?.fullName || apt.patientId}
                          </button>
                          <span className="text-[11px] text-[#64748B]">
                            {calculateAge(pat?.dob)}y · {pat?.bloodGroup || '—'}
                          </span>
                          <Badge status={apt.status} />
                          {apt.checkInStatus &&
                            apt.checkInStatus !== 'Completed' &&
                            apt.checkInStatus !== 'Not Arrived' && (
                              <Badge status={apt.checkInStatus} showDot={false} />
                            )}
                        </div>
                        <p className="text-[12px] text-[#64748B] mt-0.5 truncate">{apt.reason}</p>
                        {apt.notes && (
                          <p className="text-[11px] text-[#147F80] mt-0.5 truncate">
                            Note: {apt.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                      <button
                        type="button"
                        onClick={() => openNotesModal(apt)}
                        className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[11.5px] font-medium text-[#172B3A]"
                      >
                        Notes
                      </button>
                      <button
                        type="button"
                        onClick={() => openQuickRx(apt.patientId, apt.id)}
                        className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F0FDFA] text-[11.5px] font-medium text-[#147F80]"
                      >
                        + Rx
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartConsultation(apt)}
                        className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[11.5px] font-semibold transition-colors"
                      >
                        <Play className="w-3 h-3" />
                        {apt.status === 'Completed' ? 'Review' : 'Start'}
                      </button>
                      {apt.status !== 'Completed' && (
                        <button
                          type="button"
                          onClick={() => updateAppointmentStatus(apt.id, 'Completed')}
                          className="h-8 px-2.5 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#159B70] border border-[#A7F3D0] text-[11.5px] font-semibold"
                        >
                          Done
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </DocSurface>

        {/* Right Column: Upcoming Appointments + Patient Activity Timeline */}
        <div className="xl:col-span-5 space-y-5">
          <DocSurface
            title="Upcoming Appointments"
            subtitle="Scheduled follow-ups and new consultations"
            action={
              <button
                type="button"
                onClick={() => navigate('/doctor/appointments')}
                className="text-[12px] font-semibold text-[#147F80] hover:underline"
              >
                View all
              </button>
            }
          >
            {doctorData.upcomingApts.length === 0 ? (
              <p className="py-5 text-center text-[12.5px] text-[#64748B]">
                No upcoming appointments scheduled.
              </p>
            ) : (
              <div className="divide-y divide-[#F1F5F9] -my-2">
                {doctorData.upcomingApts.slice(0, 4).map((apt) => {
                  const pat = getPatientById(apt.patientId);
                  return (
                    <div
                      key={apt.id}
                      className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]"
                    >
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => navigate(`/doctor/patients/${apt.patientId}`)}
                          className="font-semibold text-[#172B3A] hover:text-[#147F80] truncate block text-left"
                        >
                          {pat?.fullName || apt.patientId}
                        </button>
                        <p className="text-[11.5px] text-[#64748B] truncate">{apt.reason}</p>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <p className="font-medium text-[#172B3A]">{formatDate(apt.date)}</p>
                        <p className="text-[11px] text-[#147F80] font-semibold">{apt.timeSlot}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </DocSurface>

          <DocSurface
            title="Patient Activity Timeline"
            subtitle="Chronological clinical updates across your patient panel"
            action={<Activity className="w-4 h-4 text-[#147F80]" />}
          >
            <div className="space-y-3.5">
              {doctorData.timeline.map((item) => {
                const Icon =
                  item.kind === 'rx'
                    ? Pill
                    : item.kind === 'lab'
                    ? FlaskConical
                    : FileText;
                const iconStyle =
                  item.kind === 'rx'
                    ? 'bg-[#F0FDFA] border-[#CCFBF1] text-[#147F80]'
                    : item.kind === 'lab'
                    ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#2563EB]'
                    : 'bg-[#F1F6F9] border-[#E5EDF1] text-[#172B3A]';

                return (
                  <div key={item.id} className="flex items-start gap-2.5">
                    <span
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${iconStyle}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-[#172B3A] truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate mt-0.5">{item.meta}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </DocSurface>
        </div>
      </div>

      {/* Advanced Recharts Clinical Analytics Section */}
      <DoctorAnalyticsCharts
        doctor={doctor}
        appointments={appointments}
        opVisits={opVisits}
        prescriptions={prescriptions}
        labRequests={labRequests}
      />

      {/* Consultation Notes Modal */}
      <Modal
        isOpen={Boolean(noteTarget)}
        onClose={() => setNoteTarget(null)}
        title={`Consultation Notes · ${getPatientById(noteTarget?.patientId)?.fullName || ''}`}
        subtitle={`${noteTarget?.timeSlot || ''} · ${noteTarget?.type || ''}`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setNoteTarget(null)}
              className="h-9 px-3.5 text-[12.5px] font-medium border border-[#E5EDF1] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="doc-note-form"
              className="h-9 px-3.5 text-[12.5px] font-semibold bg-[#147F80] text-white rounded-lg"
            >
              Save Note
            </button>
          </>
        }
      >
        <form id="doc-note-form" onSubmit={handleSaveNotes}>
          <textarea
            rows={4}
            required
            placeholder="Enter clinical findings, vitals, and follow-up plan..."
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            className="w-full px-3 py-2 text-[13px] border border-[#E5EDF1] rounded-[10px] focus:outline-none focus:border-[#147F80]"
          />
        </form>
      </Modal>

      {/* Quick Prescription Modal */}
      <Modal
        isOpen={rxModalOpen}
        onClose={() => setRxModalOpen(false)}
        title="Issue Digital Prescription"
        subtitle="Synchronized immediately with patient record"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRxModalOpen(false)}
              className="h-9 px-3.5 text-[12.5px] font-medium border border-[#E5EDF1] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="doc-rx-form"
              className="h-9 px-4 text-[12.5px] font-semibold bg-[#147F80] text-white rounded-lg"
            >
              Issue Prescription
            </button>
          </>
        }
      >
        <form id="doc-rx-form" onSubmit={handleCreateRx} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1">Patient *</label>
            <select
              value={rxForm.patientId}
              onChange={(e) =>
                setRxForm({ ...rxForm, patientId: e.target.value, appointmentId: '' })
              }
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-[10px] bg-white"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id})
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
              Medication *
            </label>
            <input
              type="text"
              required
              value={rxForm.medication}
              onChange={(e) => setRxForm({ ...rxForm, medication: e.target.value })}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1">Dosage *</label>
            <input
              type="text"
              required
              value={rxForm.dosage}
              onChange={(e) => setRxForm({ ...rxForm, dosage: e.target.value })}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1">Frequency *</label>
            <input
              type="text"
              required
              value={rxForm.frequency}
              onChange={(e) => setRxForm({ ...rxForm, frequency: e.target.value })}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1">Duration *</label>
            <input
              type="text"
              required
              value={rxForm.duration}
              onChange={(e) => setRxForm({ ...rxForm, duration: e.target.value })}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
              Instructions
            </label>
            <input
              type="text"
              value={rxForm.instructions}
              onChange={(e) => setRxForm({ ...rxForm, instructions: e.target.value })}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
        </form>
      </Modal>

      {/* Order Lab Test Modal */}
      <Modal
        isOpen={labModalOpen}
        onClose={() => setLabModalOpen(false)}
        title="Order Laboratory Investigation"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setLabModalOpen(false)}
              className="h-9 px-3.5 text-[12.5px] font-medium border border-[#E5EDF1] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="doc-lab-form"
              className="h-9 px-4 text-[12.5px] font-semibold bg-[#147F80] text-white rounded-lg"
            >
              Submit Order
            </button>
          </>
        }
      >
        <form id="doc-lab-form" onSubmit={handleOrderLab} className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1">Patient *</label>
            <select
              value={labForm.patientId}
              onChange={(e) => setLabForm({ ...labForm, patientId: e.target.value })}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-[10px] bg-white"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
              Test Panel *
            </label>
            <select
              value={labForm.testName}
              onChange={(e) => setLabForm({ ...labForm, testName: e.target.value })}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-[10px] bg-white"
            >
              {LAB_PANELS.map((panel) => (
                <option key={panel} value={panel}>
                  {panel}
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>
    </DocPage>
  );
}
