import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  Pill,
  FlaskConical,
  ReceiptIndianRupee,
} from 'lucide-react';
import { formatDate, formatINR } from '../../../../utils/formatters';

export default function HealthOverviewStrip({
  upcomingApts = [],
  activeRx = [],
  labs = [],
  unpaidInvoices = [],
  pendingAmount = 0,
}) {
  const nextApt = upcomingApts[0] || null;
  const pendingLabs = labs.filter((l) => l.testStatus !== 'Completed');
  const readyLabs = labs.filter((l) => l.testStatus === 'Completed');

  const items = [
    {
      label: 'Upcoming Visits',
      value: upcomingApts.length,
      unit: 'Scheduled',
      meta: nextApt
        ? `${formatDate(nextApt.date, 'DD MMM')} · ${nextApt.timeSlot}`
        : 'No upcoming visit logged',
      actionLabel: 'Manage Visits',
      to: '/patient/appointments',
      icon: CalendarClock,
      iconStyle: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
      unitColor: 'text-[#147F80]',
    },
    {
      label: 'Active Prescriptions',
      value: activeRx.length,
      unit: 'Active',
      meta: activeRx[0] ? activeRx[0].medication : 'No active prescriptions',
      actionLabel: 'View Prescriptions',
      to: '/patient/prescriptions',
      icon: Pill,
      iconStyle: 'bg-[#ECFDF5] text-[#16A37A] border-[#BBF7D0]',
      unitColor: 'text-[#16A37A]',
    },
    {
      label: 'Laboratory Reports',
      value: pendingLabs.length,
      unit: 'Pending',
      meta: `${readyLabs.length} completed report${readyLabs.length === 1 ? '' : 's'} on file`,
      actionLabel: 'Open Lab Reports',
      to: '/patient/reports',
      icon: FlaskConical,
      iconStyle: 'bg-[#FFFBEB] text-[#E5A23C] border-[#FDE68A]',
      unitColor: pendingLabs.length > 0 ? 'text-[#B45309]' : 'text-[#16A37A]',
    },
    {
      label: 'Outstanding Balance',
      value: formatINR(pendingAmount),
      unit: unpaidInvoices.length > 0 ? `${unpaidInvoices.length} unpaid` : 'Settled',
      meta:
        unpaidInvoices.length > 0
          ? `${unpaidInvoices[0].id} · ${unpaidInvoices[0].paymentStatus}`
          : 'No outstanding dues',
      actionLabel: 'Billing & Payments',
      to: '/patient/billing',
      icon: ReceiptIndianRupee,
      iconStyle:
        pendingAmount > 0
          ? 'bg-[#FEF2F2] text-[#DC5555] border-[#FECACA]'
          : 'bg-[#ECFDF5] text-[#16A37A] border-[#BBF7D0]',
      unitColor: pendingAmount > 0 ? 'text-[#DC5555]' : 'text-[#16A37A]',
    },
  ];

  return (
    <section
      aria-label="Health Overview"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.label}
            to={item.to}
            className="group bg-white border border-[#E5EDF1] hover:border-[#BFD6D6] rounded-[14px] p-4 sm:p-5 flex flex-col justify-between shadow-[0_2px_8px_rgba(23,43,58,0.025)] hover:shadow-[0_10px_24px_-12px_rgba(20,127,128,0.16)] transition-all duration-200 min-w-0"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-medium text-[#64748B] truncate">
                  {item.label}
                </p>
                <span
                  className={`w-8 h-8 rounded-[9px] border flex items-center justify-center shrink-0 ${item.iconStyle}`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.85} />
                </span>
              </div>

              <div className="flex items-baseline gap-2 mt-3">
                <span className="text-[25px] font-semibold tracking-[-0.025em] text-[#172B3A] tabular-nums leading-none">
                  {item.value}
                </span>
                <span className={`text-[11.5px] font-semibold ${item.unitColor}`}>
                  {item.unit}
                </span>
              </div>
              <p className="text-[12px] text-[#64748B] mt-2 truncate">{item.meta}</p>
            </div>

            <span className="mt-4 pt-3 border-t border-[#F1F5F9] inline-flex items-center justify-between text-[12px] font-medium text-[#147F80]">
              <span>{item.actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        );
      })}
    </section>
  );
}
