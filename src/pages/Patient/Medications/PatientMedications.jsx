import React, { useMemo, useState } from 'react';
import { Pill, Eye } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import MedicineThumb from '../../../components/common/MedicineThumb';
import Modal from '../../../components/common/Modal';
import { formatDate } from '../../../utils/formatters';
import {
  CARD,
  CARD_INTERACTIVE,
  PatientReveal,
  PatientFilterBar,
  EmptyMessage,
  InfoRow,
} from '../patientUi';

export default function PatientMedications() {
  const { activePatientId } = useUser();
  const { prescriptions, getDoctorById } = useHospital();

  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedRx, setSelectedRx] = useState(null);

  const allMyRx = useMemo(
    () =>
      prescriptions
        .filter((r) => r.patientId === activePatientId)
        .sort((a, b) => (b.prescribedDate || '').localeCompare(a.prescribedDate || '')),
    [prescriptions, activePatientId]
  );

  const myRx = useMemo(
    () =>
      statusFilter === 'All'
        ? allMyRx
        : allMyRx.filter((r) => r.status === statusFilter),
    [allMyRx, statusFilter]
  );

  const activeCount = allMyRx.filter((r) => r.status === 'Active').length;
  const completedCount = allMyRx.filter((r) => r.status === 'Completed').length;
  const selectedDoctor = selectedRx ? getDoctorById(selectedRx.doctorId) : null;

  return (
    <PatientReveal className="space-y-6">
      <PageHeader
        title="Prescriptions & Medications"
        subtitle="Review your active medications, dosage instructions, and prescribing doctor details."
      />

      <PatientFilterBar
        tabs={[
          { id: 'All', label: 'All Prescriptions', count: allMyRx.length },
          { id: 'Active', label: 'Active', count: activeCount },
          { id: 'Completed', label: 'Completed', count: completedCount },
        ]}
        activeId={statusFilter}
        onChange={setStatusFilter}
      />

      {myRx.length === 0 ? (
        <div className={CARD}>
          <EmptyMessage
            icon={Pill}
            title="No prescriptions available"
            description="Prescriptions issued by your care team will appear here."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {myRx.map((rx) => {
            const doc = getDoctorById(rx.doctorId);
            return (
              <div
                key={rx.id}
                className={`${CARD_INTERACTIVE} p-5 flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-start gap-4">
                    <MedicineThumb
                      src={rx.image}
                      name={rx.medication}
                      className="w-24 h-20 rounded-xl"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-[11px] font-medium text-[#147F80]">
                          {rx.id}
                        </span>
                        <Badge status={rx.status} />
                      </div>

                      <h3 className="text-[15px] font-semibold text-[#172B3A] mt-1 leading-snug">
                        {rx.medication}
                      </h3>

                      <div className="flex items-center gap-2 mt-2">
                        <Avatar
                          name={doc?.name || rx.doctorId}
                          src={doc?.photo}
                          size="xs"
                        />
                        <p className="text-xs text-[#64748B] truncate">
                          <span className="text-[#172B3A] font-medium">
                            {doc?.name || rx.doctorId}
                          </span>{' '}
                          · {formatDate(rx.prescribedDate)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 mt-4 pt-4 border-t border-[#F1F6F9]">
                    {[
                      { label: 'Dosage', value: rx.dosage },
                      { label: 'Frequency', value: rx.frequency },
                      { label: 'Duration', value: rx.duration },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="p-2.5 bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg"
                      >
                        <p className="text-[10px] uppercase tracking-wider text-[#64748B]">
                          {item.label}
                        </p>
                        <p className="text-xs font-semibold text-[#172B3A] mt-0.5 break-words">
                          {item.value || '—'}
                        </p>
                      </div>
                    ))}
                  </div>

                  {rx.instructions && (
                    <p className="text-xs text-[#64748B] mt-3.5 line-clamp-2 leading-relaxed">
                      <span className="font-semibold text-[#172B3A]">Instructions: </span>
                      {rx.instructions}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#F1F6F9] flex items-center justify-between">
                  <span className="text-[11px] text-[#64748B]">
                    {rx.appointmentId ? `Consultation ${rx.appointmentId}` : 'Outpatient Prescription'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedRx(rx)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#147F80] hover:underline"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Prescription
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
        title={selectedRx?.medication || 'Prescription Details'}
        subtitle={
          selectedRx
            ? `${selectedRx.id} · Prescribed ${formatDate(selectedRx.prescribedDate)}`
            : ''
        }
        size="md"
      >
        {selectedRx && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1]">
              <MedicineThumb
                src={selectedRx.image}
                name={selectedRx.medication}
                className="w-28 h-24 rounded-xl"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#147F80] font-medium">
                    {selectedRx.id}
                  </span>
                  <Badge status={selectedRx.status} />
                </div>
                <p className="text-base font-semibold text-[#172B3A]">
                  {selectedRx.medication}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <Avatar
                    name={selectedDoctor?.name || selectedRx.doctorId}
                    src={selectedDoctor?.photo}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#172B3A] truncate">
                      {selectedDoctor?.name || selectedRx.doctorId}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      {selectedDoctor?.specialization || 'Attending Physician'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <InfoRow label="Dosage" value={selectedRx.dosage} />
              <InfoRow label="Frequency" value={selectedRx.frequency} />
              <InfoRow label="Duration" value={selectedRx.duration} />
            </div>

            <div className="p-4 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1]">
              <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#64748B]">
                Clinical Dosage Instructions
              </p>
              <p className="text-xs text-[#172B3A] mt-1 leading-relaxed">
                {selectedRx.instructions || 'Take strictly as advised during your consultation.'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </PatientReveal>
  );
}
