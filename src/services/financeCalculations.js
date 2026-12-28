import dayjs from 'dayjs';
import { calculateInvoiceTotals } from '../utils/formatters';
import { formatDate, formatINR, exportExcelCompatibleCSV } from '../utils/financeFormatters';

export { calculateInvoiceTotals, formatDate, formatINR, exportExcelCompatibleCSV };

/**
 * Determine whether a transaction represents an actual settled payment collection.
 * Pending, Failed, Reversed, and Refund transactions NEVER count as incoming payment collections.
 */
export function isSuccessfulPaymentTransaction(txn) {
  if (!txn) return false;
  if (txn.type === 'Refund') return false;
  return (
    txn.status === 'Verified' ||
    txn.status === 'Completed' ||
    txn.status === 'Advance Credit'
  );
}

export function isCompletedRefund(refund) {
  if (!refund) return false;
  return refund.status === 'Processed' || refund.status === 'Approved';
}

export function isApprovedPaidExpense(expense) {
  if (!expense) return false;
  if (expense.approvalStatus === 'Rejected' || expense.approvalStatus === 'Pending') {
    return false;
  }
  return expense.paymentStatus === 'Paid';
}

export function getInvoiceAgingDays(invoice) {
  if (!invoice) return 0;
  const refDate = invoice.dueDate || invoice.invoiceDate;
  if (!refDate) return 0;
  const diff = dayjs().startOf('day').diff(dayjs(refDate).startOf('day'), 'day');
  return Math.max(0, diff);
}

export function isInvoiceOverdue(invoice) {
  if (!invoice) return false;
  if (
    invoice.paymentStatus === 'Paid' ||
    invoice.paymentStatus === 'Cancelled' ||
    invoice.paymentStatus === 'Refunded'
  ) {
    return false;
  }
  const total = Number(invoice.totalAmount) || 0;
  const paid = Number(invoice.paidAmount) || 0;
  if (paid >= total && total > 0) return false;
  const due = invoice.dueDate
    ? dayjs(invoice.dueDate)
    : dayjs(invoice.invoiceDate).add(3, 'day');
  return dayjs().startOf('day').isAfter(due.startOf('day'));
}

export function getInvoiceStatus(invoice) {
  if (!invoice) return 'Unpaid';
  if (invoice.paymentStatus === 'Cancelled' || invoice.paymentStatus === 'Refunded') {
    return invoice.paymentStatus;
  }
  const total = Number(invoice.totalAmount) || 0;
  const paid = Number(invoice.paidAmount) || 0;
  if (total > 0 && paid >= total) return 'Paid';
  if (paid > 0 && paid < total) return 'Partially Paid';
  if (isInvoiceOverdue(invoice)) return 'Overdue';
  if (invoice.paymentStatus === 'Pending') return 'Unpaid';
  return invoice.paymentStatus || 'Unpaid';
}

export function getInvoiceOutstanding(invoice) {
  if (!invoice) return 0;
  if (invoice.paymentStatus === 'Cancelled' || invoice.paymentStatus === 'Refunded') return 0;
  const total = Number(invoice.totalAmount) || 0;
  const paid = Number(invoice.paidAmount) || 0;
  return Math.max(0, total - paid);
}

export function getTotalInvoiceValue(invoices = []) {
  return invoices
    .filter((i) => i.paymentStatus !== 'Cancelled')
    .reduce((sum, inv) => sum + (Number(inv.totalAmount) || 0), 0);
}

export function getTotalSuccessfulPayments(transactions = []) {
  return transactions
    .filter(isSuccessfulPaymentTransaction)
    .reduce((sum, txn) => sum + (Number(txn.amount) || 0), 0);
}

export function getCompletedRefundsTotal(refunds = []) {
  return refunds
    .filter(isCompletedRefund)
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
}

export function getRefundedTotalForInvoice(invoiceId, refunds = []) {
  return refunds
    .filter((r) => r.invoiceId === invoiceId && isCompletedRefund(r))
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
}

export function getReservedRefundTotalForInvoice(invoiceId, refunds = []) {
  return refunds
    .filter(
      (r) =>
        r.invoiceId === invoiceId &&
        (r.status === 'Pending' || r.status === 'Approved' || r.status === 'Processed')
    )
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
}

