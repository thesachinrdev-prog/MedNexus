import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { Eye, RotateCcw, Search, TestTube2 } from 'lucide-react';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';

const COLLECTION_TEAM = [
  'Phlebotomy Desk A · Anitha S',
  'Phlebotomy Desk B · Karthik R',
  'ICU Bedside Draw · Sr. Divya',
  'Ward Collection Team · S. Vigneshwaran',
];

const QUICK_RECOLLECT_REASONS = [
  'Hemolyzed blood specimen',
  'Insufficient volume for assay',
  'Incorrect collection tube / anticoagulant',
  'Patient non-fasting for lipid/glucose draw',
];

/**
 * Editorial Specimen & Sample Collection Workspace (Section 07).
 * Includes collection instructions, phlebotomy assignment, timestamps,
 * sample status updates, confirmation modal trigger, recollection workflow, and patient drawer.
 */
export default function SampleCollectionWorkspace({
  hydratedLabs = [],
  onUpdateLab,
  onOpenCollectionConfirm,
  onViewRequest,
}) {
  const [filterMode, setFilterMode] = useState('pending');
  const [search, setSearch] = useState('');
  const [recollectTarget, setRecollectTarget] = useState(null);
  const [recollectReason, setRecollectReason] = useState('');

  const counts = useMemo(() => {
    const pending = hydratedLabs.filter((l) => l.sampleStatusDisplay === 'Sample Pending').length;
    const collected = hydratedLabs.filter((l) => l.sampleStatusDisplay === 'Collected').length;
    const recollection = hydratedLabs.filter(
      (l) => l.sampleStatusDisplay === 'Recollection Required'
    ).length;
    return { pending, collected, recollection, all: hydratedLabs.length };
  }, [hydratedLabs]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hydratedLabs.filter((l) => {
      if (filterMode === 'pending' && l.sampleStatusDisplay !== 'Sample Pending') return false;
      if (filterMode === 'collected' && l.sampleStatusDisplay !== 'Collected') return false;
      if (filterMode === 'recollection' && l.sampleStatusDisplay !== 'Recollection Required') {
        return false;
      }
      if (!q) return true;
      return (
        l.sampleId.toLowerCase().includes(q) ||
        l.id.toLowerCase().includes(q) ||
        l.patientName.toLowerCase().includes(q) ||
        l.patientId.toLowerCase().includes(q) ||
        l.testName.toLowerCase().includes(q)
      );
    });
  }, [hydratedLabs, filterMode, search]);

  const handleDirectStatusChange = (lab, nextStatus) => {
    if (nextStatus === 'Recollection Required') {
      setRecollectTarget(lab);
      setRecollectReason('');
      return;
    }
    if (nextStatus === 'Collected') {
      onUpdateLab(lab.id, {
        sampleStatus: 'Collected',
        testStatus: lab.testStatus === 'Requested' ? 'Sample Collected' : lab.testStatus,
        collectionTime: lab.collectionTime || dayjs().format('YYYY-MM-DD HH:mm'),
        recollectionNote: '',
      });
      return;
    }
    onUpdateLab(lab.id, {
      sampleStatus: 'Pending',
      testStatus: 'Requested',
      collectionTime: '',
    });
  };

  const handleConfirmRecollection = (e) => {
    e.preventDefault();
    if (!recollectTarget) return;
    onUpdateLab(recollectTarget.id, {
      sampleStatus: 'Recollection Required',
      testStatus: 'Requested',
      qcStatus: 'Repeat QC',
      recollectionNote: recollectReason.trim() || 'Hemolyzed or insufficient specimen volume',
    });
    setRecollectTarget(null);
    setRecollectReason('');
  };

  return (
    <div className="space-y-4 pt-1">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-5 text-[13px]">
          {[
            { id: 'pending', label: 'Pending Collection', count: counts.pending },
            { id: 'recollection', label: 'Recollection', count: counts.recollection },
            { id: 'collected', label: 'Collected', count: counts.collected },
            { id: 'all', label: 'All Specimens', count: counts.all },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`transition-colors ${
                filterMode === tab.id
                  ? 'font-semibold text-[#172B3A] underline decoration-[#147F80] decoration-2 underline-offset-[6px]'
                  : 'font-medium text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              {tab.label}{' '}
              <span className="text-[#94A3B8] font-normal tabular-nums ml-1">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sample ID, patient, test..."
            className="w-full h-9 pl-9 pr-3 text-[13px] bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
          />
        </div>
      </div>

      {/* Desktop Structured Table */}
      <div className="hidden md:block bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11.5px] font-medium text-[#64748B]">
                <th className="py-3 px-4 whitespace-nowrap">Sample &amp; Request ID</th>
                <th className="py-3 px-4">Patient Details</th>
                <th className="py-3 px-4">Test, Sample Type &amp; Instructions</th>
                <th className="py-3 px-4">Assigned Staff</th>
                <th className="py-3 px-4 whitespace-nowrap">Timestamp</th>
                <th className="py-3 px-4 whitespace-nowrap">Sample Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F5]">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[13px] text-[#64748B]">
                    No specimen orders match this view.
                  </td>
                </tr>
              ) : (
                rows.map((lab) => (
                  <tr key={lab.id} className="hover:bg-[#FAFBFC] transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap align-top">
                      <span className="font-mono text-[12px] font-medium text-[#147F80] block">
                        {lab.sampleId}
                      </span>
                      <span className="font-mono text-[11px] text-[#94A3B8]">{lab.id}</span>
                    </td>

                    <td className="py-3.5 px-4 align-top min-w-[150px]">
                      <p className="text-[14px] font-medium text-[#172B3A]">{lab.patientName}</p>
                      <p className="text-[12px] text-[#64748B]">
                        <span className="font-mono text-[#147F80]">{lab.patientId}</span> &middot;{' '}
                        {lab.patientBloodGroup || 'Group —'}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 align-top max-w-sm">
                      <p className="text-[13.5px] font-medium text-[#172B3A]">{lab.testName}</p>
                      <p className="text-[12px] text-[#172B3A] inline-flex items-center gap-1 mt-0.5">
                        <TestTube2 className="w-3.5 h-3.5 text-[#147F80] shrink-0" />
                        <span>{lab.sampleType}</span>
                      </p>
                      <p className="text-[11.5px] text-[#64748B] mt-0.5 leading-snug">
                        {lab.collectionInstructions}
                      </p>
                      {lab.recollectionNote && (
                        <p className="text-[11.5px] text-[#DC2626] mt-1 font-medium">
                          Recollection note: {lab.recollectionNote}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 align-top">
                      <select
                        value={lab.collectionStaff}
                        onChange={(e) =>
                          onUpdateLab(lab.id, { collectionStaff: e.target.value })
                        }
                        aria-label={`Technician for ${lab.sampleId}`}
                        className="h-8 px-2 text-[12px] bg-[#FAFBFC] border border-[#E5EDF1] rounded-md text-[#172B3A] max-w-[180px]"
                      >
                        {!COLLECTION_TEAM.includes(lab.collectionStaff) && (
                          <option value={lab.collectionStaff}>{lab.collectionStaff}</option>
                        )}
                        {COLLECTION_TEAM.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3.5 px-4 align-top text-[12px] text-[#64748B] tabular-nums whitespace-nowrap">
                      {lab.collectionTime || 'Awaiting draw'}
                    </td>

                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <select
                        value={lab.sampleStatusDisplay}
                        onChange={(e) => handleDirectStatusChange(lab, e.target.value)}
                        aria-label={`Update sample status for ${lab.sampleId}`}
                        className={`h-8 px-2 text-[12px] font-medium border border-[#E5EDF1] rounded-md bg-white ${
                          lab.sampleStatusDisplay === 'Collected'
                            ? 'text-[#16A37A]'
                            : lab.sampleStatusDisplay === 'Recollection Required'
                            ? 'text-[#DC2626]'
                            : 'text-[#B45309]'
                        }`}
                      >
                        <option value="Sample Pending">Sample Pending</option>
                        <option value="Collected">Collected</option>
                        <option value="Recollection Required">Recollection Required</option>
                      </select>
                    </td>

                    <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {lab.sampleStatusDisplay !== 'Collected' && (
                          <button
                            type="button"
                            onClick={() => onOpenCollectionConfirm(lab)}
                            className="h-8 px-3 rounded-lg bg-[#147F80] hover:bg-[#0F6566] text-[12px] font-medium text-white transition-colors"
                          >
                            Confirm Collection
                          </button>
                        )}
                        {lab.verificationStatus !== 'Verified' &&
                          lab.sampleStatusDisplay !== 'Recollection Required' && (
                            <button
                              type="button"
                              onClick={() => {
                                setRecollectTarget(lab);
                                setRecollectReason('');
                              }}
                              title="Mark Recollection"
                              className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#DC5353] text-[12px] text-[#DC5353] inline-flex items-center gap-1"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span className="hidden xl:inline">Recollect</span>
                            </button>
                          )}
                        <button
                          type="button"
                          onClick={() => onViewRequest(lab)}
                          title="View Patient & Request Details"
                          className="h-8 w-8 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[#64748B] hover:text-[#172B3A] inline-flex items-center justify-center"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Touch-Friendly Cards */}
      <div className="md:hidden divide-y divide-[#E5EDF1] bg-white border border-[#E5EDF1] rounded-lg">
        {rows.map((lab) => (
          <div key={lab.id} className="p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[11.5px] text-[#147F80]">{lab.sampleId}</span>
                <p className="text-[14px] font-semibold text-[#172B3A]">{lab.patientName}</p>
                <p className="text-[12px] text-[#64748B]">
                  {lab.testName} · {lab.sampleType}
                </p>
              </div>
              <span className="text-[12px] font-medium text-[#64748B]">
                {lab.sampleStatusDisplay}
              </span>
            </div>
            <p className="text-[11.5px] text-[#64748B]">{lab.collectionInstructions}</p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => onViewRequest(lab)}
                className="h-8 px-2.5 text-[12px] text-[#64748B]"
              >
                Patient Details
              </button>
              {lab.sampleStatusDisplay !== 'Collected' && (
                <button
                  type="button"
                  onClick={() => onOpenCollectionConfirm(lab)}
                  className="h-8 px-3 rounded-lg bg-[#147F80] text-[12px] font-medium text-white"
                >
                  Confirm Collection
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Mark Recollection Modal */}
      <Modal
        isOpen={Boolean(recollectTarget)}
        onClose={() => setRecollectTarget(null)}
        title={`Mark Specimen Recollection · ${recollectTarget?.sampleId || ''}`}
        subtitle={`${recollectTarget?.patientName || ''} · ${recollectTarget?.testName || ''}`}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setRecollectTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" form="recollect-form" variant="danger" size="sm">
              Confirm Recollection
            </Button>
          </div>
        }
      >
        <form id="recollect-form" onSubmit={handleConfirmRecollection} className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_RECOLLECT_REASONS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setRecollectReason(preset)}
                className={`px-2.5 py-1 rounded-md border text-[11.5px] transition-colors ${
                  recollectReason === preset
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#DC5353] font-medium'
                    : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#64748B]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <div>
            <label className="block font-medium text-[#172B3A] mb-1">
              Recollection Reason *
            </label>
            <textarea
              rows={3}
              required
              value={recollectReason}
              onChange={(e) => setRecollectReason(e.target.value)}
              placeholder="Document draw issue for phlebotomy team..."
              className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white text-[#172B3A]"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
