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

export const formatPdfCurrency = (val) =>
  `INR ${Number(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

/**
 * Generates and downloads an official Pharmacy Dispensing Receipt PDF.
 */
export function downloadPharmacyReceiptPDF(receipt, settings = {}) {
  if (!receipt) return;
  const doc = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  const hospitalName = settings?.hospitalName || 'MedNexus Medical Centre';
  const address = settings?.address || '42 Greams Road, Thousand Lights, Chennai, TN 600006';
  const phone = settings?.phone || '+91 44 2829 6000';

  doc.setFillColor(...TEAL);
  doc.rect(0, 0, pageW, 3, 'F');

  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(hospitalName, margin, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE);
  doc.text('Hospital Central Pharmacy & Clinical Dispensary', margin, 19);
  doc.text(`${address}  |  Tel: ${phone}`, margin, 23.5);

  doc.setFillColor(...NAVY);
  doc.roundedRect(pageW - margin - 52, 9, 52, 7, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('DISPENSING RECEIPT', pageW - margin - 26, 13.7, { align: 'center' });

  doc.setTextColor(...NAVY);
  doc.setFontSize(10);
  doc.text(`Receipt: ${receipt.receiptId}`, pageW - margin, 21, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE);
  doc.text(`Dispensed: ${receipt.dispensedAt || dayjs().format('YYYY-MM-DD HH:mm')}`, pageW - margin, 25.5, {
    align: 'right',
  });

  doc.setDrawColor(...BORDER);
  doc.line(margin, 29, pageW - margin, 29);

  doc.setFillColor(...LIGHT_BG);
  doc.roundedRect(margin, 33, pageW - margin * 2, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE);
  doc.text('PATIENT & PRESCRIPTION DETAILS', margin + 4, 39);
  doc.text('PRESCRIBER & DISPENSARY', pageW / 2 + 4, 39);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  doc.text(`Patient: ${receipt.patientName} (${receipt.patientId})`, margin + 4, 45);
  doc.text(`Prescription ID: ${receipt.rxId}`, margin + 4, 51);

  doc.text(`Ordering Physician: ${receipt.doctorName}`, pageW / 2 + 4, 45);
  doc.text(`Dispensed By: M. Deepika (R.Ph)`, pageW / 2 + 4, 51);

  const unitPrice = Number(receipt.unitPrice || 0);
  const qty = Number(receipt.qty || 1);
  const total = qty * unitPrice;

  autoTable(doc, {
    startY: 63,
    margin: { left: margin, right: margin },
    head: [['SKU Code', 'Medicine Formulation', 'Batch No.', 'Expiry', 'Qty', 'Rate', 'Amount']],
    body: [
      [
        receipt.medId || '-',
        receipt.medName || '-',
        receipt.batchNumber || '-',
        receipt.expiryDate ? formatDate(receipt.expiryDate) : '-',
        String(qty),
        formatPdfCurrency(unitPrice),
        formatPdfCurrency(total),
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: NAVY, textColor: 255, fontSize: 8.5 },
    styles: { fontSize: 8.5, cellPadding: 3, textColor: NAVY, lineColor: BORDER },
  });

  const endY = (doc.lastAutoTable?.finalY || 100) + 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...TEAL);
  doc.text(`Net Dispensary Total: ${formatPdfCurrency(total)}`, pageW - margin, endY, {
    align: 'right',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE);
  doc.text(
    receipt.billedToInvoice
      ? 'Status: Posted automatically to Patient Hospital Billing & Pharmacy Ledger.'
      : 'Status: Dispensed via Inventory Issue (Direct Pharmacy Counter).',
    margin,
    endY + 7
  );

  doc.save(`MedNexus_Pharmacy_Receipt_${receipt.receiptId}.pdf`);
}

/**
 * Downloads a formal Doctor-verified Medication Prescription sheet PDF.
 */
export function downloadPharmacyPrescriptionPDF(rx, settings = {}) {
  if (!rx) return;
  const doc = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  const hospitalName = settings?.hospitalName || 'MedNexus Medical Centre';

  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageW, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...NAVY);
  doc.text(hospitalName, margin, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE);
  doc.text(`Medication Prescription Record · ${rx.id}`, margin, 19.5);

  doc.setDrawColor(...BORDER);
  doc.line(margin, 24, pageW - margin, 24);

  autoTable(doc, {
    startY: 30,
    margin: { left: margin, right: margin },
    head: [['Prescription Field', 'Clinical Detail']],
    body: [
      ['Prescription ID', rx.id],
      ['Patient', `${rx.patientName} (${rx.patientId})`],
      ['Prescribing Physician', `${rx.doctorName} · ${rx.doctorDepartment}`],
      ['Prescribed Date', formatDate(rx.prescribedDate)],
      ['Medication & Strength', rx.medication],
      ['Dosage & Frequency', `${rx.dosage} · ${rx.frequency}`],
      ['Duration & Estimated Qty', `${rx.duration} (~${rx.estimatedQty} units)`],
      ['Patient Allergies Noted', rx.patientAllergies || 'None recorded'],
      ['Instructions', rx.instructions || 'Take as directed by physician'],
      ['Current Status', rx.status],
    ],
    theme: 'striped',
    headStyles: { fillColor: TEAL, textColor: 255, fontSize: 8.5 },
    styles: { fontSize: 8.5, cellPadding: 3, textColor: NAVY, lineColor: BORDER },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 55 } },
  });

  doc.save(`MedNexus_Rx_${rx.id}.pdf`);
}
