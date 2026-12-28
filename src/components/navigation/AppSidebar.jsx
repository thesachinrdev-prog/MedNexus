import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import SidebarBrand from './SidebarBrand';
import SidebarProfile from './SidebarProfile';
import SidebarGroup from './SidebarGroup';
import SidebarFooter from './SidebarFooter';
import { EASE_OUT } from '../../utils/motion';

export const SIDEBAR_EXPANDED_WIDTH = 264;
export const SIDEBAR_COLLAPSED_WIDTH = 72;

/**
 * Unified MedNexus Multi-Role AppSidebar.
 * Powers Admin, Doctor, Receptionist, and Patient workspaces with a distinctive
 * curved bottom-right silhouette, anchored hospital atrium footer imagery,
 * 264px/72px geometry, independent vertical scrolling, and mobile drawer.
 */
export default function AppSidebar({
  role,
  navGroups = [],
  isRouteActive,
  collapsed = false,
  setCollapsed,
  mobileOpen = false,
  setMobileOpen,
  collapsedGroups = {},
  setCollapsedGroups,
  profile,
  canOpenSettings = true,
  hospitalName = 'MedNexus Medical Centre',
  portalLabel = 'Healthcare Intelligence',
  homePath = '/',
  onSwitchRole,
  onLogout,
}) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [hoveredTip, setHoveredTip] = useState(null);
  const profileBoxRef = useRef(null);

  useEffect(() => {
    if (!collapsed) setHoveredTip(null);
  }, [collapsed]);

  useEffect(() => {
    const onOutside = (e) => {
      if (profileBoxRef.current && !profileBoxRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        setMobileOpen?.(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [setMobileOpen]);

  const handleTooltipEnter = (e, label) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredTip({ label, top: rect.top + rect.height / 2 });
  };

  const handleTooltipLeave = () => {
    setHoveredTip(null);
  };

  const handleToggleGroup = (groupId) => {
    setCollapsedGroups?.((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const renderSidebarBody = (isCollapsed, isMobile = false) => (
    <div
      className={`relative flex flex-col h-full w-full bg-[#102630] text-[#E8F0F2] select-none overflow-hidden border-r border-b border-[#1D3E4A]/90 ${
        isCollapsed
          ? 'mednexus-sidebar-curve-collapsed'
          : 'mednexus-sidebar-curve'
      }`}
    >
      {/* Subtle architectural teal glow behind upper navigation */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-16 w-56 h-56 rounded-full bg-[#159B91]/[0.10] blur-3xl"
      />

      {/* Sticky Top Brand Header (72px aligned with GlobalTopbar) */}
      <div className="relative z-10">
        <SidebarBrand
          homePath={homePath}
          isCollapsed={isCollapsed}
          isMobile={isMobile}
          onCloseMobile={() => setMobileOpen?.(false)}
        />
      </div>

      {/* Role Profile Identity */}
      <div className="relative z-10">
        <SidebarProfile
          profile={profile}
          role={role}
          canOpenSettings={canOpenSettings}
          isCollapsed={isCollapsed}
          isMobile={isMobile}
          profileMenuOpen={profileMenuOpen}
          onToggleMenu={() => setProfileMenuOpen((v) => !v)}
          onCloseMenu={() => setProfileMenuOpen(false)}
          onNavigate={(to) => {
            setMobileOpen?.(false);
            navigate(to);
          }}
          onSwitchRole={onSwitchRole}
          onLogout={onLogout}
          onTooltipEnter={handleTooltipEnter}
          onTooltipLeave={handleTooltipLeave}
          containerRef={profileBoxRef}
        />
      </div>

      {/* Independently Scrollable Role Navigation */}
      <nav
        aria-label={`${portalLabel} navigation`}
        className={`relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-hidden sidebar-scroll mednexus-nav-fade py-3 ${
          isCollapsed ? 'px-2 space-y-1.5' : 'px-3 space-y-3'
        }`}
      >
        {navGroups.map((group) => {
          const isClosed = !isCollapsed && Boolean(collapsedGroups[group.id]);
          return (
            <SidebarGroup
              key={group.id}
              group={group}
              isCollapsed={isCollapsed}
              isClosed={isClosed}
              onToggleGroup={handleToggleGroup}
              isRouteActive={isRouteActive}
              layoutGroupId={`mednexus-nav-${role}-${isMobile ? 'mobile' : 'desktop'}`}
              onSelectItem={() => setMobileOpen?.(false)}
              onTooltipEnter={handleTooltipEnter}
              onTooltipLeave={handleTooltipLeave}
            />
          );
        })}
      </nav>

      {/* Anchored Curved Hospital Photograph Footer */}
      <SidebarFooter
        hospitalName={hospitalName}
        portalLabel={portalLabel}
        isCollapsed={isCollapsed}
        isMobile={isMobile}
        onSwitchRole={onSwitchRole}
        onLogout={onLogout}
        onToggleCollapse={() => setCollapsed?.((c) => !c)}
      />

      {/* Delicate Highlight Arc Along Bottom-Right Curved Silhouette */}
      <svg
        aria-hidden="true"
        viewBox="0 0 60 60"
        className={`pointer-events-none absolute bottom-0 right-0 z-20 ${
          isCollapsed ? 'w-[30px] h-[30px]' : 'w-[52px] h-[52px]'
        }`}
      >
        <path
          d="M 60 0 A 60 60 0 0 1 0 60"
          fill="none"
          stroke="rgba(127, 224, 209, 0.24)"
          strokeWidth="1.25"
        />
      </svg>
    </div>
  );

  return (
    <>
      {/* Fixed/Sticky Desktop & Tablet Curved Sidebar (transparent outer wrapper reveals #F8FAFC under curve) */}
      <aside
        style={{
          width: collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_EXPANDED_WIDTH,
          transitionProperty: 'width',
          transitionDuration: shouldReduceMotion ? '0ms' : '220ms',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="hidden md:block shrink-0 z-30 h-screen sticky top-0 bg-transparent no-print"
      >
        {renderSidebarBody(collapsed, false)}
      </aside>

      {/* Collapsed Rail Tooltip */}
      <AnimatePresence>
        {collapsed && hoveredTip && (
          <motion.div
            key={hoveredTip.label}
            initial={shouldReduceMotion ? false : { opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={shouldReduceMotion ? false : { opacity: 0, x: -4 }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.14, ease: EASE_OUT }
            }
            style={{ top: hoveredTip.top, left: SIDEBAR_COLLAPSED_WIDTH + 10 }}
            className="hidden md:block pointer-events-none fixed -translate-y-1/2 z-50 px-2.5 py-1.5 rounded-lg bg-[#173540] border border-white/15 text-[#F4F9F9] text-[12px] font-medium shadow-[0_8px_20px_-4px_rgba(9,15,28,0.35)] whitespace-nowrap no-print"
          >
            {hoveredTip.label}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Slide-In Curved Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden no-print">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? false : { opacity: 0 }}
              transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.18 }}
              onClick={() => setMobileOpen?.(false)}
              className="fixed inset-0 bg-[#102630]/65 backdrop-blur-[1.5px]"
            />
            <motion.aside
              aria-label="Mobile Navigation Drawer"
              initial={shouldReduceMotion ? false : { x: -SIDEBAR_EXPANDED_WIDTH }}
              animate={{ x: 0 }}
              exit={shouldReduceMotion ? false : { x: -SIDEBAR_EXPANDED_WIDTH }}
              transition={
                shouldReduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }
              }
              style={{ width: SIDEBAR_EXPANDED_WIDTH }}
              className="fixed inset-y-0 left-0 z-50 bg-transparent"
            >
              {renderSidebarBody(false, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
