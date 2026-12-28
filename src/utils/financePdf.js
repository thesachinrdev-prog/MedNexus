import * as jsPdfNamespace from 'jspdf';
import autoTable from 'jspdf-autotable';
import dayjs from 'dayjs';
import { calculateInvoiceTotals, formatDate } from './finance';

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
const TEAL_SOFT = [240, 253, 250];
const SUCCESS = [22, 163, 122];
const DANGER = [220, 85, 85];

// Avoid Helvetica WinAnsi glyph corruption on the Unicode Rupee symbol (U+20B9)
export const formatPdfINR = (val) =>
  `INR ${Number(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function drawMedNexusEmblem(doc, x, y, size = 10) {
  doc.setFillColor(...TEAL);
  doc.roundedRect(x, y, size, size, 2, 2, 'F');
  doc.setFillColor(255, 255, 255);
  const armW = size * 0.22;
  const armL = size * 0.62;
  doc.rect(x + (size - armW) / 2, y + (size - armL) / 2, armW, armL, 'F');
  doc.rect(x + (size - armL) / 2, y + (size - armW) / 2, armL, armW, 'F');
}

function drawA4DocumentHeader(
  doc,
  {
    settings,
    docTitle,
    docCode,
    issuedText,
    metaRightTop,
    metaRightBottom,
  }
) {
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  const hospitalName = settings?.hospitalName || 'MedNexus Medical Centre';
  const address =
    settings?.address || '42 Greams Road, Thousand Lights, Chennai, TN 600006';
  const phone = settings?.phone || '+91 44 2829 6000';
  const email = settings?.email || 'billing@mednexus.in';
  const gstin = settings?.gstin || '33AABCM4821F1Z5';

  // Top subtle accent line
  doc.setFillColor(...TEAL);
  doc.rect(0, 0, pageW, 2.5, 'F');

  // Left: Brand Logo + Hospital Info
  drawMedNexusEmblem(doc, margin, 9, 11);
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(hospitalName, margin + 14.5, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE);
  doc.text(address, margin + 14.5, 19);
  doc.text(
    `Tel: ${phone}  |  ${email}  |  GSTIN: ${gstin}`,
    margin + 14.5,
    23.5
  );

  // Right: Official Document Badge & Number
  const rightX = pageW - margin;
  doc.setFillColor(...NAVY);
  doc.roundedRect(rightX - 58, 8.5, 58, 7, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(docTitle.toUpperCase(), rightX - 29, 13.2, { align: 'center' });

  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(docCode, rightX, 21, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE);
  doc.text(issuedText, rightX, 25.5, { align: 'right' });
  if (metaRightTop) {
    doc.text(metaRightTop, rightX, 29.8, { align: 'right' });
  }
  if (metaRightBottom) {
    doc.text(metaRightBottom, rightX, 34, { align: 'right' });
  }

  // Crisp divider line
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.4);
  doc.line(margin, 36.5, rightX, 36.5);
}

function drawContinuationHeader(doc, { settings, docTitle, docCode }) {
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  doc.setFillColor(...TEAL);
  doc.rect(0, 0, pageW, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  doc.text(
    `${settings?.hospitalName || 'MedNexus Medical Centre'}  —  ${docTitle}`,
    margin,
    12
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE);
  doc.text(`${docCode} (Continued)`, pageW - margin, 12, { align: 'right' });
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.35);
  doc.line(margin, 15.5, pageW - margin, 15.5);
}

function applyAllPageFooters(doc, { settings, leftFooterText }) {
  const totalPages = doc.getNumberOfPages();
  const hospitalName = settings?.hospitalName || 'MedNexus Medical Centre';
  const margin = 14;

  for (let i = 1; i <= totalPages; i += 1) {
    doc.setPage(i);
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const footerY = pageH - 12;

    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.35);
    doc.line(margin, footerY - 4.5, pageW - margin, footerY - 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...SLATE);
    doc.text(
      leftFooterText ||
        `${hospitalName} · System-generated financial document · Printed ${dayjs().format('DD MMM YYYY, hh:mm A')}`,
      margin,
      footerY
    );
    doc.setFont('helvetica', 'bold');
    doc.text(`Page ${i} of ${totalPages}`, pageW - margin, footerY, {
      align: 'right',
    });
  }
}

export function createInvoicePDFDoc({
  invoice,
  patient,
  doctorName = '',
  referenceId = '',
  settings,
}) {
  const doc = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const margin = 14;
  const usableW = 182; // 210 - 28mm
  const totals = calculateInvoiceTotals(
    invoice.items || [],
    invoice.taxPercent ?? 5,
    invoice.discount ?? 0
  );
  const paidAmt = Number(invoice.paidAmount) || 0;
  const balanceDue = Math.max(0, totals.totalAmount - paidAmt);

  drawA4DocumentHeader(doc, {
    settings,
    docTitle: 'TAX INVOICE',
    docCode: invoice.id,
    issuedText: `Invoice Date: ${formatDate(invoice.invoiceDate)}`,
    metaRightTop: `Due Date: ${formatDate(invoice.dueDate || invoice.invoiceDate)}`,
    metaRightBottom: `Status: ${invoice.paymentStatus || 'Pending'}`,
  });

  // MUST set exact font + size BEFORE splitTextToSize so wrapping measures at 9pt bold accurately
  const patName = patient?.fullName || invoice.patientId;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  const wrappedName = doc.splitTextToSize(`${patName} (${invoice.patientId})`, 88);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const wrappedDoctor = doc.splitTextToSize(
    `Doctor: ${doctorName || 'Attending Specialist'}`,
    78
  );

  const boxHeight = wrappedName.length > 1 || wrappedDoctor.length > 1 ? 30 : 27;

  // Patient & Clinical Metadata Box (y = 40 .. 40 + boxHeight)
  doc.setFillColor(...LIGHT_BG);
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, 40, usableW, boxHeight, 2, 2, 'FD');

  // Vertical divider inside info box
  doc.line(margin + 96, 43, margin + 96, 40 + boxHeight - 3);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...TEAL);
  doc.text('BILLED TO PATIENT', margin + 4, 45);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  doc.text(wrappedName.slice(0, 2), margin + 4, 49.8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE);
  const contactY = wrappedName.length > 1 ? 58.6 : 55;
  doc.text(
    `Phone: ${patient?.phone || 'N/A'}  |  ${patient?.gender || 'Patient'}${patient?.bloodGroup ? ` · ${patient.bloodGroup}` : ''}`,
    margin + 4,
    contactY
  );
  if (patient?.address) {
    const addrLine = doc.splitTextToSize(String(patient.address), 88)[0];
    doc.text(addrLine, margin + 4, contactY + 4.4);
  }

  // Right Info Column
  const rCol = margin + 100;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...TEAL);
  doc.text('CLINICAL & BILLING METADATA', rCol, 45);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...NAVY);
  doc.text(`Department: ${invoice.department || 'General Medicine'}`, rCol, 49.8);
  doc.text(`Billing Type: ${invoice.billingType || 'OP'} Billing`, rCol, 54.2);
  doc.text(wrappedDoctor.slice(0, 2), rCol, 58.6);
  const refY = wrappedDoctor.length > 1 ? 66.8 : 63;
  doc.text(
    `Ref: ${referenceId || invoice.linkedAdmissionId || invoice.linkedAppointmentId || 'Hospital Counter'}`,
    rCol,
    refY
  );

  // Itemized Billing Table — Column widths strictly sum to 182mm
  autoTable(doc, {
    startY: 40 + boxHeight + 5,
    margin: { top: 22, bottom: 22, left: margin, right: margin },
    tableWidth: usableW,
    showHead: 'everyPage',
    rowPageBreak: 'avoid',
    head: [['Description', 'Category', 'Qty', 'Unit Price', 'Amount']],
    body: (invoice.items || []).map((item) => {
      const qty = Number(item.quantity) || 1;
      const unit = Number(item.unitPrice) || 0;
      return [
        item.description || 'Hospital Clinical Service',
        item.category || 'Clinical',
        String(qty),
        formatPdfINR(unit),
        formatPdfINR(qty * unit),
      ];
    }),
    theme: 'grid',
    headStyles: {
      fillColor: TEAL,
      textColor: 255,
      fontSize: 8.5,
      fontStyle: 'bold',
      cellPadding: 3,
    },
    styles: {
      fontSize: 8.2,
      cellPadding: 2.8,
      textColor: NAVY,
      overflow: 'linebreak',
      lineColor: BORDER,
      lineWidth: 0.2,
      valign: 'middle',
    },
    alternateRowStyles: {
      fillColor: [250, 252, 253],
    },
    columnStyles: {
      0: { cellWidth: 68 },
      1: { cellWidth: 36 },
      2: { cellWidth: 14, halign: 'right' },
      3: { cellWidth: 31, halign: 'right' },
      4: { cellWidth: 33, halign: 'right', fontStyle: 'bold' },
    },
    didDrawPage: (data) => {
      if (data.pageNumber > 1) {
        drawContinuationHeader(doc, {
          settings,
          docTitle: 'TAX INVOICE',
          docCode: invoice.id,
        });
      }
    },
  });

  // Protect Summary & Signature from clipping or splitting across page breaks
  const pageH = doc.internal.pageSize.getHeight();
  let sumY = (doc.lastAutoTable?.finalY || 110) + 8;
  if (sumY + 58 > pageH - 18) {
    doc.addPage();
    drawContinuationHeader(doc, {
      settings,
      docTitle: 'TAX INVOICE',
      docCode: invoice.id,
    });
    sumY = 24;
  }

  // Left: Payment Info & Authorized Signature
  doc.setDrawColor(...BORDER);
  doc.setFillColor(...LIGHT_BG);
  doc.roundedRect(margin, sumY, 92, 46, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...NAVY);
  doc.text('PAYMENT & SETTLEMENT NOTES', margin + 4, sumY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE);
  doc.text(`Payment Method: ${invoice.paymentMethod || 'Pending'}`, margin + 4, sumY + 12);
  doc.text(`Settlement Status: ${invoice.paymentStatus || 'Pending'}`, margin + 4, sumY + 17);
  if (invoice.cancelReason) {
    const wrappedCancel = doc.splitTextToSize(`Cancelled: ${invoice.cancelReason}`, 84);
    doc.setTextColor(...DANGER);
    doc.text(wrappedCancel.slice(0, 2), margin + 4, sumY + 22);
  } else {
    doc.text('All charges audited against MedNexus service tariff master.', margin + 4, sumY + 22);
  }

  doc.setDrawColor(...BORDER);
  doc.line(margin + 4, sumY + 37, margin + 62, sumY + 37);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...NAVY);
  doc.text('Authorized Billing Signatory', margin + 4, sumY + 41.5);

  // Right: Bordered Financial Summary Table (84mm)
  autoTable(doc, {
    startY: sumY,
    margin: { left: margin + 98, right: margin },
    tableWidth: 84,
    body: [
      ['Subtotal', formatPdfINR(totals.subtotal)],
      [`Applicable Tax (${invoice.taxPercent ?? 5}%)`, formatPdfINR(totals.taxAmount)],
      ['Discount', `- ${formatPdfINR(totals.discountVal)}`],
      ['Total Invoice Amount', formatPdfINR(totals.totalAmount)],
      ['Amount Paid', formatPdfINR(paidAmt)],
      ['Outstanding Balance', formatPdfINR(balanceDue)],
    ],
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 2.3,
      textColor: NAVY,
      lineColor: BORDER,
      lineWidth: 0.25,
    },
    columnStyles: {
      0: { cellWidth: 44, fontStyle: 'normal', textColor: SLATE },
      1: { cellWidth: 40, halign: 'right', fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      if (data.row.index === 3) {
        data.cell.styles.fillColor = NAVY;
        data.cell.styles.textColor = [255, 255, 255];
        data.cell.styles.fontStyle = 'bold';
      }
      if (data.row.index === 4 && data.column.index === 1) {
        data.cell.styles.textColor = SUCCESS;
      }
      if (data.row.index === 5) {
        data.cell.styles.fillColor = TEAL_SOFT;
        data.cell.styles.textColor = balanceDue > 0 ? DANGER : SUCCESS;
        data.cell.styles.fontStyle = 'bold';
      }
    },
  });

  applyAllPageFooters(doc, { settings });
  return doc;
}

export function downloadInvoicePDF(params) {
  if (!params?.invoice) return;
  const doc = createInvoicePDFDoc(params);
  doc.save(`${params.invoice.id}_Tax_Invoice.pdf`);
}

export function createPaymentReceiptPDFDoc({
  transaction,
  invoice,
  patient,
  remainingBalance,
  settings,
}) {
  const doc = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const margin = 14;
  const usableW = 182;

  const computedBalance =
    remainingBalance !== undefined
      ? Number(remainingBalance) || 0
      : invoice
      ? Math.max(0, (Number(invoice.totalAmount) || 0) - (Number(invoice.paidAmount) || 0))
      : 0;

  drawA4DocumentHeader(doc, {
    settings,
    docTitle: 'PAYMENT RECEIPT',
    docCode: `RCP-${transaction.id}`,
    issuedText: `Payment Date: ${formatDate(transaction.date)}`,
    metaRightTop: `Txn ID: ${transaction.id}`,
    metaRightBottom: `Status: ${transaction.status || 'Verified'}`,
  });

  // Highlighted Paid Summary Banner
  doc.setFillColor(...TEAL_SOFT);
  doc.setDrawColor(153, 246, 228);
  doc.roundedRect(margin, 41, usableW, 20, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...TEAL);
  doc.text('AMOUNT RECEIVED', margin + 5, 48);

  doc.setFontSize(15);
  doc.setTextColor(...NAVY);
  doc.text(formatPdfINR(transaction.amount), margin + 5, 56);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE);
  doc.text(
    `Remaining Invoice Balance: ${formatPdfINR(computedBalance)}`,
    margin + usableW - 5,
    53,
    { align: 'right' }
  );

  autoTable(doc, {
    startY: 67,
    margin: { left: margin, right: margin },
    tableWidth: usableW,
    head: [['Receipt Field', 'Recorded Value']],
    body: [
      ['Receipt Number', `RCP-${transaction.id}`],
      ['Transaction ID', transaction.id],
      ['Patient Name & MRN', `${patient?.fullName || transaction.patientId} (${transaction.patientId})`],
      ['Invoice Reference', transaction.invoiceId || 'Patient Advance Credit'],
      ['Department', transaction.department || invoice?.department || 'General Medicine'],
      ['Payment Method', transaction.method || 'UPI'],
      ['Gateway / Bank Reference', transaction.reference || 'Counter Settled'],
      ['Payment Type', transaction.type || 'Invoice Settlement'],
      ['Remaining Balance', formatPdfINR(computedBalance)],
      ['Verification Status', transaction.status || 'Verified'],
      ['Recorded By', transaction.recordedBy || 'MedNexus Finance Desk'],
      ['Notes', transaction.notes || 'Settled at hospital billing desk.'],
    ],
    theme: 'grid',
    headStyles: { fillColor: TEAL, textColor: 255, fontSize: 8.5, cellPadding: 3 },
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      textColor: NAVY,
      overflow: 'linebreak',
      lineColor: BORDER,
      lineWidth: 0.25,
    },
    columnStyles: {
      0: { cellWidth: 62, fontStyle: 'bold', fillColor: LIGHT_BG },
      1: { cellWidth: 120 },
    },
  });

  const sigY = (doc.lastAutoTable?.finalY || 175) + 16;
  doc.setDrawColor(...BORDER);
  doc.line(margin, sigY + 12, margin + 62, sigY + 12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...NAVY);
  doc.text('Cashier / Billing Desk Signatory', margin, sigY + 16.5);

  applyAllPageFooters(doc, { settings });
  return doc;
}

export function downloadPaymentReceiptPDF(params) {
  if (!params?.transaction) return;
  const doc = createPaymentReceiptPDFDoc(params);
  doc.save(`${params.transaction.id}_Payment_Receipt.pdf`);
}

export function createRefundReceiptPDFDoc({ refund, patient, settings }) {
  const doc = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const margin = 14;
  const usableW = 182;

  drawA4DocumentHeader(doc, {
    settings,
    docTitle: 'REFUND CREDIT NOTE',
    docCode: refund.id,
    issuedText: `Requested: ${formatDate(refund.requestedDate)}`,
    metaRightTop: `Original Invoice: ${refund.invoiceId}`,
    metaRightBottom: `Status: ${refund.status}`,
  });

  doc.setFillColor(...LIGHT_BG);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(margin, 41, usableW, 20, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE);
  doc.text('APPROVED / CREDITED REFUND AMOUNT', margin + 5, 48);
  doc.setFontSize(15);
  doc.setTextColor(...NAVY);
  doc.text(formatPdfINR(refund.amount), margin + 5, 56);

  autoTable(doc, {
    startY: 67,
    margin: { left: margin, right: margin },
    tableWidth: usableW,
    head: [['Credit Note Field', 'Detail']],
    body: [
      ['Refund Reference ID', refund.id],
      ['Original Invoice Number', refund.invoiceId],
      ['Original Transaction Ref', refund.transactionId || 'Counter Receipt'],
      ['Patient Name & MRN', `${patient?.fullName || refund.patientId} (${refund.patientId})`],
      ['Refund Disbursement Mode', refund.method || 'Original Mode'],
      ['Requested Date', formatDate(refund.requestedDate)],
      ['Processed Date', refund.processedDate ? formatDate(refund.processedDate) : 'Pending Processing'],
      ['Refund Status', refund.status],
      ['Refund Reason', refund.reason || 'Billing Adjustment'],
      ['Authorized By', refund.approvedBy || 'Pending Finance Approval'],
    ],
    theme: 'grid',
    headStyles: { fillColor: NAVY, textColor: 255, fontSize: 8.5, cellPadding: 3 },
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      textColor: NAVY,
      overflow: 'linebreak',
      lineColor: BORDER,
      lineWidth: 0.25,
    },
    columnStyles: {
      0: { cellWidth: 62, fontStyle: 'bold', fillColor: LIGHT_BG },
      1: { cellWidth: 120 },
    },
  });

  applyAllPageFooters(doc, { settings });
  return doc;
}

export function downloadRefundReceiptPDF(params) {
  if (!params?.refund) return;
  const doc = createRefundReceiptPDFDoc(params);
  doc.save(`${params.refund.id}_Credit_Note.pdf`);
}

export function createFinancialReportPDFDoc({
  title = 'Financial Summary Report',
  periodLabel = 'All Records',
  summaryRows = [],
  tableHead = [],
  tableRows = [],
  settings,
}) {
  const doc = new JsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const margin = 14;
  const usableW = 269; // 297 - 28mm
  const hospitalName = settings?.hospitalName || 'MedNexus Medical Centre';

  drawA4DocumentHeader(doc, {
    settings,
    docTitle: 'FINANCIAL REPORT',
    docCode: title,
    issuedText: `Period: ${periodLabel}`,
    metaRightTop: `Generated: ${dayjs().format('DD MMM YYYY')}`,
  });

  let nextY = 42;
  if (summaryRows.length > 0) {
    autoTable(doc, {
      startY: nextY,
      margin: { top: 22, bottom: 20, left: margin, right: margin },
      tableWidth: 150,
      head: [['Key Financial Metric', 'Value']],
      body: summaryRows.map(([k, v]) => [
        k,
        String(v).replace(/₹/g, 'INR '),
      ]),
      theme: 'grid',
      headStyles: { fillColor: TEAL, textColor: 255, fontSize: 8.5 },
      styles: { fontSize: 8.5, cellPadding: 2.5, textColor: NAVY, lineColor: BORDER },
      columnStyles: {
        0: { cellWidth: 85, fillColor: LIGHT_BG, fontStyle: 'bold' },
        1: { cellWidth: 65, halign: 'right', fontStyle: 'bold' },
      },
    });
    nextY = (doc.lastAutoTable?.finalY || 80) + 8;
  }

  if (tableHead.length > 0 && tableRows.length > 0) {
    const cleanRows = tableRows.map((row) =>
      row.map((cell) => String(cell ?? '').replace(/₹/g, 'INR '))
    );
    autoTable(doc, {
      startY: nextY,
      margin: { top: 22, bottom: 20, left: margin, right: margin },
      tableWidth: usableW,
      showHead: 'everyPage',
      rowPageBreak: 'avoid',
      head: [tableHead],
      body: cleanRows,
      theme: 'striped',
      headStyles: { fillColor: NAVY, textColor: 255, fontSize: 8.5, cellPadding: 2.8 },
      styles: {
        fontSize: 8,
        cellPadding: 2.5,
        textColor: NAVY,
        overflow: 'linebreak',
        lineColor: BORDER,
      },
      didDrawPage: (data) => {
        if (data.pageNumber > 1) {
          drawContinuationHeader(doc, {
            settings,
            docTitle: title,
            docCode: periodLabel,
          });
        }
      },
    });
  }

  applyAllPageFooters(doc, { settings });
  return doc;
}

export function downloadFinancialReportPDF(params) {
  const doc = createFinancialReportPDFDoc(params);
  doc.save(
    `MedNexus_${(params?.title || 'Financial_Report').replace(/\s+/g, '_')}_${dayjs().format('YYYY-MM-DD')}.pdf`
  );
}
