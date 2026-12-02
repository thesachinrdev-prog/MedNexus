
import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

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

// Navigation Configuration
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
    items: [
      { label: 'Billing & Payments', path: '/billing', icon: ReceiptIndianRupee },
    ],
  },
  {
    id: 'insights',
    label: 'INSIGHTS',
    items: [
      { label: 'Reports & Analytics', path: '/analytics', icon: BarChart3 },
    ],
  },
  {
    id: 'system',
    label: 'SYSTEM',
    items: [
      { label: 'Settings', path: '/settings', icon: Settings },
    ],
  },
];

// Brand Section
function MedNexusSidebarBrand({
  collapsed,
  showMobileClose,
  onCloseMobile,
}) {
  return (
    <div
      className={`px-4 py-5 border-b border-white/[0.07]
        flex items-center justify-between shrink-0
        ${collapsed ? 'justify-center px-2' : ''}`}
    >
      <div className="flex items-center gap-3 min-w-0">

        <div className="relative shrink-0">
          <img
            src={mednexusLogo}
            alt="MedNexus Logo"
            className="w-10 h-10 rounded-xl object-cover
              ring-1 ring-white/15 shadow-lg"
          />

          <span className="absolute -bottom-1 -right-1
            w-3 h-3 rounded-full bg-emerald-400
            border-2 border-[#101e35]"
          />
        </div>

        {!collapsed && (
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight
              text-white truncate">
              MedNexus
            </p>

            <p className="text-[10px] text-teal-400
              font-semibold tracking-[0.12em] uppercase">
              Clinical Operations
            </p>
          </div>
        )}
      </div>

      {showMobileClose && (
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-full
            text-slate-400 hover:text-white
            hover:bg-white/10 transition-all"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

// Main Sidebar Component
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
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const isRouteActive = (path) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  // Navigation Content
  const renderNavContent = (isCollapsed, isMobile = false) => (
    <div
      className="flex flex-col h-full overflow-hidden
        bg-gradient-to-b from-[#101e35]
        via-[#0d1a30] to-[#091528]
        text-slate-300 select-none"
    >

      {/* Brand */}
      <MedNexusSidebarBrand
        collapsed={isCollapsed}
        showMobileClose={isMobile}
        onCloseMobile={onCloseMobile}
      />

      {/* Navigation */}
      <nav
        className="flex-1 overflow-y-auto
          px-3 py-5 space-y-6
          scrollbar-thin scrollbar-thumb-white/10"
      >
        {NAV_GROUPS.map((group) => {
          const isGroupClosed =
            !isCollapsed && collapsedGroups[group.id];

          return (
            <div key={group.id}>

              {/* Group Heading */}
              {!isCollapsed ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center
                    justify-between px-3 mb-2
                    text-[10px] font-bold
                    tracking-[0.13em]
                    text-slate-500
                    hover:text-slate-300
                    transition-colors"
                >
                  <span>{group.label}</span>

                  <ChevronDown
                    className={`w-3.5 h-3.5
                      transition-transform duration-200
                      ${isGroupClosed ? '-rotate-90' : ''}`}
                  />
                </button>
              ) : (
                <div className="mx-2 mb-3 border-t border-white/10" />
              )}

              {/* Navigation Items */}
              {!isGroupClosed && (
                <ul className="space-y-1">

                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isRouteActive(item.path);

                    return (
                      <li
                        key={item.path}
                        className="relative group"
                      >
                        <NavLink
                          to={item.path}
                          onClick={onCloseMobile}
                          title={isCollapsed ? item.label : undefined}
                          className={`
                            flex items-center gap-3
                            px-3 py-2.5
                            rounded-xl
                            text-[13px] font-medium
                            border
                            transition-all duration-200
                            ${
                              isCollapsed
                                ? 'justify-center px-2'
                                : ''
                            }
                            ${
                              active
                                ? `
                                  bg-gradient-to-r
                                  from-teal-500/20
                                  to-teal-400/5
                                  text-white
                                  border-teal-400/20
                                  shadow-[0_4px_15px_rgba(20,184,166,0.08)]
                                `
                                : `
                                  text-slate-400
                                  border-transparent
                                  hover:bg-white/[0.06]
                                  hover:text-white
                                  hover:border-white/[0.04]
                                  hover:translate-x-0.5
                                `
                            }
                          `}
                        >
                          {/* Icon */}
                          <Icon
                            className={`
                              w-[18px] h-[18px]
                              shrink-0
                              transition-colors
                              duration-200
                              ${
                                active
                                  ? 'text-teal-400'
                                  : 'text-slate-500 group-hover:text-slate-200'
                              }
                            `}
                          />

                          {/* Label */}
                          {!isCollapsed && (
                            <span className="truncate">
                              {item.label}
                            </span>
                          )}

                          {/* Active Indicator */}
                          {active && !isCollapsed && (
                            <span className="ml-auto
                              w-1.5 h-1.5 rounded-full
                              bg-teal-400
                              shadow-[0_0_8px_rgba(45,212,191,0.7)]"
                            />
                          )}
                        </NavLink>

                        {/* Collapsed Tooltip */}
                        {isCollapsed && (
                          <div
                            className="pointer-events-none
                              opacity-0 group-hover:opacity-100
                              transition-all duration-200
                              fixed left-[84px]
                              -translate-y-9
                              z-[60]
                              px-3 py-2
                              rounded-lg
                              bg-[#14243d]
                              text-white
                              text-xs font-medium
                              shadow-xl
                              border border-white/10
                              whitespace-nowrap"
                          >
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

      {/* Bottom Section */}
      <div className="p-3 border-t border-white/[0.07]
        shrink-0 space-y-3">

        {/* Hospital Information */}
        {!isCollapsed && (
          <div className="px-3.5 py-3
            rounded-2xl
            bg-gradient-to-br
            from-white/[0.07] to-white/[0.02]
            border border-white/[0.08]
            shadow-inner">

            <div className="flex items-center gap-2 mb-2">

              <div className="w-7 h-7 rounded-lg
                bg-teal-400/10
                flex items-center justify-center">
                <Stethoscope className="w-3.5 h-3.5
                  text-teal-400" />
              </div>

              <span className="text-[9px]
                font-bold tracking-widest
                text-slate-500 uppercase">
                Current Facility
              </span>

            </div>

            <p className="text-[12px]
              font-semibold text-slate-200 truncate">
              {settings.hospitalName}
            </p>

            <p className="text-[10px]
              text-teal-400 truncate mt-1">
              {settings.subtitle}
            </p>
          </div>
        )}

        {/* Collapse Button */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex
            w-full items-center
            justify-center gap-2
            py-2.5 px-3
            rounded-xl
            text-xs font-medium
            text-slate-400
            hover:text-white
            hover:bg-white/[0.06]
            transition-all duration-200"
          title={
            isCollapsed
              ? 'Expand sidebar'
              : 'Collapse sidebar'
          }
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
      {/* Desktop Floating Sidebar */}
      <aside
        className={`
          hidden lg:block
          fixed top-[76px] bottom-3 left-3
          z-30
          transition-all duration-300 ease-in-out
          no-print
          ${
            collapsed
              ? 'w-[70px]'
              : 'w-[252px]'
          }
        `}
      >
        <div className="h-full overflow-hidden
          rounded-[24px]
          border border-white/10
          shadow-[0_12px_40px_rgba(0,0,0,0.22)]">

          {renderNavContent(collapsed, false)}

        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">

          {/* Overlay */}
          <div
            onClick={onCloseMobile}
            className="fixed inset-0
              bg-[#050d1b]/70
              backdrop-blur-sm
              transition-opacity"
          />

          {/* Mobile Sidebar */}
          <aside
            className="fixed inset-y-0 left-0
              w-[280px] z-50
              shadow-[10px_0_50px_rgba(0,0,0,0.35)]
              animate-in slide-in-from-left
              duration-300"
          >
            <div className="h-full overflow-hidden
              rounded-r-[26px]
              border-r border-white/10">

              {renderNavContent(false, true)}

            </div>
          </aside>

        </div>
      )}
    </>
  );
}
