import React from 'react';
import EmptyState from '../../../../components/common/EmptyState';
import AlertQueueItem from './AlertQueueItem';

/**
 * Centerpiece Clinical Alert Queue organized by clinical severity and status.
 */
export default function AlertQueue({
  alerts = [],
  selectedAlertId,
  onSelectAlert,
  onAcknowledge,
  onStartReview,
  onAssignDoctor,
  onEscalate,
  onResolve,
  onClearFilters,
}) {
  if (alerts.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-6">
        <EmptyState
          title="No matching clinical alerts"
          description="Clear active severity, department, physician, or search filters to view the alert queue."
          actionLabel="Clear Filters"
          onAction={onClearFilters}
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-visible">
      <div className="hidden xl:grid xl:grid-cols-12 gap-4 px-5 py-2.5 border-b border-[#E5EDF1] bg-[#F7F9FA] rounded-t-xl text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
        <div className="col-span-4">Patient Identity &amp; Bed Location</div>
        <div className="col-span-4">Clinical Alert &amp; Priority</div>
        <div className="col-span-4 text-right">Physician, Status &amp; Response</div>
      </div>

      <div className="divide-y divide-[#F1F5F7]">
        {alerts.map((alert) => (
          <AlertQueueItem
            key={alert.id}
            alert={alert}
            isSelected={alert.id === selectedAlertId}
            onSelect={onSelectAlert}
            onAcknowledge={onAcknowledge}
            onStartReview={onStartReview}
            onAssignDoctor={onAssignDoctor}
            onEscalate={onEscalate}
            onResolve={onResolve}
          />
        ))}
      </div>
    </div>
  );
}
