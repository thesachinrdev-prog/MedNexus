import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, FileText, Pill, FlaskConical, CalendarClock } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import SearchInput from '../../../components/common/SearchInput';
import { formatDate } from '../../../utils/formatters';
import { DocPage, DocSegmentedTabs, DocSurface } from '../components/DoctorUI';

export default function DoctorRecordsPage() {
  const { activeDoctorId } = useUser();
  const {
    opVisits,
    appointments,
    prescriptions,
    labRequests,
    patients,
    getPatientById,
    registerOPVisit,
  } = useHospital();

  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const validTabs = ['diagnoses', 'prescriptions', 'labs', 'timeline'];
  const [tab, setTab] = useState(
    validTabs.includes(requestedTab) ? requestedTab : 'diagnoses'
  );

  useEffect(() => {
    setTab(validTabs.includes(requestedTab) ? requestedTab : 'diagnoses');
  }, [requestedTab]);
  const [patientFilter, setPatientFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    patientId: patients[0]?.id || '',
    symptoms: '',
    diagnosis: '',
    prescription: '',
  });

  const records = useMemo(() => {
    const q = search.trim().toLowerCase();
    return opVisits.filter((v) => {
      if (v.doctorId !== activeDoctorId) return false;
      if (patientFilter !== 'All' && v.patientId !== patientFilter) return false;
      if (!q) return true;
      const pat = getPatientById(v.patientId);
      return (
        v.opNumber.toLowerCase().includes(q) ||
        v.diagnosis.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q)
      );
    });
  }, [opVisits, activeDoctorId, patientFilter, search, getPatientById]);

  const rxHistory = useMemo(
    () =>
      prescriptions.filter(
        (r) =>
          r.doctorId === activeDoctorId &&
          (patientFilter === 'All' || r.patientId === patientFilter)
      ),
    [prescriptions, activeDoctorId, patientFilter]
  );

  const labReports = useMemo(
    () =>
      labRequests.filter(
        (l) =>
          l.doctorId === activeDoctorId &&
          (patientFilter === 'All' || l.patientId === patientFilter)
      ),
    [labRequests, activeDoctorId, patientFilter]
  );

  const timelineItems = useMemo(() => {
    const list = [
      ...records.map((r) => ({
        id: `rec-${r.id}`,
        date: r.visitDate,
        kind: 'OP Visit',
        patientId: r.patientId,
        title: `${r.opNumber} · ${r.diagnosis}`,
        detail: `${r.symptoms} — Plan: ${r.prescription}`,
        status: r.status,
      })),
      ...appointments
        .filter(
          (a) =>
            a.doctorId === activeDoctorId &&
            (patientFilter === 'All' || a.patientId === patientFilter)
        )
        .map((a) => ({
          id: `apt-${a.id}`,
          date: a.date,
          kind: 'Consultation',
          patientId: a.patientId,
          title: `${a.id} · ${a.type}`,
          detail: a.notes || a.reason,
          status: a.status,
        })),
      ...rxHistory.map((rx) => ({
        id: `rx-${rx.id}`,
        date: rx.prescribedDate,
        kind: 'Prescription',
        patientId: rx.patientId,
        title: `${rx.id} · ${rx.medication}`,
        detail: `${rx.dosage} · ${rx.frequency} · ${rx.duration}`,
        status: rx.status,
      })),
      ...labReports.map((l) => ({
        id: `lab-${l.id}`,
        date: l.requestDate,
        kind: 'Laboratory',
        patientId: l.patientId,
        title: `${l.id} · ${l.testName}`,
        detail: l.remarks || `Status: ${l.testStatus}`,
        status: l.resultStatus,
      })),
    ];
    return list.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [records, appointments, rxHistory, labReports, activeDoctorId, patientFilter]);

  const handleAdd = (e) => {
    e.preventDefault();
    registerOPVisit({
      ...form,
      doctorId: activeDoctorId,
      department: 'Cardiology',
      status: 'Completed',
    });
    setModalOpen(false);
    setForm({
      patientId: patients[0]?.id || '',
      symptoms: '',
      diagnosis: '',
      prescription: '',
    });
  };

  return (
    <DocPage>
      <PageHeader
        title="Medical Records"
        subtitle="Previous diagnoses, prescription history, diagnostic summaries, and chronological patient medical timeline."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Clinical Record
          </button>
        }
      />

      <div className="rounded-[14px] border border-[#E5EDF1] bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <DocSegmentedTabs
          layoutId="doc-records-tabs"
          value={tab}
          onChange={setTab}
          options={[
            { id: 'diagnoses', label: 'Previous Diagnoses', count: records.length },
            { id: 'prescriptions', label: 'Prescription History', count: rxHistory.length },
            { id: 'labs', label: 'Diagnostic Reports', count: labReports.length },
            { id: 'timeline', label: 'Medical Timeline', count: timelineItems.length },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search diagnosis or OP no..."
            className="w-full sm:w-52"
          />
          <select
            value={patientFilter}
            onChange={(e) => setPatientFilter(e.target.value)}
            className="h-9 px-3 text-[12px] font-medium border border-[#E5EDF1] rounded-[10px] bg-white text-[#172B3A]"
          >
            <option value="All">All Patients</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.fullName} ({p.id})
              </option>
            ))}
          </select>
        </div>
      </div>

      {tab === 'diagnoses' && (
        <div className="space-y-3">
          {records.map((rec) => (
            <div
              key={rec.id}
              className="rounded-[14px] border border-[#E5EDF1] bg-white p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[11.5px] font-semibold px-2 py-0.5 rounded bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]">
                    {rec.opNumber}
                  </span>
                  <span className="text-[14px] font-semibold text-[#172B3A]">
                    {getPatientById(rec.patientId)?.fullName || rec.patientId}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[12px] text-[#64748B]">
                  <span>{formatDate(rec.visitDate)}</span>
                  <Badge status={rec.status} />
                </div>
              </div>
              <p className="text-[12.5px] text-[#64748B]">
                <strong className="text-[#172B3A]">Symptoms:</strong> {rec.symptoms}
              </p>
              <p className="text-[12.5px] text-[#172B3A]">
                <strong>Diagnosis:</strong> {rec.diagnosis}
              </p>
              <p className="text-[12.5px] text-[#147F80]">
                <strong>Plan / Rx:</strong> {rec.prescription}
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === 'prescriptions' && (
        <DocSurface title="Prescription History" action={<Pill className="w-4 h-4 text-[#147F80]" />}>
          <div className="divide-y divide-[#F1F5F9] -my-2">
            {rxHistory.map((rx) => (
              <div key={rx.id} className="py-3 flex items-center justify-between gap-3 text-[12.5px]">
                <div>
                  <p className="font-semibold text-[#172B3A]">
                    {rx.medication} ·{' '}
                    <span className="text-[#147F80]">
                      {getPatientById(rx.patientId)?.fullName}
                    </span>
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">
                    {rx.dosage} · {rx.frequency} · {rx.duration} · {formatDate(rx.prescribedDate)}
                  </p>
                </div>
                <Badge status={rx.status} />
              </div>
            ))}
          </div>
        </DocSurface>
      )}

      {tab === 'labs' && (
        <DocSurface
          title="Laboratory & Diagnostic History"
          action={<FlaskConical className="w-4 h-4 text-[#2563EB]" />}
        >
          <div className="divide-y divide-[#F1F5F9] -my-2">
            {labReports.map((l) => (
              <div key={l.id} className="py-3 flex items-center justify-between gap-3 text-[12.5px]">
                <div>
                  <p className="font-semibold text-[#172B3A]">
                    {l.testName} ·{' '}
                    <span className="text-[#64748B]">
                      {getPatientById(l.patientId)?.fullName}
                    </span>
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">
                    {l.id} · {formatDate(l.requestDate)} · {l.remarks || l.testStatus}
                  </p>
                </div>
                <Badge status={l.resultStatus} />
              </div>
            ))}
          </div>
        </DocSurface>
      )}

      {tab === 'timeline' && (
        <DocSurface
          title="Chronological Medical Timeline"
          action={<CalendarClock className="w-4 h-4 text-[#147F80]" />}
        >
          <div className="space-y-3">
            {timelineItems.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-[12px] bg-[#FAFBFC] border border-[#E5EDF1] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-white border border-[#E5EDF1] text-[#147F80]">
                      {item.kind}
                    </span>
                    <span className="text-[13px] font-semibold text-[#172B3A]">
                      {item.title}
                    </span>
                    <span className="text-[11.5px] text-[#64748B]">
                      ({getPatientById(item.patientId)?.fullName})
                    </span>
                  </div>
                  <p className="text-[12px] text-[#64748B] mt-1">{item.detail}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11.5px] text-[#64748B] tabular-nums">
                    {formatDate(item.date)}
                  </span>
                  <Badge status={item.status} showDot={false} />
                </div>
              </div>
            ))}
          </div>
        </DocSurface>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Clinical Consultation Record"
        size="md"
        footer={
          <button
            type="submit"
            form="doc-rec-form"
            className="h-9 px-4 text-[12.5px] font-semibold bg-[#147F80] text-white rounded-lg"
          >
            Save Record
          </button>
        }
      >
        <form id="doc-rec-form" onSubmit={handleAdd} className="space-y-3">
          <div>
            <label className="block text-[12px] font-medium mb-1">Patient</label>
            <select
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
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
            <label className="block text-[12px] font-medium mb-1">Symptoms *</label>
            <input
              type="text"
              required
              value={form.symptoms}
              onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium mb-1">Diagnosis *</label>
            <input
              type="text"
              required
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium mb-1">Prescription / Plan *</label>
            <textarea
              rows={2}
              required
              value={form.prescription}
              onChange={(e) => setForm({ ...form, prescription: e.target.value })}
              className="w-full px-3 py-2 text-[13px] border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
        </form>
      </Modal>
    </DocPage>
  );
}
