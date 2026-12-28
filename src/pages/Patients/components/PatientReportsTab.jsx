import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import dayjs from 'dayjs';
import {
  FileText,
  Download,
  FlaskConical,
  Stethoscope,
  BedDouble,
  Pill,
  Search,
  X,
  ArrowUpRight,
} from 'lucide-react';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import { formatDate } from '../../../utils/formatters';

const CATEGORY_TABS = [
  { id: 'All', label: 'All Records' },
  { id: 'Laboratory Report', label: 'Laboratory' },
  { id: 'Consultation Summary', label: 'Consultations' },
  { id: 'Admission & Discharge', label: 'Inpatient' },
  { id: 'Prescription', label: 'Prescriptions' },
];

const CATEGORY_ICON = {
  'Laboratory Report': FlaskConical,
  'Consultation Summary': Stethoscope,
  'Admission & Discharge': BedDouble,
  Prescription: Pill,
};

/**
 * Interactive Clinical Document Vault with live inline split paper preview + Demographic Analytics.
 */
export default function PatientReportsTab({
  settings,
  patients,
  labRequests = [],
  opVisits = [],
  admissions = [],
  prescriptions = [],
  analyticsData,
  getPatientById,
  getDoctorById,
  onExportCSV,
  onExportAnalyticsPDF,
  onOpenProfile,
  addToast,
}) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [reportSearch, setReportSearch] = useState('');
  const [selectedUid, setSelectedUid] = useState(null);

  const allDocuments = useMemo(() => {
    const docs = [];

    labRequests.forEach((lab) => {
      const pat = getPatientById(lab.patientId);
      const doc = getDoctorById(lab.doctorId);
      docs.push({
        uid: `lab-${lab.id}`,
        refId: lab.id,
        title: `${lab.testName}`,
        category: 'Laboratory Report',
        patientId: lab.patientId,
        patientName: pat?.fullName || lab.patientId,
        doctorName: doc?.name || lab.doctorId || 'Pathology Desk',
        department: lab.category || doc?.department || 'Laboratory',
        date: lab.resultDate || lab.requestDate,
        status:
          lab.resultStatus && lab.resultStatus !== 'Pending'
            ? lab.resultStatus
            : lab.testStatus,
        summary: lab.remarks || `Sample: ${lab.sampleStatus} · Status: ${lab.testStatus}`,
        raw: lab,
      });
    });

    opVisits.forEach((v) => {
      const pat = getPatientById(v.patientId);
      const doc = getDoctorById(v.doctorId);
      docs.push({
        uid: `op-${v.id}`,
        refId: v.opNumber || v.id,
        title: `OP Summary · ${v.diagnosis || 'Evaluation'}`,
        category: 'Consultation Summary',
        patientId: v.patientId,
        patientName: pat?.fullName || v.patientId,
        doctorName: doc?.name || v.doctorId,
        department: v.department || 'General Medicine',
        date: v.visitDate,
        status: v.status || 'Completed',
        summary: v.symptoms || v.prescription || 'Outpatient clinical summary',
        raw: v,
      });
    });

    admissions.forEach((adm) => {
      const pat = getPatientById(adm.patientId);
      const doc = getDoctorById(adm.doctorId);
      const isDischarged = adm.status === 'Discharged';
      docs.push({
        uid: `ip-${adm.id}`,
        refId: adm.id,
        title: isDischarged
          ? `Discharge Summary · ${adm.ward}`
          : `Inpatient Case File · ${adm.bedNumber}`,
        category: 'Admission & Discharge',
        patientId: adm.patientId,
        patientName: pat?.fullName || adm.patientId,
        doctorName: doc?.name || adm.doctorId,
        department: adm.department || adm.ward,
        date: adm.actualDischargeDate || adm.admissionDate,
        status: adm.status,
        summary: adm.diagnosis || adm.admissionReason || 'Inpatient clinical course',
        raw: adm,
      });
    });

    prescriptions.forEach((rx) => {
      const pat = getPatientById(rx.patientId);
      const doc = getDoctorById(rx.doctorId);
      docs.push({
        uid: `rx-${rx.id}`,
        refId: rx.id,
        title: `Rx · ${rx.medication}`,
        category: 'Prescription',
        patientId: rx.patientId,
        patientName: pat?.fullName || rx.patientId,
        doctorName: doc?.name || rx.doctorId,
        department: doc?.department || 'Pharmacy',
        date: rx.prescribedDate,
        status: rx.status || 'Active',
        summary: `${rx.dosage} · ${rx.frequency} · ${rx.duration}`,
        raw: rx,
      });
    });

    return docs.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }, [labRequests, opVisits, admissions, prescriptions, getPatientById, getDoctorById]);

  const filteredDocs = useMemo(() => {
    const q = reportSearch.trim().toLowerCase();
    return allDocuments.filter((d) => {
      const catOk = categoryFilter === 'All' || d.category === categoryFilter;
      const qOk =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.refId.toLowerCase().includes(q) ||
        d.patientName.toLowerCase().includes(q) ||
        d.patientId.toLowerCase().includes(q) ||
        d.doctorName.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [allDocuments, categoryFilter, reportSearch]);

  const activeDoc =
    filteredDocs.find((d) => d.uid === selectedUid) || filteredDocs[0] || null;

  const handleDownloadSingleReport = (docItem) => {
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    pdf.setFillColor(16, 38, 48);
    pdf.rect(0, 0, 210, 28, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text(settings?.hospitalName || 'MedNexus Medical Centre', 14, 12);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text(`${docItem.category.toUpperCase()} · REF ${docItem.refId}`, 14, 20);

    pdf.setTextColor(23, 43, 58);
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.text(docItem.title, 14, 38);

    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Patient: ${docItem.patientName} (${docItem.patientId})`, 14, 46);
    pdf.text(`Clinician: ${docItem.doctorName}   |   Department: ${docItem.department}`, 14, 52);
    pdf.text(`Report Date: ${formatDate(docItem.date)}   |   Status: ${docItem.status}`, 14, 58);

    const rows = [
      ['Document Reference', docItem.refId],
      ['Category', docItem.category],
      ['Clinical Summary', docItem.summary || '—'],
    ];

    if (docItem.category === 'Laboratory Report' && docItem.raw?.results?.length) {
      docItem.raw.results.forEach((r) => {
        rows.push([r.parameter, `${r.value} ${r.unit || ''}`.trim()]);
      });
    }

    autoTable(pdf, {
      startY: 66,
      head: [['Field / Parameter', 'Recorded Value']],
      body: rows,
      theme: 'grid',
      headStyles: { fillColor: [20, 127, 128] },
      styles: { fontSize: 9 },
    });

    pdf.save(`MedNexus_${docItem.refId}_${dayjs().format('YYYY-MM-DD')}.pdf`);
    addToast?.(`Downloaded ${docItem.refId} PDF report.`, 'success', 'Report Downloaded');
  };

  return (
    <div className="space-y-5">
      {/* Split Document Repository + Live Clinical Paper Preview */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden">
        {/* Repository Top Control Bar */}
        <div className="px-5 py-4 border-b border-[#E5EDF1] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_TABS.map((tab) => {
              const count =
                tab.id === 'All'
                  ? allDocuments.length
                  : allDocuments.filter((d) => d.category === tab.id).length;
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`h-9 px-3 rounded-lg text-[12.5px] font-medium inline-flex items-center gap-1.5 border transition-colors ${
                    active
                      ? 'bg-[#172B3A] border-[#172B3A] text-white'
                      : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#64748B] hover:text-[#172B3A] hover:bg-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-[#5EEAD4]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={reportSearch}
                onChange={(e) => setReportSearch(e.target.value)}
                placeholder="Search document or patient..."
                className="w-full h-9 pl-9 pr-8 text-[13px] bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg focus:bg-white focus:outline-none focus:border-[#147F80]"
              />
              {reportSearch && (
                <button
                  type="button"
                  onClick={() => setReportSearch('')}
                  aria-label="Clear search"
                  className="p-0.5 text-[#94A3B8] hover:text-[#172B3A] absolute right-2 top-1/2 -translate-y-1/2"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <Button size="sm" variant="secondary" icon={Download} onClick={onExportCSV}>
              CSV Export
            </Button>
            <Button size="sm" icon={FileText} onClick={onExportAnalyticsPDF}>
              Census PDF
            </Button>
          </div>
        </div>

        {/* 7/5 Asymmetric Split: Document Index Left + Live Document Preview Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5EDF1]">
          {/* Document List */}
          <div className="lg:col-span-7 divide-y divide-[#F1F5F7] max-h-[460px] overflow-y-auto">
            {filteredDocs.length === 0 ? (
              <div className="p-10 text-center text-xs text-[#64748B]">
                No clinical documents match this filter.
              </div>
            ) : (
              filteredDocs.slice(0, 18).map((docItem) => {
                const Icon = CATEGORY_ICON[docItem.category] || FileText;
                const selected = activeDoc?.uid === docItem.uid;
                return (
                  <button
                    key={docItem.uid}
                    type="button"
                    onClick={() => setSelectedUid(docItem.uid)}
                    className={`w-full px-5 py-3.5 text-left flex items-center justify-between gap-3 transition-colors ${
                      selected ? 'bg-[#F0FDFA]/70' : 'hover:bg-[#F7F9FA]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          selected ? 'text-[#147F80]' : 'text-[#64748B]'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-[13px] font-semibold text-[#172B3A] truncate">
                            {docItem.title}
                          </p>
                          <span className="font-mono text-[10.5px] font-semibold text-[#147F80] shrink-0">
                            {docItem.refId}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#64748B] truncate mt-0.5">
                          {docItem.patientName} ({docItem.patientId}) &middot; {docItem.doctorName} &middot;{' '}
                          <span className="tabular-nums">{formatDate(docItem.date)}</span>
                        </p>
                      </div>
                    </div>

                    <Badge status={docItem.status} />
                  </button>
                );
              })
            )}
          </div>

          {/* Instant Live Clinical Sheet Preview */}
          <div className="lg:col-span-5 bg-[#FAFBFC] p-5 flex flex-col justify-between min-h-[340px]">
            {activeDoc ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E5EDF1]">
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#147F80]">
                      {activeDoc.category} · {activeDoc.refId}
                    </p>
                    <h4 className="text-[15px] font-semibold text-[#172B3A] mt-0.5 leading-snug">
                      {activeDoc.title}
                    </h4>
                  </div>
                  <Badge status={activeDoc.status} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-white rounded-lg border border-[#E5EDF1] p-3">
                  <div>
                    <p className="text-[10.5px] text-[#64748B]">Patient</p>
                    <button
                      type="button"
                      onClick={() => onOpenProfile(activeDoc.patientId)}
                      className="font-semibold text-[#172B3A] hover:text-[#147F80] inline-flex items-center gap-1 mt-0.5"
                    >
                      {activeDoc.patientName}
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#64748B]">Report Date</p>
                    <p className="font-medium text-[#172B3A] mt-0.5 tabular-nums">
                      {formatDate(activeDoc.date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#64748B]">Clinician</p>
                    <p className="font-medium text-[#172B3A] mt-0.5 truncate">{activeDoc.doctorName}</p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#64748B]">Unit / Dept</p>
                    <p className="font-medium text-[#172B3A] mt-0.5 truncate">{activeDoc.department}</p>
                  </div>
                </div>

                <div className="text-xs space-y-1.5">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                    Recorded Findings
                  </p>
                  <p className="text-[#172B3A] leading-relaxed bg-white rounded-lg border border-[#E5EDF1] p-3">
                    {activeDoc.summary}
                  </p>
                </div>

                {activeDoc.category === 'Laboratory Report' && activeDoc.raw?.results?.length > 0 && (
                  <div className="bg-white rounded-lg border border-[#E5EDF1] divide-y divide-[#F1F5F7] text-xs">
                    {activeDoc.raw.results.slice(0, 5).map((r, i) => (
                      <div key={i} className="px-3 py-2 flex items-center justify-between">
                        <span className="text-[#64748B]">{r.parameter}</span>
                        <span className="font-semibold text-[#172B3A] tabular-nums">
                          {r.value} {r.unit || ''}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeDoc.category === 'Consultation Summary' && activeDoc.raw?.prescription && (
                  <div className="p-3 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-xs">
                    <span className="font-semibold text-[#147F80]">Prescription Plan: </span>
                    <span className="text-[#172B3A]">{activeDoc.raw.prescription}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="my-auto text-center text-xs text-[#64748B]">
                Select a clinical document from the list to inspect its details.
              </div>
            )}

            {activeDoc && (
              <div className="pt-4 mt-4 border-t border-[#E5EDF1] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenProfile(activeDoc.patientId)}
                  className="text-xs font-semibold text-[#172B3A] hover:text-[#147F80]"
                >
                  Open Patient EHR &rarr;
                </button>
                <Button
                  size="xs"
                  icon={Download}
                  onClick={() => handleDownloadSingleReport(activeDoc)}
                >
                  Download PDF
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Demographic Analytics Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <h4 className="text-[14.5px] font-semibold text-[#172B3A]">Department Allocation</h4>
          <p className="text-xs text-[#64748B] mb-4">Registered patients vs. visit volume</p>
          <div className="h-[225px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsData.deptBreakdown} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF2F5" vertical={false} />
                <XAxis dataKey="department" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#E5EDF1', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="patients" name="Patients" fill="#172B3A" radius={[3, 3, 0, 0]} barSize={16} />
                <Bar dataKey="visits" name="Total Visits" fill="#147F80" radius={[3, 3, 0, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-3 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <h4 className="text-[14.5px] font-semibold text-[#172B3A]">Age Brackets</h4>
          <p className="text-xs text-[#64748B] mb-4">Cohort distribution</p>
          <div className="h-[225px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsData.ageData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF2F5" vertical={false} />
                <XAxis dataKey="band" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#E5EDF1', fontSize: 12 }} />
                <Bar dataKey="count" name="Patients" fill="#147F80" radius={[3, 3, 0, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-3 bg-white rounded-xl border border-[#E5EDF1] p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-[14.5px] font-semibold text-[#172B3A]">Gender Balance</h4>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">Registry gender distribution</p>
          </div>
          <div className="space-y-3.5 my-auto">
            {analyticsData.genderData.map((g) => {
              const pct = patients.length ? Math.round((g.count / patients.length) * 100) : 0;
              return (
                <div key={g.gender} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#172B3A]">{g.gender}</span>
                    <span className="font-mono text-[#64748B] tabular-nums">
                      {g.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#EDF2F5] overflow-hidden">
                    <div className="h-full bg-[#147F80] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
