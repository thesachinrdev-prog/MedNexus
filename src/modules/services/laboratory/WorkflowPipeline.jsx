import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { EASE_OUT } from '../../../utils/motion';

function DepartmentTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  return (
    <div className="bg-white border border-[#E5EDF1] rounded-lg px-3.5 py-2.5 shadow-sm text-[12px] space-y-1">
      <p className="font-semibold text-[#172B3A]">{row.fullDepartment}</p>
      <p className="text-[#147F80] font-medium tabular-nums">
        Verified &amp; Completed: {row.completed} requests
      </p>
      <p className="text-[#B45309] font-medium tabular-nums">
        Open Workflow: {row.open} requests
      </p>
      <p className="text-[#64748B] border-t border-[#F1F5F7] pt-1 tabular-nums">
        Total Volume: {row.total} diagnostic orders
      </p>
    </div>
  );
}

/**
 * LEVEL 3 — WORKFLOW PROGRESS (Sections 4, 6 & 8).
 * Part 1: Clear 6-stage Diagnostic Lifecycle Pipeline:
 *   REQUESTED -> SAMPLE PENDING -> COLLECTED -> PROCESSING -> VERIFICATION -> VERIFIED
 * Part 2: Non-redundant Department Workload chart answering:
 *   "Which clinical departments carry completed vs. open diagnostic requests?"
 */
