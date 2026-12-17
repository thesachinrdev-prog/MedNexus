import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import {
  ReceiptIndianRupee,
  Plus,
  Search,
  Eye,
  Edit3,
  Trash2,
  CreditCard,
  Printer,
  CheckCircle2,
  Clock,
  IndianRupee,
  Wallet,
  X,
  FileText,
  TrendingUp,
  Download,
} from 'lucide-react';

import { useHospital } from '../../context/HospitalContext';

import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import InvoiceFormModal from '../../components/forms/InvoiceFormModal';

import {
  calculateInvoiceTotals,
  formatDate,
  formatINR,
} from '../../utils/formatters';


const EASE = [0.22, 1, 0.36, 1];

const pageVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: EASE,
    },
  },
};


const MotionSection = ({ children, className = '', delay = 0 }) => (
  <motion.div
    variants={itemVariants}
    initial="hidden"
    animate="visible"
    transition={{ delay }}
    className={className}
  >
    {children}
  </motion.div>
);


const SectionHeading = ({ eyebrow, title, description, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
    <div>
      {eyebrow && (
        <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-teal-700 mb-1.5">
          {eyebrow}
        </p>
      )}

      <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
        {title}
      </h2>

      {description && (
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          {description}
        </p>
      )}
    </div>

    {action}
  </div>
);


const EmptyState = ({ title, description }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-5">
    <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
      <FileText className="w-5 h-5 text-slate-400" />
    </div>

    <h3 className="text-sm font-bold text-slate-800">{title}</h3>

    <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
      {description}
    </p>
  </div>
);


export default function BillingPage() {
  const {
    invoices,
    settings,
    getPatientById,
    recordPayment,
    deleteInvoice,
  } = useHospital();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [previewInvoice, setPreviewInvoice] = useState(null);

  const [paymentTarget, setPaymentTarget] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');

  const [deleteTarget, setDeleteTarget] = useState(null);

  const today = dayjs().format('YYYY-MM-DD');


  // --------------------------------------------------
  // FINANCIAL SUMMARY
  // --------------------------------------------------

  const kpis = useMemo(() => {
    const totalRevenue = invoices.reduce(
      (sum, invoice) => sum + (Number(invoice.totalAmount) || 0),
      0
    );

    const paidAmount = invoices.reduce(
      (sum, invoice) => sum + (Number(invoice.paidAmount) || 0),
      0
    );

    const pendingPayments = Math.max(0, totalRevenue - paidAmount);

    const todaysCollections = invoices
      .filter((invoice) => invoice.invoiceDate === today)
      .reduce(
        (sum, invoice) => sum + (Number(invoice.paidAmount) || 0),
        0
      );

    const collectionRate = totalRevenue
      ? Math.min(100, Math.round((paidAmount / totalRevenue) * 100))
      : 0;

    return {
      totalRevenue,
      paidAmount,
      pendingPayments,
      todaysCollections,
      collectionRate,
    };
  }, [invoices, today]);


  // --------------------------------------------------
  // FILTERED INVOICES
  // --------------------------------------------------

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();

    return invoices.filter((inv) => {
      const patient = getPatientById(inv.patientId);

      const invoiceId = String(inv.id || '').toLowerCase();
      const patientName = String(patient?.fullName || '').toLowerCase();
      const department = String(inv.department || '').toLowerCase();

      const matchesSearch =
        !q ||
        invoiceId.includes(q) ||
        patientName.includes(q) ||
        department.includes(q);

      const matchesStatus =
        statusFilter === 'All' ||
        inv.paymentStatus === statusFilter;

      const matchesMethod =
        methodFilter === 'All' ||
        inv.paymentMethod === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [
    invoices,
    search,
    statusFilter,
    methodFilter,
    getPatientById,
  ]);


  const hasActiveFilters =
    search.trim() !== '' ||
    statusFilter !== 'All' ||
    methodFilter !== 'All';


  const clearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setMethodFilter('All');
  };


  // --------------------------------------------------
  // DOWNLOAD BILLING REPORT PDF
  // --------------------------------------------------

  const handleDownloadReport = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const hospitalName = settings?.hospitalName || 'MedNexus Hospital';
    const reportDate = dayjs().format('DD MMMM YYYY');
    const reportTime = dayjs().format('hh:mm A');

    const formatPDFCurrency = (amount) =>
      `Rs. ${Number(amount || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

    // ----------------------------------------------
    // REPORT HEADER
    // ----------------------------------------------

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 297, 43, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(21);

    doc.text(hospitalName, 15, 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(203, 213, 225);

    doc.text('BILLING & FINANCIAL REPORT', 15, 27);

    doc.text(
      `Generated on ${reportDate} at ${reportTime}`,
      15,
      35
    );

    // ----------------------------------------------
    // REPORT INFORMATION
    // ----------------------------------------------

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);

    doc.text('Financial Overview', 15, 55);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);

    doc.text(
      `Total invoices: ${invoices.length}`,
      282,
      55,
      { align: 'right' }
    );

    // ----------------------------------------------
    // FINANCIAL SUMMARY TABLE
    // ----------------------------------------------

    autoTable(doc, {
      startY: 61,

      head: [
        ['Financial Metric', 'Amount'],
      ],

      body: [
        [
          'Total Revenue Billed',
          formatPDFCurrency(kpis.totalRevenue),
        ],
        [
          'Payments Collected',
          formatPDFCurrency(kpis.paidAmount),
        ],
        [
          'Outstanding Balance',
          formatPDFCurrency(kpis.pendingPayments),
        ],
        [
          "Today's Collections",
          formatPDFCurrency(kpis.todaysCollections),
        ],
        [
          'Collection Rate',
          `${kpis.collectionRate}%`,
        ],
        [
          'Total Invoices',
          String(invoices.length),
        ],
      ],

      theme: 'grid',

      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },

      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 4,
        lineColor: [226, 232, 240],
      },

      columnStyles: {
        0: { cellWidth: 85 },
        1: { halign: 'right' },
      },

      margin: {
        left: 15,
        right: 15,
      },
    });


    // ----------------------------------------------
    // INVOICE RECORDS
    // ----------------------------------------------

    const tableStartY = doc.lastAutoTable.finalY + 13;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);

    doc.text('Invoice Records', 15, tableStartY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);

    doc.text(
      `Showing ${filteredInvoices.length} matching records`,
      282,
      tableStartY,
      { align: 'right' }
    );


    const invoiceRows = filteredInvoices.map((invoice) => {
      const patient = getPatientById(invoice.patientId);

      const paid = Number(invoice.paidAmount) || 0;
      const total = Number(invoice.totalAmount) || 0;
      const due = Math.max(0, total - paid);

      return [
        String(invoice.id || ''),
        patient?.fullName || invoice.patientId || 'Unknown',
        invoice.department || 'General',
        formatDate(invoice.invoiceDate),
        formatPDFCurrency(total),
        formatPDFCurrency(paid),
        formatPDFCurrency(due),
        invoice.paymentMethod || '—',
        invoice.paymentStatus || 'Pending',
      ];
    });


    autoTable(doc, {
      startY: tableStartY + 6,

      head: [[
        'Invoice ID',
        'Patient',
        'Department',
        'Date',
        'Total',
        'Paid',
        'Due',
        'Method',
        'Status',
      ]],

      body: invoiceRows.length
        ? invoiceRows
        : [[
            '—',
            'No invoice records found',
            '—',
            '—',
            '—',
            '—',
            '—',
            '—',
            '—',
          ]],

      theme: 'striped',

      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8,
      },

      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },

      styles: {
        font: 'helvetica',
        fontSize: 7.5,
        cellPadding: 3.5,
        overflow: 'linebreak',
        lineColor: [226, 232, 240],
      },

      columnStyles: {
        0: { cellWidth: 27 },
        1: { cellWidth: 38 },
        2: { cellWidth: 31 },
        3: { cellWidth: 24 },
        4: { cellWidth: 34, halign: 'right' },
        5: { cellWidth: 34, halign: 'right' },
        6: { cellWidth: 34, halign: 'right' },
        7: { cellWidth: 25 },
        8: { cellWidth: 24 },
      },

      margin: {
        left: 15,
        right: 15,
        bottom: 22,
      },

      didParseCell: (data) => {
        if (
          data.section === 'body' &&
          data.column.index === 8
        ) {
          const status = String(data.cell.raw).toLowerCase();

          if (status === 'paid') {
            data.cell.styles.textColor = [5, 150, 105];
            data.cell.styles.fontStyle = 'bold';
          } else if (status === 'pending') {
            data.cell.styles.textColor = [217, 119, 6];
            data.cell.styles.fontStyle = 'bold';
          } else if (status === 'partially paid') {
            data.cell.styles.textColor = [13, 148, 136];
            data.cell.styles.fontStyle = 'bold';
          } else if (status === 'overdue') {
            data.cell.styles.textColor = [220, 38, 38];
            data.cell.styles.fontStyle = 'bold';
          }
        }
      },
    });


    // ----------------------------------------------
    // FOOTER ON EVERY PAGE
    // ----------------------------------------------

    const pageCount = doc.internal.getNumberOfPages();

    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);

      const pageHeight = doc.internal.pageSize.height;
      const pageWidth = doc.internal.pageSize.width;

      doc.setDrawColor(226, 232, 240);

      doc.line(
        15,
        pageHeight - 15,
        pageWidth - 15,
        pageHeight - 15
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);

      doc.text(
        'MedNexus | Confidential Billing Report',
        15,
        pageHeight - 9
      );

      doc.text(
        `Page ${i} of ${pageCount}`,
        pageWidth - 15,
        pageHeight - 9,
        { align: 'right' }
      );
    }


    // ----------------------------------------------
    // DOWNLOAD PDF
    // ----------------------------------------------

    doc.save(
      `MedNexus_Billing_Report_${dayjs().format('YYYY-MM-DD')}.pdf`
    );
  };


  // --------------------------------------------------
  // PAYMENT HANDLING
  // --------------------------------------------------

  const openRecordPayment = (invoice) => {
    const due = Math.max(
      0,
      Number(invoice.totalAmount) - (Number(invoice.paidAmount) || 0)
    );

    setPaymentTarget(invoice);
    setPayAmount(String(due));
    setPayMethod(invoice.paymentMethod || 'UPI');
  };


  const submitPayment = (e) => {
    e.preventDefault();

    if (!paymentTarget) return;

    const amount = Number(payAmount);

    const due = Math.max(
      0,
      Number(paymentTarget.totalAmount) -
        (Number(paymentTarget.paidAmount) || 0)
    );

    if (!Number.isFinite(amount) || amount <= 0 || amount > due) {
      return;
    }

    recordPayment(paymentTarget.id, amount, payMethod);

    setPaymentTarget(null);
    setPayAmount('');
  };


  // --------------------------------------------------
  // TABLE COLUMNS
  // --------------------------------------------------

  const columns = [
    {
      key: 'id',
      label: 'Invoice ID',
      sortable: true,

      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
            <ReceiptIndianRupee className="w-4 h-4 text-slate-500" />
          </div>

          <span className="font-mono text-[11px] font-bold tracking-tight text-slate-700">
            {row.id}
          </span>
        </div>
      ),
    },

    {
      key: 'patientId',
      label: 'Patient',
      sortable: true,

      sortValue: (row) =>
        getPatientById(row.patientId)?.fullName || row.patientId,

      render: (row) => {
        const patient = getPatientById(row.patientId);

        const patientName = patient?.fullName || row.patientId;

        const initials = String(patientName)
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0])
          .join('')
          .toUpperCase();

        return (
          <div className="flex items-center gap-2.5 min-w-[145px]">
            <div className="w-8 h-8 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center text-[10px] font-bold shrink-0">
              {initials || 'PT'}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">
                {patientName}
              </p>

              <p className="text-[10px] text-slate-400 mt-0.5">
                {row.department || 'General'}
              </p>
            </div>
          </div>
        );
      },
    },

    {
      key: 'invoiceDate',
      label: 'Invoice Date',
      sortable: true,

      render: (row) => (
        <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
          {formatDate(row.invoiceDate)}
        </span>
      ),
    },

    {
      key: 'totalAmount',
      label: 'Invoice Total',
      sortable: true,

      render: (row) => (
        <span className="text-xs font-bold text-slate-900 whitespace-nowrap">
          {formatINR(row.totalAmount)}
        </span>
      ),
    },

    {
      key: 'paidAmount',
      label: 'Payment Progress',

      render: (row) => {
        const total = Number(row.totalAmount) || 0;
        const paid = Number(row.paidAmount) || 0;
        const due = Math.max(0, total - paid);

        const progress = total
          ? Math.min(100, (paid / total) * 100)
          : 0;

        return (
          <div className="min-w-[125px]">
            <div className="flex items-center justify-between gap-2 text-[10px] mb-1.5">
              <span className="font-bold text-emerald-700">
                {formatINR(paid)}
              </span>

              <span className="text-slate-400">
                {Math.round(progress)}%
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            {due > 0 && (
              <p className="text-[10px] text-amber-700 mt-1">
                Due: {formatINR(due)}
              </p>
            )}
          </div>
        );
      },
    },

    {
      key: 'paymentMethod',
      label: 'Method',

      render: (row) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-50 border border-slate-100 text-[10px] font-semibold text-slate-600 whitespace-nowrap">
          {row.paymentMethod || '—'}
        </span>
      ),
    },

    {
      key: 'paymentStatus',
      label: 'Status',
      sortable: true,

      render: (row) => <Badge status={row.paymentStatus} />,
    },

    {
      key: 'actions',
      label: 'Actions',
      align: 'right',

      render: (row) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setPreviewInvoice(row)}
            className="p-2 rounded-lg text-slate-400 hover:text-teal-700 hover:bg-teal-50 transition-all duration-200"
            title="View invoice"
          >
            <Eye className="w-4 h-4" />
          </button>

          {row.paymentStatus !== 'Paid' && (
            <button
              type="button"
              onClick={() => openRecordPayment(row)}
              className="p-2 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-all duration-200"
              title="Record payment"
            >
              <CreditCard className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setEditingInvoice(row);
              setFormOpen(true);
            }}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-all duration-200"
            title="Edit invoice"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
            title="Delete invoice"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];


  // --------------------------------------------------
  // INVOICE PREVIEW DATA
  // --------------------------------------------------

  const previewPatient = previewInvoice
    ? getPatientById(previewInvoice.patientId)
    : null;

  const previewItems = previewInvoice?.items || [];

  const previewTotals = previewInvoice
    ? calculateInvoiceTotals(
        previewItems,
        previewInvoice.taxPercent,
        previewInvoice.discount
      )
    : null;

  const previewDue = previewInvoice
    ? Math.max(
        0,
        Number(previewInvoice.totalAmount) -
          (Number(previewInvoice.paidAmount) || 0)
      )
    : 0;


  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-8"
    >

      {/* PAGE HEADER */}

      <div className="no-print">
        <PageHeader
          title="Billing & Payments"
          subtitle="Manage patient invoices, track collections, and oversee outstanding balances."
          actions={
            <div className="flex flex-wrap items-center gap-2">

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleDownloadReport}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-teal-300 hover:text-teal-700 rounded-xl shadow-sm transition-all duration-300"
              >
                <Download className="w-4 h-4" />
                Download Report
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setEditingInvoice(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-teal-700 rounded-xl shadow-lg shadow-slate-900/10 transition-colors duration-300"
              >
                <Plus className="w-4 h-4" />
                Generate Invoice
              </motion.button>

            </div>
          }
        />
      </div>


      {/* FINANCIAL OVERVIEW */}

      <MotionSection className="no-print space-y-3">

        <SectionHeading
          eyebrow="Financial overview"
          title="Revenue at a glance"
          description="A consolidated view of billing performance and payment collections."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

          <KpiCard
            title="Total Revenue Billed"
            value={formatINR(kpis.totalRevenue)}
            change={`${invoices.length} invoices`}
            comparison="Gross hospital billing"
            trend="up"
            icon={ReceiptIndianRupee}
            accentColor="navy"
          />

          <KpiCard
            title="Payments Collected"
            value={formatINR(kpis.paidAmount)}
            change={`${kpis.collectionRate}% collected`}
            comparison="Settled receipts"
            trend="up"
            icon={CheckCircle2}
            accentColor="emerald"
          />

          <KpiCard
            title="Outstanding Balance"
            value={formatINR(kpis.pendingPayments)}
            change="Receivables"
            comparison="Awaiting settlement"
            trend={kpis.pendingPayments > 0 ? 'down' : 'up'}
            icon={Clock}
            accentColor="amber"
          />

          <KpiCard
            title="Today's Collections"
            value={formatINR(kpis.todaysCollections)}
            change="Today's activity"
            comparison="Payments received today"
            trend="up"
            icon={Wallet}
            accentColor="teal"
          />

        </div>
      </MotionSection>


      {/* COLLECTION PERFORMANCE */}

      <MotionSection className="no-print">
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-teal-50/70 blur-3xl pointer-events-none" />

          <div className="relative p-5 sm:p-6">

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-teal-50 flex items-center justify-center">
                    <TrendingUp className="w-3.5 h-3.5 text-teal-700" />
                  </div>

                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal-700">
                    Collection performance
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  {kpis.collectionRate}% of billed revenue collected
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  Total payments received against generated invoices.
                </p>
              </div>

              <div className="sm:text-right">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Remaining receivables
                </p>

                <p className="text-xl font-bold tracking-tight text-amber-700 mt-1">
                  {formatINR(kpis.pendingPayments)}
                </p>
              </div>

            </div>

            <div className="mt-6">

              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${kpis.collectionRate}%` }}
                  transition={{ duration: 1.1, ease: EASE }}
                  className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-400"
                />
              </div>

              <div className="flex justify-between items-center mt-2.5">
                <span className="text-[10px] font-medium text-slate-400">
                  Collected: {formatINR(kpis.paidAmount)}
                </span>

                <span className="text-[10px] font-medium text-slate-400">
                  Billed: {formatINR(kpis.totalRevenue)}
                </span>
              </div>

            </div>
          </div>
        </div>
      </MotionSection>


      {/* INVOICE MANAGEMENT */}

      <MotionSection className="no-print space-y-4">

        <SectionHeading
          eyebrow="Transaction management"
          title="Invoice records"
          description="Search, review, and manage every patient billing transaction."
          action={
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-semibold text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {filteredInvoices.length} records found
            </div>
          }
        />


        {/* FILTER BAR */}

        <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm">

          <div className="flex flex-col xl:flex-row gap-3">

            <div className="relative flex-1">

              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search invoice ID, patient name or department..."
                className="w-full pl-10 pr-10 py-3 text-xs font-medium text-slate-800 placeholder:text-slate-400 bg-slate-50/80 border border-slate-200 rounded-xl outline-none transition-all duration-200 focus:bg-white focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

            </div>


            <div className="flex flex-col sm:flex-row gap-2">

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="min-w-[165px] px-3.5 py-3 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl outline-none cursor-pointer hover:border-slate-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition-all"
              >
                <option value="All">All payment statuses</option>
                <option value="Paid">Paid</option>
                <option value="Partially Paid">Partially Paid</option>
                <option value="Pending">Pending</option>
                <option value="Overdue">Overdue</option>
              </select>

              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="min-w-[165px] px-3.5 py-3 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl outline-none cursor-pointer hover:border-slate-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition-all"
              >
                <option value="All">All payment methods</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>

            </div>
          </div>


          {/* ACTIVE FILTERS */}

          <AnimatePresence>
            {hasActiveFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-slate-100">

                  <div className="flex items-center gap-2 text-[10px] text-slate-500">
                    <span className="font-semibold text-slate-700">
                      Active filters
                    </span>

                    {statusFilter !== 'All' && (
                      <span className="px-2 py-1 rounded-md bg-teal-50 text-teal-700 font-semibold">
                        {statusFilter}
                      </span>
                    )}

                    {methodFilter !== 'All' && (
                      <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600 font-semibold">
                        {methodFilter}
                      </span>
                    )}

                    {search && (
                      <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600 font-semibold">
                        Search: {search}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-[10px] font-bold text-teal-700 hover:text-teal-900 transition-colors"
                  >
                    Clear all filters
                  </button>

                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>


        {/* DATA TABLE */}

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">

          {filteredInvoices.length > 0 ? (
            <DataTable
              columns={columns}
              data={filteredInvoices}
              pageSize={8}
              onRowClick={(row) => setPreviewInvoice(row)}
            />
          ) : (
            <EmptyState
              title={
                hasActiveFilters
                  ? 'No matching invoices'
                  : 'No invoices available'
              }
              description={
                hasActiveFilters
                  ? 'Try adjusting your search or filters to find the invoice you are looking for.'
                  : 'Generate your first invoice to start managing patient billing records.'
              }
            />
          )}

        </div>

      </MotionSection>


      {/* RECORD PAYMENT MODAL */}

      <Modal
        isOpen={Boolean(paymentTarget)}
        onClose={() => setPaymentTarget(null)}
        title={`Record Payment · ${paymentTarget?.id || ''}`}
        subtitle={`Outstanding balance: ${formatINR(
          Math.max(
            0,
            (Number(paymentTarget?.totalAmount) || 0) -
              (Number(paymentTarget?.paidAmount) || 0)
          )
        )}`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setPaymentTarget(null)}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="record-payment-form"
              disabled={
                !payAmount ||
                Number(payAmount) <= 0 ||
                Number(payAmount) >
                  Math.max(
                    0,
                    (Number(paymentTarget?.totalAmount) || 0) -
                      (Number(paymentTarget?.paidAmount) || 0)
                  )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-xl shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Confirm Payment
            </button>
          </>
        }
      >

        <form
          id="record-payment-form"
          onSubmit={submitPayment}
          className="space-y-5"
        >

          <div className="rounded-xl bg-teal-50/70 border border-teal-100 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
              Outstanding amount
            </p>

            <p className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
              {formatINR(
                Math.max(
                  0,
                  (Number(paymentTarget?.totalAmount) || 0) -
                    (Number(paymentTarget?.paidAmount) || 0)
                )
              )}
            </p>
          </div>


          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Amount received
            </label>

            <div className="relative">
              <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />

              <input
                type="number"
                min="1"
                max={Math.max(
                  0,
                  (Number(paymentTarget?.totalAmount) || 0) -
                    (Number(paymentTarget?.paidAmount) || 0)
                )}
                step="0.01"
                required
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder="Enter payment amount"
                className="w-full pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 border border-slate-200 rounded-xl outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition-all"
              />
            </div>

            <p className="text-[10px] text-slate-400 mt-1.5">
              Enter an amount up to the outstanding balance.
            </p>
          </div>


          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Payment method
            </label>

            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value)}
              className="w-full px-3.5 py-3 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition-all"
            >
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>

        </form>
      </Modal>


      {/* INVOICE PREVIEW MODAL */}

      {previewInvoice && (
        <Modal
          isOpen={Boolean(previewInvoice)}
          onClose={() => setPreviewInvoice(null)}
          title={`Invoice · ${previewInvoice.id}`}
          subtitle="Review the billing details before printing."
          size="lg"
          footer={
            <>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-teal-700 rounded-xl transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Invoice
              </button>

              <button
                type="button"
                onClick={() => setPreviewInvoice(null)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Close
              </button>
            </>
          }
        >

          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white text-xs print-container">

            {/* INVOICE HEADER */}

            <div className="p-5 sm:p-7 bg-slate-50/80 border-b border-slate-200">

              <div className="flex flex-col sm:flex-row justify-between gap-5">

                <div className="flex gap-3">

                  <div className="w-11 h-11 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                    <ReceiptIndianRupee className="w-5 h-5 text-white" />
                  </div>

                  <div>
                    <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                      {settings?.hospitalName || 'Hospital'}
                    </h2>

                    <p className="text-slate-500 mt-1 max-w-xs leading-relaxed">
                      {settings?.address || 'Hospital address'}
                    </p>

                    <p className="text-slate-500 mt-1">
                      Phone: {settings?.phone || '—'}
                    </p>

                    <p className="text-slate-500">
                      GSTIN: {settings?.gstin || '—'}
                    </p>
                  </div>

                </div>


                <div className="sm:text-right">

                  <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-teal-700">
                    Tax invoice
                  </p>

                  <p className="font-mono text-base font-bold text-slate-900 mt-1">
                    {previewInvoice.id}
                  </p>

                  <p className="text-slate-500 mt-1">
                    Issued on {formatDate(previewInvoice.invoiceDate)}
                  </p>

                  <div className="mt-2 sm:flex sm:justify-end">
                    <Badge status={previewInvoice.paymentStatus} />
                  </div>

                </div>

              </div>
            </div>


            {/* PATIENT INFORMATION */}

            <div className="p-5 sm:p-7">

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div className="p-4 rounded-xl border border-slate-200 bg-white">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Billed to
                  </p>

                  <p className="text-sm font-bold text-slate-900 mt-2">
                    {previewPatient?.fullName || previewInvoice.patientId}
                  </p>

                  <p className="text-slate-500 mt-1">
                    Patient ID: {previewInvoice.patientId}
                  </p>

                  <p className="text-slate-500 mt-0.5">
                    Phone: {previewPatient?.phone || '—'}
                  </p>
                </div>


                <div className="p-4 rounded-xl border border-slate-200 bg-white">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Billing details
                  </p>

                  <p className="text-sm font-bold text-slate-900 mt-2">
                    {previewInvoice.department || 'General'}
                  </p>

                  <p className="text-slate-500 mt-1">
                    Department
                  </p>

                  <p className="text-slate-500 mt-0.5">
                    Payment mode: {previewInvoice.paymentMethod || '—'}
                  </p>
                </div>

              </div>


              {/* ITEMIZED TABLE */}

              <div className="mt-7">

                <div className="mb-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-teal-700">
                    Invoice breakdown
                  </p>

                  <h3 className="text-sm font-bold text-slate-900 mt-1">
                    Services and charges
                  </h3>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left border-collapse">

                    <thead>
                      <tr className="border-y border-slate-200 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-3 font-bold">Category</th>
                        <th className="py-3 px-3 font-bold">Description</th>
                        <th className="py-3 px-3 text-right font-bold">Qty</th>
                        <th className="py-3 px-3 text-right font-bold">Unit price</th>
                        <th className="py-3 px-3 text-right font-bold">Amount</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">

                      {previewItems.map((item, index) => (
                        <tr key={index}>

                          <td className="py-3 px-3 text-slate-500">
                            {item.category}
                          </td>

                          <td className="py-3 px-3 font-semibold text-slate-800">
                            {item.description}
                          </td>

                          <td className="py-3 px-3 text-right text-slate-600">
                            {item.quantity}
                          </td>

                          <td className="py-3 px-3 text-right text-slate-600 whitespace-nowrap">
                            {formatINR(item.unitPrice)}
                          </td>

                          <td className="py-3 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                            {formatINR(
                              Number(item.quantity) * Number(item.unitPrice)
                            )}
                          </td>

                        </tr>
                      ))}

                      {previewItems.length === 0 && (
                        <tr>
                          <td colSpan="5" className="py-8 text-center text-slate-400">
                            No invoice items available.
                          </td>
                        </tr>
                      )}

                    </tbody>
                  </table>
                </div>

              </div>


              {/* TOTALS */}

              <div className="flex justify-end mt-6">

                <div className="w-full sm:w-72 space-y-3">

                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-800">
                      {formatINR(previewTotals?.subtotal || 0)}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-500">
                    <span>Tax ({previewInvoice.taxPercent || 0}%)</span>
                    <span className="font-semibold text-slate-800">
                      {formatINR(previewTotals?.taxAmount || 0)}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-500">
                    <span>Discount</span>
                    <span className="font-semibold text-slate-800">
                      − {formatINR(previewTotals?.discountVal || 0)}
                    </span>
                  </div>

                  <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
                    <span className="font-bold text-slate-900">
                      Total amount
                    </span>

                    <span className="text-lg font-bold tracking-tight text-slate-900">
                      {formatINR(previewInvoice.totalAmount)}
                    </span>
                  </div>

                  <div className="flex justify-between text-emerald-700">
                    <span>Amount paid</span>
                    <span className="font-bold">
                      {formatINR(previewInvoice.paidAmount)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center bg-amber-50 border border-amber-100 rounded-xl p-3">
                    <span className="font-bold text-amber-800">
                      Balance due
                    </span>

                    <span className="text-base font-bold text-amber-800">
                      {formatINR(previewDue)}
                    </span>
                  </div>

                </div>

              </div>


              {/* FOOTER */}

              <div className="mt-8 pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-between gap-2 text-[10px] text-slate-400">

                <p>
                  Thank you for choosing {settings?.hospitalName || 'our hospital'}.
                </p>

                <p>
                  Computer-generated invoice.
                </p>

              </div>

            </div>
          </div>

        </Modal>
      )}


      {/* PRINT-ONLY INVOICE */}

      {previewInvoice && (
        <div className="hidden print-only p-8 space-y-6 text-xs">

          <div className="flex justify-between border-b border-slate-300 pb-4">

            <div>
              <h1 className="text-xl font-bold">
                {settings?.hospitalName || 'Hospital'}
              </h1>

              <p>{settings?.address || ''}</p>

              <p>
                Tel: {settings?.phone || '—'} |
                GSTIN: {settings?.gstin || '—'}
              </p>
            </div>

            <div className="text-right">
              <h2 className="text-base font-bold">TAX INVOICE</h2>
              <p>Invoice No: {previewInvoice.id}</p>
              <p>Date: {formatDate(previewInvoice.invoiceDate)}</p>
            </div>

          </div>


          <div>
            <p>
              <strong>Patient:</strong>{' '}
              {previewPatient?.fullName || previewInvoice.patientId}
              {' '}({previewInvoice.patientId})
            </p>

            <p>
              <strong>Department:</strong> {previewInvoice.department}
              {' '}| <strong>Status:</strong> {previewInvoice.paymentStatus}
            </p>
          </div>


          <table className="w-full border-collapse border border-slate-300">

            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 p-2 text-left">
                  Service
                </th>

                <th className="border border-slate-300 p-2 text-right">
                  Qty
                </th>

                <th className="border border-slate-300 p-2 text-right">
                  Rate
                </th>

                <th className="border border-slate-300 p-2 text-right">
                  Total
                </th>
              </tr>
            </thead>

            <tbody>
              {previewItems.map((item, index) => (
                <tr key={index}>

                  <td className="border border-slate-300 p-2">
                    {item.category} — {item.description}
                  </td>

                  <td className="border border-slate-300 p-2 text-right">
                    {item.quantity}
                  </td>

                  <td className="border border-slate-300 p-2 text-right">
                    {formatINR(item.unitPrice)}
                  </td>

                  <td className="border border-slate-300 p-2 text-right">
                    {formatINR(
                      Number(item.quantity) * Number(item.unitPrice)
                    )}
                  </td>

                </tr>
              ))}
            </tbody>

          </table>


          <div className="text-right space-y-1">
            <p>Total Payable: {formatINR(previewInvoice.totalAmount)}</p>

            <p>Paid Amount: {formatINR(previewInvoice.paidAmount)}</p>

            <p className="font-bold">
              Balance Due: {formatINR(previewDue)}
            </p>
          </div>

        </div>
      )}


      {/* CREATE / EDIT INVOICE */}

      <InvoiceFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingInvoice(null);
        }}
        initialData={editingInvoice}
      />


      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteInvoice(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        title="Delete Invoice"
        message={`Are you sure you want to delete invoice ${deleteTarget?.id}? This action will permanently remove the billing record from local state.`}
        confirmLabel="Delete Invoice"
      />

    </motion.div>
  );
}