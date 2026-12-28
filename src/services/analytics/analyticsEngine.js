import dayjs from 'dayjs';
import {
  aggregateDepartmentRevenue,
  aggregatePaymentMethods,
  getInvoiceAgingDays,
  getInvoiceOutstanding,
  getInvoiceStatus,
  isInvoiceOverdue,
  formatDate,
  formatINR,
} from '../../utils/finance';
import {
  computeBedKpis,
  computeLengthOfStayDays,
  computeWardMetrics,
} from '../../utils/bedManagement';
import {
  computeSafeComparison,
  isDateInWindow,
} from '../../utils/analytics/dateRangeUtils';

function resolveInvoiceBillingType(inv) {
  if (inv?.billingType) return inv.billingType;
  const hasRoom = (inv?.items || []).some((it) =>
    String(it.category || '').toLowerCase().includes('room')
  );
  return hasRoom ? 'IP' : 'OP';
}

function summarizeFinancialSlice({
  invoices = [],
  paymentTransactions = [],
  expenses = [],
  refunds = [],
  insuranceClaims = [],
  startDate = '',
  endDate = '',
}) {
  const validInvoices = invoices.filter(
    (inv) =>
      inv.paymentStatus !== 'Cancelled' &&
      isDateInWindow(inv.invoiceDate, startDate, endDate)
  );

  const validTransactions = paymentTransactions.filter(
    (t) => t.status !== 'Reversed' && isDateInWindow(t.date, startDate, endDate)
  );

  const validExpenses = expenses.filter(
    (e) => e.approvalStatus !== 'Rejected' && isDateInWindow(e.date, startDate, endDate)
  );

  const validRefunds = refunds.filter((r) =>
    isDateInWindow(r.processedDate || r.requestedDate, startDate, endDate)
  );
  const processedRefunds = validRefunds.filter(
    (r) => r.status === 'Approved' || r.status === 'Processed'
  );

  const grossInvoiced = validInvoices.reduce(
    (s, inv) => s + (Number(inv.totalAmount) || 0),
    0
  );

  // Use actual payment transactions as collection source of truth
  const actualCollections = validTransactions.reduce(
    (s, t) => s + (Number(t.amount) || 0),
    0
  );

  const refundTotal = processedRefunds.reduce(
    (s, r) => s + (Number(r.amount) || 0),
    0
  );

  const netCollections = Math.max(0, actualCollections - refundTotal);
  const recordedExpenses = validExpenses.reduce(
    (s, e) => s + (Number(e.amount) || 0),
    0
  );
  const operatingSurplus = netCollections - recordedExpenses;

  const outstandingInvoices = validInvoices.filter(
    (inv) => getInvoiceOutstanding(inv) > 0
  );
  const outstandingBalance = outstandingInvoices.reduce(
    (s, inv) => s + getInvoiceOutstanding(inv),
    0
  );
  const overdueInvoices = outstandingInvoices.filter((inv) =>
    isInvoiceOverdue(inv)
  );
  const partiallyPaidInvoices = outstandingInvoices.filter(
    (inv) => getInvoiceStatus(inv) === 'Partially Paid'
  );
  const unpaidInvoices = outstandingInvoices.filter((inv) => {
    const st = getInvoiceStatus(inv);
    return st === 'Pending' || st === 'Overdue';
  });

  // Revenue Streams from actual invoice line items & OP/IP classification
  let opRevenue = 0;
  let ipRevenue = 0;
  let pharmacyRevenue = 0;
  let labRevenue = 0;
  let consultationRevenue = 0;
  let procedureRevenue = 0;
  let roomRevenue = 0;

  validInvoices.forEach((inv) => {
    const bType = resolveInvoiceBillingType(inv);
    const total = Number(inv.totalAmount) || 0;
    if (bType === 'IP') ipRevenue += total;
    else opRevenue += total;

    (inv.items || []).forEach((item) => {
      const lineTotal =
        (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0);
      const cat = String(item.category || '').toLowerCase();
      if (cat.includes('pharm')) pharmacyRevenue += lineTotal;
      else if (cat.includes('lab')) labRevenue += lineTotal;
      else if (cat.includes('room')) roomRevenue += lineTotal;
      else if (cat.includes('proc') || cat.includes('surg'))
        procedureRevenue += lineTotal;
      else if (cat.includes('consult')) consultationRevenue += lineTotal;
    });
  });

  const validClaims = insuranceClaims.filter((c) =>
    isDateInWindow(c.submittedDate, startDate, endDate)
  );

  return {
    validInvoices,
    validTransactions,
    validExpenses,
    validRefunds,
    processedRefunds,
    outstandingInvoices,
    overdueInvoices,
    partiallyPaidInvoices,
    unpaidInvoices,
    validClaims,
    grossInvoiced,
    invoiceCount: validInvoices.length,
    actualCollections,
    refundTotal,
    refundCount: processedRefunds.length,
    netCollections,
    recordedExpenses,
    operatingSurplus,
    outstandingBalance,
    opRevenue,
    ipRevenue,
    pharmacyRevenue,
    labRevenue,
    consultationRevenue,
    procedureRevenue,
    roomRevenue,
  };
}

