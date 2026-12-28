import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import dayjs from 'dayjs';
import {
  INITIAL_HOSPITAL_SETTINGS,
  INITIAL_DEPARTMENTS,
  INITIAL_PATIENTS,
  INITIAL_DOCTORS,
  INITIAL_BEDS,
  INITIAL_ADMISSIONS,
  INITIAL_APPOINTMENTS,
  INITIAL_OP_VISITS,
  INITIAL_MEDICINES,
  INITIAL_LAB_REQUESTS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_ACTIVITIES,
  INITIAL_HEALTH_MEASUREMENTS,
  INITIAL_PROCEDURES,
  INITIAL_STAFF,
  INITIAL_SUPPLIERS,
  INITIAL_PHARMACY_TRANSACTIONS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_USER_ACCOUNTS,
  INITIAL_ROLE_PERMISSIONS,
  INITIAL_ANNOUNCEMENTS,
} from '../data/mockData';
import { FinanceContext, FinanceProvider } from './FinanceContext';
import { useFinance } from '../hooks/useFinance';
import {
  INITIAL_WARDS,
  hydrateInitialBeds,
  INITIAL_CLEANING_TASKS,
  INITIAL_MAINTENANCE_REQUESTS,
  INITIAL_BED_TRANSFERS,
  INITIAL_BED_AUDIT_LOGS,
  hydrateInitialAllocationHistory,
} from '../data/mockBedWardData';
import {
  INITIAL_CLINICAL_ALERTS,
  hydrateInitialPatientsCare,
  hydrateInitialAlerts,
  DEFAULT_ESCALATION_POLICY,
} from '../data/mockClinicalAlerts';
import {
  normalizeAlertPriority,
  normalizeAlertCategory,
} from '../modules/admin/components/clinical-alerts/alertHelpers';
import {
  DEFAULT_HOSPITAL_ROLES,
  INITIAL_ENRICHED_USERS,
  INITIAL_INVITATIONS,
  INITIAL_IAM_AUDIT_LOGS,
  PERMISSION_TEMPLATES,
  buildPermissionsFromRules,
  hydrateUserRecord,
  normalizeRoleName,
} from '../modules/admin/components/iam/iamConstants';
import {
  computeMedicineStockStatus,
  generateNextId,
} from '../utils/formatters';
import { calculateAdmissionBedCharges } from '../utils/bedManagement';

const BED_WARD_STORAGE_KEY = 'mednexus_bed_ward_state_v1';
const CLINICAL_ALERTS_STORAGE_KEY = 'mednexus_clinical_alerts_v1';
const IAM_STORAGE_KEY = 'mednexus_iam_state_v1';

function readPersistedState(key) {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) || {} : {};
  } catch {
    return {};
  }
}

const HospitalContext = createContext(null);

const INITIAL_ADMISSION_REQUESTS = [
  {
    id: 'REQ-201',
    patientId: 'PAT-1018',
    doctorId: 'DOC-205',
    department: 'General Medicine',
    preferredWard: 'General Ward',
    priority: 'Routine',
    requestedAt: dayjs().subtract(38, 'minute').toISOString(),
    diagnosis: 'Uncontrolled Type 2 DM with Foot Cellulitis',
    reason: 'IV antibiotic initiation and glycemic stabilization',
    status: 'Pending Bed',
  },
  {
    id: 'REQ-202',
    patientId: 'PAT-1019',
    doctorId: 'DOC-202',
    department: 'Neurology',
    preferredWard: 'Semi-Private Ward',
    priority: 'Urgent',
    requestedAt: dayjs().subtract(14, 'minute').toISOString(),
    diagnosis: 'Acute Vestibular Syndrome · Rule out Posterior Circulation TIA',
    reason: '24-hour neuro telemetry and MRI workup',
    status: 'Pending Bed',
  },
];

const INITIAL_REFERRALS = [
  {
    id: 'REF-101',
    patientId: 'PAT-1001',
    fromDoctorId: 'DOC-201',
    toDoctorId: 'DOC-205',
    toDepartment: 'General Medicine',
    priority: 'Routine',
    referralDate: dayjs().subtract(2, 'day').format('YYYY-MM-DD'),
    reason: 'Co-management of glycemic profile and ACE/ARB renal monitoring',
    clinicalSummary: 'BP stabilized at 128/82 mmHg on Telmisartan 40mg OD. Request fasting lipid & HbA1c co-review.',
    status: 'Accepted',
  },
  {
    id: 'REF-102',
    patientId: 'PAT-1011',
    fromDoctorId: 'DOC-201',
    toDoctorId: 'DOC-202',
    toDepartment: 'Neurology',
    priority: 'Urgent',
    referralDate: dayjs().subtract(1, 'day').format('YYYY-MM-DD'),
    reason: 'Stroke risk & anticoagulation clearance for paroxysmal AF',
    clinicalSummary: 'Paroxysmal atrial fibrillation with controlled ventricular rate. Evaluate carotid Doppler & CHA2DS2-VASc anticoagulation.',
    status: 'Pending',
  },
  {
    id: 'REF-103',
    patientId: 'PAT-1003',
    fromDoctorId: 'DOC-201',
    toDoctorId: 'DOC-203',
    toDepartment: 'Orthopedics',
    priority: 'Routine',
    referralDate: dayjs().subtract(6, 'day').format('YYYY-MM-DD'),
    reason: 'Post-PTCA supervised cardiac & joint rehabilitation clearance',
    clinicalSummary: 'Post-LAD stenting Day 6, hemodynamically stable on DAPT. Cleared for low-impact physiotherapy.',
    status: 'Completed',
  },
];

function hydrateInitialAppointments(items) {
  let tokenCounter = 101;
  return items.map((apt, idx) => {
    if (apt.checkInStatus === 'Checked In') {
      const tokenNumber = apt.tokenNumber || `T-${tokenCounter++}`;
      const checkedInAt =
        apt.checkedInAt || dayjs().subtract(8 + idx * 4, 'minute').toISOString();
      return { ...apt, tokenNumber, checkedInAt };
    }
    return apt;
  });
}

export function HospitalProvider({ children }) {
  const existingFinance = useContext(FinanceContext);
  if (!existingFinance) {
    return (
      <FinanceProvider>
        <HospitalProviderInner>{children}</HospitalProviderInner>
      </FinanceProvider>
    );
  }
  return <HospitalProviderInner>{children}</HospitalProviderInner>;
}

