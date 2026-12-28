import dayjs from 'dayjs';
import {
  HISTORICAL_MONTHLY_TRENDS,
  DAILY_REVENUE_SERIES,
} from '../../../data/mockData';
import {
  computeMedicineStockStatus,
  formatINR,
} from '../../../utils/formatters';

/**
 * Computes the minimalist Admin Dashboard overview, unresolved Needs Attention items,
 * Today's Operations lists, Recent Activity, and notification summary directly from live state.
 */
export function computeMinimalistDashboardData({
  wards = [],
  patients = [],
  appointments = [],
  opVisits = [],
  departments = [],
  admissions = [],
  admissionRequests = [],
  beds = [],
  medicines = [],
  labRequests = [],
  invoices = [],
  expenses = [],
  clinicalAlerts = [],
  notifications = [],
  readNotifications = [],
  activities = [],
  getPatientById,
  getDoctorById,
}) {
  const today = dayjs().format('YYYY-MM-DD');

  // 1. Total Patients
  const totalPatients = patients.length;
  const newThisMonth = patients.filter((p) =>
    dayjs(p.registrationDate || p.registeredDate).isSame(dayjs(), 'month')
  ).length;
  const admittedCount = patients.filter((p) => p.status === 'Admitted').length;

  // 2. Today's & Active Appointments
  const todaysAptsAll = appointments
    .filter((a) => a.date === today && a.status !== 'Cancelled')
    .sort((a, b) => String(a.timeSlot || '').localeCompare(String(b.timeSlot || '')));
  const todaysCompleted = todaysAptsAll.filter((a) => a.status === 'Completed').length;
  const todaysRemaining = todaysAptsAll.filter((a) => a.status !== 'Completed').length;
  const totalActiveApts = appointments.filter(
    (a) => a.status === 'Upcoming' || a.status === 'Pending' || a.status === 'Confirmed'
  ).length;

  // 3. Bed Occupancy & Emergency Availability
  const totalBeds = beds.length;
  const occupiedBeds = beds.filter((b) => b.status === 'Occupied').length;
  const availableBeds = beds.filter((b) => b.status === 'Available').length;
  const bedPct = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  const emergencyBeds = beds.filter((b) => String(b.ward).toLowerCase().includes('emergency'));
  const emergencyAvailable = emergencyBeds.filter((b) => b.status === 'Available').length;

  const wardNames =
    wards?.length > 0
      ? wards.map((w) => w.name)
      : ['General Ward', 'ICU', 'Private Ward', 'Semi-Private Ward', 'Emergency Ward'];

  const wardBreakdown = wardNames.map((name) => {
    const wb = beds.filter((b) => b.ward === name);
    const occ = wb.filter((b) => b.status === 'Occupied').length;
    const avail = wb.filter((b) => b.status === 'Available').length;
    const total = wb.length;
    return {
      ward: name,
      shortWard: name.replace(' Ward', ''),
      total,
      occupied: occ,
      available: avail,
      pct: total > 0 ? Math.round((occ / total) * 100) : 0,
    };
  });

  // 4. Today's & Total Financial Collections
  const validInvoices = invoices.filter(
    (i) => i.paymentStatus !== 'Cancelled' && i.paymentStatus !== 'Refunded'
  );
  const todaysInvoices = validInvoices.filter((i) => i.invoiceDate === today);
  const todaysCollected = todaysInvoices.reduce(
    (s, i) => s + (Number(i.paidAmount) || 0),
    0
  );
  const todaysBilled = todaysInvoices.reduce(
    (s, i) => s + (Number(i.totalAmount) || 0),
    0
  );
  const todaysPaidCount = todaysInvoices.filter(
    (i) => (Number(i.paidAmount) || 0) > 0
  ).length;

  const collectedRevenue = validInvoices.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
  const totalBilled = validInvoices.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
  const pendingPayments = Math.max(0, totalBilled - collectedRevenue);
  const pendingInvoicesCount = validInvoices.filter(
    (i) => (Number(i.totalAmount) || 0) - (Number(i.paidAmount) || 0) > 0
  ).length;
  const collectionRate = totalBilled > 0 ? Math.round((collectedRevenue / totalBilled) * 100) : 0;

  const validExpenses = (expenses || []).filter((e) => e.status !== 'Rejected' && e.status !== 'Cancelled');
  const totalExpenses = validExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const netBalance = collectedRevenue - totalExpenses;

  // 5. Operational Overview (OP / IP & Department Activity)
  const opTodayVisits = opVisits.filter((v) => v.visitDate === today);
  const opWaitingCount = opVisits.filter(
    (v) => v.status === 'Waiting' || v.status === 'Registered' || v.status === 'Called'
  ).length;
  const opConsultingCount = opVisits.filter((v) => v.status === 'In Consultation').length;
  const activeAdmissionsCount = admissions.filter((a) => a.status !== 'Discharged').length;
  const readyDischargeCount = admissions.filter((a) => a.status === 'Ready for Discharge').length;

  const deptNames = new Set([
    ...(departments || []).map((d) => d.name),
    ...appointments.map((a) => a.department).filter(Boolean),
    ...admissions.filter((a) => a.status !== 'Discharged').map((a) => a.department).filter(Boolean),
  ]);
  const departmentActivity = Array.from(deptNames)
    .map((dept) => {
      const aptCount = appointments.filter((a) => a.department === dept).length;
      const opCount = opVisits.filter((v) => v.department === dept).length;
      const ipCount = admissions.filter((a) => a.department === dept && a.status !== 'Discharged').length;
      return {
        department: dept,
        appointments: aptCount,
        outpatients: opCount,
        inpatients: ipCount,
        totalActivity: aptCount + opCount + ipCount,
      };
    })
    .filter((d) => d.totalActivity > 0)
    .sort((a, b) => b.totalActivity - a.totalActivity)
    .slice(0, 5);

  // Notification & Status integration
  const unresolvedClinical = clinicalAlerts.filter((a) => a.status !== 'RESOLVED');
  const criticalClinical = unresolvedClinical.filter(
    (a) => a.priority === 'CRITICAL' || a.status === 'ESCALATED'
  );
  const unreadSysCount = notifications.filter((n) => !readNotifications.includes(n.id)).length;
  const unreadNotificationsCount = unreadSysCount + unresolvedClinical.length;

  const hospitalStatus =
    criticalClinical.length > 0 || bedPct >= 90 ? 'Attention Required' : 'Normal Operations';

  // --- CRITICAL ATTENTION QUEUE (Only critical/urgent operational & clinical items) ---
  const attentionItems = [];

  if (unresolvedClinical.length > 0) {
    const hasCrit = criticalClinical.length > 0;
    attentionItems.push({
      id: 'att-clinical-alerts',
      kind: 'clinical',
      priority: hasCrit ? 'Critical' : 'Urgent',
      severityLabel: hasCrit ? 'Critical' : 'Urgent',
      title: hasCrit ? 'Critical Patient Alerts' : 'Unresolved Clinical Alerts',
      count: unresolvedClinical.length,
      description: `${unresolvedClinical.length} unresolved case${unresolvedClinical.length > 1 ? 's' : ''}${
        hasCrit ? ` (${criticalClinical.length} critical/escalated)` : ''
      }.`,
      ctaLabel: 'Review Alerts',
      route: '/admin/clinical-alerts',
    });
  }

  if (emergencyBeds.length > 0 && emergencyAvailable <= 2) {
    attentionItems.push({
      id: 'att-emergency-beds',
      kind: 'beds',
      priority: emergencyAvailable === 0 ? 'Critical' : 'Urgent',
      severityLabel: emergencyAvailable === 0 ? 'Critical' : 'Capacity',
      title: 'Emergency Bed Availability',
      count: emergencyAvailable,
      description: `${emergencyAvailable} available of ${emergencyBeds.length} Emergency Ward beds.`,
      ctaLabel: 'Manage Emergency Beds',
      route: '/admin/bed-management',
    });
  }

  const pendingBedReqs = admissionRequests.filter((r) => r.status === 'Pending Bed');
  if (pendingBedReqs.length > 0) {
    attentionItems.push({
      id: 'att-bed-requests',
      kind: 'beds',
      priority: 'Urgent',
      severityLabel: 'Urgent',
      title: 'Pending Bed Allocations',
      count: pendingBedReqs.length,
      description: `${pendingBedReqs.length} patient${pendingBedReqs.length > 1 ? 's' : ''} waiting for inpatient bed placement.`,
      ctaLabel: 'Assign Beds',
      route: '/admin/ip-management',
    });
  }

  const alertedLabTitleKeys = new Set(
    unresolvedClinical
      .filter(
        (a) =>
          a.category === 'Abnormal Laboratory Findings' ||
          a.category === 'Critical Laboratory Result' ||
          a.category === 'Critical Lab Result'
      )
      .map((a) => a.title)
  );
  const unaddressedCriticalLabs = labRequests.filter(
    (l) =>
      (l.resultStatus === 'Critical' || l.resultStatus === 'Abnormal') &&
      !Array.from(alertedLabTitleKeys).some((t) => t.includes(l.id))
  );

  if (unaddressedCriticalLabs.length > 0) {
    const isCrit = unaddressedCriticalLabs.some((l) => l.resultStatus === 'Critical');
    attentionItems.push({
      id: 'att-lab-findings',
      kind: 'labs',
      priority: isCrit ? 'Critical' : 'Urgent',
      severityLabel: isCrit ? 'Critical' : 'Urgent',
      title: 'Critical Laboratory Findings',
      count: unaddressedCriticalLabs.length,
      description: `${unaddressedCriticalLabs.length} diagnostic report${
        unaddressedCriticalLabs.length > 1 ? 's' : ''
      } outside clinical thresholds.`,
      ctaLabel: 'Inspect Labs',
      route: '/admin/laboratory',
    });
  }

  const pharmacyStockouts = medicines.filter(
    (m) => computeMedicineStockStatus(m) === 'Out of Stock'
  );
  if (pharmacyStockouts.length > 0) {
    attentionItems.push({
      id: 'att-pharmacy-stockout',
      kind: 'pharmacy',
      priority: 'Critical',
      severityLabel: 'Critical',
      title: 'Pharmacy Stockout Alert',
      count: pharmacyStockouts.length,
      description: `${pharmacyStockouts.length} essential formulary item${
        pharmacyStockouts.length > 1 ? 's' : ''
      } currently out of stock.`,
      ctaLabel: 'Restock Now',
      route: '/admin/pharmacy',
    });
  }

  // Genuine pending operational tasks (Information tier)
  const pendingLabQueue = labRequests.filter(
    (l) => l.testStatus && l.testStatus !== 'Completed' && l.testStatus !== 'Verified'
  );
  if (pendingLabQueue.length > 0) {
    attentionItems.push({
      id: 'att-pending-labs',
      kind: 'labs',
      priority: 'Information',
      severityLabel: 'Info',
      title: 'Pending Laboratory Tasks',
      count: pendingLabQueue.length,
      description: `${pendingLabQueue.length} diagnostic request${
        pendingLabQueue.length > 1 ? 's' : ''
      } in sample collection or processing queue.`,
      ctaLabel: 'View Lab Queue',
      route: '/admin/laboratory',
    });
  }

  if (readyDischargeCount > 0) {
    attentionItems.push({
      id: 'att-discharge-tasks',
      kind: 'beds',
      priority: 'Information',
      severityLabel: 'Info',
      title: 'Discharge Coordination',
      count: readyDischargeCount,
      description: `${readyDischargeCount} inpatient${
        readyDischargeCount > 1 ? 's' : ''
      } marked Ready for Discharge awaiting final clearance.`,
      ctaLabel: 'Review IP Ward',
      route: '/admin/ip-management',
    });
  }

  const priorityRank = { Critical: 0, Urgent: 1, Information: 2 };
  attentionItems.sort((a, b) => (priorityRank[a.priority] ?? 3) - (priorityRank[b.priority] ?? 3));

  const upcomingAppointments = todaysAptsAll
    .filter((a) => a.status !== 'Completed')
    .concat(todaysAptsAll.filter((a) => a.status === 'Completed'))
    .slice(0, 5)
    .map((apt) => ({
      ...apt,
      patientName: getPatientById?.(apt.patientId)?.fullName || apt.patientId,
      doctorName: getDoctorById?.(apt.doctorId)?.name || apt.doctorId,
    }));

  const recentAdmissions = [...admissions]
    .filter((a) => a.status !== 'Discharged')
    .sort((a, b) => String(b.admissionDate || '').localeCompare(String(a.admissionDate || '')))
    .slice(0, 5)
    .map((adm) => ({
      ...adm,
      patientName: getPatientById?.(adm.patientId)?.fullName || adm.patientId,
    }));

  const actorByType = {
    patient: 'Front Desk',
    payment: 'Billing Desk',
    appointment: 'Outpatient Care',
    appointment_completed: 'Physician Care',
    admission: 'Inpatient Wards',
    discharge: 'Ward Medical Team',
    doctor: 'Administration',
    op: 'OP Triage',
    lab: 'Diagnostics & Clinical',
  };

  const recentActivities = (activities || []).slice(0, 5).map((act) => ({
    ...act,
    actor: act.actor || actorByType[act.type] || 'Hospital Team',
  }));

  return {
    today,
    hospitalStatus,
    unreadNotificationsCount,
    criticalClinicalCount: criticalClinical.length,
    unresolvedClinicalCount: unresolvedClinical.length,
    kpis: {
      totalPatients,
      newThisMonth,
      admittedCount,
      todaysTotalApts: todaysAptsAll.length,
      todaysCompleted,
      todaysRemaining,
      totalActiveApts,
      occupiedBeds,
      availableBeds,
      emergencyAvailable,
      totalBeds,
      bedPct,
      todaysCollected,
      todaysBilled,
      todaysPaidCount,
      collectedRevenue,
      totalBilled,
      pendingPayments,
      pendingInvoicesCount,
      collectionRate,
      totalExpenses,
      expensesCount: validExpenses.length,
      netBalance,
    },
    operations: {
      opTodayCount: opTodayVisits.length,
      opWaitingCount,
      opConsultingCount,
      activeAdmissionsCount,
      readyDischargeCount,
      pendingBedReqsCount: pendingBedReqs.length,
      departmentActivity,
      wardsCount: wardNames.length,
    },
    wardBreakdown,
    attentionItems,
    upcomingAppointments,
    recentAdmissions,
    recentActivities,
  };
}