export function buildFinancialSeries({
  invoices = [],
  paymentTransactions = [],
  expenses = [],
  refunds = [],
  granularity = 'monthly',
  startDate = '',
  endDate = '',
}) {
  const activeInv = invoices.filter(
    (i) =>
      i.paymentStatus !== 'Cancelled' &&
      isDateInWindow(i.invoiceDate, startDate, endDate)
  );
  const activeTxn = paymentTransactions.filter(
    (t) => t.status !== 'Reversed' && isDateInWindow(t.date, startDate, endDate)
  );
  const activeExp = expenses.filter(
    (e) =>
      e.approvalStatus !== 'Rejected' && isDateInWindow(e.date, startDate, endDate)
  );
  const activeRef = refunds.filter(
    (r) =>
      (r.status === 'Approved' || r.status === 'Processed') &&
      isDateInWindow(r.processedDate || r.requestedDate, startDate, endDate)
  );

  const computeBucket = (predicate) => {
    const invoiced = activeInv
      .filter((i) => predicate(i.invoiceDate))
      .reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
    const collections = activeTxn
      .filter((t) => predicate(t.date))
      .reduce((s, t) => s + (Number(t.amount) || 0), 0);
    const refAmt = activeRef
      .filter((r) => predicate(r.processedDate || r.requestedDate))
      .reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const expAmt = activeExp
      .filter((e) => predicate(e.date))
      .reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const netColl = Math.max(0, collections - refAmt);
    return {
      invoiced,
      collections,
      refunds: refAmt,
      netCollections: netColl,
      expenses: expAmt,
      netSurplus: netColl - expAmt,
    };
  };

  if (granularity === 'daily') {
    const days = Array.from({ length: 10 }, (_, idx) =>
      dayjs().subtract(9 - idx, 'day')
    );
    return days.map((dObj) => {
      const iso = dObj.format('YYYY-MM-DD');
      return {
        label: dObj.format('DD MMM'),
        ...computeBucket((dt) => String(dt || '').slice(0, 10) === iso),
      };
    });
  }

  if (granularity === 'weekly') {
    return Array.from({ length: 6 }, (_, idx) => {
      const endD = dayjs().subtract((5 - idx) * 7, 'day').endOf('day');
      const startD = endD.subtract(6, 'day').startOf('day');
      return {
        label: `${startD.format('DD MMM')}`,
        ...computeBucket((dt) => {
          const parsed = dayjs(dt);
          return parsed.isValid() && !parsed.isBefore(startD) && !parsed.isAfter(endD);
        }),
      };
    });
  }

  if (granularity === 'quarterly') {
    const now = dayjs();
    return Array.from({ length: 4 }, (_, idx) => {
      const qRef = now.subtract((3 - idx) * 3, 'month');
      const qNum = Math.floor(qRef.month() / 3) + 1;
      const qStart = qRef.month((qNum - 1) * 3).startOf('month');
      const qEnd = qStart.add(2, 'month').endOf('month');
      return {
        label: `Q${qNum} ${qStart.year()}`,
        ...computeBucket((dt) => {
          const parsed = dayjs(dt);
          return parsed.isValid() && !parsed.isBefore(qStart) && !parsed.isAfter(qEnd);
        }),
      };
    });
  }

  if (granularity === 'yearly') {
    const yrs = Array.from(
      new Set([
        dayjs().year() - 1,
        dayjs().year(),
        ...activeInv.map((i) => dayjs(i.invoiceDate).year()).filter((y) => !Number.isNaN(y)),
      ])
    ).sort();
    return yrs.map((yr) => ({
      label: String(yr),
      ...computeBucket((dt) => dayjs(dt).year() === yr),
    }));
  }

  // Monthly (6 months ending in current month)
  return Array.from({ length: 6 }, (_, idx) => {
    const mObj = dayjs().subtract(5 - idx, 'month');
    const ym = mObj.format('YYYY-MM');
    return {
      label: mObj.format('MMM YY'),
      ...computeBucket((dt) => String(dt || '').startsWith(ym)),
    };
  });
}

