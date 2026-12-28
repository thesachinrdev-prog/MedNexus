import dayjs from 'dayjs';
import {
  ALERT_CATEGORIES,
  DEFAULT_ESCALATION_POLICY,
} from './alertConstants';
import { calculateAge } from '../../../../utils/formatters';

export function normalizeAlertPriority(priority) {
  const raw = String(priority || '').trim().toUpperCase();
  if (raw === 'CRITICAL') return 'CRITICAL';
  if (raw === 'HIGH' || raw === 'HIGH PRIORITY') return 'HIGH';
  if (raw === 'MODERATE' || raw === 'SPECIAL CARE') return 'MODERATE';
  if (raw === 'ROUTINE' || raw === 'NORMAL') return 'ROUTINE';
  return 'HIGH';
}

export function normalizeAlertCategory(category) {
  const raw = String(category || '').trim();
  if (ALERT_CATEGORIES.includes(raw)) return raw;
  const map = {
    'Critical Condition': 'Critical Patient Condition',
    'Critical Laboratory Result': 'Abnormal Laboratory Findings',
    'Critical Lab Result': 'Abnormal Laboratory Findings',
    'Severe Allergy Warning': 'Allergy Alerts',
    'Special Care Required': 'Special Care Monitoring',
    'Emergency Clinical Observation': 'Emergency Clinical Review',
  };
  return map[raw] || 'Critical Patient Condition';
}

