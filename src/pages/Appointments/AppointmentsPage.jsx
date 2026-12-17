import React, { useState, useMemo } from 'react';
import dayjs from 'dayjs';
import { motion } from 'framer-motion';
import {
  CalendarPlus,
  Search,
  List,
  Calendar as CalendarIcon,
  CheckCircle2,
  XCircle,
  Eye,
  Edit3,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
import { formatDate } from '../../utils/formatters';
import { SPRING_SNAPPY } from '../../utils/motion';

export default function AppointmentsPage() {
  const {
    appointments,
    departments,
    doctors,
    getPatientById,
    getDoctorById,
    updateAppointmentStatus,
  } = useHospital();

  const [viewMode, setViewMode] = useState('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingApt, setEditingApt] = useState(null);
  const [detailApt, setDetailApt] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  // Calendar Month State
  const [calendarMonth, setCalendarMonth] = useState(dayjs().startOf('month'));
  const [selectedCalDate, setSelectedCalDate] = useState(dayjs().format('YYYY-MM-DD'));

  const filteredAppointments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((apt) => {
      const pat = getPatientById(apt.patientId);
      const doc = getDoctorById(apt.doctorId);
      const matchesSearch =
        !q ||
        apt.id.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        (doc?.name || '').toLowerCase().includes(q) ||
        apt.reason.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || apt.status === statusFilter;
      const matchesDept = deptFilter === 'All' || apt.department === deptFilter;
      const matchesDate = !dateFilter || apt.date === dateFilter;
      return matchesSearch && matchesStatus && matchesDept && matchesDate;
    });
  }, [appointments, search, statusFilter, deptFilter, dateFilter, getPatientById, getDoctorById]);

  const calendarDays = useMemo(() => {
    const startOfMonth = calendarMonth.startOf('month');
    const startOffset = startOfMonth.day();
    const daysInMonth = calendarMonth.daysInMonth();
    const cells = [];

    for (let i = 0; i < startOffset; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateStr = calendarMonth.date(day).format('YYYY-MM-DD');
      const dayApts = filteredAppointments.filter((a) => a.date === dateStr);
      cells.push({ day, dateStr, appointments: dayApts });
    }
    return cells;
  }, [calendarMonth, filteredAppointments]);

  const selectedDayAppointments = useMemo(() => {
    return filteredAppointments.filter((a) => a.date === selectedCalDate);
  }, [filteredAppointments, selectedCalDate]);

  const columns = [
    {
      key: 'id',
      label: 'Apt ID',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-semibold bg-slate-100 px-2 py-0.5 rounded">{r.id}</span>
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
          <div className="flex items-center gap-2.5 min-w-[160px]">
            <Avatar name={pat?.fullName || r.patientId} size="xs" />
            <div>
              <p className="text-xs font-semibold text-ink-primary">{pat?.fullName || r.patientId}</p>
              <p className="text-[11px] text-slate-500">{r.patientId}</p>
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
            <p className="text-xs font-semibold text-ink-primary">{doc?.name || r.doctorId}</p>
            <p className="text-[11px] text-teal-700">{r.department}</p>
          </div>
        );
      },
    },
    {
      key: 'date',
      label: 'Schedule',
      sortable: true,
      render: (r) => (
        <div className="whitespace-nowrap">
          <p className="text-xs font-semibold text-ink-primary">{formatDate(r.date)}</p>
          <p className="text-[11px] text-slate-500">{r.timeSlot}</p>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (r) => <span className="text-xs text-slate-600">{r.type}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <Badge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setDetailApt(r)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          {r.status !== 'Completed' && r.status !== 'Cancelled' && (
            <>
              <button
                type="button"
                onClick={() => updateAppointmentStatus(r.id, 'Completed')}
                className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50"
                title="Mark Completed"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingApt(r);
                  setFormOpen(true);
                }}
                className="p-1.5 rounded-lg text-slate-500 hover:text-[#147F80] hover:bg-[#F0FDFA]"
                title="Reschedule"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCancelTarget(r)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
                title="Cancel Appointment"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Appointment Scheduling"
        subtitle="Manage outpatient consultations, slot conflict checks, and daily calendar allocation."
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#E5EDF1] bg-[#F8FAFC] p-0.5 text-xs">
              {[
                { id: 'list', label: 'List View', Icon: List },
                { id: 'calendar', label: 'Calendar View', Icon: CalendarIcon },
              ].map(({ id, label, Icon }) => {
                const active = viewMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setViewMode(id)}
                    className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
                      active ? 'text-white' : 'text-[#64748B] hover:text-[#142B3B]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="appointments-view-tab"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-md bg-[#142B3B]"
                      />
                    )}
                    <Icon className="relative z-10 w-3.5 h-3.5" />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setEditingApt(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#147F80] hover:bg-[#0F6B6C] rounded-lg shadow-sm transition-colors"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Book Appointment
            </motion.button>
          </div>
        }
      />

      {/* Filter Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-card flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by patient, doctor, reason, or appointment ID..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50/70 focus:bg-white focus:outline-none focus:border-teal-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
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
            className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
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
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
          />

          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              Clear date
            </button>
          )}
        </div>
      </div>

      {/* List or Calendar */}
      {viewMode === 'list' ? (
        <DataTable
          columns={columns}
          data={filteredAppointments}
          pageSize={8}
          onRowClick={(r) => setDetailApt(r)}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Calendar Grid */}
          <div className="xl:col-span-8 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-ink-primary">
                {calendarMonth.format('MMMM YYYY')}
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCalendarMonth((m) => m.subtract(1, 'month'))}
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCalendarMonth(dayjs().startOf('month'));
                    setSelectedCalDate(dayjs().format('YYYY-MM-DD'));
                  }}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarMonth((m) => m.add(1, 'month'))}
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400 pb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((cell, idx) => {
                if (!cell) return <div key={`empty-${idx}`} className="h-20 rounded-lg bg-slate-50/40" />;
                const isToday = cell.dateStr === dayjs().format('YYYY-MM-DD');
                const isSelected = cell.dateStr === selectedCalDate;
                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedCalDate(cell.dateStr)}
                    className={`h-20 p-1.5 rounded-lg border text-left flex flex-col justify-between transition-all ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/50 ring-2 ring-teal-500/20'
                        : isToday
                        ? 'border-navy-800/40 bg-slate-50'
                        : 'border-slate-200/80 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold w-6 h-6 rounded-full flex items-center justify-center ${
                        isToday ? 'bg-navy-900 text-white' : 'text-ink-primary'
                      }`}
                    >
                      {cell.day}
                    </span>

                    {cell.appointments.length > 0 && (
                      <div className="space-y-0.5 w-full">
                        <span className="block text-[10px] font-semibold px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 truncate">
                          {cell.appointments.length} apt{cell.appointments.length > 1 ? 's' : ''}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Day Agenda Panel */}
          <div className="xl:col-span-4 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-ink-primary">
                    {formatDate(selectedCalDate, 'dddd, DD MMM YYYY')}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedDayAppointments.length} scheduled appointments
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2.5 max-h-[420px] overflow-y-auto">
                {selectedDayAppointments.length === 0 ? (
                  <p className="text-xs text-slate-500 py-8 text-center">
                    No appointments scheduled for this date.
                  </p>
                ) : (
                  selectedDayAppointments.map((apt) => {
                    const pat = getPatientById(apt.patientId);
                    const doc = getDoctorById(apt.doctorId);
                    return (
                      <div
                        key={apt.id}
                        onClick={() => setDetailApt(apt)}
                        className="p-3 rounded-xl border border-slate-200 hover:border-teal-300 cursor-pointer transition-colors space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-teal-700">{apt.timeSlot}</span>
                          <Badge status={apt.status} />
                        </div>
                        <p className="text-xs font-semibold text-ink-primary">{pat?.fullName}</p>
                        <p className="text-[11px] text-slate-500">
                          {doc?.name} · {apt.department}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingApt(null);
                setFormOpen(true);
              }}
              className="mt-4 w-full py-2 px-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
            >
              + Book on {formatDate(selectedCalDate, 'DD MMM')}
            </button>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={Boolean(detailApt)}
        onClose={() => setDetailApt(null)}
        title={`Appointment Details · ${detailApt?.id || ''}`}
        size="md"
        footer={
          detailApt && (
            <div className="flex items-center gap-2">
              {detailApt.status !== 'Completed' && detailApt.status !== 'Cancelled' && (
                <button
                  type="button"
                  onClick={() => {
                    updateAppointmentStatus(detailApt.id, 'Completed');
                    setDetailApt(null);
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                >
                  Mark Completed
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailApt(null)}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg"
              >
                Close
              </button>
            </div>
          )
        }
      >
        {detailApt && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <p className="text-slate-500">Scheduled Slot</p>
                <p className="text-sm font-bold text-ink-primary mt-0.5">
                  {formatDate(detailApt.date)} at {detailApt.timeSlot}
                </p>
              </div>
              <Badge status={detailApt.status} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-slate-500">Patient</p>
                <p className="font-semibold text-ink-primary mt-0.5">
                  {getPatientById(detailApt.patientId)?.fullName} ({detailApt.patientId})
                </p>
              </div>
              <div>
                <p className="text-slate-500">Doctor</p>
                <p className="font-semibold text-ink-primary mt-0.5">
                  {getDoctorById(detailApt.doctorId)?.name}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Department</p>
                <p className="font-semibold text-ink-primary mt-0.5">{detailApt.department}</p>
              </div>
              <div>
                <p className="text-slate-500">Appointment Type</p>
                <p className="font-semibold text-ink-primary mt-0.5">{detailApt.type}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500">Reason for Visit</p>
                <p className="font-medium text-ink-primary mt-0.5 p-3 rounded-lg bg-slate-50 border border-slate-200">
                  {detailApt.reason}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <AppointmentFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingApt(null);
        }}
        initialData={editingApt}
      />

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelTarget && updateAppointmentStatus(cancelTarget.id, 'Cancelled')}
        title="Cancel Appointment"
        message={`Cancel appointment ${cancelTarget?.id} for ${getPatientById(cancelTarget?.patientId)?.fullName}? The slot will become available for other patients.`}
        confirmLabel="Cancel Appointment"
      />
    </div>
  );
}