export function computeFinancialAnalytics({
  invoices = [],
  paymentTransactions = [],
  expenses = [],
  refunds = [],
  insuranceClaims = [],
  dateWindow,
}) {
  const cur = summarizeFinancialSlice({
    invoices,
    paymentTransactions,
    expenses,
    refunds,
    insuranceClaims,
    startDate: dateWindow.startDate,
    endDate: dateWindow.endDate,
  });

  const prev =
    dateWindow.prevStartDate || dateWindow.prevEndDate
      ? summarizeFinancialSlice({
          invoices,
          paymentTransactions,
          expenses,
          refunds,
          insuranceClaims,
          startDate: dateWindow.prevStartDate,
          endDate: dateWindow.prevEndDate,
        })
      : {
          grossInvoiced: 0,
          actualCollections: 0,
          outstandingBalance: 0,
          recordedExpenses: 0,
          netCollections: 0,
          operatingSurplus: 0,
        };

  const departmentRevenue = aggregateDepartmentRevenue(cur.validInvoices).map((d) => {
    const deptInvs = cur.validInvoices.filter((inv) => {
      const canonical = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'General Medicine', 'Dermatology'];
      const bucket = canonical.includes(inv.department) ? inv.department : 'Other Departments';
      return bucket === d.name;
    });
    const paid = deptInvs.reduce((s, inv) => s + (Number(inv.paidAmount) || 0), 0);
    const pending = deptInvs.reduce((s, inv) => s + getInvoiceOutstanding(inv), 0);
    return {
      ...d,
      department: d.name,
      total: d.value,
      paid,
      pending,
      count: deptInvs.length,
    };
  });
  const paymentDistribution = aggregatePaymentMethods(
    cur.validTransactions,
    cur.validInvoices
  ).map((p) => ({
    ...p,
    name: p.method,
    value: p.amount,
  }));

  // Expense Category Distribution (strictly from real expense records)
  const expCatMap = {};
  const expColors = [
    '#147F80',
    '#172B3A',
    '#3B82F6',
    '#E5A23C',
    '#16A37A',
    '#64748B',
    '#2C8C7C',
    '#DC5555',
  ];
  cur.validExpenses.forEach((e) => {
    const cat = e.category || 'Other Expenses';
    expCatMap[cat] = (expCatMap[cat] || 0) + (Number(e.amount) || 0);
  });
  const totalExpSum = cur.recordedExpenses || 1;
  const expenseCategories = Object.entries(expCatMap)
    .map(([name, value], idx) => ({
      name,
      value,
      percentage: Math.round((value / totalExpSum) * 1000) / 10,
      color: expColors[idx % expColors.length],
    }))
    .sort((a, b) => b.value - a.value);

  const recurringExpensesTotal = cur.validExpenses
    .filter((e) => e.recurring)
    .reduce((s, e) => s + (Number(e.amount) || 0), 0);

  // Refund classification (Full vs Partial based on original invoice amount)
  let fullRefunds = 0;
  let partialRefunds = 0;
  const refundReasonsMap = {};
  cur.validRefunds.forEach((r) => {
    const origInv = invoices.find((i) => i.id === r.invoiceId);
    if (origInv && (Number(r.amount) || 0) >= (Number(origInv.totalAmount) || 0)) {
      fullRefunds += 1;
    } else {
      partialRefunds += 1;
    }
    const reason = r.reason || 'Billing Adjustment';
    refundReasonsMap[reason] = (refundReasonsMap[reason] || 0) + (Number(r.amount) || 0);
  });

  // Department Dues & Invoice Ageing
  const deptDuesMap = {};
  const ageingBuckets = { '0–7 Days': 0, '8–30 Days': 0, '30+ Days': 0 };
  const patientDuesMap = {};

  cur.outstandingInvoices.forEach((inv) => {
    const due = getInvoiceOutstanding(inv);
    deptDuesMap[inv.department] = (deptDuesMap[inv.department] || 0) + due;
    patientDuesMap[inv.patientId] = (patientDuesMap[inv.patientId] || 0) + due;
    const age = getInvoiceAgingDays(inv);
    if (age <= 7) ageingBuckets['0–7 Days'] += due;
    else if (age <= 30) ageingBuckets['8–30 Days'] += due;
    else ageingBuckets['30+ Days'] += due;
  });

  const departmentDues = Object.entries(deptDuesMap)
    .map(([department, due]) => ({ department, due }))
    .sort((a, b) => b.due - a.due);

  return {
    ...cur,
    comparisons: {
      revenue: computeSafeComparison(cur.grossInvoiced, prev.grossInvoiced, dateWindow.prevLabel),
      collections: computeSafeComparison(cur.actualCollections, prev.actualCollections, dateWindow.prevLabel),
      outstanding: computeSafeComparison(cur.outstandingBalance, prev.outstandingBalance, dateWindow.prevLabel),
      expenses: computeSafeComparison(cur.recordedExpenses, prev.recordedExpenses, dateWindow.prevLabel),
      netRevenue: computeSafeComparison(cur.operatingSurplus, prev.operatingSurplus, dateWindow.prevLabel),
    },
    departmentRevenue,
    paymentDistribution,
    expenseCategories,
    recurringExpensesTotal,
    fullRefunds,
    partialRefunds,
    refundReasons: Object.entries(refundReasonsMap).map(([reason, amount]) => ({
      reason,
      amount,
    })),
    departmentDues,
    patientDuesMap,
    ageingBuckets: Object.entries(ageingBuckets).map(([bucket, amount]) => ({
      bucket,
      amount,
    })),
  };
}

