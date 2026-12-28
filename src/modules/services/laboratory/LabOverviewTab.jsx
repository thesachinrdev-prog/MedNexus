import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  FileText,
  MoreHorizontal,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { formatDate } from '../../../utils/formatters';
import { computeLabMetrics } from './labCatalog';
import { EASE_OUT, popoverMotion } from '../../../utils/motion';
import LaboratoryMetricStrip from './LaboratoryMetricStrip';
import WorkflowPipeline from './WorkflowPipeline';
import LaboratoryActivityTimeline from './LaboratoryActivityTimeline';

function workflowBadge(lab) {
  if (lab.resultStatus === 'Critical') {
    return {
      label: 'Critical Finding',
      cls: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
      dot: 'bg-[#DC2626]',
    };
  }
  if (lab.workflowStatus === 'Recollection Required') {
    return {
      label: 'Recollection Required',
      cls: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
      dot: 'bg-[#DC2626]',
    };
  }
  if (lab.workflowStatus === 'Sample Pending') {
    return {
      label: 'Sample Pending',
      cls: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
      dot: 'bg-[#E5A329]',
    };
  }
  if (lab.workflowStatus === 'Collected') {
    return {
      label: 'Sample Collected',
      cls: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
      dot: 'bg-[#0EA5E9]',
    };
  }
  if (lab.workflowStatus === 'Processing') {
    return {
      label: 'Processing',
      cls: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
      dot: 'bg-[#4285C5]',
    };
  }
  if (lab.workflowStatus === 'Awaiting Verification') {
    return {
      label: 'Awaiting Verification',
      cls: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
      dot: 'bg-[#147F80]',
    };
  }
  if (lab.resultStatus === 'Abnormal') {
    return {
      label: 'Verified · Abnormal',
      cls: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
      dot: 'bg-[#D97706]',
    };
  }
  return {
    label: 'Verified · Normal',
    cls: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
    dot: 'bg-[#16A37A]',
  };
}

/**
 * FOUR-LEVEL EDITORIAL LABORATORY OVERVIEW (Sections 1, 2, 3, 4, 6, 7 & 8).
 * LEVEL 1: Overall Laboratory Summary (5 metrics with context & explanation)
 * LEVEL 2: Pending Work (Immediate Attention structured by Patient / Test / Workflow / Action)
 * LEVEL 3: Workflow Progress (6-Stage Lifecycle + Department Workload Chart)
 * LEVEL 4: Detailed Records & Logs (Verified Patient Results / Full Registry / Activity Timeline)
 */
