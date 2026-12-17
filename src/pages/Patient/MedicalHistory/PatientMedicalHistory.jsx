import React, { useMemo, useState } from 'react';
import { HeartPulse } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import { CARD, PatientReveal, EmptyMessage } from '../patientUi';

import { exportClinicalSummaryPdf } from './components/EhrHelpers';
import EhrHeaderAndBanner from './components/EhrHeaderAndBanner';
import ClinicalOverviewTab from './components/ClinicalOverviewTab';
import ConsultationsTab from './components/ConsultationsTab';
import DiagnosesTab from './components/DiagnosesTab';
import PrescriptionsTab from './components/PrescriptionsTab';
import LabReportsTab from './components/LabReportsTab';
import VitalSignsTab from './components/VitalSignsTab';
import {
  ProceduresTab,
  HospitalizationsTab,
} from './components/ProceduresHospitalizationTab';
import DocumentCentreTab from './components/DocumentCentreTab';

const EHR_TABS = [
  { id: 'overview', label: 'Clinical Overview' },
  { id: 'consultations', label: 'Consultations' },
  { id: 'diagnoses', label: 'Diagnoses' },
  { id: 'prescriptions', label: 'Prescriptions' },
  { id: 'labs', label: 'Laboratory Reports' },
  { id: 'vitals', label: 'Vital Signs' },
  { id: 'procedures', label: 'Procedures' },
  { id: 'hospitalizations', label: 'Hospitalizations' },
  { id: 'documents', label: 'Documents' },
];

