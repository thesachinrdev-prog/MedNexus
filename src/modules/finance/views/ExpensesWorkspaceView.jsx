import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import {
  Receipt,
  Plus,
  Search,
  Edit3,
  Trash2,
  CheckCircle2,
  Repeat,
  FileText,
  TrendingDown,
} from 'lucide-react';
import { useFinance } from '../../../hooks/useFinance';
import { EXPENSE_CATEGORIES } from '../../../data/mockFinanceData';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import {
  FinanceSurface,
  FinanceKpiCard,
  FinanceChartTooltip,
} from '../components/FinanceUI';
import { formatDate, formatINR } from '../../../utils/finance';

const CATEGORY_COLORS = [
  '#147F80',
  '#172B3A',
  '#2C8C7C',
  '#3B82F6',
  '#E5A23C',
  '#16A37A',
  '#64748B',
  '#DC5555',
];

export default function ExpensesWorkspaceView({ mode = 'manage-expenses' }) {
  const {
    expenses,
    metrics: financeMetrics,
    addExpense,
    updateExpense,
    approveExpense,
    markExpensePaid,
    deleteExpense,
  } = useFinance();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState(null);

  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [vendor, setVendor] = useState('');
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Net Banking');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [recurring, setRecurring] = useState(false);
  const [receiptName, setReceiptName] = useState('');
  const [notes, setNotes] = useState('');

  const metrics = useMemo(() => {
    const total = expenses
      .filter((e) => e.approvalStatus !== 'Rejected')
      .reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const paid = financeMetrics.totalExpenses;
    const approvedUnpaid = expenses
      .filter((e) => e.approvalStatus === 'Approved' && e.paymentStatus !== 'Paid')
      .reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const recurringTotal = expenses
      .filter((e) => e.recurring && e.approvalStatus !== 'Rejected')
      .reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const pendingApproval = expenses.filter((e) => e.approvalStatus === 'Pending').length;
    return { total, paid, approvedUnpaid, recurringTotal, pendingApproval };
  }, [expenses, financeMetrics.totalExpenses]);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    EXPENSE_CATEGORIES.forEach((c) => {
      map[c] = 0;
    });
    expenses.forEach((e) => {
      const k = EXPENSE_CATEGORIES.includes(e.category) ? e.category : 'Other Expenses';
      map[k] += Number(e.amount) || 0;
    });
    return Object.entries(map)
      .map(([name, value], idx) => ({
        name: name.replace(' Expenses', '').replace(' and ', ' & '),
        fullName: name,
        value,
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((e) => {
      const matchesCat = catFilter === 'All' || e.category === catFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        e.id.toLowerCase().includes(q) ||
        e.title.toLowerCase().includes(q) ||
        e.vendor.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      );
    });
  }, [expenses, search, catFilter]);

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setCategory(EXPENSE_CATEGORIES[0]);
    setVendor('');
    setDate(dayjs().format('YYYY-MM-DD'));
    setAmount('');
    setPaymentMethod('Net Banking');
    setPaymentStatus('Pending');
    setRecurring(false);
    setReceiptName('vendor_voucher.pdf');
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (exp) => {
    setEditing(exp);
    setTitle(exp.title);
    setCategory(exp.category);
    setVendor(exp.vendor);
    setDate(exp.date);
    setAmount(String(exp.amount));
    setPaymentMethod(exp.paymentMethod || 'Net Banking');
    setPaymentStatus(exp.paymentStatus || 'Pending');
    setRecurring(Boolean(exp.recurring));
    setReceiptName(exp.receiptName || '');
    setNotes(exp.notes || '');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim() || !vendor.trim() || (Number(amount) || 0) <= 0) return;
    const payload = {
      title: title.trim(),
      category,
      vendor: vendor.trim(),
      date,
      amount: Number(amount),
      paymentMethod,
      paymentStatus,
      approvalStatus: editing ? editing.approvalStatus : 'Pending',
      recurring,
      receiptName: receiptName.trim() || 'expense_receipt.pdf',
      notes: notes.trim(),
    };
    if (editing) {
      updateExpense(editing.id, payload);
    } else {
      addExpense(payload);
    }
    setModalOpen(false);
  };

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Voucher ID',
        sortable: true,
        render: (r) => (
          <div>
            <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>
            {r.recurring && (
              <p className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#147F80] ml-1.5">
                <Repeat className="w-3 h-3" />
                Recurring
              </p>
            )}
          </div>
        ),
      },
      {
        key: 'title',
        label: 'Expense & Vendor',
        sortable: true,
        render: (r) => (
          <div>
            <p className="text-xs font-semibold text-[#172B3A]">{r.title}</p>
            <p className="text-[11px] text-[#64748B]">
              {r.vendor} · {r.category}
            </p>
          </div>
        ),
      },
      {
        key: 'date',
        label: 'Date',
        sortable: true,
        render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.date)}</span>,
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
        key: 'paymentStatus',
        label: 'Payment',
        sortable: true,
        render: (r) => <Badge status={r.paymentStatus} />,
      },
      {
        key: 'approvalStatus',
        label: 'Approval',
        sortable: true,
        render: (r) => <Badge status={r.approvalStatus} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        render: (r) => (
          <div className="inline-flex items-center justify-end gap-1">
            {r.receiptName && (
              <button
                type="button"
                onClick={() => setReceiptPreview(r)}
                className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
                title="Preview vendor receipt"
              >
                <FileText className="w-3.5 h-3.5" />
              </button>
            )}
            {r.approvalStatus === 'Pending' && (
              <button
                type="button"
                onClick={() => approveExpense(r.id, 'Approved', 'Paid')}
                className="p-1.5 rounded-[8px] text-[#16A37A] hover:bg-[#ECFDF5]"
                title="Approve & Mark Paid"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => openEdit(r)}
              className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7]"
              title="Edit expense"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(r)}
              className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#DC5555] hover:bg-[#FEF2F2]"
              title="Delete expense"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ),
      },
    ],
    [approveExpense]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#172B3A]">
            {mode === 'expense-overview' ? 'Hospital Expense Overview' : 'Manage Operating Expenses'}
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Track payroll, equipment, pharmaceuticals, lab reagents, utilities &amp; recurring vendor commitments.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Expense
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <FinanceKpiCard
          label="Total Recorded Expenses"
          value={metrics.total}
          icon={TrendingDown}
          tone="navy"
          sublabel={`${expenses.length} vouchers logged`}
        />
        <FinanceKpiCard
          label="Paid Outflows"
          value={metrics.paid}
          icon={CheckCircle2}
          tone="emerald"
          sublabel="Disbursed to vendors"
        />
        <FinanceKpiCard
          label="Recurring Monthly Base"
          value={metrics.recurringTotal}
          icon={Repeat}
          tone="teal"
          sublabel="Fixed hospital overheads"
        />
        <FinanceKpiCard
          label="Pending Approvals"
          value={metrics.pendingApproval}
          isCurrency={false}
          icon={Receipt}
          tone="amber"
          sublabel="Requires sign-off"
        />
      </div>

      {/* Category Distribution Chart */}
      <FinanceSurface
        icon={TrendingDown}
        title="Expenditure by Hospital Category"
        subtitle="Cost distribution across the 8 operational cost centers"
      >
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={categoryBreakdown}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 24, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={140}
                tick={{ fontSize: 11, fill: '#172B3A' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<FinanceChartTooltip />} />
              <Bar dataKey="value" name="Spend" radius={[0, 6, 6, 0]} barSize={18}>
                {categoryBreakdown.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </FinanceSurface>

      {/* Expenses Ledger Table */}
      <FinanceSurface noPadding>
        <div className="p-4 border-b border-[#E5EDF1] flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search voucher ID, vendor, title or category..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-[#F7F9FA] border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-[10px] bg-white"
          >
            <option value="All">All 8 Categories</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="p-4">
          <DataTable columns={columns} data={filtered} pageSize={8} />
        </div>
      </FinanceSurface>

      {/* Add / Edit Expense Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Expense · ${editing.id}` : 'Log Hospital Expense'}
        subtitle="Record vendor details, expense classification, and receipt metadata."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Expense Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., OT Anaesthesia Gas Supply"
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Vendor Name *</label>
              <input
                type="text"
                required
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                placeholder="e.g., Linde Medical India"
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Amount (INR) *</label>
              <input
                type="number"
                min="1"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Expense Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Payment Mode</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
              >
                <option value="Net Banking">Net Banking</option>
                <option value="UPI">UPI</option>
                <option value="Credit/Debit Card">Credit/Debit Card</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Payment Status</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Receipt Attachment Reference
              </label>
              <input
                type="text"
                value={receiptName}
                onChange={(e) => setReceiptName(e.target.value)}
                placeholder="voucher_scan.pdf"
                className="w-full h-9 px-3 text-xs font-mono border border-[#E5EDF1] rounded-[10px]"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172B3A] pt-4">
              <input
                type="checkbox"
                checked={recurring}
                onChange={(e) => setRecurring(e.target.checked)}
                className="rounded border-[#CBD5E1]"
              />
              <span>Recurring Monthly Hospital Expense</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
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
              className="px-4 py-2 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-xs font-semibold text-white"
            >
              {editing ? 'Update Expense' : 'Save Expense'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Receipt Preview Modal */}
      <Modal
        isOpen={Boolean(receiptPreview)}
        onClose={() => setReceiptPreview(null)}
        title={`Vendor Receipt Preview · ${receiptPreview?.id || ''}`}
        subtitle={receiptPreview?.receiptName || 'Voucher Document'}
      >
        {receiptPreview && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-[12px] bg-[#F7F9FA] border border-[#E5EDF1] space-y-2">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Vendor</span>
                <span className="font-semibold text-[#172B3A]">{receiptPreview.vendor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Category</span>
                <span className="font-medium text-[#172B3A]">{receiptPreview.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Date</span>
                <span className="text-[#172B3A]">{formatDate(receiptPreview.date)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E5EDF1]">
                <span className="font-semibold text-[#172B3A]">Voucher Total</span>
                <span className="text-sm font-semibold text-[#147F80] tabular-nums">
                  {formatINR(receiptPreview.amount)}
                </span>
              </div>
            </div>
            {receiptPreview.notes && (
              <p className="text-[#64748B]">Note: {receiptPreview.notes}</p>
            )}
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteExpense(deleteTarget.id);
          setDeleteTarget(null);
        }}
        title="Delete Expense Record?"
        message={`Are you sure you want to remove ${deleteTarget?.title || 'this expense'} (${formatINR(deleteTarget?.amount)})?`}
        confirmLabel="Delete Expense"
        variant="danger"
      />
    </div>
  );
}
