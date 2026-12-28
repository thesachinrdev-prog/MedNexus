import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import dayjs from 'dayjs';
import { useForm } from 'react-hook-form';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Download,
  LayoutDashboard,
  ListChecks,
  Printer,
  TestTube2,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { AdminPage } from '../../modules/admin/components/AdminUI';
import Button from '../../components/common/Button';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Modal from '../../components/common/Modal';
import { formatDate } from '../../utils/formatters';
import {
  LAB_TEST_CATALOG,
  computeLabMetrics,
  hydrateLabRecord,
} from '../../modules/services/laboratory/labCatalog';
import LaboratoryHeader from '../../modules/services/laboratory/LaboratoryHeader';
import LaboratoryNavigation from '../../modules/services/laboratory/LaboratoryNavigation';
import LabOverviewTab from '../../modules/services/laboratory/LabOverviewTab';
import DiagnosticRequestTable from '../../modules/services/laboratory/DiagnosticRequestTable';
import SampleCollectionWorkspace from '../../modules/services/laboratory/SampleCollectionWorkspace';
import TestProcessingTable from '../../modules/services/laboratory/TestProcessingTable';
import ResultsVerificationTable from '../../modules/services/laboratory/ResultsVerificationTable';
import TestDirectoryTable from '../../modules/services/laboratory/TestDirectoryTable';
import DiagnosticDetailsDrawer from '../../modules/services/laboratory/DiagnosticDetailsDrawer';
import ResultEntryModal from '../../modules/services/laboratory/ResultEntryModal';
import { downloadLabReportPDF } from '../../modules/services/laboratory/labPdf';

const ANALYZER_DOCTORS_SIGNOFF = [
  'Dr. S. Subramanian (MD Pathology)',
  'Dr. K. Anitha (Clinical Biochemistry)',
  'Dr. R. Karthikeyan (Hematopathology)',
];

const PHLEBOTOMY_STAFF = [
  'Phlebotomy Desk A · Anitha S',
  'Phlebotomy Desk B · Karthik R',
  'ICU Bedside Draw · Sr. Divya',
  'Ward Collection Team · S. Vigneshwaran',
];

/**
 * Editorial Laboratory Management Workspace (Services Module · /admin/laboratory).
 * Unifies diagnostic overview, work queue, phlebotomy collection, analyzer QC processing,
 * pathologist sign-off/retesting, and the NABL test directory under consistent single-source metrics.
 */
