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
  INITIAL_ACTIVITIES,
} from '../data/mockData';
import {
  calculateInvoiceTotals,
  computeMedicineStockStatus,
  generateNextId,
} from '../utils/formatters';

const HospitalContext = createContext(null);

export function HospitalProvider({ children }) {
  const [settings, setSettings] = useState(INITIAL_HOSPITAL_SETTINGS);
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [doctors, setDoctors] = useState(INITIAL_DOCTORS);
  const [beds, setBeds] = useState(INITIAL_BEDS);
  const [admissions, setAdmissions] = useState(INITIAL_ADMISSIONS);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [opVisits, setOpVisits] = useState(INITIAL_OP_VISITS);
  const [medicines, setMedicines] = useState(INITIAL_MEDICINES);
  const [labRequests, setLabRequests] = useState(INITIAL_LAB_REQUESTS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);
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
      if (isSlotBooked(data.doctorId, data.date, data.timeSlot)) {
        addToast('Selected doctor already has a booking in this time slot.', 'error', 'Slot Conflict');
        return null;
      }
      const id = generateNextId('APT', appointments, 4001);
      const newApt = {
        ...data,
        id,
        status: data.status || 'Upcoming',
      };
      setAppointments((prev) => [newApt, ...prev]);
      const pat = patients.find((p) => p.id === data.patientId);
      const doc = doctors.find((d) => d.id === data.doctorId);
      pushActivity(
        'appointment',
        'Appointment booked',
        `${pat?.fullName || data.patientId} with ${doc?.name || data.doctorId} (${data.date} · ${data.timeSlot})`
      );
      addToast(`Appointment ${id} scheduled for ${data.date} at ${data.timeSlot}.`, 'success', 'Appointment Confirmed');
      return newApt;
    },
    [appointments, patients, doctors, isSlotBooked, pushActivity, addToast]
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
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      addToast(`Appointment ${id} marked as ${status}.`, status === 'Cancelled' ? 'warning' : 'success');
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
      const newPaid = Math.min(inv.totalAmount, (Number(inv.paidAmount) || 0) + Number(amountToPay || 0));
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
        `₹${Number(amountToPay).toLocaleString('en-IN')} via ${paymentMethod} for ${id} (${pat?.fullName || ''})`
      );
      addToast(`Payment of ₹${Number(amountToPay).toLocaleString('en-IN')} recorded for ${id}.`, 'success', 'Payment Recorded');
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
      addToast(`${newMed.name} added to pharmacy inventory.`, 'success', 'Medicine Added');
      return newMed;
    },
    [medicines, addToast]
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
    (id, delta) => {
      setMedicines((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, stockQuantity: Math.max(0, Number(m.stockQuantity) + Number(delta)) } : m
        )
      );
      addToast('Stock level adjusted.', 'success');
    },
    [addToast]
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
      setLabRequests((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));
      addToast(`Lab request ${id} updated.`, 'success');
    },
    [addToast]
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
      addToast(`Department ${data.name} added.`, 'success');
    },
    [departments, addToast]
  );

  const toggleDepartment = useCallback(
    (id) => {
      setDepartments((prev) => prev.map((d) => (d.id === id ? { ...d, active: !d.active } : d)));
      addToast('Department status updated.', 'info');
    },
    [addToast]
  );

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

  // --- Lookup Helpers ---
  const getPatientById = useCallback((id) => patients.find((p) => p.id === id), [patients]);
  const getDoctorById = useCallback((id) => doctors.find((d) => d.id === id), [doctors]);
  const getBedById = useCallback((id) => beds.find((b) => b.id === id), [beds]);

  const value = {
    settings,
    departments,
    patients,
    doctors,
    beds,
    admissions,
    appointments,
    opVisits,
    medicines,
    labRequests,
    invoices,
    activities,
    toasts,
    notifications,
    readNotifications,
    addToast,
    removeToast,
    markAllNotificationsRead,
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
    registerOPVisit,
    updateOPVisit,
    admitPatient,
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
    deleteLabRequest,
    updateSettings,
    addDepartment,
    toggleDepartment,
  };

  return <HospitalContext.Provider value={value}>{children}</HospitalContext.Provider>;
}

export function useHospital() {
  const ctx = useContext(HospitalContext);
  if (!ctx) throw new Error('useHospital must be used within HospitalProvider');
  return ctx;
}

