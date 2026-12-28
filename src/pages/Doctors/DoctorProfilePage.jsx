import React, { useMemo, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Mail,
  CalendarClock,
  Users,
  CheckCircle2,
  BedDouble,
  Edit3,
  CalendarPlus,
  ClipboardList,
  IndianRupee,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import DoctorFormModal from '../../components/forms/DoctorFormModal';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
import { AdminPage, AdminSurface, AdminStatCard, AdminSegmentedTabs } from '../../modules/admin/components/AdminUI';
import { formatDate, formatINR } from '../../utils/formatters';

export default function DoctorProfilePage() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const doctorsBase = location.pathname.startsWith('/receptionist')
    ? '/receptionist/doctors'
    : location.pathname.startsWith('/admin')
      ? '/admin/doctors'
      : '/doctors';
  const { doctors, appointments, admissions, opVisits, getPatientById } = useHospital();

  const doctor = doctors.find((d) => d.id === doctorId);
  const [editOpen, setEditOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [aptFilter, setAptFilter] = useState('upcoming');

  const stats = useMemo(() => {
    if (!doctor) return null;
    const docApts = appointments
      .filter((a) => a.doctorId === doctor.id)
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const completed = docApts.filter((a) => a.status === 'Completed');
    const upcoming = docApts.filter((a) => a.status === 'Upcoming' || a.status === 'Pending');
    const cancelled = docApts.filter((a) => a.status === 'Cancelled');
    const activeIP = admissions.filter((a) => a.doctorId === doctor.id && a.status !== 'Discharged').length;
    const opCount = opVisits.filter((v) => v.doctorId === doctor.id).length;
    const uniquePatients = new Set([
      ...docApts.map((a) => a.patientId),
      ...admissions.filter((a) => a.doctorId === doctor.id).map((a) => a.patientId),
    ]).size;
    const completionRate = docApts.length ? Math.round((completed.length / docApts.length) * 100) : 0;
    const consultationVolumeValue = (completed.length + opCount) * (Number(doctor.consultationFee) || 0);

    return {
      docApts,
      completed,
      upcoming,
      cancelled,
      activeIP,
      opCount,
      uniquePatients,
      completionRate,
      consultationVolumeValue,
    };
  }, [doctor, appointments, admissions, opVisits]);

  if (!doctor) {
    return (
      <div className="bg-white rounded-[12px] border border-[#E5EDF1] p-8">
        <EmptyState
          title="Doctor profile not found"
          description="This doctor ID could not be located."
          actionLabel="Back to Doctors"
          onAction={() => navigate(doctorsBase)}
        />
      </div>
    );
  }

  const displayedAppointments =
    aptFilter === 'upcoming'
      ? stats.upcoming
      : aptFilter === 'completed'
      ? stats.completed
      : stats.docApts;

  return (
    <AdminPage>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(doctorsBase)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#172B3A]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Doctors Directory
        </button>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" icon={Edit3} onClick={() => setEditOpen(true)}>
            Edit Credentials
          </Button>
          <Button size="sm" icon={CalendarPlus} onClick={() => setBookOpen(true)}>
            Book Slot
          </Button>
        </div>
      </div>

      {/* Doctor Header Card */}
      <div className="rounded-2xl bg-gradient-to-r from-[#102630] via-[#172B3A] to-[#124549] border border-[#224354] p-5 sm:p-6 text-white shadow-[0_14px_34px_-16px_rgba(16,38,48,0.45)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="rounded-full p-0.5 ring-2 ring-[#2DD4BF]/40 shrink-0">
              <Avatar name={doctor.name} src={doctor.photo} size="xl" />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em] text-white">
                  {doctor.name}
                </h1>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-white/15 text-[#5EEAD4] border border-white/15">
                  {doctor.id}
                </span>
                <Badge status={doctor.status} />
              </div>
              <p className="text-xs font-medium text-[#5EEAD4]">
                {doctor.specialization} · {doctor.department}
              </p>
              <p className="text-xs text-[#CBD5E1]">
                {doctor.qualification} · {doctor.experience} Years Experience · Consultation Fee:{' '}
                <strong className="text-white">{formatINR(doctor.consultationFee)}</strong>
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-[#CBD5E1]">
                <span className="inline-flex items-center gap-1.5 text-white font-medium tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-[#5EEAD4]" /> {doctor.phone}
                </span>
                {doctor.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#5EEAD4]" /> {doctor.email}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0 text-xs">
            <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5">
              <p className="text-[11px] text-[#94A3B8] flex items-center gap-1">
                <Users className="w-3 h-3 text-[#5EEAD4]" /> Patients
              </p>
              <p className="text-lg font-semibold text-white tabular-nums mt-0.5">{stats.uniquePatients}</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5">
              <p className="text-[11px] text-[#94A3B8] flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#34D399]" /> Completed
              </p>
              <p className="text-lg font-semibold text-[#6EE7B7] tabular-nums mt-0.5">{stats.completed.length}</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5">
              <p className="text-[11px] text-[#94A3B8] flex items-center gap-1">
                <BedDouble className="w-3 h-3 text-[#FDE68A]" /> Active IP
              </p>
              <p className="text-lg font-semibold text-[#FDE68A] tabular-nums mt-0.5">{stats.activeIP}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <AdminStatCard
          index={0}
          title="Total Consultations"
          value={stats.docApts.length + stats.opCount}
          change={`${stats.completionRate}% completion`}
          comparison={`${stats.upcoming.length} queued`}
          icon={CalendarClock}
          tone="teal"
        />
        <AdminStatCard
          index={1}
          title="OP Visits Handled"
          value={stats.opCount}
          change={`${stats.uniquePatients} unique patients`}
          comparison={doctor.department}
          icon={ClipboardList}
          tone="blue"
        />
        <AdminStatCard
          index={2}
          title="Active IP Patients"
          value={stats.activeIP}
          change="Inpatient rounds"
          comparison={doctor.availability.split('·')[0]}
          icon={BedDouble}
          tone="amber"
        />
        <AdminStatCard
          index={3}
          title="Est. Consult Billing"
          value={formatINR(stats.consultationVolumeValue)}
          change={`${formatINR(doctor.consultationFee)} / visit`}
          comparison={`${stats.completed.length + stats.opCount} consults`}
          icon={IndianRupee}
          tone="emerald"
        />
      </div>

      {/* Weekly Schedule + Appointment History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AdminSurface
          className="lg:col-span-5"
          title="Weekly OP & Duty Schedule"
          subtitle={doctor.availability}
        >
          <div className="divide-y divide-[#F1F5F7]">
            {(doctor.weeklySchedule || []).map((row) => (
              <div key={row.day} className="py-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#172B3A]">{row.day}</span>
                <span className="text-[#64748B] tabular-nums">{row.shift}</span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#F1F5F7] text-[#172B3A]">
                  {row.opRoom}
                </span>
              </div>
            ))}
          </div>
        </AdminSurface>

        <AdminSurface
          className="lg:col-span-7"
          icon={CalendarClock}
          title="Appointment History & Queue"
          subtitle="Track scheduled, completed, and historical consultations"
          action={
            <AdminSegmentedTabs
              layoutId="doc-profile-apt-filter"
              value={aptFilter}
              onChange={setAptFilter}
              options={[
                { id: 'upcoming', label: 'Queued', count: stats.upcoming.length },
                { id: 'completed', label: 'Completed', count: stats.completed.length },
                { id: 'all', label: 'All', count: stats.docApts.length },
              ]}
            />
          }
        >
          {displayedAppointments.length === 0 ? (
            <EmptyState
              title="No appointments in this view"
              description="Book a slot for this consultant using the button above."
            />
          ) : (
            <div className="divide-y divide-[#F1F5F7] max-h-[340px] overflow-y-auto">
              {displayedAppointments.map((apt) => {
                const pat = getPatientById(apt.patientId);
                return (
                  <div key={apt.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#172B3A]">
                        {pat?.fullName || apt.patientId}{' '}
                        <span className="font-normal text-[#64748B]">({apt.type})</span>
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate">{apt.reason}</p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="text-xs font-semibold text-[#172B3A] tabular-nums">
                        {formatDate(apt.date)} · {apt.timeSlot}
                      </p>
                      <Badge status={apt.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </AdminSurface>
      </div>

      <DoctorFormModal isOpen={editOpen} onClose={() => setEditOpen(false)} initialData={doctor} />
      <AppointmentFormModal
        isOpen={bookOpen}
        onClose={() => setBookOpen(false)}
        defaultDoctorId={doctor.id}
      />
    </AdminPage>
  );
}
