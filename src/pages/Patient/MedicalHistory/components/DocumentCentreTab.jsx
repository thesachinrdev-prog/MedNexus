import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  FileText,
  FlaskConical,
  Pill,
  ClipboardList,
  Building2,
  Eye,
  Download,
  Printer,
} from 'lucide-react';
import SearchInput from '../../../../components/common/SearchInput';
import Modal from '../../../../components/common/Modal';
import { formatDate } from '../../../../utils/formatters';
import { EmptyMessage, INPUT, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../patientUi';

const DOC_CATEGORIES = [
  'All',
  'Consultation Summary',
  'Laboratory Report',
  'Prescription',
  'Procedure Report',
  'Discharge / Ward Summary',
];

function docIcon(category) {
  switch (category) {
    case 'Laboratory Report':
      return FlaskConical;
    case 'Prescription':
      return Pill;
    case 'Procedure Report':
      return ClipboardList;
    case 'Discharge / Ward Summary':
      return Building2;
    default:
      return FileText;
  }
}

export default function DocumentCentreTab({
  patient,
  hospitalName,
  consultations = [],
  labRequests = [],
  prescriptions = [],
  procedures = [],
  admissions = [],
  getDoctorById,
}) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [dateRange, setDateRange] = useState('all');
  const [previewDoc, setPreviewDoc] = useState(null);

  const documents = useMemo(() => {
    const items = [];

    consultations.forEach((op) => {
      const doc = getDoctorById(op.doctorId);
      items.push({
        id: `DOC-OP-${op.id}`,
        title: `${op.department} Consultation Summary — ${op.diagnosis}`,
        category: 'Consultation Summary',
        date: op.visitDate,
        author: doc?.name || op.doctorId,
        refCode: op.opNumber || op.id,
        format: 'Structured Clinical PDF',
        lines: [
          ['Visit Reference', op.opNumber || op.id],
          ['Department', op.department],
          ['Consulting Physician', doc?.name || op.doctorId],
          ['Chief Complaints', op.symptoms || '—'],
          ['Clinical Diagnosis', op.diagnosis || '—'],
          ['Treatment Plan', op.treatmentPlan || op.prescription || '—'],
          ['Notes', op.consultationNotes || '—'],
        ],
      });
    });

    labRequests.forEach((lab) => {
      const doc = getDoctorById(lab.doctorId);
      items.push({
        id: `DOC-LAB-${lab.id}`,
        title: `${lab.testName} Diagnostic Report`,
        category: 'Laboratory Report',
        date: lab.requestDate,
        author: doc?.name || lab.doctorId,
        refCode: lab.id,
        format: 'Laboratory Report PDF',
        lines: [
          ['Report ID', lab.id],
          ['Investigation', lab.testName],
          ['Ordering Physician', doc?.name || lab.doctorId],
          ['Status', `${lab.testStatus} (${lab.resultStatus})`],
          ...(lab.results || []).map((r) => [
            r.parameter,
            `${r.value} ${r.unit} (Ref: ${r.referenceRange})`,
          ]),
          ['Remarks', lab.remarks || '—'],
        ],
      });
    });

    prescriptions.forEach((rx) => {
      const doc = getDoctorById(rx.doctorId);
      items.push({
        id: `DOC-RX-${rx.id}`,
        title: `Prescription — ${rx.medication}`,
        category: 'Prescription',
        date: rx.prescribedDate,
        author: doc?.name || rx.doctorId,
        refCode: rx.id,
        format: 'Hospital Prescription PDF',
        lines: [
          ['Prescription ID', rx.id],
          ['Medication', rx.medication],
          ['Strength / Dosage', `${rx.strength || rx.dosage} · ${rx.frequency}`],
          ['Duration / Quantity', `${rx.duration} · ${rx.quantity || 'As prescribed'}`],
          ['Prescribed By', doc?.name || rx.doctorId],
          ['Instructions', rx.instructions || '—'],
        ],
      });
    });

    procedures.forEach((proc) => {
      const doc = getDoctorById(proc.doctorId);
      items.push({
        id: `DOC-PROC-${proc.id}`,
        title: proc.supportingDocument || `${proc.procedureName} Report`,
        category: 'Procedure Report',
        date: proc.date,
        author: doc?.name || proc.doctorId,
        refCode: proc.id,
        format: 'Procedure Note PDF',
        lines: [
          ['Procedure ID', proc.id],
          ['Procedure', proc.procedureName],
          ['Department', proc.department],
          ['Performing Physician', doc?.name || proc.doctorId],
          ['Procedure Notes', proc.notes],
          ['Outcome', proc.outcome || '—'],
        ],
      });
    });

    admissions.forEach((adm) => {
      const doc = getDoctorById(adm.doctorId);
      items.push({
        id: `DOC-ADM-${adm.id}`,
        title: `Inpatient Clinical Summary — ${adm.department} (${adm.ward})`,
        category: 'Discharge / Ward Summary',
        date: adm.actualDischargeDate || adm.admissionDate,
        author: doc?.name || adm.doctorId,
        refCode: adm.id,
        format: 'Inpatient Summary PDF',
        lines: [
          ['Admission ID', adm.id],
          ['Admission Date', formatDate(adm.admissionDate)],
          ['Ward & Bed', `${adm.ward} · Bed ${adm.bedNumber}`],
          ['Attending Physician', doc?.name || adm.doctorId],
          ['Diagnosis', adm.diagnosis],
          ['Clinical Summary', adm.dischargeSummary || adm.notes || '—'],
        ],
      });
    });

    return items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [consultations, labRequests, prescriptions, procedures, admissions, getDoctorById]);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      const matchCat = catFilter === 'All' || d.category === catFilter;
      const matchDate =
        dateRange === 'all' ||
        (dateRange === '30d' && dayjs().diff(dayjs(d.date), 'day') <= 30) ||
        (dateRange === '90d' && dayjs().diff(dayjs(d.date), 'day') <= 90);
      const matchQ =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.refCode.toLowerCase().includes(q) ||
        d.author.toLowerCase().includes(q);
      return matchCat && matchDate && matchQ;
    });
  }, [documents, catFilter, dateRange, search]);

  const downloadDocumentPdf = (docEntry) => {
    const pdf = new jsPDF();
    pdf.setFontSize(15);
    pdf.setTextColor(23, 43, 58);
    pdf.text(`${hospitalName} — ${docEntry.category}`, 14, 18);

    pdf.setFontSize(9.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`Document: ${docEntry.title}`, 14, 25);
    pdf.text(
      `Patient: ${patient.fullName} (UHID: ${patient.id})   |   Ref: ${docEntry.refCode}   |   Date: ${formatDate(docEntry.date)}`,
      14,
      31
    );

    autoTable(pdf, {
      startY: 38,
      head: [['Field', 'Recorded Clinical Entry']],
      body: docEntry.lines,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [20, 127, 128] },
    });

    pdf.save(`MedNexus-${docEntry.refCode}.pdf`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E5EDF1] rounded-lg p-4 grid grid-cols-1 md:grid-cols-[1fr_220px_150px] gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search document title, reference ID, or physician..."
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className={INPUT}
        >
          {DOC_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Document Categories' : c}
            </option>
          ))}
        </select>
        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className={INPUT}
        >
          <option value="all">All Dates</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between text-xs">
          <span className="font-semibold text-[#172B3A]">
            Clinical Document Repository
          </span>
          <span className="text-[#64748B] tabular-nums">
            {filteredDocs.length} verifiable document{filteredDocs.length === 1 ? '' : 's'}
          </span>
        </div>

        {filteredDocs.length === 0 ? (
          <EmptyMessage
            icon={FileText}
            title="No documents match your filter"
            description="Only documents derived from recorded clinical encounters, labs, prescriptions, and procedures appear here."
          />
        ) : (
          <div className="divide-y divide-[#F1F6F9]">
            {filteredDocs.map((docItem) => {
              const Icon = docIcon(docItem.category);
              return (
                <div
                  key={docItem.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAFBFC] transition-colors text-xs"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#147F80]" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[#172B3A] truncate">{docItem.title}</p>
                      <p className="text-[11px] text-[#64748B] mt-0.5 flex flex-wrap items-center gap-x-2">
                        <span className="text-[#147F80] font-medium">{docItem.category}</span>
                        <span>· {docItem.refCode}</span>
                        <span>· {docItem.author}</span>
                        <span className="tabular-nums">· {formatDate(docItem.date)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(docItem)}
                      className={SECONDARY_BUTTON}
                    >
                      <Eye className="w-3.5 h-3.5 text-[#147F80]" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadDocumentPdf(docItem)}
                      className={SECONDARY_BUTTON}
                    >
                      <Download className="w-3.5 h-3.5 text-[#147F80]" />
                      PDF
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || 'Document Preview'}
        subtitle={
          previewDoc
            ? `${previewDoc.category} · ${previewDoc.refCode} · ${formatDate(previewDoc.date)}`
            : ''
        }
        size="md"
        footer={
          previewDoc && (
            <>
              <button
                type="button"
                onClick={() => downloadDocumentPdf(previewDoc)}
                className={SECONDARY_BUTTON}
              >
                <Download className="w-3.5 h-3.5 text-[#147F80]" />
                Download PDF
              </button>
              <button type="button" onClick={() => window.print()} className={PRIMARY_BUTTON}>
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
            </>
          )
        }
      >
        {previewDoc && (
          <div className="space-y-3 text-xs text-[#172B3A]">
            <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex justify-between">
              <span className="font-semibold">{hospitalName}</span>
              <span className="text-[#64748B]">Patient: {patient.fullName} ({patient.id})</span>
            </div>

            <div className="border border-[#E5EDF1] rounded-lg divide-y divide-[#F1F6F9]">
              {previewDoc.lines.map(([label, val], idx) => (
                <div key={`${label}-${idx}`} className="px-4 py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <span className="text-[#64748B] font-medium">{label}</span>
                  <span className="sm:col-span-2 font-medium text-[#172B3A] leading-relaxed">
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
