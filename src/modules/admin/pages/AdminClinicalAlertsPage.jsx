import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  BellRing,
  BarChart3,
  HeartPulse,
  ShieldAlert,
  SlidersHorizontal,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import ClinicalHeader from '../components/clinical-alerts/ClinicalHeader';
import ClinicalOverview from '../components/clinical-alerts/ClinicalOverview';
import AlertFilters from '../components/clinical-alerts/AlertFilters';
import AlertQueue from '../components/clinical-alerts/AlertQueue';
import AlertDetailDrawer from '../components/clinical-alerts/AlertDetailDrawer';
import EscalationCentre from '../components/clinical-alerts/EscalationCentre';
import SpecialCarePatients from '../components/clinical-alerts/SpecialCarePatients';
import AlertAnalytics from '../components/clinical-alerts/AlertAnalytics';
import RaiseAlertModal from '../components/clinical-alerts/RaiseAlertModal';
import {
  ALERT_PRIORITIES,
  DEFAULT_ESCALATION_POLICY,
  PRIORITY_META,
} from '../components/clinical-alerts/alertConstants';
import { hydrateAlertRecord } from '../components/clinical-alerts/alertHelpers';

const PRIORITY_WEIGHT = {
  CRITICAL: 0,
  HIGH: 1,
  MODERATE: 2,
  ROUTINE: 3,
};

const QUICK_RESOLVE_SUMMARIES = [
  'Patient clinical condition stabilized',
  'Diagnostic / laboratory issue addressed with physician',
  'Medication / allergy protocol reconciled',
  'Transferred to Intensive Care / Higher Acuity',
  'Emergency clinical review completed',
];

