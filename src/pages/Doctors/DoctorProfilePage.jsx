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
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import DoctorFormModal from '../../components/forms/DoctorFormModal';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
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

  const stats = useMemo(() => {
    if (!doctor) return null;
    const docApts = appointments.filter((a) => a.doctorId === doctor.id);
    const completed = docApts.filter((a) => a.status === 'Completed').length;
    const upcoming = docApts.filter((a) => a.status === 'Upcoming' || a.status === 'Pending');
    const activeIP = admissions.filter((a) => a.doctorId === doctor.id && a.status !== 'Discharged').length;
    const opCount = opVisits.filter((v) => v.doctorId === doctor.id).length;
    const uniquePatients = new Set([
      ...docApts.map((a) => a.patientId),
      ...admissions.filter((a) => a.doctorId === doctor.id).map((a) => a.patientId),
    ]).size;

    return { docApts, completed, upcoming, activeIP, opCount, uniquePatients };
  }, [doctor, appointments, admissions, opVisits]);

  if (!doctor) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8">
        <EmptyState
          title="Doctor profile not found"
          description="This doctor ID could not be located."
          actionLabel="Back to Doctors"
          onAction={() => navigate(doctorsBase)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(doctorsBase)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-ink-primary"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Doctors Directory
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-ink-primary bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Credentials
          </button>
          <button
            type="button"
            onClick={() => setBookOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Book Slot
          </button>
        </div>
      </div>

      {/* Doctor Header Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <Avatar name={doctor.name} size="xl" />
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-bold text-ink-primary">{doctor.name}</h1>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-navy-900">
                  {doctor.id}
                </span>
                <Badge status={doctor.status} />
              </div>
              <p className="text-xs font-medium text-teal-700">
                {doctor.specialization} · {doctor.department}
              </p>
              <p className="text-xs text-slate-500">
                {doctor.qualification} · {doctor.experience} Years Experience · Consultation Fee:{' '}
                <strong className="text-ink-primary">{formatINR(doctor.consultationFee)}</strong>
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {doctor.phone}
                </span>
                {doctor.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> {doctor.email}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
            <div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <Users className="w-3 h-3" /> Patients
              </p>
              <p className="text-lg font-bold text-ink-primary">{stats.uniquePatients}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Completed
              </p>
              <p className="text-lg font-bold text-ink-primary">{stats.completed}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <BedDouble className="w-3 h-3 text-[#147F80]" /> Active IP
              </p>
              <p className="text-lg font-bold text-ink-primary">{stats.activeIP}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Schedule + Upcoming Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
          <h2 className="text-sm font-semibold text-ink-primary mb-1">Weekly OP & Duty Schedule</h2>
          <p className="text-xs text-slate-500 mb-4">{doctor.availability}</p>
          <div className="divide-y divide-slate-100">
            {(doctor.weeklySchedule || []).map((row) => (
              <div key={row.day} className="py-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink-primary">{row.day}</span>
                <span className="text-slate-600">{row.shift}</span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {row.opRoom}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">Upcoming Appointments</h2>
              <p className="text-xs text-slate-500">Scheduled consultations & reviews</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full">
              <CalendarClock className="w-3.5 h-3.5" />
              {stats.upcoming.length} Queued
            </span>
          </div>

          {stats.upcoming.length === 0 ? (
            <EmptyState
              title="No upcoming appointments"
              description="Book a slot for this consultant using the button above."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.upcoming.map((apt) => {
                const pat = getPatientById(apt.patientId);
                return (
                  <div key={apt.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink-primary">
                        {pat?.fullName || apt.patientId}{' '}
                        <span className="font-normal text-slate-500">({apt.type})</span>
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{apt.reason}</p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="text-xs font-semibold text-ink-primary">
                        {formatDate(apt.date)} · {apt.timeSlot}
                      </p>
                      <Badge status={apt.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <DoctorFormModal isOpen={editOpen} onClose={() => setEditOpen(false)} initialData={doctor} />
      <AppointmentFormModal
        isOpen={bookOpen}
        onClose={() => setBookOpen(false)}
        defaultDoctorId={doctor.id}
      />
    </div>
  );
}