export function computeOperationalAnalytics({
  patients = [],
  doctors = [],
  appointments = [],
  opVisits = [],
  admissions = [],
  wards = [],
  beds = [],
  allocationHistory = [],
  labRequests = [],
  medicines = [],
  pharmacyTransactions = [],
  prescriptions = [],
  dateWindow,
}) {
  const { startDate, endDate, prevStartDate, prevEndDate, prevLabel } = dateWindow;

  // 1. Patients (always count unique patient IDs)
  const registeredInWindow = patients.filter((p) =>
    isDateInWindow(p.registrationDate || p.registeredDate, startDate, endDate)
  );
  const prevRegistered =
    prevStartDate || prevEndDate
      ? patients.filter((p) =>
          isDateInWindow(p.registrationDate || p.registeredDate, prevStartDate, prevEndDate)
        ).length
      : 0;

  // Unique encounters per patient across appointments, OP visits & admissions
  const visitCounts = {};
  appointments.forEach((a) => {
    if (a.status !== 'Cancelled') visitCounts[a.patientId] = (visitCounts[a.patientId] || 0) + 1;
  });
  opVisits.forEach((v) => {
    visitCounts[v.patientId] = (visitCounts[v.patientId] || 0) + 1;
  });
  const returningPatientsCount = Object.values(visitCounts).filter((c) => c >= 2).length;

  const uniqueIpPatients = new Set(
    admissions
      .filter((a) => isDateInWindow(a.admissionDate, startDate, endDate))
      .map((a) => a.patientId)
  );
  const uniqueOpPatients = new Set(
    [
      ...opVisits.filter((v) => isDateInWindow(v.visitDate, startDate, endDate)).map((v) => v.patientId),
      ...appointments
        .filter((a) => a.status !== 'Cancelled' && isDateInWindow(a.date, startDate, endDate))
        .map((a) => a.patientId),
    ]
  );

  // Patient department distribution (unique patient IDs per dept)
  const deptPatientSets = {};
  [...appointments, ...opVisits, ...admissions].forEach((rec) => {
    if (!rec.department || !rec.patientId) return;
    if (!deptPatientSets[rec.department]) deptPatientSets[rec.department] = new Set();
    deptPatientSets[rec.department].add(rec.patientId);
  });
  const departmentPatients = Object.entries(deptPatientSets)
    .map(([department, set]) => ({ department, patients: set.size }))
    .sort((a, b) => b.patients - a.patients);

  const patientTrend = Array.from({ length: 6 }, (_, idx) => {
    const mObj = dayjs().subtract(5 - idx, 'month');
    const ym = mObj.format('YYYY-MM');
    const newRegs = patients.filter((p) =>
      String(p.registrationDate || p.registeredDate || '').startsWith(ym)
    ).length;
    const activeSet = new Set([
      ...appointments.filter((a) => String(a.date || '').startsWith(ym)).map((a) => a.patientId),
      ...opVisits.filter((v) => String(v.visitDate || '').startsWith(ym)).map((v) => v.patientId),
    ]);
    return {
      month: mObj.format('MMM YY'),
      registrations: newRegs,
      activeVisitors: activeSet.size,
    };
  });

  // 2. Appointments
  const scopedApts = appointments.filter((a) => isDateInWindow(a.date, startDate, endDate));
  const prevAptsCount =
    prevStartDate || prevEndDate
      ? appointments.filter((a) => isDateInWindow(a.date, prevStartDate, prevEndDate)).length
      : 0;
  const completedApts = scopedApts.filter((a) => a.status === 'Completed').length;
  const pendingApts = scopedApts.filter(
    (a) => a.status === 'Pending' || a.status === 'Upcoming'
  ).length;
  const cancelledApts = scopedApts.filter((a) => a.status === 'Cancelled').length;

  const aptTrend = Array.from({ length: 7 }, (_, idx) => {
    const dObj = dayjs().subtract(6 - idx, 'day');
    const iso = dObj.format('YYYY-MM-DD');
    const dayRows = appointments.filter((a) => a.date === iso);
    return {
      day: dObj.format('DD MMM'),
      completed: dayRows.filter((a) => a.status === 'Completed').length,
      upcoming: dayRows.filter((a) => a.status === 'Upcoming' || a.status === 'Pending').length,
      cancelled: dayRows.filter((a) => a.status === 'Cancelled').length,
    };
  });

  const deptAptMap = {};
  scopedApts.forEach((a) => {
    const dept = a.department || 'General';
    deptAptMap[dept] = (deptAptMap[dept] || 0) + 1;
  });
  const departmentAppointments = Object.entries(deptAptMap)
    .map(([department, count]) => ({ department, count }))
    .sort((a, b) => b.count - a.count);

  // 3. Doctors (strictly factual counts from actual doctors, appointments & OP visits)
  const docActivity = doctors.map((doc) => {
    const docApts = scopedApts.filter((a) => a.doctorId === doc.id);
    const docOp = opVisits.filter(
      (v) => v.doctorId === doc.id && isDateInWindow(v.visitDate, startDate, endDate)
    );
    return {
      id: doc.id,
      name: doc.name,
      department: doc.department,
      status: doc.status || 'Available',
      appointmentCount: docApts.length,
      consultationCount: docOp.length,
      completedCount: docApts.filter((a) => a.status === 'Completed').length,
    };
  });

  const availableDoctors = doctors.filter((d) => d.status === 'Available').length;
  const deptDocMap = {};
  doctors.forEach((d) => {
    deptDocMap[d.department] = (deptDocMap[d.department] || 0) + 1;
  });

  // 4. Bed & Ward Analytics (36 beds / 5 wards preserved cleanly)
  const bedKpis = computeBedKpis(beds);
  const wardMetrics = computeWardMetrics(wards, beds);
  const stayRows = allocationHistory.length > 0 ? allocationHistory : admissions;
  const totalLosDays = stayRows.reduce(
    (s, r) => s + computeLengthOfStayDays(r.admissionDate, r.dischargeDate || r.actualDischargeDate),
    0
  );
  const avgLengthOfStay = stayRows.length
    ? Math.round((totalLosDays / stayRows.length) * 10) / 10
    : 0;

  // 5. Laboratory Analytics
  const scopedLabs = labRequests.filter((l) =>
    isDateInWindow(l.requestDate, startDate, endDate)
  );
  const labCompleted = scopedLabs.filter((l) => l.testStatus === 'Completed').length;
  const labPending = scopedLabs.filter(
    (l) => l.testStatus === 'Processing' || l.testStatus === 'Pending'
  ).length;
  const labCancelled = scopedLabs.filter((l) => l.testStatus === 'Cancelled').length;

  const docDeptLookup = {};
  doctors.forEach((d) => {
    docDeptLookup[d.id] = d.department;
  });
  const labDeptMap = {};
  scopedLabs.forEach((l) => {
    const dept = docDeptLookup[l.doctorId] || 'General Medicine';
    labDeptMap[dept] = (labDeptMap[dept] || 0) + 1;
  });

  // 6. Pharmacy Analytics
  const scopedPharmTx = pharmacyTransactions.filter((t) =>
    isDateInWindow(t.date, startDate, endDate)
  );
  const scopedRx = prescriptions.filter((r) =>
    isDateInWindow(r.prescribedDate, startDate, endDate)
  );
  const pharmSales = scopedPharmTx
    .filter((t) => t.type === 'Dispense')
    .reduce((s, t) => s + (Number(t.totalValue) || 0), 0);
  const pharmCompletedOrders = scopedRx.filter((r) => r.status === 'Dispensed' || r.status === 'Completed').length;
  const pharmPendingOrders = scopedRx.filter((r) => r.status === 'Active' || r.status === 'Pending').length;

  const medCatMap = {};
  medicines.forEach((m) => {
    const cat = m.category || 'General';
    medCatMap[cat] = (medCatMap[cat] || 0) + 1;
  });
  const medicineCategoryDist = Object.entries(medCatMap)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  return {
    patients: {
      totalRegistered: patients.length,
      newInWindow: registeredInWindow.length,
      returningCount: returningPatientsCount,
      opCount: uniqueOpPatients.size,
      ipCount: uniqueIpPatients.size,
      trend: patientTrend,
      byDepartment: departmentPatients,
      delta: computeSafeComparison(registeredInWindow.length, prevRegistered, prevLabel),
    },
    appointments: {
      total: scopedApts.length,
      completed: completedApts,
      pending: pendingApts,
      cancelled: cancelledApts,
      trend: aptTrend,
      byDepartment: departmentAppointments,
      delta: computeSafeComparison(scopedApts.length, prevAptsCount, prevLabel),
    },
    doctors: {
      total: doctors.length,
      available: availableDoctors,
      byDoctor: docActivity,
      byDepartment: Object.entries(deptDocMap).map(([department, count]) => ({
        department,
        count,
      })),
    },
    beds: {
      ...bedKpis,
      totalBeds: bedKpis.total,
      occupiedBeds: bedKpis.occupied,
      availableBeds: bedKpis.available,
      reservedBeds: bedKpis.reserved,
      cleaningBeds: bedKpis.cleaning,
      maintenanceBeds: bedKpis.maintenance,
      wardMetrics,
      avgLengthOfStay,
      totalAdmissionsCount: admissions.filter((a) =>
        isDateInWindow(a.admissionDate, startDate, endDate)
      ).length,
    },
    laboratory: {
      total: scopedLabs.length,
      completed: labCompleted,
      pending: labPending,
      cancelled: labCancelled,
      byDepartment: Object.entries(labDeptMap).map(([department, count]) => ({
        department,
        count,
      })),
    },
    pharmacy: {
      totalOrders: scopedRx.length,
      completedOrders: pharmCompletedOrders,
      pendingOrders: pharmPendingOrders,
      dispenseTransactions: scopedPharmTx.filter((t) => t.type === 'Dispense').length,
      salesTotal: pharmSales,
      categoryDistribution: medicineCategoryDist,
    },
  };
}