function HospitalProviderInner({ children }) {
  const finance = useFinance();
  const {
    invoices,
    paymentTransactions,
    insuranceProviders,
    insuranceClaims,
    expenses,
    refunds,
    serviceCatalog,
    taxConfig,
    paymentFollowUps,
    financeAuditLogs,
    createInvoice,
    updateInvoice,
    cancelInvoice,
    recordPayment,
    recordAdvancePayment,
    verifyTransaction,
    markTransactionFailed,
    deleteInvoice,
    createInsuranceClaim,
    updateInsuranceClaimStatus,
    addExpense,
    updateExpense,
    approveExpense,
    markExpensePaid,
    deleteExpense,
    requestRefund,
    processRefund,
    logPaymentFollowUp,
    addServiceCatalogItem,
    updateServiceCatalogItem,
    updateTaxConfig,
    pushFinanceAudit,
    registerHospitalBridge,
  } = finance;

  const [settings, setSettings] = useState(INITIAL_HOSPITAL_SETTINGS);
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const persistedClinical = useMemo(() => readPersistedState(CLINICAL_ALERTS_STORAGE_KEY), []);
  const [patients, setPatients] = useState(() =>
    Array.isArray(persistedClinical.patients) && persistedClinical.patients.length > 0
      ? hydrateInitialPatientsCare(persistedClinical.patients)
      : hydrateInitialPatientsCare(INITIAL_PATIENTS)
  );
  const [clinicalAlerts, setClinicalAlerts] = useState(() =>
    Array.isArray(persistedClinical.clinicalAlerts) && persistedClinical.clinicalAlerts.length > 0
      ? hydrateInitialAlerts(persistedClinical.clinicalAlerts)
      : hydrateInitialAlerts(INITIAL_CLINICAL_ALERTS)
  );
  const [escalationPolicy, setEscalationPolicy] = useState(() => ({
    ...DEFAULT_ESCALATION_POLICY,
    ...(persistedClinical.escalationPolicy || {}),
  }));
  const [escalationThresholdMinutes, setEscalationThresholdMinutes] = useState(
    () => Number(persistedClinical.escalationThresholdMinutes) || Number(persistedClinical.escalationPolicy?.CRITICAL) || 15
  );
  const [alertSoundEnabled, setAlertSoundEnabled] = useState(
    () => Boolean(persistedClinical.alertSoundEnabled)
  );
  const [lastAlertUpdatedAt, setLastAlertUpdatedAt] = useState(() => dayjs().toISOString());
  const [doctors, setDoctors] = useState(INITIAL_DOCTORS);
  const persistedBedWard = useMemo(() => readPersistedState(BED_WARD_STORAGE_KEY), []);
  const [wards, setWards] = useState(() =>
    Array.isArray(persistedBedWard.wards) && persistedBedWard.wards.length > 0
      ? persistedBedWard.wards
      : INITIAL_WARDS
  );
  const [beds, setBeds] = useState(() =>
    Array.isArray(persistedBedWard.beds) && persistedBedWard.beds.length > 0
      ? persistedBedWard.beds
      : hydrateInitialBeds()
  );
  const [admissions, setAdmissions] = useState(() =>
    Array.isArray(persistedBedWard.admissions) && persistedBedWard.admissions.length > 0
      ? persistedBedWard.admissions
      : INITIAL_ADMISSIONS
  );
  const [cleaningTasks, setCleaningTasks] = useState(() =>
    Array.isArray(persistedBedWard.cleaningTasks)
      ? persistedBedWard.cleaningTasks
      : INITIAL_CLEANING_TASKS
  );
  const [maintenanceRequests, setMaintenanceRequests] = useState(() =>
    Array.isArray(persistedBedWard.maintenanceRequests)
      ? persistedBedWard.maintenanceRequests
      : INITIAL_MAINTENANCE_REQUESTS
  );
  const [bedTransfers, setBedTransfers] = useState(() =>
    Array.isArray(persistedBedWard.bedTransfers)
      ? persistedBedWard.bedTransfers
      : INITIAL_BED_TRANSFERS
  );
  const [allocationHistory, setAllocationHistory] = useState(() =>
    Array.isArray(persistedBedWard.allocationHistory) && persistedBedWard.allocationHistory.length > 0
      ? persistedBedWard.allocationHistory
      : hydrateInitialAllocationHistory()
  );
  const [bedAuditLogs, setBedAuditLogs] = useState(() =>
    Array.isArray(persistedBedWard.bedAuditLogs) && persistedBedWard.bedAuditLogs.length > 0
      ? persistedBedWard.bedAuditLogs
      : INITIAL_BED_AUDIT_LOGS
  );
  const [admissionRequests, setAdmissionRequests] = useState(INITIAL_ADMISSION_REQUESTS);
  const [appointments, setAppointments] = useState(() =>
    hydrateInitialAppointments(INITIAL_APPOINTMENTS)
  );
  const [opVisits, setOpVisits] = useState(INITIAL_OP_VISITS);
  const [medicines, setMedicines] = useState(INITIAL_MEDICINES);
  const [labRequests, setLabRequests] = useState(INITIAL_LAB_REQUESTS);
  const [prescriptions, setPrescriptions] = useState(INITIAL_PRESCRIPTIONS);
  const [referrals, setReferrals] = useState(INITIAL_REFERRALS);
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);
  const [healthMeasurements, setHealthMeasurements] = useState(INITIAL_HEALTH_MEASUREMENTS);
  const [procedures] = useState(INITIAL_PROCEDURES);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [suppliers, setSuppliers] = useState(INITIAL_SUPPLIERS);
  const [pharmacyTransactions, setPharmacyTransactions] = useState(INITIAL_PHARMACY_TRANSACTIONS);
  const [purchaseOrders, setPurchaseOrders] = useState(INITIAL_PURCHASE_ORDERS);
  const persistedIam = useMemo(() => readPersistedState(IAM_STORAGE_KEY), []);
  const [roles, setRoles] = useState(() =>
    Array.isArray(persistedIam.roles) && persistedIam.roles.length > 0
      ? persistedIam.roles
      : DEFAULT_HOSPITAL_ROLES
  );
  const [userAccounts, setUserAccounts] = useState(() => {
    const seed =
      Array.isArray(persistedIam.userAccounts) && persistedIam.userAccounts.length > 0
        ? persistedIam.userAccounts
        : INITIAL_ENRICHED_USERS;
    const roleList =
      Array.isArray(persistedIam.roles) && persistedIam.roles.length > 0
        ? persistedIam.roles
        : DEFAULT_HOSPITAL_ROLES;
    return seed.map((u) => hydrateUserRecord(u, roleList));
  });
  const [userInvitations, setUserInvitations] = useState(() =>
    Array.isArray(persistedIam.userInvitations)
      ? persistedIam.userInvitations
      : INITIAL_INVITATIONS
  );
  const [iamAuditLogs, setIamAuditLogs] = useState(() =>
    Array.isArray(persistedIam.iamAuditLogs) && persistedIam.iamAuditLogs.length > 0
      ? persistedIam.iamAuditLogs
      : INITIAL_IAM_AUDIT_LOGS
  );
  const rolePermissions = useMemo(
    () =>
      roles.map((r) => ({
        role: r.name,
        viewPatients: Boolean(r.permissions?.patients?.view),
        clinicalRecords: Boolean(r.permissions?.medicalRecords?.view),
        manageAppointments: Boolean(r.permissions?.appointments?.manage || r.permissions?.appointments?.edit),
        bedAllocation: Boolean(r.permissions?.bedsWards?.view),
        pharmacyOps: Boolean(r.permissions?.pharmacy?.view),
        labOps: Boolean(r.permissions?.laboratory?.view),
        billingFinance: Boolean(r.permissions?.billingFinance?.view),
        userAccessControl: Boolean(r.permissions?.usersRoles?.manage || r.permissions?.usersRoles?.view),
        systemSettings: Boolean(r.permissions?.settings?.view),
      })),
    [roles]
  );
  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);
  const [toasts, setToasts] = useState([]);
  const [readNotifications, setReadNotifications] = useState([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(
        IAM_STORAGE_KEY,
        JSON.stringify({
          userAccounts,
          roles,
          userInvitations,
          iamAuditLogs,
        })
      );
    } catch {
      // Ignore storage quota issues in mock runtime
    }
  }, [userAccounts, roles, userInvitations, iamAuditLogs]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(
        BED_WARD_STORAGE_KEY,
        JSON.stringify({
          wards,
          beds,
          admissions,
          cleaningTasks,
          maintenanceRequests,
          bedTransfers,
          allocationHistory,
          bedAuditLogs,
        })
      );
    } catch {
      // Ignore storage quota issues in mock runtime
    }
  }, [
    wards,
    beds,
    admissions,
    cleaningTasks,
    maintenanceRequests,
    bedTransfers,
    allocationHistory,
    bedAuditLogs,
  ]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(
        CLINICAL_ALERTS_STORAGE_KEY,
        JSON.stringify({
          patients,
          clinicalAlerts,
          escalationPolicy,
          escalationThresholdMinutes,
          alertSoundEnabled,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [patients, clinicalAlerts, escalationPolicy, escalationThresholdMinutes, alertSoundEnabled]);

  const addToast = useCallback((message, type = 'success', title = '') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushActivity = useCallback((type, title, description) => {
    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        type,
        title,
        description,
        timeAgo: 'Just now',
      },
      ...prev.slice(0, 14),
    ]);
  }, []);

  useEffect(() => {
    registerHospitalBridge({
      addToast,
      pushActivity,
      getPatientById: (id) => patients.find((p) => p.id === id),
    });
  }, [registerHospitalBridge, addToast, pushActivity, patients]);

  // --- Patient CRUD ---
  const addPatient = useCallback(
    (data) => {
      const normName = String(data.fullName || '').trim().toLowerCase();
      const normPhone = String(data.phone || '').replace(/\D/g, '').slice(-10);
      const duplicate = patients.find(
        (p) =>
          p.fullName.trim().toLowerCase() === normName &&
          String(p.phone || '').replace(/\D/g, '').slice(-10) === normPhone &&
          normPhone.length >= 10
      );
      if (duplicate) {
        addToast(
          `Patient ${duplicate.fullName} (${duplicate.id}) is already registered with this phone number.`,
          'warning',
          'Duplicate Prevented'
        );
        return null;
      }

      const id = generateNextId('PAT', patients, 1001);
      const newPatient = {
        ...data,
        id,
        registrationDate: data.registrationDate || dayjs().format('YYYY-MM-DD'),
        status: data.status || 'Active',
        carePriority: data.carePriority || 'NORMAL',
        careInstructions: data.careInstructions || '',
        assignedDoctorId: data.assignedDoctorId || '',
        assignedNurseId: data.assignedNurseId || '',
      };
      setPatients((prev) => [newPatient, ...prev]);
      pushActivity('patient', 'New patient registered', `${newPatient.fullName} (${id}) added to registry`);
      addToast(`Patient ${newPatient.fullName} registered (${id}).`, 'success', 'Patient Added');
      return newPatient;
    },
    [patients, pushActivity, addToast]
  );

  const updatePatient = useCallback(
    (id, updates) => {
      setPatients((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
      addToast('Patient record updated successfully.', 'success', 'Record Updated');
    },
    [addToast]
  );

  const deletePatient = useCallback(
    (id) => {
      const target = patients.find((p) => p.id === id);
      setPatients((prev) => prev.filter((p) => p.id !== id));
      setBeds((prev) =>
        prev.map((b) =>
          b.assignedPatientId === id ? { ...b, status: 'Available', assignedPatientId: null, admissionId: null } : b
        )
      );
      addToast(`Patient ${target?.fullName || id} removed from registry.`, 'info', 'Patient Deleted');
    },
    [patients, addToast]
  );

  // --- Doctor CRUD ---
  const addDoctor = useCallback(
    (data) => {
      const id = generateNextId('DOC', doctors, 201);
      const newDoctor = {
        ...data,
        id,
        consultationFee: Number(data.consultationFee) || 800,
        experience: Number(data.experience) || 5,
        availableDays: data.availableDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        weeklySchedule: data.weeklySchedule || [
          { day: 'Monday', shift: '09:30 AM – 04:30 PM', opRoom: 'OP-102' },
          { day: 'Tuesday', shift: '09:30 AM – 04:30 PM', opRoom: 'OP-102' },
          { day: 'Wednesday', shift: '09:30 AM – 04:30 PM', opRoom: 'OP-102' },
          { day: 'Thursday', shift: '09:30 AM – 04:30 PM', opRoom: 'OP-102' },
          { day: 'Friday', shift: '09:30 AM – 04:30 PM', opRoom: 'OP-102' },
        ],
      };
      setDoctors((prev) => [newDoctor, ...prev]);
      pushActivity('doctor', 'Doctor onboarded', `${newDoctor.name} joined ${newDoctor.department}`);
      addToast(`${newDoctor.name} added to medical staff.`, 'success', 'Doctor Added');
      return newDoctor;
    },
    [doctors, pushActivity, addToast]
  );

  const updateDoctor = useCallback(
    (id, updates) => {
      setDoctors((prev) =>
        prev.map((doc) =>
          doc.id === id
            ? {
                ...doc,
                ...updates,
                consultationFee: updates.consultationFee !== undefined ? Number(updates.consultationFee) : doc.consultationFee,
                experience: updates.experience !== undefined ? Number(updates.experience) : doc.experience,
              }
            : doc
        )
      );
      addToast('Doctor profile updated.', 'success', 'Doctor Updated');
    },
    [addToast]
  );

  const deleteDoctor = useCallback(
    (id) => {
      const target = doctors.find((d) => d.id === id);
      setDoctors((prev) => prev.filter((d) => d.id !== id));
      addToast(`${target?.name || id} removed from directory.`, 'info', 'Doctor Removed');
    },
    [doctors, addToast]
  );

  // --- Appointments ---
  const isSlotBooked = useCallback(
    (doctorId, date, timeSlot, excludeId = null) => {
      return appointments.some(
        (apt) =>
          apt.id !== excludeId &&
          apt.doctorId === doctorId &&
          apt.date === date &&
          apt.timeSlot === timeSlot &&
          apt.status !== 'Cancelled'
      );
    },
    [appointments]
  );

  const bookAppointment = useCallback(
    (data) => {
      const targetDoc = doctors.find((d) => d.id === data.doctorId);
      if (targetDoc?.status === 'On Leave') {
        addToast(`${targetDoc.name} is currently on leave and unavailable for booking.`, 'error', 'Doctor Unavailable');
        return null;
      }
      if (
        settings?.consultationSettings?.allowSameDayBooking === false &&
        data.date === dayjs().format('YYYY-MM-DD')
      ) {
        addToast('Same-day appointment booking is disabled in Hospital Settings.', 'warning', 'Booking Policy');
        return null;
      }
      if (isSlotBooked(data.doctorId, data.date, data.timeSlot)) {
        addToast('Selected doctor already has a booking in this time slot.', 'error', 'Slot Conflict');
        return null;
      }
      const id = generateNextId('APT', appointments, 4001);
      const nextTokenNum =
        101 +
        appointments.filter((a) => Boolean(a.tokenNumber)).length;
      const isCheckedIn = data.checkInStatus === 'Checked In';
      const newApt = {
        ...data,
        id,
        status: data.status || 'Upcoming',
        checkInStatus: data.checkInStatus || 'Not Arrived',
        tokenNumber: data.tokenNumber || (isCheckedIn ? `T-${nextTokenNum}` : undefined),
        checkedInAt: data.checkedInAt || (isCheckedIn ? dayjs().toISOString() : undefined),
        notes: data.notes || '',
      };
      setAppointments((prev) => [newApt, ...prev]);
      const pat = patients.find((p) => p.id === data.patientId);
      const doc = targetDoc;
      pushActivity(
        'appointment',
        'Appointment booked',
        `${pat?.fullName || data.patientId} with ${doc?.name || data.doctorId} (${data.date} · ${data.timeSlot})`
      );
      addToast(`Appointment ${id} scheduled for ${data.date} at ${data.timeSlot}.`, 'success', 'Appointment Confirmed');
      return newApt;
    },
    [appointments, patients, doctors, settings, isSlotBooked, pushActivity, addToast]
  );

  const updateAppointment = useCallback(
    (id, updates) => {
      if (updates.doctorId && updates.date && updates.timeSlot) {
        if (isSlotBooked(updates.doctorId, updates.date, updates.timeSlot, id)) {
          addToast('Time slot is already occupied for this doctor.', 'error', 'Slot Conflict');
          return false;
        }
      }
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
      addToast(`Appointment ${id} updated.`, 'success', 'Appointment Updated');
      return true;
    },
    [isSlotBooked, addToast]
  );

  const updateAppointmentStatus = useCallback(
    (id, status) => {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                status,
                checkInStatus:
                  status === 'Completed'
                    ? 'Completed'
                    : status === 'Cancelled'
                    ? 'Cancelled'
                    : a.checkInStatus,
              }
            : a
        )
      );
      addToast(`Appointment ${id} marked as ${status}.`, status === 'Cancelled' ? 'warning' : 'success');
    },
    [addToast]
  );

  const updateAppointmentCheckIn = useCallback(
    (id, checkInStatus) => {
      let assignedToken = null;
      let targetApt = null;
      setAppointments((prev) => {
        const existingTokens = prev.filter((a) => Boolean(a.tokenNumber)).length;
        return prev.map((a) => {
          if (a.id !== id) return a;
          targetApt = a;
          if (checkInStatus === 'Checked In') {
            assignedToken = a.tokenNumber || `T-${101 + existingTokens}`;
            return {
              ...a,
              checkInStatus,
              tokenNumber: assignedToken,
              checkedInAt: a.checkedInAt || dayjs().toISOString(),
            };
          }
          if (checkInStatus === 'In Consultation') {
            return {
              ...a,
              checkInStatus,
              consultationStartedAt: dayjs().toISOString(),
            };
          }
          return { ...a, checkInStatus };
        });
      });

      const pat = targetApt ? patients.find((p) => p.id === targetApt.patientId) : null;
      if (checkInStatus === 'Checked In') {
        pushActivity(
          'appointment',
          'Patient checked in',
          `${pat?.fullName || id} checked in${assignedToken ? ` · Token ${assignedToken}` : ''}`
        );
        addToast(
          `Checked in${assignedToken ? ` · Token ${assignedToken} assigned` : ''}.`,
          'success',
          'Front Desk Sync'
        );
      } else {
        addToast(`Check-in status updated to ${checkInStatus}.`, 'success', 'Front Desk Sync');
      }
    },
    [patients, pushActivity, addToast]
  );

  const updateAppointmentNotes = useCallback(
    (id, notes) => {
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, notes } : a)));
      addToast(`Consultation notes saved for ${id}.`, 'success', 'Clinical Note Saved');
    },
    [addToast]
  );

  const saveConsultationEncounter = useCallback(
    (appointmentId, encounter, completeVisit = false) => {
      const target = appointments.find((a) => a.id === appointmentId);
      const summaryNote = [
        encounter.diagnosis ? `Dx: ${encounter.diagnosis}` : '',
        encounter.observations || '',
        encounter.treatmentPlan ? `Plan: ${encounter.treatmentPlan}` : '',
      ]
        .filter(Boolean)
        .join(' · ');

      setAppointments((prev) =>
        prev.map((a) =>
          a.id === appointmentId
            ? {
                ...a,
                clinicalEncounter: {
                  ...encounter,
                  updatedAt: dayjs().toISOString(),
                },
                notes: summaryNote || a.notes,
                status: completeVisit ? 'Completed' : a.status,
                checkInStatus: completeVisit
                  ? 'Completed'
                  : a.checkInStatus === 'Not Arrived' || !a.checkInStatus
                  ? 'In Consultation'
                  : a.checkInStatus,
              }
            : a
        )
      );

      if (completeVisit && target) {
        const pat = patients.find((p) => p.id === target.patientId);
        // Sync signed-off clinical consultation into OP Visits history if not already logged for this appointment
        setOpVisits((prev) => {
          const alreadyLogged = prev.some((v) => v.appointmentId === appointmentId);
          if (alreadyLogged) return prev;
          const nextNum = 840 + prev.length + 1;
          return [
            {
              id: generateNextId('OP', prev, 5001),
              opNumber: `OP-${dayjs().year()}-0${nextNum}`,
              appointmentId,
              patientId: target.patientId,
              doctorId: target.doctorId,
              department: target.department,
              visitDate: target.date || dayjs().format('YYYY-MM-DD'),
              symptoms: encounter.chiefComplaints || target.reason || 'Outpatient consultation',
              diagnosis: encounter.diagnosis || 'Clinical assessment completed',
              prescription: encounter.treatmentPlan || '',
              followUpDate: encounter.followUpDate || '',
              status: 'Completed',
            },
            ...prev,
          ];
        });
        pushActivity(
          'appointment',
          'Consultation completed',
          `${pat?.fullName || target.patientId} (${appointmentId}) signed off${
            encounter.diagnosis ? ` · ${encounter.diagnosis}` : ''
          }`
        );
      }

      addToast(
        completeVisit
          ? `Consultation ${appointmentId} completed and signed off.`
          : `Clinical encounter draft saved for ${appointmentId}.`,
        'success',
        completeVisit ? 'Consultation Completed' : 'Encounter Saved'
      );
    },
    [appointments, patients, pushActivity, addToast]
  );

  // --- Specialist Referrals ---
  const createReferral = useCallback(
    (data) => {
      const id = generateNextId('REF', referrals, 101);
      const newRef = {
        ...data,
        id,
        referralDate: data.referralDate || dayjs().format('YYYY-MM-DD'),
        status: data.status || 'Pending',
      };
      setReferrals((prev) => [newRef, ...prev]);
      const pat = patients.find((p) => p.id === data.patientId);
      pushActivity(
        'appointment',
        'Specialist referral sent',
        `${pat?.fullName || data.patientId} referred to ${data.toDepartment} (${id})`
      );
      addToast(`Referral ${id} sent to ${data.toDepartment}.`, 'success', 'Referral Created');
      return newRef;
    },
    [referrals, patients, pushActivity, addToast]
  );

  const updateReferralStatus = useCallback(
    (id, status) => {
      setReferrals((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      addToast(`Referral ${id} marked ${status}.`, 'info');
    },
    [addToast]
  );

  // --- Clinical Alert & Patient Care Priority Engine ---
  const createClinicalAlert = useCallback(
    ({
      patientId,
      priority = 'HIGH',
      category = 'Critical Patient Condition',
      title,
      description,
      assignedDoctorId = '',
      assignedNurseId = '',
      createdBy = 'Clinical Staff',
      createdRole = 'Clinician',
      ward,
      roomNumber,
      bedNumber,
      wardBed,
      department,
    }) => {
      const pat = patients.find((p) => p.id === patientId);
      const activeAdm = admissions.find(
        (a) => a.patientId === patientId && a.status !== 'Discharged'
      );
      const bedObj = activeAdm
        ? beds.find((b) => b.id === activeAdm.bedId || b.bedNumber === activeAdm.bedNumber)
        : null;
      const normPriority = normalizeAlertPriority(priority);
      const normCategory = normalizeAlertCategory(category);
      const resolvedWard = ward || activeAdm?.ward || bedObj?.ward || 'Outpatient / Triage';
      const resolvedRoom = roomNumber || bedObj?.roomNumber || (activeAdm ? 'Ward' : 'OPD');
      const resolvedBed = bedNumber || activeAdm?.bedNumber || bedObj?.bedNumber || '—';
      const resolvedDocId = assignedDoctorId || activeAdm?.doctorId || pat?.assignedDoctorId || 'DOC-201';
      const assignedDoc = doctors.find((d) => d.id === resolvedDocId);
      const id = generateNextId('ALT', clinicalAlerts, 9001);
      const nowIso = dayjs().toISOString();

      const initialHistory = [
        {
          status: 'NEW',
          by: createdBy,
          role: createdRole,
          timestamp: nowIso,
          note: description || 'Clinical alert created.',
        },
      ];
      if (resolvedDocId && assignedDoc) {
        initialHistory.push({
          status: 'PHYSICIAN ASSIGNED',
          by: createdBy,
          role: createdRole,
          timestamp: nowIso,
          note: `Assigned attending physician ${assignedDoc.name} (${assignedDoc.department}).`,
        });
      }

      const nextAlert = {
        id,
        patientId,
        ward: resolvedWard,
        roomNumber: resolvedRoom,
        bedNumber: resolvedBed,
        wardBed:
          wardBed ||
          (resolvedBed !== '—'
            ? `${resolvedWard} · Room ${resolvedRoom} · ${resolvedBed}`
            : resolvedWard),
        department:
          department ||
          assignedDoc?.department ||
          activeAdm?.department ||
          pat?.assignedDepartment ||
          'General Medicine',
        priority: normPriority,
        category: normCategory,
        title: title || `${normPriority} clinical alert for ${pat?.fullName || patientId}`,
        description: description || 'Clinical review requested by care team.',
        assignedDoctorId: resolvedDocId,
        assignedNurseId: assignedNurseId || pat?.assignedNurseId || 'STF-301',
        createdBy,
        createdAt: nowIso,
        status: 'NEW',
        escalationLevel: 0,
        auditHistory: initialHistory,
      };
      setClinicalAlerts((prev) => [nextAlert, ...prev]);
      setLastAlertUpdatedAt(nowIso);
      pushActivity(
        'lab',
        `${normPriority} clinical alert raised`,
        `${pat?.fullName || patientId} (${id}) · ${nextAlert.title}`
      );
      addToast(
        `${normPriority} alert ${id} generated for ${pat?.fullName || patientId}.`,
        normPriority === 'CRITICAL' ? 'error' : 'warning',
        'Clinical Alert Created'
      );
      return nextAlert;
    },
    [patients, admissions, beds, doctors, clinicalAlerts, pushActivity, addToast]
  );

  const updatePatientCarePriority = useCallback(
    (
      patientId,
      {
        carePriority = 'NORMAL',
        careInstructions = '',
        careReason = '',
        removalReason = '',
        assignedDoctorId,
        assignedNurseId,
        recordedBy = 'Clinical Staff',
        recordedRole = 'Doctor',
      }
    ) => {
      const target = patients.find((p) => p.id === patientId);
      if (!target) return null;
      const nowIso = dayjs().toISOString();
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patientId
            ? {
                ...p,
                carePriority,
                careInstructions: careInstructions ?? p.careInstructions,
                careReason:
                  carePriority === 'NORMAL'
                    ? p.careReason || ''
                    : careReason || careInstructions || p.careReason || 'Assigned for continuous clinical monitoring',
                careStartDate:
                  carePriority !== 'NORMAL' && !p.careStartDate
                    ? nowIso
                    : carePriority === 'NORMAL'
                    ? ''
                    : p.careStartDate || p.careUpdatedAt || nowIso,
                careRemovedReason: carePriority === 'NORMAL' ? removalReason : '',
                assignedDoctorId:
                  assignedDoctorId !== undefined ? assignedDoctorId : p.assignedDoctorId,
                assignedNurseId:
                  assignedNurseId !== undefined ? assignedNurseId : p.assignedNurseId,
                careUpdatedBy: recordedBy,
                careUpdatedAt: nowIso,
              }
            : p
        )
      );

      pushActivity(
        'patient',
        carePriority === 'NORMAL' ? 'Special-care monitoring cleared' : 'Special-care classification updated',
        carePriority === 'NORMAL' && removalReason
          ? `${target.fullName} (${patientId}) returned to NORMAL care by ${recordedBy}: ${removalReason}`
          : `${target.fullName} (${patientId}) classified as ${carePriority} by ${recordedBy}`
      );

      addToast(
        carePriority === 'NORMAL'
          ? `Special-care status cleared for ${target.fullName}.`
          : `Care classification for ${target.fullName} updated to ${carePriority}.`,
        'success',
        'Care Classification Updated'
      );
      return true;
    },
    [patients, pushActivity, addToast]
  );

  const assignClinicalAlertDoctor = useCallback(
    (alertId, doctorId, actorName = 'Hospital Admin', actorRole = 'Administrator') => {
      const doc = doctors.find((d) => d.id === doctorId);
      if (!doc) return false;
      const nowIso = dayjs().toISOString();
      setClinicalAlerts((prev) =>
        prev.map((a) => {
          if (a.id !== alertId) return a;
          const prevDoc = a.assignedDoctorId
            ? doctors.find((d) => d.id === a.assignedDoctorId)
            : null;
          const isReassign = Boolean(prevDoc && prevDoc.id !== doc.id);
          const evStatus = isReassign ? 'PHYSICIAN REASSIGNED' : 'PHYSICIAN ASSIGNED';
          const evNote = isReassign
            ? `Reassigned from ${prevDoc.name} to ${doc.name} (${doc.department}).`
            : `Assigned attending physician ${doc.name} (${doc.department}).`;

          return {
            ...a,
            assignedDoctorId: doc.id,
            department: doc.department || a.department,
            auditHistory: [
              ...(a.auditHistory || []),
              {
                status: evStatus,
                by: actorName,
                role: actorRole,
                timestamp: nowIso,
                note: evNote,
              },
            ],
          };
        })
      );
      setLastAlertUpdatedAt(nowIso);
      pushActivity('doctor', 'Physician assigned to alert', `${doc.name} assigned to ${alertId}`);
      addToast(`${doc.name} assigned to clinical alert ${alertId}.`, 'info', 'Physician Assigned');
      return true;
    },
    [doctors, pushActivity, addToast]
  );

  const acknowledgeClinicalAlert = useCallback(
    (alertId, actorName = 'Medical Team', actorRole = 'Staff', note = 'Alert acknowledged for clinical review.') => {
      const nowIso = dayjs().toISOString();
      setClinicalAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId
            ? {
                ...a,
                status: a.status === 'NEW' || a.status === 'ESCALATED' ? 'ACKNOWLEDGED' : a.status,
                acknowledgedBy: a.acknowledgedBy || actorName,
                acknowledgedAt: a.acknowledgedAt || nowIso,
                auditHistory: [
                  ...(a.auditHistory || []),
                  { status: 'ACKNOWLEDGED', by: actorName, role: actorRole, timestamp: nowIso, note },
                ],
              }
            : a
        )
      );
      setLastAlertUpdatedAt(nowIso);
      pushActivity('lab', 'Clinical alert acknowledged', `${alertId} acknowledged by ${actorName}`);
      addToast(`Alert ${alertId} acknowledged by ${actorName}.`, 'info', 'Alert Acknowledged');
    },
    [pushActivity, addToast]
  );

  const progressClinicalAlert = useCallback(
    (alertId, actorName = 'Medical Team', actorRole = 'Doctor', note = 'Clinical intervention initiated.') => {
      const nowIso = dayjs().toISOString();
      setClinicalAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId
            ? {
                ...a,
                status: 'IN PROGRESS',
                acknowledgedBy: a.acknowledgedBy || actorName,
                acknowledgedAt: a.acknowledgedAt || nowIso,
                auditHistory: [
                  ...(a.auditHistory || []),
                  { status: 'IN PROGRESS', by: actorName, role: actorRole, timestamp: nowIso, note },
                ],
              }
            : a
        )
      );
      setLastAlertUpdatedAt(nowIso);
      pushActivity('lab', 'Clinical review started', `${alertId} in progress · ${note}`);
      addToast(`Clinical review initiated for ${alertId}.`, 'success', 'In Progress');
    },
    [pushActivity, addToast]
  );

  const addClinicalAlertNote = useCallback(
    (alertId, actorName = 'Clinical Staff', actorRole = 'Clinician', note = '') => {
      const cleanNote = String(note || '').trim();
      if (!cleanNote) {
        addToast('Enter clinical response note text first.', 'warning', 'Note Required');
        return false;
      }
      const nowIso = dayjs().toISOString();
      setClinicalAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId
            ? {
                ...a,
                auditHistory: [
                  ...(a.auditHistory || []),
                  {
                    status: 'NOTE ADDED',
                    by: actorName,
                    role: actorRole,
                    timestamp: nowIso,
                    note: cleanNote,
                  },
                ],
              }
            : a
        )
      );
      setLastAlertUpdatedAt(nowIso);
      pushActivity('lab', 'Alert response note added', `${alertId}: ${cleanNote}`);
      addToast(`Response note logged on ${alertId}.`, 'success', 'Note Recorded');
      return true;
    },
    [pushActivity, addToast]
  );

  const updateClinicalAlertPriority = useCallback(
    (alertId, nextPriority, actorName = 'Hospital Admin', actorRole = 'Administrator', reason = '') => {
      const norm = normalizeAlertPriority(nextPriority);
      const nowIso = dayjs().toISOString();
      setClinicalAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId
            ? {
                ...a,
                priority: norm,
                auditHistory: [
                  ...(a.auditHistory || []),
                  {
                    status: 'PRIORITY UPDATED',
                    by: actorName,
                    role: actorRole,
                    timestamp: nowIso,
                    note: reason
                      ? `Priority changed from ${a.priority} to ${norm}: ${reason}`
                      : `Priority changed from ${a.priority} to ${norm}.`,
                  },
                ],
              }
            : a
        )
      );
      setLastAlertUpdatedAt(nowIso);
      pushActivity('lab', 'Alert priority updated', `${alertId} set to ${norm} by ${actorName}`);
      addToast(`${alertId} priority updated to ${norm}.`, 'info', 'Priority Updated');
      return true;
    },
    [pushActivity, addToast]
  );

  const escalateClinicalAlert = useCallback(
    (alertId, actorName = 'Escalation Monitor', actorRole = 'System', reason = 'Response SLA threshold exceeded.') => {
      const nowIso = dayjs().toISOString();
      setClinicalAlerts((prev) =>
        prev.map((a) => {
          if (a.id !== alertId || a.status === 'RESOLVED') return a;
          const nextLevel = (Number(a.escalationLevel) || 0) + 1;
          return {
            ...a,
            status: 'ESCALATED',
            escalationLevel: nextLevel,
            escalatedAt: nowIso,
            escalatedBy: actorName,
            auditHistory: [
              ...(a.auditHistory || []),
              {
                status: 'ESCALATED',
                by: actorName,
                role: actorRole,
                timestamp: nowIso,
                note: `Level ${nextLevel} Escalation · ${reason}`,
              },
            ],
          };
        })
      );
      setLastAlertUpdatedAt(nowIso);
      pushActivity('lab', 'Clinical alert escalated', `${alertId} escalated · ${reason}`);
      addToast(`Alert ${alertId} escalated to attending physician & leadership.`, 'warning', 'Alert Escalated');
    },
    [pushActivity, addToast]
  );

  const resolveClinicalAlert = useCallback(
    (
      alertId,
      actorName = 'Medical Director',
      actorRole = 'Admin',
      resolutionNote = '',
      resolutionSummary = ''
    ) => {
      const target = clinicalAlerts.find((a) => a.id === alertId);
      if (!target) return false;
      const cleanNote = String(resolutionNote || '').trim();
      const cleanSummary = String(resolutionSummary || '').trim() || 'Clinical Intervention Completed';
      const normPrio = normalizeAlertPriority(target.priority);
      if (normPrio === 'CRITICAL' && target.status === 'NEW') {
        addToast(
          'Critical alerts must be acknowledged and reviewed before resolution.',
          'warning',
          'Workflow Guard'
        );
        return false;
      }
      if (!cleanNote) {
        addToast(
          'Provide clinical resolution summary and notes before closing this alert.',
          'warning',
          'Resolution Note Required'
        );
        return false;
      }
      const nowIso = dayjs().toISOString();
      setClinicalAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId
            ? {
                ...a,
                status: 'RESOLVED',
                resolvedAt: nowIso,
                resolvedBy: actorName,
                resolutionSummary: cleanSummary,
                resolutionNotes: cleanNote,
                auditHistory: [
                  ...(a.auditHistory || []),
                  {
                    status: 'RESOLVED',
                    by: actorName,
                    role: actorRole,
                    timestamp: nowIso,
                    note: `${cleanSummary} — ${cleanNote}`,
                  },
                ],
              }
            : a
        )
      );
      setLastAlertUpdatedAt(nowIso);
      pushActivity('lab', 'Clinical alert resolved', `${alertId} resolved by ${actorName}: ${cleanSummary}`);
      addToast(`Alert ${alertId} marked RESOLVED and archived.`, 'success', 'Alert Resolved');
      return true;
    },
    [clinicalAlerts, pushActivity, addToast]
  );

  const runAlertEscalationCheck = useCallback(() => {
    let escalatedCount = 0;
    const nowIso = dayjs().toISOString();
    setClinicalAlerts((prev) =>
      prev.map((a) => {
        if (a.status !== 'NEW') return a;
        const prio = normalizeAlertPriority(a.priority);
        const slaMins = Number(escalationPolicy?.[prio]) || DEFAULT_ESCALATION_POLICY[prio] || 30;
        const cutoff = dayjs().subtract(slaMins, 'minute');
        if (dayjs(a.createdAt).isBefore(cutoff)) {
          escalatedCount += 1;
          const nextLevel = (Number(a.escalationLevel) || 0) + 1;
          return {
            ...a,
            status: 'ESCALATED',
            escalationLevel: nextLevel,
            escalatedAt: nowIso,
            escalatedBy: 'SLA Policy Monitor',
            auditHistory: [
              ...(a.auditHistory || []),
              {
                status: 'ESCALATED',
                by: 'SLA Escalation Policy',
                role: 'System',
                timestamp: nowIso,
                note: `Level ${nextLevel} Escalation · Unacknowledged past ${slaMins}m ${prio} SLA target.`,
              },
            ],
          };
        }
        return a;
      })
    );
    if (escalatedCount > 0) {
      setLastAlertUpdatedAt(nowIso);
      pushActivity(
        'lab',
        'Overdue alerts escalated',
        `${escalatedCount} overdue clinical alert${escalatedCount > 1 ? 's' : ''} breached priority SLA target.`
      );
      addToast(
        `${escalatedCount} overdue alert${escalatedCount > 1 ? 's' : ''} escalated by SLA policy.`,
        'warning',
        'Escalation Check'
      );
    } else {
      addToast('All open alerts are within configured priority SLA targets.', 'info', 'SLA Policy Verified');
    }
    return escalatedCount;
  }, [escalationPolicy, pushActivity, addToast]);

  // --- Prescriptions ---
  const addPrescription = useCallback(
    (data) => {
      const id = generateNextId('RX', prescriptions, 9001);
      const newRx = {
        ...data,
        id,
        prescribedDate: data.prescribedDate || dayjs().format('YYYY-MM-DD'),
        status: data.status || 'Active',
      };
      setPrescriptions((prev) => [newRx, ...prev]);
      const pat = patients.find((p) => p.id === data.patientId);
      pushActivity(
        'op',
        'Prescription issued',
        `${newRx.medication} (${id}) prescribed for ${pat?.fullName || data.patientId}`
      );
      if (
        pat?.allergies &&
        !/none|no known/i.test(pat.allergies) &&
        String(newRx.medication || '').toLowerCase().includes(String(pat.allergies).toLowerCase().split(/[, ]+/)[0] || '___')
      ) {
        createClinicalAlert({
          patientId: pat.id,
          priority: 'CRITICAL',
          category: 'Allergy Alerts',
          title: `Medication allergy check: ${newRx.medication}`,
          description: `Patient documented allergy (${pat.allergies}) flagged against new prescription ${id}.`,
          assignedDoctorId: newRx.doctorId,
          createdBy: 'Pharmacy Safety Check',
          createdRole: 'Pharmacist',
        });
      }
      addToast(`Prescription ${id} issued for ${pat?.fullName || data.patientId}.`, 'success', 'Rx Created');
      return newRx;
    },
    [prescriptions, patients, pushActivity, createClinicalAlert, addToast]
  );

  const updatePrescriptionStatus = useCallback(
    (id, status) => {
      setPrescriptions((prev) => prev.map((rx) => (rx.id === id ? { ...rx, status } : rx)));
      addToast(`Prescription ${id} marked ${status}.`, 'info');
    },
    [addToast]
  );

  // --- OP Visits ---
  const registerOPVisit = useCallback(
    (data) => {
      const id = generateNextId('OP', opVisits, 5001);
      const nextNum = 840 + opVisits.length + 1;
      const opNumber = `OP-${dayjs().year()}-0${nextNum}`;
      const todayIso = dayjs().format('YYYY-MM-DD');
      const todaySeq = opVisits.filter((v) => (v.visitDate || todayIso) === (data.visitDate || todayIso)).length + 1;
      const newVisit = {
        ...data,
        id,
        opNumber,
        queueNumber: data.queueNumber || `Q-${String(todaySeq).padStart(2, '0')}`,
        visitType: data.visitType || 'Walk-in',
        priority: data.priority || 'Routine',
        registeredAt: data.registeredAt || dayjs().toISOString(),
        visitDate: data.visitDate || todayIso,
        status: data.status || 'Waiting',
      };
      setOpVisits((prev) => [newVisit, ...prev]);
      const pat = patients.find((p) => p.id === data.patientId);
      pushActivity('op', 'OP visit registered', `${opNumber} generated for ${pat?.fullName || data.patientId}`);
      addToast(`OP Token ${opNumber} generated.`, 'success', 'OP Registered');
      return newVisit;
    },
    [opVisits, patients, pushActivity, addToast]
  );

  const updateOPVisit = useCallback(
    (id, updates) => {
      setOpVisits((prev) => prev.map((v) => (v.id === id ? { ...v, ...updates } : v)));
      addToast(`OP visit ${id} updated.`, 'success');
    },
    [addToast]
  );

  const pushBedAudit = useCallback(
    ({
      category = 'Bed Operations',
      activity,
      relatedEntity,
      ward = '',
      actor = 'Bed Control Administrator',
      previousStatus = '—',
      updatedStatus = '—',
    }) => {
      setBedAuditLogs((prev) => [
        {
          id: `AUD-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`,
          category,
          activity,
          relatedEntity,
          ward,
          actor,
          timestamp: dayjs().format('YYYY-MM-DD HH:mm'),
          previousStatus,
          updatedStatus,
        },
        ...prev.slice(0, 149),
      ]);
    },
    []
  );

  // --- IP Admissions & Synchronized Bed/Ward Management ---
  const admitPatient = useCallback(
    (data) => {
      const existingActive = admissions.find(
        (a) => a.patientId === data.patientId && a.status !== 'Discharged'
      );
      if (existingActive) {
        addToast(
          `Patient already has an active inpatient admission (${existingActive.id} · ${existingActive.bedNumber}).`,
          'warning',
          'Already Admitted'
        );
        return null;
      }
      const selectedBed = beds.find((b) => b.id === data.bedId);
      if (!selectedBed || (selectedBed.status !== 'Available' && selectedBed.status !== 'Reserved')) {
        addToast('Selected bed is not available for allocation.', 'error', 'Bed Unavailable');
        return null;
      }

      const prevBedStatus = selectedBed.status;
      const nowStamp = dayjs().format('YYYY-MM-DD HH:mm');
      const id = generateNextId('ADM', admissions, 3001);
      const admDate = data.admissionDate || dayjs().format('YYYY-MM-DD');
      const newAdmission = {
        ...data,
        id,
        ward: selectedBed.ward,
        roomNumber: selectedBed.roomNumber,
        bedNumber: selectedBed.bedNumber,
        admissionDate: admDate,
        status: data.status || 'Admitted',
      };

      setAdmissions((prev) => [newAdmission, ...prev]);
      setBeds((prev) =>
        prev.map((b) =>
          b.id === selectedBed.id
            ? {
                ...b,
                status: 'Occupied',
                assignedPatientId: data.patientId,
                admissionId: id,
                lastUpdated: nowStamp,
              }
            : b
        )
      );
      setAllocationHistory((prev) => [
        {
          id: `ALH-${Date.now().toString().slice(-4)}`,
          admissionId: id,
          patientId: data.patientId,
          bedId: selectedBed.id,
          bedNumber: selectedBed.bedNumber,
          ward: selectedBed.ward,
          roomNumber: selectedBed.roomNumber,
          admissionDate: admDate,
          dischargeDate: null,
          status: 'Active',
          dailyRate: Number(selectedBed.dailyRate) || 2500,
        },
        ...prev,
      ]);
      setPatients((prev) =>
        prev.map((p) => (p.id === data.patientId ? { ...p, status: 'Admitted' } : p))
      );

      const pat = patients.find((p) => p.id === data.patientId);
      pushBedAudit({
        category: 'Admission',
        activity: 'Inpatient admitted & bed allocated',
        relatedEntity: `${pat?.fullName || data.patientId} (${id}) → ${selectedBed.bedNumber}`,
        ward: selectedBed.ward,
        actor: data.authorizedBy || 'Bed Control Desk',
        previousStatus: prevBedStatus,
        updatedStatus: 'Occupied',
      });
      pushActivity(
        'admission',
        'Patient admitted',
        `${pat?.fullName || data.patientId} admitted to ${selectedBed.ward} (${selectedBed.bedNumber})`
      );
      addToast(`Admission ${id} created & Bed ${selectedBed.bedNumber} allocated.`, 'success', 'Patient Admitted');
      return newAdmission;
    },
    [admissions, beds, patients, pushActivity, pushBedAudit, addToast]
  );

  const allocateBedToAdmission = useCallback(
    (admissionId, bedId) => {
      const adm = admissions.find((a) => a.id === admissionId);
      const bed = beds.find((b) => b.id === bedId);
      if (!adm || adm.status === 'Discharged') {
        addToast('Select a valid active inpatient admission.', 'error', 'Invalid Admission');
        return false;
      }
      if (adm.bedId && beds.some((b) => b.id === adm.bedId && b.status === 'Occupied')) {
        addToast(
          `Admission ${adm.id} already occupies Bed ${adm.bedNumber}. Use Bed Transfer to move wards.`,
          'warning',
          'Duplicate Assignment Blocked'
        );
        return false;
      }
      if (!bed || (bed.status !== 'Available' && bed.status !== 'Reserved')) {
        addToast('Only Available or Reserved beds can be allocated.', 'error', 'Bed Unavailable');
        return false;
      }

      const prevStatus = bed.status;
      const nowStamp = dayjs().format('YYYY-MM-DD HH:mm');
      setBeds((prev) =>
        prev.map((b) =>
          b.id === bed.id
            ? {
                ...b,
                status: 'Occupied',
                assignedPatientId: adm.patientId,
                admissionId: adm.id,
                lastUpdated: nowStamp,
              }
            : b
        )
      );
      setAdmissions((prev) =>
        prev.map((a) =>
          a.id === admissionId
            ? { ...a, ward: bed.ward, roomNumber: bed.roomNumber, bedId: bed.id, bedNumber: bed.bedNumber }
            : a
        )
      );
      setAllocationHistory((prev) => [
        {
          id: `ALH-${Date.now().toString().slice(-4)}`,
          admissionId: adm.id,
          patientId: adm.patientId,
          bedId: bed.id,
          bedNumber: bed.bedNumber,
          ward: bed.ward,
          roomNumber: bed.roomNumber,
          admissionDate: dayjs().format('YYYY-MM-DD'),
          dischargeDate: null,
          status: 'Active',
          dailyRate: Number(bed.dailyRate) || 2500,
        },
        ...prev,
      ]);
      pushBedAudit({
        category: 'Allocation',
        activity: 'Bed allocated to active admission',
        relatedEntity: `${adm.patientId} (${adm.id}) → ${bed.bedNumber}`,
        ward: bed.ward,
        previousStatus: prevStatus,
        updatedStatus: 'Occupied',
      });
      pushActivity('admission', 'Bed allocated', `Bed ${bed.bedNumber} (${bed.ward}) assigned to ${adm.id}`);
      addToast(`Bed ${bed.bedNumber} allocated to admission ${adm.id}.`, 'success', 'Bed Allocated');
      return true;
    },
    [admissions, beds, pushActivity, pushBedAudit, addToast]
  );

  const completeBedTransfer = useCallback(
    (transferId, actorName = 'Bed Control Desk') => {
      const trf = bedTransfers.find((t) => t.id === transferId);
      if (!trf || trf.status === 'Completed') return false;
      const adm = admissions.find((a) => a.id === trf.admissionId);
      const sourceBed = beds.find((b) => b.id === trf.fromBedId);
      const targetBed = beds.find((b) => b.id === trf.toBedId);
      if (!adm || !targetBed) return false;
      const todayIso = dayjs().format('YYYY-MM-DD');
      const nowStamp = dayjs().format('YYYY-MM-DD HH:mm');

      setBeds((prev) =>
        prev.map((b) => {
          if (b.id === trf.fromBedId) {
            return {
              ...b,
              status: 'Cleaning',
              assignedPatientId: null,
              admissionId: null,
              lastUpdated: nowStamp,
            };
          }
          if (b.id === trf.toBedId) {
            return {
              ...b,
              status: 'Occupied',
              assignedPatientId: adm.patientId,
              admissionId: adm.id,
              lastUpdated: nowStamp,
            };
          }
          return b;
        })
      );

      if (sourceBed) {
        setCleaningTasks((prev) => [
          {
            id: `CLN-${Date.now().toString().slice(-4)}`,
            bedId: sourceBed.id,
            bedNumber: sourceBed.bedNumber,
            ward: sourceBed.ward,
            roomNumber: sourceBed.roomNumber,
            assignedTo: 'Lakshmi Devi · HK-101',
            status: 'Pending',
            requestedAt: nowStamp,
            startedAt: '',
            completedAt: '',
            notes: `Auto-queued after bed transfer of ${adm.patientId} to ${targetBed.bedNumber}`,
          },
          ...prev,
        ]);
      }

      setBedTransfers((prev) =>
        prev.map((t) =>
          t.id === transferId ? { ...t, status: 'Completed', completedAt: nowStamp } : t
        )
      );

      setAllocationHistory((prev) => [
        {
          id: `ALH-${Date.now().toString().slice(-4)}`,
          admissionId: adm.id,
          patientId: adm.patientId,
          bedId: targetBed.id,
          bedNumber: targetBed.bedNumber,
          ward: targetBed.ward,
          roomNumber: targetBed.roomNumber,
          admissionDate: todayIso,
          dischargeDate: null,
          status: 'Active',
          dailyRate: Number(targetBed.dailyRate) || 2500,
        },
        ...prev.map((h) =>
          h.admissionId === adm.id && h.status === 'Active'
            ? { ...h, dischargeDate: todayIso, status: 'Transferred' }
            : h
        ),
      ]);

      setAdmissions((prev) =>
        prev.map((a) =>
          a.id === adm.id
            ? {
                ...a,
                ward: targetBed.ward,
                roomNumber: targetBed.roomNumber,
                bedId: targetBed.id,
                bedNumber: targetBed.bedNumber,
              }
            : a
        )
      );

      pushBedAudit({
        category: 'Transfer',
        activity: 'Inpatient transfer completed',
        relatedEntity: `${adm.patientId} (${trf.fromBedNumber} → ${targetBed.bedNumber})`,
        ward: targetBed.ward,
        actor: actorName,
        previousStatus: `Occupied (${trf.fromBedNumber})`,
        updatedStatus: `Occupied (${targetBed.bedNumber})`,
      });
      pushActivity(
        'admission',
        'Bed transfer completed',
        `${adm.patientId} moved from ${trf.fromBedNumber} to ${targetBed.bedNumber} (${targetBed.ward})`
      );
      addToast(
        `Transfer completed to ${targetBed.bedNumber}. ${trf.fromBedNumber} queued for cleaning.`,
        'success',
        'Transfer Complete'
      );
      return true;
    },
    [bedTransfers, admissions, beds, pushBedAudit, pushActivity, addToast]
  );

  const transferPatientBed = useCallback(
    (
      admissionId,
      targetBedId,
      reason = 'Clinical care transition',
      authorizedBy = 'Bed Control Desk',
      options = { immediate: true }
    ) => {
      const adm = admissions.find((a) => a.id === admissionId);
      const targetBed = beds.find((b) => b.id === targetBedId);
      if (!adm || !targetBed || adm.status === 'Discharged') return false;
      if (targetBed.status !== 'Available' && targetBed.status !== 'Reserved') {
        addToast('Target bed is currently unavailable.', 'error', 'Transfer Failed');
        return false;
      }
      if (adm.bedId === targetBedId) {
        addToast('Patient is already occupying the selected bed.', 'warning');
        return false;
      }

      const sourceBed = beds.find((b) => b.id === adm.bedId);
      const todayIso = dayjs().format('YYYY-MM-DD');
      const nowStamp = dayjs().format('YYYY-MM-DD HH:mm');
      const immediate = options?.immediate !== false;

      if (!immediate) {
        const transferId = `TRF-${Date.now().toString().slice(-4)}`;
        setBeds((prev) =>
          prev.map((b) =>
            b.id === targetBedId
              ? { ...b, status: 'Reserved', lastUpdated: nowStamp }
              : b
          )
        );
        setBedTransfers((prev) => [
          {
            id: transferId,
            admissionId: adm.id,
            patientId: adm.patientId,
            fromWard: adm.ward,
            fromBedId: adm.bedId,
            fromBedNumber: adm.bedNumber || 'Unassigned',
            toWard: targetBed.ward,
            toBedId: targetBed.id,
            toBedNumber: targetBed.bedNumber,
            reason: reason.trim() || 'Ward transfer',
            transferDate: todayIso,
            status: 'In Progress',
            authorizedBy: authorizedBy.trim() || 'Bed Control Desk',
          },
          ...prev,
        ]);
        pushBedAudit({
          category: 'Transfer',
          activity: 'Inpatient transfer initiated (source bed retained until completion)',
          relatedEntity: `${adm.patientId} (${adm.bedNumber} → ${targetBed.bedNumber})`,
          ward: targetBed.ward,
          actor: authorizedBy.trim() || 'Bed Control Desk',
          previousStatus: 'Available',
          updatedStatus: 'In Progress / Reserved',
        });
        addToast(
          `Transfer ${transferId} initiated. Complete transfer once patient reaches ${targetBed.bedNumber} to release ${adm.bedNumber}.`,
          'info',
          'Transfer In Progress'
        );
        return true;
      }

      setBeds((prev) =>
        prev.map((b) => {
          if (b.id === adm.bedId) {
            return {
              ...b,
              status: 'Cleaning',
              assignedPatientId: null,
              admissionId: null,
              lastUpdated: nowStamp,
            };
          }
          if (b.id === targetBedId) {
            return {
              ...b,
              status: 'Occupied',
              assignedPatientId: adm.patientId,
              admissionId: adm.id,
              lastUpdated: nowStamp,
            };
          }
          return b;
        })
      );

      if (sourceBed) {
        const cleanId = `CLN-${Date.now().toString().slice(-4)}`;
        setCleaningTasks((prev) => [
          {
            id: cleanId,
            bedId: sourceBed.id,
            bedNumber: sourceBed.bedNumber,
            ward: sourceBed.ward,
            roomNumber: sourceBed.roomNumber,
            assignedTo: 'Lakshmi Devi · HK-101',
            status: 'Pending',
            requestedAt: nowStamp,
            startedAt: '',
            completedAt: '',
            notes: `Auto-queued after bed transfer of ${adm.patientId} to ${targetBed.bedNumber}`,
          },
          ...prev,
        ]);
      }

      setBedTransfers((prev) => [
        {
          id: `TRF-${Date.now().toString().slice(-4)}`,
          admissionId: adm.id,
          patientId: adm.patientId,
          fromWard: adm.ward,
          fromBedId: adm.bedId,
          fromBedNumber: adm.bedNumber || 'Unassigned',
          toWard: targetBed.ward,
          toBedId: targetBed.id,
          toBedNumber: targetBed.bedNumber,
          reason: reason.trim() || 'Ward transfer',
          transferDate: todayIso,
          status: 'Completed',
          authorizedBy: authorizedBy.trim() || 'Bed Control Desk',
        },
        ...prev,
      ]);

      setAllocationHistory((prev) => [
        {
          id: `ALH-${Date.now().toString().slice(-4)}`,
          admissionId: adm.id,
          patientId: adm.patientId,
          bedId: targetBed.id,
          bedNumber: targetBed.bedNumber,
          ward: targetBed.ward,
          roomNumber: targetBed.roomNumber,
          admissionDate: todayIso,
          dischargeDate: null,
          status: 'Active',
          dailyRate: Number(targetBed.dailyRate) || 2500,
        },
        ...prev.map((h) =>
          h.admissionId === adm.id && h.status === 'Active'
            ? { ...h, dischargeDate: todayIso, status: 'Transferred' }
            : h
        ),
      ]);

      setAdmissions((prev) =>
        prev.map((a) =>
          a.id === admissionId
            ? {
                ...a,
                ward: targetBed.ward,
                roomNumber: targetBed.roomNumber,
                bedId: targetBed.id,
                bedNumber: targetBed.bedNumber,
              }
            : a
        )
      );

      pushBedAudit({
        category: 'Transfer',
        activity: 'Bed transfer completed',
        relatedEntity: `${adm.patientId} (${adm.bedNumber || 'Unassigned'} → ${targetBed.bedNumber})`,
        ward: targetBed.ward,
        actor: authorizedBy.trim() || 'Bed Control Desk',
        previousStatus: `Occupied (${adm.bedNumber || 'Unassigned'})`,
        updatedStatus: `Occupied (${targetBed.bedNumber})`,
      });
      pushActivity(
        'admission',
        'Bed transfer executed',
        `${adm.patientId} moved from ${adm.bedNumber || 'Unassigned'} to ${targetBed.bedNumber} (${targetBed.ward})`
      );
      addToast(
        `Patient transferred to ${targetBed.ward} (${targetBed.bedNumber}). Previous bed queued for cleaning.`,
        'success',
        'Ward Transfer'
      );
      return true;
    },
    [admissions, beds, pushBedAudit, pushActivity, addToast]
  );

  const updateAdmission = useCallback(
    (id, updates) => {
      setAdmissions((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
      addToast(`Admission ${id} details updated.`, 'success');
    },
    [addToast]
  );

  const dischargePatient = useCallback(
    (admissionId, dischargeDetails = {}) => {
      const adm = admissions.find((a) => a.id === admissionId);
      if (!adm) return;
      const dischargeDate = dischargeDetails.dischargeDate || dayjs().format('YYYY-MM-DD');

      setAdmissions((prev) =>
        prev.map((a) =>
          a.id === admissionId
            ? {
                ...a,
                status: 'Discharged',
                actualDischargeDate: dischargeDate,
                bedId: null,
                dischargeDiagnosis:
                  dischargeDetails.dischargeDiagnosis ?? a.dischargeDiagnosis ?? a.diagnosis,
                dischargeSummary:
                  dischargeDetails.dischargeSummary ?? a.dischargeSummary ?? 'Completed inpatient course and discharged in stable condition.',
                treatmentSummary: dischargeDetails.treatmentSummary ?? a.treatmentSummary ?? a.notes,
                medicationInstructions: dischargeDetails.medicationInstructions ?? a.medicationInstructions ?? '',
                followUpRecommendations: dischargeDetails.followUpRecommendations ?? a.followUpRecommendations ?? '',
              }
            : a
        )
      );

      if (adm.bedId) {
        const dischargedBed = beds.find((b) => b.id === adm.bedId);
        // Realistic Hospital Rule: Occupied -> Cleaning -> Available (requires cleaning completion)
        setBeds((prev) =>
          prev.map((b) =>
            b.id === adm.bedId ? { ...b, status: 'Cleaning', assignedPatientId: null, admissionId: null } : b
          )
        );
        if (dischargedBed) {
          setCleaningTasks((prev) => [
            {
              id: `CLN-${Date.now().toString().slice(-4)}`,
              bedId: dischargedBed.id,
              bedNumber: dischargedBed.bedNumber,
              ward: dischargedBed.ward,
              roomNumber: dischargedBed.roomNumber,
              assignedTo: 'Lakshmi Devi · HK-101',
              status: 'Pending',
              requestedAt: dayjs().format('YYYY-MM-DD HH:mm'),
              startedAt: '',
              completedAt: '',
              notes: `Terminal discharge cleaning queued after patient ${adm.patientId} vacated.`,
            },
            ...prev,
          ]);
        }
      }

      setAllocationHistory((prev) =>
        prev.map((h) =>
          h.admissionId === admissionId && h.status === 'Active'
            ? { ...h, dischargeDate, status: 'Completed' }
            : h
        )
      );

      setPatients((prev) =>
        prev.map((p) => (p.id === adm.patientId ? { ...p, status: 'Discharged' } : p))
      );

      const pat = patients.find((p) => p.id === adm.patientId);
      pushBedAudit({
        category: 'Discharge',
        activity: 'Inpatient discharged & bed moved to Cleaning',
        relatedEntity: `${pat?.fullName || adm.patientId} (${adm.id}) · ${adm.bedNumber}`,
        ward: adm.ward,
        previousStatus: 'Occupied',
        updatedStatus: 'Cleaning',
      });
      pushActivity(
        'discharge',
        'Patient discharged',
        `${pat?.fullName || adm.patientId} discharged · Bed ${adm.bedNumber} moved to Cleaning queue`
      );
      addToast(`Patient discharged. Bed ${adm.bedNumber} moved to Cleaning workflow.`, 'success', 'Discharge Complete');
    },
    [admissions, beds, patients, pushActivity, pushBedAudit, addToast]
  );

  const updateBedStatus = useCallback(
    (bedId, status) => {
      const bed = beds.find((b) => b.id === bedId);
      if (!bed) return false;
      if (bed.status === 'Occupied' && status !== 'Occupied') {
        addToast(
          `Bed ${bed.bedNumber} is occupied. Complete patient discharge or bed transfer first.`,
          'error',
          'Bed Release Blocked'
        );
        return false;
      }
      const prevStatus = bed.status;
      const nowStamp = dayjs().format('YYYY-MM-DD HH:mm');
      setBeds((prev) =>
        prev.map((b) =>
          b.id === bedId
            ? {
                ...b,
                status,
                lastUpdated: nowStamp,
                lastCleanedDate: status === 'Available' && bed.status === 'Cleaning' ? dayjs().format('YYYY-MM-DD') : b.lastCleanedDate,
                assignedPatientId: status === 'Occupied' ? b.assignedPatientId : null,
                admissionId: status === 'Occupied' ? b.admissionId : null,
              }
            : b
        )
      );
      if (status === 'Available') {
        setCleaningTasks((prev) =>
          prev.map((c) =>
            c.bedId === bedId && c.status !== 'Completed'
              ? { ...c, status: 'Completed', completedAt: nowStamp }
              : c
          )
        );
      }
      pushBedAudit({
        category: 'Bed Status',
        activity: `Bed status changed to ${status}`,
        relatedEntity: `Bed ${bed.bedNumber} · Room ${bed.roomNumber}`,
        ward: bed.ward,
        previousStatus: prevStatus,
        updatedStatus: status,
      });
      addToast(`Bed ${bed.bedNumber} status updated to ${status}.`, 'info', 'Bed Updated');
      return true;
    },
    [beds, pushBedAudit, addToast]
  );

  // --- Ward & Bed Administration CRUD ---
  const addWard = useCallback(
    (data) => {
      const exists = wards.some(
        (w) => w.name.trim().toLowerCase() === String(data.name || '').trim().toLowerCase()
      );
      if (exists) {
        addToast('A ward with this name already exists.', 'error', 'Duplicate Ward');
        return null;
      }
      const id = generateNextId('WRD', wards, 100);
      const ward = {
        ...data,
        id,
        wardNumber: data.wardNumber || `WARD ${String.fromCharCode(65 + wards.length)}`,
        targetCapacity: Math.max(0, Number(data.targetCapacity) || 0),
        defaultDailyRate: Number(data.defaultDailyRate) || 2000,
        facilities: Array.isArray(data.facilities)
          ? data.facilities
          : String(data.facilities || '')
              .split(',')
              .map((f) => f.trim())
              .filter(Boolean),
        status: data.status || 'Active',
      };
      setWards((prev) => [...prev, ward]);
      pushBedAudit({
        category: 'Ward Change',
        activity: 'New ward unit created',
        relatedEntity: `${ward.wardNumber} — ${ward.name}`,
        ward: ward.name,
        previousStatus: '—',
        updatedStatus: ward.status,
      });
      pushActivity('admission', 'Ward created', `${ward.wardNumber} — ${ward.name} added`);
      addToast(`Ward ${ward.name} added.`, 'success', 'Ward Created');
      return ward;
    },
    [wards, pushActivity, pushBedAudit, addToast]
  );

  const updateWard = useCallback(
    (wardId, updates) => {
      const prevWard = wards.find((w) => w.id === wardId);
      if (!prevWard) return false;
      const wardBeds = beds.filter((b) => b.ward === prevWard.name);

      if (
        updates.targetCapacity !== undefined &&
        Number(updates.targetCapacity) > 0 &&
        Number(updates.targetCapacity) < wardBeds.length
      ) {
        addToast(
          `Cannot set capacity (${updates.targetCapacity}) below existing ${wardBeds.length} physical beds in ${prevWard.name}.`,
          'error',
          'Capacity Conflict'
        );
        return false;
      }

      if (
        updates.status === 'Inactive' &&
        wardBeds.some((b) => b.status === 'Occupied' || b.status === 'Reserved')
      ) {
        addToast(
          `Cannot deactivate ${prevWard.name} while occupied or reserved beds remain.`,
          'error',
          'Ward Active'
        );
        return false;
      }

      const nextFacilities = Array.isArray(updates.facilities)
        ? updates.facilities
        : String(updates.facilities || '')
            .split(',')
            .map((f) => f.trim())
            .filter(Boolean);

      setWards((prev) =>
        prev.map((w) =>
          w.id === wardId
            ? {
                ...w,
                ...updates,
                targetCapacity:
                  updates.targetCapacity !== undefined
                    ? Number(updates.targetCapacity) || wardBeds.length
                    : w.targetCapacity,
                facilities: nextFacilities,
              }
            : w
        )
      );
      if (updates.name && updates.name !== prevWard.name) {
        setBeds((prev) =>
          prev.map((b) => (b.ward === prevWard.name ? { ...b, ward: updates.name } : b))
        );
      }
      pushBedAudit({
        category: 'Ward Change',
        activity: 'Ward configuration updated',
        relatedEntity: `${updates.wardNumber || prevWard.wardNumber} — ${updates.name || prevWard.name}`,
        ward: updates.name || prevWard.name,
        previousStatus: prevWard.status || 'Active',
        updatedStatus: updates.status || prevWard.status || 'Active',
      });
      addToast(`Ward ${updates.name || prevWard.name} updated.`, 'success');
      return true;
    },
    [wards, beds, pushBedAudit, addToast]
  );

  const deleteWard = useCallback(
    (wardId) => {
      const ward = wards.find((w) => w.id === wardId);
      if (!ward) return false;
      const wardBeds = beds.filter((b) => b.ward === ward.name);
      if (wardBeds.some((b) => b.status === 'Occupied' || b.status === 'Reserved')) {
        addToast(
          `Cannot delete ${ward.name} while beds are occupied or reserved.`,
          'error',
          'Ward Deletion Blocked'
        );
        return false;
      }
      setWards((prev) => prev.filter((w) => w.id !== wardId));
      setBeds((prev) => prev.filter((b) => b.ward !== ward.name));
      addToast(`Ward ${ward.name} removed.`, 'info');
      return true;
    },
    [wards, beds, addToast]
  );

  const addBed = useCallback(
    (data) => {
      const dup = beds.some(
        (b) => b.bedNumber.trim().toLowerCase() === String(data.bedNumber || '').trim().toLowerCase()
      );
      if (dup) {
        addToast(`Bed number ${data.bedNumber} already exists.`, 'error', 'Duplicate Bed');
        return null;
      }
      const wardObj = wards.find((w) => w.name === data.ward) || wards[0];
      const cleanNumber = String(data.bedNumber || `BED-${beds.length + 1}`).trim().toUpperCase();
      const id = `BED-${cleanNumber}`;
      const nowStamp = dayjs().format('YYYY-MM-DD HH:mm');
      const newBed = {
        ...data,
        id,
        bedNumber: cleanNumber,
        ward: wardObj?.name || data.ward,
        wardId: wardObj?.id || 'WRD-A',
        dailyRate: Number(data.dailyRate) || wardObj?.defaultDailyRate || 2000,
        status: data.status || 'Available',
        assignedPatientId: null,
        admissionId: null,
        lastCleanedDate: dayjs().format('YYYY-MM-DD'),
        lastUpdated: nowStamp,
      };
      setBeds((prev) => [...prev, newBed]);
      pushBedAudit({
        category: 'Bed Inventory',
        activity: 'New hospital bed added',
        relatedEntity: `Bed ${cleanNumber} · ${newBed.ward} (Rm ${newBed.roomNumber})`,
        ward: newBed.ward,
        previousStatus: '—',
        updatedStatus: newBed.status,
      });
      addToast(`Bed ${cleanNumber} added to ${newBed.ward}.`, 'success', 'Bed Added');
      return newBed;
    },
    [beds, wards, pushBedAudit, addToast]
  );

  const updateBed = useCallback(
    (bedId, updates) => {
      const target = beds.find((b) => b.id === bedId);
      if (!target) return false;
      if (updates.bedNumber) {
        const dup = beds.some(
          (b) =>
            b.id !== bedId &&
            b.bedNumber.trim().toLowerCase() === String(updates.bedNumber).trim().toLowerCase()
        );
        if (dup) {
          addToast(`Bed identifier ${updates.bedNumber} already exists.`, 'error', 'Duplicate Bed ID');
          return false;
        }
      }
      if (
        updates.status &&
        target.status === 'Occupied' &&
        updates.status !== 'Occupied'
      ) {
        addToast(
          `Bed ${target.bedNumber} is occupied. Use Discharge or Transfer before changing bed status.`,
          'error',
          'Update Blocked'
        );
        return false;
      }
      const nowStamp = dayjs().format('YYYY-MM-DD HH:mm');
      setBeds((prev) =>
        prev.map((b) =>
          b.id === bedId
            ? {
                ...b,
                ...updates,
                bedNumber: updates.bedNumber ? String(updates.bedNumber).trim().toUpperCase() : b.bedNumber,
                dailyRate: Number(updates.dailyRate ?? b.dailyRate) || b.dailyRate,
                lastUpdated: nowStamp,
              }
            : b
        )
      );
      pushBedAudit({
        category: 'Bed Inventory',
        activity: 'Bed record updated',
        relatedEntity: `Bed ${updates.bedNumber || target.bedNumber} · ${updates.ward || target.ward}`,
        ward: updates.ward || target.ward,
        previousStatus: target.status,
        updatedStatus: updates.status || target.status,
      });
      addToast('Bed details updated.', 'success');
      return true;
    },
    [beds, pushBedAudit, addToast]
  );

  const deleteBed = useCallback(
    (bedId) => {
      const bed = beds.find((b) => b.id === bedId);
      if (!bed) return false;
      if (bed.status === 'Occupied' || bed.status === 'Reserved') {
        addToast('Cannot remove an occupied or reserved bed.', 'error', 'Removal Blocked');
        return false;
      }
      setBeds((prev) => prev.filter((b) => b.id !== bedId));
      addToast(`Bed ${bed.bedNumber} removed.`, 'info');
      return true;
    },
    [beds, addToast]
  );

  // --- Cleaning & Housekeeping ---
  const createCleaningTask = useCallback(
    (data) => {
      const bed = beds.find((b) => b.id === data.bedId);
      if (!bed) return null;
      if (bed.status === 'Occupied') {
        addToast('Cannot queue cleaning while bed is actively occupied.', 'error');
        return null;
      }
      const task = {
        ...data,
        id: generateNextId('CLN', cleaningTasks, 201),
        bedNumber: bed.bedNumber,
        ward: bed.ward,
        roomNumber: bed.roomNumber,
        status: data.status || 'Assigned',
        requestedAt: dayjs().format('YYYY-MM-DD HH:mm'),
        startedAt: '',
        completedAt: '',
      };
      setCleaningTasks((prev) => [task, ...prev]);
      setBeds((prev) =>
        prev.map((b) => (b.id === bed.id ? { ...b, status: 'Cleaning' } : b))
      );
      addToast(`Cleaning task ${task.id} created for Bed ${bed.bedNumber}.`, 'info');
      return task;
    },
    [beds, cleaningTasks, addToast]
  );

  const updateCleaningTaskStatus = useCallback(
    (taskId, nextStatus, { notes, assignedTo } = {}) => {
      const task = cleaningTasks.find((t) => t.id === taskId);
      if (!task) return;
      const nowStr = dayjs().format('YYYY-MM-DD HH:mm');
      setCleaningTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: nextStatus,
                assignedTo: assignedTo ?? t.assignedTo,
                notes: notes ?? t.notes,
                startedAt: nextStatus === 'In Progress' && !t.startedAt ? nowStr : t.startedAt,
                completedAt: nextStatus === 'Completed' ? nowStr : t.completedAt,
              }
            : t
        )
      );
      if (nextStatus === 'Completed') {
        setBeds((prev) =>
          prev.map((b) =>
            b.id === task.bedId
              ? {
                  ...b,
                  status: 'Available',
                  lastCleanedDate: dayjs().format('YYYY-MM-DD'),
                  lastUpdated: nowStr,
                }
              : b
          )
        );
        pushBedAudit({
          category: 'Cleaning',
          activity: 'Housekeeping completed — bed confirmed ready',
          relatedEntity: `Bed ${task.bedNumber} · ${task.ward}`,
          ward: task.ward,
          actor: assignedTo ?? task.assignedTo ?? 'Housekeeping',
          previousStatus: 'Cleaning',
          updatedStatus: 'Available',
        });
        addToast(`Cleaning completed. Bed ${task.bedNumber} is now Available.`, 'success', 'Bed Ready');
      } else {
        pushBedAudit({
          category: 'Cleaning',
          activity: `Housekeeping task ${task.id} marked ${nextStatus}`,
          relatedEntity: `Bed ${task.bedNumber} · ${task.ward}`,
          ward: task.ward,
          actor: assignedTo ?? task.assignedTo ?? 'Housekeeping',
          previousStatus: task.status,
          updatedStatus: nextStatus,
        });
        addToast(`Cleaning task ${taskId} updated to ${nextStatus}.`, 'info');
      }
    },
    [cleaningTasks, pushBedAudit, addToast]
  );

  // --- Maintenance Workflow ---
  const reportMaintenanceRequest = useCallback(
    (data) => {
      const bed = beds.find((b) => b.id === data.bedId);
      if (!bed) return null;
      if (bed.status === 'Occupied') {
        addToast('Transfer occupied patient before moving bed to Maintenance.', 'error', 'Action Blocked');
        return null;
      }
      const prevStatus = bed.status;
      const nowStamp = dayjs().format('YYYY-MM-DD HH:mm');
      const req = {
        ...data,
        id: generateNextId('MNT', maintenanceRequests, 301),
        bedNumber: bed.bedNumber,
        ward: bed.ward,
        reportedDate: data.reportedDate || dayjs().format('YYYY-MM-DD'),
        status: 'Reported',
        resolvedDate: '',
      };
      setMaintenanceRequests((prev) => [req, ...prev]);
      setBeds((prev) =>
        prev.map((b) =>
          b.id === bed.id
            ? { ...b, status: 'Maintenance', maintenanceNotes: data.issue, lastUpdated: nowStamp }
            : b
        )
      );
      pushBedAudit({
        category: 'Maintenance',
        activity: `Maintenance issue reported (${req.priority || 'Medium'})`,
        relatedEntity: `Bed ${bed.bedNumber} · ${bed.ward}`,
        ward: bed.ward,
        actor: data.assignedStaff || 'Bed Operations',
        previousStatus: prevStatus,
        updatedStatus: 'Maintenance',
      });
      addToast(`Maintenance request ${req.id} logged for Bed ${bed.bedNumber}.`, 'warning');
      return req;
    },
    [beds, maintenanceRequests, pushBedAudit, addToast]
  );

  const updateMaintenanceRequestStatus = useCallback(
    (reqId, nextStatus, { notes, assignedStaff } = {}) => {
      const req = maintenanceRequests.find((r) => r.id === reqId);
      if (!req) return;
      const nowStamp = dayjs().format('YYYY-MM-DD HH:mm');
      setMaintenanceRequests((prev) =>
        prev.map((r) =>
          r.id === reqId
            ? {
                ...r,
                status: nextStatus,
                notes: notes ?? r.notes,
                assignedStaff: assignedStaff ?? r.assignedStaff,
                resolvedDate: nextStatus === 'Completed' ? dayjs().format('YYYY-MM-DD') : r.resolvedDate,
              }
            : r
        )
      );
      if (nextStatus === 'Completed') {
        setBeds((prev) =>
          prev.map((b) =>
            b.id === req.bedId
              ? { ...b, status: 'Available', maintenanceNotes: '', lastUpdated: nowStamp }
              : b
          )
        );
        pushBedAudit({
          category: 'Maintenance',
          activity: `Maintenance ${req.id} verified & resolved`,
          relatedEntity: `Bed ${req.bedNumber} · ${req.ward}`,
          ward: req.ward,
          actor: assignedStaff ?? req.assignedStaff ?? 'Engineering',
          previousStatus: 'Maintenance',
          updatedStatus: 'Available',
        });
        addToast(`Maintenance resolved. Bed ${req.bedNumber} returned to Available pool.`, 'success', 'Repair Resolved');
      } else {
        pushBedAudit({
          category: 'Maintenance',
          activity: `Maintenance ${req.id} moved to ${nextStatus}`,
          relatedEntity: `Bed ${req.bedNumber} · ${req.ward}`,
          ward: req.ward,
          actor: assignedStaff ?? req.assignedStaff ?? 'Engineering',
          previousStatus: req.status,
          updatedStatus: nextStatus,
        });
        addToast(`Maintenance ${reqId} marked ${nextStatus}.`, 'info');
      }
    },
    [maintenanceRequests, pushBedAudit, addToast]
  );

  // Financial state and ledger operations are delegated to FinanceContext.jsx.
  const syncBedChargesToInvoice = useCallback(
    (admissionId) => {
      const adm = admissions.find((a) => a.id === admissionId);
      if (!adm) return null;
      const chargeInfo = calculateAdmissionBedCharges(adm, beds);
      const roomLine = {
        category: 'Room Charges',
        description: `${chargeInfo.ward} Bed ${chargeInfo.bedNumber} Stay (${chargeInfo.days} day${chargeInfo.days > 1 ? 's' : ''})`,
        quantity: chargeInfo.days,
        unitPrice: chargeInfo.dailyRate,
        sourceKey: `BED-${adm.id}`,
      };

      const existingInv = invoices.find(
        (inv) =>
          inv.paymentStatus !== 'Cancelled' &&
          (inv.linkedAdmissionId === adm.id ||
            (inv.patientId === adm.patientId &&
              inv.billingType === 'IP' &&
              (inv.items || []).some((it) => it.sourceKey === `BED-${adm.id}`)))
      );

      if (existingInv) {
        const hasSourceLine = (existingInv.items || []).some(
          (it) => it.sourceKey === `BED-${adm.id}`
        );
        const nextItems = hasSourceLine
          ? (existingInv.items || []).map((it) =>
              it.sourceKey === `BED-${adm.id}` ? roomLine : it
            )
          : [...(existingInv.items || []), roomLine];
        updateInvoice(existingInv.id, {
          ...existingInv,
          items: nextItems,
          linkedAdmissionId: adm.id,
        });
        addToast(
          `Updated bed charges (${chargeInfo.days}d × ₹${chargeInfo.dailyRate}) on ${existingInv.id} without duplicating room lines.`,
          'success',
          'IP Invoice Synced'
        );
        return existingInv;
      }

      const created = createInvoice({
        patientId: adm.patientId,
        billingType: 'IP',
        linkedAdmissionId: adm.id,
        department: adm.department || 'General Medicine',
        invoiceDate: dayjs().format('YYYY-MM-DD'),
        taxPercent: taxConfig?.roomRentGstPercent ?? 5,
        discount: 0,
        paidAmount: 0,
        paymentMethod: 'Pending',
        items: [roomLine],
      });
      return created;
    },
    [admissions, beds, invoices, taxConfig, updateInvoice, createInvoice, addToast]
  );

  // --- Pharmacy Inventory ---
  const addMedicine = useCallback(
    (data) => {
      const id = generateNextId('MED', medicines, 6001);
      const newMed = {
        ...data,
        id,
        stockQuantity: Number(data.stockQuantity) || 0,
        reorderLevel: Number(data.reorderLevel) || 50,
        unitPrice: Number(data.unitPrice) || 0,
      };
      setMedicines((prev) => [newMed, ...prev]);
      setPharmacyTransactions((prev) => [
        {
          id: `TXN-${Date.now().toString().slice(-5)}`,
          medicineId: id,
          medicineName: newMed.name,
          type: 'Restock',
          quantity: newMed.stockQuantity,
          unitPrice: newMed.unitPrice,
          totalValue: newMed.stockQuantity * newMed.unitPrice,
          party: data.manufacturer || 'Initial Batch Intake',
          reference: `BATCH-${newMed.batchNumber || id}`,
          date: dayjs().format('YYYY-MM-DD'),
          handledBy: 'Central Pharmacy',
        },
        ...prev,
      ]);
      pushActivity('lab', 'Medicine SKU added', `${newMed.name} (${newMed.stockQuantity} units) added to pharmacy`);
      addToast(`${newMed.name} added to pharmacy inventory.`, 'success', 'Medicine Added');
      return newMed;
    },
    [medicines, pushActivity, addToast]
  );

  const updateMedicine = useCallback(
    (id, updates) => {
      setMedicines((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                ...updates,
                stockQuantity: updates.stockQuantity !== undefined ? Number(updates.stockQuantity) : m.stockQuantity,
                reorderLevel: updates.reorderLevel !== undefined ? Number(updates.reorderLevel) : m.reorderLevel,
                unitPrice: updates.unitPrice !== undefined ? Number(updates.unitPrice) : m.unitPrice,
              }
            : m
        )
      );
      addToast('Medicine inventory updated.', 'success');
    },
    [addToast]
  );

  const adjustMedicineStock = useCallback(
    (id, delta, meta = {}) => {
      const med = medicines.find((m) => m.id === id);
      const numericDelta = Number(delta) || 0;
      setMedicines((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, stockQuantity: Math.max(0, Number(m.stockQuantity) + numericDelta) } : m
        )
      );
      if (med && numericDelta !== 0) {
        const qty = Math.abs(numericDelta);
        const txnType = numericDelta > 0 ? 'Restock' : 'Dispense';
        setPharmacyTransactions((prev) => [
          {
            id: `TXN-${Date.now().toString().slice(-5)}`,
            medicineId: med.id,
            medicineName: med.name,
            type: txnType,
            quantity: qty,
            unitPrice: med.unitPrice,
            totalValue: qty * (Number(med.unitPrice) || 0),
            party: meta.party || (txnType === 'Restock' ? 'Supplier Replenishment' : 'Hospital Dispensary'),
            reference: meta.reference || `${txnType === 'Restock' ? 'PO' : 'RX'}-${dayjs().format('MMDD')}`,
            date: dayjs().format('YYYY-MM-DD'),
            handledBy: meta.handledBy || 'M. Deepika',
          },
          ...prev,
        ]);
      }
      addToast('Stock level adjusted.', 'success');
    },
    [medicines, addToast]
  );

  const addSupplier = useCallback(
    (data) => {
      const id = generateNextId('SUP', suppliers, 1);
      const next = { ...data, id, status: data.status || 'Active', lastDelivery: data.lastDelivery || dayjs().format('YYYY-MM-DD') };
      setSuppliers((prev) => [next, ...prev]);
      addToast(`Supplier ${next.name} added to vendor directory.`, 'success', 'Supplier Added');
      return next;
    },
    [suppliers, addToast]
  );

  const createPurchaseOrder = useCallback(
    (data) => {
      const sup = suppliers.find((s) => s.id === data.supplierId);
      const med = medicines.find((m) => m.id === data.medicineId);
      if (!sup || !med) return null;
      const qty = Math.max(1, Number(data.quantity) || 1);
      const unitPrice = Number(data.unitPrice ?? med.unitPrice) || 0;
      const poNum = 415 + purchaseOrders.length;
      const id = `PO-${dayjs().year()}-${poNum}`;
      const newPo = {
        id,
        supplierId: sup.id,
        supplierName: sup.name,
        medicineId: med.id,
        medicineName: med.name,
        quantity: qty,
        unitPrice,
        totalValue: qty * unitPrice,
        orderDate: data.orderDate || dayjs().format('YYYY-MM-DD'),
        expectedDate: data.expectedDate || dayjs().add(2, 'day').format('YYYY-MM-DD'),
        receivedDate: '',
        status: 'Ordered',
      };
      setPurchaseOrders((prev) => [newPo, ...prev]);
      pushActivity('lab', 'Purchase order created', `${id} ordered ${qty} units of ${med.name} from ${sup.name}`);
      addToast(`Purchase Order ${id} placed for ${med.name}.`, 'success', 'PO Created');
      return newPo;
    },
    [suppliers, medicines, purchaseOrders, pushActivity, addToast]
  );

  const receivePurchaseOrder = useCallback(
    (poId, receivedQty) => {
      const po = purchaseOrders.find((p) => p.id === poId);
      if (!po || po.status === 'Received') return false;
      const qty = Math.max(1, Number(receivedQty ?? po.quantity) || po.quantity);
      const todayIso = dayjs().format('YYYY-MM-DD');

      setPurchaseOrders((prev) =>
        prev.map((p) =>
          p.id === poId ? { ...p, status: 'Received', receivedDate: todayIso, quantity: qty, totalValue: qty * p.unitPrice } : p
        )
      );
      setMedicines((prev) =>
        prev.map((m) =>
          m.id === po.medicineId
            ? { ...m, stockQuantity: Number(m.stockQuantity) + qty }
            : m
        )
      );
      setSuppliers((prev) =>
        prev.map((s) => (s.id === po.supplierId ? { ...s, lastDelivery: todayIso } : s))
      );
      setPharmacyTransactions((prev) => [
        {
          id: `TXN-${Date.now().toString().slice(-5)}`,
          medicineId: po.medicineId,
          medicineName: po.medicineName,
          type: 'Restock',
          quantity: qty,
          unitPrice: po.unitPrice,
          totalValue: qty * (Number(po.unitPrice) || 0),
          party: po.supplierName,
          reference: po.id,
          date: todayIso,
          handledBy: 'Central Pharmacy',
        },
        ...prev,
      ]);
      pushActivity('lab', 'Pharmacy stock received', `${qty} units of ${po.medicineName} received via ${po.id}`);
      addToast(`Received ${qty} units of ${po.medicineName} into Pharmacy inventory.`, 'success', 'Stock Replenished');
      return true;
    },
    [purchaseOrders, pushActivity, addToast]
  );

  const deleteMedicine = useCallback(
    (id) => {
      setMedicines((prev) => prev.filter((m) => m.id !== id));
      addToast('Medicine removed from inventory.', 'info');
    },
    [addToast]
  );

  // --- Laboratory Management ---
  const createLabRequest = useCallback(
    (data) => {
      const id = generateNextId('LAB', labRequests, 7001);
      const newReq = {
        ...data,
        id,
        requestDate: data.requestDate || dayjs().format('YYYY-MM-DD'),
        sampleStatus: data.sampleStatus || 'Pending',
        testStatus: data.testStatus || 'Requested',
        resultStatus: 'Pending',
        results: [],
        remarks: '',
      };
      setLabRequests((prev) => [newReq, ...prev]);
      const pat = patients.find((p) => p.id === data.patientId);
      pushActivity('lab', 'Lab test requested', `${data.testName} (${id}) ordered for ${pat?.fullName || data.patientId}`);
      addToast(`Lab test request ${id} created.`, 'success', 'Lab Request Added');
      return newReq;
    },
    [labRequests, patients, pushActivity, addToast]
  );

  const updateLabRequest = useCallback(
    (id, updates) => {
      const target = labRequests.find((r) => r.id === id);
      if (!target) return;
      const shouldAlert =
        updates.testStatus === 'Completed' &&
        !target.alertTriggered &&
        (updates.resultStatus === 'Critical' || updates.resultStatus === 'Abnormal');
      const updatedTimestamp = dayjs().format('YYYY-MM-DD HH:mm');

      setLabRequests((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                ...updates,
                lastUpdatedAt: updatedTimestamp,
                alertTriggered: r.alertTriggered || shouldAlert,
              }
            : r
        )
      );

      const pat = patients.find((p) => p.id === target.patientId);
      const patientLabel = pat?.fullName || target.patientId;

      if (updates.testStatus === 'Completed') {
        pushActivity(
          'lab',
          updates.verificationStatus === 'Verified' ? 'Lab report verified' : 'Lab report finalized',
          `${target.testName} (${id}) for ${patientLabel} · ${updates.resultStatus || 'Normal'}`
        );
        if (shouldAlert) {
          createClinicalAlert({
            patientId: target.patientId,
            priority: updates.resultStatus === 'Critical' ? 'CRITICAL' : 'HIGH',
            category: 'Abnormal Laboratory Findings',
            title: `${updates.resultStatus} ${target.testName} · ${id}`,
            description:
              updates.remarks ||
              `${target.testName} reported as ${updates.resultStatus}. Physician assessment required.`,
            assignedDoctorId: target.doctorId,
            createdBy: updates.verifiedBy || 'Laboratory Diagnostics',
            createdRole: 'Lab Technician',
          });
        }
      } else if (updates.sampleStatus === 'Recollection Required' && target.sampleStatus !== 'Recollection Required') {
        pushActivity(
          'lab',
          'Sample recollection requested',
          `${target.testName} (${id}) for ${patientLabel} · ${updates.recollectionNote || 'Repeat specimen draw required'}`
        );
      } else if (updates.sampleStatus === 'Collected' && target.sampleStatus !== 'Collected') {
        pushActivity(
          'lab',
          'Sample collected',
          `${target.testName} (${id}) drawn for ${patientLabel}`
        );
      } else if (updates.verificationStatus === 'Awaiting Verification' && target.verificationStatus !== 'Awaiting Verification') {
        pushActivity(
          'lab',
          'Draft results entered',
          `${target.testName} (${id}) staged for pathologist sign-off (${updates.resultStatus || 'Normal'})`
        );
      } else if (updates.testStatus === 'Processing' && target.testStatus !== 'Processing') {
        pushActivity(
          'lab',
          'Analyzer processing started',
          `${target.testName} (${id}) queued on instrument (${updates.processingStage || 'Analyzer Run'})`
        );
      }
      addToast(`Lab request ${id} updated.`, 'success');
    },
    [labRequests, patients, pushActivity, createClinicalAlert, addToast]
  );

  const verifyPrescription = useCallback(
    (prescriptionId, verifiedBy = 'M. Deepika · Chief Pharmacist') => {
      setPrescriptions((prev) =>
        prev.map((rx) =>
          rx.id === prescriptionId
            ? {
                ...rx,
                status: 'Verified Rx',
                verifiedBy,
                verifiedAt: dayjs().format('YYYY-MM-DD HH:mm'),
              }
            : rx
        )
      );
      addToast(`Prescription ${prescriptionId} verified for dispensing.`, 'success', 'Rx Verified');
      return true;
    },
    [addToast]
  );

  const dispensePrescription = useCallback(
    (prescriptionId, medicineId, quantity = 10, generateBill = true) => {
      const rx = prescriptions.find((r) => r.id === prescriptionId);
      const med = medicines.find((m) => m.id === medicineId);
      const qty = Math.max(1, Number(quantity) || 1);
      if (!rx || !med) {
        addToast('Select a valid medicine SKU to dispense this prescription.', 'error', 'Dispense Failed');
        return null;
      }
      if (dayjs(med.expiryDate).diff(dayjs(), 'day') <= 0) {
        addToast(
          `Batch ${med.batchNumber} (${med.name}) is expired and blocked from dispensing.`,
          'error',
          'Expired Stock Blocked'
        );
        return null;
      }
      if (med.stockQuantity < qty) {
        addToast(
          `Insufficient stock for ${med.name}. Available: ${med.stockQuantity} units.`,
          'error',
          'Stock Validation'
        );
        return null;
      }
      const pat = patients.find((p) => p.id === rx.patientId);
      const receiptId = `RCP-${Date.now().toString().slice(-5)}`;
      const dispensedAt = dayjs().format('YYYY-MM-DD HH:mm');

      setMedicines((prev) =>
        prev.map((m) => (m.id === med.id ? { ...m, stockQuantity: Math.max(0, Number(m.stockQuantity) - qty) } : m))
      );
      setPrescriptions((prev) =>
        prev.map((item) =>
          item.id === prescriptionId
            ? {
                ...item,
                status: 'Dispensed',
                dispensedAt,
                dispensedQty: qty,
                dispensedMedId: med.id,
                dispensedMedName: med.name,
                dispensedBatch: med.batchNumber,
                dispensedTotal: qty * (Number(med.unitPrice) || 0),
                receiptId,
              }
            : item
        )
      );
      setPharmacyTransactions((prev) => [
        {
          id: `TXN-${Date.now().toString().slice(-5)}`,
          medicineId: med.id,
          medicineName: med.name,
          type: 'Dispense',
          quantity: qty,
          unitPrice: med.unitPrice,
          totalValue: qty * (Number(med.unitPrice) || 0),
          party: pat?.fullName || rx.patientId,
          reference: `${rx.id} (${receiptId})`,
          date: dayjs().format('YYYY-MM-DD'),
          handledBy: 'Central Pharmacy',
        },
        ...prev,
      ]);
      if (generateBill) {
        createInvoice({
          patientId: rx.patientId,
          department: rx.department || 'Pharmacy',
          invoiceDate: dayjs().format('YYYY-MM-DD'),
          items: [
            {
              category: 'Pharmacy',
              description: `${med.name} (${qty} units · ${rx.id})`,
              quantity: qty,
              unitPrice: Number(med.unitPrice) || 0,
            },
          ],
          taxPercent: settings?.consultationSettings?.defaultTaxPercent ?? 5,
          discount: 0,
          paidAmount: 0,
          paymentMethod: 'UPI',
        });
      }
      pushActivity(
        'lab',
        'Prescription dispensed',
        `${med.name} (${qty} units) dispensed for ${pat?.fullName || rx.patientId} (${receiptId})`
      );
      addToast(`Dispensed ${qty} units of ${med.name} · Receipt ${receiptId}`, 'success', 'Pharmacy Sync');
      return { receiptId, dispensedAt, qty, med };
    },
    [prescriptions, medicines, patients, settings, createInvoice, pushActivity, addToast]
  );

  const billLabRequest = useCallback(
    (labRequestId, fee = 650) => {
      const req = labRequests.find((r) => r.id === labRequestId);
      if (!req) return null;
      const doc = doctors.find((d) => d.id === req.doctorId);
      const inv = createInvoice({
        patientId: req.patientId,
        billingType: 'Lab',
        department: doc?.department || 'Laboratory',
        invoiceDate: dayjs().format('YYYY-MM-DD'),
        items: [
          {
            category: 'Laboratory Tests',
            description: `${req.testName} (${req.id})`,
            quantity: 1,
            unitPrice: Number(fee) || 650,
          },
        ],
        taxPercent: settings?.consultationSettings?.defaultTaxPercent ?? 5,
        discount: 0,
        paidAmount: 0,
        paymentMethod: 'UPI',
      });
      setLabRequests((prev) => prev.map((r) => (r.id === labRequestId ? { ...r, billedInvoiceId: inv.id } : r)));
      return inv;
    },
    [labRequests, doctors, settings, createInvoice]
  );

  const billOPVisit = useCallback(
    (opVisitId) => {
      const visit = opVisits.find((v) => v.id === opVisitId);
      if (!visit) return null;
      if (visit.billedInvoiceId) return invoices.find((i) => i.id === visit.billedInvoiceId) || null;
      const doc = doctors.find((d) => d.id === visit.doctorId);
      const regFee = Number(settings?.consultationSettings?.opRegistrationFee) || 250;
      const consultFee = Number(doc?.consultationFee) || 600;
      const inv = createInvoice({
        patientId: visit.patientId,
        billingType: 'OP',
        department: visit.department || doc?.department || 'General Medicine',
        invoiceDate: dayjs().format('YYYY-MM-DD'),
        items: [
          {
            category: 'OP Registration',
            description: `OP Token Registration (${visit.opNumber})`,
            quantity: 1,
            unitPrice: regFee,
          },
          {
            category: 'Consultation',
            description: `Consultation — ${doc?.name || 'Attending Physician'}`,
            quantity: 1,
            unitPrice: consultFee,
          },
        ],
        taxPercent: settings?.consultationSettings?.defaultTaxPercent ?? 5,
        discount: 0,
        paidAmount: 0,
        paymentMethod: 'UPI',
      });
      setOpVisits((prev) =>
        prev.map((v) => (v.id === opVisitId ? { ...v, billedInvoiceId: inv.id } : v))
      );
      return inv;
    },
    [opVisits, invoices, doctors, settings, createInvoice]
  );

  const deleteLabRequest = useCallback(
    (id) => {
      setLabRequests((prev) => prev.filter((r) => r.id !== id));
      addToast(`Lab request ${id} cancelled.`, 'info');
    },
    [addToast]
  );

  // --- Settings & Departments ---
  const updateSettings = useCallback(
    (sectionOrFull, value) => {
      setSettings((prev) => {
        if (typeof sectionOrFull === 'string') {
          return { ...prev, [sectionOrFull]: { ...prev[sectionOrFull], ...value } };
        }
        return { ...prev, ...sectionOrFull };
      });
      addToast('Hospital settings saved.', 'success', 'Settings Updated');
    },
    [addToast]
  );

  const addDepartment = useCallback(
    (data) => {
      const id = generateNextId('DEPT', departments, 1);
      setDepartments((prev) => [...prev, { ...data, id, active: true, bedsAllocated: Number(data.bedsAllocated) || 0 }]);
      pushActivity('doctor', 'Department created', `${data.name} added (${data.floor || 'Main Block'})`);
      addToast(`Department ${data.name} added.`, 'success');
    },
    [departments, pushActivity, addToast]
  );

  const updateDepartment = useCallback(
    (id, updates) => {
      setDepartments((prev) =>
        prev.map((d) =>
          d.id === id
            ? {
                ...d,
                ...updates,
                bedsAllocated: updates.bedsAllocated !== undefined ? Number(updates.bedsAllocated) : d.bedsAllocated,
              }
            : d
        )
      );
      addToast('Department updated successfully.', 'success', 'Department Updated');
    },
    [addToast]
  );

  const toggleDepartment = useCallback(
    (id) => {
      setDepartments((prev) => prev.map((d) => (d.id === id ? { ...d, active: !d.active } : d)));
      addToast('Department status updated.', 'info');
    },
    [addToast]
  );

  // --- Staff Management ---
  const addStaff = useCallback(
    (data) => {
      const id = generateNextId('STF', staff, 301);
      const next = {
        ...data,
        id,
        employeeCode: data.employeeCode || `MN-ST-${300 + staff.length + 1}`,
        joinDate: data.joinDate || dayjs().format('YYYY-MM-DD'),
        status: data.status || 'On Duty',
      };
      setStaff((prev) => [next, ...prev]);
      pushActivity('doctor', 'Staff onboarded', `${next.name} (${next.designation}) assigned to ${next.department}`);
      addToast(`${next.name} added to hospital staff.`, 'success', 'Staff Added');
      return next;
    },
    [staff, pushActivity, addToast]
  );

  const updateStaff = useCallback(
    (id, updates) => {
      setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
      addToast('Staff record updated.', 'success', 'Staff Updated');
    },
    [addToast]
  );

  const deleteStaff = useCallback(
    (id) => {
      const target = staff.find((s) => s.id === id);
      setStaff((prev) => prev.filter((s) => s.id !== id));
      addToast(`${target?.name || id} removed from staff directory.`, 'info', 'Staff Removed');
    },
    [staff, addToast]
  );

  // --- Enterprise Identity & Access Management (IAM & RBAC) ---
  const pushIamAudit = useCallback(
    ({
      activity,
      category = 'Roles & Permissions',
      affectedAccount = 'System Policy',
      affectedId = '',
      status = 'Success',
      details = '',
      user = 'Dr. Venkatesh Natarajan',
      userRole = 'Administrator',
    }) => {
      const evtId = `EVT-${9013 + iamAuditLogs.length}`;
      const entry = {
        id: evtId,
        user,
        userRole,
        category,
        activity,
        affectedAccount,
        affectedId,
        timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        date: dayjs().format('YYYY-MM-DD'),
        status,
        details,
      };
      setIamAuditLogs((prev) => [entry, ...prev]);
      return entry;
    },
    [iamAuditLogs.length]
  );

  const hasPermission = useCallback(
    (roleName, moduleKey, action = 'view') => {
      if (!moduleKey) return true;
      const canonical = normalizeRoleName(roleName, roles);
      if (canonical === 'Administrator' && moduleKey === 'usersRoles' && (action === 'view' || action === 'manage')) {
        return true;
      }
      const roleObj = roles.find((r) => r.name === canonical);
      if (!roleObj) return true;
      return Boolean(roleObj.permissions?.[moduleKey]?.[action]);
    },
    [roles]
  );

  const addUserAccount = useCallback(
    (data) => {
      const id = generateNextId('USR', userAccounts, 101);
      const isInvite = data.onboardingMode === 'invite' || data.status === 'Pending Invitation';
      const hydrated = hydrateUserRecord(
        {
          ...data,
          id,
          createdAt: dayjs().format('YYYY-MM-DD'),
          status: isInvite ? 'Pending Invitation' : data.status || 'Active',
          mfaEnabled: Boolean(data.mfaEnabled),
          passwordResetRequired: Boolean(data.passwordResetRequired ?? true),
          lastLogin: isInvite ? 'Invitation Pending' : 'Just provisioned',
        },
        roles
      );
      setUserAccounts((prev) => [hydrated, ...prev]);
      if (isInvite) {
        const invId = `INV-${306 + userInvitations.length}`;
        setUserInvitations((prev) => [
          {
            id: invId,
            name: hydrated.name,
            email: hydrated.email,
            role: hydrated.role,
            department: hydrated.department,
            invitedBy: 'Dr. Venkatesh Natarajan',
            sentAt: dayjs().format('YYYY-MM-DD'),
            expiresAt: dayjs().add(7, 'day').format('YYYY-MM-DD'),
            status: 'Pending',
          },
          ...prev,
        ]);
      }
      pushIamAudit({
        category: 'User Provisioning',
        activity: isInvite ? 'Account Invited' : 'Account Provisioned',
        affectedAccount: `${hydrated.name} (${hydrated.id})`,
        affectedId: hydrated.id,
        status: 'Success',
        details: `${hydrated.role} access scoped to ${hydrated.departmentScope} (${hydrated.mfaEnabled ? '2FA Required' : '2FA Pending'}).`,
      });
      pushActivity('patient', 'User account created', `${hydrated.name} provisioned with ${hydrated.role} access`);
      addToast(`Account created for ${hydrated.name}.`, 'success', 'User Provisioned');
      return hydrated;
    },
    [userAccounts, userInvitations.length, roles, pushIamAudit, pushActivity, addToast]
  );

  const updateUserAccount = useCallback(
    (id, updates) => {
      const current = userAccounts.find((u) => u.id === id);
      if (!current) return;
      const next = hydrateUserRecord({ ...current, ...updates }, roles);
      setUserAccounts((prev) => prev.map((u) => (u.id === id ? next : u)));

      if (updates.role && updates.role !== current.role) {
        pushIamAudit({
          category: 'Roles & Permissions',
          activity: 'Role Modified',
          affectedAccount: `${next.name} (${id})`,
          affectedId: id,
          status: 'Success',
          details: `Changed role from ${current.role} to ${next.role}.`,
        });
      } else if (typeof updates.mfaEnabled === 'boolean' && updates.mfaEnabled !== current.mfaEnabled) {
        pushIamAudit({
          category: 'Password & 2FA',
          activity: updates.mfaEnabled ? '2FA Enabled' : '2FA Disabled',
          affectedAccount: `${next.name} (${id})`,
          affectedId: id,
          status: updates.mfaEnabled ? 'Success' : 'Warning',
          details: `Two-factor authentication ${updates.mfaEnabled ? 'enabled' : 'disabled'} by administrator.`,
        });
      } else if (updates.status && updates.status !== current.status) {
        pushIamAudit({
          category: 'Security & Suspension',
          activity: `Account ${updates.status}`,
          affectedAccount: `${next.name} (${id})`,
          affectedId: id,
          status: updates.status === 'Suspended' || updates.status === 'Deactivated' ? 'Warning' : 'Success',
          details: `Status updated from ${current.status} to ${updates.status}.`,
        });
      } else {
        pushIamAudit({
          category: 'User Management',
          activity: 'Account Edited',
          affectedAccount: `${next.name} (${id})`,
          affectedId: id,
          status: 'Success',
          details: `Updated profile/assignment metadata (${next.department}).`,
        });
      }
      addToast(`Updated account for ${next.name}.`, 'success');
    },
    [userAccounts, roles, pushIamAudit, addToast]
  );

  const toggleUserAccountStatus = useCallback(
    (id, targetStatus = null) => {
      const target = userAccounts.find((u) => u.id === id);
      if (!target) return;
      const nextStatus =
        targetStatus || (target.status === 'Active' ? 'Suspended' : 'Active');
      updateUserAccount(id, { status: nextStatus });
    },
    [userAccounts, updateUserAccount]
  );

  const resetUserPassword = useCallback(
    (id, forceReset = true) => {
      const target = userAccounts.find((u) => u.id === id);
      if (!target) return;
      setUserAccounts((prev) =>
        prev.map((u) =>
          u.id === id
            ? { ...u, passwordResetRequired: forceReset, failedLoginAttempts: 0 }
            : u
        )
      );
      pushIamAudit({
        category: 'Password & 2FA',
        activity: 'Password Reset Requested',
        affectedAccount: `${target.name} (${id})`,
        affectedId: id,
        status: 'Success',
        details: `One-time credential reset dispatched to ${target.email}.`,
      });
      addToast(`Password reset triggered for ${target.name}.`, 'success', 'Security Reset');
    },
    [userAccounts, pushIamAudit, addToast]
  );

  const deleteUserAccount = useCallback(
    (id) => {
      const target = userAccounts.find((u) => u.id === id);
      if (!target) return;
      setUserAccounts((prev) => prev.filter((u) => u.id !== id));
      pushIamAudit({
        category: 'User Management',
        activity: 'Account Deleted',
        affectedAccount: `${target.name} (${id})`,
        affectedId: id,
        status: 'Warning',
        details: `Removed ${target.role} account (${target.email}) from MedNexus IAM directory.`,
      });
      addToast(`${target.name} removed from directory.`, 'info', 'Account Deleted');
    },
    [userAccounts, pushIamAudit, addToast]
  );

  const bulkUpdateUsers = useCallback(
    (ids = [], action, value = '') => {
      if (!ids.length) return { updated: 0, skipped: 0 };
      let updated = 0;
      let skipped = 0;
      setUserAccounts((prev) =>
        prev.map((u) => {
          if (!ids.includes(u.id)) return u;
          if (action === 'suspend' && u.id === 'USR-101') {
            skipped += 1;
            return u;
          }
          updated += 1;
          if (action === 'role') return hydrateUserRecord({ ...u, role: value }, roles);
          if (action === 'department') return { ...u, department: value, departmentScope: value };
          if (action === 'suspend') return { ...u, status: 'Suspended' };
          if (action === 'reactivate') return { ...u, status: 'Active', failedLoginAttempts: 0 };
          if (action === 'enable-2fa') return { ...u, mfaEnabled: true };
          return u;
        })
      );
      pushIamAudit({
        category: 'Bulk Administration',
        activity: `Bulk ${action}`,
        affectedAccount: `${ids.length} selected account(s)`,
        affectedId: ids.join(', '),
        status: action === 'suspend' ? 'Warning' : 'Success',
        details: `Applied bulk action "${action}"${value ? ` (${value})` : ''} across selected seats.`,
      });
      addToast(`Bulk operation completed for selected user(s).`, 'success', 'Bulk IAM Update');
      return { updated, skipped };
    },
    [roles, pushIamAudit, addToast]
  );

  const createRole = useCallback(
    ({ name, description, departmentScope, permissions }) => {
      const id = `ROLE-CUST-${Date.now().toString().slice(-4)}`;
      const todayIso = dayjs().format('YYYY-MM-DD');
      const next = {
        id,
        name: String(name || 'Custom Role').trim(),
        legacyAliases: [],
        description: description || 'Custom hospital operational role',
        departmentScope: departmentScope || 'Assigned Department',
        isSystemRole: false,
        createdAt: todayIso,
        updatedAt: todayIso,
        permissions: permissions || buildPermissionsFromRules({ dashboard: ['view'] }),
      };
      setRoles((prev) => [...prev, next]);
      pushIamAudit({
        category: 'Roles & Permissions',
        activity: 'Custom Role Created',
        affectedAccount: `${next.name} (${next.id})`,
        affectedId: next.id,
        status: 'Success',
        details: `Defined new RBAC role scoped to ${next.departmentScope}.`,
      });
      addToast(`Role "${next.name}" created.`, 'success', 'Role Added');
      return next;
    },
    [pushIamAudit, addToast]
  );

  const updateRole = useCallback(
    (roleId, updates) => {
      const target = roles.find((r) => r.id === roleId || r.name === roleId);
      if (!target) return;
      const safeUpdates = { ...updates };
      if (target.isSystemRole) delete safeUpdates.name;
      setRoles((prev) =>
        prev.map((r) =>
          r.id === target.id
            ? { ...r, ...safeUpdates, updatedAt: dayjs().format('YYYY-MM-DD') }
            : r
        )
      );
      pushIamAudit({
        category: 'Roles & Permissions',
        activity: 'Role Modified',
        affectedAccount: `${safeUpdates.name || target.name} (${target.id})`,
        affectedId: target.id,
        status: 'Success',
        details: `Updated role definition and departmental scope.`,
      });
      addToast(`Role "${safeUpdates.name || target.name}" updated.`, 'success');
    },
    [roles, pushIamAudit, addToast]
  );

  const duplicateRole = useCallback(
    (roleId) => {
      const source = roles.find((r) => r.id === roleId || r.name === roleId);
      if (!source) return null;
      return createRole({
        name: `${source.name} (Copy)`,
        description: source.description,
        departmentScope: source.departmentScope,
        permissions: JSON.parse(JSON.stringify(source.permissions || {})),
      });
    },
    [roles, createRole]
  );

  const deleteRole = useCallback(
    (roleId) => {
      const target = roles.find((r) => r.id === roleId);
      if (!target || target.isSystemRole) {
        addToast('Protected system roles cannot be deleted.', 'error', 'Role Protected');
        return false;
      }
      const inUse = userAccounts.some((u) => u.role === target.name);
      if (inUse) {
        addToast(`Cannot delete "${target.name}" while users are assigned to it.`, 'error', 'Role In Use');
        return false;
      }
      setRoles((prev) => prev.filter((r) => r.id !== roleId));
      pushIamAudit({
        category: 'Roles & Permissions',
        activity: 'Custom Role Deleted',
        affectedAccount: `${target.name} (${target.id})`,
        affectedId: target.id,
        status: 'Warning',
        details: `Removed unused custom role from RBAC registry.`,
      });
      addToast(`Deleted role "${target.name}".`, 'info');
      return true;
    },
    [roles, userAccounts, pushIamAudit, addToast]
  );

  const updateRolePermissions = useCallback(
    (roleNameOrId, nextPermissions) => {
      const target = roles.find((r) => r.id === roleNameOrId || r.name === roleNameOrId);
      if (!target) return;
      const lockedPerms = JSON.parse(JSON.stringify(nextPermissions));
      if (target.name === 'Administrator') {
        lockedPerms.usersRoles = {
          ...(lockedPerms.usersRoles || {}),
          view: true,
          manage: true,
        };
      }
      setRoles((prev) =>
        prev.map((r) =>
          r.id === target.id
            ? { ...r, permissions: lockedPerms, updatedAt: dayjs().format('YYYY-MM-DD') }
            : r
        )
      );
      pushIamAudit({
        category: 'Roles & Permissions',
        activity: 'Permissions Modified',
        affectedAccount: `${target.name} (${target.id})`,
        affectedId: target.id,
        status: 'Success',
        details: `Updated module action grants for ${target.name} across live portal controls.`,
      });
      addToast(`Saved RBAC permissions for ${target.name}.`, 'success', 'Policy Enforced');
    },
    [roles, pushIamAudit, addToast]
  );

  const applyPermissionTemplate = useCallback(
    (roleNameOrId, templateId) => {
      const tpl = PERMISSION_TEMPLATES.find((t) => t.id === templateId);
      if (!tpl) return;
      updateRolePermissions(roleNameOrId, buildPermissionsFromRules(tpl.rules));
    },
    [updateRolePermissions]
  );

  const restoreDefaultPermissions = useCallback(
    (roleNameOrId) => {
      const def = DEFAULT_HOSPITAL_ROLES.find(
        (r) => r.id === roleNameOrId || r.name === roleNameOrId
      );
      if (!def) return;
      updateRolePermissions(roleNameOrId, JSON.parse(JSON.stringify(def.permissions)));
    },
    [updateRolePermissions]
  );

  const toggleRolePermission = useCallback(
    (roleName, permKey) => {
      const moduleMap = {
        viewPatients: 'patients',
        clinicalRecords: 'medicalRecords',
        manageAppointments: 'appointments',
        bedAllocation: 'bedsWards',
        pharmacyOps: 'pharmacy',
        labOps: 'laboratory',
        billingFinance: 'billingFinance',
        userAccessControl: 'usersRoles',
        systemSettings: 'settings',
      };
      const modKey = moduleMap[permKey] || permKey;
      const target = roles.find((r) => r.name === roleName);
      if (!target) return;
      const next = JSON.parse(JSON.stringify(target.permissions));
      if (next[modKey]) {
        next[modKey].view = !next[modKey].view;
      }
      updateRolePermissions(target.id, next);
    },
    [roles, updateRolePermissions]
  );

  const sendUserInvitation = useCallback(
    ({ name, email, role, department }) => {
      const invId = `INV-${306 + userInvitations.length}`;
      const inv = {
        id: invId,
        name: String(name || '').trim(),
        email: String(email || '').trim(),
        role: normalizeRoleName(role, roles),
        department: department || 'Hospital Administration',
        invitedBy: 'Dr. Venkatesh Natarajan',
        sentAt: dayjs().format('YYYY-MM-DD'),
        expiresAt: dayjs().add(7, 'day').format('YYYY-MM-DD'),
        status: 'Pending',
      };
      setUserInvitations((prev) => [inv, ...prev]);
      pushIamAudit({
        category: 'User Provisioning',
        activity: 'Invitation Dispatched',
        affectedAccount: `${inv.name} (${inv.id})`,
        affectedId: inv.id,
        status: 'Success',
        details: `Sent onboarding invite to ${inv.email} for ${inv.role} role.`,
      });
      addToast(`Invitation ${invId} sent to ${inv.email}.`, 'success', 'Invitation Sent');
      return inv;
    },
    [userInvitations.length, roles, pushIamAudit, addToast]
  );

  const resendUserInvitation = useCallback(
    (invId) => {
      const inv = userInvitations.find((i) => i.id === invId);
      if (!inv) return;
      setUserInvitations((prev) =>
        prev.map((i) =>
          i.id === invId
            ? {
                ...i,
                status: 'Pending',
                sentAt: dayjs().format('YYYY-MM-DD'),
                expiresAt: dayjs().add(7, 'day').format('YYYY-MM-DD'),
              }
            : i
        )
      );
      pushIamAudit({
        category: 'User Provisioning',
        activity: 'Invitation Resent',
        affectedAccount: `${inv.name} (${invId})`,
        affectedId: invId,
        status: 'Success',
        details: `Renewed 7-day onboarding link for ${inv.email}.`,
      });
      addToast(`Resent invitation to ${inv.email}.`, 'info');
    },
    [userInvitations, pushIamAudit, addToast]
  );

  const cancelUserInvitation = useCallback(
    (invId) => {
      const inv = userInvitations.find((i) => i.id === invId);
      if (!inv) return;
      setUserInvitations((prev) =>
        prev.map((i) => (i.id === invId ? { ...i, status: 'Cancelled' } : i))
      );
      pushIamAudit({
        category: 'Security & Suspension',
        activity: 'Invitation Cancelled',
        affectedAccount: `${inv.name} (${invId})`,
        affectedId: invId,
        status: 'Warning',
        details: `Revoked pending onboarding token for ${inv.email}.`,
      });
      addToast(`Invitation ${invId} cancelled.`, 'info');
    },
    [userInvitations, pushIamAudit, addToast]
  );

  const acceptUserInvitation = useCallback(
    (invId) => {
      const inv = userInvitations.find((i) => i.id === invId);
      if (!inv || inv.status !== 'Pending') return;
      setUserInvitations((prev) =>
        prev.map((i) => (i.id === invId ? { ...i, status: 'Accepted' } : i))
      );
      const existing = userAccounts.find(
        (u) => u.email.toLowerCase() === inv.email.toLowerCase()
      );
      if (existing) {
        updateUserAccount(existing.id, { status: 'Active', lastLogin: 'Just activated' });
      } else {
        addUserAccount({
          name: inv.name,
          email: inv.email,
          role: inv.role,
          department: inv.department,
          status: 'Active',
          mfaEnabled: true,
          passwordResetRequired: false,
        });
      }
    },
    [userInvitations, userAccounts, updateUserAccount, addUserAccount]
  );

  // --- Announcements & Notification Read State ---
  const createAnnouncement = useCallback(
    (data) => {
      const id = `ANN-${Date.now().toString().slice(-4)}`;
      const next = {
        ...data,
        id,
        createdAt: dayjs().format('YYYY-MM-DD'),
        createdBy: data.createdBy || 'Dr. Venkatesh Natarajan',
      };
      setAnnouncements((prev) => [next, ...prev]);
      pushActivity('appointment', 'Announcement published', `${next.title} (${next.audience})`);
      addToast('Hospital announcement published.', 'success', 'Broadcast Sent');
      return next;
    },
    [pushActivity, addToast]
  );

  const dismissAnnouncement = useCallback(
    (id) => {
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      addToast('Announcement archived.', 'info');
    },
    [addToast]
  );

  const markNotificationRead = useCallback((id) => {
    setReadNotifications((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  // --- Derived Alerts / Notifications ---
  const notifications = useMemo(() => {
    const list = [];
    const lowOrOutMeds = medicines.filter((m) => {
      const st = computeMedicineStockStatus(m);
      return st === 'Out of Stock' || st === 'Low Stock';
    });
    if (lowOrOutMeds.length > 0 && settings.notifications.lowStockAlerts) {
      list.push({
        id: 'notif-low-stock',
        title: `${lowOrOutMeds.length} medicines need restocking`,
        description: `${lowOrOutMeds.slice(0, 2).map((m) => m.name).join(', ')}`,
        category: 'Pharmacy',
        link: '/pharmacy',
        severity: 'warning',
      });
    }
    const readyDischarges = admissions.filter((a) => a.status === 'Ready for Discharge');
    if (readyDischarges.length > 0) {
      list.push({
        id: 'notif-discharge-ready',
        title: `${readyDischarges.length} patients ready for discharge`,
        description: 'Complete discharge summary to release beds',
        category: 'IP Management',
        link: '/ip-management',
        severity: 'info',
      });
    }
    const pendingLabs = labRequests.filter((l) => l.testStatus !== 'Completed');
    if (pendingLabs.length > 0) {
      list.push({
        id: 'notif-labs-pending',
        title: `${pendingLabs.length} lab tests in progress`,
        description: 'Pending sample processing & result entry',
        category: 'Laboratory',
        link: '/laboratory',
        severity: 'info',
      });
    }
    const pendingInvoices = invoices.filter((i) => i.paymentStatus !== 'Paid');
    if (pendingInvoices.length > 0) {
      list.push({
        id: 'notif-billing-due',
        title: `${pendingInvoices.length} pending/partial invoices`,
        description: 'Follow up on outstanding patient balances',
        category: 'Billing',
        link: '/billing',
        severity: 'warning',
      });
    }
    return list;
  }, [medicines, admissions, labRequests, invoices, settings.notifications.lowStockAlerts]);

  const markAllNotificationsRead = useCallback(
    (targetIds) => {
      const ids =
        Array.isArray(targetIds) && targetIds.length > 0
          ? targetIds
          : notifications.map((n) => n.id);
      setReadNotifications((prev) => Array.from(new Set([...prev, ...ids])));
    },
    [notifications]
  );

  const addHealthMeasurement = useCallback(
    (data) => {
      const id = generateNextId('VIT', healthMeasurements, 101);
      const entry = {
        ...data,
        id,
        date: data.date || dayjs().format('YYYY-MM-DD'),
        source: data.source || 'Patient Demo Entry',
        recordedBy: data.recordedBy || 'Self-Reported (Demo)',
      };
      setHealthMeasurements((prev) => [...prev, entry]);
      addToast('Health measurement added to demonstration log.', 'success', 'Vitals Logged');
      return entry;
    },
    [healthMeasurements, addToast]
  );

  // --- Lookup Helpers ---
  const getPatientById = useCallback((id) => patients.find((p) => p.id === id), [patients]);
  const getDoctorById = useCallback((id) => doctors.find((d) => d.id === id), [doctors]);
  const getBedById = useCallback((id) => beds.find((b) => b.id === id), [beds]);

  const createAdmissionRequest = useCallback(
    (data) => {
      const id = generateNextId('REQ', admissionRequests, 201);
      const nextReq = {
        ...data,
        id,
        requestedAt: dayjs().toISOString(),
        status: 'Pending Bed',
      };
      setAdmissionRequests((prev) => [nextReq, ...prev]);
      const pat = patients.find((p) => p.id === data.patientId);
      pushActivity(
        'admission',
        'IP admission requested',
        `${pat?.fullName || data.patientId} queued for ${data.preferredWard}`
      );
      addToast(`Admission request ${id} added to coordination queue.`, 'info', 'Request Logged');
      return nextReq;
    },
    [admissionRequests, patients, pushActivity, addToast]
  );

  const allocateAdmissionRequest = useCallback(
    (requestId, bedId, extra = {}) => {
      const req = admissionRequests.find((r) => r.id === requestId);
      if (!req) return null;
      const created = admitPatient({
        patientId: req.patientId,
        doctorId: req.doctorId,
        department: req.department,
        bedId,
        admissionReason: extra.admissionReason || req.reason,
        diagnosis: extra.diagnosis || req.diagnosis,
        expectedDischargeDate:
          extra.expectedDischargeDate || dayjs().add(3, 'day').format('YYYY-MM-DD'),
        notes: extra.notes || `Coordinated from request ${req.id}`,
      });
      if (!created) return null;
      setAdmissionRequests((prev) =>
        prev.map((r) =>
          r.id === requestId ? { ...r, status: 'Allocated', admissionId: created.id } : r
        )
      );
      return created;
    },
    [admissionRequests, admitPatient]
  );

  const value = {
    settings,
    departments,
    patients,
    doctors,
    beds,
    admissions,
    admissionRequests,
    appointments,
    opVisits,
    medicines,
    labRequests,
    invoices,
    prescriptions,
    referrals,
    activities,
    healthMeasurements,
    procedures,
    toasts,
    notifications,
    readNotifications,
    addToast,
    removeToast,
    markAllNotificationsRead,
    addHealthMeasurement,
    getPatientById,
    getDoctorById,
    getBedById,
    addPatient,
    updatePatient,
    deletePatient,
    addDoctor,
    updateDoctor,
    deleteDoctor,
    isSlotBooked,
    bookAppointment,
    updateAppointment,
    updateAppointmentStatus,
    updateAppointmentCheckIn,
    updateAppointmentNotes,
    saveConsultationEncounter,
    createReferral,
    updateReferralStatus,
    addPrescription,
    updatePrescriptionStatus,
    registerOPVisit,
    updateOPVisit,
    billOPVisit,
    admitPatient,
    createAdmissionRequest,
    allocateAdmissionRequest,
    transferPatientBed,
    completeBedTransfer,
    updateAdmission,
    dischargePatient,
    updateBedStatus,
    wards,
    addWard,
    updateWard,
    deleteWard,
    addBed,
    updateBed,
    deleteBed,
    allocateBedToAdmission,
    cleaningTasks,
    createCleaningTask,
    updateCleaningTaskStatus,
    maintenanceRequests,
    reportMaintenanceRequest,
    updateMaintenanceRequestStatus,
    bedTransfers,
    allocationHistory,
    bedAuditLogs,
    syncBedChargesToInvoice,
    createInvoice,
    updateInvoice,
    cancelInvoice,
    recordPayment,
    recordAdvancePayment,
    verifyTransaction,
    markTransactionFailed,
    deleteInvoice,
    paymentTransactions,
    insuranceProviders,
    insuranceClaims,
    createInsuranceClaim,
    updateInsuranceClaimStatus,
    expenses,
    addExpense,
    updateExpense,
    approveExpense,
    markExpensePaid,
    deleteExpense,
    refunds,
    requestRefund,
    processRefund,
    serviceCatalog,
    addServiceCatalogItem,
    updateServiceCatalogItem,
    taxConfig,
    updateTaxConfig,
    paymentFollowUps,
    logPaymentFollowUp,
    financeAuditLogs,
    addMedicine,
    updateMedicine,
    adjustMedicineStock,
    deleteMedicine,
    createLabRequest,
    updateLabRequest,
    billLabRequest,
    verifyPrescription,
    dispensePrescription,
    deleteLabRequest,
    updateSettings,
    addDepartment,
    updateDepartment,
    toggleDepartment,
    staff,
    addStaff,
    updateStaff,
    deleteStaff,
    suppliers,
    pharmacyTransactions,
    purchaseOrders,
    addSupplier,
    createPurchaseOrder,
    receivePurchaseOrder,
    userAccounts,
    roles,
    rolePermissions,
    userInvitations,
    iamAuditLogs,
    hasPermission,
    addUserAccount,
    updateUserAccount,
    toggleUserAccountStatus,
    resetUserPassword,
    deleteUserAccount,
    bulkUpdateUsers,
    createRole,
    updateRole,
    duplicateRole,
    deleteRole,
    updateRolePermissions,
    applyPermissionTemplate,
    restoreDefaultPermissions,
    toggleRolePermission,
    sendUserInvitation,
    resendUserInvitation,
    cancelUserInvitation,
    acceptUserInvitation,
    pushIamAudit,
    announcements,
    createAnnouncement,
    dismissAnnouncement,
    markNotificationRead,
    clinicalAlerts,
    escalationPolicy,
    setEscalationPolicy,
    escalationThresholdMinutes,
    setEscalationThresholdMinutes,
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
  };

  return <HospitalContext.Provider value={value}>{children}</HospitalContext.Provider>;
}

export function useHospital() {
  const ctx = useContext(HospitalContext);
  if (!ctx) throw new Error('useHospital must be used within HospitalProvider');
  return ctx;
}

