import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Wrench,
  Plus,
  CheckCircle2,
  Play,
  ClipboardCheck,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import {
  HOUSEKEEPING_STAFF,
  MAINTENANCE_ENGINEERS,
} from '../../../data/mockBedWardData';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import { BedSurface, BedKpiCard } from '../components/BedWardUI';
import { formatDate } from '../../../utils/bedManagement';

export function CleaningManagementView() {
  const {
    beds,
    cleaningTasks,
    createCleaningTask,
    updateCleaningTaskStatus,
  } = useHospital();

  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const cleanableBeds = useMemo(
    () => beds.filter((b) => b.status !== 'Occupied'),
    [beds]
  );

  const [selBedId, setSelBedId] = useState(
    beds.find((b) => b.status === 'Cleaning')?.id || cleanableBeds[0]?.id || ''
  );
  const [staffName, setStaffName] = useState(HOUSEKEEPING_STAFF[0]);
  const [notes, setNotes] = useState('Terminal post-discharge sanitization & linen change');

  const stats = useMemo(() => {
    const bedsCleaning = beds.filter((b) => b.status === 'Cleaning').length;
    const pending = cleaningTasks.filter(
      (t) => t.status === 'Pending' || t.status === 'Assigned'
    ).length;
    const inProg = cleaningTasks.filter(
      (t) => t.status === 'In Progress' || t.status === 'Inspection Required'
    ).length;
    const completed = cleaningTasks.filter((t) => t.status === 'Completed').length;
    return { bedsCleaning, pending, inProg, completed };
  }, [beds, cleaningTasks]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return cleaningTasks;
    return cleaningTasks.filter((t) => t.status === statusFilter);
  }, [cleaningTasks, statusFilter]);

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Task ID',
        sortable: true,
        render: (r) => (
          <div>
            <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>
            <p className="text-[11px] font-mono text-[#147F80]">{r.bedNumber}</p>
          </div>
        ),
      },
      {
        key: 'ward',
        label: 'Ward & Room',
        render: (r) => (
          <div>
            <p className="text-xs font-medium text-[#172B3A]">{r.ward}</p>
            <p className="text-[11px] text-[#64748B]">Rm {r.roomNumber}</p>
          </div>
        ),
      },
      {
        key: 'assignedTo',
        label: 'Housekeeping Staff',
        render: (r) => (
          <select
            value={r.assignedTo}
            disabled={r.status === 'Completed'}
            onChange={(e) =>
              updateCleaningTaskStatus(r.id, r.status === 'Pending' ? 'Assigned' : r.status, {
                assignedTo: e.target.value,
              })
            }
            aria-label={`Assign housekeeping staff for ${r.id}`}
            className="h-8 px-2 text-xs bg-white border border-[#E5EDF1] rounded-[8px] text-[#172B3A] disabled:bg-[#F7F9FA]"
          >
            {HOUSEKEEPING_STAFF.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        ),
      },
      {
        key: 'timestamps',
        label: 'Timing',
        render: (r) => (
          <div className="text-[11px] text-[#64748B] tabular-nums">
            <p>Req: {r.requestedAt || '—'}</p>
            {r.completedAt ? <p className="text-[#16A37A]">Done: {r.completedAt}</p> : r.startedAt ? <p>Start: {r.startedAt}</p> : null}
          </div>
        ),
      },
      {
        key: 'notes',
        label: 'Checklist Notes',
        render: (r) => <span className="text-xs text-[#64748B]">{r.notes}</span>,
      },
      {
        key: 'status',
        label: 'Status',
        render: (r) => <Badge status={r.status} />,
      },
      {
        key: 'actions',
        label: 'Workflow',
        align: 'right',
        render: (r) => (
          <div className="inline-flex items-center justify-end gap-1">
            {(r.status === 'Pending' || r.status === 'Assigned') && (
              <button
                type="button"
                onClick={() => updateCleaningTaskStatus(r.id, 'In Progress')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[#EFF6FF] border border-[#BFDBFE] text-[11px] font-semibold text-[#3B82F6]"
              >
                <Play className="w-3 h-3" />
                Start
              </button>
            )}
            {r.status === 'In Progress' && (
              <button
                type="button"
                onClick={() => updateCleaningTaskStatus(r.id, 'Inspection Required')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[#FFFBEB] border border-[#FDE68A] text-[11px] font-semibold text-[#D99A35]"
              >
                <ClipboardCheck className="w-3 h-3" />
                Inspect
              </button>
            )}
            {r.status !== 'Completed' && (
              <button
                type="button"
                onClick={() => updateCleaningTaskStatus(r.id, 'Completed')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[#16A37A] hover:bg-[#138A66] text-[11px] font-semibold text-white"
              >
                <CheckCircle2 className="w-3 h-3" />
                Mark Ready
              </button>
            )}
          </div>
        ),
      },
    ],
    [updateCleaningTaskStatus]
  );

  const handleCreate = (e) => {
    e.preventDefault();
    if (!selBedId) return;
    createCleaningTask({
      bedId: selBedId,
      assignedTo: staffName,
      notes: notes.trim() || 'Standard turnover sanitization',
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#172B3A]">
            Bed Cleaning &amp; Housekeeping Control
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Coordinate turnover sanitization. Beds discharged or vacated remain locked until housekeeping marks cleaning Completed.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelBedId(
              beds.find((b) => b.status === 'Cleaning')?.id || cleanableBeds[0]?.id || ''
            );
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          New Cleaning Task
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <BedKpiCard label="Beds in Cleaning" value={stats.bedsCleaning} icon={Sparkles} tone="blue" sublabel="Awaiting clearance" />
        <BedKpiCard label="Queued / Assigned" value={stats.pending} icon={Sparkles} tone="amber" sublabel="Pending housekeeping start" />
        <BedKpiCard label="In Progress / Inspect" value={stats.inProg} icon={ClipboardCheck} tone="teal" sublabel="Active sanitization" />
        <BedKpiCard label="Completed Cleanings" value={stats.completed} icon={CheckCircle2} tone="emerald" sublabel="Cleared to Available pool" />
      </div>

      <BedSurface noPadding>
        <div className="p-4 border-b border-[#E5EDF1] flex flex-wrap gap-1.5">
          {['All', 'Pending', 'Assigned', 'In Progress', 'Inspection Required', 'Completed'].map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-medium border transition-colors ${
                  statusFilter === st
                    ? 'bg-[#147F80] text-white border-[#147F80]'
                    : 'bg-[#F7F9FA] text-[#64748B] border-[#E5EDF1]'
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>
        <div className="p-4">
          <DataTable columns={columns} data={filtered} pageSize={8} />
        </div>
      </BedSurface>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Bed Cleaning Task"
        subtitle="Moves non-occupied bed into Cleaning workflow until turnover sanitization completes."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Select Bed *</label>
            <select
              value={selBedId}
              onChange={(e) => setSelBedId(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
            >
              {cleanableBeds.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.bedNumber} · {b.ward} (Currently: {b.status})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Assign Staff *</label>
            <select
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
            >
              {HOUSEKEEPING_STAFF.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Sanitization Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-[10px] border border-[#E5EDF1] text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-[10px] bg-[#147F80] text-white text-xs font-semibold"
            >
              Assign Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function MaintenanceRequestsView() {
  const {
    beds,
    maintenanceRequests,
    reportMaintenanceRequest,
    updateMaintenanceRequestStatus,
  } = useHospital();

  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const serviceableBeds = useMemo(
    () => beds.filter((b) => b.status !== 'Occupied'),
    [beds]
  );

  const [bedId, setBedId] = useState(serviceableBeds[0]?.id || '');
  const [issue, setIssue] = useState('');
  const [priority, setPriority] = useState('High');
  const [engineer, setEngineer] = useState(MAINTENANCE_ENGINEERS[0]);

  const stats = useMemo(() => {
    const outOfService = beds.filter((b) => b.status === 'Maintenance').length;
    const open = maintenanceRequests.filter((r) => r.status !== 'Completed').length;
    const resolved = maintenanceRequests.filter((r) => r.status === 'Completed').length;
    return { outOfService, open, resolved };
  }, [beds, maintenanceRequests]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return maintenanceRequests;
    return maintenanceRequests.filter((r) => r.status === statusFilter);
  }, [maintenanceRequests, statusFilter]);

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Request ID',
        sortable: true,
        render: (r) => (
          <div>
            <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>
            <p className="text-[11px] font-mono text-[#DC5555]">{r.bedNumber}</p>
          </div>
        ),
      },
      {
        key: 'issue',
        label: 'Fault Description & Ward',
        render: (r) => (
          <div>
            <p className="text-xs font-semibold text-[#172B3A]">{r.issue}</p>
            <p className="text-[11px] text-[#64748B]">
              {r.ward} · {r.notes || 'Pending field check'}
            </p>
          </div>
        ),
      },
      {
        key: 'assignedStaff',
        label: 'Assigned Technician',
        render: (r) => (
          <select
            value={r.assignedStaff}
            disabled={r.status === 'Completed'}
            onChange={(e) =>
              updateMaintenanceRequestStatus(r.id, r.status, {
                assignedStaff: e.target.value,
              })
            }
            aria-label={`Assign engineer for ${r.id}`}
            className="h-8 px-2 text-xs bg-white border border-[#E5EDF1] rounded-[8px] disabled:bg-[#F7F9FA]"
          >
            {MAINTENANCE_ENGINEERS.map((eng) => (
              <option key={eng} value={eng}>
                {eng}
              </option>
            ))}
          </select>
        ),
      },
      { key: 'priority', label: 'Priority', render: (r) => <Badge status={r.priority} /> },
      {
        key: 'reportedDate',
        label: 'Reported',
        render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.reportedDate)}</span>,
      },
      { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
      {
        key: 'actions',
        label: 'Resolution',
        align: 'right',
        render: (r) => (
          <div className="inline-flex items-center justify-end gap-1">
            {r.status === 'Reported' && (
              <button
                type="button"
                onClick={() => updateMaintenanceRequestStatus(r.id, 'Under Inspection')}
                className="px-2.5 py-1 rounded-[8px] bg-[#FFFBEB] border border-[#FDE68A] text-[11px] font-semibold text-[#D99A35]"
              >
                Inspect
              </button>
            )}
            {r.status === 'Under Inspection' && (
              <button
                type="button"
                onClick={() => updateMaintenanceRequestStatus(r.id, 'In Progress')}
                className="px-2.5 py-1 rounded-[8px] bg-[#EFF6FF] border border-[#BFDBFE] text-[11px] font-semibold text-[#3B82F6]"
              >
                Repair
              </button>
            )}
            {r.status !== 'Completed' && (
              <button
                type="button"
                onClick={() => updateMaintenanceRequestStatus(r.id, 'Completed')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[#16A37A] text-white text-[11px] font-semibold"
              >
                <CheckCircle2 className="w-3 h-3" />
                Return Available
              </button>
            )}
          </div>
        ),
      },
    ],
    [updateMaintenanceRequestStatus]
  );

  const handleReport = (e) => {
    e.preventDefault();
    if (!bedId || !issue.trim()) return;
    reportMaintenanceRequest({
      bedId,
      issue: issue.trim(),
      priority,
      assignedStaff: engineer,
      notes: 'Escalated via Bed Maintenance Desk.',
    });
    setIssue('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#172B3A]">
            Bed &amp; Equipment Maintenance Requests
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Track biomedical telemetry repairs, hydraulic bed servicing &amp; clearance back to Available inventory.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setBedId(serviceableBeds[0]?.id || '');
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Report Bed Issue
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <BedKpiCard label="Beds Under Maintenance" value={stats.outOfService} icon={Wrench} tone="danger" sublabel="Blocked from allocation" />
        <BedKpiCard label="Open Work Orders" value={stats.open} icon={Wrench} tone="amber" sublabel="Reported, Inspection, Repair" />
        <BedKpiCard label="Resolved Repairs" value={stats.resolved} icon={CheckCircle2} tone="emerald" sublabel="Returned to service" />
      </div>

      <BedSurface noPadding>
        <div className="p-4 border-b border-[#E5EDF1] flex flex-wrap gap-1.5">
          {['All', 'Reported', 'Under Inspection', 'In Progress', 'Completed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium border transition-colors ${
                statusFilter === st
                  ? 'bg-[#147F80] text-white border-[#147F80]'
                  : 'bg-[#F7F9FA] text-[#64748B] border-[#E5EDF1]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="p-4">
          <DataTable columns={columns} data={filtered} pageSize={8} />
        </div>
      </BedSurface>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Report Bed / Biomedical Maintenance"
        subtitle="Non-occupied bed immediately switches to Maintenance status until repairs complete."
      >
        <form onSubmit={handleReport} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Target Bed *</label>
            <select
              value={bedId}
              onChange={(e) => setBedId(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
            >
              {serviceableBeds.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.bedNumber} · {b.ward} ({b.status})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
              >
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Routine">Routine</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Assign Engineer</label>
              <select
                value={engineer}
                onChange={(e) => setEngineer(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
              >
                {MAINTENANCE_ENGINEERS.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Issue / Defect Description *</label>
            <textarea
              rows={2}
              required
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              placeholder="e.g., Central oxygen wall regulator pressure drop"
              className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-[10px] border border-[#E5EDF1] text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-[10px] bg-[#147F80] text-white text-xs font-semibold"
            >
              Log Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
