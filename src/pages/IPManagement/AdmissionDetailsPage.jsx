import React, { useMemo, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Activity,
  ArrowLeft,
  ArrowLeftRight,
  BedDouble,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FlaskConical,
  HeartPulse,
  LayoutGrid,
  LogOut,
  Pill,
  ReceiptIndianRupee,
  Save,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Modal from '../../components/common/Modal';
import { AdminPage } from '../../modules/admin/components/AdminUI';
import OperationsSubNavigation from '../../modules/operations/components/OperationsSubNavigation';
import { calculateAge, formatDate, formatINR } from '../../utils/formatters';
import {
  calculateAdmissionBedCharges,
  computeLengthOfStayDays,
} from '../../utils/bedManagement';

export default function AdmissionDetailsPage() {
  const { admissionId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const ipBase = location.pathname.startsWith('/receptionist')
    ? '/receptionist/ip'
    : location.pathname.startsWith('/admin')
    ? '/admin/ip-management'
    : '/ip-management';

  const {
    admissions,
    wards = [],
    beds = [],
    prescriptions = [],
    labRequests = [],
    healthMeasurements = [],
    invoices = [],
    getPatientById,
    getDoctorById,
    updateAdmission,
    transferPatientBed,
    dischargePatient,
    syncBedChargesToInvoice,
    addPrescription,
    createLabRequest,
    addHealthMeasurement,
  } = useHospital();

  const admission = admissions.find((a) => a.id === admissionId);
  const patient = admission ? getPatientById(admission.patientId) : null;
  const doctor = admission ? getDoctorById(admission.doctorId) : null;
  const wardInfo = admission ? wards.find((w) => w.name === admission.ward) : null;

  const [stayTab, setStayTab] = useState('overview'); // overview | notes | meds-labs | vitals | discharge

  // Notes & Diagnosis Form
  const [status, setStatus] = useState(admission?.status || 'Admitted');
  const [diagnosis, setDiagnosis] = useState(admission?.diagnosis || '');
  const [expectedDischargeDate, setExpectedDischargeDate] = useState(
    admission?.expectedDischargeDate || ''
  );
  const [notes, setNotes] = useState(admission?.notes || '');
  const [treatmentProgress, setTreatmentProgress] = useState(
    admission?.treatmentSummary || admission?.notes || ''
  );

  // Vitals entry state
  const [systolic, setSystolic] = useState('124');
  const [diastolic, setDiastolic] = useState('80');
  const [heartRate, setHeartRate] = useState('76');
  const [spo2, setSpo2] = useState('98');
  const [temperatureF, setTemperatureF] = useState('98.4');
  const [respiratoryRate, setRespiratoryRate] = useState('17');

  // Inline Inpatient Medication & Lab Composers
  const [rxMed, setRxMed] = useState('');
  const [rxDosage, setRxDosage] = useState('');
  const [rxFreq, setRxFreq] = useState('Twice daily (BD)');
  const [labName, setLabName] = useState('');
  const [labPriority, setLabPriority] = useState('Routine');

  // Discharge Planning state
  const [dischargeDiagnosis, setDischargeDiagnosis] = useState(
    admission?.dischargeDiagnosis || admission?.diagnosis || ''
  );
  const [dischargeSummary, setDischargeSummary] = useState(
    admission?.dischargeSummary || ''
  );
  const [medicationInstructions, setMedicationInstructions] = useState(
    admission?.medicationInstructions || ''
  );
  const [followUpRecommendations, setFollowUpRecommendations] = useState(
    admission?.followUpRecommendations || ''
  );
  const [dischargeError, setDischargeError] = useState('');

  // Modals
  const [dischargeConfirm, setDischargeConfirm] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  const availableBeds = beds.filter((b) => b.status === 'Available' || b.status === 'Reserved');
  const [selectedBedId, setSelectedBedId] = useState(availableBeds[0]?.id || '');

  const chargeBreakdown = useMemo(
    () => (admission ? calculateAdmissionBedCharges(admission, beds) : null),
    [admission, beds]
  );

  const patientRx = useMemo(
    () => (admission ? prescriptions.filter((p) => p.patientId === admission.patientId) : []),
    [prescriptions, admission]
  );

  const patientLabs = useMemo(
    () => (admission ? labRequests.filter((l) => l.patientId === admission.patientId) : []),
    [labRequests, admission]
  );

  const patientVitals = useMemo(
    () =>
      admission
        ? [...healthMeasurements]
            .filter((v) => v.patientId === admission.patientId)
            .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
        : [],
    [healthMeasurements, admission]
  );

  const patientBilling = useMemo(() => {
    if (!admission) return { balance: 0, totalBilled: 0, count: 0 };
    const list = invoices.filter((i) => i.patientId === admission.patientId);
    const totalBilled = list.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
    const totalPaid = list.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
    return { balance: Math.max(0, totalBilled - totalPaid), totalBilled, count: list.length };
  }, [invoices, admission]);

  if (!admission) {
    return (
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-8">
        <EmptyState
          title="Admission record not found"
          description="The requested admission ID does not exist."
          actionLabel="Back to IP Management"
          onAction={() => navigate(ipBase)}
        />
      </div>
    );
  }

  const isDischarged = admission.status === 'Discharged';
  const lengthOfStay = computeLengthOfStayDays(
    admission.admissionDate,
    admission.actualDischargeDate
  );

  const handleSaveClinicalPlan = (e) => {
    e?.preventDefault();
    updateAdmission(admission.id, {
      status,
      diagnosis,
      expectedDischargeDate,
      notes,
      treatmentSummary: treatmentProgress,
    });
  };

  const handleRecordVitals = (e) => {
    e.preventDefault();
    addHealthMeasurement({
      patientId: admission.patientId,
      date: dayjs().format('YYYY-MM-DD'),
      time: dayjs().format('hh:mm A'),
      systolic: Number(systolic) || 120,
      diastolic: Number(diastolic) || 80,
      heartRate: Number(heartRate) || 75,
      spo2: Number(spo2) || 98,
      temperatureF: Number(temperatureF) || 98.4,
      respiratoryRate: Number(respiratoryRate) || 16,
      source: `${admission.ward} (${admission.id})`,
      recordedBy: `${admission.nurseStation || wardInfo?.nurseStation || 'Ward Station'}`,
    });
  };

  const handleOrderMed = (e) => {
    e.preventDefault();
    if (!rxMed.trim()) return;
    addPrescription({
      patientId: admission.patientId,
      doctorId: admission.doctorId,
      department: admission.department,
      medication: rxMed.trim(),
      dosage: rxDosage.trim() || 'Standard IP dose',
      frequency: rxFreq,
      duration: 'During Inpatient Stay',
      instructions: `Administer in ${admission.ward} (${admission.bedNumber})`,
      status: 'Active',
    });
    setRxMed('');
    setRxDosage('');
  };

  const handleOrderLab = (e) => {
    e.preventDefault();
    if (!labName.trim()) return;
    createLabRequest({
      patientId: admission.patientId,
      doctorId: admission.doctorId,
      department: admission.department,
      testName: labName.trim(),
      priority: labPriority,
      requestDate: dayjs().format('YYYY-MM-DD'),
    });
    setLabName('');
  };

  const handlePrepareDischarge = () => {
    updateAdmission(admission.id, {
      status: 'Ready for Discharge',
      dischargeDiagnosis: dischargeDiagnosis.trim() || diagnosis,
      dischargeSummary: dischargeSummary.trim(),
      treatmentSummary: treatmentProgress.trim() || notes,
      medicationInstructions: medicationInstructions.trim(),
      followUpRecommendations: followUpRecommendations.trim(),
    });
    setStatus('Ready for Discharge');
  };

  const handleRequestFinalizeDischarge = () => {
    if (!(dischargeSummary.trim() || admission.dischargeSummary)) {
      setDischargeError('Enter a discharge summary before completing final discharge.');
      setStayTab('discharge');
      return;
    }
    setDischargeError('');
    setDischargeConfirm(true);
  };

  const hasKnownAllergy =
    patient?.allergies && !/none|no known|nil|nka/i.test(patient.allergies);

  return (
    <AdminPage>
      {/* Top Action Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(ipBase)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#172B3A]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to IP Management
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            icon={ReceiptIndianRupee}
            onClick={() => syncBedChargesToInvoice(admission.id)}
          >
            Sync Bed Charges to IP Bill
          </Button>
          {!isDischarged && (
            <>
              <Button
                size="sm"
                variant="secondary"
                icon={ArrowLeftRight}
                onClick={() => {
                  setSelectedBedId(availableBeds[0]?.id || '');
                  setTransferOpen(true);
                }}
              >
                Transfer Ward/Bed
              </Button>
              <Button
                size="sm"
                icon={LogOut}
                onClick={() => setStayTab('discharge')}
              >
                Discharge Planning
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Patient Stay Header Card */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-5 sm:p-6 shadow-[0_1px_2px_rgba(23,43,58,0.03)] space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Avatar name={patient?.fullName || admission.patientId} src={patient?.photo} size="lg" />
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-lg font-semibold text-[#172B3A]">
                  {patient?.fullName || admission.patientId}
                </h1>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]">
                  {admission.id}
                </span>
                <Badge status={admission.status} />
                {admission.priority === 'Emergency' && <Badge status="Emergency" />}
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                {admission.admissionReason} &middot; {calculateAge(patient?.dob)} yrs &middot;{' '}
                {patient?.gender || '—'} &middot; Blood {patient?.bloodGroup || '—'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
              <BedDouble className="w-4 h-4 text-[#147F80] shrink-0" />
              <div>
                <p className="text-[10px] text-[#64748B]">Ward &amp; Bed</p>
                <p className="font-semibold text-[#172B3A]">
                  {admission.ward} &middot; {admission.bedNumber}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
              <Stethoscope className="w-4 h-4 text-[#147F80] shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-[#64748B]">Attending Doctor</p>
                <p className="font-semibold text-[#172B3A] truncate">{doctor?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
              <Clock className="w-4 h-4 text-[#E5A329] shrink-0" />
              <div>
                <p className="text-[10px] text-[#64748B]">Length of Stay</p>
                <p className="font-semibold text-[#172B3A] tabular-nums">
                  {lengthOfStay} Day{lengthOfStay > 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1]">
              <ReceiptIndianRupee className="w-4 h-4 text-[#147F80] shrink-0" />
              <div>
                <p className="text-[10px] text-[#64748B]">Accrued Stay Fee</p>
                <p className="font-semibold text-[#147F80] tabular-nums">
                  {formatINR(chargeBreakdown?.totalCharge || 0)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {hasKnownAllergy && (
          <div className="px-3.5 py-2 rounded-lg bg-[#FEF2F2]/75 border border-[#FECACA] text-xs text-[#991B1B] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#DC2626] shrink-0" />
            <span>
              <strong>Allergy Alert:</strong> {patient.allergies}
            </span>
          </div>
        )}
      </div>

      {/* Patient Stay Section Navigation */}
      <OperationsSubNavigation
        layoutId="ip-stay-subnav"
        activeTab={stayTab}
        onChange={setStayTab}
        tabs={[
          { id: 'overview', label: 'Patient & Admission Overview', icon: LayoutGrid },
          { id: 'notes', label: 'Notes & Diagnosis', icon: ClipboardCheck },
          {
            id: 'meds-labs',
            label: 'Medications & Labs',
            icon: Pill,
            count: patientRx.length + patientLabs.length,
          },
          {
            id: 'vitals',
            label: 'Vitals & Treatment Progress',
            icon: HeartPulse,
            count: patientVitals.length,
          },
          { id: 'discharge', label: 'Discharge Planning', icon: LogOut },
        ]}
      />

      {/* TAB 1: Overview */}
      {stayTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
          <section className="bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-3">
            <h2 className="text-[14px] font-semibold text-[#172B3A]">
              1. Patient Profile &amp; Clinical Context
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                <p className="text-[#64748B]">Patient ID</p>
                <p className="font-mono font-semibold text-[#147F80] mt-0.5">{admission.patientId}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                <p className="text-[#64748B]">Contact Number</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{patient?.phone || '—'}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] col-span-2">
                <p className="text-[#64748B]">Medical History / Comorbidities</p>
                <p className="font-medium text-[#172B3A] mt-0.5">
                  {patient?.medicalHistory || 'None documented prior to admission'}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] col-span-2">
                <p className="text-[#64748B]">Emergency Contact</p>
                <p className="font-medium text-[#172B3A] mt-0.5">
                  {patient?.emergencyContact?.name || 'Not recorded'}{' '}
                  {patient?.emergencyContact?.phone ? `(${patient.emergencyContact.phone})` : ''}
                </p>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-3">
            <h2 className="text-[14px] font-semibold text-[#172B3A]">
              2–4. Admission, Attending Team &amp; Ward Details
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                <p className="text-[#64748B]">Admitted Date</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">
                  {formatDate(admission.admissionDate)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                <p className="text-[#64748B]">
                  {isDischarged ? 'Actual Discharge' : 'Expected Discharge'}
                </p>
                <p className="font-semibold text-[#172B3A] mt-0.5">
                  {formatDate(admission.actualDischargeDate || admission.expectedDischargeDate)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                <p className="text-[#64748B]">Assigned Physician</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{doctor?.name}</p>
                <p className="text-[11px] text-[#64748B]">{admission.department}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                <p className="text-[#64748B]">Ward, Bed &amp; Nursing Station</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">
                  {admission.ward} &middot; {admission.bedNumber} (Rm {admission.roomNumber})
                </p>
                <p className="text-[11px] text-[#147F80]">
                  {admission.nurseStation || wardInfo?.nurseStation || 'Ward Desk'}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Notes & Diagnosis */}
      {stayTab === 'notes' && (
        <section className="bg-white rounded-xl border border-[#E5EDF1] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#F1F5F7]">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
                5–6. Diagnosis &amp; Inpatient Medical Notes
              </h2>
              <p className="text-xs text-[#64748B]">
                Update inpatient care status, working diagnosis, and clinical rounds documentation.
              </p>
            </div>
            {!isDischarged && (
              <Button size="sm" icon={Save} onClick={handleSaveClinicalPlan}>
                Save Updates
              </Button>
            )}
          </div>

          <form onSubmit={handleSaveClinicalPlan} className="mt-4 space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">Stay Status</label>
                <select
                  disabled={isDischarged}
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white disabled:bg-[#FAFBFC]"
                >
                  <option value="Admitted">Admitted</option>
                  <option value="Under Treatment">Under Treatment</option>
                  <option value="Ready for Discharge">Ready for Discharge</option>
                  {isDischarged && <option value="Discharged">Discharged</option>}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">
                  Expected Discharge Date
                </label>
                <input
                  type="date"
                  disabled={isDischarged}
                  value={expectedDischargeDate}
                  onChange={(e) => setExpectedDischargeDate(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white disabled:bg-[#FAFBFC]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#172B3A] mb-1">Room / Bed</label>
                <input
                  type="text"
                  readOnly
                  value={`${admission.roomNumber} · ${admission.bedNumber}`}
                  className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#172B3A] mb-1">Working Diagnosis</label>
              <input
                type="text"
                disabled={isDischarged}
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white disabled:bg-[#FAFBFC]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#172B3A] mb-1">
                Inpatient Clinical &amp; Ward Progress Notes
              </label>
              <textarea
                rows={4}
                disabled={isDischarged}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg bg-white disabled:bg-[#FAFBFC]"
              />
            </div>
          </form>
        </section>
      )}

      {/* TAB 3: Medications & Labs */}
      {stayTab === 'meds-labs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
          <section className="bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Pill className="w-4 h-4 text-[#147F80]" />
              <h2 className="text-[14px] font-semibold text-[#172B3A]">
                7. Medication Records ({patientRx.length})
              </h2>
            </div>

            {!isDischarged && (
              <form onSubmit={handleOrderMed} className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] space-y-2">
                <input
                  type="text"
                  value={rxMed}
                  onChange={(e) => setRxMed(e.target.value)}
                  placeholder="Medication name & strength..."
                  className="w-full h-8 px-2.5 bg-white border border-[#E5EDF1] rounded-lg"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={rxDosage}
                    onChange={(e) => setRxDosage(e.target.value)}
                    placeholder="Dosage"
                    className="w-28 h-8 px-2.5 bg-white border border-[#E5EDF1] rounded-lg"
                  />
                  <input
                    type="text"
                    value={rxFreq}
                    onChange={(e) => setRxFreq(e.target.value)}
                    placeholder="Frequency"
                    className="flex-1 h-8 px-2.5 bg-white border border-[#E5EDF1] rounded-lg"
                  />
                  <Button type="submit" size="xs" disabled={!rxMed.trim()}>
                    Prescribe
                  </Button>
                </div>
              </form>
            )}

            <div className="divide-y divide-[#F1F5F7] rounded-lg border border-[#E5EDF1]">
              {patientRx.length === 0 ? (
                <p className="p-4 text-[#64748B]">No inpatient medications charted.</p>
              ) : (
                patientRx.map((rx) => (
                  <div key={rx.id} className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#172B3A] truncate">{rx.medication}</p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {rx.dosage} &middot; {rx.frequency} &middot; {formatDate(rx.prescribedDate)}
                      </p>
                    </div>
                    <Badge status={rx.status} />
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#147F80]" />
              <h2 className="text-[14px] font-semibold text-[#172B3A]">
                8. Laboratory Reports &amp; Orders ({patientLabs.length})
              </h2>
            </div>

            {!isDischarged && (
              <form onSubmit={handleOrderLab} className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex gap-2">
                <input
                  type="text"
                  value={labName}
                  onChange={(e) => setLabName(e.target.value)}
                  placeholder="Order lab test (e.g., Serum Electrolytes, ABG)"
                  className="flex-1 h-8 px-2.5 bg-white border border-[#E5EDF1] rounded-lg"
                />
                <select
                  value={labPriority}
                  onChange={(e) => setLabPriority(e.target.value)}
                  className="h-8 px-2 bg-white border border-[#E5EDF1] rounded-lg"
                >
                  <option value="Routine">Routine</option>
                  <option value="STAT">STAT</option>
                </select>
                <Button type="submit" size="xs" disabled={!labName.trim()}>
                  Order Lab
                </Button>
              </form>
            )}

            <div className="divide-y divide-[#F1F5F7] rounded-lg border border-[#E5EDF1]">
              {patientLabs.length === 0 ? (
                <p className="p-4 text-[#64748B]">No laboratory tests ordered for this inpatient.</p>
              ) : (
                patientLabs.map((l) => (
                  <div key={l.id} className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#172B3A] truncate">{l.testName}</p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {formatDate(l.requestDate)} &middot; {l.remarks || l.testStatus}
                      </p>
                    </div>
                    <Badge status={l.resultStatus === 'Abnormal' ? 'Abnormal' : l.testStatus} />
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Vitals & Treatment Progress */}
      {stayTab === 'vitals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <section className="lg:col-span-5 bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#147F80]" />
              <h2 className="text-[14px] font-semibold text-[#172B3A]">
                9. Record Vital Observations
              </h2>
            </div>

            <form onSubmit={handleRecordVitals} className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#64748B] mb-1">Systolic BP</label>
                <input
                  type="number"
                  disabled={isDischarged}
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#E5EDF1] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-[#64748B] mb-1">Diastolic BP</label>
                <input
                  type="number"
                  disabled={isDischarged}
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#E5EDF1] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-[#64748B] mb-1">Heart Rate (bpm)</label>
                <input
                  type="number"
                  disabled={isDischarged}
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#E5EDF1] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-[#64748B] mb-1">SpO2 (%)</label>
                <input
                  type="number"
                  disabled={isDischarged}
                  value={spo2}
                  onChange={(e) => setSpo2(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#E5EDF1] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-[#64748B] mb-1">Temp (°F)</label>
                <input
                  type="number"
                  step="0.1"
                  disabled={isDischarged}
                  value={temperatureF}
                  onChange={(e) => setTemperatureF(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#E5EDF1] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-[#64748B] mb-1">Resp Rate</label>
                <input
                  type="number"
                  disabled={isDischarged}
                  value={respiratoryRate}
                  onChange={(e) => setRespiratoryRate(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#E5EDF1] rounded-lg"
                />
              </div>
              {!isDischarged && (
                <Button type="submit" size="sm" className="col-span-2 mt-1">
                  Log Ward Vitals Observation
                </Button>
              )}
            </form>

            <div className="pt-3 border-t border-[#F1F5F7] space-y-2">
              <label className="block font-semibold text-[#172B3A]">
                10. Treatment Progress Summary
              </label>
              <textarea
                rows={3}
                disabled={isDischarged}
                value={treatmentProgress}
                onChange={(e) => setTreatmentProgress(e.target.value)}
                placeholder="Document step-down trajectory, fever clearance, wound healing..."
                className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg"
              />
              {!isDischarged && (
                <Button size="xs" variant="secondary" icon={Save} onClick={handleSaveClinicalPlan}>
                  Save Progress Update
                </Button>
              )}
            </div>
          </section>

          <section className="lg:col-span-7 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E5EDF1] bg-[#FAFBFC]">
              <h3 className="text-[13.5px] font-semibold text-[#172B3A]">
                Recorded Vital Signs Log ({patientVitals.length})
              </h3>
            </div>
            {patientVitals.length === 0 ? (
              <p className="p-6 text-[#64748B]">No vital sign observations recorded yet.</p>
            ) : (
              <div className="divide-y divide-[#F1F5F7]">
                {patientVitals.slice(0, 8).map((v) => (
                  <div key={v.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#172B3A] tabular-nums">
                        BP {v.systolic}/{v.diastolic} mmHg &middot; HR {v.heartRate} bpm &middot; SpO2 {v.spo2}% &middot; {v.temperatureF}°F
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {v.source} &middot; By {v.recordedBy}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                      {formatDate(v.date)} {v.time || ''}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 5: Discharge Planning & Billing */}
      {stayTab === 'discharge' && (
        <section className="bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#F1F5F7]">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
                11. Discharge Planning, Summary &amp; Final Billing
              </h2>
              <p className="text-[#64748B]">
                Bed {admission.bedNumber} remains allocated until final discharge confirmation completes.
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-[#64748B]">Open Patient Balance</p>
              <p
                className={`text-sm font-semibold tabular-nums ${
                  patientBilling.balance > 0 ? 'text-[#DC5353]' : 'text-[#16A37A]'
                }`}
              >
                {formatINR(patientBilling.balance)} ({patientBilling.count} invoices)
              </p>
            </div>
          </div>

          {dischargeError && (
            <div className="px-3 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] font-medium">
              {dischargeError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-[#172B3A] mb-1">Final Diagnosis</label>
              <input
                type="text"
                disabled={isDischarged}
                value={dischargeDiagnosis}
                onChange={(e) => setDischargeDiagnosis(e.target.value)}
                className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg disabled:bg-[#FAFBFC]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#172B3A] mb-1">
                Follow-up Recommendations
              </label>
              <input
                type="text"
                disabled={isDischarged}
                value={followUpRecommendations}
                onChange={(e) => setFollowUpRecommendations(e.target.value)}
                placeholder="OPD review window, warning signs, physiotherapy..."
                className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg disabled:bg-[#FAFBFC]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#172B3A] mb-1">
                Discharge Clinical Summary *
              </label>
              <textarea
                rows={3}
                disabled={isDischarged}
                value={dischargeSummary}
                onChange={(e) => setDischargeSummary(e.target.value)}
                placeholder="Condition at discharge, clinical milestones achieved, and hospital course..."
                className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg disabled:bg-[#FAFBFC]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#172B3A] mb-1">
                Discharge Medication Instructions
              </label>
              <textarea
                rows={2}
                disabled={isDischarged}
                value={medicationInstructions}
                onChange={(e) => setMedicationInstructions(e.target.value)}
                placeholder="Take-home prescription instructions and tapering schedule..."
                className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg disabled:bg-[#FAFBFC]"
              />
            </div>
          </div>

          {!isDischarged && (
            <div className="pt-3 border-t border-[#F1F5F7] flex flex-wrap items-center justify-end gap-2">
              <Button
                size="sm"
                variant="secondary"
                icon={ClipboardCheck}
                onClick={handlePrepareDischarge}
              >
                Prepare &amp; Mark Ready for Discharge
              </Button>
              <Button
                size="sm"
                icon={CheckCircle2}
                onClick={handleRequestFinalizeDischarge}
              >
                Complete Discharge &amp; Release Bed
              </Button>
            </div>
          )}
        </section>
      )}

      {/* Transfer Modal */}
      <Modal
        isOpen={transferOpen}
        onClose={() => setTransferOpen(false)}
        title="Transfer Ward / Bed"
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setTransferOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (selectedBedId && transferPatientBed(admission.id, selectedBedId)) {
                  setTransferOpen(false);
                }
              }}
            >
              Confirm Transfer
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <p className="text-[#64748B]">Choose an available bed for transfer:</p>
          <select
            value={selectedBedId}
            onChange={(e) => setSelectedBedId(e.target.value)}
            className="w-full h-9 px-3 border border-[#E5EDF1] rounded-lg bg-white"
          >
            {availableBeds.map((b) => (
              <option key={b.id} value={b.id}>
                {b.bedNumber} · {b.ward} (Room {b.roomNumber})
              </option>
            ))}
          </select>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={dischargeConfirm}
        onClose={() => setDischargeConfirm(false)}
        onConfirm={() => {
          dischargePatient(admission.id, {
            dischargeDiagnosis: dischargeDiagnosis.trim() || diagnosis,
            dischargeSummary: dischargeSummary.trim(),
            treatmentSummary: treatmentProgress.trim() || notes,
            medicationInstructions: medicationInstructions.trim(),
            followUpRecommendations: followUpRecommendations.trim(),
          });
          setStatus('Discharged');
        }}
        title="Complete Patient Discharge"
        message={`Discharging ${patient?.fullName} closes this IP admission and releases Bed ${admission.bedNumber} (${admission.ward}) into Terminal Cleaning.`}
        confirmLabel="Discharge & Release Bed"
        variant="primary"
      />
    </AdminPage>
  );
}
