import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  User,
  Stethoscope,
  CalendarDays,
  ReceiptIndianRupee,
  ArrowLeftRight,
  LogOut,
  CheckCircle2,
  Sparkles,
  Wrench,
  UserPlus,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import BedWardShell, { BED_WARD_TABS, normalizeBedSection } from './components/BedWardShell';
import { BedDrawer, BedStatusPill } from './components/BedWardUI';
import BedDashboardView from './views/BedDashboardView';
import InteractiveBedMapView from './views/InteractiveBedMapView';
import {
  WardsAdminView,
  BedsAdminView,
  WardFormModal,
  BedFormModal,
} from './views/WardsAndBedsViews';
import {
  BedAllocationView,
  BedTransfersView,
  AdmissionsDischargesView,
} from './views/AllocationTransferViews';
import {
  CleaningManagementView,
  MaintenanceRequestsView,
} from './views/HousekeepingMaintenanceViews';
import {
  AllocationHistoryView,
  OccupancyReportsView,
} from './views/BedRecordsReportsViews';
import {
  calculateAdmissionBedCharges,
  computeBedKpis,
  computeLengthOfStayDays,
  formatDate,
  formatINR,
  inferBedCategory,
  inferBedFloor,
} from '../../utils/bedManagement';

const VALID_BED_SECTIONS = new Set(BED_WARD_TABS.map((t) => t.id));

