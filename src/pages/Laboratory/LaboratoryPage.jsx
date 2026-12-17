import React, { useState, useMemo, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import dayjs from 'dayjs';
import {
  FlaskConical,
  Plus,
  Search,
  Eye,
  FileSpreadsheet,
  Printer,
  Trash2,
  CheckCircle2,
  Clock,
  TestTube2,
  ReceiptIndianRupee,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Button from '../../components/common/Button';
import { formatDate } from '../../utils/formatters';
import { MetricFilterRibbon } from '../../modules/admin/components/AdminUI';

const SAMPLE_TESTS = [
  'Complete Blood Count',
  'Blood Glucose',
  'Lipid Profile',
  'Thyroid Profile',
  'Liver Function Test',
  'Kidney Function Test',
  'Urine Analysis',
];

const DEFAULT_TEMPLATES = {
  'Complete Blood Count': [
    { parameter: 'Hemoglobin', value: '13.8', unit: 'g/dL', referenceRange: '12.0 – 16.0' },
    { parameter: 'Total WBC Count', value: '7,600', unit: '/µL', referenceRange: '4,000 – 11,000' },
    { parameter: 'Platelet Count', value: '2.40', unit: 'Lakh/µL', referenceRange: '1.50 – 4.50' },
  ],
  'Blood Glucose': [
    { parameter: 'Fasting Blood Glucose', value: '96', unit: 'mg/dL', referenceRange: '70 – 100' },
    { parameter: 'HbA1c', value: '5.6', unit: '%', referenceRange: '< 5.7' },
  ],
  'Lipid Profile': [
    { parameter: 'Total Cholesterol', value: '188', unit: 'mg/dL', referenceRange: '< 200' },
    { parameter: 'LDL Cholesterol', value: '98', unit: 'mg/dL', referenceRange: '< 100' },
    { parameter: 'HDL Cholesterol', value: '48', unit: 'mg/dL', referenceRange: '> 40' },
    { parameter: 'Triglycerides', value: '132', unit: 'mg/dL', referenceRange: '< 150' },
  ],
  'Thyroid Profile': [
    { parameter: 'TSH', value: '2.20', unit: 'mIU/L', referenceRange: '0.40 – 4.20' },
    { parameter: 'Free T4', value: '1.22', unit: 'ng/dL', referenceRange: '0.80 – 1.80' },
  ],
  'Liver Function Test': [
    { parameter: 'Total Bilirubin', value: '0.7', unit: 'mg/dL', referenceRange: '0.2 – 1.2' },
    { parameter: 'SGOT (AST)', value: '24', unit: 'U/L', referenceRange: '10 – 40' },
    { parameter: 'SGPT (ALT)', value: '28', unit: 'U/L', referenceRange: '10 – 45' },
  ],
  'Kidney Function Test': [
    { parameter: 'Serum Creatinine', value: '0.92', unit: 'mg/dL', referenceRange: '0.70 – 1.30' },
    { parameter: 'Blood Urea Nitrogen', value: '13', unit: 'mg/dL', referenceRange: '7 – 20' },
  ],
  'Urine Analysis': [
    { parameter: 'pH', value: '6.2', unit: '—', referenceRange: '4.5 – 8.0' },
    { parameter: 'Specific Gravity', value: '1.015', unit: '—', referenceRange: '1.005 – 1.030' },
    { parameter: 'Protein / Glucose', value: 'Nil', unit: '—', referenceRange: 'Nil' },
  ],
};

export default function LaboratoryPage() {
  const {
    labRequests,
    patients,
    doctors,
    settings,
    getPatientById,
    getDoctorById,
    createLabRequest,
    updateLabRequest,
    billLabRequest,
    deleteLabRequest,
  } = useHospital();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [testFilter, setTestFilter] = useState('All');

  const [createOpen, setCreateOpen] = useState(false);
  const [resultTarget, setResultTarget] = useState(null);
  const [viewReport, setViewReport] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const summary = useMemo(() => {
    const total = labRequests.length;
    const completed = labRequests.filter((r) => r.testStatus === 'Completed').length;
    const processing = labRequests.filter(
      (r) => r.testStatus === 'Processing' || r.testStatus === 'Sample Collected'
    ).length;
    const requested = labRequests.filter((r) => r.testStatus === 'Requested').length;
    return { total, completed, processing, requested };
  }, [labRequests]);

  const filteredLabs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labRequests.filter((r) => {
      const pat = getPatientById(r.patientId);
      const doc = getDoctorById(r.doctorId);
      const matchesSearch =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.testName.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        (doc?.name || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || r.testStatus === statusFilter;
      const matchesTest = testFilter === 'All' || r.testName === testFilter;
      return matchesSearch && matchesStatus && matchesTest;
    });
  }, [labRequests, search, statusFilter, testFilter, getPatientById, getDoctorById]);

  // Create Request Form
  const createForm = useForm({
    defaultValues: {
      patientId: patients[0]?.id || '',
      doctorId: doctors[0]?.id || '',
      testName: SAMPLE_TESTS[0],
      requestDate: dayjs().format('YYYY-MM-DD'),
    },
  });

  // Enter Results Form
  const resultForm = useForm({
    defaultValues: {
      resultStatus: 'Normal',
      remarks: '',
      results: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: resultForm.control,
    name: 'results',
  });

  useEffect(() => {
    if (resultTarget) {
      const template =
        resultTarget.results && resultTarget.results.length > 0
          ? resultTarget.results
          : DEFAULT_TEMPLATES[resultTarget.testName] || [
              { parameter: 'Primary Marker', value: '', unit: 'mg/dL', referenceRange: 'Normal' },
            ];
      resultForm.reset({
        resultStatus: resultTarget.resultStatus === 'Pending' ? 'Normal' : resultTarget.resultStatus,
        remarks: resultTarget.remarks || '',
        results: template,
      });
    }
  }, [resultTarget, resultForm]);

  const handleCreate = (values) => {
    createLabRequest(values);
    setCreateOpen(false);
  };

  const handleSaveResults = (values) => {
    if (!resultTarget) return;
    updateLabRequest(resultTarget.id, {
      sampleStatus: 'Collected',
      testStatus: 'Completed',
      resultStatus: values.resultStatus,
      results: values.results,
      remarks: values.remarks,
    });
    setResultTarget(null);
  };

  const columns = [
    {
      key: 'id',
      label: 'Test ID',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-semibold bg-slate-100 px-2 py-0.5 rounded">{r.id}</span>
      ),
    },
    {
      key: 'patientId',
      label: 'Patient',
      sortable: true,
      sortValue: (r) => getPatientById(r.patientId)?.fullName || r.patientId,
      render: (r) => (
        <div>
          <p className="text-xs font-semibold text-ink-primary">
            {getPatientById(r.patientId)?.fullName || r.patientId}
          </p>
          <p className="text-[11px] text-slate-500">{r.patientId}</p>
        </div>
      ),
    },
    {
      key: 'testName',
      label: 'Test Name',
      sortable: true,
      render: (r) => <span className="text-xs font-semibold text-ink-primary">{r.testName}</span>,
    },
    {
      key: 'doctorId',
      label: 'Ordering Doctor',
      render: (r) => <span className="text-xs text-slate-700">{getDoctorById(r.doctorId)?.name}</span>,
    },
    {
      key: 'requestDate',
      label: 'Requested',
      sortable: true,
      render: (r) => <span className="text-xs text-slate-600">{formatDate(r.requestDate)}</span>,
    },
    {
      key: 'sampleStatus',
      label: 'Sample',
      render: (r) => (
        <select
          value={r.sampleStatus}
          onChange={(e) => {
            const sampleStatus = e.target.value;
            const nextTestStatus =
              sampleStatus === 'Collected' && r.testStatus === 'Requested'
                ? 'Sample Collected'
                : r.testStatus;
            updateLabRequest(r.id, { sampleStatus, testStatus: nextTestStatus });
          }}
          className="px-2 py-1 text-xs border border-slate-200 rounded-md bg-white"
        >
          <option value="Pending">Pending</option>
          <option value="Collected">Collected</option>
          <option value="Rejected">Rejected</option>
        </select>
      ),
    },
    {
      key: 'testStatus',
      label: 'Test Status',
      render: (r) => (
        <select
          value={r.testStatus}
          onChange={(e) => updateLabRequest(r.id, { testStatus: e.target.value })}
          className="px-2 py-1 text-xs border border-slate-200 rounded-md bg-white"
        >
          <option value="Requested">Requested</option>
          <option value="Sample Collected">Sample Collected</option>
          <option value="Processing">Processing</option>
          <option value="Completed">Completed</option>
        </select>
      ),
    },
    {
      key: 'resultStatus',
      label: 'Result',
      sortable: true,
      render: (r) => <Badge status={r.resultStatus} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => setResultTarget(r)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-[#147F80] hover:bg-[#F0FDFA]"
            title="Enter / Edit Sample Results"
          >
            <FileSpreadsheet className="w-4 h-4" />
          </button>
          {!r.billedInvoiceId && (
            <button
              type="button"
              onClick={() => billLabRequest(r.id, 650)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-[#16A37A] hover:bg-[#ECFDF5]"
              title="Generate Lab Invoice"
            >
              <ReceiptIndianRupee className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setViewReport(r)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50"
            title="View & Print Report"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
            title="Delete Request"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="no-print space-y-5">
        <PageHeader
          title="Laboratory Management"
          subtitle="Track diagnostic test orders, specimen collection, sample test results, and printable reports."
          actions={
            <Button size="sm" icon={Plus} onClick={() => setCreateOpen(true)}>
              Create Test Request
            </Button>
          }
        />

        {/* Interactive Specimen Workflow Ribbon */}
        <MetricFilterRibbon
          activeId={statusFilter}
          onSelect={(val) => setStatusFilter(val)}
          items={[
            { id: 'All', label: 'All Lab Orders', value: summary.total, meta: 'diagnostic queue' },
            { id: 'Requested', label: 'Phlebotomy Due', value: summary.requested, meta: 'sample pending', tone: 'warning' },
            { id: 'Processing', label: 'In Analyzers', value: summary.processing, meta: 'processing' },
            { id: 'Completed', label: 'Verified Reports', value: summary.completed, meta: 'ready for review', tone: 'success' },
          ]}
        />

        {/* Filters */}
        <div className="bg-white rounded-xl border border-[#E5EDF1] p-4 shadow-card flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by test ID, patient name, doctor, or test..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#147F80] transition-colors"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={testFilter}
              onChange={(e) => setTestFilter(e.target.value)}
              className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
            >
              <option value="All">All Test Panels</option>
              {SAMPLE_TESTS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
            >
              <option value="All">All Test Statuses</option>
              <option value="Requested">Requested</option>
              <option value="Sample Collected">Sample Collected</option>
              <option value="Processing">Processing</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <DataTable columns={columns} data={filteredLabs} pageSize={8} />
      </div>

      {/* Create Test Request Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Laboratory Test Request"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 text-xs font-medium border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="lab-create-form"
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
            >
              Submit Lab Order
            </button>
          </>
        }
      >
        <form id="lab-create-form" onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Patient *</label>
            <select
              {...createForm.register('patientId', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Test Panel *</label>
            <select
              {...createForm.register('testName', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {SAMPLE_TESTS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Ordering Doctor *</label>
            <select
              {...createForm.register('doctorId', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.department})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Request Date</label>
            <input
              type="date"
              {...createForm.register('requestDate')}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </form>
      </Modal>

      {/* Enter Sample Test Results Modal */}
      <Modal
        isOpen={Boolean(resultTarget)}
        onClose={() => setResultTarget(null)}
        title={`Enter Sample Test Results · ${resultTarget?.id || ''}`}
        subtitle={`${resultTarget?.testName || ''} — Clearly marked fictional demo data`}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setResultTarget(null)}
              className="px-4 py-2 text-xs font-medium border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="lab-result-form"
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
            >
              Save & Publish Report
            </button>
          </>
        }
      >
        <form id="lab-result-form" onSubmit={resultForm.handleSubmit(handleSaveResults)} className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-primary">Test Parameters</span>
            <button
              type="button"
              onClick={() => append({ parameter: '', value: '', unit: '', referenceRange: '' })}
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              + Add Parameter
            </button>
          </div>

          <div className="space-y-2.5">
            {fields.map((field, idx) => (
              <div key={field.id} className="grid grid-cols-12 gap-2 items-center">
                <input
                  placeholder="Parameter"
                  {...resultForm.register(`results.${idx}.parameter`, { required: true })}
                  className="col-span-4 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  placeholder="Observed Value"
                  {...resultForm.register(`results.${idx}.value`, { required: true })}
                  className="col-span-3 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  placeholder="Unit"
                  {...resultForm.register(`results.${idx}.unit`)}
                  className="col-span-2 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  placeholder="Ref Range"
                  {...resultForm.register(`results.${idx}.referenceRange`)}
                  className="col-span-2 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="col-span-1 text-slate-400 hover:text-red-600 flex justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Result Interpretation</label>
              <select
                {...resultForm.register('resultStatus')}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Normal">Normal</option>
                <option value="Abnormal">Abnormal</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Pathologist Remarks</label>
              <input
                type="text"
                placeholder="Clinical impression..."
                {...resultForm.register('remarks')}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* View & Print Lab Report Modal */}
      {viewReport && (
        <Modal
          isOpen={Boolean(viewReport)}
          onClose={() => setViewReport(null)}
          title={`Laboratory Report · ${viewReport.id}`}
          size="lg"
          footer={
            <>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Lab Report
              </button>
              <button
                type="button"
                onClick={() => setViewReport(null)}
                className="px-4 py-2 text-xs font-medium border border-slate-200 rounded-lg"
              >
                Close
              </button>
            </>
          }
        >
          <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-4 text-xs">
            <div className="px-3 py-1.5 rounded bg-amber-50 border border-amber-200 text-amber-800 font-semibold text-center text-[11px]">
              FICTIONAL SAMPLE LABORATORY REPORT — FOR MEDNEXUS DEMONSTRATION ONLY
            </div>

            <div className="flex justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-navy-900">{settings.hospitalName} — Diagnostics</h3>
                <p className="text-slate-500">{settings.address}</p>
              </div>
              <div className="text-right">
                <p className="font-mono font-bold">{viewReport.id}</p>
                <p className="text-slate-500">{formatDate(viewReport.requestDate)}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg">
              <div>
                <span className="text-slate-500">Patient:</span>{' '}
                <strong>{getPatientById(viewReport.patientId)?.fullName}</strong> ({viewReport.patientId})
              </div>
              <div>
                <span className="text-slate-500">Referred By:</span>{' '}
                <strong>{getDoctorById(viewReport.doctorId)?.name}</strong>
              </div>
              <div>
                <span className="text-slate-500">Test Panel:</span> <strong>{viewReport.testName}</strong>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500">Interpretation:</span>
                <Badge status={viewReport.resultStatus} />
              </div>
            </div>

            {viewReport.results && viewReport.results.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                    <th className="py-2">Parameter</th>
                    <th className="py-2">Observed Value</th>
                    <th className="py-2">Unit</th>
                    <th className="py-2">Reference Range</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {viewReport.results.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 font-medium text-ink-primary">{row.parameter}</td>
                      <td className="py-2.5 font-bold text-navy-900">{row.value}</td>
                      <td className="py-2.5 text-slate-500">{row.unit}</td>
                      <td className="py-2.5 text-slate-500">{row.referenceRange}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-8 text-center text-slate-500">
                Sample results have not been published yet. Status: <strong>{viewReport.testStatus}</strong>.
              </div>
            )}

            {viewReport.remarks && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-semibold text-ink-primary">Pathologist Remarks: </span>
                <span className="text-slate-600">{viewReport.remarks}</span>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Printable Mirror for Lab Report */}
      {viewReport && (
        <div className="hidden print-only p-8 space-y-4 text-xs">
          <div className="text-center font-bold border border-slate-400 p-1.5">
            FICTIONAL SAMPLE LABORATORY REPORT — DEMONSTRATION ONLY
          </div>
          <h1 className="text-lg font-bold">{settings.hospitalName} — Central Laboratory</h1>
          <p>
            Test ID: {viewReport.id} | Panel: {viewReport.testName} | Date: {formatDate(viewReport.requestDate)}
          </p>
          <p>
            Patient: {getPatientById(viewReport.patientId)?.fullName} | Doctor:{' '}
            {getDoctorById(viewReport.doctorId)?.name}
          </p>
          <table className="w-full border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 p-2 text-left">Parameter</th>
                <th className="border border-slate-300 p-2 text-left">Result</th>
                <th className="border border-slate-300 p-2 text-left">Unit</th>
                <th className="border border-slate-300 p-2 text-left">Reference Range</th>
              </tr>
            </thead>
            <tbody>
              {(viewReport.results || []).map((r, i) => (
                <tr key={i}>
                  <td className="border border-slate-300 p-2">{r.parameter}</td>
                  <td className="border border-slate-300 p-2 font-bold">{r.value}</td>
                  <td className="border border-slate-300 p-2">{r.unit}</td>
                  <td className="border border-slate-300 p-2">{r.referenceRange}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {viewReport.remarks && <p>Remarks: {viewReport.remarks}</p>}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteLabRequest(deleteTarget.id)}
        title="Cancel Lab Request"
        message={`Remove laboratory order ${deleteTarget?.id} (${deleteTarget?.testName})?`}
        confirmLabel="Remove Order"
      />
    </div>
  );
}

