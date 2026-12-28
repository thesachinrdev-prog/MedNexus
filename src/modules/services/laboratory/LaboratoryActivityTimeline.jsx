import React, { useMemo } from 'react';
import { formatDate } from '../../../utils/formatters';

function classifyDot(title = '') {
  const lower = String(title).toLowerCase();
  if (lower.includes('critical') || lower.includes('recollection')) return 'bg-[#DC2626]';
  if (lower.includes('abnormal') || lower.includes('draft')) return 'bg-[#E5A329]';
  if (lower.includes('verified') || lower.includes('completed')) return 'bg-[#16A37A]';
  if (lower.includes('processing') || lower.includes('collected')) return 'bg-[#4285C5]';
  return 'bg-[#147F80]';
}

/**
 * Compact Clinical Activity Timeline (Section 05.D).
 * Blends live HospitalContext lab operations with underlying request history
 * without inventing unsupported timestamps.
 */
export default function LaboratoryActivityTimeline({
  activities = [],
  hydratedLabs = [],
  onOpenWorkQueue,
}) {
  const timelineEvents = useMemo(() => {
    const liveLabLogs = activities
      .filter((a) => {
        const t = String(a.title || '').toLowerCase();
        return (
          t.includes('lab') ||
          t.includes('sample') ||
          t.includes('recollection') ||
          t.includes('processing') ||
          t.includes('draft') ||
          t.includes('retest')
        );
      })
      .map((a) => ({
        id: a.id,
        title: a.title,
        detail: a.description,
        timeLabel: a.time || a.timeAgo || 'Just now',
        dotCls: classifyDot(a.title + ' ' + a.description),
      }));

    if (liveLabLogs.length >= 5) return liveLabLogs.slice(0, 7);

    // Augment chronologically from real lab request records
    const derived = hydratedLabs.slice(0, 8).map((lab) => {
      if (lab.verificationStatus === 'Verified') {
        const label =
          lab.resultStatus === 'Critical'
            ? 'Critical finding verified'
            : lab.resultStatus === 'Abnormal'
            ? 'Abnormal finding verified'
            : 'Completed verification';
        return {
          id: `drv-${lab.id}`,
          title: label,
          detail: `${lab.testName} (${lab.id}) · ${lab.patientName}`,
          timeLabel: lab.verifiedAt || formatDate(lab.requestDate),
          dotCls: classifyDot(label),
        };
      }
      if (lab.workflowStatus === 'Processing') {
        return {
          id: `drv-${lab.id}`,
          title: 'Processing update',
          detail: `${lab.testName} (${lab.id}) running on ${lab.analyzerName}`,
          timeLabel: lab.processingStartedAt || formatDate(lab.requestDate),
          dotCls: 'bg-[#4285C5]',
        };
      }
      if (lab.workflowStatus === 'Collected') {
        return {
          id: `drv-${lab.id}`,
          title: 'Sample collected',
          detail: `${lab.sampleId} (${lab.patientName}) ready for ${lab.testName}`,
          timeLabel: lab.collectionTime || formatDate(lab.requestDate),
          dotCls: 'bg-[#4285C5]',
        };
      }
      return {
        id: `drv-${lab.id}`,
        title: 'New test request',
        detail: `${lab.testName} (${lab.id}) ordered by ${lab.doctorName}`,
        timeLabel: formatDate(lab.requestDate),
        dotCls: 'bg-[#E5A329]',
      };
    });

    return [...liveLabLogs, ...derived].slice(0, 7);
  }, [activities, hydratedLabs]);

  return (
    <section aria-label="Recent Laboratory Activity" className="space-y-4">
      <div className="pb-2.5 border-b border-[#E5EDF1] flex items-end justify-between gap-2">
        <div>
          <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#172B3A]">
            Recent Activity
          </h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Chronological sample draws, analyzer runs, and verified findings
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenWorkQueue}
          className="text-[12.5px] font-medium text-[#147F80] hover:text-[#0F6566]"
        >
          View all &rarr;
        </button>
      </div>

      <ol className="relative border-l border-[#E5EDF1] ml-2 pl-5 space-y-4">
        {timelineEvents.map((evt) => (
          <li key={evt.id} className="relative">
            <span
              className={`w-2 h-2 rounded-full ring-4 ring-[#FAFBFC] absolute -left-[24.5px] top-1.5 ${evt.dotCls}`}
            />
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <p className="text-[13.5px] font-medium text-[#172B3A]">{evt.title}</p>
              <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                {evt.timeLabel}
              </span>
            </div>
            <p className="text-[12.5px] text-[#64748B] leading-snug mt-0.5">{evt.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
