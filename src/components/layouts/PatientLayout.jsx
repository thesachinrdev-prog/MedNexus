import React, { useState, useMemo, useRef, useEffect } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import dayjs from 'dayjs';
import {
  LayoutDashboard,
  Stethoscope,
  CalendarPlus,
  CalendarClock,
  FileHeart,
  Activity,
  Pill,
  FlaskConical,
  ReceiptIndianRupee,
  UserCircle2,
  Settings,
  Menu,
  X,
  Search,
  Bell,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  ArrowLeftRight,
  CheckCheck,
  Calendar,
  FileText,
  Building2,
  Droplets,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { useUser, ROLE_PROFILES } from '../../context/UserContext';
import Avatar from '../common/Avatar';
import ToastContainer from '../common/ToastContainer';
import WorkspaceSwitcher from '../navigation/WorkspaceSwitcher';
import mednexusLogo from '../../assets/mednexus-logo.png';
import { EASE_OUT, popoverMotion } from '../../utils/motion';

const PATIENT_NAV = [
  {
    id: 'my-health',
    label: 'MY HEALTH',
    items: [
      { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    id: 'appointments',
    label: 'CARE & VISITS',
    items: [
      { label: 'Find Doctors', path: '/patient/doctors', icon: Stethoscope },
      { label: 'Book Appointment', path: '/patient/book', icon: CalendarPlus },
      { label: 'My Appointments', path: '/patient/appointments', icon: CalendarClock },
    ],
  },
  {
    id: 'records',
    label: 'MEDICAL RECORDS',
    items: [
      { label: 'Health Report', path: '/patient/records', icon: FileHeart },
      { label: 'Health Analytics', path: '/patient/health-history', icon: Activity },
      { label: 'Prescriptions', path: '/patient/prescriptions', icon: Pill },
      { label: 'Laboratory Reports', path: '/patient/reports', icon: FlaskConical },
    ],
  },
  {
    id: 'finance',
    label: 'BILLING',
    items: [
      { label: 'Billing & Payments', path: '/patient/billing', icon: ReceiptIndianRupee },
    ],
  },
  {
    id: 'account',
    label: 'ACCOUNT',
    items: [
      { label: 'My Profile', path: '/patient/profile', icon: UserCircle2 },
      { label: 'Settings', path: '/patient/settings', icon: Settings },
    ],
  },
];

const ROUTE_TITLES = {
  '/patient/dashboard': 'My Health',
  '/patient/doctors': 'Find Doctors',
  '/patient/book': 'Book Appointment',
  '/patient/appointments': 'My Appointments',
  '/patient/records': 'Health Report',
  '/patient/health-history': 'Health Analytics',
  '/patient/prescriptions': 'Prescriptions',
  '/patient/reports': 'Laboratory Reports',
  '/patient/billing': 'Billing & Payments',
  '/patient/profile': 'My Profile',
  '/patient/settings': 'Account Settings',
};

export default function PatientLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const {
    settings,
    patients,
    doctors,
    appointments,
    prescriptions,
    labRequests,
    invoices,
    getDoctorById,
    readNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    addToast,
  } = useHospital();

  const {
    switchRole,
    logout,
    currentUser,
    activePatientId,
  } = useUser();

  const activePatientRecord = useMemo(
    () => patients.find((p) => p.id === activePatientId) || patients[0] || null,
    [patients, activePatientId]
  );

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const roleRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (currentUser?.role !== 'patient') {
      switchRole('patient');
    }
  }, [currentUser?.role, switchRole]);

  useEffect(() => {
    const onOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchFocused(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (roleRef.current && !roleRef.current.contains(e.target)) setRoleMenuOpen(false);
    };
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
        setProfileOpen(false);
        setRoleMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const portalProfile = ROLE_PROFILES.patient;

  const isRouteActive = (path) => {
    if (location.pathname === path) return true;
    if (path.endsWith('/dashboard')) return false;
    return location.pathname.startsWith(`${path}/`);
  };

  const breadcrumbs = useMemo(() => {
    const matchedTitle = ROUTE_TITLES[location.pathname] || 'My Health';
    return [
      { label: 'Patient Portal', path: '/patient/dashboard' },
      { label: matchedTitle, path: location.pathname },
    ];
  }, [location.pathname]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    const pid = activePatientRecord?.id || activePatientId;

    doctors
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.department.toLowerCase().includes(q) ||
          (d.specialization || '').toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((d) =>
        results.push({
          id: d.id,
          type: d.department,
          title: d.name,
          subtitle: `${d.specialization} · ${d.qualification}`,
          path: '/patient/doctors',
          state: { query: d.name },
          icon: Stethoscope,
        })
      );

    (appointments || [])
      .filter(
        (a) =>
          a.patientId === pid &&
          (a.department.toLowerCase().includes(q) ||
            (a.reason || '').toLowerCase().includes(q) ||
            a.id.toLowerCase().includes(q))
      )
      .slice(0, 2)
      .forEach((a) =>
        results.push({
          id: a.id,
          type: 'Appointment',
          title: `${a.department} · ${dayjs(a.date).format('DD MMM')}`,
          subtitle: `${getDoctorById?.(a.doctorId)?.name || a.doctorId} · ${a.timeSlot}`,
          path: '/patient/appointments',
          icon: CalendarClock,
        })
      );

    (prescriptions || [])
      .filter((rx) => rx.patientId === pid && rx.medication.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((rx) =>
        results.push({
          id: rx.id,
          type: 'Prescription',
          title: rx.medication,
          subtitle: `${rx.dosage} · ${rx.frequency}`,
          path: '/patient/prescriptions',
          icon: Pill,
        })
      );

    (labRequests || [])
      .filter((l) => l.patientId === pid && l.testName.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((l) =>
        results.push({
          id: l.id,
          type: 'Lab Report',
          title: l.testName,
          subtitle: `${l.testStatus} · ${l.resultStatus}`,
          path: '/patient/reports',
          icon: FileText,
        })
      );

    (invoices || [])
      .filter(
        (inv) =>
          inv.patientId === pid &&
          (inv.id.toLowerCase().includes(q) || inv.department.toLowerCase().includes(q))
      )
      .slice(0, 2)
      .forEach((inv) =>
        results.push({
          id: inv.id,
          type: 'Billing',
          title: `${inv.id} · ${inv.department}`,
          subtitle: `₹${Number(inv.totalAmount).toLocaleString('en-IN')} · ${inv.paymentStatus}`,
          path: '/patient/billing',
          icon: ReceiptIndianRupee,
        })
      );

    return results;
  }, [
    searchQuery,
    activePatientRecord,
    activePatientId,
    doctors,
    appointments,
    prescriptions,
    labRequests,
    invoices,
    getDoctorById,
  ]);

  const roleNotifications = useMemo(() => {
    const pid = activePatientRecord?.id || activePatientId;
    const upcoming = appointments
      .filter((a) => a.patientId === pid && (a.status === 'Upcoming' || a.status === 'Pending'))
      .sort((a, b) => a.date.localeCompare(b.date))[0];
    const latestLab = labRequests.find((l) => l.patientId === pid && l.testStatus === 'Completed');
    const unpaidInv = invoices.find(
      (inv) =>
        inv.patientId === pid &&
        (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0) > 0
    );

    const items = [];
    if (upcoming) {
      const doc = getDoctorById?.(upcoming.doctorId);
      items.push({
        id: `pat-apt-${upcoming.id}`,
        title: `Upcoming ${upcoming.type || 'Appointment'}`,
        description: `${doc?.name || upcoming.doctorId} · ${dayjs(upcoming.date).format('DD MMM YYYY')} at ${upcoming.timeSlot}`,
        category: 'Appointments',
        link: '/patient/appointments',
        severity: 'info',
      });
    }
    if (latestLab) {
      items.push({
        id: `pat-lab-${latestLab.id}`,
        title: `${latestLab.testName} Report Ready`,
        description: `Result status: ${latestLab.resultStatus} · View full report`,
        category: 'Laboratory',
        link: '/patient/reports',
        severity: latestLab.resultStatus === 'Abnormal' ? 'warning' : 'info',
      });
    }
    if (unpaidInv) {
      const due = Math.max(
        0,
        (Number(unpaidInv.totalAmount) || 0) - (Number(unpaidInv.paidAmount) || 0)
      );
      items.push({
        id: `pat-inv-${unpaidInv.id}`,
        title: `Pending Statement ${unpaidInv.id}`,
        description: `₹${due.toLocaleString('en-IN')} due · ${unpaidInv.department}`,
        category: 'Billing',
        link: '/patient/billing',
        severity: 'warning',
      });
    }
    return items;
  }, [activePatientRecord, activePatientId, appointments, labRequests, invoices, getDoctorById]);

  const unreadCount = roleNotifications.filter((n) => !readNotifications.includes(n.id)).length;

  const handleSwitchPortal = (targetRole) => {
    setRoleMenuOpen(false);
    setProfileOpen(false);
    setNotifOpen(false);
    switchRole(targetRole);
    const target = ROLE_PROFILES[targetRole];
    navigate(target.homeRoute);
    addToast(`Switched workspace to ${target.label}.`, 'info', target.badge);
  };

  const handleLogout = () => {
    setProfileOpen(false);
    setMobileOpen(false);
    logout();
    addToast('Signed out of MedNexus workspace.', 'info', 'Logged Out');
    navigate('/login');
  };

  const patientName = activePatientRecord?.fullName || portalProfile.name;
  const patientFirst = patientName.split(' ').pop() || portalProfile.shortName;

  const renderSidebarContent = (isCollapsed, isMobile = false) => (
    <div className="flex flex-col h-full bg-white text-[#172B3A] select-none">
      {/* Brand Header */}
      <div
        className={`h-16 px-4 border-b border-[#E5EDF1] flex items-center justify-between shrink-0 ${
          isCollapsed ? 'justify-center px-2' : ''
        }`}
      >
        <Link to="/" className="flex items-center gap-2.5 min-w-0 group">
          <img
            src={mednexusLogo}
            alt="MedNexus"
            className="w-8 h-8 rounded-lg object-cover shrink-0 ring-1 ring-[#E5EDF1]"
          />
          {!isCollapsed && (
            <div className="min-w-0">
              <span className="block text-[15px] font-semibold tracking-[-0.02em] text-[#172B3A] leading-tight group-hover:text-[#147F80] transition-colors">
                MedNexus
              </span>
              <p className="text-[11px] font-medium text-[#147F80] leading-tight mt-0.5 truncate">
                Patient Portal
              </p>
            </div>
          )}
        </Link>

        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F7F9FB]"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Patient Digital Health Card Mini-Summary */}
      {!isCollapsed && (
        <div className="px-3 pt-3.5 pb-1">
          <Link
            to="/patient/profile"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl border border-[#E5EDF1] bg-[#F7F9FB] hover:bg-white hover:border-[#BFD6D6] p-3 transition-colors group"
          >
            <div className="flex items-center gap-2.5">
              <Avatar name={patientName} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-semibold text-[#172B3A] group-hover:text-[#147F80] truncate transition-colors">
                  {patientName}
                </p>
                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#64748B]">
                  <span className="font-mono font-medium text-[#147F80]">
                    {activePatientRecord?.id || 'PAT-1001'}
                  </span>
                  {activePatientRecord?.bloodGroup && (
                    <>
                      <span className="text-[#CBD5E1]">&middot;</span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#172B3A]">
                        <Droplets className="w-3 h-3 text-[#DC5555]" />
                        {activePatientRecord.bloodGroup}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#147F80] shrink-0" />
            </div>
          </Link>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-3.5 space-y-4">
        {PATIENT_NAV.map((group) => {
          const isGroupClosed = !isCollapsed && collapsedGroups[group.id];
          return (
            <div key={group.id}>
              {!isCollapsed ? (
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedGroups((prev) => ({ ...prev, [group.id]: !prev[group.id] }))
                  }
                  className="w-full flex items-center justify-between px-2.5 mb-1 text-[10px] font-semibold tracking-[0.08em] text-[#64748B] hover:text-[#172B3A] transition-colors"
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-150 ${
                      isGroupClosed ? '-rotate-90' : ''
                    }`}
                  />
                </button>
              ) : (
                <div className="mx-2 my-1.5 border-t border-[#E5EDF1] first:hidden" />
              )}

              <AnimatePresence initial={false}>
                {!isGroupClosed && (
                  <motion.ul
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="space-y-0.5 overflow-hidden"
                  >
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = isRouteActive(item.path);
                      return (
                        <li key={item.path} className="relative group">
                          <NavLink
                            to={item.path}
                            onClick={() => setMobileOpen(false)}
                            className={`relative flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                              isCollapsed ? 'justify-center px-2' : ''
                            } ${
                              active
                                ? 'text-[#147F80] font-semibold'
                                : 'text-[#64748B] hover:text-[#172B3A] hover:bg-[#F7F9FB]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId={`patient-nav-${isMobile ? 'm' : 'd'}`}
                                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                className="absolute inset-0 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1]"
                              />
                            )}
                            <Icon
                              className={`relative z-10 w-[17px] h-[17px] shrink-0 ${
                                active ? 'text-[#147F80]' : 'text-[#64748B] group-hover:text-[#172B3A]'
                              }`}
                            />
                            {!isCollapsed && (
                              <span className="relative z-10 truncate">{item.label}</span>
                            )}
                            {active && !isCollapsed && (
                              <span className="relative z-10 ml-auto w-1.5 h-1.5 rounded-full bg-[#147F80]" />
                            )}
                          </NavLink>

                          {isCollapsed && (
                            <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 fixed left-[78px] -translate-y-8 z-50 px-2.5 py-1.5 rounded-lg bg-[#172B3A] text-white text-xs font-medium shadow-lg whitespace-nowrap">
                              {item.label}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      {/* Bottom Controls */}
      <div className="p-3 border-t border-[#E5EDF1] bg-[#FAFBFC] shrink-0 space-y-2">
        <div className={`flex items-center gap-1.5 ${isCollapsed ? 'flex-col' : ''}`}>
          <button
            type="button"
            onClick={() => navigate('/portal')}
            title="Switch Workspace"
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F7F9FB] text-[11.5px] font-medium text-[#172B3A] transition-colors"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#147F80]" />
            {!isCollapsed && <span>Switch Role</span>}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FEF2F2] hover:text-[#DC5555] text-[11.5px] font-medium text-[#64748B] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>

          {!isMobile && (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden lg:inline-flex items-center justify-center p-1.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F7F9FB] text-[#64748B]"
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <ChevronRight className="w-3.5 h-3.5" />
              ) : (
                <ChevronLeft className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9FB] flex flex-col">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 border-r border-[#E5EDF1] bg-white transition-all duration-200 no-print ${
          collapsed ? 'w-[72px]' : 'w-[254px]'
        }`}
      >
        {renderSidebarContent(collapsed, false)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden no-print">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#172B3A]/40"
            />
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 w-[268px] z-50 border-r border-[#E5EDF1] shadow-xl bg-white"
            >
              {renderSidebarContent(false, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Workspace Container */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-[254px]'
        }`}
      >
        {/* Patient Portal Top Header */}
        <header className="sticky top-0 z-20 bg-white border-b border-[#E5EDF1] no-print">
          <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
            {/* Left: Mobile drawer + Brand (mobile) + Breadcrumbs */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0 sm:shrink">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F7F9FB] transition-colors shrink-0"
                aria-label="Open menu"
              >
                <Menu className="w-[18px] h-[18px]" />
              </button>

              <Link to="/patient/dashboard" className="lg:hidden flex items-center gap-2 shrink-0">
                <img
                  src={mednexusLogo}
                  alt="MedNexus"
                  className="w-7 h-7 rounded-lg object-cover ring-1 ring-[#E5EDF1]"
                />
                <span className="sm:hidden text-[14px] font-semibold tracking-[-0.02em] text-[#172B3A]">
                  MedNexus
                </span>
              </Link>

              <nav
                aria-label="Breadcrumb"
                className="hidden md:flex items-center text-[12.5px] text-[#64748B] min-w-0 max-w-[240px] xl:max-w-xs"
              >
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <React.Fragment key={`${crumb.path}-${idx}`}>
                      {idx > 0 && (
                        <span className="mx-2 text-[#CBD5E1] select-none shrink-0" aria-hidden="true">
                          /
                        </span>
                      )}
                      {isLast ? (
                        <span className="font-semibold text-[#172B3A] truncate">{crumb.label}</span>
                      ) : (
                        <Link
                          to={crumb.path}
                          className="font-medium text-[#64748B] hover:text-[#147F80] transition-colors truncate"
                        >
                          {crumb.label}
                        </Link>
                      )}
                    </React.Fragment>
                  );
                })}
              </nav>
            </div>

            {/* Center: Search */}
            <div
              ref={searchRef}
              className="relative hidden sm:block flex-1 max-w-[300px] md:max-w-[340px] xl:max-w-[390px] mx-2"
            >
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search doctors, labs, medications..."
                  aria-label="Search doctors, labs, medications"
                  className="w-full h-9 pl-9 pr-14 text-[12.5px] bg-[#F7F9FB] border border-[#E5EDF1] hover:border-[#CBD5E1] rounded-lg text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/10 transition-colors"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="p-1 rounded text-[#94A3B8] hover:text-[#172B3A] absolute right-2 top-1/2 -translate-y-1/2 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span
                    className="hidden md:inline-flex items-center text-[11px] font-medium text-[#94A3B8] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none select-none"
                    aria-hidden="true"
                  >
                    Ctrl K
                  </span>
                )}
              </div>

              <AnimatePresence>
                {searchFocused && searchQuery.trim() && (
                  <motion.div
                    {...popoverMotion}
                    className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl border border-[#E5EDF1] shadow-[0_12px_32px_-8px_rgba(23,43,58,0.12)] overflow-hidden z-50"
                  >
                    {searchResults.length > 0 ? (
                      <ul className="divide-y divide-[#F1F5F9] max-h-80 overflow-y-auto">
                        {searchResults.map((res) => {
                          const Icon = res.icon;
                          return (
                            <li key={`${res.type}-${res.id}`}>
                              <button
                                type="button"
                                onClick={() => {
                                  navigate(res.path, res.state ? { state: res.state } : undefined);
                                  setSearchFocused(false);
                                  setSearchQuery('');
                                }}
                                className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left hover:bg-[#F7F9FB] transition-colors"
                              >
                                <div className="w-8 h-8 rounded-lg bg-[#F0FDFA] text-[#147F80] flex items-center justify-center shrink-0">
                                  <Icon className="w-4 h-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-semibold text-[#172B3A] truncate">
                                    {res.title}
                                  </p>
                                  <p className="text-[11px] text-[#64748B] truncate">
                                    {res.subtitle}
                                  </p>
                                </div>
                                <span className="text-[10.5px] font-medium text-[#64748B] shrink-0">
                                  {res.type}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <div className="px-4 py-5 text-center text-xs text-[#64748B]">
                        No matching health records for &ldquo;{searchQuery}&rdquo;
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Utility Cluster */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setMobileSearchOpen((prev) => !prev)}
                className="sm:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F7F9FB] transition-colors"
                aria-label="Toggle search"
              >
                <Search className="w-[17px] h-[17px]" />
              </button>

              <Link
                to="/patient/book"
                aria-label="Book Visit"
                className="h-9 inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-medium whitespace-nowrap transition-colors shadow-[0_1px_2px_rgba(20,127,128,0.18)] shrink-0"
              >
                <CalendarPlus className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Book Visit</span>
              </Link>

              <span className="hidden xl:block h-4 w-px bg-[#E5EDF1] mx-1" aria-hidden="true" />

              <div
                title={dayjs().format(settings?.appearance?.dateFormat || 'DD MMM YYYY')}
                className="hidden xl:inline-flex items-center gap-1.5 px-1.5 text-[12px] font-medium text-[#64748B] whitespace-nowrap tabular-nums"
              >
                <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                <span className="2xl:hidden">{dayjs().format('DD MMM')}</span>
                <span className="hidden 2xl:inline">
                  {dayjs().format(settings?.appearance?.dateFormat || 'DD MMM YYYY')}
                </span>
              </div>

              <WorkspaceSwitcher
                containerRef={roleRef}
                isOpen={roleMenuOpen}
                onToggle={() => {
                  setRoleMenuOpen((o) => !o);
                  setNotifOpen(false);
                  setProfileOpen(false);
                }}
                onClose={() => setRoleMenuOpen(false)}
                onSwitchWorkspace={handleSwitchPortal}
              />

              {/* Notification Center */}
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setRoleMenuOpen(false);
                    setProfileOpen(false);
                  }}
                  className={`relative h-9 w-9 inline-flex items-center justify-center rounded-lg transition-colors ${
                    notifOpen
                      ? 'bg-[#F7F9FB] text-[#172B3A]'
                      : 'text-[#64748B] hover:text-[#172B3A] hover:bg-[#F7F9FB]'
                  }`}
                  aria-label="Notifications"
                >
                  <Bell className="w-[17px] h-[17px]" />
                  {unreadCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#DC5555] text-white text-[9.5px] font-semibold flex items-center justify-center leading-none"
                    >
                      {unreadCount}
                    </motion.span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      {...popoverMotion}
                      className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-[#E5EDF1] shadow-[0_12px_32px_-8px_rgba(23,43,58,0.12)] z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-[#E5EDF1] flex items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-semibold text-[#172B3A]">Care Updates</h4>
                          <p className="text-[11px] text-[#64748B]">{unreadCount} unread updates</p>
                        </div>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#147F80] hover:underline"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            Mark read
                          </button>
                        )}
                      </div>
                      <div className="divide-y divide-[#F1F5F9] max-h-72 overflow-y-auto">
                        {roleNotifications.length === 0 ? (
                          <div className="px-4 py-6 text-center text-xs text-[#64748B]">
                            All caught up on your health updates.
                          </div>
                        ) : (
                          roleNotifications.map((n) => {
                            const isRead = readNotifications.includes(n.id);
                            return (
                              <button
                                key={n.id}
                                type="button"
                                onClick={() => {
                                  markNotificationRead?.(n.id);
                                  navigate(n.link);
                                  setNotifOpen(false);
                                }}
                                className={`w-full px-4 py-3 text-left hover:bg-[#F7F9FB] transition-colors flex items-start gap-2.5 ${
                                  isRead ? 'opacity-65' : ''
                                }`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                    n.severity === 'warning' ? 'bg-[#E5A23C]' : 'bg-[#147F80]'
                                  }`}
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="text-xs font-semibold text-[#172B3A] truncate">
                                      {n.title}
                                    </p>
                                    <span className="text-[10px] text-[#64748B] shrink-0">
                                      {n.category}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-[#64748B] mt-0.5 line-clamp-2">
                                    {n.description}
                                  </p>
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <span className="h-4 w-px bg-[#E5EDF1] mx-0.5" aria-hidden="true" />

              {/* Patient Profile Dropdown */}
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((o) => !o);
                    setRoleMenuOpen(false);
                    setNotifOpen(false);
                  }}
                  aria-expanded={profileOpen}
                  className={`h-9 flex items-center gap-2 pl-1 pr-1.5 sm:pr-2 rounded-lg transition-colors ${
                    profileOpen ? 'bg-[#F7F9FB]' : 'hover:bg-[#F7F9FB]'
                  }`}
                >
                  <Avatar name={patientName} size="sm" />
                  <div className="hidden xl:block text-left max-w-[128px]">
                    <p className="text-[12.5px] font-semibold text-[#172B3A] leading-tight truncate">
                      {patientFirst}
                    </p>
                    <p className="text-[10.5px] text-[#64748B] leading-tight truncate">
                      {activePatientRecord?.id || 'PAT-1001'}
                    </p>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#94A3B8] hidden xl:block transition-transform duration-150 ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      {...popoverMotion}
                      className="absolute right-0 mt-2 w-60 bg-white rounded-xl border border-[#E5EDF1] shadow-[0_12px_32px_-8px_rgba(23,43,58,0.12)] z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-[#F1F5F9] bg-[#FAFBFC]">
                        <p className="text-[12.5px] font-semibold text-[#172B3A] truncate">
                          {patientName}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {activePatientRecord?.id || 'PAT-1001'} ·{' '}
                          {activePatientRecord?.email || portalProfile.email}
                        </p>
                      </div>
                      <div className="p-1.5 space-y-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            navigate('/patient/profile');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F7F9FB] rounded-lg transition-colors"
                        >
                          <UserCircle2 className="w-3.5 h-3.5 text-[#147F80]" />
                          My Profile &amp; Health Card
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            navigate('/patient/records');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F7F9FB] rounded-lg transition-colors"
                        >
                          <FileHeart className="w-3.5 h-3.5 text-[#147F80]" />
                          Health Report
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            navigate('/patient/settings');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F7F9FB] rounded-lg transition-colors"
                        >
                          <Settings className="w-3.5 h-3.5 text-[#147F80]" />
                          Account Settings
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            navigate('/portal');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F7F9FB] rounded-lg transition-colors"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5 text-[#147F80]" />
                          Switch Portal Role
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            navigate('/');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F7F9FB] rounded-lg transition-colors"
                        >
                          <Building2 className="w-3.5 h-3.5 text-[#64748B]" />
                          Public Website
                        </button>
                        <div className="my-1 border-t border-[#F1F5F9]" />
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#DC5555] hover:bg-[#FEF2F2] rounded-lg transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Mobile Expandable Search */}
          <AnimatePresence>
            {mobileSearchOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.16, ease: EASE_OUT }}
                className="sm:hidden border-t border-[#F1F5F9] px-4 py-2.5 bg-white overflow-hidden"
              >
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchFocused(true);
                    }}
                    placeholder="Search doctors, labs, medications..."
                    className="w-full h-9 pl-9 pr-8 text-[12.5px] bg-[#F7F9FB] border border-[#E5EDF1] rounded-lg text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#147F80]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="p-1 text-[#94A3B8] hover:text-[#172B3A] absolute right-2 top-1/2 -translate-y-1/2"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                {searchQuery.trim() && (
                  <div className="mt-2 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
                    {searchResults.length > 0 ? (
                      <ul className="divide-y divide-[#F1F5F9] max-h-60 overflow-y-auto">
                        {searchResults.map((res) => {
                          const Icon = res.icon;
                          return (
                            <li key={`pm-${res.type}-${res.id}`}>
                              <button
                                type="button"
                                onClick={() => {
                                  navigate(res.path, res.state ? { state: res.state } : undefined);
                                  setSearchFocused(false);
                                  setMobileSearchOpen(false);
                                  setSearchQuery('');
                                }}
                                className="w-full px-3 py-2 flex items-center gap-2.5 text-left hover:bg-[#F7F9FB]"
                              >
                                <Icon className="w-3.5 h-3.5 text-[#147F80] shrink-0" />
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-semibold text-[#172B3A] truncate">
                                    {res.title}
                                  </p>
                                  <p className="text-[11px] text-[#64748B] truncate">
                                    {res.subtitle}
                                  </p>
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <div className="px-3 py-3 text-center text-xs text-[#64748B]">
                        No matching health records for &ldquo;{searchQuery}&rdquo;
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Patient Content Canvas with subtle top ambient wash */}
        <main className="relative flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-64 -z-10"
            style={{
              background:
                'radial-gradient(ellipse 70% 80% at 30% 0%, rgba(20, 127, 128, 0.055), transparent 72%)',
            }}
          />

          <motion.div
            key={location.pathname}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
