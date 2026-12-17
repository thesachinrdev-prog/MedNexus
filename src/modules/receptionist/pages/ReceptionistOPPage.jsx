import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import {
  ClipboardList,
  Plus,
  Search,
  Printer,
  Download,
  CheckCircle2,
  Clock,
  Stethoscope,
  Users,
  Eye,
  ReceiptIndianRupee,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import { calculateAge, formatDate, formatINR } from '../../../utils/formatters';
import { DeskPage, DeskStatCard, DeskSurface } from '../components/FrontDeskUI';

export default function ReceptionistOPPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    settings,
    opVisits,
    patients,
    doctors,
    departments,
    getPatientById,
    getDoctorById,
    registerOPVisit,
    updateOPVisit,
    createInvoice,
    addToast,
  } = useHospital();

  const today = dayjs().format('YYYY-MM-DD');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  // Create OP Modal
  const [createOpen, setCreateOpen] = useState(Boolean(location.state?.patientId));
  const [patientId, setPatientId] = useState(
    location.state?.patientId || patients[0]?.id || ''
  );
  const [department, setDepartment] = useState(departments[0]?.name || 'General Medicine');
  const [doctorId, setDoctorId] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [notes, setNotes] = useState('');
  const [generateOpBill, setGenerateOpBill] = useState(true);

  // Slip Preview Modal
  const [slipVisit, setSlipVisit] = useState(null);

  const deptDoctors = useMemo(
    () => doctors.filter((d) => d.department === department && d.status !== 'On Leave'),
    [doctors, department]
  );

  const activeDoctor =
    deptDoctors.find((d) => d.id === doctorId) || deptDoctors[0] || doctors[0];

  const kpis = useMemo(() => {
    const todays = opVisits.filter((v) => v.visitDate === today).length;
    const waiting = opVisits.filter(
      (v) => v.status === 'Waiting' || v.status === 'In Consultation'
    ).length;
    const completed = opVisits.filter((v) => v.status === 'Completed').length;
    return { total: opVisits.length, todays, waiting, completed };
  }, [opVisits, today]);

  const filteredVisits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return opVisits.filter((v) => {
      const pat = getPatientById(v.patientId);
      const doc = getDoctorById(v.doctorId);
      const matchesSearch =
        !q ||
        v.opNumber.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        (pat?.id || '').toLowerCase().includes(q) ||
        (doc?.name || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
      const matchesDept = deptFilter === 'All' || v.department === deptFilter;
      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [opVisits, search, statusFilter, deptFilter, getPatientById, getDoctorById]);

  const handleCreateOP = (e) => {
    e.preventDefault();
    if (!patientId || !activeDoctor?.id) return;

    const visit = registerOPVisit({
      patientId,
      doctorId: activeDoctor.id,
      department,
      visitDate: today,
      symptoms: symptoms.trim() || 'Outpatient consultation',
      diagnosis: 'Pending clinical evaluation',
      prescription: notes.trim() || 'To be updated after consultation',
      status: 'Waiting',
    });

    if (!visit) return;

    if (generateOpBill) {
      const regFee = Number(settings.consultationSettings?.opRegistrationFee) || 250;
      const consultFee = Number(activeDoctor.consultationFee) || 800;
      createInvoice({
        patientId,
        department,
        invoiceDate: today,
        dueDate: today,
        taxPercent: 0,
        discount: 0,
        paidAmount: 0,
        paymentMethod: 'Pending',
        items: [
          { description: `OP Registration Fee (${visit.opNumber})`, quantity: 1, unitPrice: regFee },
          {
            description: `Consultation · ${activeDoctor.name}`,
            quantity: 1,
            unitPrice: consultFee,
          },
        ],
      });
    }

    setCreateOpen(false);
    setSymptoms('');
    setNotes('');
    setSlipVisit(visit);
  };

  const handleDownloadSlipPDF = (visit) => {
    const pat = getPatientById(visit.patientId);
    const doc = getDoctorById(visit.doctorId);
    const pdf = new jsPDF({ unit: 'pt', format: 'a5' });

    pdf.setFontSize(14);
    pdf.setTextColor(20, 43, 59);
    pdf.text(settings.hospitalName || 'MedNexus Medical Centre', 28, 36);
    pdf.setFontSize(9);
    pdf.setTextColor(100, 116, 139);
    pdf.text('OUTPATIENT REGISTRATION SLIP', 28, 52);
    pdf.line(28, 60, 392, 60);

    pdf.setFontSize(12);
    pdf.setTextColor(20, 127, 128);
    pdf.text(`OP No: ${visit.opNumber}`, 28, 82);
    pdf.setTextColor(20, 43, 59);
    pdf.setFontSize(10);
    pdf.text(`Date: ${formatDate(visit.visitDate)}`, 260, 82);

    const rows = [
      ['Patient Name', `${pat?.fullName || visit.patientId} (${visit.patientId})`],
      ['Age / Gender', `${calculateAge(pat?.dob)} yrs / ${pat?.gender || '—'} · ${pat?.bloodGroup || '—'}`],
      ['Phone', pat?.phone || '—'],
      ['Department', visit.department],
      ['Consultant', doc?.name || visit.doctorId],
      ['OP Room', doc?.weeklySchedule?.[0]?.opRoom || 'Ground / OP Wing'],
      ['Chief Complaint', visit.symptoms || '—'],
      ['Status', visit.status],
    ];

    let y = 108;
    rows.forEach(([label, val]) => {
      pdf.setFont(undefined, 'bold');
      pdf.setTextColor(100, 116, 139);
      pdf.text(`${label}:`, 28, y);
      pdf.setFont(undefined, 'normal');
      pdf.setTextColor(20, 43, 59);
      pdf.text(String(val).slice(0, 52), 130, y);
      y += 22;
    });

    pdf.line(28, y + 8, 392, y + 8);
    pdf.setFontSize(8.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text(
      `Generated by Front Desk · ${settings.phone || ''}`,
      28,
      y + 24
    );

    pdf.save(`${visit.opNumber}-slip.pdf`);
    addToast(`OP slip ${visit.opNumber} downloaded as PDF.`, 'success', 'PDF Exported');
  };

  const columns = [
    {
      key: 'opNumber',
      label: 'OP Number',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-[11.5px] font-semibold px-2 py-0.5 rounded bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]">
          {r.opNumber}
        </span>
      ),
    },
    {
      key: 'patientId',
      label: 'Patient',
      sortable: true,
      sortValue: (r) => getPatientById(r.patientId)?.fullName || r.patientId,
      render: (r) => {
        const pat = getPatientById(r.patientId);
        return (
          <div className="flex items-center gap-2.5 min-w-[165px]">
            <Avatar name={pat?.fullName || r.patientId} size="xs" />
            <div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/receptionist/patients/${r.patientId}`);
                }}
                className="text-[12.5px] font-semibold text-[#172B3A] hover:text-[#147F80]"
              >
                {pat?.fullName || r.patientId}
              </button>
              <p className="text-[11px] text-[#64748B] font-mono">{r.patientId}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'doctorId',
      label: 'Doctor & Dept',
      sortable: true,
      render: (r) => {
        const doc = getDoctorById(r.doctorId);
        return (
          <div>
            <p className="text-[12.5px] font-medium text-[#172B3A]">{doc?.name || r.doctorId}</p>
            <p className="text-[11px] text-[#64748B]">{r.department}</p>
          </div>
        );
      },
    },
    {
      key: 'visitDate',
      label: 'Visit Date',
      sortable: true,
      render: (r) => <span className="text-[12px] tabular-nums">{formatDate(r.visitDate)}</span>,
    },
    {
      key: 'symptoms',
      label: 'Chief Complaint',
      render: (r) => (
        <span className="text-[12px] text-[#475569] line-clamp-1 max-w-[220px]">
          {r.symptoms || '—'}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <Badge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Slip & Actions',
      align: 'right',
      render: (r) => (
        <div
          className="flex items-center justify-end gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setSlipVisit(r)}
            className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] hover:bg-[#F8FAFC] text-[11.5px] font-medium text-[#172B3A] inline-flex items-center gap-1"
            title="View / Print OP Slip"
          >
            <Printer className="w-3.5 h-3.5 text-[#147F80]" />
            OP Slip
          </button>
          {r.status === 'Waiting' && (
            <button
              type="button"
              onClick={() => updateOPVisit(r.id, { status: 'In Consultation' })}
              className="h-8 px-2.5 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] text-[11.5px] font-semibold"
            >
              Start
            </button>
          )}
          {r.status === 'In Consultation' && (
            <button
              type="button"
              onClick={() => updateOPVisit(r.id, { status: 'Completed' })}
              className="h-8 px-2.5 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#159B70] border border-[#A7F3D0] text-[11.5px] font-semibold"
            >
              Complete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DeskPage>
      <PageHeader
        title="OP Registration"
        subtitle="Create outpatient visits, generate OP numbers linked to patient profiles, and print OP slips."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New OP Registration
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <DeskStatCard label="Today's OP Visits" value={kpis.todays} icon={ClipboardList} tone="teal" />
        <DeskStatCard label="Active OP Queue" value={kpis.waiting} icon={Clock} tone="amber" />
        <DeskStatCard label="Completed OP" value={kpis.completed} icon={CheckCircle2} tone="emerald" />
        <DeskStatCard label="Total OP Records" value={kpis.total} icon={Users} tone="slate" />
      </div>

      <div className="rounded-xl border border-[#E5EDF1] bg-white p-3.5 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by OP number, patient name, MRN, or doctor..."
            className="w-full h-9 pl-9 pr-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white focus:outline-none focus:border-[#147F80]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="h-9 px-3 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Statuses</option>
            <option value="Waiting">Waiting</option>
            <option value="In Consultation">In Consultation</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredVisits}
        pageSize={8}
        onRowClick={(r) => setSlipVisit(r)}
        emptyTitle="No OP visits found"
        emptyDescription="Register a new outpatient visit to generate an OP number."
        emptyActionLabel="New OP Registration"
        onEmptyAction={() => setCreateOpen(true)}
      />

      {/* Create OP Registration Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Register Outpatient Visit"
        subtitle="Generates an OP-YYYY-XXXX number linked directly to the patient's profile."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px] font-medium text-[#64748B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="op-reg-form"
              className="h-9 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
            >
              Generate OP Number & Slip
            </button>
          </>
        }
      >
        <form id="op-reg-form" onSubmit={handleCreateOP} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[12px] font-medium text-[#172B3A]">Patient Profile *</label>
              <button
                type="button"
                onClick={() => {
                  setCreateOpen(false);
                  navigate('/receptionist/register');
                }}
                className="text-[11.5px] font-semibold text-[#147F80] hover:underline"
              >
                + Register New Patient
              </button>
            </div>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id}) · {p.phone}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Department *
              </label>
              <select
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setDoctorId('');
                }}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Consulting Doctor *
              </label>
              <select
                value={activeDoctor?.id || ''}
                onChange={(e) => setDoctorId(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              >
                {deptDoctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({formatINR(d.consultationFee)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
              Chief Complaint / Symptoms
            </label>
            <input
              type="text"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="e.g., Persistent dry cough, mild fever for 2 days"
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
              Front-Desk Triage / Vitals Note
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Temp 99.4°F, BP 120/80 mmHg"
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            />
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] cursor-pointer">
            <span className="flex items-center gap-2 text-[12.5px] font-medium text-[#172B3A]">
              <input
                type="checkbox"
                checked={generateOpBill}
                onChange={(e) => setGenerateOpBill(e.target.checked)}
                className="w-4 h-4 rounded border-[#CBD5E1] text-[#147F80] focus:ring-[#147F80]"
              />
              Create OP Registration & Consultation Invoice
            </span>
            <span className="text-[12px] font-semibold text-[#147F80] tabular-nums">
              {formatINR(
                (Number(settings.consultationSettings?.opRegistrationFee) || 250) +
                  (Number(activeDoctor?.consultationFee) || 800)
              )}
            </span>
          </label>
        </form>
      </Modal>

      {/* Printable OP Registration Slip Modal */}
      <Modal
        isOpen={Boolean(slipVisit)}
        onClose={() => setSlipVisit(null)}
        title={slipVisit ? `OP Registration Slip · ${slipVisit.opNumber}` : ''}
        subtitle="Print or download PDF slip for the patient"
        size="md"
        footer={
          slipVisit && (
            <>
              <button
                type="button"
                onClick={() => navigate('/receptionist/billing')}
                className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px] font-medium text-[#172B3A] hover:bg-[#F8FAFC] inline-flex items-center gap-1.5"
              >
                <ReceiptIndianRupee className="w-3.5 h-3.5 text-[#147F80]" />
                Go to Billing
              </button>
              <button
                type="button"
                onClick={() => handleDownloadSlipPDF(slipVisit)}
                className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px] font-medium text-[#172B3A] hover:bg-[#F8FAFC] inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-9 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Slip
              </button>
            </>
          )
        }
      >
        {slipVisit && (() => {
          const pat = getPatientById(slipVisit.patientId);
          const doc = getDoctorById(slipVisit.doctorId);
          return (
            <div className="print-container rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-5 space-y-4">
              <div className="flex items-start justify-between border-b border-[#E5EDF1] pb-3">
                <div>
                  <p className="text-[14px] font-bold text-[#172B3A]">
                    {settings.hospitalName}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    Outpatient Registration Slip · {settings.phone}
                  </p>
                </div>
                <span className="font-mono text-[12px] font-bold px-2.5 py-1 rounded-md bg-[#147F80] text-white">
                  {slipVisit.opNumber}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[12.5px]">
                <div>
                  <p className="text-[11px] text-[#64748B]">Patient</p>
                  <p className="font-semibold text-[#172B3A]">
                    {pat?.fullName || slipVisit.patientId}
                  </p>
                  <p className="text-[11px] font-mono text-[#64748B]">{slipVisit.patientId}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Demographics</p>
                  <p className="font-medium text-[#172B3A]">
                    {calculateAge(pat?.dob)} yrs · {pat?.gender} · {pat?.bloodGroup}
                  </p>
                  <p className="text-[11px] text-[#64748B]">{pat?.phone}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Consultant & Room</p>
                  <p className="font-semibold text-[#172B3A]">{doc?.name || slipVisit.doctorId}</p>
                  <p className="text-[11px] text-[#64748B]">
                    {slipVisit.department} · {doc?.weeklySchedule?.[0]?.opRoom || 'OP Wing'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Visit Date & Status</p>
                  <p className="font-semibold text-[#172B3A]">{formatDate(slipVisit.visitDate)}</p>
                  <div className="mt-0.5">
                    <Badge status={slipVisit.status} />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5EDF1] text-[12px]">
                <p className="text-[11px] font-semibold text-[#64748B]">Chief Complaint</p>
                <p className="mt-0.5 text-[#172B3A]">{slipVisit.symptoms || '—'}</p>
              </div>
            </div>
          );
        })()}
      </Modal>
    </DeskPage>
  );
}
