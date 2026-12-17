import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Stethoscope,
  ShieldAlert,
  HeartPulse,
  Pill,
  FlaskConical,
  CheckCircle2,
  Save,
  Plus,
  Trash2,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import { calculateAge, formatDate } from '../../../utils/formatters';
import { DocPage, DocSurface } from '../components/DoctorUI';

const LAB_PANELS = [
  'Complete Blood Count',
  'Blood Glucose',
  'Lipid Profile',
  'Thyroid Profile',
  'Liver Function Test',
  'Kidney Function Test',
  'Urine Analysis',
  'ECG & Troponin-I',
];

const FOOD_OPTIONS = ['After meals', 'Before meals', 'With food', 'Empty stomach', 'At bedtime'];

const INPUT_CLASS =
  'w-full h-10 px-3 text-[13px] text-[#172B3A] bg-white border border-[#E5EDF1] hover:border-[#CBD5E1] rounded-[10px] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 transition-colors';

export default function DoctorConsultationWorkspacePage() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const { activeDoctorId } = useUser();
  const {
    appointments,
    prescriptions,
    medicines,
    healthMeasurements,
    getPatientById,
    saveConsultationEncounter,
    addPrescription,
    createLabRequest,
    addHealthMeasurement,
  } = useHospital();

  const myQueue = useMemo(() => {
    return appointments
      .filter((a) => a.doctorId === activeDoctorId && a.status !== 'Cancelled')
      .sort((a, b) => {
        const rank = (x) =>
          x.checkInStatus === 'In Consultation'
            ? 0
            : x.checkInStatus === 'Checked In'
            ? 1
            : x.status === 'Upcoming' || x.status === 'Pending'
            ? 2
            : 3;
        return rank(a) - rank(b) || (b.date || '').localeCompare(a.date || '');
      });
  }, [appointments, activeDoctorId]);

  const activeApt = useMemo(() => {
    if (appointmentId) {
      return myQueue.find((a) => a.id === appointmentId) || myQueue[0];
    }
    return myQueue[0];
  }, [appointmentId, myQueue]);

  const patient = activeApt ? getPatientById(activeApt.patientId) : null;

  const latestVitals = useMemo(() => {
    if (!patient) return null;
    return (
      healthMeasurements
        .filter((h) => h.patientId === patient.id)
        .sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0] || null
    );
  }, [healthMeasurements, patient]);

  const activeMeds = useMemo(() => {
    if (!patient) return [];
    return prescriptions.filter((r) => r.patientId === patient.id && r.status === 'Active');
  }, [prescriptions, patient]);

  const [chiefComplaint, setChiefComplaint] = useState('');
  const [bpSystolic, setBpSystolic] = useState('124');
  const [bpDiastolic, setBpDiastolic] = useState('80');
  const [heartRate, setHeartRate] = useState('76');
  const [temperature, setTemperature] = useState('98.6');
  const [spo2, setSpo2] = useState('98');
  const [weight, setWeight] = useState('68');
  const [observations, setObservations] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [treatmentPlan, setTreatmentPlan] = useState('');
  const [followUpInstructions, setFollowUpInstructions] = useState('');
  const [followUpDate, setFollowUpDate] = useState(
    dayjs().add(14, 'day').format('YYYY-MM-DD')
  );

  // Encounter Medication & Lab Builders
  const [rxDrafts, setRxDrafts] = useState([]);
  const [medInput, setMedInput] = useState(medicines[0]?.name || 'Tab. Telmisartan 40mg');
  const [dosageInput, setDosageInput] = useState('1 tablet');
  const [freqInput, setFreqInput] = useState('Once daily');
  const [durInput, setDurInput] = useState('15 days');
  const [foodInput, setFoodInput] = useState('After meals');
  const [selectedLabs, setSelectedLabs] = useState([]);

  useEffect(() => {
    if (!activeApt) return;
    const enc = activeApt.clinicalEncounter;
    setChiefComplaint(enc?.chiefComplaint || activeApt.reason || '');
    setBpSystolic(enc?.vitals?.bpSystolic || String(latestVitals?.bpSystolic || 124));
    setBpDiastolic(enc?.vitals?.bpDiastolic || String(latestVitals?.bpDiastolic || 80));
    setHeartRate(enc?.vitals?.heartRate || String(latestVitals?.heartRate || 76));
    setTemperature(enc?.vitals?.temperature || '98.6');
    setSpo2(enc?.vitals?.spo2 || String(latestVitals?.spo2 || 98));
    setWeight(enc?.vitals?.weight || String(latestVitals?.weight || 68));
    setObservations(enc?.observations || '');
    setDiagnosis(enc?.diagnosis || '');
    setClinicalNotes(enc?.clinicalNotes || activeApt.notes || '');
    setTreatmentPlan(enc?.treatmentPlan || '');
    setFollowUpInstructions(
      enc?.followUpInstructions || 'Monitor blood pressure daily and review with lab reports.'
    );
    setFollowUpDate(enc?.followUpDate || dayjs().add(14, 'day').format('YYYY-MM-DD'));
    setRxDrafts([]);
    setSelectedLabs([]);
  }, [activeApt?.id, latestVitals]);

  const handleAddRxDraft = () => {
    if (!medInput.trim()) return;
    setRxDrafts((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        medication: medInput.trim(),
        dosage: dosageInput.trim() || '1 tab',
        frequency: freqInput.trim() || 'Once daily',
        duration: durInput.trim() || '14 days',
        foodInstruction: foodInput,
      },
    ]);
  };

  const toggleLabPanel = (panel) => {
    setSelectedLabs((prev) =>
      prev.includes(panel) ? prev.filter((p) => p !== panel) : [...prev, panel]
    );
  };

  const persistEncounter = (completeVisit) => {
    if (!activeApt || !patient) return;

    saveConsultationEncounter(
      activeApt.id,
      {
        chiefComplaint,
        vitals: { bpSystolic, bpDiastolic, heartRate, temperature, spo2, weight },
        observations,
        diagnosis,
        clinicalNotes,
        treatmentPlan,
        followUpInstructions,
        followUpDate,
      },
      completeVisit
    );

    if (completeVisit) {
      addHealthMeasurement({
        patientId: patient.id,
        bpSystolic: Number(bpSystolic) || 120,
        bpDiastolic: Number(bpDiastolic) || 80,
        heartRate: Number(heartRate) || 76,
        spo2: Number(spo2) || 98,
        weight: Number(weight) || 68,
        source: 'OPD Consultation',
        recordedBy: activeDoctorId,
      });

      rxDrafts.forEach((rx) => {
        addPrescription({
          patientId: patient.id,
          doctorId: activeDoctorId,
          appointmentId: activeApt.id,
          medication: rx.medication,
          dosage: rx.dosage,
          frequency: rx.frequency,
          duration: rx.duration,
          foodInstruction: rx.foodInstruction,
          instructions: `${rx.foodInstruction}. ${treatmentPlan ? 'Follow encounter plan.' : ''}`.trim(),
          status: 'Active',
        });
      });

      selectedLabs.forEach((panel) => {
        createLabRequest({
          patientId: patient.id,
          doctorId: activeDoctorId,
          testName: panel,
        });
      });

      setRxDrafts([]);
      setSelectedLabs([]);
    }
  };

  if (!activeApt || !patient) {
    return (
      <DocPage>
        <PageHeader
          title="Consultation Workspace"
          subtitle="Structured clinical EHR desk for examinations, vitals, prescriptions, and diagnostics."
        />
        <div className="rounded-[14px] border border-[#E5EDF1] bg-white p-10 text-center text-[13px] text-[#64748B]">
          No scheduled appointments found for your clinical queue.
        </div>
      </DocPage>
    );
  }

  return (
    <DocPage>
      <PageHeader
        title="Consultation Workspace"
        subtitle="Structured EHR encounter for vitals, clinical observations, diagnosis, prescriptions, and lab orders."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => persistEncounter(false)}
              className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-[10px] border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[12.5px] font-medium text-[#172B3A]"
            >
              <Save className="w-3.5 h-3.5 text-[#147F80]" />
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => persistEncounter(true)}
              className="h-9 inline-flex items-center gap-1.5 px-4 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Complete &amp; Sign Off
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Queue Switcher */}
        <div className="xl:col-span-3 space-y-4">
          <DocSurface
            title="Consultation Queue"
            subtitle="Select patient encounter"
            noPadding
          >
            <div className="divide-y divide-[#F1F5F9] max-h-[560px] overflow-y-auto">
              {myQueue.slice(0, 12).map((apt) => {
                const pat = getPatientById(apt.patientId);
                const selected = apt.id === activeApt.id;
                return (
                  <button
                    key={apt.id}
                    type="button"
                    onClick={() => navigate(`/doctor/consultations/${apt.id}`)}
                    className={`w-full px-4 py-3 text-left transition-colors ${
                      selected ? 'bg-[#F0FDFA]' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#147F80]">
                        {apt.tokenNumber || apt.timeSlot}
                      </span>
                      <Badge status={apt.checkInStatus || apt.status} showDot={false} />
                    </div>
                    <p className="mt-1 text-[13px] font-semibold text-[#172B3A] truncate">
                      {pat?.fullName || apt.patientId}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      {formatDate(apt.date)} · {apt.reason}
                    </p>
                  </button>
                );
              })}
            </div>
          </DocSurface>
        </div>

        {/* Centerpiece Clinical Encounter Form */}
        <div className="xl:col-span-9 space-y-5 min-w-0">
          {/* Patient Overview & Allergy Alert Banner */}
          <div className="rounded-[14px] border border-[#E5EDF1] bg-white p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <Avatar name={patient.fullName} size="lg" />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-[18px] font-semibold text-[#172B3A]">
                      {patient.fullName}
                    </h2>
                    <span className="font-mono text-[11.5px] font-semibold px-2 py-0.5 rounded bg-[#F1F5F9] text-[#172B3A]">
                      {patient.id}
                    </span>
                    <Badge status={activeApt.status} />
                  </div>
                  <p className="text-[12.5px] text-[#64748B] mt-0.5">
                    {calculateAge(patient.dob)} Years · {patient.gender} · Blood Group{' '}
                    <strong className="text-[#DC6262]">{patient.bloodGroup}</strong> ·{' '}
                    {activeApt.type} ({activeApt.timeSlot})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/doctor/patients/${patient.id}`)}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#147F80] hover:underline shrink-0"
              >
                Full History <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[12px]">
              <div className="p-3 rounded-[10px] bg-[#FEF2F2]/75 border border-[#FECACA] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-[#DC6262] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#B91C1C]">
                    Allergies
                  </p>
                  <p className="font-semibold text-[#172B3A] mt-0.5">
                    {patient.allergies || 'None known'}
                  </p>
                </div>
              </div>
              <div className="p-3 rounded-[10px] bg-[#F8FAFC] border border-[#E5EDF1]">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Baseline History
                </p>
                <p className="font-medium text-[#172B3A] mt-0.5">
                  {patient.medicalHistory || 'None reported'}
                </p>
              </div>
              <div className="p-3 rounded-[10px] bg-[#F8FAFC] border border-[#E5EDF1]">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Active Medications
                </p>
                <p className="font-medium text-[#172B3A] mt-0.5 truncate">
                  {activeMeds.length > 0
                    ? activeMeds.map((m) => m.medication).join(', ')
                    : 'No active Rx'}
                </p>
              </div>
            </div>
          </div>

          {/* 1. Chief Complaints & Vital Signs */}
          <DocSurface
            title="Chief Complaints & Vital Signs"
            subtitle="Record presenting symptoms and bedside physiological parameters"
            action={<HeartPulse className="w-4 h-4 text-[#147F80]" />}
          >
            <div className="space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                  Chief Complaints
                </label>
                <input
                  type="text"
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  placeholder="Presenting symptoms and duration..."
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                    Systolic BP (mmHg)
                  </label>
                  <input
                    type="number"
                    value={bpSystolic}
                    onChange={(e) => setBpSystolic(e.target.value)}
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                    Diastolic BP (mmHg)
                  </label>
                  <input
                    type="number"
                    value={bpDiastolic}
                    onChange={(e) => setBpDiastolic(e.target.value)}
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                    Heart Rate (bpm)
                  </label>
                  <input
                    type="number"
                    value={heartRate}
                    onChange={(e) => setHeartRate(e.target.value)}
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                    Temp (°F)
                  </label>
                  <input
                    type="text"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                    SpO₂ (%)
                  </label>
                  <input
                    type="number"
                    value={spo2}
                    onChange={(e) => setSpo2(e.target.value)}
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>
            </div>
          </DocSurface>

          {/* 2. Clinical Observations, Diagnosis, Notes & Treatment Plan */}
          <DocSurface
            title="Clinical Assessment & Treatment Plan"
            subtitle="Physical exam findings, primary diagnosis, and structured care plan"
            action={<Stethoscope className="w-4 h-4 text-[#147F80]" />}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                  Primary Diagnosis
                </label>
                <input
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g., Essential Hypertension — Controlled"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                  Clinical Observations
                </label>
                <input
                  type="text"
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  placeholder="e.g., S1 S2 normal, lungs clear bilaterally, no pedal edema"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                  Clinical Notes
                </label>
                <textarea
                  rows={3}
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  placeholder="Detailed clinical assessment and differential notes..."
                  className="w-full px-3 py-2 text-[13px] border border-[#E5EDF1] rounded-[10px] focus:outline-none focus:border-[#147F80]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                  Treatment Plan
                </label>
                <textarea
                  rows={3}
                  value={treatmentPlan}
                  onChange={(e) => setTreatmentPlan(e.target.value)}
                  placeholder="Therapeutic regimen, lifestyle guidance, and monitoring targets..."
                  className="w-full px-3 py-2 text-[13px] border border-[#E5EDF1] rounded-[10px] focus:outline-none focus:border-[#147F80]"
                />
              </div>
            </div>
          </DocSurface>

          {/* 3. Medication Prescriptions & Laboratory Requests */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DocSurface
              title="Medication Prescriptions"
              subtitle="Queue medications to issue upon signing off"
              action={<Pill className="w-4 h-4 text-[#147F80]" />}
            >
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="sm:col-span-2">
                    <select
                      value={medInput}
                      onChange={(e) => setMedInput(e.target.value)}
                      className={INPUT_CLASS}
                    >
                      {medicines.map((m) => (
                        <option key={m.id} value={m.name}>
                          {m.name} ({m.category})
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={dosageInput}
                    onChange={(e) => setDosageInput(e.target.value)}
                    placeholder="Dosage"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={freqInput}
                    onChange={(e) => setFreqInput(e.target.value)}
                    placeholder="Frequency"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={durInput}
                    onChange={(e) => setDurInput(e.target.value)}
                    placeholder="Duration"
                    className={INPUT_CLASS}
                  />
                  <select
                    value={foodInput}
                    onChange={(e) => setFoodInput(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {FOOD_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleAddRxDraft}
                  className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#147F80]/40 bg-[#F0FDFA] hover:bg-[#CCFBF1]/60 text-[12.5px] font-semibold text-[#147F80]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Medication to Encounter
                </button>

                {rxDrafts.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#F1F5F9]">
                    {rxDrafts.map((rx) => (
                      <div
                        key={rx.id}
                        className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E5EDF1] flex items-center justify-between gap-2 text-[12px]"
                      >
                        <div>
                          <p className="font-semibold text-[#172B3A]">{rx.medication}</p>
                          <p className="text-[#64748B]">
                            {rx.dosage} · {rx.frequency} · {rx.duration} · {rx.foodInstruction}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setRxDrafts((prev) => prev.filter((item) => item.id !== rx.id))
                          }
                          className="p-1 text-[#94A3B8] hover:text-[#DC6262]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </DocSurface>

            <DocSurface
              title="Laboratory Requests"
              subtitle="Select diagnostic investigations to order"
              action={<FlaskConical className="w-4 h-4 text-[#2563EB]" />}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {LAB_PANELS.map((panel) => {
                  const checked = selectedLabs.includes(panel);
                  return (
                    <button
                      key={panel}
                      type="button"
                      onClick={() => toggleLabPanel(panel)}
                      className={`px-3 py-2.5 rounded-[10px] border text-left text-[12px] font-medium transition-colors ${
                        checked
                          ? 'bg-[#EFF6FF] border-[#3B82F6] text-[#1D4ED8]'
                          : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#172B3A] hover:border-[#CBD5E1]'
                      }`}
                    >
                      {panel}
                    </button>
                  );
                })}
              </div>
            </DocSurface>
          </div>

          {/* 4. Follow-up Instructions */}
          <DocSurface
            title="Follow-up Instructions"
            subtitle="Patient discharge/follow-up guidance and next review date"
            action={<Calendar className="w-4 h-4 text-[#147F80]" />}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-8">
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                  Instructions for Patient
                </label>
                <input
                  type="text"
                  value={followUpInstructions}
                  onChange={(e) => setFollowUpInstructions(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="md:col-span-4">
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                  Follow-up Date
                </label>
                <input
                  type="date"
                  min={dayjs().format('YYYY-MM-DD')}
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </DocSurface>
        </div>
      </div>
    </DocPage>
  );
}
