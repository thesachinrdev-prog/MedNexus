import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Bell,
  CheckCheck,
  UserCheck,
  FlaskConical,
  Send,
  ArrowRight,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import { formatDate } from '../../../utils/formatters';
import { DocPage, DocSegmentedTabs, DocSurface } from '../components/DoctorUI';

export default function DoctorNotificationsPage() {
  const navigate = useNavigate();
  const { activeDoctorId } = useUser();
  const {
    appointments,
    labRequests,
    referrals,
    getPatientById,
    readNotifications,
    markAllNotificationsRead,
  } = useHospital();

  const [filter, setFilter] = useState('all');
  const today = dayjs().format('YYYY-MM-DD');

  const items = useMemo(() => {
    const list = [];

    appointments
      .filter(
        (a) =>
          a.doctorId === activeDoctorId &&
          a.date === today &&
          a.checkInStatus === 'Checked In' &&
          a.status !== 'Completed'
      )
      .forEach((apt) => {
        const pat = getPatientById(apt.patientId);
        list.push({
          id: `doc-apt-${apt.id}`,
          category: 'Queue',
          severity: 'info',
          icon: UserCheck,
          title: `${pat?.fullName || apt.patientId} Checked In`,
          description: `${apt.tokenNumber ? `${apt.tokenNumber} · ` : ''}${apt.timeSlot} · ${
            apt.reason
          }`,
          time: apt.timeSlot,
          link: `/doctor/consultations/${apt.id}`,
          cta: 'Open Consultation',
        });
      });

    labRequests
      .filter((l) => l.doctorId === activeDoctorId && l.testStatus === 'Completed')
      .forEach((lab) => {
        const pat = getPatientById(lab.patientId);
        list.push({
          id: `doc-lab-${lab.id}`,
          category: 'Laboratory',
          severity: lab.resultStatus === 'Abnormal' ? 'warning' : 'info',
          icon: FlaskConical,
          title: `${lab.testName} Report Ready (${lab.resultStatus})`,
          description: `${pat?.fullName || lab.patientId} (${lab.id}) · ${
            lab.remarks || 'Verified by Pathology'
          }`,
          time: formatDate(lab.requestDate),
          link: '/doctor/laboratory',
          cta: 'Inspect Report',
        });
      });

    (referrals || [])
      .filter(
        (r) =>
          (r.fromDoctorId === activeDoctorId || r.toDoctorId === activeDoctorId) &&
          r.status === 'Pending'
      )
      .forEach((ref) => {
        const pat = getPatientById(ref.patientId);
        list.push({
          id: `doc-ref-${ref.id}`,
          category: 'Referrals',
          severity: ref.priority === 'Urgent' ? 'warning' : 'info',
          icon: Send,
          title: `Pending Referral · ${pat?.fullName || ref.patientId}`,
          description: `${ref.toDepartment} · ${ref.reason}`,
          time: formatDate(ref.referralDate),
          link: '/doctor/referrals',
          cta: 'View Referral',
        });
      });

    return list;
  }, [appointments, labRequests, referrals, activeDoctorId, today, getPatientById]);

  const filtered = useMemo(() => {
    if (filter === 'urgent') return items.filter((i) => i.severity === 'warning');
    if (filter === 'queue') return items.filter((i) => i.category === 'Queue');
    return items;
  }, [items, filter]);

  return (
    <DocPage>
      <PageHeader
        title="Notifications"
        subtitle="Real-time clinical alerts for checked-in patients, lab results, and active specialist referrals."
        actions={
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-[10px] border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[12.5px] font-medium text-[#172B3A]"
          >
            <CheckCheck className="w-3.5 h-3.5 text-[#147F80]" />
            Mark All Read
          </button>
        }
      />

      <DocSegmentedTabs
        layoutId="doc-notif-tabs"
        value={filter}
        onChange={setFilter}
        options={[
          { id: 'all', label: 'All Alerts', count: items.length },
          {
            id: 'queue',
            label: 'Checked-In Queue',
            count: items.filter((i) => i.category === 'Queue').length,
          },
          {
            id: 'urgent',
            label: 'Abnormal / Urgent',
            count: items.filter((i) => i.severity === 'warning').length,
          },
        ]}
      />

      <DocSurface noPadding>
        {filtered.length === 0 ? (
          <div className="py-12 px-5 text-center">
            <Bell className="w-6 h-6 text-[#94A3B8] mx-auto" />
            <p className="mt-2 text-[13px] font-semibold text-[#172B3A]">All caught up</p>
            <p className="text-[12px] text-[#64748B] mt-0.5">
              No clinical alerts match this filter.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F9]">
            {filtered.map((item) => {
              const Icon = item.icon;
              const isRead = readNotifications.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors hover:bg-[#F8FAFC] ${
                    isRead ? 'opacity-70' : ''
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-[10px] border flex items-center justify-center shrink-0 ${
                        item.severity === 'warning'
                          ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
                          : 'bg-[#F0FDFA] border-[#CCFBF1] text-[#147F80]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[13.5px] font-semibold text-[#172B3A]">
                          {item.title}
                        </p>
                        <span className="text-[10.5px] font-medium px-2 py-0.5 rounded bg-[#F1F5F9] text-[#64748B]">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#64748B] mt-0.5">{item.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[11.5px] text-[#94A3B8] tabular-nums">{item.time}</span>
                    <button
                      type="button"
                      onClick={() => navigate(item.link)}
                      className="h-8 inline-flex items-center gap-1 px-3 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[11.5px] font-semibold"
                    >
                      {item.cta}
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </DocSurface>
    </DocPage>
  );
}
