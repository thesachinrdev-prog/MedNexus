import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  ReceiptIndianRupee,
  Plus,
  Search,
  CreditCard,
  Printer,
  Download,
  Wallet,
  Clock,
  CheckCircle2,
  Stethoscope,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Avatar from '../../../components/common/Avatar';
import Modal from '../../../components/common/Modal';
import InvoiceFormModal from '../../../components/forms/InvoiceFormModal';
import { formatDate, formatINR } from '../../../utils/formatters';
import { DeskPage, DeskStatCard } from '../components/FrontDeskUI';

const PAYMENT_METHODS = ['UPI', 'Card', 'Cash', 'NEFT / Bank Transfer', 'Insurance'];

export default function ReceptionistBillingPage() {
  const {
    settings,
    invoices,
    patients,
    doctors,
    getPatientById,
    createInvoice,
    recordPayment,
    addToast,
  } = useHospital();

  const today = dayjs().format('YYYY-MM-DD');
  const [searchParams] = useSearchParams();
  const requestedStatus = searchParams.get('status');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(requestedStatus || 'All');

  useEffect(() => {
    setStatusFilter(requestedStatus || 'All');
  }, [requestedStatus]);

  // Standard itemized modal
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  // Quick Registration & Consultation Bill Modal
  const [quickBillOpen, setQuickBillOpen] = useState(false);
  const [qbPatientId, setQbPatientId] = useState(patients[0]?.id || '');
  const [qbDoctorId, setQbDoctorId] = useState(doctors[0]?.id || '');
  const [qbIncludeReg, setQbIncludeReg] = useState(true);
  const [qbIncludeConsult, setQbIncludeConsult] = useState(true);
  const [qbPayNow, setQbPayNow] = useState(true);
  const [qbMethod, setQbMethod] = useState('UPI');

  // Collect Payment Modal
  const [payTarget, setPayTarget] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');

  // Receipt Preview Modal
  const [receiptInvoice, setReceiptInvoice] = useState(null);

  const kpis = useMemo(() => {
    const totalBilled = invoices.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
    const totalCollected = invoices.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
    const outstanding = Math.max(0, totalBilled - totalCollected);
    const paidCount = invoices.filter((i) => i.paymentStatus === 'Paid').length;
    const pendingCount = invoices.filter((i) => i.paymentStatus !== 'Paid').length;
    return { totalCollected, outstanding, paidCount, pendingCount };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      const pat = getPatientById(inv.patientId);
      const matchesSearch =
        !q ||
        inv.id.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        (pat?.id || '').toLowerCase().includes(q) ||
        inv.department.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || inv.paymentStatus === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [invoices, search, statusFilter, getPatientById]);

  const selectedQuickDoc = doctors.find((d) => d.id === qbDoctorId) || doctors[0];
  const regFee = Number(settings.consultationSettings?.opRegistrationFee) || 250;
  const quickTotal =
    (qbIncludeReg ? regFee : 0) +
    (qbIncludeConsult ? Number(selectedQuickDoc?.consultationFee) || 0 : 0);

  const handleQuickBillSubmit = (e) => {
    e.preventDefault();
    if (!qbPatientId || quickTotal <= 0) return;
    const items = [];
    if (qbIncludeReg) {
      items.push({ description: 'OP Registration Fee', quantity: 1, unitPrice: regFee });
    }
    if (qbIncludeConsult && selectedQuickDoc) {
      items.push({
        description: `Consultation · ${selectedQuickDoc.name}`,
        quantity: 1,
        unitPrice: Number(selectedQuickDoc.consultationFee) || 0,
      });
    }

    const created = createInvoice({
      patientId: qbPatientId,
      department: selectedQuickDoc?.department || 'General Medicine',
      invoiceDate: today,
      dueDate: today,
      taxPercent: 0,
      discount: 0,
      paidAmount: qbPayNow ? quickTotal : 0,
      paymentMethod: qbPayNow ? qbMethod : 'Pending',
      items,
    });

    if (created) {
      setQuickBillOpen(false);
      setReceiptInvoice(created);
    }
  };

  const openCollectPayment = (inv) => {
    const balance = Math.max(
      0,
      (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0)
    );
    setPayTarget(inv);
    setPayAmount(String(balance));
    setPayMethod(inv.paymentMethod && inv.paymentMethod !== 'Pending' ? inv.paymentMethod : 'UPI');
  };

  const handleCollectPayment = (e) => {
    e.preventDefault();
    if (!payTarget) return;
    recordPayment(payTarget.id, Number(payAmount), payMethod);
    setPayTarget(null);
  };

  const handleDownloadPDF = (inv) => {
    const pat = getPatientById(inv.patientId);
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
    pdf.setFontSize(15);
    pdf.setTextColor(20, 43, 59);
    pdf.text(settings.hospitalName || 'MedNexus Medical Centre', 40, 46);
    pdf.setFontSize(10);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`Receipt / Invoice ${inv.id} · ${formatDate(inv.invoiceDate)}`, 40, 64);
    pdf.text(
      `Patient: ${pat?.fullName || inv.patientId} (${inv.patientId}) · Dept: ${inv.department}`,
      40,
      82
    );

    autoTable(pdf, {
      startY: 100,
      head: [['Description', 'Qty', 'Unit Price', 'Amount']],
      body: (inv.items || []).map((it) => [
        it.description,
        String(it.quantity),
        `INR ${Number(it.unitPrice).toLocaleString('en-IN')}`,
        `INR ${(Number(it.quantity) * Number(it.unitPrice)).toLocaleString('en-IN')}`,
      ]),
      styles: { fontSize: 9.5 },
      headStyles: { fillColor: [20, 127, 128] },
    });

    const finalY = pdf.lastAutoTable.finalY + 24;
    pdf.setFontSize(11);
    pdf.setTextColor(20, 43, 59);
    pdf.text(`Total: INR ${Number(inv.totalAmount).toLocaleString('en-IN')}`, 40, finalY);
    pdf.text(`Paid: INR ${Number(inv.paidAmount).toLocaleString('en-IN')}`, 220, finalY);
    pdf.text(`Status: ${inv.paymentStatus} (${inv.paymentMethod})`, 380, finalY);

    pdf.save(`${inv.id}-receipt.pdf`);
    addToast(`Receipt ${inv.id} exported to PDF.`, 'success', 'PDF Downloaded');
  };

  const columns = [
    {
      key: 'id',
      label: 'Invoice ID',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-[11.5px] font-semibold px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#E5EDF1] text-[#172B3A]">
          {r.id}
        </span>
      ),
    },
    {
      key: 'patientId',
      label: 'Patient',
      sortable: true,
      sortValue: (r) => getPatientById(r.patientId)?.fullName || r.patientId,
      render: (r) => {
        const pat = getPatientById(r.patientId);
        return (
          <div className="flex items-center gap-2.5 min-w-[160px]">
            <Avatar name={pat?.fullName || r.patientId} size="xs" />
            <div>
              <p className="text-[12.5px] font-semibold text-[#172B3A]">
                {pat?.fullName || r.patientId}
              </p>
              <p className="text-[11px] text-[#64748B]">{r.department}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'invoiceDate',
      label: 'Date',
      sortable: true,
      render: (r) => <span className="text-[12px] tabular-nums">{formatDate(r.invoiceDate)}</span>,
    },
    {
      key: 'totalAmount',
      label: 'Total',
      sortable: true,
      render: (r) => (
        <span className="text-[12.5px] font-semibold text-[#172B3A] tabular-nums">
          {formatINR(r.totalAmount)}
        </span>
      ),
    },
    {
      key: 'paidAmount',
      label: 'Balance Due',
      render: (r) => {
        const due = Math.max(0, (Number(r.totalAmount) || 0) - (Number(r.paidAmount) || 0));
        return (
          <span
            className={`text-[12.5px] font-semibold tabular-nums ${
              due > 0 ? 'text-[#B45309]' : 'text-[#159B70]'
            }`}
          >
            {formatINR(due)}
          </span>
        );
      },
    },
    {
      key: 'paymentStatus',
      label: 'Status',
      sortable: true,
      render: (r) => <Badge status={r.paymentStatus} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => {
        const due = Math.max(0, (Number(r.totalAmount) || 0) - (Number(r.paidAmount) || 0));
        return (
          <div
            className="flex items-center justify-end gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {due > 0 && (
              <button
                type="button"
                onClick={() => openCollectPayment(r)}
                className="h-8 px-2.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[11.5px] font-semibold inline-flex items-center gap-1"
              >
                <CreditCard className="w-3.5 h-3.5" />
                Collect
              </button>
            )}
            <button
              type="button"
              onClick={() => setReceiptInvoice(r)}
              className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] hover:bg-[#F8FAFC] text-[11.5px] font-medium text-[#172B3A] inline-flex items-center gap-1"
            >
              <Printer className="w-3.5 h-3.5 text-[#64748B]" />
              Receipt
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <DeskPage>
      <PageHeader
        title="Billing & Payments"
        subtitle="Collect registration and consultation fees, settle partial balances, and issue receipts."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setInvoiceModalOpen(true)}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[12.5px] font-medium text-[#172B3A]"
            >
              <Plus className="w-3.5 h-3.5 text-[#147F80]" />
              Custom Invoice
            </button>
            <button
              type="button"
              onClick={() => setQuickBillOpen(true)}
              className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
            >
              <Stethoscope className="w-3.5 h-3.5" />
              Registration & Consult Bill
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <DeskStatCard
          label="Total Collected"
          value={formatINR(kpis.totalCollected)}
          icon={Wallet}
          tone="emerald"
        />
        <DeskStatCard
          label="Outstanding Balance"
          value={formatINR(kpis.outstanding)}
          icon={Clock}
          tone="amber"
        />
        <DeskStatCard
          label="Paid Invoices"
          value={kpis.paidCount}
          icon={CheckCircle2}
          tone="teal"
        />
        <DeskStatCard
          label="Open / Partial"
          value={kpis.pendingCount}
          icon={ReceiptIndianRupee}
          tone="blue"
        />
      </div>

      <div className="rounded-xl border border-[#E5EDF1] bg-white p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice ID, patient name, MRN, or department..."
            className="w-full h-9 pl-9 pr-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white focus:outline-none focus:border-[#147F80]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 px-3 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
        >
          <option value="All">All Payment Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Partially Paid">Partially Paid</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={filteredInvoices}
        pageSize={8}
        onRowClick={(r) => setReceiptInvoice(r)}
      />

      {/* Quick Registration & Consultation Bill Modal */}
      <Modal
        isOpen={quickBillOpen}
        onClose={() => setQuickBillOpen(false)}
        title="Registration & Consultation Fee Billing"
        subtitle="Fast front-desk checkout for OP registration and doctor consultation charges."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setQuickBillOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px] font-medium text-[#64748B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="quick-bill-form"
              disabled={quickTotal <= 0}
              className="h-9 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold disabled:opacity-50"
            >
              {qbPayNow ? `Collect ${formatINR(quickTotal)} & Issue Receipt` : 'Generate Invoice'}
            </button>
          </>
        }
      >
        <form id="quick-bill-form" onSubmit={handleQuickBillSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Patient
              </label>
              <select
                value={qbPatientId}
                onChange={(e) => setQbPatientId(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Consulting Doctor
              </label>
              <select
                value={qbDoctorId}
                onChange={(e) => setQbDoctorId(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({formatINR(d.consultationFee)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center justify-between p-3 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] cursor-pointer">
              <span className="flex items-center gap-2 text-[12.5px] font-medium text-[#172B3A]">
                <input
                  type="checkbox"
                  checked={qbIncludeReg}
                  onChange={(e) => setQbIncludeReg(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD5E1] text-[#147F80]"
                />
                OP Registration Fee
              </span>
              <span className="font-semibold text-[12.5px] tabular-nums">{formatINR(regFee)}</span>
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] cursor-pointer">
              <span className="flex items-center gap-2 text-[12.5px] font-medium text-[#172B3A]">
                <input
                  type="checkbox"
                  checked={qbIncludeConsult}
                  onChange={(e) => setQbIncludeConsult(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD5E1] text-[#147F80]"
                />
                Doctor Consultation ({selectedQuickDoc?.name})
              </span>
              <span className="font-semibold text-[12.5px] tabular-nums">
                {formatINR(selectedQuickDoc?.consultationFee || 0)}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center pt-2 border-t border-[#F1F5F9]">
            <label className="flex items-center gap-2 text-[12.5px] font-medium text-[#172B3A] cursor-pointer">
              <input
                type="checkbox"
                checked={qbPayNow}
                onChange={(e) => setQbPayNow(e.target.checked)}
                className="w-4 h-4 rounded border-[#CBD5E1] text-[#147F80]"
              />
              Mark paid immediately
            </label>

            {qbPayNow && (
              <select
                value={qbMethod}
                onChange={(e) => setQbMethod(e.target.value)}
                className="h-9 px-3 text-[12.5px] border border-[#E5EDF1] rounded-lg bg-white"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            )}
          </div>
        </form>
      </Modal>

      {/* Collect Payment Modal */}
      <Modal
        isOpen={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title={payTarget ? `Collect Payment · ${payTarget.id}` : ''}
        subtitle="Record full or partial payment against invoice balance."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setPayTarget(null)}
              className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="collect-pay-form"
              className="h-9 px-4 rounded-lg bg-[#147F80] text-white text-[12.5px] font-semibold"
            >
              Confirm Payment
            </button>
          </>
        }
      >
        {payTarget && (
          <form id="collect-pay-form" onSubmit={handleCollectPayment} className="space-y-4">
            <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] text-[12.5px] flex justify-between">
              <span className="text-[#64748B]">Outstanding Balance</span>
              <strong className="text-[#172B3A] tabular-nums">
                {formatINR(
                  Math.max(
                    0,
                    (Number(payTarget.totalAmount) || 0) -
                      (Number(payTarget.paidAmount) || 0)
                  )
                )}
              </strong>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Amount Received (INR)
              </label>
              <input
                type="number"
                min="1"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Payment Mode
              </label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </form>
        )}
      </Modal>

      {/* Receipt Preview Modal */}
      <Modal
        isOpen={Boolean(receiptInvoice)}
        onClose={() => setReceiptInvoice(null)}
        title={receiptInvoice ? `Payment Receipt · ${receiptInvoice.id}` : ''}
        subtitle="Printable and downloadable front-desk receipt"
        size="md"
        footer={
          receiptInvoice && (
            <>
              <button
                type="button"
                onClick={() => handleDownloadPDF(receiptInvoice)}
                className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px] font-medium inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-9 px-4 rounded-lg bg-[#147F80] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Receipt
              </button>
            </>
          )
        }
      >
        {receiptInvoice && (() => {
          const pat = getPatientById(receiptInvoice.patientId);
          return (
            <div className="print-container rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-5 space-y-4 text-[12.5px]">
              <div className="flex items-start justify-between border-b border-[#E5EDF1] pb-3">
                <div>
                  <p className="text-[14px] font-bold text-[#172B3A]">
                    {settings.hospitalName}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    {pat?.fullName || receiptInvoice.patientId} ({receiptInvoice.patientId}) ·{' '}
                    {receiptInvoice.department}
                  </p>
                </div>
                <Badge status={receiptInvoice.paymentStatus} />
              </div>

              <div className="space-y-2">
                {(receiptInvoice.items || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-1.5 border-b border-[#E5EDF1]/70 last:border-0"
                  >
                    <span className="text-[#172B3A]">
                      {item.description} × {item.quantity}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatINR(Number(item.quantity) * Number(item.unitPrice))}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-[#E5EDF1] grid grid-cols-3 gap-2 text-[12px]">
                <div>
                  <p className="text-[#64748B]">Total</p>
                  <p className="font-bold text-[#172B3A] tabular-nums">
                    {formatINR(receiptInvoice.totalAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B]">Paid ({receiptInvoice.paymentMethod})</p>
                  <p className="font-bold text-[#159B70] tabular-nums">
                    {formatINR(receiptInvoice.paidAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B]">Balance</p>
                  <p className="font-bold text-[#B45309] tabular-nums">
                    {formatINR(
                      Math.max(
                        0,
                        (Number(receiptInvoice.totalAmount) || 0) -
                          (Number(receiptInvoice.paidAmount) || 0)
                      )
                    )}
                  </p>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>

      <InvoiceFormModal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
      />
    </DeskPage>
  );
}