export function getRefundableAmount(invoice, refunds = [], includePendingReservation = false) {
  if (!invoice || invoice.paymentStatus === 'Cancelled') return 0;
  const paid = Number(invoice.paidAmount) || 0;
  const deducted = includePendingReservation
    ? getReservedRefundTotalForInvoice(invoice.id, refunds)
    : getRefundedTotalForInvoice(invoice.id, refunds);
  return Math.max(0, paid - deducted);
}

export function getDailyCollections(transactions = [], targetDate = dayjs().format('YYYY-MM-DD')) {
  return transactions
    .filter((t) => t.date === targetDate && isSuccessfulPaymentTransaction(t))
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
}

export function getMonthlyCollections(transactions = [], yearMonth = dayjs().format('YYYY-MM')) {
  return transactions
    .filter((t) => String(t.date || '').startsWith(yearMonth) && isSuccessfulPaymentTransaction(t))
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
}

export function getApprovedExpensesTotal(expenses = []) {
  return expenses
    .filter((e) => e.approvalStatus === 'Approved')
    .reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
}

export function getPaidExpensesTotal(expenses = []) {
  return expenses
    .filter(isApprovedPaidExpense)
    .reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
}

export function getPendingExpensesTotal(expenses = []) {
  return expenses
    .filter((e) => e.approvalStatus === 'Pending')
    .reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
}

export function buildCollectionsSummary({
  transactions = [],
  invoices = [],
  refunds = [],
}) {
  const today = dayjs().format('YYYY-MM-DD');
  const currentMonth = dayjs().format('YYYY-MM');

  const successfulTxns = transactions.filter(isSuccessfulPaymentTransaction);
  const dailyTotal = getDailyCollections(successfulTxns, today);
  const monthlyTotal = getMonthlyCollections(successfulTxns, currentMonth);
  const totalCollected = getTotalSuccessfulPayments(successfulTxns);
  const completedRefunds = getCompletedRefundsTotal(refunds);
  const netCollections = Math.max(0, totalCollected - completedRefunds);

  const deptBuckets = {};
  successfulTxns.forEach((txn) => {
    const dept = txn.department || 'General Medicine';
    if (!deptBuckets[dept]) {
      deptBuckets[dept] = { department: dept, collected: 0, count: 0 };
    }
    deptBuckets[dept].collected += Number(txn.amount) || 0;
    deptBuckets[dept].count += 1;
  });

  const departmentCollections = Object.values(deptBuckets).sort(
    (a, b) => b.collected - a.collected
  );

  // Daily trend over last 7 days
  const dailyTrend = Array.from({ length: 7 }, (_, idx) => {
    const dateObj = dayjs().subtract(6 - idx, 'day');
    const iso = dateObj.format('YYYY-MM-DD');
    const collected = getDailyCollections(successfulTxns, iso);
    const refunded = refunds
      .filter((r) => isCompletedRefund(r) && (r.processedDate || r.requestedDate) === iso)
      .reduce((s, r) => s + (Number(r.amount) || 0), 0);
    return {
      date: iso,
      label: dateObj.format('DD MMM'),
      collected,
      refunded,
      net: Math.max(0, collected - refunded),
    };
  });

  const outstandingReceivables = invoices
    .filter((i) => i.paymentStatus !== 'Cancelled')
    .reduce((s, inv) => s + getInvoiceOutstanding(inv), 0);

  return {
    dailyTotal,
    monthlyTotal,
    totalCollected,
    completedRefunds,
    netCollections,
    outstandingReceivables,
    successfulCount: successfulTxns.length,
    departmentCollections,
    dailyTrend,
  };
}

/**
 * Centralized accounting engine used identically by Finance Overview, Financial Reports,
 * Admin Executive Dashboard, and Portal Analytics.
 */
