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
  Legend,
} from 'recharts';
import {
  Wallet,
  CalendarDays,
  Building2,
  Clock,
  PhoneCall,
  CreditCard,
  Search,
  Plus,
} from 'lucide-react';
import { useFinance } from '../../../hooks/useFinance';
import { useHospital } from '../../../context/HospitalContext';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import {
  FinanceSurface,
  FinanceKpiCard,
  FinanceChartTooltip,
} from '../components/FinanceUI';
import {
  getInvoiceAgingDays,
  getInvoiceOutstanding,
  getInvoiceStatus,
  isInvoiceOverdue,
  formatDate,
  formatINR,
} from '../../../services/financeCalculations';

export default function CollectionsWorkspaceView({
  mode = 'outstanding',
  onOpenPaymentModal,
}) {
  const { getPatientById } = useHospital();
  const {
    invoices,
    collections,
    paymentFollowUps,
    logPaymentFollowUp,
  } = useFinance();

  const [tab, setTab] = useState(
    mode === 'follow-ups' ? 'follow-ups' : 'collections-overview'
  );
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [indicatorFilter, setIndicatorFilter] = useState('All');

  const [followModalOpen, setFollowModalOpen] = useState(false);
  const [followTargetInv, setFollowTargetInv] = useState(null);
  const [followChannel, setFollowChannel] = useState('Phone Call');
  const [followNote, setFollowNote] = useState('');
  const [followNextDate, setFollowNextDate] = useState(
    dayjs().add(1, 'day').format('YYYY-MM-DD')
  );

  const activeTab = mode === 'follow-ups' ? 'follow-ups' : tab;
  const today = dayjs().format('YYYY-MM-DD');

  const outstandingInvoices = useMemo(
    () =>
      invoices
        .filter((inv) => {
          const st = getInvoiceStatus(inv);
          return st !== 'Cancelled' && st !== 'Refunded' && getInvoiceOutstanding(inv) > 0;
        })
        .map((inv) => {
          const balance = getInvoiceOutstanding(inv);
          const overdue = isInvoiceOverdue(inv);
          const age = getInvoiceAgingDays(inv);
          const dueToday = (inv.dueDate || inv.invoiceDate) === today;
          const highBalance = balance >= 25000;
          return {
            ...inv,
            balance,
            overdue,
            age,
            dueToday,
            highBalance,
            resolvedStatus: getInvoiceStatus(inv),
          };
        }),
    [invoices, today]
  );

  const deptDues = useMemo(() => {
    const map = {};
    outstandingInvoices.forEach((inv) => {
      map[inv.department] = (map[inv.department] || 0) + inv.balance;
    });
    return Object.entries(map)
      .map(([department, amount]) => ({ department, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [outstandingInvoices]);

  const filteredOutstanding = useMemo(() => {
    const q = search.trim().toLowerCase();
    return outstandingInvoices.filter((inv) => {
      const pat = getPatientById?.(inv.patientId);
      if (deptFilter !== 'All' && inv.department !== deptFilter) return false;
      if (indicatorFilter === 'Due Today' && !inv.dueToday) return false;
      if (indicatorFilter === 'Overdue' && !inv.overdue) return false;
      if (indicatorFilter === 'Partially Paid' && inv.resolvedStatus !== 'Partially Paid') {
        return false;
      }
      if (indicatorFilter === 'High Balance' && !inv.highBalance) return false;
      if (!q) return true;
      return (
        inv.id.toLowerCase().includes(q) ||
        String(pat?.fullName || '').toLowerCase().includes(q) ||
        inv.department.toLowerCase().includes(q)
      );
    });
  }, [outstandingInvoices, search, deptFilter, indicatorFilter, getPatientById]);

  const openFollowUpModal = (inv) => {
    setFollowTargetInv(inv);
    setFollowChannel('Phone Call');
    setFollowNote('');
    setFollowNextDate(dayjs().add(1, 'day').format('YYYY-MM-DD'));
    setFollowModalOpen(true);
  };

  const handleSaveFollowUp = (e) => {
    e.preventDefault();
    if (!followTargetInv || !followNote.trim()) return;
    logPaymentFollowUp({
      invoiceId: followTargetInv.id,
      patientId: followTargetInv.patientId,
      channel: followChannel,
      note: followNote.trim(),
      nextFollowUpDate: followNextDate,
    });
    setFollowModalOpen(false);
  };

  const outstandingColumns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Invoice & Ageing',
        sortable: true,
        render: (r) => (
          <div>
            <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>
            <p className="text-[11px] text-[#64748B]">
              {r.age === 0 ? 'Current' : `${r.age}d ageing`}
            </p>
          </div>
        ),
      },
      {
        key: 'patientId',
        label: 'Patient & Department',
        sortable: true,
        render: (r) => {
          const pat = getPatientById?.(r.patientId);
          return (
            <div>
              <p className="text-xs font-semibold text-[#172B3A]">
                {pat?.fullName || r.patientId}
              </p>
              <p className="text-[11px] text-[#64748B]">
                {r.department} &middot; {pat?.phone || 'N/A'}
              </p>
            </div>
          );
        },
      },
      {
        key: 'indicators',
        label: 'Receivable Status',
        render: (r) => (
          <div className="flex flex-wrap gap-1">
            {r.overdue && <Badge status="Overdue" />}
            {!r.overdue && r.dueToday && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                Due Today
              </span>
            )}
            {r.resolvedStatus === 'Partially Paid' && <Badge status="Partially Paid" />}
            {r.resolvedStatus === 'Unpaid' && !r.overdue && !r.dueToday && <Badge status="Unpaid" />}
          </div>
        ),
      },
      {
        key: 'balance',
        label: 'Outstanding Due',
        align: 'right',
        sortable: true,
        render: (r) => (
          <div className="text-right">
            <span className="text-xs font-semibold text-[#DC5353] tabular-nums">
              {formatINR(r.balance)}
            </span>
            <p className="text-[10.5px] text-[#64748B] tabular-nums">
              of {formatINR(r.totalAmount)}
            </p>
          </div>
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        render: (r) => (
          <div className="inline-flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => openFollowUpModal(r)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[11px] font-medium text-[#172B3A]"
            >
              <PhoneCall className="w-3 h-3 text-[#147F80]" />
              Remind
            </button>
            <button
              type="button"
              onClick={() => onOpenPaymentModal?.(r)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-[11px] font-semibold text-white"
            >
              <CreditCard className="w-3 h-3" />
              Collect
            </button>
          </div>
        ),
      },
    ],
    [getPatientById, onOpenPaymentModal]
  );

  const followColumns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Follow-Up ID',
        sortable: true,
        render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>,
      },
      {
        key: 'invoiceId',
        label: 'Invoice & Patient',
        render: (r) => {
          const pat = getPatientById?.(r.patientId);
          return (
            <div>
              <span className="font-mono text-xs font-semibold text-[#147F80]">{r.invoiceId}</span>
              <p className="text-[11px] text-[#64748B]">{pat?.fullName || r.patientId}</p>
            </div>
          );
        },
      },
      {
        key: 'channel',
        label: 'Channel',
        render: (r) => <span className="text-xs font-medium text-[#172B3A]">{r.channel}</span>,
      },
      {
        key: 'note',
        label: 'Note',
        render: (r) => <span className="text-xs text-[#64748B]">{r.note}</span>,
      },
      {
        key: 'nextFollowUpDate',
        label: 'Next Reminder',
        render: (r) => <span className="text-xs text-[#172B3A]">{formatDate(r.nextFollowUpDate)}</span>,
      },
      {
        key: 'status',
        label: 'Status',
        render: (r) => <Badge status={r.status} />,
      },
    ],
    [getPatientById]
  );

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#E5EDF1] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#147F80]">
            FINANCIAL MANAGEMENT / COLLECTIONS
          </p>
          <h1 className="font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.025em] text-[#172B3A] mt-1">
            Collections &amp; Receivables
          </h1>
          <p className="text-[13.5px] text-[#64748B] mt-1">
            Track daily and monthly collections, department realization, collection trends, and unpaid balances.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-lg bg-white border border-[#E5EDF1] shrink-0">
          <button
            type="button"
            onClick={() => setTab('collections-overview')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium ${
              activeTab === 'collections-overview'
                ? 'bg-[#172B3A] text-white'
                : 'text-[#64748B]'
            }`}
          >
            Receivables &amp; Trends ({outstandingInvoices.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('follow-ups')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium ${
              activeTab === 'follow-ups' ? 'bg-[#172B3A] text-white' : 'text-[#64748B]'
            }`}
          >
            Follow-ups ({paymentFollowUps.length})
          </button>
        </div>
      </div>

      {/* DAILY / MONTHLY / NET COLLECTIONS & OPEN RECEIVABLES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <FinanceKpiCard
          label="Daily Collections (Today)"
          value={collections.dailyTotal}
          icon={Wallet}
          tone="emerald"
          sublabel="Verified receipts recorded today"
        />
        <FinanceKpiCard
          label="Monthly Collections"
          value={collections.monthlyTotal}
          icon={CalendarDays}
          tone="teal"
          sublabel={`${collections.successfulCount} settled transactions`}
        />
        <FinanceKpiCard
          label="Net Collections"
          value={collections.netCollections}
          icon={Building2}
          tone="navy"
          sublabel={`After ${formatINR(collections.completedRefunds)} completed refunds`}
        />
        <FinanceKpiCard
          label="Outstanding Receivables"
          value={collections.outstandingReceivables}
          icon={Clock}
          tone="danger"
          sublabel={`${outstandingInvoices.length} unpaid or partially paid bills`}
        />
      </div>

      {/* COLLECTION TRENDS & DEPARTMENT-WISE COLLECTIONS */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <FinanceSurface
          className="xl:col-span-7"
          icon={Wallet}
          title="7-Day Collection Trend"
          subtitle="Verified daily cash collections compared against processed refunds"
        >
          <div className="h-[240px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={collections.dailyTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF2F5" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11.5, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11.5, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip content={<FinanceChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11.5 }} />
                <Bar
                  dataKey="collected"
                  name="Daily Collections"
                  fill="#147F80"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                />
                <Bar
                  dataKey="refunded"
                  name="Processed Refunds"
                  fill="#DC5353"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </FinanceSurface>

        <FinanceSurface
          className="xl:col-span-5"
          icon={Building2}
          title="Department-Wise Collections"
          subtitle="Verified collection receipts grouped by department"
        >
          <div className="divide-y divide-[#F1F5F7]">
            {collections.departmentCollections.map((d) => (
              <div key={d.department} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-[#172B3A]">{d.department}</p>
                  <p className="text-[11px] text-[#64748B]">
                    {d.count} verified receipt{d.count === 1 ? '' : 's'}
                  </p>
                </div>
                <span className="font-semibold text-[#147F80] tabular-nums">
                  {formatINR(d.collected)}
                </span>
              </div>
            ))}
          </div>
        </FinanceSurface>
      </div>

      {activeTab === 'collections-overview' ? (
        <FinanceSurface noPadding>
          <div className="p-4 border-b border-[#E5EDF1] flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Invoice ID, Patient or Department..."
                className="w-full h-9 pl-9 pr-3 text-xs bg-[#F8FAFC] border border-[#E5EDF1] rounded-lg"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={indicatorFilter}
                onChange={(e) => setIndicatorFilter(e.target.value)}
                className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white"
              >
                <option value="All">All Due Flags</option>
                <option value="Due Today">Due Today</option>
                <option value="Overdue">Overdue</option>
                <option value="Partially Paid">Partially Paid</option>
                <option value="High Balance">High Balance</option>
              </select>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white"
              >
                <option value="All">All Departments</option>
                {deptDues.map((d) => (
                  <option key={d.department} value={d.department}>
                    {d.department}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="p-4">
            <DataTable columns={outstandingColumns} data={filteredOutstanding} pageSize={8} />
          </div>
        </FinanceSurface>
      ) : (
        <FinanceSurface
          icon={PhoneCall}
          title="Payment Follow-Up History"
          subtitle="Scheduled reminders, patient family callbacks, and TPA clearance notes"
          action={
            outstandingInvoices[0] && (
              <button
                type="button"
                onClick={() => openFollowUpModal(outstandingInvoices[0])}
                className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-[#147F80] text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Log Reminder
              </button>
            )
          }
        >
          <DataTable columns={followColumns} data={paymentFollowUps} pageSize={8} />
        </FinanceSurface>
      )}

      <Modal
        isOpen={followModalOpen}
        onClose={() => setFollowModalOpen(false)}
        title={`Log Payment Reminder · ${followTargetInv?.id || ''}`}
        subtitle={`Outstanding Balance: ${formatINR(followTargetInv?.balance || 0)}`}
      >
        <form onSubmit={handleSaveFollowUp} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Channel</label>
              <select
                value={followChannel}
                onChange={(e) => setFollowChannel(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg"
              >
                <option value="Phone Call">Phone Call</option>
                <option value="SMS Payment Link">SMS Payment Link</option>
                <option value="WhatsApp Reminder">WhatsApp Reminder</option>
                <option value="TPA Portal">TPA Portal</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Next Follow-Up Date
              </label>
              <input
                type="date"
                value={followNextDate}
                onChange={(e) => setFollowNextDate(e.target.value)}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Reminder Outcome / Note *
            </label>
            <textarea
              rows={3}
              required
              value={followNote}
              onChange={(e) => setFollowNote(e.target.value)}
              placeholder="e.g., Patient attendant confirmed UPI settlement before discharge."
              className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFollowModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#E5EDF1] text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#147F80] text-xs font-semibold text-white"
            >
              Save Follow-Up
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
