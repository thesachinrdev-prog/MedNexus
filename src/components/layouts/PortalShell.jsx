import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import dayjs from 'dayjs';
import {
  ArrowLeftRight,
  Users,
  Stethoscope,
  Pill,
  FileText,
  CalendarClock,
  Settings,
  Building2,
  UserCircle2,
  CalendarDays,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { useUser, ROLE_PROFILES } from '../../context/UserContext';
import { resolveModuleKeyForPath } from '../../modules/admin/components/iam/iamConstants';
import { TOPBAR_CONFIG_BY_ROLE } from '../../config/navigation/topbarConfig';
import ToastContainer from '../common/ToastContainer';
import GlobalTopbar from '../navigation/GlobalTopbar';
import AppSidebar from '../navigation/AppSidebar';
import { EASE_OUT } from '../../utils/motion';

function formatGroupLabel(label = '') {
  return String(label)
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .replace(/\bOp\b/g, 'OP')
    .replace(/\bIp\b/g, 'IP');
}

const UNPREFIXED_ADMIN_PATHS = [
  '/patients',
  '/doctors',
  '/appointments',
  '/op-management',
  '/ip-management',
  '/bed-management',
  '/pharmacy',
  '/laboratory',
  '/billing',
  '/analytics',
  '/settings',
];

function normalizePortalPath(pathname = '/', role) {
  if (
    role === 'admin' &&
    UNPREFIXED_ADMIN_PATHS.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
  ) {
    return `/admin${pathname}`;
  }
  return pathname;
}

const SIDEBAR_COLLAPSE_KEY = 'mednexus_sidebar_collapsed_v1';
const SIDEBAR_GROUPS_KEY_PREFIX = 'mednexus_sidebar_groups_v1';

function readInitialSidebarCollapsed() {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem(SIDEBAR_COLLAPSE_KEY);
    if (saved === 'true') return true;
    if (saved === 'false') return false;
  } catch {
    // Ignore storage read errors
  }
  return window.innerWidth >= 768 && window.innerWidth < 1024;
}