export function aggregateFinancialMetrics({
  invoices = [],
  expenses = [],
  refunds = [],
  transactions = [],
}) {
  const today = dayjs().format('YYYY-MM-DD');
  const activeInvoices = invoices.filter((i) => i.paymentStatus !== 'Cancelled');

  // Billed value vs Actually Realized Collected Revenue (Strictly Verified/Completed payments)
  const totalBilledRevenue = getTotalInvoiceValue(activeInvoices);
  const successfulPaymentsTotal = getTotalSuccessfulPayments(transactions);
  const collectedFromInvoices = activeInvoices.reduce(
    (sum, inv) => sum + (Number(inv.paidAmount) || 0),
    0
  );

  // Completed refunds only (Pending refunds never deduct revenue)
  const totalRefunded = getCompletedRefundsTotal(refunds);
  const pendingRefundsAmount = refunds
    .filter((r) => r.status === 'Pending')
    .reduce((s, r) => s + (Number(r.amount) || 0), 0);

  // Gross received cash base uses actual successful transactions when present
  const realizedCashBase =
    transactions.length > 0 ? successfulPaymentsTotal : collectedFromInvoices;
  const netCollected = Math.max(0, realizedCashBase - totalRefunded);

  // Today's verified collections (Strictly ignores Pending & Failed payment rows)
  const todaysCollection = getDailyCollections(transactions, today);
  const monthlyCollection = getMonthlyCollections(transactions, dayjs().format('YYYY-MM'));

  // Receivables (Pending / Partially Paid / Overdue invoices)
  const outstandingDues = activeInvoices.reduce(
    (sum, inv) => sum + getInvoiceOutstanding(inv),
    0
  );
  const pendingInvoices = activeInvoices.filter((inv) => {
    const status = getInvoiceStatus(inv);
    return status === 'Unpaid' || status === 'Pending' || status === 'Partially Paid' || status === 'Overdue';
  });
  const pendingPaymentsCount = pendingInvoices.length;
  const overdueDues = activeInvoices
    .filter((inv) => isInvoiceOverdue(inv))
    .reduce((sum, inv) => sum + getInvoiceOutstanding(inv), 0);

  // Expenses strictly split between Pending, Approved, and Approved+Paid
  const paidExpenses = getPaidExpensesTotal(expenses);
  const approvedExpenses = getApprovedExpensesTotal(expenses);
  const pendingExpenses = getPendingExpensesTotal(expenses);

  // Net operating revenue = Net Collected Revenue (Receipts - Processed Refunds) - Approved & Paid Expenses
  const netRevenue = netCollected - paidExpenses;

  const collectionRate = totalBilledRevenue
    ? Math.min(100, Math.round((collectedFromInvoices / totalBilledRevenue) * 100))
    : 0;

  return {
    totalRevenue: realizedCashBase,
    totalBilledRevenue,
    collectedFromInvoices,
    netCollected,
    todaysCollection,
    monthlyCollection,
    pendingPaymentsCount,
    pendingPaymentsAmount: outstandingDues,
    outstandingDues,
    overdueDues,
    totalExpenses: paidExpenses,
    approvedExpenses,
    pendingExpenses,
    totalRefunded,
    pendingRefundsAmount,
    netRevenue,
    collectionRate,
  };
}

export function aggregateDepartmentRevenue(invoices = [], transactions = []) {
  const canonical = [
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'Pediatrics',
    'General Medicine',
    'Dermatology',
  ];
  const buckets = {
    Cardiology: 0,
    Neurology: 0,
    Orthopedics: 0,
    Pediatrics: 0,
    'General Medicine': 0,
    Dermatology: 0,
    'Other Departments': 0,
  };

  invoices
    .filter((i) => i.paymentStatus !== 'Cancelled')
    .forEach((inv) => {
      const amt = Number(inv.totalAmount) || 0;
      const key = canonical.includes(inv.department)
        ? inv.department
        : 'Other Departments';
      buckets[key] += amt;
    });

  const collectedBuckets = {};
  transactions
    .filter(isSuccessfulPaymentTransaction)
    .forEach((txn) => {
      const key = canonical.includes(txn.department)
        ? txn.department
        : 'Other Departments';
      collectedBuckets[key] = (collectedBuckets[key] || 0) + (Number(txn.amount) || 0);
    });

  const total = Object.values(buckets).reduce((s, v) => s + v, 0) || 1;
  const palette = {
    Cardiology: '#147F80',
    Neurology: '#172B3A',
    Orthopedics: '#2C8C7C',
    Pediatrics: '#3B82F6',
    'General Medicine': '#16A37A',
    Dermatology: '#E5A23C',
    'Other Departments': '#64748B',
  };

  return Object.entries(buckets)
    .map(([name, value]) => ({
      name,
      value,
      collected: collectedBuckets[name] || 0,
      percentage: Math.round((value / total) * 1000) / 10,
      color: palette[name] || '#64748B',
    }))
    .filter((d) => d.value > 0);
}

