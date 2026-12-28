import React, { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  CreditCard,
  CheckCircle2,
  Search,
  Download,
  Plus,
  ShieldCheck,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { useFinance } from '../../../hooks/useFinance';
import { useHospital } from '../../../context/HospitalContext';
import Modal from '../../../components/common/Modal';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import { FinanceSurface, FinanceKpiCard } from '../components/FinanceUI';
import {
  getInvoiceOutstanding,
  getInvoiceStatus,
  getTotalSuccessfulPayments,
  exportExcelCompatibleCSV,
  formatDate,
  formatINR,
} from '../../../services/financeCalculations';
import { downloadPaymentReceiptPDF } from '../../../utils/financePdf';

const PAYMENT_METHODS = ['UPI', 'Credit/Debit Card', 'Cash', 'Net Banking', 'Insurance'];
const RECORDING_STATUSES = [
  { id: 'Verified', label: 'Verified (Immediate Settlement)' },
  { id: 'Pending', label: 'Pending Verification (Cheque/NEFT)' },
  { id: 'Failed', label: 'Failed Payment Attempt' },
];

export function RecordPaymentModal({ isOpen, onClose, initialInvoice = null }) {
  const { patients, getPatientById } = useHospital();
  const {
    invoices,
    recordPayment,
    recordAdvancePayment,
  } = useFinance();

  const payableInvoices = useMemo(
    () =>
      invoices.filter((i) => {
        const st = getInvoiceStatus(i);
        return st !== 'Cancelled' && st !== 'Refunded' && getInvoiceOutstanding(i) > 0;
      }),
    [invoices]
  );

  const [paymentMode, setPaymentMode] = useState('invoice');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState('');
  const [advancePatientId, setAdvancePatientId] = useState(patients[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('UPI');
  const [txnStatus, setTxnStatus] = useState('Verified');
  const [reference, setReference] = useState('');
  const [paymentDate, setPaymentDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [allowAdvanceSurplus, setAllowAdvanceSurplus] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialInvoice) {
      setPaymentMode('invoice');
      setSelectedInvoiceId(initialInvoice.id);
      setAmount(String(getInvoiceOutstanding(initialInvoice)));
      setMethod(
        initialInvoice.paymentMethod && PAYMENT_METHODS.includes(initialInvoice.paymentMethod)
          ? initialInvoice.paymentMethod
          : 'UPI'
      );
    } else if (payableInvoices.length > 0) {
      setPaymentMode('invoice');
      setSelectedInvoiceId(payableInvoices[0].id);
      setAmount(String(getInvoiceOutstanding(payableInvoices[0])));
      setMethod('UPI');
    } else {
      setPaymentMode('advance');
      setAmount('5000');
    }
    setTxnStatus('Verified');
    setReference(`MNX-${Date.now().toString().slice(-6)}`);
    setPaymentDate(dayjs().format('YYYY-MM-DD'));
    setAllowAdvanceSurplus(false);
    setNotes('');
  }, [isOpen, initialInvoice, payableInvoices]);

  const activeInv = useMemo(
    () => invoices.find((i) => i.id === selectedInvoiceId) || null,
    [invoices, selectedInvoiceId]
  );
  const activePatient = activeInv
    ? getPatientById?.(activeInv.patientId)
    : getPatientById?.(advancePatientId);

  const remaining = activeInv ? getInvoiceOutstanding(activeInv) : 0;
  const numericAmount = Number(amount) || 0;
  const exceedsRemaining =
    paymentMode === 'invoice' && txnStatus !== 'Failed' && numericAmount > remaining;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (numericAmount <= 0) return;

    if (paymentMode === 'invoice') {
      if (!activeInv) return;
      if (exceedsRemaining && !allowAdvanceSurplus) return;
      const recorded = recordPayment(activeInv.id, numericAmount, method, {
        reference,
        date: paymentDate,
        status: txnStatus,
        allowAdvance: allowAdvanceSurplus,
        notes: notes.trim() || undefined,
      });
      if (recorded) onClose();
    } else {
      const recorded = recordAdvancePayment({
        patientId: advancePatientId,
        amount: numericAmount,
        method,
        reference,
        notes,
      });
      if (recorded) onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Hospital Payment"
      subtitle="Post full, partial, verification-pending, or advance settlement to centralized billing."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 p-1 rounded-lg bg-[#F1F5F9] border border-[#E5EDF1]">
          <button
            type="button"
            onClick={() => setPaymentMode('invoice')}
            className={`py-1.5 rounded-md text-xs font-semibold transition-colors ${
              paymentMode === 'invoice' ? 'bg-white text-[#147F80] shadow-sm' : 'text-[#64748B]'
            }`}
          >
            Invoice Settlement
          </button>
          <button
            type="button"
            onClick={() => setPaymentMode('advance')}
            className={`py-1.5 rounded-md text-xs font-semibold transition-colors ${
              paymentMode === 'advance' ? 'bg-white text-[#147F80] shadow-sm' : 'text-[#64748B]'
            }`}
          >
            Advance Patient Credit
          </button>
        </div>

        {paymentMode === 'invoice' ? (
          <>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Select Invoice *
              </label>
              <select
                value={selectedInvoiceId}
                onChange={(e) => {
                  const inv = invoices.find((i) => i.id === e.target.value);
                  setSelectedInvoiceId(e.target.value);
                  if (inv) setAmount(String(getInvoiceOutstanding(inv)));
                }}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg"
              >
                {payableInvoices.map((inv) => {
                  const pat = getPatientById?.(inv.patientId);
                  return (
                    <option key={inv.id} value={inv.id}>
                      {inv.id} · {pat?.fullName || inv.patientId} · Balance {formatINR(getInvoiceOutstanding(inv))}
                    </option>
                  );
                })}
              </select>
            </div>

            {activeInv && (
              <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E5EDF1] text-xs">
                <div>
                  <p className="text-[11px] text-[#64748B]">Total Invoice</p>
                  <p className="font-semibold text-[#172B3A] tabular-nums mt-0.5">
                    {formatINR(activeInv.totalAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Previously Paid</p>
                  <p className="font-semibold text-[#16A37A] tabular-nums mt-0.5">
                    {formatINR(activeInv.paidAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Remaining Due</p>
                  <p className="font-semibold text-[#DC5353] tabular-nums mt-0.5">
                    {formatINR(remaining)}
                  </p>
                </div>
              </div>
            )}
          </>
        ) : (
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Select Patient *
            </label>
            <select
              value={advancePatientId}
              onChange={(e) => setAdvancePatientId(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id})
                </option>
              ))}
            </select>
          </div>
        )}

        {activePatient && (
          <p className="text-[11px] text-[#64748B]">
            Patient: <strong className="text-[#172B3A]">{activePatient.fullName}</strong> &middot; {activePatient.phone}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-[#172B3A]">Payment Amount (INR) *</label>
              {paymentMode === 'invoice' && remaining > 0 && (
                <button
                  type="button"
                  onClick={() => setAmount(String(remaining))}
                  className="text-[11px] font-semibold text-[#147F80] hover:underline"
                >
                  Pay Full ({formatINR(remaining)})
                </button>
              )}
            </div>
            <input
              type="number"
              min="1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Payment Method *
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Transaction Reference
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="w-full h-9 px-3 text-xs font-mono border border-[#E5EDF1] rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Payment Date
            </label>
            <input
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg"
            />
          </div>
        </div>

        {paymentMode === 'invoice' && (
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Verification Status
            </label>
            <select
              value={txnStatus}
              onChange={(e) => setTxnStatus(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white"
            >
              {RECORDING_STATUSES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {exceedsRemaining && (
          <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs space-y-2">
            <p className="font-semibold text-[#B45309]">
              Amount exceeds invoice remaining balance ({formatINR(remaining)}).
            </p>
            <label className="inline-flex items-center gap-2 text-[#172B3A]">
              <input
                type="checkbox"
                checked={allowAdvanceSurplus}
                onChange={(e) => setAllowAdvanceSurplus(e.target.checked)}
                className="rounded border-[#CBD5E1]"
              />
              <span>Record surplus ({formatINR(numericAmount - remaining)}) as patient advance credit</span>
            </label>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-[#172B3A] mb-1">Notes</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Counter remarks or gateway details..."
            className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#E5EDF1] text-xs font-medium text-[#172B3A]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={numericAmount <= 0 || (exceedsRemaining && !allowAdvanceSurplus)}
            className="px-4 py-2 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] disabled:opacity-45 text-xs font-semibold text-white"
          >
            Confirm Payment Entry
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function PaymentsWorkspaceView({ onOpenPaymentModal }) {
  const { settings, getPatientById } = useHospital();
  const {
    paymentTransactions,
    invoices,
    verifyTransaction,
    markTransactionFailed,
  } = useFinance();

  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const stats = useMemo(() => {
    const successfulVolume = getTotalSuccessfulPayments(paymentTransactions);
    const verifiedCount = paymentTransactions.filter(
      (t) => t.type !== 'Refund' && (t.status === 'Verified' || t.status === 'Advance Credit')
    ).length;
    const pendingVerify = paymentTransactions.filter((t) => t.status === 'Pending').length;
    const failedCount = paymentTransactions.filter((t) => t.status === 'Failed').length;
    return { successfulVolume, verifiedCount, pendingVerify, failedCount };
  }, [paymentTransactions]);

  const incomingTxns = useMemo(
    () => paymentTransactions.filter((t) => t.type !== 'Refund'),
    [paymentTransactions]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incomingTxns.filter((t) => {
      const pat = getPatientById?.(t.patientId);
      const matchesMethod = methodFilter === 'All' || t.method === methodFilter;
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      if (!matchesMethod || !matchesStatus) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        String(t.invoiceId || '').toLowerCase().includes(q) ||
        String(pat?.fullName || '').toLowerCase().includes(q) ||
        String(t.reference || '').toLowerCase().includes(q)
      );
    });
  }, [incomingTxns, search, methodFilter, statusFilter, getPatientById]);

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Transaction ID',
        sortable: true,
        render: (r) => (
          <div>
            <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>
            <p className="text-[11px] font-mono text-[#64748B]">{r.reference || '—'}</p>
          </div>
        ),
      },
      {
        key: 'patientId',
        label: 'Patient & Type',
        sortable: true,
        render: (r) => {
          const pat = getPatientById?.(r.patientId);
          return (
            <div>
              <p className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</p>
              <p className="text-[11px] text-[#64748B]">{r.type}</p>
            </div>
          );
        },
      },
      {
        key: 'invoiceId',
        label: 'Invoice Link',
        sortable: true,
        render: (r) => (
          <span className="font-mono text-xs font-medium text-[#147F80]">
            {r.invoiceId || 'Advance Wallet'}
          </span>
        ),
      },
      {
        key: 'method',
        label: 'Method',
        sortable: true,
        render: (r) => <span className="text-xs font-medium text-[#172B3A]">{r.method}</span>,
      },
      {
        key: 'amount',
        label: 'Amount',
        align: 'right',
        sortable: true,
        render: (r) => (
          <span
            className={`text-xs font-semibold tabular-nums ${
              r.status === 'Failed' ? 'text-[#64748B] line-through' : 'text-[#172B3A]'
            }`}
          >
            {formatINR(r.amount)}
          </span>
        ),
      },
      {
        key: 'date',
        label: 'Date',
        sortable: true,
        render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.date)}</span>,
      },
      {
        key: 'status',
        label: 'Verification',
        sortable: true,
        render: (r) => <Badge status={r.status} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        render: (r) => (
          <div className="inline-flex items-center justify-end gap-1">
            {r.status === 'Pending' && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    verifyTransaction(r.id);
                  }}
                  className="px-2 py-1 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] font-semibold text-[#16A37A]"
                >
                  Verify
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    markTransactionFailed(r.id);
                  }}
                  className="p-1.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-[#DC5353]"
                  title="Mark Failed"
                >
                  <XCircle className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const inv = invoices.find((i) => i.id === r.invoiceId);
                downloadPaymentReceiptPDF({
                  transaction: r,
                  invoice: inv,
                  patient: getPatientById?.(r.patientId),
                  settings,
                });
              }}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
              title="Download Receipt"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        ),
      },
    ],
    [getPatientById, verifyTransaction, markTransactionFailed, invoices, settings]
  );

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#E5EDF1] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#147F80]">
            FINANCIAL MANAGEMENT / PAYMENTS
          </p>
          <h1 className="font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.025em] text-[#172B3A] mt-1">
            Payment Transactions &amp; Verification
          </h1>
          <p className="text-[13.5px] text-[#64748B] mt-1">
            Verify counter settlements, inspect failed attempts, and keep invoice balances reconciled cleanly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              exportExcelCompatibleCSV(
                `mednexus_payment_ledger_${dayjs().format('YYYY-MM-DD')}`,
                [
                  { label: 'Txn ID', accessor: 'id' },
                  { label: 'Invoice', accessor: (r) => r.invoiceId || 'Advance' },
                  { label: 'Patient', accessor: (r) => getPatientById?.(r.patientId)?.fullName || r.patientId },
                  { label: 'Type', accessor: 'type' },
                  { label: 'Method', accessor: 'method' },
                  { label: 'Reference', accessor: 'reference' },
                  { label: 'Amount', accessor: 'amount' },
                  { label: 'Date', accessor: 'date' },
                  { label: 'Status', accessor: 'status' },
                ],
                filtered
              )
            }
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#172B3A]"
          >
            <Download className="w-4 h-4 text-[#147F80]" />
            Export Ledger
          </button>
          <button
            type="button"
            onClick={() => onOpenPaymentModal?.(null)}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[13px] font-semibold"
          >
            <Plus className="w-4 h-4" />
            Record Payment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <FinanceKpiCard
          label="Successful Collections"
          value={stats.successfulVolume}
          icon={CreditCard}
          tone="teal"
          sublabel="Verified & advance payments only"
        />
        <FinanceKpiCard
          label="Verified Payments"
          value={stats.verifiedCount}
          isCurrency={false}
          icon={CheckCircle2}
          tone="emerald"
          sublabel="Settled to invoice balances"
        />
        <FinanceKpiCard
          label="Pending Verification"
          value={stats.pendingVerify}
          isCurrency={false}
          icon={ShieldCheck}
          tone="amber"
          sublabel="Excluded until verified"
        />
        <FinanceKpiCard
          label="Failed Attempts"
          value={stats.failedCount}
          isCurrency={false}
          icon={AlertCircle}
          tone="danger"
          sublabel="Excluded from collections"
        />
      </div>

      <FinanceSurface noPadding>
        <div className="p-4 border-b border-[#E5EDF1] flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Txn ID, Invoice ID, Patient, or Bank Reference..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-[#F8FAFC] border border-[#E5EDF1] rounded-lg text-[#172B3A]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white"
            >
              <option value="All">All Methods</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Verified">Verified</option>
              <option value="Pending">Pending Verification</option>
              <option value="Failed">Failed</option>
              <option value="Advance Credit">Advance Credit</option>
            </select>
          </div>
        </div>
        <div className="p-4">
          <DataTable columns={columns} data={filtered} pageSize={8} />
        </div>
      </FinanceSurface>
    </div>
  );
}
