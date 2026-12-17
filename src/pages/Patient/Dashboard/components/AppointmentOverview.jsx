import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  CalendarDays,
  Clock,
  MapPin,
  ArrowRight,
  Stethoscope,
  RefreshCw,
  XCircle,
  Eye,
} from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';
import Modal from '../../../../components/common/Modal';
import ConfirmDialog from '../../../../components/common/ConfirmDialog';
import { HOSPITAL_SCENES, TIME_SLOTS } from '../../../../data/mockData';
import { formatDate } from '../../../../utils/formatters';
import { InfoRow, PRIMARY_BUTTON, SECONDARY_BUTTON, INPUT, LABEL } from '../../patientUi';

export default function AppointmentOverview({
  nextApt,
  doctor,
  hospitalName = 'MedNexus Medical Centre',
  isSlotBooked,
  onReschedule,
  onCancel,
}) {
  const [detailOpen, setDetailOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const [newDate, setNewDate] = useState(dayjs().add(2, 'day').format('YYYY-MM-DD'));
  const [newSlot, setNewSlot] = useState('');

  if (!nextApt) {
    return (
      <section className="bg-white border border-[#E5EDF1] rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-4 h-36 md:h-auto overflow-hidden bg-[#F1F6F9]">
          <img
            src={HOSPITAL_SCENES.consultation}
            alt="MedNexus Outpatient Consultation"
            className="w-full h-full object-cover"
          />
        </div>
          <div className="md:col-span-8 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11.5px] font-medium text-[#147F80]">
              Upcoming Appointment
            </span>
            <h2 className="text-base font-semibold text-[#172B3A] mt-1">
              No upcoming consultations scheduled
            </h2>
            <p className="text-[13px] text-[#64748B] mt-1 max-w-md">
              Schedule a visit with an available specialist across Cardiology, General Medicine, Neurology, Orthopaedics, or Gynaecology.
            </p>
          </div>
          <Link
            to="/patient/book"
            className={`${PRIMARY_BUTTON} shrink-0 self-start sm:self-center`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            Book Appointment
          </Link>
        </div>
      </section>
    );
  }

  const openReschedule = () => {
    setNewDate(nextApt.date || dayjs().add(1, 'day').format('YYYY-MM-DD'));
    setNewSlot(nextApt.timeSlot || '10:30 AM');
    setRescheduleOpen(true);
  };

  const handleConfirmReschedule = (e) => {
    e.preventDefault();
    if (!newDate || !newSlot) return;
    const ok = onReschedule(nextApt.id, {
      doctorId: nextApt.doctorId,
      date: newDate,
      timeSlot: newSlot,
    });
    if (ok) setRescheduleOpen(false);
  };

  return (
    <>
      <section className="bg-white border border-[#E5EDF1] rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Photographic Doctor + Consultation Anchor */}
          <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-xl overflow-hidden border border-[#E5EDF1] bg-[#F1F6F9] shrink-0">
              <Avatar
                name={doctor?.name || nextApt.doctorId}
                src={doctor?.photo}
                size="2xl"
                className="w-full h-full rounded-none border-0"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#147F80]">
                  Upcoming Appointment
                </span>
                <Badge status={nextApt.status} />
                <span className="text-xs text-[#64748B]">
                  · {nextApt.type || 'Consultation'}
                </span>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-[#172B3A] tracking-[-0.01em] truncate">
                  {doctor?.name || nextApt.doctorId}
                </h2>
                <p className="text-xs font-medium text-[#147F80] truncate">
                  {doctor?.specialization || nextApt.department}
                  {doctor?.qualification ? ` · ${doctor.qualification}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#64748B] pt-1">
                <span className="inline-flex items-center gap-1.5 text-[#172B3A] font-medium tabular-nums">
                  <CalendarDays className="w-3.5 h-3.5 text-[#147F80]" />
                  {formatDate(nextApt.date)}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#172B3A] font-medium tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#147F80]" />
                  {nextApt.timeSlot}
                </span>
                <span className="inline-flex items-center gap-1.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-[#64748B]" />
                  {nextApt.department} at {hospitalName}
                </span>
              </div>

              {nextApt.reason && (
                <p className="text-xs text-[#64748B] pt-0.5 truncate">
                  Reason: <span className="text-[#172B3A]">{nextApt.reason}</span>
                </p>
              )}
            </div>
          </div>

          {/* Right Action Column */}
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#E5EDF1] bg-[#FAFBFC] p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11.5px] font-medium text-[#64748B]">Appointment Reference</p>
                <p className="text-[13px] font-mono font-semibold text-[#172B3A] mt-0.5">
                  {nextApt.id}
                </p>
              </div>
              {nextApt.checkInStatus && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white border border-[#E5EDF1] text-[#147F80]">
                  {nextApt.checkInStatus}
                </span>
              )}
            </div>

            <div className="flex flex-wrap lg:flex-col gap-2">
              <button
                type="button"
                onClick={() => setDetailOpen(true)}
                className={`${PRIMARY_BUTTON} flex-1 justify-center`}
              >
                <Eye className="w-3.5 h-3.5" />
                View Details
              </button>

              <div className="flex gap-2 flex-1">
                <button
                  type="button"
                  onClick={openReschedule}
                  className={`${SECONDARY_BUTTON} flex-1 justify-center`}
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#147F80]" />
                  Reschedule
                </button>
                <button
                  type="button"
                  onClick={() => setCancelOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#FECACA] bg-white hover:bg-[#FEF2F2] text-xs font-medium text-[#DC6262] transition-colors flex-1"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Appointment Details Modal */}
      <Modal
        isOpen={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={`Consultation · ${nextApt.id}`}
        subtitle={`${formatDate(nextApt.date)} at ${nextApt.timeSlot}`}
        size="md"
        footer={
          <Link
            to="/patient/appointments"
            onClick={() => setDetailOpen(false)}
            className={PRIMARY_BUTTON}
          >
            All Appointments
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      >
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar name={doctor?.name || nextApt.doctorId} src={doctor?.photo} size="lg" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#172B3A] truncate">
                  {doctor?.name || nextApt.doctorId}
                </p>
                <p className="text-xs text-[#147F80] truncate">
                  {doctor?.specialization || nextApt.department}
                </p>
              </div>
            </div>
            <Badge status={nextApt.status} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InfoRow label="Facility" value={hospitalName} />
            <InfoRow label="Department" value={nextApt.department} />
            <InfoRow label="Visit Type" value={nextApt.type} />
            <InfoRow label="Date & Slot" value={`${formatDate(nextApt.date)} · ${nextApt.timeSlot}`} />
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] text-xs space-y-2">
            <div>
              <p className="text-[10.5px] uppercase tracking-wider text-[#64748B] font-medium">
                Consultation Reason
              </p>
              <p className="text-[#172B3A] mt-0.5">{nextApt.reason}</p>
            </div>
            {nextApt.notes && (
              <div className="pt-2 border-t border-[#E5EDF1]">
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B] font-medium">
                  Clinical Notes
                </p>
                <p className="text-[#172B3A] mt-0.5">{nextApt.notes}</p>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        isOpen={rescheduleOpen}
        onClose={() => setRescheduleOpen(false)}
        title={`Reschedule ${nextApt.id}`}
        subtitle={`${doctor?.name || nextApt.doctorId} · ${nextApt.department}`}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRescheduleOpen(false)}
              className={SECONDARY_BUTTON}
            >
              Keep Current
            </button>
            <button
              type="submit"
              form="patient-reschedule-form"
              className={PRIMARY_BUTTON}
            >
              Confirm New Slot
            </button>
          </>
        }
      >
        <form id="patient-reschedule-form" onSubmit={handleConfirmReschedule} className="space-y-4">
          <div>
            <label className={LABEL}>Select New Date</label>
            <input
              type="date"
              required
              min={dayjs().format('YYYY-MM-DD')}
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className={INPUT}
            />
          </div>

          <div>
            <label className={LABEL}>Available Time Slots</label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {TIME_SLOTS.map((slot) => {
                const taken = isSlotBooked(nextApt.doctorId, newDate, slot, nextApt.id);
                const selected = newSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={taken}
                    onClick={() => setNewSlot(slot)}
                    className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors ${
                      taken
                        ? 'bg-[#F1F6F9] text-[#94A3B8] border-[#E5EDF1] line-through cursor-not-allowed'
                        : selected
                          ? 'bg-[#147F80] text-white border-[#147F80]'
                          : 'bg-white text-[#172B3A] border-[#E5EDF1] hover:border-[#147F80]'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => {
          onCancel(nextApt.id, 'Cancelled');
          setCancelOpen(false);
        }}
        title="Cancel Appointment"
        message={`Cancel ${nextApt.id} with ${doctor?.name || nextApt.doctorId} on ${formatDate(nextApt.date)} at ${nextApt.timeSlot}?`}
        confirmLabel="Cancel Appointment"
      />
    </>
  );
}
