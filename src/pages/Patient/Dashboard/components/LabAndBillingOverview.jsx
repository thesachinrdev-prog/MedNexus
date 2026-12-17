import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, FlaskConical } from 'lucide-react';
import Badge from '../../../../components/common/Badge';
import Modal from '../../../../components/common/Modal';
import { formatDate, formatINR } from '../../../../utils/formatters';
import { InfoRow, PRIMARY_BUTTON } from '../../patientUi';

export default function LabAndBillingOverview({
  labs = [],
  invoices = [],
  pendingAmount = 0,
  getDoctorById,
}) {
  const [selectedLab, setSelectedLab] = useState(null);

  const recentLabs = [...labs]
    .sort((a, b) => (b.requestDate || '').localeCompare(a.requestDate || ''))
    .slice(0, 3);

  const recentPaid = invoices
    .filter((inv) => inv.paymentStatus === 'Paid')
    .sort((a, b) => (b.invoiceDate || '').localeCompare(a.invoiceDate || ''))
    .slice(0, 2);

  const recentInvoices = [...invoices]
    .sort((a, b) => (b.invoiceDate || '').localeCompare(a.invoiceDate || ''))
    .slice(0, 3);

  const primaryStatus = pendingAmount > 0 ? 'Balance Due' : 'Paid';

  return (
    <>
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Laboratory Reports */}
        <div className="lg:col-span-6 bg-white border border-[#E5EDF1] rounded-[12px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#F1F6F9] flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-[#172B3A]">
                Recent Laboratory Reports
              </h2>
              <p className="text-[12px] text-[#64748B] mt-0.5">
                Diagnostic test orders and report status
              </p>
            </div>
            <Link
              to="/patient/reports"
              className="text-[12px] font-medium text-[#147F80] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              All Reports
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentLabs.length === 0 ? (
            <div className="p-6 text-[13px] text-[#64748B]">
              No laboratory tests are currently recorded on your file.
            </div>
          ) : (
            <div className="divide-y divide-[#F1F6F9]">
              {recentLabs.map((lab) => (
                <div
                  key={lab.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAFBFC] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] flex items-center justify-center shrink-0">
                      <FlaskConical className="w-4 h-4 text-[#147F80]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-[#172B3A] truncate">
                        {lab.testName}
                      </p>
                      <p className="text-[11.5px] text-[#64748B] tabular-nums mt-0.5 truncate">
                        {lab.id} · {formatDate(lab.requestDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <Badge status={lab.testStatus === 'Completed' ? lab.resultStatus : lab.testStatus} />
                    <button
                      type="button"
                      onClick={() => setSelectedLab(lab)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[12px] font-medium text-[#147F80] transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Report
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Billing Overview */}
        <div className="lg:col-span-6 bg-white border border-[#E5EDF1] rounded-[12px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#F1F6F9] flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-[#172B3A]">Billing Overview</h2>
              <p className="text-[12px] text-[#64748B] mt-0.5">
                Outstanding dues and recent statements
              </p>
            </div>
            <Link
              to="/patient/billing"
              className="text-[12px] font-medium text-[#147F80] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              View Billing
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="p-5 border-b border-[#F1F6F9] flex flex-wrap items-center justify-between gap-4 bg-[#FAFBFC]">
            <div>
              <p className="text-[12px] text-[#64748B]">Outstanding Balance</p>
              <p className="text-[26px] font-semibold tracking-[-0.025em] text-[#172B3A] tabular-nums mt-1 leading-none">
                {formatINR(pendingAmount)}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-[11.5px] text-[#64748B]">Account Status</p>
                <div className="mt-1">
                  <Badge status={primaryStatus === 'Paid' ? 'Paid' : 'Pending'} />
                </div>
              </div>
              {recentPaid[0] && (
                <div className="hidden sm:block pl-3 border-l border-[#E5EDF1] text-right">
                  <p className="text-[11.5px] text-[#64748B]">Last Paid Bill</p>
                  <p className="text-[13px] font-semibold text-[#172B3A] tabular-nums mt-0.5">
                    {formatINR(recentPaid[0].paidAmount)} · {recentPaid[0].id}
                  </p>
                </div>
              )}
            </div>
          </div>

          {recentInvoices.length === 0 ? (
            <div className="p-6 text-[13px] text-[#64748B]">
              No billing statements are currently associated with your account.
            </div>
          ) : (
            <div className="divide-y divide-[#F1F6F9]">
              {recentInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className="px-5 py-3 flex items-center justify-between gap-3 text-[12.5px] hover:bg-[#FAFBFC] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#172B3A] truncate">
                      {inv.department} Statement
                    </p>
                    <p className="text-[11.5px] text-[#64748B] tabular-nums mt-0.5">
                      {inv.id} · {formatDate(inv.invoiceDate)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-semibold text-[#172B3A] tabular-nums">
                      {formatINR(inv.totalAmount)}
                    </span>
                    <Badge status={inv.paymentStatus} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal
        isOpen={Boolean(selectedLab)}
        onClose={() => setSelectedLab(null)}
        title={selectedLab?.testName || 'Laboratory Report'}
        subtitle={
          selectedLab ? `${selectedLab.id} · ${formatDate(selectedLab.requestDate)}` : ''
        }
        size="md"
        footer={
          <Link
            to="/patient/reports"
            onClick={() => setSelectedLab(null)}
            className={PRIMARY_BUTTON}
          >
            Open Laboratory Reports
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      >
        {selectedLab && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1]">
              <InfoRow
                label="Ordering Physician"
                value={getDoctorById?.(selectedLab.doctorId)?.name || selectedLab.doctorId}
              />
              <InfoRow label="Test Status" value={selectedLab.testStatus} />
              <InfoRow label="Classification" value={selectedLab.resultStatus} />
            </div>

            {selectedLab.results?.length > 0 ? (
              <div className="border border-[#E5EDF1] rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAFBFC] text-[#64748B] border-b border-[#E5EDF1]">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Parameter</th>
                      <th className="px-4 py-2.5 font-medium">Measured</th>
                      <th className="px-4 py-2.5 font-medium">Reference Range</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F6F9]">
                    {selectedLab.results.map((r) => (
                      <tr key={r.parameter}>
                        <td className="px-4 py-2.5 font-medium text-[#172B3A]">{r.parameter}</td>
                        <td className="px-4 py-2.5 font-semibold text-[#147F80] tabular-nums">
                          {r.value} {r.unit}
                        </td>
                        <td className="px-4 py-2.5 text-[#64748B] tabular-nums">
                          {r.referenceRange}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-[#64748B] p-4 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1]">
                Sample status: {selectedLab.sampleStatus}. Quantitative measurements will appear once processing completes.
              </p>
            )}

            {selectedLab.remarks && (
              <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                <p className="text-[11px] font-medium text-[#64748B]">Laboratory Remarks</p>
                <p className="text-xs text-[#172B3A] mt-1">{selectedLab.remarks}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
