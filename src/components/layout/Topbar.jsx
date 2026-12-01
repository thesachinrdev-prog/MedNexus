import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Menu,
  Search,
  Bell,
  Calendar,
  Building2,
  ChevronRight,
  ChevronDown,
  UserCheck,
  Settings,
  LogOut,
  CheckCheck,
  Users,
  Stethoscope,
  Pill,
  FileText,
  CalendarClock,
  ShieldCheck,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import Avatar from '../common/Avatar';
import Modal from '../common/Modal';
import mednexusLogo from '../../assets/mednexus-logo.png';

const ROUTE_TITLES = {
  '/dashboard': 'Overview',
  '/patients': 'Patients',
  '/doctors': 'Doctors',
  '/appointments': 'Appointments',
  '/op-management': 'OP Management',
  '/ip-management': 'IP Management',
  '/bed-management': 'Bed Management',
  '/pharmacy': 'Pharmacy',
  '/laboratory': 'Laboratory',
  '/billing': 'Billing & Payments',
  '/analytics': 'Reports & Analytics',
  '/settings': 'Settings',
};

export default function Topbar({ onOpenMobile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    settings,
    patients,
    doctors,
    appointments,
    medicines,
    invoices,
    notifications,
    readNotifications,
    markAllNotificationsRead,
    addToast,
  } = useHospital();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchFocused(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const breadcrumbs = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments.length === 0 || (segments.length === 1 && segments[0] === 'dashboard')) {
      return [
        { label: 'MedNexus', path: '/dashboard' },
        { label: 'Overview', path: '/dashboard' },
      ];
    }
    const basePath = `/${segments[0]}`;
    const crumbs = [
      { label: 'MedNexus', path: '/dashboard' },
      { label: ROUTE_TITLES[basePath] || segments[0], path: basePath },
    ];
    if (segments[1]) {
      crumbs.push({ label: segments[1], path: location.pathname });
    }
    return crumbs;
  }, [location.pathname]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    patients
      .filter(
        (p) =>
          p.fullName.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.phone.includes(q)
      )
      .slice(0, 3)
      .forEach((p) =>
        results.push({
          id: p.id,
          type: 'Patient',
          title: p.fullName,
          subtitle: `${p.id} · ${p.bloodGroup} · ${p.phone}`,
          path: `/patients/${p.id}`,
          icon: Users,
        })
      );

    doctors
      .filter((d) => d.name.toLowerCase().includes(q) || d.department.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((d) =>
        results.push({
          id: d.id,
          type: 'Doctor',
          title: d.name,
          subtitle: `${d.department} · ${d.specialization}`,
          path: `/doctors/${d.id}`,
          icon: Stethoscope,
        })
      );

    appointments
      .filter((a) => a.id.toLowerCase().includes(q) || a.reason.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((a) =>
        results.push({
          id: a.id,
          type: 'Appointment',
          title: `${a.id} · ${a.department}`,
          subtitle: `${a.date} at ${a.timeSlot} · ${a.status}`,
          path: '/appointments',
          icon: CalendarClock,
        })
      );

    medicines
      .filter((m) => m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((m) =>
        results.push({
          id: m.id,
          type: 'Medicine',
          title: m.name,
          subtitle: `${m.category} · Qty: ${m.stockQuantity}`,
          path: '/pharmacy',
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
          path: '/billing',
          icon: FileText,
        })
      );

    return results;
  }, [searchQuery, patients, doctors, appointments, medicines, invoices]);

  const unreadCount = notifications.filter((n) => !readNotifications.includes(n.id)).length;

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-3 sm:px-5 flex items-center justify-between gap-3 no-print">
        {/* Left: Mobile Trigger, MedNexus Brand, Hospital Name, Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobile}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand Identity */}
          <Link to="/dashboard" className="flex items-center gap-2.5 shrink-0 group">
            <img
              src={mednexusLogo}
              alt="MedNexus Logo"
              className="w-8 h-8 rounded-lg object-cover shadow-sm ring-1 ring-slate-200"
            />
            <div className="leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-[15px] font-bold tracking-tight text-navy-900 group-hover:text-teal-700 transition-colors">
                  MedNexus
                </span>
                <span className="hidden sm:inline-flex text-[10px] font-semibold px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200/80">
                  HMS
                </span>
              </div>
              <p className="hidden md:block text-[10px] text-slate-500 font-medium mt-0.5 truncate max-w-[190px]">
                {settings.hospitalName}
              </p>
            </div>
          </Link>

          {/* Divider & Breadcrumbs */}
          <div className="hidden xl:flex items-center gap-2.5 pl-3 ml-1 border-l border-slate-200 min-w-0">
            <nav className="flex items-center gap-1.5 text-xs text-slate-500 min-w-0">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${crumb.path}-${idx}`}>
                    {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />}
                    {isLast ? (
                      <span className="font-semibold text-ink-primary truncate">{crumb.label}</span>
                    ) : (
                      <Link
                        to={crumb.path}
                        className="hover:text-teal-700 transition-colors truncate"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Center: Global Search */}
        <div ref={searchRef} className="relative flex-1 max-w-md mx-1 sm:mx-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search patients, doctors, appointments, invoices..."
              className="w-full pl-9 pr-14 py-1.5 text-xs sm:text-[13px] bg-slate-50/90 border border-slate-200 rounded-lg text-ink-primary placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 transition-all"
            />
            <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-white border border-slate-200 rounded absolute right-2 top-1/2 -translate-y-1/2">
              Ctrl K
            </kbd>
          </div>

          {searchFocused && searchQuery.trim() && (
            <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden z-50">
              {searchResults.length > 0 ? (
                <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {searchResults.map((res) => {
                    const Icon = res.icon;
                    return (
                      <li key={`${res.type}-${res.id}`}>
                        <button
                          type="button"
                          onClick={() => {
                            navigate(res.path);
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left hover:bg-slate-50 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-ink-primary truncate">{res.title}</p>
                            <p className="text-[11px] text-slate-500 truncate">{res.subtitle}</p>
                          </div>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {res.type}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="px-4 py-5 text-center text-xs text-slate-500">
                  No matching records found for &ldquo;{searchQuery}&rdquo;
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Hospital Pill, Date, Notifications, User Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
            <Building2 className="w-3.5 h-3.5 text-teal-600" />
            <span className="font-medium max-w-[200px] truncate">{settings.hospitalName}</span>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-600 whitespace-nowrap">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-medium">
              {dayjs().format(settings.appearance?.dateFormat || 'DD MMM YYYY')}
            </span>
          </div>

          {/* Notifications Dropdown */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-semibold text-ink-primary">Hospital Alerts</h4>
                    <p className="text-[11px] text-slate-500">{unreadCount} unread notifications</p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:text-teal-800"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark read
                    </button>
                  )}
                </div>
                <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map((n) => {
                      const isRead = readNotifications.includes(n.id);
                      return (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            navigate(n.link);
                            setNotifOpen(false);
                          }}
                          className={`w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors flex items-start gap-2.5 ${
                            isRead ? 'opacity-65' : ''
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                              n.severity === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-ink-primary truncate">{n.title}</p>
                              <span className="text-[10px] text-slate-400 shrink-0">{n.category}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{n.description}</p>
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    <div className="px-4 py-6 text-center text-xs text-slate-500">
                      All operational metrics are nominal.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Dropdown */}
          <div ref={profileRef} className="relative pl-1 border-l border-slate-200/80">
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-lg hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-colors"
            >
              <Avatar name="Dr. Venkatesh" size="sm" />
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-ink-primary leading-tight">Dr. S. Venkatesh</p>
                <p className="text-[10px] text-slate-500 leading-tight">Medical Director · Admin</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70">
                  <p className="text-xs font-semibold text-ink-primary">Dr. S. Venkatesh</p>
                  <p className="text-[11px] text-slate-500">admin@mednexushospital.in</p>
                  <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-medium px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                    <UserCheck className="w-3 h-3" />
                    Medical Director · Admin
                  </span>
                </div>
                <div className="p-1.5 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/');
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
                  >
                    <Building2 className="w-4 h-4 text-slate-400" />
                    Public Website
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/settings');
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    Platform Settings
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setLogoutModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <LogOut className="w-4 h-4 text-red-500" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Demo Session Lock / Logout Modal */}
      <Modal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Sign Out of MedNexus Session"
        subtitle="Frontend demonstration environment"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setLogoutModalOpen(false)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg"
            >
              Stay Signed In
            </button>
            <button
              type="button"
              onClick={() => {
                setLogoutModalOpen(false);
                navigate('/');
                addToast('Signed out of administrator session.', 'info', 'Logged Out');
              }}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg"
            >
              Confirm Logout
            </button>
          </>
        }
      >
        <div className="flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
          <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <p>
            You are currently viewing the interactive <strong>MedNexus HMS</strong> admin workspace as{' '}
            <strong>Dr. S. Venkatesh (Medical Director)</strong>. Confirming logout returns cleanly to the
            overview session.
          </p>
        </div>
      </Modal>
    </>
  );
}
