import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  UserPlus,
  Search,
  Eye,
  Edit3,
  Trash2,
  Filter,
  Download,
  RotateCcw,
  CalendarPlus,
  FileText,
  BedDouble,
  Phone,
  Mail,
  ArrowRight,
  AlertCircle,
  MoreHorizontal,
  ClipboardList,
  BarChart3,
  LayoutList,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import PatientFormModal from '../../components/forms/PatientFormModal';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
import { calculateAge, formatDate } from '../../utils/formatters';
import { exportToCSV } from '../../utils/csvExport';
import { HISTORICAL_MONTHLY_TRENDS } from '../../data/mockData';
import { MetricFilterRibbon, AdminSegmentedTabs } from '../../modules/admin/components/AdminUI';

const BLOOD_GROUPS = ['All', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const STATUS_OPTIONS = ['Active', 'Outpatient', 'Admitted', 'Discharged'];
const COHORT_COLORS = ['#16A37A', '#147F80', '#E5A23C', '#94A3B8'];

export default function PatientsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchInputRef = useRef(null);
  const menuRef = useRef(null);

  const patientsBase = location.pathname.startsWith('/receptionist')
    ? '/receptionist/patients'
    : location.pathname.startsWith('/admin')
      ? '/admin/patients'
      : '/patients';

  const {
    settings,
    patients,
    doctors,
    departments,
    appointments,
    opVisits,
    admissions,
    beds,
    getPatientById,
    getDoctorById,
    updatePatient,
    deletePatient,
    admitPatient,
    registerOPVisit,
    addToast,
  } = useHospital();

  const today = dayjs().format('YYYY-MM-DD');

  const [viewTab, setViewTab] = useState('directory');
  const [dateRange, setDateRange] = useState('6m');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [genderFilter, setGenderFilter] = useState('All');
  const [bloodFilter, setBloodFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [customDate, setCustomDate] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || '');
  const [openMenuId, setOpenMenuId] = useState(null);

  const [aptModalOpen, setAptModalOpen] = useState(false);
  const [aptDefaultPatientId, setAptDefaultPatientId] = useState('');
  const [admitModalOpen, setAdmitModalOpen] = useState(false);
  const [opModalOpen, setOpModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const closeMenu = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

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

  // Compute last visit & primary department per patient dynamically from shared state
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

  // Operational metrics
  const overview = useMemo(() => {
    const newToday = patients.filter((p) => (p.registrationDate || p.registeredDate) === today).length;
    const opToday = new Set([
      ...opVisits.filter((v) => v.visitDate === today).map((v) => v.patientId),
      ...appointments.filter((a) => a.date === today && a.status !== 'Cancelled').map((a) => a.patientId),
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

  // Filtered patient list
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

      return matchesSearch && matchesStatus && matchesGender && matchesBlood && matchesDept && matchesDate;
    });
  }, [patients, patientMetaMap, search, statusFilter, genderFilter, bloodFilter, deptFilter, dateFilter, customDate, today]);

  // Analytics datasets for Overview & Reports tabs
  const analyticsData = useMemo(() => {
    const newThisMonth = patients.filter((p) =>
      dayjs(p.registrationDate || p.registeredDate).isSame(dayjs(), 'month')
    ).length;

    const regTrendsFull = [
      ...HISTORICAL_MONTHLY_TRENDS.map((m) => ({
        month: m.month,
        newRegistrations: m.newPatients,
        returningVisits: m.returningPatients,
      })),
      {
        month: dayjs().format('MMM'),
        newRegistrations: 52 + newThisMonth,
        returningVisits: 148 + opVisits.length + appointments.length,
      },
    ];
    const regTrends =
      dateRange === '7d' ? regTrendsFull.slice(-2) : dateRange === '30d' ? regTrendsFull.slice(-3) : regTrendsFull;

    const cohortSplit = [
      { name: 'Active', value: patients.filter((p) => p.status === 'Active').length, color: COHORT_COLORS[0] },
      { name: 'Outpatient', value: patients.filter((p) => p.status === 'Outpatient').length, color: COHORT_COLORS[1] },
      { name: 'Admitted', value: patients.filter((p) => p.status === 'Admitted').length, color: COHORT_COLORS[2] },
      { name: 'Discharged', value: patients.filter((p) => p.status === 'Discharged').length, color: COHORT_COLORS[3] },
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

  const resetFilters = () => {
    setSearch('');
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
        { label: 'Department', accessor: (r) => patientMetaMap[r.id]?.department || 'General Medicine' },
        { label: 'Last Visit', accessor: (r) => patientMetaMap[r.id]?.lastVisit || '—' },
        { label: 'Registration Date', accessor: (r) => r.registrationDate || r.registeredDate },
        { label: 'Status', accessor: 'status' },
      ],
      filteredPatients
    );
    addToast(`Exported ${filteredPatients.length} patient records to CSV.`, 'success', 'CSV Exported');
  };

  const handleExportAnalyticsPDF = () => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    doc.setFillColor(20, 127, 128);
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

  const columns = [
    {
      key: 'fullName',
      label: 'Patient Information',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[205px]">
          <Avatar name={row.fullName} src={row.photo} size="sm" />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#172B3A] truncate">{row.fullName}</p>
            <p className="text-[11px] font-mono text-[#147F80]">{row.id}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'age',
      label: 'Age / Gender',
      sortable: true,
      sortValue: (r) => calculateAge(r.dob),
      render: (row) => (
        <span className="text-xs text-[#172B3A] whitespace-nowrap">
          {calculateAge(row.dob)} yrs · {row.gender}
        </span>
      ),
    },
    {
      key: 'phone',
      label: 'Contact Number',
      render: (row) => (
        <span className="text-xs text-[#64748B] whitespace-nowrap tabular-nums">{row.phone}</span>
      ),
    },
    {
      key: 'bloodGroup',
      label: 'Blood Group',
      sortable: true,
      render: (row) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#FEF2F2] text-[#DC6262] border border-[#FECACA] text-xs font-semibold">
          {row.bloodGroup}
        </span>
      ),
    },
    {
      key: 'lastVisit',
      label: 'Last Visit',
      sortable: true,
      sortValue: (r) => patientMetaMap[r.id]?.lastVisit || '',
      render: (row) => (
        <div>
          <span className="text-xs font-medium text-[#172B3A] whitespace-nowrap">
            {formatDate(patientMetaMap[row.id]?.lastVisit)}
          </span>
          <p className="text-[10.5px] text-[#64748B]">{patientMetaMap[row.id]?.department}</p>
        </div>
      ),
    },
    {
      key: 'registrationDate',
      label: 'Registered',
      sortable: true,
      sortValue: (r) => r.registrationDate || r.registeredDate || '',
      render: (row) => (
        <span className="text-xs text-[#64748B] whitespace-nowrap">
          {formatDate(row.registrationDate || row.registeredDate)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => (
        <div onClick={(e) => e.stopPropagation()}>
          <select
            value={row.status}
            onChange={(e) => updatePatient(row.id, { status: e.target.value })}
            aria-label={`Change status for ${row.fullName}`}
            className="text-xs font-medium text-[#172B3A] bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg px-2 py-1 focus:outline-none focus:border-[#147F80] cursor-pointer"
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div
          className="relative flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => navigate(`${patientsBase}/${row.id}`)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA] transition-colors"
            title="View EHR Profile"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingPatient(row);
              setFormOpen(true);
            }}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F6F9] transition-colors"
            title="Edit Patient Details"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setOpenMenuId(openMenuId === row.id ? null : row.id)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F6F9] transition-colors"
            title="More Quick Actions"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {openMenuId === row.id && (
            <div
              ref={menuRef}
              className="absolute right-0 top-9 w-48 rounded-xl border border-[#E5EDF1] bg-white shadow-lg z-30 p-1 text-left"
            >
              <button
                type="button"
                onClick={() => {
                  setOpenMenuId(null);
                  setAptDefaultPatientId(row.id);
                  setAptModalOpen(true);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg"
              >
                <CalendarPlus className="w-3.5 h-3.5 text-[#147F80]" />
                Book Appointment
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenuId(null);
                  openOpModal(row.id);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg"
              >
                <ClipboardList className="w-3.5 h-3.5 text-[#147F80]" />
                Register OP Visit
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenuId(null);
                  openAdmitModal(row.id);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg"
              >
                <BedDouble className="w-3.5 h-3.5 text-[#E5A23C]" />
                Admit Inpatient
              </button>
              <div className="my-1 border-t border-[#F1F5F9]" />
              <button
                type="button"
                onClick={() => {
                  setOpenMenuId(null);
                  setDeleteTarget(row);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#DC6262] hover:bg-[#FEF2F2] rounded-lg"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Record
              </button>
            </div>
          )}
        </div>
      ),
    },
  ];

  const hasFilters =
    search ||
    statusFilter !== 'All' ||
    genderFilter !== 'All' ||
    bloodFilter !== 'All' ||
    deptFilter !== 'All' ||
    dateFilter !== 'All';

  return (
    <div className="space-y-5">
      <PageHeader
        title="Patient Management"
        subtitle={`Centralized patient index, EHR profiles, OP/IP workflows, and demographic analytics (${patients.length} registered profiles).`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="secondary" icon={Search} onClick={focusSearch}>
              Search Patients
            </Button>
            <Button size="sm" variant="secondary" icon={Download} onClick={handleExportCSV}>
              Export Records
            </Button>
            <Button
              size="sm"
              icon={UserPlus}
              onClick={() => {
                setEditingPatient(null);
                setFormOpen(true);
              }}
            >
              New Patient
            </Button>
          </div>
        }
      />

      {/* Compact Operational Metrics Ribbon */}
      <MetricFilterRibbon
        activeId={dateFilter === 'Today' ? 'newToday' : statusFilter}
        items={[
          {
            id: 'All',
            label: 'Total Registered Patients',
            value: overview.total,
            meta: 'central EHR',
            onClick: () => {
              setViewTab('directory');
              setDateFilter('All');
              setStatusFilter('All');
            },
          },
          {
            id: 'newToday',
            label: 'New Registrations Today',
            value: overview.newToday,
            meta: formatDate(today),
            tone: 'success',
            onClick: () => {
              setViewTab('directory');
              setStatusFilter('All');
              setDateFilter(dateFilter === 'Today' ? 'All' : 'Today');
            },
          },
          {
            id: 'Outpatient',
            label: 'OP Patients Today',
            value: overview.opToday,
            meta: `${opVisits.length} total OP visits`,
            onClick: () => {
              setViewTab('directory');
              setDateFilter('All');
              setStatusFilter(statusFilter === 'Outpatient' ? 'All' : 'Outpatient');
            },
          },
          {
            id: 'Admitted',
            label: 'Currently Admitted',
            value: overview.admitted,
            meta: `${availableBeds.length} open beds`,
            tone: 'warning',
            onClick: () => {
              setViewTab('directory');
              setDateFilter('All');
              setStatusFilter(statusFilter === 'Admitted' ? 'All' : 'Admitted');
            },
          },
          {
            id: 'awaiting',
            label: 'Awaiting Consultation',
            value: overview.awaitingConsult,
            meta: 'today queue',
            onClick: () => setViewTab('overview'),
          },
        ]}
      />

      {/* Workspace Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminSegmentedTabs
          layoutId="patients-workspace-tabs"
          value={viewTab}
          onChange={setViewTab}
          options={[
            { id: 'directory', label: 'Patient Directory', icon: LayoutList, count: filteredPatients.length },
            { id: 'overview', label: 'Patient Overview & Trends', icon: Activity },
            { id: 'reports', label: 'Patient Reports', icon: BarChart3 },
          ]}
        />

        {viewTab !== 'directory' && (
          <AdminSegmentedTabs
            layoutId="patients-range-tabs"
            value={dateRange}
            onChange={setDateRange}
            options={[
              { id: '7d', label: '7D' },
              { id: '30d', label: '30D' },
              { id: '6m', label: '6M' },
              { id: 'all', label: 'All' },
            ]}
          />
        )}
      </div>

      {/* TAB 1: PRIMARY PATIENT DIRECTORY */}
      {viewTab === 'directory' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-[#E5EDF1] p-4 flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by patient name, ID (PAT-1001), phone number, or email..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white focus:outline-none focus:border-[#147F80] transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-[#64748B]" />

              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                aria-label="Filter by gender"
                className="px-2.5 py-2 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              >
                <option value="All">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              <select
                value={bloodFilter}
                onChange={(e) => setBloodFilter(e.target.value)}
                aria-label="Filter by blood group"
                className="px-2.5 py-2 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg === 'All' ? 'Blood: All' : `Blood: ${bg}`}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="px-2.5 py-2 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              >
                <option value="All">Status: All</option>
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                aria-label="Filter by department"
                className="px-2.5 py-2 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              >
                <option value="All">Department: All</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>

              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by registration date"
                className="px-2.5 py-2 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              >
                <option value="All">Reg Date: All</option>
                <option value="Today">Today</option>
                <option value="Last7">Last 7 Days</option>
                <option value="Last30">Last 30 Days</option>
                <option value="Custom">Specific Date</option>
              </select>

              {dateFilter === 'Custom' && (
                <input
                  type="date"
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  className="px-2.5 py-1.5 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                />
              )}

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-[#147F80] bg-[#F0FDFA] border border-[#CCFBF1] hover:bg-[#CCFBF1]/50 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* Master–Detail Table + Quick Snapshot */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="xl:col-span-8 min-w-0">
              <DataTable
                columns={columns}
                data={filteredPatients}
                pageSize={8}
                pageSizeOptions={[8, 15, 25, 50]}
                onRowClick={(row) => setSelectedPatientId(row.id)}
                emptyTitle="No matching patients"
                emptyDescription="Clear active filters or register a new patient profile."
                emptyActionLabel="New Patient"
                onEmptyAction={() => {
                  setEditingPatient(null);
                  setFormOpen(true);
                }}
              />
            </div>

            <aside className="xl:col-span-4 bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-4">
              {(() => {
                const selectedPat =
                  filteredPatients.find((p) => p.id === selectedPatientId) ||
                  filteredPatients[0] ||
                  patients[0];
                if (!selectedPat) {
                  return (
                    <p className="text-xs text-[#64748B] text-center py-8">
                      Select any patient row to preview clinical summary.
                    </p>
                  );
                }
                const meta = patientMetaMap[selectedPat.id] || {};
                const activeAdm = admissions.find(
                  (a) => a.patientId === selectedPat.id && a.status !== 'Discharged'
                );
                return (
                  <>
                    <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#E5EDF1]">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar name={selectedPat.fullName} src={selectedPat.photo} size="md" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-mono font-semibold text-[#147F80]">
                            {selectedPat.id}
                          </p>
                          <h3 className="text-sm font-semibold text-[#172B3A] truncate">
                            {selectedPat.fullName}
                          </h3>
                          <p className="text-xs text-[#64748B]">
                            {calculateAge(selectedPat.dob)} yrs · {selectedPat.gender} · {selectedPat.bloodGroup}
                          </p>
                        </div>
                      </div>
                      <Badge status={selectedPat.status} />
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-[#64748B]">
                        <Phone className="w-3.5 h-3.5 text-[#147F80]" />
                        <span className="text-[#172B3A] font-medium">{selectedPat.phone}</span>
                      </div>
                      {selectedPat.email && (
                        <div className="flex items-center gap-2 text-[#64748B]">
                          <Mail className="w-3.5 h-3.5 text-[#147F80]" />
                          <span className="text-[#172B3A] truncate">{selectedPat.email}</span>
                        </div>
                      )}
                      <div className="p-2.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[11.5px] text-[#92400E] flex items-start gap-2">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#E5A23C]" />
                        <span>
                          <strong>Allergies:</strong> {selectedPat.allergies || 'No known allergies'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                        <p className="text-[10.5px] text-[#64748B]">Last Visit</p>
                        <p className="text-[11px] font-semibold text-[#172B3A] mt-0.5">
                          {formatDate(meta.lastVisit)}
                        </p>
                      </div>
                      <div className="p-2 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                        <p className="text-[10.5px] text-[#64748B]">Encounters</p>
                        <p className="text-sm font-semibold text-[#172B3A] tabular-nums">
                          {meta.visitCount || 0}
                        </p>
                      </div>
                      <div className="p-2 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                        <p className="text-[10.5px] text-[#64748B]">Ward Bed</p>
                        <p className="text-[11px] font-mono font-semibold text-[#147F80] mt-0.5">
                          {activeAdm ? activeAdm.bedNumber : 'OP Only'}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E5EDF1] grid grid-cols-2 gap-2">
                      <Button
                        size="xs"
                        icon={ArrowRight}
                        onClick={() => navigate(`${patientsBase}/${selectedPat.id}`)}
                      >
                        Open Full EHR
                      </Button>
                      <Button
                        size="xs"
                        variant="secondary"
                        icon={CalendarPlus}
                        onClick={() => {
                          setAptDefaultPatientId(selectedPat.id);
                          setAptModalOpen(true);
                        }}
                      >
                        Book Visit
                      </Button>
                      <Button
                        size="xs"
                        variant="secondary"
                        icon={ClipboardList}
                        onClick={() => openOpModal(selectedPat.id)}
                      >
                        New OP Visit
                      </Button>
                      <Button
                        size="xs"
                        variant="secondary"
                        icon={BedDouble}
                        onClick={() => openAdmitModal(selectedPat.id)}
                      >
                        Admit IP
                      </Button>
                    </div>
                  </>
                );
              })()}
            </aside>
          </div>
        </div>
      )}

      {/* TAB 2: PATIENT OVERVIEW & TRENDS */}
      {viewTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7 bg-white rounded-xl border border-[#E5EDF1] p-5">
              <h3 className="text-sm font-semibold text-[#172B3A]">Patient Registration Trends</h3>
              <p className="text-xs text-[#64748B] mb-4">
                New registrations vs. returning outpatient visits ({dateRange.toUpperCase()})
              </p>
              <div className="h-[245px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData.regTrends} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="patOverGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#147F80" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#147F80" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#E5EDF1', fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="newRegistrations" name="New Registrations" stroke="#147F80" strokeWidth={2} fill="url(#patOverGrad)" />
                    <Area type="monotone" dataKey="returningVisits" name="Returning Visits" stroke="#16A37A" strokeWidth={2} fillOpacity={0} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="xl:col-span-5 bg-white rounded-xl border border-[#E5EDF1] p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#172B3A]">OP / IP Status Distribution</h3>
                <p className="text-xs text-[#64748B]">Live breakdown across {patients.length} registered profiles</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4 my-auto">
                <div className="h-[195px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={analyticsData.cohortSplit} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={74} paddingAngle={3}>
                        {analyticsData.cohortSplit.map((c) => (
                          <Cell key={c.name} fill={c.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#E5EDF1', fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2">
                  {analyticsData.cohortSplit.map((seg) => (
                    <div key={seg.name} className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] text-xs">
                      <span className="inline-flex items-center gap-2 font-medium text-[#172B3A]">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                        {seg.name}
                      </span>
                      <span className="font-semibold text-[#172B3A] tabular-nums">{seg.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#172B3A]">Recent Registrations</h3>
              <div className="space-y-2">
                {analyticsData.recentRegistrations.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigate(`${patientsBase}/${p.id}`)}
                    className="w-full p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] hover:border-[#147F80]/50 flex items-center justify-between text-left text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#172B3A]">{p.fullName}</p>
                      <p className="text-[11px] text-[#64748B]">{p.id} · {formatDate(p.registrationDate)}</p>
                    </div>
                    <Badge status={p.status} showDot={false} />
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#172B3A]">Upcoming Patient Appointments</h3>
              <div className="space-y-2">
                {analyticsData.upcomingAppointments.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => navigate(`${patientsBase}/${a.patientId}`)}
                    className="w-full p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] hover:border-[#147F80]/50 flex items-center justify-between text-left text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#172B3A] truncate">{getPatientById(a.patientId)?.fullName || a.patientId}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{getDoctorById(a.doctorId)?.name} · {a.department}</p>
                    </div>
                    <span className="text-[11px] font-mono text-[#147F80] shrink-0">{a.timeSlot}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#E5EDF1] p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#172B3A]">Recently Updated Medical Records</h3>
              <div className="space-y-2">
                {analyticsData.recentMedicalRecords.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => navigate(`${patientsBase}/${v.patientId}`)}
                    className="w-full p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] hover:border-[#147F80]/50 flex items-center justify-between text-left text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#172B3A] truncate">{getPatientById(v.patientId)?.fullName || v.patientId}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{v.diagnosis}</p>
                    </div>
                    <span className="text-[11px] text-[#64748B] shrink-0">{formatDate(v.visitDate)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PATIENT REPORTS & ANALYTICS */}
      {viewTab === 'reports' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-[#E5EDF1] p-4">
            <div>
              <h3 className="text-sm font-semibold text-[#172B3A]">Patient Census &amp; Demographic Reports</h3>
              <p className="text-xs text-[#64748B]">Department workload, age cohorts, gender balance, and visit volume</p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" icon={Download} onClick={handleExportCSV}>
                Export CSV
              </Button>
              <Button size="sm" icon={FileText} onClick={handleExportAnalyticsPDF}>
                Download PDF Report
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-white rounded-xl border border-[#E5EDF1] p-5">
              <h4 className="text-sm font-semibold text-[#172B3A] mb-3">Department-wise Patient Distribution</h4>
              <div className="h-[245px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.deptBreakdown} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                    <XAxis dataKey="department" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#E5EDF1', fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="patients" name="Patients" fill="#147F80" radius={[4, 4, 0, 0]} barSize={16} />
                    <Bar dataKey="visits" name="Total Visits" fill="#E5A23C" radius={[4, 4, 0, 0]} barSize={16} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-3 bg-white rounded-xl border border-[#E5EDF1] p-5">
              <h4 className="text-sm font-semibold text-[#172B3A] mb-3">Age-Group Distribution</h4>
              <div className="h-[245px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.ageData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
                    <XAxis dataKey="band" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#E5EDF1', fontSize: 12 }} />
                    <Bar dataKey="count" name="Patients" fill="#172B3A" radius={[4, 4, 0, 0]} barSize={22} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-3 bg-white rounded-xl border border-[#E5EDF1] p-5 flex flex-col justify-between">
              <h4 className="text-sm font-semibold text-[#172B3A]">Gender Distribution</h4>
              <div className="space-y-3 my-auto">
                {analyticsData.genderData.map((g) => {
                  const pct = patients.length ? Math.round((g.count / patients.length) * 100) : 0;
                  return (
                    <div key={g.gender} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#172B3A]">{g.gender}</span>
                        <span className="font-mono text-[#64748B]">{g.count} ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                        <div className="h-full bg-[#147F80] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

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
              className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Department</label>
              <select
                value={opForm.department}
                onChange={(e) => setOpForm({ ...opForm, department: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white"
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
                className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg bg-white"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-medium text-[#172B3A] mb-1">BP (mmHg)</label>
              <input
                value={opForm.bp}
                onChange={(e) => setOpForm({ ...opForm, bp: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-[#E5EDF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#172B3A] mb-1">Temp (°F)</label>
              <input
                value={opForm.tempF}
                onChange={(e) => setOpForm({ ...opForm, tempF: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-[#E5EDF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#172B3A] mb-1">SpO2 (%)</label>
              <input
                value={opForm.spo2}
                onChange={(e) => setOpForm({ ...opForm, spo2: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-[#E5EDF1] rounded-lg"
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
              className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-lg"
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
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-white"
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
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-white"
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
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-white"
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
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg"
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
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg"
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
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg"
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
