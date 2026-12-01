import React from 'react';

const STATUS_STYLES = {
  // Greens / Success
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Available: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Normal: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Collected: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  'Ready for Discharge': 'bg-teal-50 text-teal-700 border-teal-200',

  // Blues / Information
  Upcoming: 'bg-blue-50 text-blue-700 border-blue-200/80',
  Admitted: 'bg-blue-50 text-blue-700 border-blue-200/80',
  'Under Treatment': 'bg-blue-50 text-blue-700 border-blue-200/80',
  'In Consultation': 'bg-blue-50 text-blue-700 border-blue-200/80',
  Outpatient: 'bg-sky-50 text-sky-700 border-sky-200/80',
  Processing: 'bg-blue-50 text-blue-700 border-blue-200/80',
  'Sample Collected': 'bg-sky-50 text-sky-700 border-sky-200/80',
  Occupied: 'bg-rose-50 text-rose-700 border-rose-200/80',

  // Ambers / Warnings
  Pending: 'bg-amber-50 text-amber-700 border-amber-200/80',
  Waiting: 'bg-amber-50 text-amber-700 border-amber-200/80',
  'Partially Paid': 'bg-amber-50 text-amber-700 border-amber-200/80',
  'Low Stock': 'bg-amber-50 text-amber-700 border-amber-200/80',
  'Expiring Soon': 'bg-orange-50 text-orange-700 border-orange-200/80',
  Reserved: 'bg-amber-50 text-amber-700 border-amber-200/80',
  Requested: 'bg-slate-100 text-slate-700 border-slate-200',

  // Reds / Danger
  Cancelled: 'bg-red-50 text-red-700 border-red-200/80',
  'Out of Stock': 'bg-red-50 text-red-700 border-red-200/80',
  Abnormal: 'bg-red-50 text-red-700 border-red-200/80',
  Critical: 'bg-red-100 text-red-800 border-red-300',
  Rejected: 'bg-red-50 text-red-700 border-red-200/80',

  // Neutral / Slate
  Discharged: 'bg-slate-100 text-slate-700 border-slate-200',
  'On Leave': 'bg-slate-100 text-slate-600 border-slate-200',
  Maintenance: 'bg-slate-100 text-slate-700 border-slate-300',
};

const DOT_STYLES = {
  Active: 'bg-emerald-500',
  Available: 'bg-emerald-500',
  Completed: 'bg-emerald-500',
  Paid: 'bg-emerald-500',
  'In Stock': 'bg-emerald-500',
  Normal: 'bg-emerald-500',
  Collected: 'bg-emerald-500',
  'Ready for Discharge': 'bg-teal-600',
  Upcoming: 'bg-blue-500',
  Admitted: 'bg-blue-500',
  'Under Treatment': 'bg-blue-500',
  'In Consultation': 'bg-blue-500',
  Outpatient: 'bg-sky-500',
  Processing: 'bg-blue-500',
  'Sample Collected': 'bg-sky-500',
  Occupied: 'bg-rose-500',
  Pending: 'bg-amber-500',
  Waiting: 'bg-amber-500',
  'Partially Paid': 'bg-amber-500',
  'Low Stock': 'bg-amber-500',
  'Expiring Soon': 'bg-orange-500',
  Reserved: 'bg-amber-500',
  Requested: 'bg-slate-400',
  Cancelled: 'bg-red-500',
  'Out of Stock': 'bg-red-500',
  Abnormal: 'bg-red-500',
  Critical: 'bg-red-600',
  Rejected: 'bg-red-500',
  Discharged: 'bg-slate-400',
  'On Leave': 'bg-slate-400',
  Maintenance: 'bg-slate-500',
};

export default function Badge({ status, label, className = '', showDot = true }) {
  const text = label || status || 'Unknown';
  const style = STATUS_STYLES[text] || 'bg-slate-100 text-slate-700 border-slate-200';
  const dot = DOT_STYLES[text] || 'bg-slate-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${style} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />}
      {text}
    </span>
  );
}

