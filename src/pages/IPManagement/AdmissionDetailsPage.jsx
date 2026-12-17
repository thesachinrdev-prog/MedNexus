import React, { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  BedDouble,
  Stethoscope,
  Calendar,
  ArrowLeftRight,
  LogOut,
  Save,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Modal from '../../components/common/Modal';
import { formatDate } from '../../utils/formatters';

export default function AdmissionDetailsPage() {
  const { admissionId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const ipBase = location.pathname.startsWith('/receptionist')
    ? '/receptionist/ip'
    : location.pathname.startsWith('/admin')
      ? '/admin/ip-management'
      : '/ip-management';
  const {
    admissions,
    beds,
    getPatientById,
    getDoctorById,
    updateAdmission,
    transferPatientBed,
    dischargePatient,
  } = useHospital();

  const admission = admissions.find((a) => a.id === admissionId);
  const patient = admission ? getPatientById(admission.patientId) : null;
  const doctor = admission ? getDoctorById(admission.doctorId) : null;

  const [status, setStatus] = useState(admission?.status || 'Admitted');
  const [diagnosis, setDiagnosis] = useState(admission?.diagnosis || '');
  const [expectedDischargeDate, setExpectedDischargeDate] = useState(
    admission?.expectedDischargeDate || ''
  );
  const [notes, setNotes] = useState(admission?.notes || '');
  const [dischargeConfirm, setDischargeConfirm] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  const availableBeds = beds.filter((b) => b.status === 'Available' || b.status === 'Reserved');
  const [selectedBedId, setSelectedBedId] = useState(availableBeds[0]?.id || '');

  if (!admission) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8">
        <EmptyState
          title="Admission record not found"
          description="The requested admission ID does not exist."
          actionLabel="Back to IP Management"
          onAction={() => navigate(ipBase)}
        />
      </div>
    );
  }

  const handleSave = (e) => {
    e.preventDefault();
    updateAdmission(admission.id, {
      status,
      diagnosis,
      expectedDischargeDate,
      notes,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(ipBase)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-ink-primary"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to IP Management
        </button>

        {admission.status !== 'Discharged' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedBedId(availableBeds[0]?.id || '');
                setTransferOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-ink-primary bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#147F80]" />
              Transfer Ward/Bed
            </button>
            <button
              type="button"
              onClick={() => setDischargeConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
            >
              <LogOut className="w-3.5 h-3.5" />
              Discharge Patient
            </button>
          </div>
        )}
      </div>

      {/* Admission Header */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={patient?.fullName || admission.patientId} size="lg" />
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-lg font-bold text-ink-primary">
                  {patient?.fullName || admission.patientId}
                </h1>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-navy-900">
                  {admission.id}
                </span>
                <Badge status={admission.status} />
              </div>
              <p className="text-xs text-slate-500 mt-1">{admission.admissionReason}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs border-t md:border-t-0 pt-3 md:pt-0">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80">
              <BedDouble className="w-4 h-4 text-teal-600" />
              <div>
                <p className="text-[10px] text-slate-500">Ward & Bed</p>
                <p className="font-semibold text-ink-primary">
                  {admission.ward} · {admission.bedNumber}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80">
              <Stethoscope className="w-4 h-4 text-[#147F80]" />
              <div>
                <p className="text-[10px] text-slate-500">Attending Doctor</p>
                <p className="font-semibold text-ink-primary">{doctor?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80">
              <Calendar className="w-4 h-4 text-amber-600" />
              <div>
                <p className="text-[10px] text-slate-500">Admitted On</p>
                <p className="font-semibold text-ink-primary">{formatDate(admission.admissionDate)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clinical Management Form */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-card space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Inpatient Care Plan & Progress</h2>
            <p className="text-xs text-slate-500">Update admission status, working diagnosis, and clinical rounds notes</p>
          </div>
          {admission.status !== 'Discharged' && (
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
            >
              <Save className="w-3.5 h-3.5" />
              Save Updates
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Admission Status</label>
            <select
              disabled={admission.status === 'Discharged'}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white disabled:bg-slate-50"
            >
              <option value="Admitted">Admitted</option>
              <option value="Under Treatment">Under Treatment</option>
              <option value="Ready for Discharge">Ready for Discharge</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Expected Discharge Date</label>
            <input
              type="date"
              disabled={admission.status === 'Discharged'}
              value={expectedDischargeDate}
              onChange={(e) => setExpectedDischargeDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg disabled:bg-slate-50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Room Number</label>
            <input
              type="text"
              readOnly
              value={admission.roomNumber}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Confirmed / Working Diagnosis</label>
          <input
            type="text"
            disabled={admission.status === 'Discharged'}
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg disabled:bg-slate-50"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Clinical Progress & Ward Notes</label>
          <textarea
            rows={4}
            disabled={admission.status === 'Discharged'}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg disabled:bg-slate-50"
          />
        </div>
      </form>

      <Modal
        isOpen={transferOpen}
        onClose={() => setTransferOpen(false)}
        title="Transfer Ward / Bed"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setTransferOpen(false)}
              className="px-3.5 py-2 text-xs font-medium border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (selectedBedId && transferPatientBed(admission.id, selectedBedId)) {
                  setTransferOpen(false);
                }
              }}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 rounded-lg"
            >
              Confirm Transfer
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-slate-600">Choose an available bed for transfer:</p>
          <select
            value={selectedBedId}
            onChange={(e) => setSelectedBedId(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            {availableBeds.map((b) => (
              <option key={b.id} value={b.id}>
                {b.bedNumber} · {b.ward} (Room {b.roomNumber})
              </option>
            ))}
          </select>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={dischargeConfirm}
        onClose={() => setDischargeConfirm(false)}
        onConfirm={() => {
          dischargePatient(admission.id);
          setStatus('Discharged');
        }}
        title="Complete Patient Discharge"
        message={`Discharging ${patient?.fullName} will close this IP admission and release bed ${admission.bedNumber}.`}
        confirmLabel="Discharge & Release Bed"
        variant="primary"
      />
    </div>
  );
}

