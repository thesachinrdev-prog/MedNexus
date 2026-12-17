import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate } from '../../../../utils/formatters';

export function computeAge(dob) {
  if (!dob) return '—';
  const years = dayjs().diff(dayjs(dob), 'year');
  return `${years} yrs`;
}

/**
 * Evaluates a single laboratory measurement against simple numeric reference bounds
 * solely for reference-interval flagging (does not generate a medical diagnosis).
 */
export function evaluateLabFlag(valueStr, rangeStr, fallbackStatus) {
  if (!valueStr || !rangeStr) return fallbackStatus || 'Recorded';
  const num = Number(String(valueStr).replace(/,/g, '').trim());
  if (Number.isNaN(num)) return fallbackStatus === 'Abnormal' ? 'Flagged' : 'Within Reference';

  const clean = String(rangeStr).trim();
  const ltMatch = clean.match(/^<\s*([\d.]+)$/);
  if (ltMatch) {
    return num >= Number(ltMatch[1]) ? 'Above Reference' : 'Within Reference';
  }
  const gtMatch = clean.match(/^>\s*([\d.]+)$/);
  if (gtMatch) {
    return num <= Number(gtMatch[1]) ? 'Below Reference' : 'Within Reference';
  }
  const rangeMatch = clean.match(/^([\d.,]+)\s*[–-]\s*([\d.,]+)$/);
  if (rangeMatch) {
    const low = Number(rangeMatch[1].replace(/,/g, ''));
    const high = Number(rangeMatch[2].replace(/,/g, ''));
    if (num < low) return 'Below Reference';
    if (num > high) return 'Above Reference';
    return 'Within Reference';
  }
  return 'Recorded';
}

export function exportClinicalSummaryPdf({
  patient,
  hospitalName,
  primaryDoctor,
  consultations = [],
  prescriptions = [],
  labRequests = [],
}) {
  const doc = new jsPDF();
  doc.setFontSize(15);
  doc.setTextColor(23, 43, 58);
  doc.text(`${hospitalName} — Clinical Health Summary`, 14, 18);

  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`UHID / Patient ID: ${patient.id}   |   Generated: ${dayjs().format('DD MMM YYYY, hh:mm A')}`, 14, 25);
  doc.text(
    `Patient: ${patient.fullName} (${computeAge(patient.dob)} / ${patient.gender})   |   Blood Group: ${patient.bloodGroup || 'Unrecorded'}`,
    14,
    31
  );
  doc.text(
    `Primary Physician: ${primaryDoctor?.name || 'Not assigned'}   |   Allergies: ${patient.allergies || 'None known'}`,
    14,
    37
  );

  let y = 44;
  if (consultations.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [['Visit Date', 'Department', 'Diagnosis', 'Treatment Plan / Notes']],
      body: consultations.slice(0, 6).map((c) => [
        formatDate(c.visitDate),
        c.department,
        c.diagnosis || '—',
        c.treatmentPlan || c.prescription || '—',
      ]),
      styles: { fontSize: 8.5 },
      headStyles: { fillColor: [20, 127, 128] },
    });
    y = (doc.lastAutoTable?.finalY || y) + 8;
  }

  if (prescriptions.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [['Medication', 'Strength / Dosage', 'Frequency', 'Duration', 'Status']],
      body: prescriptions.slice(0, 8).map((rx) => [
        rx.medication,
        rx.dosage || rx.strength || '—',
        rx.frequency,
        rx.duration,
        rx.status,
      ]),
      styles: { fontSize: 8.5 },
      headStyles: { fillColor: [23, 43, 58] },
    });
    y = (doc.lastAutoTable?.finalY || y) + 8;
  }

  if (labRequests.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [['Lab ID', 'Investigation', 'Date', 'Status', 'Remarks']],
      body: labRequests.slice(0, 8).map((lab) => [
        lab.id,
        lab.testName,
        formatDate(lab.requestDate),
        lab.resultStatus,
        lab.remarks || lab.testStatus,
      ]),
      styles: { fontSize: 8.5 },
      headStyles: { fillColor: [100, 116, 139] },
    });
  }

  doc.save(`MedNexus-EHR-${patient.id}.pdf`);
}
