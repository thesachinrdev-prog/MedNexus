import React, { useEffect, useState } from 'react';
import {
  Check,
  Play,
  AlertTriangle,
  CheckCircle2,
  UserCheck,
  MessageSquarePlus,
  SlidersHorizontal,
} from 'lucide-react';
import Button from '../../../../components/common/Button';
import ConfirmDialog from '../../../../components/common/ConfirmDialog';
import { ALERT_PRIORITIES } from './alertConstants';

const RESOLUTION_SUMMARIES = [
  'Patient clinical condition stabilized',
  'Diagnostic / laboratory issue addressed with physician',
  'Medication / allergy protocol reconciled',
  'Transferred to Intensive Care / Higher Acuity',
  'Emergency clinical review completed',
  'Monitoring protocol completed without incident',
];

/**
 * Contextual Clinical Response Management workflow supporting:
 * - Acknowledge (records staff + timestamp, does NOT happen on view)
 * - Start Clinical Review (IN PROGRESS)
 * - Assign / Reassign Physician
 * - Update Priority
 * - Add Response Note
 * - Escalate (with confirmation)
 * - Resolve (requires summary + resolution notes + confirmation)
 */
export default function AlertResponseActions({
  alert,
  doctors = [],
  actorName = 'Dr. S. Venkatesh',
  actorRole = 'Administrator',
  canAssignDoctor = true,
  canChangePriority = true,
  canEscalate = true,
  onAcknowledge,
  onStartReview,
  onAssignDoctor,
  onAddNote,
  onUpdatePriority,
  onEscalate,
  onResolve,
}) {
  const [selectedDoctorId, setSelectedDoctorId] = useState(alert?.assignedDoctorId || '');
  const [selectedPriority, setSelectedPriority] = useState(alert?.priority || 'HIGH');
  const [priorityReason, setPriorityReason] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [escalateOpen, setEscalateOpen] = useState(false);
  const [escalateReason, setEscalateReason] = useState('');
  const [confirmEscalate, setConfirmEscalate] = useState(false);

  const [resolveOpen, setResolveOpen] = useState(false);
  const [resolutionSummary, setResolutionSummary] = useState(RESOLUTION_SUMMARIES[0]);
  const [customSummary, setCustomSummary] = useState('');
  const [resolutionNote, setResolutionNote] = useState('');
  const [resolveError, setResolveError] = useState('');
  const [confirmResolve, setConfirmResolve] = useState(false);

  useEffect(() => {
    setSelectedDoctorId(alert?.assignedDoctorId || '');
    setSelectedPriority(alert?.priority || 'HIGH');
    setPriorityReason('');
    setNoteInput('');
    setEscalateOpen(false);
    setEscalateReason('');
    setResolveOpen(false);
    setResolutionSummary(RESOLUTION_SUMMARIES[0]);
    setCustomSummary('');
    setResolutionNote('');
    setResolveError('');
  }, [alert?.id]);

  if (!alert) return null;

  const isResolved = alert.status === 'RESOLVED';
  const canAck = alert.status === 'NEW' || alert.status === 'ESCALATED';
  const canStartProgress =
    alert.status === 'ACKNOWLEDGED' || alert.status === 'ESCALATED';

  const finalSummary =
    resolutionSummary === 'Other' ? customSummary.trim() : resolutionSummary;

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onAddNote?.(alert.id, noteInput.trim());
    setNoteInput('');
  };

  const handlePrioritySave = () => {
    if (!selectedPriority || selectedPriority === alert.priority) return;
    onUpdatePriority?.(alert.id, selectedPriority, priorityReason.trim());
    setPriorityReason('');
  };

  const handleRequestResolve = (e) => {
    e.preventDefault();
    if (!finalSummary) {
      setResolveError('Select or enter a resolution summary.');
      return;
    }
    if (!resolutionNote.trim()) {
      setResolveError('Clinical resolution notes are required before resolving an alert.');
      return;
    }
    setResolveError('');
    setConfirmResolve(true);
  };

  if (isResolved) {
    return (
      <section className="space-y-2.5">
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
          Resolution Summary
        </h4>
        <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/60 p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 text-[#16A37A] font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>{alert.resolutionSummary || 'Clinical Review Completed'}</span>
          </div>
          {alert.resolutionNotes && (
            <p className="text-[#172B3A] leading-relaxed">{alert.resolutionNotes}</p>
          )}
          <p className="text-[11px] text-[#64748B]">
            Resolved by <span className="font-medium text-[#172B3A]">{alert.resolvedBy || 'Clinical Staff'}</span>
            {alert.resolvedAt ? ` · ${new Date(alert.resolvedAt).toLocaleString('en-IN')}` : ''}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
          Response Management
        </h4>
        <span className="text-[11px] text-[#64748B]">
          Acting as <strong className="text-[#172B3A]">{actorName}</strong> ({actorRole})
        </span>
      </div>

      {/* Primary Lifecycle Action Row */}
      <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFCFD] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {canAck && (
            <Button
              variant="primary"
              size="sm"
              icon={Check}
              onClick={() => onAcknowledge?.(alert.id)}
            >
              Acknowledge Alert
            </Button>
          )}

          {canStartProgress && (
            <Button
              variant="secondary"
              size="sm"
              icon={Play}
              onClick={() => onStartReview?.(alert.id)}
            >
              Start Review
            </Button>
          )}

          {canEscalate && (
            <Button
              variant="secondary"
              size="sm"
              icon={AlertTriangle}
              onClick={() => {
                setEscalateOpen((v) => !v);
                setResolveOpen(false);
              }}
              className="text-[#B45309] border-[#FDE68A] hover:bg-[#FFFBEB]"
            >
              Escalate Alert
            </Button>
          )}

          <Button
            variant="secondary"
            size="sm"
            icon={CheckCircle2}
            onClick={() => {
              setResolveOpen((v) => !v);
              setEscalateOpen(false);
            }}
            className="text-[#16A37A] border-[#A7F3D0] hover:bg-[#ECFDF5]"
          >
            Resolve Alert
          </Button>
        </div>

        {/* Escalation Sub-panel */}
        {escalateOpen && (
          <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2]/60 p-3 space-y-2.5">
            <p className="text-xs font-semibold text-[#991B1B]">
              Escalate Alert Priority / Command Attention
            </p>
            <textarea
              rows={2}
              value={escalateReason}
              onChange={(e) => setEscalateReason(e.target.value)}
              placeholder="Document escalation reason (e.g., No physician response within SLA, vitals worsening)..."
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#FECACA] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#DC2626]"
            />
            <div className="flex items-center justify-end gap-2">
              <Button variant="ghost" size="xs" onClick={() => setEscalateOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                size="xs"
                onClick={() => setConfirmEscalate(true)}
              >
                Confirm Escalation
              </Button>
            </div>
          </div>
        )}

        {/* Resolution Sub-panel (Mandatory Summary + Notes) */}
        {resolveOpen && (
          <form
            onSubmit={handleRequestResolve}
            className="rounded-lg border border-[#A7F3D0] bg-white p-3.5 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#172B3A]">
                Complete Clinical Alert Resolution
              </p>
              <span className="text-[10.5px] text-[#64748B]">Moves alert to Resolved History</span>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Resolution Summary *
              </label>
              <select
                value={resolutionSummary}
                onChange={(e) => setResolutionSummary(e.target.value)}
                className="w-full h-8 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                {RESOLUTION_SUMMARIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
                <option value="Other">Custom Resolution Summary...</option>
              </select>
            </div>

            {resolutionSummary === 'Other' && (
              <input
                type="text"
                value={customSummary}
                onChange={(e) => setCustomSummary(e.target.value)}
                placeholder="Enter concise resolution summary..."
                className="w-full h-8 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              />
            )}

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Clinical Resolution Notes *
              </label>
              <textarea
                rows={3}
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                placeholder="Document actions completed, clinical reassessment outcome, and follow-up instructions..."
                className="w-full px-2.5 py-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              />
            </div>

            {resolveError && (
              <p className="text-[11px] font-medium text-[#DC2626]">{resolveError}</p>
            )}

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-[#64748B]">
                Signer: <strong className="text-[#172B3A]">{actorName}</strong>
              </span>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="xs" onClick={() => setResolveOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="xs">
                  Review &amp; Resolve
                </Button>
              </div>
            </div>
          </form>
        )}

        {/* Assign / Reassign Physician + Priority Adjustment */}
        {(canAssignDoctor || canChangePriority) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 border-t border-[#E5EDF1]">
            {canAssignDoctor && (
              <div className="space-y-1">
                <label className="flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <UserCheck className="w-3 h-3 text-[#147F80]" />
                  {alert.assignedDoctorId ? 'Reassign Physician' : 'Assign Physician'}
                </label>
                <div className="flex items-center gap-1.5">
                  <select
                    value={selectedDoctorId}
                    onChange={(e) => setSelectedDoctorId(e.target.value)}
                    className="flex-1 min-w-0 h-8 px-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
                  >
                    <option value="">Select Physician...</option>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.department})
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="secondary"
                    size="xs"
                    disabled={!selectedDoctorId || selectedDoctorId === alert.assignedDoctorId}
                    onClick={() => onAssignDoctor?.(alert.id, selectedDoctorId)}
                  >
                    {alert.assignedDoctorId ? 'Reassign' : 'Assign'}
                  </Button>
                </div>
              </div>
            )}

            {canChangePriority && (
              <div className="space-y-1">
                <label className="flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <SlidersHorizontal className="w-3 h-3 text-[#147F80]" />
                  Adjust Priority
                </label>
                <div className="flex items-center gap-1.5">
                  <select
                    value={selectedPriority}
                    onChange={(e) => setSelectedPriority(e.target.value)}
                    className="flex-1 min-w-0 h-8 px-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
                  >
                    {ALERT_PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="secondary"
                    size="xs"
                    disabled={selectedPriority === alert.priority}
                    onClick={handlePrioritySave}
                  >
                    Update
                  </Button>
                </div>
                {selectedPriority !== alert.priority && (
                  <input
                    type="text"
                    value={priorityReason}
                    onChange={(e) => setPriorityReason(e.target.value)}
                    placeholder="Reason for priority change (optional)..."
                    className="w-full h-7 px-2 text-[11px] bg-white border border-[#E5EDF1] rounded text-[#172B3A] focus:outline-none focus:border-[#147F80]"
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* Add Response Note */}
        <form onSubmit={handleSaveNote} className="space-y-1.5 pt-1 border-t border-[#E5EDF1]">
          <label className="flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
            <MessageSquarePlus className="w-3 h-3 text-[#147F80]" />
            Add Response / Progress Note
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Record vitals check, physician communication, or bedside observation..."
              className="flex-1 h-8 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            />
            <Button type="submit" variant="secondary" size="xs" disabled={!noteInput.trim()}>
              Save Note
            </Button>
          </div>
        </form>
      </div>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={confirmEscalate}
        onClose={() => setConfirmEscalate(false)}
        onConfirm={() => {
          onEscalate?.(alert.id, escalateReason.trim());
          setEscalateOpen(false);
          setEscalateReason('');
        }}
        title="Confirm Alert Escalation"
        message={`Escalate ${alert.id} (${alert.patientName}) to Escalation Level ${(alert.escalationLevel || 0) + 1} and notify on-call clinical leadership?`}
        confirmLabel="Escalate Alert"
        variant="warning"
      />

      <ConfirmDialog
        isOpen={confirmResolve}
        onClose={() => setConfirmResolve(false)}
        onConfirm={() => {
          onResolve?.(alert.id, finalSummary, resolutionNote.trim());
          setResolveOpen(false);
        }}
        title="Confirm Clinical Alert Resolution"
        message={`Mark ${alert.id} (${alert.patientName}) as RESOLVED with summary "${finalSummary}"? Resolved alerts remain preserved in audit history.`}
        confirmLabel="Confirm & Resolve"
        variant="primary"
      />
    </section>
  );
}
