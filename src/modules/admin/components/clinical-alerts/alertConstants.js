export const ALERT_PRIORITIES = ['CRITICAL', 'HIGH', 'MODERATE', 'ROUTINE'];

export const CARE_PRIORITIES = ['NORMAL', 'SPECIAL CARE', 'HIGH PRIORITY', 'CRITICAL'];

export const ALERT_LIFECYCLE = [
  'NEW',
  'ACKNOWLEDGED',
  'IN PROGRESS',
  'ESCALATED',
  'RESOLVED',
];

export const ALERT_CATEGORIES = [
  'Critical Patient Condition',
  'Postoperative Monitoring',
  'Abnormal Laboratory Findings',
  'Medication Alerts',
  'Allergy Alerts',
  'Cardiac Monitoring',
  'Respiratory Monitoring',
  'Special Care Monitoring',
  'Emergency Clinical Review',
];

export const DEFAULT_ESCALATION_POLICY = {
  CRITICAL: 15,
  HIGH: 30,
  MODERATE: 60,
  ROUTINE: 180,
};

export const PRIORITY_META = {
  CRITICAL: {
    label: 'CRITICAL',
    shortLabel: 'Critical',
    description: 'Immediate clinical attention required',
    barCls: 'bg-[#DC2626]',
    textCls: 'text-[#DC2626]',
    subtleBgCls: 'bg-[#FEF2F2]/65 hover:bg-[#FEF2F2]/95',
    borderCls: 'border-[#FECACA]',
    dotCls: 'bg-[#DC2626]',
    chartColor: '#DC2626',
  },
  HIGH: {
    label: 'HIGH',
    shortLabel: 'High',
    description: 'Urgent clinical review required',
    barCls: 'bg-[#D97706]',
    textCls: 'text-[#B45309]',
    subtleBgCls: 'bg-[#FFFBEB]/55 hover:bg-[#FFFBEB]/90',
    borderCls: 'border-[#FDE68A]',
    dotCls: 'bg-[#D97706]',
    chartColor: '#D97706',
  },
  MODERATE: {
    label: 'MODERATE',
    shortLabel: 'Moderate',
    description: 'Timely clinical assessment required',
    barCls: 'bg-[#EA580C]',
    textCls: 'text-[#C2410C]',
    subtleBgCls: 'bg-[#FFF7ED]/50 hover:bg-[#FFF7ED]/85',
    borderCls: 'border-[#FED7AA]',
    dotCls: 'bg-[#EA580C]',
    chartColor: '#EA580C',
  },
  ROUTINE: {
    label: 'ROUTINE',
    shortLabel: 'Routine',
    description: 'General clinical monitoring',
    barCls: 'bg-[#147F80]',
    textCls: 'text-[#147F80]',
    subtleBgCls: 'bg-white hover:bg-[#F7F9FA]',
    borderCls: 'border-[#E5EDF1]',
    dotCls: 'bg-[#147F80]',
    chartColor: '#147F80',
  },
};

export const EVENT_LABELS = {
  NEW: 'Alert Created',
  ACKNOWLEDGED: 'Alert Acknowledged',
  'PHYSICIAN ASSIGNED': 'Physician Assigned',
  'PHYSICIAN REASSIGNED': 'Physician Reassigned',
  'DOCTOR ASSIGNED': 'Physician Assigned',
  'IN PROGRESS': 'Clinical Review Started',
  'NOTE ADDED': 'Response Note Added',
  'PRIORITY UPDATED': 'Priority Updated',
  ESCALATED: 'Alert Escalated',
  RESOLVED: 'Alert Resolved',
};
