import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  CheckCircle2,
  ClipboardList,
  History,
  LayoutGrid,
  ListOrdered,
  ReceiptIndianRupee,
  Stethoscope,
  UserPlus,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { AdminDrawer, AdminPage } from '../../modules/admin/components/AdminUI';
import OperationsPageHeader from '../../modules/operations/components/OperationsPageHeader';
import OperationsSubNavigation from '../../modules/operations/components/OperationsSubNavigation';
import OperationsMetricStrip from '../../modules/operations/components/OperationsMetricStrip';
import OPOverviewTab from '../../modules/operations/op/OPOverviewTab';
import OPQueueTab from '../../modules/operations/op/OPQueueTab';
import OPRegistrationTab from '../../modules/operations/op/OPRegistrationTab';
import OPConsultationWorkspace from '../../modules/operations/op/OPConsultationWorkspace';
import OPVisitHistoryTab from '../../modules/operations/op/OPVisitHistoryTab';
import { formatDate } from '../../utils/formatters';

export default function OPManagementPage() {
  const navigate = useNavigate();
  const {
    opVisits,
    patients,
    doctors,
    departments,
    prescriptions,
    labRequests,
    getPatientById,
    getDoctorById,
    addPatient,
    registerOPVisit,
    updateOPVisit,
    addPrescription,
    createLabRequest,
    createReferral,
    billOPVisit,
    addToast,
  } = useHospital();

  const today = dayjs().format('YYYY-MM-DD');
  const [activeTab, setActiveTab] = useState('overview'); // overview | queue | registration | consultations | history
  const [activeConsultId, setActiveConsultId] = useState(null);
  const [viewVisit, setViewVisit] = useState(null);

  const kpis = useMemo(() => {
    const todays = opVisits.filter((v) => v.visitDate === today);
    const waiting = opVisits.filter(
      (v) => v.status === 'Waiting' || v.status === 'Registered' || v.status === 'Called'
    );
    const consulting = opVisits.filter((v) => v.status === 'In Consultation');
    const completed = opVisits.filter((v) => v.status === 'Completed');
    const activeDocs = doctors.filter((d) => d.status !== 'On Leave').length;

    return {
      total: opVisits.length,
      todaysCount: todays.length,
      waitingCount: waiting.length,
      consultingCount: consulting.length,
      completedCount: completed.length,
      activeDocs,
    };
  }, [opVisits, doctors, today]);

  const handleCallNext = () => {
    const next = opVisits.find((v) => v.status === 'Waiting' || v.status === 'Registered');
    if (!next) return;
    const pat = getPatientById(next.patientId);
    updateOPVisit(next.id, { status: 'Called' });
    addToast(
      `Called ${pat?.fullName || next.patientId} (${next.opNumber}) to consultation room.`,
      'info',
      'Next Patient Called'
    );
  };

  const handleStartConsultation = (visit) => {
    if (visit.status !== 'In Consultation' && visit.status !== 'Completed') {
      updateOPVisit(visit.id, { status: 'In Consultation' });
    }
    setActiveConsultId(visit.id);
    setActiveTab('consultations');
  };

  const handleReferVisit = (visit, { toDepartment, reason }) => {
    createReferral?.({
      patientId: visit.patientId,
      fromDoctorId: visit.doctorId,
      toDepartment,
      reason,
      priority: visit.priority === 'Urgent' ? 'Urgent' : 'Routine',
    });
    updateOPVisit(visit.id, {
      status: 'Referred',
      consultationNotes: visit.consultationNotes
        ? `${visit.consultationNotes} · Referred to ${toDepartment}: ${reason}`
        : `Referred to ${toDepartment}: ${reason}`,
    });
  };

  return (
    <AdminPage>
      {/* Structured Page Header */}
      <OperationsPageHeader
        eyebrow="Operations · Outpatient Clinical Services"
        title="Outpatient Management"
        description="Manage patient registrations, consultations, queues and outpatient visits."
        operationalMeta={[
          { label: `${kpis.waitingCount} awaiting doctor`, dot: kpis.waitingCount > 0 ? 'bg-[#E5A329]' : 'bg-[#16A37A]' },
          { label: `${kpis.consultingCount} active consultations` },
        ]}
        secondaryActions={[
          {
            label: 'Live Queue',
            icon: ListOrdered,
            active: activeTab === 'queue',
            onClick: () => setActiveTab('queue'),
          },
        ]}
        primaryAction={{
          label: 'Register Patient',
          icon: UserPlus,
          onClick: () => setActiveTab('registration'),
        }}
      />

      {/* High-Readability Operational Overview Metrics */}
      <OperationsMetricStrip
        metrics={[
          {
            id: 'total',
            label: 'Total OP Registrations',
            value: kpis.total,
            context: 'Cumulative outpatient visits',
            tone: 'teal',
            onClick: () => setActiveTab('history'),
          },
          {
            id: 'today',
            label: "Today's OP Visits",
            value: kpis.todaysCount,
            context: formatDate(today, 'dddd, DD MMM'),
            tone: 'blue',
            onClick: () => setActiveTab('queue'),
          },
          {
            id: 'waiting',
            label: 'Waiting Patients',
            value: kpis.waitingCount,
            context: 'Queued & called for consultation',
            tone: 'warning',
            onClick: () => setActiveTab('queue'),
          },
          {
            id: 'consulting',
            label: 'Currently Consulting',
            value: kpis.consultingCount,
            context: `${kpis.activeDocs} physicians on duty`,
            tone: 'blue',
            onClick: () => setActiveTab('consultations'),
          },
          {
            id: 'completed',
            label: 'Completed Consultations',
            value: kpis.completedCount,
            context: 'Signed off & ready for billing',
            tone: 'success',
            onClick: () => setActiveTab('history'),
          },
        ]}
      />

      {/* Unified Internal Sub-Navigation */}
      <OperationsSubNavigation
        layoutId="op-subnav"
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'overview', label: 'Overview', icon: LayoutGrid },
          {
            id: 'queue',
            label: 'OP Queue',
            icon: ListOrdered,
            count: kpis.waitingCount + kpis.consultingCount,
          },
          { id: 'registration', label: 'Patient Registration', icon: UserPlus },
          { id: 'consultations', label: 'Consultations', icon: Stethoscope },
          { id: 'history', label: 'Visit History', icon: History, count: opVisits.length },
        ]}
      />

      {/* Active View */}
      {activeTab === 'overview' && (
        <OPOverviewTab
          opVisits={opVisits}
          todayStr={today}
          getPatientById={getPatientById}
          getDoctorById={getDoctorById}
          onOpenQueue={() => setActiveTab('queue')}
          onStartConsultation={handleStartConsultation}
        />
      )}

      {activeTab === 'queue' && (
        <OPQueueTab
          opVisits={opVisits}
          doctors={doctors}
          departments={departments}
          getPatientById={getPatientById}
          getDoctorById={getDoctorById}
          onCallNext={handleCallNext}
          onUpdateVisit={updateOPVisit}
          onOpenConsultation={handleStartConsultation}
          onReferVisit={handleReferVisit}
          onGoToRegistration={() => setActiveTab('registration')}
        />
      )}

      {activeTab === 'registration' && (
        <OPRegistrationTab
          patients={patients}
          doctors={doctors}
          departments={departments}
          todayStr={today}
          onAddPatient={addPatient}
          onRegisterOPVisit={registerOPVisit}
          onCompleteSuccess={() => setActiveTab('queue')}
        />
      )}

      {activeTab === 'consultations' && (
        <OPConsultationWorkspace
          opVisits={opVisits}
          selectedVisitId={activeConsultId}
          onSelectVisitId={setActiveConsultId}
          prescriptions={prescriptions}
          labRequests={labRequests}
          departments={departments}
          getPatientById={getPatientById}
          getDoctorById={getDoctorById}
          onUpdateVisit={updateOPVisit}
          onAddPrescription={addPrescription}
          onCreateLabRequest={createLabRequest}
          onBillVisit={billOPVisit}
          onReferVisit={handleReferVisit}
          onOpenRegistration={() => setActiveTab('registration')}
        />
      )}

      {activeTab === 'history' && (
        <OPVisitHistoryTab
          opVisits={opVisits}
          departments={departments}
          getPatientById={getPatientById}
          getDoctorById={getDoctorById}
          onInspectVisit={(v) => setViewVisit(v)}
          onBillVisit={billOPVisit}
        />
      )}

      {/* OP Visit Record Detail Drawer */}
      <AdminDrawer
        isOpen={Boolean(viewVisit)}
        onClose={() => setViewVisit(null)}
        title={`OP Visit Record · ${viewVisit?.opNumber || ''}`}
        subtitle={viewVisit ? `${formatDate(viewVisit.visitDate)} · ${viewVisit.department}` : ''}
        badge={viewVisit ? <Badge status={viewVisit.status} /> : null}
        footer={
          viewVisit && (
            <>
              <Button
                size="sm"
                variant="secondary"
                icon={ClipboardList}
                onClick={() => {
                  const target = viewVisit;
                  setViewVisit(null);
                  setActiveConsultId(target.id);
                  setActiveTab('consultations');
                }}
              >
                Open in Consultation
              </Button>
              {!viewVisit.billedInvoiceId ? (
                <Button
                  size="sm"
                  variant="secondary"
                  icon={ReceiptIndianRupee}
                  onClick={() => {
                    const inv = billOPVisit(viewVisit.id);
                    if (inv) setViewVisit((prev) => (prev ? { ...prev, billedInvoiceId: inv.id } : null));
                  }}
                >
                  Generate OP Bill
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate('/admin/billing/invoices')}
                >
                  View Invoice {viewVisit.billedInvoiceId}
                </Button>
              )}
              {viewVisit.status !== 'Completed' && viewVisit.status !== 'Referred' && (
                <Button
                  size="sm"
                  icon={CheckCircle2}
                  onClick={() => {
                    updateOPVisit(viewVisit.id, { status: 'Completed' });
                    setViewVisit((prev) => (prev ? { ...prev, status: 'Completed' } : null));
                  }}
                >
                  Complete Visit
                </Button>
              )}
            </>
          )
        }
      >
        {viewVisit && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-[#172B3A] text-sm">
                  {getPatientById(viewVisit.patientId)?.fullName} ({viewVisit.patientId})
                </p>
                <p className="text-[#64748B] mt-0.5">
                  {getDoctorById(viewVisit.doctorId)?.name} &middot; {viewVisit.department}
                </p>
              </div>
              {viewVisit.billedInvoiceId && (
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#ECFDF5] text-[#16A37A] border border-[#A7F3D0]">
                  {viewVisit.billedInvoiceId}
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[#64748B] font-medium">Presenting Symptoms</p>
                <p className="text-[#172B3A] mt-0.5 p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                  {viewVisit.symptoms || '—'}
                </p>
              </div>
              <div>
                <p className="text-[#64748B] font-medium">Diagnosis</p>
                <p className="text-[#172B3A] font-semibold mt-0.5">
                  {viewVisit.diagnosis || 'Pending clinical evaluation'}
                </p>
              </div>
              {viewVisit.consultationNotes && (
                <div>
                  <p className="text-[#64748B] font-medium">Consultation Notes</p>
                  <p className="text-[#172B3A] mt-0.5">{viewVisit.consultationNotes}</p>
                </div>
              )}
              <div>
                <p className="text-[#64748B] font-medium">Prescription Summary</p>
                <p className="text-[#172B3A] mt-0.5 p-3 rounded-lg bg-[#F0FDFA]/50 border border-[#CCFBF1]">
                  {viewVisit.prescription || 'None issued yet'}
                </p>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#F1F5F7] text-[#64748B]">
                <span>Visit Date: {formatDate(viewVisit.visitDate)}</span>
                <span>
                  Follow-up:{' '}
                  {viewVisit.followUpDate ? formatDate(viewVisit.followUpDate) : 'Not scheduled'}
                </span>
              </div>
            </div>
          </div>
        )}
      </AdminDrawer>
    </AdminPage>
  );
}