export default function LabOverviewTab({
  hydratedLabs = [],
  activities = [],
  onOpenTab,
  onOpenResultsModal,
  onOpenReportModal,
  onViewRequest,
  onOpenCollectionConfirm,
  onUpdateLab,
}) {
  const shouldReduceMotion = useReducedMotion();
  const metrics = useMemo(() => computeLabMetrics(hydratedLabs), [hydratedLabs]);

  const [pendingView, setPendingView] = useState('actionable'); // actionable | abnormal
  const [openMenuId, setOpenMenuId] = useState(null);
  const [recordsTab, setRecordsTab] = useState('verified'); // verified | all | activity

  const actionableRequests = useMemo(
    () =>
      hydratedLabs
        .filter(
          (l) => l.verificationStatus !== 'Verified' || l.resultStatus === 'Critical'
        )
        .sort((a, b) => {
          const rank = (x) =>
            x.resultStatus === 'Critical'
              ? 0
              : x.sampleStatusDisplay === 'Recollection Required'
              ? 1
              : x.verificationStatus === 'Awaiting Verification'
              ? 2
              : x.sampleStatusDisplay === 'Sample Pending'
              ? 3
              : x.workflowStatus === 'Processing'
              ? 4
              : x.workflowStatus === 'Collected'
              ? 5
              : 6;
          return rank(a) - rank(b);
        }),
    [hydratedLabs]
  );

  const verifiedAbnormalRequests = useMemo(
    () =>
      hydratedLabs.filter(
        (l) => l.verificationStatus === 'Verified' && l.resultStatus === 'Abnormal'
      ),
    [hydratedLabs]
  );

  const level2Rows =
    pendingView === 'actionable' ? actionableRequests : verifiedAbnormalRequests;

  const verifiedRecords = useMemo(
    () => hydratedLabs.filter((l) => l.verificationStatus === 'Verified'),
    [hydratedLabs]
  );

  const level4TableRows =
    recordsTab === 'verified' ? verifiedRecords.slice(0, 8) : hydratedLabs.slice(0, 8);

  const renderPrimaryPendingAction = (lab) => {
    if (lab.sampleStatusDisplay !== 'Collected') {
      return (
        <button
          type="button"
          onClick={() => onOpenCollectionConfirm(lab)}
          className="h-8 px-3 rounded-lg bg-[#147F80] hover:bg-[#0F6566] text-[12px] font-medium text-white transition-colors whitespace-nowrap"
        >
          Collect Sample
        </button>
      );
    }
    if (lab.workflowStatus === 'Collected') {
      return (
        <button
          type="button"
          onClick={() =>
            onUpdateLab(lab.id, {
              testStatus: 'Processing',
              processingStage: 'Analyzer Run',
              analyzerStatus: 'Running',
              qcStatus: 'QC Passed',
            })
          }
          className="h-8 px-3 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[12px] font-medium text-[#1D4ED8] transition-colors whitespace-nowrap"
        >
          Start Processing
        </button>
      );
    }
    if (lab.verificationStatus !== 'Verified') {
      return (
        <button
          type="button"
          onClick={() => onOpenResultsModal(lab)}
          className="h-8 px-3 rounded-lg bg-[#147F80] hover:bg-[#0F6566] text-[12px] font-medium text-white transition-colors whitespace-nowrap"
        >
          {lab.verificationStatus === 'Awaiting Verification'
            ? 'Verify Results'
            : 'Enter Results'}
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={() => onOpenReportModal?.(lab) || onViewRequest(lab)}
        className="h-8 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#CBD5E1] text-[12px] font-medium text-[#172B3A] transition-colors whitespace-nowrap"
      >
        View Report
      </button>
    );
  };

  return (
    <div className="space-y-10 pt-2">
      {/* LEVEL 1 — OVERALL LABORATORY SUMMARY */}
      <LaboratoryMetricStrip metrics={metrics} onOpenTab={onOpenTab} />

      {/* LEVEL 2 — PENDING WORK / IMMEDIATE ATTENTION QUEUE */}
      <motion.section
        aria-label="Level 2 Pending Work"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          shouldReduceMotion ? { duration: 0 } : { duration: 0.24, delay: 0.04, ease: EASE_OUT }
        }
        className="space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-2 border-b border-[#E5EDF1]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#147F80]">
              LEVEL 2 &middot; PENDING WORK
            </p>
            <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#172B3A] mt-0.5">
              Diagnostic Requests Requiring Attention
            </h2>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              Organized by patient identity, ordered test, current stage, and the exact next operational step.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-[#E5EDF1] bg-white p-0.5 text-[12px]">
              <button
                type="button"
                onClick={() => setPendingView('actionable')}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                  pendingView === 'actionable'
                    ? 'bg-[#172B3A] text-white'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                Pending Action ({actionableRequests.length})
              </button>
              <button
                type="button"
                onClick={() => setPendingView('abnormal')}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                  pendingView === 'abnormal'
                    ? 'bg-[#172B3A] text-white'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                Verified Abnormal ({verifiedAbnormalRequests.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenTab('queue')}
              className="text-[12.5px] font-medium text-[#147F80] hover:text-[#0F6566] inline-flex items-center gap-1 ml-1"
            >
              <span>All {metrics.total} Orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {level2Rows.length === 0 ? (
          <div className="bg-white border border-[#E5EDF1] rounded-xl p-10 text-center">
            <CheckCircle2 className="w-7 h-7 text-[#16A37A] mx-auto mb-2" />
            <p className="text-[14.5px] font-semibold text-[#172B3A]">
              No pending diagnostic requests in this view
            </p>
            <p className="text-[13px] text-[#64748B] mt-1">
              All specimen collections, analyzer runs, and verifications for this filter are complete.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Structured Table (4 Clear Information Groups) */}
            <div className="hidden lg:block bg-white border border-[#E5EDF1] rounded-xl overflow-visible">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                    <th className="py-3.5 px-5">Patient Information</th>
                    <th className="py-3.5 px-5">Test Information</th>
                    <th className="py-3.5 px-5">Workflow Status &amp; Next Step</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F5]">
                  {level2Rows.map((lab) => {
                    const badge = workflowBadge(lab);
                    const isCritical = lab.resultStatus === 'Critical';
                    const isMenuOpen = openMenuId === lab.id;

                    return (
                      <tr
                        key={lab.id}
                        className={`hover:bg-[#FAFBFC] transition-colors ${
                          isCritical ? 'border-l-[3px] border-l-[#DC2626]' : ''
                        }`}
                      >
                        {/* Group 1: Patient Information */}
                        <td className="py-4 px-5 align-top min-w-[210px]">
                          <p className="text-[14.5px] font-semibold text-[#172B3A] leading-snug">
                            {lab.patientName}
                          </p>
                          <p className="font-mono text-[12px] text-[#147F80] mt-0.5">
                            {lab.patientId}
                          </p>
                          <p className="text-[12px] text-[#64748B] mt-1">
                            Referred by {lab.doctorName}
                          </p>
                        </td>

                        {/* Group 2: Test Information */}
                        <td className="py-4 px-5 align-top min-w-[230px]">
                          <p className="text-[14px] font-semibold text-[#172B3A] leading-snug">
                            {lab.testName}
                          </p>
                          <p className="font-mono text-[11.5px] text-[#64748B] mt-0.5">
                            Request {lab.id} &middot; Specimen {lab.sampleId}
                          </p>
                          <p className="text-[12px] text-[#64748B] mt-1">
                            Sample Type: <span className="text-[#172B3A]">{lab.sampleType}</span>
                          </p>
                        </td>

                        {/* Group 3: Workflow Information */}
                        <td className="py-4 px-5 align-top min-w-[260px]">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11.5px] font-medium ${badge.cls}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                              {badge.label}
                            </span>
                            <span className="text-[12px] text-[#64748B] tabular-nums">
                              Requested {formatDate(lab.requestDate)} ({lab.relativeDateLabel})
                            </span>
                          </div>
                          <p className="text-[12.5px] text-[#64748B] mt-1.5">
                            {lab.plainStatusDescription}
                          </p>
                          <p className="text-[12px] font-medium text-[#172B3A] mt-1">
                            Next step:{' '}
                            <span className="text-[#147F80]">{lab.pendingActionLabel}</span>
                          </p>
                        </td>

                        {/* Group 4: Clean Primary Action + Overflow */}
                        <td className="py-4 px-5 align-top text-right whitespace-nowrap relative">
                          <div className="inline-flex items-center gap-1.5">
                            {renderPrimaryPendingAction(lab)}

                            <div className="relative">
                              <button
                                type="button"
                                aria-label={`More actions for ${lab.id}`}
                                onClick={() =>
                                  setOpenMenuId((cur) => (cur === lab.id ? null : lab.id))
                                }
                                className="h-8 w-8 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#CBD5E1] text-[#64748B] hover:text-[#172B3A] inline-flex items-center justify-center transition-colors"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </button>

                              <AnimatePresence>
                                {isMenuOpen && (
                                  <motion.div
                                    {...popoverMotion}
                                    onMouseLeave={() => setOpenMenuId(null)}
                                    className="absolute right-0 mt-1 w-48 bg-white rounded-xl border border-[#E5EDF1] shadow-[0_14px_32px_-10px_rgba(23,43,58,0.16)] z-30 py-1.5 text-left"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        onViewRequest(lab);
                                      }}
                                      className="w-full px-3.5 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                    >
                                      <Eye className="w-3.5 h-3.5 text-[#64748B]" /> View Details
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        onOpenResultsModal(lab);
                                      }}
                                      className="w-full px-3.5 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                    >
                                      <FileText className="w-3.5 h-3.5 text-[#64748B]" /> Enter / Edit Results
                                    </button>

                                    {lab.verificationStatus === 'Verified' && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          onOpenReportModal?.(lab);
                                        }}
                                        className="w-full px-3.5 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                      >
                                        <Printer className="w-3.5 h-3.5 text-[#64748B]" /> View Official Report
                                      </button>
                                    )}

                                    {lab.sampleStatusDisplay === 'Collected' &&
                                      lab.verificationStatus !== 'Verified' && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setOpenMenuId(null);
                                            onUpdateLab(lab.id, {
                                              sampleStatus: 'Recollection Required',
                                              testStatus: 'Requested',
                                              recollectionNote: 'Fresh specimen collection needed',
                                            });
                                          }}
                                          className="w-full px-3.5 py-1.5 text-[12.5px] text-[#DC2626] hover:bg-[#FEF2F2] flex items-center gap-2"
                                        >
                                          <RotateCcw className="w-3.5 h-3.5" /> Request Recollection
                                        </button>
                                      )}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Tablet / Mobile Pending Cards */}
            <div className="lg:hidden space-y-3">
              {level2Rows.map((lab) => {
                const badge = workflowBadge(lab);
                return (
                  <div
                    key={lab.id}
                    className={`bg-white border border-[#E5EDF1] rounded-xl p-4 space-y-3 ${
                      lab.resultStatus === 'Critical'
                        ? 'border-l-[3px] border-l-[#DC2626]'
                        : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[14.5px] font-semibold text-[#172B3A]">
                          {lab.patientName}{' '}
                          <span className="font-mono text-[12px] font-normal text-[#147F80]">
                            ({lab.patientId})
                          </span>
                        </p>
                        <p className="text-[12px] text-[#64748B]">
                          Referred by {lab.doctorName}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium shrink-0 ${badge.cls}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        {badge.label}
                      </span>
                    </div>

                    <div className="rounded-lg bg-[#FAFBFC] border border-[#EEF2F5] px-3 py-2 text-[12.5px] space-y-0.5">
                      <p className="font-semibold text-[#172B3A]">
                        {lab.testName}{' '}
                        <span className="font-mono font-normal text-[11.5px] text-[#64748B]">
                          ({lab.id})
                        </span>
                      </p>
                      <p className="text-[#64748B]">Sample: {lab.sampleType}</p>
                      <p className="text-[#147F80] font-medium">
                        Next step: {lab.pendingActionLabel}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onViewRequest(lab)}
                        className="h-8 px-2.5 text-[12px] font-medium text-[#64748B] hover:text-[#172B3A]"
                      >
                        View Details
                      </button>
                      {renderPrimaryPendingAction(lab)}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </motion.section>

      {/* LEVEL 3 — WORKFLOW PROGRESS & DEPARTMENT WORKLOAD */}
      <WorkflowPipeline metrics={metrics} onOpenTab={onOpenTab} />

      {/* LEVEL 4 — DETAILED RECORDS & CLINICAL LOG */}
      <section aria-label="Level 4 Detailed Records" className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-2 border-b border-[#E5EDF1]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#147F80]">
              LEVEL 4 &middot; DETAILED RECORDS
            </p>
            <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#172B3A] mt-0.5">
              Patient-Level Diagnostic Results &amp; Operational Log
            </h2>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              Completed test reports, patient clinical measurements, and timestamped laboratory activity.
            </p>
          </div>

          <div className="inline-flex items-center rounded-lg border border-[#E5EDF1] bg-white p-0.5 text-[12px]">
            <button
              type="button"
              onClick={() => setRecordsTab('verified')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                recordsTab === 'verified'
                  ? 'bg-[#172B3A] text-white'
                  : 'text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              Verified Results ({verifiedRecords.length})
            </button>
            <button
              type="button"
              onClick={() => setRecordsTab('all')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                recordsTab === 'all'
                  ? 'bg-[#172B3A] text-white'
                  : 'text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              All Requests ({metrics.total})
            </button>
            <button
              type="button"
              onClick={() => setRecordsTab('activity')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                recordsTab === 'activity'
                  ? 'bg-[#172B3A] text-white'
                  : 'text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              Activity Log
            </button>
          </div>
        </div>

        {recordsTab === 'activity' ? (
          <div className="bg-white border border-[#E5EDF1] rounded-xl p-5">
            <LaboratoryActivityTimeline
              activities={activities}
              hydratedLabs={hydratedLabs}
              onOpenWorkQueue={() => onOpenTab('queue')}
            />
          </div>
        ) : (
          <div className="bg-white border border-[#E5EDF1] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                    <th className="py-3 px-5">Patient</th>
                    <th className="py-3 px-5">Test &amp; Ordering Doctor</th>
                    <th className="py-3 px-5">Key Measured Finding</th>
                    <th className="py-3 px-5">Status &amp; Date</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F5]">
                  {level4TableRows.map((lab) => {
                    const badge = workflowBadge(lab);
                    const primaryParam = lab.results?.[0];
                    return (
                      <tr
                        key={`lvl4-${lab.id}`}
                        onClick={() => onViewRequest(lab)}
                        className="hover:bg-[#FAFBFC] cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-5 align-middle min-w-[180px]">
                          <p className="text-[14px] font-semibold text-[#172B3A]">
                            {lab.patientName}
                          </p>
                          <p className="font-mono text-[11.5px] text-[#147F80]">
                            {lab.patientId} &middot; {lab.id}
                          </p>
                        </td>

                        <td className="py-3.5 px-5 align-middle min-w-[200px]">
                          <p className="text-[13.5px] font-medium text-[#172B3A]">
                            {lab.testName}
                          </p>
                          <p className="text-[12px] text-[#64748B]">
                            Ordered by {lab.doctorName}
                          </p>
                        </td>

                        <td className="py-3.5 px-5 align-middle min-w-[230px] text-[12.5px]">
                          {primaryParam ? (
                            <div>
                              <span className="text-[#64748B]">{primaryParam.parameter}: </span>
                              <strong
                                className={`tabular-nums ${
                                  lab.resultStatus === 'Critical'
                                    ? 'text-[#DC2626]'
                                    : lab.resultStatus === 'Abnormal'
                                    ? 'text-[#B45309]'
                                    : 'text-[#172B3A]'
                                }`}
                              >
                                {primaryParam.value}{' '}
                                {primaryParam.unit !== '—' ? primaryParam.unit : ''}
                              </strong>
                              <span className="text-[11.5px] text-[#94A3B8] block">
                                Reference: {primaryParam.referenceRange}
                                {lab.results.length > 1
                                  ? ` · +${lab.results.length - 1} more parameters`
                                  : ''}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[#94A3B8]">
                              {lab.pendingActionLabel}
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-5 align-middle whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11.5px] font-medium ${badge.cls}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                            {badge.label}
                          </span>
                          <span className="block text-[11.5px] text-[#64748B] mt-1 tabular-nums">
                            {formatDate(lab.requestDate)}
                          </span>
                        </td>

                        <td
                          className="py-3.5 px-5 align-middle text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onViewRequest(lab)}
                              className="h-8 px-2.5 rounded-md text-[12px] font-medium text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7]"
                            >
                              Details
                            </button>
                            {lab.verificationStatus === 'Verified' && (
                              <button
                                type="button"
                                onClick={() => onOpenReportModal?.(lab)}
                                className="h-8 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[12px] font-medium text-[#147F80]"
                              >
                                Report
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="bg-[#FAFBFC] border-t border-[#E5EDF1] px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#64748B]">
              <span>
                Showing {level4TableRows.length} records in this view.
              </span>
              <button
                type="button"
                onClick={() => onOpenTab(recordsTab === 'verified' ? 'results' : 'queue')}
                className="font-medium text-[#147F80] hover:text-[#0F6566] inline-flex items-center gap-1"
              >
                <span>
                  Open Complete{' '}
                  {recordsTab === 'verified' ? 'Results & Verification' : 'Work Queue'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