export default function AdminClinicalAlertsPage() {
  const { currentUser } = useUser();
  const {
    patients,
    doctors,
    staff,
    admissions,
    beds,
    labRequests,
    prescriptions,
    clinicalAlerts = [],
    escalationPolicy = DEFAULT_ESCALATION_POLICY,
    setEscalationPolicy,
    alertSoundEnabled,
    setAlertSoundEnabled,
    lastAlertUpdatedAt,
    createClinicalAlert,
    updatePatientCarePriority,
    assignClinicalAlertDoctor,
    acknowledgeClinicalAlert,
    progressClinicalAlert,
    addClinicalAlertNote,
    updateClinicalAlertPriority,
    escalateClinicalAlert,
    resolveClinicalAlert,
    runAlertEscalationCheck,
  } = useHospital();

  const actorName = currentUser?.name || 'Dr. S. Venkatesh';
  const actorRole = currentUser?.roleTitle || 'Hospital Administrator';

  const [activeView, setActiveView] = useState('queue'); // queue | escalation | special-care | analytics
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [doctorFilter, setDoctorFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');

  const [selectedAlertId, setSelectedAlertId] = useState(null);
  const [raiseModalOpen, setRaiseModalOpen] = useState(false);
  const [raiseInitialPatientId, setRaiseInitialPatientId] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [policyDraft, setPolicyDraft] = useState(escalationPolicy);

  // Quick Row Action Modals (keep actions contextual & audited)
  const [assignTarget, setAssignTarget] = useState(null);
  const [assignDoctorId, setAssignDoctorId] = useState('');

  const [escalateTarget, setEscalateTarget] = useState(null);
  const [escalateReason, setEscalateReason] = useState('');
  const [confirmEscalate, setConfirmEscalate] = useState(false);

  const [resolveTarget, setResolveTarget] = useState(null);
  const [resolveSummary, setResolveSummary] = useState(QUICK_RESOLVE_SUMMARIES[0]);
  const [resolveNotes, setResolveNotes] = useState('');
  const [resolveError, setResolveError] = useState('');
  const [confirmResolve, setConfirmResolve] = useState(false);

  // Dynamically hydrate alerts from existing Patients, Doctors, Admissions, Beds & SLA rules
  const hydratedAlerts = useMemo(
    () =>
      clinicalAlerts
        .map((a) =>
          hydrateAlertRecord(a, {
            patients,
            doctors,
            staff,
            admissions,
            beds,
            escalationPolicy,
          })
        )
        .sort((a, b) => {
          const aRes = a.status === 'RESOLVED' ? 1 : 0;
          const bRes = b.status === 'RESOLVED' ? 1 : 0;
          if (aRes !== bRes) return aRes - bRes;

          const pwDiff =
            (PRIORITY_WEIGHT[a.priority] ?? 4) - (PRIORITY_WEIGHT[b.priority] ?? 4);
          if (pwDiff !== 0) return pwDiff;

          const escDiff = (b.escalationLevel || 0) - (a.escalationLevel || 0);
          if (escDiff !== 0) return escDiff;

          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }),
    [clinicalAlerts, patients, doctors, staff, admissions, beds, escalationPolicy]
  );

  const selectedAlert = useMemo(
    () => hydratedAlerts.find((a) => a.id === selectedAlertId) || null,
    [hydratedAlerts, selectedAlertId]
  );

  const todayStr = dayjs().format('YYYY-MM-DD');

  const overview = useMemo(() => {
    const active = hydratedAlerts.filter((a) => a.status !== 'RESOLVED');
    const resolved = hydratedAlerts.filter((a) => a.status === 'RESOLVED');
    return {
      active: active.length,
      critical: active.filter((a) => a.priority === 'CRITICAL').length,
      highPriority: active.filter((a) => a.priority === 'HIGH').length,
      specialCarePatients: patients.filter(
        (p) => p.carePriority && p.carePriority !== 'NORMAL'
      ).length,
      resolvedToday: resolved.filter(
        (a) => a.resolvedAt && dayjs(a.resolvedAt).format('YYYY-MM-DD') === todayStr
      ).length,
      totalResolved: resolved.length,
      escalated: active.filter((a) => a.status === 'ESCALATED' || a.escalationLevel > 0).length,
      overdue: active.filter((a) => a.isOverdue).length,
    };
  }, [hydratedAlerts, patients, todayStr]);

  const filterCounts = useMemo(() => {
    const active = hydratedAlerts.filter((a) => a.status !== 'RESOLVED');
    return {
      ALL: hydratedAlerts.length,
      CRITICAL: active.filter((a) => a.priority === 'CRITICAL').length,
      HIGH: active.filter((a) => a.priority === 'HIGH').length,
      MODERATE: active.filter((a) => a.priority === 'MODERATE').length,
      ROUTINE: active.filter((a) => a.priority === 'ROUTINE').length,
      SPECIAL_CARE: active.filter(
        (a) =>
          a.category === 'Special Care Monitoring' ||
          (a.patient?.carePriority && a.patient.carePriority !== 'NORMAL')
      ).length,
      NEW: hydratedAlerts.filter((a) => a.status === 'NEW').length,
      ACKNOWLEDGED: hydratedAlerts.filter((a) => a.status === 'ACKNOWLEDGED').length,
      'IN PROGRESS': hydratedAlerts.filter((a) => a.status === 'IN PROGRESS').length,
      ESCALATED: hydratedAlerts.filter((a) => a.status === 'ESCALATED').length,
      RESOLVED: hydratedAlerts.filter((a) => a.status === 'RESOLVED').length,
    };
  }, [hydratedAlerts]);

  const departments = useMemo(
    () =>
      Array.from(new Set(hydratedAlerts.map((a) => a.department).filter(Boolean))).sort(),
    [hydratedAlerts]
  );

  const filteredAlerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hydratedAlerts.filter((a) => {
      if (activeFilter === 'CRITICAL' && (a.priority !== 'CRITICAL' || a.status === 'RESOLVED')) {
        return false;
      }
      if (activeFilter === 'HIGH' && (a.priority !== 'HIGH' || a.status === 'RESOLVED')) {
        return false;
      }
      if (activeFilter === 'MODERATE' && (a.priority !== 'MODERATE' || a.status === 'RESOLVED')) {
        return false;
      }
      if (activeFilter === 'ROUTINE' && (a.priority !== 'ROUTINE' || a.status === 'RESOLVED')) {
        return false;
      }
      if (activeFilter === 'SPECIAL_CARE') {
        const isSpec =
          a.category === 'Special Care Monitoring' ||
          (a.patient?.carePriority && a.patient.carePriority !== 'NORMAL');
        if (!isSpec || a.status === 'RESOLVED') return false;
      }
      if (
        ['NEW', 'ACKNOWLEDGED', 'IN PROGRESS', 'ESCALATED', 'RESOLVED'].includes(activeFilter) &&
        a.status !== activeFilter
      ) {
        return false;
      }
      if (deptFilter !== 'All' && a.department !== deptFilter) return false;
      if (doctorFilter !== 'All' && a.assignedDoctorId !== doctorFilter) return false;
      if (dateFilter === 'today') {
        if (dayjs(a.createdAt).format('YYYY-MM-DD') !== todayStr) return false;
      } else if (dateFilter === '7d') {
        if (dayjs(a.createdAt).isBefore(dayjs().subtract(7, 'day'))) return false;
      } else if (dateFilter === '30d') {
        if (dayjs(a.createdAt).isBefore(dayjs().subtract(30, 'day'))) return false;
      }

      if (q) {
        const haystack = [
          a.id,
          a.patientId,
          a.patientName,
          a.title,
          a.category,
          a.department,
          a.wardBed,
          a.doctorName,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [hydratedAlerts, activeFilter, deptFilter, doctorFilter, dateFilter, search, todayStr]);

  const handleResetFilters = () => {
    setActiveFilter('ALL');
    setSearch('');
    setDeptFilter('All');
    setDoctorFilter('All');
    setDateFilter('All');
  };

  const openRaiseModal = (patientId = '') => {
    setRaiseInitialPatientId(patientId);
    setRaiseModalOpen(true);
  };

  const openQuickAssign = (alert) => {
    setAssignTarget(alert);
    setAssignDoctorId(alert.assignedDoctorId || doctors[0]?.id || '');
  };

  const openQuickEscalate = (alert) => {
    setEscalateTarget(alert);
    setEscalateReason('');
  };

  const openQuickResolve = (alert) => {
    setResolveTarget(alert);
    setResolveSummary(QUICK_RESOLVE_SUMMARIES[0]);
    setResolveNotes('');
    setResolveError('');
  };

  const handleQuickResolveValidate = (e) => {
    e.preventDefault();
    if (!resolveNotes.trim()) {
      setResolveError('Clinical resolution notes are required before resolving an alert.');
      return;
    }
    setResolveError('');
    setConfirmResolve(true);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setEscalationPolicy({
      CRITICAL: Math.max(1, Number(policyDraft.CRITICAL) || DEFAULT_ESCALATION_POLICY.CRITICAL),
      HIGH: Math.max(1, Number(policyDraft.HIGH) || DEFAULT_ESCALATION_POLICY.HIGH),
      MODERATE: Math.max(1, Number(policyDraft.MODERATE) || DEFAULT_ESCALATION_POLICY.MODERATE),
      ROUTINE: Math.max(1, Number(policyDraft.ROUTINE) || DEFAULT_ESCALATION_POLICY.ROUTINE),
    });
    setSettingsOpen(false);
  };

  const viewTabs = [
    {
      id: 'queue',
      label: 'Alert Queue',
      icon: BellRing,
      count: overview.active,
    },
    {
      id: 'escalation',
      label: 'Escalation Centre',
      icon: ShieldAlert,
      count: overview.escalated + overview.overdue,
    },
    {
      id: 'special-care',
      label: 'Special-Care Patients',
      icon: HeartPulse,
      count: overview.specialCarePatients,
    },
    {
      id: 'analytics',
      label: 'Analytics & Reports',
      icon: BarChart3,
    },
  ];

  return (
    <div className="space-y-5">
      {/* A. Compact Clinical Operations Header */}
      <ClinicalHeader
        activeCount={overview.active}
        criticalCount={overview.critical}
        lastUpdatedAt={lastAlertUpdatedAt}
        alertSoundEnabled={alertSoundEnabled}
        onToggleSound={() => setAlertSoundEnabled((v) => !v)}
        onOpenSettings={() => {
          setPolicyDraft(escalationPolicy);
          setSettingsOpen(true);
        }}
        onRaiseAlert={() => openRaiseModal('')}
      />

      {/* B. Clinical Situation Overview (Non-card divided strip) */}
      <ClinicalOverview
        overview={overview}
        activeView={activeView}
        activeQueueFilter={activeFilter}
        onSelectActive={() => {
          setActiveView('queue');
          setActiveFilter('ALL');
        }}
        onSelectCritical={() => {
          setActiveView('queue');
          setActiveFilter('CRITICAL');
        }}
        onSelectHighPriority={() => {
          setActiveView('queue');
          setActiveFilter('HIGH');
        }}
        onSelectSpecialCare={() => setActiveView('special-care')}
        onSelectResolved={() => {
          setActiveView('queue');
          setActiveFilter('RESOLVED');
        }}
      />

      {/* Primary Module Mode Switcher (Underline Navigation) */}
      <nav
        aria-label="Clinical Alert Workspaces"
        className="border-b border-[#E5EDF1] flex items-center gap-6 overflow-x-auto"
      >
        {viewTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveView(tab.id)}
              className={`relative pb-3 pt-1 text-[13px] inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
                active
                  ? 'font-semibold text-[#172B3A]'
                  : 'font-medium text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#147F80]' : 'text-[#94A3B8]'}`} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10.5px] font-semibold tabular-nums ${
                    active ? 'bg-[#172B3A] text-white' : 'bg-[#F1F5F7] text-[#64748B]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
              {active && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#147F80] rounded-full" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Workspace View */}
      {activeView === 'queue' && (
        <div className="space-y-4">
          <AlertFilters
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            counts={filterCounts}
            search={search}
            onSearchChange={setSearch}
            deptFilter={deptFilter}
            onDeptChange={setDeptFilter}
            doctorFilter={doctorFilter}
            onDoctorChange={setDoctorFilter}
            dateFilter={dateFilter}
            onDateChange={setDateFilter}
            departments={departments}
            doctors={doctors}
            matchingCount={filteredAlerts.length}
            totalCount={hydratedAlerts.length}
            onReset={handleResetFilters}
          />

          <AlertQueue
            alerts={filteredAlerts}
            selectedAlertId={selectedAlertId}
            onSelectAlert={(a) => setSelectedAlertId(a.id)}
            onAcknowledge={(id) =>
              acknowledgeClinicalAlert(
                id,
                actorName,
                actorRole,
                'Acknowledged by hospital command center.'
              )
            }
            onStartReview={(id) =>
              progressClinicalAlert(
                id,
                actorName,
                actorRole,
                'Clinical response and bedside intervention initiated.'
              )
            }
            onAssignDoctor={openQuickAssign}
            onEscalate={openQuickEscalate}
            onResolve={openQuickResolve}
            onClearFilters={handleResetFilters}
          />
        </div>
      )}

      {activeView === 'escalation' && (
        <EscalationCentre
          alerts={hydratedAlerts}
          escalationPolicy={escalationPolicy}
          onSavePolicy={setEscalationPolicy}
          onRunSlaCheck={runAlertEscalationCheck}
          onSelectAlert={(a) => setSelectedAlertId(a.id)}
          onAcknowledge={(id) =>
            acknowledgeClinicalAlert(
              id,
              actorName,
              actorRole,
              'Acknowledged from Escalation Centre.'
            )
          }
          onAssignDoctor={openQuickAssign}
          onEscalate={openQuickEscalate}
        />
      )}

      {activeView === 'special-care' && (
        <SpecialCarePatients
          patients={patients}
          doctors={doctors}
          admissions={admissions}
          beds={beds}
          alerts={hydratedAlerts}
          actorName={actorName}
          actorRole={actorRole}
          onUpdateCarePriority={updatePatientCarePriority}
          onRaiseAlertForPatient={(patId) => openRaiseModal(patId)}
          onViewPatientAlerts={(patId) => {
            setSearch(patId);
            setActiveFilter('ALL');
            setActiveView('queue');
          }}
        />
      )}

      {activeView === 'analytics' && (
        <AlertAnalytics alerts={hydratedAlerts} doctors={doctors} />
      )}

      {/* Contextual Right-Side Alert Detail Drawer */}
      <AlertDetailDrawer
        alert={selectedAlert}
        isOpen={Boolean(selectedAlert)}
        onClose={() => setSelectedAlertId(null)}
        doctors={doctors}
        labRequests={labRequests}
        prescriptions={prescriptions}
        actorName={actorName}
        actorRole={actorRole}
        onAcknowledge={(id) =>
          acknowledgeClinicalAlert(id, actorName, actorRole, 'Alert acknowledged by command team.')
        }
        onStartReview={(id) =>
          progressClinicalAlert(id, actorName, actorRole, 'Active clinical review initiated.')
        }
        onAssignDoctor={(id, docId) =>
          assignClinicalAlertDoctor(id, docId, actorName, actorRole)
        }
        onAddNote={(id, note) => addClinicalAlertNote(id, actorName, actorRole, note)}
        onUpdatePriority={(id, nextPriority, reason) =>
          updateClinicalAlertPriority(id, nextPriority, actorName, actorRole, reason)
        }
        onEscalate={(id, reason) =>
          escalateClinicalAlert(id, actorName, actorRole, reason)
        }
        onResolve={(id, summary, notes) =>
          resolveClinicalAlert(id, actorName, actorRole, notes, summary)
        }
      />

      {/* Raise Clinical Alert Modal */}
      <RaiseAlertModal
        isOpen={raiseModalOpen}
        onClose={() => setRaiseModalOpen(false)}
        patients={patients}
        doctors={doctors}
        admissions={admissions}
        beds={beds}
        initialPatientId={raiseInitialPatientId}
        onCreateAlert={(payload) =>
          createClinicalAlert({
            ...payload,
            createdBy: actorName,
            createdRole: actorRole,
          })
        }
      />

      {/* Quick Assign Physician Modal */}
      <Modal
        isOpen={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title={
          assignTarget
            ? `Assign Attending Physician · ${assignTarget.id}`
            : 'Assign Attending Physician'
        }
        subtitle={
          assignTarget ? `${assignTarget.patientName} · ${assignTarget.wardBed}` : ''
        }
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setAssignTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={UserCheck}
              disabled={!assignDoctorId}
              onClick={() => {
                assignClinicalAlertDoctor(
                  assignTarget.id,
                  assignDoctorId,
                  actorName,
                  actorRole
                );
                setAssignTarget(null);
              }}
            >
              Confirm Assignment
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-[#172B3A]">
            Responsible Physician *
          </label>
          <select
            value={assignDoctorId}
            onChange={(e) => setAssignDoctorId(e.target.value)}
            className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.department} · {d.status})
              </option>
            ))}
          </select>
        </div>
      </Modal>

      {/* Quick Escalate Modal + Confirm */}
      <Modal
        isOpen={Boolean(escalateTarget)}
        onClose={() => setEscalateTarget(null)}
        title={escalateTarget ? `Escalate Alert · ${escalateTarget.id}` : 'Escalate Alert'}
        subtitle={
          escalateTarget ? `${escalateTarget.patientName} · ${escalateTarget.title}` : ''
        }
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setEscalateTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              icon={AlertTriangle}
              onClick={() => setConfirmEscalate(true)}
            >
              Escalate Alert
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-[#64748B]">
            Escalating elevates urgency level and logs an official escalation notice without closing or dropping the alert.
          </p>
          <textarea
            rows={3}
            value={escalateReason}
            onChange={(e) => setEscalateReason(e.target.value)}
            placeholder="Document escalation reason (optional but recommended for clinical audit)..."
            className="w-full px-3 py-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#DC2626]"
          />
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={confirmEscalate}
        onClose={() => setConfirmEscalate(false)}
        onConfirm={() => {
          if (escalateTarget) {
            escalateClinicalAlert(
              escalateTarget.id,
              actorName,
              actorRole,
              escalateReason.trim()
            );
          }
          setEscalateTarget(null);
        }}
        title="Confirm Clinical Escalation"
        message={
          escalateTarget
            ? `Escalate ${escalateTarget.id} (${escalateTarget.patientName}) to Escalation Level ${
                (escalateTarget.escalationLevel || 0) + 1
              }?`
            : ''
        }
        confirmLabel="Escalate Alert"
        variant="warning"
      />

      {/* Quick Resolve Modal + Confirm */}
      <Modal
        isOpen={Boolean(resolveTarget)}
        onClose={() => setResolveTarget(null)}
        title={resolveTarget ? `Resolve Alert · ${resolveTarget.id}` : 'Resolve Alert'}
        subtitle={
          resolveTarget ? `${resolveTarget.patientName} · ${resolveTarget.title}` : ''
        }
        size="md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setResolveTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={CheckCircle2}
              onClick={handleQuickResolveValidate}
            >
              Review &amp; Resolve
            </Button>
          </>
        }
      >
        <form onSubmit={handleQuickResolveValidate} className="space-y-3.5">
          {resolveError && (
            <div className="px-3 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
              {resolveError}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
              Resolution Summary *
            </label>
            <select
              value={resolveSummary}
              onChange={(e) => setResolveSummary(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            >
              {QUICK_RESOLVE_SUMMARIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
              Clinical Resolution Notes *
            </label>
            <textarea
              rows={3}
              value={resolveNotes}
              onChange={(e) => setResolveNotes(e.target.value)}
              placeholder="Document intervention outcomes, stabilizing measures, and clinical sign-off details..."
              className="w-full px-3 py-2 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            />
          </div>
          <p className="text-[11px] text-[#64748B]">
            Responsible Staff: <strong className="text-[#172B3A]">{actorName}</strong> ({actorRole})
          </p>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmResolve}
        onClose={() => setConfirmResolve(false)}
        onConfirm={() => {
          if (resolveTarget) {
            resolveClinicalAlert(
              resolveTarget.id,
              actorName,
              actorRole,
              resolveNotes.trim(),
              resolveSummary
            );
          }
          setResolveTarget(null);
        }}
        title="Confirm Alert Resolution"
        message={
          resolveTarget
            ? `Resolve ${resolveTarget.id} for ${resolveTarget.patientName} and archive to resolved history?`
            : ''
        }
        confirmLabel="Confirm & Resolve"
        variant="primary"
      />

      {/* Alert SLA & Chime Settings Modal */}
      <Modal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Clinical Alert SLA & Notification Settings"
        subtitle="Configure unacknowledged escalation windows by priority tier and optional audio chime."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setSettingsOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" icon={SlidersHorizontal} onClick={handleSaveSettings}>
              Save Settings
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div className="space-y-2">
            {ALERT_PRIORITIES.map((tier) => (
              <div
                key={tier}
                className="flex items-center justify-between px-3 py-2 rounded-lg border border-[#E5EDF1] bg-[#FAFCFD]"
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${PRIORITY_META[tier].dotCls}`} />
                  <span className="text-xs font-semibold text-[#172B3A]">{tier} SLA</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={1440}
                    value={policyDraft[tier] ?? DEFAULT_ESCALATION_POLICY[tier]}
                    onChange={(e) =>
                      setPolicyDraft((prev) => ({
                        ...prev,
                        [tier]: e.target.value,
                      }))
                    }
                    className="w-16 h-8 px-2 text-xs font-semibold text-right bg-white border border-[#E5EDF1] rounded text-[#172B3A]"
                  />
                  <span className="text-[11px] text-[#64748B]">min</span>
                </div>
              </div>
            ))}
          </div>

          <label className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border border-[#E5EDF1] bg-white cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-[#172B3A]">Critical Alert Audio Chime</p>
              <p className="text-[11px] text-[#64748B]">
                Subtle dual-tone chime when unread critical alerts increase
              </p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(alertSoundEnabled)}
              onChange={(e) => setAlertSoundEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#147F80]"
            />
          </label>

          <div className="pt-2 border-t border-[#E5EDF1] flex items-center justify-between">
            <span className="text-[11px] text-[#64748B]">Manual SLA audit</span>
            <Button
              variant="secondary"
              size="xs"
              icon={RefreshCw}
              onClick={() => {
                runAlertEscalationCheck();
                setSettingsOpen(false);
              }}
            >
              Run SLA Check Now
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
