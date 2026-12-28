import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  ArrowLeftRight,
  BellRing,
  CheckCircle2,
  Clock,
  Play,
  Send,
  Volume2,
} from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import EmptyState from '../../../components/common/EmptyState';
import Modal from '../../../components/common/Modal';
import OperationsFilterBar from '../components/OperationsFilterBar';

const OP_QUEUE_STATUSES = [
  'All',
  'Registered',
  'Waiting',
  'Called',
  'In Consultation',
  'Completed',
  'Referred',
];

const PRIORITY_DOT = {
  Urgent: 'bg-[#DC2626]',
  Emergency: 'bg-[#DC2626]',
  Priority: 'bg-[#EA580C]',
  Routine: 'bg-[#147F80]',
};

function computeArrivalAndWait(visit, idx) {
  if (visit.registeredAt && dayjs(visit.registeredAt).isValid()) {
    const start = dayjs(visit.registeredAt);
    const mins = Math.max(0, dayjs().diff(start, 'minute'));
    return {
      arrivalLabel: start.format('hh:mm A'),
      waitLabel: mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`,
    };
  }
  const baseMins = 9 * 60 + idx * 15;
  const hh = Math.floor(baseMins / 60);
  const mm = baseMins % 60;
  const arrival = dayjs().hour(hh).minute(mm).second(0);
  const estWait = visit.status === 'Completed' || visit.status === 'Referred' ? 'Done' : `${12 + idx * 7}m`;
  return {
    arrivalLabel: arrival.format('hh:mm A'),
    waitLabel: estWait,
  };
}

/**
 * Live Outpatient Queue Management workspace supporting Call Next, Call Patient,
 * Start Consultation, Complete Consultation, Transfer Doctor, and Refer Patient.
 */
export default function OPQueueTab({
  opVisits = [],
  doctors = [],
  departments = [],
  getPatientById,
  getDoctorById,
  onCallNext,
  onUpdateVisit,
  onOpenConsultation,
  onReferVisit,
  onGoToRegistration,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  const [transferTarget, setTransferTarget] = useState(null);
  const [transferDoctorId, setTransferDoctorId] = useState('');
  const [referTarget, setReferTarget] = useState(null);
  const [referDept, setReferDept] = useState('');
  const [referReason, setReferReason] = useState('');

  const enrichedQueue = useMemo(() => {
    return opVisits.map((v, idx) => {
      const timing = computeArrivalAndWait(v, idx);
      return {
        ...v,
        queueNumber: v.queueNumber || `Q-${String(idx + 1).padStart(2, '0')}`,
        priority: v.priority || 'Routine',
        arrivalLabel: timing.arrivalLabel,
        waitLabel: timing.waitLabel,
      };
    });
  }, [opVisits]);

  const filteredQueue = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedQueue.filter((v) => {
      const pat = getPatientById(v.patientId);
      const doc = getDoctorById(v.doctorId);
      const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
      const matchesDept = deptFilter === 'All' || v.department === deptFilter;
      const matchesSearch =
        !q ||
        v.queueNumber.toLowerCase().includes(q) ||
        v.opNumber.toLowerCase().includes(q) ||
        v.patientId.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        (doc?.name || '').toLowerCase().includes(q);
      return matchesStatus && matchesDept && matchesSearch;
    });
  }, [enrichedQueue, search, statusFilter, deptFilter, getPatientById, getDoctorById]);

  const nextWaitingCount = enrichedQueue.filter(
    (v) => v.status === 'Waiting' || v.status === 'Registered'
  ).length;

  const openTransfer = (v) => {
    setTransferTarget(v);
    setTransferDoctorId(v.doctorId || doctors[0]?.id || '');
  };

  const openRefer = (v) => {
    setReferTarget(v);
    setReferDept(departments.find((d) => d.name !== v.department)?.name || 'Cardiology');
    setReferReason('');
  };

  const handleConfirmTransfer = (e) => {
    e.preventDefault();
    if (!transferTarget || !transferDoctorId) return;
    const doc = doctors.find((d) => d.id === transferDoctorId);
    onUpdateVisit(transferTarget.id, {
      doctorId: transferDoctorId,
      department: doc?.department || transferTarget.department,
    });
    setTransferTarget(null);
  };

  const handleConfirmRefer = (e) => {
    e.preventDefault();
    if (!referTarget) return;
    onReferVisit(referTarget, {
      toDepartment: referDept,
      reason: referReason.trim() || 'Specialist consultation required',
    });
    setReferTarget(null);
  };

  return (
    <div className="space-y-4">
      {/* Queue Controls & Next Patient Call */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
            Live Outpatient Consultation Queue
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Track arrival durations, manage priority patients, call next tokens, and route straight into clinical consultations.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="primary"
            icon={Volume2}
            disabled={nextWaitingCount === 0}
            onClick={onCallNext}
          >
            Call Next Patient ({nextWaitingCount})
          </Button>
        </div>
      </div>

      {/* Status Filter Pills + Search */}
      <OperationsFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search queue #, OP token, patient name/ID, or physician..."
        matchingCount={filteredQueue.length}
        totalCount={enrichedQueue.length}
        hasActiveFilters={Boolean(search) || statusFilter !== 'All' || deptFilter !== 'All'}
        onReset={() => {
          setSearch('');
          setStatusFilter('All');
          setDeptFilter('All');
        }}
      >
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter queue by status"
          className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
        >
          {OP_QUEUE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === 'All' ? 'All Queue Statuses' : s}
            </option>
          ))}
        </select>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label="Filter queue by department"
          className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
        >
          <option value="All">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>
      </OperationsFilterBar>

      {/* Queue Table */}
      {filteredQueue.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E5EDF1] p-8">
          <EmptyState
            title="No patients matching queue criteria"
            description="Adjust queue status filters or register a walk-in patient to populate the outpatient queue."
            actionLabel="Register Patient"
            onAction={onGoToRegistration}
          />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5EDF1] bg-[#FAFBFC] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  <th className="py-2.5 px-4">Queue #</th>
                  <th className="py-2.5 px-4">Patient</th>
                  <th className="py-2.5 px-4">Doctor &amp; Dept</th>
                  <th className="py-2.5 px-4">Arrival &amp; Wait</th>
                  <th className="py-2.5 px-4">Priority</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-5 text-right">Queue Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F7] text-xs">
                {filteredQueue.map((visit) => {
                  const pat = getPatientById(visit.patientId);
                  const doc = getDoctorById(visit.doctorId);
                  const isClosed = visit.status === 'Completed' || visit.status === 'Referred';
                  return (
                    <tr
                      key={visit.id}
                      className={`hover:bg-[#FAFBFC] transition-colors ${
                        isClosed ? 'opacity-75' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-mono text-xs font-semibold bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1] px-2 py-0.5 rounded tabular-nums">
                          {visit.queueNumber}
                        </span>
                        <p className="font-mono text-[10.5px] text-[#64748B] mt-0.5">
                          {visit.opNumber}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5 min-w-[165px]">
                          <Avatar name={pat?.fullName || visit.patientId} src={pat?.photo} size="xs" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#172B3A] truncate">
                              {pat?.fullName || visit.patientId}
                            </p>
                            <p className="text-[11px] font-mono text-[#64748B]">
                              {visit.patientId} &middot; {visit.visitType || 'Walk-in'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#172B3A]">
                          {doc?.name || visit.doctorId}
                        </p>
                        <p className="text-[11px] text-[#147F80]">{visit.department}</p>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                        <p className="font-medium text-[#172B3A]">{visit.arrivalLabel}</p>
                        <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-[#94A3B8]" />
                          Wait: {visit.waitLabel}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#172B3A]">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              PRIORITY_DOT[visit.priority] || PRIORITY_DOT.Routine
                            }`}
                          />
                          {visit.priority}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <Badge status={visit.status} />
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {(visit.status === 'Registered' || visit.status === 'Waiting') && (
                            <Button
                              size="xs"
                              variant="secondary"
                              icon={BellRing}
                              onClick={() => onUpdateVisit(visit.id, { status: 'Called' })}
                            >
                              Call
                            </Button>
                          )}

                          {visit.status !== 'Completed' && visit.status !== 'Referred' && (
                            <Button
                              size="xs"
                              variant="primary"
                              icon={Play}
                              onClick={() => onOpenConsultation(visit)}
                            >
                              {visit.status === 'In Consultation' ? 'Resume' : 'Start Consult'}
                            </Button>
                          )}

                          {visit.status === 'In Consultation' && (
                            <button
                              type="button"
                              onClick={() => onUpdateVisit(visit.id, { status: 'Completed' })}
                              title="Complete Consultation"
                              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#16A37A] hover:bg-[#ECFDF5]"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}

                          {!isClosed && (
                            <>
                              <button
                                type="button"
                                onClick={() => openTransfer(visit)}
                                title="Transfer to Another Doctor"
                                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
                              >
                                <ArrowLeftRight className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openRefer(visit)}
                                title="Mark as Referred"
                                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#4285C5] hover:bg-[#EFF6FF]"
                              >
                                <Send className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transfer Doctor Modal */}
      <Modal
        isOpen={Boolean(transferTarget)}
        onClose={() => setTransferTarget(null)}
        title={`Transfer OP Patient · ${transferTarget?.opNumber || ''}`}
        subtitle="Reassign to another physician across any active outpatient clinic."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setTransferTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" form="op-transfer-form" size="sm">
              Transfer Patient
            </Button>
          </>
        }
      >
        <form id="op-transfer-form" onSubmit={handleConfirmTransfer} className="space-y-3">
          <label className="block text-xs font-semibold text-[#172B3A]">
            Destination Physician *
          </label>
          <select
            value={transferDoctorId}
            onChange={(e) => setTransferDoctorId(e.target.value)}
            className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
          >
            {doctors
              .filter((d) => d.status !== 'On Leave')
              .map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.department})
                </option>
              ))}
          </select>
        </form>
      </Modal>

      {/* Mark Referred Modal */}
      <Modal
        isOpen={Boolean(referTarget)}
        onClose={() => setReferTarget(null)}
        title={`Refer Outpatient · ${referTarget?.opNumber || ''}`}
        subtitle="Logs a specialist referral and updates queue status to Referred."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setReferTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" form="op-refer-form" size="sm">
              Confirm Referral
            </Button>
          </>
        }
      >
        <form id="op-refer-form" onSubmit={handleConfirmRefer} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
              Target Department *
            </label>
            <select
              value={referDept}
              onChange={(e) => setReferDept(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
              Referral Reason *
            </label>
            <textarea
              rows={2}
              value={referReason}
              onChange={(e) => setReferReason(e.target.value)}
              placeholder="Reason for specialist transfer or diagnostic escalation..."
              className="w-full px-3 py-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
