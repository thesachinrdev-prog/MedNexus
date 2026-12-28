import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { HospitalProvider } from './context/HospitalContext';
import { FinanceProvider } from './context/FinanceContext';
import { UserProvider, useUser } from './context/UserContext';

import LandingPage from './pages/Landing/LandingPage';
import LoginPage from './pages/Auth/LoginPage';
import RoleSelectorPage from './pages/Portal/RoleSelectorPage';

import AdminLayout from './components/layouts/AdminLayout';
import DoctorLayout from './components/layouts/DoctorLayout';
import PatientLayout from './components/layouts/PatientLayout';
import ReceptionistLayout from './components/layouts/ReceptionistLayout';

import AdminDashboardPage from './modules/admin/AdminDashboardPage';
import AdminClinicalAlertsPage from './modules/admin/pages/AdminClinicalAlertsPage';
import AdminStaffPage from './modules/admin/pages/AdminStaffPage';
import AdminDepartmentsPage from './modules/admin/pages/AdminDepartmentsPage';
import AdminUsersPage from './modules/admin/pages/AdminUsersPage';
import AdminNotificationsPage from './modules/admin/pages/AdminNotificationsPage';
import PatientsPage from './pages/Patients/PatientsPage';
import PatientRegistrationPage from './pages/Patients/PatientRegistrationPage';
import PatientProfilePage from './pages/Patients/PatientProfilePage';
import DoctorsPage from './pages/Doctors/DoctorsPage';
import DoctorProfilePage from './pages/Doctors/DoctorProfilePage';
import AppointmentsPage from './pages/Appointments/AppointmentsPage';
import OPManagementPage from './pages/OPManagement/OPManagementPage';
import IPManagementPage from './pages/IPManagement/IPManagementPage';
import AdmissionDetailsPage from './pages/IPManagement/AdmissionDetailsPage';
import BedManagementPage from './pages/BedManagement/BedManagementPage';
import PharmacyPage from './pages/Pharmacy/PharmacyPage';
import LaboratoryPage from './pages/Laboratory/LaboratoryPage';
import BillingPage from './pages/Billing/BillingPage';
import AnalyticsPage from './pages/Analytics/AnalyticsPage';
import SettingsPage from './pages/Settings/SettingsPage';

import DoctorDashboardPage from './modules/doctor/DoctorDashboardPage';
import {
  DoctorPatientsPage,
  DoctorAppointmentsPage,
  DoctorConsultationWorkspacePage,
  DoctorRecordsPage,
  DoctorPrescriptionsPage,
  DoctorLabRequestsPage,
  DoctorSchedulePage,
  DoctorReferralsPage,
  DoctorNotificationsPage,
  DoctorMyProfilePage,
} from './modules/doctor/DoctorClinicalPages';

import PatientDashboardPage from './pages/Patient/Dashboard/PatientDashboard';
import PatientFindDoctorsPage from './pages/Patient/Doctors/PatientFindDoctors';
import PatientBookAppointmentPage from './pages/Patient/Doctors/PatientBookAppointment';
import PatientAppointmentsPage from './pages/Patient/Appointments/PatientAppointments';
import PatientMedicalHistoryPage from './pages/Patient/MedicalHistory/PatientMedicalHistory';
import PatientHealthHistoryPage from './pages/Patient/HealthHistory/PatientHealthHistory';
import PatientPrescriptionsPage from './pages/Patient/Medications/PatientMedications';
import PatientLabReportsPage from './pages/Patient/Reports/PatientLabReports';
import PatientBillingPage from './pages/Patient/Billing/PatientBilling';
import PatientNotificationsPage from './pages/Patient/Notifications/PatientNotifications';
import {
  PatientProfile as PatientAccountProfilePage,
  PatientSettings as PatientSettingsPage,
} from './pages/Patient/Profile/PatientProfile';

import ReceptionistDashboardPage from './modules/receptionist/ReceptionistDashboardPage';
import {
  ReceptionistRegisterPage,
  ReceptionistCheckInPage,
  ReceptionistAppointmentsPage,
  ReceptionistDoctorsPage,
  ReceptionistOPPage,
  ReceptionistIPPage,
  ReceptionistBillingPage,
  ReceptionistMedicalHistoryPage,
  ReceptionistReportsPage,
  ReceptionistSettingsPage,
} from './modules/receptionist/ReceptionistFrontDeskPages';

