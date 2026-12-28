import React from 'react';
import dayjs from 'dayjs';
import { Clock, Stethoscope, Building2, ShieldAlert } from 'lucide-react';
import { AdminDrawer } from '../AdminUI';
import Badge from '../../../../components/common/Badge';
import PatientClinicalContext from './PatientClinicalContext';
import AlertResponseActions from './AlertResponseActions';
import AlertTimeline from './AlertTimeline';
import { PRIORITY_META } from './alertConstants';
import { formatTimeAgo } from './alertHelpers';

/**
 * Right-side contextual Clinical Alert Details drawer keeping the alert queue visible behind.
 * Opening/inspecting an alert never automatically acknowledges it.
 */
export default function AlertDetailDrawer({
  alert,
  isOpen,
  onClose,
  doctors = [],
  labRequests = [],
  prescriptions = [],
  actorName,
  actorRole,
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
  if (!alert) return null;

  const meta = PRIORITY_META[alert.priority] || PRIORITY_META.HIGH;
  const createdTs = dayjs(alert.createdAt);

  return (
    <AdminDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={`${alert.patientName} · ${alert.id}`}
      subtitle={`${alert.category} · ${alert.department}`}
      badge={<Badge status={alert.status} />}
      widthClass="max-w-[590px]"
    >
      <div className="space-y-6">
        {/* Section A — Alert Summary */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
              Alert Summary
            </h4>
            <div className="flex items-center gap-1.5 flex-wrap">
              <Badge status={alert.priority} />
              {alert.escalationLevel > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
                  <ShieldAlert className="w-3 h-3" />
                  Escalation L{alert.escalationLevel}
                </span>
              )}
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 space-y-2 ${meta.borderCls} ${
              alert.status === 'RESOLVED' ? 'bg-[#FAFCFD]' : 'bg-white'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {alert.category}
                </p>
                <h3 className="text-[15px] font-semibold text-[#172B3A] mt-0.5 leading-snug">
                  {alert.title}
                </h3>
              </div>
              {alert.isOverdue && alert.status !== 'RESOLVED' && (
                <span className="px-2 py-0.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[10.5px] font-semibold shrink-0 tabular-nums">
                  Overdue +{alert.overdueMinutes}m
                </span>
              )}
            </div>

            <p className="text-xs text-[#334758] leading-relaxed">{alert.description}</p>

            <div className="pt-2 border-t border-[#E5EDF1] grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px] text-[#64748B]">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#147F80] shrink-0" />
                <span>
                  Triggered:{' '}
                  <strong className="text-[#172B3A]">
                    {createdTs.isValid() ? createdTs.format('DD MMM YYYY · HH:mm') : '—'}
                  </strong>{' '}
                  ({formatTimeAgo(alert.createdAt)})
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#147F80] shrink-0" />
                <span className="truncate">
                  {alert.department} · {alert.wardBed}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Section B — Patient Clinical Context */}
        <PatientClinicalContext
          alert={alert}
          labRequests={labRequests}
          prescriptions={prescriptions}
        />

        {/* Section C — Assignment Details */}
        <section className="space-y-2.5">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
            Assignment Details
          </h4>
          <div className="rounded-xl border border-[#E5EDF1] bg-white p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
                  <Stethoscope className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#172B3A] truncate">
                    {alert.doctorName}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate">
                    {alert.doctor
                      ? `${alert.doctor.specialization} · ${alert.doctor.department}`
                      : 'Awaiting physician assignment'}
                  </p>
                </div>
              </div>

              {alert.acknowledgedBy && (
                <div className="text-right shrink-0">
                  <p className="text-[10.5px] font-medium text-[#16A37A]">Acknowledged</p>
                  <p className="text-[11px] text-[#64748B] truncate max-w-[160px]">
                    {alert.acknowledgedBy}
                  </p>
                </div>
              )}
            </div>

            {alert.reassignmentHistory?.length > 1 && (
              <div className="pt-2 border-t border-[#F1F5F7] space-y-1">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Reassignment Log
                </p>
                {alert.reassignmentHistory.map((ev, i) => (
                  <p key={`${ev.timestamp}-${i}`} className="text-[11px] text-[#475569]">
                    <span className="font-mono text-[#64748B]">
                      {dayjs(ev.timestamp).isValid() ? dayjs(ev.timestamp).format('DD MMM HH:mm') : '—'}
                    </span>{' '}
                    · {ev.note || ev.status} ({ev.by})
                  </p>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Section D — Response Management */}
        <AlertResponseActions
          alert={alert}
          doctors={doctors}
          actorName={actorName}
          actorRole={actorRole}
          canAssignDoctor={canAssignDoctor}
          canChangePriority={canChangePriority}
          canEscalate={canEscalate}
          onAcknowledge={onAcknowledge}
          onStartReview={onStartReview}
          onAssignDoctor={onAssignDoctor}
          onAddNote={onAddNote}
          onUpdatePriority={onUpdatePriority}
          onEscalate={onEscalate}
          onResolve={onResolve}
        />

        {/* Section E — Chronological Timeline */}
        <AlertTimeline history={alert.auditHistory} />
      </div>
    </AdminDrawer>
  );
}
