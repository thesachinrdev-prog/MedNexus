import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import {
  CalendarPlus,
  CalendarDays,
  Eye,
  XCircle,
  RefreshCw,
  Table2,
  Clock,
  Download,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import SearchInput from '../../../components/common/SearchInput';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import DataTable from '../../../components/tables/DataTable';
import Modal from '../../../components/common/Modal';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { TIME_SLOTS } from '../../../data/mockData';
import { formatDate } from '../../../utils/formatters';
import {
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  INPUT,
  LABEL,
  PatientReveal,
  PatientFilterBar,
  EmptyMessage,
  InfoRow,
} from '../patientUi';

export default function PatientAppointments() {
  const navigate = useNavigate();
  const { activePatientId } = useUser();
  const {
    settings,
    patients,
    appointments,
    getDoctorById,
    isSlotBooked,
    updateAppointment,
    updateAppointmentStatus,
  } = useHospital();

  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [viewApt, setViewApt] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');

  const patient = patients.find((p) => p.id === activePatientId);

  const downloadConfirmationPdf = (apt) => {
    const doc = new jsPDF();
    const doctor = getDoctorById(apt.doctorId);
    doc.setFontSize(16);
    doc.setTextColor(23, 43, 58);
    doc.text(settings?.hospitalName || 'MedNexus Medical Centre', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(20, 127, 128);
    doc.text('Appointment Confirmation Slip', 14, 30);

    doc.setFontSize(10);
    doc.setTextColor(23, 43, 58);
    const rows = [
      ['Appointment Reference', apt.id],
      ['Patient Name', `${patient?.fullName || activePatientId} (${activePatientId})`],
      ['Attending Doctor', `${doctor?.name || apt.doctorId} (${doctor?.specialization || apt.department})`],
      ['Department', apt.department],
      ['Scheduled Date', formatDate(apt.date)],
      ['Time Slot', apt.timeSlot],
      ['Visit Type', apt.type || 'Consultation'],
      ['Current Status', apt.status],
      ['Reason for Visit', apt.reason || 'Outpatient consultation'],
    ];
    let y = 44;
    rows.forEach(([k, v]) => {
      doc.setFont(undefined, 'bold');
      doc.text(`${k}:`, 14, y);
      doc.setFont(undefined, 'normal');
      doc.text(String(v || '—'), 68, y);
      y += 9;
    });
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Please arrive 15 minutes prior to your scheduled consultation slot.', 14, y + 8);
    doc.save(`MedNexus_Appointment_${apt.id}.pdf`);
  };

  const allMyApts = useMemo(
    () =>
      appointments
        .filter((appointment) => appointment.patientId === activePatientId)
        .sort((a, b) =>
          `${b.date}${b.timeSlot}`.localeCompare(`${a.date}${a.timeSlot}`)
        ),
    [appointments, activePatientId]
  );

  const myApts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allMyApts.filter((a) => {
      const matchTab =
        filter === 'All' ||
        (filter === 'Upcoming' && (a.status === 'Upcoming' || a.status === 'Pending')) ||
        (filter === 'Completed' && a.status === 'Completed') ||
        (filter === 'Rescheduled' && a.status === 'Rescheduled') ||
        (filter === 'Cancelled' && a.status === 'Cancelled');
      if (!matchTab) return false;
      if (!q) return true;
      const docName = getDoctorById(a.doctorId)?.name || '';
      return (
        a.id.toLowerCase().includes(q) ||
        a.department.toLowerCase().includes(q) ||
        docName.toLowerCase().includes(q) ||
        (a.reason || '').toLowerCase().includes(q)
      );
    });
  }, [allMyApts, filter, search, getDoctorById]);

  const upcomingCount = allMyApts.filter(
    (a) =>
      (a.status === 'Upcoming' || a.status === 'Pending') &&
      !dayjs(a.date).isBefore(dayjs(), 'day')
  ).length;

  const completedCount = allMyApts.filter((a) => a.status === 'Completed').length;

  const openReschedule = (apt) => {
    setRescheduleTarget(apt);
    setNewDate(apt.date || dayjs().add(1, 'day').format('YYYY-MM-DD'));
    setNewSlot(apt.timeSlot || '10:30 AM');
  };

  const handleConfirmReschedule = (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !newDate || !newSlot) return;
    const ok = updateAppointment(rescheduleTarget.id, {
      doctorId: rescheduleTarget.doctorId,
      date: newDate,
      timeSlot: newSlot,
    });
    if (ok) setRescheduleTarget(null);
  };

  const columns = [
    {
      key: 'id',
      label: 'Booking ID',
      render: (r) => (
        <span className="font-mono text-xs font-medium text-[#147F80]">{r.id}</span>
      ),
    },
    {
      key: 'doctorId',
      label: 'Specialist',
      render: (r) => {
        const doc = getDoctorById(r.doctorId);
        return (
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={doc?.name || r.doctorId} src={doc?.photo} size="md" />
            <div className="min-w-0">
              <p className="font-semibold text-[#172B3A] truncate">
                {doc?.name || 'Doctor'}
              </p>
              <p className="text-[11px] text-[#64748B] truncate">
                {doc?.specialization || r.department} · {r.type || 'Consultation'}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'date',
      label: 'Date & Slot',
      render: (r) => (
        <div>
          <p className="text-xs font-medium text-[#172B3A] tabular-nums">
            {formatDate(r.date)}
          </p>
          <p className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
            {r.timeSlot}
          </p>
        </div>
      ),
    },
    {
      key: 'reason',
      label: 'Reason',
      render: (r) => (
        <span className="text-xs text-[#64748B] line-clamp-2 max-w-[220px]">
          {r.reason}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <Badge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setViewApt(r)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#147F80] hover:underline"
          >
            <Eye className="w-3.5 h-3.5" />
            Details
          </button>
          {(r.status === 'Upcoming' || r.status === 'Pending') && (
            <>
              <button
                type="button"
                onClick={() => openReschedule(r)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#172B3A] hover:text-[#147F80]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reschedule
              </button>
              <button
                type="button"
                onClick={() => setCancelTarget(r)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#DC6262] hover:underline"
              >
                <XCircle className="w-3.5 h-3.5" />
                Cancel
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  const viewedDoctor = viewApt ? getDoctorById(viewApt.doctorId) : null;
  const rescheduleDoc = rescheduleTarget ? getDoctorById(rescheduleTarget.doctorId) : null;

  return (
    <PatientReveal className="space-y-6">
      <PageHeader
        title="My Appointments"
        subtitle="Manage upcoming consultations, reschedule slots, and inspect past consultation notes."
        actions={
          <button
            type="button"
            onClick={() => navigate('/patient/book')}
            className={PRIMARY_BUTTON}
          >
            <CalendarPlus className="w-4 h-4" />
            Book New
          </button>
        }
      />

      <PatientFilterBar
        tabs={[
          { id: 'All', label: 'All Visits', count: allMyApts.length },
          { id: 'Upcoming', label: 'Upcoming', count: upcomingCount },
          { id: 'Completed', label: 'Completed', count: completedCount },
          {
            id: 'Rescheduled',
            label: 'Rescheduled',
            count: allMyApts.filter((a) => a.status === 'Rescheduled').length,
          },
          {
            id: 'Cancelled',
            label: 'Cancelled',
            count: allMyApts.filter((a) => a.status === 'Cancelled').length,
          },
        ]}
        activeId={filter}
        onChange={setFilter}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-48 sm:w-56">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search doctor, ID, dept..."
              />
            </div>
            <div className="inline-flex items-center rounded-lg border border-[#E5EDF1] bg-[#F7F9FA] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'list' ? 'bg-white text-[#172B3A] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('agenda')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'agenda' ? 'bg-white text-[#172B3A] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Calendar Agenda
            </button>
          </div>
          </div>
        }
      />

      {myApts.length === 0 ? (
        <div className="bg-white border border-[#E5EDF1] rounded-[14px]">
          <EmptyMessage
            icon={CalendarDays}
            title="No appointments in this category"
            description="Switch tabs or schedule a new specialist consultation."
          />
        </div>
      ) : viewMode === 'agenda' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myApts.map((apt) => {
            const doc = getDoctorById(apt.doctorId);
            return (
              <div
                key={apt.id}
                className="bg-white border border-[#E5EDF1] hover:border-[#BFD6D6] rounded-[14px] p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={doc?.name || apt.doctorId} src={doc?.photo} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#172B3A] truncate">
                        {doc?.name || apt.doctorId}
                      </p>
                      <p className="text-xs text-[#147F80] truncate">
                        {doc?.specialization || apt.department}
                      </p>
                    </div>
                  </div>
                  <Badge status={apt.status} />
                </div>

                <div className="rounded-lg bg-[#F7F9FB] border border-[#E5EDF1] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#172B3A] tabular-nums">
                    <CalendarDays className="w-3.5 h-3.5 text-[#147F80]" />
                    {formatDate(apt.date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#64748B] tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#147F80]" />
                    {apt.timeSlot}
                  </span>
                </div>

                <p className="text-xs text-[#64748B] line-clamp-2">{apt.reason}</p>

                <div className="pt-3 border-t border-[#F1F6F9] flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#64748B]">{apt.id}</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setViewApt(apt)}
                      className="text-xs font-medium text-[#147F80] hover:underline"
                    >
                      Details
                    </button>
                    {(apt.status === 'Upcoming' || apt.status === 'Pending') && (
                      <>
                        <button
                          type="button"
                          onClick={() => openReschedule(apt)}
                          className="text-xs font-medium text-[#172B3A] hover:text-[#147F80]"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() => setCancelTarget(apt)}
                          className="text-xs font-medium text-[#DC5555] hover:underline"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#E5EDF1] rounded-[14px] overflow-hidden">
          <DataTable columns={columns} data={myApts} pageSize={8} />
        </div>
      )}

      <Modal
        isOpen={Boolean(viewApt)}
        onClose={() => setViewApt(null)}
        title={`Appointment ${viewApt?.id || ''}`}
        subtitle={viewApt ? `${formatDate(viewApt.date)} · ${viewApt.timeSlot}` : ''}
        size="md"
        footer={
          viewApt && (
            <>
              <button
                type="button"
                onClick={() => downloadConfirmationPdf(viewApt)}
                className={SECONDARY_BUTTON}
              >
                <Download className="w-3.5 h-3.5 text-[#147F80]" />
                Confirmation PDF
              </button>
              {(viewApt.status === 'Upcoming' || viewApt.status === 'Pending') && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const target = viewApt;
                      setViewApt(null);
                      openReschedule(target);
                    }}
                    className={SECONDARY_BUTTON}
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#147F80]" />
                    Reschedule
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target = viewApt;
                      setViewApt(null);
                      setCancelTarget(target);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-xs font-semibold text-[#D95353] hover:bg-[#FEE2E2] transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                </>
              )}
            </>
          )
        }
      >
        {viewApt && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <Avatar
                  name={viewedDoctor?.name || viewApt.doctorId}
                  src={viewedDoctor?.photo}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#172B3A] truncate">
                    {viewedDoctor?.name || viewApt.doctorId}
                  </p>
                  <p className="text-xs text-[#147F80] truncate">
                    {viewedDoctor?.specialization || viewApt.department}
                  </p>
                </div>
              </div>
              <Badge status={viewApt.status} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Department" value={viewApt.department} />
              <InfoRow label="Consultation Type" value={viewApt.type} />
              <InfoRow label="Date" value={formatDate(viewApt.date)} />
              <InfoRow label="Time Slot" value={viewApt.timeSlot} />
            </div>

            <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] space-y-2 text-xs">
              <div>
                <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#64748B]">
                  Reason for Visit
                </p>
                <p className="text-[#172B3A] mt-0.5 leading-relaxed">{viewApt.reason}</p>
              </div>
              {viewApt.notes && (
                <div className="pt-2 border-t border-[#E5EDF1]">
                  <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#64748B]">
                    Doctor Notes
                  </p>
                  <p className="text-[#172B3A] mt-0.5 leading-relaxed">{viewApt.notes}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title={`Reschedule ${rescheduleTarget?.id || ''}`}
        subtitle={
          rescheduleTarget
            ? `${rescheduleDoc?.name || rescheduleTarget.doctorId} · ${rescheduleTarget.department}`
            : ''
        }
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRescheduleTarget(null)}
              className={SECONDARY_BUTTON}
            >
              Keep Current
            </button>
            <button
              type="submit"
              form="patient-apt-reschedule"
              className={PRIMARY_BUTTON}
            >
              Confirm Slot
            </button>
          </>
        }
      >
        <form id="patient-apt-reschedule" onSubmit={handleConfirmReschedule} className="space-y-4">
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
                const taken =
                  rescheduleTarget &&
                  isSlotBooked(
                    rescheduleTarget.doctorId,
                    newDate,
                    slot,
                    rescheduleTarget.id
                  );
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
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            updateAppointmentStatus(cancelTarget.id, 'Cancelled');
            setCancelTarget(null);
          }
        }}
        title="Cancel Appointment"
        message={`Are you sure you want to cancel appointment ${cancelTarget?.id} on ${cancelTarget?.date ? formatDate(cancelTarget.date) : ''} at ${cancelTarget?.timeSlot || ''}?`}
        confirmLabel="Cancel Appointment"
      />
    </PatientReveal>
  );
}
