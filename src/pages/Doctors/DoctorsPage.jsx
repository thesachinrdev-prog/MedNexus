import React, { useState, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import dayjs from 'dayjs';
import {
  Plus,
  Eye,
  Edit3,
  Trash2,
  Phone,
  Clock,
  LayoutGrid,
  List,
  Search,
  X,
  RotateCcw,
  Download,
  CalendarPlus,
  CalendarClock,
  ArrowUpRight,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import DataTable from '../../components/tables/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import DoctorFormModal from '../../components/forms/DoctorFormModal';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { AdminPage } from '../../modules/admin/components/AdminUI';
import { formatINR } from '../../utils/formatters';
import { exportToCSV } from '../../utils/csvExport';
import { EASE_OUT } from '../../utils/motion';

import DoctorDetailDrawer from './components/DoctorDetailDrawer';
import DoctorOverviewTab from './components/DoctorOverviewTab';
import DoctorFacultyRail from './components/DoctorFacultyRail';

export default function DoctorsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const searchInputRef = useRef(null);

  const doctorsBase = location.pathname.startsWith('/receptionist')
    ? '/receptionist/doctors'
    : location.pathname.startsWith('/admin')
      ? '/admin/doctors'
      : '/doctors';

  const {
    doctors,
    departments,
    appointments,
    admissions,
    opVisits = [],
    getPatientById,
    deleteDoctor,
    updateDoctor,
    addToast,
  } = useHospital();

  const [activeTab, setActiveTab] = useState('directory');
  const [viewMode, setViewMode] = useState('grouped');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [specFilter, setSpecFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [bookDoctorId, setBookDoctorId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [quickManageDoc, setQuickManageDoc] = useState(null);
  const [quickFee, setQuickFee] = useState('');
  const [quickAvail, setQuickAvail] = useState('');
  const [quickStatus, setQuickStatus] = useState('Available');

  const specializations = useMemo(() => {
    const set = new Set(doctors.map((d) => d.specialization));
    return ['All', ...Array.from(set)];
  }, [doctors]);

  const workloadMap = useMemo(() => {
    const map = {};
    doctors.forEach((doc) => {
      const docApts = appointments.filter((a) => a.doctorId === doc.id);
      const completedApts = docApts.filter((a) => a.status === 'Completed').length;
      const upcomingApts = docApts.filter(
        (a) => a.status === 'Upcoming' || a.status === 'Pending'
      ).length;
      const activeIp = admissions.filter(
        (a) => a.doctorId === doc.id && a.status !== 'Discharged'
      ).length;
      const opCount = opVisits.filter((v) => v.doctorId === doc.id).length;
      const uniquePatients = new Set([
        ...docApts.map((a) => a.patientId),
        ...admissions.filter((a) => a.doctorId === doc.id).map((a) => a.patientId),
      ]).size;

      map[doc.id] = {
        totalApts: docApts.length,
        completedApts,
        upcomingApts,
        activeIp,
        opCount,
        uniquePatients,
      };
    });
    return map;
  }, [doctors, appointments, admissions, opVisits]);

  const maxLoad = useMemo(
    () =>
      Math.max(
        4,
        ...Object.values(workloadMap).map((w) => (w.upcomingApts || 0) + (w.activeIp || 0) + (w.completedApts || 0))
      ),
    [workloadMap]
  );

  const statusCounts = useMemo(
    () => ({
      total: doctors.length,
      available: doctors.filter((d) => d.status === 'Available').length,
      inConsult: doctors.filter((d) => d.status === 'In Consultation').length,
      onLeave: doctors.filter((d) => d.status === 'On Leave').length,
    }),
    [doctors]
  );

  const filteredDoctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesSearch =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.id.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.department.toLowerCase().includes(q) ||
        (doc.qualification || '').toLowerCase().includes(q);
      const matchesDept = deptFilter === 'All' || doc.department === deptFilter;
      const matchesSpec = specFilter === 'All' || doc.specialization === specFilter;
      const matchesStatus = statusFilter === 'All' || doc.status === statusFilter;
      return matchesSearch && matchesDept && matchesSpec && matchesStatus;
    });
  }, [doctors, search, deptFilter, specFilter, statusFilter]);

  // Group filtered specialists by department/specialty for showcase presentation
  const groupedBySpecialty = useMemo(() => {
    const groups = {};
    filteredDoctors.forEach((doc) => {
      const key = doc.department || 'General Medicine';
      if (!groups[key]) groups[key] = [];
      groups[key].push(doc);
    });
    return Object.entries(groups).sort((a, b) => b[1].length - a[1].length);
  }, [filteredDoctors]);

  const activeChips = [
    deptFilter !== 'All' && {
      key: 'dept',
      label: `Department: ${deptFilter}`,
      onClear: () => setDeptFilter('All'),
    },
    specFilter !== 'All' && {
      key: 'spec',
      label: `Specialty: ${specFilter}`,
      onClear: () => setSpecFilter('All'),
    },
    statusFilter !== 'All' && {
      key: 'status',
      label: `Duty: ${statusFilter}`,
      onClear: () => setStatusFilter('All'),
    },
  ].filter(Boolean);

  const resetFilters = () => {
    setSearch('');
    setDeptFilter('All');
    setSpecFilter('All');
    setStatusFilter('All');
  };

  const handleExportCSV = () => {
    exportToCSV(
      `mednexus-doctors-directory-${dayjs().format('YYYY-MM-DD')}`,
      [
        { label: 'Doctor ID', accessor: 'id' },
        { label: 'Name', accessor: 'name' },
        { label: 'Department', accessor: 'department' },
        { label: 'Specialization', accessor: 'specialization' },
        { label: 'Qualification', accessor: 'qualification' },
        { label: 'Experience (Yrs)', accessor: 'experience' },
        { label: 'Fee (INR)', accessor: 'consultationFee' },
        { label: 'Phone', accessor: 'phone' },
        { label: 'Availability', accessor: 'availability' },
        { label: 'Status', accessor: 'status' },
      ],
      filteredDoctors
    );
    addToast(`Exported ${filteredDoctors.length} doctor records to CSV.`, 'success', 'CSV Exported');
  };

  const openDoctorDrawer = (doc) => {
    setSelectedDoctorId(doc.id);
    setDrawerOpen(true);
  };

  const openQuickManage = (doc) => {
    setQuickManageDoc(doc);
    setQuickFee(String(doc.consultationFee));
    setQuickAvail(doc.availability);
    setQuickStatus(doc.status);
  };

  const saveQuickManage = (e) => {
    e.preventDefault();
    if (!quickManageDoc) return;
    updateDoctor(quickManageDoc.id, {
      consultationFee: Number(quickFee) || quickManageDoc.consultationFee,
      availability: quickAvail,
      status: quickStatus,
    });
    setQuickManageDoc(null);
  };

  const selectedDoctor = useMemo(
    () => doctors.find((d) => d.id === selectedDoctorId) || null,
    [doctors, selectedDoctorId]
  );

  const selectedDoctorAppointments = useMemo(() => {
    if (!selectedDoctor) return [];
    return appointments
      .filter((a) => a.doctorId === selectedDoctor.id)
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }, [selectedDoctor, appointments]);

  const tableColumns = [
    {
      key: 'name',
      label: 'Specialist',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-3 min-w-[215px]">
          <Avatar name={r.name} src={r.photo} size="sm" />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#172B3A] truncate">{r.name}</p>
            <p className="text-[11px] text-[#64748B] truncate">{r.qualification}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'id',
      label: 'ID',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-[11.5px] font-semibold text-[#147F80]">{r.id}</span>
      ),
    },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'specialization', label: 'Specialization', sortable: true },
    {
      key: 'experience',
      label: 'Experience',
      sortable: true,
      render: (r) => <span className="text-xs text-[#64748B] tabular-nums">{r.experience} yrs</span>,
    },
    {
      key: 'workload',
      label: 'Workload',
      render: (r) => {
        const w = workloadMap[r.id] || { upcomingApts: 0, activeIp: 0 };
        return (
          <span className="text-xs text-[#64748B] tabular-nums">
            {w.upcomingApts} queue · {w.activeIp} IP
          </span>
        );
      },
    },
    {
      key: 'consultationFee',
      label: 'Fee',
      sortable: true,
      render: (r) => (
        <span className="text-xs font-semibold text-[#172B3A] tabular-nums">
          {formatINR(r.consultationFee)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <Badge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => openDoctorDrawer(r)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
            title="Inspect Doctor Drawer"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingDoctor(r);
              setFormOpen(true);
            }}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F6F9]"
            title="Edit Credentials"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC5353] hover:bg-[#FEF2F2]"
            title="Remove Doctor"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const renderDoctorProfileCard = (doc) => {
    const load = workloadMap[doc.id] || {
      totalApts: 0,
      upcomingApts: 0,
      completedApts: 0,
      activeIp: 0,
      uniquePatients: 0,
    };
    const totalLoad = load.upcomingApts + load.activeIp + load.completedApts;
    const loadPct = Math.min(100, Math.round((totalLoad / maxLoad) * 100));

    return (
      <div
        key={doc.id}
        onClick={() => openDoctorDrawer(doc)}
        className="group bg-white rounded-xl border border-[#E5EDF1] hover:border-[#147F80]/55 p-4 sm:p-5 transition-all cursor-pointer flex flex-col justify-between gap-4 hover:shadow-[0_10px_24px_-14px_rgba(23,43,58,0.18)]"
      >
        <div className="space-y-3.5">
          {/* Portrait + Identity */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <Avatar name={doc.name} src={doc.photo} size="lg" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10.5px] font-semibold text-[#147F80]">
                    {doc.id}
                  </span>
                  <span className="text-[#CBD5E1]">&middot;</span>
                  <span className="text-[11px] font-medium text-[#64748B] tabular-nums">
                    {doc.experience} yrs exp
                  </span>
                </div>
                <h3 className="text-[15px] font-semibold text-[#172B3A] group-hover:text-[#147F80] transition-colors truncate mt-0.5">
                  {doc.name}
                </h3>
                <p className="text-xs font-medium text-[#64748B] truncate">{doc.specialization}</p>
              </div>
            </div>

            <Badge status={doc.status} />
          </div>

          {/* Credentials & Practice Info */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#F1F5F7]">
            <span className="text-[#334758] font-medium truncate max-w-[65%]">
              {doc.qualification}
            </span>
            <span className="font-semibold text-[#172B3A] tabular-nums">
              {formatINR(doc.consultationFee)} <span className="font-normal text-[#64748B]">/ visit</span>
            </span>
          </div>

          {/* Workload Visualizer */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#64748B] font-medium">Practice Workload</span>
              <span className="font-semibold text-[#172B3A] tabular-nums">
                {load.uniquePatients} patients · {load.upcomingApts} queued · {load.activeIp} IP
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#EDF2F5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#147F80] transition-all duration-300"
                style={{ width: `${Math.max(8, loadPct)}%` }}
              />
            </div>
          </div>

          {/* OP Window & Contact */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Clock className="w-3.5 h-3.5 text-[#147F80] shrink-0" />
              <span className="truncate">{doc.availability}</span>
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
              <Phone className="w-3 h-3 text-[#94A3B8]" />
              {doc.phone}
            </span>
          </div>
        </div>

        {/* Crisp Footer Controls */}
        <div
          className="pt-3 border-t border-[#F1F5F7] flex items-center justify-between gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setBookDoctorId(doc.id);
                setBookModalOpen(true);
              }}
              className="h-7 px-2.5 rounded-md bg-[#F0FDFA] hover:bg-[#CCFBF1]/70 border border-[#CCFBF1] text-[11.5px] font-semibold text-[#147F80] inline-flex items-center gap-1 transition-colors"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Book Slot
            </button>
            <button
              type="button"
              onClick={() => openQuickManage(doc)}
              className="h-7 px-2.5 rounded-md border border-[#E5EDF1] bg-white hover:border-[#CBD5E1] text-[11.5px] font-medium text-[#172B3A] transition-colors"
            >
              Fee / Status
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setEditingDoctor(doc);
                setFormOpen(true);
              }}
              className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7]"
              title="Edit Doctor"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(doc)}
              className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#64748B] hover:text-[#DC5353] hover:bg-[#FEF2F2]"
              title="Delete Doctor"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate(`${doctorsBase}/${doc.id}`)}
              className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
              title="Open Full Faculty Profile"
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <AdminPage>
      {/* 1. Open Editorial Faculty Header (Distinct from Patient & Staff) */}
      <header className="space-y-4 pb-3 border-b border-[#E5EDF1]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#147F80]">
              <span>MedNexus Medical Faculty</span>
              <span className="text-[#CBD5E1]">/</span>
              <span className="text-[#64748B]">Specialist Directory &amp; Schedules</span>
            </div>
            <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.032em] leading-[1.1] text-[#172B3A]">
              Doctors &amp; Specialists
            </h1>
            <p className="text-[14px] text-[#64748B] max-w-2xl leading-relaxed">
              Credentialed consultants grouped by clinical specialty with OP availability schedules and active patient workloads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCSV}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white hover:bg-[#FAFCFD] border border-[#E5EDF1] text-xs font-medium text-[#172B3A] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingDoctor(null);
                setFormOpen(true);
              }}
              className="h-9 inline-flex items-center gap-1.5 px-4 rounded-lg bg-[#172B3A] hover:bg-[#102630] active:scale-[0.99] text-xs font-semibold text-white shadow-[0_2px_6px_rgba(23,43,58,0.2)] transition-all"
            >
              <Plus className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>Add New Doctor</span>
            </button>
          </div>
        </div>

        {/* Typographic Duty Status Pulse + View Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'All', label: 'All Faculty', count: statusCounts.total, dot: null },
              { id: 'Available', label: 'Available', count: statusCounts.available, dot: 'bg-[#16A37A]' },
              { id: 'In Consultation', label: 'In Consultation', count: statusCounts.inConsult, dot: 'bg-[#147F80]' },
              { id: 'On Leave', label: 'On Leave', count: statusCounts.onLeave, dot: 'bg-[#D97706]' },
            ].map((st) => {
              const active = activeTab === 'directory' && statusFilter === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setActiveTab('directory');
                    setStatusFilter(st.id);
                  }}
                  className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                    active
                      ? 'bg-[#147F80] border-[#147F80] text-white font-semibold'
                      : 'bg-white border-[#E5EDF1] text-[#172B3A] hover:border-[#CBD5E1]'
                  }`}
                >
                  {st.dot && (
                    <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-white' : st.dot}`} />
                  )}
                  <span>{st.label}</span>
                  <span className={`font-mono text-[10.5px] tabular-nums ${active ? 'text-[#DDF4EF]' : 'text-[#64748B]'}`}>
                    {st.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-[#E5EDF1] bg-white p-0.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('directory');
                  setViewMode('grouped');
                }}
                className={`px-2.5 py-1 rounded-md font-medium inline-flex items-center gap-1.5 transition-colors ${
                  activeTab === 'directory' && viewMode === 'grouped'
                    ? 'bg-[#172B3A] text-white'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                By Specialty
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('directory');
                  setViewMode('table');
                }}
                className={`px-2.5 py-1 rounded-md font-medium inline-flex items-center gap-1.5 transition-colors ${
                  activeTab === 'directory' && viewMode === 'table'
                    ? 'bg-[#172B3A] text-white'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                Table
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('schedules')}
                className={`px-2.5 py-1 rounded-md font-medium inline-flex items-center gap-1.5 transition-colors ${
                  activeTab === 'schedules'
                    ? 'bg-[#172B3A] text-white'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                <CalendarClock className="w-3.5 h-3.5" />
                Schedule Matrix
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Workspace Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
        >
          {activeTab === 'directory' ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* Left 9 Cols: Integrated Search + Specialty-Grouped Directory / Roster */}
              <div className="xl:col-span-9 space-y-5 min-w-0">
                {/* Inline Search & Specialty Select Strip */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search specialist name, qualification, ID, or department..."
                      className="w-full h-9 pl-8 pr-7 text-xs bg-white border border-[#E5EDF1] hover:border-[#CBD5E1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 placeholder:text-[#94A3B8]"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        aria-label="Clear search"
                        className="p-0.5 text-[#94A3B8] hover:text-[#172B3A] absolute right-2 top-1/2 -translate-y-1/2"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <select
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    aria-label="Filter by department"
                    className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
                  >
                    <option value="All">All Departments</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={specFilter}
                    onChange={(e) => setSpecFilter(e.target.value)}
                    aria-label="Filter by specialization"
                    className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] max-w-[200px]"
                  >
                    {specializations.map((sp) => (
                      <option key={sp} value={sp}>
                        {sp === 'All' ? 'All Specializations' : sp}
                      </option>
                    ))}
                  </select>

                  {(search || activeChips.length > 0) && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="h-9 px-3 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-xs font-semibold text-[#147F80] inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  )}
                </div>

                {viewMode === 'table' ? (
                  <DataTable
                    columns={tableColumns}
                    data={filteredDoctors}
                    pageSize={10}
                    onRowClick={openDoctorDrawer}
                    emptyTitle="No matching specialists"
                    emptyDescription="Adjust active search or specialty filters."
                    emptyActionLabel="Add New Doctor"
                    onEmptyAction={() => {
                      setEditingDoctor(null);
                      setFormOpen(true);
                    }}
                  />
                ) : filteredDoctors.length === 0 ? (
                  <div className="bg-white rounded-xl border border-[#E5EDF1] p-6">
                    <EmptyState
                      title="No matching specialists"
                      description="Adjust your department, specialization, or availability filter."
                      actionLabel="Clear Filters"
                      onAction={resetFilters}
                    />
                  </div>
                ) : (
                  <div className="space-y-6">
                    {groupedBySpecialty.map(([deptName, docs]) => (
                      <section key={deptName} className="space-y-3">
                        <div className="flex items-center justify-between border-b border-[#E5EDF1] pb-2">
                          <div className="flex items-center gap-2.5">
                            <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
                              {deptName}
                            </h2>
                            <span className="font-mono text-[11px] font-semibold text-[#147F80] bg-[#F0FDFA] border border-[#CCFBF1] px-2 py-0.2 rounded-md tabular-nums">
                              {docs.length} Specialist{docs.length === 1 ? '' : 's'}
                            </span>
                          </div>
                          <span className="text-[11.5px] text-[#64748B]">
                            {docs.filter((d) => d.status === 'Available').length} available now
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {docs.map((doc) => renderDoctorProfileCard(doc))}
                        </div>
                      </section>
                    ))}
                  </div>
                )}
              </div>

              {/* Right 3 Cols: Live Department & Faculty Coverage Visualizer */}
              <div className="xl:col-span-3 min-w-0">
                <DoctorFacultyRail
                  doctors={doctors}
                  departments={departments}
                  appointments={appointments}
                  admissions={admissions}
                  deptFilter={deptFilter}
                  onSelectDept={setDeptFilter}
                  onOpenScheduleView={() => setActiveTab('schedules')}
                />
              </div>
            </div>
          ) : (
            <DoctorOverviewTab
              doctors={doctors}
              departments={departments}
              appointments={appointments}
              admissions={admissions}
              onSelectDoctor={openDoctorDrawer}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Slide-Over Doctor Profile Drawer */}
      <DoctorDetailDrawer
        isOpen={drawerOpen && Boolean(selectedDoctor)}
        onClose={() => setDrawerOpen(false)}
        doctor={selectedDoctor}
        workload={selectedDoctor ? workloadMap[selectedDoctor.id] : null}
        doctorAppointments={selectedDoctorAppointments}
        getPatientById={getPatientById}
        onStatusChange={(id, status) => updateDoctor(id, { status })}
        onManageSlotFee={(doc) => {
          setDrawerOpen(false);
          openQuickManage(doc);
        }}
        onBookAppointment={(docId) => {
          setDrawerOpen(false);
          setBookDoctorId(docId);
          setBookModalOpen(true);
        }}
        onEditDoctor={(doc) => {
          setDrawerOpen(false);
          setEditingDoctor(doc);
          setFormOpen(true);
        }}
        onOpenFullProfile={(docId) => {
          setDrawerOpen(false);
          navigate(`${doctorsBase}/${docId}`);
        }}
      />

      {/* Quick Availability & Fee Modal */}
      <Modal
        isOpen={Boolean(quickManageDoc)}
        onClose={() => setQuickManageDoc(null)}
        title={`Manage Availability & Fee · ${quickManageDoc?.name || ''}`}
        subtitle="Update consultation pricing, OP window, or real-time duty status."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setQuickManageDoc(null)}>
              Cancel
            </Button>
            <Button type="submit" form="quick-doc-form" size="sm">
              Save Changes
            </Button>
          </>
        }
      >
        <form id="quick-doc-form" onSubmit={saveQuickManage} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Consultation Fee (₹)
            </label>
            <input
              type="number"
              min="100"
              step="50"
              value={quickFee}
              onChange={(e) => setQuickFee(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Availability Window
            </label>
            <input
              type="text"
              value={quickAvail}
              onChange={(e) => setQuickAvail(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Duty Status</label>
            <select
              value={quickStatus}
              onChange={(e) => setQuickStatus(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white focus:outline-none focus:border-[#147F80]"
            >
              <option value="Available">Available</option>
              <option value="In Consultation">In Consultation</option>
              <option value="On Leave">On Leave</option>
            </select>
          </div>
        </form>
      </Modal>

      <DoctorFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingDoctor(null);
        }}
        initialData={editingDoctor}
      />

      <AppointmentFormModal
        isOpen={bookModalOpen}
        onClose={() => {
          setBookModalOpen(false);
          setBookDoctorId('');
        }}
        defaultDoctorId={bookDoctorId}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteDoctor(deleteTarget.id)}
        title="Remove Doctor"
        message={`Are you sure you want to remove ${deleteTarget?.name} (${deleteTarget?.id}) from the hospital directory?`}
        confirmLabel="Remove Doctor"
      />
    </AdminPage>
  );
}
