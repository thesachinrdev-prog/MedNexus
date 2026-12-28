import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  HeartPulse,
  ShieldAlert,
  CalendarPlus,
  Edit3,
  FileText,
  FlaskConical,
  BedDouble,
  ClipboardList,
  Pill,
  ReceiptIndianRupee,
  UserCheck,
  Printer,
  Stethoscope,
  Clock,
  FolderOpen,
  Download,
  UserPlus,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { useUser } from '../../context/UserContext';
import { CARE_PRIORITIES } from '../../data/mockClinicalAlerts';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import PatientFormModal from '../../components/forms/PatientFormModal';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
import { calculateAge, formatDate, formatINR } from '../../utils/formatters';
import { SPRING_SNAPPY, EASE_OUT } from '../../utils/motion';

const ALL_TABS = [
  { id: 'overview', label: 'Overview', icon: UserCheck },
  { id: 'history', label: 'Medical History', icon: HeartPulse },
  { id: 'appointments', label: 'Appointments', icon: CalendarPlus },
  { id: 'consultations', label: 'Consultations', icon: Stethoscope },
  { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
  { id: 'labs', label: 'Laboratory Reports', icon: FlaskConical },
  { id: 'admissions', label: 'Admissions', icon: BedDouble },
  { id: 'billing', label: 'Billing', icon: ReceiptIndianRupee },
  { id: 'documents', label: 'Documents', icon: FolderOpen },
];

export default function PatientProfilePage() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const today = dayjs().format('YYYY-MM-DD');

  const isReceptionist = location.pathname.startsWith('/receptionist');
  const isDoctor = location.pathname.startsWith('/doctor');
  const isAdmin = location.pathname.startsWith('/admin');
  const patientsBase = isDoctor
    ? '/doctor/patients'
    : isReceptionist
      ? '/receptionist/patients'
      : isAdmin
        ? '/admin/patients'
        : '/patients';
  const ipBase = isReceptionist ? '/receptionist/ip' : isAdmin ? '/admin/ip-management' : '/ip-management';
  const visibleTabs = isDoctor ? ALL_TABS.filter((t) => t.id !== 'billing') : ALL_TABS;

  const {
    settings,
    patients,
    doctors,
    staff,
    departments,
    beds,
    appointments,
    opVisits,
    admissions,
    invoices,
    labRequests,
    prescriptions,
    procedures,
    healthMeasurements,
    clinicalAlerts = [],
    getDoctorById,
    updatePatient,
    updatePatientCarePriority,
    registerOPVisit,
    admitPatient,
    addToast,
  } = useHospital();
  const { currentUser } = useUser();

  const patient = patients.find((p) => p.id === patientId);
  const [activeTab, setActiveTab] = useState('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [bookAptOpen, setBookAptOpen] = useState(false);
  const [opOpen, setOpOpen] = useState(false);
  const [admitOpen, setAdmitOpen] = useState(false);
  const [careDraft, setCareDraft] = useState({
    carePriority: patient?.carePriority || 'NORMAL',
    careInstructions: patient?.careInstructions || '',
    assignedDoctorId: patient?.assignedDoctorId || '',
    assignedNurseId: patient?.assignedNurseId || '',
  });

  const availableBeds = useMemo(
    () => beds.filter((b) => b.status === 'Available' || b.status === 'Reserved'),
    [beds]
  );

  const [opForm, setOpForm] = useState({
    doctorId: doctors[0]?.id || '',
    department: doctors[0]?.department || departments[0]?.name || 'General Medicine',
    symptoms: '',
  });

  const [admitForm, setAdmitForm] = useState({
    doctorId: doctors[0]?.id || '',
    department: doctors[0]?.department || departments[0]?.name || 'General Medicine',
    bedId: availableBeds[0]?.id || '',
    expectedDischargeDate: dayjs().add(3, 'day').format('YYYY-MM-DD'),
    diagnosis: '',
    admissionReason: '',
  });

  const patientData = useMemo(() => {
    if (!patient) return null;
    const patApts = appointments.filter((a) => a.patientId === patient.id);
    const patOp = opVisits.filter((v) => v.patientId === patient.id);
    const patIp = admissions.filter((a) => a.patientId === patient.id);
    const patInv = invoices.filter((i) => i.patientId === patient.id);
    const patLabs = labRequests.filter((l) => l.patientId === patient.id);
    const patRx = prescriptions.filter((r) => r.patientId === patient.id);
    const patProcs = (procedures || []).filter((pr) => pr.patientId === patient.id);
    const patVitals = (healthMeasurements || [])
      .filter((m) => m.patientId === patient.id)
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));

    // Combined consultations from both completed clinical encounters & OP visits
    const consultations = [
      ...patOp.map((v) => ({
        id: v.id,
        ref: v.opNumber,
        date: v.visitDate,
        doctorId: v.doctorId,
        department: v.department,
        complaint: v.symptoms,
        diagnosis: v.diagnosis,
        notes: v.prescription,
        followUp: v.followUpDate,
        vitals: v.vitals || null,
        source: 'OP Consultation',
      })),
      ...patApts
        .filter((a) => a.clinicalEncounter || a.status === 'Completed')
        .map((a) => ({
          id: a.id,
          ref: a.id,
          date: a.date,
          doctorId: a.doctorId,
          department: a.department,
          complaint: a.clinicalEncounter?.chiefComplaints || a.reason,
          diagnosis: a.clinicalEncounter?.diagnosis || a.notes || 'Consultation Completed',
          notes: a.clinicalEncounter?.observations || a.notes,
          followUp: a.clinicalEncounter?.followUpDate || '',
          vitals: a.clinicalEncounter?.vitals || null,
          source: 'Scheduled Consultation',
        })),
    ].sort((a, b) => String(b.date).localeCompare(String(a.date)));

    // Unified chronological medical timeline
    const timeline = [
      ...patApts.map((a) => ({
        id: `tl-apt-${a.id}`,
        date: a.date,
        kind: 'Appointment',
        title: `${a.department} · ${a.type || 'Visit'} (${a.status})`,
        detail: `${getDoctorById(a.doctorId)?.name || a.doctorId} — ${a.reason}`,
      })),
      ...patOp.map((v) => ({
        id: `tl-op-${v.id}`,
        date: v.visitDate,
        kind: 'OP Visit',
        title: `${v.opNumber} · ${v.diagnosis}`,
        detail: v.symptoms,
      })),
      ...patRx.map((r) => ({
        id: `tl-rx-${r.id}`,
        date: r.prescribedDate,
        kind: 'Prescription',
        title: `${r.medication} (${r.dosage})`,
        detail: `${r.frequency} for ${r.duration} · ${getDoctorById(r.doctorId)?.name || ''}`,
      })),
      ...patLabs.map((l) => ({
        id: `tl-lab-${l.id}`,
        date: l.requestDate,
        kind: 'Laboratory',
        title: `${l.testName} (${l.resultStatus})`,
        detail: `Sample: ${l.sampleStatus} · Status: ${l.testStatus}`,
      })),
      ...patIp.map((adm) => ({
        id: `tl-ip-${adm.id}`,
        date: adm.admissionDate,
        kind: 'IP Admission',
        title: `${adm.ward} Bed ${adm.bedNumber} · ${adm.status}`,
        detail: adm.diagnosis,
      })),
      ...patProcs.map((pr) => ({
        id: `tl-proc-${pr.id}`,
        date: pr.date,
        kind: 'Procedure',
        title: pr.procedureName,
        detail: pr.outcome,
      })),
    ].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

    const totalBilled = patInv.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
    const totalPaid = patInv.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
    const patAlerts = clinicalAlerts.filter((a) => a.patientId === patient.id);
    const activePatAlerts = patAlerts.filter((a) => a.status !== 'RESOLVED');
    const attentionHistory = patAlerts
      .flatMap((a) =>
        (a.auditHistory || []).map((ev) => ({
          ...ev,
          alertId: a.id,
          alertTitle: a.title,
        }))
      )
      .sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));

    return {
      patApts,
      patOp,
      patIp,
      patInv,
      patLabs,
      patRx,
      patProcs,
      patVitals,
      consultations,
      timeline,
      totalBilled,
      totalPaid,
      patAlerts,
      activePatAlerts,
      attentionHistory,
    };
  }, [patient, appointments, opVisits, admissions, invoices, labRequests, prescriptions, procedures, healthMeasurements, clinicalAlerts, getDoctorById]);

  if (!patient) {
    return (
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-8">
        <EmptyState
          title="Patient record not found"
          description="The requested patient ID may have been deleted or does not exist."
          actionLabel="Back to Patients"
          onAction={() => navigate(patientsBase)}
        />
      </div>
    );
  }

  const handlePrintSummary = () => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    doc.setFillColor(20, 127, 128);
    doc.rect(0, 0, 210, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(settings?.hospitalName || 'MedNexus Medical Centre', 14, 12);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`PATIENT CLINICAL SUMMARY · ${patient.id} · Generated ${dayjs().format('DD MMM YYYY')}`, 14, 20);

    doc.setTextColor(23, 43, 58);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`${patient.fullName} (${calculateAge(patient.dob)} yrs / ${patient.gender} / ${patient.bloodGroup})`, 14, 38);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Contact: ${patient.phone}   |   Status: ${patient.status}`, 14, 44);
    doc.text(`Allergies: ${patient.allergies || 'None known'}   |   Conditions: ${patient.medicalHistory || 'None'}`, 14, 50);

    autoTable(doc, {
      startY: 58,
      head: [['Date', 'Category', 'Summary']],
      body: patientData.timeline.slice(0, 14).map((t) => [formatDate(t.date), t.kind, t.title]),
      theme: 'striped',
      headStyles: { fillColor: [20, 127, 128] },
      styles: { fontSize: 8 },
    });

    doc.save(`MedNexus_Patient_Summary_${patient.id}.pdf`);
    addToast(`Clinical summary PDF exported for ${patient.id}.`, 'success', 'Summary Downloaded');
  };

  const latestVitals = patientData.patVitals[0];

  return (
    <div className="space-y-5">
      {/* Top Action & Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          type="button"
          onClick={() => navigate(patientsBase)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#172B3A]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Patient Directory
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {!isDoctor && (
            <select
              value={patient.status}
              onChange={(e) => updatePatient(patient.id, { status: e.target.value })}
              aria-label="Update patient status"
              className="px-3 py-2 text-xs font-medium text-[#172B3A] bg-white border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            >
              <option value="Active">Status: Active</option>
              <option value="Outpatient">Status: Outpatient</option>
              <option value="Admitted">Status: Admitted</option>
              <option value="Discharged">Status: Discharged</option>
            </select>
          )}
          {!isDoctor && (
            <Button size="sm" variant="secondary" icon={Edit3} onClick={() => setEditOpen(true)}>
              Edit Profile
            </Button>
          )}
          <Button size="sm" variant="secondary" icon={ClipboardList} onClick={() => setOpOpen(true)}>
            New OP Visit
          </Button>
          {!isDoctor && (
            <Button size="sm" variant="secondary" icon={BedDouble} onClick={() => setAdmitOpen(true)}>
              Admit Patient
            </Button>
          )}
          <Button size="sm" variant="secondary" icon={Printer} onClick={handlePrintSummary}>
            Print Summary
          </Button>
          <Button size="sm" icon={CalendarPlus} onClick={() => setBookAptOpen(true)}>
            Book Appointment
          </Button>
        </div>
      </div>

      {/* Patient EHR Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#102630] via-[#172B3A] to-[#124549] border border-[#224354] p-5 sm:p-6 text-white shadow-[0_14px_34px_-16px_rgba(16,38,48,0.45)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="rounded-full p-0.5 ring-2 ring-[#2DD4BF]/40 shrink-0">
              <Avatar name={patient.fullName} src={patient.photo} size="xl" />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em] text-white">
                  {patient.fullName}
                </h1>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-white/15 text-[#5EEAD4] border border-white/15">
                  {patient.id}
                </span>
                <Badge status={patient.status} />
                <Badge status={patient.carePriority || 'NORMAL'} />
              </div>
              <p className="text-xs text-[#CBD5E1]">
                {calculateAge(patient.dob)} Years · {patient.gender} · Blood Group{' '}
                <strong className="text-[#FCA5A5]">{patient.bloodGroup}</strong> · Registered{' '}
                {formatDate(patient.registrationDate || patient.registeredDate)}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-[#CBD5E1]">
                <span className="inline-flex items-center gap-1.5 text-white font-medium tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-[#5EEAD4]" />
                  {patient.phone}
                </span>
                {patient.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#5EEAD4]" />
                    {patient.email}
                  </span>
                )}
                {patient.allergies && (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#D97706]/25 border border-[#FBBF24]/35 text-[#FDE68A] text-[11px] font-medium">
                    <ShieldAlert className="w-3 h-3" />
                    Allergy: {patient.allergies}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0 text-xs">
            <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5">
              <p className="text-[11px] text-[#94A3B8]">Consults</p>
              <p className="text-lg font-semibold text-white tabular-nums mt-0.5">
                {patientData.consultations.length}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5">
              <p className="text-[11px] text-[#94A3B8]">Active Rx</p>
              <p className="text-lg font-semibold text-[#5EEAD4] tabular-nums mt-0.5">
                {patientData.patRx.filter((r) => r.status === 'Active').length}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5">
              <p className="text-[11px] text-[#94A3B8]">Labs</p>
              <p className="text-lg font-semibold text-white tabular-nums mt-0.5">
                {patientData.patLabs.length}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5">
              <p className="text-[11px] text-[#94A3B8]">Balance Due</p>
              <p className="text-lg font-semibold text-[#FDE68A] tabular-nums mt-0.5">
                {formatINR(Math.max(0, patientData.totalBilled - patientData.totalPaid))}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 9-Tab Clinical Navigation & Content */}
      <div className="bg-white rounded-[12px] border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden">
        <div className="border-b border-[#E5EDF1] overflow-x-auto bg-[#FAFBFC]">
          <div className="flex min-w-max px-2">
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-2 px-3.5 py-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active ? 'text-[#147F80] bg-white' : 'text-[#64748B] hover:text-[#172B3A]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {active && (
                    <motion.span
                      layoutId="patient-profile-tab"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#147F80]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: EASE_OUT }}
          className="p-5 sm:p-6"
        >
          {/* 1. OVERVIEW TAB (Two-column clinical layout + Chronological Timeline) */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Main Content (8 cols) */}
              <div className="lg:col-span-8 space-y-6">
                {/* Latest Vitals Strip */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      Latest Clinical Vitals
                    </h3>
                    <span className="text-[11px] text-[#64748B]">
                      {latestVitals ? `${formatDate(latestVitals.date)} · ${latestVitals.recordedBy}` : 'Baseline vitals'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { label: 'Blood Pressure', val: latestVitals ? `${latestVitals.systolic}/${latestVitals.diastolic} mmHg` : '124/80 mmHg' },
                      { label: 'Heart Rate', val: latestVitals ? `${latestVitals.heartRate} bpm` : '74 bpm' },
                      { label: 'Temperature', val: latestVitals ? `${latestVitals.temperatureF} °F` : '98.4 °F' },
                      { label: 'SpO2', val: latestVitals ? `${latestVitals.spo2}%` : '98%' },
                    ].map((v) => (
                      <div key={v.label} className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                        <p className="text-[11px] text-[#64748B]">{v.label}</p>
                        <p className="text-xs font-semibold text-[#172B3A] mt-0.5 tabular-nums">{v.val}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Latest Consultation & Recent Labs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-[#172B3A]">Latest Consultation</h4>
                      <button
                        type="button"
                        onClick={() => setActiveTab('consultations')}
                        className="text-[11px] text-[#147F80] hover:underline"
                      >
                        All ({patientData.consultations.length})
                      </button>
                    </div>
                    {patientData.consultations[0] ? (
                      <div className="text-xs space-y-1">
                        <p className="font-semibold text-[#172B3A]">
                          {patientData.consultations[0].diagnosis}
                        </p>
                        <p className="text-[#64748B]">
                          {getDoctorById(patientData.consultations[0].doctorId)?.name} ·{' '}
                          {formatDate(patientData.consultations[0].date)}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#64748B]">No consultations documented yet.</p>
                    )}
                  </div>

                  <div className="p-4 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-[#172B3A]">Recent Laboratory Result</h4>
                      <button
                        type="button"
                        onClick={() => setActiveTab('labs')}
                        className="text-[11px] text-[#147F80] hover:underline"
                      >
                        All ({patientData.patLabs.length})
                      </button>
                    </div>
                    {patientData.patLabs[0] ? (
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-semibold text-[#172B3A]">{patientData.patLabs[0].testName}</p>
                          <p className="text-[#64748B]">{formatDate(patientData.patLabs[0].requestDate)}</p>
                        </div>
                        <Badge status={patientData.patLabs[0].resultStatus} />
                      </div>
                    ) : (
                      <p className="text-xs text-[#64748B]">No diagnostic lab reports yet.</p>
                    )}
                  </div>
                </div>

                {/* Chronological Medical Timeline */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#147F80]" />
                    Chronological Medical Timeline ({patientData.timeline.length} Events)
                  </h3>
                  {patientData.timeline.length === 0 ? (
                    <EmptyState title="No healthcare timeline events" description="Clinical encounters, prescriptions, and labs appear here chronologically." />
                  ) : (
                    <div className="border-l-2 border-[#E5EDF1] ml-2 pl-4 space-y-3">
                      {patientData.timeline.slice(0, 8).map((ev) => (
                        <div key={ev.id} className="relative p-3 rounded-lg border border-[#E5EDF1] bg-white text-xs">
                          <span className="w-2 h-2 rounded-full bg-[#147F80] absolute -left-[21px] top-4 ring-4 ring-white" />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="px-1.5 py-0.5 rounded bg-[#F0FDFA] text-[#147F80] font-semibold text-[10.5px]">
                                {ev.kind}
                              </span>
                              <span className="font-semibold text-[#172B3A]">{ev.title}</span>
                            </div>
                            <span className="text-[11px] text-[#64748B]">{formatDate(ev.date)}</span>
                          </div>
                          {ev.detail && <p className="text-[#64748B] mt-1">{ev.detail}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Secondary Clinical & Personal Sidebar (4 cols) */}
              <div className="lg:col-span-4 space-y-4">
                {/* Care Classification & Assigned Care Team */}
                <div className="p-4 rounded-xl border border-[#E5EDF1] bg-white space-y-3 text-xs">
                  <div className="flex items-center justify-between border-b border-[#E5EDF1] pb-2">
                    <h4 className="font-semibold text-[#172B3A]">Care Classification &amp; Team</h4>
                    <Badge status={patient.carePriority || 'NORMAL'} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[#64748B]">Assigned Doctor</p>
                      <p className="font-medium text-[#172B3A] mt-0.5">
                        {getDoctorById(patient.assignedDoctorId)?.name || 'Unassigned'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#64748B]">Assigned Nurse</p>
                      <p className="font-medium text-[#172B3A] mt-0.5">
                        {staff.find((s) => s.id === patient.assignedNurseId)?.name || 'Unassigned'}
                      </p>
                    </div>
                  </div>
                  {patient.careInstructions && (
                    <div className="p-2.5 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-[11.5px] text-[#172B3A]">
                      <span className="font-semibold text-[#147F80]">Special Care Instructions: </span>
                      {patient.careInstructions}
                    </div>
                  )}

                  {(isAdmin || isDoctor) && (
                    <div className="pt-2 border-t border-[#F1F5F7] space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={careDraft.carePriority}
                          onChange={(e) => setCareDraft((d) => ({ ...d, carePriority: e.target.value }))}
                          aria-label="Care priority"
                          className="px-2 py-1.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg"
                        >
                          {CARE_PRIORITIES.map((cp) => (
                            <option key={cp} value={cp}>{cp}</option>
                          ))}
                        </select>
                        <select
                          value={careDraft.assignedNurseId}
                          onChange={(e) => setCareDraft((d) => ({ ...d, assignedNurseId: e.target.value }))}
                          aria-label="Assigned nurse"
                          className="px-2 py-1.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg"
                        >
                          <option value="">Assign Nurse...</option>
                          {staff.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        value={careDraft.careInstructions}
                        onChange={(e) => setCareDraft((d) => ({ ...d, careInstructions: e.target.value }))}
                        placeholder="Document care monitoring instructions..."
                        className="w-full px-2.5 py-1.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg"
                      />
                      <Button
                        size="xs"
                        className="w-full"
                        onClick={() =>
                          updatePatientCarePriority(patient.id, {
                            ...careDraft,
                            assignedDoctorId: careDraft.assignedDoctorId || patient.assignedDoctorId || doctors[0]?.id,
                            recordedBy: currentUser?.name || 'Clinical Staff',
                            recordedRole: currentUser?.label || 'Clinician',
                          })
                        }
                      >
                        Update Care Priority
                      </Button>
                    </div>
                  )}
                </div>

                {/* Active Clinical Alerts & Attention History */}
                <div className="p-4 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] space-y-2.5 text-xs">
                  <div className="flex items-center justify-between border-b border-[#E5EDF1] pb-2">
                    <h4 className="font-semibold text-[#172B3A]">Clinical Alerts ({patientData.activePatAlerts.length})</h4>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => navigate('/admin/clinical-alerts')}
                        className="text-[11px] font-medium text-[#147F80] hover:underline"
                      >
                        Alerts Centre
                      </button>
                    )}
                  </div>
                  {patientData.activePatAlerts.length === 0 ? (
                    <p className="text-[#64748B]">No active clinical alerts for this patient.</p>
                  ) : (
                    <div className="space-y-2">
                      {patientData.activePatAlerts.map((al) => (
                        <div key={al.id} className="p-2.5 rounded-lg bg-white border border-[#FECACA] space-y-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="font-semibold text-[#172B3A] truncate">{al.title}</span>
                            <Badge status={al.status} />
                          </div>
                          <p className="text-[11px] text-[#64748B]">{al.description}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {patientData.attentionHistory.length > 0 && (
                    <div className="pt-2 border-t border-[#E5EDF1] space-y-1.5">
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                        Clinical Attention History
                      </p>
                      {patientData.attentionHistory.slice(0, 4).map((ev, i) => (
                        <div key={`${ev.alertId}-${i}`} className="text-[11px] text-[#64748B]">
                          <strong className="text-[#172B3A]">{ev.status}</strong> · {ev.by} ({dayjs(ev.timestamp).format('DD MMM, hh:mm A')})
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] space-y-1.5">
                  <p className="text-xs font-semibold text-[#92400E] flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-[#E5A23C]" />
                    Known Allergies
                  </p>
                  <p className="text-xs text-[#78350F] font-medium">
                    {patient.allergies || 'No known allergies recorded'}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] space-y-3 text-xs">
                  <h4 className="font-semibold text-[#172B3A] border-b border-[#E5EDF1] pb-2">
                    Personal &amp; Emergency Details
                  </h4>
                  <div>
                    <p className="text-[#64748B]">Date of Birth</p>
                    <p className="font-medium text-[#172B3A] mt-0.5">
                      {formatDate(patient.dob)} ({calculateAge(patient.dob)} yrs)
                    </p>
                  </div>
                  <div>
                    <p className="text-[#64748B] flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Residential Address
                    </p>
                    <p className="font-medium text-[#172B3A] mt-0.5">{patient.address}</p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">Emergency Contact</p>
                    <p className="font-medium text-[#172B3A] mt-0.5">{patient.emergencyContact}</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#E5EDF1] bg-white space-y-3 text-xs">
                  <h4 className="font-semibold text-[#172B3A] border-b border-[#E5EDF1] pb-2">
                    Conditions &amp; Active Medications
                  </h4>
                  <div>
                    <p className="text-[#64748B]">Existing Conditions</p>
                    <p className="text-[#172B3A] mt-0.5">
                      {patient.medicalHistory || 'None recorded'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">Current Medications</p>
                    <p className="text-[#172B3A] mt-0.5">
                      {patientData.patRx.filter((r) => r.status === 'Active').length > 0
                        ? patientData.patRx
                            .filter((r) => r.status === 'Active')
                            .map((r) => `${r.medication} (${r.dosage})`)
                            .join(', ')
                        : patient.currentMedications || 'None active'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. MEDICAL HISTORY TAB */}
          {activeTab === 'history' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div className="p-4 rounded-xl border border-[#E5EDF1] space-y-3">
                <h3 className="text-sm font-semibold text-[#172B3A]">Chronic Conditions &amp; Diagnoses</h3>
                <p className="text-[#64748B] leading-relaxed">
                  <strong>Baseline History:</strong> {patient.medicalHistory || 'No chronic conditions documented.'}
                </p>
                <p className="text-[#64748B]">
                  <strong>Known Allergies:</strong> {patient.allergies || 'None known'}
                </p>
                <div className="pt-2 border-t border-[#E5EDF1] space-y-1.5">
                  <p className="font-semibold text-[#172B3A]">Recorded Clinical Diagnoses:</p>
                  {patientData.consultations.map((c) => (
                    <div key={c.id} className="p-2 rounded bg-[#FAFBFC] border border-[#E5EDF1]">
                      <span className="font-medium text-[#172B3A]">{c.diagnosis}</span>
                      <span className="text-[#64748B] ml-2">({formatDate(c.date)})</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#E5EDF1] space-y-3">
                <h3 className="text-sm font-semibold text-[#172B3A]">Past Surgeries, Procedures &amp; Treatments</h3>
                {patientData.patProcs.length === 0 ? (
                  <p className="text-[#64748B]">No surgical procedures recorded on file.</p>
                ) : (
                  <div className="space-y-2.5">
                    {patientData.patProcs.map((proc) => (
                      <div key={proc.id} className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] space-y-1">
                        <div className="flex justify-between font-semibold text-[#172B3A]">
                          <span>{proc.procedureName}</span>
                          <span className="text-[#64748B]">{formatDate(proc.date)}</span>
                        </div>
                        <p className="text-[#64748B]">{proc.notes}</p>
                        <p className="text-[#147F80] font-medium">{proc.outcome}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. APPOINTMENTS TAB */}
          {activeTab === 'appointments' && (
            patientData.patApts.length === 0 ? (
              <EmptyState title="No appointment history" description="Book an appointment for this patient." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5EDF1] text-[#64748B] uppercase">
                      <th className="py-2.5 pr-4">ID</th>
                      <th className="py-2.5 pr-4">Date &amp; Slot</th>
                      <th className="py-2.5 pr-4">Doctor</th>
                      <th className="py-2.5 pr-4">Department</th>
                      <th className="py-2.5 pr-4">Reason</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {patientData.patApts.map((a) => (
                      <tr key={a.id}>
                        <td className="py-3 pr-4 font-mono font-semibold text-[#172B3A]">{a.id}</td>
                        <td className="py-3 pr-4">{formatDate(a.date)} · {a.timeSlot}</td>
                        <td className="py-3 pr-4 font-medium">{getDoctorById(a.doctorId)?.name || a.doctorId}</td>
                        <td className="py-3 pr-4">{a.department}</td>
                        <td className="py-3 pr-4 text-[#64748B]">{a.reason}</td>
                        <td className="py-3"><Badge status={a.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* 4. CONSULTATIONS TAB */}
          {activeTab === 'consultations' && (
            patientData.consultations.length === 0 ? (
              <EmptyState title="No consultations recorded" description="Completed doctor encounters and OP consultations appear here." />
            ) : (
              <div className="space-y-3">
                {patientData.consultations.map((c) => (
                  <div key={c.id} className="p-4 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold bg-white px-2 py-0.5 rounded border border-[#E5EDF1] text-[#147F80]">
                          {c.ref}
                        </span>
                        <span className="font-semibold text-[#172B3A]">
                          {c.department} · {getDoctorById(c.doctorId)?.name || c.doctorId}
                        </span>
                      </div>
                      <span className="text-[#64748B]">{formatDate(c.date)} · {c.source}</span>
                    </div>
                    <p className="text-[#64748B]"><strong>Chief Complaint:</strong> {c.complaint}</p>
                    <p className="text-[#172B3A]"><strong>Diagnosis:</strong> {c.diagnosis}</p>
                    {c.notes && <p className="text-[#64748B]"><strong>Clinical Notes:</strong> {c.notes}</p>}
                    {c.followUp && (
                      <p className="text-[#147F80] font-medium">
                        Follow-up Recommendation: {formatDate(c.followUp)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )
          )}

          {/* 5. PRESCRIPTIONS TAB */}
          {activeTab === 'prescriptions' && (
            patientData.patRx.length === 0 ? (
              <EmptyState title="No prescriptions issued" description="Prescriptions created during consultations appear here." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5EDF1] text-[#64748B] uppercase">
                      <th className="py-2.5 pr-4">Rx ID</th>
                      <th className="py-2.5 pr-4">Medication</th>
                      <th className="py-2.5 pr-4">Dosage &amp; Regimen</th>
                      <th className="py-2.5 pr-4">Duration</th>
                      <th className="py-2.5 pr-4">Prescribing Doctor</th>
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {patientData.patRx.map((rx) => (
                      <tr key={rx.id}>
                        <td className="py-3 pr-4 font-mono font-semibold text-[#147F80]">{rx.id}</td>
                        <td className="py-3 pr-4 font-semibold text-[#172B3A]">{rx.medication}</td>
                        <td className="py-3 pr-4">{rx.dosage} · {rx.frequency}</td>
                        <td className="py-3 pr-4">{rx.duration}</td>
                        <td className="py-3 pr-4">{getDoctorById(rx.doctorId)?.name || rx.doctorId}</td>
                        <td className="py-3 pr-4 text-[#64748B]">{formatDate(rx.prescribedDate)}</td>
                        <td className="py-3"><Badge status={rx.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* 6. LABORATORY REPORTS TAB */}
          {activeTab === 'labs' && (
            patientData.patLabs.length === 0 ? (
              <EmptyState title="No laboratory requests" description="Diagnostic tests requested for this patient appear here." />
            ) : (
              <div className="space-y-3">
                {patientData.patLabs.map((lab) => (
                  <div key={lab.id} className="p-4 rounded-xl border border-[#E5EDF1] space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono font-semibold text-[#147F80] mr-2">{lab.id}</span>
                        <span className="font-semibold text-[#172B3A]">{lab.testName}</span>
                        <span className="text-[#64748B] ml-2">
                          · {getDoctorById(lab.doctorId)?.name || lab.doctorId} · {formatDate(lab.requestDate)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge status={lab.sampleStatus} />
                        <Badge status={lab.testStatus} />
                        <Badge status={lab.resultStatus} />
                      </div>
                    </div>
                    {lab.results && lab.results.length > 0 && (
                      <div className="bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {lab.results.map((r, i) => (
                          <div key={i} className="flex justify-between border-b border-[#E5EDF1]/60 pb-1">
                            <span className="text-[#64748B]">{r.parameter}</span>
                            <span className="font-semibold text-[#172B3A] tabular-nums">
                              {r.value} {r.unit}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {lab.remarks && <p className="text-[11px] text-[#64748B] italic">{lab.remarks}</p>}
                  </div>
                ))}
              </div>
            )
          )}

          {/* 7. ADMISSIONS TAB */}
          {activeTab === 'admissions' && (
            patientData.patIp.length === 0 ? (
              <EmptyState title="No IP admissions" description="This patient has no inpatient ward stays." />
            ) : (
              <div className="space-y-3">
                {patientData.patIp.map((adm) => (
                  <div
                    key={adm.id}
                    onClick={() => navigate(`${ipBase}/${adm.id}`)}
                    className="p-4 rounded-xl border border-[#E5EDF1] hover:border-[#147F80] cursor-pointer transition-colors space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold bg-[#F1F6F9] px-2 py-0.5 rounded text-[#147F80]">
                          {adm.id}
                        </span>
                        <span className="font-semibold text-[#172B3A]">
                          {adm.ward} · Bed {adm.bedNumber}
                        </span>
                      </div>
                      <Badge status={adm.status} />
                    </div>
                    <p className="text-[#64748B]">
                      <strong>Diagnosis:</strong> {adm.diagnosis} · <strong>Doctor:</strong>{' '}
                      {getDoctorById(adm.doctorId)?.name}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      Admitted: {formatDate(adm.admissionDate)} ·{' '}
                      {adm.actualDischargeDate
                        ? `Discharged: ${formatDate(adm.actualDischargeDate)}`
                        : `Expected Discharge: ${formatDate(adm.expectedDischargeDate)}`}
                    </p>
                  </div>
                ))}
              </div>
            )
          )}

          {/* 8. BILLING TAB */}
          {activeTab === 'billing' && (
            patientData.patInv.length === 0 ? (
              <EmptyState title="No invoices found" description="Invoices generated for this patient appear here." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5EDF1] text-[#64748B] uppercase">
                      <th className="py-2.5 pr-4">Invoice No.</th>
                      <th className="py-2.5 pr-4">Services</th>
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Total</th>
                      <th className="py-2.5 pr-4">Paid</th>
                      <th className="py-2.5 pr-4">Balance</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {patientData.patInv.map((inv) => {
                      const due = Math.max(0, (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0));
                      return (
                        <tr key={inv.id}>
                          <td className="py-3 pr-4 font-mono font-semibold text-[#147F80]">{inv.id}</td>
                          <td className="py-3 pr-4">
                            {inv.items?.map((it) => it.description).join(', ') || inv.department}
                          </td>
                          <td className="py-3 pr-4 text-[#64748B]">{formatDate(inv.invoiceDate)}</td>
                          <td className="py-3 pr-4 font-semibold tabular-nums">{formatINR(inv.totalAmount)}</td>
                          <td className="py-3 pr-4 text-[#16A37A] font-medium tabular-nums">{formatINR(inv.paidAmount)}</td>
                          <td className="py-3 pr-4 text-[#DC5353] font-semibold tabular-nums">{formatINR(due)}</td>
                          <td className="py-3"><Badge status={inv.paymentStatus} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* 9. DOCUMENTS TAB */}
          {activeTab === 'documents' && (() => {
            const docs = [
              ...patientData.patLabs.map((l) => ({
                id: `doc-${l.id}`,
                title: `${l.testName} Diagnostic Report`,
                category: 'Laboratory Report',
                date: l.requestDate,
                meta: `${l.testStatus} · ${l.resultStatus}`,
              })),
              ...patientData.patRx.map((r) => ({
                id: `doc-${r.id}`,
                title: `Prescription ${r.id} — ${r.medication}`,
                category: 'Medication Rx',
                date: r.prescribedDate,
                meta: `${r.dosage} · ${r.duration}`,
              })),
              ...patientData.patIp
                .filter((a) => a.status === 'Discharged')
                .map((a) => ({
                  id: `doc-${a.id}`,
                  title: `Discharge Summary (${a.id})`,
                  category: 'Discharge Summary',
                  date: a.actualDischargeDate || a.admissionDate,
                  meta: `${a.ward} · ${a.diagnosis}`,
                })),
              ...patientData.patProcs.map((pr) => ({
                id: `doc-${pr.id}`,
                title: pr.supportingDocument || pr.procedureName,
                category: 'Procedure Report',
                date: pr.date,
                meta: pr.outcome,
              })),
            ];
            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Clinical Documents &amp; Generated Reports ({docs.length})
                  </h3>
                  <Button size="xs" icon={Download} onClick={handlePrintSummary}>
                    Download Full Clinical PDF
                  </Button>
                </div>
                {docs.length === 0 ? (
                  <EmptyState title="No clinical documents" description="Lab reports, prescriptions, procedures, and discharge summaries appear here." />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {docs.map((docItem) => (
                      <div
                        key={docItem.id}
                        className="p-3.5 rounded-xl border border-[#E5EDF1] bg-[#F7F9FA] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className="w-4 h-4 text-[#147F80] shrink-0" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#172B3A] truncate">{docItem.title}</p>
                            <p className="text-[11px] text-[#64748B] truncate">
                              {docItem.category} · {formatDate(docItem.date)} · {docItem.meta}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handlePrintSummary}
                          className="px-2.5 py-1 rounded-md border border-[#E5EDF1] bg-white text-[11px] font-medium text-[#147F80] hover:bg-[#F0FDFA] shrink-0"
                        >
                          Export PDF
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </motion.div>
      </div>

      <PatientFormModal isOpen={editOpen} onClose={() => setEditOpen(false)} initialData={patient} />
      <AppointmentFormModal isOpen={bookAptOpen} onClose={() => setBookAptOpen(false)} defaultPatientId={patient.id} />

      {/* OP Visit Modal */}
      <Modal
        isOpen={opOpen}
        onClose={() => setOpOpen(false)}
        title={`New OP Visit · ${patient.fullName}`}
        subtitle="Generate an outpatient number and queue consultation."
        size="md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setOpOpen(false)}>Cancel</Button>
            <Button type="submit" form="profile-op-form" size="sm">Register OP Visit</Button>
          </>
        }
      >
        <form
          id="profile-op-form"
          onSubmit={(e) => {
            e.preventDefault();
            registerOPVisit({
              patientId: patient.id,
              doctorId: opForm.doctorId,
              department: opForm.department,
              visitDate: today,
              symptoms: opForm.symptoms,
              diagnosis: 'Pending physician assessment',
              status: 'Waiting',
            });
            setOpOpen(false);
          }}
          className="space-y-3.5"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Department</label>
              <select
                value={opForm.department}
                onChange={(e) => setOpForm({ ...opForm, department: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white"
              >
                {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Doctor *</label>
              <select
                value={opForm.doctorId}
                onChange={(e) => setOpForm({ ...opForm, doctorId: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white"
              >
                {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Chief Complaint *</label>
            <textarea
              rows={2}
              required
              value={opForm.symptoms}
              onChange={(e) => setOpForm({ ...opForm, symptoms: e.target.value })}
              placeholder="Primary reason for outpatient visit..."
              className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg"
            />
          </div>
        </form>
      </Modal>

      {/* Admit Patient Modal */}
      <Modal
        isOpen={admitOpen}
        onClose={() => setAdmitOpen(false)}
        title={`Admit Patient · ${patient.fullName}`}
        subtitle="Allocate an open ward bed and assign attending physician."
        size="md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setAdmitOpen(false)}>Cancel</Button>
            <Button type="submit" form="profile-admit-form" size="sm" disabled={availableBeds.length === 0}>
              Confirm Admission
            </Button>
          </>
        }
      >
        <form
          id="profile-admit-form"
          onSubmit={(e) => {
            e.preventDefault();
            const created = admitPatient({
              ...admitForm,
              patientId: patient.id,
              admissionDate: today,
              status: 'Admitted',
            });
            if (created) setAdmitOpen(false);
          }}
          className="space-y-3.5"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Attending Doctor</label>
              <select
                value={admitForm.doctorId}
                onChange={(e) => {
                  const doc = doctors.find((d) => d.id === e.target.value);
                  setAdmitForm({ ...admitForm, doctorId: e.target.value, department: doc?.department || admitForm.department });
                }}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white"
              >
                {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Available Bed</label>
              <select
                required
                value={admitForm.bedId}
                onChange={(e) => setAdmitForm({ ...admitForm, bedId: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white"
              >
                {availableBeds.map((b) => (
                  <option key={b.id} value={b.id}>{b.bedNumber} · {b.ward}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Diagnosis *</label>
            <input
              required
              value={admitForm.diagnosis}
              onChange={(e) => setAdmitForm({ ...admitForm, diagnosis: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Admission Reason *</label>
            <input
              required
              value={admitForm.admissionReason}
              onChange={(e) => setAdmitForm({ ...admitForm, admissionReason: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
