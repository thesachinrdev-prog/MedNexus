import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  CalendarPlus,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  LayoutGrid,
  List,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Avatar from '../../components/common/Avatar';
import Button from '../../components/common/Button';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
import { AdminDrawer, AdminPage } from '../../modules/admin/components/AdminUI';
import OperationsPageHeader from '../../modules/operations/components/OperationsPageHeader';
import OperationsSubNavigation from '../../modules/operations/components/OperationsSubNavigation';
import OperationsMetricStrip from '../../modules/operations/components/OperationsMetricStrip';
import OperationsFilterBar from '../../modules/operations/components/OperationsFilterBar';
import AppointmentOverviewTab from '../../modules/operations/appointments/AppointmentOverviewTab';
import AppointmentCalendarTab from '../../modules/operations/appointments/AppointmentCalendarTab';
import DoctorSchedulesTab from '../../modules/operations/appointments/DoctorSchedulesTab';
import { formatDate } from '../../utils/formatters';

export default function AppointmentsPage() {
  const {
    appointments,
    departments,
    doctors,
    getPatientById,
    getDoctorById,
    updateAppointmentStatus,
  } = useHospital();

  const today = dayjs().format('YYYY-MM-DD');
  const [activeTab, setActiveTab] = useState('overview'); // overview | list | calendar | schedules
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [doctorFilter, setDoctorFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingApt, setEditingApt] = useState(null);
  const [slotPrefill, setSlotPrefill] = useState({});
  const [detailApt, setDetailApt] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const kpis = useMemo(() => {
    const todaysCount = appointments.filter((a) => a.date === today).length;
    const upcoming = appointments.filter(
      (a) => a.status === 'Upcoming' || a.status === 'Pending' || a.status === 'Confirmed'
    ).length;
    const completed = appointments.filter((a) => a.status === 'Completed').length;
    const cancelled = appointments.filter((a) => a.status === 'Cancelled').length;
    const activeDoctors = doctors.filter((d) => d.status !== 'On Leave').length;
    const completionPct = appointments.length
      ? Math.round((completed / appointments.length) * 100)
      : 0;
    return {
      total: appointments.length,
      todaysCount,
      upcoming,
      completed,
      cancelled,
      activeDoctors,
      completionPct,
    };
  }, [appointments, doctors, today]);

  const filteredAppointments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((apt) => {
      const pat = getPatientById(apt.patientId);
      const doc = getDoctorById(apt.doctorId);
      const matchesSearch =
        !q ||
        apt.id.toLowerCase().includes(q) ||
        apt.patientId.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        (doc?.name || '').toLowerCase().includes(q) ||
        (apt.reason || '').toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'All'
          ? true
          : statusFilter === 'Today'
          ? apt.date === today
          : statusFilter === 'UpcomingGroup'
          ? apt.status === 'Upcoming' || apt.status === 'Pending' || apt.status === 'Confirmed'
          : apt.status === statusFilter;
      const matchesDept = deptFilter === 'All' || apt.department === deptFilter;
      const matchesDoc = doctorFilter === 'All' || apt.doctorId === doctorFilter;
      const matchesDate = !dateFilter || apt.date === dateFilter;
      return matchesSearch && matchesStatus && matchesDept && matchesDoc && matchesDate;
    });
  }, [
    appointments,
    search,
    statusFilter,
    deptFilter,
    doctorFilter,
    dateFilter,
    today,
    getPatientById,
    getDoctorById,
  ]);

  const patientAptHistory = useMemo(() => {
    if (!detailApt) return [];
    return appointments
      .filter((a) => a.patientId === detailApt.patientId && a.id !== detailApt.id)
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
      .slice(0, 5);
  }, [detailApt, appointments]);

  const hasFilters =
    Boolean(search) ||
    statusFilter !== 'All' ||
    deptFilter !== 'All' ||
    doctorFilter !== 'All' ||
    Boolean(dateFilter);

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setDeptFilter('All');
    setDoctorFilter('All');
    setDateFilter('');
  };

  const openBookModal = (prefill = {}) => {
    setEditingApt(null);
    setSlotPrefill(prefill);
    setFormOpen(true);
  };

  const columns = [
    {
      key: 'id',
      label: 'Apt ID',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-semibold bg-[#F7F9FA] border border-[#E5EDF1] text-[#172B3A] px-2 py-0.5 rounded">
          {r.id}
        </span>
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
            <Avatar name={pat?.fullName || r.patientId} src={pat?.photo} size="xs" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#172B3A] truncate">
                {pat?.fullName || r.patientId}
              </p>
              <p className="text-[11px] font-mono text-[#64748B]">{r.patientId}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'doctorId',
      label: 'Physician & Department',
      sortable: true,
      sortValue: (r) => getDoctorById(r.doctorId)?.name || r.doctorId,
      render: (r) => {
        const doc = getDoctorById(r.doctorId);
        return (
          <div>
            <p className="text-xs font-semibold text-[#172B3A]">{doc?.name || r.doctorId}</p>
            <p className="text-[11px] font-medium text-[#147F80]">{r.department}</p>
          </div>
        );
      },
    },
    {
      key: 'date',
      label: 'Date & Time',
      sortable: true,
      render: (r) => (
        <div className="whitespace-nowrap">
          <p className="text-xs font-semibold text-[#172B3A] tabular-nums">{formatDate(r.date)}</p>
          <p className="text-[11px] text-[#64748B] tabular-nums">{r.timeSlot}</p>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (r) => <span className="text-xs text-[#64748B]">{r.type}</span>,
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
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
            title="View Appointment"
          >
            <Eye className="w-4 h-4" />
          </button>
          {r.status === 'Pending' && (
            <button
              type="button"
              onClick={() => updateAppointmentStatus(r.id, 'Confirmed')}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#16A37A] hover:bg-[#ECFDF5]"
              title="Confirm Appointment"
            >
              <Check className="w-4 h-4" />
            </button>
          )}
          {r.status !== 'Completed' && r.status !== 'Cancelled' && (
            <>
              <button
                type="button"
                onClick={() => updateAppointmentStatus(r.id, 'Completed')}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#16A37A] hover:bg-[#ECFDF5]"
                title="Complete Consultation"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingApt(r);
                  setSlotPrefill({});
                  setFormOpen(true);
                }}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
                title="Edit / Reschedule"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCancelTarget(r)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC5353] hover:bg-[#FEF2F2]"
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
    <AdminPage>
      {/* Structured Page Header */}
      <OperationsPageHeader
        eyebrow="Operations · Appointment Coordination"
        title="Appointments"
        description="Manage consultations, doctor availability and appointment schedules."
        operationalMeta={[
          { label: `${kpis.activeDoctors} of ${doctors.length} doctors active`, dot: 'bg-[#16A37A]' },
          { label: `${kpis.todaysCount} slots scheduled today (${formatDate(today, 'DD MMM')})` },
        ]}
        secondaryActions={[
          {
            label: "Today's Schedule",
            icon: Clock,
            active: activeTab === 'list' && statusFilter === 'Today',
            onClick: () => {
              setStatusFilter('Today');
              setActiveTab('list');
            },
          },
          {
            label: 'Calendar',
            icon: CalendarIcon,
            active: activeTab === 'calendar',
            onClick: () => setActiveTab('calendar'),
          },
        ]}
        primaryAction={{
          label: 'Book Appointment',
          icon: CalendarPlus,
          onClick: () => openBookModal(),
        }}
      />

      {/* High-Readability Operational Overview Strip */}
      <OperationsMetricStrip
        activeId={activeTab === 'list' ? statusFilter : undefined}
        onSelect={(id) => {
          setStatusFilter(id);
          setActiveTab('list');
        }}
        metrics={[
          {
            id: 'All',
            label: 'Total Appointments',
            value: kpis.total,
            context: 'Cumulative booking records',
            tone: 'teal',
          },
          {
            id: 'Today',
            label: "Today's Appointments",
            value: kpis.todaysCount,
            context: formatDate(today, 'dddd, DD MMM'),
            tone: 'blue',
          },
          {
            id: 'UpcomingGroup',
            label: 'Upcoming Appointments',
            value: kpis.upcoming,
            context: 'Pending, confirmed & upcoming',
            tone: 'teal',
          },
          {
            id: 'Completed',
            label: 'Completed Consultations',
            value: kpis.completed,
            context: `${kpis.completionPct}% completion rate`,
            tone: 'success',
          },
          {
            id: 'Cancelled',
            label: 'Cancelled Appointments',
            value: kpis.cancelled,
            context: 'Released schedule capacity',
            tone: kpis.cancelled > 0 ? 'warning' : 'teal',
          },
        ]}
      />

      {/* Unified Internal Module Sub-Navigation */}
      <OperationsSubNavigation
        layoutId="appointments-subnav"
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'overview', label: 'Overview', icon: LayoutGrid },
          { id: 'list', label: 'Appointment List', icon: List, count: filteredAppointments.length },
          { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
          { id: 'schedules', label: 'Doctor Schedules', icon: Stethoscope, count: kpis.activeDoctors },
        ]}
      />

      {/* Active Section */}
      {activeTab === 'overview' && (
        <AppointmentOverviewTab
          appointments={appointments}
          todayStr={today}
          getPatientById={getPatientById}
          getDoctorById={getDoctorById}
          onInspect={(a) => setDetailApt(a)}
          onUpdateStatus={updateAppointmentStatus}
          onOpenCalendar={() => setActiveTab('calendar')}
          onOpenList={() => setActiveTab('list')}
        />
      )}

      {activeTab === 'list' && (
        <div className="space-y-4">
          <OperationsFilterBar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search patient, physician, reason, or APT ID..."
            matchingCount={filteredAppointments.length}
            totalCount={appointments.length}
            hasActiveFilters={hasFilters}
            onReset={resetFilters}
          >
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            >
              <option value="All">All Statuses</option>
              <option value="Today">Today Only</option>
              <option value="UpcomingGroup">Active Upcoming</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="Filter by department"
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            >
              <option value="All">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              aria-label="Filter by doctor"
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] max-w-[180px]"
            >
              <option value="All">All Doctors</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by date"
              className="h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            />
          </OperationsFilterBar>

          <DataTable
            columns={columns}
            data={filteredAppointments}
            pageSize={10}
            onRowClick={(r) => setDetailApt(r)}
          />
        </div>
      )}

      {activeTab === 'calendar' && (
        <AppointmentCalendarTab
          appointments={appointments}
          departments={departments}
          doctors={doctors}
          todayStr={today}
          getPatientById={getPatientById}
          getDoctorById={getDoctorById}
          onInspectAppointment={(a) => setDetailApt(a)}
          onBookSlot={openBookModal}
        />
      )}

      {activeTab === 'schedules' && (
        <DoctorSchedulesTab
          doctors={doctors}
          departments={departments}
          appointments={appointments}
          todayStr={today}
          getPatientById={getPatientById}
          onBookSlot={openBookModal}
          onInspectAppointment={(a) => setDetailApt(a)}
        />
      )}

      {/* Detail Inspection Drawer */}
      <AdminDrawer
        isOpen={Boolean(detailApt)}
        onClose={() => setDetailApt(null)}
        title={`Appointment · ${detailApt?.id || ''}`}
        subtitle={detailApt ? `${formatDate(detailApt.date)} at ${detailApt.timeSlot}` : ''}
        badge={detailApt ? <Badge status={detailApt.status} /> : null}
        footer={
          detailApt && (
            <>
              {detailApt.status === 'Pending' && (
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Check}
                  onClick={() => {
                    updateAppointmentStatus(detailApt.id, 'Confirmed');
                    setDetailApt((prev) => (prev ? { ...prev, status: 'Confirmed' } : null));
                  }}
                >
                  Confirm
                </Button>
              )}
              {detailApt.status !== 'Completed' && detailApt.status !== 'Cancelled' && (
                <>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={Edit3}
                    onClick={() => {
                      const target = detailApt;
                      setDetailApt(null);
                      setEditingApt(target);
                      setSlotPrefill({});
                      setFormOpen(true);
                    }}
                  >
                    Reschedule
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      const target = detailApt;
                      setDetailApt(null);
                      setCancelTarget(target);
                    }}
                  >
                    Cancel Slot
                  </Button>
                  <Button
                    size="sm"
                    icon={CheckCircle2}
                    onClick={() => {
                      updateAppointmentStatus(detailApt.id, 'Completed');
                      setDetailApt(null);
                    }}
                  >
                    Complete Consultation
                  </Button>
                </>
              )}
              {(detailApt.status === 'Completed' || detailApt.status === 'Cancelled') && (
                <Button size="sm" variant="secondary" onClick={() => setDetailApt(null)}>
                  Close
                </Button>
              )}
            </>
          )
        }
      >
        {detailApt && (
          <div className="space-y-5 text-xs">
            <div className="p-4 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between gap-3">
              <div>
                <p className="text-[#64748B]">Consultation Window</p>
                <p className="text-sm font-semibold text-[#172B3A] mt-0.5 tabular-nums">
                  {formatDate(detailApt.date)} &middot; {detailApt.timeSlot}
                </p>
              </div>
              <Badge status={detailApt.checkInStatus || 'Not Arrived'} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-[#E5EDF1]">
                <p className="text-[#64748B]">Patient</p>
                <p className="font-semibold text-[#172B3A] mt-1">
                  {getPatientById(detailApt.patientId)?.fullName} ({detailApt.patientId})
                </p>
              </div>
              <div className="p-3 rounded-xl border border-[#E5EDF1]">
                <p className="text-[#64748B]">Attending Physician</p>
                <p className="font-semibold text-[#172B3A] mt-1">
                  {getDoctorById(detailApt.doctorId)?.name}
                </p>
              </div>
              <div className="p-3 rounded-xl border border-[#E5EDF1]">
                <p className="text-[#64748B]">Department</p>
                <p className="font-semibold text-[#172B3A] mt-1">{detailApt.department}</p>
              </div>
              <div className="p-3 rounded-xl border border-[#E5EDF1]">
                <p className="text-[#64748B]">Appointment Type</p>
                <p className="font-semibold text-[#172B3A] mt-1">{detailApt.type}</p>
              </div>
            </div>

            <div>
              <p className="text-[#64748B] font-medium mb-1">Reason for Consultation</p>
              <p className="font-medium text-[#172B3A] p-3 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1]">
                {detailApt.reason}
              </p>
            </div>

            {detailApt.notes && (
              <div>
                <p className="text-[#64748B] font-medium mb-1">Clinical Notes</p>
                <p className="text-[#172B3A] p-3 rounded-xl bg-[#F0FDFA]/40 border border-[#CCFBF1]">
                  {detailApt.notes}
                </p>
              </div>
            )}

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] mb-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#147F80]" />
                Patient Appointment History
              </p>
              {patientAptHistory.length === 0 ? (
                <p className="text-[#64748B] italic">No prior appointments recorded for this patient.</p>
              ) : (
                <div className="space-y-2">
                  {patientAptHistory.map((h) => (
                    <div
                      key={h.id}
                      className="p-2.5 rounded-lg border border-[#E5EDF1] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#172B3A] truncate">
                          {getDoctorById(h.doctorId)?.name} &middot; {h.department}
                        </p>
                        <p className="text-[11px] text-[#64748B] tabular-nums">
                          {formatDate(h.date)} &middot; {h.timeSlot}
                        </p>
                      </div>
                      <Badge status={h.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </AdminDrawer>

      <AppointmentFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingApt(null);
          setSlotPrefill({});
        }}
        initialData={editingApt}
        defaultDepartment={slotPrefill.department}
        defaultDoctorId={slotPrefill.doctorId}
        defaultDate={slotPrefill.date}
        defaultTimeSlot={slotPrefill.timeSlot}
      />

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelTarget && updateAppointmentStatus(cancelTarget.id, 'Cancelled')}
        title="Cancel Appointment"
        message={`Cancel appointment ${cancelTarget?.id} for ${getPatientById(cancelTarget?.patientId)?.fullName}? The slot will be released immediately.`}
        confirmLabel="Cancel Appointment"
      />
    </AdminPage>
  );
}
