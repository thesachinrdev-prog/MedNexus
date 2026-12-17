import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CreditCard, FlaskConical, Pill, ArrowRight } from 'lucide-react';
import { formatDate, formatINR } from '../../../../utils/formatters';

export default function HealthReminders({
  upcomingApts = [],
  unpaidInvoices = [],
  labs = [],
  activeRx = [],
  getDoctorById,
}) {
  const reminders = [];

  if (upcomingApts.length > 0) {
    const next = upcomingApts[0];
    const doc = getDoctorById(next.doctorId);
    reminders.push({
      id: `rem-apt-${next.id}`,
      icon: CalendarDays,
      title: `Scheduled ${next.type || 'Visit'}: ${doc?.name || next.department}`,
      subtitle: `${formatDate(next.date)} at ${next.timeSlot} · ${next.department}`,
      to: '/patient/appointments',
      cta: 'Review',
    });
  }

  if (unpaidInvoices.length > 0) {
    const inv = unpaidInvoices[0];
    const due = Math.max(0, (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0));
    reminders.push({
      id: `rem-inv-${inv.id}`,
      icon: CreditCard,
      title: `Pending statement ${inv.id} (${formatINR(due)})`,
      subtitle: `${inv.department} · Issued ${formatDate(inv.invoiceDate)}`,
      to: '/patient/billing',
      cta: 'Billing',
    });
  }

  const completedLab = labs.find((l) => l.testStatus === 'Completed');
  if (completedLab) {
    reminders.push({
      id: `rem-lab-${completedLab.id}`,
      icon: FlaskConical,
      title: `${completedLab.testName} report available`,
      subtitle: `${completedLab.id} · Result classification: ${completedLab.resultStatus}`,
      to: '/patient/reports',
      cta: 'View Report',
    });
  }

  if (activeRx.length > 0) {
    reminders.push({
      id: `rem-rx-${activeRx[0].id}`,
      icon: Pill,
      title: `${activeRx.length} active prescription${activeRx.length > 1 ? 's' : ''} logged`,
      subtitle: `Includes ${activeRx[0].medication} (${activeRx[0].duration})`,
      to: '/patient/prescriptions',
      cta: 'Medications',
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-[#172B3A]">Care Reminders</h2>
        <span className="text-[11px] text-[#64748B] tabular-nums">
          {reminders.length} active
        </span>
      </div>

      {reminders.length === 0 ? (
        <p className="text-xs text-[#64748B] py-4">No active reminders on your account.</p>
      ) : (
        <div className="divide-y divide-[#F1F6F9] border-t border-[#F1F6F9]">
          {reminders.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                to={item.to}
                className="py-3 flex items-center justify-between gap-3 hover:bg-white -mx-2 px-2 rounded transition-colors group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Icon className="w-4 h-4 text-[#147F80] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#172B3A] group-hover:text-[#147F80] truncate transition-colors">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate mt-0.5">{item.subtitle}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#147F80] shrink-0">
                  {item.cta}
                  <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