/**
 * Tab 1: Patient Activity (Admissions, Discharges, Registrations) over 7D / 30D / 90D.
 */
export function buildPatientActivitySeries({ admissions = [], patients = [] }, range = '7d') {
  if (range === '7d') {
    return Array.from({ length: 7 }).map((_, idx) => {
      const targetDate = dayjs().subtract(6 - idx, 'day').format('YYYY-MM-DD');
      const label = dayjs(targetDate).format('DD MMM');
      const dayAdm = admissions.filter((a) => a.admissionDate === targetDate).length;
      const dayDis = admissions.filter(
        (a) =>
          a.status === 'Discharged' &&
          (a.dischargeDate === targetDate || a.expectedDischargeDate === targetDate)
      ).length;
      const dayReg = patients.filter(
        (p) => (p.registrationDate || p.registeredDate) === targetDate
      ).length;

      return {
        label,
        admissions: dayAdm,
        discharges: dayDis,
        registrations: dayReg,
      };
    });
  }

  if (range === '30d') {
    const weeks = [
      { start: 27, end: 21, label: 'Wk 1' },
      { start: 20, end: 14, label: 'Wk 2' },
      { start: 13, end: 7, label: 'Wk 3' },
      { start: 6, end: 0, label: 'Current Wk' },
    ];
    return weeks.map((wk) => {
      const inWin = (dStr) => {
        if (!dStr) return false;
        const diff = dayjs().diff(dayjs(dStr), 'day');
        return diff >= wk.end && diff <= wk.start;
      };
      return {
        label: wk.label,
        admissions: admissions.filter((a) => inWin(a.admissionDate)).length,
        discharges: admissions.filter(
          (a) => a.status === 'Discharged' && inWin(a.dischargeDate || a.expectedDischargeDate)
        ).length,
        registrations: patients.filter((p) => inWin(p.registrationDate || p.registeredDate)).length,
      };
    });
  }

  // 90d: Last 2 historical months + live current month
  const curMonthAdm = admissions.length;
  const curMonthDis = admissions.filter((a) => a.status === 'Discharged').length;
  const curMonthReg = patients.filter((p) =>
    dayjs(p.registrationDate || p.registeredDate).isSame(dayjs(), 'month')
  ).length;

  return [
    ...HISTORICAL_MONTHLY_TRENDS.slice(-2).map((m) => ({
      label: m.month,
      admissions: m.admissions,
      discharges: Math.max(24, m.admissions - 5),
      registrations: m.newPatients,
    })),
    {
      label: dayjs().format('MMM'),
      admissions: curMonthAdm,
      discharges: curMonthDis,
      registrations: curMonthReg,
    },
  ];
}