export default function WorkflowPipeline({ metrics, onOpenTab }) {
  const shouldReduceMotion = useReducedMotion();

  const {
    total = 0,
    uniquePatients = 0,
    pendingCollection = 0,
    collectedReady = 0,
    processing = 0,
    awaitingSignOff = 0,
    verified = 0,
    departmentBreakdown = [],
  } = metrics || {};

  const stages = useMemo(
    () => [
      {
        id: 'requested',
        stepNumber: '01',
        label: 'Requested',
        count: total,
        countSuffix: 'orders entered',
        description: 'Diagnostic orders placed by physicians into the lab queue.',
        stateLabel: 'Intake Complete',
        isDone: true,
        accentDot: 'bg-[#172B3A]',
        stateCls: 'bg-[#F1F5F7] text-[#172B3A] border-[#E2E8F0]',
        tab: 'queue',
      },
      {
        id: 'sample-pending',
        stepNumber: '02',
        label: 'Sample Pending',
        count: pendingCollection,
        countSuffix: pendingCollection === 1 ? 'awaiting draw' : 'awaiting draw',
        description: 'Orders waiting for blood, urine, or specimen collection.',
        stateLabel: pendingCollection > 0 ? 'Pending Draw' : 'Completed Stage',
        isDone: pendingCollection === 0,
        accentDot: pendingCollection > 0 ? 'bg-[#E5A329]' : 'bg-[#16A37A]',
        stateCls:
          pendingCollection > 0
            ? 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
            : 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
        tab: 'collection',
      },
      {
        id: 'collected',
        stepNumber: '03',
        label: 'Collected',
        count: collectedReady,
        countSuffix: 'ready for bench',
        description: 'Specimens collected and waiting to load onto analyzers.',
        stateLabel: collectedReady > 0 ? 'Queued for Run' : 'Completed Stage',
        isDone: collectedReady === 0,
        accentDot: collectedReady > 0 ? 'bg-[#0EA5E9]' : 'bg-[#16A37A]',
        stateCls:
          collectedReady > 0
            ? 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]'
            : 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
        tab: 'collection',
      },
      {
        id: 'processing',
        stepNumber: '04',
        label: 'Processing',
        count: processing,
        countSuffix: 'active runs',
        description: 'Specimens currently running inside laboratory analyzers.',
        stateLabel: processing > 0 ? 'In Progress' : 'Completed Stage',
        isDone: processing === 0,
        accentDot: processing > 0 ? 'bg-[#4285C5]' : 'bg-[#16A37A]',
        stateCls:
          processing > 0
            ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
            : 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
        tab: 'processing',
      },
      {
        id: 'verification',
        stepNumber: '05',
        label: 'Verification',
        count: awaitingSignOff,
        countSuffix: 'awaiting sign-off',
        description: 'Results entered and waiting for pathologist clinical sign-off.',
        stateLabel: awaitingSignOff > 0 ? 'Needs Review' : 'Clear',
        isDone: awaitingSignOff === 0,
        accentDot: awaitingSignOff > 0 ? 'bg-[#147F80]' : 'bg-[#16A37A]',
        stateCls:
          awaitingSignOff > 0
            ? 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]'
            : 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
        tab: 'results',
      },
      {
        id: 'verified',
        stepNumber: '06',
        label: 'Verified',
        count: verified,
        countSuffix: 'finalized',
        description: 'Approved reports released to patients and physicians.',
        stateLabel: 'Completed Output',
        isDone: true,
        accentDot: 'bg-[#16A37A]',
        stateCls: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
        tab: 'results',
      },
    ],
    [total, pendingCollection, collectedReady, processing, awaitingSignOff, verified]
  );

  return (
    <motion.section
      aria-label="Level 3 Workflow Progress"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.24, delay: 0.05, ease: EASE_OUT }}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 pb-2 border-b border-[#E5EDF1]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#147F80]">
            LEVEL 3 &middot; WORKFLOW PROGRESS
          </p>
          <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#172B3A] mt-0.5">
            How Diagnostic Requests Move Through Laboratory Stages
          </h2>
        </div>
        <span className="text-[12.5px] font-medium text-[#16A37A] tabular-nums">
          {verified} of {total} requests completed ({total ? Math.round((verified / total) * 100) : 0}%)
        </span>
      </div>

      {/* Horizontal 6-Stage Diagnostic Lifecycle Flow */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {stages.map((stage, idx) => (
          <div key={stage.id} className="relative flex items-stretch">
            <button
              type="button"
              onClick={() => onOpenTab(stage.tab)}
              className={`w-full rounded-xl border p-4 text-left transition-all flex flex-col justify-between gap-3 ${
                stage.id === 'verified'
                  ? 'bg-[#FAFCFB] border-[#CBE7DC] hover:border-[#16A37A]'
                  : stage.count > 0 && stage.id !== 'requested'
                  ? 'bg-white border-[#E5EDF1] hover:border-[#147F80]'
                  : 'bg-[#FAFBFC] border-[#E5EDF1] hover:border-[#CBD5E1]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-[#94A3B8]">
                  STAGE {stage.stepNumber}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10.5px] font-medium ${stage.stateCls}`}
                >
                  {stage.isDone ? (
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                  ) : (
                    <Clock className="w-3 h-3 shrink-0" />
                  )}
                  {stage.stateLabel}
                </span>
              </div>

              <div>
                <p className="text-[13px] font-semibold text-[#172B3A] uppercase tracking-[0.03em]">
                  {stage.label}
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-display text-[26px] font-bold text-[#172B3A] tabular-nums leading-none">
                    {stage.count}
                  </span>
                  <span className="text-[11.5px] text-[#64748B]">{stage.countSuffix}</span>
                </div>
              </div>

              <p className="text-[12px] text-[#64748B] leading-snug">{stage.description}</p>
            </button>

            {idx < stages.length - 1 && (
              <div className="hidden xl:flex items-center justify-center -mr-2.5 ml-0.5 z-10 pointer-events-none text-[#94A3B8]">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Explicit Reconciliation Explainer */}
      <div className="rounded-lg border border-[#E5EDF1] bg-white px-4 py-3 text-[12.5px] text-[#64748B] flex flex-wrap items-center justify-between gap-2">
        <p>
          <strong className="font-semibold text-[#172B3A]">Record Reconciliation:</strong>{' '}
          <span className="font-medium text-[#172B3A] tabular-nums">
            {pendingCollection} Sample Pending + {collectedReady} Collected + {processing}{' '}
            Processing + {awaitingSignOff} Verification + {verified} Verified = {total} Total
            Requests
          </span>{' '}
          across <span className="font-medium text-[#172B3A] tabular-nums">{uniquePatients}</span>{' '}
          unique patients.
        </p>
        <span className="text-[11.5px] text-[#94A3B8]">
          Stage 01 tracks total incoming requisitions; Stages 02–06 show current live position.
        </span>
      </div>

      {/* Non-Redundant Analytical Visualization: Department Workload Split */}
      {departmentBreakdown.length > 0 && (
        <div className="bg-white border border-[#E5EDF1] rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-[15.5px] font-semibold text-[#172B3A]">
                Which clinical departments hold open vs. completed diagnostic requests?
              </h3>
              <p className="text-[12.5px] text-[#64748B] mt-0.5">
                Current laboratory bench volume grouped by department ({total} requests total)
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#147F80]" />
                <span>Verified ({verified})</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#E5A329]" />
                <span>Open Workflow ({total - verified})</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 h-[220px] min-w-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={departmentBreakdown}
                  layout="vertical"
                  margin={{ top: 4, right: 32, left: 8, bottom: 4 }}
                  barSize={18}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#EEF2F5" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11.5, fill: '#64748B' }}
                    axisLine={{ stroke: '#E5EDF1' }}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="department"
                    type="category"
                    width={118}
                    tick={{ fontSize: 12.5, fill: '#172B3A', fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<DepartmentTooltip />} cursor={{ fill: '#FAFBFC' }} />
                  <Bar
                    dataKey="completed"
                    name="Verified"
                    stackId="dept"
                    fill="#147F80"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="open"
                    name="Open"
                    stackId="dept"
                    fill="#E5A329"
                    radius={[0, 4, 4, 0]}
                  >
                    <LabelList
                      dataKey="total"
                      position="right"
                      style={{ fill: '#172B3A', fontSize: 12, fontWeight: 600 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#EEF2F5] pt-4 lg:pt-0 lg:pl-6">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="text-[11px] uppercase tracking-[0.05em] text-[#64748B] border-b border-[#EEF2F5]">
                    <th className="pb-2 font-semibold">Department</th>
                    <th className="pb-2 text-right font-semibold">Completed</th>
                    <th className="pb-2 text-right font-semibold">Open</th>
                    <th className="pb-2 text-right font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F7]">
                  {departmentBreakdown.map((dept) => (
                    <tr key={dept.fullDepartment}>
                      <td className="py-2 font-medium text-[#172B3A]">{dept.department}</td>
                      <td className="py-2 text-right text-[#147F80] font-medium tabular-nums">
                        {dept.completed}
                      </td>
                      <td
                        className={`py-2 text-right font-medium tabular-nums ${
                          dept.open > 0 ? 'text-[#B45309]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {dept.open}
                      </td>
                      <td className="py-2 text-right font-semibold text-[#172B3A] tabular-nums">
                        {dept.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </motion.section>
  );
}