export const REPORT_CATALOG = [
  { id: 'daily-collection', category: 'Financial', label: 'Daily Collection Report' },
  { id: 'monthly-revenue', category: 'Financial', label: 'Monthly Revenue Report' },
  { id: 'annual-financial', category: 'Financial', label: 'Annual Financial Report' },
  { id: 'invoices', category: 'Financial', label: 'Invoice Register Report' },
  { id: 'payments', category: 'Financial', label: 'Payment Transactions Report' },
  { id: 'outstanding', category: 'Financial', label: 'Outstanding Dues Report' },
  { id: 'refunds', category: 'Financial', label: 'Refund & Reversal Report' },
  { id: 'expenses', category: 'Financial', label: 'Operating Expenses Report' },
  { id: 'insurance', category: 'Financial', label: 'Insurance Claims Report' },
  { id: 'dept-revenue', category: 'Financial', label: 'Department Revenue Report' },
  { id: 'patient-reg', category: 'Operational', label: 'Patient Registration Report' },
  { id: 'appointments', category: 'Operational', label: 'Appointment Activity Report' },
  { id: 'doctor-activity', category: 'Operational', label: 'Doctor Activity Report' },
  { id: 'bed-occupancy', category: 'Operational', label: 'Bed & Ward Occupancy Report' },
  { id: 'adm-discharge', category: 'Operational', label: 'Admission & Discharge Report' },
  { id: 'laboratory', category: 'Operational', label: 'Laboratory Diagnostics Report' },
  { id: 'pharmacy', category: 'Operational', label: 'Pharmacy Dispense Report' },
];

