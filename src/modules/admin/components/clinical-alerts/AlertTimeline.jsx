import React from 'react';
import dayjs from 'dayjs';
import {
  BellRing,
  Check,
  Play,
  AlertTriangle,
  CheckCircle2,
  UserCheck,
  MessageSquare,
  SlidersHorizontal,
} from 'lucide-react';
import Badge from '../../../../components/common/Badge';
import { EVENT_LABELS } from './alertConstants';

const EVENT_ICON = {
  NEW: BellRing,
  ACKNOWLEDGED: Check,
  'IN PROGRESS': Play,
  ESCALATED: AlertTriangle,
  RESOLVED: CheckCircle2,
  'PHYSICIAN ASSIGNED': UserCheck,
  'PHYSICIAN REASSIGNED': UserCheck,
  'DOCTOR ASSIGNED': UserCheck,
  'NOTE ADDED': MessageSquare,
  'PRIORITY UPDATED': SlidersHorizontal,
};

const EVENT_NODE_CLS = {
  NEW: 'bg-[#F1F5F7] text-[#172B3A] border-[#CBD5E1]',
  ACKNOWLEDGED: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  'IN PROGRESS': 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  ESCALATED: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
  RESOLVED: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
  'PHYSICIAN ASSIGNED': 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
  'PHYSICIAN REASSIGNED': 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
  'DOCTOR ASSIGNED': 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
  'NOTE ADDED': 'bg-[#F7F9FA] text-[#475569] border-[#CBD5E1]',
  'PRIORITY UPDATED': 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
};

/**
 * Chronological clinical audit trail recording creation, physician assignment,
 * acknowledgements, notes, priority adjustments, escalations, and resolution.
 */
export default function AlertTimeline({ history = [] }) {
  const ordered = [...history].sort(
    (a, b) => new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime()
  );

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
          Chronological Activity Timeline ({ordered.length})
        </h4>
      </div>

      {ordered.length === 0 ? (
        <p className="text-xs text-[#94A3B8]">No recorded events for this alert.</p>
      ) : (
        <div className="relative pl-6 space-y-4 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-[#E5EDF1]">
          {ordered.map((entry, idx) => {
            const Icon = EVENT_ICON[entry.status] || BellRing;
            const nodeCls = EVENT_NODE_CLS[entry.status] || EVENT_NODE_CLS.NEW;
            const eventTitle = EVENT_LABELS[entry.status] || entry.status;
            const ts = dayjs(entry.timestamp);
            const formattedTime = ts.isValid() ? ts.format('DD MMM YYYY · HH:mm:ss') : '—';

            return (
              <div key={`${entry.status}-${entry.timestamp}-${idx}`} className="relative">
                <span
                  className={`absolute -left-6 top-0.5 w-[22px] h-[22px] rounded-full border flex items-center justify-center ${nodeCls}`}
                >
                  <Icon className="w-3 h-3" />
                </span>

                <div className="rounded-lg border border-[#E5EDF1] bg-white px-3 py-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-[#172B3A]">{eventTitle}</span>
                      <Badge status={entry.status} />
                    </div>
                    <span className="font-mono text-[10.5px] text-[#64748B] tabular-nums">
                      {formattedTime}
                    </span>
                  </div>

                  <p className="text-[11.5px] text-[#64748B] mt-1">
                    By <span className="font-medium text-[#172B3A]">{entry.by || 'Clinical Staff'}</span>
                    {entry.role ? ` (${entry.role})` : ''}
                  </p>

                  {entry.note && (
                    <p className="mt-1.5 text-xs text-[#334758] bg-[#F7F9FA] rounded-md px-2.5 py-1.5 border border-[#E5EDF1]">
                      {entry.note}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
