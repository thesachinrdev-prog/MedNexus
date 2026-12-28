import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  History,
  MoreHorizontal,
  Printer,
  RotateCcw,
  Search,
} from 'lucide-react';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import { AdminDrawer } from '../../admin/components/AdminUI';
import { formatDate } from '../../../utils/formatters';
import { popoverMotion } from '../../../utils/motion';
import { downloadLabReportPDF } from './labPdf';

/**
 * Clinically Structured Results & Pathologist Verification Table (Section 09).
 * Avoids colorful blocks while prioritizing critical findings, presenting full analyte rows
 * (Observed Value, Reference Range, Units), draft editing, verification, and retest workflows.
 */
export default function ResultsVerificationTable({
  hydratedLabs = [],
  settings = {},
  onOpenResultsModal,
  onOpenReportModal,
  onVerifyQuick,
  onRejectRetest,
}) {
  const [viewMode, setViewMode] = useState('open'); // open | signoff | critical | abnormal | normal | verified | all
  const [search, setSearch] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [historyPatientId, setHistoryPatientId] = useState(null);

  const [retestTarget, setRetestTarget] = useState(null);
  const [retestMode, setRetestMode] = useState('analyzer');
  const [retestReason, setRetestReason] = useState('');

  const counts = useMemo(() => {
    const open = hydratedLabs.filter(
      (l) => l.verificationStatus !== 'Verified' && l.sampleStatusDisplay === 'Collected'
    ).length;
    const signoff = hydratedLabs.filter(
      (l) => l.workflowStatus === 'Awaiting Verification'
    ).length;
    const critical = hydratedLabs.filter((l) => l.resultStatus === 'Critical').length;
    const abnormal = hydratedLabs.filter((l) => l.resultStatus === 'Abnormal').length;
    const normal = hydratedLabs.filter((l) => l.resultStatus === 'Normal').length;
    const verified = hydratedLabs.filter((l) => l.verificationStatus === 'Verified').length;
    return { open, signoff, critical, abnormal, normal, verified, all: hydratedLabs.length };
  }, [hydratedLabs]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hydratedLabs.filter((l) => {
      if (viewMode === 'open') {
        if (l.verificationStatus === 'Verified' || l.sampleStatusDisplay !== 'Collected') {
          return false;
        }
      } else if (viewMode === 'signoff') {
        if (l.workflowStatus !== 'Awaiting Verification') return false;
      } else if (viewMode === 'critical' && l.resultStatus !== 'Critical') return false;
      else if (viewMode === 'abnormal' && l.resultStatus !== 'Abnormal') return false;
      else if (viewMode === 'normal' && l.resultStatus !== 'Normal') return false;
      else if (viewMode === 'verified' && l.verificationStatus !== 'Verified') return false;

      if (!q) return true;
      return (
        l.id.toLowerCase().includes(q) ||
        l.patientName.toLowerCase().includes(q) ||
        l.patientId.toLowerCase().includes(q) ||
        l.testName.toLowerCase().includes(q) ||
        l.doctorName.toLowerCase().includes(q)
      );
    });
  }, [hydratedLabs, viewMode, search]);

  const patientHistoryRecords = useMemo(() => {
    if (!historyPatientId) return [];
    return hydratedLabs
      .filter((l) => l.patientId === historyPatientId)
      .sort((a, b) => String(b.requestDate).localeCompare(String(a.requestDate)));
  }, [hydratedLabs, historyPatientId]);

  const activePatientMeta = patientHistoryRecords[0] || null;

  const handleConfirmRetest = (e) => {
    e.preventDefault();
    if (!retestTarget) return;
    onRejectRetest?.(retestTarget, retestMode, retestReason.trim());
    setRetestTarget(null);
    setRetestReason('');
  };

  return (
    <div className="space-y-4 pt-1">
      {/* Navigation Filter Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-5 text-[13px]">
          {[
            { id: 'open', label: 'Needs Entry & Review', count: counts.open },
            { id: 'signoff', label: 'Ready to Verify', count: counts.signoff },
            { id: 'critical', label: 'Critical', count: counts.critical },
            { id: 'abnormal', label: 'Abnormal', count: counts.abnormal },
            { id: 'normal', label: 'Normal', count: counts.normal },
            { id: 'verified', label: 'Verified', count: counts.verified },
            { id: 'all', label: 'All', count: counts.all },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id)}
              className={`transition-colors whitespace-nowrap ${
                viewMode === tab.id
                  ? 'font-semibold text-[#172B3A] underline decoration-[#147F80] decoration-2 underline-offset-[6px]'
                  : 'font-medium text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              {tab.label}{' '}
              <span
                className={`font-normal tabular-nums ml-1 ${
                  tab.id === 'critical' && tab.count > 0 ? 'text-[#DC2626] font-semibold' : 'text-[#94A3B8]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full xl:w-72">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient, ID, test..."
            className="w-full h-9 pl-9 pr-3 text-[13px] bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="bg-white border border-[#E5EDF1] rounded-lg p-12 text-center">
          <CheckCircle2 className="w-7 h-7 text-[#16A37A] mx-auto mb-2" />
          <p className="text-[14px] font-medium text-[#172B3A]">
            No diagnostic results in this view
          </p>
          <p className="text-[12.5px] text-[#64748B] mt-1">
            Switch filter views or enter results from Test Processing.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Clinical Results Table */}
          <div className="hidden md:block bg-white border border-[#E5EDF1] rounded-lg overflow-visible">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11.5px] font-medium text-[#64748B]">
                    <th className="py-3 px-4">Patient &amp; Order</th>
                    <th className="py-3 px-4">Test Name</th>
                    <th className="py-3 px-4">Observed Values, Units &amp; Reference Range</th>
                    <th className="py-3 px-4 whitespace-nowrap">Interpretation</th>
                    <th className="py-3 px-4 whitespace-nowrap">Verification Status</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F5]">
                  {rows.map((lab) => {
                    const isCritical = lab.resultStatus === 'Critical';
                    const isAbnormal = lab.resultStatus === 'Abnormal';
                    const isVerified = lab.verificationStatus === 'Verified';
                    const hasResults = Array.isArray(lab.results) && lab.results.length > 0;
                    const isMenuOpen = openMenuId === lab.id;

                    return (
                      <tr
                        key={lab.id}
                        className={`hover:bg-[#FAFBFC] transition-colors ${
                          isCritical ? 'border-l-[3px] border-l-[#DC2626]' : ''
                        }`}
                      >
                        <td className="py-4 px-4 align-top min-w-[165px]">
                          <p className="text-[14px] font-medium text-[#172B3A]">
                            {lab.patientName}
                          </p>
                          <p className="font-mono text-[11.5px] text-[#147F80]">
                            {lab.patientId} &middot; {lab.id}
                          </p>
                          <p className="text-[11.5px] text-[#94A3B8] mt-0.5 tabular-nums">
                            {formatDate(lab.requestDate)}
                          </p>
                        </td>

                        <td className="py-4 px-4 align-top min-w-[165px]">
                          <p className="text-[13.5px] font-medium text-[#172B3A]">
                            {lab.testName}
                          </p>
                          <p className="text-[12px] text-[#64748B] mt-0.5">
                            {lab.doctorName}
                          </p>
                        </td>

                        {/* Clinical Results Readout with Generous Value Spacing */}
                        <td className="py-4 px-4 align-top min-w-[320px]">
                          {hasResults ? (
                            <div className="space-y-1.5">
                              {lab.results.map((r, idx) => (
                                <div
                                  key={`${lab.id}-val-${idx}`}
                                  className="grid grid-cols-12 gap-2 text-[12.5px] items-baseline"
                                >
                                  <span className="col-span-5 text-[#64748B] truncate">
                                    {r.parameter}
                                  </span>
                                  <span
                                    className={`col-span-4 font-semibold tabular-nums ${
                                      isCritical
                                        ? 'text-[#DC2626]'
                                        : isAbnormal
                                        ? 'text-[#B45309]'
                                        : 'text-[#172B3A]'
                                    }`}
                                  >
                                    {r.value}{' '}
                                    <span className="font-normal text-[#64748B]">
                                      {r.unit !== '—' ? r.unit : ''}
                                    </span>
                                  </span>
                                  <span className="col-span-3 text-[11.5px] text-[#94A3B8] text-right tabular-nums whitespace-nowrap">
                                    {r.referenceRange}
                                  </span>
                                </div>
                              ))}
                              {lab.remarks && (
                                <p className="text-[11.5px] text-[#64748B] pt-1 border-t border-[#F1F5F7]">
                                  Note: {lab.remarks}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-[12.5px] text-[#94A3B8] italic">
                              No observed values entered yet
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          {isCritical ? (
                            <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#DC2626]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                              Critical
                            </span>
                          ) : isAbnormal ? (
                            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#B45309]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                              Abnormal
                            </span>
                          ) : lab.resultStatus === 'Normal' ? (
                            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#16A37A]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#16A37A]" />
                              Normal
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2 text-[12.5px] text-[#64748B]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#CBD5E1]" />
                              Pending
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-4 align-top whitespace-nowrap text-[12.5px]">
                          {isVerified ? (
                            <div>
                              <span className="text-[#16A37A] font-medium block">Verified</span>
                              <span className="text-[11px] text-[#94A3B8]">
                                {lab.verifiedBy || 'Pathologist'}
                              </span>
                            </div>
                          ) : lab.verificationStatus === 'Awaiting Verification' ? (
                            <span className="text-[#147F80] font-medium">Draft Ready</span>
                          ) : (
                            <span className="text-[#64748B]">Awaiting Entry</span>
                          )}
                        </td>

                        <td className="py-4 px-4 align-top text-right whitespace-nowrap relative">
                          <div className="inline-flex items-center gap-1.5">
                            {!isVerified && hasResults ? (
                              <button
                                type="button"
                                onClick={() => onVerifyQuick(lab)}
                                className="h-8 px-3 rounded-lg bg-[#147F80] hover:bg-[#0F6566] text-[12px] font-medium text-white transition-colors"
                              >
                                Verify Results
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onOpenResultsModal(lab)}
                                className={`h-8 px-3 rounded-lg text-[12px] font-medium transition-colors ${
                                  isVerified
                                    ? 'border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[#172B3A]'
                                    : 'bg-[#147F80] hover:bg-[#0F6566] text-white'
                                }`}
                              >
                                {isVerified ? 'Review' : 'Enter Results'}
                              </button>
                            )}

                            <div className="relative">
                              <button
                                type="button"
                                aria-label={`More verification actions for ${lab.id}`}
                                onClick={() =>
                                  setOpenMenuId((c) => (c === lab.id ? null : lab.id))
                                }
                                className="h-8 w-8 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7] inline-flex items-center justify-center"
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
                                        onOpenResultsModal(lab);
                                      }}
                                      className="w-full px-3 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                    >
                                      <ClipboardCheck className="w-3.5 h-3.5 text-[#64748B]" />{' '}
                                      {hasResults ? 'Edit Draft / Values' : 'Enter Results'}
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        setRetestTarget(lab);
                                        setRetestMode('analyzer');
                                        setRetestReason('');
                                      }}
                                      className="w-full px-3 py-1.5 text-[12.5px] text-[#B45309] hover:bg-[#FFFBEB] flex items-center gap-2"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" /> Request Retesting
                                    </button>

                                    {isVerified && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setOpenMenuId(null);
                                            onOpenReportModal(lab);
                                          }}
                                          className="w-full px-3 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                        >
                                          <Printer className="w-3.5 h-3.5 text-[#64748B]" /> Print Preview
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setOpenMenuId(null);
                                            downloadLabReportPDF(lab, settings);
                                          }}
                                          className="w-full px-3 py-1.5 text-[12.5px] text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                        >
                                          <Download className="w-3.5 h-3.5 text-[#64748B]" /> Download PDF
                                        </button>
                                      </>
                                    )}

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        setHistoryPatientId(lab.patientId);
                                      }}
                                      className="w-full px-3 py-1.5 text-[12.5px] text-[#64748B] hover:text-[#172B3A] hover:bg-[#FAFBFC] flex items-center gap-2"
                                    >
                                      <History className="w-3.5 h-3.5" /> Patient History
                                    </button>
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
          </div>

          {/* Mobile Result Cards */}
          <div className="md:hidden divide-y divide-[#E5EDF1] bg-white border border-[#E5EDF1] rounded-lg">
            {rows.map((lab) => (
              <div
                key={lab.id}
                className={`p-4 space-y-2.5 ${
                  lab.resultStatus === 'Critical' ? 'border-l-[3px] border-l-[#DC2626]' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11.5px] text-[#64748B]">{lab.id}</span>
                    <p className="text-[14px] font-semibold text-[#172B3A]">{lab.testName}</p>
                    <p className="text-[12px] text-[#64748B]">{lab.patientName}</p>
                  </div>
                  <span
                    className={`text-[12px] font-semibold ${
                      lab.resultStatus === 'Critical'
                        ? 'text-[#DC2626]'
                        : lab.resultStatus === 'Abnormal'
                        ? 'text-[#B45309]'
                        : 'text-[#16A37A]'
                    }`}
                  >
                    {lab.resultStatus}
                  </span>
                </div>
                {Array.isArray(lab.results) && lab.results.length > 0 && (
                  <div className="space-y-1 text-[12px] pt-1 border-t border-[#F1F5F7]">
                    {lab.results.map((r, i) => (
                      <div key={i} className="flex justify-between">
                        <span className="text-[#64748B]">{r.parameter}</span>
                        <span className="font-medium text-[#172B3A] tabular-nums">
                          {r.value} {r.unit !== '—' ? r.unit : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenResultsModal(lab)}
                    className="h-8 px-3 rounded-lg bg-[#147F80] text-[12px] font-medium text-white"
                  >
                    {lab.verificationStatus === 'Verified' ? 'Review' : 'Enter / Verify'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Request Retesting Modal */}
      <Modal
        isOpen={Boolean(retestTarget)}
        onClose={() => setRetestTarget(null)}
        title={`Request Retesting · ${retestTarget?.id || ''}`}
        subtitle={
          retestTarget ? `${retestTarget.patientName} · ${retestTarget.testName}` : ''
        }
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setRetestTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" form="retest-form" variant="danger" size="sm">
              Confirm Retest
            </Button>
          </div>
        }
      >
        <form id="retest-form" onSubmit={handleConfirmRetest} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRetestMode('analyzer')}
              className={`p-2.5 rounded-lg border text-left transition-colors ${
                retestMode === 'analyzer'
                  ? 'bg-[#EFF6FF] border-[#4285C5] text-[#172B3A] font-semibold'
                  : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#64748B]'
              }`}
            >
              Repeat on Analyzer
            </button>
            <button
              type="button"
              onClick={() => setRetestMode('specimen')}
              className={`p-2.5 rounded-lg border text-left transition-colors ${
                retestMode === 'specimen'
                  ? 'bg-[#FEF2F2] border-[#DC5353] text-[#172B3A] font-semibold'
                  : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#64748B]'
              }`}
            >
              New Specimen Redraw
            </button>
          </div>

          <div>
            <label className="block font-medium text-[#172B3A] mb-1">
              Pathologist / QC Rejection Reason *
            </label>
            <textarea
              rows={3}
              required
              value={retestReason}
              onChange={(e) => setRetestReason(e.target.value)}
              placeholder="Document calibration outlier or delta check failure..."
              className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white text-[#172B3A]"
            />
          </div>
        </form>
      </Modal>

      {/* Patient Diagnostic History Drawer */}
      <AdminDrawer
        isOpen={Boolean(historyPatientId)}
        onClose={() => setHistoryPatientId(null)}
        title={activePatientMeta?.patientName || 'Patient Lab History'}
        subtitle={`MRN: ${historyPatientId || ''} · ${patientHistoryRecords.length} Diagnostic Record(s)`}
        widthClass="max-w-[520px]"
      >
        <div className="divide-y divide-[#EEF2F5]">
          {patientHistoryRecords.map((rec) => (
            <div key={rec.id} className="py-3.5 space-y-1.5 text-[12.5px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[#172B3A]">
                  <span className="font-mono text-[#64748B] mr-1.5">{rec.id}</span>
                  {rec.testName}
                </span>
                <span className="text-[11.5px] text-[#64748B] tabular-nums">
                  {formatDate(rec.requestDate)}
                </span>
              </div>
              <p className="text-[12px] text-[#64748B]">
                Ordered by {rec.doctorName} &middot; Result: {rec.resultStatus}
              </p>
              {Array.isArray(rec.results) && rec.results.length > 0 && (
                <div className="pt-1 space-y-1">
                  {rec.results.map((r, i) => (
                    <div key={i} className="flex justify-between text-[12px]">
                      <span className="text-[#64748B]">{r.parameter}</span>
                      <span className="font-medium text-[#172B3A] tabular-nums">
                        {r.value} {r.unit !== '—' ? r.unit : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {rec.verificationStatus === 'Verified' && (
                <div className="pt-1 text-right">
                  <button
                    type="button"
                    onClick={() => onOpenReportModal(rec)}
                    className="text-[12px] font-medium text-[#147F80] hover:underline"
                  >
                    Preview Report &rarr;
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </AdminDrawer>
    </div>
  );
}