/**
 * Tab 2: Revenue (Collected, Billed, Outstanding in INR) over 7D / 30D / 90D.
 */
export function buildRevenueSeries(invoices = [], range = '7d') {
  const valid = invoices.filter((i) => i.paymentStatus !== 'Cancelled');
  const today = dayjs().format('YYYY-MM-DD');

  if (range === '7d') {
    return Array.from({ length: 7 }).map((_, idx) => {
      const targetDate = dayjs().subtract(6 - idx, 'day').format('YYYY-MM-DD');
      const label = dayjs(targetDate).format('DD MMM');
      const dayInvs = valid.filter((i) => i.invoiceDate === targetDate);
      const billed = dayInvs.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
      const collected = dayInvs.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
      const fallback = DAILY_REVENUE_SERIES[idx];
      const useFallback = dayInvs.length === 0 && targetDate !== today;

      const finalBilled = useFallback ? fallback?.revenue || 0 : billed;
      const finalCollected = useFallback ? Math.round((fallback?.revenue || 0) * 0.88) : collected;

      return {
        label,
        collected: finalCollected,
        billed: finalBilled,
        outstanding: Math.max(0, finalBilled - finalCollected),
      };
    });
  }

  if (range === '30d') {
    const weeks = [
      { start: 27, end: 21, label: 'Wk 1', fbBilled: 148000, fbCol: 132000 },
      { start: 20, end: 14, label: 'Wk 2', fbBilled: 172000, fbCol: 151000 },
      { start: 13, end: 7, label: 'Wk 3', fbBilled: 194000, fbCol: 168000 },
      { start: 6, end: 0, label: 'Current Wk', fbBilled: 0, fbCol: 0 },
    ];
    return weeks.map((wk, index) => {
      const matched = valid.filter((i) => {
        if (!i.invoiceDate) return false;
        const diff = dayjs().diff(dayjs(i.invoiceDate), 'day');
        return diff >= wk.end && diff <= wk.start;
      });
      const useFb = matched.length === 0 && index < 3;
      const billed = useFb ? wk.fbBilled : matched.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
      const collected = useFb ? wk.fbCol : matched.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
      return {
        label: wk.label,
        collected,
        billed,
        outstanding: Math.max(0, billed - collected),
      };
    });
  }

  const curBilled = valid.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
  const curCollected = valid.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);

  return [
    ...HISTORICAL_MONTHLY_TRENDS.slice(-2).map((m) => {
      const estBilled = Math.round(m.revenue * 1.12);
      return {
        label: m.month,
        collected: m.revenue,
        billed: estBilled,
        outstanding: estBilled - m.revenue,
      };
    }),
    {
      label: dayjs().format('MMM'),
      collected: curCollected,
      billed: curBilled,
      outstanding: Math.max(0, curBilled - curCollected),
    },
  ];
}

