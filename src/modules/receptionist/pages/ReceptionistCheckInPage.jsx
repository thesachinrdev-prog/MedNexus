import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  UserCheck,
  PlayCircle,
  CheckCircle2,
  XCircle,
  Clock,
  Phone,
  Ticket,
  UserPlus,
  CalendarPlus,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { TIME_SLOTS } from '../../../data/mockData';
import PageHeader from '../../../components/common/PageHeader';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import SearchInput from '../../../components/common/SearchInput';
import EmptyState from '../../../components/common/EmptyState';
import Modal from '../../../components/common/Modal';
import { formatDate } from '../../../utils/formatters';
import {
  DeskPage,
  DeskSegmentedTabs,
  DeskStatCard,
  DeskSurface,
  WaitingDurationBadge,
} from '../components/FrontDeskUI';

export default function ReceptionistCheckInPage() {
  const navigate = useNavigate();
  const {
    appointments,
    patients,
    doctors,
    departments,
    getPatientById,
    getDoctorById,
    bookAppointment,
    registerOPVisit,
    updateAppointment,
    updateAppointmentCheckIn,
    updateAppointmentStatus,
  } = useHospital();

  const today = dayjs().format('YYYY-MM-DD');
  const [dateScope, setDateScope] = useState('today');
  const [stageFilter, setStageFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Walk-in Check-in Modal
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInPatientId, setWalkInPatientId] = useState(patients[0]?.id || '');
  const [walkInDept, setWalkInDept] = useState(departments[0]?.name || 'General Medicine');
  const [walkInDoctorId, setWalkInDoctorId] = useState('');
  const [walkInReason, setWalkInReason] = useState('');
  const [walkInCreateOp, setWalkInCreateOp] = useState(true);

  const walkInDoctors = useMemo(
    () => doctors.filter((d) => d.department === walkInDept && d.status !== 'On Leave'),
    [doctors, walkInDept]
  );

  const activeWalkInDoctorId =
    walkInDoctors.find((d) => d.id === walkInDoctorId)?.id ||
    walkInDoctors[0]?.id ||
    '';

  const scopedAppointments = useMemo(() => {
    return appointments.filter((a) => {
      if (a.status === 'Cancelled') return false;
      if (dateScope === 'today') return a.date === today;
      if (dateScope === 'tomorrow') {
        return a.date === dayjs().add(1, 'day').format('YYYY-MM-DD');
      }
      return true;
    });
  }, [appointments, dateScope, today]);

  const counts = useMemo(() => {
    const c = {
      'Not Arrived': 0,
      'Checked In': 0,
      'In Consultation': 0,
      Completed: 0,
    };
    scopedAppointments.forEach((a) => {
      const stage =
        a.status === 'Completed' ? 'Completed' : a.checkInStatus || 'Not Arrived';
      if (c[stage] !== undefined) c[stage] += 1;
      else c['Not Arrived'] += 1;
    });
    return c;
  }, [scopedAppointments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedAppointments
      .filter((a) => {
        const p = getPatientById(a.patientId);
        const d = getDoctorById(a.doctorId);
        const stage =
          a.status === 'Completed' ? 'Completed' : a.checkInStatus || 'Not Arrived';
        const matchesStage = stageFilter === 'All' || stage === stageFilter;
        const matchesSearch =
          !q ||
          (p?.fullName || '').toLowerCase().includes(q) ||
          (p?.id || '').toLowerCase().includes(q) ||
          (d?.name || '').toLowerCase().includes(q) ||
          (a.tokenNumber || '').toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q);
        return matchesStage && matchesSearch;
      })
      .sort((a, b) => {
        // Put Checked In patients with tokens at the top for queue visibility
        const rank = { 'Checked In': 0, 'In Consultation': 1, 'Not Arrived': 2, Completed: 3 };
        const stA = a.status === 'Completed' ? 'Completed' : a.checkInStatus || 'Not Arrived';
        const stB = b.status === 'Completed' ? 'Completed' : b.checkInStatus || 'Not Arrived';
        return (rank[stA] ?? 9) - (rank[stB] ?? 9);
      });
  }, [scopedAppointments, stageFilter, search, getPatientById, getDoctorById]);

  const handleWalkInSubmit = (e) => {
    e.preventDefault();
    if (!walkInPatientId || !activeWalkInDoctorId) return;

    const currentHourLabel =
      TIME_SLOTS.find((s) => !appointments.some(
        (a) =>
          a.doctorId === activeWalkInDoctorId &&
          a.date === today &&
          a.timeSlot === s &&
          a.status !== 'Cancelled'
      )) || dayjs().format('hh:mm A');

    const created = bookAppointment({
      patientId: walkInPatientId,
      doctorId: activeWalkInDoctorId,
      department: walkInDept,
      date: today,
      timeSlot: currentHourLabel,
      type: 'Walk-in',
      reason: walkInReason.trim() || 'Walk-in outpatient consultation',
      status: 'Upcoming',
      checkInStatus: 'Checked In',
      checkedInAt: dayjs().toISOString(),
    });

    if (created && walkInCreateOp) {
      registerOPVisit({
        patientId: walkInPatientId,
        doctorId: activeWalkInDoctorId,
        department: walkInDept,
        visitDate: today,
        symptoms: walkInReason.trim() || 'Walk-in evaluation',
        diagnosis: 'Pending clinical assessment',
        prescription: 'To be updated by attending physician',
        status: 'Waiting',
      });
    }

    if (created) {
      setWalkInOpen(false);
      setWalkInReason('');
      setDateScope('today');
      setStageFilter('Checked In');
    }
  };

  return (
    <DeskPage>
      <PageHeader
        title="Check-in & Queue"
        subtitle="Generate consultation tokens, assign doctors for walk-ins, and monitor live waiting times."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/receptionist/register')}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[12.5px] font-medium text-[#172B3A]"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#147F80]" />
              New Patient
            </button>
            <button
              type="button"
              onClick={() => setWalkInOpen(true)}
              className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold transition-colors"
            >
              <Ticket className="w-3.5 h-3.5" />
              Walk-in Check-in
            </button>
          </div>
        }
      />

      {/* Pipeline Stage KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <DeskStatCard
          label="Expected Arrivals"
          value={counts['Not Arrived']}
          subtext="Scheduled, not yet checked in"
          icon={Clock}
          tone="slate"
          onClick={() =>
            setStageFilter(stageFilter === 'Not Arrived' ? 'All' : 'Not Arrived')
          }
        />
        <DeskStatCard
          label="Waiting Queue"
          value={counts['Checked In']}
          subtext="Token issued · awaiting doctor"
          icon={Ticket}
          tone="teal"
          onClick={() =>
            setStageFilter(stageFilter === 'Checked In' ? 'All' : 'Checked In')
          }
        />
        <DeskStatCard
          label="In Consultation"
          value={counts['In Consultation']}
          subtext="Currently inside OP room"
          icon={PlayCircle}
          tone="blue"
          onClick={() =>
            setStageFilter(stageFilter === 'In Consultation' ? 'All' : 'In Consultation')
          }
        />
        <DeskStatCard
          label="Completed Visits"
          value={counts.Completed}
          subtext="Consultations finished"
          icon={CheckCircle2}
          tone="emerald"
          onClick={() =>
            setStageFilter(stageFilter === 'Completed' ? 'All' : 'Completed')
          }
        />
      </div>

      {/* Queue Board */}
      <DeskSurface noPadding>
        <div className="px-5 py-3.5 border-b border-[#F1F5F9] bg-[#FAFBFC] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <DeskSegmentedTabs
              layoutId="queue-date-scope"
              value={dateScope}
              onChange={setDateScope}
              options={[
                { id: 'today', label: 'Today' },
                { id: 'tomorrow', label: 'Tomorrow' },
                { id: 'all', label: 'All Dates' },
              ]}
            />

            <DeskSegmentedTabs
              layoutId="queue-stage-filter"
              value={stageFilter}
              onChange={setStageFilter}
              options={['All', 'Not Arrived', 'Checked In', 'In Consultation', 'Completed']}
            />
          </div>

          <div className="w-full lg:w-72">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search token, patient, MRN, or doctor..."
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No patients in this queue stage"
              description="Switch the stage filter or register a walk-in patient to generate a queue token."
              actionLabel="Walk-in Check-in"
              onAction={() => setWalkInOpen(true)}
            />
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F9]">
            {filtered.map((apt) => {
              const patient = getPatientById(apt.patientId);
              const doctor = getDoctorById(apt.doctorId);
              const stage =
                apt.status === 'Completed'
                  ? 'Completed'
                  : apt.checkInStatus || 'Not Arrived';

              return (
                <div
                  key={apt.id}
                  className="px-5 py-4 hover:bg-[#F8FAFC] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div className="min-w-[92px] shrink-0 rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] px-2.5 py-2 text-center">
                      {apt.tokenNumber ? (
                        <p className="font-mono text-[12px] font-bold text-[#147F80]">
                          {apt.tokenNumber}
                        </p>
                      ) : (
                        <p className="text-[11.5px] font-semibold text-[#172B3A] tabular-nums">
                          {apt.timeSlot}
                        </p>
                      )}
                      <p className="text-[10px] text-[#64748B] mt-0.5">
                        {apt.tokenNumber ? apt.timeSlot : formatDate(apt.date)}
                      </p>
                    </div>

                    <Avatar name={patient?.fullName || apt.patientId} size="sm" />

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/receptionist/patients/${apt.patientId}`)
                          }
                          className="text-[13.5px] font-semibold text-[#172B3A] hover:text-[#147F80]"
                        >
                          {patient?.fullName || apt.patientId}
                        </button>
                        <span className="font-mono text-[11px] text-[#64748B]">
                          {apt.patientId}
                        </span>
                        {patient?.phone && (
                          <span className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {patient.phone}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-[#64748B]">
                        <span>
                          <strong className="font-medium text-[#334155]">
                            {doctor?.name || apt.doctorId}
                          </strong>{' '}
                          ({apt.department})
                        </span>
                        <span className="text-[#CBD5E1]">·</span>
                        <span>{apt.reason || apt.type}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 shrink-0">
                    {stage === 'Checked In' && (
                      <WaitingDurationBadge checkedInAt={apt.checkedInAt} />
                    )}

                    {/* Quick doctor reassignment when waiting or not arrived */}
                    {(stage === 'Not Arrived' || stage === 'Checked In') && (
                      <select
                        aria-label="Assigned Doctor"
                        value={apt.doctorId}
                        onChange={(e) => {
                          const nextDoc = getDoctorById(e.target.value);
                          updateAppointment(apt.id, {
                            doctorId: e.target.value,
                            department: nextDoc?.department || apt.department,
                          });
                        }}
                        className="h-8 px-2 text-[11.5px] border border-[#E5EDF1] rounded-lg bg-white text-[#475569] max-w-[160px]"
                      >
                        {doctors
                          .filter((d) => d.status !== 'On Leave')
                          .map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                      </select>
                    )}

                    <Badge status={stage} />

                    {stage === 'Not Arrived' && (
                      <button
                        type="button"
                        onClick={() => updateAppointmentCheckIn(apt.id, 'Checked In')}
                        className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[11.5px] font-semibold transition-colors"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Check In & Issue Token
                      </button>
                    )}

                    {stage === 'Checked In' && (
                      <button
                        type="button"
                        onClick={() =>
                          updateAppointmentCheckIn(apt.id, 'In Consultation')
                        }
                        className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] text-[11.5px] font-semibold transition-colors"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        Send to Doctor
                      </button>
                    )}

                    {stage === 'In Consultation' && (
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(apt.id, 'Completed')}
                        className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#159B70] border border-[#A7F3D0] text-[11.5px] font-semibold transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Complete Visit
                      </button>
                    )}

                    {stage !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(apt.id, 'Cancelled')}
                        className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg text-[11.5px] font-medium text-[#DC6262] hover:bg-[#FEF2F2] transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </DeskSurface>

      {/* Walk-in Quick Check-In Modal */}
      <Modal
        isOpen={walkInOpen}
        onClose={() => setWalkInOpen(false)}
        title="Walk-in Patient Check-in"
        subtitle="Instantly assign a doctor, generate a live queue token, and optionally open an OP visit."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setWalkInOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px] font-medium text-[#64748B] hover:text-[#172B3A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="walk-in-form"
              className="h-9 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
            >
              Check In & Generate Token
            </button>
          </>
        }
      >
        <form id="walk-in-form" onSubmit={handleWalkInSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[12px] font-medium text-[#172B3A]">
                Registered Patient *
              </label>
              <button
                type="button"
                onClick={() => {
                  setWalkInOpen(false);
                  navigate('/receptionist/register');
                }}
                className="text-[11.5px] font-semibold text-[#147F80] hover:underline"
              >
                + Register New Patient
              </button>
            </div>
            <select
              value={walkInPatientId}
              onChange={(e) => setWalkInPatientId(e.target.value)}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id}) · {p.phone}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Department *
              </label>
              <select
                value={walkInDept}
                onChange={(e) => {
                  setWalkInDept(e.target.value);
                  setWalkInDoctorId('');
                }}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Assign Doctor *
              </label>
              <select
                value={activeWalkInDoctorId}
                onChange={(e) => setWalkInDoctorId(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              >
                {walkInDoctors.length === 0 ? (
                  <option value="">No doctor available</option>
                ) : (
                  walkInDoctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
              Chief Complaint / Visit Reason
            </label>
            <input
              type="text"
              value={walkInReason}
              onChange={(e) => setWalkInReason(e.target.value)}
              placeholder="e.g., Acute fever and throat discomfort"
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            />
          </div>

          <label className="flex items-center gap-2 text-[12.5px] text-[#475569] cursor-pointer">
            <input
              type="checkbox"
              checked={walkInCreateOp}
              onChange={(e) => setWalkInCreateOp(e.target.checked)}
              className="w-4 h-4 rounded border-[#CBD5E1] text-[#147F80] focus:ring-[#147F80]"
            />
            <span>Also generate linked OP Visit record</span>
          </label>
        </form>
      </Modal>
    </DeskPage>
  );
}
