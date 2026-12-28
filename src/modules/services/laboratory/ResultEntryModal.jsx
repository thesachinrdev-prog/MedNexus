import React, { useEffect, useState } from 'react';
import { ClipboardCheck, ShieldAlert } from 'lucide-react';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import { getTemplateForTest } from './labCatalog';

const ANALYZER_DOCTORS_SIGNOFF = [
  'Dr. S. Subramanian (MD Pathology)',
  'Dr. K. Anitha (Clinical Biochemistry)',
  'Dr. R. Karthikeyan (Hematopathology)',
];

const TECHNICIANS = [
  'S. Vigneshwaran (Sr. MLT)',
  'K. Mahalakshmi (Hematology)',
  'R. Prasanna (Biochemistry)',
  'Dr. P. Deepika (Microbiology)',
];

/**
 * Modular Clinical Result Entry & Pathologist Sign-Off Modal (Section 14: ResultEntryModal).
 */
export default function ResultEntryModal({ lab, onClose, onSave }) {
  const [resultRows, setResultRows] = useState([]);
  const [resultStatus, setResultStatus] = useState('Normal');
  const [remarks, setRemarks] = useState('');
  const [assignedTechnician, setAssignedTechnician] = useState(TECHNICIANS[0]);
  const [verifiedBy, setVerifiedBy] = useState(ANALYZER_DOCTORS_SIGNOFF[0]);

  useEffect(() => {
    if (!lab) return;
    const rows =
      Array.isArray(lab.results) && lab.results.length > 0
        ? lab.results.map((r) => ({ ...r }))
        : getTemplateForTest(lab.testName).map((r) => ({ ...r }));
    setResultRows(rows);
    setResultStatus(lab.resultStatus === 'Pending' ? 'Normal' : lab.resultStatus || 'Normal');
    setRemarks(lab.remarks || '');
    setAssignedTechnician(lab.assignedTechnician || TECHNICIANS[0]);
    setVerifiedBy(lab.verifiedBy || ANALYZER_DOCTORS_SIGNOFF[0]);
  }, [lab]);

  const handleSubmit = (mode) => {
    onSave({
      mode,
      resultRows: resultRows.filter((r) => r.parameter?.trim()),
      resultStatus,
      remarks: remarks.trim(),
      assignedTechnician,
      verifiedBy,
    });
  };

  return (
    <Modal
      isOpen={Boolean(lab)}
      onClose={onClose}
      title={lab ? `Assay Results & Verification · ${lab.id}` : 'Assay Results'}
      subtitle={lab ? `${lab.testName} · ${lab.patientName} (${lab.patientId})` : ''}
      size="lg"
      footer={
        lab && (
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => handleSubmit('draft')}>
                Save Draft
              </Button>
              <Button
                variant={resultStatus === 'Critical' ? 'danger' : 'primary'}
                size="sm"
                icon={ClipboardCheck}
                onClick={() => handleSubmit('verified')}
              >
                Verify &amp; Release Report
              </Button>
            </div>
          </div>
        )
      }
    >
      {lab && (
        <div className="space-y-4 text-xs">
          {/* Restrained Clinical Interpretation Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              {
                id: 'Normal',
                label: 'Normal',
                desc: 'Within reference limits',
                activeCls: 'border-[#16A37A] bg-[#ECFDF5]/60 text-[#16A37A] font-semibold',
              },
              {
                id: 'Abnormal',
                label: 'Abnormal',
                desc: 'Outside reference bounds',
                activeCls: 'border-[#D97706] bg-[#FFFBEB]/60 text-[#B45309] font-semibold',
              },
              {
                id: 'Critical',
                label: 'Critical',
                desc: 'Escalates urgent clinical alert',
                activeCls: 'border-[#DC2626] bg-[#FEF2F2]/60 text-[#DC2626] font-semibold',
              },
            ].map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => setResultStatus(tier.id)}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  resultStatus === tier.id
                    ? tier.activeCls
                    : 'border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[#172B3A]'
                }`}
              >
                <p className="text-[13px] font-semibold">{tier.label}</p>
                <p className="text-[11.5px] opacity-80 mt-0.5">{tier.desc}</p>
              </button>
            ))}
          </div>

          {resultStatus === 'Critical' && (
            <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#DC2626]">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>
                Signing off as <strong>Critical</strong> automatically triggers an immediate Clinical Alert to the referring physician.
              </span>
            </div>
          )}

          {/* Measured Parameters */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-[#172B3A]">Measured Analyte Parameters</p>
              <button
                type="button"
                onClick={() =>
                  setResultRows((prev) => [
                    ...prev,
                    { parameter: '', value: '', unit: '', referenceRange: '' },
                  ])
                }
                className="font-medium text-[#147F80] hover:underline"
              >
                + Add Parameter
              </button>
            </div>

            <div className="border border-[#E5EDF1] rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[#64748B]">
                  <tr>
                    <th className="px-3 py-2 font-medium">Parameter</th>
                    <th className="px-3 py-2 font-medium">Observed Value</th>
                    <th className="px-3 py-2 font-medium">Units</th>
                    <th className="px-3 py-2 font-medium">Reference Range</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F5]">
                  {resultRows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="p-2">
                        <input
                          type="text"
                          value={row.parameter}
                          onChange={(e) =>
                            setResultRows((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, parameter: e.target.value } : r
                              )
                            )
                          }
                          placeholder="Parameter"
                          className="w-full h-8 px-2 border border-[#E5EDF1] rounded bg-white text-[#172B3A]"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={row.value}
                          onChange={(e) =>
                            setResultRows((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, value: e.target.value } : r
                              )
                            )
                          }
                          placeholder="Value"
                          className="w-full h-8 px-2 font-semibold border border-[#E5EDF1] rounded bg-white text-[#172B3A]"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={row.unit}
                          onChange={(e) =>
                            setResultRows((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, unit: e.target.value } : r
                              )
                            )
                          }
                          placeholder="Units"
                          className="w-full h-8 px-2 border border-[#E5EDF1] rounded bg-white text-[#64748B]"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={row.referenceRange}
                          onChange={(e) =>
                            setResultRows((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, referenceRange: e.target.value } : r
                              )
                            )
                          }
                          placeholder="Range"
                          className="w-full h-8 px-2 border border-[#E5EDF1] rounded bg-white text-[#64748B]"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[#172B3A] mb-1">
                Assigned Technologist
              </label>
              <select
                value={assignedTechnician}
                onChange={(e) => setAssignedTechnician(e.target.value)}
                className="w-full h-9 px-2.5 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              >
                {TECHNICIANS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#172B3A] mb-1">
                Verifying Pathologist
              </label>
              <select
                value={verifiedBy}
                onChange={(e) => setVerifiedBy(e.target.value)}
                className="w-full h-9 px-2.5 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              >
                {ANALYZER_DOCTORS_SIGNOFF.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-[#172B3A] mb-1">
              Clinical Remarks &amp; Correlation
            </label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Diagnostic remarks or clinical follow-up note..."
              className="w-full px-3 py-2 border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white text-[#172B3A]"
            />
          </div>
        </div>
      )}
    </Modal>
  );
}