export function formatTimeAgo(iso) {
  if (!iso) return '—';
  const mins = Math.max(0, dayjs().diff(dayjs(iso), 'minute'));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ${mins % 60}m ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function formatMinutesDuration(mins) {
  if (mins === null || mins === undefined || !Number.isFinite(mins)) return '—';
  if (mins < 1) return '< 1m';
  if (mins < 60) return `${Math.round(mins)}m`;
  const hrs = Math.floor(mins / 60);
  const rem = Math.round(mins % 60);
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`;
}

/**
 * Enriches an alert record dynamically using existing Patients, Doctors, Admissions, and Beds state.
 * Never duplicates patient or doctor master records.
 */
export function hydrateAlertRecord(
  rawAlert,
  {
    patients = [],
    doctors = [],
    staff = [],
    admissions = [],
    beds = [],
    escalationPolicy = DEFAULT_ESCALATION_POLICY,
  } = {}
) {
  const priority = normalizeAlertPriority(rawAlert.priority);
  const category = normalizeAlertCategory(rawAlert.category);
  const patient = patients.find((p) => p.id === rawAlert.patientId) || null;
  const doctor = doctors.find((d) => d.id === rawAlert.assignedDoctorId) || null;
  const nurse = staff.find((s) => s.id === rawAlert.assignedNurseId) || null;

  const activeAdmission =
    admissions.find((a) => a.patientId === rawAlert.patientId && a.status !== 'Discharged') ||
    admissions.find((a) => a.patientId === rawAlert.patientId) ||
    null;

  const bed = activeAdmission
    ? beds.find((b) => b.id === activeAdmission.bedId || b.bedNumber === activeAdmission.bedNumber)
    : null;

  const ward = rawAlert.ward || activeAdmission?.ward || bed?.ward || 'Outpatient / Triage';
  const roomNumber = rawAlert.roomNumber || bed?.roomNumber || (activeAdmission ? 'Ward Room' : 'OPD');
  const bedNumber = rawAlert.bedNumber || activeAdmission?.bedNumber || bed?.bedNumber || '—';
  const wardBed =
    rawAlert.wardBed ||
    (bedNumber && bedNumber !== '—' ? `${ward} · Room ${roomNumber} · ${bedNumber}` : ward);

  const history = Array.isArray(rawAlert.auditHistory) ? rawAlert.auditHistory : [];
  const ackEvent = history.find((e) => e.status === 'ACKNOWLEDGED');
  const assignEvents = history.filter(
    (e) =>
      e.status === 'PHYSICIAN ASSIGNED' ||
      e.status === 'PHYSICIAN REASSIGNED' ||
      e.status === 'DOCTOR ASSIGNED'
  );
  const lastAssignEvent = assignEvents[assignEvents.length - 1] || null;
  const escEvents = history.filter((e) => e.status === 'ESCALATED');
  const resEvent = [...history].reverse().find((e) => e.status === 'RESOLVED');

  const elapsedMinutes = Math.max(0, dayjs().diff(dayjs(rawAlert.createdAt), 'minute'));
  const slaTargetMinutes = Number(escalationPolicy?.[priority]) || DEFAULT_ESCALATION_POLICY[priority] || 30;
  const isUnacknowledged = rawAlert.status === 'NEW' || rawAlert.status === 'ESCALATED';
  const isOverdue = rawAlert.status !== 'RESOLVED' && isUnacknowledged && elapsedMinutes > slaTargetMinutes;

  return {
    ...rawAlert,
    priority,
    category,
    patient,
    patientName: patient?.fullName || rawAlert.patientId,
    patientAge: patient?.dob ? calculateAge(patient.dob) : null,
    patientGender: patient?.gender || '',
    patientPhoto: patient?.photo || '',
    doctor,
    doctorName: doctor?.name || 'Unassigned',
    nurse,
    nurseName: nurse?.name || '',
    activeAdmission,
    ward,
    roomNumber,
    bedNumber,
    wardBed,
    department: rawAlert.department || doctor?.department || activeAdmission?.department || patient?.assignedDepartment || 'General Medicine',
    acknowledgedBy: rawAlert.acknowledgedBy || ackEvent?.by || null,
    acknowledgedAt: rawAlert.acknowledgedAt || ackEvent?.timestamp || null,
    assignedBy: lastAssignEvent?.by || rawAlert.createdBy || null,
    assignedAt: lastAssignEvent?.timestamp || rawAlert.createdAt || null,
    reassignmentHistory: assignEvents,
    escalationCount: escEvents.length,
    escalationLevel: rawAlert.escalationLevel || escEvents.length || (rawAlert.status === 'ESCALATED' ? 1 : 0),
    escalationHistory: escEvents,
    resolvedBy: rawAlert.resolvedBy || resEvent?.by || null,
    resolvedAt: rawAlert.resolvedAt || resEvent?.timestamp || null,
    resolutionSummary: rawAlert.resolutionSummary || (resEvent ? 'Clinical Review Completed' : ''),
    resolutionNotes: rawAlert.resolutionNotes || resEvent?.note || '',
    elapsedMinutes,
    slaTargetMinutes,
    isOverdue,
    overdueMinutes: isOverdue ? elapsedMinutes - slaTargetMinutes : 0,
  };
}

/**
 * Computes response performance & Recharts datasets strictly from existing clinical alerts state.
 */
export function buildAlertAnalyticsData({ alerts = [], doctors = [], range = '30d' }) {
  const daysBack = range === '7d' ? 7 : range === '90d' ? 90 : 30;
  const cutoff = dayjs().subtract(daysBack, 'day').startOf('day');
  const ranged = alerts.filter((a) => !a.createdAt || dayjs(a.createdAt).isAfter(cutoff));

  // Ack & Resolution time metrics (minutes)
  const ackDurations = [];
  const resDurations = [];
  ranged.forEach((a) => {
    const created = dayjs(a.createdAt);
    if (!created.isValid()) return;
    if (a.acknowledgedAt && dayjs(a.acknowledgedAt).isValid()) {
      ackDurations.push(Math.max(1, dayjs(a.acknowledgedAt).diff(created, 'minute')));
    }
    if (a.resolvedAt && dayjs(a.resolvedAt).isValid()) {
      resDurations.push(Math.max(1, dayjs(a.resolvedAt).diff(created, 'minute')));
    }
  });

  const avgAckMinutes = ackDurations.length
    ? Math.round(ackDurations.reduce((s, v) => s + v, 0) / ackDurations.length)
    : null;
  const avgResolutionMinutes = resDurations.length
    ? Math.round(resDurations.reduce((s, v) => s + v, 0) / resDurations.length)
    : null;

  const byPriority = [
    { name: 'CRITICAL', count: ranged.filter((a) => a.priority === 'CRITICAL').length, fill: '#DC2626' },
    { name: 'HIGH', count: ranged.filter((a) => a.priority === 'HIGH').length, fill: '#D97706' },
    { name: 'MODERATE', count: ranged.filter((a) => a.priority === 'MODERATE').length, fill: '#EA580C' },
    { name: 'ROUTINE', count: ranged.filter((a) => a.priority === 'ROUTINE').length, fill: '#147F80' },
  ];

  const catMap = {};
  ranged.forEach((a) => {
    catMap[a.category] = (catMap[a.category] || 0) + 1;
  });
  const byCategory = Object.entries(catMap)
    .map(([category, count]) => ({
      category: category.replace(' Monitoring', '').replace(' Condition', '').replace(' Findings', ''),
      fullCategory: category,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  const deptMap = {};
  ranged.forEach((a) => {
    const dept = a.department || 'General Medicine';
    deptMap[dept] = (deptMap[dept] || 0) + 1;
  });
  const byDepartment = Object.entries(deptMap)
    .map(([department, count]) => ({
      department: department === 'General Medicine' ? 'Gen Med' : department === 'Emergency Medicine' ? 'Emergency' : department,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  // Trend series across buckets based on selected range
  const trendBuckets = [];
  if (range === '7d') {
    for (let i = 6; i >= 0; i -= 1) {
      const d = dayjs().subtract(i, 'day');
      const key = d.format('YYYY-MM-DD');
      const dayAlerts = ranged.filter((a) => dayjs(a.createdAt).format('YYYY-MM-DD') === key);
      trendBuckets.push({
        label: d.format('DD MMM'),
        total: dayAlerts.length,
        resolved: dayAlerts.filter((a) => a.status === 'RESOLVED').length,
        unresolved: dayAlerts.filter((a) => a.status !== 'RESOLVED').length,
      });
    }
  } else if (range === '30d') {
    for (let w = 4; w >= 0; w -= 1) {
      const end = dayjs().subtract(w * 6, 'day').endOf('day');
      const start = end.subtract(5, 'day').startOf('day');
      const slice = ranged.filter((a) => {
        const dt = dayjs(a.createdAt);
        return dt.isAfter(start) && dt.isBefore(end);
      });
      trendBuckets.push({
        label: `${start.format('DD MMM')}`,
        total: slice.length,
        resolved: slice.filter((a) => a.status === 'RESOLVED').length,
        unresolved: slice.filter((a) => a.status !== 'RESOLVED').length,
      });
    }
  } else {
    for (let m = 2; m >= 0; m -= 1) {
      const mo = dayjs().subtract(m, 'month');
      const key = mo.format('YYYY-MM');
      const slice = ranged.filter((a) => dayjs(a.createdAt).format('YYYY-MM') === key);
      trendBuckets.push({
        label: mo.format('MMM YYYY'),
        total: slice.length,
        resolved: slice.filter((a) => a.status === 'RESOLVED').length,
        unresolved: slice.filter((a) => a.status !== 'RESOLVED').length,
      });
    }
  }

  // Staff / Physician response breakdown
  const physicianStats = doctors
    .map((doc) => {
      const docAlerts = ranged.filter((a) => a.assignedDoctorId === doc.id);
      const acked = docAlerts.filter((a) =>
        (a.auditHistory || []).some((e) => e.by === doc.name && e.status === 'ACKNOWLEDGED')
      ).length;
      const resolved = docAlerts.filter((a) => a.status === 'RESOLVED').length;
      const active = docAlerts.filter((a) => a.status !== 'RESOLVED').length;
      return {
        doctorId: doc.id,
        doctorName: doc.name,
        department: doc.department,
        assigned: docAlerts.length,
        acknowledged: acked,
        resolved,
        active,
      };
    })
    .filter((d) => d.assigned > 0)
    .sort((a, b) => b.assigned - a.assigned);

  return {
    rangedCount: ranged.length,
    unresolvedCount: ranged.filter((a) => a.status !== 'RESOLVED').length,
    escalatedCount: ranged.filter((a) => a.status === 'ESCALATED' || a.escalationCount > 0).length,
    avgAckMinutes,
    avgResolutionMinutes,
    byPriority,
    byCategory,
    byDepartment,
    trendBuckets,
    physicianStats,
  };
}
