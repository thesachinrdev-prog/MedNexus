import React, { useMemo, useState } from 'react';
import {
  RotateCcw,
  Plus,
  CheckCircle2,
  XCircle,
  Download,
  History,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useFinance } from '../../../hooks/useFinance';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import { FinanceSurface, FinanceKpiCard } from '../components/FinanceUI';
import {
  formatDate,
  formatINR,
  getRefundableAmount,
} from '../../../utils/finance';
import { downloadRefundReceiptPDF } from '../../../utils/financePdf';

export default function RefundsWorkspaceView({ mode = 'refund-requests' }) {
  const { settings, getPatientById } = useHospital();
  const {
    refunds,
    invoices,
    paymentTransactions,
    metrics,
    requestRefund,
    processRefund,
  } = useFinance();

  const [statusFilter, setStatusFilter] = useState(
    mode === 'refund-history' ? 'Processed' : 'All'
  );
  const [modalOpen, setModalOpen] = useState(false);

  const refundableInvoices = useMemo(
    () =>
      invoices.filter((inv) => getRefundableAmount(inv, refunds, true) > 0),
    [invoices, refunds]
  );

  const [selInvoiceId, setSelInvoiceId] = useState(refundableInvoices[0]?.id || '');
  const [selTxnId, setSelTxnId] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundMethod, setRefundMethod] = useState('UPI');
  const [refundReason, setRefundReason] = useState('');

  const activeInv = useMemo(
    () => invoices.find((i) => i.id === selInvoiceId) || refundableInvoices[0] || null,
    [invoices, selInvoiceId, refundableInvoices]
  );
  const maxRefundable = getRefundableAmount(activeInv, refunds, true);

  const stats = useMemo(() => {
    const totalRefunded = metrics.totalRefunded;
    const pendingAmount = refunds
      .filter((r) => r.status === 'Pending')
      .reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const pendingCount = refunds.filter((r) => r.status === 'Pending').length;
    const processedCount = refunds.filter((r) => r.status === 'Processed').length;
    return { totalRefunded, pendingAmount, pendingCount, processedCount };
  }, [metrics.totalRefunded, refunds]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return refunds;
    return refunds.filter((r) => r.status === statusFilter);
  }, [refunds, statusFilter]);

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Refund ID',
        sortable: true,
        render: (r) => (
          <div>
            <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>
            <p className="text-[11px] font-mono text-[#147F80]">{r.invoiceId}</p>
          </div>
        ),
      },
      {
        key: 'patientId',
        label: 'Patient & Txn Ref',
        sortable: true,
        render: (r) => {
          const pat = getPatientById(r.patientId);
          return (
            <div>
              <p className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</p>
              <p className="text-[11px] font-mono text-[#64748B]">{r.transactionId || 'Counter Receipt'}</p>
            </div>
          );
        },
      },
      {
        key: 'reason',
        label: 'Reason & Mode',
        render: (r) => (
          <div className="max-w-xs">
            <p className="text-xs text-[#172B3A] truncate">{r.reason}</p>
            <p className="text-[11px] text-[#64748B]">{r.method}</p>
          </div>
        ),
      },
      {
        key: 'amount',
        label: 'Amount',
        align: 'right',
        sortable: true,
        render: (r) => (
          <span className="text-xs font-semibold text-[#172B3A] tabular-nums">
            {formatINR(r.amount)}
          </span>
        ),
      },
      {
        key: 'requestedDate',
        label: 'Requested',
        sortable: true,
        render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.requestedDate)}</span>,
      },
      {
        key: 'status',
        label: 'Status',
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
                  onClick={() => processRefund(r.id, 'Processed')}
                  className="p-1.5 rounded-[8px] bg-[#ECFDF5] border border-[#A7F3D0] text-[#16A37A] hover:bg-[#D1FAE5]"
                  title="Approve & Process Refund"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => processRefund(r.id, 'Rejected')}
                  className="p-1.5 rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] text-[#DC5555] hover:bg-[#FEE2E2]"
                  title="Reject Refund Request"
                >
                  <XCircle className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() =>
                downloadRefundReceiptPDF({
                  refund: r,
                  patient: getPatientById(r.patientId),
                  settings,
                })
              }
              className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
              title="Download Credit Note PDF"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        ),
      },
    ],
    [getPatientById, processRefund, settings]
  );

  const handleOpenCreate = () => {
    const first = refundableInvoices[0];
    if (first) {
      setSelInvoiceId(first.id);
      const linkedTxn = paymentTransactions.find((t) => t.invoiceId === first.id);
      setSelTxnId(linkedTxn?.id || '');
      setRefundAmount(String(Math.min(500, getRefundableAmount(first, refunds, true))));
    }
    setRefundReason('');
    setModalOpen(true);
  };

  const handleSubmitRefund = (e) => {
    e.preventDefault();
    if (!activeInv) return;
    const amt = Number(refundAmount) || 0;
    if (amt <= 0 || amt > maxRefundable || !refundReason.trim()) return;
    requestRefund({
      invoiceId: activeInv.id,
      transactionId: selTxnId || 'Counter Receipt',
      amount: amt,
      method: refundMethod,
      reason: refundReason.trim(),
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#172B3A]">
            {mode === 'refund-history' ? 'Refund History & Credit Notes' : 'Refund Processing & Reversals'}
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Enforce refundable payment caps, approve reversals connected to original invoices, and issue PDF credit notes.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          disabled={refundableInvoices.length === 0}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] disabled:opacity-45 text-white text-xs font-semibold shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          New Refund Request
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <FinanceKpiCard
          label="Total Refunded Value"
          value={stats.totalRefunded}
          icon={RotateCcw}
          tone="navy"
          sublabel="Approved & processed credit notes"
        />
        <FinanceKpiCard
          label="Pending Approvals"
          value={stats.pendingCount}
          isCurrency={false}
          icon={RotateCcw}
          tone="amber"
          sublabel="Awaiting finance controller sign-off"
        />
        <FinanceKpiCard
          label="Completed Reversals"
          value={stats.processedCount}
          isCurrency={false}
          icon={History}
          tone="emerald"
          sublabel="Disbursed to patient source account"
        />
      </div>

      <FinanceSurface noPadding>
        <div className="p-4 border-b border-[#E5EDF1] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Pending', 'Processed', 'Rejected'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-medium border transition-colors ${
                  statusFilter === st
                    ? 'bg-[#147F80] text-white border-[#147F80]'
                    : 'bg-[#F7F9FA] text-[#64748B] border-[#E5EDF1]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        <div className="p-4">
          <DataTable columns={columns} data={filtered} pageSize={8} />
        </div>
      </FinanceSurface>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Initiate Patient Refund"
        subtitle="Refund requests are strictly validated against paid invoice amounts minus prior refunds."
      >
        <form onSubmit={handleSubmitRefund} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Original Paid / Partial Invoice *
            </label>
            <select
              value={activeInv?.id || ''}
              onChange={(e) => {
                const inv = invoices.find((i) => i.id === e.target.value);
                setSelInvoiceId(e.target.value);
                const txn = paymentTransactions.find((t) => t.invoiceId === e.target.value);
                setSelTxnId(txn?.id || '');
                if (inv) {
                  setRefundAmount(String(Math.min(1000, getRefundableAmount(inv, refunds, true))));
                }
              }}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
            >
              {refundableInvoices.map((inv) => {
                const pat = getPatientById(inv.patientId);
                return (
                  <option key={inv.id} value={inv.id}>
                    {inv.id} · {pat?.fullName || inv.patientId} · Max Refundable {formatINR(getRefundableAmount(inv, refunds, true))}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Refund Amount (Max {formatINR(maxRefundable)}) *
              </label>
              <input
                type="number"
                min="1"
                max={maxRefundable}
                required
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Refund Disbursement Mode
              </label>
              <select
                value={refundMethod}
                onChange={(e) => setRefundMethod(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
              >
                <option value="UPI">UPI</option>
                <option value="Credit/Debit Card">Original Card Reversal</option>
                <option value="Net Banking">NEFT Bank Refund</option>
                <option value="Cash">Cash Counter Refund</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Original Transaction Reference
            </label>
            <input
              type="text"
              value={selTxnId}
              onChange={(e) => setSelTxnId(e.target.value)}
              placeholder="e.g., TXN-9003"
              className="w-full h-9 px-3 text-xs font-mono border border-[#E5EDF1] rounded-[10px]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Refund Reason *
            </label>
            <textarea
              rows={2}
              required
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              placeholder="e.g., Cancelled diagnostic scan / ward differential adjustment"
              className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-[10px]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-[10px] border border-[#E5EDF1] text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={(Number(refundAmount) || 0) <= 0 || (Number(refundAmount) || 0) > maxRefundable}
              className="px-4 py-2 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] disabled:opacity-45 text-xs font-semibold text-white"
            >
              Submit Refund Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
