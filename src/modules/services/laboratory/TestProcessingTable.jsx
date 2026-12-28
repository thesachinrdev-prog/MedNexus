import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { ArrowRight, CheckCircle2, Clock, FlaskConical, Search } from 'lucide-react';
import { PROCESSING_STAGES } from './labCatalog';

const TECHNICIANS = [
  'S. Vigneshwaran (Sr. MLT)',
  'K. Mahalakshmi (Hematology)',
  'R. Prasanna (Biochemistry)',
  'Dr. P. Deepika (Microbiology)',
];

const ANALYZER_STATES = ['Queued', 'Running', 'Calibration Check', 'Completed'];
const QC_STATES = ['Pending QC', 'QC Passed', 'Repeat QC'];

/**
 * Structured Laboratory Processing & Quality Control Table (Section 08).
 * Displays discrete real checkpoint stages, analyzer status, QC status,
 * honest elapsed duration, and last updated timestamp without artificial percentage bars.
 */
export default function TestProcessingTable({
  hydratedLabs = [],
  onUpdateLab,
  onOpenResultsModal,
}) {
  const [stageFilter, setStageFilter] = useState('All');
  const [qcFilter, setQcFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showDelayedOnly, setShowDelayedOnly] = useState(false);

  const processingPool = useMemo(
    () =>
      hydratedLabs.filter(
        (l) => l.sampleStatusDisplay === 'Collected' && l.verificationStatus !== 'Verified'
      ),
    [hydratedLabs]
  );

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return processingPool.filter((l) => {
      if (stageFilter !== 'All' && l.processingStage !== stageFilter) return false;
      if (qcFilter !== 'All' && l.qcStatus !== qcFilter) return false;
      if (showDelayedOnly && !l.isDelayed) return false;
      if (!q) return true;
      return (
        l.id.toLowerCase().includes(q) ||
        l.sampleId.toLowerCase().includes(q) ||
        l.patientName.toLowerCase().includes(q) ||
        l.testName.toLowerCase().includes(q) ||
        l.analyzerName.toLowerCase().includes(q)
      );
    });
  }, [processingPool, stageFilter, qcFilter, showDelayedOnly, search]);

  const delayedCount = useMemo(
    () => processingPool.filter((l) => l.isDelayed).length,
    [processingPool]
  );

  const handleAdvanceStage = (lab) => {
    const idx = PROCESSING_STAGES.indexOf(lab.processingStage);
    const nextIdx = idx >= 0 && idx < PROCESSING_STAGES.length - 1 ? idx + 1 : idx;
    const nextStage = PROCESSING_STAGES[nextIdx];
    const nowTime = dayjs().format('YYYY-MM-DD HH:mm');

    onUpdateLab(lab.id, {
      testStatus: 'Processing',
      processingStage: nextStage,
      qcStatus: nextStage !== 'Specimen Logged' ? 'QC Passed' : lab.qcStatus,
      analyzerStatus:
        nextStage === 'Pathologist Sign-Off'
          ? 'Completed'
          : nextStage === 'Analyzer Run'
          ? 'Running'
          : lab.analyzerStatus,
      processingStartedAt: lab.processingStartedAt || nowTime,
      ...(nextStage === 'Pathologist Sign-Off'
        ? { verificationStatus: 'Awaiting Verification' }
        : {}),
    });
  };

  return (
    <div className="space-y-4 pt-1">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-[220px] lg:max-w-md">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search request ID, patient, test, or analyzer..."
            className="w-full h-9 pl-9 pr-3 text-[13px] bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={qcFilter}
            onChange={(e) => setQcFilter(e.target.value)}
            aria-label="Filter quality control status"
            className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All QC States</option>
            {QC_STATES.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>

          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            aria-label="Filter processing checkpoint"
            className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Checkpoints</option>
            {PROCESSING_STAGES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowDelayedOnly((v) => !v)}
            className={`h-9 px-3 rounded-lg border text-[12px] font-medium transition-colors ${
              showDelayedOnly
                ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
                : 'bg-white border-[#E5EDF1] text-[#64748B] hover:text-[#172B3A]'
            }`}
          >
            Delayed ({delayedCount})
          </button>
        </div>
      </div>

      {visibleRows.length === 0 ? (
        <div className="bg-white border border-[#E5EDF1] rounded-lg p-12 text-center">
          <FlaskConical className="w-7 h-7 text-[#94A3B8] mx-auto mb-2" />
          <p className="text-[14px] font-medium text-[#172B3A]">
            No assays actively processing under current filters
          </p>
          <p className="text-[12.5px] text-[#64748B] mt-1">
            Confirm pending draws in Sample Collection to queue specimens onto analyzers.
          </p>
        </div>
      ) : (
        <>
        <div className="hidden md:block bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10">
                <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11.5px] font-medium text-[#64748B]">
                  <th className="py-3 px-4">Active Request &amp; Patient</th>
                  <th className="py-3 px-4">Analyzer &amp; Run State</th>
                  <th className="py-3 px-4">Workflow Checkpoint</th>
                  <th className="py-3 px-4">Quality Control</th>
                  <th className="py-3 px-4">Assigned Technician</th>
                  <th className="py-3 px-4 whitespace-nowrap">Duration &amp; Updated</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F5]">
                {visibleRows.map((lab) => {
                  const stageIdx = Math.max(
                    0,
                    PROCESSING_STAGES.indexOf(lab.processingStage)
                  );
                  const isAtSignOff = stageIdx === PROCESSING_STAGES.length - 1;

                  return (
                    <tr key={lab.id} className="hover:bg-[#FAFBFC] transition-colors">
                      <td className="py-3.5 px-4 align-top min-w-[190px]">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[12px] font-medium text-[#172B3A]">
                            {lab.id}
                          </span>
                          {lab.isDelayed && (
                            <span className="text-[11px] font-medium text-[#B45309]">
                              · Delayed
                            </span>
                          )}
                        </div>
                        <p className="text-[13.5px] font-medium text-[#172B3A] mt-0.5">
                          {lab.testName}
                        </p>
                        <p className="text-[12px] text-[#64748B]">
                          {lab.patientName}{' '}
                          <span className="font-mono text-[#147F80]">({lab.patientId})</span>
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-top min-w-[170px]">
                        <p className="text-[12.5px] font-medium text-[#172B3A] mb-1">
                          {lab.analyzerName}
                        </p>
                        <select
                          value={lab.analyzerStatus}
                          onChange={(e) =>
                            onUpdateLab(lab.id, {
                              analyzerStatus: e.target.value,
                              testStatus:
                                e.target.value === 'Running' ? 'Processing' : lab.testStatus,
                              processingStartedAt:
                                lab.processingStartedAt || dayjs().format('YYYY-MM-DD HH:mm'),
                            })
                          }
                          aria-label={`Analyzer status for ${lab.id}`}
                          className="h-8 px-2 text-[12px] border border-[#E5EDF1] rounded-md bg-white text-[#172B3A]"
                        >
                          {ANALYZER_STATES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Discrete Checkpoint Indicator derived strictly from real stage */}
                      <td className="py-3.5 px-4 align-top min-w-[210px]">
                        <p className="text-[12.5px] font-medium text-[#172B3A] mb-1.5">
                          {lab.processingStage}
                        </p>
                        <div className="flex items-center gap-1.5">
                          {PROCESSING_STAGES.map((st, idx) => {
                            const passed = idx < stageIdx;
                            const current = idx === stageIdx;
                            return (
                              <div key={st} title={st} className="flex items-center gap-1">
                                {passed ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#147F80]" />
                                ) : (
                                  <span
                                    className={`w-2 h-2 rounded-full ${
                                      current
                                        ? 'bg-[#4285C5] ring-2 ring-[#BFDBFE]'
                                        : 'bg-[#E2E8F0]'
                                    }`}
                                  />
                                )}
                                {idx < PROCESSING_STAGES.length - 1 && (
                                  <span className="w-4 h-[1.5px] bg-[#E5EDF1]" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <select
                          value={lab.qcStatus}
                          onChange={(e) =>
                            onUpdateLab(lab.id, { qcStatus: e.target.value })
                          }
                          aria-label={`QC status for ${lab.id}`}
                          className={`h-8 px-2 text-[12px] font-medium border border-[#E5EDF1] rounded-md bg-white ${
                            lab.qcStatus === 'QC Passed'
                              ? 'text-[#16A37A]'
                              : lab.qcStatus === 'Repeat QC'
                              ? 'text-[#DC2626]'
                              : 'text-[#B45309]'
                          }`}
                        >
                          {QC_STATES.map((q) => (
                            <option key={q} value={q}>
                              {q}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <select
                          value={lab.assignedTechnician}
                          onChange={(e) =>
                            onUpdateLab(lab.id, { assignedTechnician: e.target.value })
                          }
                          aria-label={`Technician for ${lab.id}`}
                          className="h-8 px-2 text-[12px] border border-[#E5EDF1] rounded-md bg-[#FAFBFC] text-[#172B3A] max-w-[180px]"
                        >
                          {!TECHNICIANS.includes(lab.assignedTechnician) && (
                            <option value={lab.assignedTechnician}>
                              {lab.assignedTechnician}
                            </option>
                          )}
                          {TECHNICIANS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap text-[12px]">
                        <p className="font-medium text-[#172B3A] inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3 text-[#64748B]" />
                          {lab.processingDuration}
                        </p>
                        <p className="text-[11px] text-[#94A3B8] tabular-nums mt-0.5">
                          Updated {lab.lastUpdatedAt}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {!isAtSignOff && (
                            <button
                              type="button"
                              onClick={() => handleAdvanceStage(lab)}
                              className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[12px] font-medium text-[#172B3A] inline-flex items-center gap-1"
                            >
                              <span>Advance</span>
                              <ArrowRight className="w-3 h-3 text-[#147F80]" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenResultsModal(lab)}
                            className="h-8 px-3 rounded-lg bg-[#147F80] hover:bg-[#0F6566] text-[12px] font-medium text-white transition-colors"
                          >
                            {lab.verificationStatus === 'Awaiting Verification'
                              ? 'Verify'
                              : 'Enter Results'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Processing Cards */}
        <div className="md:hidden space-y-2.5">
          {visibleRows.map((lab) => {
            const stageIdx = Math.max(0, PROCESSING_STAGES.indexOf(lab.processingStage));
            const isAtSignOff = stageIdx === PROCESSING_STAGES.length - 1;
            return (
              <div
                key={lab.id}
                className="bg-white border border-[#E5EDF1] rounded-lg p-3.5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[12px] font-medium text-[#172B3A]">
                        {lab.id}
                      </span>
                      {lab.isDelayed && (
                        <span className="text-[11px] font-medium text-[#B45309]">· Delayed</span>
                      )}
                    </div>
                    <p className="text-[13.5px] font-medium text-[#172B3A] mt-0.5">
                      {lab.testName}
                    </p>
                    <p className="text-[12px] text-[#64748B]">
                      {lab.patientName}{' '}
                      <span className="font-mono text-[#147F80]">({lab.patientId})</span>
                    </p>
                  </div>
                  <div className="text-right text-[11px] text-[#64748B] shrink-0">
                    <p className="font-medium text-[#172B3A] inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3 text-[#64748B]" />
                      {lab.processingDuration}
                    </p>
                    <p className="text-[#94A3B8] tabular-nums mt-0.5">{lab.lastUpdatedAt}</p>
                  </div>
                </div>

                <div>
                  <p className="text-[12px] font-medium text-[#172B3A] mb-1">
                    {lab.processingStage}
                  </p>
                  <div className="flex items-center gap-1.5">
                    {PROCESSING_STAGES.map((st, idx) => {
                      const passed = idx < stageIdx;
                      const current = idx === stageIdx;
                      return (
                        <div key={st} title={st} className="flex items-center gap-1">
                          {passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#147F80]" />
                          ) : (
                            <span
                              className={`w-2 h-2 rounded-full ${
                                current
                                  ? 'bg-[#4285C5] ring-2 ring-[#BFDBFE]'
                                  : 'bg-[#E2E8F0]'
                              }`}
                            />
                          )}
                          {idx < PROCESSING_STAGES.length - 1 && (
                            <span className="w-4 h-[1.5px] bg-[#E5EDF1]" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={lab.analyzerStatus}
                    onChange={(e) =>
                      onUpdateLab(lab.id, {
                        analyzerStatus: e.target.value,
                        testStatus:
                          e.target.value === 'Running' ? 'Processing' : lab.testStatus,
                        processingStartedAt:
                          lab.processingStartedAt || dayjs().format('YYYY-MM-DD HH:mm'),
                      })
                    }
                    aria-label={`Mobile analyzer status for ${lab.id}`}
                    className="h-8 px-2 text-[12px] border border-[#E5EDF1] rounded-md bg-[#FAFBFC] text-[#172B3A]"
                  >
                    {ANALYZER_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <select
                    value={lab.qcStatus}
                    onChange={(e) => onUpdateLab(lab.id, { qcStatus: e.target.value })}
                    aria-label={`Mobile QC status for ${lab.id}`}
                    className={`h-8 px-2 text-[12px] font-medium border border-[#E5EDF1] rounded-md bg-[#FAFBFC] ${
                      lab.qcStatus === 'QC Passed'
                        ? 'text-[#16A37A]'
                        : lab.qcStatus === 'Repeat QC'
                        ? 'text-[#DC2626]'
                        : 'text-[#B45309]'
                    }`}
                  >
                    {QC_STATES.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EEF2F5]">
                  <select
                    value={lab.assignedTechnician}
                    onChange={(e) =>
                      onUpdateLab(lab.id, { assignedTechnician: e.target.value })
                    }
                    aria-label={`Mobile technician for ${lab.id}`}
                    className="h-8 px-2 text-[11.5px] border border-[#E5EDF1] rounded-md bg-[#FAFBFC] text-[#172B3A] max-w-[165px]"
                  >
                    {!TECHNICIANS.includes(lab.assignedTechnician) && (
                      <option value={lab.assignedTechnician}>{lab.assignedTechnician}</option>
                    )}
                    {TECHNICIANS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!isAtSignOff && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStage(lab)}
                        className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[12px] font-medium text-[#172B3A] inline-flex items-center gap-1"
                      >
                        <span>Advance</span>
                        <ArrowRight className="w-3 h-3 text-[#147F80]" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenResultsModal(lab)}
                      className="h-8 px-3 rounded-lg bg-[#147F80] hover:bg-[#0F6566] text-[12px] font-medium text-white"
                    >
                      {lab.verificationStatus === 'Awaiting Verification'
                        ? 'Verify'
                        : 'Enter Results'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        </>
      )}
    </div>
  );
}
