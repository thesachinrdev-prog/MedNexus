import React, { useState, useMemo, useRef, useEffect } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import dayjs from 'dayjs';
import {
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
  Users,
  Stethoscope,
  Pill,
  FileText,
  CalendarClock,
  Settings,
  Building2,
  UserCircle2,
  CalendarDays,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { useUser, ROLE_PROFILES } from '../../context/UserContext';
import Avatar from '../common/Avatar';
import ToastContainer from '../common/ToastContainer';
import WorkspaceSwitcher from '../navigation/WorkspaceSwitcher';
import mednexusLogo from '../../assets/mednexus-logo.png';
import { EASE_OUT, popoverMotion } from '../../utils/motion';

export default function PortalShell({
  role,
  navGroups,
  routeTitles = {},
  searchPlaceholder = 'Search records...',
  contextualAction = null,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    settings,
    patients,
    doctors,
    staff,
    departments,
    appointments,
    opVisits,
    prescriptions,
    medicines,
    invoices,
    labRequests,
    admissionRequests,
    referrals,
    announcements,
    getDoctorById,
    getPatientById,
    notifications,
    readNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    addToast,
  } = useHospital();
  const { switchRole, logout, currentUser, activePatientId, activeDoctorId } = useUser();

  const activePatientRecord = useMemo(() => {
    if (role !== 'patient') return null;
    return patients.find((p) => p.id === activePatientId) || patients[0] || null;
  }, [role, patients, activePatientId]);

  const activeDoctorRecord = useMemo(() => {
    if (role !== 'doctor') return null;
    return doctors.find((d) => d.id === activeDoctorId) || doctors[0] || null;
  }, [role, doctors, activeDoctorId]);

  const handleLogout = () => {
    setProfileOpen(false);
    setMobileOpen(false);
    logout();
    addToast('Signed out of MedNexus workspace.', 'info', 'Logged Out');
    navigate('/login');
  };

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
    if (currentUser?.role !== role) {
      switchRole(role);
    }
  }, [role, currentUser?.role, switchRole]);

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

  const portalProfile = ROLE_PROFILES[role] || currentUser;

  const isRouteActive = (path) => {
    if (location.pathname === path) return true;
    const isDashboard = path.endsWith('/dashboard');
    if (isDashboard) return false;
    return location.pathname.startsWith(`${path}/`);
  };

  const breadcrumbs = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    const homePath = portalProfile.homeRoute;
    const exactTitle = routeTitles[location.pathname];
    const parentEntry = !exactTitle
      ? Object.entries(routeTitles).find(([key]) => location.pathname.startsWith(`${key}/`))
      : null;

    const crumbs = [{ label: portalProfile.badge, path: homePath }];

    if (exactTitle) {
      crumbs.push({ label: exactTitle, path: location.pathname });
    } else if (parentEntry) {
      crumbs.push({ label: parentEntry[1], path: parentEntry[0] });
      if (segments.length > 2) {
        crumbs.push({ label: segments.slice(2).join(' / '), path: location.pathname });
      }
    } else {
      crumbs.push({
        label: segments[segments.length - 1] || 'Dashboard',
        path: location.pathname,
      });
    }
    return crumbs;
  }, [location.pathname, portalProfile, routeTitles]);

  // Scoped search results (never expose admin records to Patient Portal)
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    if (role === 'patient') {
      const pid = activePatientRecord?.id || activePatientId;
      doctors
        .filter(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.department.toLowerCase().includes(q) ||
            (d.specialization || '').toLowerCase().includes(q) ||
            (d.qualification || '').toLowerCase().includes(q)
        )
        .slice(0, 4)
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
      return results;
    }

    patients
      .filter(
        (p) =>
          p.fullName.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          (p.mrn || '').toLowerCase().includes(q) ||
          p.phone.includes(q)
      )
      .slice(0, 3)
      .forEach((p) =>
        results.push({
          id: p.id,
          type: 'Patient',
          title: p.fullName,
          subtitle: `${p.id} · ${p.bloodGroup} · ${p.phone}`,
          path:
            role === 'admin'
              ? `/admin/patients/${p.id}`
              : role === 'doctor'
              ? `/doctor/patients/${p.id}`
              : `/receptionist/patients/${p.id}`,
          icon: Users,
        })
      );

    doctors
      .filter((d) => d.name.toLowerCase().includes(q) || d.department.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((d) =>
        results.push({
          id: d.id,
          type: 'Doctor',
          title: d.name,
          subtitle: `${d.department} · ${d.specialization}`,
          path:
            role === 'admin'
              ? `/admin/doctors/${d.id}`
              : role === 'doctor'
              ? `/doctor/profile`
              : `/receptionist/doctors/${d.id}`,
          icon: Stethoscope,
        })
      );

    appointments
      .filter(
        (a) =>
          a.id.toLowerCase().includes(q) ||
          (a.reason || '').toLowerCase().includes(q) ||
          a.department.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .forEach((a) =>
        results.push({
          id: a.id,
          type: 'Appointment',
          title: `${a.id} · ${a.department}`,
          subtitle: `${a.date} at ${a.timeSlot} · ${a.status}`,
          path:
            role === 'admin'
              ? '/admin/appointments'
              : role === 'doctor'
              ? '/doctor/appointments'
              : '/receptionist/schedule',
          icon: CalendarClock,
        })
      );

    if (role === 'doctor') {
      (prescriptions || [])
        .filter((rx) => rx.medication.toLowerCase().includes(q) || rx.id.toLowerCase().includes(q))
        .slice(0, 2)
        .forEach((rx) => {
          const pat = getPatientById?.(rx.patientId);
          results.push({
            id: rx.id,
            type: 'Prescription',
            title: rx.medication,
            subtitle: `${pat?.fullName || rx.patientId} · ${rx.status}`,
            path: '/doctor/prescriptions',
            icon: Pill,
          });
        });

      (labRequests || [])
        .filter((l) => l.testName.toLowerCase().includes(q) || l.id.toLowerCase().includes(q))
        .slice(0, 2)
        .forEach((l) => {
          const pat = getPatientById?.(l.patientId);
          results.push({
            id: l.id,
            type: 'Lab Request',
            title: l.testName,
            subtitle: `${pat?.fullName || l.patientId} · ${l.testStatus}`,
            path: '/doctor/laboratory',
            icon: FileText,
          });
        });

      (opVisits || [])
        .filter(
          (v) =>
            v.id.toLowerCase().includes(q) ||
            (v.diagnosis || '').toLowerCase().includes(q) ||
            (v.chiefComplaint || '').toLowerCase().includes(q)
        )
        .slice(0, 2)
        .forEach((v) => {
          const pat = getPatientById?.(v.patientId);
          results.push({
            id: v.id,
            type: 'Medical Record',
            title: v.diagnosis || v.chiefComplaint || v.id,
            subtitle: `${pat?.fullName || v.patientId} · ${v.id}`,
            path: '/doctor/records',
            icon: FileText,
          });
        });
    }

    if (role === 'receptionist') {
      (opVisits || [])
        .filter((v) => v.opNumber.toLowerCase().includes(q) || (v.department || '').toLowerCase().includes(q))
        .slice(0, 2)
        .forEach((v) => {
          const pat = getPatientById?.(v.patientId);
          results.push({
            id: v.id,
            type: 'OP Visit',
            title: `${v.opNumber} · ${pat?.fullName || v.patientId}`,
            subtitle: `${v.department} · ${v.status}`,
            path: '/receptionist/op',
            icon: FileText,
          });
        });
    }

    if (role === 'admin') {
      (staff || [])
        .filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.designation.toLowerCase().includes(q) ||
            s.department.toLowerCase().includes(q)
        )
        .slice(0, 2)
        .forEach((s) =>
          results.push({
            id: s.id,
            type: 'Staff',
            title: s.name,
            subtitle: `${s.designation} · ${s.department}`,
            path: '/admin/staff',
            icon: Users,
          })
        );

      (departments || [])
        .filter((d) => d.name.toLowerCase().includes(q) || (d.head || '').toLowerCase().includes(q))
        .slice(0, 2)
        .forEach((d) =>
          results.push({
            id: d.id,
            type: 'Department',
            title: d.name,
            subtitle: `${d.head} · ${d.floor}`,
            path: '/admin/departments',
            icon: Building2,
          })
        );

      medicines
        .filter((m) => m.name.toLowerCase().includes(q))
        .slice(0, 2)
        .forEach((m) =>
          results.push({
            id: m.id,
            type: 'Medicine',
            title: m.name,
            subtitle: `${m.category} · Qty: ${m.stockQuantity}`,
            path: '/admin/pharmacy',
            icon: Pill,
          })
        );

      invoices
        .filter((inv) => inv.id.toLowerCase().includes(q))
        .slice(0, 2)
        .forEach((inv) =>
          results.push({
            id: inv.id,
            type: 'Invoice',
            title: inv.id,
            subtitle: `${inv.paymentStatus} · ₹${inv.totalAmount.toLocaleString('en-IN')}`,
            path: '/admin/billing',
            icon: FileText,
          })
        );
    }

    return results;
  }, [searchQuery, role, activePatientRecord, activePatientId, patients, doctors, staff, departments, appointments, prescriptions, labRequests, opVisits, medicines, invoices, getPatientById]);

  const roleNotifications = useMemo(() => {
    if (role === 'patient') {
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

      const patItems = [];
      if (upcoming) {
        const doc = getDoctorById?.(upcoming.doctorId);
        patItems.push({
          id: `pat-apt-${upcoming.id}`,
          title: `Upcoming ${upcoming.type || 'Appointment'}`,
          description: `${doc?.name || upcoming.doctorId} · ${dayjs(upcoming.date).format('DD MMM YYYY')} at ${upcoming.timeSlot}`,
          category: 'Appointments',
          link: '/patient/appointments',
          severity: 'info',
        });
      }
      if (latestLab) {
        patItems.push({
          id: `pat-lab-${latestLab.id}`,
          title: `${latestLab.testName} Report Ready`,
          description: `Status: ${latestLab.resultStatus} · View full diagnostic report`,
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
        patItems.push({
          id: `pat-inv-${unpaidInv.id}`,
          title: `Pending Statement ${unpaidInv.id}`,
          description: `₹${due.toLocaleString('en-IN')} due · ${unpaidInv.department}`,
          category: 'Billing',
          link: '/patient/billing',
          severity: 'warning',
        });
      }
      return patItems;
    }
    if (role === 'doctor') {
      const docId = activeDoctorRecord?.id || activeDoctorId;
      const todayStr = dayjs().format('YYYY-MM-DD');
      const checkedInApts = appointments.filter(
        (a) =>
          a.doctorId === docId &&
          a.date === todayStr &&
          a.checkInStatus === 'Checked In' &&
          a.status !== 'Completed'
      );
      const abnormalLabs = labRequests.filter(
        (l) => l.doctorId === docId && l.resultStatus === 'Abnormal'
      );
      const pendingRefs = (referrals || []).filter(
        (r) => (r.fromDoctorId === docId || r.toDoctorId === docId) && r.status === 'Pending'
      );

      const docItems = [];
      checkedInApts.slice(0, 2).forEach((apt) => {
        const pat = getPatientById?.(apt.patientId);
        docItems.push({
          id: `doc-apt-${apt.id}`,
          title: `${pat?.fullName || apt.patientId} Checked In`,
          description: `${apt.tokenNumber ? `${apt.tokenNumber} · ` : ''}${apt.timeSlot} · ${apt.reason}`,
          category: 'Queue',
          link: `/doctor/consultations/${apt.id}`,
          severity: 'info',
        });
      });
      if (abnormalLabs.length > 0) {
        const firstLab = abnormalLabs[0];
        const pat = getPatientById?.(firstLab.patientId);
        docItems.push({
          id: `doc-lab-${firstLab.id}`,
          title: `${firstLab.testName} Abnormal Result`,
          description: `Review ${pat?.fullName || firstLab.patientId} (${firstLab.id})`,
          category: 'Laboratory',
          link: '/doctor/laboratory',
          severity: 'warning',
        });
      }
      if (pendingRefs.length > 0) {
        docItems.push({
          id: `doc-ref-${pendingRefs[0].id}`,
          title: `${pendingRefs.length} Pending Specialist Referral${pendingRefs.length > 1 ? 's' : ''}`,
          description: `Track outgoing and incoming consult referrals`,
          category: 'Referrals',
          link: '/doctor/referrals',
          severity: 'info',
        });
      }
      return docItems;
    }
    if (role === 'receptionist') {
      const todayStr = dayjs().format('YYYY-MM-DD');
      const todaysApts = appointments.filter((a) => a.date === todayStr && a.status !== 'Cancelled');
      const waitingQueue = todaysApts.filter((a) => a.checkInStatus === 'Checked In').length;
      const notArrived = todaysApts.filter((a) => (a.checkInStatus || 'Not Arrived') === 'Not Arrived' && a.status !== 'Completed').length;
      const pendingIpReqs = (admissionRequests || []).filter((r) => r.status === 'Pending Bed').length;
      const dueInvoices = invoices.filter((i) => i.paymentStatus !== 'Paid').length;
      const recItems = [];

      if (waitingQueue > 0 || notArrived > 0) {
        recItems.push({
          id: 'rec-notif-queue',
          title: `${waitingQueue} waiting · ${notArrived} expected today`,
          description: 'Manage arrivals, tokens, and doctor handoffs',
          category: 'Queue',
          link: '/receptionist/check-in',
          severity: waitingQueue >= 5 ? 'warning' : 'info',
        });
      }
      if (pendingIpReqs > 0) {
        recItems.push({
          id: 'rec-notif-ip',
          title: `${pendingIpReqs} IP admission request${pendingIpReqs > 1 ? 's' : ''} pending bed`,
          description: 'Assign ward & bed in IP Coordination',
          category: 'Admissions',
          link: '/receptionist/ip',
          severity: 'warning',
        });
      }
      if (dueInvoices > 0) {
        recItems.push({
          id: 'rec-notif-billing',
          title: `${dueInvoices} open billing balance${dueInvoices > 1 ? 's' : ''}`,
          description: 'Collect registration & consultation payments',
          category: 'Billing',
          link: '/receptionist/billing',
          severity: 'info',
        });
      }
      return recItems;
    }
    if (role === 'admin') {
      const broadcastItems = (announcements || []).slice(0, 2).map((ann) => ({
        id: `ann-${ann.id}`,
        title: ann.title,
        description: ann.message,
        category: ann.category || 'Announcement',
        link: '/admin/notifications',
        severity: ann.priority === 'Urgent' || ann.priority === 'High' ? 'warning' : 'info',
        timestamp: ann.createdAt,
      }));
      return [...broadcastItems, ...notifications];
    }
    return notifications;
  }, [role, notifications, announcements, activePatientRecord, activePatientId, activeDoctorRecord, activeDoctorId, appointments, admissionRequests, referrals, labRequests, invoices, getDoctorById, getPatientById]);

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

  const displayName =
    role === 'doctor'
      ? activeDoctorRecord?.name || portalProfile.name
      : role === 'patient'
      ? activePatientRecord?.fullName || portalProfile.shortName
      : portalProfile.shortName;

  const displayAvatarSrc =
    role === 'doctor' ? activeDoctorRecord?.photo : undefined;

  const displayDesignation =
    role === 'doctor'
      ? activeDoctorRecord?.department || activeDoctorRecord?.specialization || 'Attending Physician'
      : role === 'patient'
      ? activePatientRecord?.id || 'Registered Patient'
      : portalProfile.title;

  const renderSidebarContent = (isCollapsed, isMobile = false) => (
    <div className="flex flex-col h-full bg-white text-[#142B3B] select-none">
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
              <span className="block text-[15px] font-semibold tracking-[-0.02em] text-[#142B3B] leading-tight group-hover:text-[#147F80] transition-colors">
                MedNexus
              </span>
              <p className="text-[11px] font-medium text-[#147F80] leading-tight mt-0.5 truncate">
                {role === 'patient' ? 'Patient Portal' : portalProfile.badge}
              </p>
            </div>
          )}
        </Link>

        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#64748B] hover:text-[#142B3B] hover:bg-[#F1F6F9]"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => {
          const isGroupClosed = !isCollapsed && collapsedGroups[group.id];
          return (
            <div key={group.id}>
              {!isCollapsed ? (
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedGroups((prev) => ({ ...prev, [group.id]: !prev[group.id] }))
                  }
                  className="w-full flex items-center justify-between px-2.5 mb-1.5 text-[10px] font-semibold tracking-[0.06em] text-[#64748B] hover:text-[#142B3B] transition-colors"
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
                                : 'text-[#64748B] hover:text-[#142B3B] hover:bg-[#F8FAFC]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId={`active-pill-${role}-${isMobile ? 'm' : 'd'}`}
                                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                className="absolute inset-0 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1]"
                              />
                            )}
                            <Icon
                              className={`relative z-10 w-[17px] h-[17px] shrink-0 ${
                                active ? 'text-[#147F80]' : 'text-[#64748B] group-hover:text-[#142B3B]'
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
                            <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 fixed left-[78px] -translate-y-8 z-50 px-2.5 py-1.5 rounded-lg bg-[#142B3B] text-white text-xs font-medium shadow-lg whitespace-nowrap">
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

      {/* Bottom User Profile & Actions */}
      <div className="p-3 border-t border-[#E5EDF1] bg-[#FAFBFC] shrink-0 space-y-2">
        {!isCollapsed &&
          (role === 'patient' ? (
            <Link
              to="/patient/profile"
              onClick={() => setMobileOpen(false)}
              className="p-2.5 rounded-lg bg-white border border-[#E5EDF1] hover:border-[#147F80]/50 flex items-center gap-2.5 transition-colors group"
            >
              <Avatar
                name={activePatientRecord?.fullName || portalProfile.name}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#172B3A] group-hover:text-[#147F80] truncate transition-colors">
                  {activePatientRecord?.fullName || portalProfile.name}
                </p>
                <p className="text-[11px] text-[#64748B] truncate">
                  {activePatientRecord?.id || 'PAT-1001'} · Registered Patient
                </p>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#147F80] shrink-0" />
            </Link>
          ) : role === 'doctor' ? (
            <Link
              to="/doctor/profile"
              onClick={() => setMobileOpen(false)}
              className="p-2.5 rounded-xl bg-white border border-[#E5EDF1] hover:border-[#147F80]/50 flex items-center gap-2.5 transition-colors group"
            >
              <Avatar
                name={activeDoctorRecord?.name || portalProfile.name}
                src={activeDoctorRecord?.photo}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#172B3A] group-hover:text-[#147F80] truncate transition-colors">
                  {activeDoctorRecord?.name || portalProfile.name}
                </p>
                <p className="text-[11px] text-[#64748B] truncate">
                  {activeDoctorRecord?.department || portalProfile.title}
                </p>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#147F80] shrink-0" />
            </Link>
          ) : role === 'admin' ? (
            <Link
              to="/admin/settings"
              onClick={() => setMobileOpen(false)}
              className="p-2.5 rounded-xl bg-white border border-[#E5EDF1] hover:border-[#147F80]/50 flex items-center gap-2.5 transition-colors group"
            >
              <Avatar name={portalProfile.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#172B3A] group-hover:text-[#147F80] truncate transition-colors">
                  {portalProfile.name}
                </p>
                <p className="text-[11px] text-[#64748B] truncate">
                  {portalProfile.title}
                </p>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#147F80] shrink-0" />
            </Link>
          ) : (
            <div className="p-2.5 rounded-xl bg-[#F1F6F9] border border-[#E5EDF1] flex items-center gap-2.5">
              <Avatar name={portalProfile.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#142B3B] truncate">{portalProfile.name}</p>
                <p className="text-[11px] text-[#64748B] truncate">{portalProfile.title}</p>
              </div>
            </div>
          ))}

        <div className={`flex items-center gap-1.5 ${isCollapsed ? 'flex-col' : ''}`}>
          <button
            type="button"
            onClick={() => navigate('/portal')}
            title="Switch Demo Role"
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F1F6F9] text-[11.5px] font-medium text-[#142B3B] transition-colors"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#147F80]" />
            {!isCollapsed && <span>Switch Role</span>}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FEF2F2] hover:text-[#DC6262] text-[11.5px] font-medium text-[#64748B] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>

          {!isMobile && (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden lg:inline-flex items-center justify-center p-1.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F1F6F9] text-[#64748B]"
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
    <div className="relative min-h-screen bg-[#F7F9FB] flex flex-col">
      {/* Subtle ambient depth wash behind main canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden no-print"
      >
        <div className="absolute -top-40 right-[-10%] w-[640px] h-[420px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(20,127,128,0.055),transparent_70%)]" />
        <div className="absolute top-1/3 left-[15%] w-[520px] h-[360px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(23,43,58,0.025),transparent_70%)]" />
      </div>

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 border-r border-[#E5EDF1] bg-white transition-all duration-200 no-print ${
          collapsed ? 'w-[72px]' : 'w-[252px]'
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
              className="fixed inset-y-0 left-0 w-[264px] z-50 border-r border-[#E5EDF1] shadow-xl bg-white"
            >
              {renderSidebarContent(false, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div
        className={`relative z-10 flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-[252px]'
        }`}
      >
        {/* Global Top Header */}
        <header className="sticky top-0 z-20 bg-white border-b border-[#E5EDF1] no-print">
          <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
            {/* Left: Mobile trigger + Compact Brand (mobile) + Breadcrumbs */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0 sm:shrink">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F8FAFC] transition-colors shrink-0"
                aria-label="Open menu"
              >
                <Menu className="w-[18px] h-[18px]" />
              </button>

              <Link
                to={portalProfile.homeRoute}
                className="lg:hidden flex items-center gap-2 shrink-0"
              >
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
                        <span
                          className="mx-2 text-[#CBD5E1] select-none shrink-0"
                          aria-hidden="true"
                        >
                          /
                        </span>
                      )}
                      {isLast ? (
                        <span className="font-semibold text-[#172B3A] truncate">
                          {crumb.label}
                        </span>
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

            {/* Center: Global Search (Desktop & Tablet) */}
            <div ref={searchRef} className="relative hidden sm:block flex-1 max-w-[300px] md:max-w-[340px] xl:max-w-[400px] mx-2">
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
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="w-full h-9 pl-9 pr-14 text-[12.5px] bg-[#FAFBFC] border border-[#E5EDF1] hover:border-[#CBD5E1] rounded-lg text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/10 transition-colors"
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
                                className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left hover:bg-[#F8FAFC] transition-colors"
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
                        No matching records for &ldquo;{searchQuery}&rdquo;
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Utility Section */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Mobile search trigger */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen((prev) => !prev)}
                className="sm:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F8FAFC] transition-colors"
                aria-label="Toggle search"
              >
                <Search className="w-[17px] h-[17px]" />
              </button>

              {contextualAction}

              <span className="hidden xl:block h-4 w-px bg-[#E5EDF1] mx-1" aria-hidden="true" />

              {/* Current Date (clean typographic utility) */}
              <div
                title={dayjs().format(settings.appearance?.dateFormat || 'DD MMM YYYY')}
                className="hidden xl:inline-flex items-center gap-1.5 px-1.5 text-[12px] font-medium text-[#64748B] whitespace-nowrap tabular-nums"
              >
                <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                <span className="2xl:hidden">{dayjs().format('DD MMM')}</span>
                <span className="hidden 2xl:inline">
                  {dayjs().format(settings.appearance?.dateFormat || 'DD MMM YYYY')}
                </span>
              </div>

              {/* Workspace Switcher */}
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

              {/* Notifications */}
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
                      ? 'bg-[#F8FAFC] text-[#172B3A]'
                      : 'text-[#64748B] hover:text-[#172B3A] hover:bg-[#F8FAFC]'
                  }`}
                  aria-label="Notifications"
                >
                  <Bell className="w-[17px] h-[17px]" />
                  {unreadCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#DC6262] text-white text-[9.5px] font-semibold flex items-center justify-center leading-none"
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
                          <h4 className="text-xs font-semibold text-[#142B3B]">Notifications</h4>
                          <p className="text-[11px] text-[#64748B]">{unreadCount} unread updates</p>
                        </div>
                        <div className="flex items-center gap-2">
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
                          {role === 'admin' && (
                            <button
                              type="button"
                              onClick={() => {
                                setNotifOpen(false);
                                navigate('/admin/notifications');
                              }}
                              className="text-[11px] font-semibold text-[#172B3A] hover:text-[#147F80]"
                            >
                              View all
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="divide-y divide-[#F1F6F9] max-h-72 overflow-y-auto">
                        {roleNotifications.map((n) => {
                          const isRead = readNotifications.includes(n.id);
                          const targetPath =
                            role === 'admin' && !n.link.startsWith('/admin')
                              ? `/admin${n.link}`
                              : n.link;
                          return (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                markNotificationRead?.(n.id);
                                navigate(targetPath);
                                setNotifOpen(false);
                              }}
                              className={`w-full px-4 py-3 text-left hover:bg-[#F8FAFC] transition-colors flex items-start gap-2.5 ${
                                isRead ? 'opacity-65' : ''
                              }`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                  n.severity === 'warning' ? 'bg-[#D99A35]' : 'bg-[#5287C7]'
                                }`}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="text-xs font-semibold text-[#142B3B] truncate">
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
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <span className="h-4 w-px bg-[#E5EDF1] mx-0.5" aria-hidden="true" />

              {/* Doctor / User Profile Menu */}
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
                    profileOpen ? 'bg-[#F8FAFC]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <Avatar
                    name={displayName}
                    src={displayAvatarSrc}
                    size="sm"
                  />
                  <div className="hidden xl:block text-left max-w-[132px]">
                    <p className="text-[12.5px] font-semibold text-[#172B3A] leading-tight truncate">
                      {displayName}
                    </p>
                    <p className="text-[10.5px] text-[#64748B] leading-tight truncate">
                      {displayDesignation}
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
                          {role === 'patient' && activePatientRecord
                            ? activePatientRecord.fullName
                            : displayName}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {role === 'patient' && activePatientRecord
                            ? `${activePatientRecord.id} · ${activePatientRecord.email}`
                            : role === 'doctor' && activeDoctorRecord
                            ? `${activeDoctorRecord.department} · ${activeDoctorRecord.email}`
                            : portalProfile.email}
                        </p>
                      </div>
                      <div className="p-1.5 space-y-0.5">
                        {role === 'doctor' && (
                          <button
                            type="button"
                            onClick={() => {
                              setProfileOpen(false);
                              navigate('/doctor/schedule');
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg transition-colors"
                          >
                            <CalendarDays className="w-3.5 h-3.5 text-[#147F80]" />
                            My Schedule
                          </button>
                        )}
                        {role === 'patient' && (
                          <button
                            type="button"
                            onClick={() => {
                              setProfileOpen(false);
                              navigate('/patient/profile');
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg transition-colors"
                          >
                            <UserCircle2 className="w-3.5 h-3.5 text-[#147F80]" />
                            My Profile
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            navigate(
                              role === 'admin'
                                ? '/admin/settings'
                                : role === 'doctor'
                                ? '/doctor/profile'
                                : role === 'patient'
                                ? '/patient/settings'
                                : '/receptionist/check-in'
                            );
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg transition-colors"
                        >
                          <Settings className="w-3.5 h-3.5 text-[#147F80]" />
                          {role === 'doctor'
                            ? 'My Profile'
                            : role === 'receptionist'
                            ? 'Check-In Desk'
                            : 'Settings'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            navigate('/portal');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg transition-colors"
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
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F8FAFC] rounded-lg transition-colors"
                        >
                          <Building2 className="w-3.5 h-3.5 text-[#64748B]" />
                          Public Website
                        </button>
                        <div className="my-1 border-t border-[#F1F5F9]" />
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#DC6262] hover:bg-[#FEF2F2] rounded-lg transition-colors"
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

          {/* Mobile Expandable Search Row */}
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
                    placeholder={searchPlaceholder}
                    className="w-full h-9 pl-9 pr-8 text-[12.5px] bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#147F80]"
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
                            <li key={`m-${res.type}-${res.id}`}>
                              <button
                                type="button"
                                onClick={() => {
                                  navigate(res.path, res.state ? { state: res.state } : undefined);
                                  setSearchFocused(false);
                                  setMobileSearchOpen(false);
                                  setSearchQuery('');
                                }}
                                className="w-full px-3 py-2 flex items-center gap-2.5 text-left hover:bg-[#F8FAFC]"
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
                        No matching records for &ldquo;{searchQuery}&rdquo;
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Animated Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1560px] w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
