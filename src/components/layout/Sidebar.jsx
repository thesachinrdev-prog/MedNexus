import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarClock,
  ClipboardList,
  BedDouble,
  Bed,
  Pill,
  FlaskConical,
  ReceiptIndianRupee,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import mednexusLogo from '../../assets/mednexus-logo.png';

export const NAV_GROUPS = [
  {
    id: 'main',
    label: 'MAIN MENU',
    items: [
      { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Patients', path: '/patients', icon: Users },
      { label: 'Doctors', path: '/doctors', icon: Stethoscope },
      { label: 'Appointments', path: '/appointments', icon: CalendarClock },
    ],
  },
  {
    id: 'operations',
    label: 'HOSPITAL OPERATIONS',
    items: [
      { label: 'OP Management', path: '/op-management', icon: ClipboardList },
      { label: 'IP Management', path: '/ip-management', icon: BedDouble },
      { label: 'Bed Management', path: '/bed-management', icon: Bed },
      { label: 'Pharmacy', path: '/pharmacy', icon: Pill },
      { label: 'Laboratory', path: '/laboratory', icon: FlaskConical },
    ],
  },
  {
    id: 'finance',
    label: 'FINANCE',
    items: [{ label: 'Billing & Payments', path: '/billing', icon: ReceiptIndianRupee }],
  },
  {
    id: 'insights',
    label: 'INSIGHTS',
    items: [{ label: 'Reports & Analytics', path: '/analytics', icon: BarChart3 }],
  },
  {
    id: 'system',
    label: 'SYSTEM',
    items: [{ label: 'Settings', path: '/settings', icon: Settings }],
  },
];

function MedNexusSidebarBrand({ collapsed, showMobileClose, onCloseMobile }) {
  return (
    <div
      className={`px-3.5 py-3.5 border-b border-white/10 flex items-center justify-between shrink-0 ${
        collapsed ? 'justify-center px-2' : ''
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <img
          src={mednexusLogo}
          alt="MedNexus Logo"
          className="w-8 h-8 rounded-lg object-cover shrink-0 ring-1 ring-white/15"
        />
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-tight text-white truncate">MedNexus Platform</p>
            <p className="text-[10px] text-teal-400 font-medium truncate">Clinical Operations</p>
          </div>
        )}
      </div>
      {showMobileClose && (
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const location = useLocation();
  const { settings } = useHospital();
  const [collapsedGroups, setCollapsedGroups] = useState({});

  const toggleGroup = (groupId) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const isRouteActive = (path) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const renderNavContent = (isCollapsed, isMobile = false) => (
    <div className="flex flex-col h-full bg-navy-900 text-slate-300 select-none">
      <MedNexusSidebarBrand
        collapsed={isCollapsed}
        showMobileClose={isMobile}
        onCloseMobile={onCloseMobile}
      />

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        {NAV_GROUPS.map((group) => {
          const isGroupClosed = !isCollapsed && collapsedGroups[group.id];
          return (
            <div key={group.id}>
              {!isCollapsed ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-2.5 mb-1.5 text-[10px] font-semibold tracking-wider text-slate-400/90 hover:text-slate-200 transition-colors"
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-150 ${
                      isGroupClosed ? '-rotate-90' : ''
                    }`}
                  />
                </button>
              ) : (
                <div className="mx-2 my-1.5 border-t border-white/10 first:hidden" />
              )}

              {!isGroupClosed && (
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isRouteActive(item.path);
                    return (
                      <li key={item.path} className="relative group">
                        <NavLink
                          to={item.path}
                          onClick={onCloseMobile}
                          className={`flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                            isCollapsed ? 'justify-center px-2' : ''
                          } ${
                            active
                              ? 'bg-teal-600/20 text-white border border-teal-500/35 shadow-sm'
                              : 'text-slate-300/90 hover:text-white hover:bg-white/5 border border-transparent'
                          }`}
                        >
                          <Icon
                            className={`w-[18px] h-[18px] shrink-0 ${
                              active ? 'text-teal-400' : 'text-slate-400 group-hover:text-slate-200'
                            }`}
                          />
                          {!isCollapsed && <span className="truncate">{item.label}</span>}
                          {active && !isCollapsed && (
                            <span className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-400" />
                          )}
                        </NavLink>

                        {isCollapsed && (
                          <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 fixed left-[76px] -translate-y-8 z-50 px-2.5 py-1.5 rounded-md bg-navy-950 text-white text-xs font-medium shadow-lg border border-white/10 whitespace-nowrap">
                            {item.label}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Hospital Unit & Collapse Toggle */}
      <div className="p-3 border-t border-white/10 shrink-0 space-y-2">
        {!isCollapsed && (
          <div className="px-2.5 py-2 rounded-lg bg-navy-800/80 border border-white/5">
            <p className="text-[11px] font-semibold text-slate-200 truncate">
              {settings.hospitalName}
            </p>
            <p className="text-[10px] text-teal-400 truncate mt-0.5">{settings.subtitle}</p>
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex w-full items-center justify-center gap-2 py-2 px-2.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Collapse Sidebar</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar below Fixed Topbar */}
      <aside
        className={`hidden lg:block fixed top-16 bottom-0 left-0 z-30 border-r border-navy-800 transition-all duration-200 no-print ${
          collapsed ? 'w-[70px]' : 'w-[252px]'
        }`}
      >
        {renderNavContent(collapsed, false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-[1px]"
          />
          <aside className="fixed inset-y-0 left-0 w-[264px] z-50 shadow-2xl">
            {renderNavContent(false, true)}
          </aside>
        </div>
      )}
    </>
  );
}
