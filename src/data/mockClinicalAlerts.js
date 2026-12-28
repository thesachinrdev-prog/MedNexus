import dayjs from 'dayjs';
import {
  ALERT_PRIORITIES,
  CARE_PRIORITIES,
  ALERT_LIFECYCLE,
  ALERT_CATEGORIES,
  DEFAULT_ESCALATION_POLICY,
} from '../modules/admin/components/clinical-alerts/alertConstants';
import {
  normalizeAlertPriority,
  normalizeAlertCategory,
} from '../modules/admin/components/clinical-alerts/alertHelpers';

export {
  ALERT_PRIORITIES,
  CARE_PRIORITIES,
  ALERT_LIFECYCLE,
  ALERT_CATEGORIES,
  DEFAULT_ESCALATION_POLICY,
};

/**
 * Initial authorized patient care classifications mapped to existing mock patients.
 * Special-care classifications are decoupled from automatic critical alert creation.
 */
export const INITIAL_PATIENT_CARE_MAP = {
  'PAT-1001': {
    carePriority: 'HIGH PRIORITY',
    careInstructions:
      'Monitor BP q4h and review Lipid Profile LDL elevation (154 mg/dL) during Cardiology rounds.',
    assignedDoctorId: 'DOC-201',
    assignedNurseId: 'STF-301',
    careUpdatedBy: 'Dr. R. Meenakshi',
    careUpdatedAt: dayjs().subtract(2, 'hour').toISOString(),
  },
  'PAT-1003': {
    carePriority: 'CRITICAL',
    careInstructions:
      'Post-PTCA continuous ICU telemetry, monitor puncture site hemostasis and dual antiplatelet compliance.',
    assignedDoctorId: 'DOC-201',
    assignedNurseId: 'STF-302',
    careUpdatedBy: 'Dr. R. Meenakshi',
    careUpdatedAt: dayjs().subtract(45, 'minute').toISOString(),
  },
  'PAT-1006': {
    carePriority: 'SPECIAL CARE',
    careInstructions:
      'Post-op Right TKR Day 6: DVT prophylaxis check, assisted ambulation with walker, wound dressing inspection.',
    assignedDoctorId: 'DOC-203',
    assignedNurseId: 'STF-301',
    careUpdatedBy: 'Dr. M. Saravanan',
    careUpdatedAt: dayjs().subtract(4, 'hour').toISOString(),
  },
  'PAT-1011': {
    carePriority: 'HIGH PRIORITY',
    careInstructions:
      'Paroxysmal Atrial Fibrillation telemetry; record apical pulse before Diltiazem dosing.',
    assignedDoctorId: 'DOC-201',
    assignedNurseId: 'STF-302',
    careUpdatedBy: 'Dr. R. Meenakshi',
    careUpdatedAt: dayjs().subtract(90, 'minute').toISOString(),
  },
};

export function hydrateInitialPatientsCare(patients = []) {
  return patients.map((p) => {
    const preset = INITIAL_PATIENT_CARE_MAP[p.id];
    return {
      ...p,
      carePriority: p.carePriority || preset?.carePriority || 'NORMAL',
      careInstructions: p.careInstructions || preset?.careInstructions || '',
      assignedDoctorId: p.assignedDoctorId || preset?.assignedDoctorId || '',
      assignedNurseId: p.assignedNurseId || preset?.assignedNurseId || '',
      careUpdatedBy: p.careUpdatedBy || preset?.careUpdatedBy || '',
      careUpdatedAt: p.careUpdatedAt || preset?.careUpdatedAt || '',
    };
  });
}

export function hydrateInitialAlerts(alerts = []) {
  return alerts.map((a) => ({
    ...a,
    priority: normalizeAlertPriority(a.priority),
    category: normalizeAlertCategory(a.category),
    escalationLevel: Number(a.escalationLevel) || (a.status === 'ESCALATED' ? 1 : 0),
  }));
}

/**
 * Demonstration clinical alerts synchronized with existing patients, doctors, and wards.
 */
