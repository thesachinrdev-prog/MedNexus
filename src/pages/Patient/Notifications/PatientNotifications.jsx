import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Bell,
  CalendarClock,
  FlaskConical,
  Pill,
  ReceiptIndianRupee,
  Megaphone,
  CheckCheck,
  X,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import { formatDate, formatINR } from '../../../utils/formatters';
import {
  CARD,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  PatientReveal,
  PatientFilterBar,
  EmptyMessage,
} from '../patientUi';

const CATEGORY_META = {
  Appointments: { icon: CalendarClock, tone: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]' },
  Prescriptions: { icon: Pill, tone: 'bg-[#ECFDF5] text-[#159B76] border-[#A7F3D0]' },
  Laboratory: { icon: FlaskConical, tone: 'bg-[#EFF6FF] text-[#3B82F6] border-[#BFDBFE]' },
  Billing: { icon: ReceiptIndianRupee, tone: 'bg-[#FFFBEB] text-[#D69A32] border-[#FDE68A]' },
  Announcements: { icon: Megaphone, tone: 'bg-[#F1F5F7] text-[#172B3A] border-[#E5EDF1]' },
};

export default function PatientNotifications() {
  const { activePatientId } = useUser();
  const {
    patients,
    appointments,
    prescriptions,
    labRequests,
    invoices,
    announcements,
    getDoctorById,
    readNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useHospital();

  const patient = patients.find((p) => p.id === activePatientId) || patients[0];
  const [category, setCategory] = useState('All');
  const [dismissedIds, setDismissedIds] = useState([]);

  const allNotifications = useMemo(() => {
    if (!patient) return [];
    const pid = patient.id;
    const list = [];

    appointments
      .filter((a) => a.patientId === pid)
      .forEach((apt) => {
        const doc = getDoctorById?.(apt.doctorId);
        const docLabel = doc?.name || apt.doctorId;
        if (apt.status === 'Upcoming' || apt.status === 'Pending') {
          list.push({
            id: `apt-up-${apt.id}`,
            category: 'Appointments',
            title: `Upcoming ${apt.type || 'Consultation'} Scheduled`,
            description: `${docLabel} (${apt.department}) · ${formatDate(apt.date)} at ${apt.timeSlot}`,
            timestamp: apt.date,
            link: '/patient/appointments',
            linkLabel: 'Manage Appointment',
            urgent: dayjs(apt.date).isSame(dayjs(), 'day'),
          });
        } else if (apt.status === 'Rescheduled' || apt.status === 'Cancelled') {
          list.push({
            id: `apt-chg-${apt.id}-${apt.status}`,
            category: 'Appointments',
            title: `Appointment ${apt.status}`,
            description: `${docLabel} (${apt.department}) · Originally scheduled for ${formatDate(apt.date)} at ${apt.timeSlot}`,
            timestamp: apt.date,
            link: '/patient/appointments',
            linkLabel: 'View Schedule',
            urgent: false,
          });
        }
      });

    prescriptions
      .filter((rx) => rx.patientId === pid)
      .forEach((rx) => {
        const doc = getDoctorById?.(rx.doctorId);
        list.push({
          id: `rx-${rx.id}`,
          category: 'Prescriptions',
          title: `Prescription ${rx.status === 'Active' ? 'Active' : 'Updated'}: ${rx.medication}`,
          description: `${rx.dosage} · ${rx.frequency} for ${rx.duration} · Prescribed by ${doc?.name || rx.doctorId}`,
          timestamp: rx.prescribedDate,
          link: '/patient/prescriptions',
          linkLabel: 'View Prescription',
          urgent: false,
        });
      });

    labRequests
      .filter((lab) => lab.patientId === pid)
      .forEach((lab) => {
        list.push({
          id: `lab-${lab.id}-${lab.testStatus}`,
          category: 'Laboratory',
          title:
            lab.testStatus === 'Completed'
              ? `${lab.testName} Report Published`
              : `${lab.testName} Diagnostic Request (${lab.testStatus})`,
          description:
            lab.testStatus === 'Completed'
              ? `Result status: ${lab.resultStatus || 'Available'} · Ordered by ${getDoctorById?.(lab.doctorId)?.name || 'Doctor'}`
              : `Sample Status: ${lab.sampleStatus || 'Processing'} · Requested ${formatDate(lab.requestDate)}`,
          timestamp: lab.requestDate,
          link: '/patient/reports',
          linkLabel: 'Open Lab Report',
          urgent: lab.resultStatus === 'Abnormal',
        });
      });

    invoices
      .filter((inv) => inv.patientId === pid && inv.paymentStatus !== 'Cancelled')
      .forEach((inv) => {
        const due = Math.max(0, (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0));
        list.push({
          id: `inv-${inv.id}-${inv.paymentStatus}`,
          category: 'Billing',
          title:
            due > 0
              ? `Payment Due on ${inv.id} (${formatINR(due)})`
              : `Invoice ${inv.id} Settled (${formatINR(inv.totalAmount)})`,
          description: `${inv.department} · Issued ${formatDate(inv.invoiceDate)} · Status: ${inv.paymentStatus}`,
          timestamp: inv.invoiceDate,
          link: '/patient/billing',
          linkLabel: due > 0 ? 'Pay Invoice' : 'View Statement',
          urgent: due > 0 && inv.paymentStatus === 'Overdue',
        });
      });

    (announcements || [])
      .filter(
        (ann) =>
          !ann.audience ||
          ann.audience === 'All' ||
          ann.audience.toLowerCase().includes('patient')
      )
      .forEach((ann) => {
        list.push({
          id: `ann-${ann.id}`,
          category: 'Announcements',
          title: ann.title,
          description: ann.message,
          timestamp: ann.createdAt || dayjs().format('YYYY-MM-DD'),
          link: '/patient/dashboard',
          linkLabel: 'Hospital Update',
          urgent: ann.priority === 'High',
        });
      });

    return list
      .filter((item) => !dismissedIds.includes(item.id))
      .sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')));
  }, [patient, appointments, prescriptions, labRequests, invoices, announcements, getDoctorById, dismissedIds]);

  const filtered = useMemo(
    () =>
      category === 'All'
        ? allNotifications
        : allNotifications.filter((n) => n.category === category),
    [allNotifications, category]
  );

  const unreadIds = allNotifications
    .filter((n) => !readNotifications.includes(n.id))
    .map((n) => n.id);

  const tabs = [
    { id: 'All', label: 'All Updates', count: allNotifications.length },
    {
      id: 'Appointments',
      label: 'Appointments',
      count: allNotifications.filter((n) => n.category === 'Appointments').length,
    },
    {
      id: 'Laboratory',
      label: 'Laboratory',
      count: allNotifications.filter((n) => n.category === 'Laboratory').length,
    },
    {
      id: 'Prescriptions',
      label: 'Prescriptions',
      count: allNotifications.filter((n) => n.category === 'Prescriptions').length,
    },
    {
      id: 'Billing',
      label: 'Billing',
      count: allNotifications.filter((n) => n.category === 'Billing').length,
    },
    {
      id: 'Announcements',
      label: 'Hospital Updates',
      count: allNotifications.filter((n) => n.category === 'Announcements').length,
    },
  ];

  const handleDismiss = (id) => {
    setDismissedIds((prev) => [...prev, id]);
    markNotificationRead(id);
  };

  const handleClearAll = () => {
    setDismissedIds((prev) => [...prev, ...allNotifications.map((n) => n.id)]);
    markAllNotificationsRead(allNotifications.map((n) => n.id));
  };

  return (
    <PatientReveal className="space-y-6 max-w-5xl">
      <PageHeader
        title="Notifications & Updates"
        subtitle="Real-time alerts derived from your appointments, prescriptions, lab results, invoices, and hospital advisories."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {unreadIds.length > 0 && (
              <button
                type="button"
                onClick={() => markAllNotificationsRead(unreadIds)}
                className={SECONDARY_BUTTON}
              >
                <CheckCheck className="w-3.5 h-3.5 text-[#147F80]" />
                Mark All Read ({unreadIds.length})
              </button>
            )}
            {allNotifications.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className={SECONDARY_BUTTON}
              >
                <Trash2 className="w-3.5 h-3.5 text-[#64748B]" />
                Clear All
              </button>
            )}
          </div>
        }
      />

      <PatientFilterBar tabs={tabs} activeId={category} onChange={setCategory} />

      <div className={`${CARD} overflow-hidden`}>
        {filtered.length === 0 ? (
          <EmptyMessage
            icon={Bell}
            title="You are all caught up"
            description="No unread notifications or alerts match this category."
            action={
              dismissedIds.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setDismissedIds([])}
                  className={PRIMARY_BUTTON}
                >
                  Restore Dismissed Notices
                </button>
              ) : null
            }
          />
        ) : (
          <ul className="divide-y divide-[#E5EDF1]">
            {filtered.map((item) => {
              const meta = CATEGORY_META[item.category] || CATEGORY_META.Announcements;
              const Icon = meta.icon;
              const isRead = readNotifications.includes(item.id);
              return (
                <li
                  key={item.id}
                  onClick={() => markNotificationRead(item.id)}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors cursor-pointer ${
                    isRead ? 'bg-white hover:bg-[#F7F9FA]' : 'bg-[#F0FDFA]/40 hover:bg-[#F0FDFA]/70'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-[10px] border flex items-center justify-center shrink-0 ${meta.tone}`}
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {!isRead && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#147F80] shrink-0"
                            aria-label="Unread notification"
                          />
                        )}
                        <h3 className="text-[13.5px] font-semibold text-[#172B3A]">
                          {item.title}
                        </h3>
                        {item.urgent && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#FEF2F2] text-[#D95353] border border-[#FECACA]">
                            Priority
                          </span>
                        )}
                        <span className="text-[11px] font-medium text-[#64748B]">
                          · {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                        {item.description}
                      </p>
                      <p className="text-[11px] text-[#94A3B8] mt-1 tabular-nums">
                        {formatDate(item.timestamp)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <Link
                      to={item.link}
                      onClick={(e) => {
                        e.stopPropagation();
                        markNotificationRead(item.id);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[9px] bg-white border border-[#E5EDF1] hover:border-[#147F80]/50 text-xs font-medium text-[#147F80] transition-colors"
                    >
                      {item.linkLabel}
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDismiss(item.id);
                      }}
                      aria-label={`Dismiss ${item.title}`}
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#D95353] hover:bg-[#FEF2F2] transition-colors"
                      title="Dismiss notification"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </PatientReveal>
  );
}
