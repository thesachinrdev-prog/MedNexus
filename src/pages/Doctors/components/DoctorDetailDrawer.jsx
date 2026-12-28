import React from 'react';
import {
  Phone,
  Mail,
  Clock,
  Building2,
  Award,
  IndianRupee,
  CalendarClock,
  CalendarPlus,
  Edit3,
  ArrowRight,
  Users,
  BedDouble,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import { AdminDrawer } from '../../../modules/admin/components/AdminUI';
import { formatDate, formatINR } from '../../../utils/formatters';

const STATUS_OPTIONS = ['Available', 'In Consultation', 'On Leave'];

/**
 * Right-side Doctor Profile Drawer displaying credentials, department, availability,
 * patient workload, performance metrics, and assigned appointments.
 */
export default function DoctorDetailDrawer({
  isOpen,
  onClose,
  doctor,
  workload,
  doctorAppointments = [],
  getPatientById,
  onStatusChange,
  onManageSlotFee,
  onBookAppointment,
  onEditDoctor,
  onOpenFullProfile,
}) {
  const uniquePatientsCount = workload?.uniquePatients || 0;
  const completedCount = workload?.completedApts || 0;
  const totalAptsCount = workload?.totalApts || 0;
  const completionRate = totalAptsCount ? Math.round((completedCount / totalAptsCount) * 100) : 0;

  return (
    <AdminDrawer
      isOpen={isOpen && Boolean(doctor)}
      onClose={onClose}
      title={doctor?.name || 'Doctor Profile'}
      subtitle={doctor ? `${doctor.id} · ${doctor.specialization} · ${doctor.department}` : ''}
      badge={doctor ? <Badge status={doctor.status} /> : null}
      widthClass="max-w-[580px]"
      footer={
        doctor ? (
          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                size="xs"
                variant="secondary"
                icon={SlidersHorizontal}
                onClick={() => onManageSlotFee(doctor)}
              >
                Fee &amp; Slot
              </Button>
              <Button
                size="xs"
                variant="secondary"
                icon={Edit3}
                onClick={() => onEditDoctor(doctor)}
              >
                Edit Credentials
              </Button>
              <Button
                size="xs"
                variant="secondary"
                icon={CalendarPlus}
                onClick={() => onBookAppointment(doctor.id)}
              >
                Book Slot
              </Button>
            </div>
            <Button size="xs" icon={ArrowRight} onClick={() => onOpenFullProfile(doctor.id)}>
              Open Full Profile
            </Button>
          </div>
        ) : null
      }
    >
      {doctor && (
        <div className="space-y-4">
          {/* 1. Deep Navy Doctor Hero Banner */}
          <div className="rounded-xl bg-gradient-to-br from-[#102630] via-[#172B3A] to-[#124549] p-4 text-white space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="rounded-full p-0.5 ring-2 ring-[#2DD4BF]/40 shrink-0">
                <Avatar name={doctor.name} src={doctor.photo} size="lg" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base font-semibold truncate">{doctor.name}</h4>
                  <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-white/15 text-[#5EEAD4]">
                    {doctor.id}
                  </span>
                </div>
                <p className="text-xs text-[#5EEAD4] font-medium mt-0.5">{doctor.specialization}</p>
                <p className="text-[11px] text-[#CBD5E1] mt-0.5">
                  {doctor.qualification} · {doctor.experience} Years Experience
                </p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-2.5 border-t border-white/15 text-center">
              <div className="rounded-lg bg-white/10 px-2 py-2">
                <p className="text-[10px] text-[#94A3B8]">Patients</p>
                <p className="text-sm font-semibold text-white tabular-nums mt-0.5">
                  {uniquePatientsCount}
                </p>
              </div>
              <div className="rounded-lg bg-white/10 px-2 py-2">
                <p className="text-[10px] text-[#94A3B8]">Upcoming</p>
                <p className="text-sm font-semibold text-[#5EEAD4] tabular-nums mt-0.5">
                  {workload?.upcomingApts || 0}
                </p>
              </div>
              <div className="rounded-lg bg-white/10 px-2 py-2">
                <p className="text-[10px] text-[#94A3B8]">Active IP</p>
                <p className="text-sm font-semibold text-[#FDE68A] tabular-nums mt-0.5">
                  {workload?.activeIp || 0}
                </p>
              </div>
              <div className="rounded-lg bg-white/10 px-2 py-2">
                <p className="text-[10px] text-[#94A3B8]">Completion</p>
                <p className="text-sm font-semibold text-[#6EE7B7] tabular-nums mt-0.5">
                  {completionRate}%
                </p>
              </div>
            </div>
          </div>

          {/* 2. Quick Duty Status Control */}
          <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-3.5 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
              Duty &amp; Consultation Availability
            </p>
            <div className="grid grid-cols-3 gap-2">
              {STATUS_OPTIONS.map((st) => {
                const active = doctor.status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onStatusChange(doctor.id, st)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-[#F0FDFA] border-[#147F80] text-[#147F80] font-semibold'
                        : 'bg-white border-[#E5EDF1] text-[#64748B] hover:text-[#172B3A]'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Professional Information & Contact */}
          <div className="rounded-xl border border-[#E5EDF1] bg-white p-4 space-y-3 text-xs">
            <h5 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B] flex items-center gap-1.5 pb-2 border-b border-[#F1F5F7]">
              <Award className="w-3.5 h-3.5 text-[#147F80]" />
              Professional Credentials &amp; Contact
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-[#147F80]" /> Department
                </p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{doctor.department}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
                  <IndianRupee className="w-3 h-3 text-[#147F80]" /> Consultation Fee
                </p>
                <p className="font-semibold text-[#147F80] mt-0.5 tabular-nums">
                  {formatINR(doctor.consultationFee)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
                  <Phone className="w-3 h-3 text-[#147F80]" /> Phone
                </p>
                <p className="font-medium text-[#172B3A] mt-0.5 tabular-nums">{doctor.phone}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
                  <Mail className="w-3 h-3 text-[#147F80]" /> Email
                </p>
                <p className="font-medium text-[#172B3A] mt-0.5 truncate">
                  {doctor.email || 'Not listed'}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#147F80]" /> OP Availability Window
                </p>
                <p className="font-medium text-[#172B3A] mt-0.5">{doctor.availability}</p>
              </div>
            </div>
          </div>

          {/* 4. Performance & Workload Summary */}
          <div className="rounded-xl border border-[#E5EDF1] bg-white p-4 space-y-2.5 text-xs">
            <h5 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B] pb-2 border-b border-[#F1F5F7]">
              Workload &amp; Clinical Performance
            </h5>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                <p className="text-[10.5px] text-[#64748B] flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#147F80]" /> OP Visits
                </p>
                <p className="text-sm font-semibold text-[#172B3A] tabular-nums mt-0.5">
                  {workload?.opCount || 0}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                <p className="text-[10.5px] text-[#64748B] flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#16A37A]" /> Completed
                </p>
                <p className="text-sm font-semibold text-[#172B3A] tabular-nums mt-0.5">
                  {completedCount}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                <p className="text-[10.5px] text-[#64748B] flex items-center gap-1">
                  <BedDouble className="w-3 h-3 text-[#E5A329]" /> IP Rounds
                </p>
                <p className="text-sm font-semibold text-[#172B3A] tabular-nums mt-0.5">
                  {workload?.activeIp || 0}
                </p>
              </div>
            </div>
          </div>

          {/* 5. Weekly OP Room Schedule */}
          {(doctor.weeklySchedule || []).length > 0 && (
            <div className="rounded-xl border border-[#E5EDF1] bg-white p-4 space-y-2 text-xs">
              <h5 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B] pb-2 border-b border-[#F1F5F7]">
                Weekly Consultation Schedule
              </h5>
              <div className="divide-y divide-[#F1F5F7]">
                {doctor.weeklySchedule.map((row) => (
                  <div key={row.day} className="py-1.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#172B3A] w-24">{row.day}</span>
                    <span className="text-[#64748B] tabular-nums flex-1">{row.shift}</span>
                    <span className="font-mono text-[10.5px] px-2 py-0.5 rounded bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] font-semibold">
                      {row.opRoom}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. Assigned Appointments */}
          <div className="rounded-xl border border-[#E5EDF1] bg-white p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-[#F1F5F7]">
              <h5 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B] flex items-center gap-1.5">
                <CalendarClock className="w-3.5 h-3.5 text-[#147F80]" />
                Assigned Appointments ({doctorAppointments.length})
              </h5>
              <button
                type="button"
                onClick={() => onBookAppointment(doctor.id)}
                className="text-[11px] font-semibold text-[#147F80] hover:underline"
              >
                + Book Slot
              </button>
            </div>
            {doctorAppointments.length === 0 ? (
              <p className="text-[#64748B]">No appointments currently scheduled for this doctor.</p>
            ) : (
              <div className="space-y-2">
                {doctorAppointments.slice(0, 4).map((apt) => {
                  const pat = getPatientById?.(apt.patientId);
                  return (
                    <div
                      key={apt.id}
                      className="p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#172B3A] truncate">
                          {pat?.fullName || apt.patientId}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {formatDate(apt.date)} at {apt.timeSlot} · {apt.reason}
                        </p>
                      </div>
                      <Badge status={apt.status} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminDrawer>
  );
}
