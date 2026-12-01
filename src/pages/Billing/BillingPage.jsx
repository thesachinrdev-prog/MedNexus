import React, { useState, useMemo } from 'react';
import dayjs from 'dayjs';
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
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import InvoiceFormModal from '../../components/forms/InvoiceFormModal';
import { calculateInvoiceTotals, formatDate, formatINR } from '../../utils/formatters';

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

  const kpis = useMemo(() => {
    const totalRevenue = invoices.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
    const paidAmount = invoices.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
    const pendingPayments = Math.max(0, totalRevenue - paidAmount);
    const todaysCollections = invoices
      .filter((i) => i.invoiceDate === today)
      .reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
    return { totalRevenue, paidAmount, pendingPayments, todaysCollections };
  }, [invoices, today]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      const pat = getPatientById(inv.patientId);
      const matchesSearch =
        !q ||
        inv.id.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        inv.department.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || inv.paymentStatus === statusFilter;
      const matchesMethod = methodFilter === 'All' || inv.paymentMethod === methodFilter;
      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [invoices, search, statusFilter, methodFilter, getPatientById]);

  const openRecordPayment = (inv) => {
    const due = Math.max(0, inv.totalAmount - (Number(inv.paidAmount) || 0));
    setPaymentTarget(inv);
    setPayAmount(String(due));
    setPayMethod(inv.paymentMethod || 'UPI');
  };

  const submitPayment = (e) => {
    e.preventDefault();
    if (!paymentTarget) return;
    recordPayment(paymentTarget.id, Number(payAmount) || 0, payMethod);
    setPaymentTarget(null);
  };

  const columns = [
    {
      key: 'id',
      label: 'Invoice ID',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-semibold bg-slate-100 px-2 py-0.5 rounded">{r.id}</span>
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
          <div>
            <p className="text-xs font-semibold text-ink-primary">{pat?.fullName || r.patientId}</p>
            <p className="text-[11px] text-slate-500">{r.department}</p>
          </div>
        );
      },
    },
    {
      key: 'invoiceDate',
      label: 'Date',
      sortable: true,
      render: (r) => <span className="text-xs text-slate-600">{formatDate(r.invoiceDate)}</span>,
    },
    {
      key: 'totalAmount',
      label: 'Total Amount',
      sortable: true,
      render: (r) => <span className="text-xs font-bold text-ink-primary">{formatINR(r.totalAmount)}</span>,
    },
    {
      key: 'paidAmount',
      label: 'Paid / Due',
      render: (r) => {
        const due = Math.max(0, r.totalAmount - (Number(r.paidAmount) || 0));
        return (
          <div className="text-xs">
            <span className="text-emerald-700 font-semibold">{formatINR(r.paidAmount)}</span>
            {due > 0 && <p className="text-[11px] text-amber-700">Due: {formatINR(due)}</p>}
          </div>
        );
      },
    },
    {
      key: 'paymentMethod',
      label: 'Method',
      render: (r) => <span className="text-xs text-slate-600">{r.paymentMethod}</span>,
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
      render: (r) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setPreviewInvoice(r)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50"
            title="View & Print Invoice"
          >
            <Eye className="w-4 h-4" />
          </button>
          {r.paymentStatus !== 'Paid' && (
            <button
              type="button"
              onClick={() => openRecordPayment(r)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50"
              title="Record Payment"
            >
              <CreditCard className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditingInvoice(r);
              setFormOpen(true);
            }}
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50"
            title="Edit Invoice"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
            title="Delete Invoice"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const previewPatient = previewInvoice ? getPatientById(previewInvoice.patientId) : null;
  const previewTotals = previewInvoice
    ? calculateInvoiceTotals(previewInvoice.items, previewInvoice.taxPercent, previewInvoice.discount)
    : null;

  return (
    <div className="space-y-5">
      <div className="no-print space-y-5">
        <PageHeader
          title="Billing & Payments"
          subtitle="Generate itemized patient bills, collect multi-mode payments, and print GST invoices."
          actions={
            <button
              type="button"
              onClick={() => {
                setEditingInvoice(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Generate Invoice
            </button>
          }
        />

        {/* 4 Billing KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Total Revenue Billed"
            value={formatINR(kpis.totalRevenue)}
            change={`${invoices.length} invoices`}
            comparison="gross hospital billing"
            trend="up"
            icon={ReceiptIndianRupee}
            accentColor="navy"
          />
          <KpiCard
            title="Paid Amount"
            value={formatINR(kpis.paidAmount)}
            change={`${kpis.totalRevenue ? Math.round((kpis.paidAmount / kpis.totalRevenue) * 100) : 0}% collected`}
            comparison="settled receipts"
            trend="up"
            icon={CheckCircle2}
            accentColor="emerald"
          />
          <KpiCard
            title="Pending Payments"
            value={formatINR(kpis.pendingPayments)}
            change="Receivables"
            comparison="awaiting settlement"
            trend={kpis.pendingPayments > 0 ? 'down' : 'up'}
            icon={Clock}
            accentColor="amber"
          />
          <KpiCard
            title="Today's Collections"
            value={formatINR(kpis.todaysCollections)}
            change="Daily Desk"
            comparison="collected today"
            trend="up"
            icon={Wallet}
            accentColor="teal"
          />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-card flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by invoice ID, patient name, or department..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50/70 focus:bg-white focus:outline-none focus:border-teal-600"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
            >
              <option value="All">All Payment Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Pending">Pending</option>
            </select>

            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
            >
              <option value="All">All Payment Methods</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredInvoices}
          pageSize={8}
          onRowClick={(r) => setPreviewInvoice(r)}
        />
      </div>

      {/* Record Payment Modal */}
      <Modal
        isOpen={Boolean(paymentTarget)}
        onClose={() => setPaymentTarget(null)}
        title={`Record Payment · ${paymentTarget?.id || ''}`}
        subtitle={`Outstanding balance: ${formatINR(
          Math.max(0, (paymentTarget?.totalAmount || 0) - (paymentTarget?.paidAmount || 0))
        )}`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setPaymentTarget(null)}
              className="px-3.5 py-2 text-xs font-medium border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="record-payment-form"
              className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
            >
              Confirm Payment
            </button>
          </>
        }
      >
        <form id="record-payment-form" onSubmit={submitPayment} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Amount Received (₹)</label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                min="1"
                required
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Payment Method</label>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* Printable Invoice Preview Modal */}
      {previewInvoice && (
        <Modal
          isOpen={Boolean(previewInvoice)}
          onClose={() => setPreviewInvoice(null)}
          title={`Tax Invoice Preview · ${previewInvoice.id}`}
          size="lg"
          footer={
            <>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Invoice
              </button>
              <button
                type="button"
                onClick={() => setPreviewInvoice(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg"
              >
                Close
              </button>
            </>
          }
        >
          <div className="border border-slate-200 rounded-xl p-6 bg-white space-y-5 text-xs print-container">
            <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-base font-bold text-navy-900">{settings.hospitalName}</h2>
                <p className="text-slate-500 mt-0.5 max-w-xs">{settings.address}</p>
                <p className="text-slate-500">
                  Phone: {settings.phone} · GSTIN: {settings.gstin}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-[11px] uppercase font-semibold text-slate-400">Hospital Invoice</p>
                <p className="font-mono text-sm font-bold text-ink-primary">{previewInvoice.id}</p>
                <p className="text-slate-500 mt-0.5">Date: {formatDate(previewInvoice.invoiceDate)}</p>
                <div className="mt-1">
                  <Badge status={previewInvoice.paymentStatus} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-lg border border-slate-100">
              <div>
                <p className="text-slate-500">Billed To Patient</p>
                <p className="font-bold text-ink-primary text-sm mt-0.5">
                  {previewPatient?.fullName || previewInvoice.patientId}
                </p>
                <p className="text-slate-600">
                  ID: {previewInvoice.patientId} · {previewPatient?.phone}
                </p>
              </div>
              <div className="text-right">
                <p className="text-slate-500">Department & Mode</p>
                <p className="font-semibold text-ink-primary mt-0.5">{previewInvoice.department}</p>
                <p className="text-slate-600">Payment Mode: {previewInvoice.paymentMethod}</p>
              </div>
            </div>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                  <th className="py-2">Category</th>
                  <th className="py-2">Service Description</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Unit Price</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {previewInvoice.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 text-slate-500">{item.category}</td>
                    <td className="py-2.5 font-medium text-ink-primary">{item.description}</td>
                    <td className="py-2.5 text-right">{item.quantity}</td>
                    <td className="py-2.5 text-right">{formatINR(item.unitPrice)}</td>
                    <td className="py-2.5 text-right font-semibold">
                      {formatINR(item.quantity * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end pt-3 border-t border-slate-200">
              <div className="w-64 space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatINR(previewTotals.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Tax ({previewInvoice.taxPercent}%)</span>
                  <span>{formatINR(previewTotals.taxAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount</span>
                  <span>− {formatINR(previewTotals.discountVal)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-ink-primary border-t border-slate-200 pt-1.5">
                  <span>Total Amount</span>
                  <span>{formatINR(previewInvoice.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Paid Amount</span>
                  <span>{formatINR(previewInvoice.paidAmount)}</span>
                </div>
                <div className="flex justify-between text-amber-700 font-semibold">
                  <span>Balance Due</span>
                  <span>{formatINR(Math.max(0, previewInvoice.totalAmount - previewInvoice.paidAmount))}</span>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Printable Mirror outside modal when printing */}
      {previewInvoice && (
        <div className="hidden print-only p-8 space-y-6 text-xs">
          <div className="flex justify-between border-b border-slate-300 pb-4">
            <div>
              <h1 className="text-xl font-bold">{settings.hospitalName}</h1>
              <p>{settings.address}</p>
              <p>
                Tel: {settings.phone} | GSTIN: {settings.gstin}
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
              <strong>Patient:</strong> {previewPatient?.fullName} ({previewInvoice.patientId})
            </p>
            <p>
              <strong>Department:</strong> {previewInvoice.department} | <strong>Status:</strong>{' '}
              {previewInvoice.paymentStatus}
            </p>
          </div>
          <table className="w-full border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 p-2 text-left">Service</th>
                <th className="border border-slate-300 p-2 text-right">Qty</th>
                <th className="border border-slate-300 p-2 text-right">Rate</th>
                <th className="border border-slate-300 p-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {previewInvoice.items.map((item, i) => (
                <tr key={i}>
                  <td className="border border-slate-300 p-2">
                    {item.category} — {item.description}
                  </td>
                  <td className="border border-slate-300 p-2 text-right">{item.quantity}</td>
                  <td className="border border-slate-300 p-2 text-right">{formatINR(item.unitPrice)}</td>
                  <td className="border border-slate-300 p-2 text-right">
                    {formatINR(item.quantity * item.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-right space-y-1">
            <p>Total Payable: {formatINR(previewInvoice.totalAmount)}</p>
            <p>Paid Amount: {formatINR(previewInvoice.paidAmount)}</p>
            <p className="font-bold">
              Balance Due: {formatINR(Math.max(0, previewInvoice.totalAmount - previewInvoice.paidAmount))}
            </p>
          </div>
        </div>
      )}

      <InvoiceFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingInvoice(null);
        }}
        initialData={editingInvoice}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteInvoice(deleteTarget.id)}
        title="Delete Invoice"
        message={`Delete invoice ${deleteTarget?.id}? This will permanently remove the billing record from local state.`}
        confirmLabel="Delete Invoice"
      />
    </div>
  );
}