export function normalizePaymentMethod(method = '') {
  const m = String(method).toLowerCase();
  if (m.includes('upi')) return 'UPI';
  if (m.includes('card')) return 'Credit/Debit Card';
  if (m.includes('cash')) return 'Cash';
  if (m.includes('insurance') || m.includes('tpa')) return 'Insurance';
  if (m.includes('bank') || m.includes('neft') || m.includes('rtgs') || m.includes('net')) {
    return 'Net Banking';
  }
  return 'UPI';
}

export function aggregatePaymentMethods(transactions = [], invoices = []) {
  const base = {
    UPI: { method: 'UPI', amount: 0, count: 0, color: '#147F80' },
    'Credit/Debit Card': { method: 'Credit/Debit Card', amount: 0, count: 0, color: '#172B3A' },
    'Net Banking': { method: 'Net Banking', amount: 0, count: 0, color: '#3B82F6' },
    Cash: { method: 'Cash', amount: 0, count: 0, color: '#16A37A' },
    Insurance: { method: 'Insurance', amount: 0, count: 0, color: '#E5A23C' },
  };

  const source =
    transactions.length > 0
      ? transactions.filter(isSuccessfulPaymentTransaction)
      : invoices
          .filter((i) => i.paymentStatus !== 'Cancelled' && (Number(i.paidAmount) || 0) > 0)
          .map((i) => ({ amount: i.paidAmount, method: i.paymentMethod }));

  source.forEach((item) => {
    const key = normalizePaymentMethod(item.method);
    if (base[key]) {
      base[key].amount += Number(item.amount) || 0;
      base[key].count += 1;
    }
  });

  const total = Object.values(base).reduce((s, r) => s + r.amount, 0) || 1;
  return Object.values(base)
    .map((entry) => ({
      ...entry,
      percentage: Math.round((entry.amount / total) * 1000) / 10,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function buildRevenueVsExpenseSeries({
  invoices = [],
  expenses = [],
  transactions = [],
  refunds = [],
  period = '12m',
  startDate = '',
  endDate = '',
}) {
  const activeInv = invoices.filter((i) => {
    if (i.paymentStatus === 'Cancelled') return false;
    if (startDate && i.invoiceDate < startDate) return false;
    if (endDate && i.invoiceDate > endDate) return false;
    return true;
  });

  const successfulTxns = transactions.filter((t) => {
    if (!isSuccessfulPaymentTransaction(t)) return false;
    if (startDate && t.date < startDate) return false;
    if (endDate && t.date > endDate) return false;
    return true;
  });

  const validRefunds = refunds.filter((r) => isCompletedRefund(r));
  const paidExp = expenses.filter((e) => {
    if (!isApprovedPaidExpense(e)) return false;
    if (startDate && e.date < startDate) return false;
    if (endDate && e.date > endDate) return false;
    return true;
  });

  if (period === 'today') {
    const isoToday = dayjs().format('YYYY-MM-DD');
    const depts = ['Cardiology', 'Orthopedics', 'General Medicine', 'Neurology', 'Emergency Medicine'];
    const todayExpTotal = paidExp
      .filter((e) => e.date === isoToday)
      .reduce((s, e) => s + (Number(e.amount) || 0), 0);

    return depts.map((dept) => {
      const col = successfulTxns
        .filter((t) => t.date === isoToday && t.department === dept)
        .reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const billed = activeInv
        .filter((i) => i.invoiceDate === isoToday && i.department === dept)
        .reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
      const rfd = validRefunds
        .filter((r) => (r.processedDate || r.requestedDate) === isoToday)
        .reduce((s, r) => s + (Number(r.amount) || 0), 0);
      const exp = Math.round(todayExpTotal / depts.length);
      const revenue = Math.max(0, (col || billed) - (dept === 'Cardiology' ? rfd : 0));
      return {
        label: dept === 'General Medicine' ? 'Gen. Med' : dept === 'Emergency Medicine' ? 'Emergency' : dept,
        revenue,
        billed,
        collected: col,
        expenses: exp,
        netRevenue: revenue - exp,
      };
    });
  }

  if (period === 'daily' || period === '7d') {
    const days = Array.from({ length: 7 }, (_, idx) => dayjs().subtract(6 - idx, 'day'));
    return days.map((dObj) => {
      const iso = dObj.format('YYYY-MM-DD');
      const billed = activeInv
        .filter((i) => i.invoiceDate === iso)
        .reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
      const col =
        transactions.length > 0
          ? successfulTxns
              .filter((t) => t.date === iso)
              .reduce((s, t) => s + (Number(t.amount) || 0), 0)
          : activeInv
              .filter((i) => i.invoiceDate === iso)
              .reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
      const rfd = validRefunds
        .filter((r) => (r.processedDate || r.requestedDate) === iso)
        .reduce((s, r) => s + (Number(r.amount) || 0), 0);
      const exp = paidExp
        .filter((e) => e.date === iso)
        .reduce((s, e) => s + (Number(e.amount) || 0), 0);
      const netCol = Math.max(0, col - rfd);
      return {
        label: dObj.format('DD MMM'),
        revenue: netCol,
        billed,
        collected: netCol,
        expenses: exp,
        netRevenue: netCol - exp,
      };
    });
  }

  if (period === 'weekly' || period === '30d') {
    return Array.from({ length: 5 }, (_, idx) => {
      const weekEnd = dayjs().subtract((4 - idx) * 6, 'day').endOf('day');
      const weekStart = weekEnd.subtract(5, 'day').startOf('day');
      const inRange = (dt) => {
        const d = dayjs(dt);
        return d.isValid() && !d.isBefore(weekStart) && !d.isAfter(weekEnd);
      };
      const liveBilled = activeInv
        .filter((i) => inRange(i.invoiceDate))
        .reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
      const liveCol =
        transactions.length > 0
          ? successfulTxns
              .filter((t) => inRange(t.date))
              .reduce((s, t) => s + (Number(t.amount) || 0), 0)
          : activeInv
              .filter((i) => inRange(i.invoiceDate))
              .reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
      const liveRfd = validRefunds
        .filter((r) => inRange(r.processedDate || r.requestedDate))
        .reduce((s, r) => s + (Number(r.amount) || 0), 0);
      const liveExp = paidExp
        .filter((e) => inRange(e.date))
        .reduce((s, e) => s + (Number(e.amount) || 0), 0);
      const netCol = Math.max(0, liveCol - liveRfd);
      return {
        label: weekStart.format('DD MMM'),
        revenue: netCol,
        billed: liveBilled,
        collected: netCol,
        expenses: liveExp,
        netRevenue: netCol - liveExp,
      };
    });
  }

  // Monthly: 3m (3 months), 12m (12 months), custom or default
  const monthCount = period === '3m' ? 3 : period === '12m' ? 12 : 6;
  const months = Array.from({ length: monthCount }, (_, idx) =>
    dayjs().subtract(monthCount - 1 - idx, 'month')
  );

  return months.map((mObj) => {
    const ym = mObj.format('YYYY-MM');
    const monthInv = activeInv.filter((i) => String(i.invoiceDate || '').startsWith(ym));
    const billed = monthInv.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
    const col =
      transactions.length > 0
        ? successfulTxns
            .filter((t) => String(t.date || '').startsWith(ym))
            .reduce((s, t) => s + (Number(t.amount) || 0), 0)
        : monthInv.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
    const rfd = validRefunds
      .filter((r) => String(r.processedDate || r.requestedDate || '').startsWith(ym))
      .reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const exp = paidExp
      .filter((e) => String(e.date || '').startsWith(ym))
      .reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const netCol = Math.max(0, col - rfd);

    return {
      label: mObj.format('MMM YY'),
      revenue: netCol,
      billed,
      collected: netCol,
      expenses: exp,
      netRevenue: netCol - exp,
    };
  });
}

export function aggregatePeriodComparisons(currentMetrics, revenueSeries = []) {
  if (!revenueSeries || revenueSeries.length < 2) {
    return {
      revenueDelta: null,
      expenseDelta: null,
    };
  }
  const latest = revenueSeries[revenueSeries.length - 1];
  const prev = revenueSeries[revenueSeries.length - 2];

  const calcDelta = (a, b) => {
    if (!b || b <= 0) return null;
    const pct = Math.round(((a - b) / b) * 1000) / 10;
    return {
      value: pct,
      formatted: `${pct >= 0 ? '+' : ''}${pct}%`,
      type: pct > 0 ? 'up' : pct < 0 ? 'down' : 'neutral',
    };
  };

  return {
    revenueDelta: calcDelta(latest.revenue, prev.revenue),
    expenseDelta: calcDelta(latest.expenses, prev.expenses),
    netMargin:
      currentMetrics.totalRevenue > 0
        ? Math.round((currentMetrics.netRevenue / currentMetrics.totalRevenue) * 1000) / 10
        : 0,
  };
}
