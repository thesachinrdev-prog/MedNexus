import React, { useMemo, useState } from 'react';
import { useHospital } from '../../context/HospitalContext';
import { useUser } from '../../context/UserContext';
import PatientFormModal from '../../components/forms/PatientFormModal';
import DoctorFormModal from '../../components/forms/DoctorFormModal';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
import InvoiceFormModal from '../../components/forms/InvoiceFormModal';
import { AdminPage } from './components/AdminUI';
import DashboardHeader from './components/dashboard/DashboardHeader';
import HospitalOverview from './components/dashboard/HospitalOverview';
import NeedsAttention from './components/dashboard/NeedsAttention';
import HospitalPerformance from './components/dashboard/HospitalPerformance';
import RecentActivity from './components/dashboard/RecentActivity';
import QuickActions from './components/dashboard/QuickActions';
import { computeMinimalistDashboardData } from './utils/dashboardData';

export default function AdminDashboardPage() {
  const { currentUser } = useUser();
  const {
    wards,
    patients,
    appointments,
    opVisits = [],
    departments = [],
    admissions,
    admissionRequests = [],
    beds,
    medicines,
    labRequests,
    invoices,
    expenses = [],
    clinicalAlerts = [],
    notifications = [],
    readNotifications = [],
    activities = [],
    getPatientById,
    getDoctorById,
  } = useHospital();

  const [patientModal, setPatientModal] = useState(false);
  const [doctorModal, setDoctorModal] = useState(false);
  const [aptModal, setAptModal] = useState(false);
  const [invoiceModal, setInvoiceModal] = useState(false);

  const dashboard = useMemo(
    () =>
      computeMinimalistDashboardData({
        wards,
        patients,
        appointments,
        opVisits,
        departments,
        admissions,
        admissionRequests,
        beds,
        medicines,
        labRequests,
        invoices,
        expenses,
        clinicalAlerts,
        notifications,
        readNotifications,
        activities,
        getPatientById,
        getDoctorById,
      }),
    [
      wards,
      patients,
      appointments,
      opVisits,
      departments,
      admissions,
      admissionRequests,
      beds,
      medicines,
      labRequests,
      invoices,
      expenses,
      clinicalAlerts,
      notifications,
      readNotifications,
      activities,
      getPatientById,
      getDoctorById,
    ]
  );

  const { kpis, wardBreakdown } = dashboard;

  return (
    <AdminPage className="space-y-6">
      {/* SECTION A: Welcome & Overview */}
      <DashboardHeader
        adminName={currentUser?.name || 'Dr. S. Venkatesh'}
        criticalClinicalCount={dashboard.criticalClinicalCount}
        kpis={kpis}
        onRegisterPatient={() => setPatientModal(true)}
        onNewAppointment={() => setAptModal(true)}
        onOnboardDoctor={() => setDoctorModal(true)}
        onCreateInvoice={() => setInvoiceModal(true)}
      />

      {/* SECTION B: Four Essential Hospital Metrics */}
      <HospitalOverview kpis={kpis} />

      {/* SECTIONS C & D: Hospital Performance + Critical Attention */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-8 min-w-0">
          <HospitalPerformance
            admissions={admissions}
            patients={patients}
            invoices={invoices}
            beds={beds}
            wardBreakdown={wardBreakdown}
          />
        </div>
        <div className="xl:col-span-4 min-w-0">
          <NeedsAttention items={dashboard.attentionItems} />
        </div>
      </div>

      {/* SECTIONS E & F: Hospital Activity + Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-8 min-w-0">
          <RecentActivity activities={dashboard.recentActivities} />
        </div>
        <div className="xl:col-span-4 min-w-0">
          <QuickActions
            onRegisterPatient={() => setPatientModal(true)}
            onScheduleAppointment={() => setAptModal(true)}
          />
        </div>
      </div>

      {/* Connected Quick Action Modals */}
      <PatientFormModal isOpen={patientModal} onClose={() => setPatientModal(false)} />
      <DoctorFormModal isOpen={doctorModal} onClose={() => setDoctorModal(false)} />
      <AppointmentFormModal isOpen={aptModal} onClose={() => setAptModal(false)} />
      <InvoiceFormModal isOpen={invoiceModal} onClose={() => setInvoiceModal(false)} />
    </AdminPage>
  );
}
