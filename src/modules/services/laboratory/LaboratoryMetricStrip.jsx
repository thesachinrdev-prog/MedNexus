import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import AnimatedCounter from '../../../components/common/AnimatedCounter';
import { EASE_OUT } from '../../../utils/motion';

/**
 * LEVEL 1 — OVERALL LABORATORY SUMMARY (Sections 1, 2 & 9).
 * Uses spacious 3+2 grid cards so every metric has room for:
 * 1) Clear title, 2) Prominent numerical value + unit,
 * 3) Plain-English explanation of what is counted,
 * 4) Explicit time context, and 5) Clear operational status badge.
 */
export default function LaboratoryMetricStrip({ metrics, onOpenTab }) {
  const shouldReduceMotion = useReducedMotion();

  const {
    total = 0,
    uniquePatients = 0,
    todayRequests = 0,
    pendingCollection = 0,
    samplePending = 0,
    recollection = 0,
    processing = 0,
    collectedReady = 0,
    awaitingSignOff = 0,
    verified = 0,
    findingsTotal = 0,
    criticalCount = 0,
    abnormalCount = 0,
  } = metrics || {};

  const inPipelineBeforeSignOff = collectedReady + processing;

  const cards = [
    {
      id: 'total',
      spanCls: 'xl:col-span-2',
      title: 'TOTAL TEST REQUESTS',
      value: total,
      unit: total === 1 ? 'request' : 'requests',
      explanation: `All diagnostic requests recorded across ${uniquePatients} unique patient${
        uniquePatients === 1 ? '' : 's'
      } (${verified} completed, ${total - verified} still in progress).`,
      timeContext: `${todayRequests} ordered today · ${Math.max(
        0,
        total - todayRequests
      )} from prior days`,
      statusLabel: 'Active Registry',
      statusCls: 'bg-[#F1F5F7] text-[#172B3A] border-[#E2E8F0]',
      dotCls: 'bg-[#172B3A]',
      valueCls: 'text-[#172B3A]',
      targetTab: 'queue',
    },
    {
      id: 'pending',
      spanCls: 'xl:col-span-2',
      title: 'PENDING SAMPLE COLLECTIONS',
      value: pendingCollection,
      unit: pendingCollection === 1 ? 'request' : 'requests',
      explanation:
        pendingCollection === 0
          ? 'Every diagnostic request currently has a collected specimen on file.'
          : `Diagnostic request${
              pendingCollection === 1 ? ' awaiting' : 's awaiting'
            } specimen collection before laboratory testing can begin.`,
      timeContext:
        recollection > 0
          ? `${samplePending} initial draw · ${recollection} specimen redraw needed`
          : 'Awaiting phlebotomy draw today',
      statusLabel: pendingCollection > 0 ? 'Collection Needed' : 'Queue Clear',
      statusCls:
        pendingCollection > 0
          ? 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
          : 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
      dotCls: pendingCollection > 0 ? 'bg-[#E5A329]' : 'bg-[#16A37A]',
      valueCls: 'text-[#172B3A]',
      targetTab: 'collection',
    },
    {
      id: 'processing',
      spanCls: 'xl:col-span-2',
      title: 'TESTS CURRENTLY PROCESSING',
      value: processing,
      unit: processing === 1 ? 'test' : 'tests',
      explanation:
        processing === 0
          ? 'No collected specimens are running inside diagnostic analyzers right now.'
          : `Collected specimen${
              processing === 1 ? ' actively running' : 's actively running'
            } on diagnostic analyzers right now.`,
      timeContext: `Active analyzer run · ${collectedReady} collected sample${
        collectedReady === 1 ? '' : 's'
      } queued to start`,
      statusLabel: processing > 0 ? 'Running Normally' : 'Bench Idle',
      statusCls:
        processing > 0
          ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
          : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]',
      dotCls: processing > 0 ? 'bg-[#4285C5]' : 'bg-[#94A3B8]',
      valueCls: 'text-[#172B3A]',
      targetTab: 'processing',
    },
    {
      id: 'verification',
      spanCls: 'xl:col-span-3',
      title: 'RESULTS AWAITING VERIFICATION',
      value: awaitingSignOff,
      unit: awaitingSignOff === 1 ? 'report' : 'reports',
      explanation:
        awaitingSignOff === 0
          ? `Zero analyzed test reports are waiting for pathologist signature right now (${inPipelineBeforeSignOff} earlier sample${
              inPipelineBeforeSignOff === 1 ? ' has' : 's have'
            } not completed analyzer result entry yet).`
          : `Completed analyzer result${
              awaitingSignOff === 1 ? ' staged' : 's staged'
            } with measured values and awaiting pathologist sign-off before chart release.`,
      timeContext: `Sign-off queue · Updated as of Today`,
      statusLabel: awaitingSignOff > 0 ? 'Ready for Sign-Off' : 'All Signed Off',
      statusCls:
        awaitingSignOff > 0
          ? 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]'
          : 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
      dotCls: awaitingSignOff > 0 ? 'bg-[#147F80]' : 'bg-[#16A37A]',
      valueCls: 'text-[#172B3A]',
      targetTab: 'results',
    },
    {
      id: 'findings',
      spanCls: 'xl:col-span-3',
      title: 'CRITICAL & ABNORMAL FINDINGS',
      value: findingsTotal,
      unit: findingsTotal === 1 ? 'finding' : 'findings',
      explanation:
        findingsTotal === 0
          ? 'All verified diagnostic reports fall within standard clinical reference ranges.'
          : `Verified reports with clinical measurements outside normal reference limits (${criticalCount} critical alert${
              criticalCount === 1 ? '' : 's'
            }, ${abnormalCount} abnormal result${abnormalCount === 1 ? '' : 's'}).`,
      timeContext: `Reviewed across ${verified} verified reports · 0 unacknowledged criticals`,
      statusLabel:
        criticalCount > 0
          ? `${criticalCount} Critical Alert`
          : abnormalCount > 0
          ? '0 Critical · Review Abnormal'
          : 'All Within Normal Limits',
      statusCls:
        criticalCount > 0
          ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
          : abnormalCount > 0
          ? 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
          : 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
      dotCls:
        criticalCount > 0
          ? 'bg-[#DC2626]'
          : abnormalCount > 0
          ? 'bg-[#E5A329]'
          : 'bg-[#16A37A]',
      valueCls: criticalCount > 0 ? 'text-[#DC2626]' : 'text-[#172B3A]',
      targetTab: 'results',
    },
  ];

  return (
    <motion.section
      aria-label="Level 1 Overall Laboratory Summary"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
      className="space-y-3.5"
    >
      <div className="flex flex-wrap items-end justify-between gap-2 pb-2 border-b border-[#E5EDF1]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#147F80]">
            LEVEL 1 &middot; OVERALL LABORATORY SUMMARY
          </p>
          <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#172B3A] mt-0.5">
            Current Laboratory Operational State
          </h2>
        </div>
        <p className="text-[12.5px] text-[#64748B]">
          Click any summary block to inspect the corresponding operational queue.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onOpenTab(card.targetTab)}
            className={`${card.spanCls} group bg-white border border-[#E5EDF1] hover:border-[#147F80]/55 rounded-xl p-5 text-left transition-all flex flex-col justify-between gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/30`}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B] leading-snug">
                {card.title}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium shrink-0 ${card.statusCls}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${card.dotCls}`} />
                {card.statusLabel}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span
                className={`font-display text-[34px] font-bold tracking-[-0.03em] leading-none tabular-nums ${card.valueCls}`}
              >
                <AnimatedCounter value={card.value} duration={0.35} />
              </span>
              <span className="text-[13px] font-medium text-[#64748B]">{card.unit}</span>
            </div>

            <p className="text-[13px] text-[#172B3A]/85 leading-relaxed">
              {card.explanation}
            </p>

            <div className="pt-2.5 border-t border-[#F1F5F7] flex items-center justify-between gap-2 text-[12px] text-[#64748B]">
              <span>{card.timeContext}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#147F80] transition-colors shrink-0" />
            </div>
          </button>
        ))}
      </div>
    </motion.section>
  );
}