export default function PatientMedicalHistory() {
  const { activePatientId } = useUser();
  const {
    settings,
    patients,
    appointments,
    opVisits,
    admissions,
    prescriptions,
    labRequests,
    healthMeasurements,
    procedures,
    getDoctorById,
    addToast,
  } = useHospital();

  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [selectedEncounter, setSelectedEncounter] = useState(null);

  const patient = patients.find((p) => p.id === activePatientId);
  const hospitalName = settings?.hospitalName || 'MedNexus Medical Centre';

  const ehr = useMemo(() => {
    if (!patient) {
      return {
        myConsultations: [],
        myAppointments: [],
        myPrescriptions: [],
        myLabs: [],
        myVitals: [],
        myProcedures: [],
        myAdmissions: [],
        diagnoses: [],
        primaryDoctor: null,
        latestVital: null,
        lastUpdated: null,
      };
    }

    const q = search.trim().toLowerCase();
    const matchesSearch = (...fields) =>
      !q || fields.some((f) => String(f || '').toLowerCase().includes(q));

    const myConsultations = opVisits
      .filter((v) => v.patientId === patient.id)
      .filter((v) =>
        matchesSearch(
          v.opNumber,
          v.department,
          v.diagnosis,
          v.symptoms,
          v.treatmentPlan,
          getDoctorById(v.doctorId)?.name
        )
      )
      .sort((a, b) => (b.visitDate || '').localeCompare(a.visitDate || ''));

    const myAppointments = appointments
      .filter((a) => a.patientId === patient.id)
      .filter((a) =>
        matchesSearch(a.id, a.department, a.reason, a.notes, getDoctorById(a.doctorId)?.name)
      )
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    const myPrescriptions = prescriptions
      .filter((rx) => rx.patientId === patient.id)
      .filter((rx) =>
        matchesSearch(
          rx.id,
          rx.medication,
          rx.instructions,
          getDoctorById(rx.doctorId)?.name
        )
      )
      .sort((a, b) => (b.prescribedDate || '').localeCompare(a.prescribedDate || ''));

    const myLabs = labRequests
      .filter((l) => l.patientId === patient.id)
      .filter((l) =>
        matchesSearch(l.id, l.testName, l.remarks, getDoctorById(l.doctorId)?.name)
      )
      .sort((a, b) => (b.requestDate || '').localeCompare(a.requestDate || ''));

    const myVitals = healthMeasurements
      .filter((m) => m.patientId === patient.id)
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''));

    const myProcedures = (procedures || [])
      .filter((pr) => pr.patientId === patient.id)
      .filter((pr) =>
        matchesSearch(pr.id, pr.procedureName, pr.department, pr.outcome, getDoctorById(pr.doctorId)?.name)
      )
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    const myAdmissions = admissions
      .filter((adm) => adm.patientId === patient.id)
      .filter((adm) =>
        matchesSearch(adm.id, adm.department, adm.diagnosis, adm.admissionReason, getDoctorById(adm.doctorId)?.name)
      )
      .sort((a, b) => (b.admissionDate || '').localeCompare(a.admissionDate || ''));

    // Structured Diagnoses separated into Active, Resolved, Historical
    const diagnoses = [];
    myConsultations.forEach((op) => {
      diagnoses.push({
        id: `dx-op-${op.id}`,
        name: op.diagnosis,
        icdCode: op.icdCode || null,
        date: op.visitDate,
        physician: getDoctorById(op.doctorId)?.name || op.doctorId,
        relatedEncounter: op.opNumber || op.id,
        status: op.diagnosisStatus || (op.status === 'Completed' ? 'Active' : 'Active'),
        notes: op.consultationNotes || op.treatmentPlan || op.symptoms,
      });
    });

    myAdmissions.forEach((adm) => {
      diagnoses.push({
        id: `dx-adm-${adm.id}`,
        name: adm.diagnosis || adm.admissionReason,
        icdCode: null,
        date: adm.admissionDate,
        physician: getDoctorById(adm.doctorId)?.name || adm.doctorId,
        relatedEncounter: adm.id,
        status: adm.status === 'Discharged' ? 'Resolved' : 'Active',
        notes: adm.dischargeSummary || adm.notes,
      });
    });

    if (patient.medicalHistory) {
      diagnoses.push({
        id: `dx-hist-${patient.id}`,
        name: patient.medicalHistory,
        icdCode: null,
        date: patient.registrationDate,
        physician: 'Baseline Intake Record',
        relatedEncounter: patient.id,
        status: 'Historical',
        notes: 'Documented baseline history on patient registration.',
      });
    }

    const filteredDiagnoses = diagnoses.filter((d) =>
      matchesSearch(d.name, d.icdCode, d.physician, d.notes)
    );

    const primaryDocId =
      myConsultations[0]?.doctorId ||
      myAppointments[0]?.doctorId ||
      myAdmissions[0]?.doctorId ||
      null;
    const primaryDoctor = primaryDocId ? getDoctorById(primaryDocId) : null;

    const latestVital = myVitals.length > 0 ? myVitals[myVitals.length - 1] : null;
    const dates = [
      ...myConsultations.map((c) => c.visitDate),
      ...myLabs.map((l) => l.requestDate),
      ...myPrescriptions.map((r) => r.prescribedDate),
      ...myVitals.map((v) => v.date),
    ].filter(Boolean);
    const lastUpdated = dates.sort((a, b) => b.localeCompare(a))[0] || patient.registrationDate;

    return {
      myConsultations,
      myAppointments,
      myPrescriptions,
      myLabs,
      myVitals,
      myProcedures,
      myAdmissions,
      diagnoses: filteredDiagnoses,
      primaryDoctor,
      latestVital,
      lastUpdated,
    };
  }, [
    patient,
    search,
    opVisits,
    appointments,
    prescriptions,
    labRequests,
    healthMeasurements,
    procedures,
    admissions,
    getDoctorById,
  ]);

  if (!patient) {
    return (
      <div className="space-y-5">
        <div className={CARD}>
          <EmptyMessage
            icon={HeartPulse}
            title="Health records unavailable"
            description="Please sign in with a patient account to access your Electronic Health Record."
          />
        </div>
      </div>
    );
  }

  const activeConditions = ehr.diagnoses.filter((d) => d.status === 'Active');
  const activeMedications = ehr.myPrescriptions.filter((rx) => rx.status === 'Active');

  const handleExportPdf = () => {
    exportClinicalSummaryPdf({
      patient,
      hospitalName,
      primaryDoctor: ehr.primaryDoctor,
      consultations: ehr.myConsultations,
      prescriptions: ehr.myPrescriptions,
      labRequests: ehr.myLabs,
    });
    addToast(`Exported clinical health record for ${patient.id}.`, 'success', 'EHR Export Ready');
  };

  return (
    <PatientReveal className="space-y-6 pb-8">
      <EhrHeaderAndBanner
        patient={patient}
        primaryDoctor={ehr.primaryDoctor}
        activeConditions={activeConditions}
        activeMedications={activeMedications}
        lastUpdated={ehr.lastUpdated}
        search={search}
        onSearchChange={setSearch}
        onExportPdf={handleExportPdf}
      />

      {/* Structured 9-Tab Clinical Workstation Navigation */}
      <nav
        aria-label="Electronic Health Record Sections"
        className="bg-white border border-[#E5EDF1] rounded-[12px] p-1.5 flex items-center gap-1 overflow-x-auto shadow-[0_2px_8px_rgba(23,43,58,0.02)]"
      >
        {EHR_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#147F80] text-white font-semibold shadow-[0_1px_2px_rgba(20,127,128,0.2)]'
                  : 'text-[#64748B] hover:text-[#172B3A] hover:bg-[#F7F9FB]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Active Record View */}
      <div>
        {activeTab === 'overview' && (
          <ClinicalOverviewTab
            patient={patient}
            consultations={ehr.myConsultations}
            diagnoses={ehr.diagnoses}
            activeMedications={activeMedications}
            latestVital={ehr.latestVital}
            labRequests={ehr.myLabs}
            getDoctorById={getDoctorById}
            onSelectTab={setActiveTab}
            onOpenEncounter={(enc) => {
              setActiveTab('consultations');
              setSelectedEncounter({
                ...enc,
                displayId: enc.opNumber || enc.id,
                date: enc.visitDate,
              });
            }}
          />
        )}

        {activeTab === 'consultations' && (
          <ConsultationsTab
            patient={patient}
            consultations={ehr.myConsultations}
            appointments={ehr.myAppointments}
            prescriptions={ehr.myPrescriptions}
            latestVital={ehr.latestVital}
            hospitalName={hospitalName}
            getDoctorById={getDoctorById}
            selectedEncounter={selectedEncounter}
            onSelectEncounter={setSelectedEncounter}
          />
        )}

        {activeTab === 'diagnoses' && <DiagnosesTab diagnoses={ehr.diagnoses} />}

        {activeTab === 'prescriptions' && (
          <PrescriptionsTab
            patient={patient}
            prescriptions={ehr.myPrescriptions}
            hospitalName={hospitalName}
            getDoctorById={getDoctorById}
          />
        )}

        {activeTab === 'labs' && (
          <LabReportsTab
            patient={patient}
            labRequests={ehr.myLabs}
            hospitalName={hospitalName}
            getDoctorById={getDoctorById}
          />
        )}

        {activeTab === 'vitals' && <VitalSignsTab measurements={ehr.myVitals} />}

        {activeTab === 'procedures' && (
          <ProceduresTab
            procedures={ehr.myProcedures}
            getDoctorById={getDoctorById}
          />
        )}

        {activeTab === 'hospitalizations' && (
          <HospitalizationsTab
            admissions={ehr.myAdmissions}
            getDoctorById={getDoctorById}
            hospitalName={hospitalName}
          />
        )}

        {activeTab === 'documents' && (
          <DocumentCentreTab
            patient={patient}
            hospitalName={hospitalName}
            consultations={ehr.myConsultations}
            labRequests={ehr.myLabs}
            prescriptions={ehr.myPrescriptions}
            procedures={ehr.myProcedures}
            admissions={ehr.myAdmissions}
            getDoctorById={getDoctorById}
          />
        )}
      </div>
    </PatientReveal>
  );
}
