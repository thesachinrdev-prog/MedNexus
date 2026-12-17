import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  CalendarPlus,
  Search,
  List,
  Calendar as CalendarIcon,
  CheckCircle2,
  XCircle,
  Edit3,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  Clock,
  Eye,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Avatar from '../../../components/common/Avatar';
import Modal from '../../../components/common/Modal';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import AppointmentFormModal from '../../../components/forms/AppointmentFormModal';
import { formatDate } from '../../../utils/formatters';
import { DeskPage, DeskSegmentedTabs, DeskSurface } from '../components/FrontDeskUI';

export default function ReceptionistAppointmentsPage({ defaultOpenBook = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    appointments,
    departments,
    doctors,
    getPatientById,
    getDoctorById,
    updateAppointmentStatus,
    updateAppointmentCheckIn,
  } = useHospital();

  const [viewMode, setViewMode] = useState('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const [formOpen, setFormOpen] = useState(
    Boolean(defaultOpenBook || location.state?.openBook)
  );
  const [defaultPatientId, setDefaultPatientId] = useState(
    location.state?.patientId || ''
  );
  const [editingApt, setEditingApt] = useState(null);
  const [detailApt, setDetailApt] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const [calendarMonth, setCalendarMonth] = useState(dayjs().startOf('month'));
  const [selectedCalDate, setSelectedCalDate] = useState(dayjs().format('YYYY-MM-DD'));

  useEffect(() => {
    if (defaultOpenBook || location.state?.openBook) {
      setDefaultPatientId(location.state?.patientId || '');
      setEditingApt(null);
      setFormOpen(true);
    }
  }, [defaultOpenBook, location.state]);

  const filteredAppointments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((apt) => {
      const pat = getPatientById(apt.patientId);
      const doc = getDoctorById(apt.doctorId);
      const matchesSearch =
        !q ||
        apt.id.toLowerCase().includes(q) ||
        (apt.tokenNumber || '').toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        (doc?.name || '').toLowerCase().includes(q) ||
        (apt.reason || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || apt.status === statusFilter;
      const matchesDept = deptFilter === 'All' || apt.department === deptFilter;
      const matchesDate = !dateFilter || apt.date === dateFilter;
      return matchesSearch && matchesStatus && matchesDept && matchesDate;
    });
  }, [
    appointments,
    search,
    statusFilter,
    deptFilter,
    dateFilter,
    getPatientById,
    getDoctorById,
  ]);

  const calendarDays = useMemo(() => {
    const startOfMonth = calendarMonth.startOf('month');
    const startOffset = startOfMonth.day();
    const daysInMonth = calendarMonth.daysInMonth();
    const cells = [];

    for (let i = 0; i < startOffset; i += 1) cells.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateStr = calendarMonth.date(day).format('YYYY-MM-DD');
      const dayApts = filteredAppointments.filter((a) => a.date === dateStr);
      cells.push({ day, dateStr, appointments: dayApts });
    }
    return cells;
  }, [calendarMonth, filteredAppointments]);

  const selectedDayAppointments = useMemo(
    () =>
      filteredAppointments
        .filter((a) => a.date === selectedCalDate)
        .sort((a, b) => (a.timeSlot || '').localeCompare(b.timeSlot || '')),
    [filteredAppointments, selectedCalDate]
  );

  const columns = [
    {
      key: 'id',
      label: 'Apt / Token',
      sortable: true,
      render: (r) => (
        <div>
          <span className="font-mono text-[11.5px] font-semibold bg-[#F8FAFC] border border-[#E5EDF1] px-2 py-0.5 rounded text-[#172B3A]">
            {r.id}
          </span>
          {r.tokenNumber && (
            <span className="ml-1.5 font-mono text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-[#172B3A] text-white">
              {r.tokenNumber}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'patientId',
      label: 'Patient',
      sortable: true,
      sortValue: (r) => getPatientById(r.patientId)?.fullName || r.patientId,
      render: (r) => {
        const pat = getPatientById(r.patientId);
        return (
          <div className="flex items-center gap-2.5 min-w-[165px]">
            <Avatar name={pat?.fullName || r.patientId} size="xs" />
            <div className="min-w-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/receptionist/patients/${r.patientId}`);
                }}
                className="text-[12.5px] font-semibold text-[#172B3A] hover:text-[#147F80] truncate block"
              >
                {pat?.fullName || r.patientId}
              </button>
              <p className="text-[11px] text-[#64748B] font-mono">{r.patientId}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'doctorId',
      label: 'Doctor & Dept',
      sortable: true,
      sortValue: (r) => getDoctorById(r.doctorId)?.name || r.doctorId,
      render: (r) => {
        const doc = getDoctorById(r.doctorId);
        return (
          <div>
            <p className="text-[12.5px] font-medium text-[#172B3A]">{doc?.name || r.doctorId}</p>
            <p className="text-[11px] text-[#64748B]">{r.department}</p>
          </div>
        );
      },
    },
    {
      key: 'date',
      label: 'Schedule',
      sortable: true,
      render: (r) => (
        <div className="tabular-nums">
          <p className="text-[12.5px] font-medium text-[#172B3A]">{formatDate(r.date)}</p>
          <p className="text-[11px] text-[#64748B]">{r.timeSlot}</p>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Visit Type',
      sortable: true,
      render: (r) => <span className="text-[12px] text-[#475569]">{r.type}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge status={r.status} />
          {r.checkInStatus &&
            r.checkInStatus !== 'Not Arrived' &&
            r.checkInStatus !== r.status && <Badge status={r.checkInStatus} />}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => {
        const isClosed = r.status === 'Completed' || r.status === 'Cancelled';
        return (
          <div
            className="flex items-center justify-end gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setDetailApt(r)}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F9]"
              title="View Details"
            >
              <Eye className="w-4 h-4" />
            </button>
            {!isClosed && (r.checkInStatus || 'Not Arrived') === 'Not Arrived' && (
              <button
                type="button"
                onClick={() => updateAppointmentCheckIn(r.id, 'Checked In')}
                className="p-1.5 rounded-lg text-[#147F80] hover:bg-[#F0FDFA]"
                title="Check In Patient"
              >
                <UserCheck className="w-4 h-4" />
              </button>
            )}
            {!isClosed && (
              <button
                type="button"
                onClick={() => {
                  setEditingApt(r);
                  setFormOpen(true);
                }}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#1D4ED8] hover:bg-[#EFF6FF]"
                title="Reschedule"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}
            {!isClosed && (
              <button
                type="button"
                onClick={() => updateAppointmentStatus(r.id, 'Completed')}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#159B70] hover:bg-[#ECFDF5]"
                title="Mark Completed"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
            {!isClosed && (
              <button
                type="button"
                onClick={() => setCancelTarget(r)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC6262] hover:bg-[#FEF2F2]"
                title="Cancel Appointment"
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const todayCount = appointments.filter(
    (a) => a.date === dayjs().format('YYYY-MM-DD') && a.status !== 'Cancelled'
  ).length;

  return (
    <DeskPage>
      <PageHeader
        title="Appointment Management"
        subtitle={`${todayCount} active appointments today · Book, reschedule, prevent slot conflicts, and track arrivals.`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <DeskSegmentedTabs
              layoutId="rec-apt-view"
              value={viewMode}
              onChange={setViewMode}
              options={[
                { id: 'table', label: 'Table View', icon: List },
                { id: 'calendar', label: 'Calendar View', icon: CalendarIcon },
              ]}
            />
            <button
              type="button"
              onClick={() => {
                setEditingApt(null);
                setDefaultPatientId('');
                setFormOpen(true);
              }}
              className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold transition-colors"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Book Appointment
            </button>
          </div>
        }
      />

      {/* Filter Toolbar */}
      <div className="rounded-xl border border-[#E5EDF1] bg-white p-3.5 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Apt ID, token, patient, doctor, or reason..."
            className="w-full h-9 pl-9 pr-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white focus:outline-none focus:border-[#147F80] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Statuses</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="h-9 px-3 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="h-9 px-3 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          />

          {(statusFilter !== 'All' || deptFilter !== 'All' || dateFilter || search) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('All');
                setDeptFilter('All');
                setDateFilter('');
              }}
              className="h-9 px-3 text-[12px] font-medium text-[#64748B] hover:text-[#172B3A] border border-[#E5EDF1] rounded-lg"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Table or Calendar View */}
      {viewMode === 'table' ? (
        <DataTable
          columns={columns}
          data={filteredAppointments}
          pageSize={8}
          onRowClick={(r) => setDetailApt(r)}
          emptyTitle="No matching appointments"
          emptyDescription="Adjust filters or book a new appointment."
          emptyActionLabel="Book Appointment"
          onEmptyAction={() => {
            setEditingApt(null);
            setFormOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Calendar Grid */}
          <div className="lg:col-span-8">
            <DeskSurface
              title={calendarMonth.format('MMMM YYYY')}
              subtitle="Select any day to inspect scheduled slots and check-in progress."
              action={
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCalendarMonth((m) => m.subtract(1, 'month'))}
                    className="p-1.5 rounded-lg border border-[#E5EDF1] hover:bg-[#F8FAFC] text-[#64748B]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCalendarMonth(dayjs().startOf('month'));
                      setSelectedCalDate(dayjs().format('YYYY-MM-DD'));
                    }}
                    className="px-2.5 py-1 rounded-lg border border-[#E5EDF1] hover:bg-[#F8FAFC] text-[11.5px] font-medium text-[#172B3A]"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalendarMonth((m) => m.add(1, 'month'))}
                    className="p-1.5 rounded-lg border border-[#E5EDF1] hover:bg-[#F8FAFC] text-[#64748B]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              }
            >
              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-[#64748B] mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {calendarDays.map((cell, idx) => {
                  if (!cell) return <div key={`empty-${idx}`} className="h-20 rounded-lg" />;
                  const isSelected = cell.dateStr === selectedCalDate;
                  const isToday = cell.dateStr === dayjs().format('YYYY-MM-DD');
                  const activeApts = cell.appointments.filter((a) => a.status !== 'Cancelled');

                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      onClick={() => setSelectedCalDate(cell.dateStr)}
                      className={`h-20 p-2 rounded-xl border text-left flex flex-col justify-between transition-all ${
                        isSelected
                          ? 'border-[#147F80] bg-[#F0FDFA] ring-1 ring-[#147F80]/20'
                          : isToday
                          ? 'border-[#99F6E4] bg-white'
                          : 'border-[#E5EDF1] bg-white hover:border-[#CBDCE4]'
                      }`}
                    >
                      <span
                        className={`text-[12px] font-semibold tabular-nums ${
                          isSelected || isToday ? 'text-[#147F80]' : 'text-[#172B3A]'
                        }`}
                      >
                        {cell.day}
                      </span>
                      {activeApts.length > 0 && (
                        <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-[#147F80]/10 text-[#147F80] text-[10px] font-semibold tabular-nums">
                          {activeApts.length} apt{activeApts.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </DeskSurface>
          </div>

          {/* Selected Day Agenda */}
          <div className="lg:col-span-4">
            <DeskSurface
              title={formatDate(selectedCalDate)}
              subtitle={`${selectedDayAppointments.length} scheduled appointment${
                selectedDayAppointments.length === 1 ? '' : 's'
              }`}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setEditingApt(null);
                    setFormOpen(true);
                  }}
                  className="text-[11.5px] font-semibold text-[#147F80] hover:underline"
                >
                  + Book
                </button>
              }
            >
              {selectedDayAppointments.length === 0 ? (
                <div className="py-8 text-center">
                  <Clock className="w-5 h-5 text-[#94A3B8] mx-auto" />
                  <p className="mt-2 text-[12.5px] font-semibold text-[#172B3A]">
                    No slots booked
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#64748B]">
                    Click Book to schedule an appointment on this date.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {selectedDayAppointments.map((apt) => {
                    const pat = getPatientById(apt.patientId);
                    const doc = getDoctorById(apt.doctorId);
                    return (
                      <div
                        key={apt.id}
                        className="p-3 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/80 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#172B3A] tabular-nums">
                            {apt.timeSlot} · {apt.id}
                          </span>
                          <Badge status={apt.status} />
                        </div>
                        <div>
                          <p className="text-[12.5px] font-semibold text-[#172B3A]">
                            {pat?.fullName || apt.patientId}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            {doc?.name || apt.doctorId} · {apt.department}
                          </p>
                        </div>
                        {apt.status !== 'Cancelled' && apt.status !== 'Completed' && (
                          <div className="pt-1.5 border-t border-[#E5EDF1] flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingApt(apt);
                                setFormOpen(true);
                              }}
                              className="text-[11px] font-semibold text-[#147F80] hover:underline"
                            >
                              Reschedule
                            </button>
                            <span className="text-[#CBD5E1]">·</span>
                            <button
                              type="button"
                              onClick={() => setCancelTarget(apt)}
                              className="text-[11px] font-semibold text-[#DC6262] hover:underline"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </DeskSurface>
          </div>
        </div>
      )}

      {/* Book / Reschedule Modal (with slot conflict protection) */}
      <AppointmentFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingApt(null);
        }}
        initialData={editingApt}
        defaultPatientId={defaultPatientId}
      />

      {/* Detail Modal */}
      <Modal
        isOpen={Boolean(detailApt)}
        onClose={() => setDetailApt(null)}
        title={detailApt ? `Appointment ${detailApt.id}` : ''}
        subtitle="Complete scheduling & check-in details"
        size="md"
      >
        {detailApt && (
          <div className="space-y-4 text-[13px]">
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1]">
              <div>
                <p className="text-[11px] text-[#64748B]">Patient</p>
                <p className="font-semibold text-[#172B3A]">
                  {getPatientById(detailApt.patientId)?.fullName || detailApt.patientId}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Doctor</p>
                <p className="font-semibold text-[#172B3A]">
                  {getDoctorById(detailApt.doctorId)?.name || detailApt.doctorId}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Date & Time</p>
                <p className="font-semibold text-[#172B3A] tabular-nums">
                  {formatDate(detailApt.date)} · {detailApt.timeSlot}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Status</p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <Badge status={detailApt.status} />
                  {detailApt.tokenNumber && (
                    <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#172B3A] text-white">
                      {detailApt.tokenNumber}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Reason for Visit
              </p>
              <p className="mt-1 text-[#172B3A]">{detailApt.reason || '—'}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Cancel Confirmation */}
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
        message={
          cancelTarget
            ? `Cancel appointment ${cancelTarget.id} scheduled for ${formatDate(
                cancelTarget.date
              )} at ${cancelTarget.timeSlot}? The slot will reopen immediately.`
            : ''
        }
        confirmLabel="Cancel Appointment"
        tone="danger"
      />
    </DeskPage>
  );
}