function RoleGuard({ allowedRole, children }) {
  const { isAuthenticated, activeRole, roleProfiles } = useUser();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRole && activeRole !== allowedRole) {
    const fallback = roleProfiles[activeRole]?.homeRoute || '/portal';
    return <Navigate to={fallback} replace />;
  }

  return children;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <FinanceProvider>
        <HospitalProvider>
          <UserProvider>
            <BrowserRouter
            future={{
              v7_startTransition: true,
              v7_relativeSplatPath: true,
            }}
          >
            <Routes>
              {/* Public-Facing Landing & Auth */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/portal" element={<RoleSelectorPage />} />
              <Route path="/dashboard" element={<RoleSelectorPage />} />

              {/* Role 1: Admin Portal */}
              <Route
                element={
                  <RoleGuard allowedRole="admin">
                    <AdminLayout />
                  </RoleGuard>
                }
              >
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                <Route path="/admin/clinical-alerts" element={<AdminClinicalAlertsPage />} />
                <Route path="/admin/patients" element={<PatientsPage />} />
                <Route path="/admin/patients/register" element={<PatientRegistrationPage />} />
                <Route path="/admin/patients/:patientId" element={<PatientProfilePage />} />
                <Route path="/admin/doctors" element={<DoctorsPage />} />
                <Route path="/admin/doctors/:doctorId" element={<DoctorProfilePage />} />
                <Route path="/admin/staff" element={<AdminStaffPage />} />
                <Route path="/admin/departments" element={<AdminDepartmentsPage />} />
                <Route path="/admin/appointments" element={<AppointmentsPage />} />
                <Route path="/admin/op-management" element={<OPManagementPage />} />
                <Route path="/admin/ip-management" element={<IPManagementPage />} />
                <Route path="/admin/ip-management/:admissionId" element={<AdmissionDetailsPage />} />
                <Route path="/admin/bed-management" element={<BedManagementPage />} />
                <Route path="/admin/bed-management/:section" element={<BedManagementPage />} />
                <Route path="/admin/pharmacy" element={<PharmacyPage />} />
                <Route path="/admin/laboratory" element={<LaboratoryPage />} />
                <Route path="/admin/billing" element={<BillingPage />} />
                <Route path="/admin/billing/:section" element={<BillingPage />} />
                <Route path="/admin/analytics" element={<AnalyticsPage />} />
                <Route path="/admin/analytics/:section" element={<AnalyticsPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/notifications" element={<AdminNotificationsPage />} />
                <Route path="/admin/settings" element={<SettingsPage />} />
                <Route path="/admin/*" element={<Navigate to="/admin/dashboard" replace />} />

                {/* Direct module routes preserved for Landing Page links */}
                <Route path="/patients" element={<PatientsPage />} />
                <Route path="/patients/:patientId" element={<PatientProfilePage />} />
                <Route path="/doctors" element={<DoctorsPage />} />
                <Route path="/doctors/:doctorId" element={<DoctorProfilePage />} />
                <Route path="/appointments" element={<AppointmentsPage />} />
                <Route path="/op-management" element={<OPManagementPage />} />
                <Route path="/ip-management" element={<IPManagementPage />} />
                <Route path="/ip-management/:admissionId" element={<AdmissionDetailsPage />} />
                <Route path="/bed-management" element={<BedManagementPage />} />
                <Route path="/bed-management/:section" element={<BedManagementPage />} />
                <Route path="/pharmacy" element={<PharmacyPage />} />
                <Route path="/laboratory" element={<LaboratoryPage />} />
                <Route path="/billing" element={<BillingPage />} />
                <Route path="/billing/:section" element={<BillingPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/analytics/:section" element={<AnalyticsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>

              {/* Role 2: Doctor Portal */}
              <Route
                element={
                  <RoleGuard allowedRole="doctor">
                    <DoctorLayout />
                  </RoleGuard>
                }
              >
                <Route path="/doctor/dashboard" element={<DoctorDashboardPage />} />
                <Route path="/doctor/patients" element={<DoctorPatientsPage />} />
                <Route path="/doctor/patients/:patientId" element={<PatientProfilePage />} />
                <Route path="/doctor/appointments" element={<DoctorAppointmentsPage />} />
                <Route path="/doctor/consultations" element={<DoctorConsultationWorkspacePage />} />
                <Route path="/doctor/consultations/:appointmentId" element={<DoctorConsultationWorkspacePage />} />
                <Route path="/doctor/records" element={<DoctorRecordsPage />} />
                <Route path="/doctor/prescriptions" element={<DoctorPrescriptionsPage />} />
                <Route path="/doctor/laboratory" element={<DoctorLabRequestsPage />} />
                <Route path="/doctor/schedule" element={<DoctorSchedulePage />} />
                <Route path="/doctor/referrals" element={<DoctorReferralsPage />} />
                <Route path="/doctor/notifications" element={<DoctorNotificationsPage />} />
                <Route path="/doctor/profile" element={<DoctorMyProfilePage />} />
                <Route path="/doctor/*" element={<Navigate to="/doctor/dashboard" replace />} />
              </Route>

              {/* Role 3: Patient Portal */}
              <Route
                element={
                  <RoleGuard allowedRole="patient">
                    <PatientLayout />
                  </RoleGuard>
                }
              >
                <Route path="/patient/dashboard" element={<PatientDashboardPage />} />
                <Route path="/patient/doctors" element={<PatientFindDoctorsPage />} />
                <Route path="/patient/book" element={<PatientBookAppointmentPage />} />
                <Route path="/patient/appointments" element={<PatientAppointmentsPage />} />
                <Route path="/patient/records" element={<PatientMedicalHistoryPage />} />
                <Route path="/patient/health-history" element={<PatientHealthHistoryPage />} />
                <Route path="/patient/prescriptions" element={<PatientPrescriptionsPage />} />
                <Route path="/patient/reports" element={<PatientLabReportsPage />} />
                <Route path="/patient/billing" element={<PatientBillingPage />} />
                <Route path="/patient/profile" element={<PatientAccountProfilePage />} />
                <Route path="/patient/notifications" element={<PatientNotificationsPage />} />
                <Route path="/patient/settings" element={<PatientSettingsPage />} />
                <Route path="/patient/*" element={<Navigate to="/patient/dashboard" replace />} />
              </Route>

              {/* Role 4: Receptionist Portal */}
              <Route
                element={
                  <RoleGuard allowedRole="receptionist">
                    <ReceptionistLayout />
                  </RoleGuard>
                }
              >
                <Route path="/receptionist/dashboard" element={<ReceptionistDashboardPage />} />
                <Route path="/receptionist/register" element={<ReceptionistRegisterPage />} />
                <Route path="/receptionist/patients" element={<PatientsPage />} />
                <Route path="/receptionist/patients/:patientId" element={<PatientProfilePage />} />
                <Route path="/receptionist/medical-history" element={<ReceptionistMedicalHistoryPage />} />
                <Route path="/receptionist/check-in" element={<ReceptionistCheckInPage />} />
                <Route path="/receptionist/book" element={<ReceptionistAppointmentsPage defaultOpenBook />} />
                <Route path="/receptionist/schedule" element={<ReceptionistAppointmentsPage />} />
                <Route path="/receptionist/doctors" element={<ReceptionistDoctorsPage />} />
                <Route path="/receptionist/doctors/:doctorId" element={<DoctorProfilePage />} />
                <Route path="/receptionist/op" element={<ReceptionistOPPage />} />
                <Route path="/receptionist/ip" element={<ReceptionistIPPage />} />
                <Route path="/receptionist/ip/:admissionId" element={<AdmissionDetailsPage />} />
                <Route path="/receptionist/beds" element={<BedManagementPage />} />
                <Route path="/receptionist/beds/:section" element={<BedManagementPage />} />
                <Route path="/receptionist/billing" element={<ReceptionistBillingPage />} />
                <Route path="/receptionist/reports" element={<ReceptionistReportsPage />} />
                <Route path="/receptionist/settings" element={<ReceptionistSettingsPage />} />
                <Route path="/receptionist/*" element={<Navigate to="/receptionist/dashboard" replace />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </UserProvider>
      </HospitalProvider>
    </FinanceProvider>
  </MotionConfig>
  );
}
