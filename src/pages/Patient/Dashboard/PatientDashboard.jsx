import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import { formatINR } from '../../../utils/formatters';
import { EASE_OUT } from '../../../utils/motion';

import WelcomeHeader from './components/WelcomeHeader';
import HealthOverviewStrip from './components/HealthOverviewStrip';
import AppointmentOverview from './components/AppointmentOverview';
import HealthTrends from './components/HealthTrends';
import HealthSummary from './components/HealthSummary';
import RecentActivity from './components/RecentActivity';
import RecommendedSpecialists from './components/RecommendedSpecialists';
import MedicationOverview from './components/MedicationOverview';
import LabAndBillingOverview from './components/LabAndBillingOverview';
import AppointmentTimeline from './components/AppointmentTimeline';
import HealthReminders from './components/HealthReminders';
import QuickActions from './components/QuickActions';

export default function PatientDashboard() {
  const { activePatientId } = useUser();
  const {
    settings,
    patients,
    doctors,
    appointments,
    opVisits,
    admissions,
    prescriptions,
    labRequests,
    invoices,
    healthMeasurements,
    getDoctorById,
    isSlotBooked,
    updateAppointment,
    updateAppointmentStatus,
  } = useHospital();

  const patient = patients.find((p) => p.id === activePatientId) || patients[0];

  const data = useMemo(() => {
    if (!patient) {
      return {
        myApts: [],
        upcomingApts: [],
        nextApt: null,
        myRx: [],
        activeRx: [],
        myLabs: [],
        myInvoices: [],
        unpaidInvoices: [],
        pendingAmount: 0,
        myMeasurements: [],
        latestVitals: null,
        previousVitals: null,
        recentActivity: [],
        primaryPhysician: null,
      };
    }

    const myApts = appointments.filter((a) => a.patientId === patient.id);
    const upcomingApts = myApts
      .filter((a) => a.status === 'Upcoming' || a.status === 'Pending')
      .sort((a, b) => a.date.localeCompare(b.date));

    const myRx = prescriptions
      .filter((r) => r.patientId === patient.id)
      .sort((a, b) => (b.prescribedDate || '').localeCompare(a.prescribedDate || ''));
    const activeRx = myRx.filter((r) => r.status === 'Active');

    const myLabs = labRequests.filter((l) => l.patientId === patient.id);

    const myInvoices = invoices.filter((i) => i.patientId === patient.id);
    const unpaidInvoices = myInvoices.filter(
      (inv) => (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0) > 0
    );
    const pendingAmount = unpaidInvoices.reduce(
      (sum, inv) =>
        sum + Math.max(0, (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0)),
      0
    );

    const myMeasurements = healthMeasurements
      .filter((m) => m.patientId === patient.id)
      .sort((a, b) => a.date.localeCompare(b.date));
    const latestVitals =
      myMeasurements.length > 0 ? myMeasurements[myMeasurements.length - 1] : null;
    const previousVitals =
      myMeasurements.length > 1 ? myMeasurements[myMeasurements.length - 2] : null;

    const myOp = opVisits.filter((v) => v.patientId === patient.id);
    const myAdm = admissions.filter((adm) => adm.patientId === patient.id);

    const recentActivity = [
      ...myOp.map((op) => ({
        id: op.id,
        date: op.visitDate,
        kind: 'Consultation Completed',
        title: op.diagnosis,
        meta: getDoctorById(op.doctorId)?.name || op.department,
        to: '/patient/records',
      })),
      ...myApts.map((apt) => ({
        id: apt.id,
        date: apt.date,
        kind: `Appointment · ${apt.status}`,
        title: apt.reason || `${apt.department} Visit`,
        meta: `${getDoctorById(apt.doctorId)?.name || apt.doctorId} · ${apt.timeSlot}`,
        to: '/patient/appointments',
      })),
      ...myRx.map((rx) => ({
        id: rx.id,
        date: rx.prescribedDate,
        kind: 'Prescription Issued',
        title: rx.medication,
        meta: `${rx.dosage} · ${rx.frequency}`,
        to: '/patient/prescriptions',
      })),
      ...myLabs.map((lab) => ({
        id: lab.id,
        date: lab.requestDate,
        kind: 'Laboratory Report',
        title: lab.testName,
        meta: `${lab.testStatus} · ${lab.resultStatus}`,
        to: '/patient/reports',
      })),
      ...myInvoices.map((inv) => ({
        id: inv.id,
        date: inv.invoiceDate,
        kind: inv.paymentStatus === 'Paid' ? 'Payment Completed' : 'Statement Issued',
        title: `${inv.department} Statement`,
        meta: `${formatINR(inv.totalAmount)} · ${inv.paymentStatus}`,
        to: '/patient/billing',
      })),
    ]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 6);

    const primaryDocId =
      upcomingApts[0]?.doctorId ||
      myAdm[0]?.doctorId ||
      myOp[0]?.doctorId ||
      myApts[0]?.doctorId ||
      null;
    const primaryPhysician = primaryDocId ? getDoctorById(primaryDocId) : null;

    return {
      myApts,
      upcomingApts,
      nextApt: upcomingApts[0] || null,
      myRx,
      activeRx,
      myLabs,
      myInvoices,
      unpaidInvoices,
      pendingAmount,
      myMeasurements,
      latestVitals,
      previousVitals,
      recentActivity,
      primaryPhysician,
    };
  }, [
    patient,
    appointments,
    opVisits,
    admissions,
    prescriptions,
    labRequests,
    invoices,
    healthMeasurements,
    getDoctorById,
  ]);

  if (!patient) {
    return (
      <div className="bg-white rounded-[12px] border border-[#E5EDF1] p-10 text-center">
        <p className="text-sm font-semibold text-[#172B3A]">Patient profile unavailable</p>
        <p className="text-xs text-[#64748B] mt-1">
          Sign in with a patient account to access your healthcare dashboard.
        </p>
      </div>
    );
  }

  const nextDoctor = data.nextApt ? getDoctorById(data.nextApt.doctorId) : null;
  const hospitalName = settings?.hospitalName || 'MedNexus Medical Centre';

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="space-y-7 pb-10"
    >
      {/* 1. Dashboard Introduction */}
      <WelcomeHeader
        patient={patient}
        hospitalName={hospitalName}
        latestVitals={data.latestVitals}
        primaryPhysician={data.primaryPhysician}
      />

      {/* 2. Compact Health Overview Ledger */}
      <HealthOverviewStrip
        upcomingApts={data.upcomingApts}
        activeRx={data.activeRx}
        labs={data.myLabs}
        unpaidInvoices={data.unpaidInvoices}
        pendingAmount={data.pendingAmount}
      />

      {/* 3. Featured Upcoming Appointment + Care Shortcuts */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <AppointmentOverview
            nextApt={data.nextApt}
            doctor={nextDoctor}
            hospitalName={hospitalName}
            isSlotBooked={isSlotBooked}
            onReschedule={updateAppointment}
            onCancel={updateAppointmentStatus}
          />
        </div>

        <div className="xl:col-span-4 bg-white border border-[#E5EDF1] rounded-[14px] p-5 shadow-[0_2px_10px_rgba(23,43,58,0.025)]">
          <HealthReminders
            upcomingApts={data.upcomingApts}
            unpaidInvoices={data.unpaidInvoices}
            labs={data.myLabs}
            activeRx={data.activeRx}
            getDoctorById={getDoctorById}
          />
        </div>
      </section>

      {/* 4. Health Trends & Clinical Snapshot */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <HealthTrends measurements={data.myMeasurements} />
        </div>

        <div className="lg:col-span-4 space-y-6">
          <HealthSummary
            patient={patient}
            latest={data.latestVitals}
            previous={data.previousVitals}
          />
          <RecentActivity activities={data.recentActivity.slice(0, 4)} />
        </div>
      </section>

      {/* 5. Doctor Discovery */}
      <RecommendedSpecialists doctors={doctors} />

      {/* 6. Medication Overview */}
      <MedicationOverview prescriptions={data.myRx} getDoctorById={getDoctorById} />

      {/* 7. Recent Laboratory Reports & Billing Overview */}
      <LabAndBillingOverview
        labs={data.myLabs}
        invoices={data.myInvoices}
        pendingAmount={data.pendingAmount}
        getDoctorById={getDoctorById}
      />

      {/* 8. Appointment Timeline & Personal Health Information */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white border border-[#E5EDF1] rounded-[14px] p-5 shadow-[0_2px_10px_rgba(23,43,58,0.025)]">
          <AppointmentTimeline appointments={data.myApts} getDoctorById={getDoctorById} />
        </div>

        <div
          aria-label="Personal Health Information"
          className="lg:col-span-6 bg-[#0F2433] text-white border border-[#1E3B4E] rounded-[14px] p-5 sm:p-6 shadow-[0_12px_30px_-14px_rgba(15,36,51,0.45)]"
        >
          <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#1E3A4D]">
            <div>
              <h2 className="text-[15px] font-semibold text-white">
                Digital Patient Card
              </h2>
              <p className="text-[12px] text-[#94A3B8] mt-0.5">
                Verified registration &amp; emergency details
              </p>
            </div>
            <Link
              to="/patient/profile"
              className="text-[12px] font-medium text-[#5EEAD4] hover:underline shrink-0"
            >
              Manage Card
            </Link>
          </div>

          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
            <div>
              <p className="text-[11px] font-medium text-[#8DA4B7]">Patient ID</p>
              <p className="font-semibold text-white mt-1 font-mono">{patient.id}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#8DA4B7]">Blood Group</p>
              <p className="font-semibold text-[#5EEAD4] mt-1">
                {patient.bloodGroup || 'Unrecorded'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#8DA4B7]">Known Allergies</p>
              <p className="font-medium text-white mt-1 truncate">
                {patient.allergies || 'None recorded'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#8DA4B7]">Emergency Contact</p>
              <p className="font-medium text-white mt-1 truncate">
                {patient.emergencyContact || 'Not recorded'}
              </p>
            </div>
            <div className="sm:col-span-2 pt-2 border-t border-[#1E3A4D]">
              <p className="text-[11px] font-medium text-[#8DA4B7]">Primary Physician</p>
              <p className="font-medium text-white mt-1 truncate">
                {data.primaryPhysician
                  ? `${data.primaryPhysician.name} (${data.primaryPhysician.department})`
                  : 'Not assigned'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <QuickActions />
    </motion.div>
  );
}
