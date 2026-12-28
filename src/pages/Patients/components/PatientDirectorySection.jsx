import React, { useState, useRef, useEffect, useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Search,
  X,
  RotateCcw,
  Eye,
  Edit3,
  MoreHorizontal,
  CalendarPlus,
  ClipboardList,
  BedDouble,
  Trash2,
  ArrowUpRight,
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import EmptyState from '../../../components/common/EmptyState';
import { calculateAge, formatDate } from '../../../utils/formatters';
import { EASE_OUT } from '../../../utils/motion';

const BLOOD_GROUPS = ['All', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const STATUS_OPTIONS = ['Active', 'Outpatient', 'Admitted', 'Discharged'];

const PRIORITY_STYLE = {
  CRITICAL: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]',
  'HIGH PRIORITY': 'text-[#C2410C] bg-[#FFF7ED] border-[#FED7AA]',
  'SPECIAL CARE': 'text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]',
};

const PRIORITY_DOT = {
  CRITICAL: 'bg-[#DC5353]',
  'HIGH PRIORITY': 'bg-[#EA580C]',
  'SPECIAL CARE': 'bg-[#D97706]',
};

const STATUS_SELECT_CLS = {
  Active: 'bg-[#ECFDF5] text-[#15803D] border-[#A7F3D0]',
  Outpatient: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
  Admitted: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  Discharged: 'bg-[#F8FAFC] text-[#475569] border-[#E5EDF1]',
};

/**
 * Clean Clinical Patient Directory:
 * - Unified h-9 horizontal toolbar (search, acuity segment, attribute drawer, sort)
 * - Fixed-column 5-column table on desktop (aligned baselines & row padding)
 * - Structured mobile/tablet list cards below lg breakpoint
 */
export default function PatientDirectorySection({
  filteredPatients,
  allPatients,
  totalPatientsCount,
  patientMetaMap,
  admissions = [],
  clinicalAlerts = [],
  getDoctorById,
  departments,
  searchInputRef,
  search,
  onSearchChange,
  genderFilter,
  onGenderChange,
  bloodFilter,
  onBloodChange,
  statusFilter,
  onStatusChange,
  deptFilter,
  onDeptChange,
  dateFilter,
  onDateChange,
  customDate,
  onCustomDateChange,
  priorityFilter,
  onPriorityChange,
  onResetFilters,
  onUpdateStatus,
  onOpenDrawer,
  onOpenFullProfile,
  onEditPatient,
  onBookAppointment,
  onRegisterOP,
  onAdmitPatient,
  onDeletePatient,
  onAddNewPatient,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState('priority');
  const [sortDir, setSortDir] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openMenuId, setOpenMenuId] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const closeMenu = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setOpenMenuId(null);
    };
    document.addEventListener('mousedown', closeMenu);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', closeMenu);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  const priorityCounts = useMemo(() => {
    const c = { All: allPatients.length, CRITICAL: 0, 'HIGH PRIORITY': 0, 'SPECIAL CARE': 0 };
    allPatients.forEach((p) => {
      if (c[p.carePriority] !== undefined) c[p.carePriority] += 1;
    });
    return c;
  }, [allPatients]);

  const sortedPatients = useMemo(() => {
    const rank = { CRITICAL: 4, 'HIGH PRIORITY': 3, 'SPECIAL CARE': 2, NORMAL: 1 };
    const list = [...filteredPatients].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'priority') {
        cmp = (rank[a.carePriority || 'NORMAL'] || 1) - (rank[b.carePriority || 'NORMAL'] || 1);
        if (cmp === 0) {
          cmp = String(patientMetaMap[a.id]?.lastVisit || '').localeCompare(
            String(patientMetaMap[b.id]?.lastVisit || '')
          );
        }
      } else if (sortBy === 'name') {
        cmp = String(a.fullName || '').localeCompare(String(b.fullName || ''));
      } else if (sortBy === 'lastVisit') {
        cmp = String(patientMetaMap[a.id]?.lastVisit || '').localeCompare(
          String(patientMetaMap[b.id]?.lastVisit || '')
        );
      } else if (sortBy === 'age') {
        cmp = Number(calculateAge(a.dob) || 0) - Number(calculateAge(b.dob) || 0);
      } else {
        cmp = String(a.registrationDate || a.registeredDate || '').localeCompare(
          String(b.registrationDate || b.registeredDate || '')
        );
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [filteredPatients, sortBy, sortDir, patientMetaMap]);

  const totalPages = Math.max(1, Math.ceil(sortedPatients.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedPatients.slice(start, start + pageSize);
  }, [sortedPatients, safePage, pageSize]);

  const activeChips = [
    priorityFilter !== 'All' && {
      key: 'priority',
      label: `Priority: ${priorityFilter}`,
      onClear: () => onPriorityChange('All'),
    },
    genderFilter !== 'All' && {
      key: 'gender',
      label: `Gender: ${genderFilter}`,
      onClear: () => onGenderChange('All'),
    },
    bloodFilter !== 'All' && {
      key: 'blood',
      label: `Blood: ${bloodFilter}`,
      onClear: () => onBloodChange('All'),
    },
    statusFilter !== 'All' && {
      key: 'status',
      label: `Status: ${statusFilter}`,
      onClear: () => onStatusChange('All'),
    },
    deptFilter !== 'All' && {
      key: 'dept',
      label: `Department: ${deptFilter}`,
      onClear: () => onDeptChange('All'),
    },
    dateFilter !== 'All' && {
      key: 'date',
      label:
        dateFilter === 'Custom' && customDate
          ? `Registered: ${formatDate(customDate)}`
          : `Registered: ${dateFilter}`,
      onClear: () => {
        onDateChange('All');
        onCustomDateChange('');
      },
    },
  ].filter(Boolean);

  const hasFilters = Boolean(search) || activeChips.length > 0;
  const activeFilterCount = activeChips.length;

  const renderActionsCluster = (row, idPrefix = 'd') => {
    const isMenuOpen = openMenuId === `${idPrefix}-${row.id}`;
    return (
      <div
        className="inline-flex items-center justify-end gap-1"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onOpenDrawer(row)}
          className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#147F80] hover:text-[#147F80] text-[12.5px] font-medium text-[#172B3A] inline-flex items-center gap-1.5 transition-colors duration-150"
          title="View Patient Dossier"
        >
          <Eye className="w-3.5 h-3.5" strokeWidth={1.85} />
          <span className="hidden xl:inline">Dossier</span>
        </button>

        <button
          type="button"
          onClick={() => onEditPatient(row)}
          className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-transparent hover:border-[#E5EDF1] text-[#64748B] hover:text-[#172B3A] hover:bg-[#FAFBFC] transition-colors duration-150"
          title="Edit Patient"
          aria-label={`Edit ${row.fullName}`}
        >
          <Edit3 className="w-3.5 h-3.5" strokeWidth={1.85} />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenMenuId(isMenuOpen ? null : `${idPrefix}-${row.id}`)
            }
            aria-expanded={isMenuOpen}
            aria-label={`More actions for ${row.fullName}`}
            className={`h-8 w-8 inline-flex items-center justify-center rounded-lg border transition-colors duration-150 ${
              isMenuOpen
                ? 'bg-[#172B3A] border-[#172B3A] text-white'
                : 'border-transparent text-[#64748B] hover:text-[#172B3A] hover:bg-[#FAFBFC] hover:border-[#E5EDF1]'
            }`}
            title="More Actions"
          >
            <MoreHorizontal className="w-4 h-4" strokeWidth={1.85} />
          </button>

          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                ref={menuRef}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 4, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={shouldReduceMotion ? false : { opacity: 0, y: 4, scale: 0.985 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
                className="absolute right-0 top-9 w-52 rounded-xl border border-[#E5EDF1] bg-white shadow-[0_14px_34px_-10px_rgba(23,43,58,0.16)] z-40 p-1.5 text-left"
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuId(null);
                    onOpenFullProfile(row.id);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-[12.5px] font-semibold text-[#172B3A] hover:bg-[#F0FDFA] hover:text-[#147F80] rounded-lg transition-colors"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#147F80]" />
                  Open Full EHR Chart
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuId(null);
                    onBookAppointment(row.id);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-[12.5px] font-medium text-[#172B3A] hover:bg-[#FAFBFC] rounded-lg transition-colors"
                >
                  <CalendarPlus className="w-3.5 h-3.5 text-[#147F80]" />
                  Book Appointment
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuId(null);
                    onRegisterOP(row.id);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-[12.5px] font-medium text-[#172B3A] hover:bg-[#FAFBFC] rounded-lg transition-colors"
                >
                  <ClipboardList className="w-3.5 h-3.5 text-[#4285C5]" />
                  Register OP Visit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuId(null);
                    onAdmitPatient(row.id);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-[12.5px] font-medium text-[#172B3A] hover:bg-[#FAFBFC] rounded-lg transition-colors"
                >
                  <BedDouble className="w-3.5 h-3.5 text-[#E5A329]" />
                  Admit Inpatient
                </button>
                <div className="my-1 border-t border-[#F1F5F7]" />
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuId(null);
                    onDeletePatient(row);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-[12.5px] font-medium text-[#DC5353] hover:bg-[#FEF2F2] rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Record
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Unified Horizontal Filter & Search Toolbar (36px uniform controls) */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] px-3.5 py-2.5 flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
        {/* Left: Search + Clinical Priority Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0">
          <div className="relative w-full sm:w-64 lg:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.85}
            />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search name, ID, or phone..."
              aria-label="Search patients"
              className="w-full h-9 pl-9 pr-8 text-[13px] bg-[#FAFBFC] border border-[#E5EDF1] hover:border-[#CBD5E1] rounded-lg text-[#172B3A] focus:outline-none focus:bg-white focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/10 placeholder:text-[#94A3B8] transition-all duration-150"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear patient search"
                className="p-1 text-[#94A3B8] hover:text-[#172B3A] absolute right-2 top-1/2 -translate-y-1/2"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter by clinical priority"
            className="inline-flex flex-wrap sm:flex-nowrap items-center p-0.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] gap-0.5"
          >
            {[
              { id: 'All', label: 'All' },
              { id: 'CRITICAL', label: 'Critical', count: priorityCounts.CRITICAL },
              { id: 'HIGH PRIORITY', label: 'High', count: priorityCounts['HIGH PRIORITY'] },
              { id: 'SPECIAL CARE', label: 'Special', count: priorityCounts['SPECIAL CARE'] },
            ].map((item) => {
              const active = priorityFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onPriorityChange(item.id);
                    setCurrentPage(1);
                  }}
                  className={`h-8 px-2.5 rounded-md text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-[#172B3A] text-white'
                      : 'text-[#64748B] hover:text-[#172B3A] hover:bg-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.count !== undefined && item.count > 0 && (
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        active ? 'text-[#5EEAD4]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Attributes Filter Toggle + Sorting */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            className={`h-9 px-3 rounded-lg border text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors duration-150 ${
              filtersOpen || activeFilterCount > 0
                ? 'bg-[#F0FDFA] border-[#147F80]/40 text-[#147F80]'
                : 'bg-white border-[#E5EDF1] text-[#172B3A] hover:border-[#CBD5E1] hover:bg-[#FAFBFC]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.85} />
            <span>Attributes</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-[#147F80] text-white text-[10.5px] font-semibold leading-none tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="inline-flex items-center h-9 rounded-lg border border-[#E5EDF1] bg-white overflow-hidden">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort patients by"
              className="h-full pl-3 pr-2 text-[13px] font-medium text-[#172B3A] bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="priority">Sort: Priority</option>
              <option value="lastVisit">Sort: Latest Visit</option>
              <option value="name">Sort: Name</option>
              <option value="age">Sort: Age</option>
              <option value="regDate">Sort: Reg Date</option>
            </select>
            <button
              type="button"
              onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
              title={`Toggle sort direction (${sortDir === 'asc' ? 'Ascending' : 'Descending'})`}
              aria-label="Toggle sort direction"
              className="h-full px-2.5 border-l border-[#E5EDF1] text-[#64748B] hover:text-[#147F80] hover:bg-[#FAFBFC] transition-colors"
            >
              <ArrowUpDown className="w-3.5 h-3.5" strokeWidth={1.85} />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Compact Attribute Filter Panel */}
      <AnimatePresence>
        {filtersOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <div className="bg-white rounded-xl border border-[#E5EDF1] p-3.5 flex flex-wrap items-center gap-2.5">
              <select
                value={genderFilter}
                onChange={(e) => {
                  onGenderChange(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by gender"
                className="h-9 px-3 text-[13px] font-medium border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                <option value="All">Gender: All</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              <select
                value={bloodFilter}
                onChange={(e) => {
                  onBloodChange(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by blood group"
                className="h-9 px-3 text-[13px] font-medium border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg === 'All' ? 'Blood Group: All' : `Blood: ${bg}`}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  onStatusChange(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by status"
                className="h-9 px-3 text-[13px] font-medium border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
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
                onChange={(e) => {
                  onDeptChange(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by department"
                className="h-9 px-3 text-[13px] font-medium border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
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
                onChange={(e) => {
                  onDateChange(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by registration date"
                className="h-9 px-3 text-[13px] font-medium border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
              >
                <option value="All">Registered: Any Time</option>
                <option value="Today">Registered Today</option>
                <option value="Last7">Last 7 Days</option>
                <option value="Last30">Last 30 Days</option>
                <option value="Custom">Specific Date</option>
              </select>

              {dateFilter === 'Custom' && (
                <input
                  type="date"
                  value={customDate}
                  onChange={(e) => onCustomDateChange(e.target.value)}
                  className="h-9 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] focus:outline-none focus:border-[#147F80]"
                />
              )}

              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    onResetFilters();
                    setCurrentPage(1);
                  }}
                  className="ml-auto h-9 inline-flex items-center gap-1.5 px-3 text-[12.5px] font-semibold text-[#147F80] hover:bg-[#F0FDFA] rounded-lg transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear All
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Filter Summary */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
          <span className="text-[#64748B]">
            Showing <strong className="text-[#172B3A] tabular-nums">{sortedPatients.length}</strong> of{' '}
            {totalPatientsCount} patients
          </span>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onClear}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#E5EDF1] hover:border-[#147F80] text-[12px] font-medium text-[#172B3A] transition-colors"
            >
              <span>{chip.label}</span>
              <X className="w-3 h-3 text-[#64748B]" />
            </button>
          ))}
          {!filtersOpen && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-[12px] font-semibold text-[#147F80] hover:underline"
            >
              Reset
            </button>
          )}
        </div>
      )}

      {/* Main Aligned 5-Column Patient Directory */}
      {sortedPatients.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E5EDF1]">
          <EmptyState
            title="No matching patient records"
            description="Clear active filters or register a new patient record."
            actionLabel="Add New Patient"
            onAction={onAddNewPatient}
          />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-visible">
          {/* Desktop & Laptop 5-Column Fixed-Proportion Clinical Table */}
          <div className="hidden lg:block overflow-visible">
            <table className="w-full table-fixed border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5EDF1] bg-[#FAFBFC] text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  <th scope="col" className="w-[28%] pl-5 pr-4 py-3 font-semibold">
                    Patient Identity
                  </th>
                  <th scope="col" className="w-[25%] px-4 py-3 font-semibold">
                    Clinical Information
                  </th>
                  <th scope="col" className="w-[19%] px-4 py-3 font-semibold">
                    Encounter &amp; Admission
                  </th>
                  <th scope="col" className="w-[14%] px-4 py-3 font-semibold">
                    Patient Status
                  </th>
                  <th scope="col" className="w-[14%] pl-4 pr-5 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <motion.tbody
                key={`${safePage}-${priorityFilter}-${statusFilter}-${sortBy}-${sortDir}`}
                initial={shouldReduceMotion ? false : { opacity: 0.7 }}
                animate={{ opacity: 1 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
                className="divide-y divide-[#F1F5F7]"
              >
                {paginated.map((row) => {
                  const meta = patientMetaMap[row.id] || {};
                  const activeAdm = admissions.find(
                    (a) => a.patientId === row.id && a.status !== 'Discharged'
                  );
                  const openAlerts = clinicalAlerts.filter(
                    (a) => a.patientId === row.id && a.status !== 'RESOLVED'
                  ).length;
                  const doctor = row.assignedDoctorId ? getDoctorById?.(row.assignedDoctorId) : null;
                  const priority = row.carePriority || 'NORMAL';
                  const hasElevatedPriority = priority !== 'NORMAL' && PRIORITY_STYLE[priority];

                  return (
                    <tr
                      key={row.id}
                      onClick={() => onOpenDrawer(row)}
                      className="group relative hover:bg-[#FAFBFC] transition-colors duration-150 cursor-pointer"
                    >
                      {/* 1. Patient Identity */}
                      <td className="pl-5 pr-4 py-3.5 align-middle relative">
                        {PRIORITY_DOT[priority] && (
                          <span
                            aria-hidden="true"
                            className={`absolute inset-y-2.5 left-0 w-[3px] rounded-r ${PRIORITY_DOT[priority]}`}
                          />
                        )}
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar name={row.fullName} src={row.photo} size="md" />
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-baseline gap-2 min-w-0">
                              <span className="text-[14px] font-semibold text-[#172B3A] group-hover:text-[#147F80] transition-colors truncate">
                                {row.fullName}
                              </span>
                              <span className="font-mono text-[12px] font-medium text-[#64748B] shrink-0">
                                {row.id}
                              </span>
                            </div>
                            <p className="text-[12.5px] text-[#64748B] tabular-nums truncate">
                              {calculateAge(row.dob)} yrs &middot; {row.gender} &middot; {row.phone}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* 2. Clinical Information */}
                      <td className="px-4 py-3.5 align-middle">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[13.5px] font-medium text-[#172B3A] truncate">
                              {meta.department || 'General Medicine'}
                            </span>
                            {hasElevatedPriority && (
                              <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold border shrink-0 leading-none ${PRIORITY_STYLE[priority]}`}
                              >
                                {priority === 'HIGH PRIORITY'
                                  ? 'High Priority'
                                  : priority === 'SPECIAL CARE'
                                  ? 'Special Care'
                                  : 'Critical'}
                              </span>
                            )}
                          </div>
                          <p className="text-[12.5px] text-[#64748B] truncate">
                            {doctor?.name || 'On-Call Physician'}
                            {row.allergies ? (
                              <span className="text-[#B45309] font-medium">
                                {' '}
                                &middot; Allergy: {row.allergies}
                              </span>
                            ) : null}
                          </p>
                        </div>
                      </td>

                      {/* 3. Encounter & Admission */}
                      <td className="px-4 py-3.5 align-middle">
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-[13.5px] font-medium text-[#172B3A] tabular-nums truncate">
                            {formatDate(meta.lastVisit)}
                          </p>
                          <p className="text-[12.5px] text-[#64748B] truncate tabular-nums">
                            {meta.visitCount || 0} visit{meta.visitCount === 1 ? '' : 's'}
                            {activeAdm ? (
                              <span className="font-medium text-[#147F80]">
                                {' '}
                                &middot; {activeAdm.ward.replace(' Ward', '')} &middot; {activeAdm.bedNumber}
                              </span>
                            ) : null}
                          </p>
                        </div>
                      </td>

                      {/* 4. Patient Status */}
                      <td
                        className="px-4 py-3.5 align-middle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="space-y-1">
                          <div className="relative inline-block">
                            <select
                              value={row.status}
                              onChange={(e) => onUpdateStatus(row.id, e.target.value)}
                              aria-label={`Change status for ${row.fullName}`}
                              className={`appearance-none h-7 pl-2.5 pr-6 rounded-md text-[12px] font-medium border cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#147F80]/20 transition-colors ${
                                STATUS_SELECT_CLS[row.status] ||
                                'bg-[#F8FAFC] text-[#172B3A] border-[#E5EDF1]'
                              }`}
                            >
                              {STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st} className="bg-white text-[#172B3A]">
                                  {st}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 opacity-70" />
                          </div>
                          {openAlerts > 0 && (
                            <p className="text-[11.5px] font-medium text-[#DC5353]">
                              {openAlerts} active alert{openAlerts > 1 ? 's' : ''}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* 5. Actions */}
                      <td className="pl-4 pr-5 py-3.5 align-middle text-right">
                        {renderActionsCluster(row, 'd')}
                      </td>
                    </tr>
                  );
                })}
              </motion.tbody>
            </table>
          </div>

          {/* Mobile & Tablet Structured Record Cards (< lg) */}
          <div className="lg:hidden divide-y divide-[#F1F5F7]">
            {paginated.map((row) => {
              const meta = patientMetaMap[row.id] || {};
              const activeAdm = admissions.find(
                (a) => a.patientId === row.id && a.status !== 'Discharged'
              );
              const openAlerts = clinicalAlerts.filter(
                (a) => a.patientId === row.id && a.status !== 'RESOLVED'
              ).length;
              const doctor = row.assignedDoctorId ? getDoctorById?.(row.assignedDoctorId) : null;
              const priority = row.carePriority || 'NORMAL';
              const hasElevatedPriority = priority !== 'NORMAL' && PRIORITY_STYLE[priority];

              return (
                <div
                  key={`m-${row.id}`}
                  onClick={() => onOpenDrawer(row)}
                  className="p-4 space-y-3 hover:bg-[#FAFBFC] transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={row.fullName} src={row.photo} size="md" />
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-[14px] font-semibold text-[#172B3A] truncate">
                            {row.fullName}
                          </span>
                          <span className="font-mono text-[12px] text-[#64748B]">
                            {row.id}
                          </span>
                        </div>
                        <p className="text-[12.5px] text-[#64748B] tabular-nums mt-0.5">
                          {calculateAge(row.dob)} yrs &middot; {row.gender} &middot; {row.phone}
                        </p>
                      </div>
                    </div>

                    {hasElevatedPriority && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[11px] font-semibold border shrink-0 ${PRIORITY_STYLE[priority]}`}
                      >
                        {priority === 'HIGH PRIORITY'
                          ? 'High Priority'
                          : priority === 'SPECIAL CARE'
                          ? 'Special Care'
                          : 'Critical'}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12.5px] pt-1">
                    <div>
                      <span className="font-medium text-[#172B3A]">
                        {meta.department || 'General Medicine'}
                      </span>
                      <span className="text-[#64748B]">
                        {' '}
                        &middot; {doctor?.name || 'On-Call Physician'}
                      </span>
                      {row.allergies && (
                        <p className="text-[#B45309] font-medium mt-0.5">
                          Allergy: {row.allergies}
                        </p>
                      )}
                    </div>

                    <div className="sm:text-right text-[#64748B] tabular-nums">
                      <span className="font-medium text-[#172B3A]">
                        {formatDate(meta.lastVisit)}
                      </span>{' '}
                      &middot; {meta.visitCount || 0} visits
                      {activeAdm && (
                        <p className="text-[#147F80] font-medium mt-0.5">
                          {activeAdm.ward.replace(' Ward', '')} &middot; {activeAdm.bedNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1F5F7]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-2">
                      <div className="relative inline-block">
                        <select
                          value={row.status}
                          onChange={(e) => onUpdateStatus(row.id, e.target.value)}
                          aria-label={`Change status for ${row.fullName}`}
                          className={`appearance-none h-7 pl-2.5 pr-6 rounded-md text-[12px] font-medium border cursor-pointer focus:outline-none ${
                            STATUS_SELECT_CLS[row.status] ||
                            'bg-[#F8FAFC] text-[#172B3A] border-[#E5EDF1]'
                          }`}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st} className="bg-white text-[#172B3A]">
                              {st}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 opacity-70" />
                      </div>
                      {openAlerts > 0 && (
                        <span className="text-[11.5px] font-medium text-[#DC5353]">
                          {openAlerts} alert{openAlerts > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    {renderActionsCluster(row, 'm')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Balanced Pagination Footer */}
          {sortedPatients.length > 5 && (
            <div className="px-5 py-3 border-t border-[#E5EDF1] bg-[#FAFBFC] rounded-b-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px] text-[#64748B]">
              <div className="flex items-center gap-3 flex-wrap">
                <span>
                  Showing{' '}
                  <strong className="text-[#172B3A] tabular-nums">
                    {(safePage - 1) * pageSize + 1}
                  </strong>
                  &ndash;
                  <strong className="text-[#172B3A] tabular-nums">
                    {Math.min(safePage * pageSize, sortedPatients.length)}
                  </strong>{' '}
                  of <strong className="text-[#172B3A] tabular-nums">{sortedPatients.length}</strong>{' '}
                  patients
                </span>
                <label className="inline-flex items-center gap-1.5">
                  <span>Rows:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="h-7 px-2 rounded border border-[#E5EDF1] bg-white text-[#172B3A] text-[12.5px] font-medium"
                  >
                    {[10, 20, 35, 50].map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg border border-[#E5EDF1] bg-white text-[#172B3A] hover:bg-[#F1F5F7] disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Prev
                  </button>
                  <span className="px-2.5 font-medium text-[#172B3A] tabular-nums">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg border border-[#E5EDF1] bg-white text-[#172B3A] hover:bg-[#F1F5F7] disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  >
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
