import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Play,
  Eye,
  CheckCircle2,
  Calendar,
  Phone,
  FileText,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import SearchInput from '../../../components/common/SearchInput';
import DataTable from '../../../components/tables/DataTable';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import EmptyState from '../../../components/common/EmptyState';
import { calculateAge, formatDate } from '../../../utils/formatters';
import { DocPage, DocSegmentedTabs } from '../components/DoctorUI';

export default function DoctorAppointmentsPage() {
  const navigate = useNavigate();
  const { activeDoctorId } = useUser();
  const {
    appointments,
    getPatientById,
    updateAppointmentCheckIn,
    updateAppointmentStatus,
    updateAppointmentNotes,
  } = useHospital();

  const today = dayjs().format('YYYY-MM-DD');
  const [scopeTab, setScopeTab] = useState('today');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');
  const [detailApt, setDetailApt] = useState(null);
  const [noteApt, setNoteApt] = useState(null);
  const [noteText, setNoteText] = useState('');

  const myAllApts = useMemo(
    () => appointments.filter((a) => a.doctorId === activeDoctorId),
    [appointments, activeDoctorId]
  );

  const counts = useMemo(() => {
    return {
      today: myAllApts.filter((a) => a.date === today && a.status !== 'Cancelled').length,
      upcoming: myAllApts.filter(
        (a) => a.date >= today && (a.status === 'Upcoming' || a.status === 'Pending')
      ).length,
      completed: myAllApts.filter((a) => a.status === 'Completed').length,
      cancelled: myAllApts.filter(
        (a) => a.status === 'Cancelled' || a.status === 'No-Show'
      ).length,
      all: myAllApts.length,
    };
  }, [myAllApts, today]);

  const filteredApts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myAllApts.filter((a) => {
      if (scopeTab === 'today' && (a.date !== today || a.status === 'Cancelled')) return false;
      if (
        scopeTab === 'upcoming' &&
        !(a.date >= today && (a.status === 'Upcoming' || a.status === 'Pending'))
      )
        return false;
      if (scopeTab === 'completed' && a.status !== 'Completed') return false;
      if (scopeTab === 'cancelled' && a.status !== 'Cancelled' && a.status !== 'No-Show')
        return false;
      if (dateFilter && a.date !== dateFilter) return false;

      if (!q) return true;
      const pat = getPatientById(a.patientId);
      return (
        a.id.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        (pat?.id || '').toLowerCase().includes(q) ||
        (a.reason || '').toLowerCase().includes(q)
      );
    });
  }, [myAllApts, scopeTab, dateFilter, search, today, getPatientById]);

  const handleStartConsultation = (apt) => {
    if (apt.status !== 'Completed' && apt.status !== 'Cancelled') {
      updateAppointmentCheckIn(apt.id, 'In Consultation');
    }
    navigate(`/doctor/consultations/${apt.id}`);
  };

  const columns = [
    {
      key: 'id',
      label: 'Apt ID',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11.5px] font-semibold px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#E5EDF1] text-[#172B3A]">
            {r.id}
          </span>
          {r.tokenNumber && (
            <span className="font-mono text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-[#147F80] text-white">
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
          <div className="flex items-center gap-2.5 min-w-[175px]">
            <Avatar name={pat?.fullName || r.patientId} size="xs" />
            <div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/doctor/patients/${r.patientId}`);
                }}
                className="text-[12.5px] font-semibold text-[#172B3A] hover:text-[#147F80]"
              >
                {pat?.fullName || r.patientId}
              </button>
              <p className="text-[11px] text-[#64748B]">
                {r.patientId} · {calculateAge(pat?.dob)}y · {pat?.gender || '—'}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'date',
      label: 'Date & Slot',
      sortable: true,
      render: (r) => (
        <div className="tabular-nums">
          <p className="text-[12.5px] font-medium text-[#172B3A]">{formatDate(r.date)}</p>
          <p className="text-[11px] text-[#147F80] font-semibold">{r.timeSlot}</p>
        </div>
      ),
    },
    {
      key: 'reason',
      label: 'Chief Complaint / Type',
      render: (r) => (
        <div className="max-w-[230px]">
          <p className="text-[12.5px] text-[#172B3A] truncate">{r.reason}</p>
          <p className="text-[11px] text-[#64748B]">{r.type}</p>
        </div>
      ),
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
            r.checkInStatus !== r.status && <Badge status={r.checkInStatus} showDot={false} />}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div
          className="flex items-center justify-end gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setDetailApt(r)}
            className="h-8 px-2 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F9]"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setNoteApt(r);
              setNoteText(r.notes || '');
            }}
            className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[11.5px] font-medium text-[#172B3A]"
          >
            Notes
          </button>
          {r.status !== 'Cancelled' && (
            <button
              type="button"
              onClick={() => handleStartConsultation(r)}
              className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[11.5px] font-semibold"
            >
              <Play className="w-3 h-3" />
              {r.status === 'Completed' ? 'Review' : 'Start Consultation'}
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DocPage>
      <PageHeader
        title="My Appointments"
        subtitle="Filter daily, upcoming, completed, or cancelled consultations and launch the EHR encounter workspace."
      />

      {/* Filter Toolbar */}
      <div className="rounded-[14px] border border-[#E5EDF1] bg-white p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="overflow-x-auto pb-0.5">
            <DocSegmentedTabs
              layoutId="doc-apt-tabs"
              value={scopeTab}
              onChange={setScopeTab}
              options={[
                { id: 'today', label: 'Today', count: counts.today },
                { id: 'upcoming', label: 'Upcoming', count: counts.upcoming },
                { id: 'completed', label: 'Completed', count: counts.completed },
                { id: 'cancelled', label: 'Cancelled / No-Show', count: counts.cancelled },
                { id: 'all', label: 'All', count: counts.all },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search patient, MRN, or reason..."
              className="w-full sm:w-56"
            />
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by date"
                className="h-9 pl-8 pr-2.5 text-[12px] border border-[#E5EDF1] rounded-[10px] bg-white text-[#172B3A]"
              />
            </div>
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="h-9 px-2.5 text-[12px] font-medium text-[#64748B] hover:text-[#172B3A] border border-[#E5EDF1] rounded-[10px]"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <DataTable
          columns={columns}
          data={filteredApts}
          pageSize={8}
          onRowClick={setDetailApt}
          emptyTitle="No appointments in this view"
          emptyDescription="Adjust the date or status filter to see other consultations."
        />
      </div>

      {/* Responsive Mobile Card Layout */}
      <div className="md:hidden space-y-3">
        {filteredApts.length === 0 ? (
          <div className="rounded-[14px] border border-[#E5EDF1] bg-white p-6">
            <EmptyState
              title="No appointments in this view"
              description="Try another filter or clear the selected date."
            />
          </div>
        ) : (
          filteredApts.map((apt) => {
            const pat = getPatientById(apt.patientId);
            return (
              <div
                key={apt.id}
                className="rounded-[14px] border border-[#E5EDF1] bg-white p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={pat?.fullName || apt.patientId} size="sm" />
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-[#172B3A] truncate">
                        {pat?.fullName || apt.patientId}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {formatDate(apt.date)} · {apt.timeSlot}
                      </p>
                    </div>
                  </div>
                  <Badge status={apt.status} />
                </div>

                <p className="text-[12px] text-[#475569]">{apt.reason}</p>

                <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailApt(apt)}
                    className="text-[12px] font-medium text-[#64748B]"
                  >
                    View Details
                  </button>
                  {apt.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => handleStartConsultation(apt)}
                      className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#147F80] text-white text-[12px] font-semibold"
                    >
                      <Play className="w-3.5 h-3.5" />
                      {apt.status === 'Completed' ? 'Review' : 'Start Consultation'}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Appointment Detail Modal */}
      <Modal
        isOpen={Boolean(detailApt)}
        onClose={() => setDetailApt(null)}
        title={`Appointment · ${detailApt?.id || ''}`}
        size="md"
        footer={
          detailApt && (
            <div className="flex flex-wrap items-center gap-2">
              {detailApt.status !== 'Cancelled' && (
                <button
                  type="button"
                  onClick={() => {
                    handleStartConsultation(detailApt);
                    setDetailApt(null);
                  }}
                  className="h-9 px-3.5 text-[12.5px] font-semibold bg-[#147F80] text-white rounded-lg inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" />
                  {detailApt.status === 'Completed' ? 'Open Encounter' : 'Start Consultation'}
                </button>
              )}
              {detailApt.status !== 'Completed' && detailApt.status !== 'Cancelled' && (
                <button
                  type="button"
                  onClick={() => {
                    updateAppointmentStatus(detailApt.id, 'Completed');
                    setDetailApt(null);
                  }}
                  className="h-9 px-3.5 text-[12.5px] font-medium bg-[#ECFDF5] text-[#159B70] border border-[#A7F3D0] rounded-lg inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark Completed
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailApt(null)}
                className="h-9 px-3.5 text-[12.5px] font-medium border border-[#E5EDF1] rounded-lg"
              >
                Close
              </button>
            </div>
          )
        }
      >
        {detailApt && (() => {
          const pat = getPatientById(detailApt.patientId);
          return (
            <div className="space-y-3.5 text-[12.5px]">
              <div className="flex justify-between items-center p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1]">
                <div>
                  <p className="font-semibold text-[#172B3A] text-[14px]">
                    {pat?.fullName || detailApt.patientId}
                  </p>
                  <p className="text-[#64748B] mt-0.5">
                    {formatDate(detailApt.date)} at {detailApt.timeSlot} · {detailApt.type}
                  </p>
                  {pat?.phone && (
                    <p className="text-[11.5px] text-[#64748B] mt-1 inline-flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {pat.phone}
                    </p>
                  )}
                </div>
                <Badge status={detailApt.status} />
              </div>
              <div>
                <p className="text-[#64748B] font-medium">Reason for Visit</p>
                <p className="text-[#172B3A] mt-0.5">{detailApt.reason}</p>
              </div>
              <div>
                <p className="text-[#64748B] font-medium">Known Allergies</p>
                <p className="text-[#DC6262] font-semibold mt-0.5">
                  {pat?.allergies || 'None known'}
                </p>
              </div>
              {detailApt.notes && (
                <div>
                  <p className="text-[#64748B] font-medium flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" /> Consultation Notes
                  </p>
                  <p className="text-[#172B3A] mt-1 p-3 rounded-lg bg-[#F8FAFC] border border-[#E5EDF1]">
                    {detailApt.notes}
                  </p>
                </div>
              )}
            </div>
          );
        })()}
      </Modal>

      {/* Quick Note Modal */}
      <Modal
        isOpen={Boolean(noteApt)}
        onClose={() => setNoteApt(null)}
        title={`Consultation Note · ${getPatientById(noteApt?.patientId)?.fullName || ''}`}
        size="sm"
        footer={
          <button
            type="button"
            onClick={() => {
              updateAppointmentNotes(noteApt.id, noteText);
              setNoteApt(null);
            }}
            className="h-9 px-4 text-[12.5px] font-semibold bg-[#147F80] text-white rounded-lg"
          >
            Save Note
          </button>
        }
      >
        <textarea
          rows={4}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Add clinical observation..."
          className="w-full px-3 py-2 text-[13px] border border-[#E5EDF1] rounded-[10px]"
        />
      </Modal>
    </DocPage>
  );
}