/**
 * Tab 3: Bed Occupancy (Occupied vs Available across 7D / 30D / 90D) anchored to live bed census.
 */
export function buildBedOccupancySeries({ beds = [], admissions = [] }, range = '7d') {
  const totalBeds = beds.length || 36;
  const currentOccupied = beds.filter((b) => b.status === 'Occupied').length;
  const currentAvailable = beds.filter((b) => b.status === 'Available').length;

  if (range === '7d') {
    return Array.from({ length: 7 }).map((_, idx) => {
      const targetDate = dayjs().subtract(6 - idx, 'day').format('YYYY-MM-DD');
      const isToday = idx === 6;
      const activeOnDate = admissions.filter(
        (a) =>
          a.admissionDate &&
          a.admissionDate <= targetDate &&
          (a.status !== 'Discharged' || (a.dischargeDate || a.expectedDischargeDate || '') >= targetDate)
      ).length;

      const occupied = isToday ? currentOccupied : Math.min(totalBeds, Math.max(currentOccupied - 2, activeOnDate));
      const available = isToday ? currentAvailable : Math.max(0, totalBeds - occupied);
      return {
        label: dayjs(targetDate).format('DD MMM'),
        occupied,
        available,
        pct: totalBeds > 0 ? Math.round((occupied / totalBeds) * 100) : 0,
      };
    });
  }

  if (range === '30d') {
    return [
      { label: 'Wk 1', occupied: Math.max(6, currentOccupied - 3), available: Math.max(0, totalBeds - Math.max(6, currentOccupied - 3)) },
      { label: 'Wk 2', occupied: Math.max(8, currentOccupied - 1), available: Math.max(0, totalBeds - Math.max(8, currentOccupied - 1)) },
      { label: 'Wk 3', occupied: Math.min(totalBeds, currentOccupied + 2), available: Math.max(0, totalBeds - Math.min(totalBeds, currentOccupied + 2)) },
      { label: 'Current Wk', occupied: currentOccupied, available: currentAvailable },
    ].map((row) => ({
      ...row,
      pct: totalBeds > 0 ? Math.round((row.occupied / totalBeds) * 100) : 0,
    }));
  }

  return [
    { label: HISTORICAL_MONTHLY_TRENDS[3]?.month || 'Oct', occupied: 22, available: totalBeds - 22 },
    { label: HISTORICAL_MONTHLY_TRENDS[4]?.month || 'Nov', occupied: 24, available: totalBeds - 24 },
    { label: dayjs().format('MMM'), occupied: currentOccupied, available: currentAvailable },
  ].map((row) => ({
    ...row,
    pct: totalBeds > 0 ? Math.round((row.occupied / totalBeds) * 100) : 0,
  }));
}

export { formatINR };
