import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  ArrowLeftRight,
  BedDouble,
  ClipboardCheck,
  LayoutGrid,
  List,
  LogOut,
  Plus,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { AdminPage } from '../../modules/admin/components/AdminUI';
import OperationsPageHeader from '../../modules/operations/components/OperationsPageHeader';
import OperationsSubNavigation from '../../modules/operations/components/OperationsSubNavigation';
import OperationsMetricStrip from '../../modules/operations/components/OperationsMetricStrip';
import IPOverviewTab from '../../modules/operations/ip/IPOverviewTab';
import IPAdmissionTab from '../../modules/operations/ip/IPAdmissionTab';
import IPRecordsTab from '../../modules/operations/ip/IPRecordsTab';
import IPWardBedAllocationTab from '../../modules/operations/ip/IPWardBedAllocationTab';
import IPTransfersTab from '../../modules/operations/ip/IPTransfersTab';
import IPDischargesTab from '../../modules/operations/ip/IPDischargesTab';
import { computeBedKpis } from '../../utils/bedManagement';

export default function IPManagementPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const ipBase = location.pathname.startsWith('/receptionist')
    ? '/receptionist/ip'
    : location.pathname.startsWith('/admin')
    ? '/admin/ip-management'
    : '/ip-management';

  const {
    admissions,
    admissionRequests = [],
    patients,
    doctors,
    staff,
    wards = [],
    beds = [],
    departments,
    invoices = [],
    bedTransfers = [],
    getPatientById,
    getDoctorById,
    admitPatient,
    allocateAdmissionRequest,
    allocateBedToAdmission,
    transferPatientBed,
    updateAdmission,
    dischargePatient,
    syncBedChargesToInvoice,
    updateBedStatus,
    reportMaintenanceRequest,
  } = useHospital();

  const today = dayjs().format('YYYY-MM-DD');
  const [activeTab, setActiveTab] = useState('overview'); // overview | admissions | records | ward-beds | transfers | discharges

  const kpis = useMemo(() => {
    const bedStats = computeBedKpis(beds);
    const active = admissions.filter((a) => a.status !== 'Discharged').length;
    const readyDischarge = admissions.filter((a) => a.status === 'Ready for Discharge').length;
    const pendingReqs = admissionRequests.filter((r) => r.status === 'Pending Bed').length;

    return {
      totalInpatients: admissions.length,
      currentAdmissions: active,
      availableBeds: bedStats.available,
      occupiedBeds: bedStats.occupied,
      totalCapacity: bedStats.total,
      occupancyRate: bedStats.occupancyRate,
      pendingDischarges: readyDischarge,
      pendingReqs,
    };
  }, [admissions, beds, admissionRequests]);

  const inspectStay = (adm) => navigate(`${ipBase}/${adm.id}`);

  return (
    <AdminPage>
      {/* Structured Inpatient Operations Header */}
      <OperationsPageHeader
        eyebrow="Operations · Inpatient Stay & Bed Coordination"
        title="Inpatient Management"
        description="Monitor admissions, patient stays, ward allocation, transfers and discharge workflows."
        operationalMeta={[
          { label: `${kpis.occupancyRate}% hospital bed occupancy (${kpis.occupiedBeds}/${kpis.totalCapacity})`, dot: kpis.occupancyRate >= 85 ? 'bg-[#E5A329]' : 'bg-[#16A37A]' },
          { label: `${kpis.pendingReqs} pending bed request${kpis.pendingReqs === 1 ? '' : 's'}` },
        ]}
        secondaryActions={[
          {
            label: 'Bed Availability',
            icon: BedDouble,
            active: activeTab === 'ward-beds',
            onClick: () => setActiveTab('ward-beds'),
          },
        ]}
        primaryAction={{
          label: 'Admit Patient',
          icon: Plus,
          onClick: () => setActiveTab('admissions'),
        }}
      />

      {/* High-Readability IP Overview Metrics */}
      <OperationsMetricStrip
        metrics={[
          {
            id: 'total',
            label: 'Total Inpatients',
            value: kpis.totalInpatients,
            context: 'Cumulative admission records',
            tone: 'teal',
            onClick: () => setActiveTab('records'),
          },
          {
            id: 'current',
            label: 'Current Admissions',
            value: kpis.currentAdmissions,
            context: `${kpis.pendingReqs} pending bed request${kpis.pendingReqs === 1 ? '' : 's'}`,
            tone: 'blue',
            onClick: () => setActiveTab('records'),
          },
          {
            id: 'available',
            label: 'Available Beds',
            value: kpis.availableBeds,
            context: `Out of ${kpis.totalCapacity} hospital capacity`,
            tone: 'success',
            onClick: () => setActiveTab('ward-beds'),
          },
          {
            id: 'occupied',
            label: 'Occupied Beds',
            value: kpis.occupiedBeds,
            context: `${kpis.occupancyRate}% current occupancy`,
            tone: 'teal',
            onClick: () => setActiveTab('ward-beds'),
          },
          {
            id: 'discharges',
            label: 'Pending Discharges',
            value: kpis.pendingDischarges,
            context: 'Cleared awaiting summary sign-off',
            tone: kpis.pendingDischarges > 0 ? 'warning' : 'success',
            onClick: () => setActiveTab('discharges'),
          },
        ]}
      />

      {/* Unified Operations Module Sub-Navigation */}
      <OperationsSubNavigation
        layoutId="ip-subnav"
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'overview', label: 'Overview', icon: LayoutGrid },
          {
            id: 'admissions',
            label: 'Admissions',
            icon: ClipboardCheck,
            count: kpis.pendingReqs > 0 ? kpis.pendingReqs : undefined,
          },
          {
            id: 'records',
            label: 'Inpatient Records',
            icon: List,
            count: kpis.currentAdmissions,
          },
          {
            id: 'ward-beds',
            label: 'Ward & Bed Allocation',
            icon: BedDouble,
            count: kpis.availableBeds,
          },
          {
            id: 'transfers',
            label: 'Patient Transfers',
            icon: ArrowLeftRight,
            count: bedTransfers.length,
          },
          {
            id: 'discharges',
            label: 'Discharges',
            icon: LogOut,
            count: kpis.pendingDischarges,
          },
        ]}
      />

      {/* Active Workspace Tab */}
      {activeTab === 'overview' && (
        <IPOverviewTab
          wards={wards}
          beds={beds}
          admissions={admissions}
          admissionRequests={admissionRequests}
          getPatientById={getPatientById}
          onOpenTab={setActiveTab}
          onInspectAdmission={inspectStay}
        />
      )}

      {activeTab === 'admissions' && (
        <IPAdmissionTab
          patients={patients}
          doctors={doctors}
          departments={departments}
          wards={wards}
          beds={beds}
          admissions={admissions}
          admissionRequests={admissionRequests}
          todayStr={today}
          getPatientById={getPatientById}
          getDoctorById={getDoctorById}
          onAdmitPatient={admitPatient}
          onAllocateRequest={allocateAdmissionRequest}
          onCompleteSuccess={() => setActiveTab('records')}
        />
      )}

      {activeTab === 'records' && (
        <IPRecordsTab
          admissions={admissions}
          wards={wards}
          getPatientById={getPatientById}
          getDoctorById={getDoctorById}
          onInspectStay={inspectStay}
          onSyncBill={syncBedChargesToInvoice}
          onOpenTransfer={() => setActiveTab('transfers')}
          onOpenDischarge={() => setActiveTab('discharges')}
        />
      )}

      {activeTab === 'ward-beds' && (
        <IPWardBedAllocationTab
          wards={wards}
          beds={beds}
          admissions={admissions}
          getPatientById={getPatientById}
          onInspectAdmission={inspectStay}
          onAllocateBedToAdmission={allocateBedToAdmission}
          onTransferBed={transferPatientBed}
          onUpdateBedStatus={updateBedStatus}
          onReportMaintenance={reportMaintenanceRequest}
        />
      )}

      {activeTab === 'transfers' && (
        <IPTransfersTab
          admissions={admissions}
          wards={wards}
          beds={beds}
          staff={staff}
          bedTransfers={bedTransfers}
          todayStr={today}
          getPatientById={getPatientById}
          onTransferBed={transferPatientBed}
        />
      )}

      {activeTab === 'discharges' && (
        <IPDischargesTab
          admissions={admissions}
          beds={beds}
          invoices={invoices}
          todayStr={today}
          getPatientById={getPatientById}
          getDoctorById={getDoctorById}
          onUpdateAdmission={updateAdmission}
          onDischargePatient={dischargePatient}
          onSyncBedCharges={syncBedChargesToInvoice}
          onInspectStay={inspectStay}
        />
      )}
    </AdminPage>
  );
}
