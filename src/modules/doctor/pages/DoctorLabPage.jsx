import React, { useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FlaskConical, Download, Printer, Eye } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import SearchInput from '../../../components/common/SearchInput';
import { formatDate } from '../../../utils/formatters';
import { DocPage, DocSegmentedTabs } from '../components/DoctorUI';

const LAB_PANELS = [
  'Complete Blood Count',
  'Blood Glucose',
  'Lipid Profile',
  'Thyroid Profile',
  'Liver Function Test',
  'Kidney Function Test',
  'Urine Analysis',
];

export default function DoctorLabPage() {
  const { activeDoctorId } = useUser();
  const {
    settings,
    doctors,
    labRequests,
    patients,
    getPatientById,
    createLabRequest,
    addToast,
  } = useHospital();

  const doctor = doctors.find((d) => d.id === activeDoctorId) || doctors[0];

  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [patientId, setPatientId] = useState(patients[0]?.id || '');
  const [testName, setTestName] = useState('Lipid Profile');
  const [viewLab, setViewLab] = useState(null);

  const myLabs = useMemo(
    () => labRequests.filter((l) => l.doctorId === activeDoctorId),
    [labRequests, activeDoctorId]
  );

  const counts = useMemo(() => {
    const pending = myLabs.filter((l) => l.testStatus !== 'Completed').length;
    const completed = myLabs.filter((l) => l.testStatus === 'Completed').length;
    const abnormal = myLabs.filter((l) => l.resultStatus === 'Abnormal').length;
    return { all: myLabs.length, pending, completed, abnormal };
  }, [myLabs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myLabs.filter((l) => {
      if (tab === 'pending' && l.testStatus === 'Completed') return false;
      if (tab === 'completed' && l.testStatus !== 'Completed') return false;
      if (tab === 'abnormal' && l.resultStatus !== 'Abnormal') return false;
      if (!q) return true;
      const pat = getPatientById(l.patientId);
      return (
        l.id.toLowerCase().includes(q) ||
        l.testName.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q)
      );
    });
  }, [myLabs, tab, search, getPatientById]);

  const handleDownloadLabPDF = (lab) => {
    const pat = getPatientById(lab.patientId);
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
    pdf.setFontSize(15);
    pdf.text(settings.hospitalName || 'MedNexus Medical Centre', 40, 48);
    pdf.setFontSize(10);
    pdf.text(`Laboratory Report · ${lab.id} · ${lab.testName}`, 40, 66);
    pdf.text(
      `Patient: ${pat?.fullName || lab.patientId} (${lab.patientId}) · Ordered: ${formatDate(
        lab.requestDate
      )}`,
      40,
      84
    );

    if (lab.results?.length > 0) {
      autoTable(pdf, {
        startY: 102,
        head: [['Parameter', 'Observed Value', 'Unit', 'Reference Range']],
        body: lab.results.map((r) => [
          r.parameter,
          String(r.value),
          r.unit || '—',
          r.referenceRange || '—',
        ]),
        styles: { fontSize: 9.5 },
        headStyles: { fillColor: [20, 127, 128] },
      });
    }

    pdf.save(`${lab.id}-report.pdf`);
    addToast(`Lab report ${lab.id} exported to PDF.`, 'success', 'PDF Downloaded');
  };

  const columns = [
    {
      key: 'id',
      label: 'Lab ID',
      render: (r) => (
        <span className="font-mono text-[11.5px] font-semibold px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#E5EDF1]">
          {r.id}
        </span>
      ),
    },
    {
      key: 'patientId',
      label: 'Patient',
      render: (r) => (
        <span className="text-[12.5px] font-semibold text-[#172B3A]">
          {getPatientById(r.patientId)?.fullName || r.patientId}
        </span>
      ),
    },
    {
      key: 'testName',
      label: 'Investigation Panel',
      render: (r) => <span className="font-semibold text-[#172B3A]">{r.testName}</span>,
    },
    {
      key: 'requestDate',
      label: 'Ordered',
      render: (r) => <span className="text-[12px] tabular-nums">{formatDate(r.requestDate)}</span>,
    },
    { key: 'testStatus', label: 'Workflow', render: (r) => <Badge status={r.testStatus} /> },
    { key: 'resultStatus', label: 'Result', render: (r) => <Badge status={r.resultStatus} /> },
    {
      key: 'actions',
      label: 'Report',
      align: 'right',
      render: (r) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setViewLab(r);
          }}
          className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] hover:bg-[#F8FAFC] text-[11.5px] font-medium text-[#147F80] inline-flex items-center gap-1"
        >
          <Eye className="w-3.5 h-3.5" />
          Preview
        </button>
      ),
    },
  ];

  return (
    <DocPage>
      <PageHeader
        title="Laboratory"
        subtitle="Order diagnostic tests, track pending investigations, and inspect structured lab report previews."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Request Lab Test
          </button>
        }
      />

      <div className="rounded-[14px] border border-[#E5EDF1] bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <DocSegmentedTabs
          layoutId="doc-lab-tabs"
          value={tab}
          onChange={setTab}
          options={[
            { id: 'all', label: 'All Orders', count: counts.all },
            { id: 'pending', label: 'Pending Investigations', count: counts.pending },
            { id: 'completed', label: 'Completed Results', count: counts.completed },
            { id: 'abnormal', label: 'Abnormal Alerts', count: counts.abnormal },
          ]}
        />
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search Lab ID, test, or patient..."
          className="w-full lg:w-64"
        />
      </div>

      <DataTable columns={columns} data={filtered} pageSize={8} onRowClick={setViewLab} />

      {/* Order Lab Modal */}
      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Request Diagnostic Test"
        size="sm"
        footer={
          <button
            type="button"
            onClick={() => {
              createLabRequest({ patientId, doctorId: activeDoctorId, testName });
              setOpen(false);
            }}
            className="h-9 px-4 text-[12.5px] font-semibold bg-[#147F80] text-white rounded-lg"
          >
            Submit Order
          </button>
        }
      >
        <div className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1">Patient</label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-[10px] bg-white"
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
              Test Panel
            </label>
            <select
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-[10px] bg-white"
            >
              {LAB_PANELS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>

      {/* Lab Report Preview Modal */}
      <Modal
        isOpen={Boolean(viewLab)}
        onClose={() => setViewLab(null)}
        title={viewLab ? `Diagnostic Report · ${viewLab.testName}` : ''}
        subtitle={viewLab ? `${viewLab.id} · Ordered by ${doctor.name}` : ''}
        size="md"
        footer={
          viewLab && (
            <>
              <button
                type="button"
                onClick={() => handleDownloadLabPDF(viewLab)}
                className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px] font-medium inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                PDF
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-9 px-4 rounded-lg bg-[#147F80] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Report
              </button>
            </>
          )
        }
      >
        {viewLab && (
          <div className="print-container space-y-4 text-[12.5px]">
            <div className="flex justify-between items-center p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1]">
              <div>
                <p className="font-semibold text-[#172B3A]">
                  {getPatientById(viewLab.patientId)?.fullName || viewLab.patientId}
                </p>
                <p className="text-[11px] text-[#64748B]">
                  Ordered {formatDate(viewLab.requestDate)} · Sample: {viewLab.sampleStatus}
                </p>
              </div>
              <Badge status={viewLab.resultStatus} />
            </div>

            {viewLab.results?.length > 0 ? (
              <div className="rounded-xl border border-[#E5EDF1] overflow-hidden">
                <table className="w-full text-left border-collapse text-[12px]">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E5EDF1] text-[11px] text-[#64748B]">
                      <th className="px-3.5 py-2">Parameter</th>
                      <th className="px-3.5 py-2">Value</th>
                      <th className="px-3.5 py-2">Reference Range</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {viewLab.results.map((res, idx) => (
                      <tr key={idx}>
                        <td className="px-3.5 py-2.5 text-[#172B3A] font-medium">
                          {res.parameter}
                        </td>
                        <td className="px-3.5 py-2.5 font-semibold text-[#172B3A] tabular-nums">
                          {res.value} {res.unit}
                        </td>
                        <td className="px-3.5 py-2.5 text-[#64748B]">{res.referenceRange}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center py-6 text-[#64748B]">
                Investigation is currently <strong>{viewLab.testStatus}</strong>. Results will appear once verified by Pathology.
              </p>
            )}

            {viewLab.remarks && (
              <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] text-[12px] text-[#475569]">
                <strong className="text-[#172B3A]">Pathologist Remarks:</strong> {viewLab.remarks}
              </div>
            )}
          </div>
        )}
      </Modal>
    </DocPage>
  );
}
