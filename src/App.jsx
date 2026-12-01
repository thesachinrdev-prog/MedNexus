import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HospitalProvider } from './context/HospitalContext';
import AppLayout from './components/layout/AppLayout';
import LandingPage from './pages/Landing/LandingPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import PatientsPage from './pages/Patients/PatientsPage';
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

export default function App() {
  return (
    <HospitalProvider>
      <BrowserRouter>
        <Routes>
          {/* Public-Facing Website Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Hospital Administration Console */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/patients/:patientId" element={<PatientProfilePage />} />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/doctors/:doctorId" element={<DoctorProfilePage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/op-management" element={<OPManagementPage />} />
            <Route path="/ip-management" element={<IPManagementPage />} />
            <Route path="/ip-management/:admissionId" element={<AdmissionDetailsPage />} />
            <Route path="/bed-management" element={<BedManagementPage />} />
            <Route path="/pharmacy" element={<PharmacyPage />} />
            <Route path="/laboratory" element={<LaboratoryPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </HospitalProvider>
  );
}