function readInitialCollapsedGroups(role) {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(`${SIDEBAR_GROUPS_KEY_PREFIX}:${role}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function PortalShell({
  role,
  navGroups,
  routeTitles = {},
  topbarConfig,
  searchPlaceholder,
  contextualAction = null,
  overflowActions = [],
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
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
    prescriptions,
    medicines,
    invoices,
    labRequests,
    admissionRequests,
    referrals,
    announcements,
    clinicalAlerts = [],
    alertSoundEnabled = false,
    setAlertSoundEnabled,
    getDoctorById,
    getPatientById,
    notifications,
    readNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    hasPermission,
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

  const [collapsed, setCollapsed] = useState(readInitialSidebarCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState(() =>
    readInitialCollapsedGroups(role)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [overflowOpen, setOverflowOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const roleRef = useRef(null);
  const overflowRef = useRef(null);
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
      if (overflowRef.current && !overflowRef.current.contains(e.target)) setOverflowOpen(false);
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
        setOverflowOpen(false);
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
  const activeTopbarConfig = useMemo(
    () => topbarConfig || TOPBAR_CONFIG_BY_ROLE[role] || TOPBAR_CONFIG_BY_ROLE.admin,
    [topbarConfig, role]
  );
  const resolvedSearchPlaceholder = searchPlaceholder || activeTopbarConfig.searchPlaceholder;
  const resolvedContextualAction = contextualAction || activeTopbarConfig.contextualAction;
  const resolvedWorkspaceLabel = activeTopbarConfig.workspaceLabel || portalProfile.badge;

  useEffect(() => {
    setCollapsedGroups(readInitialCollapsedGroups(role));
  }, [role]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSE_KEY, String(collapsed));
    } catch {
      // Ignore storage write errors
    }
  }, [collapsed]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        `${SIDEBAR_GROUPS_KEY_PREFIX}:${role}`,
        JSON.stringify(collapsedGroups)
      );
    } catch {
      // Ignore storage write errors
    }
  }, [collapsedGroups, role]);

  useEffect(() => {
    setMobileOpen(false);
    setMobileSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (typeof document === 'undefined' || !mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const canonicalPathname = useMemo(
    () => normalizePortalPath(location.pathname, role),
    [location.pathname, role]
  );

  const isRouteActive = (itemOrPath) => {
    const item = typeof itemOrPath === 'string' ? { path: itemOrPath } : itemOrPath;
    const {
      path,
      matchPath,
      matchPrefixes,
      excludePrefixes,
      matchQuery,
      excludeQueryKeys,
      excludeQueries,
      exact,
    } = item;
    const baseTarget = normalizePortalPath((matchPath || path).split('?')[0], role);
    const params = new URLSearchParams(location.search);

    if (
      excludePrefixes?.some(
        (prefix) =>
          canonicalPathname === prefix || canonicalPathname.startsWith(`${prefix}/`)
      )
    ) {
      return false;
    }

    if (matchQuery) {
      if (canonicalPathname !== baseTarget) return false;
      return Object.entries(matchQuery).every(([k, v]) => params.get(k) === String(v));
    }

    if (excludeQueryKeys?.some((k) => Boolean(params.get(k)))) {
      return false;
    }

    if (
      excludeQueries &&
      Object.entries(excludeQueries).some(([k, disallowed]) => {
        const val = params.get(k);
        if (val === null) return false;
        return Array.isArray(disallowed)
          ? disallowed.map(String).includes(val)
          : val === String(disallowed);
      })
    ) {
      return false;
    }

    if (
      matchPrefixes?.some(
        (prefix) =>
          canonicalPathname === prefix || canonicalPathname.startsWith(`${prefix}/`)
      )
    ) {
      return true;
    }

    if (canonicalPathname === baseTarget) return true;
    if (exact || baseTarget.endsWith('/dashboard')) return false;
    return canonicalPathname.startsWith(`${baseTarget}/`);
  };

  useEffect(() => {
    const activeGroup = (navGroups || []).find((grp) =>
      (grp.items || []).some((item) => isRouteActive(item))
    );
    if (activeGroup) {
      setCollapsedGroups((prev) =>
        prev[activeGroup.id] ? { ...prev, [activeGroup.id]: false } : prev
      );
    }
  }, [canonicalPathname, location.search, navGroups]);

  const breadcrumbs = useMemo(() => {
    const segments = canonicalPathname.split('/').filter(Boolean);
    const homePath = portalProfile.homeRoute;
    const exactTitle = routeTitles[canonicalPathname];
    const parentEntry = !exactTitle
      ? Object.entries(routeTitles)
          .sort((a, b) => b[0].length - a[0].length)
          .find(([key]) => canonicalPathname.startsWith(`${key}/`))
      : null;

    const activeGroup = (navGroups || []).find((grp) =>
      (grp.items || []).some((item) => isRouteActive(item))
    );
    const activeNavItem = activeGroup?.items?.find((item) => isRouteActive(item));
    const currentLabel =
      location.search && activeNavItem?.matchQuery
        ? activeNavItem.label
        : exactTitle;

    const crumbs = [{ label: resolvedWorkspaceLabel, path: homePath, isRoot: true }];

    if (
      activeGroup &&
      !['overview', 'workspace'].includes(activeGroup.id) &&
      activeGroup.label !== 'OVERVIEW'
    ) {
      const groupTitle = formatGroupLabel(activeGroup.label);
      if (groupTitle !== currentLabel) {
        crumbs.push({
          label: groupTitle,
          path: activeGroup.items[0]?.path || homePath,
          isGroup: true,
        });
      }
    }

    const nestedParents = [
      '/admin/billing',
      '/admin/bed-management',
      '/receptionist/beds',
      '/admin/analytics',
      '/admin/patients',
    ];
    const matchedNestedParent = currentLabel
      ? nestedParents.find(
          (prefix) =>
            canonicalPathname.startsWith(`${prefix}/`) &&
            routeTitles[prefix] &&
            currentLabel !== routeTitles[prefix]
        )
      : null;

    if (currentLabel) {
      if (matchedNestedParent) {
        crumbs.push({
          label: routeTitles[matchedNestedParent],
          path: matchedNestedParent,
          isParentRoute: true,
        });
      }
      crumbs.push({
        label: currentLabel,
        path: `${location.pathname}${location.search || ''}`,
        isCurrent: true,
      });
    } else if (parentEntry) {
      if (crumbs[crumbs.length - 1]?.label !== parentEntry[1]) {
        crumbs.push({ label: parentEntry[1], path: parentEntry[0], isParentRoute: true });
      }
      if (segments.length > 2) {
        const tail = segments.slice(2).join(' / ');
        const pat = getPatientById?.(tail);
        const doc = getDoctorById?.(tail);
        const adm = admissions?.find((a) => a.id === tail);
        const apt = appointments?.find((a) => a.id === tail);
        const resolvedTail =
          pat?.fullName ||
          doc?.name ||
          (adm ? `${adm.id} · ${getPatientById?.(adm.patientId)?.fullName || adm.ward}` : null) ||
          (apt ? `${apt.id} · ${getPatientById?.(apt.patientId)?.fullName || apt.department}` : null) ||
          (/\d/.test(tail)
            ? tail
            : tail
                .split('-')
                .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                .join(' '));
        crumbs.push({
          label: resolvedTail,
          path: location.pathname,
          isCurrent: true,
        });
      }
    } else {
      crumbs.push({
        label: segments[segments.length - 1] || 'Dashboard',
        path: location.pathname,
        isCurrent: true,
      });
    }
    return crumbs;
  }, [canonicalPathname, location.pathname, location.search, resolvedWorkspaceLabel, portalProfile, routeTitles, navGroups, getPatientById, getDoctorById, admissions, appointments]);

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
      .filter((a) => {
        const patName = getPatientById?.(a.patientId)?.fullName || '';
        return (
          a.id.toLowerCase().includes(q) ||
          (a.reason || '').toLowerCase().includes(q) ||
          a.department.toLowerCase().includes(q) ||
          patName.toLowerCase().includes(q)
        );
      })
      .slice(0, 3)
      .forEach((a) => {
        const pat = getPatientById?.(a.patientId);
        results.push({
          id: a.id,
          type: 'Appointment',
          title: pat ? `${pat.fullName} · ${a.department}` : `${a.id} · ${a.department}`,
          subtitle: `${a.id} · ${a.date} at ${a.timeSlot} · ${a.status}`,
          path:
            role === 'admin'
              ? '/admin/appointments'
              : role === 'doctor'
              ? '/doctor/appointments'
              : '/receptionist/schedule',
          icon: CalendarClock,
        });
      });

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

      (labRequests || [])
        .filter((l) => l.testName.toLowerCase().includes(q) || l.id.toLowerCase().includes(q))
        .slice(0, 2)
        .forEach((l) => {
          const pat = getPatientById?.(l.patientId);
          results.push({
            id: l.id,
            type: 'Lab Test',
            title: `${l.id} · ${l.testName}`,
            subtitle: `${pat?.fullName || l.patientId} · ${l.testStatus}`,
            path: '/admin/laboratory',
            icon: FileText,
          });
        });

      (admissions || [])
        .filter((adm) => adm.id.toLowerCase().includes(q) || (adm.bedNumber || '').toLowerCase().includes(q) || (adm.ward || '').toLowerCase().includes(q))
        .slice(0, 2)
        .forEach((adm) => {
          const pat = getPatientById?.(adm.patientId);
          results.push({
            id: adm.id,
            type: 'IP Admission',
            title: `${adm.id} · ${adm.bedNumber}`,
            subtitle: `${pat?.fullName || adm.patientId} · ${adm.ward}`,
            path: `/admin/ip-management/${adm.id}`,
            icon: Building2,
          });
        });

      (beds || [])
        .filter((b) => b.bedNumber.toLowerCase().includes(q) || b.ward.toLowerCase().includes(q))
        .slice(0, 2)
        .forEach((b) =>
          results.push({
            id: b.id,
            type: 'Ward Bed',
            title: `Bed ${b.bedNumber}`,
            subtitle: `${b.ward} · Room ${b.roomNumber} · ${b.status}`,
            path: '/admin/bed-management/bed-map',
            icon: Building2,
          })
        );
    }

    return results;
  }, [searchQuery, role, activePatientRecord, activePatientId, patients, doctors, staff, departments, appointments, prescriptions, labRequests, opVisits, admissions, beds, medicines, invoices, getPatientById]);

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

      const activeClinical = clinicalAlerts
        .filter((a) => a.status !== 'RESOLVED' && (a.assignedDoctorId === docId || a.priority === 'CRITICAL'))
        .slice(0, 3)
        .map((a) => ({
          id: `clin-${a.id}`,
          title: `${a.priority}: ${a.title}`,
          description: `${getPatientById?.(a.patientId)?.fullName || a.patientId} (${a.wardBed})`,
          category: 'Clinical',
          link: '/doctor/notifications',
          severity: a.priority === 'CRITICAL' ? 'critical' : 'warning',
          timestamp: dayjs(a.createdAt).format('hh:mm A'),
        }));

      const docItems = [...activeClinical];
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
        const unalertedLab = abnormalLabs.find(
          (l) => !clinicalAlerts.some((ca) => ca.status !== 'RESOLVED' && ca.title.includes(l.id))
        );
        if (unalertedLab) {
          const pat = getPatientById?.(unalertedLab.patientId);
          docItems.push({
            id: `doc-lab-${unalertedLab.id}`,
            title: `${unalertedLab.testName} Abnormal Result`,
            description: `Review ${pat?.fullName || unalertedLab.patientId} (${unalertedLab.id})`,
            category: 'Laboratory',
            link: '/doctor/laboratory',
            severity: 'warning',
          });
        }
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
      const unresolvedClinical = clinicalAlerts
        .filter((a) => a.status !== 'RESOLVED')
        .slice(0, 3)
        .map((a) => ({
          id: `adm-clin-${a.id}`,
          title: `${a.priority} · ${a.title}`,
          description: `${getPatientById?.(a.patientId)?.fullName || a.patientId} (${a.wardBed})`,
          category: 'Clinical',
          link: '/admin/clinical-alerts',
          severity: a.priority === 'CRITICAL' || a.status === 'ESCALATED' ? 'critical' : 'warning',
          timestamp: dayjs(a.createdAt).format('hh:mm A'),
        }));

      const broadcastItems = (announcements || []).slice(0, 2).map((ann) => ({
        id: `ann-${ann.id}`,
        title: ann.title,
        description: ann.message,
        category: ann.category || 'Announcement',
        link: '/admin/notifications',
        severity: ann.priority === 'Urgent' || ann.priority === 'High' ? 'warning' : 'info',
        timestamp: ann.createdAt,
      }));
      return [...unresolvedClinical, ...broadcastItems, ...notifications];
    }
    return notifications;
  }, [role, clinicalAlerts, notifications, announcements, activePatientRecord, activePatientId, activeDoctorRecord, activeDoctorId, appointments, admissionRequests, referrals, labRequests, invoices, getDoctorById, getPatientById]);

  const unreadCount = roleNotifications.filter((n) => !readNotifications.includes(n.id)).length;
  const unreadCriticalCount = roleNotifications.filter(
    (n) => !readNotifications.includes(n.id) && n.severity === 'critical'
  ).length;

  const prevCriticalCountRef = useRef(unreadCriticalCount);
  useEffect(() => {
    if (
      alertSoundEnabled &&
      unreadCriticalCount > prevCriticalCountRef.current &&
      typeof window !== 'undefined'
    ) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(660, ctx.currentTime);
          osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12);
          gain.gain.setValueAtTime(0.05, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.29);
        }
      } catch {
        // Ignore audio policy blocks
      }
    }
    prevCriticalCountRef.current = unreadCriticalCount;
  }, [unreadCriticalCount, alertSoundEnabled]);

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
      : role === 'admin'
      ? 'Medical Director'
      : portalProfile.title;

  const sidebarProfile = useMemo(() => {
    if (role === 'patient') {
      return {
        name: activePatientRecord?.fullName || portalProfile.name,
        badgeId: activePatientRecord?.id || 'PAT-1001',
        bloodGroup: activePatientRecord?.bloodGroup,
        linkTo: '/patient/profile',
      };
    }
    if (role === 'doctor') {
      return {
        name: activeDoctorRecord?.name || portalProfile.name,
        subtitle: activeDoctorRecord?.department || portalProfile.title,
        avatarSrc: activeDoctorRecord?.photo,
        linkTo: '/doctor/profile',
      };
    }
    if (role === 'admin') {
      return {
        name: portalProfile.name,
        subtitle: portalProfile.title,
        linkTo: '/admin/users?tab=accounts&profile=USR-101',
      };
    }
    return {
      name: portalProfile.name,
      subtitle: portalProfile.title,
      linkTo: '/receptionist/settings',
    };
  }, [role, activePatientRecord, activeDoctorRecord, portalProfile]);

  const rbacRoleName =
    role === 'admin'
      ? 'Administrator'
      : role === 'doctor'
      ? 'Doctor'
      : role === 'receptionist'
      ? 'Receptionist'
      : null;

  const filteredNavGroups = useMemo(() => {
    if (!rbacRoleName || !hasPermission) return navGroups;
    return navGroups
      .map((grp) => ({
        ...grp,
        items: (grp.items || []).filter((item) => {
          const modKey = resolveModuleKeyForPath(item.path);
          return !modKey || hasPermission(rbacRoleName, modKey, 'view');
        }),
      }))
      .filter((grp) => grp.items.length > 0);
  }, [navGroups, rbacRoleName, hasPermission]);

  const searchQuickLinks = activeTopbarConfig.searchQuickLinks || [];

  const canOpenSettings =
    !rbacRoleName ||
    !hasPermission ||
    hasPermission(rbacRoleName, 'settings', 'view');

  const profileMenuItems = useMemo(() => {
    if (role === 'admin') {
      return [
        {
          id: 'my-profile',
          label: 'My Profile',
          icon: UserCircle2,
          accent: true,
          onClick: () => navigate('/admin/users?tab=accounts&profile=USR-101'),
        },
        ...(canOpenSettings
          ? [
              {
                id: 'account-settings',
                label: 'Account Settings',
                icon: Settings,
                onClick: () => navigate('/admin/settings'),
              },
            ]
          : []),
        {
          id: 'security',
          label: 'Security',
          icon: ShieldCheck,
          onClick: () => navigate('/admin/users?tab=security'),
        },
        {
          id: 'switch-workspace',
          label: 'Switch Workspace',
          icon: ArrowLeftRight,
          onClick: () => navigate('/portal'),
        },
      ];
    }
    if (role === 'doctor') {
      return [
        {
          id: 'my-profile',
          label: 'My Profile',
          icon: UserCircle2,
          accent: true,
          onClick: () => navigate('/doctor/profile'),
        },
        {
          id: 'my-schedule',
          label: 'My Schedule',
          icon: CalendarDays,
          onClick: () => navigate('/doctor/schedule'),
        },
        {
          id: 'switch-workspace',
          label: 'Switch Workspace',
          icon: ArrowLeftRight,
          onClick: () => navigate('/portal'),
        },
      ];
    }
    if (role === 'patient') {
      return [
        {
          id: 'my-profile',
          label: 'My Profile',
          icon: UserCircle2,
          accent: true,
          onClick: () => navigate('/patient/profile'),
        },
        {
          id: 'account-settings',
          label: 'Account Settings',
          icon: Settings,
          onClick: () => navigate('/patient/settings'),
        },
        {
          id: 'switch-workspace',
          label: 'Switch Workspace',
          icon: ArrowLeftRight,
          onClick: () => navigate('/portal'),
        },
      ];
    }
    return [
      {
        id: 'checkin-desk',
        label: 'Check-In Desk',
        icon: CalendarClock,
        accent: true,
        onClick: () => navigate('/receptionist/check-in'),
      },
      ...(canOpenSettings
        ? [
            {
              id: 'account-settings',
              label: 'Settings',
              icon: Settings,
              onClick: () => navigate('/receptionist/settings'),
            },
          ]
        : []),
      {
        id: 'switch-workspace',
        label: 'Switch Workspace',
        icon: ArrowLeftRight,
        onClick: () => navigate('/portal'),
      },
    ];
  }, [role, navigate, canOpenSettings]);

  const activeRouteModule = useMemo(
    () => (rbacRoleName ? resolveModuleKeyForPath(canonicalPathname) : null),
    [rbacRoleName, canonicalPathname]
  );

  const routeAllowed =
    !rbacRoleName ||
    !activeRouteModule ||
    !hasPermission ||
    hasPermission(rbacRoleName, activeRouteModule, 'view');

  return (
    <div className="relative bg-[#F8FAFC] min-h-screen md:h-screen md:overflow-hidden flex flex-col md:flex-row">
      <AppSidebar
        role={role}
        navGroups={filteredNavGroups}
        isRouteActive={isRouteActive}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        collapsedGroups={collapsedGroups}
        setCollapsedGroups={setCollapsedGroups}
        profile={sidebarProfile}
        canOpenSettings={canOpenSettings}
        hospitalName={settings?.hospitalName || 'MedNexus Medical Centre'}
        portalLabel={resolvedWorkspaceLabel}
        homePath={portalProfile.homeRoute}
        onSwitchRole={() => navigate('/portal')}
        onLogout={handleLogout}
      />

      {/* Main Application Shell — Aligned Column */}
      <div className="relative flex-1 flex flex-col min-w-0 min-h-screen md:h-full md:overflow-hidden">
        <GlobalTopbar
          role={role}
          homeRoute={portalProfile.homeRoute}
          workspaceLabel={resolvedWorkspaceLabel}
          breadcrumbs={breadcrumbs}
          dateFormat={settings.appearance?.dateFormat || 'DD MMM YYYY'}
          onOpenMobileMenu={() => setMobileOpen(true)}
          mobileSearchOpen={mobileSearchOpen}
          setMobileSearchOpen={setMobileSearchOpen}
          searchRef={searchRef}
          searchInputRef={searchInputRef}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchFocused={searchFocused}
          setSearchFocused={setSearchFocused}
          searchPlaceholder={resolvedSearchPlaceholder}
          searchResults={searchResults}
          searchQuickLinks={searchQuickLinks}
          onSelectSearchResult={(res) => {
            navigate(res.path, res.state ? { state: res.state } : undefined);
            setSearchFocused(false);
            setSearchQuery('');
          }}
          onNavigate={(path) => navigate(path)}
          contextualAction={resolvedContextualAction}
          overflowActions={overflowActions}
          overflowRef={overflowRef}
          overflowOpen={overflowOpen}
          onToggleOverflow={() => {
            setOverflowOpen((o) => !o);
            setNotifOpen(false);
            setProfileOpen(false);
            setRoleMenuOpen(false);
          }}
          onCloseOverflow={() => setOverflowOpen(false)}
          roleRef={roleRef}
          roleMenuOpen={roleMenuOpen}
          onToggleRoleMenu={() => {
            setRoleMenuOpen((o) => !o);
            setNotifOpen(false);
            setProfileOpen(false);
            setOverflowOpen(false);
          }}
          onCloseRoleMenu={() => setRoleMenuOpen(false)}
          onSwitchWorkspace={handleSwitchPortal}
          notifRef={notifRef}
          notifOpen={notifOpen}
          onToggleNotif={() => {
            setNotifOpen((o) => !o);
            setRoleMenuOpen(false);
            setProfileOpen(false);
            setOverflowOpen(false);
          }}
          onCloseNotif={() => setNotifOpen(false)}
          roleNotifications={roleNotifications}
          readNotifications={readNotifications}
          unreadCount={unreadCount}
          unreadCriticalCount={unreadCriticalCount}
          alertSoundEnabled={alertSoundEnabled}
          setAlertSoundEnabled={setAlertSoundEnabled}
          onMarkNotificationRead={markNotificationRead}
          onMarkAllNotificationsRead={markAllNotificationsRead}
          notificationsViewAllPath={activeTopbarConfig.notificationsViewAllPath}
          profileRef={profileRef}
          profileOpen={profileOpen}
          onToggleProfile={() => {
            setProfileOpen((o) => !o);
            setRoleMenuOpen(false);
            setNotifOpen(false);
            setOverflowOpen(false);
          }}
          onCloseProfile={() => setProfileOpen(false)}
          displayName={displayName}
          fullName={
            role === 'patient' && activePatientRecord
              ? activePatientRecord.fullName
              : portalProfile.name
          }
          designation={displayDesignation}
          email={
            role === 'patient' && activePatientRecord
              ? `${activePatientRecord.id} · ${activePatientRecord.email}`
              : role === 'doctor' && activeDoctorRecord
              ? activeDoctorRecord.email
              : portalProfile.email
          }
          avatarSrc={displayAvatarSrc}
          badgeText={resolvedWorkspaceLabel}
          profileMenuItems={profileMenuItems}
          onLogout={handleLogout}
        />

        {/* Aligned Main Content Canvas with independent vertical scrolling on desktop/tablet */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 w-full min-w-0 overflow-x-hidden md:overflow-y-auto">
          <motion.div
            key={location.pathname}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
          >
            {routeAllowed ? (
              <Outlet />
            ) : (
              <div className="max-w-lg mx-auto my-12 bg-white rounded-2xl border border-[#E5EDF1] p-8 text-center shadow-[0_1px_3px_rgba(23,43,58,0.04)] space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#DC5353] flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#DC5353]">
                    RBAC Policy Enforcement
                  </p>
                  <h2 className="text-lg font-semibold text-[#172B3A]">
                    Module Access Restricted
                  </h2>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    Current role <strong className="text-[#172B3A]">{rbacRoleName}</strong> does not hold{' '}
                    <strong className="text-[#172B3A]">View</strong> permission for the{' '}
                    <span className="font-mono text-[#147F80]">{activeRouteModule}</span> module. Update permissions in Users &amp; Roles to grant access.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate(portalProfile.homeRoute)}
                    className="h-9 px-4 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-xs font-medium text-[#172B3A]"
                  >
                    Return Home
                  </button>
                  {role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => navigate('/admin/users')}
                      className="h-9 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-xs font-semibold text-white"
                    >
                      Open Users &amp; Roles Matrix
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
