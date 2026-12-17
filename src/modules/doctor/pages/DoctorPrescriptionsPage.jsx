import React, { useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Pill,
  Printer,
  Download,
  Eye,
  Plus,
  CheckCircle2,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import SearchInput from '../../../components/common/SearchInput';
import { calculateAge, formatDate } from '../../../utils/formatters';
import { DocPage, DocSurface } from '../components/DoctorUI';

const FOOD_INSTRUCTIONS = [
  'After meals',
  'Before meals',
  'With food',
  'Empty stomach',
  'At bedtime',
];

const INPUT_CLASS =
  'w-full h-10 px-3 text-[13px] text-[#172B3A] bg-white border border-[#E5EDF1] rounded-[10px] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15';

export default function DoctorPrescriptionsPage() {
  const { activeDoctorId } = useUser();
  const {
    settings,
    doctors,
    prescriptions,
    patients,
    medicines,
    appointments,
    getPatientById,
    addPrescription,
    updatePrescriptionStatus,
    addToast,
  } = useHospital();

  const doctor = doctors.find((d) => d.id === activeDoctorId) || doctors[0];

  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [previewRx, setPreviewRx] = useState(null);

  const [form, setForm] = useState({
    patientId: patients[0]?.id || '',
    appointmentId: '',
    medication: medicines[0]?.name || 'Tab. Telmisartan 40mg',
    dosage: '1 tablet',
    frequency: 'Once daily',
    duration: '30 days',
    foodInstruction: 'After meals',
    notes: 'Monitor blood pressure weekly and maintain hydration.',
  });

  const myRx = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prescriptions.filter((r) => {
      if (r.doctorId !== activeDoctorId) return false;
      if (!q) return true;
      const pat = getPatientById(r.patientId);
      return (
        r.id.toLowerCase().includes(q) ||
        r.medication.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q)
      );
    });
  }, [prescriptions, activeDoctorId, search, getPatientById]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const created = addPrescription({
      patientId: form.patientId,
      doctorId: activeDoctorId,
      appointmentId: form.appointmentId,
      medication: form.medication,
      dosage: form.dosage,
      frequency: form.frequency,
      duration: form.duration,
      foodInstruction: form.foodInstruction,
      instructions: `${form.foodInstruction}${form.notes ? ` · ${form.notes}` : ''}`,
      status: 'Active',
    });
    setOpen(false);
    if (created) setPreviewRx(created);
  };

  const handleDownloadPDF = (rx) => {
    const pat = getPatientById(rx.patientId);
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });

    pdf.setFontSize(16);
    pdf.setTextColor(23, 43, 58);
    pdf.text(settings.hospitalName || 'MedNexus Medical Centre', 40, 48);

    pdf.setFontSize(10);
    pdf.setTextColor(100, 116, 139);
    pdf.text(
      `${doctor.name} · ${doctor.qualification} · ${doctor.department}`,
      40,
      66
    );
    pdf.line(40, 78, 555, 78);

    pdf.setFontSize(11);
    pdf.setTextColor(20, 127, 128);
    pdf.text(`DIGITAL PRESCRIPTION · ${rx.id}`, 40, 100);
    pdf.setTextColor(23, 43, 58);
    pdf.setFontSize(10);
    pdf.text(
      `Patient: ${pat?.fullName || rx.patientId} (${rx.patientId}) · ${calculateAge(pat?.dob)} yrs / ${
        pat?.gender || '—'
      }`,
      40,
      120
    );
    pdf.text(`Prescribed Date: ${formatDate(rx.prescribedDate)}`, 40, 136);
    if (pat?.allergies) {
      pdf.setTextColor(185, 28, 28);
      pdf.text(`Known Allergies: ${pat.allergies}`, 40, 152);
    }

    autoTable(pdf, {
      startY: 170,
      head: [['Medication', 'Dosage', 'Frequency', 'Duration', 'Instructions']],
      body: [
        [
          rx.medication,
          rx.dosage,
          rx.frequency,
          rx.duration,
          rx.instructions || rx.foodInstruction || 'As directed',
        ],
      ],
      styles: { fontSize: 10 },
      headStyles: { fillColor: [20, 127, 128] },
    });

    const finalY = pdf.lastAutoTable.finalY + 36;
    pdf.setFontSize(10);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`Authorized Signature: ${doctor.name} (${doctor.id})`, 40, finalY);

    pdf.save(`${rx.id}-prescription.pdf`);
    addToast(`Prescription ${rx.id} exported to PDF.`, 'success', 'PDF Exported');
  };

  const columns = [
    {
      key: 'id',
      label: 'Rx ID',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-[11.5px] font-semibold px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#E5EDF1] text-[#147F80]">
          {r.id}
        </span>
      ),
    },
    {
      key: 'patientId',
      label: 'Patient',
      render: (r) => {
        const pat = getPatientById(r.patientId);
        return (
          <div>
            <p className="text-[12.5px] font-semibold text-[#172B3A]">
              {pat?.fullName || r.patientId}
            </p>
            <p className="text-[11px] font-mono text-[#64748B]">{r.patientId}</p>
          </div>
        );
      },
    },
    {
      key: 'medication',
      label: 'Medication',
      render: (r) => (
        <div>
          <p className="text-[12.5px] font-semibold text-[#172B3A]">{r.medication}</p>
          <p className="text-[11px] text-[#64748B] truncate max-w-[230px]">
            {r.instructions || r.foodInstruction || 'As directed'}
          </p>
        </div>
      ),
    },
    {
      key: 'dosage',
      label: 'Dosage / Freq',
      render: (r) => (
        <span className="text-[12px] text-[#475569]">
          {r.dosage} · {r.frequency}
        </span>
      ),
    },
    { key: 'duration', label: 'Duration' },
    {
      key: 'prescribedDate',
      label: 'Date',
      render: (r) => <span className="text-[12px] tabular-nums">{formatDate(r.prescribedDate)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <Badge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div
          className="flex items-center justify-end gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setPreviewRx(r)}
            className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[11.5px] font-medium text-[#172B3A] inline-flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5 text-[#147F80]" />
            Preview / PDF
          </button>
          {r.status === 'Active' && (
            <button
              type="button"
              onClick={() => updatePrescriptionStatus(r.id, 'Completed')}
              className="h-8 px-2 rounded-lg text-[#159B70] hover:bg-[#ECFDF5]"
              title="Mark Completed"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const formPatient = getPatientById(form.patientId);

  return (
    <DocPage>
      <PageHeader
        title="Prescriptions"
        subtitle="Create structured prescriptions with food instructions, live Rx preview, PDF export, and printing."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            New Prescription
          </button>
        }
      />

      <div className="rounded-[14px] border border-[#E5EDF1] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search Rx ID, medication, or patient..."
          className="flex-1 max-w-md"
        />
        <span className="text-[12px] text-[#64748B] tabular-nums">
          {myRx.length} prescriptions issued by {doctor.name}
        </span>
      </div>

      <DataTable
        columns={columns}
        data={myRx}
        pageSize={8}
        onRowClick={setPreviewRx}
      />

      {/* Create Prescription + Live Preview Modal */}
      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Create Structured Prescription"
        subtitle="Select medicine from hospital formulary or enter custom medication."
        size="xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="rx-builder-form"
              className="h-9 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
            >
              Issue Prescription
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            id="rx-builder-form"
            onSubmit={handleSubmit}
            className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5"
          >
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                Patient *
              </label>
              <select
                value={form.patientId}
                onChange={(e) =>
                  setForm({ ...form, patientId: e.target.value, appointmentId: '' })
                }
                className={INPUT_CLASS}
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                Linked Consultation (Optional)
              </label>
              <select
                value={form.appointmentId}
                onChange={(e) => setForm({ ...form, appointmentId: e.target.value })}
                className={INPUT_CLASS}
              >
                <option value="">General Prescription</option>
                {appointments
                  .filter((a) => a.patientId === form.patientId && a.doctorId === activeDoctorId)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.id} · {formatDate(a.date)} ({a.timeSlot}) - {a.reason}
                    </option>
                  ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                Medicine Selection *
              </label>
              <select
                value={medicines.some((m) => m.name === form.medication) ? form.medication : ''}
                onChange={(e) => {
                  if (e.target.value) setForm({ ...form, medication: e.target.value });
                }}
                className={`${INPUT_CLASS} mb-2`}
              >
                {medicines.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name} · {m.category}
                  </option>
                ))}
                <option value="">Custom medication entry...</option>
              </select>
              <input
                type="text"
                required
                value={form.medication}
                onChange={(e) => setForm({ ...form, medication: e.target.value })}
                placeholder="Enter or customize medication name & strength"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                Dosage *
              </label>
              <input
                type="text"
                required
                value={form.dosage}
                onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                Frequency *
              </label>
              <input
                type="text"
                required
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                Duration *
              </label>
              <input
                type="text"
                required
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                Food Instructions
              </label>
              <select
                value={form.foodInstruction}
                onChange={(e) => setForm({ ...form, foodInstruction: e.target.value })}
                className={INPUT_CLASS}
              >
                {FOOD_INSTRUCTIONS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1">
                Additional Clinical Notes
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full px-3 py-2 text-[13px] border border-[#E5EDF1] rounded-[10px]"
              />
            </div>
          </form>

          {/* Live Prescription Preview */}
          <div className="lg:col-span-5">
            <DocSurface
              title="Live Prescription Preview"
              subtitle="Formatted clinical Rx output"
              action={<Pill className="w-4 h-4 text-[#147F80]" />}
              className="bg-[#FAFBFC]"
            >
              <div className="space-y-4 text-[12px]">
                <div className="border-b border-[#E5EDF1] pb-3">
                  <p className="text-[13.5px] font-bold text-[#172B3A]">
                    {settings.hospitalName}
                  </p>
                  <p className="text-[#64748B]">
                    {doctor.name} · {doctor.qualification}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-[#64748B]">
                    Patient:{' '}
                    <strong className="text-[#172B3A]">
                      {formPatient?.fullName || form.patientId}
                    </strong>{' '}
                    ({form.patientId})
                  </p>
                  <p className="text-[#64748B]">
                    {calculateAge(formPatient?.dob)} yrs · {formPatient?.gender || '—'} ·{' '}
                    Allergies:{' '}
                    <strong className="text-[#DC6262]">
                      {formPatient?.allergies || 'None'}
                    </strong>
                  </p>
                </div>

                <div className="p-3.5 rounded-[10px] bg-white border border-[#E5EDF1] space-y-1.5">
                  <p className="text-[11px] font-bold text-[#147F80] uppercase tracking-wider">
                    Rx Medication
                  </p>
                  <p className="text-[13.5px] font-semibold text-[#172B3A]">
                    {form.medication || '—'}
                  </p>
                  <p className="text-[#475569]">
                    {form.dosage} · {form.frequency} · {form.duration}
                  </p>
                  <p className="text-[#147F80] font-medium">{form.foodInstruction}</p>
                  {form.notes && (
                    <p className="text-[11.5px] text-[#64748B] pt-1 border-t border-[#F1F5F9]">
                      {form.notes}
                    </p>
                  )}
                </div>
              </div>
            </DocSurface>
          </div>
        </div>
      </Modal>

      {/* Printable / PDF Prescription Preview Modal */}
      <Modal
        isOpen={Boolean(previewRx)}
        onClose={() => setPreviewRx(null)}
        title={previewRx ? `Prescription Preview · ${previewRx.id}` : ''}
        subtitle="Printable digital prescription & PDF download"
        size="md"
        footer={
          previewRx && (
            <>
              <button
                type="button"
                onClick={() => handleDownloadPDF(previewRx)}
                className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px] font-medium inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-9 px-4 rounded-lg bg-[#147F80] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Rx
              </button>
            </>
          )
        }
      >
        {previewRx && (() => {
          const pat = getPatientById(previewRx.patientId);
          return (
            <div className="print-container rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-5 space-y-4 text-[12.5px]">
              <div className="flex items-start justify-between border-b border-[#E5EDF1] pb-3">
                <div>
                  <p className="text-[14.5px] font-bold text-[#172B3A]">
                    {settings.hospitalName}
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">
                    {doctor.name} · {doctor.qualification}
                  </p>
                </div>
                <Badge status={previewRx.status} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[11px] text-[#64748B]">Patient</p>
                  <p className="font-semibold text-[#172B3A]">
                    {pat?.fullName || previewRx.patientId} ({previewRx.patientId})
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Prescribed Date</p>
                  <p className="font-semibold text-[#172B3A]">
                    {formatDate(previewRx.prescribedDate)}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#E5EDF1] space-y-2">
                <p className="text-[14px] font-semibold text-[#172B3A]">
                  {previewRx.medication}
                </p>
                <p className="text-[#475569]">
                  Dosage: <strong>{previewRx.dosage}</strong> · Frequency:{' '}
                  <strong>{previewRx.frequency}</strong> · Duration:{' '}
                  <strong>{previewRx.duration}</strong>
                </p>
                <p className="text-[#147F80] font-medium">
                  Instructions: {previewRx.instructions || previewRx.foodInstruction || 'As directed'}
                </p>
              </div>
            </div>
          );
        })()}
      </Modal>
    </DocPage>
  );
}