export default function BedWardPortal() {
  const { section } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    wards,
    beds,
    admissions,
    patients,
    doctors,
    cleaningTasks,
    maintenanceRequests,
    getPatientById,
    getDoctorById,
    admitPatient,
    transferPatientBed,
    dischargePatient,
    updateBedStatus,
    updateCleaningTaskStatus,
    updateMaintenanceRequestStatus,
    reportMaintenanceRequest,
    createCleaningTask,
    syncBedChargesToInvoice,
    addToast,
  } = useHospital();

  const [localSection, setLocalSection] = useState('dashboard');
  const [selectedMapWard, setSelectedMapWard] = useState('All');
  const [selectedBedId, setSelectedBedId] = useState(null);
  const [newWardOpen, setNewWardOpen] = useState(false);
  const [newBedOpen, setNewBedOpen] = useState(false);

  // Drawer inline action states
  const [drawerAllocMode, setDrawerAllocMode] = useState(false);
  const [allocPatientId, setAllocPatientId] = useState('');
  const [allocDoctorId, setAllocDoctorId] = useState('');
  const [allocReason, setAllocReason] = useState('');

  const [drawerTransferMode, setDrawerTransferMode] = useState(false);
  const [transferTargetBedId, setTransferTargetBedId] = useState('');
  const [transferReason, setTransferReason] = useState('');

  const [confirmDischargeOpen, setConfirmDischargeOpen] = useState(false);

  const activeSection = section
    ? normalizeBedSection(section)
    : VALID_BED_SECTIONS.has(localSection)
    ? localSection
    : 'dashboard';

  const headerKpis = useMemo(() => computeBedKpis(beds), [beds]);

  const getPortalBase = () => {
    if (location.pathname.startsWith('/receptionist/beds')) return '/receptionist/beds';
    if (location.pathname.startsWith('/admin/bed-management')) return '/admin/bed-management';
    return '/bed-management';
  };

  const handleSelectSection = (nextId) => {
    setLocalSection(nextId);
    const base = getPortalBase();
    const nextPath = nextId === 'dashboard' ? base : `${base}/${nextId}`;
    if (location.pathname !== nextPath) {
      navigate(nextPath);
    }
  };

  const selectedBed = useMemo(
    () => beds.find((b) => b.id === selectedBedId) || null,
    [beds, selectedBedId]
  );

  const selectedPatient = selectedBed?.assignedPatientId
    ? getPatientById(selectedBed.assignedPatientId)
    : null;

  const selectedAdmission = selectedBed?.admissionId
    ? admissions.find((a) => a.id === selectedBed.admissionId)
    : null;

  const selectedDoctor = selectedAdmission
    ? getDoctorById(selectedAdmission.doctorId)
    : null;

  const eligiblePatients = useMemo(
    () =>
      patients.filter(
        (p) => !admissions.some((a) => a.patientId === p.id && a.status !== 'Discharged')
      ),
    [patients, admissions]
  );

  const openBedDrawer = (bed, options = {}) => {
    setSelectedBedId(bed.id);
    setDrawerAllocMode(Boolean(options?.startAllocate));
    setDrawerTransferMode(false);
    setAllocPatientId(eligiblePatients[0]?.id || '');
    setAllocDoctorId(doctors[0]?.id || '');
    setAllocReason('');
    const firstAvail = beds.find(
      (b) => b.id !== bed.id && (b.status === 'Available' || b.status === 'Reserved')
    );
    setTransferTargetBedId(firstAvail?.id || '');
    setTransferReason('');
  };

  const badges = useMemo(() => {
    const cleaningCount = beds.filter((b) => b.status === 'Cleaning').length;
    const maintCount = beds.filter((b) => b.status === 'Maintenance').length;
    return {
      cleaning: cleaningCount,
      maintenance: maintCount,
      beds: beds.length,
    };
  }, [beds]);

  const handleDrawerAllocateSubmit = (e) => {
    e.preventDefault();
    if (!selectedBed || !allocPatientId) return;
    const doc = getDoctorById(allocDoctorId) || doctors[0];
    const created = admitPatient({
      patientId: allocPatientId,
      doctorId: doc?.id || doctors[0]?.id,
      department: doc?.department || 'General Medicine',
      bedId: selectedBed.id,
      admissionReason: allocReason.trim() || 'Direct Bed Control Admission',
      diagnosis: allocReason.trim() || 'Inpatient Management',
      expectedDischargeDate: dayjs().add(3, 'day').format('YYYY-MM-DD'),
    });
    if (created) {
      setDrawerAllocMode(false);
    }
  };

  const handleDrawerTransferSubmit = (e) => {
    e.preventDefault();
    if (!selectedAdmission || !transferTargetBedId) return;
    const ok = transferPatientBed(
      selectedAdmission.id,
      transferTargetBedId,
      transferReason.trim() || 'Ward transfer from Bed Control Drawer',
      'Bed Control Administrator'
    );
    if (ok) {
      setDrawerTransferMode(false);
      setSelectedBedId(transferTargetBedId);
    }
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'wards':
        return (
          <WardsAdminView
            onNavigateSection={handleSelectSection}
            onSelectWardInMap={setSelectedMapWard}
          />
        );
      case 'beds':
        return (
          <BedsAdminView
            onSelectBed={openBedDrawer}
            onNavigateHistory={() => handleSelectSection('history')}
          />
        );
      case 'bed-map':
        return (
          <InteractiveBedMapView
            initialWardFilter={selectedMapWard}
            selectedBedId={selectedBedId}
            onSelectBed={openBedDrawer}
          />
        );
      case 'allocation':
        return <BedAllocationView onNavigateSection={handleSelectSection} />;
      case 'transfers':
        return <BedTransfersView />;
      case 'admissions':
        return <AdmissionsDischargesView onNavigateSection={handleSelectSection} />;
      case 'cleaning':
        return <CleaningManagementView />;
      case 'maintenance':
        return <MaintenanceRequestsView />;
      case 'history':
        return <AllocationHistoryView />;
      case 'reports':
        return <OccupancyReportsView />;
      case 'dashboard':
      default:
        return (
          <BedDashboardView
            onNavigateSection={handleSelectSection}
            onSelectWardFilter={setSelectedMapWard}
          />
        );
    }
  };

  const activeCleanTask = selectedBed
    ? cleaningTasks.find((c) => c.bedId === selectedBed.id && c.status !== 'Completed')
    : null;
  const activeMaintReq = selectedBed
    ? maintenanceRequests.find((m) => m.bedId === selectedBed.id && m.status !== 'Completed')
    : null;
  const chargeBreakdown = selectedAdmission
    ? calculateAdmissionBedCharges(selectedAdmission, beds)
    : null;

  return (
    <>
      <BedWardShell
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        badges={badges}
        totalBeds={headerKpis.total}
        wardsCount={wards.length}
        occupancyRate={headerKpis.occupancyRate}
        onOpenNewWard={() => setNewWardOpen(true)}
        onOpenNewBed={() => setNewBedOpen(true)}
        onAllocateBed={() => handleSelectSection('allocation')}
      >
        {renderSection()}
      </BedWardShell>

      {/* Interactive Bed Inspector Drawer */}
      <BedDrawer
        isOpen={Boolean(selectedBed)}
        onClose={() => setSelectedBedId(null)}
        title={selectedBed ? `Bed ${selectedBed.bedNumber} · ${selectedBed.ward}` : 'Bed Detail'}
        subtitle={
          selectedBed
            ? `${inferBedCategory(selectedBed)} · Room ${selectedBed.roomNumber} · ${inferBedFloor(selectedBed)}`
            : ''
        }
      >
        {selectedBed && (
          <div className="space-y-5">
            <div className="p-4 rounded-[12px] bg-[#F7F9FA] border border-[#E5EDF1] flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  Current Operational State
                </p>
                <div className="mt-1.5">
                  <BedStatusPill status={selectedBed.status} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-[#64748B]">Daily Bed Tariff</p>
                <p className="text-base font-semibold text-[#172B3A] tabular-nums mt-0.5">
                  {formatINR(selectedBed.dailyRate)}/day
                </p>
              </div>
            </div>

            {/* OCCUPIED DETAILS */}
            {selectedBed.status === 'Occupied' && selectedPatient && selectedAdmission && (
              <div className="space-y-4">
                <div className="p-4 rounded-[12px] border border-[#99F6E4] bg-[#F0FDFA]/50 space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-[10px] bg-[#147F80] text-white flex items-center justify-center shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#172B3A]">
                          {selectedPatient.fullName}
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {selectedPatient.id} · {selectedPatient.gender} · {selectedPatient.bloodGroup}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#147F80]">
                      {selectedAdmission.id}
                    </span>
                  </div>

                  <dl className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#CCFBF1]">
                    <div>
                      <dt className="text-[#64748B]">Attending Doctor</dt>
                      <dd className="font-semibold text-[#172B3A] mt-0.5 inline-flex items-center gap-1">
                        <Stethoscope className="w-3.5 h-3.5 text-[#147F80]" />
                        {selectedDoctor?.name || 'On-Duty Consultant'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Length of Stay</dt>
                      <dd className="font-semibold text-[#172B3A] mt-0.5 tabular-nums">
                        {computeLengthOfStayDays(selectedAdmission.admissionDate)} Day(s)
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Admission Date</dt>
                      <dd className="font-medium text-[#172B3A] mt-0.5 inline-flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5 text-[#64748B]" />
                        {formatDate(selectedAdmission.admissionDate)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Expected Discharge</dt>
                      <dd className="font-medium text-[#172B3A] mt-0.5">
                        {formatDate(selectedAdmission.expectedDischargeDate)}
                      </dd>
                    </div>
                  </dl>

                  {chargeBreakdown && (
                    <div className="pt-2.5 border-t border-[#CCFBF1] flex items-center justify-between">
                      <div>
                        <p className="text-[11px] text-[#64748B]">Accrued Accommodation Fee</p>
                        <p className="text-sm font-semibold text-[#172B3A] tabular-nums">
                          {formatINR(chargeBreakdown.totalCharge)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => syncBedChargesToInvoice(selectedAdmission.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-white border border-[#E5EDF1] hover:border-[#147F80] text-[11px] font-semibold text-[#147F80]"
                      >
                        <ReceiptIndianRupee className="w-3.5 h-3.5" />
                        Sync to IP Bill
                      </button>
                    </div>
                  )}
                </div>

                {/* Inline Transfer Panel */}
                {drawerTransferMode ? (
                  <form
                    onSubmit={handleDrawerTransferSubmit}
                    className="p-4 rounded-[12px] border border-[#E5EDF1] bg-[#F7F9FA] space-y-3"
                  >
                    <p className="text-xs font-semibold text-[#172B3A]">
                      Transfer Patient to Available Bed
                    </p>
                    <select
                      value={transferTargetBedId}
                      onChange={(e) => setTransferTargetBedId(e.target.value)}
                      className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
                    >
                      {beds
                        .filter(
                          (b) =>
                            b.id !== selectedBed.id &&
                            (b.status === 'Available' || b.status === 'Reserved')
                        )
                        .map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.bedNumber} · {b.ward} ({formatINR(b.dailyRate)}/day)
                          </option>
                        ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={transferReason}
                      onChange={(e) => setTransferReason(e.target.value)}
                      placeholder="Transfer reason (e.g., Step-down care)"
                      className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setDrawerTransferMode(false)}
                        className="px-3 py-1.5 rounded-[8px] border border-[#E5EDF1] bg-white text-xs font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-[8px] bg-[#147F80] text-white text-xs font-semibold"
                      >
                        Confirm Transfer
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDrawerTransferMode(true)}
                      className="inline-flex items-center justify-center gap-1.5 h-9 rounded-[10px] border border-[#E5EDF1] bg-white hover:bg-[#F7F9FA] text-xs font-semibold text-[#172B3A]"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5 text-[#147F80]" />
                      Transfer Bed
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDischargeOpen(true)}
                      className="inline-flex items-center justify-center gap-1.5 h-9 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-xs font-semibold text-white"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Discharge Patient
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* AVAILABLE / RESERVED DETAILS */}
            {(selectedBed.status === 'Available' || selectedBed.status === 'Reserved') && (
              <div className="space-y-4">
                {!drawerAllocMode ? (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      disabled={eligiblePatients.length === 0}
                      onClick={() => setDrawerAllocMode(true)}
                      className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] disabled:opacity-45 text-white text-xs font-semibold"
                    >
                      <UserPlus className="w-4 h-4" />
                      Allocate Bed to Patient
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedBed.status === 'Available' ? (
                        <button
                          type="button"
                          onClick={() => updateBedStatus(selectedBed.id, 'Reserved')}
                          className="h-9 rounded-[10px] border border-[#FDE68A] bg-[#FFFBEB] text-xs font-semibold text-[#D99A35]"
                        >
                          Hold as Reserved
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateBedStatus(selectedBed.id, 'Available')}
                          className="h-9 rounded-[10px] border border-[#A7F3D0] bg-[#ECFDF5] text-xs font-semibold text-[#16A37A]"
                        >
                          Release Reservation
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          reportMaintenanceRequest({
                            bedId: selectedBed.id,
                            issue: 'Routine preventive inspection reported from Bed Map',
                            priority: 'Routine',
                            assignedStaff: 'Karthik V · Facility-03',
                          })
                        }
                        className="h-9 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] text-xs font-semibold text-[#DC5555]"
                      >
                        Flag Maintenance
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          createCleaningTask({
                            bedId: selectedBed.id,
                            assignedTo: 'Lakshmi Devi · HK-101',
                            notes: 'Scheduled deep sanitization from Bed Map',
                          })
                        }
                        className="h-9 rounded-[10px] border border-[#BFDBFE] bg-[#EFF6FF] text-xs font-semibold text-[#3B82F6]"
                      >
                        Queue Cleaning
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBedStatus(selectedBed.id, 'Inactive')}
                        className="h-9 rounded-[10px] border border-[#E5EDF1] bg-[#FAFBFC] text-xs font-medium text-[#64748B] hover:text-[#172B3A]"
                      >
                        Mark Inactive
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleDrawerAllocateSubmit}
                    className="p-4 rounded-[12px] border border-[#E5EDF1] bg-[#F7F9FA] space-y-3"
                  >
                    <p className="text-xs font-semibold text-[#172B3A]">
                      Direct Inpatient Allocation · {selectedBed.bedNumber}
                    </p>
                    <div>
                      <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                        Patient
                      </label>
                      <select
                        value={allocPatientId}
                        onChange={(e) => setAllocPatientId(e.target.value)}
                        className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
                      >
                        {eligiblePatients.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.fullName} ({p.id})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                        Attending Doctor
                      </label>
                      <select
                        value={allocDoctorId}
                        onChange={(e) => setAllocDoctorId(e.target.value)}
                        className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
                      >
                        {doctors.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.department})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                        Admission Reason
                      </label>
                      <input
                        type="text"
                        required
                        value={allocReason}
                        onChange={(e) => setAllocReason(e.target.value)}
                        placeholder="e.g., Inpatient observation & IV therapy"
                        className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setDrawerAllocMode(false)}
                        className="px-3 py-1.5 rounded-[8px] border border-[#E5EDF1] bg-white text-xs font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-[8px] bg-[#147F80] text-white text-xs font-semibold"
                      >
                        Confirm Allocation
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* CLEANING STATE */}
            {selectedBed.status === 'Cleaning' && (
              <div className="p-4 rounded-[12px] border border-[#BFDBFE] bg-[#EFF6FF]/60 space-y-3 text-xs">
                <div className="flex items-center gap-2 text-[#3B82F6] font-semibold">
                  <Sparkles className="w-4 h-4" />
                  Housekeeping Sanitization Active
                </div>
                <p className="text-[#172B3A]">
                  {activeCleanTask
                    ? `Task ${activeCleanTask.id} assigned to ${activeCleanTask.assignedTo}. ${activeCleanTask.notes}`
                    : 'Bed vacated recently and locked until housekeeping marks sanitization complete.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (activeCleanTask) {
                      updateCleaningTaskStatus(activeCleanTask.id, 'Completed');
                    } else {
                      updateBedStatus(selectedBed.id, 'Available');
                    }
                  }}
                  className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#16A37A] hover:bg-[#138A66] text-white text-xs font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Complete Cleaning &amp; Mark Available
                </button>
              </div>
            )}

            {/* MAINTENANCE STATE */}
            {selectedBed.status === 'Maintenance' && (
              <div className="p-4 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2]/70 space-y-3 text-xs">
                <div className="flex items-center gap-2 text-[#DC5555] font-semibold">
                  <Wrench className="w-4 h-4" />
                  Out of Service · Maintenance Hold
                </div>
                <p className="text-[#172B3A]">
                  {activeMaintReq?.issue ||
                    selectedBed.maintenanceNotes ||
                    'Facility engineering hold active.'}
                </p>
                {activeMaintReq && (
                  <p className="text-[11px] text-[#64748B]">
                    Reported: {formatDate(activeMaintReq.reportedDate)} · Assigned: {activeMaintReq.assignedStaff}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (activeMaintReq) {
                      updateMaintenanceRequestStatus(activeMaintReq.id, 'Completed');
                    } else {
                      updateBedStatus(selectedBed.id, 'Available');
                    }
                  }}
                  className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#16A37A] hover:bg-[#138A66] text-white text-xs font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Resolve Maintenance &amp; Mark Available
                </button>
              </div>
            )}

            {/* INACTIVE STATE */}
            {selectedBed.status === 'Inactive' && (
              <div className="p-4 rounded-[12px] border border-[#E5EDF1] bg-[#FAFBFC] space-y-3 text-xs">
                <p className="font-semibold text-[#172B3A]">
                  Bed Currently Marked Inactive
                </p>
                <p className="text-[#64748B]">
                  Excluded from hospital operational capacity and patient placement until reactivated.
                </p>
                <button
                  type="button"
                  onClick={() => updateBedStatus(selectedBed.id, 'Available')}
                  className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Activate &amp; Mark Available
                </button>
              </div>
            )}

            <div className="p-3.5 rounded-[10px] border border-[#E5EDF1] text-xs space-y-1 text-[#64748B]">
              <div className="flex justify-between">
                <span>Bed Identifier</span>
                <span className="font-mono font-medium text-[#172B3A]">{selectedBed.id}</span>
              </div>
              <div className="flex justify-between">
                <span>Last Cleaned Date</span>
                <span className="font-medium text-[#172B3A]">
                  {formatDate(selectedBed.lastCleanedDate)}
                </span>
              </div>
              {selectedBed.lastUpdated && (
                <div className="flex justify-between">
                  <span>Last Updated</span>
                  <span className="font-mono font-medium text-[#172B3A]">
                    {selectedBed.lastUpdated}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </BedDrawer>

      <WardFormModal isOpen={newWardOpen} onClose={() => setNewWardOpen(false)} />
      <BedFormModal isOpen={newBedOpen} onClose={() => setNewBedOpen(false)} />

      <ConfirmDialog
        isOpen={confirmDischargeOpen}
        onClose={() => setConfirmDischargeOpen(false)}
        onConfirm={() => {
          if (selectedAdmission) {
            dischargePatient(selectedAdmission.id);
          }
          setConfirmDischargeOpen(false);
        }}
        title={`Confirm Discharge from Bed ${selectedBed?.bedNumber || ''}?`}
        message={`Discharging ${selectedPatient?.fullName || 'patient'} releases the active admission and automatically places Bed ${selectedBed?.bedNumber || ''} into Cleaning status until housekeeping clears it.`}
        confirmLabel="Confirm Discharge"
      />
    </>
  );
}
