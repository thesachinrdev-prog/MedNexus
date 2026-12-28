import React, { useState, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useHospital } from '../../context/HospitalContext';
import { useUser } from '../../context/UserContext';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import PatientFormModal from '../../components/forms/PatientFormModal';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
import { calculateAge, formatDate } from '../../utils/formatters';
import { exportToCSV } from '../../utils/csvExport';
import { EASE_OUT } from '../../utils/motion';

import PatientRegistryHeader from './components/PatientRegistryHeader';
import PatientDirectorySection from './components/PatientDirectorySection';
import PatientDetailDrawer from './components/PatientDetailDrawer';
import PatientOverviewTab from './components/PatientOverviewTab';
import PatientReportsTab from './components/PatientReportsTab';

const COHORT_COLORS = ['#16A37A', '#147F80', '#D97706', '#94A3B8'];

export default function PatientsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { currentUser } = useUser();
  const searchInputRef = useRef(null);

  const patientsBase = location.pathname.startsWith('/receptionist')
    ? '/receptionist/patients'
    : location.pathname.startsWith('/admin')
      ? '/admin/patients'
      : '/patients';

  const {
    settings,
    patients,
    doctors,
    staff,
    departments,
    appointments,
    opVisits,
    admissions,
    beds,
    labRequests = [],
    prescriptions = [],
    clinicalAlerts = [],
    getPatientById,
    getDoctorById,
    updatePatient,
    updatePatientCarePriority,
    deletePatient,
    admitPatient,
    registerOPVisit,
    addToast,
  } = useHospital();

  const today = dayjs().format('YYYY-MM-DD');

  const [viewTab, setViewTab] = useState('directory');
  const [dateRange, setDateRange] = useState('6m');

  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [genderFilter, setGenderFilter] = useState('All');
  const [bloodFilter, setBloodFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [customDate, setCustomDate] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [priorityDraft, setPriorityDraft] = useState({
    carePriority: 'NORMAL',
    careInstructions: '',
    assignedDoctorId: '',
    assignedNurseId: '',
  });

  const [aptModalOpen, setAptModalOpen] = useState(false);
  const [aptDefaultPatientId, setAptDefaultPatientId] = useState('');
  const [admitModalOpen, setAdmitModalOpen] = useState(false);
  const [opModalOpen, setOpModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const availableBeds = useMemo(
    () => beds.filter((b) => b.status === 'Available' || b.status === 'Reserved'),
    [beds]
  );

  const [admitForm, setAdmitForm] = useState({
    patientId: patients[0]?.id || '',
    doctorId: doctors[0]?.id || '',
    department: doctors[0]?.department || departments[0]?.name || 'General Medicine',
    bedId: '',
    expectedDischargeDate: dayjs().add(3, 'day').format('YYYY-MM-DD'),
    admissionReason: '',
    diagnosis: '',
  });

  const [opForm, setOpForm] = useState({
    patientId: patients[0]?.id || '',
    doctorId: doctors[0]?.id || '',
    department: doctors[0]?.department || departments[0]?.name || 'General Medicine',
    symptoms: '',
    bp: '120/80',
    tempF: '98.4',
    spo2: '98',
  });

  const patientMetaMap = useMemo(() => {
    const map = {};
    patients.forEach((p) => {
      const pApts = appointments.filter((a) => a.patientId === p.id);
      const pOp = opVisits.filter((v) => v.patientId === p.id);
      const pAdm = admissions.filter((a) => a.patientId === p.id);

      const allDates = [
        ...pApts.map((a) => a.date),
        ...pOp.map((v) => v.visitDate),
        ...pAdm.map((a) => a.admissionDate),
      ].filter(Boolean);
      allDates.sort((a, b) => b.localeCompare(a));

      const dept =
        p.assignedDepartment ||
        pOp[0]?.department ||
        pApts[0]?.department ||
        pAdm[0]?.department ||
        'General Medicine';

      map[p.id] = {
        lastVisit: allDates[0] || p.registrationDate || p.registeredDate || '',
        department: dept,
        visitCount: pApts.length + pOp.length,
      };
    });
    return map;
  }, [patients, appointments, opVisits, admissions]);

  const overview = useMemo(() => {
    const newToday = patients.filter(
      (p) => (p.registrationDate || p.registeredDate) === today
    ).length;
    const opToday = new Set([
      ...opVisits.filter((v) => v.visitDate === today).map((v) => v.patientId),
      ...appointments
        .filter((a) => a.date === today && a.status !== 'Cancelled')
        .map((a) => a.patientId),
    ]).size;
    const admitted = patients.filter((p) => p.status === 'Admitted').length;
    const awaitingConsult = appointments.filter(
      (a) =>
        a.date === today &&
        a.status !== 'Cancelled' &&
        a.status !== 'Completed' &&
        a.checkInStatus !== 'Completed'
    ).length;

    return {
      total: patients.length,
      newToday,
      opToday,
      admitted,
      awaitingConsult,
    };
  }, [patients, opVisits, appointments, today]);

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      const regDate = p.registrationDate || p.registeredDate;
      const meta = patientMetaMap[p.id] || {};
      const matchesSearch =
        !q ||
        String(p.fullName || '').toLowerCase().includes(q) ||
        String(p.id || '').toLowerCase().includes(q) ||
        String(p.phone || '').toLowerCase().includes(q) ||
        String(p.email || '').toLowerCase().includes(q);
      const matchesPriority =
        priorityFilter === 'All' || (p.carePriority || 'NORMAL') === priorityFilter;
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesGender = genderFilter === 'All' || p.gender === genderFilter;
      const matchesBlood = bloodFilter === 'All' || p.bloodGroup === bloodFilter;
      const matchesDept = deptFilter === 'All' || meta.department === deptFilter;

      let matchesDate = true;
      if (dateFilter === 'Today') {
        matchesDate = regDate === today;
      } else if (dateFilter === 'Last7') {
        matchesDate = dayjs().diff(dayjs(regDate), 'day') <= 7;
      } else if (dateFilter === 'Last30') {
        matchesDate = dayjs().diff(dayjs(regDate), 'day') <= 30;
      } else if (dateFilter === 'Custom' && customDate) {
        matchesDate = regDate === customDate;
      }

      return (
        matchesSearch &&
        matchesPriority &&
        matchesStatus &&
        matchesGender &&
        matchesBlood &&
        matchesDept &&
        matchesDate
      );
    });
  }, [
    patients,
    patientMetaMap,
    search,
    priorityFilter,
    statusFilter,
    genderFilter,
    bloodFilter,
    deptFilter,
    dateFilter,
    customDate,
    today,
  ]);

  const analyticsData = useMemo(() => {
    const monthBuckets = {};
    for (let i = 5; i >= 0; i -= 1) {
      const m = dayjs().subtract(i, 'month');
      const key = m.format('YYYY-MM');
      monthBuckets[key] = {
        month: m.format('MMM'),
        newRegistrations: 0,
        appointmentsAndOp: 0,
      };
    }

    patients.forEach((p) => {
      const dt = p.registrationDate || p.registeredDate;
      const key = dt ? dayjs(dt).format('YYYY-MM') : null;
      if (key && monthBuckets[key]) {
        monthBuckets[key].newRegistrations += 1;
      }
    });

    appointments.forEach((a) => {
      const key = a.date ? dayjs(a.date).format('YYYY-MM') : null;
      if (key && monthBuckets[key]) {
        monthBuckets[key].appointmentsAndOp += 1;
      }
    });
    opVisits.forEach((v) => {
      const key = v.visitDate ? dayjs(v.visitDate).format('YYYY-MM') : null;
      if (key && monthBuckets[key]) {
        monthBuckets[key].appointmentsAndOp += 1;
      }
    });

    const regTrendsFull = Object.values(monthBuckets);
    const regTrends =
      dateRange === '7d'
        ? regTrendsFull.slice(-2)
        : dateRange === '30d'
        ? regTrendsFull.slice(-3)
        : regTrendsFull;

    const cohortSplit = [
      {
        name: 'Active',
        value: patients.filter((p) => p.status === 'Active').length,
        color: COHORT_COLORS[0],
      },
      {
        name: 'Outpatient',
        value: patients.filter((p) => p.status === 'Outpatient').length,
        color: COHORT_COLORS[1],
      },
      {
        name: 'Admitted',
        value: patients.filter((p) => p.status === 'Admitted').length,
        color: COHORT_COLORS[2],
      },
      {
        name: 'Discharged',
        value: patients.filter((p) => p.status === 'Discharged').length,
        color: COHORT_COLORS[3],
      },
    ];

    const deptBreakdown = departments
      .filter((d) => d.active)
      .slice(0, 7)
      .map((dept) => ({
        department:
          dept.name === 'General Medicine'
            ? 'Gen Med'
            : dept.name === 'Emergency Medicine'
            ? 'Emergency'
            : dept.name,
        patients: patients.filter((p) => patientMetaMap[p.id]?.department === dept.name).length,
        visits:
          appointments.filter((a) => a.department === dept.name).length +
          opVisits.filter((v) => v.department === dept.name).length,
      }));

    const ageBands = { '0–17': 0, '18–35': 0, '36–55': 0, '56+': 0 };
    const genderBreakdown = { Male: 0, Female: 0, Other: 0 };
    patients.forEach((p) => {
      if (genderBreakdown[p.gender] !== undefined) genderBreakdown[p.gender] += 1;
      else genderBreakdown.Other += 1;
      const age = Number(calculateAge(p.dob));
      if (Number.isFinite(age)) {
        if (age < 18) ageBands['0–17'] += 1;
        else if (age <= 35) ageBands['18–35'] += 1;
        else if (age <= 55) ageBands['36–55'] += 1;
        else ageBands['56+'] += 1;
      }
    });

    const recentRegistrations = [...patients]
      .sort((a, b) =>
        String(b.registrationDate || b.registeredDate || '').localeCompare(
          String(a.registrationDate || a.registeredDate || '')
        )
      )
      .slice(0, 5);

    const upcomingAppointments = appointments
      .filter((a) => a.status === 'Upcoming' || a.status === 'Pending')
      .slice(0, 5);

    const recentMedicalRecords = [...opVisits]
      .sort((a, b) => String(b.visitDate || '').localeCompare(String(a.visitDate || '')))
      .slice(0, 5);

    return {
      regTrends,
      cohortSplit,
      deptBreakdown,
      ageData: Object.entries(ageBands).map(([band, count]) => ({ band, count })),
      genderData: Object.entries(genderBreakdown).map(([gender, count]) => ({ gender, count })),
      recentRegistrations,
      upcomingAppointments,
      recentMedicalRecords,
    };
  }, [patients, appointments, opVisits, departments, patientMetaMap, dateRange]);

  const totalReportsCount = useMemo(
    () =>
      labRequests.length +
      opVisits.length +
      admissions.length +
      prescriptions.length,
    [labRequests, opVisits, admissions, prescriptions]
  );

  const resetFilters = () => {
    setSearch('');
    setPriorityFilter('All');
    setStatusFilter('All');
    setGenderFilter('All');
    setBloodFilter('All');
    setDeptFilter('All');
    setDateFilter('All');
    setCustomDate('');
  };

  const handleExportCSV = () => {
    exportToCSV(
      `mednexus-patient-directory-${today}`,
      [
        { label: 'Patient ID', accessor: 'id' },
        { label: 'Full Name', accessor: 'fullName' },
        { label: 'Age', accessor: (r) => calculateAge(r.dob) },
        { label: 'Gender', accessor: 'gender' },
        { label: 'Blood Group', accessor: 'bloodGroup' },
        { label: 'Phone', accessor: 'phone' },
        {
          label: 'Department',
          accessor: (r) => patientMetaMap[r.id]?.department || 'General Medicine',
        },
        { label: 'Last Visit', accessor: (r) => patientMetaMap[r.id]?.lastVisit || '—' },
        {
          label: 'Registration Date',
          accessor: (r) => r.registrationDate || r.registeredDate,
        },
        { label: 'Status', accessor: 'status' },
      ],
      filteredPatients
    );
    addToast(`Exported ${filteredPatients.length} patient records to CSV.`, 'success', 'CSV Exported');
  };

  const handleExportAnalyticsPDF = () => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    doc.setFillColor(16, 38, 48);
    doc.rect(0, 0, 210, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(settings?.hospitalName || 'MedNexus Medical Centre', 14, 13);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`PATIENT ANALYTICS & CENSUS REPORT · ${dayjs().format('DD MMM YYYY')}`, 14, 21);

    autoTable(doc, {
      startY: 36,
      head: [['Department', 'Registered Patients', 'Total OP & Appointments']],
      body: analyticsData.deptBreakdown.map((d) => [d.department, String(d.patients), String(d.visits)]),
      theme: 'grid',
      headStyles: { fillColor: [23, 43, 58] },
    });

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 10,
      head: [['Patient ID', 'Patient Name', 'Age / Gender', 'Blood', 'Last Visit', 'Status']],
      body: filteredPatients.map((p) => [
        p.id,
        p.fullName,
        `${calculateAge(p.dob)} yrs / ${p.gender}`,
        p.bloodGroup,
        formatDate(patientMetaMap[p.id]?.lastVisit),
        p.status,
      ]),
      theme: 'striped',
      headStyles: { fillColor: [20, 127, 128] },
      styles: { fontSize: 8 },
    });

    doc.save(`MedNexus_Patient_Report_${today}.pdf`);
    addToast('Patient Analytics PDF downloaded.', 'success', 'PDF Exported');
  };

  const openAdmitModal = (patientId = '') => {
    setAdmitForm({
      patientId: patientId || patients[0]?.id || '',
      doctorId: doctors[0]?.id || '',
      department: doctors[0]?.department || departments[0]?.name || 'General Medicine',
      bedId: availableBeds[0]?.id || '',
      expectedDischargeDate: dayjs().add(3, 'day').format('YYYY-MM-DD'),
      admissionReason: '',
      diagnosis: '',
    });
    setAdmitModalOpen(true);
  };

  const openOpModal = (patientId = '') => {
    const doc = doctors[0];
    setOpForm({
      patientId: patientId || patients[0]?.id || '',
      doctorId: doc?.id || '',
      department: doc?.department || departments[0]?.name || 'General Medicine',
      symptoms: '',
      bp: '122/80',
      tempF: '98.4',
      spo2: '98',
    });
    setOpModalOpen(true);
  };

  const handleAdmitSubmit = (e) => {
    e.preventDefault();
    const res = admitPatient({
      ...admitForm,
      admissionDate: today,
      status: 'Admitted',
    });
    if (res) setAdmitModalOpen(false);
  };

  const handleOpSubmit = (e) => {
    e.preventDefault();
    const res = registerOPVisit({
      ...opForm,
      visitDate: today,
      vitals: { bp: opForm.bp, tempF: opForm.tempF, spo2: opForm.spo2 },
      diagnosis: 'Pending physician assessment',
      status: 'Waiting',
    });
    if (res) setOpModalOpen(false);
  };

  const focusSearch = () => {
    setViewTab('directory');
    setTimeout(() => searchInputRef.current?.focus(), 80);
  };

  const openPatientDrawer = (row) => {
    setSelectedPatientId(row.id);
    setPriorityDraft({
      carePriority: row.carePriority || 'NORMAL',
      careInstructions: row.careInstructions || '',
      assignedDoctorId: row.assignedDoctorId || doctors[0]?.id || '',
      assignedNurseId: row.assignedNurseId || staff[0]?.id || '',
    });
    setDrawerOpen(true);
  };

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  const selectedPatientContext = useMemo(() => {
    if (!selectedPatient) return null;
    const patAdmissions = admissions
      .filter((a) => a.patientId === selectedPatient.id)
      .sort((a, b) => String(b.admissionDate || '').localeCompare(String(a.admissionDate || '')));
    const activeAdm = patAdmissions.find((a) => a.status !== 'Discharged') || null;
    const patAppointments = appointments
      .filter((a) => a.patientId === selectedPatient.id)
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const patAlerts = clinicalAlerts.filter(
      (a) => a.patientId === selectedPatient.id && a.status !== 'RESOLVED'
    );
    return { patAdmissions, activeAdm, patAppointments, patAlerts };
  }, [selectedPatient, admissions, appointments, clinicalAlerts]);

  return (
    <div className="space-y-5">
      {/* Editorial Registry Masthead & Integrated Clinical Census */}
      <PatientRegistryHeader
        overview={overview}
        totalOpVisits={opVisits.length}
        availableBedsCount={availableBeds.length}
        todayLabel={formatDate(today)}
        viewTab={viewTab}
        onViewTabChange={setViewTab}
        filteredCount={filteredPatients.length}
        totalReportsCount={totalReportsCount}
        activeLens={
          viewTab === 'overview'
            ? 'awaiting'
            : dateFilter === 'Today'
            ? 'newToday'
            : statusFilter
        }
        onSelectTotal={() => {
          setViewTab('directory');
          setDateFilter('All');
          setStatusFilter('All');
        }}
        onSelectNewToday={() => {
          setViewTab('directory');
          setStatusFilter('All');
          setDateFilter(dateFilter === 'Today' ? 'All' : 'Today');
        }}
        onSelectOutpatient={() => {
          setViewTab('directory');
          setDateFilter('All');
          setStatusFilter(statusFilter === 'Outpatient' ? 'All' : 'Outpatient');
        }}
        onSelectAdmitted={() => {
          setViewTab('directory');
          setDateFilter('All');
          setStatusFilter(statusFilter === 'Admitted' ? 'All' : 'Admitted');
        }}
        onSelectAwaiting={() => setViewTab('overview')}
        onFocusSearch={focusSearch}
        onExportCSV={handleExportCSV}
        onExportPDF={handleExportAnalyticsPDF}
        onAddPatient={() => {
          setEditingPatient(null);
          setFormOpen(true);
        }}
      />

      {/* Active Workspace View */}
      <AnimatePresence mode="wait">
        <motion.div
          key={viewTab}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
        >
          {viewTab === 'directory' && (
            <PatientDirectorySection
              filteredPatients={filteredPatients}
              allPatients={patients}
              totalPatientsCount={patients.length}
              patientMetaMap={patientMetaMap}
              admissions={admissions}
              clinicalAlerts={clinicalAlerts}
              getDoctorById={getDoctorById}
              departments={departments}
              searchInputRef={searchInputRef}
              search={search}
              onSearchChange={setSearch}
              priorityFilter={priorityFilter}
              onPriorityChange={setPriorityFilter}
              genderFilter={genderFilter}
              onGenderChange={setGenderFilter}
              bloodFilter={bloodFilter}
              onBloodChange={setBloodFilter}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              deptFilter={deptFilter}
              onDeptChange={setDeptFilter}
              dateFilter={dateFilter}
              onDateChange={setDateFilter}
              customDate={customDate}
              onCustomDateChange={setCustomDate}
              onResetFilters={resetFilters}
              onUpdateStatus={(id, status) => updatePatient(id, { status })}
              onOpenDrawer={openPatientDrawer}
              onOpenFullProfile={(id) => navigate(`${patientsBase}/${id}`)}
              onEditPatient={(row) => {
                setEditingPatient(row);
                setFormOpen(true);
              }}
              onBookAppointment={(id) => {
                setAptDefaultPatientId(id);
                setAptModalOpen(true);
              }}
              onRegisterOP={openOpModal}
              onAdmitPatient={openAdmitModal}
              onDeletePatient={setDeleteTarget}
              onAddNewPatient={() => {
                setEditingPatient(null);
                setFormOpen(true);
              }}
            />
          )}

          {viewTab === 'overview' && (
            <PatientOverviewTab
              patients={patients}
              appointments={appointments}
              opVisits={opVisits}
              admissions={admissions}
              analyticsData={analyticsData}
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
              getPatientById={getPatientById}
              getDoctorById={getDoctorById}
              onOpenProfile={(id) => navigate(`${patientsBase}/${id}`)}
            />
          )}

          {viewTab === 'reports' && (
            <PatientReportsTab
              settings={settings}
              patients={patients}
              labRequests={labRequests}
              opVisits={opVisits}
              admissions={admissions}
              prescriptions={prescriptions}
              analyticsData={analyticsData}
              getPatientById={getPatientById}
              getDoctorById={getDoctorById}
              onExportCSV={handleExportCSV}
              onExportAnalyticsPDF={handleExportAnalyticsPDF}
              onOpenProfile={(id) => navigate(`${patientsBase}/${id}`)}
              addToast={addToast}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Slide-Over Patient Clinical Dossier Drawer */}
      <PatientDetailDrawer
        isOpen={drawerOpen && Boolean(selectedPatient)}
        onClose={() => setDrawerOpen(false)}
        patient={selectedPatient}
        patientMeta={selectedPatient ? patientMetaMap[selectedPatient.id] : null}
        activeAdmission={selectedPatientContext?.activeAdm || null}
        patientAdmissions={selectedPatientContext?.patAdmissions || []}
        patientAppointments={selectedPatientContext?.patAppointments || []}
        patientAlerts={selectedPatientContext?.patAlerts || []}
        doctors={doctors}
        staff={staff}
        getDoctorById={getDoctorById}
        priorityDraft={priorityDraft}
        setPriorityDraft={setPriorityDraft}
        onSavePriority={updatePatientCarePriority}
        currentUser={currentUser}
        onBookVisit={(id) => {
          setDrawerOpen(false);
          setAptDefaultPatientId(id);
          setAptModalOpen(true);
        }}
        onCreateOP={(id) => {
          setDrawerOpen(false);
          openOpModal(id);
        }}
        onAdmitIP={(id) => {
          setDrawerOpen(false);
          openAdmitModal(id);
        }}
        onOpenFullEHR={(id) => {
          setDrawerOpen(false);
          navigate(`${patientsBase}/${id}`);
        }}
        onOpenClinicalAlerts={() => {
          setDrawerOpen(false);
          navigate('/admin/clinical-alerts');
        }}
      />

      {/* Modals */}
      <PatientFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingPatient(null);
        }}
        initialData={editingPatient}
      />

      <AppointmentFormModal
        isOpen={aptModalOpen}
        onClose={() => {
          setAptModalOpen(false);
          setAptDefaultPatientId('');
        }}
        defaultPatientId={aptDefaultPatientId}
      />

      {/* Quick OP Registration Modal */}
      <Modal
        isOpen={opModalOpen}
        onClose={() => setOpModalOpen(false)}
        title="New Outpatient (OP) Visit"
        subtitle="Generate an OP number, capture intake vitals, and route to consultation."
        size="md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setOpModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="quick-op-form" size="sm">
              Generate OP Slip
            </Button>
          </>
        }
      >
        <form id="quick-op-form" onSubmit={handleOpSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Patient *</label>
            <select
              required
              value={opForm.patientId}
              onChange={(e) => setOpForm({ ...opForm, patientId: e.target.value })}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white focus:outline-none focus:border-[#147F80]"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Department</label>
              <select
                value={opForm.department}
                onChange={(e) => setOpForm({ ...opForm, department: e.target.value })}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white focus:outline-none focus:border-[#147F80]"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Doctor *</label>
              <select
                required
                value={opForm.doctorId}
                onChange={(e) => setOpForm({ ...opForm, doctorId: e.target.value })}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white focus:outline-none focus:border-[#147F80]"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-[#172B3A] mb-1">BP (mmHg)</label>
              <input
                value={opForm.bp}
                onChange={(e) => setOpForm({ ...opForm, bp: e.target.value })}
                className="w-full h-9 px-2.5 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#172B3A] mb-1">Temp (°F)</label>
              <input
                value={opForm.tempF}
                onChange={(e) => setOpForm({ ...opForm, tempF: e.target.value })}
                className="w-full h-9 px-2.5 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#172B3A] mb-1">SpO2 (%)</label>
              <input
                value={opForm.spo2}
                onChange={(e) => setOpForm({ ...opForm, spo2: e.target.value })}
                className="w-full h-9 px-2.5 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Chief Complaint *</label>
            <textarea
              rows={2}
              required
              value={opForm.symptoms}
              onChange={(e) => setOpForm({ ...opForm, symptoms: e.target.value })}
              placeholder="Primary presenting symptoms..."
              className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            />
          </div>
        </form>
      </Modal>

      {/* Quick Admit Inpatient Modal */}
      <Modal
        isOpen={admitModalOpen}
        onClose={() => setAdmitModalOpen(false)}
        title="Admit Patient to Inpatient Ward"
        subtitle="Assign an available bed and attending doctor cleanly."
        size="md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setAdmitModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="quick-admit-form" size="sm" disabled={availableBeds.length === 0}>
              Confirm Admission
            </Button>
          </>
        }
      >
        <form id="quick-admit-form" onSubmit={handleAdmitSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Patient *</label>
            <select
              required
              value={admitForm.patientId}
              onChange={(e) => setAdmitForm({ ...admitForm, patientId: e.target.value })}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white focus:outline-none focus:border-[#147F80]"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id}) · {p.status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Attending Doctor *</label>
            <select
              required
              value={admitForm.doctorId}
              onChange={(e) => {
                const doc = doctors.find((d) => d.id === e.target.value);
                setAdmitForm({
                  ...admitForm,
                  doctorId: e.target.value,
                  department: doc?.department || admitForm.department,
                });
              }}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white focus:outline-none focus:border-[#147F80]"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.department})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Available Bed *</label>
            <select
              required
              value={admitForm.bedId}
              onChange={(e) => setAdmitForm({ ...admitForm, bedId: e.target.value })}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white focus:outline-none focus:border-[#147F80]"
            >
              {availableBeds.length === 0 ? (
                <option value="">No beds available</option>
              ) : (
                availableBeds.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bedNumber} · {b.ward} (Room {b.roomNumber})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Expected Discharge *</label>
            <input
              type="date"
              required
              min={today}
              value={admitForm.expectedDischargeDate}
              onChange={(e) => setAdmitForm({ ...admitForm, expectedDischargeDate: e.target.value })}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Primary Diagnosis *</label>
            <input
              type="text"
              required
              value={admitForm.diagnosis}
              onChange={(e) => setAdmitForm({ ...admitForm, diagnosis: e.target.value })}
              placeholder="e.g., Acute Bronchitis"
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Admission Reason *</label>
            <input
              type="text"
              required
              value={admitForm.admissionReason}
              onChange={(e) => setAdmitForm({ ...admitForm, admissionReason: e.target.value })}
              placeholder="e.g., Observation & IV antibiotic therapy"
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deletePatient(deleteTarget.id)}
        title="Delete Patient Record"
        message={`Remove ${deleteTarget?.fullName} (${deleteTarget?.id})? Any bed assigned to this patient will be released.`}
        confirmLabel="Delete Patient"
      />
    </div>
  );
}