export default function LaboratoryPage() {
  const shouldReduceMotion = useReducedMotion();
  const {
    labRequests = [],
    patients = [],
    doctors = [],
    activities = [],
    settings = {},
    createLabRequest,
    updateLabRequest,
    billLabRequest,
    deleteLabRequest,
  } = useHospital();

  const [activeTab, setActiveTab] = useState('overview');
  const [reqModalOpen, setReqModalOpen] = useState(false);

  // Slide-over Request Inspection Drawer
  const [detailDrawerLabId, setDetailDrawerLabId] = useState(null);

  // Specimen Collection Confirmation Modal
  const [collectModalLab, setCollectModalLab] = useState(null);
  const [collectStaff, setCollectStaff] = useState(PHLEBOTOMY_STAFF[0]);
  const [collectTime, setCollectTime] = useState('');
  const [autoSendToRun, setAutoSendToRun] = useState(false);

  // Modular Result Entry / Verification Modal
  const [resultModalLab, setResultModalLab] = useState(null);

  // Formal Report Preview Modal & Delete Confirm
  const [reportModalLab, setReportModalLab] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const hydratedLabs = useMemo(
    () =>
      labRequests
        .map((r) => hydrateLabRecord(r, { patients, doctors }))
        .sort((a, b) => String(b.requestDate).localeCompare(String(a.requestDate))),
    [labRequests, patients, doctors]
  );

  const metrics = useMemo(() => computeLabMetrics(hydratedLabs), [hydratedLabs]);

  const detailDrawerLab = useMemo(
    () => hydratedLabs.find((l) => l.id === detailDrawerLabId) || null,
    [hydratedLabs, detailDrawerLabId]
  );

  const tabs = useMemo(
    () => [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'queue', label: 'Work Queue', icon: ListChecks, count: metrics.total },
      {
        id: 'collection',
        label: 'Sample Collection',
        icon: TestTube2,
        count: metrics.pendingCollection,
      },
      { id: 'processing', label: 'Test Processing', icon: Cpu, count: metrics.processing },
      {
        id: 'results',
        label: 'Results & Verification',
        icon: ClipboardCheck,
        count: metrics.awaitingSignOff,
      },
      { id: 'directory', label: 'Test Directory', icon: BookOpen, count: LAB_TEST_CATALOG.length },
    ],
    [metrics]
  );

  // New Diagnostic Requisition Form
  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      patientId: '',
      doctorId: '',
      testName: LAB_TEST_CATALOG[0]?.name || 'Complete Blood Count',
      priority: 'Routine',
    },
  });

  const selectedTestName = watch('testName');
  const selectedCatalogMeta = useMemo(
    () => LAB_TEST_CATALOG.find((c) => c.name === selectedTestName) || LAB_TEST_CATALOG[0],
    [selectedTestName]
  );

  const openOrderModal = (presetTest = null) => {
    reset({
      patientId: patients[0]?.id || '',
      doctorId: doctors[0]?.id || '',
      testName: presetTest?.name || LAB_TEST_CATALOG[0]?.name || 'Complete Blood Count',
      priority: presetTest?.availability?.includes('STAT') ? 'Urgent' : 'Routine',
    });
    setReqModalOpen(true);
  };

  const onCreateRequisition = (data) => {
    const meta = LAB_TEST_CATALOG.find((c) => c.name === data.testName) || LAB_TEST_CATALOG[0];
    createLabRequest({
      patientId: data.patientId,
      doctorId: data.doctorId,
      testName: meta.name,
      testCode: meta.code,
      category: meta.category,
      department: meta.department,
      sampleType: meta.specimen,
      priority: data.priority || 'Routine',
      requestDate: dayjs().format('YYYY-MM-DD'),
      sampleStatus: 'Pending',
      testStatus: 'Requested',
      verificationStatus: 'Pending',
      qcStatus: 'Pending QC',
      processingStage: 'Specimen Logged',
    });
    setReqModalOpen(false);
    setActiveTab('queue');
  };

  const openCollectionConfirm = (lab) => {
    setCollectModalLab(lab);
    setCollectStaff(lab.collectionStaff || PHLEBOTOMY_STAFF[0]);
    setCollectTime(dayjs().format('YYYY-MM-DD HH:mm'));
    setAutoSendToRun(false);
  };

  const handleConfirmCollection = (e) => {
    e.preventDefault();
    if (!collectModalLab) return;
    updateLabRequest(collectModalLab.id, {
      sampleStatus: 'Collected',
      collectionStaff: collectStaff,
      collectionTime: collectTime || dayjs().format('YYYY-MM-DD HH:mm'),
      recollectionNote: '',
      testStatus: autoSendToRun ? 'Processing' : 'Sample Collected',
      processingStage: autoSendToRun ? 'Analyzer Run' : 'Pre-Analytical QC',
      qcStatus: autoSendToRun ? 'QC Passed' : 'Pending QC',
      analyzerStatus: autoSendToRun ? 'Running' : 'Queued',
      ...(autoSendToRun ? { processingStartedAt: dayjs().format('YYYY-MM-DD HH:mm') } : {}),
    });
    setCollectModalLab(null);
  };

  const handleSaveResults = ({
    mode = 'verified',
    resultRows = [],
    resultStatus = 'Normal',
    remarks = '',
    assignedTechnician,
    verifiedBy,
  }) => {
    if (!resultModalLab) return;
    const isVerify = mode === 'verified';

    updateLabRequest(resultModalLab.id, {
      sampleStatus: 'Collected',
      testStatus: isVerify ? 'Completed' : 'Processing',
      verificationStatus: isVerify ? 'Verified' : 'Awaiting Verification',
      processingStage: 'Pathologist Sign-Off',
      analyzerStatus: 'Completed',
      qcStatus: 'QC Passed',
      resultStatus,
      results: resultRows,
      remarks,
      assignedTechnician,
      retestReason: '',
      verifiedBy: isVerify ? verifiedBy : '',
      verifiedAt: isVerify ? dayjs().format('YYYY-MM-DD HH:mm') : '',
    });
    setResultModalLab(null);
  };

  const handleQuickVerify = (lab) => {
    updateLabRequest(lab.id, {
      sampleStatus: 'Collected',
      testStatus: 'Completed',
      verificationStatus: 'Verified',
      processingStage: 'Pathologist Sign-Off',
      analyzerStatus: 'Completed',
      qcStatus: 'QC Passed',
      retestReason: '',
      verifiedBy: ANALYZER_DOCTORS_SIGNOFF[0],
      verifiedAt: dayjs().format('YYYY-MM-DD HH:mm'),
    });
  };

  const handleRejectRetest = (lab, mode, reason) => {
    if (mode === 'specimen') {
      updateLabRequest(lab.id, {
        sampleStatus: 'Recollection Required',
        testStatus: 'Requested',
        verificationStatus: 'Pending',
        qcStatus: 'Repeat QC',
        processingStage: 'Specimen Logged',
        analyzerStatus: 'Queued',
        recollectionNote: reason || 'Specimen rejected by pathology verification review',
        retestReason: reason || 'Specimen redraw requested during verification',
        verifiedBy: '',
        verifiedAt: '',
      });
    } else {
      updateLabRequest(lab.id, {
        sampleStatus: 'Collected',
        testStatus: 'Processing',
        verificationStatus: 'Pending',
        qcStatus: 'Repeat QC',
        processingStage: 'Analyzer Run',
        analyzerStatus: 'Running',
        retestReason: reason || 'Repeat analyzer run requested by pathologist',
        verifiedBy: '',
        verifiedAt: '',
      });
    }
  };

  const handlePrintReport = (lab) => {
    setReportModalLab(lab);
    setTimeout(() => {
      window.print();
    }, 180);
  };

  return (
    <AdminPage>
      {/* Print-Only Formal NABL Diagnostic Report */}
      {reportModalLab && (
        <div className="print-only hidden print:block p-8 font-sans text-[#172B3A]">
          <div className="flex justify-between items-start border-b-2 border-[#147F80] pb-4 mb-5">
            <div>
              <h1 className="text-2xl font-bold text-[#172B3A]">
                {settings?.hospitalName || 'MedNexus Medical Centre'}
              </h1>
              <p className="text-xs text-[#64748B]">
                Department of Clinical Pathology &amp; Diagnostics &middot; NABL Accredited Lab
              </p>
              <p className="text-xs text-[#64748B]">{settings?.address || ''}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-[#147F80]">
                Official Diagnostic Report
              </p>
              <p className="text-sm font-mono font-bold mt-1">{reportModalLab.id}</p>
              <p className="text-xs text-[#64748B]">Sample: {reportModalLab.sampleId}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-[#FAFBFC] p-4 rounded-lg border border-[#E5EDF1] mb-5 text-xs">
            <div className="space-y-1">
              <p>
                <strong>Patient:</strong> {reportModalLab.patientName} ({reportModalLab.patientId})
              </p>
              <p>
                <strong>Age / Gender / Blood:</strong> {reportModalLab.patientAge ?? '--'} yrs /{' '}
                {reportModalLab.patientGender || '--'} / {reportModalLab.patientBloodGroup || '--'}
              </p>
              <p>
                <strong>Ordering MD:</strong> {reportModalLab.doctorName}
              </p>
            </div>
            <div className="space-y-1">
              <p>
                <strong>Assay Panel:</strong> {reportModalLab.testName} ({reportModalLab.testCode})
              </p>
              <p>
                <strong>Specimen:</strong> {reportModalLab.sampleType}
              </p>
              <p>
                <strong>Interpretation:</strong> {reportModalLab.resultStatus}
              </p>
            </div>
          </div>

          <table className="w-full border border-[#E5EDF1] text-xs mb-6">
            <thead className="bg-[#172B3A] text-white">
              <tr>
                <th className="p-2.5 text-left">Parameter</th>
                <th className="p-2.5 text-left">Observed Value</th>
                <th className="p-2.5 text-left">Units</th>
                <th className="p-2.5 text-left">Reference Interval</th>
              </tr>
            </thead>
            <tbody>
              {(reportModalLab.results || []).map((r, i) => (
                <tr key={i} className="border-t border-[#E5EDF1]">
                  <td className="p-2.5 font-semibold">{r.parameter}</td>
                  <td className="p-2.5 font-bold">{r.value}</td>
                  <td className="p-2.5">{r.unit}</td>
                  <td className="p-2.5">{r.referenceRange}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {reportModalLab.remarks && (
            <p className="text-xs bg-[#FAFBFC] p-3 border border-[#E5EDF1] rounded mb-8">
              <strong>Pathologist Remarks:</strong> {reportModalLab.remarks}
            </p>
          )}

          <div className="flex justify-between pt-8 border-t border-[#E5EDF1] text-xs text-[#64748B]">
            <span>Processed: {reportModalLab.assignedTechnician}</span>
            <span>Verified: {reportModalLab.verifiedBy || 'Pathology Sign-Off'}</span>
          </div>
        </div>
      )}

      {/* Main Editorial Workspace Shell */}
      <div className="no-print space-y-6">
        <LaboratoryHeader
          metrics={metrics}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onNewRequest={() => openOrderModal()}
        />

        <LaboratoryNavigation
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? false : { opacity: 0, y: -2 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.16 }}
          >
            {activeTab === 'overview' && (
              <LabOverviewTab
                hydratedLabs={hydratedLabs}
                activities={activities}
                onOpenTab={setActiveTab}
                onOpenResultsModal={setResultModalLab}
                onOpenReportModal={setReportModalLab}
                onViewRequest={(lab) => setDetailDrawerLabId(lab.id)}
                onOpenCollectionConfirm={openCollectionConfirm}
                onUpdateLab={updateLabRequest}
              />
            )}

            {activeTab === 'queue' && (
              <DiagnosticRequestTable
                hydratedLabs={hydratedLabs}
                onUpdateLab={updateLabRequest}
                onOpenResultsModal={setResultModalLab}
                onOpenReportModal={setReportModalLab}
                onViewRequest={(lab) => setDetailDrawerLabId(lab.id)}
                onOpenCollectionConfirm={openCollectionConfirm}
                onBillLab={(r) => billLabRequest(r.id, r.catalog?.fee || 650)}
                onDeleteLab={setDeleteTarget}
              />
            )}

            {activeTab === 'collection' && (
              <SampleCollectionWorkspace
                hydratedLabs={hydratedLabs}
                onUpdateLab={updateLabRequest}
                onOpenCollectionConfirm={openCollectionConfirm}
                onViewRequest={(lab) => setDetailDrawerLabId(lab.id)}
              />
            )}

            {activeTab === 'processing' && (
              <TestProcessingTable
                hydratedLabs={hydratedLabs}
                onUpdateLab={updateLabRequest}
                onOpenResultsModal={setResultModalLab}
              />
            )}

            {activeTab === 'results' && (
              <ResultsVerificationTable
                hydratedLabs={hydratedLabs}
                settings={settings}
                onOpenResultsModal={setResultModalLab}
                onOpenReportModal={setReportModalLab}
                onVerifyQuick={handleQuickVerify}
                onRejectRetest={handleRejectRetest}
              />
            )}

            {activeTab === 'directory' && (
              <TestDirectoryTable
                onOrderTest={(test) => {
                  setValue('testName', test.name);
                  openOrderModal(test);
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Diagnostic Inspection Drawer */}
      <DiagnosticDetailsDrawer
        lab={detailDrawerLab}
        onClose={() => setDetailDrawerLabId(null)}
        onUpdateLab={updateLabRequest}
        onOpenResultsModal={setResultModalLab}
        onOpenReportModal={setReportModalLab}
        onOpenCollectionConfirm={openCollectionConfirm}
        onBillLab={(r) => billLabRequest(r.id, r.catalog?.fee || 650)}
      />

      {/* Confirm Phlebotomy Sample Collection Modal */}
      <Modal
        isOpen={Boolean(collectModalLab)}
        onClose={() => setCollectModalLab(null)}
        title={
          collectModalLab
            ? `Confirm Specimen Collection · ${collectModalLab.sampleId}`
            : 'Confirm Sample Collection'
        }
        subtitle={
          collectModalLab
            ? `${collectModalLab.patientName} (${collectModalLab.patientId}) · ${collectModalLab.testName}`
            : ''
        }
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setCollectModalLab(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={CheckCircle2}
              type="submit"
              form="confirm-collect-form"
            >
              Confirm Collection
            </Button>
          </div>
        }
      >
        {collectModalLab && (
          <form
            id="confirm-collect-form"
            onSubmit={handleConfirmCollection}
            className="space-y-3.5 text-xs"
          >
            <div className="rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] p-3">
              <p className="text-[#64748B]">Required Container &amp; Volume</p>
              <p className="font-semibold text-[#172B3A] mt-0.5">{collectModalLab.sampleType}</p>
            </div>

            <div>
              <label className="block font-medium text-[#172B3A] mb-1">
                Phlebotomist / Drawing Staff
              </label>
              <select
                value={collectStaff}
                onChange={(e) => setCollectStaff(e.target.value)}
                className="w-full h-9 px-2.5 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              >
                {PHLEBOTOMY_STAFF.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium text-[#172B3A] mb-1">Collection Timestamp</label>
              <input
                type="text"
                value={collectTime}
                onChange={(e) => setCollectTime(e.target.value)}
                className="w-full h-9 px-3 text-xs font-mono border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#172B3A] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={autoSendToRun}
                onChange={(e) => setAutoSendToRun(e.target.checked)}
                className="rounded border-[#CBD5E1] text-[#147F80] focus:ring-[#147F80]"
              />
              <span>Pass Pre-Analytical QC &amp; route immediately to Analyzer Run</span>
            </label>
          </form>
        )}
      </Modal>

      {/* New Diagnostic Requisition Modal */}
      <Modal
        isOpen={reqModalOpen}
        onClose={() => setReqModalOpen(false)}
        title="New Laboratory Test Requisition"
        subtitle="Create a diagnostic order linked to patient chart and specimen workflow."
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setReqModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" form="create-lab-req-form">
              Submit Requisition
            </Button>
          </div>
        }
      >
        <form
          id="create-lab-req-form"
          onSubmit={handleSubmit(onCreateRequisition)}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Patient *</label>
              <select
                {...register('patientId', { required: true })}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Ordering Physician *
              </label>
              <select
                {...register('doctorId', { required: true })}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Diagnostic Panel *
              </label>
              <select
                {...register('testName', { required: true })}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                {LAB_TEST_CATALOG.map((c) => (
                  <option key={c.code} value={c.name}>
                    [{c.code}] {c.name} ({c.department})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Priority</label>
              <select
                {...register('priority')}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
                <option value="STAT">STAT (Immediate)</option>
              </select>
            </div>
          </div>

          {selectedCatalogMeta && (
            <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-3 text-xs text-[#64748B] space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  Specimen: <strong className="text-[#172B3A]">{selectedCatalogMeta.specimen}</strong>
                </span>
                <span>
                  TAT: <strong className="text-[#147F80]">{selectedCatalogMeta.tat}</strong>
                </span>
              </div>
              <p>
                Analyzer: <strong className="text-[#172B3A]">{selectedCatalogMeta.analyzer}</strong> &middot;{' '}
                Reference: <span className="tabular-nums">{selectedCatalogMeta.referenceSummary}</span>
              </p>
            </div>
          )}
        </form>
      </Modal>

      {/* Modular Result Entry & Clinical Verification Modal */}
      <ResultEntryModal
        lab={resultModalLab}
        onClose={() => setResultModalLab(null)}
        onSave={handleSaveResults}
      />

      {/* Formal Medical Report Preview Modal */}
      <Modal
        isOpen={Boolean(reportModalLab)}
        onClose={() => setReportModalLab(null)}
        title={reportModalLab ? `Diagnostic Report · ${reportModalLab.id}` : 'Report Preview'}
        subtitle={
          reportModalLab
            ? `${reportModalLab.patientName} (${reportModalLab.patientId}) · ${reportModalLab.testName}`
            : ''
        }
        size="lg"
        footer={
          reportModalLab && (
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setReportModalLab(null)}>
                Close
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={Printer}
                onClick={() => handlePrintReport(reportModalLab)}
              >
                Print Report
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Download}
                onClick={() => downloadLabReportPDF(reportModalLab, settings)}
              >
                Download PDF
              </Button>
            </div>
          )
        }
      >
        {reportModalLab && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <p className="text-[#64748B]">
                  Patient:{' '}
                  <strong className="text-[#172B3A]">
                    {reportModalLab.patientName} ({reportModalLab.patientId})
                  </strong>
                </p>
                <p className="text-[#64748B]">
                  Demographics:{' '}
                  <strong className="text-[#172B3A]">
                    {reportModalLab.patientAge ?? '--'} yrs / {reportModalLab.patientGender || '--'}
                  </strong>
                </p>
                <p className="text-[#64748B]">
                  Ordering MD: <strong className="text-[#172B3A]">{reportModalLab.doctorName}</strong>
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-[#64748B]">
                  Assay Panel: <strong className="text-[#172B3A]">{reportModalLab.testName}</strong>
                </p>
                <p className="text-[#64748B]">
                  Specimen ID:{' '}
                  <strong className="font-mono text-[#172B3A]">{reportModalLab.sampleId}</strong> (
                  {formatDate(reportModalLab.requestDate)})
                </p>
                <p className="text-[#64748B]">
                  Interpretation:{' '}
                  <strong
                    className={
                      reportModalLab.resultStatus === 'Critical'
                        ? 'text-[#DC2626]'
                        : reportModalLab.resultStatus === 'Abnormal'
                        ? 'text-[#B45309]'
                        : 'text-[#147F80]'
                    }
                  >
                    {reportModalLab.resultStatus}
                  </strong>
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E5EDF1] overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#172B3A] text-white">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">Parameter</th>
                    <th className="px-3.5 py-2.5 font-semibold">Measured Value</th>
                    <th className="px-3.5 py-2.5 font-semibold">Units</th>
                    <th className="px-3.5 py-2.5 font-semibold">Reference Interval</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F5] bg-white">
                  {(reportModalLab.results || []).map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3.5 py-2.5 font-medium text-[#172B3A]">{row.parameter}</td>
                      <td
                        className={`px-3.5 py-2.5 font-bold tabular-nums ${
                          reportModalLab.resultStatus === 'Critical'
                            ? 'text-[#DC2626]'
                            : reportModalLab.resultStatus === 'Abnormal'
                            ? 'text-[#B45309]'
                            : 'text-[#172B3A]'
                        }`}
                      >
                        {row.value}
                      </td>
                      <td className="px-3.5 py-2.5 text-[#64748B]">{row.unit}</td>
                      <td className="px-3.5 py-2.5 text-[#64748B] tabular-nums">
                        {row.referenceRange}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {reportModalLab.remarks && (
              <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] px-3.5 py-2.5 text-xs text-[#64748B]">
                <strong className="text-[#172B3A]">Pathologist Remarks:</strong>{' '}
                {reportModalLab.remarks}
              </div>
            )}

            <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1">
              <span>Technologist: {reportModalLab.assignedTechnician}</span>
              <span>
                Signed Off By: {reportModalLab.verifiedBy || 'Dr. S. Subramanian (MD Pathology)'}
              </span>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteLabRequest(deleteTarget.id);
        }}
        title="Delete Diagnostic Requisition"
        message={
          deleteTarget
            ? `Are you sure you want to remove ${deleteTarget.testName} requisition (${deleteTarget.id}) for ${deleteTarget.patientName}?`
            : ''
        }
        confirmLabel="Delete Requisition"
        variant="danger"
      />
    </AdminPage>
  );
}