export const INITIAL_CLINICAL_ALERTS = [
  {
    id: 'ALT-9001',
    patientId: 'PAT-1003',
    ward: 'ICU',
    roomNumber: '201',
    bedNumber: 'ICU-201',
    wardBed: 'ICU · Room 201 · ICU-201',
    department: 'Cardiology',
    priority: 'CRITICAL',
    category: 'Postoperative Monitoring',
    title: 'Post-PTCA ICU telemetry & hemodynamic watch',
    description:
      'Continuous ECG & arterial pressure review requested after LAD stenting (Demo clinical alert).',
    assignedDoctorId: 'DOC-201',
    assignedNurseId: 'STF-302',
    createdBy: 'Dr. R. Meenakshi',
    createdAt: dayjs().subtract(38, 'minute').toISOString(),
    status: 'NEW',
    escalationLevel: 0,
    auditHistory: [
      {
        status: 'NEW',
        by: 'Dr. R. Meenakshi',
        role: 'Attending Physician',
        timestamp: dayjs().subtract(38, 'minute').toISOString(),
        note: 'Post-PTCA monitoring directive initiated for ICU-201.',
      },
      {
        status: 'PHYSICIAN ASSIGNED',
        by: 'Dr. S. Venkatesh',
        role: 'Hospital Administrator',
        timestamp: dayjs().subtract(37, 'minute').toISOString(),
        note: 'Assigned attending physician Dr. R. Meenakshi (Cardiology).',
      },
    ],
  },
  {
    id: 'ALT-9002',
    patientId: 'PAT-1001',
    ward: 'Private Ward',
    roomNumber: '301',
    bedNumber: 'PW-301',
    wardBed: 'Private Ward · Room 301 · PW-301',
    department: 'Cardiology',
    priority: 'HIGH',
    category: 'Abnormal Laboratory Findings',
    title: 'Elevated Lipid Panel · LAB-7001 Abnormal',
    description:
      'Total Cholesterol 238 mg/dL, LDL 154 mg/dL, Triglycerides 215 mg/dL flagged for statin titration.',
    assignedDoctorId: 'DOC-201',
    assignedNurseId: 'STF-301',
    createdBy: 'S. Vigneshwaran',
    createdAt: dayjs().subtract(2, 'hour').toISOString(),
    status: 'ACKNOWLEDGED',
    escalationLevel: 0,
    auditHistory: [
      {
        status: 'NEW',
        by: 'S. Vigneshwaran',
        role: 'Lab Technician',
        timestamp: dayjs().subtract(2, 'hour').toISOString(),
        note: 'Abnormal Lipid Profile result verified.',
      },
      {
        status: 'PHYSICIAN ASSIGNED',
        by: 'Dr. S. Venkatesh',
        role: 'Hospital Administrator',
        timestamp: dayjs().subtract(118, 'minute').toISOString(),
        note: 'Assigned attending physician Dr. R. Meenakshi (Cardiology).',
      },
      {
        status: 'ACKNOWLEDGED',
        by: 'Dr. R. Meenakshi',
        role: 'Attending Physician',
        timestamp: dayjs().subtract(95, 'minute').toISOString(),
        note: 'Reviewed panel; adjusting evening Atorvastatin regimen.',
      },
    ],
  },
  {
    id: 'ALT-9003',
    patientId: 'PAT-1006',
    ward: 'Private Ward',
    roomNumber: '302',
    bedNumber: 'PW-302',
    wardBed: 'Private Ward · Room 302 · PW-302',
    department: 'Orthopedics',
    priority: 'MODERATE',
    category: 'Special Care Monitoring',
    title: 'Post-op TKR mobility & DVT supervision',
    description:
      'Assist ambulation with walker twice daily and verify calf girth & dressing dry status.',
    assignedDoctorId: 'DOC-203',
    assignedNurseId: 'STF-301',
    createdBy: 'Dr. M. Saravanan',
    createdAt: dayjs().subtract(4, 'hour').toISOString(),
    status: 'IN PROGRESS',
    escalationLevel: 0,
    auditHistory: [
      {
        status: 'NEW',
        by: 'Dr. M. Saravanan',
        role: 'Attending Physician',
        timestamp: dayjs().subtract(4, 'hour').toISOString(),
        note: 'Post-op mobilization protocol assigned.',
      },
      {
        status: 'ACKNOWLEDGED',
        by: 'Sr. Kavitha Balasubramanian',
        role: 'Head Nurse',
        timestamp: dayjs().subtract(3, 'hour').toISOString(),
        note: 'Morning mobilization session logged with physiotherapy.',
      },
      {
        status: 'IN PROGRESS',
        by: 'Dr. M. Saravanan',
        role: 'Attending Physician',
        timestamp: dayjs().subtract(75, 'minute').toISOString(),
        note: 'Evening wound inspection and vascular Doppler review scheduled.',
      },
    ],
  },
  {
    id: 'ALT-9004',
    patientId: 'PAT-1011',
    ward: 'ICU',
    roomNumber: '202',
    bedNumber: 'ICU-202',
    wardBed: 'ICU · Room 202 · ICU-202',
    department: 'Cardiology',
    priority: 'HIGH',
    category: 'Cardiac Monitoring',
    title: 'Paroxysmal AF rate control surveillance',
    description:
      'Verify ventricular rate remains < 100 bpm on IV Diltiazem infusion prior to oral switch.',
    assignedDoctorId: 'DOC-201',
    assignedNurseId: 'STF-302',
    createdBy: 'Sr. Divya Lakshmi',
    createdAt: dayjs().subtract(55, 'minute').toISOString(),
    status: 'NEW',
    escalationLevel: 0,
    auditHistory: [
      {
        status: 'NEW',
        by: 'Sr. Divya Lakshmi',
        role: 'ICU Nurse',
        timestamp: dayjs().subtract(55, 'minute').toISOString(),
        note: 'Logged rate surveillance alert for ICU-202 shift handoff.',
      },
    ],
  },
  {
    id: 'ALT-9005',
    patientId: 'PAT-1002',
    ward: 'General Ward',
    roomNumber: '104',
    bedNumber: 'GW-104',
    wardBed: 'General Ward · Room 104 · GW-104',
    department: 'General Medicine',
    priority: 'ROUTINE',
    category: 'Medication Alerts',
    title: 'Bronchodilator nebulization timing synchronization',
    description:
      'Ensure Budesonide respule dosing precedes evening spirometry peak-flow check.',
    assignedDoctorId: 'DOC-205',
    assignedNurseId: 'STF-301',
    createdBy: 'M. Deepika',
    createdAt: dayjs().subtract(5, 'hour').toISOString(),
    status: 'RESOLVED',
    escalationLevel: 0,
    resolvedBy: 'Dr. S. Karthikeyan',
    resolvedAt: dayjs().subtract(2, 'hour').toISOString(),
    resolutionSummary: 'Schedule Synchronized',
    resolutionNotes: 'Dosing slot synchronized with ward respiratory therapy round.',
    auditHistory: [
      {
        status: 'NEW',
        by: 'M. Deepika',
        role: 'Pharmacist',
        timestamp: dayjs().subtract(5, 'hour').toISOString(),
        note: 'Medication timing alignment requested.',
      },
      {
        status: 'ACKNOWLEDGED',
        by: 'Dr. S. Karthikeyan',
        role: 'Attending Physician',
        timestamp: dayjs().subtract(4, 'hour').toISOString(),
        note: 'Reviewed medication schedule.',
      },
      {
        status: 'RESOLVED',
        by: 'Dr. S. Karthikeyan',
        role: 'Attending Physician',
        timestamp: dayjs().subtract(2, 'hour').toISOString(),
        note: 'Dosing slot synchronized with ward respiratory therapy round.',
      },
    ],
  },
];