export function buildParameterizedReport({
  reportId,
  filters,
  hospitalData,
}) {
  const {
    invoices = [],
    paymentTransactions = [],
    expenses = [],
    refunds = [],
    insuranceClaims = [],
    patients = [],
    doctors = [],
    appointments = [],
    admissions = [],
    wards = [],
    beds = [],
    labRequests = [],
    pharmacyTransactions = [],
    getPatientById,
    getDoctorById,
  } = hospitalData;

  const {
    startDate = '',
    endDate = '',
    department = 'All',
    doctorId = 'All',
    patientId = 'All',
    billingType = 'All',
    paymentMethod = 'All',
    invoiceStatus = 'All',
    transactionStatus = 'All',
  } = filters || {};

  const matchInv = (inv) => {
    if (!isDateInWindow(inv.invoiceDate, startDate, endDate)) return false;
    if (department !== 'All' && inv.department !== department) return false;
    if (patientId !== 'All' && inv.patientId !== patientId) return false;
    if (billingType !== 'All' && resolveInvoiceBillingType(inv) !== billingType) return false;
    if (paymentMethod !== 'All' && inv.paymentMethod !== paymentMethod) return false;
    if (invoiceStatus !== 'All' && getInvoiceStatus(inv) !== invoiceStatus) return false;
    return true;
  };

  const patName = (pid) => getPatientById?.(pid)?.fullName || pid;
  const docName = (did) => getDoctorById?.(did)?.name || did;

  switch (reportId) {
    case 'daily-collection':
    case 'monthly-revenue':
    case 'annual-financial': {
      const gran =
        reportId === 'daily-collection'
          ? 'daily'
          : reportId === 'annual-financial'
          ? 'yearly'
          : 'monthly';
      const scopedInv = invoices.filter(matchInv);
      const series = buildFinancialSeries({
        invoices: scopedInv,
        paymentTransactions: paymentTransactions.filter(
          (t) =>
            (department === 'All' || t.department === department) &&
            (paymentMethod === 'All' || t.method === paymentMethod) &&
            (transactionStatus === 'All' || t.status === transactionStatus)
        ),
        expenses,
        refunds,
        granularity: gran,
        startDate,
        endDate,
      });
      const totInv = series.reduce((s, r) => s + r.invoiced, 0);
      const totCol = series.reduce((s, r) => s + r.netCollections, 0);
      const totExp = series.reduce((s, r) => s + r.expenses, 0);
      return {
        summary: [
          { label: 'Total Billed', value: formatINR(totInv) },
          { label: 'Net Collections', value: formatINR(totCol) },
          { label: 'Recorded Expenses', value: formatINR(totExp) },
          { label: 'Operating Surplus', value: formatINR(totCol - totExp) },
        ],
        columns: [
          { key: 'label', label: 'Period' },
          { key: 'invoiced', label: 'Billed Revenue', align: 'right', format: 'inr' },
          { key: 'collections', label: 'Gross Collections', align: 'right', format: 'inr' },
          { key: 'refunds', label: 'Refunds', align: 'right', format: 'inr' },
          { key: 'netCollections', label: 'Net Collections', align: 'right', format: 'inr' },
          { key: 'expenses', label: 'Expenses', align: 'right', format: 'inr' },
          { key: 'netSurplus', label: 'Operating Surplus', align: 'right', format: 'inr' },
        ],
        rows: series,
      };
    }

    case 'invoices':
    case 'outstanding': {
      const list = invoices
        .filter(matchInv)
        .filter((inv) =>
          reportId === 'outstanding'
            ? inv.paymentStatus !== 'Cancelled' && getInvoiceOutstanding(inv) > 0
            : true
        );
      const billedSum = list
        .filter((i) => i.paymentStatus !== 'Cancelled')
        .reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
      const paidSum = list.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
      const dueSum = list.reduce((s, i) => s + getInvoiceOutstanding(i), 0);
      return {
        summary: [
          { label: 'Invoices Matched', value: String(list.length) },
          { label: 'Valid Billed Total', value: formatINR(billedSum) },
          { label: 'Paid Amount', value: formatINR(paidSum) },
          { label: 'Outstanding Due', value: formatINR(dueSum) },
        ],
        columns: [
          { key: 'id', label: 'Invoice ID' },
          { key: 'patient', label: 'Patient' },
          { key: 'department', label: 'Department' },
          { key: 'type', label: 'Type' },
          { key: 'date', label: 'Issued Date' },
          { key: 'totalAmount', label: 'Total', align: 'right', format: 'inr' },
          { key: 'paidAmount', label: 'Paid', align: 'right', format: 'inr' },
          { key: 'balance', label: 'Balance', align: 'right', format: 'inr' },
          { key: 'status', label: 'Status' },
        ],
        rows: list.map((inv) => ({
          id: inv.id,
          patient: patName(inv.patientId),
          department: inv.department,
          type: resolveInvoiceBillingType(inv),
          date: formatDate(inv.invoiceDate),
          totalAmount: Number(inv.totalAmount) || 0,
          paidAmount: Number(inv.paidAmount) || 0,
          balance: getInvoiceOutstanding(inv),
          status: getInvoiceStatus(inv),
        })),
      };
    }

    case 'payments': {
      const list = paymentTransactions.filter((t) => {
        if (!isDateInWindow(t.date, startDate, endDate)) return false;
        if (department !== 'All' && t.department !== department) return false;
        if (patientId !== 'All' && t.patientId !== patientId) return false;
        if (paymentMethod !== 'All' && t.method !== paymentMethod) return false;
        if (transactionStatus !== 'All' && t.status !== transactionStatus) return false;
        return true;
      });
      const sum = list.reduce((s, t) => s + (Number(t.amount) || 0), 0);
      return {
        summary: [
          { label: 'Transactions', value: String(list.length) },
          { label: 'Total Settled', value: formatINR(sum) },
          { label: 'Verified Count', value: String(list.filter((t) => t.status === 'Verified').length) },
        ],
        columns: [
          { key: 'id', label: 'Txn ID' },
          { key: 'invoiceId', label: 'Invoice' },
          { key: 'patient', label: 'Patient' },
          { key: 'department', label: 'Department' },
          { key: 'method', label: 'Method' },
          { key: 'date', label: 'Date' },
          { key: 'amount', label: 'Amount', align: 'right', format: 'inr' },
          { key: 'status', label: 'Status' },
        ],
        rows: list.map((t) => ({
          id: t.id,
          invoiceId: t.invoiceId || 'Advance',
          patient: patName(t.patientId),
          department: t.department || 'General',
          method: t.method,
          date: formatDate(t.date),
          amount: Number(t.amount) || 0,
          status: t.status,
        })),
      };
    }

    case 'refunds': {
      const list = refunds.filter((r) => {
        if (!isDateInWindow(r.processedDate || r.requestedDate, startDate, endDate)) return false;
        if (patientId !== 'All' && r.patientId !== patientId) return false;
        return true;
      });
      const sum = list.reduce((s, r) => s + (Number(r.amount) || 0), 0);
      return {
        summary: [
          { label: 'Refund Requests', value: String(list.length) },
          { label: 'Total Refund Value', value: formatINR(sum) },
        ],
        columns: [
          { key: 'id', label: 'Refund ID' },
          { key: 'invoiceId', label: 'Invoice' },
          { key: 'transactionId', label: 'Original Txn' },
          { key: 'patient', label: 'Patient' },
          { key: 'reason', label: 'Reason' },
          { key: 'date', label: 'Date' },
          { key: 'amount', label: 'Amount', align: 'right', format: 'inr' },
          { key: 'status', label: 'Status' },
        ],
        rows: list.map((r) => ({
          id: r.id,
          invoiceId: r.invoiceId,
          transactionId: r.transactionId || 'N/A',
          patient: patName(r.patientId),
          reason: r.reason,
          date: formatDate(r.requestedDate),
          amount: Number(r.amount) || 0,
          status: r.status,
        })),
      };
    }

    case 'expenses': {
      const list = expenses.filter((e) =>
        isDateInWindow(e.date, startDate, endDate)
      );
      const sum = list.reduce((s, e) => s + (Number(e.amount) || 0), 0);
      return {
        summary: [
          { label: 'Vouchers', value: String(list.length) },
          { label: 'Total Spend', value: formatINR(sum) },
          { label: 'Recurring Vouchers', value: String(list.filter((e) => e.recurring).length) },
        ],
        columns: [
          { key: 'id', label: 'Voucher ID' },
          { key: 'title', label: 'Expense' },
          { key: 'category', label: 'Category' },
          { key: 'vendor', label: 'Vendor' },
          { key: 'date', label: 'Date' },
          { key: 'amount', label: 'Amount', align: 'right', format: 'inr' },
          { key: 'status', label: 'Approval' },
        ],
        rows: list.map((e) => ({
          id: e.id,
          title: e.title,
          category: e.category,
          vendor: e.vendor,
          date: formatDate(e.date),
          amount: Number(e.amount) || 0,
          status: e.approvalStatus,
        })),
      };
    }

    case 'insurance': {
      const list = insuranceClaims.filter((c) => {
        if (!isDateInWindow(c.submittedDate, startDate, endDate)) return false;
        if (patientId !== 'All' && c.patientId !== patientId) return false;
        return true;
      });
      return {
        summary: [
          { label: 'Claims Count', value: String(list.length) },
          {
            label: 'Claimed Total',
            value: formatINR(list.reduce((s, c) => s + (Number(c.claimedAmount) || 0), 0)),
          },
          {
            label: 'Approved / Settled',
            value: formatINR(list.reduce((s, c) => s + (Number(c.approvedAmount) || 0), 0)),
          },
        ],
        columns: [
          { key: 'id', label: 'Claim ID' },
          { key: 'invoiceId', label: 'Invoice' },
          { key: 'patient', label: 'Patient' },
          { key: 'providerName', label: 'Insurer / TPA' },
          { key: 'policyNumber', label: 'Policy No' },
          { key: 'claimedAmount', label: 'Claimed', align: 'right', format: 'inr' },
          { key: 'approvedAmount', label: 'Approved', align: 'right', format: 'inr' },
          { key: 'status', label: 'Status' },
        ],
        rows: list.map((c) => ({
          id: c.id,
          invoiceId: c.invoiceId,
          patient: patName(c.patientId),
          providerName: c.providerName,
          policyNumber: c.policyNumber,
          claimedAmount: Number(c.claimedAmount) || 0,
          approvedAmount: Number(c.approvedAmount) || 0,
          status: c.status,
        })),
      };
    }

    case 'dept-revenue': {
      const list = aggregateDepartmentRevenue(
        invoices.filter((inv) => inv.paymentStatus !== 'Cancelled' && matchInv(inv))
      );
      return {
        summary: [
          { label: 'Departments Active', value: String(list.length) },
          {
            label: 'Combined Revenue',
            value: formatINR(list.reduce((s, d) => s + d.value, 0)),
          },
        ],
        columns: [
          { key: 'name', label: 'Department' },
          { key: 'value', label: 'Total Billed', align: 'right', format: 'inr' },
          { key: 'percentage', label: 'Contribution %', align: 'right' },
        ],
        rows: list.map((d) => ({
          name: d.name,
          value: d.value,
          percentage: `${d.percentage}%`,
        })),
      };
    }

    case 'patient-reg': {
      const list = patients.filter(
        (p) =>
          isDateInWindow(p.registrationDate || p.registeredDate, startDate, endDate) &&
          (patientId === 'All' || p.id === patientId)
      );
      return {
        summary: [
          { label: 'Registered Patients', value: String(list.length) },
          { label: 'Admitted Status', value: String(list.filter((p) => p.status === 'Admitted').length) },
        ],
        columns: [
          { key: 'id', label: 'MRN' },
          { key: 'fullName', label: 'Patient Name' },
          { key: 'gender', label: 'Gender' },
          { key: 'bloodGroup', label: 'Blood' },
          { key: 'phone', label: 'Contact' },
          { key: 'regDate', label: 'Registered' },
          { key: 'status', label: 'Status' },
        ],
        rows: list.map((p) => ({
          id: p.id,
          fullName: p.fullName,
          gender: p.gender,
          bloodGroup: p.bloodGroup,
          phone: p.phone,
          regDate: formatDate(p.registrationDate || p.registeredDate),
          status: p.status || 'Active',
        })),
      };
    }

    case 'appointments': {
      const list = appointments.filter((a) => {
        if (!isDateInWindow(a.date, startDate, endDate)) return false;
        if (department !== 'All' && a.department !== department) return false;
        if (doctorId !== 'All' && a.doctorId !== doctorId) return false;
        if (patientId !== 'All' && a.patientId !== patientId) return false;
        return true;
      });
      return {
        summary: [
          { label: 'Total Appointments', value: String(list.length) },
          { label: 'Completed', value: String(list.filter((a) => a.status === 'Completed').length) },
          { label: 'Cancelled', value: String(list.filter((a) => a.status === 'Cancelled').length) },
        ],
        columns: [
          { key: 'id', label: 'Appt ID' },
          { key: 'patient', label: 'Patient' },
          { key: 'doctor', label: 'Doctor' },
          { key: 'department', label: 'Department' },
          { key: 'date', label: 'Date' },
          { key: 'timeSlot', label: 'Slot' },
          { key: 'status', label: 'Status' },
        ],
        rows: list.map((a) => ({
          id: a.id,
          patient: patName(a.patientId),
          doctor: docName(a.doctorId),
          department: a.department,
          date: formatDate(a.date),
          timeSlot: a.timeSlot,
          status: a.status,
        })),
      };
    }

    case 'doctor-activity': {
      const list = doctors
        .filter((d) => (department === 'All' || d.department === department) && (doctorId === 'All' || d.id === doctorId))
        .map((doc) => {
          const docApts = appointments.filter(
            (a) => a.doctorId === doc.id && isDateInWindow(a.date, startDate, endDate)
          );
          return {
            id: doc.id,
            name: doc.name,
            department: doc.department,
            status: doc.status || 'Available',
            totalApts: docApts.length,
            completed: docApts.filter((a) => a.status === 'Completed').length,
            fee: Number(doc.consultationFee) || 0,
          };
        });
      return {
        summary: [
          { label: 'Doctors Listed', value: String(list.length) },
          { label: 'Total Consultations', value: String(list.reduce((s, d) => s + d.completed, 0)) },
        ],
        columns: [
          { key: 'id', label: 'Doctor ID' },
          { key: 'name', label: 'Physician' },
          { key: 'department', label: 'Department' },
          { key: 'totalApts', label: 'Appointments', align: 'right' },
          { key: 'completed', label: 'Completed', align: 'right' },
          { key: 'fee', label: 'Consult Fee', align: 'right', format: 'inr' },
          { key: 'status', label: 'Availability' },
        ],
        rows: list,
      };
    }

    case 'bed-occupancy': {
      const wardRows = computeWardMetrics(wards, beds).filter(
        (w) => department === 'All' || w.department === department
      );
      const kpis = computeBedKpis(beds);
      return {
        summary: [
          { label: 'Total Hospital Beds', value: String(kpis.total) },
          { label: 'Occupied', value: String(kpis.occupied) },
          { label: 'Available Ready', value: String(kpis.available) },
          { label: 'Occupancy Rate', value: `${kpis.occupancyRate}%` },
        ],
        columns: [
          { key: 'wardNumber', label: 'Code' },
          { key: 'name', label: 'Ward' },
          { key: 'department', label: 'Department' },
          { key: 'total', label: 'Total', align: 'right' },
          { key: 'occupied', label: 'Occupied', align: 'right' },
          { key: 'available', label: 'Available', align: 'right' },
          { key: 'cleaning', label: 'Cleaning', align: 'right' },
          { key: 'maintenance', label: 'Maint.', align: 'right' },
          { key: 'occupancyPct', label: 'Occupancy', align: 'right' },
        ],
        rows: wardRows.map((w) => ({
          ...w,
          occupancyPct: `${w.occupancyPct}%`,
        })),
      };
    }

    case 'adm-discharge': {
      const list = admissions.filter((a) => {
        if (!isDateInWindow(a.admissionDate, startDate, endDate)) return false;
        if (department !== 'All' && a.department !== department) return false;
        if (patientId !== 'All' && a.patientId !== patientId) return false;
        return true;
      });
      return {
        summary: [
          { label: 'Admissions', value: String(list.length) },
          { label: 'Active Inpatients', value: String(list.filter((a) => a.status !== 'Discharged').length) },
          { label: 'Discharged', value: String(list.filter((a) => a.status === 'Discharged').length) },
        ],
        columns: [
          { key: 'id', label: 'Admission ID' },
          { key: 'patient', label: 'Patient' },
          { key: 'ward', label: 'Ward' },
          { key: 'bedNumber', label: 'Bed' },
          { key: 'admitted', label: 'Admitted' },
          { key: 'los', label: 'LOS Days', align: 'right' },
          { key: 'status', label: 'Status' },
        ],
        rows: list.map((a) => ({
          id: a.id,
          patient: patName(a.patientId),
          ward: a.ward,
          bedNumber: a.bedNumber,
          admitted: formatDate(a.admissionDate),
          los: `${computeLengthOfStayDays(a.admissionDate, a.actualDischargeDate)}d`,
          status: a.status,
        })),
      };
    }

    case 'laboratory': {
      const list = labRequests.filter(
        (l) =>
          isDateInWindow(l.requestDate, startDate, endDate) &&
          (patientId === 'All' || l.patientId === patientId) &&
          (doctorId === 'All' || l.doctorId === doctorId)
      );
      return {
        summary: [
          { label: 'Lab Requests', value: String(list.length) },
          { label: 'Completed', value: String(list.filter((l) => l.testStatus === 'Completed').length) },
          { label: 'Pending / Processing', value: String(list.filter((l) => l.testStatus !== 'Completed').length) },
        ],
        columns: [
          { key: 'id', label: 'Req ID' },
          { key: 'patient', label: 'Patient' },
          { key: 'testName', label: 'Test Name' },
          { key: 'doctor', label: 'Requested By' },
          { key: 'date', label: 'Date' },
          { key: 'sampleStatus', label: 'Sample' },
          { key: 'testStatus', label: 'Status' },
        ],
        rows: list.map((l) => ({
          id: l.id,
          patient: patName(l.patientId),
          testName: l.testName,
          doctor: docName(l.doctorId),
          date: formatDate(l.requestDate),
          sampleStatus: l.sampleStatus,
          testStatus: l.testStatus,
        })),
      };
    }

    case 'pharmacy':
    default: {
      const list = pharmacyTransactions.filter((t) =>
        isDateInWindow(t.date, startDate, endDate)
      );
      return {
        summary: [
          { label: 'Pharmacy Movements', value: String(list.length) },
          {
            label: 'Dispense Value',
            value: formatINR(
              list
                .filter((t) => t.type === 'Dispense')
                .reduce((s, t) => s + (Number(t.totalValue) || 0), 0)
            ),
          },
        ],
        columns: [
          { key: 'id', label: 'Txn ID' },
          { key: 'medicineName', label: 'Medicine' },
          { key: 'type', label: 'Type' },
          { key: 'quantity', label: 'Qty', align: 'right' },
          { key: 'totalValue', label: 'Total Value', align: 'right', format: 'inr' },
          { key: 'date', label: 'Date' },
          { key: 'party', label: 'Counter / Supplier' },
        ],
        rows: list.map((t) => ({
          id: t.id,
          medicineName: t.medicineName,
          type: t.type,
          quantity: t.quantity,
          totalValue: Number(t.totalValue) || 0,
          date: formatDate(t.date),
          party: t.party,
        })),
      };
    }
  }
}
