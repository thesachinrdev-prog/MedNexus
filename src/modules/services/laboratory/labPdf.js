import * as jsPdfNamespace from 'jspdf';
import autoTable from 'jspdf-autotable';
import dayjs from 'dayjs';
import { formatDate } from '../../../utils/formatters';

const JsPDF =
  jsPdfNamespace?.jsPDF ||
  jsPdfNamespace?.default?.jsPDF ||
  jsPdfNamespace?.default ||
  jsPdfNamespace;

const NAVY = [23, 43, 58];
const TEAL = [20, 127, 128];
const SLATE = [100, 116, 139];
const BORDER = [226, 232, 240];
const LIGHT_BG = [247, 249, 250];
const DANGER = [220, 83, 83];
const WARNING = [217, 119, 6];
const SUCCESS = [22, 163, 122];

/**
 * Generates and downloads an official NABL-formatted Laboratory Diagnostic Report PDF.
 */
export function downloadLabReportPDF(lab, settings = {}) {
  if (!lab) return;
  const doc = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  const hospitalName = settings?.hospitalName || 'MedNexus Medical Centre';
  const address =
    settings?.address || '42 Greams Road, Thousand Lights, Chennai, TN 600006';
  const phone = settings?.phone || '+91 44 2829 6000';

  // Top teal accent strip
  doc.setFillColor(...TEAL);
  doc.rect(0, 0, pageW, 3, 'F');

  // Hospital Brand Header
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(hospitalName, margin, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE);
  doc.text('Department of Pathology & Diagnostic Laboratory Services (NABL Accredited)', margin, 19);
  doc.text(`${address}  |  Tel: ${phone}`, margin, 23.5);

  // Right document pill
  doc.setFillColor(...NAVY);
  doc.roundedRect(pageW - margin - 52, 9, 52, 7, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('DIAGNOSTIC LAB REPORT', pageW - margin - 26, 13.7, { align: 'center' });

  doc.setTextColor(...NAVY);
  doc.setFontSize(10);
  doc.text(`Accession: ${lab.id}`, pageW - margin, 21, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE);
  doc.text(`Sample ID: ${lab.sampleId || '-'}`, pageW - margin, 25.5, { align: 'right' });

  doc.setDrawColor(...BORDER);
  doc.line(margin, 29, pageW - margin, 29);

  // Patient & Specimen Info Box
  doc.setFillColor(...LIGHT_BG);
  doc.roundedRect(margin, 33, pageW - margin * 2, 27, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE);
  doc.text('PATIENT DETAILS', margin + 4, 39);
  doc.text('SPECIMEN & ASSAY METADATA', pageW / 2 + 4, 39);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  doc.text(`Name: ${lab.patientName} (${lab.patientId})`, margin + 4, 45);
  doc.text(
    `Demographics: ${lab.patientAge ?? '--'} yrs / ${lab.patientGender || '--'}  |  Blood: ${lab.patientBloodGroup || '--'}`,
    margin + 4,
    50.5
  );
  doc.text(`Ordering Physician: ${lab.doctorName}`, margin + 4, 56);

  doc.text(`Panel: ${lab.testName} (${lab.testCode || '-'})`, pageW / 2 + 4, 45);
  doc.text(`Specimen: ${lab.sampleType || 'Whole Blood'}`, pageW / 2 + 4, 50.5);
  doc.text(
    `Requested: ${formatDate(lab.requestDate)}  |  Status: ${lab.verificationStatus || 'Verified'}`,
    pageW / 2 + 4,
    56
  );

  // Clinical Interpretation Banner
  const statusColor =
    lab.resultStatus === 'Critical'
      ? DANGER
      : lab.resultStatus === 'Abnormal'
      ? WARNING
      : SUCCESS;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...statusColor);
  doc.roundedRect(margin, 64, pageW - margin * 2, 10, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...statusColor);
  doc.text(
    `CLINICAL INTERPRETATION: ${(lab.resultStatus || 'Normal').toUpperCase()}`,
    margin + 4,
    70.2
  );
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...SLATE);
  doc.text(
    `Analyzer: ${lab.analyzerName || 'Automated Analyzer'}`,
    pageW - margin - 4,
    70.2,
    { align: 'right' }
  );

  // Measured Parameters Table
  const rows = (lab.results || []).map((r) => [
    r.parameter || '-',
    `${r.value || '-'} ${r.unit && r.unit !== '—' ? r.unit : ''}`.trim(),
    r.referenceRange || '-',
    r.flag || (lab.resultStatus === 'Critical' ? 'CRITICAL' : lab.resultStatus === 'Abnormal' ? 'ABNORMAL' : 'Normal'),
  ]);

  autoTable(doc, {
    startY: 79,
    margin: { left: margin, right: margin },
    head: [['Analyte / Parameter', 'Measured Value', 'Reference Interval', 'Flag']],
    body: rows.length > 0 ? rows : [['Diagnostic Evaluation', 'Pending Numeric Entry', '-', 'Pending']],
    theme: 'grid',
    headStyles: { fillColor: NAVY, textColor: 255, fontSize: 8.5, cellPadding: 3 },
    styles: { fontSize: 8.5, cellPadding: 3, textColor: NAVY, lineColor: BORDER },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 66 },
      1: { cellWidth: 44, fontStyle: 'bold' },
      2: { cellWidth: 48 },
      3: { cellWidth: 24, halign: 'center' },
    },
  });

  let y = (doc.lastAutoTable?.finalY || 120) + 8;
  if (lab.remarks) {
    doc.setFillColor(...LIGHT_BG);
    doc.roundedRect(margin, y, pageW - margin * 2, 16, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...NAVY);
    doc.text('PATHOLOGIST REMARKS & CLINICAL CORRELATION:', margin + 4, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...SLATE);
    doc.text(doc.splitTextToSize(String(lab.remarks), pageW - margin * 2 - 8), margin + 4, y + 11);
    y += 22;
  }

  // Sign-off footer
  const signY = Math.max(y + 12, 250);
  doc.setDrawColor(...BORDER);
  doc.line(margin, signY, pageW - margin, signY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...NAVY);
  doc.text(`Processed By: ${lab.assignedTechnician || 'Lab Technologist'}`, margin, signY + 7);
  doc.text(
    `Verified By: ${lab.verifiedBy || 'Dr. S. Subramanian (MD Pathology)'}`,
    pageW - margin,
    signY + 7,
    { align: 'right' }
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...SLATE);
  doc.text(
    `Printed on ${dayjs().format('DD MMM YYYY HH:mm')}  |  MedNexus Clinical Diagnostics`,
    margin,
    signY + 13
  );

  doc.save(`MedNexus_Lab_Report_${lab.id}_${dayjs().format('YYYY-MM-DD')}.pdf`);
}
