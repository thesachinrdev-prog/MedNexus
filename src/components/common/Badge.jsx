import React from 'react';

const STATUS_STYLES = {
  // Greens (#16A37A)
  Active: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
  Available: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
  Completed: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
  Paid: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
  'In Stock': 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
  Normal: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
  Collected: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
  'On Duty': 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
  'In Shift': 'bg-[#F0FDFA] text-[#147F80] border-[#99F6E4]',
  Restock: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
  Confirmed: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
  'Checked In': 'bg-[#F0FDFA] text-[#147F80] border-[#99F6E4]',
  'Ready for Discharge': 'bg-[#F0FDFA] text-[#147F80] border-[#99F6E4]',

  // Blues (#5287C7)
  Upcoming: 'bg-[#EFF6FF] text-[#5287C7] border-[#BFDBFE]',
  Admitted: 'bg-[#EFF6FF] text-[#5287C7] border-[#BFDBFE]',
  'Under Treatment': 'bg-[#EFF6FF] text-[#5287C7] border-[#BFDBFE]',
  'In Consultation': 'bg-[#EFF6FF] text-[#5287C7] border-[#BFDBFE]',
  Outpatient: 'bg-[#F1F6F9] text-[#5287C7] border-[#E5EDF1]',
  Processing: 'bg-[#EFF6FF] text-[#5287C7] border-[#BFDBFE]',
  'Sample Collected': 'bg-[#F1F6F9] text-[#5287C7] border-[#E5EDF1]',
  Dispense: 'bg-[#EFF6FF] text-[#5287C7] border-[#BFDBFE]',
  Routine: 'bg-[#F1F6F9] text-[#64748B] border-[#E5EDF1]',
  Invited: 'bg-[#EFF6FF] text-[#5287C7] border-[#BFDBFE]',
  Occupied: 'bg-[#FEF2F2] text-[#DC5555] border-[#FECACA]',

  // Warnings (#E5A23C)
  Pending: 'bg-[#FFFBEB] text-[#D99A35] border-[#FDE68A]',
  Waiting: 'bg-[#FFFBEB] text-[#D99A35] border-[#FDE68A]',
  'Partially Paid': 'bg-[#FFFBEB] text-[#D99A35] border-[#FDE68A]',
  'Low Stock': 'bg-[#FFFBEB] text-[#D99A35] border-[#FDE68A]',
  'Expiring Soon': 'bg-[#FFF7ED] text-[#D99A35] border-[#FED7AA]',
  Reserved: 'bg-[#FFFBEB] text-[#D99A35] border-[#FDE68A]',
  Requested: 'bg-[#F1F6F9] text-[#64748B] border-[#E5EDF1]',
  'Not Arrived': 'bg-[#F1F6F9] text-[#64748B] border-[#E5EDF1]',

  // Danger (#DC5555)
  Cancelled: 'bg-[#FEF2F2] text-[#DC5555] border-[#FECACA]',
  Suspended: 'bg-[#FEF2F2] text-[#DC5555] border-[#FECACA]',
  High: 'bg-[#FFFBEB] text-[#D99A35] border-[#FDE68A]',
  Urgent: 'bg-[#FEF2F2] text-[#DC5555] border-[#FECACA]',
  Overdue: 'bg-[#FEF2F2] text-[#DC5555] border-[#FECACA]',
  'Out of Stock': 'bg-[#FEF2F2] text-[#DC5555] border-[#FECACA]',
  Abnormal: 'bg-[#FEF2F2] text-[#DC5555] border-[#FECACA]',
  Critical: 'bg-[#FEE2E2] text-[#DC5555] border-[#FCA5A5]',
  Rejected: 'bg-[#FEF2F2] text-[#DC5555] border-[#FECACA]',

  // Neutral
  Discharged: 'bg-[#F1F6F9] text-[#64748B] border-[#E5EDF1]',
  'On Leave': 'bg-[#F1F6F9] text-[#64748B] border-[#E5EDF1]',
  Maintenance: 'bg-[#F1F6F9] text-[#64748B] border-[#CBD5E1]',
};

const DOT_STYLES = {
  Active: 'bg-[#16A37A]',
  'On Duty': 'bg-[#16A37A]',
  'In Shift': 'bg-[#147F80]',
  Restock: 'bg-[#16A37A]',
  Confirmed: 'bg-[#16A37A]',
  Dispense: 'bg-[#5287C7]',
  Suspended: 'bg-[#DC5555]',
  Urgent: 'bg-[#DC5555]',
  High: 'bg-[#E5A23C]',
  Routine: 'bg-[#64748B]',
  Available: 'bg-[#16A37A]',
  Completed: 'bg-[#16A37A]',
  Paid: 'bg-[#16A37A]',
  'In Stock': 'bg-[#16A37A]',
  Normal: 'bg-[#16A37A]',
  Collected: 'bg-[#16A37A]',
  'Checked In': 'bg-[#147F80]',
  'Ready for Discharge': 'bg-[#147F80]',
  Upcoming: 'bg-[#5287C7]',
  Admitted: 'bg-[#5287C7]',
  'Under Treatment': 'bg-[#5287C7]',
  'In Consultation': 'bg-[#5287C7]',
  Outpatient: 'bg-[#5287C7]',
  Processing: 'bg-[#5287C7]',
  'Sample Collected': 'bg-[#5287C7]',
  Occupied: 'bg-[#DC5555]',
  Pending: 'bg-[#E5A23C]',
  Waiting: 'bg-[#E5A23C]',
  'Partially Paid': 'bg-[#E5A23C]',
  'Low Stock': 'bg-[#E5A23C]',
  'Expiring Soon': 'bg-[#E5A23C]',
  Reserved: 'bg-[#E5A23C]',
  Requested: 'bg-[#64748B]',
  'Not Arrived': 'bg-[#64748B]',
  Cancelled: 'bg-[#DC5555]',
  Overdue: 'bg-[#DC5555]',
  'Out of Stock': 'bg-[#DC5555]',
  Abnormal: 'bg-[#DC5555]',
  Critical: 'bg-[#DC5555]',
  Rejected: 'bg-[#DC5555]',
  Discharged: 'bg-[#64748B]',
  'On Leave': 'bg-[#64748B]',
  Maintenance: 'bg-[#64748B]',
};

export default function Badge({ status, label, className = '', showDot = true }) {
  const text = label || status || 'Unknown';
  const style = STATUS_STYLES[text] || 'bg-[#F1F6F9] text-[#64748B] border-[#E5EDF1]';
  const dot = DOT_STYLES[text] || 'bg-[#64748B]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-medium border whitespace-nowrap transition-colors ${style} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />}
      {text}
    </span>
  );
}
