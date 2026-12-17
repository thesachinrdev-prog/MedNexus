import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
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
  INITIAL_INVOICES,
  INITIAL_PRESCRIPTIONS,
  INITIAL_ACTIVITIES,
  INITIAL_HEALTH_MEASUREMENTS,
  INITIAL_PROCEDURES,
  INITIAL_STAFF,
  INITIAL_SUPPLIERS,
  INITIAL_PHARMACY_TRANSACTIONS,
  INITIAL_USER_ACCOUNTS,
  INITIAL_ROLE_PERMISSIONS,
  INITIAL_ANNOUNCEMENTS,
} from '../data/mockData';
import {
  calculateInvoiceTotals,
  computeMedicineStockStatus,
  generateNextId,
} from '../utils/formatters';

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
  const [settings, setSettings] = useState(INITIAL_HOSPITAL_SETTINGS);
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [doctors, setDoctors] = useState(INITIAL_DOCTORS);
  const [beds, setBeds] = useState(INITIAL_BEDS);
  const [admissions, setAdmissions] = useState(INITIAL_ADMISSIONS);
  const [admissionRequests, setAdmissionRequests] = useState(INITIAL_ADMISSION_REQUESTS);
  const [appointments, setAppointments] = useState(() =>
    hydrateInitialAppointments(INITIAL_APPOINTMENTS)
  );
  const [opVisits, setOpVisits] = useState(INITIAL_OP_VISITS);
  const [medicines, setMedicines] = useState(INITIAL_MEDICINES);
  const [labRequests, setLabRequests] = useState(INITIAL_LAB_REQUESTS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [prescriptions, setPrescriptions] = useState(INITIAL_PRESCRIPTIONS);
  const [referrals, setReferrals] = useState(INITIAL_REFERRALS);
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);
  const [healthMeasurements, setHealthMeasurements] = useState(INITIAL_HEALTH_MEASUREMENTS);
  const [procedures] = useState(INITIAL_PROCEDURES);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [suppliers, setSuppliers] = useState(INITIAL_SUPPLIERS);
  const [pharmacyTransactions, setPharmacyTransactions] = useState(INITIAL_PHARMACY_TRANSACTIONS);
  const [userAccounts, setUserAccounts] = useState(INITIAL_USER_ACCOUNTS);
  const [rolePermissions, setRolePermissions] = useState(INITIAL_ROLE_PERMISSIONS);
  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);
  const [toasts, setToasts] = useState([]);
  const [readNotifications, setReadNotifications] = useState([]);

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
      addToast(`Prescription ${id} issued for ${pat?.fullName || data.patientId}.`, 'success', 'Rx Created');
      return newRx;
    },
    [prescriptions, patients, pushActivity, addToast]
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
      const newVisit = {
        ...data,
        id,
        opNumber,
        visitDate: data.visitDate || dayjs().format('YYYY-MM-DD'),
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

  // --- IP Admissions & Synchronized Bed Management ---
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

      const id = generateNextId('ADM', admissions, 3001);
      const newAdmission = {
        ...data,
        id,
        ward: selectedBed.ward,
        roomNumber: selectedBed.roomNumber,
        bedNumber: selectedBed.bedNumber,
        admissionDate: data.admissionDate || dayjs().format('YYYY-MM-DD'),
        status: data.status || 'Admitted',
      };

      setAdmissions((prev) => [newAdmission, ...prev]);
      setBeds((prev) =>
        prev.map((b) =>
          b.id === selectedBed.id
            ? { ...b, status: 'Occupied', assignedPatientId: data.patientId, admissionId: id }
            : b
        )
      );
      setPatients((prev) =>
        prev.map((p) => (p.id === data.patientId ? { ...p, status: 'Admitted' } : p))
      );

      const pat = patients.find((p) => p.id === data.patientId);
      pushActivity(
        'admission',
        'Patient admitted',
        `${pat?.fullName || data.patientId} admitted to ${selectedBed.ward} (${selectedBed.bedNumber})`
      );
      addToast(`Admission ${id} created & Bed ${selectedBed.bedNumber} allocated.`, 'success', 'Patient Admitted');
      return newAdmission;
    },
    [admissions, beds, patients, pushActivity, addToast]
  );

  const transferPatientBed = useCallback(
    (admissionId, targetBedId) => {
      const adm = admissions.find((a) => a.id === admissionId);
      const targetBed = beds.find((b) => b.id === targetBedId);
      if (!adm || !targetBed) return false;
      if (targetBed.status !== 'Available' && targetBed.status !== 'Reserved') {
        addToast('Target bed is currently unavailable.', 'error', 'Transfer Failed');
        return false;
      }

      setBeds((prev) =>
        prev.map((b) => {
          if (b.id === adm.bedId) {
            return { ...b, status: 'Available', assignedPatientId: null, admissionId: null };
          }
          if (b.id === targetBedId) {
            return { ...b, status: 'Occupied', assignedPatientId: adm.patientId, admissionId: adm.id };
          }
          return b;
        })
      );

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

      addToast(`Patient transferred to ${targetBed.ward} (${targetBed.bedNumber}).`, 'success', 'Ward Transfer');
      return true;
    },
    [admissions, beds, addToast]
  );

  const updateAdmission = useCallback(
    (id, updates) => {
      setAdmissions((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
      addToast(`Admission ${id} details updated.`, 'success');
    },
    [addToast]
  );

  const dischargePatient = useCallback(
    (admissionId) => {
      const adm = admissions.find((a) => a.id === admissionId);
      if (!adm) return;
      const dischargeDate = dayjs().format('YYYY-MM-DD');

      setAdmissions((prev) =>
        prev.map((a) =>
          a.id === admissionId
            ? { ...a, status: 'Discharged', actualDischargeDate: dischargeDate, bedId: null }
            : a
        )
      );

      if (adm.bedId) {
        setBeds((prev) =>
          prev.map((b) =>
            b.id === adm.bedId ? { ...b, status: 'Available', assignedPatientId: null, admissionId: null } : b
          )
        );
      }

      setPatients((prev) =>
        prev.map((p) => (p.id === adm.patientId ? { ...p, status: 'Discharged' } : p))
      );

      const pat = patients.find((p) => p.id === adm.patientId);
      pushActivity(
        'discharge',
        'Patient discharged',
        `${pat?.fullName || adm.patientId} discharged · Bed ${adm.bedNumber} released`
      );
      addToast(`Patient discharged and Bed ${adm.bedNumber} released.`, 'success', 'Discharge Complete');
    },
    [admissions, patients, pushActivity, addToast]
  );

  const updateBedStatus = useCallback(
    (bedId, status) => {
      const bed = beds.find((b) => b.id === bedId);
      if (!bed) return;
      if (bed.status === 'Occupied' && status !== 'Occupied' && bed.admissionId) {
        // Release bed cleanly from admission if administrator manually releases
        setAdmissions((prev) =>
          prev.map((a) => (a.id === bed.admissionId ? { ...a, bedId: null, bedNumber: 'Unassigned' } : a))
        );
      }
      setBeds((prev) =>
        prev.map((b) =>
          b.id === bedId
            ? {
                ...b,
                status,
                assignedPatientId: status === 'Occupied' ? b.assignedPatientId : null,
                admissionId: status === 'Occupied' ? b.admissionId : null,
              }
            : b
        )
      );
      addToast(`Bed ${bed.bedNumber} status updated to ${status}.`, 'info', 'Bed Updated');
    },
    [beds, addToast]
  );

  // --- Billing & Payments ---
  const createInvoice = useCallback(
    (data) => {
      const id = generateNextId('INV', invoices, 8001);
      const { totalAmount } = calculateInvoiceTotals(data.items, data.taxPercent, data.discount);
      const paidAmount = Math.min(totalAmount, Number(data.paidAmount) || 0);
      const paymentStatus =
        paidAmount >= totalAmount && totalAmount > 0
          ? 'Paid'
          : paidAmount > 0
          ? 'Partially Paid'
          : 'Pending';

      const newInvoice = {
        ...data,
        id,
        invoiceDate: data.invoiceDate || dayjs().format('YYYY-MM-DD'),
        totalAmount,
        paidAmount,
        paymentStatus,
      };
      setInvoices((prev) => [newInvoice, ...prev]);
      const pat = patients.find((p) => p.id === data.patientId);
      pushActivity(
        'payment',
        'Invoice generated',
        `${id} created for ${pat?.fullName || data.patientId} (₹${totalAmount.toLocaleString('en-IN')})`
      );
      addToast(`Invoice ${id} created successfully.`, 'success', 'Invoice Generated');
      return newInvoice;
    },
    [invoices, patients, pushActivity, addToast]
  );

  const updateInvoice = useCallback(
    (id, data) => {
      const { totalAmount } = calculateInvoiceTotals(data.items, data.taxPercent, data.discount);
      const paidAmount = Math.min(totalAmount, Number(data.paidAmount) || 0);
      const paymentStatus =
        paidAmount >= totalAmount && totalAmount > 0
          ? 'Paid'
          : paidAmount > 0
          ? 'Partially Paid'
          : 'Pending';

      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === id ? { ...inv, ...data, totalAmount, paidAmount, paymentStatus } : inv
        )
      );
      addToast(`Invoice ${id} updated.`, 'success');
    },
    [addToast]
  );

  const recordPayment = useCallback(
    (id, amountToPay, paymentMethod) => {
      const inv = invoices.find((i) => i.id === id);
      if (!inv) return;
      const numericAmount = Number(amountToPay);
      if (!numericAmount || numericAmount <= 0) {
        addToast('Please enter a valid payment amount greater than ₹0.', 'error', 'Invalid Amount');
        return;
      }
      const newPaid = Math.min(inv.totalAmount, (Number(inv.paidAmount) || 0) + numericAmount);
      const paymentStatus = newPaid >= inv.totalAmount ? 'Paid' : newPaid > 0 ? 'Partially Paid' : 'Pending';
      setInvoices((prev) =>
        prev.map((i) =>
          i.id === id
            ? { ...i, paidAmount: newPaid, paymentStatus, paymentMethod: paymentMethod || i.paymentMethod }
            : i
        )
      );
      const pat = patients.find((p) => p.id === inv.patientId);
      pushActivity(
        'payment',
        'Payment received',
        `₹${numericAmount.toLocaleString('en-IN')} via ${paymentMethod} for ${id} (${pat?.fullName || ''})`
      );
      addToast(`Payment of ₹${numericAmount.toLocaleString('en-IN')} recorded for ${id}.`, 'success', 'Payment Recorded');
    },
    [invoices, patients, pushActivity, addToast]
  );

  const deleteInvoice = useCallback(
    (id) => {
      setInvoices((prev) => prev.filter((i) => i.id !== id));
      addToast(`Invoice ${id} deleted.`, 'info');
    },
    [addToast]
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
      setLabRequests((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));
      if (updates.testStatus === 'Completed' && target) {
        const pat = patients.find((p) => p.id === target.patientId);
        pushActivity(
          'lab',
          'Lab report finalized',
          `${target.testName} (${id}) completed for ${pat?.fullName || target.patientId} · ${updates.resultStatus || 'Normal'}`
        );
      }
      addToast(`Lab request ${id} updated.`, 'success');
    },
    [labRequests, patients, pushActivity, addToast]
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
      if (med.stockQuantity < qty) {
        addToast(
          `Insufficient stock for ${med.name}. Available: ${med.stockQuantity} units.`,
          'error',
          'Stock Validation'
        );
        return null;
      }
      const pat = patients.find((p) => p.id === rx.patientId);
      setMedicines((prev) =>
        prev.map((m) => (m.id === med.id ? { ...m, stockQuantity: Math.max(0, Number(m.stockQuantity) - qty) } : m))
      );
      setPrescriptions((prev) =>
        prev.map((item) => (item.id === prescriptionId ? { ...item, status: 'Completed' } : item))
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
          reference: rx.id,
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
        `${med.name} (${qty} units) dispensed for ${pat?.fullName || rx.patientId} (${rx.id})`
      );
      addToast(`Dispensed ${qty} units of ${med.name} for ${rx.id}.`, 'success', 'Pharmacy Sync');
      return true;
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

  // --- User & Role Access Control ---
  const addUserAccount = useCallback(
    (data) => {
      const id = generateNextId('USR', userAccounts, 101);
      const next = {
        ...data,
        id,
        status: data.status || 'Active',
        mfaEnabled: Boolean(data.mfaEnabled),
        lastLogin: 'Just provisioned',
      };
      setUserAccounts((prev) => [next, ...prev]);
      pushActivity('patient', 'User account created', `${next.name} provisioned with ${next.role} access`);
      addToast(`Account created for ${next.name}.`, 'success', 'User Provisioned');
      return next;
    },
    [userAccounts, pushActivity, addToast]
  );

  const updateUserAccount = useCallback(
    (id, updates) => {
      setUserAccounts((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)));
      addToast('User access updated.', 'success');
    },
    [addToast]
  );

  const toggleUserAccountStatus = useCallback(
    (id) => {
      setUserAccounts((prev) =>
        prev.map((u) =>
          u.id === id ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' } : u
        )
      );
      addToast('User account status updated.', 'info');
    },
    [addToast]
  );

  const toggleRolePermission = useCallback(
    (roleName, permKey) => {
      setRolePermissions((prev) =>
        prev.map((rp) => (rp.role === roleName ? { ...rp, [permKey]: !rp[permKey] } : rp))
      );
      addToast(`${roleName} permission updated.`, 'info', 'RBAC Policy');
    },
    [addToast]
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

  const markAllNotificationsRead = useCallback(() => {
    setReadNotifications(notifications.map((n) => n.id));
  }, [notifications]);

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
    admitPatient,
    createAdmissionRequest,
    allocateAdmissionRequest,
    transferPatientBed,
    updateAdmission,
    dischargePatient,
    updateBedStatus,
    createInvoice,
    updateInvoice,
    recordPayment,
    deleteInvoice,
    addMedicine,
    updateMedicine,
    adjustMedicineStock,
    deleteMedicine,
    createLabRequest,
    updateLabRequest,
    billLabRequest,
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
    addSupplier,
    userAccounts,
    rolePermissions,
    addUserAccount,
    updateUserAccount,
    toggleUserAccountStatus,
    toggleRolePermission,
    announcements,
    createAnnouncement,
    dismissAnnouncement,
    markNotificationRead,
  };

  return <HospitalContext.Provider value={value}>{children}</HospitalContext.Provider>;
}

export function useHospital() {
  const ctx = useContext(HospitalContext);
  if (!ctx) throw new Error('useHospital must be used within HospitalProvider');
  return ctx;
}

