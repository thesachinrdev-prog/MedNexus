import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye } from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';
import MedicineThumb from '../../../../components/common/MedicineThumb';
import Modal from '../../../../components/common/Modal';
import { formatDate } from '../../../../utils/formatters';
import { InfoRow } from '../../patientUi';

export default function MedicationOverview({ prescriptions = [], getDoctorById }) {
  const [selectedRx, setSelectedRx] = useState(null);
  const activeCount = prescriptions.filter((r) => r.status === 'Active').length;
  const displayed = prescriptions.slice(0, 3);
  const selectedDoc = selectedRx ? getDoctorById(selectedRx.doctorId) : null;

  return (
    <section aria-label="Medication Overview">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-3.5">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#172B3A]">
            Medication Overview
          </h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            {activeCount} active prescription{activeCount === 1 ? '' : 's'} on file
          </p>
        </div>
        <Link
          to="/patient/prescriptions"
          className="text-[12.5px] font-medium text-[#147F80] hover:underline inline-flex items-center gap-1 shrink-0"
        >
          View All Prescriptions ({prescriptions.length})
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {displayed.length === 0 ? (
        <div className="bg-white rounded-[12px] border border-[#E5EDF1] p-6 text-[13px] text-[#64748B]">
          No prescriptions are currently logged under your profile.
        </div>
      ) : (
        <div className="bg-white rounded-[12px] border border-[#E5EDF1] divide-y divide-[#F1F6F9] overflow-hidden">
          {displayed.map((rx) => {
            const doc = getDoctorById(rx.doctorId);
            return (
              <div
                key={rx.id}
                className="p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FAFBFC] transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <MedicineThumb
                    src={rx.image}
                    name={rx.medication}
                    className="w-16 h-12 rounded-lg shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[14px] font-semibold text-[#172B3A] truncate">
                        {rx.medication}
                      </h3>
                      {rx.strength && (
                        <span className="text-[11.5px] font-medium px-2 py-0.5 rounded bg-[#F1F6F9] text-[#172B3A]">
                          {rx.strength}
                        </span>
                      )}
                      <Badge status={rx.status} />
                    </div>
                    <p className="text-[12.5px] text-[#64748B] mt-1 truncate">
                      Dosage: <span className="text-[#172B3A] font-medium">{rx.dosage}</span>
                      <span className="mx-1.5 text-[#CBD5E1]">&middot;</span>
                      {rx.frequency}
                      <span className="mx-1.5 text-[#CBD5E1]">&middot;</span>
                      {rx.duration}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
                  <div className="md:text-right text-[12px]">
                    <p className="font-medium text-[#172B3A]">{doc?.name || rx.doctorId}</p>
                    <p className="text-[11.5px] text-[#64748B] tabular-nums">
                      Prescribed {formatDate(rx.prescribedDate)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedRx(rx)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[12px] font-medium text-[#147F80] transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Medicine Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedRx)}
        onClose={() => setSelectedRx(null)}
        title={selectedRx?.medication || 'Medicine Details'}
        subtitle={
          selectedRx
            ? `${selectedRx.id} · Prescribed ${formatDate(selectedRx.prescribedDate)}`
            : ''
        }
        size="md"
      >
        {selectedRx && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1]">
              <MedicineThumb
                src={selectedRx.image}
                name={selectedRx.medication}
                className="w-24 h-20 rounded-xl"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-[#147F80]">
                    {selectedRx.id}
                  </span>
                  <Badge status={selectedRx.status} />
                </div>
                <p className="text-base font-semibold text-[#172B3A]">
                  {selectedRx.medication}
                </p>
                <div className="flex items-center gap-2 pt-0.5">
                  <Avatar
                    name={selectedDoc?.name || selectedRx.doctorId}
                    src={selectedDoc?.photo}
                    size="xs"
                  />
                  <span className="text-xs text-[#64748B] truncate">
                    {selectedDoc?.name || selectedRx.doctorId} ·{' '}
                    {selectedDoc?.specialization || 'Attending Physician'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <InfoRow label="Strength" value={selectedRx.strength || '—'} />
              <InfoRow label="Dosage" value={selectedRx.dosage} />
              <InfoRow label="Frequency" value={selectedRx.frequency} />
              <InfoRow label="Duration" value={selectedRx.duration} />
            </div>

            <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
              <p className="text-[11px] font-medium text-[#64748B]">Recorded Instructions</p>
              <p className="text-xs text-[#172B3A] mt-1 leading-relaxed">
                {selectedRx.instructions || 'No additional instructions recorded.'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
