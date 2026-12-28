import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
  Stethoscope,
  Check,
  Eye,
} from 'lucide-react';
import Button from '../../../../components/common/Button';
import Badge from '../../../../components/common/Badge';
import Avatar from '../../../../components/common/Avatar';
import EmptyState from '../../../../components/common/EmptyState';
import { ALERT_PRIORITIES, DEFAULT_ESCALATION_POLICY, PRIORITY_META } from './alertConstants';
import { formatTimeAgo } from './alertHelpers';

/**
 * Escalation Centre showing unacknowledged Critical alerts, SLA-breached overdue alerts,
 * escalated alerts with history, and per-priority escalation SLA configuration.
 */
export default function EscalationCentre({
  alerts = [],
  escalationPolicy = DEFAULT_ESCALATION_POLICY,
  onSavePolicy,
  onRunSlaCheck,
  onSelectAlert,
  onAcknowledge,
  onAssignDoctor,
  onEscalate,
}) {
  const [policyDraft, setPolicyDraft] = useState(escalationPolicy);
  const [policySaved, setPolicySaved] = useState(false);

  useEffect(() => {
    setPolicyDraft(escalationPolicy);
  }, [escalationPolicy]);

  const unacknowledgedCritical = alerts.filter(
    (a) =>
      a.status !== 'RESOLVED' &&
      a.priority === 'CRITICAL' &&
      (a.status === 'NEW' || a.status === 'ESCALATED')
  );

  const overdueAlerts = alerts.filter(
    (a) => a.status !== 'RESOLVED' && a.isOverdue
  );

  const escalatedAlerts = alerts.filter(
    (a) => a.status === 'ESCALATED' || (a.status !== 'RESOLVED' && a.escalationLevel > 0)
  );

  const handleSavePolicy = (e) => {
    e.preventDefault();
    const cleaned = {
      CRITICAL: Math.max(1, Number(policyDraft.CRITICAL) || DEFAULT_ESCALATION_POLICY.CRITICAL),
      HIGH: Math.max(1, Number(policyDraft.HIGH) || DEFAULT_ESCALATION_POLICY.HIGH),
      MODERATE: Math.max(1, Number(policyDraft.MODERATE) || DEFAULT_ESCALATION_POLICY.MODERATE),
      ROUTINE: Math.max(1, Number(policyDraft.ROUTINE) || DEFAULT_ESCALATION_POLICY.ROUTINE),
    };
    onSavePolicy?.(cleaned);
    setPolicySaved(true);
    setTimeout(() => setPolicySaved(false), 2400);
  };

  const handleResetDefaults = () => {
    setPolicyDraft(DEFAULT_ESCALATION_POLICY);
    onSavePolicy?.(DEFAULT_ESCALATION_POLICY);
  };

  const renderSectionRow = (alert, highlightReason) => {
    const meta = PRIORITY_META[alert.priority] || PRIORITY_META.HIGH;
    return (
      <div
        key={`${highlightReason}-${alert.id}`}
        onClick={() => onSelectAlert?.(alert)}
        className="px-4 py-3.5 hover:bg-[#FAFCFD] transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-3 relative"
      >
        <span className={`absolute inset-y-0 left-0 w-[3px] ${meta.barCls}`} />

        <div className="flex items-start gap-3 min-w-0 flex-1 pl-1">
          <Avatar name={alert.patientName} src={alert.patientPhoto} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[13px] font-semibold text-[#172B3A]">
                {alert.patientName}
              </span>
              <span className="font-mono text-[10.5px] font-semibold text-[#147F80] bg-[#F0FDFA] border border-[#CCFBF1] px-1.5 rounded">
                {alert.patientId}
              </span>
              <Badge status={alert.priority} />
              <Badge status={alert.status} />
              {alert.escalationLevel > 0 && (
                <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
                  Level {alert.escalationLevel}
                </span>
              )}
            </div>

            <p className="text-xs font-semibold text-[#172B3A] mt-1 truncate">
              {alert.title}
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#64748B]">
              <span>{alert.wardBed}</span>
              <span className="inline-flex items-center gap-1">
                <Stethoscope className="w-3 h-3 text-[#147F80]" />
                {alert.doctorName}
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3 h-3" />
                {formatTimeAgo(alert.createdAt)} · SLA {alert.slaTargetMinutes}m
              </span>
              {alert.isOverdue && (
                <span className="font-semibold text-[#DC2626] tabular-nums">
                  +{alert.overdueMinutes}m overdue
                </span>
              )}
            </div>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {(alert.status === 'NEW' || alert.status === 'ESCALATED') && (
            <Button
              variant="primary"
              size="xs"
              icon={Check}
              onClick={() => onAcknowledge?.(alert.id)}
            >
              Acknowledge
            </Button>
          )}
          <Button
            variant="secondary"
            size="xs"
            onClick={() => onAssignDoctor?.(alert)}
          >
            Reassign MD
          </Button>
          <Button
            variant="secondary"
            size="xs"
            icon={AlertTriangle}
            onClick={() => onEscalate?.(alert)}
            className="text-[#B45309] border-[#FDE68A] hover:bg-[#FFFBEB]"
          >
            Escalate
          </Button>
          <Button
            variant="ghost"
            size="xs"
            icon={Eye}
            onClick={() => onSelectAlert?.(alert)}
          >
            Inspect
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Action & SLA Status Strip */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-[14.5px] font-semibold text-[#172B3A]">
            Escalation Monitoring &amp; Response SLA Watch
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Tracks unacknowledged critical alerts, SLA-breached queues, and multi-level clinical escalations without dropping unresolved records.
          </p>
        </div>
        <Button variant="primary" size="sm" icon={RefreshCw} onClick={onRunSlaCheck}>
          Run SLA Escalation Check
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 8 Cols: Operational Escalation Queues */}
        <div className="xl:col-span-8 space-y-5">
          {/* 1. Unacknowledged Critical Alerts */}
          <section className="bg-white rounded-xl border border-[#FECACA] overflow-hidden">
            <div className="px-4 py-3 bg-[#FEF2F2]/70 border-b border-[#FECACA] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
                <h4 className="text-[13px] font-semibold text-[#991B1B]">
                  Unacknowledged Critical Alerts ({unacknowledgedCritical.length})
                </h4>
              </div>
              <span className="text-[11px] font-medium text-[#B91C1C]">
                Immediate attention required
              </span>
            </div>
            {unacknowledgedCritical.length === 0 ? (
              <div className="p-5 text-xs text-[#64748B]">
                All active critical clinical alerts have been acknowledged.
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F7]">
                {unacknowledgedCritical.map((a) => renderSectionRow(a, 'crit'))}
              </div>
            )}
          </section>

          {/* 2. SLA-Overdue Unresolved Alerts */}
          <section className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
            <div className="px-4 py-3 bg-[#FFFBEB]/60 border-b border-[#FDE68A] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#D97706]" />
                <h4 className="text-[13px] font-semibold text-[#92400E]">
                  SLA-Breached Overdue Alerts ({overdueAlerts.length})
                </h4>
              </div>
              <span className="text-[11px] text-[#B45309]">
                Unacknowledged past priority SLA window
              </span>
            </div>
            {overdueAlerts.length === 0 ? (
              <div className="p-5 text-xs text-[#64748B]">
                No alerts are currently exceeding configured acknowledgement SLAs.
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F7]">
                {overdueAlerts.map((a) => renderSectionRow(a, 'overdue'))}
              </div>
            )}
          </section>

          {/* 3. Escalated Alerts */}
          <section className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
            <div className="px-4 py-3 bg-[#F7F9FA] border-b border-[#E5EDF1] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#EA580C]" />
                <h4 className="text-[13px] font-semibold text-[#172B3A]">
                  Active Escalated Cases ({escalatedAlerts.length})
                </h4>
              </div>
              <span className="text-[11px] text-[#64748B]">
                Ordered by escalation level &amp; recency
              </span>
            </div>
            {escalatedAlerts.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No active escalated alerts"
                  description="Escalated alerts remain visible here with complete escalation trails until resolved."
                />
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F7]">
                {escalatedAlerts.map((a) => renderSectionRow(a, 'esc'))}
              </div>
            )}
          </section>
        </div>

        {/* Right 4 Cols: Per-Priority SLA Rules */}
        <aside className="xl:col-span-4 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
          <div className="px-4 py-3.5 bg-[#F7F9FA] border-b border-[#E5EDF1] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#147F80]" />
              <h4 className="text-[13px] font-semibold text-[#172B3A]">
                Escalation SLA Targets
              </h4>
            </div>
            <span className="text-[10.5px] font-medium text-[#64748B]">Minutes</span>
          </div>

          <form onSubmit={handleSavePolicy} className="p-4 space-y-3.5">
            <p className="text-xs text-[#64748B] leading-relaxed">
              Configure automatic unacknowledged SLA thresholds per clinical priority tier. Alerts exceeding these limits are flagged and eligible for escalation.
            </p>

            <div className="space-y-2.5">
              {ALERT_PRIORITIES.map((tier) => {
                const meta = PRIORITY_META[tier];
                return (
                  <div
                    key={tier}
                    className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border border-[#E5EDF1] bg-[#FAFCFD]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${meta.dotCls}`} />
                        <span className="text-xs font-semibold text-[#172B3A]">{meta.label}</span>
                      </div>
                      <p className="text-[10.5px] text-[#64748B] truncate mt-0.5">
                        {meta.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        min={1}
                        max={1440}
                        value={policyDraft[tier] ?? DEFAULT_ESCALATION_POLICY[tier]}
                        onChange={(e) =>
                          setPolicyDraft((prev) => ({
                            ...prev,
                            [tier]: e.target.value,
                          }))
                        }
                        className="w-16 h-8 px-2 text-xs font-semibold text-right bg-white border border-[#E5EDF1] rounded-md text-[#172B3A] focus:outline-none focus:border-[#147F80] tabular-nums"
                      />
                      <span className="text-[11px] text-[#64748B]">min</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#E5EDF1]">
              <Button variant="ghost" size="xs" onClick={handleResetDefaults}>
                Reset Defaults
              </Button>
              <Button type="submit" variant="primary" size="xs">
                {policySaved ? 'Thresholds Saved' : 'Save SLA Targets'}
              </Button>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}
