import React, { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  CheckCircle2,
  FlaskConical,
  History,
  Pill,
  ReceiptIndianRupee,
  Save,
  Send,
  ShieldAlert,
} from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import EmptyState from '../../../components/common/EmptyState';
import { calculateAge, formatDate } from '../../../utils/formatters';

/**
 * Organized Outpatient Clinical Consultation Workspace supporting symptoms,
 * diagnosis, doctor notes, prescription issuing, laboratory test ordering,
 * referral, OP billing, and visit completion.
 */
export default function OPConsultationWorkspace({
  opVisits = [],
  selectedVisitId,
  onSelectVisitId,
  prescriptions = [],
  labRequests = [],
  departments = [],
  getPatientById,
  getDoctorById,
  onUpdateVisit,
  onAddPrescription,
  onCreateLabRequest,
  onBillVisit,
  onReferVisit,
  onOpenRegistration,
}) {
  const queueList = useMemo(
    () =>
      opVisits.filter(
        (v) => v.status !== 'Completed' && v.status !== 'Referred'
      ),
    [opVisits]
  );

  const activeVisit = useMemo(
    () =>
      opVisits.find((v) => v.id === selectedVisitId) ||
      queueList[0] ||
      opVisits[0] ||
      null,
    [opVisits, queueList, selectedVisitId]
  );

  const patient = activeVisit ? getPatientById(activeVisit.patientId) : null;
  const doctor = activeVisit ? getDoctorById(activeVisit.doctorId) : null;

  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');

  // Quick Prescription Composer
  const [rxMed, setRxMed] = useState('');
  const [rxDosage, setRxDosage] = useState('');
  const [rxFreq, setRxFreq] = useState('Twice daily after meals');
  const [rxDuration, setRxDuration] = useState('7 days');

  // Quick Lab Order Composer
  const [labName, setLabName] = useState('');
  const [labPriority, setLabPriority] = useState('Routine');

  // Refer Inline
  const [referOpen, setReferOpen] = useState(false);
  const [referDept, setReferDept] = useState('Cardiology');
  const [referReason, setReferReason] = useState('');

  useEffect(() => {
    if (activeVisit) {
      setSymptoms(activeVisit.symptoms || '');
      setDiagnosis(activeVisit.diagnosis || '');
      setNotes(activeVisit.consultationNotes || '');
      setFollowUpDate(activeVisit.followUpDate || '');
      setReferOpen(false);
    }
  }, [activeVisit?.id]);

  const previousVisits = useMemo(() => {
    if (!activeVisit) return [];
    return opVisits
      .filter((v) => v.patientId === activeVisit.patientId && v.id !== activeVisit.id)
      .sort((a, b) => String(b.visitDate || '').localeCompare(String(a.visitDate || '')))
      .slice(0, 3);
  }, [opVisits, activeVisit]);

  const patientRx = useMemo(
    () =>
      activeVisit
        ? prescriptions.filter((p) => p.patientId === activeVisit.patientId).slice(0, 5)
        : [],
    [prescriptions, activeVisit]
  );

  const patientLabs = useMemo(
    () =>
      activeVisit
        ? labRequests.filter((l) => l.patientId === activeVisit.patientId).slice(0, 5)
        : [],
    [labRequests, activeVisit]
  );

  if (!activeVisit) {
    return (
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-8">
        <EmptyState
          title="No active consultations"
          description="Register an outpatient visit or select one from Visit History to begin consultation documentation."
          actionLabel="Register OP Visit"
          onAction={onOpenRegistration}
        />
      </div>
    );
  }

  const handleSaveEncounter = () => {
    onUpdateVisit?.(activeVisit.id, {
      symptoms: symptoms.trim(),
      diagnosis: diagnosis.trim(),
      consultationNotes: notes.trim(),
      followUpDate,
    });
  };

  const handleCompleteVisit = () => {
    onUpdateVisit?.(activeVisit.id, {
      symptoms: symptoms.trim(),
      diagnosis: diagnosis.trim() || 'Clinical consultation completed',
      consultationNotes: notes.trim(),
      followUpDate,
      status: 'Completed',
    });
  };

  const handleIssueRx = (e) => {
    e.preventDefault();
    if (!rxMed.trim()) return;
    const summaryLine = `${rxMed.trim()}${rxDosage ? ` ${rxDosage}` : ''} · ${rxFreq} (${rxDuration})`;
    onAddPrescription?.({
      patientId: activeVisit.patientId,
      doctorId: activeVisit.doctorId,
      department: activeVisit.department,
      medication: rxMed.trim(),
      dosage: rxDosage.trim() || 'As directed',
      frequency: rxFreq,
      duration: rxDuration,
      instructions: notes.trim() || 'Take as prescribed after food.',
      status: 'Active',
    });
    const nextText = activeVisit.prescription
      ? `${activeVisit.prescription}; ${summaryLine}`
      : summaryLine;
    onUpdateVisit?.(activeVisit.id, { prescription: nextText });
    setRxMed('');
    setRxDosage('');
  };

  const handleOrderLab = (e) => {
    e.preventDefault();
    if (!labName.trim()) return;
    onCreateLabRequest?.({
      patientId: activeVisit.patientId,
      doctorId: activeVisit.doctorId,
      department: activeVisit.department,
      testName: labName.trim(),
      priority: labPriority,
      requestDate: dayjs().format('YYYY-MM-DD'),
    });
    setLabName('');
  };

  const hasKnownAllergy =
    patient?.allergies &&
    !/none|no known|nil|nka/i.test(patient.allergies);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Left Queue Selector Rail (4 Cols) */}
      <aside className="xl:col-span-4 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC]">
          <h3 className="text-xs font-semibold uppercase tracking-[0.07em] text-[#64748B]">
            Consultation Roster ({queueList.length} Open)
          </h3>
        </div>

        <div className="divide-y divide-[#F1F5F7] max-h-[620px] overflow-y-auto">
          {opVisits.slice(0, 12).map((v) => {
            const pat = getPatientById(v.patientId);
            const selected = v.id === activeVisit.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVisitId(v.id)}
                className={`w-full text-left px-4 py-3 transition-colors ${
                  selected
                    ? 'bg-[#F0FDFA]/65 border-l-[3px] border-l-[#147F80]'
                    : 'hover:bg-[#FAFBFC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-[#147F80]">
                    {v.opNumber}
                  </span>
                  <Badge status={v.status} />
                </div>
                <p className="text-xs font-semibold text-[#172B3A] mt-1 truncate">
                  {pat?.fullName || v.patientId}
                </p>
                <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                  {getDoctorById(v.doctorId)?.name} &middot; {v.department}
                </p>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Clinical Workspace (8 Cols) */}
      <div className="xl:col-span-8 space-y-5">
        {/* Patient Context & Previous Visits */}
        <section className="bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-[#F1F5F7]">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar name={patient?.fullName || activeVisit.patientId} src={patient?.photo} size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-[15.5px] font-semibold text-[#172B3A]">
                    {patient?.fullName || activeVisit.patientId}
                  </h2>
                  <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]">
                    {activeVisit.opNumber}
                  </span>
                  <Badge status={activeVisit.status} />
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {calculateAge(patient?.dob)} yrs &middot; {patient?.gender || '—'} &middot; Blood {patient?.bloodGroup || '—'} &middot; Attending: <strong className="text-[#172B3A]">{doctor?.name}</strong> ({activeVisit.department})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!activeVisit.billedInvoiceId ? (
                <Button
                  size="xs"
                  variant="secondary"
                  icon={ReceiptIndianRupee}
                  onClick={() => onBillVisit?.(activeVisit.id)}
                >
                  Generate OP Bill
                </Button>
              ) : (
                <span className="font-mono text-[11px] font-semibold px-2.5 py-1 rounded bg-[#ECFDF5] text-[#16A37A] border border-[#A7F3D0]">
                  {activeVisit.billedInvoiceId}
                </span>
              )}
            </div>
          </div>

          {hasKnownAllergy && (
            <div className="px-3 py-2 rounded-lg bg-[#FEF2F2]/75 border border-[#FECACA] text-xs text-[#991B1B] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#DC2626] shrink-0" />
              <span>
                <strong>Documented Allergy:</strong> {patient.allergies}
              </span>
            </div>
          )}

          {/* Previous Visit Strip */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] flex items-center gap-1.5 mb-2">
              <History className="w-3.5 h-3.5 text-[#147F80]" />
              Previous Visit Information ({previousVisits.length})
            </p>
            {previousVisits.length === 0 ? (
              <p className="text-xs text-[#94A3B8]">First recorded outpatient visit for this patient.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {previousVisits.slice(0, 2).map((pv) => (
                  <div
                    key={pv.id}
                    className="p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] text-xs"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                      <span className="font-mono font-semibold text-[#147F80]">{pv.opNumber}</span>
                      <span>{formatDate(pv.visitDate)}</span>
                    </div>
                    <p className="font-semibold text-[#172B3A] mt-1 truncate">
                      {pv.diagnosis || pv.symptoms}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                      Rx: {pv.prescription || 'None'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Clinical Assessment Form */}
        <section className="bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-4">
          <h3 className="text-[13.5px] font-semibold text-[#172B3A]">
            Consultation Notes &amp; Diagnosis
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Symptoms / Chief Complaints
              </label>
              <textarea
                rows={2}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Clinical Diagnosis
              </label>
              <input
                type="text"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="Enter provisional or confirmed diagnosis..."
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Follow-Up Date
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                Doctor Examination &amp; Clinical Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Clinical findings, vitals assessment, and patient lifestyle instructions..."
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F7]">
            <Button
              size="xs"
              variant="secondary"
              icon={Send}
              onClick={() => setReferOpen((v) => !v)}
            >
              Refer Patient
            </Button>

            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="secondary" icon={Save} onClick={handleSaveEncounter}>
                Save Draft
              </Button>
              <Button size="sm" variant="primary" icon={CheckCircle2} onClick={handleCompleteVisit}>
                Complete Visit
              </Button>
            </div>
          </div>

          {referOpen && (
            <div className="p-3.5 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF]/60 space-y-2.5">
              <p className="text-xs font-semibold text-[#172B3A]">Specialist Referral</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={referDept}
                  onChange={(e) => setReferDept(e.target.value)}
                  className="h-8 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-lg"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={referReason}
                  onChange={(e) => setReferReason(e.target.value)}
                  placeholder="Clinical reason for referral..."
                  className="h-8 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button size="xs" variant="ghost" onClick={() => setReferOpen(false)}>
                  Cancel
                </Button>
                <Button
                  size="xs"
                  onClick={() => {
                    onReferVisit?.(activeVisit, {
                      toDepartment: referDept,
                      reason: referReason.trim() || 'Specialty evaluation advised',
                    });
                    setReferOpen(false);
                  }}
                >
                  Confirm Referral
                </Button>
              </div>
            </div>
          )}
        </section>

        {/* Prescriptions & Recommended Laboratory Tests */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Prescriptions */}
          <section className="bg-white rounded-xl border border-[#E5EDF1] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Pill className="w-4 h-4 text-[#147F80]" />
              <h4 className="text-[13px] font-semibold text-[#172B3A]">
                Generate Prescription
              </h4>
            </div>

            <form onSubmit={handleIssueRx} className="space-y-2">
              <input
                type="text"
                value={rxMed}
                onChange={(e) => setRxMed(e.target.value)}
                placeholder="Medication (e.g., Tab. Amoxicillin 500mg)"
                className="w-full h-8 px-2.5 text-xs border border-[#E5EDF1] rounded-lg"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={rxDosage}
                  onChange={(e) => setRxDosage(e.target.value)}
                  placeholder="Dosage (e.g., 1 Tab)"
                  className="h-8 px-2.5 text-xs border border-[#E5EDF1] rounded-lg"
                />
                <input
                  type="text"
                  value={rxDuration}
                  onChange={(e) => setRxDuration(e.target.value)}
                  placeholder="Duration (e.g., 5 days)"
                  className="h-8 px-2.5 text-xs border border-[#E5EDF1] rounded-lg"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={rxFreq}
                  onChange={(e) => setRxFreq(e.target.value)}
                  placeholder="Frequency"
                  className="flex-1 h-8 px-2.5 text-xs border border-[#E5EDF1] rounded-lg"
                />
                <Button type="submit" size="xs" disabled={!rxMed.trim()}>
                  Issue Rx
                </Button>
              </div>
            </form>

            {patientRx.length > 0 && (
              <div className="pt-2 border-t border-[#F1F5F7] space-y-1.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Active Patient Prescriptions
                </p>
                {patientRx.map((rx) => (
                  <div
                    key={rx.id}
                    className="px-2.5 py-1.5 rounded bg-[#FAFBFC] border border-[#E5EDF1] text-[11px] flex items-center justify-between gap-2"
                  >
                    <span className="font-medium text-[#172B3A] truncate">
                      {rx.medication} ({rx.frequency})
                    </span>
                    <span className="font-mono text-[10px] text-[#147F80] shrink-0">{rx.id}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recommended Lab Tests */}
          <section className="bg-white rounded-xl border border-[#E5EDF1] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#147F80]" />
              <h4 className="text-[13px] font-semibold text-[#172B3A]">
                Request Laboratory Test
              </h4>
            </div>

            <form onSubmit={handleOrderLab} className="space-y-2">
              <input
                type="text"
                value={labName}
                onChange={(e) => setLabName(e.target.value)}
                placeholder="Investigation (e.g., Complete Blood Count, HbA1c)"
                className="w-full h-8 px-2.5 text-xs border border-[#E5EDF1] rounded-lg"
              />
              <div className="flex gap-2">
                <select
                  value={labPriority}
                  onChange={(e) => setLabPriority(e.target.value)}
                  className="flex-1 h-8 px-2.5 text-xs border border-[#E5EDF1] rounded-lg bg-white"
                >
                  <option value="Routine">Routine Priority</option>
                  <option value="Urgent">Urgent</option>
                  <option value="STAT">STAT / Immediate</option>
                </select>
                <Button type="submit" size="xs" disabled={!labName.trim()}>
                  Order Test
                </Button>
              </div>
            </form>

            {patientLabs.length > 0 && (
              <div className="pt-2 border-t border-[#F1F5F7] space-y-1.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Recent Lab Requisitions
                </p>
                {patientLabs.map((l) => (
                  <div
                    key={l.id}
                    className="px-2.5 py-1.5 rounded bg-[#FAFBFC] border border-[#E5EDF1] text-[11px] flex items-center justify-between gap-2"
                  >
                    <span className="font-medium text-[#172B3A] truncate">{l.testName}</span>
                    <Badge status={l.resultStatus === 'Abnormal' ? 'Abnormal' : l.testStatus} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
