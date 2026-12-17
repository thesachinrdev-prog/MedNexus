import React, { useMemo, useState } from 'react';
import { Send, Plus, CheckCircle2 } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import { formatDate } from '../../../utils/formatters';
import { DocPage, DocSegmentedTabs, DocSurface } from '../components/DoctorUI';

const INPUT_CLASS =
  'w-full h-10 px-3 text-[13px] text-[#172B3A] bg-white border border-[#E5EDF1] rounded-[10px] focus:outline-none focus:border-[#147F80]';

export default function DoctorReferralsPage() {
  const { activeDoctorId } = useUser();
  const {
    referrals,
    patients,
    doctors,
    departments,
    getPatientById,
    getDoctorById,
    createReferral,
    updateReferralStatus,
  } = useHospital();

  const [tab, setTab] = useState('outgoing');
  const [open, setOpen] = useState(false);
  const [patientId, setPatientId] = useState(patients[0]?.id || '');
  const [toDepartment, setToDepartment] = useState(departments[1]?.name || 'Neurology');
  const [toDoctorId, setToDoctorId] = useState('');
  const [priority, setPriority] = useState('Routine');
  const [reason, setReason] = useState('');
  const [clinicalSummary, setClinicalSummary] = useState('');

  const targetDoctors = useMemo(
    () =>
      doctors.filter(
        (d) => d.department === toDepartment && d.id !== activeDoctorId
      ),
    [doctors, toDepartment, activeDoctorId]
  );

  const selectedToDocId =
    targetDoctors.find((d) => d.id === toDoctorId)?.id ||
    targetDoctors[0]?.id ||
    '';

  const filtered = useMemo(() => {
    const list = referrals || [];
    if (tab === 'outgoing') return list.filter((r) => r.fromDoctorId === activeDoctorId);
    if (tab === 'incoming') return list.filter((r) => r.toDoctorId === activeDoctorId);
    return list.filter(
      (r) => r.fromDoctorId === activeDoctorId || r.toDoctorId === activeDoctorId
    );
  }, [referrals, tab, activeDoctorId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    createReferral({
      patientId,
      fromDoctorId: activeDoctorId,
      toDoctorId: selectedToDocId,
      toDepartment,
      priority,
      reason: reason.trim(),
      clinicalSummary: clinicalSummary.trim(),
    });
    setOpen(false);
    setReason('');
    setClinicalSummary('');
  };

  return (
    <DocPage>
      <PageHeader
        title="Referrals"
        subtitle="Coordinate inter-departmental specialist consultations and track clinical handoffs."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            New Referral
          </button>
        }
      />

      <DocSegmentedTabs
        layoutId="doc-ref-tabs"
        value={tab}
        onChange={setTab}
        options={[
          {
            id: 'outgoing',
            label: 'Outgoing Referrals',
            count: (referrals || []).filter((r) => r.fromDoctorId === activeDoctorId).length,
          },
          {
            id: 'incoming',
            label: 'Incoming to Me',
            count: (referrals || []).filter((r) => r.toDoctorId === activeDoctorId).length,
          },
          {
            id: 'all',
            label: 'All Referrals',
            count: (referrals || []).filter(
              (r) => r.fromDoctorId === activeDoctorId || r.toDoctorId === activeDoctorId
            ).length,
          },
        ]}
      />

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <DocSurface>
            <p className="py-8 text-center text-[13px] text-[#64748B]">
              No specialist referrals in this view.
            </p>
          </DocSurface>
        ) : (
          filtered.map((ref) => {
            const pat = getPatientById(ref.patientId);
            const toDoc = getDoctorById(ref.toDoctorId);
            const fromDoc = getDoctorById(ref.fromDoctorId);
            return (
              <div
                key={ref.id}
                className="rounded-[14px] border border-[#E5EDF1] bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[11.5px] font-semibold px-2 py-0.5 rounded bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]">
                        {ref.id}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                          ref.priority === 'Urgent'
                            ? 'bg-[#FEF2F2] text-[#DC6262] border-[#FECACA]'
                            : 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                        }`}
                      >
                        {ref.priority}
                      </span>
                      <span className="text-[12px] text-[#64748B]">
                        {formatDate(ref.referralDate)}
                      </span>
                    </div>
                    <h3 className="mt-2 text-[14.5px] font-semibold text-[#172B3A]">
                      {pat?.fullName || ref.patientId}{' '}
                      <span className="font-mono text-[12px] font-normal text-[#64748B]">
                        ({ref.patientId})
                      </span>
                    </h3>
                    <p className="text-[12px] text-[#64748B] mt-0.5">
                      From <strong>{fromDoc?.name || ref.fromDoctorId}</strong> →{' '}
                      <strong className="text-[#147F80]">
                        {toDoc?.name || ref.toDepartment}
                      </strong>{' '}
                      ({ref.toDepartment})
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge status={ref.status === 'Accepted' ? 'Active' : ref.status} label={ref.status} />
                    {ref.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => updateReferralStatus(ref.id, 'Completed')}
                        className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] hover:bg-[#ECFDF5] text-[11.5px] font-medium text-[#159B70] inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-[10px] bg-[#FAFBFC] border border-[#E5EDF1] text-[12.5px] space-y-1">
                  <p className="font-semibold text-[#172B3A]">{ref.reason}</p>
                  {ref.clinicalSummary && (
                    <p className="text-[#64748B]">{ref.clinicalSummary}</p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Create Specialist Referral"
        subtitle="Refer patient to another specialist department with clinical context."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="doc-ref-form"
              className="h-9 px-4 rounded-lg bg-[#147F80] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              Send Referral
            </button>
          </>
        }
      >
        <form id="doc-ref-form" onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">Patient *</label>
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className={INPUT_CLASS}
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                Priority *
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                Target Department *
              </label>
              <select
                value={toDepartment}
                onChange={(e) => {
                  setToDepartment(e.target.value);
                  setToDoctorId('');
                }}
                className={INPUT_CLASS}
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                Receiving Specialist
              </label>
              <select
                value={selectedToDocId}
                onChange={(e) => setToDoctorId(e.target.value)}
                className={INPUT_CLASS}
              >
                {targetDoctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
              Referral Reason *
            </label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Neurological evaluation for persistent dizziness"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
              Clinical Summary
            </label>
            <textarea
              rows={3}
              value={clinicalSummary}
              onChange={(e) => setClinicalSummary(e.target.value)}
              placeholder="Relevant vitals, labs, and current medications..."
              className="w-full px-3 py-2 text-[13px] border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
        </form>
      </Modal>
    </DocPage>
  );
}
